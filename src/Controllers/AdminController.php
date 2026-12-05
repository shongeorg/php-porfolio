<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Repositories\ProjectRepository;
use App\Support\Request;
use App\Support\Response;
use App\Support\Session;
use App\Support\View;

final class AdminController
{
    public function __construct(private readonly ProjectRepository $repo)
    {
    }

    public function dashboard(Request $request): Response
    {
        $stats = [
            'total' => $this->repo->count(),
            'active' => $this->repo->countActive(),
            'hidden' => $this->repo->count() - $this->repo->countActive(),
        ];

        return Response::html(View::page('admin.dashboard', [
            'title' => 'Панель адміністратора',
            'stats' => $stats,
            'username' => Session::adminUsername(),
            'flash' => Session::takeFlash(),
            'seoPage' => 'admin',
        ]));
    }
}
