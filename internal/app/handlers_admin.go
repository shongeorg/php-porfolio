package app

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"

	"portfolio/internal/app/views"
	"portfolio/internal/auth"
	"portfolio/internal/db"
)

var slugPattern = regexp.MustCompile(`^[a-z0-9-]+$`)

func (s *Server) adminLoginGet(w http.ResponseWriter, r *http.Request) {
	session := sessionFrom(r.Context())
	if session != nil && session.AdminID.Valid {
		http.Redirect(w, r, "/admin", http.StatusSeeOther)
		return
	}

	notice, errMsg := s.clearFlash(r.Context())
	csrf := ""
	if session != nil {
		csrf = session.CsrfToken
	}
	s.render(w, r, http.StatusOK, views.LoginPage(views.LoginData{
		Title:       "Вхід до панелі адміністратора",
		Theme:       themeFromRequest(r, "light"),
		CSRF:        csrf,
		Next:        "/admin",
		FlashNotice: notice,
		FlashError:  errMsg,
	}))
}

func (s *Server) adminLoginPost(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	username := strings.TrimSpace(r.PostFormValue("username"))
	password := r.PostFormValue("password")

	admin, err := s.q.GetAdminByUsername(ctx, username)
	if err != nil || !auth.Verify(admin.PasswordHash, password) {
		s.setFlash(ctx, "", "Неправильний логін або пароль")
		http.Redirect(w, r, "/admin/login", http.StatusSeeOther)
		return
	}

	s.setSessionAdmin(ctx, sql.NullInt64{Int64: admin.ID, Valid: true})
	s.setFlash(ctx, "Ви успішно увійшли", "")
	http.Redirect(w, r, "/admin", http.StatusSeeOther)
}

func (s *Server) adminLogoutPost(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	s.setSessionAdmin(ctx, sql.NullInt64{})
	s.setFlash(ctx, "Ви вийшли з панелі адміністратора", "")
	http.Redirect(w, r, "/", http.StatusSeeOther)
}

func (s *Server) adminDashboard(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	totalProjects, _ := s.q.CountProjects(ctx)
	activeProjects, _ := s.q.CountActiveProjects(ctx)
	featuredProjects, _ := s.q.CountFeaturedProjects(ctx)
	totalSettings, _ := s.q.CountSettings(ctx)
	recentActivity, _ := s.q.ListRecentActivity(ctx, 5)
	recentProjects, _ := s.q.ListRecentProjects(ctx, 5)

	s.render(w, r, http.StatusOK, views.DashboardPage(views.DashboardData{
		Meta:             s.pageMeta(r, "Панель адміністратора"),
		TotalProjects:    totalProjects,
		ActiveProjects:   activeProjects,
		FeaturedProjects: featuredProjects,
		TotalSettings:    totalSettings,
		RecentActivity:   views.ActivityFromRows(recentActivity),
		RecentProjects:   views.ProjectsFromDB(recentProjects),
	}))
}

func (s *Server) adminProjects(w http.ResponseWriter, r *http.Request) {
	projects, err := s.q.ListAllProjects(r.Context())
	if err != nil {
		s.logger.Error("list projects", "error", err)
		s.serverError(w, r)
		return
	}

	s.render(w, r, http.StatusOK, views.AdminProjectsPage(views.AdminProjectsData{
		Meta:     s.pageMeta(r, "Проєкти"),
		Projects: views.ProjectsFromDB(projects),
	}))
}

func (s *Server) adminProjectNew(w http.ResponseWriter, r *http.Request) {
	s.render(w, r, http.StatusOK, views.ProjectFormPage(views.ProjectFormData{
		Meta:   s.pageMeta(r, "Новий проєкт"),
		Values: views.ProjectFormValues{IsActive: true, SortOrder: 0},
		Errors: map[string]string{},
		IsEdit: false,
	}))
}

func (s *Server) adminProjectCreate(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	values, errorsMap := validateProjectForm(r)

	if existing, err := s.q.GetProjectBySlug(ctx, values.Slug); err == nil && existing.ID > 0 {
		errorsMap["slug"] = "Цей slug вже використовується"
	}

	if len(errorsMap) > 0 {
		s.render(w, r, http.StatusUnprocessableEntity, views.ProjectFormPage(views.ProjectFormData{
			Meta:   s.pageMeta(r, "Новий проєкт"),
			Values: values,
			Errors: errorsMap,
			IsEdit: false,
		}))
		return
	}

	now := time.Now().UTC().Format("2006-01-02 15:04:05")
	if err := s.q.CreateProject(ctx, db.CreateProjectParams{
		Title:       values.Title,
		Slug:        values.Slug,
		Description: values.Description,
		Url:         values.URL,
		RepoUrl:     values.RepoURL,
		Image:       values.Image,
		Tags:        values.Tags,
		Featured:    boolToInt(values.Featured),
		IsActive:    boolToInt(values.IsActive),
		SortOrder:   values.SortOrder,
		CreatedAt:   now,
		UpdatedAt:   now,
	}); err != nil {
		s.logger.Error("create project", "error", err)
		s.serverError(w, r)
		return
	}

	s.setFlash(ctx, "Проєкт успішно створено", "")
	http.Redirect(w, r, "/admin/projects", http.StatusSeeOther)
}

func (s *Server) adminProjectEdit(w http.ResponseWriter, r *http.Request) {
	id, err := parseID(chi.URLParam(r, "id"))
	if err != nil {
		s.notFound(w, r)
		return
	}

	row, err := s.q.GetProjectByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			s.notFound(w, r)
			return
		}
		s.logger.Error("get project", "error", err)
		s.serverError(w, r)
		return
	}

	project := views.ProjectFromDB(row)
	s.render(w, r, http.StatusOK, views.ProjectFormPage(views.ProjectFormData{
		Meta:    s.pageMeta(r, "Редагувати проєкт"),
		Project: project,
		Values: views.ProjectFormValues{
			Title:       project.Title,
			Slug:        project.Slug,
			Description: project.Description,
			URL:         project.URL,
			RepoURL:     project.RepoURL,
			Image:       project.Image,
			Tags:        project.Tags,
			Featured:    project.Featured,
			IsActive:    project.IsActive,
			SortOrder:   project.SortOrder,
		},
		Errors: map[string]string{},
		IsEdit: true,
	}))
}

func (s *Server) adminProjectUpdate(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	id, err := parseID(chi.URLParam(r, "id"))
	if err != nil {
		s.notFound(w, r)
		return
	}

	if _, err := s.q.GetProjectByID(ctx, id); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			s.notFound(w, r)
			return
		}
		s.logger.Error("get project", "error", err)
		s.serverError(w, r)
		return
	}

	values, errorsMap := validateProjectForm(r)

	if existing, err := s.q.GetProjectBySlug(ctx, values.Slug); err == nil && existing.ID != id {
		errorsMap["slug"] = "Цей slug вже використовується"
	}

	if len(errorsMap) > 0 {
		s.render(w, r, http.StatusUnprocessableEntity, views.ProjectFormPage(views.ProjectFormData{
			Meta:    s.pageMeta(r, "Редагувати проєкт"),
			Project: views.Project{ID: id},
			Values:  values,
			Errors:  errorsMap,
			IsEdit:  true,
		}))
		return
	}

	now := time.Now().UTC().Format("2006-01-02 15:04:05")
	if err := s.q.UpdateProject(ctx, db.UpdateProjectParams{
		Title:       values.Title,
		Slug:        values.Slug,
		Description: values.Description,
		Url:         values.URL,
		RepoUrl:     values.RepoURL,
		Image:       values.Image,
		Tags:        values.Tags,
		Featured:    boolToInt(values.Featured),
		IsActive:    boolToInt(values.IsActive),
		SortOrder:   values.SortOrder,
		UpdatedAt:   now,
		ID:          id,
	}); err != nil {
		s.logger.Error("update project", "error", err)
		s.serverError(w, r)
		return
	}

	s.setFlash(ctx, "Проєкт успішно оновлено", "")
	http.Redirect(w, r, "/admin/projects", http.StatusSeeOther)
}

func (s *Server) adminProjectDelete(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	id, err := parseID(chi.URLParam(r, "id"))
	if err != nil {
		s.notFound(w, r)
		return
	}

	if _, err := s.q.GetProjectByID(ctx, id); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			s.notFound(w, r)
			return
		}
		s.logger.Error("get project", "error", err)
		s.serverError(w, r)
		return
	}

	if err := s.q.DeleteProject(ctx, id); err != nil {
		s.logger.Error("delete project", "error", err)
		s.serverError(w, r)
		return
	}

	s.setFlash(ctx, "Проєкт видалено", "")
	http.Redirect(w, r, "/admin/projects", http.StatusSeeOther)
}

func (s *Server) adminSettingsGet(w http.ResponseWriter, r *http.Request) {
	s.render(w, r, http.StatusOK, views.SettingsFormPage(views.SettingsFormData{
		Meta:   s.pageMeta(r, "Налаштування"),
		Values: s.settings(r.Context()),
		Errors: map[string]string{},
	}))
}

func (s *Server) adminSettingsPost(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	siteTitle := strings.TrimSpace(r.PostFormValue("siteTitle"))
	siteTagline := strings.TrimSpace(r.PostFormValue("siteTagline"))
	githubUsername := strings.TrimSpace(r.PostFormValue("githubUsername"))

	errorsMap := map[string]string{}
	if siteTitle == "" {
		errorsMap["siteTitle"] = "Назва сайту обов'язкова"
	}
	if siteTagline == "" {
		errorsMap["siteTagline"] = "Короткий опис обов'язковий"
	}
	if githubUsername == "" {
		errorsMap["githubUsername"] = "GitHub username обов'язковий"
	}

	if len(errorsMap) > 0 {
		s.render(w, r, http.StatusUnprocessableEntity, views.SettingsFormPage(views.SettingsFormData{
			Meta:   s.pageMeta(r, "Налаштування"),
			Values: views.Settings{SiteTitle: siteTitle, SiteTagline: siteTagline, GitHubUsername: githubUsername},
			Errors: errorsMap,
		}))
		return
	}

	for key, value := range map[string]string{
		"site_title":      siteTitle,
		"site_tagline":    siteTagline,
		"github_username": githubUsername,
	} {
		if err := s.q.UpsertSetting(ctx, db.UpsertSettingParams{Key: key, Value: value}); err != nil {
			s.logger.Error("upsert setting", "error", err, "key", key)
			s.serverError(w, r)
			return
		}
	}

	s.setFlash(ctx, "Налаштування збережено", "")
	http.Redirect(w, r, "/admin/settings", http.StatusSeeOther)
}

func (s *Server) adminActivity(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	requestedPage, _ := strconv.Atoi(r.URL.Query().Get("page"))
	if requestedPage < 1 {
		requestedPage = 1
	}

	total, err := s.q.CountActivity(ctx)
	if err != nil {
		s.logger.Error("count activity", "error", err)
		s.serverError(w, r)
		return
	}
	totalPages := (int(total) + 15 - 1) / 15
	if totalPages < 1 {
		totalPages = 1
	}
	page := requestedPage
	if page > totalPages {
		page = totalPages
	}

	logs, err := s.q.ListActivity(ctx, db.ListActivityParams{Limit: 15, Offset: int64((page - 1) * 15)})
	if err != nil {
		s.logger.Error("list activity", "error", err)
		s.serverError(w, r)
		return
	}

	s.render(w, r, http.StatusOK, views.ActivityPage(views.ActivityData{
		Meta:       s.pageMeta(r, "Журнал дій"),
		Logs:       views.ActivityFromRows(logs),
		Page:       page,
		TotalPages: totalPages,
	}))
}

func validateProjectForm(r *http.Request) (views.ProjectFormValues, map[string]string) {
	values := views.ProjectFormValues{
		Title:       strings.TrimSpace(r.PostFormValue("title")),
		Slug:        strings.TrimSpace(r.PostFormValue("slug")),
		Description: strings.TrimSpace(r.PostFormValue("description")),
		URL:         strings.TrimSpace(r.PostFormValue("url")),
		RepoURL:     strings.TrimSpace(r.PostFormValue("repoUrl")),
		Image:       strings.TrimSpace(r.PostFormValue("image")),
		Tags:        strings.TrimSpace(r.PostFormValue("tags")),
		Featured:    r.PostFormValue("featured") == "on" || r.PostFormValue("featured") == "1",
		IsActive:    r.PostFormValue("isActive") != "0",
		SortOrder:   parseSortOrder(r.PostFormValue("sortOrder")),
	}

	errorsMap := map[string]string{}
	if len(values.Title) < 3 {
		errorsMap["title"] = "Назва має містити щонайменше 3 символи"
	}
	if values.Slug == "" || !slugPattern.MatchString(values.Slug) {
		errorsMap["slug"] = "Slug має містити лише малі латинські літери, цифри та дефіси"
	}
	return values, errorsMap
}

func parseSortOrder(raw string) int64 {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return 0
	}
	number, err := strconv.ParseInt(trimmed, 10, 64)
	if err != nil || number < 0 {
		return 0
	}
	return number
}

func parseID(raw string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id <= 0 {
		return 0, errors.New("invalid id")
	}
	return id, nil
}

func boolToInt(value bool) int64 {
	if value {
		return 1
	}
	return 0
}

func (s *Server) notFoundAdmin(w http.ResponseWriter, r *http.Request) {
	s.notFound(w, r)
}

func (s *Server) loadAdminID(ctx context.Context) sql.NullInt64 {
	session := sessionFrom(ctx)
	if session == nil {
		return sql.NullInt64{}
	}
	return session.AdminID
}
