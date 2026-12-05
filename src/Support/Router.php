<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Small straightforward router.
 *
 * Patterns look like `/admin/projects/{id}/edit`; `{id}` captures one path segment.
 */
final class Router
{
    /** @var list<array{method: string, pattern: string, regex: string, handler: callable}> */
    private array $routes = [];

    /**
     * @param callable(Request, array<string, string>): Response $handler
     */
    public function add(string $method, string $pattern, callable $handler): void
    {
        $this->routes[] = [
            'method' => strtoupper($method),
            'pattern' => $pattern,
            'regex' => self::compile($pattern),
            'handler' => $handler,
        ];
    }

    public function get(string $pattern, callable $handler): void
    {
        $this->add('GET', $pattern, $handler);
    }

    public function post(string $pattern, callable $handler): void
    {
        $this->add('POST', $pattern, $handler);
    }

    public function dispatch(Request $request): Response
    {
        $pathMatched = false;
        $allowedMethods = [];

        foreach ($this->routes as $route) {
            if (!preg_match($route['regex'], $request->path, $matches)) {
                continue;
            }

            $pathMatched = true;
            $allowedMethods[] = $route['method'];

            if ($route['method'] !== $request->method) {
                continue;
            }

            $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);

            foreach ($params as $key => $value) {
                if (is_int($key)) {
                    unset($params[$key]);
                }
            }

            /** @var array<string, string> $params */
            return ($route['handler'])($request, $params);
        }

        if ($pathMatched) {
            throw new HttpException(405, 'Method Not Allowed', 'Метод не підтримується для цього маршруту.');
        }

        throw new HttpException(404, 'Not Found', 'Сторінку не знайдено.');
    }

    private static function compile(string $pattern): string
    {
        $quoted = preg_quote($pattern, '#');

        $quoted = str_replace(['\{', '\}'], ['{', '}'], $quoted);
        $regex = preg_replace_callback(
            '/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/',
            static fn (array $m): string => '(?P<' . $m[1] . '>[^/]+)',
            $quoted
        );

        return '#^' . $regex . '$#u';
    }
}
