<?php

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Models\User;
use App\Core\Security;

/**
 * Role name → role_id mapping (matches the `roles` table seed data).
 * 1=student, 2=teacher, 3=business, 4=admin
 */
const ROLE_MAP = [
    'student'  => 1,
    'teacher'  => 2,
    'business' => 3,
    'admin'    => 4,
];

/** Reverse map: role_id → role name */
const ROLE_NAME = [
    1 => 'student',
    2 => 'teacher',
    3 => 'business',
    4 => 'admin',
];

class AuthController
{
    private User $userModel;

    public function __construct()
    {
        $this->userModel = new User();
    }

    // ─── Register ────────────────────────────────────────────────────────────
    public function register(Request $request, Response $response): Response
    {
        $data = $request->all();

        // Validate required fields
        if (empty($data['email']) || empty($data['password']) || empty($data['name'])) {
            return $response->json(['error' => 'Name, email, and password are all required.'], 400);
        }

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            return $response->json(['error' => 'Please enter a valid email address.'], 400);
        }

        if (strlen($data['password']) < 6) {
            return $response->json(['error' => 'Password must be at least 6 characters.'], 400);
        }

        if (strlen(trim($data['name'])) < 2) {
            return $response->json(['error' => 'Full name must be at least 2 characters.'], 400);
        }

        // Resolve role_id from the role string sent by the frontend
        $roleName = strtolower(trim($data['role'] ?? 'student'));
        $roleId   = ROLE_MAP[$roleName] ?? 1;

        try {
            if ($this->userModel->findByEmail($data['email'])) {
                return $response->json(['error' => 'An account with this email already exists.'], 409);
            }

            $created = $this->userModel->create([
                'name'     => trim($data['name']),
                'email'    => strtolower(trim($data['email'])),
                'password' => $data['password'],
                'role_id'  => $roleId,
            ]);

            if ($created) {
                return $response->json([
                    'message' => 'Account created successfully! Please log in.',
                ], 201);
            }

            return $response->json(['error' => 'Failed to create account. Please try again.'], 500);

        } catch (\Exception $e) {
            return $response->json(['error' => 'Server error: ' . $e->getMessage()], 500);
        }
    }

    // ─── Login ───────────────────────────────────────────────────────────────
    public function login(Request $request, Response $response): Response
    {
        $data = $request->all();

        if (empty($data['email']) || empty($data['password'])) {
            return $response->json(['error' => 'Email and password are required.'], 400);
        }

        try {
            $user = $this->userModel->findByEmail(strtolower(trim($data['email'])));

            if (!$user || !Security::verifyPassword($data['password'], $user['password'])) {
                return $response->json(['error' => 'Invalid email or password.'], 401);
            }

            // Build a simple signed payload token
            $roleName = ROLE_NAME[$user['role_id']] ?? 'student';
            $payload  = [
                'id'      => $user['id'],
                'email'   => $user['email'],
                'role_id' => $user['role_id'],
                'exp'     => time() + 86400, // 24 h
            ];
            $token = Security::base64UrlEncode(json_encode($payload));

            return $response->json([
                'message' => 'Login successful',
                'token'   => $token,
                'user'    => [
                    'id'    => $user['id'],
                    'name'  => $user['name'],
                    'email' => $user['email'],
                    'role'  => $roleName,      // <-- string role returned to frontend
                ],
            ]);

        } catch (\Exception $e) {
            return $response->json(['error' => 'Login failed: ' . $e->getMessage()], 500);
        }
    }

    // ─── Logout ──────────────────────────────────────────────────────────────
    public function logout(Request $request, Response $response): Response
    {
        return $response->json(['message' => 'Logged out successfully']);
    }

    // ─── Profile ─────────────────────────────────────────────────────────────
    public function profile(Request $request, Response $response): Response
    {
        // Extract user ID from the bearer token
        $token = $request->bearerToken();
        if (!$token) {
            return $response->json(['error' => 'Unauthorized — no token provided.'], 401);
        }

        try {
            $payload = json_decode(Security::base64UrlDecode($token), true);
            $userId  = $payload['id'] ?? null;

            if (!$userId) {
                return $response->json(['error' => 'Invalid token.'], 401);
            }

            $user = $this->userModel->findById((int) $userId);
            if (!$user) {
                return $response->json(['error' => 'User not found.'], 404);
            }

            $roleName = ROLE_NAME[$user['role_id']] ?? 'student';

            return $response->json([
                'user' => [
                    'id'         => $user['id'],
                    'name'       => $user['name'],
                    'email'      => $user['email'],
                    'role'       => $roleName,
                    'created_at' => $user['created_at'],
                ],
            ]);

        } catch (\Exception $e) {
            return $response->json(['error' => 'Could not fetch profile: ' . $e->getMessage()], 500);
        }
    }
}
