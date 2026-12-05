<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Middleware\CsrfMiddleware;
use App\Services\AuthService;
use App\Support\Request;
use App\Support\Response;
use App\Support\Session;
use App\Support\View;

final class AuthController
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    public function showLogin(Request $request): Response
    {
        if (Session::isAdmin()) {
            return Response::redirect(appUrl('admin'));
        }

        $form = View::fragment('admin.partials.login_form', [
            'errors' => [],
            'username' => '',
        ]);

        return Response::html(View::page('admin.login', [
            'title' => 'Вхід для адміністратора',
            'form' => $form,
            'seoPage' => 'admin-login',
        ]));
    }

    public function login(Request $request): Response
    {
        CsrfMiddleware::verify($request);

        $username = trim($request->string('username'));
        $rawPassword = $request->post('password', '');
        $password = is_string($rawPassword) ? $rawPassword : '';

        $errors = [];
        if ($username === '') {
            $errors[] = 'Введіть імʼя користувача.';
        }
        if ($password === '') {
            $errors[] = 'Введіть пароль.';
        }
        if (mb_strlen($username) > 200) {
            $errors[] = 'Задовге імʼя користувача.';
        }

        if ($errors === [] && !$this->auth->attempt($username, $password)) {
            $errors[] = 'Невірне імʼя користувача або пароль.';
        }

        if ($errors !== []) {
            if ($request->isHtmx()) {
                return Response::html(
                    View::fragment('admin.partials.login_feedback', ['errors' => $errors]),
                    422
                );
            }

            $form = View::fragment('admin.partials.login_form', [
                'errors' => $errors,
                'username' => $username,
            ]);

            return Response::html(View::page('admin.login', [
                'title' => 'Вхід для адміністратора',
                'form' => $form,
                'seoPage' => 'admin-login',
            ]), 422);
        }

        if ($request->isHtmx()) {
            return Response::html('', 200, ['HX-Redirect' => appUrl('admin')]);
        }

        return Response::redirect(appUrl('admin'));
    }

    public function logout(Request $request): Response
    {
        CsrfMiddleware::verify($request);

        $this->auth->logout();

        if ($request->isHtmx()) {
            return Response::html('', 200, ['HX-Redirect' => appUrl('admin/login')]);
        }

        return Response::redirect(appUrl('admin/login'));
    }
}
