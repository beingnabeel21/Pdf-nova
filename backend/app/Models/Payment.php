<?php

namespace App\Models;

use App\Core\Database;
use PDO;

class Payment
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function record(array $data): bool
    {
        $sql = "INSERT INTO payments (user_id, amount, currency, status, stripe_payment_id) 
                VALUES (:user_id, :amount, :currency, :status, :stripe_payment_id)";
        $stmt = $this->db->prepare($sql);
        
        return $stmt->execute([
            'user_id' => $data['user_id'],
            'amount' => $data['amount'],
            'currency' => $data['currency'] ?? 'usd',
            'status' => $data['status'],
            'stripe_payment_id' => $data['stripe_payment_id']
        ]);
    }
}
