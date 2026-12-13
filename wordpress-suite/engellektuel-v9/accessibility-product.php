<?php
namespace EngV94;
defined('ABSPATH') || exit;

function accessibility_product($lang, $contact_label) {
    $translations = json_decode(file_get_contents(__DIR__ . '/at/product-locales.json'), true);
    $copy = $translations[$lang];
    $url = static function ($route) use ($lang) {
        return esc_url(add_query_arg(['eng_v9' => $route, 'dil' => $lang], home_url('/')));
    };
    $asset = static function ($name) {
        return esc_url(plugins_url($name, __FILE__));
    };
    $image = $asset('assets/v9-' . $lang . '.webp');
    ob_start();
    ?>
<!doctype html>
<html lang="<?= esc_attr($lang) ?>" dir="<?= in_array($lang, ['ar','fa'], true) ? 'rtl' : 'ltr' ?>">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= esc_html($copy['title']) ?> | Engellektüel</title>
<meta name="description" content="<?= esc_attr($copy['intro']) ?>">
<meta property="og:title" content="<?= esc_attr($copy['title']) ?> | Engellektüel">
<meta property="og:description" content="<?= esc_attr($copy['intro']) ?>">
<!--eng-meta-->
<link rel="stylesheet" href="<?= $asset('at/product.css') ?>">
</head><body>
<a class="skip" href="#main"><?= esc_html($copy['skip']) ?></a>
<main class="wrap" id="main" tabindex="-1">
<section class="overview" aria-labelledby="product-name">
<div class="introduction">
<h1 id="product-name"><?= esc_html($copy['title']) ?></h1>
<p class="lead"><?= esc_html($copy['intro']) ?></p>
<div class="actions">
<a class="primary" id="try-menu" href="<?= $url('demo') ?>"><?= esc_html($copy['try']) ?></a>
<a href="<?= esc_url(add_query_arg('dil', $lang, home_url('/')) . '#setup') ?>"><?= esc_html($copy['install']) ?></a>
</div>
<div id="quick" hidden>
<h2><?= esc_html($copy['quick']) ?></h2>
<div class="settings">
<?php foreach ($copy['controls'] as $key => $label): ?>
<button type="button" data-setting="<?= esc_attr($key) ?>" aria-pressed="false"><?= esc_html($label) ?></button>
<?php endforeach; ?>
<button type="button" id="restore"><?= esc_html($copy['reset']) ?></button>
</div>
</div>
</div>
<figure><a href="<?= $image ?>"><img src="<?= $image ?>" width="568" height="1108" alt="<?= esc_attr($copy['imageAlt']) ?>"><span><?= esc_html($copy['zoom']) ?></span></a></figure>
</section>
<section class="profiles" aria-labelledby="profile-title">
<h2 id="profile-title"><?= esc_html($copy['profilesTitle']) ?></h2>
<p><?= esc_html($copy['profilesIntro']) ?></p>
<dl><?php foreach ($copy['profiles'] as [$name, $description]): ?>
<div><dt><?= esc_html($name) ?></dt><dd><?= esc_html($description) ?></dd></div>
<?php endforeach; ?></dl>
</section>
<section class="navigator"><h2><?= esc_html($copy['navigate']) ?></h2><p><?= esc_html($copy['navigateText']) ?></p>
<div class="links"><a href="<?= $url('kullanim-kilavuzu') ?>"><?= esc_html($copy['guide']) ?></a>
<a href="<?= $url('iletisim') ?>"><?= esc_html($contact_label) ?></a></div>
</section></main>
<script defer src="<?= $asset('downloads/menu.js') ?>" data-language="<?= esc_attr($lang) ?>"></script>
<script defer src="<?= $asset('at/product.js') ?>"></script>
</body></html>
    <?php
    return ob_get_clean();
}
