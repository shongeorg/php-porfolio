package views

import (
	"net/url"
	"strconv"
	"strings"
	"time"
	"unicode"

	"portfolio/internal/db"
)

type Meta struct {
	Title           string
	SiteTitle       string
	OwnerName       string
	OwnerRole       string
	SiteTagline     string
	AboutText       string
	ContactEmail    string
	SiteDescription string
	Accent          string
	Theme           string
	IsAdmin         bool
	CSRF            string
	FlashNotice     string
	FlashError      string
	Canonical       string
	CurrentPath     string
	StructuredData  string
	Year            int
	GitHubUsername  string
}

type Settings struct {
	SiteTitle       string
	SiteTagline     string
	GitHubUsername  string
	OwnerName       string
	OwnerRole       string
	AboutText       string
	ContactEmail    string
	GitHubLocation  string
	SiteDescription string
	Accent          string
	Theme           string
}

type Project struct {
	ID          int64
	Title       string
	Slug        string
	Description string
	URL         string
	RepoURL     string
	Image       string
	Tags        string
	Featured    bool
	IsActive    bool
	SortOrder   int64
	CreatedAt   string
	UpdatedAt   string
	TagList     []string
	Initial     string
	ImageURL    string
}

type Activity struct {
	ID        int64
	Actor     string
	Action    string
	Entity    string
	EntityID  int64
	Details   string
	CreatedAt string
}

type HomeData struct {
	Meta          Meta
	Projects      []Project
	TotalProjects int64
}

type ProjectsData struct {
	Meta        Meta
	Projects    []Project
	Page        int
	TotalPages  int
	Total       int64
	Search      string
	PageNumbers []int
}

type ProjectDetailData struct {
	Meta    Meta
	Project Project
	Related []Project
}

type AboutData struct {
	Meta          Meta
	Settings      Settings
	TotalProjects int64
}

type GitHubData struct {
	Meta     Meta
	Username string
}

type NotFoundData struct {
	Meta Meta
}

type LoginData struct {
	Title       string
	Theme       string
	CSRF        string
	Next        string
	FlashNotice string
	FlashError  string
}

type DashboardData struct {
	Meta             Meta
	TotalProjects    int64
	ActiveProjects   int64
	FeaturedProjects int64
	TotalSettings    int64
	RecentActivity   []Activity
	RecentProjects   []Project
}

type AdminProjectsData struct {
	Meta     Meta
	Projects []Project
}

type ProjectFormData struct {
	Meta    Meta
	Project Project
	Values  ProjectFormValues
	Errors  map[string]string
	IsEdit  bool
}

type ProjectFormValues struct {
	Title       string
	Slug        string
	Description string
	URL         string
	RepoURL     string
	Image       string
	Tags        string
	Featured    bool
	IsActive    bool
	SortOrder   int64
}

type SettingsFormData struct {
	Meta   Meta
	Values Settings
	Errors map[string]string
}

type ActivityData struct {
	Meta       Meta
	Logs       []Activity
	Page       int
	TotalPages int
}

func ProjectFromDB(row db.Project) Project {
	tags := SplitTags(row.Tags)
	return Project{
		ID:          row.ID,
		Title:       row.Title,
		Slug:        row.Slug,
		Description: row.Description,
		URL:         row.Url,
		RepoURL:     row.RepoUrl,
		Image:       row.Image,
		Tags:        row.Tags,
		Featured:    row.Featured != 0,
		IsActive:    row.IsActive != 0,
		SortOrder:   row.SortOrder,
		CreatedAt:   FormatDate(row.CreatedAt),
		UpdatedAt:   FormatDate(row.UpdatedAt),
		TagList:     tags,
		Initial:     Initial(row.Title),
		ImageURL:    ImageURL(row.Image),
	}
}

func ProjectsFromDB(rows []db.Project) []Project {
	projects := make([]Project, 0, len(rows))
	for _, row := range rows {
		projects = append(projects, ProjectFromDB(row))
	}
	return projects
}

func ActivityFromDB(row db.ActivityLog) Activity {
	entityID := int64(0)
	if row.EntityID.Valid {
		entityID = row.EntityID.Int64
	}
	return Activity{
		ID:        row.ID,
		Actor:     row.Actor,
		Action:    row.Action,
		Entity:    row.Entity,
		EntityID:  entityID,
		Details:   row.Details,
		CreatedAt: FormatDateTime(row.CreatedAt),
	}
}

func ActivityFromRows(rows []db.ActivityLog) []Activity {
	items := make([]Activity, 0, len(rows))
	for _, row := range rows {
		items = append(items, ActivityFromDB(row))
	}
	return items
}

func SettingsFromMap(values map[string]string) Settings {
	settings := Settings{
		SiteTitle:       values["site_title"],
		SiteTagline:     values["site_tagline"],
		GitHubUsername:  values["github_username"],
		OwnerName:       values["owner_name"],
		OwnerRole:       values["owner_role"],
		AboutText:       values["about_text"],
		ContactEmail:    values["contact_email"],
		GitHubLocation:  values["github_location"],
		SiteDescription: values["site_description"],
		Accent:          values["accent"],
		Theme:           values["theme"],
	}
	if settings.SiteTitle == "" {
		settings.SiteTitle = "Portfolio"
	}
	if settings.OwnerRole == "" {
		settings.OwnerRole = "Full-stack розробник"
	}
	if settings.Accent == "" {
		settings.Accent = "#e8572a"
	}
	if settings.Theme == "" {
		settings.Theme = "light"
	}
	if settings.SiteDescription == "" {
		settings.SiteDescription = settings.SiteTagline
	}
	if settings.SiteDescription == "" {
		settings.SiteDescription = "Особисте портфоліо розробника"
	}
	return settings
}

func SplitTags(raw string) []string {
	parts := strings.Split(raw, ",")
	tags := make([]string, 0, len(parts))
	for _, part := range parts {
		tag := strings.TrimSpace(part)
		if tag != "" {
			tags = append(tags, tag)
		}
	}
	return tags
}

func Initial(value string) string {
	for _, r := range value {
		return string(unicode.ToUpper(r))
	}
	return "?"
}

func ImageURL(image string) string {
	trimmed := strings.TrimSpace(image)
	if trimmed == "" {
		return ""
	}
	if strings.HasPrefix(trimmed, "http://") || strings.HasPrefix(trimmed, "https://") {
		return trimmed
	}
	if strings.HasPrefix(trimmed, "/storage/uploads/") {
		return trimmed
	}
	name := strings.TrimPrefix(trimmed, "/")
	name = strings.TrimPrefix(name, "uploads/")
	return "/storage/uploads/" + name
}

func FormatDate(value string) string {
	if parsed, ok := parseTimestamp(value); ok {
		return parsed.Format("02.01.2006")
	}
	return value
}

func FormatDateTime(value string) string {
	if parsed, ok := parseTimestamp(value); ok {
		return parsed.Format("02.01.2006 15:04")
	}
	return value
}

func parseTimestamp(value string) (time.Time, bool) {
	layouts := []string{
		"2006-01-02 15:04:05",
		"2006-01-02T15:04:05.999999999Z07:00",
		"2006-01-02T15:04:05Z07:00",
		"2006-01-02 15:04:05.999999999",
		"2006-01-02",
	}
	for _, layout := range layouts {
		if parsed, err := time.Parse(layout, value); err == nil {
			return parsed, true
		}
	}
	return time.Time{}, false
}

func ProjectsURL(page int, search string) string {
	values := url.Values{}
	values.Set("page", strconv.Itoa(page))
	if search != "" {
		values.Set("search", search)
	}
	return "/projects?" + values.Encode()
}

func StatusLabel(active bool) string {
	if active {
		return "Активний"
	}
	return "Чернетка"
}

func OwnerNameOr(name string) string {
	if name != "" {
		return name
	}
	return "Розробник"
}

func mailto(email string) string {
	return "mailto:" + email
}

func tagsOrDash(tags string) string {
	if strings.TrimSpace(tags) == "" {
		return "—"
	}
	return tags
}

func itoa(n int64) string {
	return strconv.FormatInt(n, 10)
}

func itoaInt(n int) string {
	return strconv.Itoa(n)
}

func contactLabel(email string) string {
	if email != "" {
		return email
	}
	return "електронну пошту"
}

func IsActiveLink(href, current string) bool {
	if href == "/" {
		return current == "/"
	}
	return current == href || strings.HasPrefix(current, href+"/")
}

func PageTitle(title, siteTitle string) string {
	if title == "" || title == siteTitle {
		return siteTitle
	}
	return title + " — " + siteTitle
}
