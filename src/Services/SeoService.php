<?php

declare(strict_types=1);

namespace App\Services;

use App\Support\Config;

/**
 * SEO metadata loaded from data/seo.json with safe fallbacks.
 */
final class SeoService
{
    /** @var array<string, mixed> */
    private array $data;

    private string $siteUrl;

    public function __construct(string $seoFile, string $siteUrl)
    {
        $this->siteUrl = rtrim($siteUrl, '/');
        $this->data = self::load($seoFile);
    }

    public static function fromConfig(Config $config): self
    {
        return new self($config->dataPath . '/seo.json', $config->publicUrl);
    }

    /** @return array<string, mixed> */
    private static function load(string $file): array
    {
        if (!is_file($file)) {
            return [];
        }

        try {
            $data = json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        } catch (\Throwable) {
            return [];
        }

        return is_array($data) ? $data : [];
    }

    /**
     * @return array{title: string, description: string, keywords: string, robots: string, author: string, themeColor: string, canonical: string}
     */
    public function forPage(string $page): array
    {
        $default = $this->data['meta']['default'] ?? [];
        $pageData = $this->data['pages'][$page] ?? [];

        if (!is_array($default)) {
            $default = [];
        }
        if (!is_array($pageData)) {
            $pageData = [];
        }

        $merged = array_merge($default, $pageData);

        return [
            'title' => $this->string($merged['title'] ?? null, 'Портфоліо розробника'),
            'description' => $this->string($merged['description'] ?? null, 'Моє портфоліо веб-розробника'),
            'keywords' => $this->string($merged['keywords'] ?? null, 'портфоліо, php, веб-розробка'),
            'robots' => $this->string($merged['robots'] ?? null, 'index, follow'),
            'author' => $this->string($merged['author'] ?? null, 'Пан Кіт'),
            'themeColor' => $this->string($merged['themeColor'] ?? null, '#4f46e5'),
            'canonical' => $this->rebaseUrl($this->string($merged['canonical'] ?? null, '')),
        ];
    }

    public function siteName(): string
    {
        return $this->string($this->data['site']['name'] ?? null, 'Портфоліо розробника');
    }

    public function siteUrl(): string
    {
        return $this->siteUrl !== '' ? $this->siteUrl : $this->string($this->data['site']['url'] ?? null, '');
    }

    public function locale(): string
    {
        return $this->string($this->data['meta']['openGraph']['locale'] ?? null, 'uk_UA');
    }

    public function ogType(): string
    {
        return $this->string($this->data['meta']['openGraph']['type'] ?? null, 'website');
    }

    public function twitterCard(): string
    {
        return $this->string($this->data['meta']['twitter']['card'] ?? null, 'summary_large_image');
    }

    /**
     * Rewrite canonical URLs that point at any old host onto PUBLIC_URL.
     */
    private function rebaseUrl(string $url): string
    {
        if ($url === '') {
            return '';
        }

        $path = parse_url($url, PHP_URL_PATH);
        $path = is_string($path) ? $path : '/';


        $query = parse_url($url, PHP_URL_QUERY);
        if (is_string($query) && $path === '/') {
            parse_str($query, $params);
            $page = $params['page'] ?? null;
            if (is_string($page) && $page !== '') {
                return match ($page) {
                    'portfolio', 'home' => $this->siteUrl . '/',
                    default => $this->siteUrl . '/' . $page,
                };
            }
        }

        return $this->siteUrl . $path;
    }

    private function string(mixed $value, string $default): string
    {
        return is_string($value) && trim($value) !== '' ? trim($value) : $default;
    }
}
