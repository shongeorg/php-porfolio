<?php

declare(strict_types=1);

namespace App\Support;

/**
 * PHP native session handling with secure defaults appropriate for local HTTP dev.
 * No custom session handler, no database-backed sessions, no JWT.
 */
final class Session
{
    private const ADMIN_KEY = '_admin_authenticated';
    private const ADMIN_USER_KEY = '_admin_username';
    private const CSRF_KEY = '_csrf_token';
    private const FLASH_KEY = '_flash';

    public static function start(string $savePath): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        if (!is_dir($savePath) && !@mkdir($savePath, 0775, true) && !is_dir($savePath)) {

            $savePath = '';
        }


        @ini_set('session.use_strict_mode', '1');
        @ini_set('session.use_only_cookies', '1');
        @ini_set('session.cookie_httponly', '1');
        @ini_set('session.cookie_samesite', 'Lax');
        @ini_set('session.cookie_secure', '0');
        @ini_set('session.cookie_path', '/');
        @ini_set('session.name', 'portfolio_session');
        @ini_set('session.use_trans_sid', '0');

        if ($savePath !== '') {
            @ini_set('session.save_path', $savePath);
            @session_save_path($savePath);
        }

        @session_start();
    }

    public static function regenerate(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_regenerate_id(true);
        }
    }

    public static function destroy(): void
    {
        $_SESSION = [];

        if (session_status() === PHP_SESSION_ACTIVE) {
            if (ini_get('session.use_cookies')) {
                $params = session_get_cookie_params();
                setcookie(
                    session_name(),
                    '',
                    time() - 42000,
                    $params['path'],
                    $params['domain'],
                    $params['secure'],
                    $params['httponly']
                );
            }

            session_destroy();
        }
    }



    public static function loginAdmin(string $username): void
    {
        self::regenerate();
        $_SESSION[self::ADMIN_KEY] = true;
        $_SESSION[self::ADMIN_USER_KEY] = $username;

        unset($_SESSION[self::CSRF_KEY]);
    }

    public static function logoutAdmin(): void
    {
        self::destroy();
        self::start(Config::current()->storagePath . '/sessions');
        self::regenerate();
    }

    public static function isAdmin(): bool
    {
        return ($_SESSION[self::ADMIN_KEY] ?? false) === true;
    }

    public static function adminUsername(): string
    {
        $name = $_SESSION[self::ADMIN_USER_KEY] ?? '';

        return is_string($name) ? $name : '';
    }



    public static function csrfToken(): string
    {
        if (empty($_SESSION[self::CSRF_KEY]) || !is_string($_SESSION[self::CSRF_KEY])) {
            $_SESSION[self::CSRF_KEY] = bin2hex(random_bytes(32));
        }

        return $_SESSION[self::CSRF_KEY];
    }

    public static function csrfTokenOrNull(): ?string
    {
        $token = $_SESSION[self::CSRF_KEY] ?? null;

        return is_string($token) && $token !== '' ? $token : null;
    }

    public static function resetCsrf(): void
    {
        unset($_SESSION[self::CSRF_KEY]);
    }



    public static function flash(string $type, string $message): void
    {
        $_SESSION[self::FLASH_KEY] = ['type' => $type, 'message' => $message];
    }

    /**
     * @return array{type: string, message: string}|null
     */
    public static function takeFlash(): ?array
    {
        $flash = $_SESSION[self::FLASH_KEY] ?? null;
        unset($_SESSION[self::FLASH_KEY]);

        if (is_array($flash) && isset($flash['type'], $flash['message'])) {
            return ['type' => (string) $flash['type'], 'message' => (string) $flash['message']];
        }

        return null;
    }
}
