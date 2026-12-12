<?php
declare(strict_types=1);
require_once __DIR__ . '/panel-lib.php';

// The private adapter bootstraps the host application's login and returns a callable.
function ep_current_member(): array {
    $path = getenv('ENGELLEKTUEL_MEMBER_BOOTSTRAP');
    if (!$path) { ep_respond(404); }
    $file = realpath($path);
    if (!$file || !is_file($file) || !is_readable($file)) { ep_respond(503); }
    ep_private_dir(dirname($file), $_SERVER['DOCUMENT_ROOT']);
    $resolve = require $file;
    if (!is_callable($resolve)) { ep_respond(503); }
    $member = $resolve();
    if ($member === null) { ep_respond(401); }
    if (!is_array($member) || !is_string($member['id'] ?? null) || $member['id'] === '' ||
        strlen($member['id']) > 255 || !is_string($member['username'] ?? null)) {
        ep_respond(503);
    }
    $name = trim($member['username']);
    if ($name === '' || !preg_match('/^[^\p{C}\p{Zl}\p{Zp}]{1,80}$/uD', $name)) { ep_respond(503); }
    return ['id' => $member['id'], 'username' => $name];
}

function ep_record_decision(bool $withMember): never {
    ep_headers();
    try {
        ep_save_decision($withMember);
    } catch (Throwable $error) {
        ep_respond(503);
    }
}

function ep_save_decision(bool $withMember): never {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); ep_respond(405); }
    [$db, $config] = ep_open();
    if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $config['origin']) { ep_respond(403); }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') { ep_respond(415); }
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 2048) { ep_respond(413); }
    $body = file_get_contents('php://input', false, null, 0, 2049);
    if ($body === false || strlen($body) > 2048) { ep_respond(413); }
    $v = json_decode($body, true, 4);
    $keys = ['eventId','receiptId','action','analytics','marketing','policyVersion'];
    if (!is_array($v)) { ep_respond(422); }
    if (array_key_exists('functional', $v) || array_key_exists('performance', $v)) {
        if (!is_bool($v['functional'] ?? null) || !is_bool($v['performance'] ?? null)) { ep_respond(422); }
        array_push($keys, 'functional', 'performance');
    }
    if (count($v) !== count($keys) || array_diff($keys,array_keys($v)) || !is_string($v['action']) || !is_string($v['policyVersion']) || !is_bool($v['analytics']) || !is_bool($v['marketing'])) { ep_respond(422); }
    foreach (['eventId','receiptId'] as $field) {
        if (!is_string($v[$field]) || !preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/Di', $v[$field])) { ep_respond(422); }
        $v[$field] = strtolower($v[$field]);
    }
    if (!ep_action_ok($v)) { ep_respond(422); }
    $v += ['functional' => false, 'performance' => false];
    if ($v['policyVersion'] !== $config['policy']) { ep_respond(409); }
    $username = null;
    $receipt = $v['receiptId'];
    // An event-specific digest lets an anonymous delivery retry acknowledge a lost response.
    // It cannot be used to join different decisions or recover the original browser receipt.
    $proof = hash_hmac('sha256', 'retry:' . $v['eventId'] . ':' . $receipt, $config['secret']);
    if ($withMember) {
        if (isset($_SERVER['HTTP_SEC_FETCH_SITE']) && $_SERVER['HTTP_SEC_FETCH_SITE'] !== 'same-origin') { ep_respond(403); }
        $member = ep_current_member();
        $username = $member['username'];
        $receipt = 'm-' . hash_hmac('sha256', 'member:' . $receipt . ':' . $member['id'], $config['secret']);
    }
    $check = $db->prepare('SELECT receipt_id,action,analytics,marketing,functional,performance,policy,retry_proof FROM decisions WHERE event_id=?');
    $same = function () use ($check,$v,$withMember,$receipt,$proof): ?bool {
        $check->execute([$v['eventId']]);
        $r = $check->fetch(); $check->closeCursor();
        if (!$r) { return null; }
        $sameReceipt = hash_equals($r['receipt_id'], $receipt);
        if (!$withMember && $r['retry_proof'] !== null) {
            $sameReceipt = hash_equals($r['retry_proof'], $proof);
        }
        return $sameReceipt && $r['action'] === $v['action'] &&
            (bool)$r['analytics'] === $v['analytics'] && (bool)$r['marketing'] === $v['marketing'] &&
            (bool)$r['functional'] === $v['functional'] && (bool)$r['performance'] === $v['performance'] && $r['policy'] === $v['policyVersion'];
    };
    $known = $same();
    if ($known !== null) { ep_respond($known ? 200 : 409); }
    $address = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    if (!ep_limit($db, $config['secret'], 'consent-site', 60, 2000) || !ep_limit($db, $config['secret'], 'consent:' . $address, 60, 90)) {
        header('Retry-After: 60'); ep_respond(429);
    }
    $save = $db->prepare("INSERT INTO decisions(event_id,receipt_id,action,analytics,marketing,functional,performance,policy,recorded_at,member_username,retry_proof) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(event_id) DO NOTHING");
    $save->execute([$v['eventId'],$receipt,$v['action'],(int)$v['analytics'],(int)$v['marketing'],(int)$v['functional'],(int)$v['performance'],$v['policyVersion'],gmdate('Y-m-d H:i:s'),$username,$withMember ? $proof : null]);
    ep_respond($save->rowCount() === 1 ? 201 : ($same() ? 200 : 409));
}
