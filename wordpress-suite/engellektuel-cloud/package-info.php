<?php
namespace EngCloud;
defined('ABSPATH') || exit;
const CLIENT_VERSION='1.14.0';
function labels(){
    return ['title'=>'Erişilebilirlik menüsü','reset'=>'Seçimleri temizle','increase'=>'Artır','decrease'=>'Azalt','navMore'=>'Daha fazla göster','guideLink'=>'Kullanım kılavuzu','profileTitle'=>'Profil seçimi','tabNavigate'=>'Sayfa gezgini'];
}
function edition(){
    return get_option('eng_cloud_menu_edition',['revision'=>1,'labels'=>labels()]);
}
function client_zip(){return __DIR__.'/package/engellektuel.zip';}
function release(){
    $e=edition();
    return ['revision'=>$e['revision'],'labels'=>$e['labels'],'version'=>CLIENT_VERSION,
        'sha256'=>is_readable(client_zip())?hash_file('sha256',client_zip()):''];
}
function deliver(){
    if(!in_array($_SERVER['REQUEST_METHOD']??'',['GET','HEAD'],true))fail(405);
    if(!is_readable(client_zip()))fail(503);
    nocache_headers();
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="Engellektuel-WordPress-'.CLIENT_VERSION.'.zip"');
    header('X-Content-Type-Options: nosniff');
    if($_SERVER['REQUEST_METHOD']==='GET')readfile(client_zip());
    exit;
}
