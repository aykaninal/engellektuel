<?php
namespace EngV94\Install;

defined('ABSPATH') || exit;

// Only public installation resources are exposed. Account cookies and WordPress credentials stay local.
function respond_error($status, $error) {
    header('Cache-Control: no-store');
    wp_send_json(array('error' => $error), $status);
}

function public_script($filename, $method) {
    if (!in_array($method, array('GET', 'HEAD'), true)) {
        header('Allow: GET, HEAD');
        respond_error(405, 'method_not_allowed');
    }
    $file = __DIR__ . ($filename==='erisim-dugmesi.js'?'/downloads/menu.js':'/demo/'.$filename);
    if (!is_readable($file)) {
        respond_error(503, 'unavailable');
    }
    $etag = '"' . '9.7.2' . '-' . filemtime($file) . '-' . filesize($file) . '"';
    header('Content-Type: application/javascript; charset=UTF-8');
    header('Access-Control-Allow-Origin: *');
    header('Cross-Origin-Resource-Policy: cross-origin');
    header('Cache-Control: public, max-age=300');
    header('ETag: ' . $etag);
    if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
        status_header(304);
    } else {
        status_header(200);
        if ($method === 'GET') {
            readfile($file);
        }
    }
    exit;
}

// Authenticated *server-to-server* receipts never accept cookies or browser origins.
function member_receipt($key, $method) {
    header('Cache-Control: private, no-store');
    if ($method !== 'POST') {
        header('Allow: POST');
        respond_error(405, 'method_not_allowed');
    }
    if (isset($_SERVER['HTTP_ORIGIN']) || !is_ssl()) {
        respond_error(403, 'forbidden');
    }
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (!is_string($auth) || !preg_match('/^Bearer [a-f0-9]{64}$/iD', $auth)) {
        respond_error(401, 'unauthorized');
    }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        respond_error(415, 'invalid_content_type');
    }
    $raw = file_get_contents('php://input', false, null, 0, 4097);
    if (!is_string($raw) || strlen($raw) > 4096) {
        respond_error(413, 'too_large');
    }
    $response = wp_safe_remote_post('https://erisim-dugmesi-aykan.__CONTACT_HANDLE__.chatgpt.site' . '/api/central/member-events/' . $key, array(
        'headers' => array('Content-Type' => 'application/json', 'Authorization' => $auth),
        'body' => $raw, 'data_format' => 'body', 'timeout' => 6, 'redirection' => 0, 'limit_response_size' => 1024,
    ));
    $status = is_wp_error($response) ? 503 : (int) wp_remote_retrieve_response_code($response);
    // Do not echo upstream bodies containing a member's identity or a transport diagnostic.
    if ($status !== 204) {
        respond_error($status >= 400 && $status < 600 ? $status : 503, 'receipt_not_saved');
    }
    status_header(204);
    exit;
}

// Attest the site's visitor network for this receipt only. Visitor addresses never leave WordPress.
function consent_network_proof($key, $origin, $raw) {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $event = json_decode($raw, true);
    if (!is_string($ip) || !filter_var($ip, FILTER_VALIDATE_IP) || !is_array($event)
        || !is_string($event['eventId'] ?? null) || !wp_is_uuid($event['eventId'], 4)) {
        return null;
    }
    $issued = (string) time();
    $scope = 'engellektuel-consent-network-v1';
    $token = hash_hmac('sha256', implode("\n", array($scope, $key, gmdate('Y-m-d', (int)$issued), inet_pton($ip))), wp_salt('auth'));
    $claim = implode("\n", array($scope, $key, $origin, strtolower($event['eventId']), $issued, $token));
    $signature = sodium_crypto_sign_detached($claim, sodium_crypto_sign_secretkey(sodium_crypto_sign_seed_keypair(hash_hmac('sha256','engellektuel-member-directory-v1',wp_salt('auth'),true))));
    return $issued . '.' . $token . '.' . bin2hex($signature);
}

function relay($resource, $key, $method) {
    $expected = $resource === 'config' ? 'GET' : 'POST';
    if ($method !== $expected && $method !== 'OPTIONS') {
        header('Allow: ' . $expected . ', OPTIONS');
        respond_error(405, 'method_not_allowed');
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (!$origin && $method === 'GET' && ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'same-origin') {
        $origin = untrailingslashit(home_url('/'));
    }
    if (!is_string($origin) || strlen($origin) > 1024 || !preg_match('~^https?://(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::[0-9]{1,5})?$~iD', $origin)) {
        respond_error(403, 'forbidden');
    }
    $headers = array('Origin' => $origin, 'Accept' => 'application/json');
    $args = array('method' => $method, 'timeout' => 8, 'redirection' => 0, 'limit_response_size' => 16384);
    $url = 'https://erisim-dugmesi-aykan.__CONTACT_HANDLE__.chatgpt.site' . '/api/central/c/' . $key . '/' . $resource;
    if ($resource === 'config') {
        $url .= '?services=1';
    } elseif ($resource === 'connected') {
        $mode = $_GET['mode'] ?? 'both';
        if (!in_array($mode, array('both','accessibility','cookies'), true)) {
            respond_error(400, 'invalid_mode');
        }
        $url .= '?mode=' . $mode;
    }
    if ($method === 'OPTIONS') {
        if (($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD'] ?? '') !== $expected) {
            respond_error(405, 'method_not_allowed');
        }
        $headers['Access-Control-Request-Method'] = $expected;
    } elseif ($resource === 'events') {
        $content_type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
        if ($content_type !== 'application/json') {
            respond_error(415, 'invalid_content_type');
        }
        $raw = file_get_contents('php://input', false, null, 0, 4097);
        if (!is_string($raw) || strlen($raw) > 4096) {
            respond_error(413, 'too_large');
        }
        $proof = consent_network_proof($key, $origin, $raw);
        if ($proof !== null) {
            $headers['X-Engellektuel-Consent-Network'] = $proof;
        }
        $headers['Content-Type'] = 'application/json';
        $args['body'] = $raw;
        $args['data_format'] = 'body';
    }
    $args['headers'] = $headers;
    $response = wp_safe_remote_request($url, $args);
    if (is_wp_error($response)) {
        respond_error(503, 'unavailable');
    }
    $status = (int) wp_remote_retrieve_response_code($response);
    $type = strtolower((string) wp_remote_retrieve_header($response, 'content-type'));
    if ($status < 200 || $status > 599 || ($status >= 300 && $status < 400)
        || ($status !== 204 && strpos($type, 'application/json') !== 0)) {
        respond_error(503, 'unavailable');
    }
    header('Cache-Control: no-store');
    header('Vary: Origin');
    if (wp_remote_retrieve_header($response, 'access-control-allow-origin') === $origin) {
        header('Access-Control-Allow-Origin: ' . $origin);
        if ($method === 'OPTIONS') {
            header('Access-Control-Allow-Methods: ' . $expected . ', OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type');
            header('Access-Control-Max-Age: 600');
        }
    }
    status_header($status);
    if ($status !== 204) {
        header('Content-Type: application/json; charset=utf-8');
        echo wp_remote_retrieve_body($response);
    }
    exit;
}

// Query routes work with WordPress plain permalinks, before canonical redirects or theme output.
function dispatch() {
    if (!isset($_GET['eng_embed']) && !isset($_GET['eng_widget_asset']) && !isset($_GET['eng_widget_api']) && !isset($_GET['eng_member_event'])) {
        return;
    }
    if (!in_array(untrailingslashit(home_url('/')),['https://engellektuel.com','https://www.engellektuel.com'],true)) {
        return;
    }
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex');
    if (isset($_GET['eng_embed'])) {
        if (!is_string($_GET['eng_embed']) || !wp_is_uuid($_GET['eng_embed'], 4)) {
            respond_error(404, 'not_found');
        }
        public_script('embed-loader.js', $method);
    }
    if (isset($_GET['eng_widget_asset'])) {
        $asset = $_GET['eng_widget_asset'];
        if (!in_array($asset, array('erisim-dugmesi.js', 'engellektuel-consent.js'), true)) {
            respond_error(404, 'not_found');
        }
        public_script($asset, $method);
    }
    if (!defined('DONOTCACHEPAGE')) {
        define('DONOTCACHEPAGE', true);
    }
    do_action('litespeed_control_set_nocache', 'Engellektuel per-site consent');
    if (isset($_GET['eng_member_event'])) {
        $key = $_GET['eng_member_event'];
        if (!is_string($key) || !wp_is_uuid($key, 4)) {
            respond_error(404, 'not_found');
        }
        if (function_exists('Engellektuel\Icerik\Installation\dispatch')) return;
        member_receipt($key, $method);
    }
    if (function_exists('Engellektuel\Icerik\Installation\dispatch')) return;
    $resource = $_GET['eng_widget_api'];
    $key = $_GET['site'] ?? '';
    if (!in_array($resource, array('config', 'events', 'connected'), true) || !is_string($key) || !wp_is_uuid($key, 4)) {
        respond_error(404, 'not_found');
    }
    relay($resource, strtolower($key), $method);
}
add_action('init', __NAMESPACE__ . '\\dispatch', -20);
