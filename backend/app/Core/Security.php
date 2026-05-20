<?php

namespace App\Core;

class Security
{
    public static function hashPassword(string $password): string
    {
        return password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    }

    public static function verifyPassword(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public static function sanitizeInput(string $data): string
    {
        $data = trim($data);
        $data = stripslashes($data);
        $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
        return $data;
    }

    // Basic Base64 URL-safe JWT encode/decode for stateless auth if not using heavy libs
    public static function base64UrlEncode(string $data): string 
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    public static function base64UrlDecode(string $data): string 
    {
        $padding = strlen($data) % 4;
        $paddingData = $padding !== 0 ? $data . str_repeat('=', 4 - $padding) : $data;
        return base64_decode(strtr($paddingData, '-_', '+/'));
    }
}
