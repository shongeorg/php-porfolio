<?php

declare(strict_types=1);

namespace App\Services;

use App\Support\Config;

/**
 * Optional GitHub profile information.
 *
 * Talks to the public GitHub REST API (api.github.com) directly with a short
 * timeout, caches responses in storage/cache, and degrades gracefully: any
 * failure returns null / empty and the portfolio stays fully usable.
 *
 * Uses the configured GITHUB_USERNAME. No external API dependency for core
 * portfolio functionality; nothing here is required for the app to start.
 */
final class GitHubService
{
    private const API_BASE = 'https://api.github.com';
    private const TIMEOUT_SECONDS = 5;
    private const CACHE_TTL = 3600;
    private const USER_AGENT = 'php-portfolio-learning-project';

    public function __construct(
        private readonly string $username,
        private readonly string $cacheDir,
    ) {
    }

    public static function fromConfig(Config $config): self
    {
        $cacheDir = $config->storagePath . '/cache';
        if (!is_dir($cacheDir)) {
            @mkdir($cacheDir, 0775, true);
        }

        return new self($config->githubUsername, $cacheDir);
    }

    public function username(): string
    {
        return $this->username;
    }

    /**
     * GitHub profile for the configured user, or null on any failure.
     *
     * @return array{login: string, name: string, bio: string, avatarUrl: string, htmlUrl: string, location: string, followers: int, following: int, publicRepos: int, createdAt: string}|null
     */
    public function profile(): ?array
    {
        $data = $this->get('/users/' . rawurlencode($this->username), 'profile-' . $this->username);

        if ($data === null) {
            return null;
        }

        return self::parseProfile($data);
    }

    /**
     * Recent public repositories, newest first. Empty array on any failure.
     *
     * @return list<array{name: string, description: string, htmlUrl: string, language: string, stars: int, forks: int, updatedAt: string}>
     */
    public function repositories(int $limit = 6): array
    {
        $limit = max(1, min(100, $limit));
        $data = $this->get(
            '/users/' . rawurlencode($this->username) . '/repos?per_page=' . $limit . '&sort=updated&direction=desc',
            'repos-' . $this->username . '-' . $limit
        );

        if ($data === null || !is_array($data)) {
            return [];
        }

        return self::parseRepositories($data, $limit);
    }

    /**
     * Pure parser (testable). Returns null when the payload is not a profile.
     *
     * @param array<string, mixed> $data
     * @return array{login: string, name: string, bio: string, avatarUrl: string, htmlUrl: string, location: string, followers: int, following: int, publicRepos: int, createdAt: string}|null
     */
    public static function parseProfile(array $data): ?array
    {
        if (!isset($data['login']) || !is_string($data['login']) || $data['login'] === '') {
            return null;
        }

        $login = $data['login'];

        return [
            'login' => $login,
            'name' => self::str($data['name'] ?? null, $login),
            'bio' => self::str($data['bio'] ?? null, ''),
            'avatarUrl' => self::safeImage($data['avatar_url'] ?? null),
            'htmlUrl' => self::safeLink($data['html_url'] ?? null, 'https://github.com/' . rawurlencode($login)),
            'location' => self::str($data['location'] ?? null, ''),
            'followers' => self::int($data['followers'] ?? 0),
            'following' => self::int($data['following'] ?? 0),
            'publicRepos' => self::int($data['public_repos'] ?? 0),
            'createdAt' => self::str($data['created_at'] ?? null, ''),
        ];
    }

    /**
     * Pure parser (testable).
     *
     * @param array<int, mixed> $data
     * @return list<array{name: string, description: string, htmlUrl: string, language: string, stars: int, forks: int, updatedAt: string}>
     */
    public static function parseRepositories(array $data, int $limit = 6): array
    {
        $repos = [];

        foreach ($data as $repo) {
            if (!is_array($repo) || !isset($repo['name']) || !is_string($repo['name'])) {
                continue;
            }
            if (($repo['fork'] ?? false) === true || ($repo['private'] ?? false) === true) {
                continue;
            }

            $repos[] = [
                'name' => $repo['name'],
                'description' => self::str($repo['description'] ?? null, ''),
                'htmlUrl' => self::safeLink($repo['html_url'] ?? null, ''),
                'language' => self::str($repo['language'] ?? null, ''),
                'stars' => self::int($repo['stargazers_count'] ?? 0),
                'forks' => self::int($repo['forks_count'] ?? 0),
                'updatedAt' => self::str($repo['updated_at'] ?? null, ''),
            ];

            if (count($repos) >= $limit) {
                break;
            }
        }

        return $repos;
    }

    /**
     * Fetch JSON from the GitHub API with file caching + stale fallback.
     *
     * @return array<string, mixed>|list<mixed>|null
     */
    private function get(string $path, string $cacheKey): ?array
    {
        $cacheFile = $this->cacheDir . '/gh-' . preg_replace('/[^A-Za-z0-9_-]/', '_', $cacheKey) . '.json';


        if (is_file($cacheFile) && (time() - (int) filemtime($cacheFile)) < self::CACHE_TTL) {
            $cached = self::decode((string) @file_get_contents($cacheFile));
            if ($cached !== null) {
                return $cached;
            }
        }

        $body = $this->httpGet(self::API_BASE . $path);

        if ($body !== null) {
            $data = self::decode($body);
            if ($data !== null) {
                @file_put_contents($cacheFile, $body, LOCK_EX);

                return $data;
            }
        }


        if (is_file($cacheFile)) {
            return self::decode((string) @file_get_contents($cacheFile));
        }

        return null;
    }

    private function httpGet(string $url): ?string
    {
        $context = stream_context_create([
            'http' => [
                'method' => 'GET',
                'timeout' => self::TIMEOUT_SECONDS,
                'header' => implode("\r\n", [
                    'User-Agent: ' . self::USER_AGENT,
                    'Accept: application/vnd.github+json',
                    'X-GitHub-Api-Version: 2022-11-28',
                ]),
                'ignore_errors' => false,
                'follow_location' => 1,
                'max_redirects' => 3,
            ],
            'ssl' => [
                'verify_peer' => true,
                'verify_peer_name' => true,
            ],
        ]);

        try {
            $body = @file_get_contents($url, false, $context);
        } catch (\Throwable) {
            return null;
        }

        if ($body === false || $body === '') {
            return null;
        }


        $status = 0;
        if (isset($http_response_header) && is_array($http_response_header)) {
            foreach ($http_response_header as $headerLine) {
                if (preg_match('#^HTTP/\S+\s+(\d{3})#', (string) $headerLine, $m)) {
                    $status = (int) $m[1];
                }
            }
        }

        if ($status !== 0 && ($status < 200 || $status >= 300)) {
            return null;
        }

        return $body;
    }

    /**
     * @return array<string, mixed>|list<mixed>|null
     */
    private static function decode(string $body): ?array
    {
        if ($body === '') {
            return null;
        }

        try {
            $data = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return null;
        }

        return is_array($data) ? $data : null;
    }

    private static function str(mixed $value, string $default): string
    {
        return is_string($value) && trim($value) !== '' ? trim($value) : $default;
    }

    private static function int(mixed $value): int
    {
        return is_numeric($value) ? (int) $value : 0;
    }

    private static function safeLink(mixed $value, string $default): string
    {
        if (!is_string($value) || $value === '') {
            return $default;
        }

        return isSafeUrl($value) ? $value : $default;
    }

    private static function safeImage(mixed $value): string
    {
        if (!is_string($value) || $value === '') {
            return '';
        }

        return isSafeUrl($value) ? $value : '';
    }
}
