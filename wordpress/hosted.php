<?php
/** Optional connection to the per-site installer issued by the Engellektuel owner panel. */
defined( 'ABSPATH' ) || exit;

define( 'EDUG_HOSTED_ORIGIN', 'https://erisim-dugmesi-aykan.aykaninal.chatgpt.site' );

// Use the canonical public host directly so browsers never redirect cross-origin preflights.
function edug_hosted_script_url( $key ) {
    return 'https://engellektuel.com/menu.js';
}

function edug_hosted_origin( $url ) {
    $parts = wp_parse_url( $url );
    if ( empty( $parts['host'] ) || ! in_array( $parts['scheme'] ?? '', array( 'https', 'http' ), true ) || isset( $parts['user'] ) || isset( $parts['pass'] ) ) {
        return '';
    }
    $origin = $parts['scheme'] . '://' . strtolower( $parts['host'] );
    $default_port = 'https' === $parts['scheme'] ? 443 : 80;
    return isset( $parts['port'] ) && $default_port !== $parts['port'] ? $origin . ':' . $parts['port'] : $origin;
}

function edug_hosted_matches_origin( $origin ) {
    if ( ! $origin || edug_hosted_origin( home_url( '/' ) ) !== $origin ) {
        return false;
    }
    // A clone or an alias can serve the original home URL from a different browser host.
    if ( isset( $_SERVER['HTTP_HOST'] ) ) {
        $host = strtolower( (string) wp_unslash( $_SERVER['HTTP_HOST'] ) );
        $scheme = wp_parse_url( $origin, PHP_URL_SCHEME );
        return edug_hosted_origin( $scheme . '://' . $host ) === $origin;
    }
    return true;
}

// Personalized downloads add this small public manifest. Generic updates omit it.
function edug_hosted_manifest() {
    static $loaded = false, $manifest = null;
    if ( $loaded ) {
        return $manifest;
    }
    $loaded = true;
    $file = __DIR__ . '/engellektuel-site.json';
    if ( ! is_readable( $file ) ) {
        return null;
    }
    $raw = file_get_contents( $file, false, null, 0, 2049 );
    $data = is_string( $raw ) && strlen( $raw ) <= 2048 ? json_decode( $raw, true ) : null;
    if ( ! is_array( $data ) || count( $data ) !== 2 || ! isset( $data['siteKey'], $data['origin'] )
        || ! is_string( $data['siteKey'] ) || ! wp_is_uuid( $data['siteKey'], 4 )
        || ! is_string( $data['origin'] ) || '' === $data['origin'] || edug_hosted_origin( $data['origin'] ) !== $data['origin'] ) {
        return null;
    }
    $manifest = array( 'siteKey' => strtolower( $data['siteKey'] ), 'origin' => $data['origin'] );
    return $manifest;
}

function edug_hosted_key() {
    $manifest = edug_hosted_manifest();
    $manual = get_option( 'edug_hosted_site', '' );
    if ( is_string( $manual ) && wp_is_uuid( strtolower( $manual ), 4 ) ) {
        $key = strtolower( $manual );
        $binding = get_option( 'edug_hosted_manual_binding', array() );
        if ( $manifest && $key === $manifest['siteKey'] && ! edug_hosted_matches_origin( $manifest['origin'] ) ) {
            return '';
        }
        $origin = isset( $binding['siteKey'], $binding['origin'] ) && $binding['siteKey'] === $key
            ? $binding['origin'] : edug_hosted_origin( home_url( '/' ) );
        return edug_hosted_matches_origin( $origin ) ? $key : '';
    }
    $saved = get_option( 'edug_hosted_package', false );
    if ( false === $saved && $manifest && edug_hosted_matches_origin( $manifest['origin'] ) ) {
        // add_option also covers in-place updates: concurrent first visits cannot replace an existing choice.
        if ( add_option( 'edug_hosted_package', $manifest ) ) {
            return $manifest['siteKey'];
        }
        $saved = get_option( 'edug_hosted_package', false );
    }
    if ( is_array( $saved ) && isset( $saved['siteKey'], $saved['origin'] )
        && edug_hosted_matches_origin( $saved['origin'] ) && is_string( $saved['siteKey'] ) && wp_is_uuid( $saved['siteKey'], 4 ) ) {
        return $saved['siteKey'];
    }
    return '';
}

// On a different host a personalized package must not masquerade as the default local widget.
function edug_hosted_mismatched_origin() {
    $package = edug_hosted_manifest() ?: get_option( 'edug_hosted_package', false );
    return is_array( $package ) && ! empty( $package['origin'] ) && ! edug_hosted_matches_origin( $package['origin'] ) ? $package['origin'] : '';
}

function edug_hosted_copy() {
    static $catalog;
    if ( ! isset( $catalog ) ) {
        $catalog = require __DIR__ . '/hosted-locales.php';
    }
    $language = strtolower( explode( '-', str_replace( '_', '-', get_user_locale() ) )[0] );
    return $catalog[ $language ] ?? $catalog['en'];
}

function edug_hosted_panel_url() {
    $key = edug_hosted_key();
    $params = array( 'lang' => strtolower( explode( '_', str_replace( '-', '_', get_user_locale() ) )[0] ) );
    if ( $key ) {
        $params['site'] = $key;
    }
    $params['engellektuel_account'] = '1';
    return add_query_arg( $params, 'https://www.engellektuel.com/' );
}

// Only extract the identifier. No HTML, user-supplied attributes or URL is ever stored or executed.
function edug_hosted_parse_code( $input ) {
    if ( ! is_string( $input ) || strlen( $input ) > 2048 ) {
        return '';
    }
    $url = trim( $input );
    if ( isset( $url[0] ) && '<' === $url[0] ) {
        $attributes = '(?:src|data-eng-site|crossorigin|referrerpolicy|data-member-endpoint|data-service|data-icon)\s*=\s*(?:"[^"<>]*"|\'[^\'<>]*\')';
        if ( ! preg_match( '~^<script(?:\s+defer)?(?:\s+' . $attributes . ')+\s*>\s*</script\s*>$~iD', $url )
            || 1 !== preg_match_all( '~\ssrc\s*=~i', $url ) ) {
            return '';
        }
        $tag = new WP_HTML_Tag_Processor( $url );
        if ( ! $tag->next_tag( 'SCRIPT' ) ) {
            return '';
        }
        $url = $tag->get_attribute( 'src' );
        if ( 'https://engellektuel.com/menu.js' === $url && 1 === preg_match_all( '~\sdata-eng-site\s*=~i', $input ) ) {
            $key = $tag->get_attribute( 'data-eng-site' );
            return is_string($key) && wp_is_uuid(strtolower($key),4) ? strtolower($key) : '';
        }
    }
    if ( is_string( $url ) && preg_match( '~^https://(?:www\.)?engellektuel\.com/\?eng_embed=([a-fA-F0-9-]{36})$~D', $url, $branded ) ) {
        return wp_is_uuid( strtolower( $branded[1] ), 4 ) ? strtolower( $branded[1] ) : '';
    }
    $base = preg_quote( EDUG_HOSTED_ORIGIN, '~' );
    if ( ! is_string( $url ) || ! preg_match( '~^' . $base . '/embed/([a-fA-F0-9-]{36})\.js$~D', $url, $matches ) || ! wp_is_uuid( strtolower( $matches[1] ), 4 ) ) {
        return '';
    }
    return strtolower( $matches[1] );
}

function edug_hosted_verify( $key ) {
    $origin = edug_hosted_origin( home_url( '/' ) );
    if ( ! $origin ) {
        return 'mismatch';
    }
    // The public config route checks the registered website's exact Origin. This is one
    // bounded request to the service, made only when an administrator saves a connection.
    $response = wp_remote_get( 'https://engellektuel.com/?eng_widget_api=config&site=' . rawurlencode( $key ) . '&services=1', array(
        'headers' => array( 'Origin' => $origin, 'Accept' => 'application/json' ),
        'timeout' => 5, 'redirection' => 0, 'limit_response_size' => 8192,
    ) );
    $status = wp_remote_retrieve_response_code( $response );
    if ( in_array( (int) $status, array( 403, 404 ), true ) ) {
        return 'mismatch';
    }
    $config = json_decode( wp_remote_retrieve_body( $response ), true );
    if ( 200 !== (int) $status || ! is_array( $config ) || ! in_array( $config['serviceMode'] ?? '', array( 'both', 'accessibility', 'cookies' ), true ) ) {
        return 'temporary';
    }
    return 'connected';
}

add_action( 'admin_post_edug_hosted_settings', function () {
    if ( ! current_user_can( 'manage_options' ) ) {
        wp_die( esc_html__( 'Sorry, you are not allowed to access this page.' ), '', array( 'response' => 403 ) );
    }
    check_admin_referer( 'edug_hosted_settings' );
    if ( isset( $_POST['disconnect'] ) ) {
        // A subsequent page load must keep the owner's explicit disconnect.
        if ( edug_hosted_manifest() || false !== get_option( 'edug_hosted_package', false ) ) {
            update_option( 'edug_hosted_package', 'disconnected' );
        }
        delete_option( 'edug_hosted_site' );
        delete_option( 'edug_hosted_manual_binding' );
        $notice = 'disconnected';
    } else {
        $key = edug_hosted_parse_code( wp_unslash( $_POST['installation'] ?? '' ) );
        $notice = $key ? edug_hosted_verify( $key ) : 'invalid';
        if ( 'connected' === $notice ) {
            update_option( 'edug_hosted_manual_binding', array( 'siteKey' => $key, 'origin' => edug_hosted_origin( home_url( '/' ) ) ) );
            update_option( 'edug_hosted_site', $key );
        }
    }
    $destination = add_query_arg( array( 'page' => 'erisim-dugmesi', 'connection' => $notice ), admin_url( 'options-general.php' ) );
    wp_safe_redirect( $destination );
    exit;
} );
