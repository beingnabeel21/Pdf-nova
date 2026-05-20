<?php

namespace App\Services;

use App\Models\User;
use App\Core\Security;

class AuthService
{
    private User $userModel;

    public function __construct()
    {
        $this->userModel = new User();
    }

    public function registerUser(array $data): bool
    {
        // Add business logic on top of data creation
        return $this->userModel->create($data);
    }

    public function validateCredentials(string $email, string $password): array|false
    {
        $user = $this->userModel->findByEmail($email);
        
        if ($user && Security::verifyPassword($password, $user['password'])) {
            return $user;
        }
        
        return false;
    }
}
