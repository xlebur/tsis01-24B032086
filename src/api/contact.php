<?php
// POST api/contact.php with JSON {name, email, message, lang, website, token}.
// 200 {"ok":true} | 422 validation codes | 403 csrf | 429 rate_limited | 500 server_error | 405 not POST.
declare(strict_types=1);
require __DIR__ . '/lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    json_out(405, ['ok' => false, 'errors' => ['method']]);
}

start_session();

$raw = file_get_contents('php://input', false, null, 0, BODY_MAX_BYTES + 1);
if ($raw === false || strlen($raw) > BODY_MAX_BYTES) {
    json_out(422, ['ok' => false, 'errors' => ['message_length']]);
}
$in = json_decode($raw, true);
if (!is_array($in)) {
    $in = [];
}

$token = str_field($in, 'token');
$expected = $_SESSION['csrf'] ?? '';
if (!is_string($expected) || $expected === '' || $token === '' || !hash_equals($expected, $token)) {
    json_out(403, ['ok' => false, 'errors' => ['csrf']]);
}

// Honeypot: people never see the "website" field, bots fill it. Pretend success, store nothing.
if (str_field($in, 'website') !== '') {
    json_out(200, ['ok' => true]);
}

$lastSent = (int) ($_SESSION['last_sent'] ?? 0);
if ($lastSent > 0 && time() - $lastSent < RATE_LIMIT_SECONDS) {
    json_out(429, ['ok' => false, 'errors' => ['rate_limited']]);
}

$errors = validate_contact($in);
if ($errors !== []) {
    json_out(422, ['ok' => false, 'errors' => $errors]);
}

$lang = in_array($in['lang'] ?? null, SITE_LANGS, true) ? $in['lang'] : 'ru';

try {
    $pdo = db();
    $recent = $pdo->prepare('SELECT COUNT(*) FROM messages WHERE created_at > :since');
    $recent->execute([':since' => gmdate('Y-m-d H:i:s', time() - GLOBAL_WINDOW_SECONDS)]);
    if ((int) $recent->fetchColumn() >= GLOBAL_LIMIT) {
        json_out(429, ['ok' => false, 'errors' => ['rate_limited']]);
    }
    $stmt = $pdo->prepare(
        'INSERT INTO messages (name, email, message, lang, created_at) VALUES (:name, :email, :message, :lang, :created_at)'
    );
    $stmt->execute([
        ':name' => str_field($in, 'name'),
        ':email' => str_field($in, 'email'),
        ':message' => str_field($in, 'message'),
        ':lang' => $lang,
        ':created_at' => gmdate('Y-m-d H:i:s'),
    ]);
} catch (Throwable $e) {
    error_log('contact.php: ' . get_class($e) . ': ' . $e->getMessage());
    json_out(500, ['ok' => false, 'errors' => ['server_error']]);
}

$_SESSION['last_sent'] = time();
json_out(200, ['ok' => true]);
