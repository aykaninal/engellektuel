<?php
namespace EngV9MemberPages;
defined('ABSPATH') || exit;
const CONTENT_VERSION = '1.0.0';
const ACCOUNT_ORIGIN = 'https://erisim-dugmesi-aykan.__CONTACT_HANDLE__.chatgpt.site';

function account_navigation(){
    $pages = array();
    foreach (array('tr','en','de','fr','ru','az','tk','ar','fa','zh','el','es') as $lang) {
        $base = add_query_arg('dil',$lang,home_url('/'));
        $pages[$lang]=array('home'=>$base,'demo'=>add_query_arg('eng_v9','demo',$base),
            'members'=>add_query_arg('eng_v9','kullanim-kilavuzu',$base),
            'contact'=>add_query_arg('eng_v9','iletisim',$base),
            'standards'=>$base.'#standards','accessibility'=>$base.'#services','cookies'=>$base.'#services');
    }
    return $pages;
}
function account_html($page = null) {
    $template = file_get_contents(__DIR__ . '/account/panel.html');
    $assets = plugins_url('account/', __FILE__);
    $api = str_replace('ENG_ROUTE', '', add_query_arg('engellektuel_api', 'ENG_ROUTE', home_url('/')));
    $config = array('wordpress'=>true, 'apiUrl'=>$api, 'publicOrigin'=>'https://engellektuel.com', 'siteHome'=>home_url('/'), 'assetBase'=>$assets,
        'widgetZipUrl'=>wp_make_link_relative(add_query_arg('engellektuel_widget_zip', '1', home_url('/'))),
        'pages'=>account_navigation());
    $template = preg_replace_callback('~\b(href|src)="(/[^"]*)"~', static function ($match) use ($assets) {
        $path = $match[2];
        $name = basename($path);
        if (in_array($path, array('/engellektuel-site-prefs.css', '/engellektuel-site-prefs.js'), true)) {
            return $match[1] . '="' . esc_url(plugins_url($name, __FILE__)) . '"';
        }
        if (strpos($path, '/central-ui/') === 0) {
            return $match[1] . '="' . esc_url(add_query_arg('ver', CONTENT_VERSION, $assets . $name)) . '"';
        }
        $file = is_file(__DIR__ . '/account/' . $name);
        return $match[1] . '="' . esc_url($file ? $assets . $name : ACCOUNT_ORIGIN . $path) . '"';
    }, $template);
    // The panel initially renders in Turkish before its language preference is applied.
    if (!empty($config['pages']['tr'])) {
        $tags = new \WP_HTML_Tag_Processor($template);
        while ($tags->next_tag('A')) {
            $key = $tags->get_attribute('id') === 'home-link' ? 'home' : $tags->get_attribute('data-nav-page');
            if (is_string($key) && isset($config['pages']['tr'][$key])) {
                $tags->set_attribute('href', $config['pages']['tr'][$key]);
            }
        }
        $template = $tags->get_updated_html();
    }
    $config_html = '<script type="application/json" id="engellektuel-portal-settings">'
        . wp_json_encode($config, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . '</script>'
        . '<script src="' . esc_url(plugins_url('account-config.js', __FILE__)) . '"></script>'
        . '<script src="' . esc_url($assets . 'service-labels.js') . '"></script>';
    $template = str_replace('<head>', '<head>' . $config_html, $template);

    return \EngV94\independent_packages($template);
}
function account_cookie_name() {
    // Namescope the local, host-only cookie for subdirectory and multisite WordPress installations.
    return '__Host-eng_wp_' . substr(hash('sha256', home_url('/')), 0, 14);
}

function accept_account_cookie($response) {
    $values = wp_remote_retrieve_header($response, 'set-cookie');
    foreach ((array) $values as $line) {
        if (!preg_match('/^__Host-eng_owner=([a-f0-9]{64}|);/i', trim($line), $m)) {
            continue;
        }
        $value = $m[1];
        $expires = $value === '' ? time() - 3600 : time() + 30 * DAY_IN_SECONDS;
        setcookie(account_cookie_name(), $value, array('expires'=>$expires, 'path'=>'/', 'secure'=>true,
            'httponly'=>true, 'samesite'=>'Lax'));
        break;
    }
}

function account_route($raw, $method) {
    if (!is_string($raw) || strlen($raw) > 2100) {
        return false;
    }
    $parts = explode('?', $raw, 2);
    $path = $parts[0];
    $available = array('session'=>array('GET'), 'login'=>array('POST'), 'logout'=>array('POST'),
        'register'=>array('POST'), 'profile'=>array('GET', 'PATCH'), 'sites'=>array('GET','POST'),
        'password/forgot'=>array('POST'), 'password/reset'=>array('POST'), 'notice-check'=>array('POST'));
    if (preg_match('~^sites/[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}(?:/(services|member-key|launcher-icon|installation|install-method|report|csv))?$~D', $path, $m)) {
        $methods = array(''=>array('GET','PATCH','DELETE'), 'services'=>array('PATCH'), 'member-key'=>array('POST'),
            'launcher-icon'=>array('POST'), 'installation'=>array('POST'), 'install-method'=>array('PATCH'), 'report'=>array('GET'), 'csv'=>array('GET'));
        $available[$path] = $methods[$m[1] ?? ''];
    }
    if (!isset($available[$path]) || !in_array($method, $available[$path], true)) {
        return false;
    }
    if (isset($parts[1])) {
        if (!preg_match('~/(report|csv)$~', $path) || strlen($parts[1]) > 512) {
            return false;
        }
        wp_parse_str($parts[1], $params);
        foreach ($params as $key => $value) {
            if (!in_array($key, array('action','from','to','page'), true) || !is_string($value)) {
                return false;
            }
        }
        return $params ? $path . '?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986) : $path;
    }
    return $path;
}

function account_body_limit($route) {
    return in_array($route, array('register', 'profile'), true) ? 8192 : 4096;
}

function account_request($route, $method, $body, $cookie, $origin, $content_type) {
    $url = wp_parse_url(home_url('/'));
    $expected_origin = strtolower($url['scheme'] . '://' . $url['host'] . (isset($url['port']) ? ':' . $url['port'] : ''));
    if (!$route) {
        return new \WP_Error('not_found', '', 404);
    }
    $headers = array('Accept'=>strpos($route, '/csv') !== false ? 'text/csv' : 'application/json');
    $args = array('method'=>$method, 'timeout'=>22, 'redirection'=>0);
    if ($method !== 'GET') {
        if ($origin !== $expected_origin || $url['scheme'] !== 'https') {
            return new \WP_Error('forbidden', '', 403);
        }
        if (strtolower(trim(explode(';', $content_type)[0])) !== 'application/json' || strlen($body) > account_body_limit($route)) {
            return new \WP_Error('invalid_request', '', 400);
        }
        $headers['Origin'] = ACCOUNT_ORIGIN;
        $headers['Content-Type'] = 'application/json';
        $args['body'] = $body;
        $args['data_format'] = 'body';
    }
    // The WordPress account, platform auth, passwords for WP and other browser cookies stay local.
    if (is_string($cookie) && preg_match('/^[0-9a-f]{64}$/D', $cookie)) {
        $headers['Cookie'] = '__Host-eng_owner=' . $cookie;
    }
    $args['headers'] = $headers;
    return wp_safe_remote_request(ACCOUNT_ORIGIN . '/api/central/' . $route, $args);
}

function serve_account_api() {
    if (!isset($_GET['engellektuel_api'])) {
        return;
    }
    nocache_headers();
    header('X-Content-Type-Options: nosniff');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!is_ssl()) wp_send_json(array('error'=>'forbidden'),403);
    $route = account_route(wp_unslash($_GET['engellektuel_api']), $method);
    $body = $method === 'GET' ? '' : (string) file_get_contents('php://input', false, null, 0, account_body_limit($route) + 1);
    $response = account_request($route, $method, $body, $_COOKIE[account_cookie_name()] ?? '',
        $_SERVER['HTTP_ORIGIN'] ?? '', $_SERVER['CONTENT_TYPE'] ?? '');
    if (is_wp_error($response)) {
        $status = $response->get_error_data();
        $known = is_int($status);
        wp_send_json(array('error'=>$known ? $response->get_error_code() : 'unavailable'), $known ? $status : 503);
    }
    $status = (int) wp_remote_retrieve_response_code($response);
    $type = strtolower((string) wp_remote_retrieve_header($response,'content-type'));
    $is_csv = strpos($type, 'text/csv') === 0 && $method === 'GET' && strpos($route, '/csv') !== false;
    if (($status < 200 || $status > 599 || ($status >= 300 && $status < 400)) ||
        (!$is_csv && strpos($type, 'application/json') !== 0)) {
        wp_send_json(array('error'=>'unavailable'), 503);
    }
    if ($status < 300 && in_array($route, array('register','login','logout','profile'), true)) {
        accept_account_cookie($response);
    }
    status_header($status);
    header('Content-Type: ' . ($is_csv ? 'text/csv; charset=utf-8' : 'application/json; charset=utf-8'));
    echo wp_remote_retrieve_body($response);
    exit;
}
add_action('template_redirect', __NAMESPACE__ . '\\serve_account_api', -100);

// Serve the unconfigured plugin from the portal origin, including installations using an asset CDN.
add_action('template_redirect', static function () {
    if (($_GET['engellektuel_widget_zip'] ?? '') !== '1') {
        return;
    }
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method !== 'GET' && $method !== 'HEAD') {
        status_header(405);
        header('Allow: GET, HEAD');
        exit;
    }
    $file = __DIR__ . '/account/engellektuel-wordpress.zip';
    if (!is_readable($file)) {
        status_header(404);
        exit;
    }
    status_header(200);
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="engellektuel-wordpress.zip"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-cache');
    header('Content-Length: ' . filesize($file));
    if ($method === 'GET') {
        readfile($file);
    }
    exit;
}, -100);

add_action('template_redirect', static function () {
    $virtual = isset($_GET['engellektuel_account']) && $_GET['engellektuel_account'] === '1';

    if (!$virtual) return;
    if (!is_ssl()) {
        wp_die('Üyelik sayfaları için HTTPS bağlantısı gerekiyor.', '', array('response'=>403));
    }
    $page = null;
    status_header(200);
    nocache_headers();
    header('Content-Type: text/html; charset=UTF-8');
    header('X-Robots-Tag: noindex, nofollow');
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data: "
        . ACCOUNT_ORIGIN . "; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'");
    echo account_html($page);
    exit;
}, -40);

