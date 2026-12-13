<?php
namespace EngV94;
defined('ABSPATH') || exit;
function independent_packages($html){
    $html=site_navigation($html);
    if(strpos($html,'id="dashboard"')!==false && strpos($html,'id="eng-course-panel"')===false){
        $scripts='<link rel="stylesheet" href="'.esc_url(plugins_url('at/panel-course.css?ver=9131',__FILE__)).'"><script defer id="eng-course-panel" data-url="'.esc_url(home_url('/?eng_v9=egitim')).'" src="'.esc_url(plugins_url('at/panel-course.js?ver=9131',__FILE__)).'"></script>';
        $html=str_replace('</head>',$scripts.'</head>',$html);
    }
    if (strpos($html,'id="eng-platform-options"') !== false || strpos($html,'id="member-form"') === false) return $html;
    $spanish = '<script defer src="'.esc_url(plugins_url('at/panel-es.js?v=9164', __FILE__)).'"></script>';
    $html = preg_replace_callback('~<script\b[^>]*\bsrc="[^"]*/panel\.js(?:[?][^"]*)?"[^>]*>~i', static function ($match) use ($spanish) {
        return $spanish.$match[0];
    }, $html, 1);
    $dir = plugins_url('downloads/', __FILE__);
    $words = file_get_contents(__DIR__.'/at/install-locales.json');
    $assets = '<link rel="stylesheet" href="'.esc_url(plugins_url('at/platforms.css?v=9164',__FILE__)).'">'
        . '<script defer id="eng-platform-options" data-words="'.esc_attr($words).'" data-downloads="'.esc_url($dir).'" src="'.esc_url(plugins_url('at/member-platforms.js?v=9164',__FILE__)).'"></script>';
    $html = str_replace('</body>', $assets.'</body>', $html);
    $anchor = '<p id="install-feedback"';
    return str_replace($anchor,'<details id="eng-independent"></details>'.$anchor,$html);
}

add_filter('engellektuel_account_html',__NAMESPACE__.'\independent_packages',5);
add_action('template_redirect',static function(){
    if (($_GET['engellektuel_widget_zip']??'') !== '1' || !in_array($_SERVER['REQUEST_METHOD']??'',['GET','HEAD'],true))return;
    $path=__DIR__.'/downloads/Engellektuel-WordPress-1.14.1.zip';
    if(!is_readable($path))return;
    status_header(200);
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="engellektuel-wordpress.zip"');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-cache');
    if($_SERVER['REQUEST_METHOD']==='GET')readfile($path);
    exit;
},-105);
