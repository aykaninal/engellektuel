<?php
/** Private site-scoped decision reporting and settings. */
defined( 'ABSPATH' ) || exit;



function edug_consent_require_admin() {
    if ( ! current_user_can( 'manage_options' ) ) {
        wp_die( esc_html__( 'Sorry, you are not allowed to access this page.', 'erisim-dugmesi' ), '', array( 'response' => 403 ) );
    }
}

function edug_consent_panel_url( $args = array() ) {
    return add_query_arg( array_merge( array( 'page' => 'engellektuel-consent' ), $args ), admin_url( 'admin.php' ) );
}

add_action( 'admin_post_edug_consent_settings', function () {
    edug_consent_require_admin();
    check_admin_referer( 'edug_consent_settings' );
    $data = wp_unslash( $_POST );
    $enabled = ! empty( $data['enabled'] );
    $privacy = isset( $data['privacy'] ) && is_string( $data['privacy'] ) ? trim( $data['privacy'] ) : '';
    $valid_url = ! empty( $privacy ) && filter_var( $privacy, FILTER_VALIDATE_URL ) && edug_consent_origin( $privacy );
    if ( '' !== $privacy && ! $valid_url ) {
        $status = 'invalid';
    } elseif ( $enabled && ! edug_hosted_key() && ! edug_consent_central_configured() && ! edug_consent_install() ) {
        $status = 'storageError';
    } else {
        $ok = edug_update_consent_notice( array( 'enabled' => (int) $enabled, 'members' => empty( $data['members'] ) ? 0 : 1, 'privacy' => esc_url_raw( $privacy, array( 'https', 'http' ) ) ) );
        $status = $ok ? 'saved' : 'storageError';
    }
    wp_safe_redirect( edug_consent_panel_url( array( 'notice' => $status ) ) );
    exit;
} );

function edug_consent_filters( $input ) {
    $filters = array( 'decision' => '', 'from' => '', 'to' => '' );
    if ( isset( $input['decision'] ) && in_array( $input['decision'], edug_consent_decisions(), true ) ) {
        $filters['decision'] = $input['decision'];
    }
    foreach ( array( 'from', 'to' ) as $key ) {
        $value = $input[ $key ] ?? '';
        if ( is_string( $value ) && preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/D', $value, $parts ) && checkdate( (int) $parts[2], (int) $parts[3], (int) $parts[1] ) ) {
            $filters[ $key ] = $value;
        }
    }
    return $filters;
}

function edug_consent_totals() {
    global $wpdb;
    $table = $wpdb->prefix . 'edug_consent_events';
    $version = edug_consent_options()['policy'];
    $key = edug_consent_cache_key( 'totals', $version );
    $cached = wp_cache_get( $key, 'edug_consent' );
    if ( false !== $cached ) {
        return $cached;
    }
    $rows = $wpdb->get_results( $wpdb->prepare(
        "SELECT decision, COUNT(*) AS tally FROM %i WHERE id IN (SELECT MAX(id) FROM %i WHERE HEX(policy_version) = HEX(%s) GROUP BY receipt_id) GROUP BY decision",
        $table, $table, $version
    ) );
    $counts = array_fill_keys( edug_consent_decisions(), 0 );
    foreach ( $rows as $row ) {
        $counts[ $row->decision ] = (int) $row->tally;
    }
    if ( ! $wpdb->last_error ) {
        wp_cache_set( $key, $counts, 'edug_consent', 30 );
    }
    return $counts;
}

function edug_consent_count( $filters ) {
    global $wpdb;
    $key = edug_consent_cache_key( 'count', $filters );
    $cached = wp_cache_get( $key, 'edug_consent' );
    if ( false !== $cached ) {
        return $cached;
    }
    $from = $filters['from'] ? $filters['from'] . ' 00:00:00' : '1000-01-01 00:00:00';
    $to = $filters['to'] ? $filters['to'] . ' 23:59:59' : '9999-12-31 23:59:59';
    $table = $wpdb->prefix . 'edug_consent_events';
    $total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM %i WHERE (%s = '' OR decision = %s) AND recorded_at BETWEEN %s AND %s", $table, $filters['decision'], $filters['decision'], $from, $to ) );
    if ( ! $wpdb->last_error ) {
        wp_cache_set( $key, $total, 'edug_consent', 30 );
    }
    return $total;
}

// Never put receipt identifiers or member names in a persistent object cache.
// CSV pages advance by ID to avoid duplicates when new decisions arrive during export.
function edug_consent_rows( $filters, $limit, $offset = 0, $before = 0 ) {
    global $wpdb;
    $from = $filters['from'] ? $filters['from'] . ' 00:00:00' : '1000-01-01 00:00:00';
    $to = $filters['to'] ? $filters['to'] . ' 23:59:59' : '9999-12-31 23:59:59';
    $table = $wpdb->prefix . 'edug_consent_events';
    return $wpdb->get_results( $wpdb->prepare(
        "SELECT id, recorded_at, receipt_id, member_name, decision, functional, analytics, performance, marketing, policy_version FROM %i WHERE (%s = '' OR decision = %s) AND recorded_at BETWEEN %s AND %s AND (%d = 0 OR id < %d) ORDER BY id DESC LIMIT %d OFFSET %d",
        $table, $filters['decision'], $filters['decision'], $from, $to, $before, $before, $limit, $offset
    ) );
}

function edug_consent_csv_member( $name ) {
    $name = (string) $name;
    // A quoted CSV field can still be evaluated as a formula by spreadsheet applications.
    if ( preg_match( '/^[\t\r\n]|^\s*[=+@-]/u', $name ) ) {
        return "'" . $name;
    }
    return $name;
}

add_action( 'admin_post_edug_consent_csv', function () {
    global $wpdb;
    edug_consent_require_admin();
    check_admin_referer( 'edug_consent_csv' );
    if ( ! edug_consent_install() ) {
        wp_die( esc_html( edug_consent_copy()['storageError'] ), '', array( 'response' => 503 ) );
    }
    $filters = edug_consent_filters( wp_unslash( $_POST ) );
    $copy = edug_consent_copy();
    nocache_headers();
    header( 'Content-Type: text/csv; charset=UTF-8' );
    header( 'Content-Disposition: attachment; filename="engellektuel-consent-' . gmdate( 'Y-m-d' ) . '.csv"' );
    header( 'X-Content-Type-Options: nosniff' );
    $out = fopen( 'php://output', 'wb' );
    echo "\xEF\xBB\xBF";
    fputcsv( $out, array( $copy['date'], $copy['receipt'], $copy['decision'], $copy['analytics'], $copy['marketing'], $copy['policy'], $copy['functional'], $copy['performance'], $copy['memberName'] ), ',', '"', '' );
    $last = 0;
    do {
        $rows = edug_consent_rows( $filters, 500, 0, $last );
        if ( ! $rows ) {
            break;
        }
        foreach ( $rows as $row ) {
            fputcsv( $out, array( $row->recorded_at, $row->receipt_id, $copy[ $row->decision ], $copy[ $row->analytics ? 'yes' : 'no' ], $copy[ $row->marketing ? 'yes' : 'no' ], $row->policy_version, $copy[ $row->functional ? 'yes' : 'no' ], $copy[ $row->performance ? 'yes' : 'no' ], edug_consent_csv_member( $row->member_name ) ), ',', '"', '' );
            $last = (int) $row->id;
        }
    } while ( count( $rows ) === 500 );
    // The response stream closes at request shutdown.
    exit;
} );

function edug_consent_render_history( $input, $options, $copy ) {
    global $wpdb;
    if ( ! edug_consent_install() ) {
        echo '<p class="notice notice-error inline">' . esc_html( $copy['storageError'] ) . '</p>';
        return;
    }
    $filters = edug_consent_filters( $input );
    $total = edug_consent_count( $filters );
    $max_page = max( 1, (int) ceil( $total / 25 ) );
    $number = isset( $input['pnum'] ) && is_scalar( $input['pnum'] ) ? absint( $input['pnum'] ) : 1;
    $page = max( 1, min( $max_page, $number ) );
    $rows = edug_consent_rows( $filters, 25, ( $page - 1 ) * 25 );
    $counts = edug_consent_totals();
    ?>
      <h2><?php echo esc_html( $copy['current'] ); ?> <code dir="ltr"><?php echo esc_html( $options['policy'] ); ?></code></h2>
      <p><?php echo esc_html( $copy['latest'] ); ?></p>
      <ul style="display:flex;gap:1rem;flex-wrap:wrap">
      <?php foreach ( $counts as $key => $count ) : ?>
        <li class="card" style="margin:0;min-width:8rem"><span><?php echo esc_html( $copy[ $key ] ); ?></span><br><strong style="font-size:1.6rem"><?php echo esc_html( number_format_i18n( $count ) ); ?></strong></li>
      <?php endforeach; ?>
      </ul>
      <h2><?php echo esc_html( $copy['history'] ); ?></h2>
      <form action="<?php echo esc_url( admin_url( 'admin.php' ) ); ?>" method="get" style="display:flex;align-items:end;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem">
        <input type="hidden" name="page" value="engellektuel-consent">
        <label><?php echo esc_html( $copy['decision'] ); ?><br><select name="decision">
          <option value=""><?php echo esc_html( $copy['all'] ); ?></option>
          <?php foreach ( edug_consent_decisions() as $key ) : ?>
            <option value="<?php echo esc_attr( $key ); ?>" <?php selected( $filters['decision'], $key ); ?>><?php echo esc_html( $copy[ $key ] ); ?></option>
          <?php endforeach; ?>
        </select></label>
        <?php foreach ( array( 'from' => 'start', 'to' => 'end' ) as $field => $label ) : ?>
          <label><?php echo esc_html( $copy[ $label ] ); ?><br><input type="date" name="<?php echo esc_attr( $field ); ?>" value="<?php echo esc_attr( $filters[ $field ] ); ?>"></label>
        <?php endforeach; ?>
        <button class="button"><?php echo esc_html( $copy['filter'] ); ?></button>
      </form>
      <div style="overflow:auto"><table class="widefat striped">
        <thead><tr><?php foreach ( array( 'date', 'receipt', 'memberName', 'decision', 'functional', 'analytics', 'performance', 'marketing', 'policy' ) as $key ) : ?>
          <th scope="col"><?php echo esc_html( $copy[ $key ] ); ?></th>
        <?php endforeach; ?></tr></thead>
        <tbody>
          <?php if ( ! $rows ) : ?><tr><td colspan="9"><?php echo esc_html( $copy['empty'] ); ?></td></tr><?php endif; ?>
          <?php foreach ( $rows as $row ) : ?>
          <tr>
            <td><bdi><?php echo esc_html( $row->recorded_at ); ?></bdi></td><td><code dir="ltr"><?php echo esc_html( $row->receipt_id ); ?></code></td>
            <td><bdi><?php echo esc_html( isset( $row->member_name ) ? $row->member_name : $copy['noMember'] ); ?></bdi></td>
            <td><?php echo esc_html( $copy[ $row->decision ] ); ?></td>
            <?php foreach ( array( 'functional', 'analytics', 'performance', 'marketing' ) as $purpose ) : ?>
              <td><?php echo esc_html( $copy[ $row->$purpose ? 'yes' : 'no' ] ); ?></td>
            <?php endforeach; ?>
            <td><bdi><?php echo esc_html( $row->policy_version ); ?></bdi></td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table></div>
      <?php if ( $max_page > 1 ) : ?><p>
        <?php if ( $page > 1 ) : ?><a class="button" href="<?php echo esc_url( edug_consent_panel_url( array_merge( $filters, array( 'pnum' => $page - 1 ) ) ) ); ?>"><?php echo esc_html( $copy['previous'] ); ?></a> <?php endif; ?>
        <?php echo esc_html( number_format_i18n( $page ) . ' / ' . number_format_i18n( $max_page ) ); ?>
        <?php if ( $page < $max_page ) : ?><a class="button" href="<?php echo esc_url( edug_consent_panel_url( array_merge( $filters, array( 'pnum' => $page + 1 ) ) ) ); ?>"><?php echo esc_html( $copy['next'] ); ?></a><?php endif; ?>
      </p><?php endif; ?>
      <form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
        <input type="hidden" name="action" value="edug_consent_csv"><?php wp_nonce_field( 'edug_consent_csv' ); ?>
        <?php foreach ( $filters as $field => $value ) : ?><input type="hidden" name="<?php echo esc_attr( $field ); ?>" value="<?php echo esc_attr( $value ); ?>"><?php endforeach; ?>
        <p><button class="button"><?php echo esc_html( $copy['csv'] ); ?></button></p>
      </form>
      <hr>
    <?php
}

function edug_consent_admin() {
    edug_consent_require_admin();
    $copy = edug_consent_copy();
    $options = edug_consent_options();
    $input = array();
    foreach ( array( 'decision', 'from', 'to', 'pnum', 'notice' ) as $key ) {
        $value = filter_input( INPUT_GET, $key, FILTER_SANITIZE_FULL_SPECIAL_CHARS );
        if ( is_string( $value ) ) {
            $input[ $key ] = $value;
        }
    }
    $notice = $input['notice'] ?? '';
    ?>
    <div class="wrap ed-board">
      <?php edug_nav_header(1); ?>
      <?php if ( in_array( $notice, array( 'invalid', 'saved', 'storageError' ), true ) ) : ?>
        <div class="notice <?php echo 'saved' === $notice ? 'notice-success' : 'notice-error'; ?>" role="status"><p><?php echo esc_html( $copy[ $notice ] ); ?></p></div>
      <?php endif; ?>
      <?php if ( edug_hosted_key() ) : ?>
        <?php $hosted_copy = edug_hosted_copy(); ?>
        <p class="notice notice-info inline"><?php echo esc_html( 'tr' === substr( strtolower( get_user_locale() ), 0, 2 )
            ? 'Bağlı sitelerde çerez yönetimi hem burada hem Engellektüel panelinde açık olmalıdır. Buradan kapattığınızda çerez paneli yüklenmez.'
            : 'Connected sites require cookie management in both panels. Turning it off here prevents the cookie panel from loading.' ); ?> <a href="<?php echo esc_url( edug_hosted_panel_url() ); ?>"><?php echo esc_html( $hosted_copy['panel'] ); ?></a></p>
      <?php elseif ( edug_consent_central_configured() ) : ?>
        <p class="notice notice-info inline"><?php echo esc_html( $copy['hostedNotice'] ); ?> <code dir="ltr"><?php echo esc_html( edug_consent_member_url() ); ?></code></p>
      <?php endif; ?>
      <div class="ed-box" id="edug-consent-setup">
      <form action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" method="post">
        <input type="hidden" name="action" value="edug_consent_settings"><?php wp_nonce_field( 'edug_consent_settings' ); ?>
        <p class="ed-row"><label><input type="checkbox" role="switch" name="enabled" value="1" <?php checked( $options['enabled'], 1 ); ?>> <?php echo esc_html( $copy['enable'] ); ?></label></p>
        <p><label for="edug-policy-url"><?php echo esc_html( $copy['privacy'] ); ?></label><br><input id="edug-policy-url" placeholder="https://www.engellektuel.com/cerez-politikasi/" dir="ltr" type="url" name="privacy" class="regular-text" value="<?php echo esc_attr( $options['privacy'] ); ?>"></p>
        <p><label><input type="checkbox" name="members" value="1" <?php checked( $options['members'], 1 ); ?> aria-describedby="edug-member-help"> <?php echo esc_html( $copy['memberSetting'] ); ?></label></p>
        <p class="description" id="edug-member-help"><?php echo esc_html( $copy['memberHelp'] ); ?></p>
        <details><summary><?php echo esc_html(edug_nav_labels()[4]); ?></summary>
        <p><?php echo esc_html( $copy['tags'] ); ?></p>
        <?php foreach ( array( 'functional', 'analytics', 'performance', 'marketing' ) as $purpose ) : ?>
          <p><code dir="ltr">&lt;script type="text/plain" data-eng-consent="<?php echo esc_html( $purpose ); ?>" data-src="/<?php echo esc_html( $purpose ); ?>.js"&gt;&lt;/script&gt;</code></p>
        <?php endforeach; ?>
        </details>
        <?php submit_button( $copy['save'] ); ?>
      </form>
      </div>
      <?php if ($options['enabled']) : ?>
        <div class="ed-box">
        <p class="description"><?php echo esc_html( 'tr' === substr(strtolower(get_user_locale()),0,2)
            ? 'Sayfada dört isteğe bağlı çerez kategorisinin yalnızca bir kısmı kullanılıyorsa “Tümünü kabul et” seçimi de özel tercih olarak kaydedilir. Kullanılmayan kategorilere izin verilmez.'
            : 'When fewer than four optional categories are present, accepting all available categories is recorded as a custom choice. Unused categories remain disabled.' ); ?></p>
        <?php edug_consent_render_history( $input, $options, $copy ); ?>
        </div>
      <?php endif; ?>
    </div>
    <?php
}
