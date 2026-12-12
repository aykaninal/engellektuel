<?php
/**
 * Plugin Name: Engellektuel – Düzenlenebilir Site Sayfaları
 * Description: Seçtiğiniz dilde Engellektuel sayfalarını oluşturur. Metinleri, görselleri ve bağlantıları Sayfalar bölümünde düzenleyebilirsiniz.
 * Version: 1.16.3
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Author: Engellektuel
 * Author URI: https://www.engellektuel.com
 */

namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

require_once __DIR__ . '/account.php';
require_once __DIR__ . '/first-party.php';
require_once __DIR__ . '/installation.php';
require_once __DIR__ . '/feedback-mail.php';
require_once __DIR__ . '/announcements.php';
require_once __DIR__ . '/member-directory.php';
register_activation_hook(__FILE__, __NAMESPACE__ . '\\install_account_page');

const CONTENT_VERSION = '1.16.3';
const MENU = 'engellektuel-sayfalari';
const REF = '_engellektuel_page_ref';
const PENDING = '_engellektuel_page_pending';
const PAGE_IMAGES = array('brand' => 'engellektuel-logo.png', 'portrait' => 'aykan-inal.webp', 'art' => 'engellektuel-atolye.webp');
const SEED = '<!-- engellektuel-page-pending -->';
const LOCK = 'engellektuel_content_import_lock';

require_once __DIR__ . '/home-language.php';
require_once __DIR__ . '/visitor-routes.php';
require_once __DIR__ . '/search.php';
require_once __DIR__ . '/home-standards.php';
require_once __DIR__ . '/home-scanners.php';
require_once __DIR__ . '/scanner.php';
require_once __DIR__ . '/menu-guide.php';
require_once __DIR__ . '/navigation-patterns.php';
require_once __DIR__ . '/public-layout.php';
require_once __DIR__ . '/public-demo.php';
require_once __DIR__ . '/public-accessibility.php';

function admin_copy() {
    static $catalog;
    if ($catalog === null) {
        $catalog = require __DIR__ . '/admin-locales.php';
    }
    $lang = strtolower(explode('-', str_replace('_', '-', get_user_locale()))[0]);
    return $catalog[$lang] ?? $catalog['tr'];
}

function languages() {
    static $supported;
    if ($supported === null) {
        $supported = json_decode(file_get_contents(__DIR__ . '/languages.json'), true);
    }
    return $supported;
}

function catalog($lang) {
    if (!isset(languages()[$lang])) {
        return new \WP_Error('language', admin_copy()['choose']);
    }
    $file = __DIR__ . "/content/{$lang}.json";
    $pages = is_readable($file) ? json_decode(file_get_contents($file), true) : null;
    if (!is_array($pages) || empty($pages['home']['blocks'])) {
        return new \WP_Error('catalog', admin_copy()['badCatalog']);
    }
    return $pages;
}

function owned_pages($lang, $catalog) {
    $refs = array_map(static function ($key) use ($lang) { return $lang . ':' . $key; }, array_keys($catalog));
    $posts = get_posts(array(
        'post_type' => 'page', 'post_status' => array_values(get_post_stati()), 'posts_per_page' => -1,
        'meta_query' => array(array('key' => REF, 'value' => $refs, 'compare' => 'IN')),
        'orderby' => 'ID', 'order' => 'ASC',
    ));
    $pages = array();
    foreach ($posts as $post) {
        $key = substr(get_post_meta($post->ID, REF, true), strlen($lang) + 1);
        if (!isset($pages[$key])) {
            $pages[$key] = $post;
        }
    }
    return $pages;
}

function release_lock($token) {
    global $wpdb;
    // A timed-out worker must not release a lock acquired by a later request.
    $wpdb->query($wpdb->prepare("DELETE FROM {$wpdb->options} WHERE option_name = %s AND option_value = %s", LOCK, $token));
    wp_cache_delete(LOCK, 'options');
}

function acquire_lock() {
    $token = time() . ':' . wp_generate_uuid4();
    $previous = get_option(LOCK);
    if ($previous && (int) $previous < time() - 600) {
        release_lock($previous);
    }
    return add_option(LOCK, $token, '', false) ? $token : false;
}

function block($type, $markup, $attrs = array()) {
    $attributes = $attrs ? ' ' . serialize_block_attributes($attrs) : '';
    return "<!-- wp:{$type}{$attributes} -->\n{$markup}\n<!-- /wp:{$type} -->";
}

function image_block($key, $alt) {
    $file = PAGE_IMAGES[$key];
    $option = 'engellektuel_page_media_' . ($key === 'art' ? 'atolye' : $key);
    $id = (int) get_option($option);
    $url = $id ? wp_get_attachment_url($id) : false;
    if (!$url) {
        $bytes = file_get_contents(__DIR__ . '/images/' . $file);
        $upload = wp_upload_bits($file, null, $bytes);
        $id = 0;
        if (empty($upload['error'])) {
            $type = wp_check_filetype($file);
            $result = wp_insert_attachment(array(
                'post_title' => $key === 'portrait' ? 'Aykan İnal' : 'Engellektuel',
                'post_mime_type' => $type['type'], 'post_status' => 'inherit',
            ), $upload['file'], 0, true);
            if (!is_wp_error($result)) {
                $id = (int) $result;
                require_once ABSPATH . 'wp-admin/includes/image.php';
                wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $upload['file']));
                update_option($option, $id, false);
                $url = wp_get_attachment_url($id);
            }
        }
        if (!$url) {
            $url = plugins_url('images/' . $file, __FILE__);
        }
    }
    $size = 'full';
    if ($id) {
        $preferred = $key === 'art' ? 'large' : 'medium';
        $medium = wp_get_attachment_image_src($id, $preferred);
        if ($medium) {
            $url = $medium[0];
            $size = $preferred;
        }
    }
    return imported_image_markup($url, $size, $id, $alt);
}

function imported_image_markup($url, $size, $id, $alt) {
    $attrs = array('sizeSlug' => $size, 'linkDestination' => 'none');
    $class = '';
    if ($id) {
        $attrs['id'] = $id;
        $class = ' class="wp-image-' . $id . '"';
    }
    return block('image', '<figure class="wp-block-image size-' . $size . '"><img src="' . esc_url($url)
        . '" alt="' . esc_attr($alt) . '"' . $class . '/></figure>', $attrs);
}

function content_blocks($spec, $pages, $view_lang = '') {
    $blocks = array();
    foreach ($spec as $item) {
        switch ($item[0]) {
            case 'guide-revision':
                if (preg_match('/^[a-f0-9]{64}$/D', $item[1])) {
                    $blocks[] = '<!-- engellektuel-guide-' . $item[1] . ' -->';
                }
                break;
            case 'scanners':
                $blocks[] = scanners_block($item[1]);
                break;
            case 'standards':
            case 'privacy':
            case 'hero-art':
                $blocks[] = home_section_block($item[0], $item[1]);
                break;
            case 'paragraph':
                $blocks[] = block('paragraph', '<p>' . esc_html($item[1]) . '</p>');
                break;
            case 'link':
                $blocks[] = block('paragraph', '<p><a href="' . esc_url($item[2]) . '">' . esc_html($item[1]) . '</a></p>');
                break;
            case 'row':
            case 'group':
                $layout = $item[0] === 'row' ? array('type' => 'flex', 'flexWrap' => 'wrap') : array('type' => 'default');
                $attrs = array('layout' => $layout);
                $class = 'wp-block-group';
                if (isset($item[2])) {
                    $attrs['className'] = sanitize_html_class($item[2]);
                    $class .= ' ' . $attrs['className'];
                }
                $blocks[] = block('group', '<div class="' . esc_attr($class) . '">' . content_blocks($item[1], $pages, $view_lang) . '</div>', $attrs);
                break;
            case 'heading':
                $level = in_array($item[2] ?? null, array(3, 4), true) ? $item[2] : 2;
                $attrs = $level === 2 ? array() : array('level' => $level);
                $anchor = isset($item[3]) ? sanitize_html_class($item[3]) : '';
                if ($anchor !== '') {
                    $attrs['anchor'] = $anchor;
                }
                $markup = '<h' . $level . ' class="wp-block-heading"' . ($anchor ? ' id="' . esc_attr($anchor) . '"' : '')
                    . '>' . esc_html($item[1]) . '</h' . $level . '>';
                $blocks[] = block('heading', $markup, $attrs);
                break;
            case 'code':
                $blocks[] = block('code', '<pre class="wp-block-code"><code>' . esc_html($item[1]) . '</code></pre>');
                break;
            case 'menu-screen':
                $blocks[] = imported_image_markup(plugins_url('images/engellektuel-menu-' . $item[1] . '.webp', __FILE__), 'full', 0, $item[2]);
                break;
            case 'steps':
            case 'guide-index':
                $items = array();
                $ordered = $item[0] === 'steps';
                foreach ($item[1] as $entry) {
                    $text = $ordered ? esc_html($entry) : '<a href="#' . esc_attr($entry[0]) . '">' . esc_html($entry[1]) . '</a>';
                    $items[] = block('list-item', '<li>' . $text . '</li>');
                }
                $tag = $ordered ? 'ol' : 'ul';
                $class = version_compare(get_bloginfo('version'), '6.6', '>=') ? ' class="wp-block-list"' : '';
                $blocks[] = block('list', '<' . $tag . $class . '>' . implode("\n\n", $items) . '</' . $tag . '>',
                    $ordered ? array('ordered' => true) : array());
                break;
            case 'button':
                $target = $item[2];
                if (strpos($target, 'page:') === 0) {
                    $ref = substr($target, 5);
                    if (!isset($pages[$ref]) || $pages[$ref]->post_status === 'trash' || ($view_lang && $pages[$ref]->post_status !== 'publish')) {
                        break;
                    }
                    // ID links survive a changed slug, parent or permalink format.
                    $target = $view_lang ? edition_url($pages[$ref], $view_lang, $ref)
                        : add_query_arg('page_id', $pages[$ref]->ID, home_url('/'));
                }
                $link = '<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="'
                    . esc_url($target) . '">' . esc_html($item[1]) . '</a></div>';
                $blocks[] = block('buttons', '<div class="wp-block-buttons">' . block('button', $link) . '</div>');
                break;
            case 'image':
                $blocks[] = $view_lang ? edition_image($item[1], $item[2]) : image_block($item[1], $item[2]);
                break;
            case 'social':
                $links = array();
                foreach ($item[1] as $network) {
                    $attrs = array('url' => esc_url_raw($network[2]), 'service' => $network[0], 'label' => $network[1]);
                    $links[] = '<!-- wp:social-link ' . serialize_block_attributes($attrs) . ' /-->';
                }
                $blocks[] = block('social-links', '<ul class="wp-block-social-links">' . implode("\n\n", $links) . '</ul>');
                break;
        }
    }
    return implode("\n\n", $blocks);
}

function publish_page($post, $content) {
    // A classic menu can opt to append every new top-level page. Never insert menu items during this import.
    $priority = $post->post_parent ? false : has_action('transition_post_status', '_wp_auto_add_pages_to_menu');
    if ($priority !== false) {
        remove_action('transition_post_status', '_wp_auto_add_pages_to_menu', $priority);
    }
    try {
        return wp_update_post(wp_slash(array('ID' => $post->ID, 'post_status' => 'publish', 'post_content' => $content)), true);
    } finally {
        if ($priority !== false) {
            add_action('transition_post_status', '_wp_auto_add_pages_to_menu', $priority, 3);
        }
    }
}

function import_language($lang, $guide_only = false) {
    $catalog = catalog($lang);
    if (is_wp_error($catalog)) {
        return $catalog;
    }
    $lock = acquire_lock();
    if (!$lock) {
        return new \WP_Error('busy', admin_copy()['busy']);
    }
    try {
        $pages = owned_pages($lang, $catalog);
        if ($guide_only) {
            foreach (array('home', 'accessibility') as $ref) {
                if (!isset($pages[$ref]) || $pages[$ref]->post_status !== 'publish' || $pages[$ref]->post_password !== '') {
                    return array('created' => 0, 'kept' => 0);
                }
            }
        }
        if (isset($pages['home']) && $pages['home']->post_status === 'trash') {
            return new \WP_Error('trash', admin_copy()['trash']);
        }
        // Reserve every page ID before linking the pages. Interrupted imports only resume untouched seeds.
        $selected = $guide_only ? array('menuGuide' => $catalog['menuGuide']) : $catalog;
        foreach ($selected as $key => $page) {
            if (isset($pages[$key])) {
                continue;
            }
            $id = wp_insert_post(wp_slash(array(
                'post_type' => 'page', 'post_status' => 'draft', 'post_title' => $page['title'],
                'post_content' => SEED, 'post_name' => $page['slug'],
                'post_parent' => $key === 'home' ? 0 : $pages['home']->ID,
                'meta_input' => array(REF => $lang . ':' . $key, PENDING => '1'),
            )), true);
            if (is_wp_error($id)) {
                return $id;
            }
            $pages[$key] = get_post($id);
        }
        $created = 0;
        foreach ($selected as $key => $page) {
            $post = get_post($pages[$key]->ID);
            if (!get_post_meta($post->ID, PENDING, true)) {
                continue;
            }
            if ($post->post_status === 'draft' && $post->post_password === ''
                && $post->post_content === SEED && $post->post_title === $page['title']) {
                $result = publish_page($post, content_blocks($page['blocks'], $pages));
                if (is_wp_error($result)) {
                    return $result;
                }
                if ($key === 'home') {
                    update_post_meta($post->ID, SCANNERS_ADDED, SCANNERS_LAYOUT);
                } elseif ($key === 'demo') {
                    update_post_meta($post->ID, DEMO_INVITE_ADDED, 1);
                } elseif ($key === 'accessibility') {
                    update_post_meta($post->ID, MENU_GUIDE_LINK_ADDED, 1);
                }
                $created++;
            }
            delete_post_meta($post->ID, PENDING);
        }
        $guide_link = add_menu_guide_link($pages, $catalog);
        if (is_wp_error($guide_link)) {
            return $guide_link;
        }
        return array('created' => $created, 'kept' => count($selected) - $created);
    } finally {
        release_lock($lock);
    }
}

add_filter('body_class', static function ($classes) {
    if (is_page() && get_post_meta(get_queried_object_id(), REF, true)) {
        $classes[] = 'engellektuel-public-page';
    }
    return $classes;
});

function enqueue_studio_style($id) {
    $ref = explode(':', (string) get_post_meta($id, REF, true), 2);
    if (count($ref) !== 2) {
        return;
    }
    wp_enqueue_style('engellektuel-page-studio', plugins_url('studio.css', __FILE__), array(), CONTENT_VERSION);
    if (in_array($ref[1], array('accessibility', 'cookies'), true)) {
        wp_enqueue_style('engellektuel-reference-headings', plugins_url('reference-headings.css', __FILE__), array('engellektuel-page-studio'), CONTENT_VERSION);
    }
}

add_action('wp_enqueue_scripts', static function () {
    if (is_page()) {
        enqueue_studio_style(get_queried_object_id());
    }
});

add_action('enqueue_block_assets', static function () {
    if (is_admin() && get_the_ID()) {
        enqueue_studio_style(get_the_ID());
    }
});

// Existing pages keep their editable content. Apply the skin only while displaying the owned page.
add_filter('the_content', static function ($content) {
    if (!is_page() || get_the_ID() !== get_queried_object_id()) {
        return $content;
    }
    $ref = (string) get_post_meta(get_the_ID(), REF, true);
    if ($ref === '') {
        return $content;
    }
    $lang = displayed_language(explode(':', $ref, 2)[0]);
    if (!isset(languages()[$lang])) {
        return $content;
    }
    $dir = in_array($lang, array('ar', 'fa'), true) ? 'rtl' : 'ltr';
    return '<div class="eng-studio-page" lang="' . esc_attr($lang) . '" dir="' . $dir . '">' . $content . '</div>';
}, 15);

function management_url($lang = '') {
    $url = admin_url('edit.php?post_type=page&page=' . MENU);
    return $lang ? add_query_arg('language', $lang, $url) : $url;
}

function management_page() {
    if (!current_user_can('manage_options') || !current_user_can('publish_pages')) {
        wp_die(admin_copy()['forbidden'], '', array('response' => 403));
    }
    $copy = admin_copy();
    $wanted = isset($_GET['language']) ? sanitize_key(wp_unslash($_GET['language'])) : substr(get_locale(), 0, 2);
    $supported = languages();
    $lang = isset($supported[$wanted]) ? $wanted : 'tr';
    $catalog = catalog($lang);
    if (is_wp_error($catalog)) {
        wp_die(esc_html($catalog->get_error_message()));
    }
    $pages = owned_pages($lang, $catalog);
    $result = isset($_GET['created']) ? absint($_GET['created']) : null;
    ?>
    <div class="wrap">
        <h1><?php echo esc_html($copy['title']); ?></h1>
        <p><?php echo esc_html($copy['intro']); ?></p>
        <?php if ($result !== null) : ?>
            <div class="notice notice-success"><p><?php
                if (isset($_GET['all_editions'])) {
                    echo esc_html(sprintf($copy['bulkCreated'], $result));
                } else {
                    echo $result ? esc_html(sprintf($copy['created'], $result)) : esc_html($copy['already']);
                }
            ?></p></div>
        <?php endif; ?>
        <form action="<?php echo esc_url(admin_url('edit.php')); ?>" method="get">
            <input type="hidden" name="post_type" value="page">
            <input type="hidden" name="page" value="<?php echo esc_attr(MENU); ?>">
            <label for="eng-page-language"><strong><?php echo esc_html($copy['language']); ?></strong></label>
            <select name="language" id="eng-page-language" dir="auto">
                <?php foreach ($supported as $code => $name) : ?>
                    <option value="<?php echo esc_attr($code); ?>" lang="<?php echo esc_attr($code); ?>" dir="auto" <?php selected($lang, $code); ?>><?php echo esc_html($name); ?></option>
                <?php endforeach; ?>
            </select>
            <?php submit_button($copy['show'], 'secondary', 'show', false); ?>
        </form>
        <h2><?php echo esc_html(sprintf($copy['pages'], $supported[$lang])); ?></h2>
        <table class="widefat striped"><thead><tr><th scope="col"><?php echo esc_html($copy['page']); ?></th><th scope="col"><?php echo esc_html($copy['status']); ?></th><th scope="col"><?php echo esc_html($copy['link']); ?></th></tr></thead><tbody>
        <?php foreach ($catalog as $key => $page) :
            $post = isset($pages[$key]) ? $pages[$key] : null;
            $edit = $post ? get_edit_post_link($post->ID, 'raw') : '';
            $status = $post ? get_post_status_object($post->post_status) : null;
            ?>
            <tr><th scope="row"><?php if ($edit && $post->post_status !== 'trash') : ?><a href="<?php echo esc_url($edit); ?>"><?php echo esc_html($post->post_title); ?></a><?php else : echo esc_html($post ? $post->post_title : $page['title']); endif; ?></th>
            <td><?php echo esc_html($status ? $status->label : $copy['notAdded']); ?></td>
            <td><?php if ($post && $post->post_status === 'publish') : ?><a href="<?php echo esc_url(get_permalink($post)); ?>"><?php echo esc_html($copy['view']); ?><span class="screen-reader-text"> – <?php echo esc_html($post->post_title); ?></span></a><?php else : ?>—<?php endif; ?></td></tr>
        <?php endforeach; ?></tbody></table>
        <p><?php echo esc_html($copy['help']); ?></p>
        <form action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post">
            <input type="hidden" name="action" value="engellektuel_create_pages">
            <input type="hidden" name="language" value="<?php echo esc_attr($lang); ?>">
            <?php wp_nonce_field('engellektuel_create_pages_' . $lang); ?>
            <?php submit_button(sprintf($copy['createLang'], $supported[$lang]), 'primary', 'submit', false); ?>
        </form>
        <form action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post">
            <input type="hidden" name="action" value="engellektuel_create_pages">
            <input type="hidden" name="language" value="all">
            <?php wp_nonce_field('engellektuel_create_pages_all'); ?>
            <?php submit_button($copy['createAll'], 'secondary'); ?>
        </form>
        <p><?php printf(esc_html($copy['editor']), '<strong>' . esc_html($copy['path']) . '</strong>'); ?></p>
    </div>
    <?php
}

add_action('admin_menu', static function () {
    if (current_user_can('publish_pages')) {
        $title = admin_copy()['title'];
        add_submenu_page('edit.php?post_type=page', $title, $title, 'manage_options', MENU, __NAMESPACE__ . '\\management_page');
    }
});

add_filter('plugin_action_links_' . plugin_basename(__FILE__), static function ($links) {
    if (current_user_can('manage_options') && current_user_can('publish_pages')) {
        array_unshift($links, '<a href="' . esc_url(management_url()) . '">' . esc_html(admin_copy()['create']) . '</a>');
    }
    return $links;
});

add_action('admin_post_engellektuel_create_pages', static function () {
    if (!current_user_can('manage_options') || !current_user_can('publish_pages')) {
        wp_die(admin_copy()['forbidden'], '', array('response' => 403));
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        wp_die(admin_copy()['formRequired'], '', array('response' => 405));
    }
    $lang = isset($_POST['language']) ? sanitize_key(wp_unslash($_POST['language'])) : '';
    check_admin_referer('engellektuel_create_pages_' . $lang);
    $all = $lang === 'all';
    $editions = $all ? array_keys(languages()) : array($lang);
    $created = 0;
    $errors = array();
    foreach ($editions as $edition) {
        $result = import_language($edition);
        if (is_wp_error($result)) {
            $errors[] = esc_html((languages()[$edition] ?? $edition) . ' — ' . $result->get_error_message());
            if ($result->get_error_code() === 'busy') {
                break;
            }
        } else {
            $created += $result['created'];
        }
    }
    if ($errors) {
        wp_die(implode('<br>', $errors), esc_html(admin_copy()['title']), array('back_link' => true));
    }
    $query = array('created' => $created);
    if ($all) {
        $query['all_editions'] = 1;
    }
    wp_safe_redirect(add_query_arg($query, management_url($all ? '' : $lang)), 303);
    exit;
});

add_filter('language_attributes', static function ($attrs) {
    if (!is_page()) {
        return $attrs;
    }
    $ref = get_post_meta(get_queried_object_id(), REF, true);
    if (!is_string($ref) || $ref === '') {
        return $attrs;
    }
    $lang = displayed_language(explode(':', $ref, 2)[0]);
    if (!isset(languages()[$lang])) {
        return $attrs;
    }
    $tag = $lang === 'zh' ? 'zh-Hans' : $lang;
    $dir = in_array($lang, array('ar', 'fa'), true) ? 'rtl' : 'ltr';
    $attrs = preg_replace('/(?:^|\s)(?:lang|dir)=(["\']).*?\1/i', '', $attrs);
    $attrs = preg_replace('/\bxml:lang=(["\']).*?\1/i', 'xml:lang="' . $tag . '"', $attrs);
    $prefs = site_preferences_ui_enabled() ? '' : ' data-engellektuel-language-only';
    return trim($attrs . ' lang="' . $tag . '" dir="' . $dir . '" data-engellektuel-site' . $prefs);
});
