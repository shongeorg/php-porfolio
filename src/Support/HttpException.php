<?php

declare(strict_types=1);

namespace App\Support;

final class HttpException extends \RuntimeException
{
    public function __construct(
        public readonly int $status,
        string $message = '',
        public readonly string $publicMessage = '',
    ) {
        parent::__construct($message !== '' ? $message : self::defaultMessage($status));
    }

    private static function defaultMessage(int $status): string
    {
        return match ($status) {
            400 => 'Bad Request',
            403 => 'Forbidden',
            404 => 'Not Found',
            405 => 'Method Not Allowed',
            422 => 'Unprocessable Content',
            500 => 'Internal Server Error',
            default => 'HTTP Error',
        };
    }

    public function userMessage(): string
    {
        return $this->publicMessage !== '' ? $this->publicMessage : $this->getMessage();
    }
}
