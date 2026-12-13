<?php
namespace EngV94;
defined('ABSPATH') || exit;
function articles() {
    return [
        'klavye' => ['Sitenizi yalnızca klavyeyle gezebiliyor musunuz?', 'Fareyi bir kenara bırakın. Menüden iletişim formuna kadar bir ziyaretçinin izlediği yolu Tab tuşuyla deneyin.',
            'İlk duraktan başlayın', 'Ana sayfayı yenileyin ve Tab tuşuna basın. Seçili öğenin çevresindeki çizgiyi takip edin. Sıradaki bağlantı ekran dışında ya da sabit başlığın altında kalıyorsa hangi adımda kaybolduğunu not edin. Shift + Tab ile bir önceki öğeye dönün.',
            'Açılır menüyü sınayın', 'Bir menü düğmesine geldiğinizde Enter veya boşluk tuşuna basın. Açılan seçeneklere ulaşabiliyor musunuz? Esc ile kapattığınızda odağın menüyü açan düğmeye dönmesi, kaldığınız yerden devam etmenizi kolaylaştırır.',
            'Bir işi tamamlayın', 'İletişim formunu açın ve zorunlu bir alanı boş bırakın. Gönder düğmesine ulaştıktan sonra hata mesajını okuyup ilgili alana geri dönebiliyor musunuz? Sorunu bildirirken kullandığınız tarayıcıyı, sayfanın adresini ve bastığınız tuşları yazın.'],
        'alternatif-metin' => ['Bir görselin alternatif metnine ne yazmalı?', 'Aynı fotoğraf farklı sayfalarda farklı bir görev üstlenebilir. Önce görselin ziyaretçiye ne anlattığını belirleyin.',
            'Bilgiyi öne çıkarın', 'Bir etkinliğin afişinde saat ve adres yazıyorsa yalnızca “etkinlik afişi” demek yeterli olmaz. Tarihi, saati ve adresi sayfaya okunabilir metin olarak da ekleyin. Bu bilgiler zaten hemen yanında yer alıyorsa gereksiz tekrarı önleyin.',
            'Düğmenin görevini anlatın', 'Bir büyüteç simgesi aramayı başlatıyorsa düğmenin erişilebilir adı “Ara” olabilir. Bir bağlantıda yalnızca logo varsa, bağlantının hangi ana sayfaya götürdüğünü adında belirtin.',
            'Dekoratif görselleri ayırın', 'Yalnızca süsleme amaçlı bir görsel için boş alt niteliği kullanabilirsiniz. Bunu kontrol etmek için görseli kapatıp çevresindeki yazıları okuyun. Karar vermek için gereken bir bilgi eksiliyorsa açıklamayı yeniden düzenleyin.'],
        'cerez-tercihleri' => ['Çerez tercihlerini üç adımda kontrol edin', 'Ziyaretçi seçim yapmadan önce, reddettiğinde ve kabul ettiğinde nelerin değiştiğini ayrı ayrı inceleyin.',
            'Başlangıç durumunu kaydedin', 'Temiz bir tarayıcı oturumunda ana sayfayı açın. Çerez paneline dokunmadan tarayıcının depolama bölümündeki çerez adlarını, alan adlarını ve sürelerini kaydedin. Değerlerin kendisini paylaşmayın.',
            'İki seçimi karşılaştırın', 'Önce isteğe bağlı çerezleri reddedin ve sayfayı yenileyin. İkinci bir temiz oturumda kabul ederek aynı işlemi tekrarlayın. İki listede de bulunan çerezlerin hangi hizmete ait olduğunu kontrol edin.',
            'Tercihi değiştirmeyi deneyin', 'Sayfanın altındaki çerez ayarlarından seçiminizi değiştirin. Sonraki sayfada tercihin korunduğunu kontrol edin. Otomatik raporu başlangıç olarak kullanın. Giriş, video ve ödeme gibi farklı bölümleri ayrıca inceleyin.']
    ];
}
function tags95($slug) {
    $tags=['klavye'=>['Klavye','Odak','Erişilebilirlik'],'alternatif-metin'=>['Alternatif metin','Görseller','Erişilebilirlik'],'cerez-tercihleri'=>['Çerezler','Gizlilik','Tercihler']];
    return $tags[$slug] ?? [];
}
function content95($a) {
    $html='<p>'.esc_html($a[1]).'</p>';
    for($i=2;$i<count($a);$i+=2) $html.='<h2>'.esc_html($a[$i]).'</h2><p>'.esc_html($a[$i+1]).'</p>';
    return $html;
}
add_action('admin_init',static function(){
    if(wp_doing_ajax() || !current_user_can('manage_options') || !current_user_can('publish_posts') || get_option('eng95_ready')) return;
    if(!add_option('eng95_busy',time(),'','no')) {
        if(time()-(int)get_option('eng95_busy')>300) delete_option('eng95_busy');
        return;
    }
    try {
        $ids=(array)get_option('eng95_ids',[]);
        foreach(articles() as $slug=>$a) {
            if(isset($ids[$slug])) continue;
            $found=get_posts(['title'=>$a[0],'post_type'=>'post','post_status'=>['publish','draft','private','pending','future','trash'],'fields'=>'ids','numberposts'=>1]);
            if($found){$ids[$slug]=(int)$found[0];continue;}
            $id=wp_insert_post(wp_slash(['post_type'=>'post','post_title'=>$a[0],'post_name'=>'engellektuel-'.$slug,'post_content'=>content95($a),'post_excerpt'=>$a[1],'post_status'=>'publish','comment_status'=>'open','ping_status'=>'closed','tags_input'=>tags95($slug)]),true);
            if(!is_wp_error($id) && $id) $ids[$slug]=(int)$id;
        }
        update_option('eng95_ids',$ids);
        if(count($ids)===3) update_option('eng95_ready',1);
    } finally { delete_option('eng95_busy'); }
});
function cover95($id,$slug,$n=0) {
    if($id && has_post_thumbnail($id)) return get_the_post_thumbnail($id,'large',['class'=>'cover95','alt'=>'']);
    $index=array_search($slug,array_keys(articles()),true);
    return file_get_contents(__DIR__.'/cover'.($index===false?$n%3:$index).'.html');
}
function recent95() {
    return get_posts(['numberposts'=>3,'post_status'=>'publish','post_type'=>'post','has_password'=>false,'suppress_filters'=>false,'orderby'=>['date'=>'DESC','ID'=>'ASC']]);
}
function cards($lang='tr'){
    $items=[];$ids=(array)get_option('eng95_ids',[]);
    foreach(recent95() as $post){
        if($post->post_status!=='publish'||$post->post_password!==''||!get_permalink($post)) continue;
        $slug=array_search($post->ID,$ids,true);
        $items[]=[get_permalink($post),get_the_title($post),wp_trim_words(wp_strip_all_tags(strip_shortcodes($post->post_excerpt ?: $post->post_content)),24),cover95($post->ID,$slug,count($items)),$slug];
    }
    foreach(articles() as $slug=>$a){
        if(count($items)>=3) break;
        if(isset($ids[$slug])) continue;
        $items[]=[home_url('/?eng_v9='.$slug),$a[0],$a[1],cover95(0,$slug),$slug];
    }
    $source = articles();
    $translations = $lang === 'tr' ? [] : json_decode(file_get_contents(__DIR__.'/at/home-blog.json'), true);
    $copy = $translations[$lang] ?? [];
    $html = '<div class="v94posts">';
    foreach ($items as [$url,$title,$summary,$cover,$slug]) {
        $article = $source[$slug] ?? null;
        $index = array_search($slug, array_keys($source), true);
        $translated = $article && $copy && $index !== false && $title === $article[0] && $summary === $article[1];
        if ($translated) {
            $title = $copy[2*$index];
            $summary = $copy[2*$index+1];
        }
        $textLang = $translated ? $lang : ($article ? 'tr' : get_bloginfo('language'));
        $html .= '<a href="'.esc_url(locale_url($url,$lang)).'">'.$cover.'<div class="eng-card-text" dir="auto" lang="'.esc_attr($textLang).'"><h3>'.esc_html($title).'</h3><p>'.esc_html($summary).'</p></div></a>';
    }
    return $html.'</div>';
}
function story95($slug,$id=0) {
    $a=articles()[$slug]??null;
    $title=$id?get_the_title($id):$a[0];
    $body=$id?apply_filters('the_content',get_post_field('post_content',$id)):content95($a);
    $labels=$id?wp_get_post_tags($id,['fields'=>'names']):tags95($slug);
    $html='<main id="story95" tabindex="-1"><a href="'.esc_url(locale_url(route96('blog'),Footer\lang())).'">← Blog</a><article lang="'.esc_attr(get_bloginfo('language')).'" dir="auto"><h1>'.esc_html($title).'</h1>'.cover95($id,$slug).'<div class="post95">'.$body.'</div></article>';
    if(!$labels && $slug)$labels=tags95($slug);
    if(!empty($labels)&&!is_wp_error($labels)){
        $html.='<div class="labels95"><b>Etiketler</b>';
        foreach($labels as $tag) $html.='<span>'.esc_html($tag).'</span>';
        $html.='</div>';
    }
    if($id){
        $html.='<div class="talk" id="comments"><h2>Yorumlar</h2>';
        $comments=get_comments(['post_id'=>$id,'status'=>'approve','type'=>'comment','number'=>50]);
        foreach($comments as $c) $html.='<div class="message" id="comment-'.(int)$c->comment_ID.'"><b>'.esc_html($c->comment_author).'</b><p>'.nl2br(esc_html($c->comment_content)).'</p></div>';
        if(isset($_GET['unapproved'])) $html.='<p role="status">Yorumunuz onay bekliyor.</p>';
        if(comments_open($id)){
            ob_start();
            comment_form(['title_reply'=>'Yorum yaz','label_submit'=>'Yorumu gönder','comment_field'=>'<p><label for="comment">Yorumunuz</label><textarea id="comment" name="comment" rows="5" required maxlength="5000"></textarea></p>'],$id);
            $html.=ob_get_clean();
        } else $html.='<p>Bu yazı yorumlara kapalı.</p>';
        $html.='</div>';
    }
    $lang=Footer\lang();
    $page=str_replace('<html lang="tr" dir="ltr">','<html lang="'.esc_attr($lang).'" dir="'.(in_array($lang,['ar','fa'],true)?'rtl':'ltr').'">',file_get_contents(__DIR__.'/blog-shell.html'));
    $page=str_replace(['@@TITLE@@','@@DESCRIPTION@@','__ENG_HOME__/'],[esc_html($title),esc_attr(wp_trim_words(wp_strip_all_tags($body),24)),esc_url(home_url('/'))],$page);
    return str_replace('<!--story95-->',$html.'</main>',$page);
}
add_action('template_redirect',static function(){
    if(is_admin()||is_feed()||is_preview()||is_embed()||!is_singular('post')||post_password_required()||is_404()||is_customize_preview()) return;
    $id=get_queried_object_id();
    $slug=array_search($id,(array)get_option('eng95_ids',[]),true);
    if(get_post_status($id)!=='publish') return;
    $page=story95($slug,$id);
    $meta='<link rel="canonical" href="'.esc_url(get_permalink($id)).'">'.(visible()?'':'<meta name="robots" content="noindex">');
    nocache_headers();
    header('Content-Type: text/html; charset=UTF-8');
    echo finish96(str_replace(['<!--eng-meta-->','__ENG_ASSETS__/'],[$meta,esc_url(plugins_url('assets/',__FILE__))],$page));
    exit;
},9);
function own_index() {
    return !defined('WPSEO_VERSION') && !defined('RANK_MATH_VERSION') && !defined('AIOSEO_VERSION') && !defined('SEOPRESS_VERSION') && !defined('THE_SEO_FRAMEWORK_VERSION');
}
function visible() {
    return (int)get_option('blog_public')===1;
}
add_filter('robots_txt',static function($txt,$public){
    if (!$public || !visible()) return $txt;
    $map=own_index()?'sitemap_index.xml':'engellektuel-sitemap.xml';
    return rtrim($txt)."\nSitemap: ".home_url('/'.$map)."\n";
},99,2);
add_action('parse_request', static function($wp){
    if (!visible() || !in_array($_SERVER['REQUEST_METHOD']??'', ['GET','HEAD'],true)) return;
    $path=wp_parse_url($_SERVER['REQUEST_URI']??'',PHP_URL_PATH);
    $index=$path===wp_parse_url(home_url('/sitemap_index.xml'),PHP_URL_PATH);
    if ($index ? !own_index() : $path!==wp_parse_url(home_url('/engellektuel-sitemap.xml'),PHP_URL_PATH)) return;
    $urls=[home_url('/'),route96('blog'),home_url('/?eng_v9=simulator'),home_url('/?eng_v9=egitim')];
    $ids=(array)get_option('eng95_ids',[]);
    foreach (array_keys(articles()) as $slug) {
        if (!isset($ids[$slug])) $urls[]=home_url('/?eng_v9='.$slug);
        elseif(get_post_status($ids[$slug])==='publish' && !get_post_field('post_password',$ids[$slug])) $urls[]=get_permalink($ids[$slug]);
    }
    foreach (['tr','en','de','fr','es','ru','az','tk','el','ar','fa','zh'] as $lang) { $urls[]=home_url('/?eng_v9=kullanim-kilavuzu&dil='.$lang); $urls[]=home_url('/?eng_v9=iletisim&dil='.$lang); }
    $tag=$index?'sitemap':'url';
    $root=$index?'sitemapindex':'urlset';
    if ($index) {
        $urls=[home_url('/engellektuel-sitemap.xml')];
        if (function_exists('wp_sitemaps_get_server')) {
            $server=wp_sitemaps_get_server();
            if ($server->sitemaps_enabled()) {
                foreach ($server->index->get_sitemap_list() as $map) {
                    if (!empty($map['loc'])) $urls[]=$map['loc'];
                }
            }
        }
    }
    status_header(200);
    header('Content-Type: application/xml; charset=UTF-8');
    if ($_SERVER['REQUEST_METHOD']==='HEAD') exit;
    echo '<?xml version="1.0" encoding="UTF-8"?><'.$root.' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach (array_unique($urls) as $url) echo '<'.$tag.'><loc>'.htmlspecialchars($url,ENT_XML1|ENT_QUOTES,'UTF-8').'</loc></'.$tag.'>';
    echo '</'.$root.'>';
    exit;
},1);
