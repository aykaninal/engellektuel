<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

const SCANNERS_ADDED = '_engellektuel_scanners_installed';
const STANDARDS_LAYOUT = 3;
const PRIVACY_LAYOUT = 4;
const HERO_ART_LAYOUT = 5;
const SCANNERS_LAYOUT = 7;
const DEMO_INVITE_ADDED = '_engellektuel_demo_invite_added';
const SCANNERS_NAME = 'engellektuel/site-scanners';
const SCANNER_LABEL_FIELDS = array(
    'title', 'hint', 'kindLabel', 'access', 'accessHelp', 'cookies', 'cookiesHelp', 'urlLabel',
    'submit', 'cookieSubmit', 'cookieNotice', 'emptyAddress',
);

function scanners_block($lang) {
    return '<!-- wp:' . SCANNERS_NAME . ' ' . serialize_block_attributes(array('lang' => $lang)) . ' /-->';
}

// The standalone homepage supplies its visible page title; an author's own H1 takes precedence.
function promote_home_scanner_heading($content) {
    if (preg_match('~<h1\b~i', $content)) {
        return $content;
    }
    return preg_replace('~<h2 id="site-tarama-title">([^<]*)</h2>~', '<h1 id="site-tarama-title">$1</h1>', $content, 1);
}

function scanner_words() {
    static $words;
    if ($words === null) {
        $words = json_decode(file_get_contents(__DIR__ . '/home-scanner-words.json'), true);
    }
    return $words;
}

function render_scanners($attrs) {
    $lang = requested_edition($attrs['lang'] ?? '') ?: 'tr';
    $labels = scanner_words()[$lang];
    foreach (SCANNER_LABEL_FIELDS as $field) {
        if (isset($attrs[$field]) && is_string($attrs[$field]) && trim($attrs[$field]) !== '') {
            $labels[$field] = $attrs[$field];
        }
    }
    $slots = array();
    foreach ($labels as $key => $text) {
        $slots['{{' . $key . '}}'] = esc_attr($text);
    }
    $slots['{{chooserUrl}}'] = esc_url(home_url('/'));
    $slots['{{routeField}}'] = '<input type="hidden" name="eng_scan" value="start">';
    $slots['{{code}}'] = esc_attr($lang);
    $slots['{{titleTag}}'] = 'h2';
    static $template;
    if ($template === null) {
        $template = file_get_contents(__DIR__ . '/home-scanners.html');
    }
    return strtr($template, $slots);
}

add_action('init', static function () {
    wp_register_style('engellektuel-home-scanners', plugins_url('home-scanners.css', __FILE__), array(), CONTENT_VERSION);
    wp_register_script('engellektuel-scan-address', plugins_url('scan-address.js', __FILE__), array(), CONTENT_VERSION, true);
    wp_register_script('engellektuel-home-scanners', plugins_url('home-scanners.js', __FILE__), array('engellektuel-scan-address'), CONTENT_VERSION, true);
    wp_register_script('engellektuel-scanners-editor', plugins_url('scanners-editor.js', __FILE__),
        array('wp-blocks', 'wp-block-editor', 'wp-element'), CONTENT_VERSION, true);
    $attributes = array_fill_keys(array_merge(array('lang'), SCANNER_LABEL_FIELDS), array('type' => 'string'));
    register_block_type(SCANNERS_NAME, array(
        'api_version' => 2, 'title' => 'Engellektuel', 'category' => 'widgets',
        'editor_script_handles' => array('engellektuel-scanners-editor'),
        'view_script_handles' => array('engellektuel-home-scanners'),
        'style_handles' => array('engellektuel-home-scanners'), 'attributes' => $attributes,
        'supports' => array('html' => false, 'multiple' => false), 'render_callback' => __NAMESPACE__ . '\\render_scanners',
    ));
});

add_action('enqueue_block_editor_assets', static function () {
    $ref = explode(':', (string) get_post_meta(get_the_ID(), REF, true), 2);
    wp_add_inline_script('engellektuel-scanners-editor', 'window.engScannerEditor=' . wp_json_encode(array(
        'words' => scanner_words(), 'lang' => requested_edition($ref[0]) ?: 'tr',
    ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . ';', 'before');
});

// Update only the importer’s original controls inside its hero. Leave author-edited blocks as saved.
function previous_hero_labels($lang) {
    static $old;
    if ($old === null) {
        $old = json_decode(file_get_contents(__DIR__ . '/previous-hero.json'), true);
    }
    return $old[$lang];
}

function refresh_scanner_hero($content, $lang) {
    $demo_url = ACCOUNT_ORIGIN . '/hizmetleri-dene.html?lang=' . $lang . '&icon=brand';
    $legacy = previous_hero_labels($lang);
    $changes = array(
        array(array('button', $legacy['jump'], '#site-tarama'), null),
        array(array('button', $legacy['add'], ACCOUNT_ORIGIN . '/panel?lang=' . $lang . '&view=add'), null),
        array(array('button', $legacy['demo'], $demo_url), array('button', scanner_words()[$lang]['demo'], $demo_url)),
    );
    return replace_imported_hero_blocks($content, $changes);
}

function refresh_privacy_hero($content, $lang) {
    $legacy = previous_hero_labels($lang);
    $words = scanner_words()[$lang];
    $demo = array('button', $words['demo'], ACCOUNT_ORIGIN . '/hizmetleri-dene.html?lang=' . $lang . '&icon=brand');
    $jump = array('button', home_section_words('privacy')[$lang]['heroJump'], '#cerez-ve-riza');
    $changes = array(
        array(array('heading', $legacy['studioHeadline']), array('heading', $words['studioHeadline'])),
        array(array('paragraph', $legacy['studioIntro']), array('paragraph', $words['studioIntro'])),
        array(array('group', array($demo), 'eng-studio-actions'), array('group', array($demo, $jump), 'eng-studio-actions')),
    );
    return replace_imported_hero_blocks($content, $changes);
}

function replace_imported_hero_blocks($content, $changes) {
    $replacements = array();
    foreach ($changes as $change) {
        list($from, $to) = $change;
        $replacements[content_blocks(array($from), array())] = $to === null ? '' : content_blocks(array($to), array());
    }
    return replace_hero_markup($content, $replacements);
}

function replace_hero_markup($content, $replacements) {
    foreach (parse_blocks($content) as $block) {
        if ($block['blockName'] !== 'core/group' || !in_array('eng-studio-hero', explode(' ', $block['attrs']['className'] ?? ''), true)) {
            continue;
        }
        $original = serialize_block($block);
        $position = strpos($content, $original);
        if ($position === false) {
            continue;
        }
        return substr_replace($content, strtr($original, $replacements), $position, strlen($original));
    }
    return $content;
}

// Move the original dynamic block with its edited attributes. Other blocks keep their order and bytes.
function add_home_scanners($content, $lang, $previous_layout) {
    $content = refresh_scanner_hero($content, $lang);
    if (preg_match('~<!--\s*wp:engellektuel/site-scanners(?=\s)(?:\s+\{[^>]*?\})?\s*/-->~s', $content, $matches, PREG_OFFSET_CAPTURE)) {
        list($block, $offset) = $matches[0];
        if (trim(substr($content, 0, $offset)) === '') {
            return $content;
        }
        return $block . "\n\n" . substr_replace($content, '', $offset, strlen($block));
    }
    // Respect a block intentionally removed in Pages after an earlier installation.
    return $previous_layout > 0 ? $content : scanners_block($lang) . "\n\n" . $content;
}

function add_demo_invitation($content, $lang) {
    $pages = catalog($lang);
    if (is_wp_error($pages)) {
        return $content;
    }
    $invitation = content_blocks(array_slice($pages['demo']['blocks'], 0, 2), array());
    return strpos($content, $invitation) === false ? $invitation . "\n\n" . $content : $content;
}

// Compare against the original import without creating or changing Media Library attachments.
function upgrade_hero_artwork($content, $lang) {
    if (has_block(HOME_SECTIONS['hero-art'], $content)) {
        return $content;
    }
    $new = home_section_block('hero-art', $lang);
    $file = 'engellektuel-atolye.webp';
    $fallback = plugins_url('images/' . $file, __FILE__);
    $changes = array(imported_image_markup($fallback, 'full', 0, '') => $new);
    $id = (int) get_option('engellektuel_page_media_atolye');
    $original = $id ? get_attached_file($id) : false;
    // Keep the owner's edits if they replaced the media file in place or use remote media.
    if ($original && is_file($original) && is_readable($original)
        && hash_file('sha256', $original) === hash_file('sha256', __DIR__ . '/images/' . $file)) {
        $large = wp_get_attachment_image_src($id, 'large');
        $url = $large ? $large[0] : wp_get_attachment_url($id);
        if ($url) {
            $changes[imported_image_markup($url, $large ? 'large' : 'full', $id, '')] = $new;
        }
    }
    return replace_hero_markup($content, $changes);
}

function upgrade_home_content($content, $lang, $previous_layout) {
    if ($previous_layout < 2) {
        $content = add_home_scanners($content, $lang, $previous_layout);
    }
    if ($previous_layout < STANDARDS_LAYOUT) {
        $content = add_home_section($content, $lang, 'standards');
    }
    if ($previous_layout < PRIVACY_LAYOUT) {
        $content = refresh_privacy_hero($content, $lang);
        $content = add_home_section($content, $lang, 'privacy');
    }
    if ($previous_layout < HERO_ART_LAYOUT) {
        $content = upgrade_hero_artwork($content, $lang);
    }
    if ($previous_layout < 6) {
        $old = previous_hero_labels($lang)['importedHeadline'];
        $new = scanner_words()[$lang]['studioHeadline'];
        $content = replace_imported_hero_blocks($content, array(array(array('heading', $old), array('heading', $new))));
    }
    if ($previous_layout < 7) {
        $edition = catalog($lang);
        if (!is_wp_error($edition)) {
            $paragraphs = array();
            foreach ($edition['home']['onboardingUpdates'] as list($old, $new)) {
                $paragraphs[content_blocks(array(array('paragraph', $old)), array())] =
                    content_blocks(array(array('paragraph', $new)), array());
            }
            // Only replace untouched paragraphs inside the stock step cards.
            $content = preg_replace_callback('~<!-- wp:group (\{[^>]*"className":"eng-studio-step"[^>]*\}) -->.*?<!-- /wp:group -->~s',
                static function ($match) use ($paragraphs) {
                    return strtr($match[0], $paragraphs);
                }, $content);
        }
    }
    return $content;
}

// An updated plugin can serve visitors before an administrator next opens WordPress.
add_filter('the_content', static function ($content) {
    if (!is_page() || get_the_ID() !== get_queried_object_id()) {
        return $content;
    }
    $ref = explode(':', (string) get_post_meta(get_the_ID(), REF, true), 2);
    if (count($ref) !== 2 || !requested_edition($ref[0])) {
        return $content;
    }
    if ($ref[1] === 'demo' && !get_post_meta(get_the_ID(), DEMO_INVITE_ADDED, true)) {
        return add_demo_invitation($content, $ref[0]);
    }
    $previous_layout = (int) get_post_meta(get_the_ID(), SCANNERS_ADDED, true);
    return $ref[1] === 'home' && $previous_layout < SCANNERS_LAYOUT ? upgrade_home_content($content, $ref[0], $previous_layout) : $content;
}, 7);

add_action('admin_init', static function () {
    if (!current_user_can('manage_options') || (int) get_option('engellektuel_home_scanners_upgraded') >= SCANNERS_LAYOUT) {
        return;
    }
    global $wpdb;
    $refs = array();
    foreach (array_keys(languages()) as $lang) {
        $refs[] = $lang . ':home';
        $refs[] = $lang . ':demo';
    }
    $pages = get_posts(array('post_type' => 'page', 'post_status' => array_values(get_post_stati()),
        'posts_per_page' => -1, 'meta_query' => array(array('key' => REF, 'value' => $refs, 'compare' => 'IN'))));
    $completed = true;
    foreach ($pages as $post) {
        // Private drafts and password-protected pages stay exactly as the owner left them.
        if ($post->post_status !== 'publish' || $post->post_password !== '') {
            continue;
        }
        list($lang, $key) = explode(':', get_post_meta($post->ID, REF, true), 2);
        $meta = $key === 'home' ? SCANNERS_ADDED : DEMO_INVITE_ADDED;
        $version = $key === 'home' ? SCANNERS_LAYOUT : 1;
        $previous = (int) get_post_meta($post->ID, $meta, true);
        if ($previous >= $version || $post->post_content === SEED) {
            continue;
        }
        $title = $post->post_title;
        if ($key === 'home') {
            $new = upgrade_home_content($post->post_content, $lang, $previous);
        } else {
            $new = add_demo_invitation($post->post_content, $lang);
            if ($title === previous_hero_labels($lang)['demoTitle']) {
                $title = scanner_words()[$lang]['demo'];
            }
        }
        if ($new !== $post->post_content || $title !== $post->post_title) {
            // Conditional write leaves concurrent edits intact, including case-only differences.
            $updated = $wpdb->query($wpdb->prepare("UPDATE {$wpdb->posts} SET post_content=%s,post_title=%s WHERE ID=%d AND HEX(post_content)=HEX(%s) AND HEX(post_title)=HEX(%s)",
                $new, $title, $post->ID, $post->post_content, $post->post_title));
            if (!$updated) {
                $completed = false;
                continue;
            }
            clean_post_cache($post->ID);
        }
        update_post_meta($post->ID, $meta, $version);
    }
    if ($completed) {
        update_option('engellektuel_home_scanners_upgraded', SCANNERS_LAYOUT, false);
    }
});
