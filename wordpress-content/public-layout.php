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

function public_nav_items($links, $current) {
    $html = '<ul>';
    foreach ($links as $key => $link) {
        $html .= '<li><a href="' . esc_url($link['url']) . '" data-eng-key="' . esc_attr($key) . '"' .
            ($key === $current ? ' aria-current="page"' : '') . '>' . esc_html($link['label']) . '</a></li>';
    }
    return $html . '</ul>';
}
