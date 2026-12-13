<?php
namespace EngV94;
defined('ABSPATH') || exit;
add_action('template_redirect',static function(){
 $route=$_GET['eng_v9']??'';
 if(!in_array($route,['simulator','egitim'],true)||!is_front_page()||is_admin()||is_feed()||is_preview()||is_customize_preview()||is_search()||is_404()||is_embed()||is_paged()||(is_singular()&&post_password_required())||!in_array($_SERVER['REQUEST_METHOD']??'',['GET','HEAD'],true))return;
 if($route==='egitim'&&!is_ssl()){
  $args=['eng_v9'=>'egitim','dil'=>Training\language()];
  if(($_GET['uye']??'')==='1')$args['uye']='1';
  wp_safe_redirect(add_query_arg($args,home_url('/','https')),302);
  exit;
 }
 $base=__DIR__.'/at/';
 $lang=Training\language();
 $labels=Training\labels();
 $copy = $route === 'simulator' ? json_decode(file_get_contents($base.'sim-locales.json'), true)[$lang] : [];
 $title = $route === 'egitim' ? $labels[$lang][0] : $copy['title'];
 $canonical=esc_url(add_query_arg(['eng_v9'=>$route,'dil'=>$lang],home_url('/')));
 $meta='<link rel="canonical" href="'.$canonical.'"><meta property="og:url" content="'.$canonical.'">';
 if(!visible())$meta.='<meta name="robots" content="noindex,nofollow">';
 $page=strtr(file_get_contents($base.($route==='egitim'?'education.html':'app.html')),[
   '@@LANG@@'=>$lang,'@@DIR@@'=>in_array($lang,['ar','fa'],true)?'rtl':'ltr',
   '@@LABELS@@'=>wp_json_encode($labels,JSON_HEX_TAG|JSON_UNESCAPED_UNICODE),'@@DEMO@@'=>'false',
   '@@RESUME@@'=>!empty($_COOKIE[Training\COOKIE])?'true':'false',
   '__ENG_ASSETS__/'=>esc_url(plugins_url('assets/',__FILE__)),
   '@@MODE@@'=>$route,'@@HOME@@'=>esc_url(home_url('/')),'@@TITLE@@'=>esc_html($title),
   '@@SIM@@'=>esc_url(home_url('/?eng_v9=simulator&dil='.$lang)),'@@EDU@@'=>esc_url(home_url('/?eng_v9=egitim&dil='.$lang)),
   '@@LOGO@@'=>esc_url(plugins_url('assets/55a582bfcc559da05494.png',__FILE__)),
   '<!--eng-meta-->'=>$meta,'@@STYLE@@'=>file_get_contents($base.'app.css'),
   '@@JS@@'=>file_get_contents($base.($route==='egitim'?'course.js':'sim.js'))
 ]);
 if ($copy) {
   $strings = ['@@SIM_COPY@@' => wp_json_encode($copy,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE)];
   foreach ($copy as $key => $value) $strings['@@s:'.$key.'@@'] = esc_html($value);
   $page = strtr($page,$strings);
 }
 if(!headers_sent()){nocache_headers();header('Content-Type: text/html; charset=UTF-8');}
 if($_SERVER['REQUEST_METHOD']==='GET')echo finish96($page);
 exit;
},7);
require_once __DIR__.'/training.php';
