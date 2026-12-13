<?php
namespace EngV94\Contact;
defined('ABSPATH') || exit;
const KEY='eng_v9_contact_content';
const PAGE='engellektuel-contact';
const LANGS=['tr'=>'Türkçe','en'=>'English','de'=>'Deutsch','fr'=>'Français','es'=>'Español','ru'=>'Русский','az'=>'Azərbaycanca','tk'=>'Türkmençe','el'=>'Ελληνικά','ar'=>'العربية','fa'=>'فارسی','zh'=>'简体中文'];
const SOCIAL=['linkedin'=>'LinkedIn','instagram'=>'Instagram','youtube'=>'YouTube','x'=>'X','whatsapp'=>'WhatsApp'];
function source(){
 static $data;
 if(!$data)$data=json_decode(file_get_contents(__DIR__.'/contact-data.json'),true);
 return $data;
}
function blank(){
 return ['name'=>'','photo'=>'','visible'=>false,'links'=>array_fill_keys(array_keys(SOCIAL),''),'texts'=>array_fill_keys(array_keys(LANGS),['role'=>'','bio'=>''])];
}
function read(){
 $saved=get_option(KEY);
 if(is_array($saved))return $saved;
 $s=source();
 return ['email'=>'destek@engellektuel.com','texts'=>$s['texts'],'people'=>[
  ['name'=>'__CONTACT_NAME__','photo'=>'default','visible'=>true,'links'=>$s['links'],'texts'=>$s['bio']],blank()
 ]];
}
function image_url($photo){
 if($photo==='default')return plugins_url('assets/aykan-inal.webp',__FILE__);
 return $photo?wp_get_attachment_image_url((int)$photo,'medium'):'';
}
function render_page($html,$lang){
 $s=read();$t=$s['texts'][$lang];$icons=source()['icons'];$cards=[];
 foreach($s['people'] as $p){
  if(!$p['visible']||$p['name']==='')continue;
  $name=esc_html($p['name']);$copy=$p['texts'][$lang];$photo=image_url($p['photo']);
  $card='<article>'.($photo?'<img class="face" width="146" height="146" src="'.esc_url($photo).'" alt="">':'<div class="face placeholder" aria-hidden="true">'.esc_html(wp_html_excerpt($p['name'],1)).'</div>');
  $card.='<h2 dir="auto">'.$name.'</h2>';
  if($copy['role']!=='')$card.='<p class="role961" dir="auto">'.esc_html($copy['role']).'</p>';
  $links='';
  foreach(SOCIAL as $key=>$label){
   $url=esc_url($p['links'][$key],['https','http']);if(!$url)continue;
   $desc=esc_attr($label.' · '.$p['name']);
   $links.='<a'.($key==='whatsapp'?' class="wa961"':'').' href="'.$url.'" aria-label="'.$desc.'" title="'.$desc.'" target="_blank" rel="noopener noreferrer">'.$icons[$key].'</a>';
  }
  if($links)$card.='<div class="net">'.$links.'</div>';
  if($copy['bio']!=='')$card.='<h3>'.esc_html($t['about']).'</h3><p dir="auto" class="bio">'.esc_html($copy['bio']).'</p>';
  $cards[]=$card.'</article>';
 }
 $body='<main id="people" tabindex="-1"><h1>'.esc_html($t['title']).'</h1><p>'.nl2br(esc_html($t['intro'])).'</p>';
 if($cards)$body.='<div class="team'.(count($cards)===1?' one':'').'">'.implode('',$cards).'</div>';
 if($s['email']!=='')$body.='<a class="mail" dir="ltr" href="mailto:'.esc_attr($s['email']).'">'.$icons['mail'].'<span>'.esc_html($s['email']).'</span></a>';
 return strtr($html,['<!--eng-contact-content-->'=>$body.'</main>','@@ctitle@@'=>esc_html($t['title'].' | Engellektüel'),'@@cdesc@@'=>esc_attr($t['intro'])]);
}
function textval($value,$multi=false){
 if(!is_string($value))return '';
 return $multi?sanitize_textarea_field($value):sanitize_text_field($value);
}
function clean($in){
 $err=static function($msg){return new \WP_Error('contact_invalid',$msg);};
 if(!is_array($in)||empty($in['complete'])||!is_array($in['people']??null))return $err('Form eksik geldi. Kayıtlar değişmedi. Sayfayı yenileyip tekrar deneyin.');
 $s=['email'=>textval($in['email']??''),'people'=>[]];
 if($s['email']!==''&&!is_email($s['email']))return $err('Geçerli bir iletişim e-postası girin.');
 foreach(LANGS as $l=>$label){
  foreach(['title','intro','about'] as $field){
   $v=textval($in['texts'][$l][$field]??'',$field==='intro');
   if($field!=='intro'&&$v==='')return $err($label.' için sayfa ve biyografi başlıklarını doldurun.');
   $s['texts'][$l][$field]=$v;
  }
 }
 foreach($in['people'] as $i=>$row){
  if(!is_array($row))return $err('Kişi bilgileri eksik.');
  $p=blank();$p['name']=textval($row['name']??'');$p['visible']=!empty($row['visible']);
  $number=count($s['people'])+1;
  if($p['visible']&&$p['name']==='')return $err($number.'. kişiyi göstermek için ad soyad girin.');
  $photo=textval($row['photo']??'');
  if($photo!==''&&$photo!=='default'&&(!ctype_digit($photo)||!wp_attachment_is_image((int)$photo)||!current_user_can('read_post',(int)$photo)))return $err($number.'. kişi için ortam kütüphanesinden bir görsel seçin.');
  $p['photo']=$photo;
  foreach(SOCIAL as $k=>$label){
   $url=textval($row['links'][$k]??'');
   if($url==='')continue;
   if(!preg_match('~^https?://~i',$url)||!wp_parse_url($url,PHP_URL_HOST)||!esc_url_raw($url,['https','http']))return $err($number.'. kişi için '.$label.' adresini https:// ile girin.');
   $p['links'][$k]=esc_url_raw($url,['https','http']);
  }
  foreach(LANGS as $l=>$label){
   $p['texts'][$l]=['role'=>textval($row['texts'][$l]['role']??''),'bio'=>textval($row['texts'][$l]['bio']??'',true)];
  }
  $s['people'][]=$p;
 }
 return $s;
}
function admin_url_page(){return admin_url('edit.php?post_type=page&page='.PAGE);}
add_action('admin_menu',static function(){
 $hook=add_pages_page('Engellektüel İletişim','Engellektüel İletişim','manage_options',PAGE,__NAMESPACE__.'\\editor');
 add_action('load-'.$hook,static function(){
  wp_enqueue_media();
  wp_enqueue_style('eng-contact',plugins_url('at/contact.css',__FILE__),[],'9.14.0');
  wp_enqueue_script('eng-contact',plugins_url('at/contact.js',__FILE__),['media-editor'],'9.14.0',true);
 });
});
add_action('admin_post_eng_contact_save',static function(){
 if(!current_user_can('manage_options'))wp_die('Bu sayfayı düzenleme yetkiniz yok.','',['response'=>403]);
 check_admin_referer('eng_contact_save');
 $s=clean(wp_unslash($_POST['contact']??[]));
 if(is_wp_error($s))wp_die(esc_html($s->get_error_message()),'Kaydedilemedi',['back_link'=>true,'response'=>400]);
 if(!update_option(KEY,$s,false)&&get_option(KEY)!==$s)wp_die('Kaydetme başarısız. Lütfen yeniden deneyin.');
 $l=textval($_POST['editing_lang']??'tr');
 wp_safe_redirect(add_query_arg(['saved'=>1,'dil'=>isset(LANGS[$l])?$l:'tr'],admin_url_page()));exit;
});
function field($key,$label,$value,$type='text'){
 echo '<label class="ec-field"><span>'.esc_html($label).'</span>';
 if($type==='textarea')echo '<textarea rows="4" dir="auto" name="contact'.esc_attr($key).'">'.esc_textarea($value).'</textarea>';
 else echo '<input dir="auto" type="'.esc_attr($type).'" name="contact'.esc_attr($key).'" value="'.esc_attr($value).'">';
 echo '</label>';
}
function translated($prefix,$texts,$page=false){
 foreach(LANGS as $l=>$label){
  echo '<div data-copy="'.esc_attr($l).'"><b class="ec-language">'.esc_html($label).'</b>';
  $k=$prefix.'[texts]['.$l.']';$v=$texts[$l];
  if($page){
   field($k.'[title]','Sayfa başlığı',$v['title']);
   field($k.'[intro]','Açıklama',$v['intro'],'textarea');
   field($k.'[about]','Biyografi başlığı',$v['about']);
  }else{
   field($k.'[role]','Unvan',$v['role']);
   field($k.'[bio]','Biyografi',$v['bio'],'textarea');
  }
  echo '</div>';
 }
}
function person($i,$p){
 $prefix='[people]['.$i.']';$photo=image_url($p['photo']);
 echo '<section class="ec-person"><h2 tabindex="-1"><span>'.esc_html(is_int($i)?$i+1:'').'</span>. kişi</h2>';
 echo '<label class="ec-check"><input type="checkbox" value="1" name="contact'.esc_attr($prefix).'[visible]" '.checked($p['visible'],true,false).'> Bu kişiyi sayfada göster</label>';
 echo '<div class="ec-photo"><img alt="" '.($photo?'src="'.esc_url($photo).'"':'hidden').'><input type="hidden" name="contact'.esc_attr($prefix).'[photo]" value="'.esc_attr($p['photo']).'"><button type="button" class="button ec-select">Fotoğraf seç</button> <button type="button" class="button-link ec-clear">Kaldır</button></div>';
 field($prefix.'[name]','Ad soyad',$p['name']);
 translated($prefix,$p['texts']);
 echo '<details><summary>Sosyal medya ve WhatsApp</summary><p>Bağlantıyı https:// ile girin. Boş bıraktığınız simge gösterilmez.</p>';
 foreach(SOCIAL as $k=>$label)field($prefix.'[links]['.$k.']',$label,$p['links'][$k],'url');
 echo '</details><div class="ec-controls"><button type="button" class="button ec-up">Öne al</button><button type="button" class="button ec-down">Arkaya al</button><button type="button" class="button-link-delete ec-remove">Kişiyi sil</button></div></section>';
}
function editor(){
 if(!current_user_can('manage_options'))return;
 $s=read();$l=textval($_GET['dil']??'tr');if(!isset(LANGS[$l]))$l='tr';
 echo '<div class="wrap" id="ec-admin"><h1>Engellektüel İletişim</h1>';
 if(isset($_GET['saved']))echo '<div role="status" class="notice notice-success"><p>İletişim sayfası kaydedildi.</p></div>';
 echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'"><input type="hidden" name="action" value="eng_contact_save">';
 wp_nonce_field('eng_contact_save');
 echo '<div class="ec-bar"><label>Düzenleme dili <select name="editing_lang" id="ec-lang">';
 foreach(LANGS as $k=>$label)echo '<option value="'.esc_attr($k).'" '.selected($l,$k,false).'>'.esc_html($label).'</option>';
 echo '</select></label><a id="ec-open" href="'.esc_url(home_url('/?eng_v9=iletisim&dil='.$l)).'" target="_blank" rel="noopener">Yayımlanan sayfayı aç ↗</a><button class="button button-primary" type="submit">Değişiklikleri kaydet</button></div>';
 echo '<p>Dili değiştirerek metinleri ayrı ayrı düzenleyebilirsiniz. Ad, fotoğraf, bağlantılar, e-posta ve görünürlük tüm diller için ortaktır. Değişiklikler kaydettiğinizde yayımlanır.</p>';
 echo '<section><h2>Sayfa içeriği</h2>';
 translated('',$s['texts'],true);
 field('[email]','İletişim e-postası',$s['email'],'email');
 echo '</section><div id="ec-people">';
 foreach($s['people'] as $i=>$p)person($i,$p);
 echo '</div><button type="button" class="button" id="ec-add">+ Kişi ekle</button><template id="ec-template">';
 person('NEW',blank());
 echo '</template><input type="hidden" name="contact[complete]" value="1">';
 submit_button('Değişiklikleri kaydet');
 echo '</form></div>';
}
