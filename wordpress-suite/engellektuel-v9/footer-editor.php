<?php
namespace EngV94\Footer;
defined('ABSPATH') || exit;
use const EngV94\Contact\LANGS;
use const EngV94\Contact\SOCIAL;
const PAGE='engellektuel-footer';
const KEY='eng_footer_915';
const PAGES=['about'=>'Hakkımda','cookies'=>'Çerez Politikası','privacy'=>'Gizlilik Politikası'];
const LABELS=['copyright'=>'Telif metni','privacy'=>'Gizlilik','cookies'=>'Çerez tercihleri','access'=>'Erişilebilirlik','about'=>'Tanıtım bağlantısı'];
function defaults(){
 static $d;
 if(!$d)$d=require __DIR__.'/footer-defaults.php';
 return $d;
}
function read(){
 $s=get_option(KEY,[]);
 if(!isset($s['social'])){
  foreach(\EngV94\Contact\source()['links'] as $k=>$url)$s['social'][$k]=['url'=>$url,'icon'=>0,'show'=>true];
 }
 return $s;
}
function lang(){
 $l=$_GET['dil']??'tr';
 return is_string($l)&&isset(LANGS[$l])?$l:'tr';
}
function managed($key){
 if(!isset(PAGES[$key]))return false;
 $live=read()['live'][$key]??[];
 return isset($live['tr'])||isset($live[lang()]);
}
function published($k){
 if(!isset(PAGES[$k]))return null;
 $all=read()['live'][$k]??[];
 $l=lang();
 if(isset($all[$l]))return $all[$l]+['lang'=>$l];
 if(isset($all['tr']))return $all['tr']+['lang'=>'tr'];
 if($k==='about')return defaults()['docs']['about']+['lang'=>'tr'];
 return null;
}
function article($doc,$k){
 $s='<article class="eng-copy" lang="'.esc_attr($doc['lang']).'" dir="'.(in_array($doc['lang'],['ar','fa'],true)?'rtl':'ltr').'">';
 if($k==='about')$s.='<img alt="__CONTACT_NAME__" class="eng-face" src="'.esc_url(plugins_url('assets/aykan-inal.webp',__FILE__)).'">';
 foreach(preg_split('/\R/u',$doc['body']) as $line){
  $line=trim($line);if($line==='')continue;
  $tag=strpos($line,'### ')===0?'h3':(strpos($line,'## ')===0?'h2':'p');
  $value=esc_html(preg_replace('/^#{2,3} /','',$line));
  $value=preg_replace_callback('/[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}/i',static function($m){return '<a href="mailto:'.esc_attr($m[0]).'">'.$m[0].'</a>';},$value);
  $s.='<'.$tag.'>'.$value.'</'.$tag.'>';
 }
 return $s.'</article>';
}
function public_config(){
 $s=read();$out=['texts'=>$s['texts']??[],'links'=>$s['links']??[],'social'=>[]];
 foreach(SOCIAL as $k=>$label){
  $a=$s['social'][$k];$out['social'][$k]=null;
  if($a['show']&&$a['url'])$out['social'][$k]=['url'=>$a['url'],'image'=>$a['icon']?wp_get_attachment_image_url($a['icon'],'thumbnail'):''];
 }
 return $out;
}
function admin_link($tab='footer',$l='tr'){
 return add_query_arg(['post_type'=>'page','page'=>PAGE,'tab'=>$tab,'dil'=>$l],admin_url('edit.php'));
}
function text($v,$multi=false){
 if(!is_string($v))return '';
 return $multi?sanitize_textarea_field($v):sanitize_text_field($v);
}
function url($v){
 $raw=trim(is_string($v)?$v:'');
 if($raw==='')return '';
 if(!preg_match('~^https?://~i',$raw)||!wp_parse_url($raw,PHP_URL_HOST)||wp_parse_url($raw,PHP_URL_USER)||!esc_url_raw($raw,['https','http']))return false;
 return esc_url_raw($raw,['https','http']);
}
function save($in,$tab,$l,$op){
 $err=static function($msg){return new \WP_Error('eng_footer',$msg);};
 if(!is_array($in)||empty($in['complete'])||!isset(LANGS[$l]))return $err('Eksik form. Sayfayı yenileyin.');
 $s=read();
 if($tab==='footer'){
  foreach(LABELS as $k=>$label){
   if(!isset($in['text'][$k]))return $err('Eksik metin alanı.');
   $s['texts'][$l][$k]=text($in['text'][$k]);
   if($k==='copyright')continue;
   $u=url($in['links'][$k]??'');
   if($u===false)return $err($label.' için geçerli bir web adresi girin.');
   $s['links'][$l][$k]=$u;
  }
  foreach(SOCIAL as $k=>$name){
   $r=$in['social'][$k]??null;
   if(!is_array($r)||!isset($r['url'],$r['icon']))return $err('Hesap bilgileri eksik.');
   $u=url($r['url']);$show=!empty($r['show']);
   if($u===false||($show&&!$u))return $err($name.' adresini kontrol edin veya simgeyi gizleyin.');
   $id=absint($r['icon']);
   if($id&&(!current_user_can('read_post',$id)||!wp_attachment_is_image($id)||!in_array(get_post_mime_type($id),['image/png','image/jpeg','image/webp'],true)))return $err('PNG, JPG veya WebP simgesi seçin.');
   $s['social'][$k]=['url'=>$u,'show'=>$show,'icon'=>$id];
  }
 }elseif(isset(PAGES[$tab])){
  if(!in_array($op,['draft','publish','restore'],true))return $err('Geçersiz işlem.');
  if($op==='restore'){
   unset($s['live'][$tab][$l]);
  }else{
   $doc=['title'=>text($in['title']??''),'body'=>text($in['body']??'',true)];
   if(!$doc['title']||!$doc['body'])return $err('Başlık ve metin boş bırakılamaz.');
   $s['draft'][$tab][$l]=$doc;
   if($op==='publish')$s['live'][$tab][$l]=$doc;
  }
 }else return $err('Geçersiz sayfa.');
 if(!update_option(KEY,$s,false)&&get_option(KEY)!==$s)return $err('Kaydedilemedi.');
 return true;
}
add_action('admin_post_eng_footer_save',static function(){
 if(!current_user_can('manage_options'))wp_die('Yetkiniz yok.','',['response'=>403]);
 $tab=sanitize_key($_POST['tab']??'');$l=sanitize_key($_POST['dil']??'');
 check_admin_referer('eng_footer_'.$tab.'_'.$l);
 $op=sanitize_key($_POST['op']??'draft');
 $result=save(wp_unslash($_POST['eng']??[]),$tab,$l,$op);
 if(is_wp_error($result))wp_die(esc_html($result->get_error_message()),'',['response'=>400,'back_link'=>true]);
 wp_safe_redirect(add_query_arg('saved',$op,admin_link($tab,$l)));exit;
});
add_action('admin_menu',static function(){
 $hook=add_pages_page('Alt Bilgi ve Sayfalar','Alt Bilgi ve Sayfalar','manage_options',PAGE,__NAMESPACE__.'\\editor');
 add_action('load-'.$hook,static function(){
  wp_enqueue_media();
  wp_enqueue_style('eng-footer-edit',plugins_url('at/footer-editor.css',__FILE__),[],'9.15.0');
  wp_enqueue_script('eng-footer-edit',plugins_url('at/footer-editor.js',__FILE__),['media-editor'],'9.15.0',true);
 });
});
add_filter('plugin_action_links_'.plugin_basename(__DIR__.'/engellektuel-v9.php'),static function($links){
 if(current_user_can('manage_options'))$links[]='<a href="'.esc_url(admin_link()).'">Alt Bilgi ve Sayfalar</a>';
 return $links;
});
function editor(){
 if(!current_user_can('manage_options'))wp_die('Yetkiniz yok.');
 $tabs=['footer'=>'Alt bilgi ve sosyal medya']+PAGES;
 $tab=is_string($_GET['tab']??null)&&isset($tabs[$_GET['tab']])?$_GET['tab']:'footer';
 $l=lang();$s=read();$d=defaults();
 $messages=['save'=>'Alt bilgi kaydedildi.','draft'=>'Taslak kaydedildi. Ziyaretçilerin gördüğü içerik değişmedi.','publish'=>'Sayfa yayımlandı.','restore'=>'Bu dil için önceki sayfa yönlendirmesine dönüldü.'];
 echo '<div class="wrap eng-edit"><h1>Alt Bilgi ve Sayfalar</h1>';
 $status=sanitize_key($_GET['saved']??'');
 if(isset($messages[$status]))echo '<div class="notice notice-success"><p>'.esc_html($messages[$status]).'</p></div>';
 echo '<nav class="nav-tab-wrapper">';
 foreach($tabs as $k=>$label)echo '<a class="nav-tab'.($k===$tab?' nav-tab-active" aria-current="page':'').'" href="'.esc_url(admin_link($k,$l)).'">'.esc_html($label).'</a>';
 echo '</nav><div class="ef-langs">';
 foreach(LANGS as $k=>$label)echo '<a lang="'.esc_attr($k).'" '.($k===$l?'aria-current="true" ':'').'href="'.esc_url(admin_link($tab,$k)).'">'.esc_html($label).'</a>';
 echo '</div><form id="ef-form" method="post" action="'.esc_url(admin_url('admin-post.php')).'">';
 wp_nonce_field('eng_footer_'.$tab.'_'.$l);
 echo '<input type="hidden" name="action" value="eng_footer_save"><input type="hidden" name="tab" value="'.esc_attr($tab).'"><input type="hidden" name="dil" value="'.esc_attr($l).'">';
 if($tab==='footer'){
  $t=$s['texts'][$l]??$d['texts'][$l];
  echo '<div class="ef-grid"><section><h2>Alt satır · '.esc_html(LANGS[$l]).'</h2><p>Metni boş bırakırsanız öğe gizlenir. Adresi boş bırakırsanız site bağlantısı kullanılır.</p>';
  foreach(LABELS as $k=>$label){
   echo '<label>'.esc_html($label).'<input dir="auto" data-label="'.esc_attr($k).'" name="eng[text]['.esc_attr($k).']" value="'.esc_attr($t[$k]).'"></label>';
   if($k!=='copyright')echo '<label class="ef-url">'.esc_html($label).' adresi<input type="url" placeholder="Otomatik" name="eng[links]['.esc_attr($k).']" value="'.esc_attr($s['links'][$l][$k]??'').'"></label>';
  }
  echo '</section><section><h2>Sosyal medya ve WhatsApp</h2><p>Hesaplar ve simgeler tüm dillerde ortaktır. İletişim sayfasındaki kişisel bağlantılar ayrı kalır.</p>';
  foreach(SOCIAL as $k=>$name){
   $row=$s['social'][$k];$prefix='eng[social]['.$k.']';
   echo '<fieldset data-network="'.esc_attr($k).'"><legend><label><input type="checkbox" name="'.$prefix.'[show]" value="1" '.checked($row['show'],true,false).'> '.esc_html($name).'</label></legend><input aria-label="'.esc_attr($name).' adresi" type="url" name="'.$prefix.'[url]" value="'.esc_attr($row['url']).'"><input type="hidden" name="'.$prefix.'[icon]" value="'.(int)$row['icon'].'"><button type="button" class="button choose">Simge seç</button> <button type="button" class="button reset">Varsayılan simge</button></fieldset>';
  }
  echo '</section></div><h2>Alt bilgi önizlemesi</h2><div class="ef-sample" dir="'.(in_array($l,['fa','ar'],true)?'rtl':'ltr').'"><div class="ef-icons">';
  foreach(SOCIAL as $k=>$name){
   $id=$s['social'][$k]['icon'];
   echo '<span data-preview="'.esc_attr($k).'" title="'.esc_attr($name).'">'.\EngV94\Contact\source()['icons'][$k].'<img alt="'.esc_attr($name).'" '.($id?'src="'.esc_url(wp_get_attachment_image_url($id,'thumbnail')).'"':'hidden').'></span>';
  }
  echo '</div><div data-out="about"></div><hr><div class="ef-bottom"><span data-out="copyright"></span><span data-out="links"></span></div></div><p><button class="button button-primary" name="op" value="save">Alt bilgiyi kaydet</button></p>';
 }else{
  $doc=$s['draft'][$tab][$l]??$s['live'][$tab][$l]??($l==='tr'?$d['docs'][$tab]:['title'=>'','body'=>'']);
  $live=isset($s['live'][$tab][$l]);
  echo '<section><h2>'.esc_html($tabs[$tab].' · '.LANGS[$l]).'</h2><p>'.($live?'Bu dilde yayımlanmış sürüm var.':'Bu dilde özel bir sürüm yayımlanmadı.').' <a href="'.esc_url(add_query_arg('dil',$l,\EngV94\route96($tab))).'" target="_blank" rel="noopener">Ziyaretçinin gördüğü sayfayı aç ↗</a></p>';
  if($tab!=='about')echo '<details open class="ef-note"><summary>Yayımdan önce kontrol edin · Yalnızca yönetici görür</summary><ul><li>Veri sorumlusunun başvuru adresini ve iletişim bilgilerini doğrulayın.</li><li>Üyelikte istenen doğum tarihi, cinsiyet ve telefonun gerekliliğini, eğitim istatistiklerinin hukuki dayanağını ve küçük grupların gizliliğini değerlendirin.</li><li>Hizmet sağlayıcıları, ülkeler, yurt dışı aktarım koşulları ve kayıtların saklama sürelerini metne ekleyin.</li><li>Canlı çerez envanterini ve kabul, ret ve geri alma işlemlerini kontrol edin. Bu taslak paket koduna dayanır.</li></ul></details>';
  echo '<p>Yayımla düğmesi bu sitenin Engellektüel bağlantılarını yeni metne yönlendirir. Mevcut WordPress sayfaları silinmez. Çevirisi bulunmayan metinlerde Türkçe sürüm kullanılır.</p><label>Sayfa başlığı<input name="eng[title]" dir="auto" value="'.esc_attr($doc['title']).'"></label><label>Sayfa metni<textarea name="eng[body]" rows="18" dir="auto">'.esc_textarea($doc['body']).'</textarea></label><p>Başlık için satıra ## ve bir boşluk, alt başlık için ### ve bir boşluk ekleyin.</p><details><summary>Metni önizle</summary><div id="ef-doc" dir="auto"></div></details><p><button class="button" name="op" value="draft">Taslağı kaydet</button> <button class="button button-primary" name="op" value="publish">Yayımla</button>';
  if($live)echo ' <button class="button" name="op" value="restore">Özel yayını kaldır</button>';
  echo '</p></section>';
 }
 echo '<input type="hidden" name="eng[complete]" value="1"></form></div>';
}
