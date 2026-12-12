<?php
namespace Engellektuel\Icerik;
defined('ABSPATH') || exit;
?>
<header class="eng-public-header">
    <div class="eng-public-row eng-public-bar">
        <?php echo $brand; ?>
        <button class="eng-public-toggle" type="button" aria-controls="eng-public-nav" aria-expanded="false" hidden>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
            <span class="eng-public-sr-only"><?php echo esc_html($spec['label']); ?></span>
        </button>
        <nav class="eng-public-nav" id="eng-public-nav" aria-label="<?php echo esc_attr($spec['label']); ?>"><?php echo $nav_items; ?></nav>
        <div class="eng-public-tools">
            <div class="eng-public-language"><?php echo $language_picker; ?></div>
            <a class="eng-public-account" href="<?php echo esc_url(add_query_arg('lang', $lang, account_url())); ?>"><?php echo esc_html((isset($_COOKIE[account_cookie_name()]) || account_subscriber()) ? $spec['memberDashboard'] : $spec['account']); ?></a>
        </div>
    </div>
</header>
