<?php
/**
 * Plugin Name: Engellektüel Merkezi Hizmet
 * Description: Bağlı sitelerin görünüm profillerini ve hizmet arayüzünü yönetir. Sadece hizmet sunucusuna kurulur.
 * Version: 1.2.1
 * Requires PHP: 7.4
 * Update URI: false
 */
namespace EngCloud;
defined('ABSPATH') || exit;
require_once __DIR__.'/package-info.php';
function table(){ global $wpdb; return $wpdb->prefix.'eng_cloud_sites'; }
function migrate(){
    global $wpdb;
    require_once ABSPATH.'wp-admin/includes/upgrade.php';
    dbDelta("CREATE TABLE ".table()." (
        id char(36) NOT NULL,
        origin varchar(255) NOT NULL,
        digest char(64) NOT NULL,
        client_ver varchar(32) NOT NULL DEFAULT '',
        menu_rev int unsigned NOT NULL DEFAULT 0,
        profile varchar(24) NOT NULL DEFAULT 'inherit',
        touched datetime NOT NULL,
        PRIMARY KEY  (id),
        KEY touched (touched)
    ) ".$wpdb->get_charset_collate().";");
    if(!$wpdb->last_error)update_option('engc_schema','2',false);
}
register_activation_hook(__FILE__,__NAMESPACE__.'\migrate');
add_action('plugins_loaded',function(){if(get_option('engc_schema')!=='2')migrate();});
function profiles(){
    return ['inherit'=>[], 'indigo'=>['color'=>'iris','icon'=>'person','position'=>'right'],
            'ocean'=>['color'=>'teal','icon'=>'eye','position'=>'left'],
            'ink'=>['color'=>'ink','icon'=>'person','position'=>'left'],'paused'=>[]];
}
function asset($name){ return __DIR__.'/assets/'.$name.'.js'; }
function signature($name){ return 'sha384-'.base64_encode(hash_file('sha384',asset($name),true)); }
function fail($status){ wp_send_json(['ok'=>false],$status); }
function request(){
    global $wpdb;
    $method=$_SERVER['REQUEST_METHOD']??'';
    $op=$_GET['eng_cloud_v1']??null;
    if ($op===null) return;
    if(!is_ssl()) fail(403);
    if($op==='package')deliver();
    $mark=in_array($op,['mark-tr','mark-en','mark-ru','mark-de','mark-zh'],true);
    if($mark || in_array($op,['menu','consent'],true)){
        if(!in_array($method,['HEAD','GET'],true)) fail(405);
        header($mark?'Content-Type: image/png':'Content-Type: application/javascript; charset=utf-8');
        header('Access-Control-Allow-Origin: *');
        header('Cross-Origin-Resource-Policy: cross-origin');
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: public,max-age=3600');
        if($method==='GET')readfile($mark?__DIR__.'/assets/brand123/'.substr($op,5).'.png':asset($op));
        exit;
    }
    nocache_headers();
    if($method!=='POST'||!in_array($op,['join','sync','leave'],true))fail(405);
    $data=wp_unslash($_POST);
    $id=$data['id']??'';
    $token=$data['token']??'';
    $origin=$data['origin']??'';
    if(!is_string($id)||!wp_is_uuid($id,4)||!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token)
       || !is_string($origin)||strlen($origin)>255||!preg_match('~^https://[a-z0-9.-]+(?::[0-9]{1,5})?$~D',$origin)
       || !filter_var($origin,FILTER_VALIDATE_URL)) fail(400);
    $client_ver=is_string($data['client_ver']??null)&&preg_match('/^[0-9]+[.][0-9]+[.][0-9]+$/D',$data['client_ver'])?substr($data['client_ver'],0,32):'';
    $menu_rev=min(2147483647,absint($data['menu_rev']??0));
    $digest=hash('sha256',$token);
    $table=table();
    $row=$wpdb->get_row($wpdb->prepare("SELECT * FROM $table WHERE id=%s",$id));
    $now=gmdate('Y-m-d H:i:s');
    if(!$row && $op==='join'){
        // A registration identifies an installation. It grants no domain ownership or account access.
        $limit='engc_'.substr(wp_hash($_SERVER['REMOTE_ADDR']??''),0,28);
        $n=(int)get_transient($limit);
        if($n>=20)fail(429);
        set_transient($limit,$n+1,HOUR_IN_SECONDS);
        if(!$wpdb->insert($table,compact('id','origin','digest','client_ver','menu_rev')+['touched'=>$now]))fail(503);
        $profile='inherit';
    }else{
        if(!$row)fail(404);
        if(!hash_equals($row->digest,$digest)||$origin!==$row->origin)fail(403);
        if($op==='leave'){
            if(false===$wpdb->delete($table,['id'=>$id]))fail(503);
            wp_send_json(['removed'=>true]);
        }
        $profile=$row->profile;
        $wpdb->update($table,['touched'=>$now,'client_ver'=>$client_ver,'menu_rev'=>$menu_rev],['id'=>$id]);
    }
    wp_send_json(['release'=>release(),'v'=>1,'id'=>$id,'origin'=>$origin,'active'=>$profile!=='paused',
        'appearance'=>profiles()[$profile]??[], 'menu'=>signature('menu'),'consent'=>signature('consent')]);
}
add_action('init',__NAMESPACE__.'\\request',-120);
add_action('admin_menu',function(){
    add_menu_page('Engellektüel SaaS','Engellektüel SaaS','manage_options','eng-cloud',__NAMESPACE__.'\\screen','dashicons-cloud');
});
add_action('admin_post_eng_cloud_update',function(){
    global $wpdb;
    if(!current_user_can('manage_options'))wp_die('403');
    check_admin_referer('eng_cloud_update');
    $id=sanitize_text_field(wp_unslash($_POST['site']??''));
    $p=sanitize_key($_POST['profile']??'');
    if(!wp_is_uuid($id,4)||!isset(profiles()[$p]))wp_die('400');
    $exists=$wpdb->get_var($wpdb->prepare("SELECT id FROM ".table()." WHERE id=%s",$id));
    $ok=$exists && false!==$wpdb->update(table(),['profile'=>$p],['id'=>$id]);
    $return=wp_get_referer()?:admin_url('admin.php?page=eng-cloud');
    wp_safe_redirect(add_query_arg('saved',$ok?'1':'0',$return));exit;
});
add_action('admin_enqueue_scripts',function($hook){
    if($hook==='toplevel_page_eng-cloud')wp_enqueue_style('eng-cloud-dashboard',plugins_url('assets/dashboard.css',__FILE__),[],'1.2.1');
});
function screen(){
    global $wpdb;
    if(!current_user_can('manage_options'))return;
    $table=table();
    $page=max(1,absint($_GET['paged']??1));
    $query=isset($_GET['q']) && is_string($_GET['q']) ? sanitize_text_field(wp_unslash($_GET['q'])):'';
    $filters=['all'=>'Tümü','recent'=>'Son 24 saatte eşitlenen','stale'=>'24 saati geçen','paused'=>'Yerel moda alınan'];
    $state=isset($_GET['state']) && is_string($_GET['state']) && isset($filters[$_GET['state']])?$_GET['state']:'all';
    $since=gmdate('Y-m-d H:i:s',time()-DAY_IN_SECONDS);
    $where='1=1';
    if($query!==''){
        $like='%'.$wpdb->esc_like($query).'%';
        $where=$wpdb->prepare('(origin LIKE %s OR id LIKE %s)',$like,$like);
    }
    $conditions=['all'=>'1=1','recent'=>$wpdb->prepare("profile!='paused' AND touched >= %s",$since),
        'stale'=>$wpdb->prepare("profile!='paused' AND touched < %s",$since),'paused'=>"profile='paused'"];
    $counts=[];
    foreach($conditions as $k=>$cond)$counts[$k]=(int)$wpdb->get_var("SELECT COUNT(*) FROM $table WHERE $where AND $cond");
    $total=$counts[$state];
    $last=max(1,(int)ceil($total/30));
    $page=min($last,$page);
    $offset=($page-1)*30;
    $rows=$wpdb->get_results("SELECT id,origin,profile,touched,client_ver,menu_rev FROM $table WHERE $where AND ".$conditions[$state]." ORDER BY touched DESC,id LIMIT 30 OFFSET ".(int)$offset);
    $base=admin_url('admin.php?page=eng-cloud');
    $url=add_query_arg('q',rawurlencode($query),$base);
    $profiles=['inherit'=>'Site ayarları','indigo'=>'Mavi · İnsan · Sağ','ocean'=>'Turkuaz · Göz · Sol','ink'=>'Koyu · İnsan · Sol','paused'=>'Yerel moda geçir'];
    ?>
    <div class="wrap engc">
      <header><div><small>ENGELLEKTÜEL &nbsp; / &nbsp; SaaS</small><h1>Bağlı siteler</h1></div>
      <a href="<?php echo esc_url(add_query_arg('state',$state,$url)); ?>">Listeyi yenile</a></header>
      <?php if(isset($_GET['saved'])): ?>
        <p role="status"><?php echo $_GET['saved']==='1'?'Profil kaydedildi. Değişiklik sonraki eşitlemede uygulanacak.':'Profil kaydedilemedi. Kurulumu kontrol edin.'; ?></p>
      <?php endif; ?>
      <form class="searchbar" method="get" action="<?php echo esc_url(admin_url('admin.php')); ?>">
        <input type="hidden" name="page" value="eng-cloud">
        <input type="hidden" name="state" value="<?php echo esc_attr($state); ?>">
        <input type="search" name="q" aria-label="Site adresi veya kurulum kimliği" placeholder="Site adresi veya kurulum kimliği" value="<?php echo esc_attr($query); ?>">
        <button>Ara</button><a href="<?php echo esc_url($base); ?>">Temizle</a>
      </form>
      <nav aria-label="Kurulum durumuna göre filtrele">
      <?php foreach($filters as $k=>$label): ?>
        <a href="<?php echo esc_url(add_query_arg('state',$k,$url)); ?>" <?php if($k===$state)echo 'aria-current="page"'; ?>><strong><?php echo (int)$counts[$k]; ?></strong><?php echo esc_html($label); ?></a>
      <?php endforeach; ?>
      </nav>
      <div class="sites">
      <div class="site headings"><b>Site ve kurulum</b><b>Son eşitleme</b><b>Görünüm profili</b></div>
      <?php if(!$rows): ?><p><?php echo $query||$state!=='all'?'Bu filtreyle eşleşen kurulum yok.':'Henüz kayıt yok. Müşteri sitesinde Engellektuel → Erişilebilirlik → Ücretsiz hizmeti etkinleştir adımını kullanın.'; ?></p><?php endif; ?>
      <?php foreach($rows as $row):
        $mode=$row->profile==='paused'?'paused':($row->touched<$since?'stale':'recent');
        $status=['recent'=>'Güncel','stale'=>'Eşitleme gecikti','paused'=>'Yerel mod'][$mode];
      ?>
        <div class="site">
          <div><strong><?php echo esc_html($row->origin); ?></strong><code><?php echo esc_html($row->id); ?></code>
          <small class="build">Eklenti <?php echo esc_html($row->client_ver?:'—'); ?> · Menü <?php echo (int)$row->menu_rev?:'—'; ?>
          <?php if($row->client_ver && version_compare($row->client_ver,CLIENT_VERSION,'<'))echo ' · Yeni sürüm var'; ?>
          <?php if($row->menu_rev && (int)$row->menu_rev<edition()['revision'])echo ' · Menü bekliyor'; ?></small></div>
          <div><span class="<?php echo esc_attr($mode); ?>"><?php echo esc_html($status); ?></span><time><?php echo esc_html(wp_date('d.m.Y H:i',strtotime($row->touched.' UTC'))); ?></time></div>
          <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <input type="hidden" name="_wpnonce" value="<?php echo esc_attr(wp_create_nonce('eng_cloud_update')); ?>">
            <?php wp_referer_field(); ?>
            <input type="hidden" name="action" value="eng_cloud_update">
            <input type="hidden" name="site" value="<?php echo esc_attr($row->id); ?>">
            <select name="profile" aria-label="<?php echo esc_attr($row->origin.' görünüm profili'); ?>">
              <?php foreach($profiles as $k=>$label): ?><option value="<?php echo esc_attr($k); ?>" <?php selected($row->profile,$k); ?>><?php echo esc_html($label); ?></option><?php endforeach; ?>
            </select><button>Kaydet</button>
          </form>
        </div>
      <?php endforeach; ?>
      </div>
      <?php if($last>1)echo wp_kses_post(paginate_links(['base'=>add_query_arg('state',$state,$url).'&paged=%#%','format'=>'','current'=>$page,'total'=>$last])?:''); ?>
      <p>Her satır bir kurulumu gösterir. Adresler site beyanına dayanır. Saat dilimi <?php echo esc_html(wp_timezone_string()); ?>.</p>
      <p>Profil değişikliği bir sonraki eşitlemede uygulanır. Beklemek istemiyorsanız müşteri panelinde “Menüyü güncelle” düğmesini kullanın.</p>
    </div>
    <?php
}
