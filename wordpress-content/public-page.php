<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

// Keep template locals separate from the main query's pagination and Loop globals.
(static function () {
$layout = $GLOBALS['engellektuel_public_page'];
$GLOBALS['engellektuel_public_layout_active'] = true;
$lang = $layout['lang'];
$key = $layout['key'];
$spec = $layout['spec'];
$page = get_queried_object();
$pages = edition_pages($lang);
$links = pattern_destinations($lang, $spec, $pages, edition_pages($layout['native']));
$brand = public_brand($links['home'], $lang);
$nav_items = public_nav_items($links, $key);
$article = in_array($key, array('members', 'cookieGuide', 'menuGuide', 'panel', 'cookies', 'contact'), true);
$sections = array();
$heading_filter = null;
if ($article && !in_array($key, array('menuGuide', 'contact'), true)) {
    require_once __DIR__ . '/article-layout.php';
    $heading_filter = article_heading_links($key, $page->ID, $sections);
}
if ($key === 'demo') {
    prepare_public_demo($page, $lang, $layout['native']);
}

// Render before wp_head so that styles and scripts used by edited blocks can be enqueued.
ob_start();
while (have_posts()) {
    the_post();
    the_content();
    wp_link_pages();
}
$content = ob_get_clean();
$theme_header = public_block_template_part_content('header');
$theme_footer = public_block_template_part_content('footer');
$index = '';
if ($heading_filter !== null) {
    remove_filter('render_block_core/heading', $heading_filter, 20);
    $index = article_contents($sections, $spec['articleContents'] ?? '');
}
if ($key === 'home') {
    $content = promote_home_scanner_heading($content);
}
$tags = new \WP_HTML_Tag_Processor($content);
$needs_title = !$tags->next_tag('h1');
$title = get_the_title($page);
add_action('wp_enqueue_scripts', static function () use ($article) {
    if ($article) {
        wp_enqueue_style('engellektuel-public-article', plugins_url('article-layout.css', __FILE__), array('engellektuel-public-layout'), CONTENT_VERSION);
    }
    wp_enqueue_style('engellektuel-footer-social', plugins_url('account/footer-social.css', __FILE__), array(), CONTENT_VERSION);
    wp_enqueue_style('engellektuel-public-layout', plugins_url('public-layout.css', __FILE__),
        array('engellektuel-page-studio', 'engellektuel-footer-social'), CONTENT_VERSION);
    wp_enqueue_script('engellektuel-public-layout', plugins_url('public-layout.js', __FILE__), array(), CONTENT_VERSION, true);
}, 110);
// Some core versions inject a theme skip link at the end of the document.
remove_action('wp_enqueue_scripts', 'wp_enqueue_block_template_skip_link');
remove_action('wp_footer', 'the_block_template_skip_link');
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <?php if (false === has_action('wp_head', '_block_template_viewport_meta_tag')) : ?>
        <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php endif; ?>
    <?php if (!current_theme_supports('title-tag') && false === has_action('wp_head', '_block_template_render_title_tag') && manages_search_metadata()) : ?>
        <title><?php echo esc_html(wp_get_document_title()); ?></title>
    <?php endif; ?>
    <?php wp_head(); ?>
</head>
<body <?php body_class('eng-public eng-public-layout'); ?>>
<?php wp_body_open(); ?>
<a class="eng-public-skip" href="#eng-public-main"><?php echo esc_html($spec['skip'] ?? __('Skip to content')); ?></a>
<?php if (null !== $theme_header) : ?>
    <?php echo $theme_header; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- rendered WordPress blocks. ?>
<?php else : ?>
    <?php $language_picker = edition_switcher($page, $key, $lang, true); require __DIR__ . '/public-header.php'; ?>
<?php endif; ?>
<main class="eng-public-main" id="eng-public-main" tabindex="-1">
    <div class="eng-public-content<?php echo $article ? ' eng-article' : ''; echo $index ? ' eng-article-indexed' : ''; ?>">
        <?php if ($needs_title && $title !== '') : ?>
            <h1 class="eng-public-title<?php echo $key === 'home' ? ' eng-public-sr-only' : ''; ?>"><?php echo esc_html($title); ?></h1>
        <?php endif; ?>
        <?php echo $index; ?>
        <?php echo $content; ?>
    </div>
</main>
<?php if (null !== $theme_footer) : ?>
    <?php echo $theme_footer; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- rendered WordPress blocks. ?>
<?php else : ?>
    <?php require __DIR__ . '/public-footer.php'; ?>
<?php endif; ?>
<?php wp_footer(); ?>
</body>
</html>
<?php
})();
