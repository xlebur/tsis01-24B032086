<?php
// Copy to config.php ON THE SERVER ONLY and fill in the values from the InfinityFree control panel
// (MySQL Databases). config.php is git-ignored and must never be committed.
// Direct requests to this file are blocked by api/.htaccess.
return [
    'dsn' => 'mysql:host=sqlXXX.infinityfree.com;dbname=if0_XXXX_contact;charset=utf8mb4',
    'user' => '',
    'pass' => '',
];
