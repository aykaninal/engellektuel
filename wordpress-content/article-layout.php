<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

// Collect the actual headings after the editor's changes and the active language have been applied.
function article_heading_links($key, $post_id, &$sections) {
    $filter = static function ($html, $block) use ($key, $post_id, &$sections) {
        if ((int) get_the_ID() !== (int) $post_id || !in_the_loop() || !is_main_query()) {
            return $html;
        }
        $level = (int) ($block['attrs']['level'] ?? 2);
        if ($level !== 2 && !($key === 'members' && $level === 3)) {
            return $html;
        }
        $tags = new \WP_HTML_Tag_Processor($html);
        if (!$tags->next_tag('h' . $level)) {
            return $html;
        }
        $label = trim(wp_specialchars_decode(wp_strip_all_tags($html), ENT_QUOTES));
        if ($label === '') {
            return $html;
        }
        $id = $tags->get_attribute('id');
        if (!is_string($id) || $id === '') {
            $base = 'eng-section-' . substr(sha1($label), 0, 10);
            $id = $base;
            for ($n = 2; isset($sections[$id]); ++$n) {
                $id = $base . '-' . $n;
            }
            $tags->set_attribute('id', $id);
        }
        $sections[$id] = $label;
        return $tags->get_updated_html();
    };
    add_filter('render_block_core/heading', $filter, 20, 2);
    return $filter;
}

function article_contents($sections, $title) {
    if (count($sections) < 3 || $title === '') {
        return '';
    }
    $items = '';
    foreach ($sections as $id => $label) {
        $items .= '<li><a href="#' . esc_attr(rawurlencode($id)) . '">' . esc_html($label) . '</a></li>';
    }
    return '<nav class="eng-article-index" aria-label="' . esc_attr($title) . '"><details open><summary>' . esc_html($title) .
        '</summary><ul>' . $items . '</ul></details></nav>';
}

// Update the original PHP example in imported member-integration guides on display.
// Matching the complete code element keeps edits made by the site owner intact.
add_filter('render_block_core/code', static function ($html) {
    $layout = $GLOBALS['engellektuel_public_page'] ?? array();
    if (($layout['key'] ?? '') !== 'members' || !in_the_loop() || !is_main_query()
        || get_the_ID() !== get_queried_object_id()) {
        return $html;
    }
    $edition = catalog($layout['lang']);
    foreach ($edition['members']['blocks'] ?? array() as $block) {
        if ($block[0] === 'code') {
            $current = $block[1];
            $legacy = str_replace('https://engellektuel.com/?eng_member_event=',
                ACCOUNT_ORIGIN . '/api/central/member-events/', $current);
            return str_replace('<code>' . esc_html($legacy) . '</code>',
                '<code>' . esc_html($current) . '</code>', $html);
        }
    }
    return $html;
});
