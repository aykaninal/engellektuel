<?php
namespace Engellektuel\Icerik;

defined('ABSPATH') || exit;

// Data, headings and the checker are generated from the same translated screens as the hosted service.
$spec = $edition['home']['navigationPattern'];
$pages = edition_pages($lang);
$links = pattern_destinations($lang, $spec, $pages, edition_pages('tr'));
$brand = public_brand($links['home'], $lang);
$nav_items = public_nav_items($links, '');
$language_picker = scan_language_picker($kind, $lang);
$GLOBALS['engellektuel_public_layout_active'] = true;
$screen = file_get_contents(__DIR__ . '/scans/' . $kind . '-' . $lang . '.html');
$screen = strtr($screen, array('{{access}}'=>esc_url(scan_url('access', $lang)), '{{cookies}}'=>esc_url(scan_url('cookies', $lang))));
preg_match('~<h1 id="scanner-title">([^<]+)</h1><p>([^<]+)</p>~s', preg_replace('~>\s+<~', '><', $screen), $head);
$title = html_entity_decode($head[1] ?? ($kind === 'access' ? $spec['items'][1][2] : $spec['items'][2][2]), ENT_QUOTES, 'UTF-8');
$description = html_entity_decode($head[2] ?? '', ENT_QUOTES, 'UTF-8');
$host = wp_parse_url(home_url('/'), PHP_URL_HOST);
$direct = in_array(strtolower($host), array('engellektuel.com','www.engellektuel.com'), true) && wp_parse_url(home_url('/'), PHP_URL_SCHEME) === 'https';
$endpoint = static function ($name) use ($direct) {
    return $direct ? ACCOUNT_ORIGIN . '/api/central/' . $name : add_query_arg('eng_scan_api', $name, home_url('/'));
};
$config = array('accessEndpoint'=>$endpoint('access-snapshot'), 'cookieEndpoint'=>$endpoint('browser-cookie-scan'),
    'frame'=>plugins_url('scans/structural-frame.html', __FILE__), 'account'=>account_url());
add_filter('pre_get_document_title', static function () use ($title) { return $title . ' · Engellektuel'; }, 99);
remove_action('wp_head', 'rel_canonical');
remove_action('wp_enqueue_scripts', 'wp_enqueue_block_template_skip_link');
remove_action('wp_footer', 'the_block_template_skip_link');
add_action('wp_enqueue_scripts', static function () use ($kind, $config) {
    foreach (array('studio-details','studio-scanner','access-scanner','browser-cookie-ui','scan-export') as $style) {
        wp_enqueue_style('eng-scan-' . $style, plugins_url('scans/' . $style . '.css', __FILE__), array(), CONTENT_VERSION);
    }
    wp_enqueue_style('engellektuel-footer-social', plugins_url('account/footer-social.css', __FILE__), array(), CONTENT_VERSION);
    wp_enqueue_style('engellektuel-public-layout', plugins_url('public-layout.css', __FILE__), array('engellektuel-footer-social'), CONTENT_VERSION);
    wp_enqueue_script('engellektuel-public-layout', plugins_url('public-layout.js', __FILE__), array(), CONTENT_VERSION, true);
    wp_enqueue_script('engellektuel-scan-address', plugins_url('scan-address.js', __FILE__), array(), CONTENT_VERSION, true);
    wp_add_inline_script('engellektuel-scan-address', 'window.engScanConfig=' . wp_json_encode($config, JSON_HEX_TAG|JSON_HEX_AMP) . ';', 'before');
    $previous = 'engellektuel-scan-address';
    $scripts = array('scan-export', 'scan-report-timing');
    if ($kind === 'access') $scripts[] = 'structural-audit';
    $scripts[] = $kind === 'access' ? 'access-scanner' : 'browser-cookie-ui';
    foreach ($scripts as $name) {
        $id = 'eng-scan-' . $name;
        wp_enqueue_script($id, plugins_url('scans/' . $name . '.js', __FILE__), array($previous), CONTENT_VERSION, true);
        $previous = $id;
    }
}, 110);
?>
<!doctype html>
<html lang="<?php echo esc_attr($lang === 'zh' ? 'zh-Hans' : $lang); ?>" dir="<?php echo in_array($lang, array('ar','fa'), true) ? 'rtl' : 'ltr'; ?>">
<head>
<meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width,initial-scale=1">
<?php if (!current_theme_supports('title-tag') && false === has_action('wp_head', '_block_template_render_title_tag')) : ?>
<title><?php echo esc_html($title . ' · Engellektuel'); ?></title>
<?php endif; ?>
<meta name="description" content="<?php echo esc_attr($description); ?>">
<link rel="canonical" href="<?php echo esc_url(scan_url($kind, $lang)); ?>">
<?php foreach (languages() as $code => $name) : ?>
<link rel="alternate" hreflang="<?php echo esc_attr($code === 'zh' ? 'zh-Hans' : $code); ?>" href="<?php echo esc_url(scan_url($kind, $code)); ?>">
<?php endforeach; ?>
<?php wp_head(); ?>
</head><body <?php body_class('eng-public eng-public-layout studio-detail ' . ($kind === 'access' ? 'access-scanner' : 'scanner')); ?>>
<?php wp_body_open(); ?>
<a class="eng-public-skip" href="#eng-public-main"><?php echo esc_html($spec['skip']); ?></a>
<?php require __DIR__ . '/public-header.php'; ?>
<?php echo $screen; ?>
<?php require __DIR__ . '/public-footer.php'; ?>
<?php wp_footer(); ?>
</body></html>
