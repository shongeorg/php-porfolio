<?php

declare(strict_types=1);

/**
 * Seed the database with 50 example projects (with images from Unsplash when
 * UNSPLASH_ACCESS_KEY is available, otherwise without images).
 * Run after dropping the SQLite file: php scripts/seed.php
 * No external PHP libraries. Idempotent-ish: clears projects first.
 */

$appRoot = dirname(__DIR__);

spl_autoload_register(static function (string $class) use ($appRoot): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $file = $appRoot . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

require $appRoot . '/src/Support/helpers.php';

use App\Database\Connection;
use App\Database\Migration;
use App\Support\Config;
use App\Support\Env;

$config = Config::load($appRoot);
$pdo = Connection::connect($config->dbPath);
Migration::migrate($pdo);
Migration::syncAdmin($pdo, $config->adminUsername, $config->adminPassword);

$unsplashKey = Env::get('UNSPLASH_ACCESS_KEY');
$unsplashKey = is_string($unsplashKey) ? trim($unsplashKey) : '';

$techs = ['PHP', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'SQLite', 'PDO', 'HTMX', 'Python', 'Go', 'Rust', 'Vue', 'React', 'Astro', 'Bun', 'Elysia', 'Hono', 'Laravel', 'Node.js', 'Tailwind'];
$titles = ['Навчальний сайт', 'Лендінг', 'Адмінка', 'Каталог', 'Блог', 'Портфоліо', 'Магазин', 'Галерея', 'Дашборд', 'CRUD', 'REST API', 'SPA', 'Конвертер', 'Гра', 'Таймер', 'Калькулятор', 'Чат', 'Погода', 'Карти', 'Генератор'];
$descs = ['Простий навчальний проєкт.', 'Адаптивна верстка + чистий код.', 'Практика з формами та валідацією.', 'Демо CRUD + SQLite.', 'Дрібний інструмент.', 'Експеримент зі сучасними API.'];
$queries = ['nature', 'city', 'workspace', 'code', 'minimal', 'architecture', 'technology', 'web', 'design', 'mountains', 'ocean', 'forest', 'office', 'coffee', 'abstract', 'night', 'travel', 'space', 'gradient', 'cityscape'];

$unsplashPool = [];
if ($unsplashKey !== '') {
    foreach ($queries as $qi => $query) {
        $unsplashPool = array_merge($unsplashPool, fetchUnsplash($query, 3, $unsplashKey));
    }
}

$pdo->exec('DELETE FROM projects');
$pdo->exec("DELETE FROM sqlite_sequence WHERE name = 'projects'");

$insert = $pdo->prepare(
    'INSERT INTO projects (title, description, image_path, github_url, site_url, tags, sort_order, is_active, slug)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
);

$baseUrl = rtrim($config->publicUrl, '/');
$pdo->beginTransaction();

for ($i = 1; $i <= 50; $i++) {
    $title = $titles[array_rand($titles)] . ' #' . $i;
    $slugBase = slugify($title);
    $slug = $slugBase;
    $n = 2;
    while (slugExists($pdo, $slug)) {
        $slug = $slugBase . '-' . $n;
        $n++;
    }

    $pick = array_rand($techs, 3);
    $tags = implode(', ', array_map(static fn (int $k): string => $techs[$k], $pick));

    $imagePath = null;
    if ($unsplashPool !== []) {
        $imagePath = $unsplashPool[($i - 1) % count($unsplashPool)];
    }

    $insert->execute([
        $title,
        $descs[array_rand($descs)],
        $imagePath,
        'https://github.com/octocat/Hello-World',
        '',
        $tags,
        $i,
        random_int(0, 9) === 0 ? 0 : 1,
        $slug,
    ]);
}

$pdo->commit();

$pdo->beginTransaction();
$update = $pdo->prepare('UPDATE projects SET site_url = ? WHERE id = ?');
foreach ($pdo->query('SELECT id, slug FROM projects') as $row) {
    $update->execute([$baseUrl . '/projects/' . $row['slug'], (int) $row['id']]);
}
$pdo->commit();

$total = (int) $pdo->query('SELECT COUNT(*) FROM projects')->fetchColumn();
$active = (int) $pdo->query('SELECT COUNT(*) FROM projects WHERE is_active = 1')->fetchColumn();
$withImage = (int) $pdo->query('SELECT COUNT(*) FROM projects WHERE image_path IS NOT NULL AND image_path <> \'\'')->fetchColumn();

fwrite(STDOUT, "Seeded {$total} projects ({$active} active, {$withImage} with images, Unsplash pool=" . count($unsplashPool) . ")\n");

function slugExists(\PDO $pdo, string $slug): bool
{
    $stmt = $pdo->prepare('SELECT 1 FROM projects WHERE slug = ?');
    $stmt->execute([$slug]);

    return $stmt->fetchColumn() !== false;
}

/**
 * @return list<string>
 */
function fetchUnsplash(string $query, int $perPage, string $key): array
{
    $url = 'https://api.unsplash.com/search/photos?query=' . rawurlencode($query) . '&per_page=' . $perPage . '&orientation=landscape';

    $context = stream_context_create([
        'http' => [
            'method' => 'GET',
            'timeout' => 10,
            'header' => implode("\r\n", [
                'Authorization: Client-ID ' . $key,
                'Accept-Version: v1',
                'User-Agent: php-portfolio-seed',
            ]),
            'ignore_errors' => true,
        ],
    ]);

    try {
        $body = @file_get_contents($url, false, $context);
    } catch (\Throwable) {
        return [];
    }

    if (!is_string($body) || $body === '') {
        return [];
    }

    try {
        $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
    } catch (\JsonException) {
        return [];
    }

    if (!is_array($data['results'] ?? null)) {
        return [];
    }

    $urls = [];
    foreach ($data['results'] as $photo) {
        $regular = $photo['urls']['regular'] ?? $photo['urls']['small'] ?? null;
        if (is_string($regular) && filter_var($regular, FILTER_VALIDATE_URL) && str_starts_with(strtolower($regular), 'https://')) {
            $urls[] = $regular;
        }
    }

    return $urls;
}
