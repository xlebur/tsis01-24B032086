<?php
// Unit tests for validate_contact(). Run: php tests/php/validate_test.php (exit code 1 on failure).
declare(strict_types=1);
require __DIR__ . '/../../src/api/lib.php';

$failures = 0;
function check(string $name, array $input, array $expected): void
{
    global $failures;
    $actual = validate_contact($input);
    sort($actual);
    sort($expected);
    if ($actual === $expected) {
        echo "ok   - $name\n";
    } else {
        $failures++;
        echo "FAIL - $name: expected [" . implode(',', $expected) . '] got [' . implode(',', $actual) . "]\n";
    }
}

$valid = ['name' => 'Омар', 'email' => 'omar@example.com', 'message' => 'Сәлем! Хочу обсудить проект.'];

check('valid input has no errors', $valid, []);
check('empty name', ['name' => ''] + $valid, ['name_required']);
check('whitespace-only name', ['name' => "  \t "] + $valid, ['name_required']);
check('80-character name is allowed', ['name' => str_repeat('ә', 80)] + $valid, []);
check('81-character name is too long', ['name' => str_repeat('a', 81)] + $valid, ['name_too_long']);
check('email without a domain dot', ['email' => 'a@b'] + $valid, ['email_invalid']);
check('email longer than 120', ['email' => str_repeat('a', 110) . '@example.com'] + $valid, ['email_invalid']);
check('9-character message', ['message' => '123456789'] + $valid, ['message_length']);
check('10-character message is allowed', ['message' => '1234567890'] + $valid, []);
check('2000 Cyrillic characters are allowed', ['message' => str_repeat('ж', 2000)] + $valid, []);
check('2001 characters are too many', ['message' => str_repeat('ж', 2001)] + $valid, ['message_length']);
check('missing fields', [], ['name_required', 'email_invalid', 'message_length']);
check('non-string fields are treated as empty', ['name' => ['x'], 'email' => 5, 'message' => null], ['name_required', 'email_invalid', 'message_length']);

echo $failures === 0 ? "\nall passed\n" : "\n$failures failed\n";
exit($failures === 0 ? 0 : 1);
