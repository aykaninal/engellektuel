<?php
/** Optional first-party consent collection. The owner uses the normal WordPress login. */
defined( 'ABSPATH' ) || exit;

function edug_consent_defaults() {
    return array( 'enabled' => 0, 'members' => 0, 'policy' => '1', 'privacy' => get_privacy_policy_url() );
}

function edug_consent_options() {
    return wp_parse_args( get_option( 'edug_consent_options', array() ), edug_consent_defaults() );
}

/** Allocate a new label even if an older installation previously used custom labels. */
function edug_consent_next_version( $current ) {
    global $wpdb;
    $table = $wpdb->prefix . 'edug_consent_events';
    $highest = (string) $wpdb->get_var( $wpdb->prepare( "SELECT policy_version FROM %i WHERE policy_version REGEXP '^[1-9][0-9]*$' ORDER BY LENGTH(policy_version) DESC, policy_version DESC LIMIT 1", $table ) );
    if ( $wpdb->last_error ) {
        return false;
    }
    $number = preg_match( '/^[0-9]+$/D', $current ) ? ltrim( $current, '0' ) : '1';
    if ( strlen( $highest ) > strlen( $number ) || ( strlen( $highest ) === strlen( $number ) && strcmp( $highest, $number ) > 0 ) ) {
        $number = $highest;
    }
    // Imported labels can exceed the size of a PHP integer.
    for ( $i = strlen( $number ) - 1; $i >= 0; --$i ) {
        if ( '9' !== $number[ $i ] ) {
            $number[ $i ] = chr( ord( $number[ $i ] ) + 1 );
            return $number;
        }
        $number[ $i ] = '0';
    }
    return strlen( $number ) < 48 ? '1' . $number : 'r-' . wp_generate_uuid4();
}

// Aggregate entries are scoped to this blog and to a random generation.
// Retiring the generation also isolates readers that finish after a concurrent write.
function edug_consent_cache_key( $report, $criteria ) {
    $group = 'edug_consent';
    $generation = wp_cache_get( 'generation', $group );
    if ( false === $generation ) {
        wp_cache_add( 'generation', wp_generate_uuid4(), $group, 60 );
        $generation = wp_cache_get( 'generation', $group );
    }
    if ( false === $generation ) {
        $generation = wp_generate_uuid4();
    }
    return $report . ':' . $generation . ':' . hash( 'sha256', wp_json_encode( $criteria ) );
}

function edug_notice_fingerprint( $post ) {
    return hash( 'sha256', $post->post_title . "\0" . $post->post_content . "\0" . $post->post_excerpt );
}

/** Guard settings and document edits against overwriting each other's version. */
function edug_update_consent_notice( $settings, $updated_post_id = 0 ) {
    global $wpdb;
    $name = 'edug_consent_options';
    for ( $attempt = 0; $attempt < 4; ++$attempt ) {
        $previous = get_option( $name, null );
        $saved = (array) $previous;
        $old = wp_parse_args( $saved, edug_consent_defaults() );
        $new = array_merge( $old, $settings );
        $changed = ! empty( $saved ) && $old['privacy'] !== $new['privacy'] && ( '' !== $old['privacy'] || isset( $saved['notice_hash'] ) );
        $local = $new['privacy'] && edug_consent_origin( $new['privacy'] ) === edug_consent_origin( home_url( '/' ) );
        $post_id = $local ? url_to_postid( $new['privacy'] ) : 0;
        if ( $updated_post_id && ( ! $saved || $post_id !== $updated_post_id ) ) {
            return true;
        }
        $page = $post_id ? get_post( $post_id ) : null;
        if ( $page && 'publish' === $page->post_status ) {
            $hash = edug_notice_fingerprint( $page );
            $changed = $changed || ( ( $updated_post_id || isset( $saved['notice_hash'] ) ) && ( $saved['notice_hash'] ?? '' ) !== $hash );
            $new['notice_hash'] = $hash;
        } elseif ( $changed ) {
            $new['notice_hash'] = '';
        }
        if ( $changed ) {
            if ( ! edug_consent_install() || false === ( $new['policy'] = edug_consent_next_version( $old['policy'] ) ) ) {
                return false;
            }
        }
        if ( $saved === $new ) {
            return true;
        }
        if ( null === $previous ) {
            $written = add_option( $name, $new, '', false );
        } else {
            // Keep compare-and-swap semantics when another editor saves concurrently.
            $written = $wpdb->update(
                $wpdb->options,
                array( 'option_value' => maybe_serialize( $new ) ),
                array( 'option_name' => $name, 'option_value' => maybe_serialize( $previous ) ),
                array( '%s' ), array( '%s', '%s' )
            );
            if ( false === $written ) {
                return false;
            }
        }
        wp_cache_delete( $name, 'options' );
        wp_cache_delete( 'alloptions', 'options' );
        wp_cache_delete( 'notoptions', 'options' );
        if ( $written ) {
            do_action( 'litespeed_purge', 'engellektuel_consent_ui' );
            return true;
        }
    }
    return false;
}

add_action( 'post_updated', function ( $id, $after, $before ) {
    if ( 'publish' === $after->post_status && ( 'publish' !== $before->post_status || edug_notice_fingerprint( $after ) !== edug_notice_fingerprint( $before ) ) ) {
        edug_update_consent_notice( array(), (int) $id );
    }
}, 10, 3 );

function edug_consent_install() {
    global $wpdb;
    if ( '4' === get_option( 'edug_consent_schema' ) ) {
        return true;
    }
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $table = $wpdb->prefix . 'edug_consent_events';
    $limits = $wpdb->prefix . 'edug_consent_limits';
    $charset = $wpdb->get_charset_collate();
    dbDelta( "CREATE TABLE $table (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        event_id char(36) NOT NULL,
        receipt_id char(36) NOT NULL,
        decision varchar(12) NOT NULL,
        analytics tinyint(1) unsigned NOT NULL,
        marketing tinyint(1) unsigned NOT NULL,
        functional tinyint(1) unsigned NOT NULL DEFAULT 0,
        performance tinyint(1) unsigned NOT NULL DEFAULT 0,
        policy_version varchar(48) NOT NULL,
        recorded_at datetime NOT NULL,
        member_name varchar(60) DEFAULT NULL,
        PRIMARY KEY  (id),
        UNIQUE KEY event_id (event_id),
        KEY latest_receipt (receipt_id,id),
        KEY decision_date (decision,recorded_at),
        KEY recorded_at (recorded_at)
    ) $charset;" );
    dbDelta( "CREATE TABLE $limits (
        bucket char(64) NOT NULL,
        expires bigint(20) unsigned NOT NULL,
        hits int(10) unsigned NOT NULL,
        PRIMARY KEY  (bucket),
        KEY expires (expires)
    ) $charset;" );
    // Only inspect columns during a schema upgrade. Do not cache a partial migration.
    $required = array(
        $table => array( 'id', 'event_id', 'receipt_id', 'decision', 'analytics', 'marketing', 'functional', 'performance', 'policy_version', 'recorded_at', 'member_name' ),
        $limits => array( 'bucket', 'expires', 'hits' ),
    );
    foreach ( $required as $name => $fields ) {
        $columns = $wpdb->get_col( $wpdb->prepare( 'DESCRIBE %i', $name ) );
        if ( $wpdb->last_error || array_diff( $fields, $columns ) ) {
            return false;
        }
    }
    update_option( 'edug_consent_schema', '4', false );
    return true;
}

function edug_consent_copy() {
    static $catalog;
    if ( ! isset( $catalog ) ) {
        $catalog = require __DIR__ . '/consent-locales.php';
    }
    $language = strtolower( explode( '-', str_replace( '_', '-', get_user_locale() ) )[0] );
    return $catalog[ $language ] ?? $catalog['en'];
}

function edug_consent_runs_locally() {
    return ! empty( edug_consent_options()['enabled'] ) && ! edug_hosted_key() && ! edug_consent_central_configured()
        && ( ! edug_hosted_mismatched_origin() || false !== get_option( 'edug_consent_options', false ) );
}

add_action( 'wp_enqueue_scripts', function () {
    do_action( 'litespeed_tag_add', 'engellektuel_consent_ui' );
    if ( edug_consent_runs_locally() ) {
        wp_enqueue_script( 'engellektuel-consent', plugins_url( 'assets/engellektuel-consent.js', __FILE__ ), array(), EDUG_VERSION, false );
    }
}, 1 );

add_filter( 'script_loader_tag', function ( $tag, $handle ) {
    if ( 'engellektuel-consent' !== $handle ) {
        return $tag;
    }
    $processor = new WP_HTML_Tag_Processor( $tag );
    if ( ! $processor->next_tag( 'SCRIPT' ) ) {
        return $tag;
    }
    $options = edug_consent_options();
    $processor->set_attribute( 'data-endpoint', rest_url( 'engellektuel/v1/decisions' ) );
    if ( $options['members'] ) {
        $processor->set_attribute( 'data-member-endpoint', add_query_arg( 'action', 'engellektuel_local_member_consent', admin_url( 'admin-ajax.php' ) ) );
    }
    $processor->set_attribute( 'data-policy', $options['policy'] );
    $processor->set_attribute( 'data-privacy', $options['privacy'] );
    $processor->set_attribute( 'data-language', 'auto' );
    $processor->set_attribute('data-credits', (string) edug_options()['credits']);
    return $processor->get_updated_html();
}, 10, 2 );

function edug_consent_origin( $url ) {
    $parts = wp_parse_url( $url );
    if ( empty( $parts['host'] ) || empty( $parts['scheme'] ) || ! in_array( $parts['scheme'], array( 'http', 'https' ), true ) || isset( $parts['user'] ) || isset( $parts['pass'] ) ) {
        return '';
    }
    $port = $parts['port'] ?? ( 'https' === $parts['scheme'] ? 443 : 80 );
    return strtolower( $parts['scheme'] . '://' . $parts['host'] ) . ':' . $port;
}

function edug_consent_error( $status, $code ) {
    return new WP_Error( 'edug_' . $code, $code, array( 'status' => $status ) );
}

function edug_consent_check_origin( WP_REST_Request $request ) {
    if ( ! edug_consent_runs_locally() ) {
        return edug_consent_error( 403, 'disabled' );
    }
    $origin = $request->get_header( 'origin' );
    if ( ! $origin || false === filter_var( $origin, FILTER_VALIDATE_URL ) || edug_consent_origin( $origin ) !== edug_consent_origin( home_url( '/' ) ) ) {
        return edug_consent_error( 403, 'origin' );
    }
    return true;
}

function edug_consent_decisions() {
    return array( 'accepted', 'rejected', 'custom', 'withdrawn' );
}

function edug_consent_valid_version( $value ) {
    return is_string( $value ) && preg_match( '/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/D', $value );
}

function edug_consent_valid_event( $entry ) {
    if ( ! is_array( $entry ) ) {
        return false;
    }
    // Receipts queued by the previous widget contain only the original two choices.
    $purposes = array( 'analytics', 'marketing' );
    if ( array_key_exists( 'functional', $entry ) || array_key_exists( 'performance', $entry ) ) {
        $purposes = array_merge( $purposes, array( 'functional', 'performance' ) );
    }
    $fields = array_merge( array( 'eventId', 'receiptId', 'action', 'policyVersion' ), $purposes );
    if ( count( $entry ) !== count( $fields ) || array_diff( $fields, array_keys( $entry ) ) ) {
        return false;
    }
    foreach ( array( 'eventId', 'receiptId' ) as $key ) {
        if ( ! is_string( $entry[ $key ] ) || ! wp_is_uuid( $entry[ $key ], 4 ) ) {
            return false;
        }
    }
    if ( ! in_array( $entry['action'], edug_consent_decisions(), true ) || ! edug_consent_valid_version( $entry['policyVersion'] ) ) {
        return false;
    }
    foreach ( $purposes as $purpose ) {
        $granted = $entry[ $purpose ];
        if ( ! is_bool( $granted ) || ( 'accepted' === $entry['action'] && ! $granted )
            || ( in_array( $entry['action'], array( 'rejected', 'withdrawn' ), true ) && $granted ) ) {
            return false;
        }
    }
    return true;
}

/** Keep a short-lived, keyed network bucket separate from decision records. */
function edug_consent_rate_limit() {
    global $wpdb;
    $table = $wpdb->prefix . 'edug_consent_limits';
    $now = time();
    $start = $now - $now % MINUTE_IN_SECONDS;
    $bucket = hash_hmac( 'sha256', $start . '|' . ( isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '' ), wp_salt( 'nonce' ) );
    // Deduplicate housekeeping only. The counter and limit always use live database values.
    if ( wp_cache_add( 'cleanup:' . $start, 1, 'edug_consent', MINUTE_IN_SECONDS ) ) {
        $wpdb->query( $wpdb->prepare( 'DELETE FROM %i WHERE expires <= %d', $table, $now ) );
    }
    $result = $wpdb->query( $wpdb->prepare( "INSERT INTO %i (bucket, expires, hits) VALUES (%s, %d, 1) ON DUPLICATE KEY UPDATE hits = hits + 1", $table, $bucket, $start + MINUTE_IN_SECONDS ) );
    if ( false === $result ) {
        return edug_consent_error( 503, 'storage' );
    }
    $hits = $wpdb->get_var( $wpdb->prepare( "SELECT hits FROM %i WHERE bucket = %s", $table, $bucket ) );
    if ( null === $hits ) {
        return edug_consent_error( 503, 'storage' );
    }
    return (int) $hits > 120 ? edug_consent_error( 429, 'rate' ) : true;
}

function edug_consent_write( WP_REST_Request $request ) {
    if ( ! $request->is_json_content_type() || strlen( $request->get_body() ) > 1536 ) {
        return edug_consent_error( 400, 'payload' );
    }
    $event = $request->get_json_params();
    if ( ! edug_consent_valid_event( $event ) ) {
        return edug_consent_error( 400, 'payload' );
    }
    return edug_consent_store( $event );
}

function edug_consent_store( $event, $member = null ) {
    global $wpdb;
    if ( edug_consent_options()['policy'] !== $event['policyVersion'] ) {
        return edug_consent_error( 409, 'policy' );
    }
    if ( ! edug_consent_install() ) {
        return edug_consent_error( 503, 'storage' );
    }
    $limited = edug_consent_rate_limit();
    if ( is_wp_error( $limited ) ) {
        return $limited;
    }
    $table = $wpdb->prefix . 'edug_consent_events';
    $receipt = strtolower( $event['receiptId'] );
    $arguments = array( strtolower( $event['eventId'] ), $receipt, $event['action'], $event['analytics'], $event['marketing'], $event['functional'] ?? false, $event['performance'] ?? false, $event['policyVersion'], gmdate( 'Y-m-d H:i:s' ) );
    $member_name = '';
    if ( $member ) {
        // Keep the receipt on a shared browser separate for each signed-in account and for guests.
        $hash = hash_hmac( 'sha256', 'consent|' . get_current_blog_id() . '|' . $member->ID . '|' . $receipt, wp_salt( 'auth' ) );
        $arguments[1] = substr( $hash, 0, 8 ) . '-' . substr( $hash, 8, 4 ) . '-4' . substr( $hash, 13, 3 ) . '-'
            . dechex( 8 | ( hexdec( $hash[16] ) & 3 ) ) . substr( $hash, 17, 3 ) . '-' . substr( $hash, 20, 12 );
        $member_name = $member->user_login;
    }
    // Retrying an event must never attach a name to an earlier anonymous decision.
    $result = $wpdb->query( $wpdb->prepare( "INSERT INTO %i (event_id,receipt_id,decision,analytics,marketing,functional,performance,policy_version,recorded_at,member_name) VALUES (%s,%s,%s,%d,%d,%d,%d,%s,%s,NULLIF(%s,'')) ON DUPLICATE KEY UPDATE event_id = event_id", $table, $arguments[0], $arguments[1], $arguments[2], $arguments[3], $arguments[4], $arguments[5], $arguments[6], $arguments[7], $arguments[8], $member_name ) );
    if ( false !== $result ) {
        wp_cache_delete( 'generation', 'edug_consent' );
    }
    return false === $result ? edug_consent_error( 503, 'storage' ) : new WP_REST_Response( null, 204 );
}

add_action( 'rest_api_init', function () {
    register_rest_route( 'engellektuel/v1', '/decisions', array(
        'methods' => WP_REST_Server::CREATABLE, 'permission_callback' => 'edug_consent_check_origin', 'callback' => 'edug_consent_write',
    ) );
} );

require_once __DIR__ . '/consent-member.php';

if ( is_admin() ) {
    require_once __DIR__ . '/consent-admin.php';
}
