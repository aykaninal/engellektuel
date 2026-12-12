<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/public/panel-lib.php';

function setup_password(): string {
    fwrite(STDERR, 'Password: ');
    $setting = shell_exec('stty -g');
    if (!is_string($setting) || !preg_match('/^[0-9a-f:]+$/i', trim($setting))) {
        throw new RuntimeException('Use an interactive terminal or --password-stdin.');
    }
    exec('stty -echo', $unused, $status);
    if ($status !== 0) { throw new RuntimeException('Cannot hide password input.'); }
    try {
        $password = rtrim((string)fgets(STDIN), "\r\n");
        fwrite(STDERR, "\nConfirm password: ");
        $confirm = rtrim((string)fgets(STDIN), "\r\n");
    } finally {
        exec('stty ' . escapeshellarg(trim($setting)));
        fwrite(STDERR, "\n");
    }
    if (!hash_equals($password, $confirm)) { throw new RuntimeException('Passwords differ.'); }
    return $password;
}

try {
    $opts = getopt('', ['data-dir:', 'document-root:', 'origin:', 'username:', 'policy:', 'password-stdin']);
    foreach (['data-dir','document-root','origin','username'] as $key) {
        if (!isset($opts[$key]) || !is_string($opts[$key]) || $opts[$key] === '') { throw new RuntimeException("Missing --$key"); }
    }
    $username = $opts['username'];
    $policy = $opts['policy'] ?? null;
    $origin = ep_origin($opts['origin']);
    if (!preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_.@-]{1,79}$/D', $username)) { throw new RuntimeException('Username must be 2–80 letters, numbers or ._@-.'); }
    if ($policy !== null && (!is_string($policy) || !preg_match('/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/D', $policy))) { throw new RuntimeException('Invalid policy version.'); }
    umask(0077);
    if (!is_dir($opts['data-dir']) && !mkdir($opts['data-dir'], 0700, true)) { throw new RuntimeException('Cannot create private directory.'); }
    $dir = ep_private_dir($opts['data-dir'], $opts['document-root']);
    $password = array_key_exists('password-stdin', $opts) ? rtrim((string)fgets(STDIN), "\r\n") : setup_password();
    if (strlen($password) < 12 || strlen($password) > 72 || str_contains($password, "\0")) { throw new RuntimeException('Choose a password of 12–72 bytes.'); }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    unset($password);
    $db = ep_connect($dir);
    $db->exec('PRAGMA journal_mode = WAL');
    $db->beginTransaction();
    $db->exec('CREATE TABLE IF NOT EXISTS owner (id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL, hash TEXT NOT NULL, origin TEXT NOT NULL, policy TEXT NOT NULL, secret TEXT NOT NULL, generation TEXT NOT NULL)');
    $db->exec('CREATE TABLE IF NOT EXISTS decisions (id INTEGER PRIMARY KEY, event_id TEXT UNIQUE NOT NULL, receipt_id TEXT NOT NULL, action TEXT NOT NULL, analytics INTEGER NOT NULL, marketing INTEGER NOT NULL, policy TEXT NOT NULL, recorded_at TEXT NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS decision_latest ON decisions (policy,receipt_id,id)');
    $db->exec('CREATE INDEX IF NOT EXISTS decision_date ON decisions (recorded_at,id)');
    $db->exec('CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS limit_time ON limits(expires)');
    $owner = $db->query('SELECT origin,policy FROM owner WHERE id=1')->fetch();
    $policy ??= $owner['policy'] ?? '1';
    if ($owner && $origin !== $owner['origin']) { throw new RuntimeException('This data directory already belongs to a different origin. Use a separate directory.'); }
    $sql = 'INSERT INTO owner (id,username,hash,origin,policy,secret,generation) VALUES (1,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET username=excluded.username, hash=excluded.hash, policy=excluded.policy, generation=excluded.generation';
    $db->prepare($sql)->execute([$username, $hash, $origin, $policy, bin2hex(random_bytes(32)), bin2hex(random_bytes(24))]);
    $db->commit();
    ep_upgrade_consent_schema($db);
    echo "Owner configured. Set ENGELLEKTUEL_DATA_DIR for the website PHP process to: " . $dir . "\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Setup failed: ' . $e->getMessage() . "\n");
    exit(1);
}
