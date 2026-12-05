<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Session-based CSRF protection. Tokens are random, compared in constant time.
 */
final class Csrf
{
    public const FIELD_NAME = 'csrf_token';
    public const HEADER_NAME = 'X-CSRF-Token';

    public static function token(): string
    {
        return Session::csrfToken();
    }

    public static function field(): string
    {
        return '<input type="hidden" name="' . self::FIELD_NAME . '" value="' . e(self::token()) . '">';
    }

    public static function verify(Request $request): bool
    {
        $sessionToken = Session::csrfTokenOrNull();

        if ($sessionToken === null) {
            return false;
        }

        $posted = $request->post(self::FIELD_NAME);

        if (!is_string($posted) || $posted === '') {

            $posted = $request->header(strtolower(self::HEADER_NAME));
        }

        return is_string($posted) && $posted !== '' && hash_equals($sessionToken, $posted);
    }

    /**
     * Throw 403 if CSRF validation fails.
     */
    public static function check(Request $request): void
    {
        if (!self::verify($request)) {
            throw new HttpException(403, 'CSRF token mismatch', 'Сесія застаріла або CSRF-токен недійсний. Оновіть сторінку і спробуйте ще раз.');
        }
    }
}
