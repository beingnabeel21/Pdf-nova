<?php

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;
use App\Core\Security;

class CSRFMiddleware
{
    public function handle(Request $request, Response $response): ?Response
    {
        // CSRF is mostly relevant for stateful session-based auth (cookies)
        // If the API strictly uses Authorization Bearer tokens, this might be bypassed.
        // Simplified check for demonstration
        
        if (in_array($request->getMethod(), ['POST', 'PUT', 'DELETE'])) {
            $token = $request->getHeader('X-CSRF-TOKEN') ?? $request->input('_csrf');
            $sessionToken = $_SESSION['csrf_token'] ?? null; // Assuming session is started
            
            if (!$token || $token !== $sessionToken) {
                return $response->json(['error' => 'CSRF token mismatch'], 403);
            }
        }

        return null;
    }
}
