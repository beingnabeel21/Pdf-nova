<?php

namespace App\Models;

use App\Core\Database;
use PDO;

class File
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function create(array $data): bool
    {
        $sql = "INSERT INTO files (user_id, original_name, stored_name, mime_type, size, path) 
                VALUES (:user_id, :original_name, :stored_name, :mime_type, :size, :path)";
        $stmt = $this->db->prepare($sql);
        
        return $stmt->execute([
            'user_id' => $data['user_id'],
            'original_name' => $data['original_name'],
            'stored_name' => $data['stored_name'],
            'mime_type' => $data['mime_type'],
            'size' => $data['size'],
            'path' => $data['path']
        ]);
    }

    public function findByUser(int $userId): array
    {
        $sql = "SELECT * FROM files WHERE user_id = :user_id ORDER BY created_at DESC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }
}
