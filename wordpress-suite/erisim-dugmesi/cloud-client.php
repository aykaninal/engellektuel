<?php
defined('ABSPATH') || exit;
function edug_cloud_url($op){
    $host=defined('ENGELLEKTUEL_USE_WWW') && ENGELLEKTUEL_USE_WWW ? 'www.engellektuel.com' : 'engellektuel.com';
    return 'https://'.$host.'/?eng_cloud_v1='.$op;
}
function edug_cloud_call($op,$state){
    $body=array_intersect_key($state,array_flip(['origin','id','token']));
    $body['client_ver']=EDUG_VERSION;
    $body['menu_rev']=$state['release']['revision']??0;
    $response=wp_remote_post(edug_cloud_url($op),['timeout'=>8,'redirection'=>0,'limit_response_size'=>4096,'body'=>$body,'sslverify'=>true,'cookies'=>[]]);
    if(is_wp_error($response)){
        if($op!=='leave')update_option('edug_cloud_issue',['time'=>time(),'code'=>0],false);
        return false;
    }
    $status=wp_remote_retrieve_response_code($response);
    $data=json_decode(wp_remote_retrieve_body($response),true);
    if($op==='leave') return $status===404 || ($status===200 && ($data['removed']??false)===true);
    if($status!==200 || !is_array($data) || ($data['v']??null)!==1 || ($data['id']??'')!==$state['id'] ||
        ($data['origin']??'')!==$state['origin'] || !is_bool($data['active']??null) || !is_array($data['appearance']??null)){
        update_option('edug_cloud_issue',['time'=>time(),'code'=>(int)$status],false);
        return false;
    }
    foreach(['menu','consent'] as $asset){
        if(!is_string($data[$asset]??null)||!preg_match('~^sha384-[A-Za-z0-9+/]{64}$~D',$data[$asset]))return false;
        $state[$asset]=$data[$asset];
    }
    $state['appearance']=[];
    foreach(['position','color','icon'] as $field){
        $value=$data['appearance'][$field]??'';
        if(is_string($value)&&isset(edug_choices()[$field][$value]))$state['appearance'][$field]=$value;
    }
    $state['active']=$data['active'];
    delete_option('edug_cloud_issue');
    $state['time']=time();
    return edug_apply_release($state,$data['release']??null);
}
function edug_cloud_sync(){
    $old=get_option('edug_cloud_v1');
    if(!$old||$old['origin']!==edug_hosted_origin(home_url('/')))return false;
    $next=edug_cloud_call('sync',$old);
    if(!$next||get_option('edug_cloud_v1')!==$old)return false;
    update_option('edug_cloud_v1',$next,false);
    return true;
}
add_action('edug_cloud_tick','edug_cloud_sync');
function edug_cloud_schedule(){
    if(get_option('edug_cloud_v1') && !wp_next_scheduled('edug_cloud_tick'))wp_schedule_event(time()+3600,'hourly','edug_cloud_tick');
}
add_action('admin_init','edug_cloud_schedule');
add_action('admin_post_edug_cloud',function(){
    if(!current_user_can('manage_options'))wp_die('403');
    check_admin_referer('edug_cloud');
    $op=sanitize_key($_POST['op']??'');
    $state=get_option('edug_cloud_v1');
    $notice='failed';
    $origin=edug_hosted_origin(home_url('/'));
    if($op==='join' && !$state && !edug_hosted_key() && !edug_consent_central_configured() && !edug_hosted_mismatched_origin()){
        if(strpos($origin,'https://')!==0)$notice='https';
        else{
            $new=edug_cloud_call('join',['id'=>wp_generate_uuid4(),'token'=>bin2hex(random_bytes(32)),'origin'=>$origin]);
            if($new && add_option('edug_cloud_v1',$new,'',false)){
                edug_cloud_schedule();
                $notice='ok';
            }
        }
    }elseif($op==='sync' && edug_cloud_sync())$notice='ok';
    elseif($op==='leave' && $state){
        delete_option('edug_cloud_v1');
        delete_option('edug_cloud_issue');
        wp_clear_scheduled_hook('edug_cloud_tick');
        $notice=$origin!==$state['origin']||edug_cloud_call('leave',$state)?'off':'offline';
    }
    wp_safe_redirect(add_query_arg(['page'=>'erisim-dugmesi','cloud'=>$notice],admin_url('admin.php')));
    exit;
});
function edug_cloud_active(){
    $s=get_option('edug_cloud_v1');
    return $s && $s['active'] && $s['time']>time()-DAY_IN_SECONDS && edug_hosted_matches_origin($s['origin']) && !edug_hosted_key() && !edug_consent_central_configured() ? $s : false;
}
function edug_cloud_controls(){
    if(edug_hosted_key()||edug_consent_central_configured()||edug_hosted_mismatched_origin())return;
    $s=get_option('edug_cloud_v1');
    $tr=substr(strtolower(get_user_locale()),0,2)==='tr';
    $notes=$tr?['failed'=>'Hizmet doğrulanamadı. HTTPS ve merkez kurulumunu kontrol edin.','https'=>'Hizmet için HTTPS gerekli.','off'=>'Yerel moda dönüldü.','offline'=>'Yerel moda dönüldü. Merkezdeki kayıt silinemedi.','ok'=>'Eşitleme tamamlandı.']:
        ['failed'=>'Service unavailable. Check HTTPS and server installation.','https'=>'HTTPS required.','off'=>'Local mode enabled.','offline'=>'Local mode enabled. Remote record could not be deleted.','ok'=>'Synced.'];
    $code=sanitize_key($_GET['cloud']??'');
    if(isset($notes[$code]))echo '<p role="status">'.esc_html($notes[$code]).'</p>';
    echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'" class="ed-box"><input type="hidden" name="action" value="edug_cloud">';
    wp_nonce_field('edug_cloud');
    $issue=get_option('edug_cloud_issue');
    if($issue){
        $msg=$issue['code']?'HTTP '.(int)$issue['code']:($tr?'Sunucudan yanıt alınamadı':'No server response');
        if($issue['code']===200)$msg=$tr?'Beklenmeyen sunucu yanıtı':'Unexpected response';
        echo '<p role="status">'.esc_html(($tr?'Son başarısız deneme · ':'Last failed attempt · ').wp_date('d.m.Y H:i',$issue['time']).' · '.$msg).'</p>';
    }
    if(!$s){
        echo '<p>'.esc_html($tr?'İsteğe bağlı bulut hizmeti site adresini, kurulum kimliğini ve sürüm bilgilerini Engellektuel.com’a gönderir. Ziyaretçiler logolu arayüzü merkezden yükler ve IP adresleri merkez tarafından görülebilir. Çerez tercihleri sitenizde kalır.':'Optional cloud service sends your site address, installation ID and versions to Engellektuel.com. Loading its branded interface exposes visitor IP addresses to the service. Consent records stay on your site.').'</p>';
        echo '<button class="button button-primary" name="op" value="join">'.esc_html($tr?'Ücretsiz hizmeti etkinleştir':'Enable free service').'</button>';
    }else{
        $mode=$tr?'Bulut etkin':'Cloud active';
        if(!edug_cloud_active()){
            if(!edug_hosted_matches_origin($s['origin']))$mode=$tr?'Yerel mod · Site adresi değişti':'Local · Site address changed';
            elseif(!$s['active'])$mode=$tr?'Yerel mod · Merkezden duraklatıldı':'Local · Paused by provider';
            else $mode=$tr?'Yerel mod · Son eşitlemenin üzerinden 24 saat geçti':'Local · Last sync over 24 hours ago';
        }
        $next=wp_next_scheduled('edug_cloud_tick');
        echo '<p><strong>'.esc_html($mode).'</strong></p>';
        echo '<p>'.esc_html(($tr?'Son başarılı eşitleme · ':'Last sync · ').wp_date('d.m.Y H:i',$s['time'])).'<br>';
        echo esc_html(($tr?'Planlanan eşitleme · ':'Scheduled sync · ').($next?wp_date('d.m.Y H:i',$next):'—')).'</p>';
        if(edug_cloud_active() && $s['appearance'])echo '<p>'.esc_html($tr?'Simge, renk ve konum merkezden yönetiliyor.':'Icon, color and position are managed centrally.').'</p>';
        echo '<button class="button" name="op" value="sync">'.esc_html($tr?'Menüyü güncelle':'Update menu').'</button> <button class="button" name="op" value="leave">'.esc_html($tr?'Yerel moda dön':'Disconnect').'</button>';
    }
    echo '</form>';
}
add_filter('script_loader_tag',function($tag,$handle){
    $type=['erisim-dugmesi'=>'menu','engellektuel-consent'=>'consent'][$handle]??'';
    if(!$type || !($s=edug_cloud_active()))return $tag;
    $html=new WP_HTML_Tag_Processor($tag);
    if(!$html->next_tag('SCRIPT')||!$html->get_attribute('src'))return $tag;
    $html->set_attribute('data-local-src',$html->get_attribute('src'));
    $html->set_attribute('src',plugins_url('assets/cloud.js',__FILE__).'?ver='.EDUG_VERSION.'&part='.$type);
    $html->set_attribute('data-service-url',edug_cloud_url($type).'&v='.substr(hash('sha256',$s[$type]),0,16));
    $html->set_attribute('data-service-integrity',$s[$type]);
    if($type==='menu' && !empty($s['release']['labels']))$html->set_attribute('data-eng-menu-labels',wp_json_encode($s['release']['labels'],JSON_UNESCAPED_UNICODE));
    if($type==='menu')foreach($s['appearance'] as $k=>$v)$html->set_attribute('data-'.$k,$v);
    return $html->get_updated_html();
},30,2);
