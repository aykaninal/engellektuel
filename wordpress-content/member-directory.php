<?php
namespace Engellektuel\Icerik\Members;

use function Engellektuel\Icerik\Announcements\on_project_site;
use const Engellektuel\Icerik\ACCOUNT_ORIGIN;

defined('ABSPATH') || exit;

const SLUG = 'engellektuel-members';
const SCOPE = 'engellektuel-member-directory-v1';

function keypair() {
    // The site's installation-specific salt never leaves WordPress. The distributed ZIP contains no private key.
    return sodium_crypto_sign_seed_keypair(hash_hmac('sha256', SCOPE, wp_salt('auth'), true));
}

add_action('rest_api_init', static function () {
    if (!on_project_site()) {
        return;
    }
    register_rest_route('engellektuel/v1', '/member-directory-key', array(
        'methods' => 'GET', 'permission_callback' => '__return_true',
        'callback' => static function () {
            return rest_ensure_response(array('publicKey'=>bin2hex(sodium_crypto_sign_publickey(keypair()))));
        },
    ));
});

function label($tr, $en) {
    return substr(get_user_locale(), 0, 2) === 'tr' ? $tr : $en;
}

function title() {
    return label('Engellektuel üyeleri ve siteleri', 'Engellektuel members and sites');
}

add_action('admin_menu', static function () {
    if (on_project_site() && current_user_can('manage_options') && current_user_can('list_users')) {
        add_users_page(title(), title(), 'manage_options', SLUG, __NAMESPACE__ . '\\render');
    }
});

function directory_page($page) {
    if (!on_project_site() || !current_user_can('manage_options') || !current_user_can('list_users')) {
        return new \WP_Error('forbidden');
    }
    $expiry = (string) (time() + 60);
    $nonce = bin2hex(random_bytes(16));
    $claim = implode("\n", array(SCOPE, $page, $expiry, $nonce));
    $signature = sodium_crypto_sign_detached($claim, sodium_crypto_sign_secretkey(keypair()));
    $response = wp_safe_remote_get(add_query_arg('page', $page, ACCOUNT_ORIGIN . '/api/central/management/members'), array(
        'timeout'=>12, 'redirection'=>0, 'limit_response_size'=>524288,
        'headers'=>array('Accept'=>'application/json', 'X-Engellektuel-Signature'=>bin2hex($signature),
            'X-Engellektuel-Expires'=>$expiry, 'X-Engellektuel-Nonce'=>$nonce),
    ));
    $data = is_wp_error($response) ? null : json_decode(wp_remote_retrieve_body($response), true);
    if (!is_array($data) || wp_remote_retrieve_response_code($response) !== 200 || !is_array($data['rows'] ?? null)
        || ($data['page'] ?? 0) !== $page || ($data['pageSize'] ?? 0) !== 25 || !is_int($data['total'] ?? null)) {
        return new \WP_Error('unavailable');
    }
    return $data;
}

function date_value($input) {
    $time = is_string($input) ? strtotime($input) : false;
    return $time === false ? '—' : wp_date(get_option('date_format'), $time);
}

function render() {
    if (!current_user_can('manage_options') || !current_user_can('list_users') || !on_project_site()) {
        wp_die(esc_html(label('Erişim yetkiniz yok.', 'Access denied.')), '', array('response'=>403));
    }
    $n = isset($_GET['paged']) && is_string($_GET['paged']) && preg_match('/^[1-9][0-9]{0,6}$/D', $_GET['paged']) ? (int) $_GET['paged'] : 1;
    $data = directory_page($n);
    echo '<div class="wrap"><h1>' . esc_html(title()) . '</h1>';
    echo '<p>' . esc_html(label('Üyelik panelinde açılan hesaplar ve bu hesaplara ekli siteler burada listelenir.', 'Accounts created in the member panel and the sites attached to them appear here.')) . '</p>';
    if (is_wp_error($data)) {
        echo '<div class="notice notice-error"><p>' . esc_html(label('Üye kayıtları şu anda okunamadı. Yeniden denemek için sayfayı yenileyin.', 'Member records could not be read. Refresh the page to try again.')) . '</p></div></div>';
        return;
    }
    if (!$data['total']) {
        echo '<p>' . esc_html(label('Henüz kayıtlı üye veya site yok.', 'No members or sites have been registered yet.')) . '</p></div>';
        return;
    }
    $services = array('accessibility'=>label('Erişilebilirlik','Accessibility'), 'cookies'=>label('Çerez yönetimi','Cookie preferences'), 'both'=>label('Erişilebilirlik ve çerez','Accessibility and cookies'));
    echo '<div style="overflow-x:auto"><table class="widefat striped"><caption class="screen-reader-text">' . esc_html(title()) . '</caption><thead><tr>';
    foreach (array(label('Üye', 'Member'), label('İletişim', 'Contact'), label('Üyelik tarihi', 'Registration date'), label('Site', 'Site'), label('Hizmet', 'Service'), label('Site ekleme tarihi', 'Site added')) as $heading) {
        echo '<th scope="col">' . esc_html($heading) . '</th>';
    }
    echo '</tr></thead><tbody>';
    foreach ($data['rows'] as $row) {
        $name = trim(($row['firstName'] ?? '') . ' ' . ($row['lastName'] ?? ''));
        echo '<tr><th scope="row">' . esc_html($name ?: label('Önceki kurulum', 'Earlier installation'));
        if (!empty($row['accountType'])) {
            $type = $row['accountType'] === 'corporate' ? label('Kurumsal', 'Business') : label('Bireysel', 'Personal');
            echo '<br><small>' . esc_html($type . (!empty($row['company']) ? ' · ' . $row['company'] : '')) . '</small>';
        }
        echo '</th><td>' . esc_html($row['email'] ?: '—');
        if (!empty($row['phone'])) {
            echo '<br>' . esc_html($row['phone']);
        }
        echo '</td><td>' . esc_html(date_value($row['registeredAt'])) . '</td><td>';
        if (!empty($row['origin'])) {
            echo '<a href="' . esc_url($row['origin'], array('http','https')) . '" rel="noreferrer">' . esc_html($row['origin']) . '</a>';
            if (!empty($row['siteName']) && $row['siteName'] !== wp_parse_url($row['origin'], PHP_URL_HOST)) {
                echo '<br><small>' . esc_html($row['siteName']) . '</small>';
            }
        } else {
            echo '—';
        }
        echo '</td><td>' . esc_html($services[$row['service']] ?? '—') . '</td><td>' . esc_html(date_value($row['addedAt'])) . '</td></tr>';
    }
    echo '</tbody></table></div>';
    $pages = (int) ceil($data['total'] / $data['pageSize']);
    if ($pages > 1 || $n > 1) {
        $nav = paginate_links(array('base'=>admin_url('users.php?page=' . SLUG . '&paged=%#%'), 'format'=>'', 'total'=>max(1,$pages), 'current'=>min($n,$pages), 'type'=>'list'));
        echo '<nav aria-label="' . esc_attr(label('Üye listesi sayfaları','Member directory pages')) . '">' . wp_kses_post($nav ?: '') . '</nav>';
    }
    echo '</div>';
}
