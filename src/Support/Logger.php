<?php

declare(strict_types=1);

namespace App\Support;

/**
 * Minimal local error logger. Never exposes details to end users.
 */
final class Logger
{
    public static function error(string $message, ?\Throwable $e = null): void
    {
        $line = sprintf(
            "[%s] %s%s\n",
            date('Y-m-d H:i:s'),
            $message,
            $e !== null ? ' | ' . $e::class . ': ' . $e->getMessage() : ''
        );

        if ($e !== null) {
            $line .= $e->getTraceAsString() . "\n";
        }

        $logDir = self::logDir();
        if ($logDir !== null) {
            @file_put_contents($logDir . '/error.log', $line, FILE_APPEND | LOCK_EX);
        }


        @error_log(rtrim($line));
    }

    private static function logDir(): ?string
    {
        try {
            $dir = Config::current()->storagePath . '/logs';
        } catch (\Throwable) {
            $dir = sys_get_temp_dir();
        }

        if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) {
            return null;
        }

        return $dir;
    }
}
