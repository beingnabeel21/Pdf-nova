<?php

namespace App\Core;

use PDO;
use PDOException;

class Database
{
    private static ?PDO $instance = null;

    private function __construct() {}
    private function __clone() {}

    public static function getInstance(): PDO
    {
        if (self::$instance === null) {
            $config = require BASE_PATH . '/config/database.php';

            // Standard options used for all drivers
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];

            try {
                if ($config['driver'] === 'sqlite') {
                    $dsn = 'sqlite:' . $config['sqlite_path'];
                    self::$instance = new PDO($dsn, null, null, $options);
                    // Enable WAL mode for better concurrency
                    self::$instance->exec('PRAGMA journal_mode=WAL;');
                } else {
                    $dsn = sprintf(
                        '%s:host=%s;port=%s;dbname=%s;charset=%s',
                        $config['driver'],
                        $config['host'],
                        $config['port'],
                        $config['database'],
                        $config['charset']
                    );

                    self::$instance = new PDO($dsn, $config['username'], $config['password'], $options);
                }
            } catch (PDOException $e) {
                // In development mode, expose the real error so we can debug it
                $config2 = @include BASE_PATH . '/config/app.php';
                if (isset($config2['debug']) && $config2['debug'] === true) {
                    throw new \Exception('Database connection failed: ' . $e->getMessage());
                }
                throw new \Exception('Database connection failed. Please check your configuration.');
            }
        }

        return self::$instance;
    }
}
