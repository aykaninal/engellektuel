<?php
declare(strict_types=1);
require __DIR__ . '/panel-lib.php';
ep_headers();
$words = require __DIR__ . '/locales.php';
$names = ['tr'=>'Türkçe','en'=>'English','ru'=>'Русский','de'=>'Deutsch','fr'=>'Français','el'=>'Ελληνικά','az'=>'Azərbaycanca','tk'=>'Türkmençe','ar'=>'العربية','fa'=>'فارسی','zh'=>'简体中文'];
function e(string $v): string { return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function ep_string(array $input, string $key): string { return isset($input[$key]) && is_string($input[$key]) ? $input[$key] : ''; }
function ep_language(array $names): string {
    $choices = [];
    foreach (array_slice(explode(',', (string)($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '')), 0, 20) as $i => $part) {
        if (preg_match('/^\s*([a-z]{2})(?:-[a-z0-9-]+)?(?:\s*;\s*q=(0(?:\.\d+)?|1(?:\.0+)?))?\s*$/iD', $part, $m)) {
            $code = strtolower($m[1]);
            $weight = isset($m[2]) ? (float)$m[2] : 1.0;
            if (isset($names[$code]) && $weight > 0) { $choices[$code] = max($choices[$code] ?? 0, $weight - $i / 100000); }
        }
    }
    arsort($choices);
    return array_key_first($choices) ?: 'tr';
}
function ep_date(string $s): bool {
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $s, $m)) { return false; }
    return checkdate((int)$m[2], (int)$m[3], (int)$m[1]);
}
function ep_redirect(): never { header('Location: index.php', true, 303); exit; }
function ep_signed_in(array $config): bool {
    return isset($_SESSION['owner'], $_SESSION['generation'], $_SESSION['last'], $_SESSION['start'])
        && $_SESSION['owner'] === $config['username'] && hash_equals($config['generation'], $_SESSION['generation'])
        && $_SESSION['last'] > time() - 1800 && $_SESSION['start'] > time() - 43200;
}

$lang = ep_language($names);
$unavailable = false;
$signed = false;
$notice = '';
$actions = ['accepted','rejected','custom','withdrawn'];
$summary = array_fill_keys($actions, 0);
try {
    [$db,$config] = ep_open();
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    session_name('egp' . substr(hash('sha256', $config['secret']), 0, 16));
    $cookieDir = rtrim(dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/index.php')), '/.') . '/';
    session_set_cookie_params(['lifetime'=>0,'path'=>$cookieDir,'secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
    if (!session_start()) { throw new RuntimeException('Session unavailable'); }
    $requested = ep_string($_GET,'lang');
    if (isset($names[$requested])) { $_SESSION['lang'] = $requested; }
    $lang = $_SESSION['lang'] ?? $lang;
    $_SESSION['csrf'] ??= bin2hex(random_bytes(24));
    $signed = ep_signed_in($config);
    if (!$signed && isset($_SESSION['owner'])) { unset($_SESSION['owner'],$_SESSION['generation'],$_SESSION['last'],$_SESSION['start']); }
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($method, ['GET','POST','HEAD'], true)) { header('Allow: GET, POST, HEAD'); http_response_code(405); exit; }
    $op = $method === 'POST' ? ep_string($_POST, 'op') : '';
    $validForm = $method !== 'POST' || hash_equals($_SESSION['csrf'], ep_string($_POST, 'csrf'));
    if (!$validForm) { http_response_code(403); $notice = 'invalidForm'; }
    elseif ($op === 'login' && !$signed) {
        $address = (string)($_SERVER['REMOTE_ADDR'] ?? '');
        $allowed = ep_limit($db,$config['secret'],'login:' . $address,600,12) && ep_limit($db,$config['secret'],'logins-site',600,120);
        $password = ep_string($_POST,'password');
        if ($allowed && strlen($password) <= 72 && !str_contains($password,"\0") &&
            password_verify($password,$config['hash']) && hash_equals($config['username'], ep_string($_POST,'username'))) {
            session_regenerate_id(true);
            $_SESSION = ['owner'=>$config['username'],'generation'=>$config['generation'],'last'=>time(),'start'=>time(),'lang'=>$lang,'csrf'=>bin2hex(random_bytes(24))];
            ep_redirect();
        }
        http_response_code($allowed ? 401 : 429);
        if (!$allowed) { header('Retry-After: 600'); }
        $notice = 'invalid';
    } elseif ($op === 'logout') {
        $_SESSION = [];
        setcookie(session_name(), '', ['expires'=>time()-3600,'path'=>$cookieDir,'secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
        session_destroy(); ep_redirect();
    } elseif ($op !== '' && !$signed) { http_response_code(403); }
    if ($signed) {
        $_SESSION['last'] = time();
        $filter = ($op === 'csv' && $validForm) ? $_POST : $_GET;
        $action = ep_string($filter,'action'); $from = ep_string($filter,'from'); $until = ep_string($filter,'until');
        $params = []; $terms = [];
        $validFilter = ($action === '' || in_array($action,$actions,true)) && ($from === '' || ep_date($from)) && ($until === '' || ep_date($until)) && ($from === '' || $until === '' || $from <= $until);
        if (!$validFilter) { $notice = 'invalidFilter'; $terms[] = '0=1'; http_response_code(422); }
        if ($action !== '') { $terms[] = 'action=?'; $params[] = $action; }
        if ($from !== '') { $terms[] = 'recorded_at>=?'; $params[] = $from . ' 00:00:00'; }
        if ($until !== '') { $terms[] = 'recorded_at<=?'; $params[] = $until . ' 23:59:59'; }
        $where = $terms ? ' WHERE ' . implode(' AND ', $terms) : '';
        $historySql = 'SELECT recorded_at,action,analytics,marketing,policy,receipt_id,event_id,functional,performance,member_username FROM decisions' . $where . ' ORDER BY id DESC';
        if ($op === 'csv' && $validForm && $validFilter) {
            session_write_close();
            $st = $db->prepare($historySql); $st->execute($params);
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="engellektuel-consent-' . gmdate('Y-m-d') . '.csv"');
            $out = fopen('php://output','wb');
            fputcsv($out,['recorded_at_utc','action','analytics','marketing','policy_version','receipt_id','event_id','functional','performance','member_username'],',','"','');
            while ($row = $st->fetch()) {
                $name = $row['member_username'] ?? '';
                $row['member_username'] = preg_match('/^[\s\p{Z}]*[=+@\-＝＋＠－]/u', $name) ? "'" . $name : $name;
                fputcsv($out, $row, ',', '"', '');
            }
            fclose($out); exit;
        }
        $st = $db->prepare('SELECT action,COUNT(*) AS total FROM decisions WHERE id IN (SELECT MAX(id) FROM decisions WHERE policy=? GROUP BY receipt_id) GROUP BY action');
        $st->execute([$config['policy']]);
        foreach ($st as $row) { $summary[$row['action']] = (int)$row['total']; }
        $st = $db->prepare('SELECT COUNT(*) FROM decisions' . $where); $st->execute($params);
        $total = (int)$st->fetchColumn();
        $pages = max(1, (int)ceil($total / 30));
        $page = min($pages, max(1,(int)ep_string($_GET,'page')));
        $st = $db->prepare($historySql . ' LIMIT 30 OFFSET ' . (30 * ($page-1))); $st->execute($params);
        $rows = $st->fetchAll();
        $pageUrl = fn(int $n): string => '?' . http_build_query(['action'=>$action,'from'=>$from,'until'=>$until,'page'=>$n]);
    }
} catch (Throwable $error) {
    $unavailable = true;
    http_response_code(503);
}
$t = $words[$lang] ?? $words['tr'];
$languageFilters = [];
if (!$unavailable && $signed && $validFilter && $method === 'GET') {
    $languageFilters = array_filter(['action'=>$action, 'from'=>$from, 'until'=>$until]);
    if ($page > 1) { $languageFilters['page'] = $page; }
}
?><!doctype html>
<html lang="<?=e($lang)?>" dir="<?=in_array($lang,['ar','fa'],true) ? 'rtl' : 'ltr'?>">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?=e($t['panel'])?> · Engellektuel</title><link rel="stylesheet" href="panel.css"></head>
<body><header class="top"><div class="bar"><span class="brand" dir="ltr">Engellektuel</span>
<?php if (!$unavailable): ?>
<details class="flag-picker">
    <summary title="<?=e($t['language'] . ' · ' . $names[$lang])?>">
        <img src="flags/<?=e($lang)?>.png" width="28" height="21" alt="">
        <span class="visually-hidden"><?=e($t['language'])?>, <bdi lang="<?=e($lang)?>"><?=e($names[$lang])?></bdi></span>
    </summary>
    <ul>
        <?php foreach ($names as $code=>$name): ?>
        <li><a href="<?=e('?' . http_build_query(['lang'=>$code] + $languageFilters, '', '&', PHP_QUERY_RFC3986))?>" lang="<?=e($code)?>" hreflang="<?=e($code)?>" <?=$code===$lang ? 'aria-current="true"' : ''?>>
            <img src="flags/<?=e($code)?>.png" width="24" height="18" alt="">
            <bdi><?=e($name)?></bdi>
        </a></li>
        <?php endforeach; ?>
    </ul>
</details>
<?php endif; ?>
</div></header>
<main><?php if ($unavailable): ?><h1><?=e($t['panel'])?></h1><p role="alert"><?=e($t['unavailable'])?></p>
<?php elseif (!$signed): ?><section class="signin"><h1><?=e($t['panel'])?></h1><?php if ($notice): ?><p role="alert"><?=e($t[$notice])?></p><?php endif; ?>
<form method="post" class="login"><input type="hidden" name="op" value="login"><input type="hidden" name="csrf" value="<?=e($_SESSION['csrf'])?>">
<label><?=e($t['username'])?><input name="username" required autocomplete="username" maxlength="80" autocapitalize="none" spellcheck="false"></label>
<label><?=e($t['password'])?><input type="password" name="password" required autocomplete="current-password"></label><button type="submit" class="primary"><?=e($t['login'])?></button></form></section>
<?php else: ?><div class="titlebar"><div><span class="muted"><?=e($config['origin'])?></span><h1><?=e($t['panel'])?></h1></div>
<form method="post"><input type="hidden" name="op" value="logout"><input type="hidden" name="csrf" value="<?=e($_SESSION['csrf'])?>"><button><?=e($t['logout'])?></button></form></div>
<?php if ($notice): ?><p role="alert"><?=e($t[$notice])?></p><?php endif; ?>
<section><h2><?=e($t['overview'])?></h2><p class="muted"><?=e($t['hint'])?></p><dl class="summary">
<?php foreach ($summary as $key=>$count): ?><div><dt><?=e($t[$key])?></dt><dd><?=$count?></dd></div><?php endforeach; ?></dl></section>
<section class="history"><h2><?=e($t['history'])?></h2><form method="get" class="filters">
<label><?=e($t['action'])?><select name="action"><option value=""><?=e($t['all'])?></option><?php foreach ($actions as $value): ?><option value="<?=e($value)?>" <?=$value===$action?'selected':''?>><?=e($t[$value])?></option><?php endforeach; ?></select></label>
<label><?=e($t['from'])?><input type="date" name="from" value="<?=e($from)?>"></label><label><?=e($t['until'])?><input type="date" name="until" value="<?=e($until)?>"></label><button class="primary"><?=e($t['filter'])?></button></form>
<div class="tablebar"><p><strong><?=$total?></strong> <?=e($t['events'])?></p><form method="post"><input type="hidden" name="op" value="csv"><input type="hidden" name="csrf" value="<?=e($_SESSION['csrf'])?>"><?php foreach (['action'=>$action,'from'=>$from,'until'=>$until] as $key=>$value): ?><input type="hidden" name="<?=e($key)?>" value="<?=e($value)?>"><?php endforeach; ?><button><?=e($t['export'])?></button></form></div>
<?php if (!$rows): ?><p class="empty"><?=e($t['empty'])?></p><?php else: ?>
<div class="tablewrap" role="region" aria-label="<?=e($t['history'])?>" tabindex="0"><table><thead><tr><?php foreach (['date','member','action','analytics','marketing','functional','performance','version','receipt'] as $key): ?><th scope="col"><?=e($t[$key])?></th><?php endforeach; ?></tr></thead><tbody>
<?php foreach ($rows as $row): ?><tr><td><bdi><?=e($row['recorded_at'])?></bdi></td><td><bdi><?=e($row['member_username'] ?? $t['unnamed'])?></bdi></td><td><?=e($t[$row['action']])?></td><?php foreach (['analytics','marketing','functional','performance'] as $category): ?><td><?=e($t[$row[$category]?'yes':'no'])?></td><?php endforeach; ?><td><bdi><?=e($row['policy'])?></bdi></td><td><code><bdi><?=e($row['receipt_id'])?></bdi></code></td></tr><?php endforeach; ?></tbody></table></div>
<?php if ($pages > 1): ?><nav><?php if ($page>1): ?><a href="<?=e($pageUrl($page-1))?>"><?=e($t['previous'])?></a><?php endif; ?><span><?=$page?> / <?=$pages?></span><?php if ($page<$pages): ?><a href="<?=e($pageUrl($page+1))?>"><?=e($t['next'])?></a><?php endif; ?></nav><?php endif; endif; ?>
</section><?php endif; ?></main></body></html>
