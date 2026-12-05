<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\ImageUploadService;
use App\Support\HttpException;
use App\Support\Request;
use App\Support\Response;

final class StorageController
{
    public function __construct(private readonly ImageUploadService $images)
    {
    }

    public function serveUpload(Request $request, array $params): Response
    {
        $name = (string) ($params['file'] ?? '');
        $resolved = $this->images->resolveForServe($name);

        if ($resolved === null) {
            throw new HttpException(404, 'Not Found', 'Файл не знайдено.');
        }

        $body = (string) @file_get_contents($resolved['file']);

        return new Response(200, $body, [
            'Content-Type' => $resolved['mime'],
            'Content-Length' => (string) $resolved['size'],
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'Content-Disposition' => 'inline; filename="' . $name . '"',
        ]);
    }
}
