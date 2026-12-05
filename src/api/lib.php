<?php
// Shared helpers for the contact form API. Not an endpoint: a direct request gets 404.
declare(strict_types=1);

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

const NAME_MAX = 80;
const EMAIL_MAX = 120;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;
const RATE_LIMIT_SECONDS = 60;
// Site-wide cap: a bot that drops its cookie gets a new session, so count stored rows too.
const GLOBAL_LIMIT = 20;
const GLOBAL_WINDOW_SECONDS = 600;
const BODY_MAX_BYTES = 20000;
const SITE_LANGS = ['kk', 'ru', 'en'];

/** A trimmed string field, or '' when the field is missing or not a string. */
function str_field(array $in, string $key): string
{
    return is_string($in[$key] ?? null) ? trim($in[$key]) : '';
}

/**
 * Checks the form fields. Returns error codes, a subset of
 * name_required, name_too_long, email_invalid, message_length. Empty array = valid.
 */
function validate_contact(array $in): array
{
    $errors = [];
    $name = str_field($in, 'name');
    $email = str_field($in, 'email');
    $message = str_field($in, 'message');

    if ($name === '') {
        $errors[] = 'name_required';
    } elseif (mb_strlen($name, 'UTF-8') > NAME_MAX) {
        $errors[] = 'name_too_long';
    }
    if (strlen($email) > EMAIL_MAX || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        $errors[] = 'email_invalid';
    }
    $length = mb_strlen($message, 'UTF-8');
    if ($length < MESSAGE_MIN || $length > MESSAGE_MAX) {
        $errors[] = 'message_length';
    }
    return $errors;
}

function load_config(): array
{
    $file = __DIR__ . '/config.php';
    if (!is_file($file)) {
        throw new RuntimeException('config.php is missing');
    }
    $config = require $file;
    if (!is_array($config) || empty($config['dsn'])) {
        throw new RuntimeException('config.php must return an array with a dsn');
    }
    return $config;
}

/** Database connection from config.php. Errors throw; only prepared statements are used. */
function db(): PDO
{
    $config = load_config();
    $pdo = new PDO($config['dsn'], $config['user'] ?? null, $config['pass'] ?? null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    if (!empty($config['create_schema'])) {
        // Local tests only (SQLite). The hosting database is created from schema.sql.
        $pdo->exec('CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(80) NOT NULL,
            email VARCHAR(120) NOT NULL,
            message TEXT NOT NULL,
            lang CHAR(2) NOT NULL,
            created_at DATETIME NOT NULL
        )');
    }
    return $pdo;
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

/** Session cookie: HttpOnly, SameSite=Strict, and Secure whenever the site is served over HTTPS. */
function start_session(): void
{
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
}

function api_headers(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
}

/** Sends a JSON response and stops. */
function json_out(int $status, array $body): never
{
    http_response_code($status);
    api_headers();
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
