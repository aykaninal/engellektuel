<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function visitor_routes() {
    static $routes;
    if ($routes === null) {
        $routes = json_decode(file_get_contents(__DIR__ . '/visitor-routes.json'), true);
    }
    return $routes;
}

function visitor_page_url($key, $lang, $params = array()) {
    $args = array();
    $options = array(
        'account'=>array('view','account','origin','site','service'), 'demo'=>array('view','mode','icon'),
        'scanAccess'=>array('site','start'), 'scanCookies'=>array('site','start'),
        'start'=>array('site','kind','start'),
    );
    foreach ($options[$key] ?? array() as $name) {
        if (isset($params[$name]) && is_string($params[$name]) && strlen($params[$name]) <= 1800) {
            $args[$name] = rawurlencode($params[$name]);
        }
    }
    if ($key === 'account') {
        return add_query_arg(array('lang'=>$lang) + $args, account_url());
    }
    if ($key === 'setup') {
        return add_query_arg(array('eng_page'=>'setup','lang'=>$lang), home_url('/'));
    }
    $scanners = array('scanAccess'=>'access','scanCookies'=>'cookies','start'=>'start');
    if (isset($scanners[$key])) {
        return add_query_arg(array('eng_scan'=>$scanners[$key], 'lang'=>$lang) + $args, home_url('/'));
    }
    $target = edition_pages($lang)[$key] ?? null;
    // WordPress can render a shipped translation on another edition's published page.
    if (!$target) {
        foreach (array_keys(languages()) as $native) {
            $candidate = edition_pages($native)[$key] ?? null;
            if ($candidate && $candidate->post_status === 'publish' && $candidate->post_password === '') {
                $target = $candidate;
                break;
            }
        }
    }
    if (!$target || $target->post_status !== 'publish' || $target->post_password !== '') {
        return '';
    }
    return add_query_arg(array('eng_lang'=>$lang) + $args, get_permalink($target));
}

function visitor_download_files() {
    return array('wordpress'=>'account/engellektuel-wordpress.zip', 'web'=>'downloads/engellektuel-web.zip',
        'consent'=>'downloads/engellektuel-izin-paneli.zip');
}

// Resolve only public links owned by the Engellektuel service, keeping API, embed and third-party URLs intact.
function visitor_link($url, $lang) {
    if (!is_string($url) || $url === '' || $url[0] === '#') {
        return $url;
    }
    $parts = wp_parse_url($url);
    if (!is_array($parts) || isset($parts['user']) || isset($parts['pass'])) {
        return $url;
    }
    $host = strtolower($parts['host'] ?? '');
    $path = $parts['path'] ?? '/';
    $local = wp_parse_url(home_url('/'));
    if ($host !== '' && $host !== wp_parse_url(ACCOUNT_ORIGIN, PHP_URL_HOST)) {
        // Render imported HTTP links on the site's current origin after an HTTP-to-HTTPS migration.
        if (in_array($parts['scheme'] ?? '', array('http','https'), true)
            && ($local['scheme'] ?? '') === 'https' && !isset($parts['port']) && !isset($local['port'])
            && preg_replace('/^www\./', '', $host) === preg_replace('/^www\./', '', strtolower($local['host']))) {
            return 'https://' . $local['host'] . $path . (isset($parts['query']) ? '?' . $parts['query'] : '')
                . (isset($parts['fragment']) ? '#' . $parts['fragment'] : '');
        }
        return $url;
    }
    if (($host === '' && ($url[0] !== '/' || substr($url, 0, 2) === '//'))
        || ($host !== '' && (($parts['scheme'] ?? '') !== 'https' || isset($parts['port'])))) {
        return $url;
    }
    wp_parse_str($parts['query'] ?? '', $query);
    $wanted = requested_edition($query['lang'] ?? '') ?: $lang;
    $fragment = $parts['fragment'] ?? '';
    $key = '';
    if (strpos($path, '/indir/') === 0) {
        foreach (visitor_download_files() as $name => $file) {
            if ($path === '/indir/' . basename($file)) {
                return add_query_arg('eng_download', $name, home_url('/'));
            }
        }
        return $url;
    }
    if (in_array($path, array('/panel','/panel/'), true)) {
        $key = 'account';
    } elseif ($path === '/tarama') {
        $key = 'start';
    } elseif ($path === '/' || $path === '/index.html' || preg_match('~^/([a-z]{2})\.html$~D', $path, $m)) {
        $wanted = requested_edition($m[1] ?? '') ?: $wanted;
        $key = in_array($fragment, array('kurulum','izin-paneli'), true) ? 'setup' : 'home';
    } else {
        $slug = preg_replace('~\.html$~D', '', ltrim($path, '/'));
        if ($slug === 'ornek') {
            $key = 'demo';
        } else {
            if (preg_match('~^(.*)-([a-z]{2})$~D', $slug, $m) && requested_edition($m[2])) {
                $slug = $m[1];
                $wanted = $m[2];
            }
            $key = array_search($slug, visitor_routes(), true);
        }
    }
    if (!$key) {
        return $url;
    }
    if ($key === 'cookies' && $fragment === 'cookie-demo-title') {
        $key = 'demo';
        $query['mode'] = 'cookies';
        $fragment = '';
    }
    if ($key === 'demo' && $fragment === 'frame-slot') {
        $fragment = '';
    }
    $target = visitor_page_url($key, $wanted, $query);
    return $target ? $target . ($fragment === '' ? '' : '#' . $fragment) : $url;
}

function visitor_markup_links($html, $lang) {
    $tags = new \WP_HTML_Tag_Processor($html);
    while ($tags->next_tag('a')) {
        $url = $tags->get_attribute('href');
        $target = visitor_link($url, $lang);
        if ($target !== $url) {
            $tags->set_attribute('href', $target);
        }
    }
    return $tags->get_updated_html();
}

function visitor_read_method() {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method !== 'GET' && $method !== 'HEAD') {
        status_header(405);
        header('Allow: GET, HEAD');
        exit;
    }
    return $method;
}

add_action('template_redirect', static function () {
    if (isset($_GET['eng_public_routes'])) {
        visitor_read_method();
        status_header(200);
        header('X-Engellektuel-Public-Routes: 1');
        header('Content-Type: text/plain; charset=UTF-8');
        exit;
    }
    if (isset($_GET['eng_download'])) {
        $method = visitor_read_method();
        $key = $_GET['eng_download'];
        $file = is_string($key) ? (visitor_download_files()[$key] ?? null) : null;
        if (!$file || !is_file(__DIR__ . '/' . $file)) {
            status_header(404);
            exit;
        }
        status_header(200);
        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="' . basename($file) . '"');
        header('X-Content-Type-Options: nosniff');
        header('X-Robots-Tag: noindex');
        header('Cache-Control: no-cache');
        header('Content-Length: ' . filesize(__DIR__ . '/' . $file));
        if ($method === 'GET') {
            readfile(__DIR__ . '/' . $file);
        }
        exit;
    }
    if (!isset($_GET['eng_page']) && !isset($_GET['eng_guide'])) {
        return;
    }
    $method = visitor_read_method();
    $guide = isset($_GET['eng_guide']);
    $key = $guide ? 'menuGuide' : $_GET['eng_page'];
    $lang = requested_edition(($guide ? $_GET['eng_guide'] : ($_GET['lang'] ?? '')))
        ?: browser_edition($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '');
    if ($key === 'setup') {
        status_header(200);
        header('Content-Type: text/html; charset=UTF-8');
        header('X-Content-Type-Options: nosniff');
        if ($method === 'GET') {
            echo setup_document($lang);
        }
        exit;
    }
    if (!is_string($key) || !in_array($key, array('home','accessibility','cookies','members','demo','contact','cookieGuide','menuGuide','panel','account'), true)) {
        status_header(404);
        exit;
    }
    $target = visitor_page_url($key, $lang, wp_unslash($_GET));
    if (!$target) {
        status_header(404);
        exit;
    }
    nocache_headers();
    wp_safe_redirect($target, 302);
    exit;
}, -105);

// The original imports include a dedicated bottom Home button in the body of each detail page.
// Leave branded header/footer, other navigation, and custom button labels alone.
add_filter('render_block_core/button', static function ($html) {
    if (empty($GLOBALS['engellektuel_public_layout_active']) || !in_the_loop()) {
        return $html;
    }
    $layout = $GLOBALS['engellektuel_public_page'];
    if ($layout['key'] === 'home') {
        return $html;
    }
    $lang = $layout['lang'];
    $edition = catalog($lang);
    $anchor = new \WP_HTML_Tag_Processor($html);
    if (is_wp_error($edition) || !$anchor->next_tag('a')) {
        return $html;
    }
    $href = $anchor->get_attribute('href');
    if (!is_string($href) || trim(html_entity_decode(wp_strip_all_tags($html), ENT_QUOTES, 'UTF-8')) !== $edition['home']['title']) {
        return $html;
    }
    $target = edition_pages($lang)['home'] ?? null;
    if (!$target) {
        return $html;
    }
    $host = strtolower((string) wp_parse_url($href, PHP_URL_HOST));
    $local = strtolower((string) wp_parse_url(home_url('/'), PHP_URL_HOST));
    if (preg_replace('/^www\./', '', $host) !== preg_replace('/^www\./', '', $local) || wp_parse_url($href, PHP_URL_FRAGMENT)) {
        return $html;
    }
    wp_parse_str((string) wp_parse_url($href, PHP_URL_QUERY), $args);
    return ((string) ($args['page_id'] ?? '') === (string) $target->ID ||
        wp_parse_url($href, PHP_URL_PATH) === wp_parse_url(get_permalink($target), PHP_URL_PATH) && !isset($args['page_id'])) ? '' : $html;
}, 20);

add_filter('the_content', static function ($content) {
    $layout = $GLOBALS['engellektuel_public_page'] ?? null;
    if (!$layout || !in_the_loop() || get_the_ID() !== get_queried_object_id()) {
        return $content;
    }
    return visitor_markup_links($content, $layout['lang']);
}, 35);

function setup_document($lang) {
    $markup = file_get_contents(__DIR__ . '/setup/' . $lang . '.html');
    $markup = str_replace(ACCOUNT_ORIGIN . '/erisim-dugmesi.js',
        esc_url(plugins_url('demo/erisim-dugmesi.js', __FILE__)), $markup);
    $tags = new \WP_HTML_Tag_Processor($markup);
    $setup_files = array('site.css','kurulum.css','studio-system.css','studio-simge.svg','studio-nav.js','site.js');
    while ($tags->next_tag()) {
        $tag = $tags->get_tag();
        if ($tag === 'META') {
            $property = $tags->get_attribute('property');
            if ($property === 'og:url') {
                $tags->set_attribute('content', visitor_page_url('setup', $lang));
            } elseif ($property === 'og:image') {
                $tags->set_attribute('content', plugins_url('setup/studio-logo.png', __FILE__));
            }
            continue;
        }
        $attr = in_array($tag, array('IMG','SCRIPT'), true) ? 'src' : 'href';
        $value = $tags->get_attribute($attr);
        if (!is_string($value)) {
            continue;
        }
        if ($tag === 'A' || ($tag === 'LINK' && in_array($tags->get_attribute('rel'), array('alternate','canonical'), true))) {
            $dest = visitor_link($value, $lang);
        } elseif ($value !== '' && $value[0] === '/' && substr($value, 0, 2) !== '//') {
            $file = basename($value);
            if (in_array($file, $setup_files, true)) {
                $file = 'setup/' . $file;
            } elseif ($file === 'erisim-dugmesi.js') {
                $file = 'demo/' . $file;
            } elseif (!in_array($file, array('engellektuel-site-prefs.js','engellektuel-site-prefs.css'), true)) {
                $file = 'account/' . $file;
            }
            $dest = add_query_arg('ver', CONTENT_VERSION, plugins_url($file, __FILE__));
        } else {
            continue;
        }
        if ($dest !== $value) {
            $tags->set_attribute($attr, $dest);
        }
    }
    return apply_document_preferences($tags->get_updated_html());
}
