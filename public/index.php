<?php

declare(strict_types=1);

/**
 * Front controller.
 * Run with: php -S localhost:3000 -t public
 */

use App\Database\Connection;
use App\Database\Migration;
use App\Support\Config;
use App\Support\ErrorPresenter;
use App\Support\HttpException;
use App\Support\Logger;
use App\Support\Request;
use App\Support\Response;
use App\Support\Router;
use App\Support\Session;
use App\Support\View;

$appRoot = dirname(__DIR__);


spl_autoload_register(static function (string $class) use ($appRoot): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    $file = $appRoot . '/src/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

require $appRoot . '/src/Support/helpers.php';


$isCliServer = (php_sapi_name() === 'cli-server');

ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('html_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);


$storagePath = $appRoot . '/storage';
foreach (['', '/sessions', '/cache', '/logs'] as $sub) {
    $dir = $storagePath . $sub;
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
}


View::$viewsPath = $appRoot . '/views';

ini_set('error_log', $storagePath . '/logs/php-error.log');

set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    throw new \ErrorException($message, 0, $severity, $file, $line);
});

ob_start();

try {
    $config = Config::load($appRoot);

    ini_set('error_log', $config->storagePath . '/logs/php-error.log');

    View::$viewsPath = $config->viewsPath;


    Session::start($config->storagePath . '/sessions');


    $pdo = Connection::connect($config->dbPath);
    Migration::migrate($pdo);
    Migration::syncAdmin($pdo, $config->adminUsername, $config->adminPassword);

    $request = Request::fromGlobals();

    $router = new Router();
    $registerRoutes = require $appRoot . '/src/routes.php';
    $registerRoutes($router, $config, $pdo);

    $response = $router->dispatch($request);
} catch (HttpException $e) {
    $request = $request ?? Request::fromGlobals();
    Logger::error('HTTP ' . $e->status . ' on ' . $request->method . ' ' . $request->path . ': ' . $e->getMessage());
    $response = safeRender($request, $e->status, $e->userMessage());
} catch (\Throwable $e) {
    $request = $request ?? Request::fromGlobals();
    Logger::error('Uncaught error on ' . $request->method . ' ' . $request->path, $e);
    $response = safeRender($request, 500, 'Внутрішня помилка сервера. Спробуйте пізніше.');
}


if (ob_get_level() > 0) {
    ob_end_clean();
}

\App\Middleware\SecurityHeadersMiddleware::applyTo($response)->send();

/**
 * Render an error response; last-resort plain fallback if templates fail.
 */
function safeRender(Request $request, int $status, string $message): Response
{
    try {
        return ErrorPresenter::render($request, $status, $message);
    } catch (\Throwable) {
        return Response::html(
            '<!doctype html><html lang="uk"><meta charset="utf-8"><title>Помилка</title>'
            . '<h1>' . e((string) $status) . '</h1><p>' . e($message) . '</p>',
            $status
        );
    }
}
