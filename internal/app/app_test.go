package app

import (
	"database/sql"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"net/url"
	"regexp"
	"strconv"
	"strings"
	"testing"

	"portfolio/internal/auth"
	"portfolio/internal/config"
	"portfolio/internal/database"
)

func newTestServer(t *testing.T) (*httptest.Server, *sql.DB) {
	t.Helper()
	path := t.TempDir() + "\\test.db"
	conn, err := database.Open(path)
	if err != nil {
		t.Fatalf("open db: %v", err)
	}
	if err := database.Migrate(conn); err != nil {
		t.Fatalf("migrate: %v", err)
	}

	hash, err := auth.HashPassword("secret")
	if err != nil {
		t.Fatalf("hash: %v", err)
	}
	if _, err := conn.Exec("INSERT INTO admins (username, password_hash, created_at) VALUES ('test', ?, '2026-01-01 00:00:00')", hash); err != nil {
		t.Fatalf("insert admin: %v", err)
	}

	server := New(config.Config{
		AppURL:     "http://localhost:3000",
		DBPath:     path,
		SessionAge: 7200000000000,
	}, conn, slog.New(slog.NewTextHandler(io.Discard, nil)))

	ts := httptest.NewServer(server.Routes())
	t.Cleanup(func() {
		ts.Close()
		conn.Close()
	})
	return ts, conn
}

var csrfRe = regexp.MustCompile(`name="csrf_token" value="([^"]+)"`)

func extractCSRF(t *testing.T, body string) string {
	t.Helper()
	match := csrfRe.FindStringSubmatch(body)
	if match == nil {
		t.Fatalf("csrf token not found in body")
	}
	return match[1]
}

var noRedirectClient = &http.Client{CheckRedirect: func(req *http.Request, via []*http.Request) error { return http.ErrUseLastResponse }}

type client struct {
	t       *testing.T
	base    string
	cookies map[string]string
}

func (c *client) do(method, path string, form url.Values) (*http.Response, string) {
	c.t.Helper()
	var body io.Reader
	if form != nil {
		body = strings.NewReader(form.Encode())
	}
	req, err := http.NewRequest(method, c.base+path, body)
	if err != nil {
		c.t.Fatalf("new request: %v", err)
	}
	if form != nil {
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	}
	for name, value := range c.cookies {
		req.AddCookie(&http.Cookie{Name: name, Value: value})
	}
	resp, err := noRedirectClient.Do(req)
	if err != nil {
		c.t.Fatalf("do request: %v", err)
	}
	defer resp.Body.Close()
	content, _ := io.ReadAll(resp.Body)
	for _, cookie := range resp.Cookies() {
		if c.cookies == nil {
			c.cookies = map[string]string{}
		}
		c.cookies[cookie.Name] = cookie.Value
	}
	return resp, string(content)
}

func (c *client) get(path string) (*http.Response, string) {
	return c.do(http.MethodGet, path, nil)
}

func TestPublicPages(t *testing.T) {
	ts, _ := newTestServer(t)
	c := &client{t: t, base: ts.URL, cookies: map[string]string{}}

	for _, path := range []string{"/", "/about", "/projects", "/github", "/robots.txt", "/sitemap.xml", "/admin/login"} {
		resp, body := c.get(path)
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("GET %s => %d", path, resp.StatusCode)
		}
		if path != "/robots.txt" && path != "/sitemap.xml" && !strings.Contains(body, "<!doctype html") {
			t.Fatalf("GET %s did not return HTML", path)
		}
	}

	resp, _ := c.get("/definitely-not-here")
	if resp.StatusCode != http.StatusNotFound {
		t.Fatalf("expected 404, got %d", resp.StatusCode)
	}
}

func TestAdminRequiresAuthAndCSRF(t *testing.T) {
	ts, _ := newTestServer(t)
	c := &client{t: t, base: ts.URL, cookies: map[string]string{}}

	resp, _ := c.get("/admin")
	if resp.StatusCode != http.StatusSeeOther || resp.Header.Get("Location") != "/admin/login" {
		t.Fatalf("expected redirect to login, got %d %s", resp.StatusCode, resp.Header.Get("Location"))
	}

	resp, _ = c.do(http.MethodPost, "/admin/login", url.Values{"username": {"test"}, "password": {"secret"}})
	if resp.StatusCode != http.StatusForbidden {
		t.Fatalf("expected CSRF 403, got %d", resp.StatusCode)
	}
}

func TestLoginAndProjectCRUD(t *testing.T) {
	ts, conn := newTestServer(t)
	c := &client{t: t, base: ts.URL, cookies: map[string]string{}}

	resp, loginBody := c.get("/admin/login")
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("login page %d", resp.StatusCode)
	}
	csrf := extractCSRF(t, loginBody)

	resp, _ = c.do(http.MethodPost, "/admin/login", url.Values{
		"csrf_token": {csrf},
		"username":   {"test"},
		"password":   {"secret"},
	})
	if resp.StatusCode != http.StatusSeeOther || resp.Header.Get("Location") != "/admin" {
		t.Fatalf("expected login redirect, got %d %s", resp.StatusCode, resp.Header.Get("Location"))
	}

	resp, dashBody := c.get("/admin")
	if resp.StatusCode != http.StatusOK || !strings.Contains(dashBody, "Панель") {
		t.Fatalf("dashboard not accessible: %d", resp.StatusCode)
	}
	csrf = extractCSRF(t, dashBody)

	form := url.Values{
		"csrf_token":  {csrf},
		"title":       {"Тестовий проєкт"},
		"slug":        {"test-project"},
		"description": {"Опис проєкту"},
		"url":         {""},
		"repoUrl":     {""},
		"image":       {""},
		"tags":        {"Go, SQLite"},
		"featured":    {"on"},
		"isActive":    {"1"},
		"sortOrder":   {"5"},
	}
	resp, _ = c.do(http.MethodPost, "/admin/projects", form)
	if resp.StatusCode != http.StatusSeeOther || resp.Header.Get("Location") != "/admin/projects" {
		t.Fatalf("expected create redirect, got %d %s", resp.StatusCode, resp.Header.Get("Location"))
	}

	var id int64
	if err := conn.QueryRow("SELECT id FROM projects WHERE slug = 'test-project'").Scan(&id); err != nil {
		t.Fatalf("project not created: %v", err)
	}

	resp, editBody := c.get("/admin/projects/" + strconv.FormatInt(id, 10) + "/edit")
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("edit page %d", resp.StatusCode)
	}
	csrf = extractCSRF(t, editBody)

	form.Set("csrf_token", csrf)
	form.Set("title", "Оновлений проєкт")
	form.Set("sortOrder", "7")
	resp, _ = c.do(http.MethodPost, "/admin/projects/"+strconv.FormatInt(id, 10), form)
	if resp.StatusCode != http.StatusSeeOther {
		t.Fatalf("expected update redirect, got %d", resp.StatusCode)
	}

	var title string
	if err := conn.QueryRow("SELECT title FROM projects WHERE id = ?", id).Scan(&title); err != nil {
		t.Fatalf("reload: %v", err)
	}
	if title != "Оновлений проєкт" {
		t.Fatalf("title not updated: %q", title)
	}

	resp, listBody := c.get("/admin/projects")
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("list %d", resp.StatusCode)
	}
	csrf = extractCSRF(t, listBody)
	resp, _ = c.do(http.MethodPost, "/admin/projects/"+strconv.FormatInt(id, 10)+"/delete", url.Values{"csrf_token": {csrf}})
	if resp.StatusCode != http.StatusSeeOther {
		t.Fatalf("expected delete redirect, got %d", resp.StatusCode)
	}

	var count int
	if err := conn.QueryRow("SELECT COUNT(*) FROM projects WHERE id = ?", id).Scan(&count); err != nil {
		t.Fatalf("count: %v", err)
	}
	if count != 0 {
		t.Fatalf("project not deleted")
	}
}
