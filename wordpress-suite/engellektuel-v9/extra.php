<?php
namespace EngV94;
defined('ABSPATH')||exit;
function routes96(){
 return [
 'install'=>['kurulum','Kurulum','Üye panelinde Sitelerim bölümünden alan adınızı ekleyin. Kullanacağınız hizmetleri seçin. WordPress kullanıyorsanız eklentiyi yükleyip etkinleştirin. Diğer sitelerde kurulum kodunu sayfanın başına bir kez ekleyin. Aynı hizmet için iki yöntemi birlikte kullanmayın.'],
 'about'=>['hakkimizda','Hakkımızda','Engellektüel, ziyaretçilerin bir web sitesini kendi ihtiyaçlarına göre kullanabilmesi için geliştirildi. Erişilebilirlik menüsüyle yazıyı büyütebilir, kontrastı değiştirebilir ve başlıklara doğrudan ulaşabilirsiniz. Çerez yönetimiyle isteğe bağlı izinlerinizi belirleyebilirsiniz.'],
 'privacy'=>['gizlilik-politikasi','Gizlilik Politikası','Üyelik sırasında verdiğiniz iletişim bilgileri ve site adresiniz, hesabınızı yönetmek ve hizmeti sitenize bağlamak için kullanılır. Herkese açık yorumlarda kişisel bilgilerinizi paylaşmayın. Hesabınız veya verileriniz hakkında bilgi almak için iletişim sayfasından bize ulaşabilirsiniz.'],
 'cookies'=>['cerez-politikasi','Çerez Politikası','Zorunlu çerezler oturumun sürdürülmesi ve site işlevleri için kullanılır. Tarayıcınız site tercihlerinizi de saklayabilir. Çerez tercihleri menüsünden isteğe bağlı kategorileri kabul edebilir veya reddedebilirsiniz. Tarayıcıdan site verilerini temizlerseniz kayıtlı tercihleriniz silinebilir.'],
 'service-accessibility'=>['erisilebilirlik','Erişilebilirlik menüsü','Alt + U ile menüyü açın. Bir profil seçin veya yazı boyutu, satır aralığı ve renkleri ayrı ayrı ayarlayın. Sayfa gezgininden istediğiniz başlığa geçin.'],
 'service-cookies'=>['cerez-yonetimi','Çerez yönetimi','Çerez tercihlerinde Özelleştir seçeneğini açın. Kullanmak istediğiniz kategorileri seçip kaydedin. Tercihlerinizi değiştirmek için çerez ayarlarını tekrar açın.'],
 'service-both'=>['iki-hizmet-birlikte','İki hizmet birlikte','Üye panelinde sitenizi seçin. Hizmet seçimini İkisi birlikte olarak ayarlayın ve çerez politikanızın adresini kaydedin. Erişilebilirlik düğmesini ve çerez tercihlerini aynı kurulumla sunabilirsiniz.']
 ];
}
function route96($k){
 if(Footer\managed($k))return home_url('/?eng_v9='.routes96()[$k][0]);
 if($k==='blog')return home_url('/?eng_v9=blog');
 if($k==='privacy' && get_privacy_policy_url())return get_privacy_policy_url();
 $p=routes96()[$k];
 $names=[$p[0]];
 if($k==='install')$names[]='kurulum-rehberi';
 if($k==='service-cookies')$names[]='cerez-izinleri';
 if($k==='privacy')$names[]='privacy-policy';
 foreach($names as $name){
   $page=get_page_by_path($name,OBJECT,'page');
   if($page && $page->post_status==='publish' && $page->post_password==='' && $page->ID!=(int)get_option('page_on_front'))return get_permalink($page);
 }
 return home_url('/?eng_v9='.$p[0]);
}
function site_navigation($html){
 if(strpos($html,'id="eng-shared-nav"')!==false)return $html;
 $urls=['home'=>home_url('/')];
 foreach(['egitim','simulator','demo','iletisim','kullanim-kilavuzu'] as $k)$urls[$k]=home_url('/?eng_v9='.$k);
 foreach(array_merge(['blog'],array_keys(routes96())) as $k)$urls[$k]=route96($k);
 foreach(['login','register'] as $k)$urls[$k]=add_query_arg(['engellektuel_account'=>'1','account'=>$k],home_url('/','https'));
 $html=str_replace('</head>','<link rel="stylesheet" href="'.esc_url(plugins_url('at/skip.css?v=9150',__FILE__)).'"></head>',$html);
 $tag='<script defer id="eng-shared-nav" data-footer="'.esc_attr(wp_json_encode(Footer\public_config(),JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT)).'" src="'.esc_url(plugins_url('at/common.js?v=9161',__FILE__)).'" data-assets="'.esc_url(plugins_url('assets/',__FILE__)).'" data-routes="'.esc_attr(wp_json_encode($urls)).'"></script>';
 return str_replace('</body>',$tag.'</body>',$html);
}
function finish96($html){
 $html=site_navigation($html);
 $replace=[];
 foreach(array_merge(['blog'],array_keys(routes96())) as $k)$replace['@@nav-'.$k.'@@']=esc_url(route96($k));
 $replace['@@nav-home@@']=esc_url(home_url('/'));
 foreach(['login','register'] as $mode)$replace['@@nav-'.$mode.'@@']=esc_url(add_query_arg(['engellektuel_account'=>'1','account'=>$mode],home_url('/','https')));
 $html=strtr($html,$replace);
 if(function_exists('edug_options') && strpos($html,'id="summaryBar"')===false){
   if(!did_action('wp_enqueue_scripts'))wp_enqueue_scripts();
   $handles=array_filter(['edug-wp-icon','engellektuel-hosted','engellektuel-consent','erisim-dugmesi'],static function($h){return wp_script_is($h,'enqueued')&&!wp_script_is($h,'done');});
   if($handles){
     ob_start();wp_print_scripts(array_values($handles));$tags=ob_get_clean();
     $html=str_replace('</head>',$tags.'</head>',$html);
   }
 }
 return $html;
}
function locale_url($url, $lang) {
 return $lang === 'tr' ? $url : add_query_arg('dil', $lang, $url);
}
function archive96($lang='tr'){
 $nav = json_decode(file_get_contents(__DIR__.'/at/site-routes.json'),true)[$lang];
 $num=isset($_GET['sayfa'])&&is_string($_GET['sayfa'])?max(1,absint($_GET['sayfa'])):1;
 $q=new \WP_Query(['post_type'=>'post','post_status'=>'publish','has_password'=>false,'posts_per_page'=>12,'ignore_sticky_posts'=>true,'paged'=>$num,'orderby'=>['date'=>'DESC','ID'=>'ASC']]);
 $ids=array_map('intval',(array)get_option('eng95_ids',[]));
 $body='<div class="v94posts">';
 foreach($q->posts as $i=>$item){
   $key=array_search($item->ID,$ids,true);
   $intro=wp_trim_words(wp_strip_all_tags(strip_shortcodes($item->post_excerpt ?: $item->post_content)),24);
   $body.='<a href="'.esc_url(locale_url(get_permalink($item),$lang)).'">'.cover95($item->ID,$key,$i).'<div class="eng-card-text"><h2>'.esc_html(get_the_title($item)).'</h2><p>'.esc_html($intro).'</p></div></a>';
 }
 if(!$q->posts)$body.='<p>'.esc_html($nav['empty']).'</p>';
 $body.='</div>';
 if($num>1)$body.='<a href="'.esc_url(add_query_arg('sayfa',$num-1,locale_url(route96('blog'),$lang))).'">← '.esc_html($nav['previous']).'</a> ';
 if($num<$q->max_num_pages)$body.='<a href="'.esc_url(add_query_arg('sayfa',$num+1,locale_url(route96('blog'),$lang))).'">'.esc_html($nav['next']).' →</a>';
 return $body;
}
function page96($key){
 $lang = Footer\lang();
 $strings = json_decode(file_get_contents(__DIR__.'/at/site-routes.json'),true)[$lang];
 if($key==='service-accessibility'){
  require_once __DIR__.'/accessibility-product.php';
  return accessibility_product($lang, $strings['contact']);
 }
 if($key==='blog'){$title=$strings['blog'][0];$body=archive96($lang);}
 elseif(isset($strings[$key]) && is_array($strings[$key])) {
  [$title,$intro]=$strings[$key];
  $target=$key==='install'?'kullanim-kilavuzu':'iletisim';
  $label=$key==='install'?$strings['more']:$strings['contact'];
  $body='<p>'.esc_html($intro).'</p><a href="'.esc_url(locale_url(home_url('/?eng_v9='.$target),$lang)).'">'.esc_html($label).'</a>';
 }
 elseif($doc=Footer\published($key)){
  $title=$doc['title'];$body=Footer\article($doc,$key);
 }
 else {
  $p=routes96()[$key];$title=$p[1];$doc=['lang'=>'tr'];
  $body='<p lang="tr" dir="ltr">'.esc_html($p[2]).'</p><a href="'.esc_url(locale_url(home_url('/?eng_v9=iletisim'),$lang)).'">'.esc_html($strings['contact']).'</a>';
 }
 $layout=str_replace('<html lang="tr" dir="ltr">','<html lang="'.esc_attr($lang).'" dir="'.(in_array($lang,['ar','fa'],true)?'rtl':'ltr').'">',file_get_contents(__DIR__.'/blog-shell.html'));
 return str_replace(['@@TITLE@@','@@DESCRIPTION@@','__ENG_HOME__/','<!--story95-->'],[esc_html($title),esc_attr($title.' | Engellektüel'),esc_url(home_url('/')),'<main id="story95" class="page96" tabindex="-1"><h1'.(!empty($doc)?' lang="'.esc_attr($doc['lang']).'" dir="auto"':'').'>'.esc_html($title).'</h1><div class="post95">'.$body.'</div></main>'],$layout);
}
