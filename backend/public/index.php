<?php

// Defines the start of the application
define('BOOTSTRAP', microtime(true));
define('BASE_PATH', dirname(__DIR__));

// Enable error reporting in development
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Simple auto-loader to load classes from app directory
spl_autoload_register(function ($class) {
    // Convert namespace backslashes to directory separators
    $classPath = str_replace('\\', DIRECTORY_SEPARATOR, $class);
    // Base directory for the namespace prefix 'App\' is 'app/'
    if (strpos($classPath, 'App' . DIRECTORY_SEPARATOR) === 0) {
        $classPath = substr($classPath, 4);
        $file = BASE_PATH . DIRECTORY_SEPARATOR . 'app' . DIRECTORY_SEPARATOR . $classPath . '.php';
    } else {
        $file = BASE_PATH . DIRECTORY_SEPARATOR . $classPath . '.php';
    }

    if (file_exists($file)) {
        require $file;
    }
});

use App\Core\Router;
use App\Core\Request;
use App\Core\Response;

// Load Config
$appConfig = require BASE_PATH . '/config/app.php';
$dbConfig = require BASE_PATH . '/config/database.php';

// Initialize core components
$request = new Request();
$response = new Response();
$router = new Router($request, $response);

// Load API Routes
require BASE_PATH . '/routes/api.php';

// Dispatch Request
$router->dispatch();
