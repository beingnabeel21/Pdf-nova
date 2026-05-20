<?php

return [
    'driver' => 'mysql', // sqlite, mysql, pgsql
    'host' => '127.0.0.1',
    'port' => '3306',
    'database' => 'saas_db',
    'username' => 'root',
    'password' => '',
    'charset' => 'utf8mb4',
    // Options specific to SQLite if 'driver' => 'sqlite'
    'sqlite_path' => BASE_PATH . '/database.sqlite',
];
