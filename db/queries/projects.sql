-- name: CountProjects :one
SELECT COUNT(*) AS total FROM projects;

-- name: CountActiveProjects :one
SELECT COUNT(*) AS total FROM projects WHERE is_active = 1;

-- name: CountFeaturedProjects :one
SELECT COUNT(*) AS total FROM projects WHERE featured = 1;

-- name: ListActiveProjects :many
SELECT * FROM projects
WHERE is_active = 1
ORDER BY featured DESC, sort_order ASC, id ASC
LIMIT ? OFFSET ?;

-- name: CountSearchActiveProjects :one
SELECT COUNT(*) AS total FROM projects
WHERE is_active = 1 AND (title LIKE ? OR description LIKE ?);

-- name: SearchActiveProjects :many
SELECT * FROM projects
WHERE is_active = 1 AND (title LIKE ? OR description LIKE ?)
ORDER BY featured DESC, sort_order ASC, id ASC
LIMIT ? OFFSET ?;

-- name: GetProjectBySlug :one
SELECT * FROM projects WHERE slug = ? LIMIT 1;

-- name: GetProjectByID :one
SELECT * FROM projects WHERE id = ? LIMIT 1;

-- name: ListRelatedProjects :many
SELECT * FROM projects
WHERE is_active = 1 AND featured = 1 AND id <> ?
ORDER BY sort_order ASC, id ASC
LIMIT ?;

-- name: ListAllProjects :many
SELECT * FROM projects
ORDER BY featured DESC, sort_order ASC, id ASC;

-- name: ListRecentProjects :many
SELECT * FROM projects
ORDER BY updated_at DESC, id DESC
LIMIT ?;

-- name: ListSitemapProjects :many
SELECT slug FROM projects
WHERE is_active = 1
ORDER BY sort_order ASC, id ASC;

-- name: CreateProject :exec
INSERT INTO projects (
  title, slug, description, url, repo_url, image, tags,
  featured, is_active, sort_order, created_at, updated_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- name: UpdateProject :exec
UPDATE projects SET
  title = ?, slug = ?, description = ?, url = ?, repo_url = ?, image = ?, tags = ?,
  featured = ?, is_active = ?, sort_order = ?, updated_at = ?
WHERE id = ?;

-- name: DeleteProject :exec
DELETE FROM projects WHERE id = ?;
