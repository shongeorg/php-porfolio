-- name: CreateSession :exec
INSERT INTO sessions (id, admin_id, csrf_token, flash_notice, flash_error, created_at, expires_at)
VALUES (?, ?, ?, ?, ?, ?, ?);

-- name: GetSession :one
SELECT * FROM sessions WHERE id = ? LIMIT 1;

-- name: TouchSession :exec
UPDATE sessions SET expires_at = ? WHERE id = ?;

-- name: SetSessionAdmin :exec
UPDATE sessions SET admin_id = ? WHERE id = ?;

-- name: SetSessionFlash :exec
UPDATE sessions SET flash_notice = ?, flash_error = ? WHERE id = ?;

-- name: ClearSessionFlash :exec
UPDATE sessions SET flash_notice = '', flash_error = '' WHERE id = ?;

-- name: DeleteSession :exec
DELETE FROM sessions WHERE id = ?;

-- name: DeleteExpiredSessions :exec
DELETE FROM sessions WHERE expires_at < ?;
