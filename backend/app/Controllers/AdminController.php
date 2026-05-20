<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;

class AdminController
{
    public function users(Request $request, Response $response): Response
    {
        // Mock admin users listing
        $users = [
            ['id' => 1, 'name' => 'John Doe', 'email' => 'john@example.com', 'role' => 'admin'],
            ['id' => 2, 'name' => 'Jane Smith', 'email' => 'jane@example.com', 'role' => 'user'],
        ];

        return $response->json(['users' => $users]);
    }

    public function systemStats(Request $request, Response $response): Response
    {
        return $response->json([
            'active_users' => 15420,
            'mrr' => '$12,450',
            'server_load' => '34%',
            'error_rate' => '0.12%'
        ]);
    }
}
