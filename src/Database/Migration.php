<?php

declare(strict_types=1);

namespace App\Database;

/**
 * Automatic schema migrations for SQLite.
 * Runs on every boot; safe to call repeatedly.
 */
final class Migration
{
    private const SCHEMA_VERSION = 3;

    public static function migrate(\PDO $pdo): void
    {
        $pdo->exec(
            'CREATE TABLE IF NOT EXISTS schema_migrations (
                version INTEGER PRIMARY KEY,
                applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )'
        );

        $current = (int) $pdo->query('SELECT COALESCE(MAX(version), 0) FROM schema_migrations')->fetchColumn();

        if ($current >= self::SCHEMA_VERSION) {
            return;
        }

        $pdo->beginTransaction();
        try {
            if ($current < 1) {
                self::migration1($pdo);
            }
            if ($current < 2) {
                self::migration2($pdo);
            }
            if ($current < 3) {
                self::migration3($pdo);
            }

            $stmt = $pdo->prepare('INSERT INTO schema_migrations (version) VALUES (?)');
            $stmt->execute([self::SCHEMA_VERSION]);

            $pdo->commit();
        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }
    }

    private static function migration2(\PDO $pdo): void
    {
        $pdo->exec(
            'CREATE TABLE IF NOT EXISTS admins (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE CHECK (length(trim(username)) > 0),
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )'
        );
    }

    private static function migration3(\PDO $pdo): void
    {
        $columns = $pdo->query('PRAGMA table_info(projects)')->fetchAll();
        $names = array_map(static fn (array $c): string => (string) $c['name'], $columns);
        if (!in_array('slug', $names, true)) {
            $pdo->exec("ALTER TABLE projects ADD COLUMN slug TEXT NOT NULL DEFAULT ''");
        }

        $rows = $pdo->query("SELECT id, title FROM projects WHERE slug = '' OR slug IS NULL ORDER BY id")->fetchAll();
        $used = array_filter(array_map(static fn (array $r): string => '', $rows));
        $existing = array_map(static fn (array $r): string => (string) $r['slug'], $pdo->query("SELECT slug FROM projects WHERE slug <> ''")->fetchAll());
        $used = $existing;
        $update = $pdo->prepare('UPDATE projects SET slug = ? WHERE id = ?');
        foreach ($rows as $row) {
            $base = slugify((string) $row['title']);
            $slug = $base;
            $n = 2;
            while (in_array($slug, $used, true)) {
                $slug = $base . '-' . $n;
                $n++;
            }
            $used[] = $slug;
            $update->execute([$slug, (int) $row['id']]);
        }

        $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_slug ON projects (slug)');
    }

    /**
     * Seed/refresh the environment-provided admin with a hashed password.
     * Plaintext passwords are never stored. Idempotent.
     */
    public static function syncAdmin(\PDO $pdo, string $username, string $password): void
    {
        if (trim($username) === '' || $password === '') {
            return;
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare(
            'INSERT INTO admins (username, password_hash) VALUES (?, ?)
             ON CONFLICT(username) DO UPDATE SET
                password_hash = excluded.password_hash,
                updated_at = CURRENT_TIMESTAMP'
        );
        $stmt->execute([$username, $hash]);
    }

    private static function migration1(\PDO $pdo): void
    {
        $pdo->exec(
            'CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL CHECK (length(trim(title)) > 0),
                description TEXT NOT NULL DEFAULT \'\',
                image_path TEXT,
                github_url TEXT,
                site_url TEXT,
                tags TEXT NOT NULL DEFAULT \'\',
                sort_order INTEGER NOT NULL DEFAULT 0,
                is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )'
        );

        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_projects_order ON projects (sort_order, id)');
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_projects_active ON projects (is_active, sort_order, id)');


        $count = (int) $pdo->query('SELECT COUNT(*) FROM projects')->fetchColumn();
        if ($count === 0) {
            $stmt = $pdo->prepare(
                'INSERT INTO projects (title, description, image_path, github_url, site_url, tags, sort_order, is_active)
                 VALUES (?, ?, NULL, ?, NULL, ?, 1, 1)'
            );
            $stmt->execute([
                'PHP Portfolio',
                'Навчальний портфоліо-сайт на чистому PHP 8.3+ з SQLite, PDO та HTMX. '
                    . 'Адмінка з сесійною автентифікацією, CSRF-захистом і CRUD для проєктів.',
                'https://github.com/shongeorg/php-porfolio',
                'PHP, SQLite, PDO, HTMX, HTML5, CSS3',
            ]);
        }
    }
}
