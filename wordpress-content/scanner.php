<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function scan_url($kind, $lang) {
    return add_query_arg(array('eng_scan'=>$kind, 'lang'=>$lang), home_url('/'));
}

function scan_language_picker($kind, $lang) {
    $names = languages();
    $flag = '<img class="eng-public-flag" width="26" height="19" alt="" src="' . esc_url(plugins_url('flags/' . $lang . '.png', __FILE__)) . '">';
    $out = '<details class="eng-editions"><summary>' . $flag . '<span class="eng-public-sr-only">' . esc_html($names[$lang]) . '</span></summary><ul>';
    foreach ($names as $code => $label) {
        $out .= '<li><a dir="auto" lang="' . esc_attr($code) . '" href="' . esc_url(scan_url($kind, $code)) . '"' .
            ($code === $lang ? ' aria-current="true"' : '') . '>' . esc_html($label) . '</a></li>';
    }
    return $out . '</ul></details>';
}

// Proxy only these two anonymous operations on independent WordPress installations.
// The official portal calls the same APIs directly, so per-visitor rate limits are preserved.
function serve_scan_request($op) {
    nocache_headers();
    if (!in_array($op, array('access-snapshot', 'browser-cookie-scan'), true)) wp_send_json(array('status'=>'invalid'), 404);
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        wp_send_json(array('status'=>'invalid'), 405);
    }
    $home = wp_parse_url(home_url('/'));
    $origin = $home['scheme'] . '://' . $home['host'] . (isset($home['port']) ? ':' . $home['port'] : '');
    if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $origin) wp_send_json(array('status'=>'invalid'), 403);
    $type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($type !== 'application/json') wp_send_json(array('status'=>'invalid'), 415);
    $body = file_get_contents('php://input', false, null, 0, 4097);
    if (!is_string($body) || strlen($body) > 4096) wp_send_json(array('status'=>'invalid'), 413);
    $response = wp_remote_post(ACCOUNT_ORIGIN . '/api/central/' . $op, array(
        'body'=>$body, 'redirection'=>0, 'timeout'=>$op === 'access-snapshot' ? 30 : 135,
        'limit_response_size'=>2 * MB_IN_BYTES,
        'headers'=>array('Content-Type'=>'application/json', 'Origin'=>ACCOUNT_ORIGIN),
    ));
    if (is_wp_error($response)) wp_send_json(array('status'=>'unavailable'), 502);
    $data = json_decode(wp_remote_retrieve_body($response), true);
    if (!is_array($data)) wp_send_json(array('status'=>'unavailable'), 502);
    wp_send_json($data, wp_remote_retrieve_response_code($response));
}

add_action('template_redirect', static function () {
    if (isset($_GET['eng_scan_api'])) {
        serve_scan_request(is_string($_GET['eng_scan_api']) ? wp_unslash($_GET['eng_scan_api']) : '');
    }
    if (!isset($_GET['eng_scan'])) return;
    $kind = is_string($_GET['eng_scan']) ? wp_unslash($_GET['eng_scan']) : '';
    if (!in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', array('GET','HEAD'), true)) {
        header('Allow: GET, HEAD'); status_header(405); exit;
    }
    $lang = requested_edition($_GET['lang'] ?? '') ?: browser_edition($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '');
    if ($kind === 'start') {
        $kind = ($_GET['kind'] ?? '') === 'accessibility' ? 'access' : (($_GET['kind'] ?? '') === 'cookies' ? 'cookies' : '');
        if ($kind) {
            $args = array('start'=>'1');
            // The form normalizes before submit. Direct URLs receive the same domain-only treatment.
            $site = is_string($_GET['site'] ?? null) ? trim(wp_unslash($_GET['site'])) : '';
            if (strlen($site) <= 4096 && preg_match('~^(?:https?://)?([^/?\#:\s@\\\\%]+)(?:[/?\#].*)?$~iuD', $site, $matches)) $args['site'] = $matches[1];
            $ticket = $_GET['handoff'] ?? '';
            if ($kind === 'cookies' && is_string($ticket) && preg_match('/^[a-f0-9]{32}$/D', $ticket)) $args['handoff'] = $ticket;
            nocache_headers();
            wp_safe_redirect(add_query_arg($args, scan_url($kind, $lang)), 303);
            exit;
        }
    }
    if (!in_array($kind, array('access', 'cookies'), true)) { status_header(404); exit; }
    $edition = catalog($lang);
    if (is_wp_error($edition)) { status_header(503); exit; }
    status_header(200);
    nocache_headers();
    header('Referrer-Policy: no-referrer');
    if (isset($_GET['site']) || isset($_GET['start'])) header('X-Robots-Tag: noindex');
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'HEAD') exit;
    require __DIR__ . '/scan-screen.php';
    exit;
}, -50);
