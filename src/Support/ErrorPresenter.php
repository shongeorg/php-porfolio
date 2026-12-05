<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Consistent error rendering. Never leaks stack traces or filesystem paths.
 */
final class ErrorPresenter
{
    public static function render(Request $request, int $status, string $message): Response
    {
        if ($request->isHtmx()) {
            return Response::html(
                View::fragment('errors.fragment', ['status' => $status, 'message' => $message]),
                $status
            );
        }

        $view = match ($status) {
            403 => 'errors.403',
            404 => 'errors.404',
            405 => 'errors.405',
            500 => 'errors.500',
            default => 'errors.404',
        };

        return Response::html(
            View::page($view, [
                'status' => $status,
                'message' => $message,
                'seoPage' => match ($status) {
                    404 => '404',
                    default => 'portfolio',
                },
                'title' => match ($status) {
                    403 => 'Доступ заборонено',
                    404 => 'Сторінку не знайдено',
                    405 => 'Метод не підтримується',
                    500 => 'Помилка сервера',
                    default => 'Помилка',
                },
            ]),
            $status
        );
    }
}
