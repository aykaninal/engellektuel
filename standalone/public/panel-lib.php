<?php
declare(strict_types=1);

function ep_headers(): void {
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    header('X-Frame-Options: DENY');
}

function ep_private_dir(string $dir, string $root): string {
    $path = realpath($dir);
    $docroot = realpath($root);
    if (!$docroot || !$path || !is_dir($path) || $path === $docroot || str_starts_with($path, $docroot . DIRECTORY_SEPARATOR) || $docroot === DIRECTORY_SEPARATOR) {
        throw new RuntimeException('Choose a private data directory outside the document root.');
    }
    return $path;
}

function ep_origin(string $origin): string {
    $u = parse_url($origin);
    if (!$u || ($u['scheme'] ?? '') !== 'https' || !isset($u['host']) || isset($u['user']) || isset($u['pass']) || isset($u['query']) || isset($u['fragment']) || !in_array($u['path'] ?? '', ['', '/'], true)) {
        throw new InvalidArgumentException('A valid HTTPS origin is required.');
    }
    $host = strtolower($u['host']);
    if (!filter_var($host, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME) && !filter_var(trim($host, '[]'), FILTER_VALIDATE_IP)) {
        throw new InvalidArgumentException('Invalid host.');
    }
    return 'https://' . $host . (isset($u['port']) && $u['port'] !== 443 ? ':' . $u['port'] : '');
}

function ep_connect(string $dir): PDO {
    $db = new PDO('sqlite:' . $dir . '/panel.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $db->exec('PRAGMA busy_timeout = 5000');
    return $db;
}

function ep_upgrade_consent_schema(PDO $db): void {
    if ((int)$db->query('PRAGMA user_version')->fetchColumn() >= 2) { return; }
    $db->exec('BEGIN IMMEDIATE');
    try {
        // A concurrent request may have completed the upgrade while we waited for the write lock.
        $version = (int)$db->query('PRAGMA user_version')->fetchColumn();
        if ($version < 1) {
            $db->exec('ALTER TABLE decisions ADD COLUMN functional INTEGER NOT NULL DEFAULT 0');
            $db->exec('ALTER TABLE decisions ADD COLUMN performance INTEGER NOT NULL DEFAULT 0');
        }
        if ($version < 2) {
            $db->exec('ALTER TABLE decisions ADD COLUMN member_username TEXT');
            $db->exec('ALTER TABLE decisions ADD COLUMN retry_proof TEXT');
            $db->exec('PRAGMA user_version = 2');
        }
        $db->exec('COMMIT');
    } catch (Throwable $error) {
        $db->exec('ROLLBACK');
        throw $error;
    }
}

function ep_open(): array {
    $dir = getenv('ENGELLEKTUEL_DATA_DIR') ?: '';
    $root = $_SERVER['DOCUMENT_ROOT'] ?? '';
    if ($dir === '' || $root === '' || !is_file(ep_private_dir($dir, $root) . '/panel.sqlite')) {
        throw new RuntimeException('Configuration unavailable');
    }
    $db = ep_connect($dir);
    $config = $db->query('SELECT * FROM owner WHERE id = 1')->fetch();
    if (!$config || !in_array(strtolower((string)($_SERVER['HTTPS'] ?? '')), ['on','1'], true) ||
        ep_origin('https://' . ($_SERVER['HTTP_HOST'] ?? '')) !== $config['origin']) {
        throw new RuntimeException('Origin mismatch');
    }
    ep_upgrade_consent_schema($db);
    return [$db, $config];
}

function ep_limit(PDO $db, string $secret, string $label, int $seconds, int $max): bool {
    $now = time();
    $period = intdiv($now, $seconds);
    $key = hash_hmac('sha256', $label . ':' . $period, $secret);
    $db->prepare('DELETE FROM limits WHERE expires <= ?')->execute([$now]);
    $stmt = $db->prepare('INSERT INTO limits (bucket, hits, expires) VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET hits = hits+1 WHERE hits < ?');
    $stmt->execute([$key, ($period + 1) * $seconds, $max]);
    return $stmt->rowCount() === 1;
}

function ep_action_ok(array $v): bool {
    $choices = [$v['analytics'], $v['marketing']];
    if (array_key_exists('functional', $v)) {
        $choices[] = $v['functional'];
        $choices[] = $v['performance'];
    }
    return match ($v['action']) {
        'accepted' => !in_array(false, $choices, true),
        'withdrawn', 'rejected' => !in_array(true, $choices, true),
        'custom' => true,
        default => false
    };
}

function ep_respond(int $status): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo $status < 300 ? '{"ok":true}' : '{"ok":false}';
    exit;
}
