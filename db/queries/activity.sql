-- name: ListActivity :many
SELECT * FROM activity_log
ORDER BY created_at DESC, id DESC
LIMIT ? OFFSET ?;

-- name: CountActivity :one
SELECT COUNT(*) AS total FROM activity_log;

-- name: ListRecentActivity :many
SELECT * FROM activity_log
ORDER BY created_at DESC, id DESC
LIMIT ?;
