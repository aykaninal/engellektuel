<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

const ACCOUNT_ORIGIN = 'https://erisim-dugmesi-aykan.aykaninal.chatgpt.site';
const ACCOUNT_OPTION = 'engellektuel_public_account_page';
const ACCOUNT_SHORTCODE = 'engellektuel_hesabim';

function account_url() {
    $id = (int) get_option(ACCOUNT_OPTION);
    return $id && get_post_status($id) === 'publish' ? get_permalink($id) : add_query_arg('engellektuel_account', '1', home_url('/'));
}

function install_account_page() {
    // An owner may have renamed, unpublished or removed the page after installation.
    if (get_option(ACCOUNT_OPTION) !== false) {
        return;
    }
    if (!add_option('engellektuel_account_page_lock', time(), '', false)) {
        if ((int) get_option('engellektuel_account_page_lock') < time() - 300) {
            delete_option('engellektuel_account_page_lock');
        }
        return;
    }
    try {
        $titles = array('tr'=>'Hesabım','en'=>'My account','de'=>'Mein Konto','fr'=>'Mon compte','el'=>'Ο λογαριασμός μου',
            'ru'=>'Мой аккаунт','az'=>'Hesabım','tk'=>'Hasabym','ar'=>'حسابي','fa'=>'حساب من','zh'=>'我的账户');
        $lang = substr(get_locale(), 0, 2);
        $id = wp_insert_post(wp_slash(array('post_type'=>'page', 'post_status'=>'publish', 'post_name'=>'engellektuel-hesabim',
            'post_title'=>$titles[$lang] ?? $titles['tr'], 'post_content'=>"<!-- wp:shortcode -->\n[" . ACCOUNT_SHORTCODE . "]\n<!-- /wp:shortcode -->",
            'meta_input'=>array('_engellektuel_account_page'=>'1'))), true);
        if (!is_wp_error($id) && $id) {
            update_option(ACCOUNT_OPTION, $id, false);
        }
    } finally {
        delete_option('engellektuel_account_page_lock');
    }
}

// WordPress runs activation hooks on fresh installations, but not when a plugin is updated.
add_action('admin_init', static function () {
    if (current_user_can('publish_pages') && !wp_doing_ajax()) {
        install_account_page();
    }
});
add_shortcode(ACCOUNT_SHORTCODE, static function () {
    $titles = array('tr'=>'Üye girişi','en'=>'Member sign in','de'=>'Anmelden','fr'=>'Connexion','el'=>'Σύνδεση',
        'ru'=>'Войти','az'=>'Üzv girişi','tk'=>'Girmek','ar'=>'تسجيل الدخول','fa'=>'ورود','zh'=>'登录');
    $label = $titles[substr(get_locale(), 0, 2)] ?? $titles['tr'];
    return '<p><a href="' . esc_url(account_url()) . '">' . esc_html($label) . '</a></p>';
});

function home_has_standards($home) {
    return $home->post_password === '' && (has_block(HOME_SECTIONS['standards'], $home)
        || strpos($home->post_content, 'id="standartlar"') !== false
        || (int) get_post_meta($home->ID, SCANNERS_ADDED, true) < STANDARDS_LAYOUT);
}

function account_navigation() {
    $ids = get_posts(array('post_type'=>'page', 'post_status'=>'publish', 'posts_per_page'=>-1, 'fields'=>'ids',
        'meta_key'=>REF, 'no_found_rows'=>true));
    update_meta_cache('post', $ids);
    $pages = array();
    $standards_on_home = array();
    $public_homes = array();
    foreach ($ids as $id) {
        $ref = explode(':', (string) get_post_meta($id, REF, true), 2);
        if (count($ref) === 2) {
            $pages[$ref[0]][$ref[1]] = get_permalink($id);
            if ($ref[1] === 'home') {
                $home = get_post($id);
                $public_homes[$ref[0]] = $home->post_password === '';
                $standards_on_home[$ref[0]] = home_has_standards($home);
            }
        }
    }
    if ($pages) {
        $default_lang = substr(get_locale(), 0, 2);
        if (!isset($pages[$default_lang])) {
            $default_lang = isset($pages['tr']) ? 'tr' : array_key_first($pages);
        }
        $default = $pages[$default_lang];
        foreach (languages() as $lang => $unused) {
            foreach ($default + ($pages[$lang] ?? array()) as $kind => $fallback) {
                $link = $pages[$lang][$kind] ?? $fallback;
                $pages[$lang][$kind] = add_query_arg('eng_lang', $lang, $link);
            }
            // Virtual editions render the translated home catalog. A saved home can omit the section.
            if (isset($pages[$lang]['home']) && ($standards_on_home[$lang] ?? ($public_homes[$default_lang] ?? false))) {
                $pages[$lang]['standards'] = $pages[$lang]['home'] . '#standartlar';
            }
        }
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
    $template = visitor_markup_links($template, 'tr');
    $config_html = '<script type="application/json" id="engellektuel-portal-settings">'
        . wp_json_encode($config, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . '</script>'
        . '<script src="' . esc_url(plugins_url('account-config.js', __FILE__)) . '"></script>'
        . '<script src="' . esc_url($assets . 'service-labels.js') . '"></script>';
    $template = str_replace('<head>', '<head>' . $config_html, $template);
    if ($page && has_shortcode($page->post_content, ACCOUNT_SHORTCODE)) {
        $markup = str_replace('[' . ACCOUNT_SHORTCODE . ']', '', $page->post_content);
        $notice = trim(wp_kses_post(do_blocks($markup)));
        if (trim(wp_strip_all_tags($notice)) !== '') {
            $template = str_replace('<noscript>', '<div class="account-page-intro">' . $notice . '</div><noscript>', $template);
        }
    }
    return apply_document_preferences(apply_filters('engellektuel_account_html', $template));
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
    $route = account_route(wp_unslash($_GET['engellektuel_api']), $method);
    $body = $method === 'GET' ? '' : (string) file_get_contents('php://input', false, null, 0, account_body_limit($route) + 1);
    $previous_profile = null;
    if ($route === 'profile' && $method === 'PATCH' && Announcements\on_project_site()
        && get_option('engellektuel_bulletin_schema') === '1' && Announcements\safe_post()) {
        $previous_profile = Announcements\authorized_profile();
        if (!$previous_profile) {
            wp_send_json(array('error'=>'unauthorized'), 401);
        }
    }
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
    if ($status < 300 && $previous_profile) {
        $updated = json_decode(wp_remote_retrieve_body($response), true);
        Announcements\sync_profile($previous_profile, $updated['profile'] ?? null);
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
    $page = is_page() ? get_queried_object() : null;
    if (!$virtual && (!$page || !has_shortcode($page->post_content, ACCOUNT_SHORTCODE))) {
        return;
    }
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

add_filter('the_content', static function ($content) {
    if (!is_page() || !get_post_meta(get_queried_object_id(), REF, true) || strpos($content, ACCOUNT_ORIGIN . '/panel') === false) {
        return $content;
    }
    $tags = new \WP_HTML_Tag_Processor($content);
    while ($tags->next_tag('A')) {
        $url = $tags->get_attribute('href');
        if (is_string($url) && preg_match('~^' . preg_quote(ACCOUNT_ORIGIN, '~') . '/panel/?(?:\?([^#]*))?(?:#.*)?$~D', $url, $m)) {
            wp_parse_str($m[1] ?? '', $params);
            $args = array_intersect_key($params, array_flip(array('lang','view','site','origin','service','account')));
            $tags->set_attribute('href', add_query_arg($args, account_url()));
        }
    }
    return $tags->get_updated_html();
}, 20);

function account_subscriber($user = null) {
    $user = $user ?: wp_get_current_user();
    return $user instanceof \WP_User && $user->exists()
        && array_intersect($user->roles, array('subscriber','customer'))
        && !user_can($user, 'manage_options') && !user_can($user, 'edit_posts');
}

add_filter('show_admin_bar', static function ($show) {
    return account_subscriber() ? false : $show;
});
add_filter('login_redirect', static function ($target, $requested, $user) {
    return account_subscriber($user) ? account_url() : $target;
}, 10, 3);
add_action('init', static function () {
    if (!is_admin() || wp_doing_ajax() || (isset($GLOBALS['pagenow']) && $GLOBALS['pagenow'] === 'admin-post.php')) {
        return;
    }
    if (account_subscriber() || (!is_user_logged_in() && isset($_COOKIE[account_cookie_name()]))) {
        wp_safe_redirect(account_url(), 302);
        exit;
    }
}, 9);
