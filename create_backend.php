<?php

$tools = [
    'page-number' => 'PageNumberController.php',
    'images-to-pdf' => 'ImagesToPdfController.php',
    'metadata-editor' => 'MetadataController.php',
    'html-to-pdf' => 'HtmlToPdfController.php',
    'excel-to-pdf' => 'ExcelToPdfController.php',
    'sign-pdf' => 'SignPdfController.php'
];

$baseDir = __DIR__ . '/backend';

// Create base directories
$dirs = ['routes', 'controllers', 'services', 'utils', 'tools'];
foreach($dirs as $d) {
    if (!is_dir("$baseDir/$d")) mkdir("$baseDir/$d", 0777, true);
}

// Create tool directories and controllers
foreach($tools as $dir => $file) {
    $path = "$baseDir/tools/$dir";
    if (!is_dir($path)) mkdir($path, 0777, true);
    
    $className = str_replace('.php', '', $file);
    
    $content = "<?php\n\nnamespace Backend\\Tools\\" . str_replace('-', '', ucwords($dir, '-')) . ";\n\n";
    $content .= "use App\\Core\\Request;\nuse App\\Core\\Response;\n\n";
    $content .= "class $className\n{\n";
    $content .= "    public function process(Request \$request, Response \$response)\n    {\n";
    $content .= "        // TODO: Implement logic using respective libraries\n";
    $content .= "        \$response->json(['success' => true, 'message' => 'Processed successfully', 'data' => []])->send();\n";
    $content .= "    }\n}\n";
    
    file_put_contents("$path/$file", $content);
}

// Create Services
$servicesCode = "<?php\n\nnamespace Backend\\Services;\n\nclass FileService\n{\n    public static function validate(array \$file): bool {\n        return \$file['error'] === UPLOAD_ERR_OK && \$file['size'] < 10485760;\n    }\n}\n";
file_put_contents("$baseDir/services/FileService.php", $servicesCode);

// Add to routes
$routesPath = "$baseDir/routes/api.php";
$routesCode = file_get_contents($routesPath);

$newRoutes = <<<'PHP'
// New Tool Routes
$router->post('/api/page-number', [\Backend\Tools\PageNumber\PageNumberController::class, 'process']);
$router->post('/api/images-to-pdf', [\Backend\Tools\ImagesToPdf\ImagesToPdfController::class, 'process']);
$router->post('/api/metadata', [\Backend\Tools\MetadataEditor\MetadataController::class, 'process']);
$router->post('/api/html-to-pdf', [\Backend\Tools\HtmlToPdf\HtmlToPdfController::class, 'process']);
$router->post('/api/excel-to-pdf', [\Backend\Tools\ExcelToPdf\ExcelToPdfController::class, 'process']);
$router->post('/api/sign-pdf', [\Backend\Tools\SignPdf\SignPdfController::class, 'process']);
PHP;

if (strpos($routesCode, '/api/page-number') === false) {
    file_put_contents($routesPath, $routesCode . "\n" . $newRoutes . "\n");
}

echo "Created backend structure successfully.\n";
