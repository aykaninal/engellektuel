<?php
defined('ABSPATH') || exit;
const EDUG_PLUGIN_FILE='erisim-dugmesi/erisim-dugmesi.php';
function edug_apply_release($state,$release){
    $prev=$state['release']['revision']??0;
    unset($state['release']);
    if(!is_array($release)||!is_string($release['version']??null)||!preg_match('/^\d+\.\d+\.\d+$/D',$release['version'])
        || !is_string($release['sha256']??null)||!preg_match('/^[a-f0-9]{64}$/D',$release['sha256'])
        || !is_int($release['revision']??null)||$release['revision']<1)return $state;
    $labels=[];
    foreach(['title','reset','increase','decrease','navMore','guideLink','profileTitle','tabNavigate'] as $k){
        $v=$release['labels'][$k]??null;
        if(is_string($v)&&strlen($v)<=180)$labels[$k]=sanitize_text_field($v);
    }
    if($prev && $prev!==$release['revision'])$state['menu_changed']=time();
    $state['release']=['version'=>$release['version'],'sha256'=>$release['sha256'],'revision'=>$release['revision'],'labels'=>$labels];
    return $state;
}
function edug_current_release(){
    $s=get_option('edug_cloud_v1');
    if(empty($s['release'])||$s['origin']!==edug_hosted_origin(home_url('/'))||$s['time']<time()-DAY_IN_SECONDS)return false;
    return $s['release'];
}
function edug_update_offer(){
    $release=edug_current_release();
    if(!$release || version_compare($release['version'],EDUG_VERSION,'<='))return false;
    return ['id'=>'https://engellektuel.com/erisim-dugmesi/','slug'=>'erisim-dugmesi','plugin'=>EDUG_PLUGIN_FILE,
        'version'=>$release['version'],'new_version'=>$release['version'],'url'=>'https://engellektuel.com/',
        'package'=>edug_cloud_url('package').'&v='.$release['version'],'requires'=>'6.2','requires_php'=>'7.4'];
}
add_filter('update_plugins_engellektuel.com',function($offer,$headers,$file){
    return $file===EDUG_PLUGIN_FILE?edug_update_offer():$offer;
},10,3);
add_filter('site_transient_update_plugins',function($updates){
    $offer=edug_update_offer();
    if(!$offer && !is_object($updates))return $updates;
    if(!is_object($updates))$updates=(object)['response'=>[]];
    if($offer){
        $updates->response[EDUG_PLUGIN_FILE]=(object)$offer;
        unset($updates->no_update[EDUG_PLUGIN_FILE]);
    }elseif(isset($updates->response[EDUG_PLUGIN_FILE])){
        unset($updates->response[EDUG_PLUGIN_FILE]);
    }
    return $updates;
});
add_filter('upgrader_pre_download',function($reply,$url,$upgrader,$extra){
    if(($extra['plugin']??'')!==EDUG_PLUGIN_FILE||($extra['action']??'')!=='update')return $reply;
    $offer=edug_update_offer();
    $release=edug_current_release();
    $error=new WP_Error('edug_verify','Paket doğrulanamadı. Güncellemeleri tekrar kontrol edin.');
    if(!$offer||!$release||$url!==$offer['package'])return $error;
    $file=wp_tempnam('engellektuel.zip');
    if(!$file)return $error;
    $http=wp_safe_remote_get($url,['timeout'=>60,'redirection'=>0,'sslverify'=>true,'stream'=>true,'filename'=>$file,'limit_response_size'=>20*MB_IN_BYTES]);
    if(is_wp_error($http)||wp_remote_retrieve_response_code($http)!==200||!is_file($file)||!hash_equals($release['sha256'],hash_file('sha256',$file))){
        wp_delete_file($file);
        return $error;
    }
    return $file;
},99,4);
function edug_update_card(){
    if(!current_user_can('update_plugins'))return;
    $tr=substr(strtolower(get_user_locale()),0,2)==='tr';
    $s=get_option('edug_cloud_v1');
    $release=edug_current_release();
    $offer=edug_update_offer();
    echo '<section class="ed-box"><h2>'.esc_html($tr?'Güncellemeler':'Updates').'</h2>';
    echo '<p>'.esc_html(($tr?'Kurulu eklenti · ':'Installed plugin · ').EDUG_VERSION).'</p>';
    if(!$s)echo '<p>'.esc_html($tr?'Sürüm bildirimleri için bulut hizmetini etkinleştirin.':'Enable the cloud service for version notifications.').'</p>';
    elseif(!$release||get_option('edug_cloud_issue'))echo '<p role="status">'.esc_html($tr?'Son sürüm doğrulanamadı. Bağlantıyı ve merkez sürümünü kontrol edin.':'Latest version unconfirmed. Check the service connection and version.').'</p>';
    elseif(!$offer)echo '<p role="status">'.esc_html($tr?'Eklentiniz güncel.':'Plugin is up to date.').'</p>';
    if($release)echo '<p>'.esc_html(($tr?'Merkezdeki eklenti · ':'Published plugin · ').$release['version'].($tr?' ｜ Menü · ':' ｜ Menu · ').$release['revision']).'</p>';
    if($release && ($s['menu_changed']??0)>time()-DAY_IN_SECONDS)echo '<p role="status">'.esc_html($tr?'Yeni menü metinleri alındı.':'New menu labels received.').'</p>';
    if($offer){
        $url=wp_nonce_url(self_admin_url('update.php?action=upgrade-plugin&plugin='.rawurlencode(EDUG_PLUGIN_FILE)),'upgrade-plugin_'.EDUG_PLUGIN_FILE);
        echo '<p role="status"><strong>'.esc_html(($tr?'Yeni sürüm hazır · ':'Update available · ').$offer['version']).'</strong> <a class="button button-primary" href="'.esc_url($url).'">'.esc_html($tr?'Güncelle':'Update').'</a></p>';
    }
    if($s){
        echo '<form action="'.esc_url(admin_url('admin-post.php')).'" method="post"><input type="hidden" name="action" value="edug_cloud"><input type="hidden" name="_wpnonce" value="'.esc_attr(wp_create_nonce('edug_cloud')).'"><button class="button" name="op" value="sync">'.esc_html($tr?'Güncellemeleri kontrol et':'Check for updates').'</button></form>';
    }
    echo '</section>';
}
