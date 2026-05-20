<?php

namespace App\Models;

use App\Core\Database;
use PDO;

class Subscription
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function findActiveByUser(int $userId): array|false
    {
        $sql = "SELECT * FROM subscriptions 
                WHERE user_id = :user_id AND status = 'active' AND (ends_at IS NULL OR ends_at > NOW())
                LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetch();
    }

    public function createOrUpdate(array $data): bool
    {
        // Simple mock implementation 
        $sql = "INSERT INTO subscriptions (user_id, plan_id, stripe_sub_id, status, ends_at)
                VALUES (:user_id, :plan_id, :stripe_sub_id, :status, :ends_at)
                ON DUPLICATE KEY UPDATE status=:status, ends_at=:ends_at";
                
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            'user_id' => $data['user_id'],
            'plan_id' => $data['plan_id'],
            'stripe_sub_id' => $data['stripe_sub_id'],
            'status' => $data['status'],
            'ends_at' => $data['ends_at'] ?? null
        ]);
    }
}
