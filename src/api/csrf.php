<?php
// GET api/csrf.php → {"token": "<64 hex>"}; the token is kept in the visitor's session.
declare(strict_types=1);
require __DIR__ . '/lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    json_out(405, ['ok' => false, 'errors' => ['method']]);
}

start_session();
if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
json_out(200, ['token' => $_SESSION['csrf']]);
