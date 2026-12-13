<?php
namespace EngV94;
defined('ABSPATH') || exit;
function independent_packages($html){
    $html=site_navigation($html);
    if(strpos($html,'id="dashboard"')!==false && strpos($html,'id="eng-course-panel"')===false){
        $scripts='<link rel="stylesheet" href="'.esc_url(plugins_url('at/panel-course.css?ver=9131',__FILE__)).'"><script defer id="eng-course-panel" data-url="'.esc_url(home_url('/?eng_v9=egitim')).'" src="'.esc_url(plugins_url('at/panel-course.js?ver=9131',__FILE__)).'"></script>';
        $html=str_replace('</head>',$scripts.'</head>',$html);
    }
    if(strpos($html,'id="eng-independent"')!==false)return $html;
    $box = '<details id="eng-independent" lang="tr"><summary>Diğer platformlar · Bağımsız kurulum</summary><p>Bu dosyalar yalnızca erişilebilirlik menüsünü kurar. Paneldeki site ayarları ve çerez yönetimi için yukarıdaki kurulum kodunu kullanın. Aynı sayfada tek yöntem seçin.</p><p><a class="button secondary" download href="@@dir@@Engellektuel-HTML.zip">↓ HTML indir</a></p><p><a class="button secondary" download href="@@dir@@Engellektuel-Magento.zip">↓ Magento indir</a></p><p><a class="button secondary" download href="@@dir@@Engellektuel-Shopify.zip">↓ Shopify indir</a></p><p><a class="button secondary" download href="@@dir@@Engellektuel-Wix.zip">↓ Wix indir</a></p><p><a class="button secondary" download href="@@dir@@Engellektuel-XenForo-1.0.1.zip">↓ XenForo indir</a></p></details>';
    $anchor='<p id="install-feedback"';
    return str_replace($anchor,str_replace('@@dir@@',esc_url(plugins_url('downloads/',__FILE__)), $box).$anchor,$html);
}

add_filter('engellektuel_account_html',__NAMESPACE__.'\independent_packages',5);
add_action('template_redirect',static function(){
    if (($_GET['engellektuel_widget_zip']??'') !== '1' || !in_array($_SERVER['REQUEST_METHOD']??'',['GET','HEAD'],true))return;
    $path=__DIR__.'/member/account/engellektuel-wordpress.zip';
    if(!is_readable($path))return;
    status_header(200);
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="engellektuel-wordpress.zip"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-cache');
    if($_SERVER['REQUEST_METHOD']==='GET')readfile($path);
    exit;
},-105);
