<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

const HOME_SECTIONS = array(
    'standards' => 'engellektuel/accessibility-standards',
    'privacy' => 'engellektuel/cookie-regulations',
    'hero-art' => 'engellektuel/hero-reference-art',
);

function home_section_block($kind, $lang) {
    return '<!-- wp:' . HOME_SECTIONS[$kind] . ' ' . serialize_block_attributes(array('lang' => $lang)) . ' /-->';
}

function home_section_words($kind) {
    static $words = array();
    if (!isset($words[$kind])) {
        $words[$kind] = json_decode(file_get_contents(__DIR__ . '/home-' . $kind . '-locales.json'), true);
    }
    return $words[$kind];
}

function service_anchor($lang, $key, $anchor, $fallback) {
    $page = edition_pages($lang)[$key] ?? null;
    if ($page && $page->post_status === 'publish' && !post_password_required($page)
        && strpos($page->post_content, 'id="' . $anchor . '"') !== false) {
        return edition_url($page, $lang, $key) . '#' . $anchor;
    }
    return $fallback . '#' . $anchor;
}

function render_home_section($kind, $attrs) {
    $lang = requested_edition($attrs['lang'] ?? '') ?: displayed_language('tr');
    $slots = array();
    foreach (home_section_words($kind)[$lang] as $key => $default) {
        $value = $attrs[$key] ?? '';
        $slots['{{' . $key . '}}'] = esc_html(is_string($value) && trim($value) !== '' ? $value : $default);
    }
    if ($kind === 'standards') {
        $service = ACCOUNT_ORIGIN . '/erisilebilirlik-' . $lang . '.html';
        $urls = array(
            'standardsDetailUrl' => service_anchor($lang, 'accessibility', 'standartlar', $service),
            'focusDemoUrl' => $service . '#klavye-ornegi',
            'keyArtUrl' => plugins_url('images/engellektuel-focus-key.webp', __FILE__),
            'w3cMarkUrl' => plugins_url('images/w3c-publisher.png', __FILE__),
        );
    } elseif ($kind === 'hero-art') {
        $image = !empty($attrs['imageId']) ? wp_get_attachment_image_src(absint($attrs['imageId']), 'large') : false;
        $filename = 'images/engellektuel-menu-' . $lang . '.webp';
        $bundledImageUrl = add_query_arg('ver', CONTENT_VERSION, plugins_url($filename, __FILE__));
        $urls = array('artUrl' => $image ? $image[0] : $bundledImageUrl);
        $size = $image ? array($image[1], $image[2]) : wp_getimagesize(__DIR__ . '/' . $filename);
        $slots['{{artWidth}}'] = $size ? (int) $size[0] : '';
        $slots['{{artHeight}}'] = $size ? (int) $size[1] : '';
        if ($image && trim((string) ($attrs['artAlt'] ?? '')) === '') {
            $slots['{{artAlt}}'] = esc_html((string) get_post_meta(absint($attrs['imageId']), '_wp_attachment_image_alt', true));
        }
        foreach (array('wcag', 'aria', 'en', 'kvkk', 'gdpr', 'lgpd') as $anchor) {
            $access = in_array($anchor, array('wcag', 'aria', 'en'), true);
            $service = ACCOUNT_ORIGIN . ($access ? '/erisilebilirlik-' : '/cerez-izinleri-') . $lang . '.html';
            $urls[$anchor . 'Url'] = service_anchor($lang, $access ? 'accessibility' : 'cookies', $anchor, $service);
        }
    } else {
        $urls = array(
            'lawDetailUrl' => service_anchor($lang, 'cookies', 'mevzuat', ACCOUNT_ORIGIN . '/cerez-izinleri-' . $lang . '.html'),
            'wpDownloadUrl' => ACCOUNT_ORIGIN . '/indir/engellektuel-wordpress.zip',
            'embedGuideUrl' => ACCOUNT_ORIGIN . '/kurulum-' . $lang . '.html#kurulum',
            'turkeyFlagUrl' => plugins_url('images/reference-kvkk.svg', __FILE__),
            'privacyArtUrl' => plugins_url('images/engellektuel-consent-studio.webp', __FILE__),
            'wordpressMarkUrl' => plugins_url('images/wordpress-mark.svg', __FILE__),
        );
    }
    foreach ($urls as $key => $url) {
        $slots['{{' . $key . '}}'] = esc_url($url);
    }
    return strtr(file_get_contents(__DIR__ . '/home-' . $kind . '.html'), $slots);
}

add_action('init', static function () {
    $editor = 'engellektuel-standards-editor';
    wp_register_script($editor, plugins_url('standards-editor.js', __FILE__),
        array('wp-blocks', 'wp-block-editor', 'wp-element', 'wp-components', 'wp-i18n', 'wp-server-side-render'), CONTENT_VERSION, true);
    foreach (HOME_SECTIONS as $kind => $name) {
        $style = 'engellektuel-home-' . $kind;
        wp_register_style($style, plugins_url('home-' . $kind . '.css', __FILE__), array(), CONTENT_VERSION);
        $words = home_section_words($kind)['tr'];
        unset($words['heroJump']);
        $attributes = array_fill_keys(array_merge(array('lang'), array_keys($words)), array('type' => 'string'));
        if ($kind === 'hero-art') {
            $attributes['imageId'] = array('type' => 'integer');
        }
        register_block_type($name, array(
            'api_version' => 2, 'title' => 'Engellektuel · ' . ($words['title'] ?? $words['standards']), 'category' => 'widgets',
            'attributes' => $attributes,
            'render_callback' => static function ($attrs) use ($kind) { return render_home_section($kind, $attrs); },
            'style_handles' => array($style), 'editor_script_handles' => array($editor),
            'supports' => array('html' => false, 'multiple' => false),
        ));
    }
});

add_action('enqueue_block_editor_assets', static function () {
    $ref = explode(':', (string) get_post_meta(get_the_ID(), REF, true), 2);
    $data = array();
    foreach (HOME_SECTIONS as $kind => $name) {
        $data[$name] = home_section_words($kind);
    }
    wp_add_inline_script('engellektuel-standards-editor', 'window.engHomeSectionsEditor=' . wp_json_encode(array(
        'blocks' => $data, 'lang' => requested_edition($ref[0]) ?: 'tr',
    ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . ';', 'before');
});

function add_home_section($content, $lang, $kind) {
    if (has_block(HOME_SECTIONS[$kind], $content)) {
        return $content;
    }
    $section = home_section_block($kind, $lang);
    $position = strlen($content);
    foreach (parse_blocks($content) as $item) {
        $group = $item['blockName'] === 'core/group' ? explode(' ', $item['attrs']['className'] ?? '') : array();
        $is_hero = in_array('eng-studio-hero', $group, true);
        $after_services = $kind === 'privacy' && in_array('eng-studio-services', $group, true);
        $after_standards = $kind === 'privacy' && $item['blockName'] === HOME_SECTIONS['standards'];
        if ($is_hero || $after_standards || $after_services) {
            $marker = serialize_block($item);
            $offset = strpos($content, $marker);
            if ($offset !== false) {
                $position = $offset + strlen($marker);
                if ($kind === 'standards' || $after_services) {
                    break;
                }
            }
        }
    }
    return substr_replace($content, "\n\n" . $section, $position, 0);
}
