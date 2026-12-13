<?php
/** Optional, first-party WordPress session bridge for new cookie decisions. */
defined( 'ABSPATH' ) || exit;

function edug_consent_central_configured() {
    // wp-config.php is network-wide on Multisite. Bind this site's secret to its own blog.
    if ( is_multisite() && ( ! defined( 'ENGELLEKTUEL_MEMBER_BLOG_ID' ) || (int) ENGELLEKTUEL_MEMBER_BLOG_ID !== (int) get_current_blog_id() ) ) {
        return false;
    }
    $hosted = edug_hosted_key();
    return defined( 'ENGELLEKTUEL_MEMBER_SITE_KEY' ) && is_string( ENGELLEKTUEL_MEMBER_SITE_KEY ) && wp_is_uuid( ENGELLEKTUEL_MEMBER_SITE_KEY, 4 )
        && ( ! $hosted || $hosted === strtolower( ENGELLEKTUEL_MEMBER_SITE_KEY ) )
        && defined( 'ENGELLEKTUEL_MEMBER_SECRET' ) && is_string( ENGELLEKTUEL_MEMBER_SECRET )
        && preg_match( '/^[a-f0-9]{64}$/D', ENGELLEKTUEL_MEMBER_SECRET );
}

function edug_consent_member_url() {
    return add_query_arg( 'action', 'engellektuel_member_consent', admin_url( 'admin-ajax.php' ) );
}

function edug_consent_forward_member( $event, $member ) {
    $url = 'https://engellektuel.com/?eng_member_event=' . rawurlencode( ENGELLEKTUEL_MEMBER_SITE_KEY );
    $response = wp_remote_post( $url, array(
        'headers' => array( 'Content-Type' => 'application/json', 'Authorization' => 'Bearer ' . ENGELLEKTUEL_MEMBER_SECRET ),
        'body' => wp_json_encode( array( 'event' => $event, 'username' => $member->user_login ) ),
        'timeout' => 6, 'redirection' => 0, 'limit_response_size' => 1024,
    ) );
    if ( is_wp_error( $response ) || 204 !== (int) wp_remote_retrieve_response_code( $response ) ) {
        return edug_consent_error( 503, 'unavailable' );
    }
    return new WP_REST_Response( null, 204 );
}

function edug_consent_member_request( $central ) {
    if ( 'POST' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : '' ) ) {
        return edug_consent_error( 405, 'method' );
    }
    $origin = isset( $_SERVER['HTTP_ORIGIN'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_ORIGIN'] ) ) : '';
    if ( ! preg_match( '~^https?://[^/\s?#@]+$~iD', $origin ) || edug_consent_origin( $origin ) !== edug_consent_origin( home_url( '/' ) ) ) {
        return edug_consent_error( 403, 'origin' );
    }
    $options = edug_consent_options();
    $allowed = $central ? $options['enabled'] && edug_consent_central_configured() : $options['members'] && edug_consent_runs_locally();
    if ( ! $allowed ) {
        return edug_consent_error( 403, 'disabled' );
    }
    if ( ! is_user_logged_in() || ( is_multisite() && ! is_user_member_of_blog( get_current_user_id(), get_current_blog_id() ) ) ) {
        return edug_consent_error( 401, 'guest' );
    }
    if ( ! preg_match( '#^application/json(?:\s*;|$)#i', isset( $_SERVER['CONTENT_TYPE'] ) ? sanitize_text_field( wp_unslash( $_SERVER['CONTENT_TYPE'] ) ) : '' ) || (int) ( isset( $_SERVER['CONTENT_LENGTH'] ) ? sanitize_text_field( wp_unslash( $_SERVER['CONTENT_LENGTH'] ) ) : '' ) > 1536 ) {
        return edug_consent_error( 400, 'payload' );
    }
    $raw = file_get_contents( 'php://input', false, null, 0, 1537 );
    $event = is_string( $raw ) && strlen( $raw ) <= 1536 ? json_decode( $raw, true ) : null;
    if ( ! edug_consent_valid_event( $event ) ) {
        return edug_consent_error( 400, 'payload' );
    }
    $member = wp_get_current_user();
    return $central ? edug_consent_forward_member( $event, $member ) : edug_consent_store( $event, $member );
}

function edug_consent_member_response( $central ) {
    nocache_headers();
    $result = edug_consent_member_request( $central );
    if ( is_wp_error( $result ) ) {
        wp_send_json( array( 'error' => $result->get_error_code() ), $result->get_error_data()['status'] );
    }
    status_header( 204 );
    exit;
}

foreach ( array( 'engellektuel_member_consent' => true, 'engellektuel_local_member_consent' => false ) as $edug_action => $edug_central ) {
    $edug_callback = static function () use ( $edug_central ) { edug_consent_member_response( $edug_central ); };
    add_action( 'wp_ajax_' . $edug_action, $edug_callback );
    add_action( 'wp_ajax_nopriv_' . $edug_action, $edug_callback );
}
