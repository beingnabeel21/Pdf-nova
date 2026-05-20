<?php

namespace App\Core;

class Router
{
    private array $routes = [];
    private Request $request;
    private Response $response;

    public function __construct(Request $request, Response $response)
    {
        $this->request = $request;
        $this->response = $response;
    }

    public function get(string $path, array $handler): void
    {
        $this->addRoute('GET', $path, $handler);
    }

    public function post(string $path, array $handler): void
    {
        $this->addRoute('POST', $path, $handler);
    }

    public function put(string $path, array $handler): void
    {
        $this->addRoute('PUT', $path, $handler);
    }

    public function delete(string $path, array $handler): void
    {
        $this->addRoute('DELETE', $path, $handler);
    }

    private function addRoute(string $method, string $path, array $handler): void
    {
        // Convert route parameters e.g., /user/{name} to regex
        $pathRegex = preg_replace('/\{([a-zA-Z0-9_]+)\}/', '(?P<\1>[a-zA-Z0-9_-]+)', $path);
        
        $this->routes[] = [
            'method' => $method,
            'path' => '#^' . $pathRegex . '$#',
            'handler' => $handler,
            'originalPath' => $path
        ];
    }

    public function dispatch(): void
    {
        $uri = $this->request->getUri();
        $method = $this->request->getMethod();
        
        // Handle CORS Preflight
        if ($method === 'OPTIONS') {
            $this->handleCorsPreflight();
            return;
        }

        $this->addCorsHeaders();

        foreach ($this->routes as $route) {
            if ($route['method'] === $method && preg_match($route['path'], $uri, $matches)) {
                $params = [];
                foreach ($matches as $key => $value) {
                    if (is_string($key)) {
                        $params[$key] = $value;
                    }
                }

                $controllerName = $route['handler'][0];
                $action = $route['handler'][1];
                
                try {
                    $controller = new $controllerName();
                    $result = call_user_func_array([$controller, $action], array_merge([$this->request, $this->response], array_values($params)));
                    
                    if ($result instanceof Response) {
                        $result->send();
                    }
                } catch (\Exception $e) {
                    if (!headers_sent()) {
                        http_response_code(500);
                        header('Content-Type: application/json; charset=UTF-8');
                    }
                    echo json_encode(['error' => $e->getMessage()]);
                }
                
                return;
            }
        }

        // 404 Not Found
        $this->response->json(['error' => 'Not Found'], 404)->send();
    }
    
    private function addCorsHeaders(): void
    {
        $config = require BASE_PATH . '/config/app.php';
        $origin = $this->request->getHeader('Origin');
        
        if (in_array($origin, $config['cors']['allowed_origins'])) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Access-Control-Allow-Credentials: true');
        }
    }

    private function handleCorsPreflight(): void
    {
        $config = require BASE_PATH . '/config/app.php';
        $origin = $this->request->getHeader('Origin');

        if (in_array($origin, $config['cors']['allowed_origins'])) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Access-Control-Allow-Methods: ' . implode(', ', $config['cors']['allowed_methods']));
            header('Access-Control-Allow-Headers: ' . implode(', ', $config['cors']['allowed_headers']));
            header('Access-Control-Allow-Credentials: true');
            header('Access-Control-Max-Age: 86400');
        }
        
        http_response_code(204);
        exit;
    }
}
