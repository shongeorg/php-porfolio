package app

import (
	"database/sql"
	"errors"
	"net/http"
	"net/url"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"

	"portfolio/internal/app/views"
	"portfolio/internal/db"
)

const perPage = 9

func (s *Server) home(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	projects, err := s.q.ListActiveProjects(ctx, db.ListActiveProjectsParams{Limit: 3, Offset: 0})
	if err != nil {
		s.logger.Error("list active projects", "error", err)
		s.serverError(w, r)
		return
	}
	total, err := s.q.CountActiveProjects(ctx)
	if err != nil {
		s.logger.Error("count active projects", "error", err)
		s.serverError(w, r)
		return
	}

	s.render(w, r, http.StatusOK, views.HomePage(views.HomeData{
		Meta:          s.pageMeta(r, "Головна"),
		Projects:      views.ProjectsFromDB(projects),
		TotalProjects: total,
	}))
}

func (s *Server) about(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	total, err := s.q.CountActiveProjects(ctx)
	if err != nil {
		s.logger.Error("count active projects", "error", err)
		s.serverError(w, r)
		return
	}

	s.render(w, r, http.StatusOK, views.AboutPage(views.AboutData{
		Meta:          s.pageMeta(r, "Про мене"),
		Settings:      s.settings(ctx),
		TotalProjects: total,
	}))
}

func (s *Server) projects(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	requestedPage, _ := strconv.Atoi(r.URL.Query().Get("page"))
	if requestedPage < 1 {
		requestedPage = 1
	}
	search := strings.TrimSpace(r.URL.Query().Get("search"))

	var total int64
	var rows []db.Project
	var err error

	if search != "" {
		pattern := "%" + search + "%"
		total, err = s.q.CountSearchActiveProjects(ctx, db.CountSearchActiveProjectsParams{Title: pattern, Description: pattern})
		if err != nil {
			s.logger.Error("count search projects", "error", err)
			s.serverError(w, r)
			return
		}
		totalPages := (int(total) + perPage - 1) / perPage
		if totalPages < 1 {
			totalPages = 1
		}
		page := requestedPage
		if page > totalPages {
			page = totalPages
		}
		rows, err = s.q.SearchActiveProjects(ctx, db.SearchActiveProjectsParams{
			Title: pattern, Description: pattern, Limit: int64(perPage), Offset: int64((page - 1) * perPage),
		})
		if err != nil {
			s.logger.Error("search projects", "error", err)
			s.serverError(w, r)
			return
		}
		s.renderProjects(w, r, views.ProjectsData{
			Meta:        s.pageMeta(r, "Проєкти"),
			Projects:    views.ProjectsFromDB(rows),
			Page:        page,
			TotalPages:  totalPages,
			Total:       total,
			Search:      search,
			PageNumbers: pageNumbers(totalPages),
		})
		return
	}

	total, err = s.q.CountActiveProjects(ctx)
	if err != nil {
		s.logger.Error("count active projects", "error", err)
		s.serverError(w, r)
		return
	}
	totalPages := (int(total) + perPage - 1) / perPage
	if totalPages < 1 {
		totalPages = 1
	}
	page := requestedPage
	if page > totalPages {
		page = totalPages
	}
	rows, err = s.q.ListActiveProjects(ctx, db.ListActiveProjectsParams{Limit: int64(perPage), Offset: int64((page - 1) * perPage)})
	if err != nil {
		s.logger.Error("list active projects", "error", err)
		s.serverError(w, r)
		return
	}

	s.renderProjects(w, r, views.ProjectsData{
		Meta:        s.pageMeta(r, "Проєкти"),
		Projects:    views.ProjectsFromDB(rows),
		Page:        page,
		TotalPages:  totalPages,
		Total:       total,
		Search:      search,
		PageNumbers: pageNumbers(totalPages),
	})
}

func (s *Server) renderProjects(w http.ResponseWriter, r *http.Request, data views.ProjectsData) {
	if hxRequest(r) {
		s.render(w, r, http.StatusOK, views.ProjectsResults(data))
		return
	}
	s.render(w, r, http.StatusOK, views.ProjectsPage(data))
}

func (s *Server) projectDetail(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	slug := chi.URLParam(r, "slug")

	row, err := s.q.GetProjectBySlug(ctx, slug)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			s.notFound(w, r)
			return
		}
		s.logger.Error("get project", "error", err)
		s.serverError(w, r)
		return
	}
	if row.IsActive == 0 {
		s.notFound(w, r)
		return
	}

	related, err := s.q.ListRelatedProjects(ctx, db.ListRelatedProjectsParams{ID: row.ID, Limit: 3})
	if err != nil {
		s.logger.Error("list related projects", "error", err)
		s.serverError(w, r)
		return
	}

	project := views.ProjectFromDB(row)
	s.render(w, r, http.StatusOK, views.ProjectDetailPage(views.ProjectDetailData{
		Meta:    s.pageMeta(r, project.Title),
		Project: project,
		Related: views.ProjectsFromDB(related),
	}))
}

func (s *Server) github(w http.ResponseWriter, r *http.Request) {
	settings := s.settings(r.Context())
	username := settings.GitHubUsername
	if username == "" {
		username = "octocat"
	}

	s.render(w, r, http.StatusOK, views.GitHubPage(views.GitHubData{
		Meta:     s.pageMeta(r, "GitHub"),
		Username: username,
	}))
}

func (s *Server) robots(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte("User-agent: *\nDisallow: /admin\nDisallow: /admin/\n"))
}

func (s *Server) sitemap(w http.ResponseWriter, r *http.Request) {
	rows, err := s.q.ListSitemapProjects(r.Context())
	if err != nil {
		s.logger.Error("list sitemap projects", "error", err)
		s.serverError(w, r)
		return
	}

	base := strings.TrimRight(s.cfg.AppURL, "/")
	paths := []string{"/", "/about", "/projects"}
	for _, slug := range rows {
		paths = append(paths, "/projects/"+slug)
	}

	var b strings.Builder
	b.WriteString(`<?xml version="1.0" encoding="UTF-8"?>`)
	b.WriteString(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`)
	for _, path := range paths {
		b.WriteString("<url><loc>" + xmlEscape(absoluteURL(base, path)) + "</loc></url>")
	}
	b.WriteString("</urlset>")

	w.Header().Set("Content-Type", "application/xml; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte(b.String()))
}

func absoluteURL(base, path string) string {
	u, err := url.Parse(base + path)
	if err != nil {
		return base + path
	}
	return u.String()
}

func xmlEscape(s string) string {
	replacer := strings.NewReplacer(
		"&", "&amp;",
		"<", "&lt;",
		">", "&gt;",
		`"`, "&quot;",
		"'", "&apos;",
	)
	return replacer.Replace(s)
}

func pageNumbers(totalPages int) []int {
	numbers := make([]int, totalPages)
	for i := range numbers {
		numbers[i] = i + 1
	}
	return numbers
}
