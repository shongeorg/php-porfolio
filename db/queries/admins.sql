-- name: GetAdminByUsername :one
SELECT id, username, password_hash, created_at FROM admins WHERE username = ? LIMIT 1;

-- name: CountAdmins :one
SELECT COUNT(*) AS total FROM admins;
