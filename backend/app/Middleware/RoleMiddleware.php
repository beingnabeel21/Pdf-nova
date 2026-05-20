<?php

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;

class RoleMiddleware
{
    private string $requiredRole;

    // Passing dependencies manually since no DI container in this simple scaffold
    public function __construct(string $requiredRole = 'admin')
    {
        $this->requiredRole = $requiredRole;
    }

    public function handle(Request $request, Response $response): ?Response
    {
        // Assume AuthMiddleware ran first and attached user object/array
        // $user = $request->user ?? null;

        // Mock implementation
        $userRole = 'user'; // fetch from decoded token 
        
        if ($userRole !== $this->requiredRole) {
            return $response->json(['error' => 'Forbidden'], 403);
        }

        return null;
    }
}
