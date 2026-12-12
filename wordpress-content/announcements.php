<?php
namespace Engellektuel\Icerik\Announcements;

defined('ABSPATH') || exit;
require_once __DIR__ . '/announcement-copy.php';

const CAMPAIGN = 'guide-scan-install-1';
const CRON = 'engellektuel_bulletin_batch';
const TEST_ADDRESS = 'destek@engellektuel.com';

function on_project_site() {
    $url = wp_parse_url(home_url('/'));
    return ($url['scheme'] ?? '') === 'https'
        && in_array(strtolower($url['host'] ?? ''), array('engellektuel.com','www.engellektuel.com'), true);
}

function table() {
    global $wpdb;
    return $wpdb->prefix . 'engellektuel_bulletin';
}

function ready() {
    global $wpdb;
    if (get_option('engellektuel_bulletin_schema') === '1') {
        return true;
    }
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $table = table();
    dbDelta("CREATE TABLE {$table} (
        subscriber char(64) NOT NULL,
        email varchar(254) NOT NULL,
        given_name varchar(100) NOT NULL,
        lang varchar(12) NOT NULL,
        consent varchar(12) NOT NULL,
        revision char(32) NOT NULL,
        cancel_hash char(64) DEFAULT NULL,
        changed bigint unsigned NOT NULL,
        confirmed bigint unsigned NOT NULL DEFAULT 0,
        campaign varchar(32) NOT NULL DEFAULT '',
        delivery varchar(12) NOT NULL DEFAULT '',
        claimed bigint unsigned NOT NULL DEFAULT 0,
        PRIMARY KEY  (subscriber),
        UNIQUE KEY cancel_hash (cancel_hash),
        KEY consent_changed (consent,changed),
        KEY campaign_delivery (campaign,delivery)
    ) " . $wpdb->get_charset_collate() . ';');
    if ($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($table))) !== $table) {
        return false;
    }
    update_option('engellektuel_bulletin_schema', '1', false);
    return true;
}

function consent_clock() {
    // Keep the snapshot boundary coherent for subscriptions confirmed within the same second.
    return sprintf('%.0F', microtime(true) * 1000000);
}

function subscriber_key($email) {
    return hash_hmac('sha256', strtolower(trim($email)), wp_salt('auth'));
}

function item($key) {
    global $wpdb;
    $table = table();
    return $wpdb->get_row($wpdb->prepare("SELECT * FROM {$table} WHERE subscriber=%s", $key), ARRAY_A);
}

function signature($row, $action) {
    return hash_hmac('sha256', $action . '|' . $row['subscriber'] . '|' . $row['revision'], wp_salt('nonce'));
}

// The native PHP mail transport RFC-2047-encodes long custom headers. Keep the
// one-click HTTPS link short enough to remain a literal URL on both project hosts.
function cancel_code($row) {
    $bytes = hex2bin(signature($row,'unsubscribe'));
    return substr(strtr(base64_encode($bytes), '+/', '-_'), 0, 14);
}

function public_url($action, $row) {
    if ($action === 'unsubscribe') {
        return home_url('/', 'https') . '?e' . cancel_code($row);
    }
    return add_query_arg(array('eng_bulletin'=>$action, 'u'=>$row['subscriber'],
        'key'=>signature($row, $action)), home_url('/', 'https'));
}

function localized($value) {
    return is_string($value) && isset(\Engellektuel\Icerik\languages()[$value]) ? $value : 'tr';
}

function authorized_profile() {
    $cookie = $_COOKIE[\Engellektuel\Icerik\account_cookie_name()] ?? '';
    if (!is_string($cookie) || !preg_match('/^[a-f0-9]{64}$/D', $cookie)) {
        return null;
    }
    $remote = \Engellektuel\Icerik\account_request('profile', 'GET', '', $cookie, '', '');
    if (is_wp_error($remote) || wp_remote_retrieve_response_code($remote) !== 200) {
        return null;
    }
    $result = json_decode(wp_remote_retrieve_body($remote), true);
    $profile = $result['profile'] ?? null;
    if (!$profile || !is_string($profile['email'] ?? null) || !is_email($profile['email']) || preg_match('/[,;<>\r\n]/', $profile['email'])) {
        return null;
    }
    return $profile;
}

function safe_post() {
    $url = wp_parse_url(home_url('/'));
    $expected = strtolower($url['scheme'] . '://' . $url['host'] . (isset($url['port']) ? ':' . $url['port'] : ''));
    return ($_SERVER['HTTP_ORIGIN'] ?? '') === $expected
        && strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) === 'application/json';
}

function opt_out($key, $revision) {
    global $wpdb;
    $table = table();
    // Keep a minimal delivery tombstone so resubscribing does not repeat a campaign.
    return $wpdb->query($wpdb->prepare("UPDATE {$table} SET email='',given_name='',cancel_hash=NULL,consent='off',revision=%s,changed=%d,
        delivery=CASE WHEN delivery='queued' THEN 'skipped' ELSE delivery END
        WHERE subscriber=%s AND revision=%s", bin2hex(random_bytes(16)), time(), $key, $revision));
}

function sync_profile($previous, $current) {
    if (!on_project_site() || get_option('engellektuel_bulletin_schema') !== '1' || !is_array($previous) || !is_array($current)) {
        return;
    }
    $key = subscriber_key($previous['email']);
    $row = item($key);
    if (!$row || $row['consent'] === 'off') {
        return;
    }
    if (!hash_equals($key, subscriber_key($current['email']))) {
        opt_out($key, $row['revision']);
        return;
    }
    global $wpdb;
    $wpdb->update(table(), array('given_name'=>sanitize_text_field($current['firstName'] ?? '')), array('subscriber'=>$key,'revision'=>$row['revision']));
}

function preference() {
    global $wpdb;
    nocache_headers();
    if (!on_project_site()) {
        wp_send_json(array('error'=>'unavailable'), 404);
    }
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($method, array('GET','POST'), true) || ($method === 'POST' && !safe_post())) {
        wp_send_json(array('error'=>'forbidden'), 403);
    }
    $profile = authorized_profile();
    if (!$profile) {
        wp_send_json(array('error'=>'unauthorized'), 401);
    }
    if (!ready()) {
        wp_send_json(array('error'=>'unavailable'), 503);
    }
    $key = subscriber_key($profile['email']);
    $row = item($key);
    if ($method === 'GET') {
        $state = $row['consent'] ?? 'off';
        if ($state === 'pending' && (int) $row['changed'] + DAY_IN_SECONDS < time()) {
            $state = 'off';
        }
        wp_send_json(array('status'=>$state));
    }
    $data = json_decode((string) file_get_contents('php://input', false, null, 0, 1025), true);
    if (!is_array($data) || !in_array($data['enable'] ?? null, array(true,false), true)) {
        wp_send_json(array('error'=>'invalid'), 422);
    }
    if (!$data['enable']) {
        if ($row && $row['consent'] !== 'off' && opt_out($key, $row['revision']) !== 1) {
            wp_send_json(array('error'=>'conflict'), 409);
        }
        wp_send_json(array('status'=>'off'));
    }
    $now = time();
    if ($row && $row['consent'] === 'active') {
        wp_send_json(array('status'=>'active'));
    }
    if ($row && (int) $row['changed'] > $now - HOUR_IN_SECONDS) {
        if ($row['consent'] === 'pending') {
            wp_send_json(array('status'=>'pending'));
        }
        wp_send_json(array('error'=>'rate_limited'), 429);
    }
    $lang = localized($data['lang'] ?? 'tr');
    $new = array('email'=>$profile['email'],'given_name'=>sanitize_text_field($profile['firstName'] ?? ''),'lang'=>$lang,
        'consent'=>'pending','revision'=>bin2hex(random_bytes(16)),'changed'=>$now,'confirmed'=>0);
    $new['subscriber'] = $key;
    $new['cancel_hash'] = hash('sha256', cancel_code($new));
    $ok = $row ? $wpdb->update(table(), $new, array('subscriber'=>$key,'revision'=>$row['revision']))
        : $wpdb->insert(table(), $new);
    if ($ok !== 1) {
        wp_send_json(array('error'=>'conflict'), 409);
    }
    $words = copy_for($lang);
    $url = public_url('confirm', $new);
    $plain = sprintf($words['greeting'], $new['given_name']) . "\n\n" . $words['verifySubject'] . "\n" . $url;
    $html = mail_markup($lang, sprintf($words['greeting'], $new['given_name']), $words['verifySubject'],
        array($words['confirm']=>$url));
    if (!\Engellektuel\Icerik\Support\send_alternatives($new['email'], $words['verifySubject'], $plain, $html)) {
        opt_out($key, $new['revision']);
        wp_send_json(array('error'=>'mail_failed'), 503);
    }
    wp_send_json(array('status'=>'pending'));
}

function mail_markup($lang, $greeting, $intro, $links, $footer='') {
    $body = '<div lang="' . esc_attr($lang) . '" dir="' . (in_array($lang,array('ar','fa'),true) ? 'rtl' : 'ltr') . '"><p>'
        . esc_html($greeting) . '</p><p>' . esc_html($intro) . '</p>';
    foreach ($links as $label=>$url) {
        $body .= '<p><a href="' . esc_url($url) . '">' . esc_html($label) . '</a></p>';
    }
    return $body . ($footer !== '' ? '<p>' . esc_html($footer) . '</p>' : '') . '</div>';
}

function message($lang, $name, $cancel) {
    $words = copy_for($lang);
    $links = array($words['guide']=>add_query_arg('eng_guide',$lang,home_url('/','https')),
        $words['panel']=>add_query_arg('lang',$lang,\Engellektuel\Icerik\account_url()), $words['unsubscribe']=>$cancel);
    $greeting = sprintf($words['greeting'], $name ?: 'Engellektuel');
    $text = $greeting . "\n\n" . $words['intro'];
    foreach ($links as $label=>$url) {
        $text .= "\n\n" . $label . "\n" . $url;
    }
    return array('subject'=>$words['subject'],'text'=>$text . "\n\n" . $words['reason'],
        'html'=>mail_markup($lang,$greeting,$words['intro'],$links,$words['reason']));
}

function feedback_page($lang, $title, $action_url='') {
    header('Content-Type: text/html; charset=UTF-8');
    header('Referrer-Policy: no-referrer');
    header('X-Robots-Tag: noindex, nofollow');
    echo '<!doctype html><html lang="' . esc_attr($lang) . '" dir="' . (in_array($lang, array('ar','fa'),true) ? 'rtl' : 'ltr')
        . '"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' . esc_html($title)
        . ' · Engellektuel</title><main><h1>Engellektuel</h1><p>' . esc_html($title) . '</p>';
    if ($action_url) {
        echo '<form method="post" action="' . esc_url($action_url) . '"><button type="submit">' . esc_html($title) . '</button></form>';
    }
    echo '</main></html>';
    exit;
}

function public_action($action, $short_code = '') {
    global $wpdb;
    nocache_headers();
    $key = $_GET['u'] ?? '';
    $token = $_GET['key'] ?? '';
    $short = $action === 'unsubscribe' && $short_code !== '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!on_project_site() || !in_array($method, array('GET','POST'), true) || !is_string($key) || !is_string($token)
        || (!$short && (!preg_match('/^[a-f0-9]{64}$/D', $key) || !preg_match('/^[a-f0-9]{64}$/D', $token)))
        || get_option('engellektuel_bulletin_schema') !== '1') {
        status_header(404);
        feedback_page('tr', copy_for('tr')['failed']);
    }
    if ($short) {
        $table = table();
        $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM {$table} WHERE cancel_hash=%s", hash('sha256',$short_code)),ARRAY_A);
        $valid = $row && hash_equals(cancel_code($row),$short_code);
        $key = $row['subscriber'] ?? '';
    } else {
        $row = item($key);
        $valid = $row && hash_equals(signature($row,$action), $token);
    }
    if (!$valid) {
        // A repeated one-click removal is idempotent and discloses no address.
        if ($action === 'unsubscribe' && $method === 'POST') {
            status_header(204);
            exit;
        }
        status_header(404);
        feedback_page('tr', copy_for('tr')['failed']);
    }
    $lang = localized($row['lang']);
    $words = copy_for($lang);
    if ($action === 'confirm' && ($row['consent'] !== 'pending' || (int) $row['changed'] + DAY_IN_SECONDS < time())) {
        status_header(410);
        feedback_page($lang, $row['consent'] === 'active' ? $words['active'] : $words['failed']);
    }
    if ($method === 'GET') {
        feedback_page($lang, $words[$action], public_url($action,$row));
    }
    if ($action === 'confirm') {
        $updated = $wpdb->update(table(), array('consent'=>'active','confirmed'=>consent_clock(),'changed'=>time()),
            array('subscriber'=>$key,'revision'=>$row['revision'],'consent'=>'pending'));
        if ($updated !== 1) {
            status_header(409);
            feedback_page($lang, $words['failed']);
        }
        feedback_page($lang, $words['active']);
    }
    $updated = opt_out($key,$row['revision']);
    if ($updated === false) {
        status_header(503);
        feedback_page($lang, $words['failed']);
    }
    if (($_POST['List-Unsubscribe'] ?? '') === 'One-Click') {
        status_header(204);
        exit;
    }
    feedback_page($lang, $words['off']);
}

add_action('template_redirect', static function () {
    if (preg_match('/^e([A-Za-z0-9_-]{14})$/D', $_SERVER['QUERY_STRING'] ?? '', $match)) {
        public_action('unsubscribe', $match[1]);
    }
    $action = $_GET['eng_bulletin'] ?? '';
    if ($action === 'sample' && on_project_site()) {
        nocache_headers();
        $lang = localized($_GET['lang'] ?? 'tr');
        feedback_page($lang, copy_for($lang)['off']);
    } elseif ($action === 'preference') {
        preference();
    } elseif ($action === 'confirm' || $action === 'unsubscribe') {
        public_action($action);
    }
}, -105);

// The dashboard button is shown only in local WordPress member accounts.
add_filter('engellektuel_account_html', static function ($html) {
    if (!on_project_site()) {
        return $html;
    }
    $catalog = array();
    foreach (\Engellektuel\Icerik\languages() as $lang=>$unused) {
        $catalog[$lang] = array_intersect_key(copy_for($lang), array_flip(array('heading','optin','subscribe','unsubscribe','pending','active','off','failed')));
    }
    $settings = array('url'=>add_query_arg('eng_bulletin','preference',home_url('/','https')),'labels'=>$catalog);
    $data = '<script id="eng-bulletin-settings" type="application/json">'
        . wp_json_encode($settings, JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT) . '</script>';
    $data .= '<script defer src="' . esc_url(add_query_arg('ver',\Engellektuel\Icerik\CONTENT_VERSION,plugins_url('announcement-preferences.js',__FILE__))) . '"></script>';
    return str_replace('</head>', $data . '</head>', $html);
});

require_once __DIR__ . '/announcement-admin.php';
