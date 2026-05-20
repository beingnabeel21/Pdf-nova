const fs = require('fs');
const path = require('path');

const tools = {
    'page-number': 'PageNumberController.php',
    'images-to-pdf': 'ImagesToPdfController.php',
    'metadata-editor': 'MetadataController.php',
    'html-to-pdf': 'HtmlToPdfController.php',
    'excel-to-pdf': 'ExcelToPdfController.php',
    'sign-pdf': 'SignPdfController.php'
};

const baseDir = path.join(__dirname, 'backend');

const dirs = ['routes', 'controllers', 'services', 'utils', 'tools'];
dirs.forEach(d => {
    const p = path.join(baseDir, d);
    if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

Object.keys(tools).forEach(dir => {
    const file = tools[dir];
    const _path = path.join(baseDir, 'tools', dir);
    if (!fs.existsSync(_path)) fs.mkdirSync(_path, { recursive: true });
    
    const className = file.replace('.php', '');
    const nsSuffix = dir.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
    let content = `<?php\n\nnamespace Backend\\Tools\\${nsSuffix};\n\n`;
    content += "use App\\Core\\Request;\nuse App\\Core\\Response;\n\n";
    content += `class ${className}\n{\n`;
    content += "    public function process(Request $request, Response $response)\n    {\n";
    content += "        // TODO: Implement logic using respective libraries\n";
    content += "        $response->json(['success' => true, 'message' => 'Processed successfully', 'data' => []])->send();\n";
    content += "    }\n}\n";
    
    fs.writeFileSync(path.join(_path, file), content);
});

const servicesCode = "<?php\n\nnamespace Backend\\Services;\n\nclass FileService\n{\n    public static function validate(array $file): bool {\n        return $file['error'] === UPLOAD_ERR_OK && $file['size'] < 10485760;\n    }\n}\n";
fs.writeFileSync(path.join(baseDir, 'services', 'FileService.php'), servicesCode);

const routesPath = path.join(baseDir, 'routes', 'api.php');
if (fs.existsSync(routesPath)) {
    let routesCode = fs.readFileSync(routesPath, 'utf8');
    const newRoutes = `
// New Tool Routes
$router->post('/api/page-number', [\\Backend\\Tools\\PageNumber\\PageNumberController::class, 'process']);
$router->post('/api/images-to-pdf', [\\Backend\\Tools\\ImagesToPdf\\ImagesToPdfController::class, 'process']);
$router->post('/api/metadata', [\\Backend\\Tools\\MetadataEditor\\MetadataController::class, 'process']);
$router->post('/api/html-to-pdf', [\\Backend\\Tools\\HtmlToPdf\\HtmlToPdfController::class, 'process']);
$router->post('/api/excel-to-pdf', [\\Backend\\Tools\\ExcelToPdf\\ExcelToPdfController::class, 'process']);
$router->post('/api/sign-pdf', [\\Backend\\Tools\\SignPdf\\SignPdfController::class, 'process']);
`;
    if (!routesCode.includes('/api/page-number')) {
        fs.writeFileSync(routesPath, routesCode + "\n" + newRoutes + "\n");
    }
}

console.log("Created backend structure successfully.");
