<?php
namespace EngV94\Training;
defined('ABSPATH') || exit;
const COOKIE='__Host-eng_training99';
function labels(){static $u;if(!$u)$u=require __DIR__.'/at/labels.php';return $u;}
function language(){
 $l=$_GET['dil']??'tr';return is_string($l)&&isset(labels()[$l])?$l:'tr';
}
function fail($message,$code=400){wp_send_json(['error'=>labels()[language()][$message]],$code);}
function digest($text){return hash_hmac('sha256',$text,wp_salt('auth'));}
function cookie($token,$ttl){
 setcookie(COOKIE,$token,['expires'=>time()+$ttl,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Lax']);
}
function user_key(){
 $id=get_current_user_id();
 return $id?'wp:'.$id.':'.wp_get_session_token():'';
}
function central(){
 foreach(['Engellektuel\\Icerik\\','EngV9MemberPages\\'] as $ns){
  $fn=$ns.'account_cookie_name';
  if(!function_exists($fn)||!function_exists($ns.'account_request'))continue;
  $c=$_COOKIE[$fn()]??'';
  if(is_string($c)&&preg_match('/^[a-f0-9]{64}$/D',$c))return [$ns.'account_request',$c];
 }
 return [null,''];
}
// The membership API exposes site UUIDs, but no public account ID.
// Resolve aliases only from the authenticated server response. Never use a submitted email or site key.
function central_archive($fn,$c,$profile){
 if(!empty($profile['ownerId'])&&is_string($profile['ownerId']))return hash('sha256','owner:'.$profile['ownerId']);
 $r=$fn('sites','GET','',$c,'','');
 if(is_wp_error($r)||wp_remote_retrieve_response_code($r)!==200)fail(30,503);
 $list=json_decode(wp_remote_retrieve_body($r),true)['sites']??[];
 $aliases=[];$key='';
 foreach(array_reverse($list) as $entry){
  $id=$entry['key']??'';
  if(!is_string($id)||!preg_match('/^[a-z0-9-]{16,80}$/iD',$id))continue;
  $alias='eng_ac_link_'.hash('sha256',$id);
  $aliases[]=$alias;$known=get_option($alias,'');
  if($known&&(!$key||(!get_option('eng_ac_record_'.$key)&&get_option('eng_ac_record_'.$known))))$key=$known;
 }
 if(!$aliases)fail(30,503);
 if(!$key)$key=hash('sha256','member:'.$aliases[0]);
 foreach($aliases as $alias)if(get_option($alias)!==$key)update_option($alias,$key,false);
 return $key;
}
function record($key){
 return get_option('eng_ac_record_'.$key,['done'=>[],'result'=>null,'certificates'=>[]]);
}
function archive_item($s){
 $row=record($s['account']);
 $row['done']=$s['done'];$row['result']=$s['result'];
 $result=$s['result'];
 if($result&&$result['score']>=16&&!isset($row['certificates'][$result['id']])){
  $row['certificates'][$result['id']]=['id'=>$result['id'],'date'=>$result['date'],'name'=>$s['name'],'lang'=>language()];
 }
 $key='eng_ac_record_'.$s['account'];
 if(!update_option($key,$row,false)&&get_option($key)!==$row)fail(30,503);
}
function history(){
 [$name,$bind,$type,$key]=member();
 $row=record($key);$certs=[];
 foreach(array_reverse($row['certificates']) as $c)$certs[]=['id'=>$c['id'],'date'=>$c['date'],'lang'=>$c['lang']];
 wp_send_json(['done'=>count($row['done']),'started'=>get_option('eng_ac_record_'.$key,false)!==false,'certificates'=>$certs]);
}
function archived_certificate(){
 [$name,$bind,$type,$key]=member();
 $id=$_GET['belge']??'';
 $cert=is_string($id)?(record($key)['certificates'][$id]??null):null;
 if(!$cert)wp_die(esc_html(labels()[language()][27]),'',['response'=>403]);
 certificate(['name'=>$cert['name'],'result'=>$cert],true);
}
function member(){
 [$fn,$c]=central();
 if($fn){
  $r=$fn('profile','GET','',$c,'','');
  if(!is_wp_error($r)&&wp_remote_retrieve_response_code($r)===200){
   $p=json_decode(wp_remote_retrieve_body($r),true)['profile']??[];
   if(is_email($p['email']??''))return [trim(($p['firstName']??'').' '.($p['lastName']??'')),digest($c),'central',central_archive($fn,$c,$p)];
  }
 }
 if($fn)fail(27,401);
 if(is_user_logged_in()){
  $u=wp_get_current_user();
  return [trim($u->first_name.' '.$u->last_name),digest(user_key()),'wp','wp_'.get_current_user_id()];
 }
 fail(27,401);
}
function valid_name($name){
 $name=preg_replace('/\s+/u',' ',trim(sanitize_text_field($name)));
 if(preg_match('/^[\p{Han}]{2,30}$/uD',$name))return $name;
 if(!preg_match("~^(?=.{3,80}$)[\\p{L}][\\p{L}\\p{M}.’'\x{200C}-]*(?: [\\p{L}][\\p{L}\\p{M}.’'\x{200C}-]*)+$~uD",$name))fail(26);
 return $name;
}
function limit($id,$seconds,$max){
 $key='etr_l_'.digest($id.'|'.floor(time()/$seconds));
 $count=(int)get_transient($key);
 if($count>=$max)fail(28,429);
 set_transient($key,$count+1,$seconds);
}
function issue($s,$ttl){
 $token=bin2hex(random_bytes(32));$key='etr_'.digest($token);
 $s['expires']=time()+$ttl;
 if(!set_transient($key,$s,$ttl))fail(27,503);
 cookie($token,$ttl);
}
function begin_course($name,$bind='',$type='guest',$account=''){
 if($account){
  $row=record($account);
  $s=['account'=>$account,'name'=>$name,'type'=>$type,'bind'=>$bind,'done'=>$row['done'],'result'=>$row['result']];
  if(!get_option('eng_ac_record_'.$account))archive_item($s);
  issue($s,DAY_IN_SECONDS);
  wp_send_json(['ok'=>true]);
 }
 issue(['name'=>$name,'bind'=>$bind,'type'=>$type,'done'=>[],'result'=>null,'attempts'=>0],DAY_IN_SECONDS);
 wp_send_json(['ok'=>true]);
}
function session(){
 $token=$_COOKIE[COOKIE]??'';
 if(!is_string($token)||!preg_match('/^[a-f0-9]{64}$/D',$token))return ['',null];
 $k='etr_'.digest($token);$s=get_transient($k);
 if(!$s||$s['expires']<=time())return ['',null];
 if($s['type']==='central'&&!hash_equals($s['bind'],digest(central()[1])))return ['',null];
 if($s['type']==='wp'&&!hash_equals($s['bind'],digest(user_key())))return ['',null];
 return [$k,$s];
}
function save($k,$s){
 if(!empty($s['account']))archive_item($s);
 set_transient($k,$s,max(1,$s['expires']-time()));}
function certificate($s,$archived=false){
 $lang=language();$t=labels()[$lang];
 if(!$s||(!$archived&&($s['result']['score']??0)<16))wp_die(esc_html($t[27]),'',['response'=>403]);
 $r=$s['result'];
 header('Content-Type: text/html; charset=UTF-8');
 header('X-Robots-Tag: noindex, nofollow');
 $dir=in_array($lang,['ar','fa'],true)?'rtl':'ltr';
 $taglines=['tr'=>'Daha Erişilebilir Bir Dijital Dünya', 'en'=>'A More Accessible Digital World', 'de'=>'Eine barrierefreiere digitale Welt', 'fr'=>'Un monde numérique plus accessible', 'ru'=>'Более доступный цифровой мир', 'az'=>'Daha əlçatan rəqəmsal dünya', 'tk'=>'Has elýeterli sanly dünýä', 'ar'=>'عالم رقمي يسهل الوصول إليه للجميع', 'fa'=>'دنیای دیجیتالِ دسترس\u200cپذیرتر', 'zh'=>'更无障碍的数字世界', 'el'=>'Ένας πιο προσβάσιμος ψηφιακός κόσμος', 'es'=>'Un mundo digital más accesible'];
 $body=str_replace(esc_html($t[0]),'<strong>'.esc_html($t[0]).'</strong>',esc_html($t[2]));
 $size=preg_match_all('/./u',$s['name'])>35?'font-size:2.45cqw':'';
 echo strtr(file_get_contents(__DIR__.'/at/certificate.html'),[
 '@@LANG@@'=>$lang,'@@DIR@@'=>$dir,'@@TAGLINE@@'=>esc_html($taglines[$lang]),'@@LOGO@@'=>esc_url(plugins_url($lang==='tr'?'assets/cert-logo.webp':'member/account/studio-logo-'.$lang.'.png',__FILE__)),
 '@@QR@@'=>esc_url(plugins_url('at/qr-'.$lang.'.svg',__FILE__)),'@@URL@@'=>'engellektuel.com',
 '@@TITLE@@'=>esc_html($t[1]),'@@NAME@@'=>esc_html($s['name']),'@@NAMESIZE@@'=>$size,'@@BODY@@'=>$body,
 '@@SAL@@'=>$lang==='tr'?'<span class="sal">Sayın</span>':'','@@PRINT@@'=>esc_html($t[5]),'@@COURSE@@'=>esc_html($t[11]),
 '@@DATEWORD@@'=>esc_html($t[58]),'@@DATE@@'=>esc_html($r['date']),'@@NUMBER@@'=>esc_html($t[4]),'@@ID@@'=>esc_html($r['id']),
 '@@SELECT@@'=>'','@@SAMPLE@@'=>'','@@EXTRA@@'=>'']);
 exit;
}
add_action('template_redirect',static function(){
 if(($_GET['eng_v9']??'')!=='egitim')return;
 nocache_headers();
 $post=($_SERVER['REQUEST_METHOD']??'')==='POST';
 if(!$post&&!isset($_GET['sertifika']))return;
 if(!is_ssl())fail(30,403);
 [$k,$s]=session();
 if(!$post&&isset($_GET['belge']))archived_certificate();
 if(!$post)certificate($s);
 $origin=untrailingslashit(home_url('/','https'));
 $origin=preg_replace('~^(https://[^/]+).*~','$1',$origin);
 if(($_SERVER['HTTP_ORIGIN']??'')!==$origin||($_SERVER['HTTP_X_ENG_TRAINING']??'')!=='1')fail(27,403);
 $field=static function($key){return is_string($_POST[$key]??null)?wp_unslash($_POST[$key]):'';};
 $action=$field('op');
 if($action==='leave'){if($k)delete_transient($k);cookie('',-3600);wp_send_json(['ok'=>true]);}
 if($action==='history')history();
 if($action==='member'){[$name,$bind,$type,$key]=member();begin_course(valid_name($name),$bind,$type,$key);}
 if($action==='send'){
  $name=valid_name($field('full_name')?:$field('name'));$email=strtolower(trim($field('email')));
  if(strlen($email)>200||!is_email($email)||preg_match('/[,;<>\r\n]/',$email))fail(26);
  limit('ip'.($_SERVER['REMOTE_ADDR']??''),3600,20);limit('email'.$email,3600,5);
  $hold='etr_m_'.digest($email);
  if(get_transient($hold))fail(28,429);
  set_transient($hold,1,60);
  $code=(string)random_int(100000,999999);
  $t=labels()[language()];
  if(!wp_mail($email,'Engellektüel · '.$t[20],$t[20]." · ".$code.chr(10).$t[23])){
   delete_transient($hold);fail(29,503);
  }
  issue(['type'=>'pending','name'=>$name,'hash'=>digest($code),'tries'=>0],600);
  wp_send_json(['ok'=>true]);
 }
 if($action==='verify'){
  if(!$s||$s['type']!=='pending')fail(25);
  if(!hash_equals($s['hash'],digest($field('code')))){
   if(++$s['tries']>=5){delete_transient($k);fail(25);}
   save($k,$s);fail(25);
  }
  if(!delete_transient($k))fail(25);
  begin_course($s['name']);
 }
 if(!$s||$s['type']==='pending'){
  if($action==='state')wp_send_json(['pending'=>!!$s]);
  fail(27,401);
 }
 if(!empty($s['account'])){
  $row=record($s['account']);$s['done']=$row['done'];$s['result']=$row['result'];
 }
 $bank=(require __DIR__.'/at/bank.php')[language()];
 if($action==='done'){
  $i=$field('lesson');if(!preg_match('/^[0-5]$/D',$i))fail(30);
  if(!in_array((int)$i,$s['done'],true))$s['done'][]=(int)$i;
  save($k,$s);
 }elseif($action==='reset'||$action==='redo'){
  if($action==='reset')$s['done']=[];
  $s['result']=null;save($k,$s);
 }elseif($action==='grade'){
  if(count($s['done'])!==6||$s['result'])fail(37);
  $a=json_decode($field('answers'),true);
  if(!is_array($a)||count($a)!==20)fail(38);
  $score=0;
  foreach($bank['questions'] as $i=>$q){
   if(!in_array($a[$i]??null,[0,1,2],true))fail(38);
   if($a[$i]===$q[2])$score++;
  }
  $s['result']=['score'=>$score,'date'=>wp_date('d.m.Y'),'id'=>$score>=16?'ENG-'.strtoupper(bin2hex(random_bytes(8))):'','answers'=>$a];save($k,$s);
 }elseif($action!=='state')fail(30);
 $questions=count($s['done'])<6?[]:array_map(static function($q)use($s){return $s['result']?$q:array_slice($q,0,2);},$bank['questions']);
 wp_send_json(['enrolled'=>!empty($s['account']),'name'=>$s['name'],'lessons'=>$bank['lessons'],'done'=>$s['done'],'questions'=>$questions,'result'=>$s['result']]);
},-80);
