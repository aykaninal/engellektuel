<?php
namespace Engellektuel\Icerik;
defined('ABSPATH') || exit;

function site_preferences_ui_enabled() {
    // Keep an explicit site choice even if the visitor plugin is deactivated.
    $saved = get_option('edug_consent_options', array());
    if (isset($saved['enabled']) && !$saved['enabled']) {
        return false;
    }
    // A connected installation gets its permitted services from its own loader.
    if ((function_exists('edug_hosted_key') && \edug_hosted_key()) ||
        (function_exists('edug_consent_central_configured') && \edug_consent_central_configured())) {
        return false;
    }
    return apply_filters('engellektuel_service_preferences_enabled', true);
}

// The account and setup documents are complete pages and do not run wp_head().
function apply_document_preferences($html) {
    if (site_preferences_ui_enabled()) {
        return $html;
    }
    $tags = new \WP_HTML_Tag_Processor($html);
    if ($tags->next_tag('HTML')) {
        $tags->set_attribute('data-engellektuel-language-only', '');
    }
    return $tags->get_updated_html();
}

add_action('wp_enqueue_scripts', static function () {
    if (!is_page() || !get_post_meta(get_queried_object_id(), REF, true)) {
        return;
    }
    $handle = 'engellektuel-service-preferences';
    wp_enqueue_script($handle, plugins_url('engellektuel-site-prefs.js', __FILE__), array(), CONTENT_VERSION, false);
    if (site_preferences_ui_enabled() && !wp_script_is('engellektuel-consent', 'enqueued')) {
        wp_enqueue_style($handle, plugins_url('engellektuel-site-prefs.css', __FILE__), array(), CONTENT_VERSION);
    } else {
        // Keep the language switcher working alongside the site's own consent interface.
        wp_add_inline_script($handle, "document.documentElement.setAttribute('data-engellektuel-language-only','');", 'before');
    }
}, 100);
