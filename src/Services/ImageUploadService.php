<?php

declare(strict_types=1);

namespace App\Services;

/**
 * Secure local image uploads.
 *
 * - Only real image MIME types (detected from contents, not extension).
 * - SVG rejected. No PHP/HTML. Size-limited. is_uploaded_file().
 * - Random safe filename. Stored under storage/uploads. Path traversal impossible.
 */
final class ImageUploadService
{
    public const MAX_BYTES = 5 * 1024 * 1024;

    private const ALLOWED = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
        'image/avif' => 'avif',
    ];

    public function __construct(private readonly string $uploadsDir, private readonly string $publicPrefix = '/uploads')
    {
    }

    public static function make(string $storagePath): self
    {
        $dir = $storagePath . '/uploads';
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }

        return new self($dir, '/uploads');
    }

    /**
     * @param array<string, mixed> $file $_FILES entry
     * @return array{ok: bool, error: ?string, path: ?string}
     */
    public function store(array $file): array
    {
        if (!isset($file['error']) || !isset($file['tmp_name']) || !isset($file['name'])) {
            return ['ok' => false, 'error' => 'Некоректний файл.', 'path' => null];
        }

        $error = (int) $file['error'];
        if ($error === UPLOAD_ERR_NO_FILE) {
            return ['ok' => false, 'error' => null, 'path' => null];
        }
        if ($error !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'error' => 'Не вдалося завантажити файл (код ' . $error . ').', 'path' => null];
        }

        $tmp = (string) $file['tmp_name'];
        if ($tmp === '' || !is_uploaded_file($tmp)) {
            return ['ok' => false, 'error' => 'Недійсний завантажений файл.', 'path' => null];
        }

        $size = (int) ($file['size'] ?? 0);
        if ($size <= 0) {
            return ['ok' => false, 'error' => 'Порожній файл.', 'path' => null];
        }
        if ($size > self::MAX_BYTES) {
            return ['ok' => false, 'error' => 'Файл завеликий (максимум 5 МБ).', 'path' => null];
        }

        $mime = self::detectMime($tmp);
        if (!isset(self::ALLOWED[$mime])) {
            return ['ok' => false, 'error' => 'Дозволені лише зображення: JPEG, PNG, WebP, GIF, AVIF.', 'path' => null];
        }

        $ext = self::ALLOWED[$mime];
        $name = bin2hex(random_bytes(16)) . '.' . $ext;
        $dest = $this->uploadsDir . '/' . $name;

        if (!is_dir($this->uploadsDir) && !@mkdir($this->uploadsDir, 0775, true) && !is_dir($this->uploadsDir)) {
            return ['ok' => false, 'error' => 'Немає доступу до сховища зображень.', 'path' => null];
        }

        if (!@move_uploaded_file($tmp, $dest)) {
            return ['ok' => false, 'error' => 'Не вдалося зберегти зображення.', 'path' => null];
        }

        @chmod($dest, 0644);

        return ['ok' => true, 'error' => null, 'path' => $this->publicPrefix . '/' . $name];
    }

    /**
     * Delete a previously uploaded local file, only if it is inside uploads.
     */
    public function deleteIfUploaded(?string $publicPath): void
    {
        if ($publicPath === null || !$this->isUploadedPath($publicPath)) {
            return;
        }

        $name = basename($publicPath);
        $file = $this->uploadsDir . '/' . $name;
        if (is_file($file)) {
            @unlink($file);
        }
    }

    public function isUploadedPath(string $path): bool
    {
        $normalized = $path;
        return str_starts_with($normalized, rtrim($this->publicPrefix, '/') . '/')
            || str_starts_with($normalized, '/storage/uploads/');
    }

    /**
     * @return array<string, mixed>|null
     */
    public function resolveForServe(string $name): ?array
    {
        $name = basename($name);
        if ($name === '' || !preg_match('/^[A-Za-z0-9_.-]+$/', $name) || str_contains($name, '..')) {
            return null;
        }

        $file = $this->uploadsDir . '/' . $name;
        $realDir = realpath($this->uploadsDir);
        $realFile = realpath($file);

        if ($realDir === false || $realFile === false || !is_file($realFile)) {
            return null;
        }
        if (!str_starts_with($realFile, $realDir . DIRECTORY_SEPARATOR)) {
            return null;
        }

        $mime = self::detectMime($realFile);
        if (!in_array($mime, array_keys(self::ALLOWED), true)) {
            return null;
        }

        return ['file' => $realFile, 'mime' => $mime, 'size' => (int) filesize($realFile)];
    }

    public static function detectMime(string $path): string
    {
        if (function_exists('finfo_open')) {
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            if ($finfo !== false) {
                $mime = finfo_file($finfo, $path);
                finfo_close($finfo);
                if (is_string($mime) && $mime !== '') {
                    return strtolower($mime);
                }
            }
        }

        if (function_exists('mime_content_type')) {
            $mime = @mime_content_type($path);
            if (is_string($mime) && $mime !== '') {
                return strtolower($mime);
            }
        }

        return '';
    }
}
