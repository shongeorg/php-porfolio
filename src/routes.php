<?php

declare(strict_types=1);

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\HomeController;
use App\Controllers\ProjectController;
use App\Controllers\StorageController;
use App\Middleware\AuthMiddleware;
use App\Repositories\AdminRepository;
use App\Repositories\ProjectRepository;
use App\Services\AuthService;
use App\Services\ImageUploadService;
use App\Services\GitHubService;
use App\Services\ProjectService;
use App\Services\SeoService;
use App\Support\Config;
use App\Support\Request;
use App\Support\Response;
use App\Support\Router;

return static function (Router $router, Config $config, \PDO $pdo): void {
    $projects = new ProjectRepository($pdo);
    $projectService = new ProjectService($projects);
    $auth = new AuthService($config, new AdminRepository($pdo));
    $github = GitHubService::fromConfig($config);
    $seo = SeoService::fromConfig($config);

    $home = new HomeController($projects, $github, $seo);
    $authController = new AuthController($auth);
    $admin = new AdminController($projects);
    $projectController = new ProjectController($projects, $projectService, ImageUploadService::make($config->storagePath));
    $storageController = new StorageController(ImageUploadService::make($config->storagePath));
    $router->get('/uploads/{file}', static fn (Request $request, array $params): Response => $storageController->serveUpload($request, $params));
    $router->get('/storage/uploads/{file}', static fn (Request $request, array $params): Response => $storageController->serveUpload($request, $params));


    $router->get('/', static fn (Request $request): Response => $home->index($request));
    $router->get('/projects/{slug}', static fn (Request $request, array $params): Response => $home->show($request, $params));


    $protect = static function (callable $handler): callable {
        return static function (Request $request, array $params) use ($handler): Response {
            $blocked = AuthMiddleware::requireAdmin($request);
            if ($blocked !== null) {
                return $blocked;
            }

            return $handler($request, $params);
        };
    };


    $router->get('/admin/login', static fn (Request $request): Response => $authController->showLogin($request));
    $router->post('/admin/login', static fn (Request $request): Response => $authController->login($request));
    $router->post('/admin/logout', $protect(static fn (Request $request): Response => $authController->logout($request)));

    $router->get('/admin', $protect(static fn (Request $request): Response => $admin->dashboard($request)));

    $router->get('/admin/projects', $protect(static fn (Request $request): Response => $projectController->index($request)));
    $router->get('/admin/projects/create', $protect(static fn (Request $request): Response => $projectController->create($request)));
    $router->post('/admin/projects', $protect(static fn (Request $request): Response => $projectController->store($request)));

    $router->post('/admin/projects/reorder', $protect(static fn (Request $request): Response => $projectController->reorder($request)));
    $router->get('/admin/projects/{id}/edit', $protect(static fn (Request $request, array $params): Response => $projectController->edit($request, $params)));
    $router->post('/admin/projects/{id}/update', $protect(static fn (Request $request, array $params): Response => $projectController->update($request, $params)));
    $router->post('/admin/projects/{id}/delete', $protect(static fn (Request $request, array $params): Response => $projectController->destroy($request, $params)));
    $router->post('/admin/projects/{id}/visibility', $protect(static fn (Request $request, array $params): Response => $projectController->visibility($request, $params)));
};
