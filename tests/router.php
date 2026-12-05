<?php
// Router for the local test server (php -S ... tests/router.php).
// PHP's built-in server ignores Range requests; Apache on the host answers them with 206.
// WebKit's media pipeline streams video with Range requests and stalls without them, so media files
// are served here the way Apache serves them. Everything else goes to the built-in server unchanged.
declare(strict_types=1);

$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
if (!preg_match('#^/media/[A-Za-z0-9._-]+\.(webm|mp4)$#', $path, $m)) {
    return false;
}
$file = realpath(__DIR__ . '/../src' . $path);
if ($file === false || !is_file($file)) {
    return false;
}

$size = filesize($file);
$start = 0;
$end = $size - 1;
header('Accept-Ranges: bytes');
header('Content-Type: ' . ($m[1] === 'webm' ? 'video/webm' : 'video/mp4'));

if (preg_match('/^bytes=(\d*)-(\d*)$/', $_SERVER['HTTP_RANGE'] ?? '', $r)) {
    if ($r[1] === '' && $r[2] !== '') {
        $start = max(0, $size - (int) $r[2]);
    } else {
        $start = (int) $r[1];
        if ($r[2] !== '') {
            $end = min((int) $r[2], $size - 1);
        }
    }
    if ($start > $end || $start >= $size) {
        http_response_code(416);
        header("Content-Range: bytes */$size");
        exit;
    }
    http_response_code(206);
    header("Content-Range: bytes $start-$end/$size");
}

$length = $end - $start + 1;
header("Content-Length: $length");
if ($_SERVER['REQUEST_METHOD'] === 'HEAD') {
    exit;
}
$fh = fopen($file, 'rb');
fseek($fh, $start);
echo fread($fh, $length);
fclose($fh);
