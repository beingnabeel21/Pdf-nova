<?php

return [
    'name' => 'SaaS API',
    'env' => 'development', // 'production', 'development'
    'debug' => true,
    'url' => 'http://localhost:8000',
    'timezone' => 'UTC',
    'jwt_secret' => 'your-super-secret-jwt-key-here', // Change in production
    'cors' => [
        'allowed_origins' => [
            'http://localhost:5173', // Vite dev server
            'http://localhost:5174', // Vite alternative port
            'http://localhost:3000', // Alternative
        ],
        'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        'allowed_headers' => [
            'Content-Type',
            'Authorization',
            'X-Requested-With',
        ],
    ]
];
