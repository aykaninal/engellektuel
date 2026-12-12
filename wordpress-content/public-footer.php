<?php
namespace Engellektuel\Icerik;
defined('ABSPATH') || exit;
?>
<footer class="eng-public-footer">
    <div class="eng-public-row eng-public-foot">
        <?php echo $brand; ?>
        <nav class="eng-public-footer-nav" aria-label="<?php echo esc_attr($spec['footerNav']); ?>"><?php echo $nav_items; ?></nav>
        <div class="eng-public-social"><?php
            // Generated and escaped by the same renderer as the member portal. SVGs are independent of core block filters.
            echo $spec['publicFooterChannels'];
        ?></div>
    </div>
</footer>
