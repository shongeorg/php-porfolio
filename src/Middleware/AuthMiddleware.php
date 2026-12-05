<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Support\ErrorPresenter;
use App\Support\Request;
use App\Support\Response;
use App\Support\Session;

/**
 * Protects administrative routes. HX-Request is never trusted for auth.
 */
final class AuthMiddleware
{
    /**
     * @return Response|null null when allowed; Response when blocked
     */
    public static function requireAdmin(Request $request): ?Response
    {
        if (Session::isAdmin()) {
            return null;
        }


        if ($request->isHtmx()) {
            return Response::html(
                \App\Support\View::fragment('errors.fragment', [
                    'status' => 403,
                    'message' => 'Потрібна авторизація. Увійдіть в адмінку.',
                ]),
                403,
                ['HX-Redirect' => appUrl('admin/login')]
            );
        }


        if ($request->method === 'GET') {
            return Response::redirect(appUrl('admin/login'));
        }

        return ErrorPresenter::render($request, 403, 'Доступ заборонено. Потрібна авторизація.');
    }
}
