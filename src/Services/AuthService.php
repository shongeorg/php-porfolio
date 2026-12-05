<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\AdminRepository;
use App\Support\Config;
use App\Support\Session;

/**
 * Session-based admin authentication. No JWT, no plaintext passwords in the DB.
 * Credentials come from the environment (ADMIN_USERNAME / ADMIN_PASSWORD),
 * mirrored into a hashed `admins` table.
 */
final class AuthService
{
    public function __construct(
        private readonly Config $config,
        private readonly ?AdminRepository $admins = null,
    ) {
    }

    public function attempt(string $username, string $password): bool
    {
        $usernameOk = hash_equals($this->config->adminUsername, $username);

        $hash = password_hash($this->config->adminPassword, PASSWORD_DEFAULT);
        $passwordOk = password_verify($password, $hash);

        if ($usernameOk && $passwordOk) {
            Session::loginAdmin($this->config->adminUsername);

            return true;
        }

        if ($this->admins !== null && $this->admins->verify($username, $password)) {
            Session::loginAdmin($username);

            return true;
        }

        return false;
    }

    public function isAdmin(): bool
    {
        return Session::isAdmin();
    }

    public function logout(): void
    {
        Session::logoutAdmin();
    }
}
