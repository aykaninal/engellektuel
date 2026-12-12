<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

const MENU_GUIDE_LINK_ADDED = '_engellektuel_menu_guide_link_added';

// Older imports keep their blocks; add the editable guide link once. A removed link stays removed.
function add_menu_guide_link($pages, $catalog) {
    if (!isset($pages['accessibility'], $pages['menuGuide'])) {
        return true;
    }
    $access = get_post($pages['accessibility']->ID);
    $guide = get_post($pages['menuGuide']->ID);
    if (!$access || !$guide || $access->post_status !== 'publish' || $guide->post_status !== 'publish'
        || $access->post_password !== '' || $guide->post_password !== '' || get_post_meta($access->ID, MENU_GUIDE_LINK_ADDED, true)) {
        return true;
    }
    $id_url = add_query_arg('page_id', $guide->ID, home_url('/'));
    $urls = array($id_url, get_permalink($guide));
    $links = new \WP_HTML_Tag_Processor($access->post_content);
    while ($links->next_tag('a')) {
        $href = $links->get_attribute('href');
        if (is_string($href) && in_array(explode('#', $href, 2)[0], $urls, true)) {
            update_post_meta($access->ID, MENU_GUIDE_LINK_ADDED, 1);
            return true;
        }
    }
    $button = content_blocks(array(array('button', $catalog['menuGuide']['title'], $id_url)), array());
    // Match exact bytes so an editor saving at the same time keeps their changes.
    global $wpdb;
    $updated = $wpdb->query($wpdb->prepare(
        "UPDATE {$wpdb->posts} SET post_content=%s WHERE ID=%d AND post_status='publish' AND HEX(post_content)=HEX(%s)",
        $access->post_content . "\n\n" . $button, $access->ID, $access->post_content
    ));
    if (!$updated) {
        return new \WP_Error('busy', admin_copy()['busy']);
    }
    clean_post_cache($access->ID);
    update_post_meta($access->ID, MENU_GUIDE_LINK_ADDED, 1);
    return true;
}

add_action('admin_init', static function () {
    if (!current_user_can('manage_options') || !current_user_can('publish_pages') || get_option('engellektuel_menu_guide_installed')) {
        return;
    }
    $refs = array();
    foreach (languages() as $lang => $name) {
        $refs[] = $lang . ':accessibility';
    }
    $pages = get_posts(array(
        'post_type' => 'page', 'post_status' => 'publish', 'posts_per_page' => -1, 'has_password' => false,
        'meta_query' => array(array('key' => REF, 'value' => $refs, 'compare' => 'IN')),
    ));
    foreach ($pages as $page) {
        if (get_post_meta($page->ID, MENU_GUIDE_LINK_ADDED, true)) {
            continue;
        }
        $lang = explode(':', get_post_meta($page->ID, REF, true), 2)[0];
        if (is_wp_error(import_language($lang, true))) {
            return;
        }
    }
    update_option('engellektuel_menu_guide_installed', 1, false);
});

add_action('wp_enqueue_scripts', static function () {
    if (!is_page()) {
        return;
    }
    $ref = explode(':', (string) get_post_meta(get_queried_object_id(), REF, true), 2);
    if (($ref[1] ?? '') === 'menuGuide') {
        wp_enqueue_style('engellektuel-guide-reading', plugins_url('menu-guide/guide.css', __FILE__), array(), CONTENT_VERSION);
        wp_enqueue_script('engellektuel-guide-menu', plugins_url('guide-menu.js', __FILE__), array(), CONTENT_VERSION, true);
    }
});

// Refresh only the bundled image on existing guide imports. Keep custom media and alt text.
add_filter('render_block_core/image', static function ($html) {
    $layout = $GLOBALS['engellektuel_public_page'] ?? array();
    if (($layout['key'] ?? '') !== 'menuGuide' || !in_the_loop() || !is_main_query()
        || get_the_ID() !== get_queried_object_id()) {
        return $html;
    }
    $lang = $layout['lang'];
    $image = new \WP_HTML_Tag_Processor($html);
    if (!$image->next_tag('img')) {
        return $html;
    }
    $src = (string) $image->get_attribute('src');
    $current = plugins_url('images/engellektuel-menu-' . $lang . '.webp', __FILE__);
    if (wp_parse_url($src, PHP_URL_PATH) !== wp_parse_url($current, PHP_URL_PATH)
        || wp_parse_url($src, PHP_URL_QUERY) || wp_parse_url($src, PHP_URL_FRAGMENT)
        || strtolower((string) wp_parse_url($src, PHP_URL_HOST)) !== strtolower((string) wp_parse_url($current, PHP_URL_HOST))) {
        return $html;
    }
    $image->set_attribute('src', add_query_arg('ver', CONTENT_VERSION, $current));
    $old = previous_access_copy($lang);
    if (isset($old['artAlt']) && $image->get_attribute('alt') === $old['artAlt']) {
        $image->set_attribute('alt', home_section_words('hero-art')[$lang]['artAlt']);
    }
    return $image->get_updated_html();
});

// Upgrade stock instructions on display; edits in the WordPress editor take precedence.
function menu_guide_signature($blocks) {
    $lines = array();
    foreach ($blocks as $block) {
        $type = $block['blockName'];
        if ($type === null && trim($block['innerHTML']) === '') {
            continue;
        }
        $attrs = $block['attrs'];
        if ($type === 'core/heading' && !array_diff(array_keys($attrs), array('level', 'anchor'))) {
            $prefix = 'h' . ($attrs['level'] ?? 2) . ':' . ($attrs['anchor'] ?? '');
            $allowed = array('H2', 'H3', 'H4');
        } elseif ($type === 'core/paragraph' && !$attrs) {
            $prefix = 'p';
            $allowed = array('P');
        } elseif ($type === 'core/list' && $attrs === array('ordered' => true)) {
            $prefix = 'ol';
            $allowed = array('OL', 'LI');
        } else {
            return '';
        }
        $markup = serialize_block($block);
        $tags = new \WP_HTML_Tag_Processor($markup);
        while ($tags->next_tag()) {
            if (!in_array($tags->get_tag(), $allowed, true)
                || array_diff($tags->get_attribute_names_with_prefix('') ?: array(), array('class', 'id'))
                || !in_array($tags->get_attribute('class'), array(null, 'wp-block-heading', 'wp-block-list'), true)
                || ($tags->get_attribute('id') !== null && $tags->get_attribute('id') !== ($attrs['anchor'] ?? ''))) {
                return '';
            }
        }
        $plain = html_entity_decode(wp_strip_all_tags(str_replace('<', ' <', $markup)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $lines[] = $prefix . ' ' . trim(preg_replace('/\s+/u', ' ', $plain));
    }
    return hash('sha256', implode("\n", $lines));
}

add_filter('the_content', static function ($content) {
    $layout = $GLOBALS['engellektuel_public_page'] ?? array();
    if (($layout['key'] ?? '') !== 'menuGuide' || !in_the_loop() || !is_main_query()
        || get_the_ID() !== get_queried_object_id()) {
        return $content;
    }
    $lang = $layout['lang'];
    $source = __DIR__ . '/menu-guide/' . $lang . '.html';
    if (!isset(languages()[$lang]) || !is_readable($source)) {
        return $content;
    }
    $blocks = parse_blocks($content);
    $start = $reset = null;
    foreach ($blocks as $i => $block) {
        $anchor = $block['attrs']['anchor'] ?? '';
        if ($anchor === 'guide-start') {
            $start = $i;
        } elseif ($anchor === 'guide-reset') {
            $reset = $i;
        } elseif ($reset !== null && $block['blockName'] !== null) {
            if ($start === null || $start >= $reset || $block['blockName'] !== 'core/paragraph') {
                break;
            }
            $known = json_decode(file_get_contents(__DIR__ . '/menu-guide/legacy.json'), true);
            $edition = catalog($lang);
            $revisions = (array) ($known[$lang] ?? array());
            if (is_array($edition)) $revisions[] = $edition['menuGuide']['guideRevision'] ?? '';
            if (preg_match('/<!-- engellektuel-guide-([a-f0-9]{64}) -->/', $content, $match)) {
                $revisions[] = $match[1];
            }
            $signature = menu_guide_signature(array_slice($blocks, $start, $i - $start + 1));
            if ($signature !== '' && in_array($signature, $revisions, true)) {
                return serialize_blocks(array_slice($blocks, 0, $start)) .
                    block('html', file_get_contents($source)) . serialize_blocks(array_slice($blocks, $i + 1));
            }
            break;
        }
    }
    return $content;
}, 8);
