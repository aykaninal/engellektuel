<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

function previous_access_copy($lang) {
    static $copy;
    if (!isset($copy)) {
        $copy = json_decode(file_get_contents(__DIR__ . '/access-service/copy-upgrade.json'), true);
    }
    return $copy[$lang] ?? array();
}

function update_access_instructions($content, $lang) {
    $stock = previous_access_copy($lang);
    $replace = array();
    foreach (array('wp3' => 'li', 'shareText' => 'p') as $key => $tag) {
        if (!isset($stock[$key])) {
            continue;
        }
        list($before, $after) = $stock[$key];
        $replace['<' . $tag . '>' . esc_html($before) . '</' . $tag . '>'] =
            '<' . $tag . '>' . esc_html($after) . '</' . $tag . '>';
    }
    return strtr($content, $replace);
}

function access_block_signature($markup, $language_pair) {
    // Compare published copy across Gutenberg formatting and http/https domain canonicalization.
    $host = preg_replace('~^www\.~i', '', (string) wp_parse_url(home_url('/'), PHP_URL_HOST));
    $markup = preg_replace('~href="https?://(?:www\.)?' . preg_quote($host, '~') .
        '(?::[0-9]+)?(/[^"#?]*\?page_id=[0-9]+)"~i', 'href="$1"', $markup);
    $markup = str_replace('<p>' . esc_html($language_pair[0]) . '</p>',
        '<p>' . esc_html($language_pair[1]) . '</p>', $markup);
    return trim(preg_replace('~>\s+<~u', '><', $markup));
}

function access_default_span($saved, $expected, $lang) {
    $nonblank = static function ($block) {
        return $block['blockName'] !== null || trim($block['innerHTML']) !== '';
    };
    $saved = array_values(array_filter(parse_blocks($saved), $nonblank));
    $expected = array_values(array_filter(parse_blocks($expected), $nonblank));
    $pairs = json_decode(file_get_contents(__DIR__ . '/access-service/language-upgrade.json'), true);
    $signature = static function ($block) use ($pairs, $lang) {
        return access_block_signature(serialize_block($block), $pairs[$lang]);
    };
    $actual = array_map($signature, $saved);
    $known = array_map($signature, $expected);
    // Preserve independent owner blocks before or after the originally imported sections.
    foreach (array_keys($actual, $known[0], true) as $start) {
        if (array_slice($actual, $start, count($known)) === $known) {
            return array(serialize_blocks(array_slice($saved, 0, $start)),
                serialize_blocks(array_slice($saved, $start + count($known))));
        }
    }
    return null;
}

function access_custom_cover($content) {
    // Style the owner's first heading and introduction as the cover without regenerating their blocks.
    $blocks = parse_blocks($content);
    $first = array();
    foreach ($blocks as $index => $block) {
        if ($block['blockName'] === null && trim($block['innerHTML']) === '') {
            continue;
        }
        $first[] = $index;
        if (count($first) === 2) {
            break;
        }
    }
    if (count($first) < 2 || $blocks[$first[0]]['blockName'] !== 'core/heading' ||
        $blocks[$first[1]]['blockName'] !== 'core/paragraph') {
        return $content;
    }
    $count = $first[1] + 1;
    $cover = '<div class="eng-access-custom-cover"><div>' . do_blocks(serialize_blocks(array_slice($blocks, 0, $count))) .
        '</div><img width="900" height="600" alt="" src="' .
        esc_url(plugins_url('access-service/reading.webp', __FILE__)) . '"></div>';
    return block('html', $cover) . "\n\n" . serialize_blocks(array_slice($blocks, $count));
}

function access_custom_references($content) {
    $blocks = parse_blocks($content);
    $cards = '';
    $result = '';
    $count = count($blocks);
    for ($index = 0; $index < $count; $index++) {
        $block = $blocks[$index];
        $id = $block['attrs']['anchor'] ?? '';
        if ($block['blockName'] === 'core/heading' && in_array($id, array('wcag', 'aria', 'en'), true)) {
            $parts = array($block);
            $paragraphs = 0;
            // Only group the original heading, description and source. Extra owner blocks keep their positions.
            while ($index + 1 < $count && $paragraphs < 2) {
                $next = $blocks[$index + 1];
                if ($next['blockName'] === 'core/paragraph') {
                    $paragraphs++;
                } elseif ($next['blockName'] !== null || trim($next['innerHTML']) !== '') {
                    break;
                }
                $parts[] = $blocks[++$index];
            }
            $cards .= '<article aria-labelledby="' . esc_attr($id) . '">' . do_blocks(serialize_blocks($parts)) . '</article>';
        } elseif ($cards !== '' && $block['blockName'] === null && trim($block['innerHTML']) === '') {
            $cards .= serialize_block($block);
        } else {
            if ($cards !== '') {
                $result .= block('html', '<div class="eng-access-reference-grid">' . $cards . '</div>');
                $cards = '';
            }
            $result .= serialize_block($block);
        }
    }
    return $cards === '' ? $result : $result . block('html', '<div class="eng-access-reference-grid">' . $cards . '</div>');
}

function access_service_extra_setup($blocks, $pages, $view_lang) {
    foreach ($blocks as $index => $item) {
        if ($item[0] !== 'steps' || $index < 1 || $blocks[$index - 1][0] !== 'heading') {
            continue;
        }
        // The editable WordPress edition includes local installation and download instructions.
        $body = content_blocks(array_slice($blocks, $index), $pages, $view_lang);
        $body = str_replace(esc_url(ACCOUNT_ORIGIN . '/indir/engellektuel-wordpress.zip'),
            esc_url(plugins_url('account/engellektuel-wordpress.zip', __FILE__)), $body);
        return '<details class="eng-access-setup studio-shell"><summary>' . esc_html($blocks[$index - 1][1]) .
            '</summary><div>' . do_blocks($body) . '</div></details>';
    }
    return '';
}

// Run after virtual translations are selected, before Gutenberg renders the visitor's page.
add_filter('template_include', static function ($template) {
    $layout = $GLOBALS['engellektuel_public_page'] ?? array();
    if (($layout['key'] ?? '') !== 'accessibility' || $template !== __DIR__ . '/public-page.php') {
        return $template;
    }
    $page = get_queried_object();
    $lang = $layout['lang'];
    $native = $layout['native'];
    $edition = catalog($lang);
    $native_edition = catalog($native);
    $pages = edition_pages($native);
    $view_lang = $native === $lang ? '' : $lang;
    $blocks = $edition['accessibility']['blocks'];
    $source = __DIR__ . '/access-service/' . $lang . '.html';
    add_action('wp_enqueue_scripts', static function () {
        wp_enqueue_style('engellektuel-access-service-layout', plugins_url('public-accessibility.css', __FILE__),
            array('engellektuel-public-layout'), CONTENT_VERSION);
    }, 111);
    add_filter('body_class', static function ($classes) {
        $classes[] = 'eng-access-page';
        return $classes;
    });
    if (!is_readable($source)) {
        return $template;
    }
    $edited_title = $page->post_title !== $native_edition['accessibility']['title'];
    add_filter('the_content', static function ($content) use ($page, $lang, $blocks, $pages, $view_lang, $source, $edited_title) {
        if ((int) get_the_ID() !== (int) $page->ID || !in_the_loop() || !is_main_query()) {
            return $content;
        }
        $content = update_access_instructions($content, $lang);
        // A saved edit, added block or removed paragraph takes priority over the supplied presentation.
        $span = $edited_title ? null : access_default_span($content, content_blocks($blocks, $pages, $view_lang), $lang);
        if ($span === null) {
            return access_custom_references(access_custom_cover($content));
        }
        $guide = $pages['menuGuide'] ?? null;
        $guide_url = ($guide && $guide->post_status === 'publish' && $guide->post_password === '')
            ? edition_url($guide, $lang, 'menuGuide') : ACCOUNT_ORIGIN . '/erisilebilirlik-menusu-rehberi-' . $lang . '.html';
        $panel = add_query_arg(array('lang' => $lang, 'view' => 'add'), account_url());
        $body = strtr(file_get_contents($source), array(
            'src="/studio-media/reading.webp"' => 'src="' . esc_url(plugins_url('access-service/reading.webp', __FILE__)) . '"',
            'href="/panel?lang=' . $lang . '&amp;view=add"' => 'href="' . esc_url($panel) . '"',
            'href="/erisilebilirlik-menusu-rehberi-' . $lang . '.html"' => 'href="' . esc_url($guide_url) . '"',
            'href="/erisilebilirlik-tarayici-' => 'href="' . esc_url(ACCOUNT_ORIGIN) . '/erisilebilirlik-tarayici-',
            'href="/hizmetleri-dene.html?' => 'href="' . esc_url(ACCOUNT_ORIGIN) . '/hizmetleri-dene.html?',
        ));
        add_action('wp_enqueue_scripts', static function () {
            wp_enqueue_style('engellektuel-access-service', plugins_url('access-service/service.css', __FILE__),
                array('engellektuel-page-studio'), CONTENT_VERSION);
            // If the companion plugin already loads its configured widget, use that instance.
            if (!wp_script_is('erisim-dugmesi', 'enqueued') && !wp_script_is('engellektuel-hosted', 'enqueued')) {
                wp_enqueue_script('engellektuel-service-widget', plugins_url('demo/erisim-dugmesi.js', __FILE__),
                    array(), CONTENT_VERSION, true);
            }
            wp_enqueue_script('engellektuel-access-sample', plugins_url('public-accessibility.js', __FILE__),
                array(), CONTENT_VERSION, true);
        }, 100);
        add_filter('script_loader_tag', static function ($tag, $handle) use ($lang) {
            if ($handle !== 'engellektuel-service-widget') {
                return $tag;
            }
            $tags = new \WP_HTML_Tag_Processor($tag);
            if ($tags->next_tag('script')) {
                $tags->set_attribute('data-language', $lang);
            }
            return $tags->get_updated_html();
        }, 10, 2);
        return $span[0] . block('html', '<div class="eng-access-service studio-detail">' . $body .
            access_service_extra_setup($blocks, $pages, $view_lang) . '</div>') . $span[1];
    }, 8);
    return $template;
}, 101);
