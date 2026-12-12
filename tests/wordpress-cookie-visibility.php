<?php
// Include after wp-load.php in an isolated WordPress with the content plugin active.
// Run once with the visitor plugin active and once with it deactivated.
if ( ! defined( 'ENGELLEKTUEL_CONSENT_VISIBILITY_TEST' ) || ! defined( 'ABSPATH' ) ) {
    return;
}

$visibility_check = static function ( $condition, $message ) {
    if ( ! $condition ) {
        throw new RuntimeException( $message );
    }
};
$consent_options = array();
$hosted_key = '';
add_filter( 'pre_option_edug_consent_options', static function () use ( &$consent_options ) {
    return $consent_options;
} );
add_filter( 'pre_option_edug_hosted_site', static function () use ( &$hosted_key ) {
    return $hosted_key;
} );

foreach ( array( array(), array( 'enabled' => 0 ), array( 'enabled' => 1 ) ) as $consent_options ) {
    $enabled = ! isset( $consent_options['enabled'] ) || (bool) $consent_options['enabled'];
    foreach ( array( '', '00000000-0000-4000-8000-000000000062' ) as $hosted_key ) {
        $visitor_active = function_exists( 'edug_consent_options' );
        $managed = $visitor_active && $hosted_key !== '';
        $expect_fallback = $enabled && ! $managed;
        $visibility_check( Engellektuel\Icerik\site_preferences_ui_enabled() === $expect_fallback, 'Unexpected language-preferences fallback eligibility' );

        foreach ( array( Engellektuel\Icerik\account_html(), Engellektuel\Icerik\setup_document( 'en' ) ) as $html ) {
            $tags = new WP_HTML_Tag_Processor( $html );
            $visibility_check( $tags->next_tag( 'HTML' ), 'Missing document element' );
            $language_only = $tags->get_attribute( 'data-engellektuel-language-only' ) !== null;
            $visibility_check( $language_only === ! $expect_fallback, 'Unexpected consent UI on a standalone document' );
            $visibility_check( strpos( $html, 'engellektuel-site-prefs.js' ) !== false, 'Language preferences script is missing' );
        }

        if ( ! $visitor_active ) {
            continue;
        }
        $visibility_check( (bool) edug_consent_options()['enabled'] === $enabled, 'An absent or explicit switch value was misread' );
        if ( $managed ) {
            $tag = apply_filters( 'script_loader_tag', '<script src="https://example.test/loader.js"></script>', 'engellektuel-hosted', 'https://example.test/loader.js' );
            $loader = new WP_HTML_Tag_Processor( $tag );
            $visibility_check( $loader->next_tag( 'SCRIPT' ), 'Missing hosted loader' );
            $visibility_check( ( $loader->get_attribute( 'data-consent-disabled' ) === 'true' ) === ! $enabled, 'Hosted loader ignored its local switch' );
        }
    }
}
