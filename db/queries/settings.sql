-- name: ListSettings :many
SELECT key, value FROM settings ORDER BY key;

-- name: GetSetting :one
SELECT value FROM settings WHERE key = ? LIMIT 1;

-- name: CountSettings :one
SELECT COUNT(*) AS total FROM settings;

-- name: UpsertSetting :exec
INSERT INTO settings (key, value) VALUES (?, ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value;
