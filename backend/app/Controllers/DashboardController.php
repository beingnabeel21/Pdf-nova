<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;

class DashboardController
{
    public function index(Request $request, Response $response): Response
    {
        return $response->json([
            'status' => 'success',
            'message' => 'SaaS Backend API is running',
            'version' => '1.0.0'
        ]);
    }

    public function stats(Request $request, Response $response): Response
    {
        // Mock data that would normally come from the database
        $stats = [
            'total_documents' => 142,
            'analyzed_documents' => 120,
            'storage_used_mb' => 45.5,
            'subscription_tier' => 'Pro',
            'recent_activity' => [
                ['id' => 1, 'action' => 'Document Analyzed', 'date' => '2026-02-24T10:00:00Z'],
                ['id' => 2, 'action' => 'PDF Uploaded', 'date' => '2026-02-23T15:30:00Z'],
            ]
        ];

        return $response->json(['data' => $stats]);
    }
}
