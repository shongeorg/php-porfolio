<?php

declare(strict_types=1);

namespace App\Support;

final class Response
{
    /**
     * @param array<string, string> $headers
     */
    public function __construct(
        public readonly int $status = 200,
        public readonly string $body = '',
        public readonly array $headers = [],
    ) {
    }

    /**
     * @param array<string, string> $headers
     */
    public static function html(string $body, int $status = 200, array $headers = []): self
    {
        return new self($status, $body, ['Content-Type' => 'text/html; charset=utf-8'] + $headers);
    }

    public static function redirect(string $location, int $status = 303): self
    {
        return new self($status, '', ['Location' => $location]);
    }

    public static function noContent(): self
    {
        return new self(204, '');
    }

    public function withHeader(string $name, string $value): self
    {
        return new self($this->status, $this->body, $this->headers + [$name => $value]);
    }

    public function send(): void
    {
        http_response_code($this->status);

        if ($this->status === 204) {
            return;
        }

        $hasContentType = false;
        foreach ($this->headers as $name => $value) {
            header($name . ': ' . $value);
            if (strtolower($name) === 'content-type') {
                $hasContentType = true;
            }
        }

        if (!$hasContentType && $this->body !== '') {
            header('Content-Type: text/html; charset=utf-8');
        }

        echo $this->body;
    }
}
