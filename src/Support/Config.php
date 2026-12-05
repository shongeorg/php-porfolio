<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Immutable application configuration loaded from .env (with real-env overrides).
 *
 * Every value has a safe default so unused or missing configuration never
 * causes a runtime error. JWT_* values, when present, are simply ignored:
 * authentication uses PHP sessions, not JWT.
 */
final class Config
{
    private static ?self $current = null;

    public function __construct(
        public readonly string $basePath,
        public readonly string $publicPath,
        public readonly string $storagePath,
        public readonly string $dataPath,
        public readonly string $viewsPath,
        public readonly int $port,
        public readonly string $publicUrl,
        public readonly string $dbPath,
        public readonly string $adminUsername,
        public readonly string $adminPassword,
        public readonly string $githubUsername,
        public readonly string $appEnv,
    ) {
    }

    public static function load(string $basePath): self
    {
        $basePath = rtrim($basePath, '/');
        Env::load($basePath . '/.env');
        Env::loadAdditional($basePath . '/.env.local');

        $storagePath = $basePath . '/storage';

        $dbPath = Env::get('DB_PATH', 'storage/portfolio.sqlite') ?? 'storage/portfolio.sqlite';
        $dbPath = self::resolvePath($basePath, $dbPath);

        $port = (int) (Env::get('PORT', '3000') ?? '3000');
        if ($port <= 0 || $port > 65535) {
            $port = 3000;
        }

        $publicUrl = Env::get('PUBLIC_URL', 'http://localhost:' . $port) ?? ('http://localhost:' . $port);
        $publicUrl = rtrim(trim($publicUrl), '/');
        if ($publicUrl === '') {
            $publicUrl = 'http://localhost:' . $port;
        }

        $config = new self(
            basePath: $basePath,
            publicPath: $basePath . '/public',
            storagePath: $storagePath,
            dataPath: $basePath . '/data',
            viewsPath: $basePath . '/views',
            port: $port,
            publicUrl: $publicUrl,
            dbPath: $dbPath,
            adminUsername: Env::get('ADMIN_USERNAME', 'admin') ?? 'admin',
            adminPassword: Env::get('ADMIN_PASSWORD', 'admin') ?? 'admin',
            githubUsername: self::sanitizeGithubUsername(Env::get('GITHUB_USERNAME', 'octocat') ?? 'octocat'),
            appEnv: Env::get('APP_ENV', 'local') ?? 'local',
        );

        self::$current = $config;

        return $config;
    }

    public static function current(): self
    {
        if (self::$current === null) {
            throw new \RuntimeException('Config has not been loaded yet.');
        }

        return self::$current;
    }

    /**
     * Sanitize a GitHub username: GitHub logins are [A-Za-z0-9-], <= 39 chars.
     */
    private static function sanitizeGithubUsername(string $username): string
    {
        $username = trim($username, "@ \t\n\r\0\x0B");
        $username = preg_replace('/[^A-Za-z0-9-]/', '', $username) ?? '';

        if ($username === '') {
            return 'octocat';
        }

        return mb_substr($username, 0, 39);
    }

    private static function resolvePath(string $basePath, string $path): string
    {
        if ($path === ':memory:') {
            return $path;
        }


        if (str_starts_with($path, '/') || preg_match('#^[A-Za-z]:[\\\\/]#', $path)) {
            return $path;
        }

        return $basePath . '/' . ltrim($path, '/');
    }
}
