<?php
/**
 * Plugin Name: Engellektuel
 * Description: Erişilebilirlik menüsünü ve çerez tercihlerini tek yerden yönetin.
 * Update URI: https://engellektuel.com/erisim-dugmesi/
 * Version: 1.14.0
 * Author: __CONTACT_NAME__
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: erisim-dugmesi
 * Requires at least: 6.2
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

define( 'EDUG_VERSION', '1.14.0' );
require_once __DIR__ . '/hosted.php';
require_once __DIR__ . '/consent.php';
register_activation_hook( __FILE__, 'edug_hosted_key' );
// Local consent provisions its optional reporting tables when the administrator uses it.

function edug_defaults() {
    return array( 'enabled' => 1, 'language' => 'auto', 'position' => 'right', 'color' => 'iris', 'icon' => 'brand', 'credits' => 0, 'wp_icon' => 0 );
}

function edug_choices() {
    return array(
        'language' => array(
            'auto' => 'auto', 'tr' => 'Türkçe', 'en' => 'English', 'ru' => 'Русский', 'de' => 'Deutsch', 'es' => 'Español',
            'fr' => 'Français', 'el' => 'Ελληνικά', 'az' => 'Azərbaycanca', 'tk' => 'Türkmençe',
            'ar' => 'العربية', 'fa' => 'فارسی', 'zh' => '简体中文',
        ),
        'icon'     => array( 'brand' => 'iconBrand', 'person' => 'iconPerson', 'eye' => 'iconEye' ),
        'position' => array(
            'right' => 'right', 'left' => 'left', 'top-right' => 'topRight', 'top-left' => 'topLeft',
            'middle-right' => 'middleRight', 'middle-left' => 'middleLeft',
        ),
        'color'    => array( 'iris' => 'iris', 'teal' => 'teal', 'ink' => 'ink', 'berry' => 'berry' ),
    );
}

function edug_clean( $raw ) {
    $raw = is_array( $raw ) ? $raw : array();
    $out = edug_defaults();
    $out['credits'] = empty($raw['credits']) ? 0 : 1;
    $out['wp_icon'] = ! empty( $raw['wp_icon'] ) && isset( $raw['icon'] ) && in_array( $raw['icon'], array( 'brand', 'person', 'eye' ), true ) ? 1 : 0;
    if ( isset( $raw['icon'] ) && 'panel' === $raw['icon'] ) {
        $old = get_option( 'edug_settings', array() );
        $raw['icon'] = $old['icon'] ?? 'brand';
    }
    $out['enabled'] = empty( $raw['enabled'] ) ? 0 : 1;
    foreach ( edug_choices() as $field => $options ) {
        if ( isset( $raw[ $field ] ) && is_string( $raw[ $field ] ) && isset( $options[ $raw[ $field ] ] ) ) {
            $out[ $field ] = $raw[ $field ];
        }
    }
    return $out;
}

function edug_options() {
    return edug_clean( wp_parse_args( get_option( 'edug_settings', array() ), edug_defaults() ) );
}

function edug_widget_url() {
    return plugins_url( 'assets/erisim-dugmesi-1124.js', __FILE__ );
}

// Legacy read-only URL. Serve the packaged asset via the normal static URL.
add_action( 'init', static function () {
    if ( 'widget-v1' !== filter_input( INPUT_GET, 'edug_asset', FILTER_SANITIZE_FULL_SPECIAL_CHARS ) ) {
        return;
    }
    wp_safe_redirect( edug_widget_url(), 302 );
    exit;
}, 0 );

add_action( 'wp_enqueue_scripts', function () {
    $key = edug_hosted_key();
    if ( $key ) {
        $settings = edug_options();
        if ( ! $settings['enabled'] && ! edug_consent_options()['enabled'] ) return;
        if ( $settings['enabled'] && $settings['wp_icon'] ) {
            wp_enqueue_script( 'edug-wp-icon', plugins_url( 'assets/wp-icon.js', __FILE__ ), array(), EDUG_VERSION, false );
        }
        wp_enqueue_script( 'engellektuel-hosted', plugins_url( 'assets/engellektuel-loader-1124.js', __FILE__ ), array(), EDUG_VERSION, false );
    } elseif ( edug_options()['enabled'] && ( ! edug_hosted_mismatched_origin() || false !== get_option( 'edug_settings', false ) ) ) {
        wp_enqueue_script( 'erisim-dugmesi', edug_widget_url(), array(), EDUG_VERSION, false );
    }
}, 0 );

add_filter( 'script_loader_tag', function ( $tag, $handle ) {
    if ( ! in_array( $handle, array( 'engellektuel-hosted', 'erisim-dugmesi', 'edug-wp-icon' ), true ) ) {
        return $tag;
    }
    $processor = new WP_HTML_Tag_Processor( $tag );
    if ( ! $processor->next_tag( 'SCRIPT' ) ) {
        return $tag;
    }
    $processor->set_attribute('data-brand-folder',plugins_url('assets/brand123/', __FILE__));
    $settings = edug_options();
    $processor->set_attribute('data-credits', (string) $settings['credits']);
    foreach ( array( 'language', 'position', 'color' ) as $field ) {
        $processor->set_attribute( 'data-' . $field, $settings[ $field ] );
    }
    if ( 'engellektuel-hosted' === $handle ) {
        $processor->set_attribute( 'data-eng-menu', edug_widget_url() );
        $processor->set_attribute( 'data-eng-site', edug_hosted_key() );
        $processor->set_attribute( 'defer', 'defer' );
        $processor->set_attribute( 'data-no-optimize', '1' );
        $processor->set_attribute( 'data-cfasync', 'false' );
        if ( $settings['wp_icon'] ) $processor->set_attribute('data-icon', $settings['icon']);
        if ( ! $settings['enabled'] ) {
            $processor->set_attribute( 'data-widget-disabled', 'true' );
        }
        $eng_privacy = get_option( 'edug_consent_options', array() );
        if ( ! empty( $eng_privacy['privacy'] ) && edug_consent_origin( $eng_privacy['privacy'] ) ) {
            $processor->set_attribute( 'data-privacy', esc_url_raw( $eng_privacy['privacy'], array( 'https', 'http' ) ) );
        }
        if ( ! edug_consent_options()['enabled'] ) {
            $processor->set_attribute( 'data-consent-disabled', 'true' );
        }

        $processor->set_attribute( 'referrerpolicy', 'origin' );
        $processor->set_attribute( 'data-member-endpoint', edug_consent_central_configured() ? edug_consent_member_url() : '' );
        return $processor->get_updated_html();
    }
    if ( 'erisim-dugmesi' === $handle ) {
        $processor->set_attribute( 'defer', 'defer' );
        $processor->set_attribute( 'data-no-optimize', '1' );
        $processor->set_attribute( 'data-no-defer', '1' );
        $processor->set_attribute( 'data-cfasync', 'false' );
    }
    $processor->set_attribute( 'data-icon', $settings['icon'] );
    return $processor->get_updated_html();
}, 10, 2 );

add_action( 'admin_init', function () {
    register_setting( 'edug_group', 'edug_settings', array(
        'type' => 'array', 'sanitize_callback' => 'edug_clean', 'default' => edug_defaults(),
    ) );
} );

require_once __DIR__ . '/admin-nav.php';
require_once __DIR__ . '/cloud-client.php';
require_once __DIR__ . '/updates.php';
register_deactivation_hook(__FILE__, static function(){ wp_clear_scheduled_hook('edug_cloud_tick'); });
register_activation_hook(__FILE__, 'edug_cloud_schedule');

add_action( 'admin_enqueue_scripts', function ( $hook ) {
    if ( 'toplevel_page_erisim-dugmesi' !== $hook ) {
        return;
    }
    wp_enqueue_style( 'engellektuel-flags', plugins_url( 'assets/engellektuel-flags.css', __FILE__ ), array(), EDUG_VERSION );
    wp_add_inline_style( 'engellektuel-flags', '
        .edug-appearance{--edug-colour:#4b41bd}
        .edug-appearance[data-edug-color=teal]{--edug-colour:#16665e}
        .edug-appearance[data-edug-color=ink]{--edug-colour:#25324e}
        .edug-appearance[data-edug-color=berry]{--edug-colour:#913859}
        .edug-swatch{display:inline-block;width:24px;height:24px;vertical-align:middle;margin-inline-start:7px;border:1px solid #fff;border-radius:50%;background:var(--edug-colour);outline:1px solid #787c82}
        .edug-icons{display:flex;flex-wrap:wrap;gap:8px}
        .edug-icons label{display:inline-flex;align-items:center;gap:8px;border:1px solid #8c8f94;border-radius:6px;padding:6px 10px;background:#fff;cursor:pointer}
        .edug-icons label:has(input:checked){border-color:#40399b;box-shadow:inset 0 0 0 1px #40399b}
        .edug-icons input[type=radio]{margin:0}
        .edug-icon-preview{width:32px;height:32px;flex-shrink:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--edug-colour);color:white}
        .edug-icon-preview svg,.edug-icon-preview img{width:23px;height:23px;display:block}
    ' );
    wp_enqueue_script( 'engellektuel-flags', plugins_url( 'assets/engellektuel-flags.js', __FILE__ ), array(), EDUG_VERSION, true );
    wp_enqueue_script( 'engellektuel-admin-flags', plugins_url( 'assets/flags-admin.js', __FILE__ ), array( 'engellektuel-flags' ), EDUG_VERSION, true );
} );

function edug_admin() {
    if ( ! current_user_can( 'manage_options' ) ) {
        return;
    }
    $settings = edug_options();
    $translations = require __DIR__ . '/admin-locales.php';
    $locale = strtolower( explode( '-', str_replace( '_', '-', get_user_locale() ) )[0] );
    $copy = isset( $translations[ $locale ] ) ? $translations[ $locale ] : $translations['en'];
    $options = edug_choices();
    $bound = (bool) edug_hosted_key();
    ?>
    <div class="wrap ed-board">
      <?php edug_nav_header(0); settings_errors(); edug_cloud_controls(); edug_update_card(); ?>
      <?php if ( $bound ) : $service = edug_hosted_copy(); ?>
        <form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
          <?php wp_nonce_field( 'edug_hosted_settings' ); ?>
          <input type="hidden" name="action" value="edug_hosted_settings">
          <?php submit_button( $service['disconnect'], 'secondary', 'disconnect', false ); ?>
        </form>
      <?php endif; ?>
      <div class="ed-box">
      <?php if ( ! $bound && edug_hosted_mismatched_origin() ) : ?>
        <p class="notice notice-error inline"><?php echo esc_html( $copy['wrongSite'] ); ?> <bdi><?php echo esc_html( edug_hosted_mismatched_origin() ); ?></bdi></p>
      <?php endif; ?>

      <p><?php echo esc_html( $copy['intro'] ); ?></p>
      <form class="edug-appearance" data-edug-color="<?php echo esc_attr( $settings['color'] ); ?>" action="options.php" method="post">
        <?php settings_fields( 'edug_group' ); ?>
        <table class="form-table" role="presentation"><tbody>
          <tr><th scope="row"><?php echo esc_html( $copy['menu'] ); ?></th><td><label><input type="checkbox" role="switch" name="edug_settings[enabled]" value="1" <?php checked( $settings['enabled'], 1 ); ?>> <?php echo esc_html( $copy['enable'] ); ?></label></td></tr>
          <tr><th scope="row" id="edug-icon-heading"><?php echo esc_html( $copy['icon'] ); ?></th><td>
            <fieldset aria-labelledby="edug-icon-heading">
              <div class="edug-icons">
                <?php if ( $bound ) : ?>
                  <label><input type="radio" name="edug_settings[icon]" value="panel" <?php checked( $settings['wp_icon'], 0 ); ?>>Engellektuel.com</label>
                  <input type="hidden" name="edug_settings[wp_icon]" value="1">
                <?php endif; ?>
                <?php foreach ( $options['icon'] as $key => $label ) : ?>
                  <label>
                    <input type="radio" name="edug_settings[icon]" value="<?php echo esc_attr( $key ); ?>" <?php checked( ! $bound || $settings['wp_icon'] ? $settings['icon'] : 'panel', $key ); ?>>
                    <span class="edug-icon-preview" aria-hidden="true">
                      <?php if ( 'brand' === $key ) : ?>
                        <img alt="" src="<?php echo esc_url( plugins_url( 'assets/launcher-mark.svg', __FILE__ ) ); ?>">
                      <?php else : ?>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                          <?php if ( 'person' === $key ) : ?>
                            <circle cx="12" cy="4.4" r="2"/><path d="M3 8.5c6.2 2.2 11.8 2.2 18 0M12 10v5m0-1-5 7m5-7 5 7"/>
                          <?php else : ?>
                            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>
                          <?php endif; ?>
                        </svg>
                      <?php endif; ?>
                    </span>
                    <?php echo esc_html( $copy[ $label ] ); ?>
                  </label>
                <?php endforeach; ?>
              </div>
            </fieldset>
          </td></tr>
          <?php foreach ( array( 'language', 'position', 'color' ) as $field ) : ?>
            <tr><th scope="row"><label for="edug-<?php echo esc_attr( $field ); ?>"><?php echo esc_html( $copy[ $field ] ); ?></label></th><td>
              <select id="edug-<?php echo esc_attr( $field ); ?>" name="edug_settings[<?php echo esc_attr( $field ); ?>]">
                <?php foreach ( $options[ $field ] as $key => $text ) : ?>
                  <option value="<?php echo esc_attr( $key ); ?>" <?php selected( $settings[ $field ], $key ); ?>><?php echo esc_html( $copy[ $text ] ?? $text ); ?></option>
                <?php endforeach; ?>
              </select>
              <?php if ( 'color' === $field ) : ?>
                <span class="edug-swatch" aria-hidden="true"></span>
              <?php endif; ?>
              <?php if ( 'language' === $field ) : ?>
                <p class="description"><?php echo esc_html( $copy['languageHint'] ); ?></p>
              <?php endif; ?>
            </td></tr>
          <?php endforeach; ?>
        </tbody></table>
        <p><label><input type="checkbox" name="edug_settings[credits]" value="1" <?php checked($settings['credits'],1); ?>> <?php echo esc_html( strpos(get_user_locale(),'tr') === 0 ? 'Yerel modda menüde ve çerez bildiriminde Engellektüel tanıtımını, site ve kılavuz bağlantılarını göster' : 'In local mode show Engellektüel credits, website and guide links in the menu and cookie notice' ); ?></label></p>
        <?php submit_button( $copy['save'] ); ?>
      </form></div>
      <?php wp_enqueue_script('edug-check', plugins_url('assets/diagnose.js',__FILE__),array(),EDUG_VERSION,true); ?>
      <button type="button" class="button" id="ed-check" data-site="<?php echo esc_url(add_query_arg('edug_check',time(),home_url('/'))); ?>">Sitede kontrol et</button>
      <p role="status" id="ed-info"></p>
      <iframe hidden id="ed-frame" title="Ana sayfa kontrolü" width="100%" height="520"></iframe>
      </div>
    <?php
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), function ( $links ) {
    array_unshift( $links, '<a href="' . esc_url( admin_url( 'admin.php?page=erisim-dugmesi' ) ) . '">' . esc_html__( 'Settings', 'erisim-dugmesi' ) . '</a>' );
    return $links;
} );

function edug_print_missing_widget() {
    if (is_admin() || wp_script_is('erisim-dugmesi','done') || !wp_script_is('erisim-dugmesi','enqueued')) return;
    wp_print_scripts(array('erisim-dugmesi'));
}
add_action('wp_body_open','edug_print_missing_widget',5);
add_action('wp_footer','edug_print_missing_widget',5);
