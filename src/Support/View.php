<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Tiny PHP template renderer. No business logic in templates.
 */
final class View
{
    public static string $viewsPath = '';

    /**
     * Render a template to a string. Dot notation maps to directories.
     *
     * @param array<string, mixed> $data
     */
    public static function render(string $template, array $data = []): string
    {
        $file = self::$viewsPath . '/' . str_replace('.', '/', $template) . '.php';

        if (!is_file($file)) {
            throw new \RuntimeException('View not found: ' . $template);
        }

        $sandbox = static function (string $file, array $data): string {
            extract($data, EXTR_SKIP);
            ob_start();
            include $file;
            return (string) ob_get_clean();
        };

        return $sandbox($file, $data);
    }

    /**
     * Render a template inside the main layout.
     *
     * @param array<string, mixed> $data
     */
    public static function page(string $template, array $data = [], string $layout = 'layouts.app'): string
    {
        $content = self::render($template, $data);

        return self::render($layout, $data + ['content' => $content]);
    }

    /**
     * Render a standalone fragment (no layout).
     *
     * @param array<string, mixed> $data
     */
    public static function fragment(string $template, array $data = []): string
    {
        return self::render($template, $data);
    }
}
