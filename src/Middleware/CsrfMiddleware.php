<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Support\Csrf;
use App\Support\HttpException;
use App\Support\Request;

/**
 * Rejects state-changing requests without a valid CSRF token.
 */
final class CsrfMiddleware
{
    /**
     * @throws HttpException 403 on CSRF failure
     */
    public static function verify(Request $request): void
    {
        if (!Csrf::verify($request)) {
            throw new HttpException(
                403,
                'CSRF token mismatch',
                'Сесія застаріла або CSRF-токен недійсний. Оновіть сторінку і спробуйте ще раз.'
            );
        }
    }
}
