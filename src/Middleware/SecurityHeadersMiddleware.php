<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Support\Response;

/**
 * Adds baseline security response headers.
 */
final class SecurityHeadersMiddleware
{
    /**
     * @param array<string, string> $headers
     * @return array<string, string>
     */
    public static function apply(array $headers): array
    {
        return $headers + [
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'DENY',
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'X-XSS-Protection' => '0',
            'Cross-Origin-Opener-Policy' => 'same-origin',
        ];
    }

    public static function applyTo(Response $response): Response
    {
        return new Response($response->status, $response->body, self::apply($response->headers));
    }
}
