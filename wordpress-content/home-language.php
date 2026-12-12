<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function requested_edition($value) {
    return is_string($value) && isset(languages()[$value]) ? $value : '';
}

function browser_edition($header, $fallback = 'tr') {
    $preferred = $fallback;
    $best = 0;
    foreach (explode(',', substr($header, 0, 2048)) as $entry) {
        if (!preg_match('/^\s*([a-z]{2,3})(?:-[a-z0-9]+)*\s*(?:;\s*q=(0(?:\.\d{1,3})?|1(?:\.0{1,3})?))?\s*$/i', $entry, $match)) {
            continue;
        }
        $lang = requested_edition(strtolower($match[1]));
        $quality = isset($match[2]) ? (float) $match[2] : 1;
        if ($lang && $quality > $best) {
            $preferred = $lang;
            $best = $quality;
        }
    }
    return $preferred;
}

function displayed_language($native) {
    return $GLOBALS['engellektuel_display_edition'] ?? $native;
}

function edition_pages($lang) {
    static $sets = null;
    if ($sets === null) {
        $sets = array();
        $pages = get_posts(array(
            'post_type' => 'page', 'post_status' => array_values(get_post_stati()), 'posts_per_page' => -1,
            'meta_key' => REF, 'orderby' => 'ID', 'order' => 'ASC', 'update_post_term_cache' => false,
        ));
        foreach ($pages as $page) {
            $ref = explode(':', (string) get_post_meta($page->ID, REF, true), 2);
            if (count($ref) === 2 && !isset($sets[$ref[0]][$ref[1]])) {
                $sets[$ref[0]][$ref[1]] = $page;
            }
        }
    }
    return $sets[$lang] ?? array();
}

function edition_url($base_page, $lang, $key, $switch_page = false) {
    if ($key === 'panel' && !$switch_page && function_exists(__NAMESPACE__ . '\\account_url')) {
        return add_query_arg('lang', $lang, account_url());
    }
    $pages = edition_pages($lang);
    $target = isset($pages[$key]) && $pages[$key]->post_status === 'publish' ? $pages[$key] : $base_page;
    return add_query_arg('eng_lang', $lang, get_permalink($target));
}

// Catalog previews must never create Media Library items during a visitor's request.
function edition_image($key, $alt) {
    if (!isset(PAGE_IMAGES[$key])) {
        return '';
    }
    return block('image', '<figure class="wp-block-image"><img src="' .
        esc_url(plugins_url('images/' . PAGE_IMAGES[$key], __FILE__)) . '" alt="' . esc_attr($alt) . '"/></figure>');
}

function edition_switcher($post, $key, $current, $in_header = false) {
    if (!$in_header && !empty($GLOBALS['engellektuel_public_layout_active'])) {
        return '';
    }
    $names = languages();
    $copy = catalog($current);
    $flag = static function ($code) {
        return '<img class="eng-public-flag" src="' . esc_url(plugins_url('flags/' . $code . '.png', __FILE__)) .
            '" alt="" width="26" height="19">';
    };
    $auto_icon = '<svg class="eng-public-auto-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/></svg>';
    $items = '<li><a class="eng-public-auto-language" data-engellektuel-language="auto" href="' . esc_url(add_query_arg('eng_select', 'auto', get_permalink($post))) . '">' . $auto_icon .
        esc_html(!is_wp_error($copy) ? $copy['home']['deviceLanguage'] : $names[$current]) . '</a></li>';
    foreach ($names as $lang => $name) {
        $alternate = edition_pages($lang)[$key] ?? null;
        if ($alternate && ($alternate->post_status !== 'publish' || $alternate->post_password !== '')) {
            continue;
        }
        $url = add_query_arg('eng_select', $lang, edition_url($post, $lang, $key, true));
        $items .= '<li><a lang="' . esc_attr($lang) . '" dir="auto" data-engellektuel-language="' . esc_attr($lang) . '" href="' .
            esc_url($url) . '"' . ($lang === $current ? ' aria-current="true"' : '') .
            '>' . ($in_header ? $flag($lang) : '') . esc_html($name) . '</a></li>';
    }
    $summary = $in_header ? $flag($current) . '<span class="eng-public-sr-only">' . esc_html($names[$current]) . '</span>'
        : '<span aria-hidden="true">🌐 </span>' . esc_html($names[$current]);
    return '<details class="eng-editions"><summary title="' . esc_attr($names[$current]) . '">' .
        $summary . '</summary><ul>' . $items . '</ul></details>';
}

add_action('template_redirect', static function () {
    if (!is_page() || is_preview() || is_feed() || is_embed() || !in_array($_SERVER['REQUEST_METHOD'] ?? 'GET', array('GET', 'HEAD'), true)) {
        return;
    }
    $post = get_queried_object();
    $ref = $post ? explode(':', (string) get_post_meta($post->ID, REF, true), 2) : array();
    if (count($ref) !== 2 || !requested_edition($ref[0]) || $post->post_status !== 'publish' || post_password_required($post)) {
        return;
    }
    list($native, $key) = $ref;
    $explicit = requested_edition($_GET['eng_lang'] ?? '');
    $remember = ($_COOKIE['engellektuel_preferences_v1'] ?? '') === 'language';
    $saved = $remember ? requested_edition($_COOKIE['engellektuel_site_language'] ?? '') : '';
    $selection = $_GET['eng_select'] ?? '';
    $select_auto = $selection === 'auto';
    $selected_lang = requested_edition($selection);
    $neutral = !$explicit && $key === 'home' && is_front_page();
    $wanted = $explicit ?: $native;
    if ($neutral || $select_auto) {
        nocache_headers();
        header('Vary: Accept-Language, Cookie', false);
        $wanted = (!$select_auto && $saved) ? $saved : browser_edition($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '', $native);
    }
    if ($select_auto || $selected_lang) {
        nocache_headers();
        $wanted = $selected_lang ?: $wanted;
        if ($remember && $selected_lang !== $saved && !headers_sent()) {
            setcookie('engellektuel_site_language', $selected_lang, array(
                'expires' => $select_auto ? time() - DAY_IN_SECONDS : time() + 180 * DAY_IN_SECONDS, 'path' => '/',
                'secure' => is_ssl(), 'httponly' => false, 'samesite' => 'Lax',
            ));
        }
        // Keep reloads and ordinary links from turning into new language choices.
        $destination = edition_url($post, $wanted, $key, true);
        wp_safe_redirect($select_auto ? add_query_arg('eng_auto', '1', $destination) : $destination, 302);
        exit;
    }
    $lang = $native;
    if ($wanted !== $native) {
        $alternate = edition_pages($wanted)[$key] ?? null;
        if ($alternate && $alternate->post_status === 'publish' && !post_password_required($alternate)) {
            $destination = edition_url($post, $wanted, $key, true);
            wp_safe_redirect($neutral ? add_query_arg('eng_auto', '1', $destination) : $destination, 302);
            exit;
        }
        // Use the shipped edition only if the owner hasn't created an editable translation yet.
        $pages = catalog($wanted);
        if (!$alternate && !is_wp_error($pages) && isset($pages[$key])) {
            $lang = $wanted;
            $item = $pages[$key];
            $id = $post->ID;
            add_filter('the_content', static function ($content) use ($item, $native, $lang, $id) {
                if ((int) get_the_ID() !== (int) $id) {
                    return $content;
                }
                return content_blocks($item['blocks'], edition_pages($native), $lang);
            }, 8);
            // Some themes build the menu from core's automatic Page List rather than the supplied pattern.
            add_filter('render_block_core/page-list', static function ($html) use ($pages, $native, $lang) {
                $links = array();
                foreach (edition_pages($native) as $kind => $page) {
                    if ($page->post_status === 'publish' && $page->post_password === '' && isset($pages[$kind])) {
                        $links[get_permalink($page)] = array(edition_url($page, $lang, $kind), $pages[$kind]['title']);
                    }
                }
                return preg_replace_callback('~(<a\b[^>]*? href=")([^"]+)("[^>]*>)([^<]*)(</a>)~i', static function ($match) use ($links) {
                    $url = html_entity_decode($match[2], ENT_QUOTES, 'UTF-8');
                    if (!isset($links[$url])) {
                        return $match[0];
                    }
                    return $match[1] . esc_url($links[$url][0]) . $match[3] . esc_html($links[$url][1]) . $match[5];
                }, $html);
            });
            add_filter('the_title', static function ($title, $post_id) use ($item, $id) {
                return (int) $post_id === (int) $id ? $item['title'] : $title;
            }, 10, 2);
            add_filter('document_title_parts', static function ($parts) use ($item) {
                $parts['title'] = $item['title'];
                return $parts;
            });
        }
    }
    $GLOBALS['engellektuel_display_edition'] = $lang;
    // On the neutral homepage the open tab can have an unsaved language choice.
    // Explicit edition URLs always keep their own language.
    if ($neutral || ($_GET['eng_auto'] ?? '') === '1') {
        add_action('wp_enqueue_scripts', static function () use ($post, $key, $lang) {
            $urls = array();
            foreach (languages() as $code => $name) {
                $alternate = edition_pages($code)[$key] ?? null;
                if (!$alternate || ($alternate->post_status === 'publish' && $alternate->post_password === '')) {
                    $urls[$code] = edition_url($post, $code, $key);
                }
            }
            wp_enqueue_script('engellektuel-home-language', plugins_url('home-language.js', __FILE__), array('engellektuel-service-preferences'), CONTENT_VERSION, false);
            wp_add_inline_script('engellektuel-home-language', 'window.engellektuelEditionURLs=' . wp_json_encode($urls, JSON_HEX_TAG) . ';', 'before');
        }, 101);
    }
    $rendered_home_scanner = false;
    if ($key === 'home') {
        add_filter('render_block_engellektuel/site-scanners', static function ($html) use ($post, $lang, &$rendered_home_scanner) {
            if ($rendered_home_scanner || (int) get_the_ID() !== (int) $post->ID) {
                return $html;
            }
            $rendered_home_scanner = true;
            return $html . edition_switcher($post, 'home', $lang);
        });
    }
    add_filter('the_content', static function ($content) use ($post, $key, $lang, &$rendered_home_scanner) {
        if ((int) get_the_ID() !== (int) $post->ID || $rendered_home_scanner) {
            return $content;
        }
        return edition_switcher($post, $key, $lang) . $content;
    }, 14);
}, 2);

// Older imports contain a dedicated founder group. Leave saved editor content and other groups intact.
add_filter('pre_render_block', static function ($content, $block) {
    if ($block['blockName'] !== 'core/group' || !in_array('eng-studio-founder',
        explode(' ', $block['attrs']['className'] ?? ''), true) || !is_page()) {
        return $content;
    }
    $ref = explode(':', (string) get_post_meta(get_the_ID(), REF, true), 2);
    if (count($ref) !== 2 || $ref[1] !== 'home' || !requested_edition($ref[0])) {
        return $content;
    }
    $contact = edition_pages($ref[0])['contact'] ?? null;
    if (!$contact || $contact->post_status !== 'publish') {
        return '';
    }
    return '<p><a href="' . esc_url(edition_url($contact, $ref[0], 'contact')) . '">' .
        esc_html(get_the_title($contact)) . '</a></p>';
}, 10, 2);
