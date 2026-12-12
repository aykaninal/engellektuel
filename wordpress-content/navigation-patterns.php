<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function pattern_destinations($lang, $spec, $pages, $fallback_pages = array()) {
    $links = array();
    foreach ($spec['items'] as list($key, $fallback, $label)) {
        $url = ACCOUNT_ORIGIN . $fallback;
        $page_key = $key === 'standards' ? 'home' : $key;
        $page = $pages[$page_key] ?? $fallback_pages[$page_key] ?? null;
        if ($page && $page->post_status === 'publish' && $page->post_password === ''
            && ($key !== 'standards' || home_has_standards($page))) {
            // ID links keep working when a site owner changes a page slug or permalink format.
            $url = add_query_arg(array('page_id' => $page->ID, 'eng_lang' => $lang), home_url('/'));
            if ($key === 'standards') {
                $url .= '#standartlar';
            }
        }
        $links[$key] = array('label' => $label, 'url' => esc_url_raw($url), 'kind' => 'custom', 'type' => 'custom');
    }
    return $links;
}

// Imported buttons may already be saved in WordPress with the original hosted demo URL.
function localize_demo_links($content, $native, $lang) {
    $hosted = ACCOUNT_ORIGIN . '/hizmetleri-dene.html';
    if (strpos($content, $hosted) === false) {
        return $content;
    }
    $tags = new \WP_HTML_Tag_Processor($content);
    while ($tags->next_tag('A')) {
        $url = $tags->get_attribute('href');
        if (!is_string($url) || substr($url, 0, strcspn($url, '?#')) !== $hosted) {
            continue;
        }
        wp_parse_str((string) wp_parse_url($url, PHP_URL_QUERY), $options);
        $target = isset($options['lang']) ? requested_edition($options['lang']) : $lang;
        if (!$target || array_diff(array_keys($options), array('lang', 'mode', 'view', 'icon'))) {
            continue;
        }
        // A published translation has its own URL. A missing translation can use the native demo.
        $page = edition_pages($target)['demo'] ?? edition_pages($native)['demo'] ?? null;
        if (!$page || $page->post_status !== 'publish' || $page->post_password !== '') {
            continue;
        }
        unset($options['lang']);
        $destination = add_query_arg($options, edition_url($page, $target, 'demo'));
        $fragment = wp_parse_url($url, PHP_URL_FRAGMENT);
        if (is_string($fragment) && $fragment !== '') {
            $destination .= '#' . $fragment;
        }
        $tags->set_attribute('href', esc_url_raw($destination));
        $tags->set_attribute('data-eng-demo-link', 'true');
    }
    return $tags->get_updated_html();
}

add_filter('the_content', static function ($content) {
    if (!is_page() || !in_the_loop() || get_the_ID() !== get_queried_object_id()) {
        return $content;
    }
    $ref = explode(':', (string) get_post_meta(get_the_ID(), REF, true), 2);
    if (count($ref) !== 2 || !requested_edition($ref[0])) {
        return $content;
    }
    return localize_demo_links($content, $ref[0], displayed_language($ref[0]));
}, 25);

function pattern_navigation($lang, $spec, $pages, $footer = false) {
    $links = array();
    foreach (pattern_destinations($lang, $spec, $pages) as $attrs) {
        $links[] = '<!-- wp:navigation-link ' . serialize_block_attributes($attrs) . ' /-->';
    }
    $attrs = array('ariaLabel' => $footer ? $spec['footerNav'] : $spec['label']);
    if ($footer) {
        $attrs['overlayMenu'] = 'never';
        $attrs['layout'] = array('type' => 'flex', 'flexWrap' => 'wrap');
    }
    return block('navigation', implode("\n", $links), $attrs);
}

function pattern_footer_row($lang, $spec, $pages) {
    $layout = array('type' => 'flex', 'flexWrap' => 'wrap');
    $channels = content_blocks($spec['channels'], $pages);
    $contact = block('group', '<div class="wp-block-group">' . $channels . '</div>', array('layout' => $layout));
    $row = pattern_navigation($lang, $spec, $pages, true) . "\n\n" . $contact;
    $layout['justifyContent'] = 'space-between';
    return block('group', '<div class="wp-block-group">' . $row . '</div>', array('layout' => $layout));
}

// A pattern can be saved once in the theme and used on every edition.
// Only translate destinations and labels that still match the supplied pattern.
add_filter('render_block_data', static function ($block) {
    $lang = displayed_language('');
    if (!$lang || $block['blockName'] !== 'core/navigation' || empty($block['innerBlocks'])) {
        return $block;
    }
    foreach ($block['innerBlocks'] as $child) {
        if ($child['blockName'] !== 'core/navigation-link') {
            continue;
        }
        wp_parse_str((string) wp_parse_url($child['attrs']['url'] ?? '', PHP_URL_QUERY), $query);
        $from = requested_edition($query['eng_lang'] ?? '');
        if ($from) {
            break;
        }
    }
    if (empty($from)) {
        return $block;
    }
    $source = catalog($from);
    $target = catalog($lang);
    if (is_wp_error($source) || is_wp_error($target)) {
        return $block;
    }
    $pages = edition_pages($from);
    $source = $source['home']['navigationPattern'];
    $target = $target['home']['navigationPattern'];
    $old = pattern_destinations($from, $source, $pages);
    $new = pattern_destinations($lang, $target, edition_pages($lang), $pages);
    $keys = array_flip(array_map(static function ($item) { return $item['url']; }, $old));
    foreach ($block['innerBlocks'] as &$child) {
        $key = $keys[$child['attrs']['url'] ?? ''] ?? '';
        if ($child['blockName'] !== 'core/navigation-link' || !$key) {
            continue;
        }
        $child['attrs']['url'] = $new[$key]['url'];
        if (($child['attrs']['label'] ?? '') === $old[$key]['label']) {
            $child['attrs']['label'] = $new[$key]['label'];
        }
    }
    $label = $block['attrs']['ariaLabel'] ?? '';
    if ($label === $source['label'] || $label === $source['footerNav']) {
        $footer = $label === $source['footerNav'] || ($block['attrs']['overlayMenu'] ?? '') === 'never';
        $block['attrs']['ariaLabel'] = $footer ? $target['footerNav'] : $target['label'];
    }
    return $block;
});

add_filter('render_block_core/button', static function ($html) {
    $lang = displayed_language('');
    if (!$lang || strpos($html, 'lang=') === false) {
        return $html;
    }
    $tags = new \WP_HTML_Tag_Processor($html);
    if (!$tags->next_tag('a')) {
        return $html;
    }
    $url = $tags->get_attribute('href');
    wp_parse_str((string) wp_parse_url($url, PHP_URL_QUERY), $query);
    $from = requested_edition($query['lang'] ?? '');
    if (!$from || $from === $lang || $url !== add_query_arg('lang', $from, account_url())) {
        return $html;
    }
    $tags->set_attribute('href', add_query_arg('lang', $lang, account_url()));
    $source = catalog($from);
    $target = catalog($lang);
    if (is_wp_error($source) || is_wp_error($target)) {
        return $tags->get_updated_html();
    }
    return str_replace('>' . esc_html($source['home']['navigationPattern']['account']) . '</a>',
        '>' . esc_html($target['home']['navigationPattern']['account']) . '</a>', $tags->get_updated_html());
});

// Offer editable patterns in the inserter. The theme owner chooses which templates use them.
add_action('init', static function () {
    if (!current_user_can('edit_theme_options')) {
        return;
    }
    foreach (languages() as $lang => $language) {
        $pages = edition_pages($lang);
        $home = $pages['home'] ?? null;
        if (!$home || $home->post_status !== 'publish' || $home->post_password !== '') {
            continue;
        }
        $edition = catalog($lang);
        if (is_wp_error($edition) || empty($edition['home']['navigationPattern'])) {
            continue;
        }
        $spec = $edition['home']['navigationPattern'];
        $account = array('button', $spec['account'], add_query_arg('lang', $lang, account_url()));
        foreach (array('header' => __('Header'), 'footer' => __('Footer')) as $area => $title) {
            $content = $area === 'footer' ? pattern_footer_row($lang, $spec, $pages)
                : pattern_navigation($lang, $spec, $pages) . "\n\n" . content_blocks(array($account), $pages)
                    . "\n\n" . block('shortcode', '[engellektuel_language_switcher]');
            register_block_pattern('engellektuel/' . $area . '-' . $lang, array(
                'title' => 'Engellektuel · ' . $title . ' · ' . $language,
                'categories' => array($area), 'blockTypes' => array('core/template-part/' . $area),
                'content' => $content,
            ));
        }
    }
});
