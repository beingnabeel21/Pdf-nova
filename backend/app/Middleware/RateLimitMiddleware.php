<?php

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;

class RateLimitMiddleware
{
    private int $maxRequests;
    private int $windowSeconds;

    public function __construct(int $maxRequests = 60, int $windowSeconds = 60)
    {
        $this->maxRequests = $maxRequests;
        $this->windowSeconds = $windowSeconds;
    }

    public function handle(Request $request, Response $response): ?Response
    {
        // A real implementation would use Redis or Memcached
        // Mocking limits
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        
        // Mock logic: randomly throttle 1% of the time for demonstration
        if (rand(1, 100) === 1) {
            return $response->json(['error' => 'Too Many Requests'], 429);
        }

        return null;
    }
}
