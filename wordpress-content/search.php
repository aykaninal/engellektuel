<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function first_page_paragraph($blocks) {
    foreach ($blocks as $block) {
        if ($block['blockName'] === 'core/paragraph') {
            $text = trim(wp_strip_all_tags($block['innerHTML'], true));
            if ($text !== '') {
                return $text;
            }
        }
        if (!empty($block['innerBlocks'])) {
            $text = first_page_paragraph($block['innerBlocks']);
            if ($text !== '') {
                return $text;
            }
        }
    }
    return '';
}

// Pin the auto-negotiated front page. Other saved editions have their own permalink.
function search_edition_url($post, $lang) {
    $url = get_permalink($post);
    return get_option('show_on_front') === 'page' && (int) $post->ID === (int) get_option('page_on_front')
        && get_post_meta($post->ID, REF, true) === ($lang . ':home')
        ? add_query_arg('eng_lang', $lang, $url) : $url;
}

function manages_search_metadata() {
    $seo_plugin = defined('WPSEO_VERSION') || defined('RANK_MATH_VERSION') || defined('AIOSEO_VERSION')
        || defined('SEOPRESS_VERSION') || defined('THE_SEO_FRAMEWORK_VERSION') || defined('SLIM_SEO_VER');
    return apply_filters('engellektuel_page_search_metadata', !$seo_plugin);
}

function search_alternates($key) {
    $urls = array();
    $front = (int) get_option('page_on_front');
    $fallback = '';
    $default_lang = requested_edition(substr(get_locale(), 0, 2));
    foreach (languages() as $code => $name) {
        $translation = edition_pages($code)[$key] ?? null;
        if (!$translation || $translation->post_status !== 'publish' || $translation->post_password !== '') {
            continue;
        }
        $urls[$code] = search_edition_url($translation, $code);
        if ($key === 'home' && get_option('show_on_front') === 'page' && $front === (int) $translation->ID) {
            $fallback = get_permalink($translation);
        }
    }
    if (!$urls) {
        return;
    }
    $urls['x-default'] = $fallback ?: ($urls[$default_lang] ?? $urls['tr'] ?? reset($urls));
    foreach ($urls as $code => $url) {
        $tag = $code === 'zh' ? 'zh-Hans' : $code;
        echo '<link rel="alternate" hreflang="' . esc_attr($tag) . '" href="' . esc_url($url) . '">' . "\n";
    }
}

add_action('template_redirect', static function () {
    if (!is_page() || is_preview() || is_feed() || is_embed() || is_paged() || get_query_var('page') > 1) {
        return;
    }
    $post = get_queried_object();
    $ref = $post ? explode(':', (string) get_post_meta($post->ID, REF, true), 2) : array();
    if (count($ref) !== 2 || !requested_edition($ref[0]) || $ref[1] === 'panel' || $post->post_status !== 'publish') {
        return;
    }
    list($native, $key) = $ref;
    $lang = displayed_language($native);
    $virtual = $lang !== $native;
    if ($virtual || $post->post_password !== '') {
        // These are previews of unimported editions, or protected content. Never list them as translations.
        header('X-Robots-Tag: noindex', false);
        add_filter('wp_robots', 'wp_robots_no_robots');
        if ($post->post_password !== '') {
            return;
        }
    }
    if (!manages_search_metadata()) {
        return;
    }
    $catalog = catalog($lang);
    if (is_wp_error($catalog) || !isset($catalog[$key])) {
        return;
    }
    $page = $catalog[$key];
    $default_title = $virtual || $post->post_title === $page['title'];
    if ($key === 'home' && isset($page['searchTitle'])) {
        // Core uses the site name for the front page. Keep the owner's page title when edited.
        $home_title = $default_title ? $page['searchTitle'] : $post->post_title;
        add_filter('pre_get_document_title', static function ($title) use ($home_title) {
            return $title !== '' ? $title : esc_html($home_title);
        }, 20);
    } elseif ($default_title && isset($page['searchTitle'])) {
        add_filter('document_title_parts', static function ($parts) use ($page) {
            $parts['title'] = $page['searchTitle'];
            return $parts;
        }, 20);
    }
    $canonical = search_edition_url($post, $native);
    add_filter('get_canonical_url', static function ($url, $current) use ($post, $canonical) {
        return (int) $current->ID === (int) $post->ID ? $canonical : $url;
    }, 10, 2);
    add_action('wp_head', static function () use ($virtual, $post, $lang, $key, $page, $native) {
        $description = $virtual ? '' : trim(wp_strip_all_tags($post->post_excerpt, true));
        if ($description === '' && isset($page['searchDescription'])) {
            $description = $page['searchDescription'];
        }
        if ($description === '') {
            $content = $virtual ? content_blocks($page['blocks'], edition_pages($native), $lang) : $post->post_content;
            $description = first_page_paragraph(parse_blocks($content));
        }
        if ($description !== '') {
            echo '<meta name="description" content="' . esc_attr(wp_html_excerpt($description, 200, '…')) . '">' . "\n";
        }
        if (!$virtual && !defined('ICL_SITEPRESS_VERSION') && !defined('POLYLANG_VERSION')) {
            search_alternates($key);
        }
    }, 3);
}, 5);

// Use the canonical edition URL in the existing core sitemap. Keep the owner's sitemap/privacy settings.
add_filter('wp_sitemaps_posts_entry', static function ($entry, $post, $type) {
    if ($type === 'page' && get_option('show_on_front') === 'page' && (int) $post->ID === (int) get_option('page_on_front')) {
        $ref = explode(':', (string) get_post_meta($post->ID, REF, true), 2);
        if (count($ref) === 2 && $ref[1] === 'home' && requested_edition($ref[0]) && manages_search_metadata()) {
            $entry['loc'] = search_edition_url($post, $ref[0]);
        }
    }
    return $entry;
}, 10, 3);

add_filter('wp_sitemaps_posts_query_args', static function ($args, $type) {
    if ($type !== 'page') {
        return $args;
    }
    $exclude = array((int) get_option(ACCOUNT_OPTION));
    foreach (languages() as $lang => $name) {
        foreach (edition_pages($lang) as $key => $post) {
            if ($key === 'panel' || $post->post_password !== '') {
                $exclude[] = (int) $post->ID;
            }
        }
    }
    $exclude = array_filter($exclude);
    if (!empty($args['post__in'])) {
        $args['post__in'] = array_values(array_diff($args['post__in'], $exclude)) ?: array(0);
    } else {
        $args['post__not_in'] = array_unique(array_merge($args['post__not_in'] ?? array(), $exclude));
    }
    return $args;
}, 10, 2);
