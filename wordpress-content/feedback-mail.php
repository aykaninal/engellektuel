<?php
namespace Engellektuel\Icerik\Support;

defined('ABSPATH') || exit;
const CENTRAL = 'https://erisim-dugmesi-aykan.aykaninal.chatgpt.site/api/central/support-mail/';
const RECIPIENT = 'destek@engellektuel.com';
const CRON = 'engellektuel_support_notifications';
const GROUP = 'engellektuel/v1';

function answer($value, $status) {
    $response = new \WP_REST_Response($value, $status);
    $response->header('Cache-Control', 'no-store');
    return $response;
}

function recovery_message($lang, $secret, $first_name = '') {
    $copy = array(
        'tr' => array('Üye parolanızı yenileyin', 'Yeni parolanızı belirlemek için bu bağlantıyı açın.', 'Bağlantı, isteğinizden itibaren 30 dakika geçerlidir ve bir kez kullanılabilir. Bu isteği siz yapmadıysanız bu e-postayı dikkate almayın.'),
        'en' => array('Reset your member password', 'Open this link to choose a new password.', 'This single-use link expires 30 minutes after your request. If you did not request a reset, you can ignore this email.'),
        'de' => array('Mitgliedspasswort zurücksetzen', 'Öffnen Sie diesen Link, um ein neues Passwort festzulegen.', 'Der Link ist ab Ihrer Anfrage 30 Minuten und nur einmal gültig. Falls Sie dies nicht angefordert haben, ignorieren Sie diese E-Mail.'),
        'fr' => array('Réinitialisez votre mot de passe', 'Ouvrez ce lien pour choisir un nouveau mot de passe.', 'Ce lien à usage unique expire 30 minutes après votre demande. Si vous n’avez rien demandé, ignorez cet e-mail.'),
        'el' => array('Επαναφορά κωδικού μέλους', 'Ανοίξτε τον σύνδεσμο για να ορίσετε νέο κωδικό.', 'Ο σύνδεσμος ισχύει μία φορά για 30 λεπτά από το αίτημα. Αν δεν το ζητήσατε, αγνοήστε αυτό το μήνυμα.'),
        'ru' => array('Сброс пароля участника', 'Откройте ссылку, чтобы задать новый пароль.', 'Одноразовая ссылка действует 30 минут с момента запроса. Если вы не запрашивали сброс, проигнорируйте это письмо.'),
        'az' => array('Üzvlük parolunuzu yeniləyin', 'Yeni parol təyin etmək üçün keçidi açın.', 'Birdəfəlik keçid sorğunuzdan sonra 30 dəqiqə qüvvədədir. Sorğunu siz göndərməmisinizsə, bu məktubu nəzərə almayın.'),
        'tk' => array('Agzalyk parolyňyzy täzeläň', 'Täze parol bellemek üçin şu baglanyşygy açyň.', 'Bir gezeklik baglanyşyk haýyşdan soň 30 minut güýjünde bolýar. Muny siz soramadyk bolsaňyz, bu haty hasaba almaň.'),
        'ar' => array('إعادة تعيين كلمة مرور العضوية', 'افتح الرابط لاختيار كلمة مرور جديدة.', 'هذا الرابط صالح للاستخدام مرة واحدة ولمدة 30 دقيقة من وقت الطلب. إذا لم تطلب ذلك، فتجاهل هذه الرسالة.'),
        'fa' => array('بازنشانی گذرواژه عضویت', 'برای تعیین گذرواژه جدید، این پیوند را باز کنید.', 'این پیوند یک‌بارمصرف تا ۳۰ دقیقه پس از درخواست معتبر است. اگر شما این درخواست را ثبت نکرده‌اید، این پیام را نادیده بگیرید.'),
        'zh' => array('重置会员密码', '打开以下链接设置新密码。', '此链接仅可使用一次，自请求起 30 分钟内有效。如果您没有申请重置密码，请忽略此邮件。'),
    );
    $lang = isset($copy[$lang]) ? $lang : 'tr';
    list($subject, $intro, $expiry) = $copy[$lang];
    $url = add_query_arg(array('engellektuel_account' => '1', 'account' => 'reset', 'lang' => $lang), home_url('/', 'https'));
    $greetings = array('tr'=>'Merhaba %s,', 'en'=>'Hello %s,', 'de'=>'Hallo %s,', 'fr'=>'Bonjour %s,',
        'ru'=>'Здравствуйте, %s!', 'az'=>'Salam, %s!', 'tk'=>'Salam, %s!', 'el'=>'Γεια σας %s,',
        'ar'=>'مرحبًا %s،', 'fa'=>'سلام %s،', 'zh'=>'%s，您好！');
    $greeting = $first_name === '' ? '' : sprintf($greetings[$lang], $first_name);
    $link = $url . '#token=' . $secret;
    return array('subject' => 'Engellektuel · ' . $subject,
        'body' => ($greeting === '' ? '' : $greeting . "\n\n") . $intro . "\n\n" . $link . "\n\n" . $expiry,
        'html' => '<!doctype html><html lang="' . esc_attr($lang) . '" dir="' . (in_array($lang, array('ar','fa'), true) ? 'rtl' : 'ltr')
            . '"><meta charset="utf-8"><body><h1>' . esc_html($subject) . '</h1>'
            . ($greeting === '' ? '' : '<p>' . esc_html($greeting) . '</p>')
            . '<p>' . esc_html($intro) . '</p><p><a href="' . esc_url($link) . '">' . esc_html($subject) . '</a></p>'
            . '<p>' . esc_html($expiry) . '</p></body></html>');
}

// WordPress may use PHP mail(), SMTP, or a plugin's delivery API. Catch failures
// at the call boundary so a broken transport cannot interrupt the REST/admin request.
function send_message($to, $subject, $body, $headers, &$transport_status = null) {
    $accepted = false;
    $on_success = static function ($message) use ($to, $subject, &$accepted) {
        if (($message['subject'] ?? null) === $subject && (array) ($message['to'] ?? array()) === (array) $to) {
            $accepted = true;
        }
    };
    add_action('wp_mail_succeeded', $on_success, PHP_INT_MIN);
    try {
        $sent = wp_mail($to, $subject, $body, $headers) === true;
        $transport_status = $sent ? 'accepted' : 'failed';
        return $sent;
    } catch (\Throwable $error) {
        if ($accepted) {
            // A later success listener threw after the transport had accepted the message.
            $transport_status = 'accepted';
            return true;
        }
        $missing_mail = $error instanceof \Error
            && preg_match('~undefined function (?:[\w\\\\]+\\\\)?mail\(\)~i', $error->getMessage());
        $transport_status = $missing_mail ? 'unavailable' : 'unknown';
        return false;
    } finally {
        remove_action('wp_mail_succeeded', $on_success, PHP_INT_MIN);
    }
}

// Limit the plain-text alternative to this message, then restore the shared mailer.
function send_alternatives($to, $subject, $text, $html, $headers = array(), &$transport_status = null) {
    $headers[] = 'Content-Type: text/html; charset=UTF-8';
    $mailer = null;
    $previous = null;
    $alternative = static function ($instance) use ($text, $subject, &$mailer, &$previous) {
        if ($instance->Subject !== $subject) {
            return;
        }
        $mailer = $instance;
        $previous = $instance->AltBody;
        $instance->AltBody = $text;
    };
    add_action('phpmailer_init', $alternative, PHP_INT_MAX);
    try {
        return send_message($to, $subject, $html, $headers, $transport_status);
    } finally {
        remove_action('phpmailer_init', $alternative, PHP_INT_MAX);
        if ($mailer) {
            $mailer->AltBody = $previous;
        }
    }
}

function receive($request) {
    $data = $request->get_json_params();
    if (!is_array($data) || !isset($data['kind'], $data['key'], $data['token'])) {
        return answer(null, 400);
    }
    $kind = $data['kind'];
    $key = $data['key'];
    $token = $data['token'];
    $uuid = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
    if (!in_array($kind, array('signup', 'removal', 'reset', 'site'), true) || !is_string($key) ||
        !preg_match('/^' . ($kind === 'signup' ? 'member:' : '') . $uuid . '$/D', $key) ||
        !is_string($token) || !preg_match('/^[a-f0-9]{64}$/D', $token)) {
        return answer(null, 400);
    }

    $headers = array('Authorization' => 'Bearer ' . $token, 'Accept' => 'application/json');
    if ($kind === 'reset' || $kind === 'site') {
        $host = strtolower((string) wp_parse_url(home_url('/'), PHP_URL_HOST));
        if (!in_array($host, array('engellektuel.com', 'www.engellektuel.com'), true)) {
            return answer(null, 403);
        }
    }
    if ($kind === 'reset') {
        // An identical retry yields the same private link without storing its bearer token.
        $secret = hash_hmac('sha256', 'engellektuel-member-reset-v1|' . $key, wp_salt('auth'));
        $headers['X-Engellektuel-Reset-Hash'] = hash('sha256', $secret);
    }

    // Only content fetched from our own API can reach wp_mail. Incoming callers
    // cannot supply a recipient, subject, body, or remote fetch address.
    $remote = wp_remote_post(add_query_arg(array('kind' => $kind, 'key' => $key), CENTRAL . 'message'), array(
        'timeout' => 7, 'redirection' => 0, 'limit_response_size' => 16000,
        'headers' => $headers,
    ));
    if (is_wp_error($remote) || wp_remote_retrieve_response_code($remote) !== 200) {
        return answer(null, 403);
    }
    $message = json_decode(wp_remote_retrieve_body($remote), true);
    $recipient = RECIPIENT;
    if ($kind === 'reset' || $kind === 'site') {
        $recipient = $message['recipient'] ?? '';
        if (!is_string($recipient) || !is_email($recipient) || preg_match('/[,;<>\r\n]/', $recipient)) {
            return answer(null, 502);
        }
        if ($kind === 'reset') {
            $message = recovery_message($message['lang'] ?? 'tr', $secret, (string) ($message['firstName'] ?? ''));
        } elseif (empty($message['html']) || !is_string($message['html'])) {
            return answer(null, 502);
        }
    }
    if (empty($message['subject']) || empty($message['body']) || !is_string($message['body'])) {
        return answer(null, 502);
    }

    // Receipt contains only a hashed event key. A lost HTTP reply can be retried
    // without giving the mail server the same notification a second time.
    $id = 'engellektuel_delivery_' . hash('sha256', $kind . '/' . $key);
    $ack = array('delivered' => true, 'token' => $token);
    if (($kind === 'reset' && get_transient($id) === 'sent') || get_option($id) === 'sent') {
        return answer($ack, 200);
    }
    $time = (string) time();
    if (!add_option($id, $time, '', false)) {
        global $wpdb;
        $old = get_option($id);
        if (!ctype_digit((string) $old) || (int) $old > time() - 600) {
            return answer(null, 409);
        }
        $won = $wpdb->query($wpdb->prepare("UPDATE {$wpdb->options} SET option_value=%s WHERE option_name=%s AND option_value=%s", $time, $id, $old));
        wp_cache_delete($id, 'options');
        if (!$won) {
            return answer(null, 409);
        }
    }
    $subject = sanitize_text_field($message['subject']);
    $sent = isset($message['html'])
        ? send_alternatives($recipient, $subject, $message['body'], $message['html'], array(), $transport_status)
        : send_message($recipient, $subject, $message['body'], array('Content-Type: text/plain; charset=UTF-8'), $transport_status);
    if (!$sent) {
        // An unknown outcome retains the existing lease to avoid an immediate duplicate.
        if ($transport_status !== 'unknown') {
            delete_option($id);
        }
        return answer(null, 503);
    }
    if ($kind === 'reset') {
        // The central recovery request expires after 30 minutes.
        set_transient($id, 'sent', HOUR_IN_SECONDS);
        delete_option($id);
    } else {
        update_option($id, 'sent', false);
    }
    return answer($ack, 200);
}

add_action('rest_api_init', static function () {
    register_rest_route(GROUP, '/destek-postasi', array(
        'methods' => 'POST', 'callback' => __NAMESPACE__ . '\\receive', 'permission_callback' => '__return_true',
    ));
});

add_filter('cron_schedules', static function ($schedules) {
    $schedules['engellektuel_mail_interval'] = array('interval' => 300, 'display' => 'Engellektuel destek bildirimleri');
    return $schedules;
});
add_action('init', static function () {
    if (in_array(strtolower((string) wp_parse_url(home_url(), PHP_URL_HOST)), array('engellektuel.com', 'www.engellektuel.com'), true)
        && !wp_next_scheduled(CRON)) {
        wp_schedule_event(time() + 60, 'engellektuel_mail_interval', CRON);
    }
});
add_action(CRON, static function () {
    wp_remote_post(CENTRAL . 'retry', array('timeout' => 4, 'redirection' => 0));
});
register_deactivation_hook(__DIR__ . '/engellektuel-icerik.php', static function () {
    wp_clear_scheduled_hook(CRON);
});
