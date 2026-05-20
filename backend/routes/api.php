<?php

/** @var \App\Core\Router $router */

$router->get('/', [\App\Controllers\DashboardController::class, 'index']);

// Auth Routes
$router->post('/api/auth/register', [\App\Controllers\AuthController::class, 'register']);
$router->post('/api/auth/login', [\App\Controllers\AuthController::class, 'login']);
$router->post('/api/auth/logout', [\App\Controllers\AuthController::class, 'logout']);

// Application Routes (Require Auth via Middleware in a real app)
$router->get('/api/user/profile', [\App\Controllers\AuthController::class, 'profile']);
$router->get('/api/dashboard/stats', [\App\Controllers\DashboardController::class, 'stats']);

// Tool/AI Routes
$router->post('/api/tools/analyze', [\App\Controllers\AIController::class, 'analyze']);
$router->post('/api/tools/process-pdf', [\App\Controllers\ToolController::class, 'processPdf']);

// PDF Compression and Locking (Ghostscript backend)
$router->get('/api/tools/compress-pdf/check', [\App\Controllers\CompressController::class, 'checkGhostscript']);
$router->post('/api/tools/compress-pdf', [\App\Controllers\CompressController::class, 'compress']);
$router->post('/api/tools/lock-pdf', [\App\Controllers\CompressController::class, 'lock']);
$router->post('/api/tools/unlock-pdf', [\App\Controllers\CompressController::class, 'unlock']);

// Subscription Routes
$router->get('/api/subscription/status', [\App\Controllers\SubscriptionController::class, 'status']);
$router->post('/api/subscription/create', [\App\Controllers\SubscriptionController::class, 'create']);

// Admin Routes
$router->get('/api/admin/users', [\App\Controllers\AdminController::class, 'users']);
$router->get('/api/admin/stats', [\App\Controllers\AdminController::class, 'systemStats']);


// New Tool Routes
$router->post('/api/page-number', [\Backend\Tools\PageNumber\PageNumberController::class, 'process']);
$router->post('/api/images-to-pdf', [\Backend\Tools\ImagesToPdf\ImagesToPdfController::class, 'process']);
$router->post('/api/metadata', [\Backend\Tools\MetadataEditor\MetadataController::class, 'process']);
$router->post('/api/html-to-pdf', [\Backend\Tools\HtmlToPdf\HtmlToPdfController::class, 'process']);
$router->post('/api/excel-to-pdf', [\Backend\Tools\ExcelToPdf\ExcelToPdfController::class, 'process']);
$router->post('/api/sign-pdf', [\Backend\Tools\SignPdf\SignPdfController::class, 'process']);

