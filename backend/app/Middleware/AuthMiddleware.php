<?php

namespace App\Middleware;

use App\Core\Request;
use App\Core\Response;
use App\Core\Security;

class AuthMiddleware
{
    public function handle(Request $request, Response $response): ?Response
    {
        $authHeader = $request->getHeader('Authorization');

        if (!$authHeader || strpos($authHeader, 'Bearer ') !== 0) {
            return $response->json(['error' => 'Unauthorized'], 401);
        }

        $token = substr($authHeader, 7);
        
        try {
            // Simplified decode for our basic mock JWT string
            $decoded = json_decode(Security::base64UrlDecode($token), true);
            
            if (!$decoded || ($decoded['exp'] ?? 0) < time()) {
                return $response->json(['error' => 'Token expired or invalid'], 401);
            }
            
            // In a real app, attach user ID to request context
            // $request->user = $decoded;
            
        } catch (\Exception $e) {
            return $response->json(['error' => 'Invalid token'], 401);
        }

        return null; // Proceed to next middleware or controller
    }
}
