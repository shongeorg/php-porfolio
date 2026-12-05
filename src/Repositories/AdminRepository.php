<?php

declare(strict_types=1);

namespace App\Repositories;

/**
 * Persisted admin accounts (hashed passwords only). The primary source of
 * admin credentials is the environment; this table mirrors it for inspection
 * and is verified in addition.
 */
final class AdminRepository
{
    public function __construct(private readonly \PDO $pdo)
    {
    }

    public function verify(string $username, string $password): bool
    {
        $stmt = $this->pdo->prepare('SELECT password_hash FROM admins WHERE username = ?');
        $stmt->execute([$username]);
        $hash = $stmt->fetchColumn();

        if (!is_string($hash) || $hash === '') {
            return false;
        }

        return password_verify($password, $hash);
    }

    public function usernameExists(string $username): bool
    {
        $stmt = $this->pdo->prepare('SELECT 1 FROM admins WHERE username = ?');
        $stmt->execute([$username]);

        return $stmt->fetchColumn() !== false;
    }
}
