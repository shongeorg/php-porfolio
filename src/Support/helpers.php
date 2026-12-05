<?php

declare(strict_types=1);

/**
 * Escape a value for safe output inside HTML text or attribute values.
 */
function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Validate that a URL is safe to render/store.
 * Only absolute http:// and https:// URLs are allowed.
 * Empty string is considered valid (field is optional).
 */
function isSafeUrl(string $url): bool
{
    $url = trim($url);

    if ($url === '') {
        return true;
    }


    if (preg_match('/^[a-z][a-z0-9+.-]*:/i', $url, $m)) {
        $scheme = strtolower(rtrim($m[0], ':'));
        if ($scheme !== 'http' && $scheme !== 'https') {
            return false;
        }
    } else {

        return false;
    }

    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        return false;
    }

    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));

    return $scheme === 'http' || $scheme === 'https';
}

/**
 * Validate a project image reference.
 * Accepts safe absolute http(s) URLs or safe local public paths.
 * Rejects path traversal, backslashes, schemes other than http(s) and
 * anything that could escape the public directory.
 */
function isSafeImagePath(string $path): bool
{
    $path = trim($path);

    if ($path === '') {
        return true;
    }


    if (preg_match('#^https?://#i', $path)) {
        return isSafeUrl($path);
    }


    if (str_contains($path, '..')) {
        return false;
    }
    if (str_contains($path, '\\')) {
        return false;
    }
    if (str_contains($path, '://') || str_contains($path, ':')) {
        return false;
    }
    if (preg_match('/[\x00-\x1F\x7F]/', $path)) {
        return false;
    }

    return preg_match('#^/?[A-Za-z0-9_\-./]+$#', $path) === 1;
}

/**
 * Build a URL for the application. Absolute http(s) values pass through.
 */
function appUrl(string $path = ''): string
{
    $base = rtrim(\App\Support\Config::current()->publicUrl, '/');

    if ($path === '') {
        return $base . '/';
    }

    if (preg_match('#^https?://#i', $path)) {
        return $path;
    }

    return $base . '/' . ltrim($path, '/');
}

/**
 * Normalize a comma-separated technology list: trim, drop empties, dedupe.
 *
 * @return list<string>
 */
function formatTags(string $tags): array
{
    $parts = preg_split('/[,\n;]+/', $tags) ?: [];
    $out = [];

    foreach ($parts as $part) {
        $part = trim($part);
        if ($part === '') {
            continue;
        }
        $key = mb_strtolower($part);
        if (!isset($out[$key])) {
            $out[$key] = $part;
        }
    }

    return array_values($out);
}

/**
 * Join a normalized tag list back into the storage format.
 */
function joinTags(array $tags): string
{
    return implode(', ', $tags);
}

/**
 * Hidden CSRF input markup.
 */
function csrf_field(): string
{
    return \App\Support\Csrf::field();
}

/**
 * Render SEO <head> tags for a page. Output formatting; data comes from SeoService.
 */
function render_seo(string $page = 'portfolio', ?array $override = null): string
{
    $seoService = \App\Services\SeoService::fromConfig(\App\Support\Config::current());
    $site = $seoService->siteUrl();
    $meta = $override ?? $seoService->forPage($page);

    $title = e($meta['title'] ?? 'Портфоліо розробника');
    $description = e($meta['description'] ?? '');
    $keywords = e($meta['keywords'] ?? '');
    $robots = e($meta['robots'] ?? 'index, follow');
    $author = e($meta['author'] ?? '');
    $themeColor = e($meta['themeColor'] ?? '#4f46e5');
    $canonical = e($meta['canonical'] ?? ($site . '/'));
    $siteName = e($seoService->siteName());
    $locale = e($seoService->locale());
    $ogType = e($seoService->ogType());
    $twitterCard = e($seoService->twitterCard());

    $out = '';
    $out .= '<title>' . $title . '</title>' . "\n";
    $out .= '<meta name="description" content="' . $description . '">' . "\n";
    $out .= '<meta name="keywords" content="' . $keywords . '">' . "\n";
    $out .= '<meta name="robots" content="' . $robots . '">' . "\n";
    $out .= '<meta name="author" content="' . $author . '">' . "\n";
    $out .= '<meta name="theme-color" content="' . $themeColor . '">' . "\n";
    $out .= '<link rel="canonical" href="' . $canonical . '">' . "\n";
    $out .= '<meta property="og:type" content="' . $ogType . '">' . "\n";
    $out .= '<meta property="og:locale" content="' . $locale . '">' . "\n";
    $out .= '<meta property="og:site_name" content="' . $siteName . '">' . "\n";
    $out .= '<meta property="og:title" content="' . $title . '">' . "\n";
    $out .= '<meta property="og:description" content="' . $description . '">' . "\n";
    $out .= '<meta property="og:url" content="' . $canonical . '">' . "\n";
    $out .= '<meta name="twitter:card" content="' . $twitterCard . '">' . "\n";

    return $out;
}

/**
 * Format a stored ISO date for display (safe).
 */
function format_date(?string $date, string $format = 'd.m.Y'): string
{
    if ($date === null || trim($date) === '') {
        return '';
    }
    try {
        return (new \DateTimeImmutable($date))->format($format);
    } catch (\Throwable) {
        return '';
    }
}

/**
 * Build a safe URL slug from arbitrary text: lowercase ASCII, hyphens, no traversal.
 */
function slugify(string $value, string $fallback = 'project'): string
{
    $value = trim($value);
    if (function_exists('transliterator_transliterate')) {
        $value = transliterator_transliterate('Any-Latin; Latin-ASCII; Lower()', $value) ?: $value;
    } else {
        $value = mb_strtolower($value);
    }

    $value = preg_replace('/[^a-z0-9]+/', '-', strtolower($value)) ?? '';
    $value = trim($value, '-');

    if ($value === '') {
        return $fallback;
    }

    return mb_substr($value, 0, 80);
}
