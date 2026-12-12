<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

// Own the frame only when an imported public page is being read on the front end.
add_filter('template_include', static function ($template) {
    if (!is_page() || is_admin() || is_preview() || is_customize_preview() || is_embed() || is_feed()
        || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) {
        return $template;
    }
    $post = get_queried_object();
    if (!($post instanceof \WP_Post) || $post->post_type !== 'page' || $post->post_status !== 'publish'
        || $post->post_password !== '' || has_shortcode($post->post_content, ACCOUNT_SHORTCODE)) {
        return $template;
    }
    $ref = explode(':', (string) get_post_meta($post->ID, REF, true), 2);
    if (count($ref) !== 2 || !requested_edition($ref[0])) {
        return $template;
    }
    list($native, $key) = $ref;
    $lang = displayed_language($native);
    $edition = catalog($lang);
    if (is_wp_error($edition) || !isset($edition[$key], $edition['home']['navigationPattern'])
        || !apply_filters('engellektuel_public_layout_enabled', true, $post)) {
        return $template;
    }
    $GLOBALS['engellektuel_public_page'] = array(
        'native' => $native, 'key' => $key, 'lang' => $lang, 'spec' => $edition['home']['navigationPattern'],
    );
    return __DIR__ . '/public-page.php';
}, 99);

function public_brand($home, $lang) {
    $logo = 'account/studio-logo' . ($lang === 'tr' ? '' : '-' . $lang) . '.svg';
    return '<a class="eng-public-brand" href="' . esc_url($home['url']) . '" aria-label="' .
        esc_attr('Engellektuel · ' . $home['label']) . '"><img width="320" height="77" alt="Engellektuel" src="' .
        esc_url(plugins_url($logo, __FILE__)) . '"></a>';
}

/**
 * Return a site's editable block-theme template part, or null for classic themes
 * and themes that do not provide that part. The generated PHP frame remains the
 * compatibility fallback in those cases.
 */
function public_block_template_part_content($slug) {
    if (!function_exists('wp_is_block_theme') || !wp_is_block_theme()
        || !function_exists('get_block_template') || !function_exists('do_blocks')) {
        return null;
    }
    $part = get_block_template(get_stylesheet() . '//' . $slug, 'wp_template_part');
    if (!$part || !isset($part->content)) {
        return null;
    }
    return do_blocks($part->content);
}

add_shortcode('engellektuel_language_switcher', static function () {
    $layout = $GLOBALS['engellektuel_public_page'] ?? null;
    if (!is_array($layout) || !isset($layout['key'], $layout['lang'])) {
        return '';
    }
    return '<div class="eng-public-language">' . edition_switcher(
        get_queried_object(), $layout['key'], $layout['lang'], true
    ) . '</div>';
});

function public_nav_items($links, $current) {
    $html = '<ul>';
    foreach ($links as $key => $link) {
        $html .= '<li><a href="' . esc_url($link['url']) . '" data-eng-key="' . esc_attr($key) . '"' .
            ($key === $current ? ' aria-current="page"' : '') . '>' . esc_html($link['label']) . '</a></li>';
    }
    return $html . '</ul>';
}
