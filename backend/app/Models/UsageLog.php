<?php

namespace App\Models;

use App\Core\Database;
use PDO;

class UsageLog
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function log(int $userId, string $feature, int $units = 1): bool
    {
        $sql = "INSERT INTO usage_logs (user_id, feature, units) VALUES (:user_id, :feature, :units)";
        $stmt = $this->db->prepare($sql);
        
        return $stmt->execute([
            'user_id' => $userId,
            'feature' => $feature,
            'units' => $units
        ]);
    }

    public function getMonthlyUsage(int $userId, string $feature, string $month): int
    {
        $sql = "SELECT SUM(units) as total FROM usage_logs 
                WHERE user_id = :user_id AND feature = :feature 
                AND DATE_FORMAT(created_at, '%Y-%m') = :month";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'user_id' => $userId, 
            'feature' => $feature,
            'month' => $month
        ]);
        
        $result = $stmt->fetch();
        return (int)($result['total'] ?? 0);
    }
}
