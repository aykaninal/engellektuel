<?php
/**
 * Plugin Name: Engellektüel V9 – Ana sayfa ve erişilebilirlik demosu
 * Description: Etkinleştirildiğinde ana sayfada V9 tanıtımını gösterir. Üyelik ve blog ayrı sayfalarda açılır. Tarama Engellektüel hizmetinde açılır. Kapatıldığında önceki görünüm geri gelir.
 * Version: 9.16.3
 * Requires PHP: 7.4
 * Update URI: false
 */
defined( 'ABSPATH' ) || exit;
require_once __DIR__ . '/portal.php';
require_once __DIR__ . '/extra.php';
require_once __DIR__ . '/academy.php';
require_once __DIR__ . '/guest.php';
require_once __DIR__ . '/contact-editor.php';
require_once __DIR__ . '/footer-editor.php';
require_once __DIR__ . '/member-downloads.php';
require_once __DIR__ . '/install-api.php';
add_action('plugins_loaded',static function(){
 if(in_array(wp_parse_url(home_url('/'),PHP_URL_HOST),['www.engellektuel.com','engellektuel.com'],true) && !function_exists('Engellektuel\Icerik\account_html') && !function_exists('EngV9MemberPages\account_html')) require_once __DIR__.'/member/portal.php';
},45);

add_action( 'template_redirect', static function () {
    $routes=array_column(EngV94\routes96(),0);
    $map=array_combine($routes,array_keys(EngV94\routes96()));
    $map['blog']='blog';
    if ( !in_array($_GET['eng_v9'] ?? '',array_merge(array_keys($map),['','demo','iletisim','kullanim-kilavuzu'], array_keys(EngV94\articles())),true) ) return;
    if ( is_admin() || ! is_front_page() || is_feed() || is_preview() || is_customize_preview() ||
         is_paged() || is_embed() || is_trackback() || is_404() || is_search() ||
         ! in_array( $_SERVER['REQUEST_METHOD'] ?? '', array( 'GET', 'HEAD' ), true ) ) {
        return;
    }
    if ( is_singular() && post_password_required() ) {
        return;
    }
    $demo = isset( $_GET['eng_v9'] ) && 'demo' === $_GET['eng_v9'];
    $home_lang = $_GET['dil'] ?? 'tr';
    if (!in_array($home_lang, ['tr','en','ru','de','fr','es','az','tk','el','ar','fa','zh'], true)) $home_lang = 'tr';
    $home_file = $home_lang === 'tr' ? '/home.html' : '/home-' . $home_lang . '.html';
    $source = __DIR__ . ($demo ? '/demo.html' : $home_file);
    $contact = isset($_GET['eng_v9']) && $_GET['eng_v9'] === 'iletisim';
    if ( $contact || (isset( $_GET['eng_v9'] ) && 'kullanim-kilavuzu' === $_GET['eng_v9']) ) {
        $lang = $_GET['dil'] ?? 'tr';
        if ( ! in_array( $lang, array( 'tr','en','de','fr','es','ru','az','tk','el','ar','fa','zh' ), true ) ) {
            $lang = 'tr';
        }
        $source = __DIR__ . ($contact ? '/contact-' : '/guide-') . $lang . '.html';
    }
    if ( ! is_readable( $source ) ) {
        return;
    }
    $html = file_get_contents( $source );
    if ( ! $html ) {
        return;
    }
    $assets = esc_url( plugins_url( 'assets/', __FILE__ ) );
    if ( ! $assets ) {
        return;
    }
    $key = is_string($_GET['eng_v9'] ?? null) ? $_GET['eng_v9'] : '';
    $stories = EngV94\articles();
    $canonical = home_url('/');
    if(isset($map[$key])){
        $html=EngV94\page96($map[$key]);
        $canonical=home_url('/?eng_v9='.$key);
        if($map[$key]==='service-accessibility')$canonical=EngV94\locale_url($canonical,$home_lang);
        if($key==='blog' && isset($_GET['sayfa']) && is_string($_GET['sayfa']) && absint($_GET['sayfa'])>1)$canonical=add_query_arg('sayfa',absint($_GET['sayfa']),$canonical);
    } elseif (isset($stories[$key])) {
        $ids=(array)get_option('eng95_ids',[]);
        if (isset($ids[$key])) {
            if(get_post_status($ids[$key])==='publish') {wp_safe_redirect(EngV94\locale_url(get_permalink($ids[$key]),$home_lang)); exit;}
            return;
        }
        $html = EngV94\story95($key);
        $canonical = home_url('/?eng_v9='.$key);
    } elseif (isset($lang)) {
        $canonical = home_url('/?eng_v9='.($contact?'iletisim':'kullanim-kilavuzu').'&dil='.$lang);
        /* Guide metadata is included in the shared header. */
    } elseif (!$demo) {
        $html = str_replace('<!--eng-posts-->', EngV94\cards($home_lang), $html);
        if ($home_lang !== 'tr') $canonical = add_query_arg('dil', $home_lang, $canonical);
    }
    $meta = '<link rel="canonical" href="'.esc_url($canonical).'"><meta property="og:url" content="'.esc_url($canonical).'">';
    if (!EngV94\visible()) $meta .= '<meta name="robots" content="noindex,nofollow">';
    $html = str_replace('<!--eng-meta-->', $meta, $html);
    if ( ! headers_sent() ) {
        nocache_headers();
        header( 'Content-Type: text/html; charset=UTF-8' );
        if ( $demo || !EngV94\visible() ) {
            header( 'X-Robots-Tag: noindex' );
        }
    }
    if ( 'GET' === $_SERVER['REQUEST_METHOD'] ) {
        $html = EngV94\finish96(str_replace( '__ENG_ASSETS__/', $assets, $html ));
        echo $contact ? EngV94\Contact\render_page($html,$lang) : $html;
    }
    exit;
}, 8 );
