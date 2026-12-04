package app

import (
	"context"
	"database/sql"
	"encoding/json"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/a-h/templ"
	"github.com/go-chi/chi/v5"

	"portfolio/internal/app/views"
	"portfolio/internal/config"
	"portfolio/internal/db"
)

type Server struct {
	cfg    config.Config
	db     *sql.DB
	q      *db.Queries
	logger *slog.Logger
}

func New(cfg config.Config, conn *sql.DB, logger *slog.Logger) *Server {
	return &Server{
		cfg:    cfg,
		db:     conn,
		q:      db.New(conn),
		logger: logger,
	}
}

func (s *Server) Routes() http.Handler {
	root := chi.NewRouter()
	root.Use(requestID)
	root.Use(securityHeaders)
	root.Use(recoverer(s.logger, s.serverError))
	root.Use(loggingMiddleware(s.logger))

	root.Handle("/css/*", http.StripPrefix("/css/", http.FileServer(http.Dir("static/css"))))
	root.Handle("/js/*", http.StripPrefix("/js/", http.FileServer(http.Dir("static/js"))))
	root.Handle("/storage/uploads/*", http.StripPrefix("/storage/uploads/", http.FileServer(http.Dir("storage/uploads"))))
	root.HandleFunc("/favicon.svg", func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, "static/favicon.svg")
	})
	root.HandleFunc("/favicon.ico", func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, "static/favicon.svg")
	})

	app := chi.NewRouter()
	app.Use(s.sessionMiddleware)
	app.Use(s.csrfMiddleware)

	app.Get("/", s.home)
	app.Get("/about", s.about)
	app.Get("/projects", s.projects)
	app.Get("/projects/{slug}", s.projectDetail)
	app.Get("/github", s.github)
	app.Get("/robots.txt", s.robots)
	app.Get("/sitemap.xml", s.sitemap)

	app.Route("/admin", func(r chi.Router) {
		r.Get("/login", s.adminLoginGet)
		r.Post("/login", s.adminLoginPost)
		r.Post("/logout", s.adminLogoutPost)

		r.Group(func(r chi.Router) {
			r.Use(s.requireAdmin)
			r.Get("/", s.adminDashboard)
			r.Get("/projects", s.adminProjects)
			r.Get("/projects/new", s.adminProjectNew)
			r.Post("/projects", s.adminProjectCreate)
			r.Get("/projects/{id}/edit", s.adminProjectEdit)
			r.Post("/projects/{id}", s.adminProjectUpdate)
			r.Post("/projects/{id}/delete", s.adminProjectDelete)
			r.Get("/settings", s.adminSettingsGet)
			r.Post("/settings", s.adminSettingsPost)
			r.Get("/activity", s.adminActivity)
		})
	})

	app.NotFound(s.notFound)
	app.MethodNotAllowed(s.notFound)

	root.Mount("/", app)
	return root
}

func (s *Server) requireAdmin(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		session := sessionFrom(r.Context())
		if session == nil || !session.AdminID.Valid {
			http.Redirect(w, r, "/admin/login", http.StatusSeeOther)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (s *Server) render(w http.ResponseWriter, r *http.Request, status int, component templ.Component) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(status)
	if err := component.Render(r.Context(), w); err != nil {
		s.logger.Error("render template", "error", err)
	}
}

func (s *Server) notFound(w http.ResponseWriter, r *http.Request) {
	meta := s.pageMeta(r, "Сторінку не знайдено")
	s.render(w, r, http.StatusNotFound, views.NotFoundPage(views.NotFoundData{Meta: meta}))
}

func (s *Server) serverError(w http.ResponseWriter, r *http.Request) {
	meta := s.pageMeta(r, "Внутрішня помилка сервера")
	s.render(w, r, http.StatusInternalServerError, views.ServerErrorPage(views.NotFoundData{Meta: meta}))
}

func (s *Server) settingsMap(ctx context.Context) map[string]string {
	rows, err := s.q.ListSettings(ctx)
	if err != nil {
		s.logger.Error("list settings", "error", err)
		return map[string]string{}
	}
	values := make(map[string]string, len(rows))
	for _, row := range rows {
		values[row.Key] = row.Value
	}
	return values
}

func (s *Server) settings(ctx context.Context) views.Settings {
	return views.SettingsFromMap(s.settingsMap(ctx))
}

func (s *Server) pageMeta(r *http.Request, title string) views.Meta {
	ctx := r.Context()
	values := s.settingsMap(ctx)
	settings := views.SettingsFromMap(values)

	notice, errMsg := s.clearFlash(ctx)
	session := sessionFrom(ctx)
	csrf := ""
	isAdmin := false
	if session != nil {
		csrf = session.CsrfToken
		isAdmin = session.AdminID.Valid
	}

	theme := themeFromRequest(r, settings.Theme)
	canonical := strings.TrimRight(s.cfg.AppURL, "/") + r.URL.Path

	return views.Meta{
		Title:           title,
		SiteTitle:       settings.SiteTitle,
		OwnerName:       views.OwnerNameOr(settings.OwnerName),
		OwnerRole:       settings.OwnerRole,
		SiteTagline:     settings.SiteTagline,
		AboutText:       settings.AboutText,
		ContactEmail:    settings.ContactEmail,
		SiteDescription: settings.SiteDescription,
		Accent:          settings.Accent,
		Theme:           theme,
		IsAdmin:         isAdmin,
		CSRF:            csrf,
		FlashNotice:     notice,
		FlashError:      errMsg,
		Canonical:       canonical,
		CurrentPath:     r.URL.Path,
		StructuredData:  structuredData(s.cfg.AppURL, settings),
		Year:            time.Now().Year(),
		GitHubUsername:  settings.GitHubUsername,
	}
}

func themeFromRequest(r *http.Request, fallback string) string {
	if cookie, err := r.Cookie("app_theme"); err == nil {
		switch cookie.Value {
		case "light", "dark", "system":
			return cookie.Value
		}
	}
	switch fallback {
	case "light", "dark", "system":
		return fallback
	default:
		return "light"
	}
}

func structuredData(baseURL string, settings views.Settings) string {
	name := settings.OwnerName
	if name == "" {
		name = "Розробник"
	}
	person := map[string]any{
		"@context": "https://schema.org",
		"@type":    "Person",
		"name":     name,
		"jobTitle": settings.OwnerRole,
		"url":      strings.TrimRight(baseURL, "/"),
	}
	if settings.GitHubUsername != "" {
		person["sameAs"] = []string{"https://github.com/" + settings.GitHubUsername}
	}
	encoded, err := json.Marshal(person)
	if err != nil {
		return ""
	}
	return `<script type="application/ld+json">` + string(encoded) + `</script>`
}

func hxRequest(r *http.Request) bool {
	return strings.EqualFold(r.Header.Get("HX-Request"), "true")
}
