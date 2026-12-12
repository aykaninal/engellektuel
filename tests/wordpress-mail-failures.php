<?php
// Run only inside an isolated WordPress fixture with the PHP mail function disabled.
namespace Engellektuel\Icerik\Support;
if (!defined('ENG_MAIL_TRANSPORT_TEST') || !defined('ABSPATH')) { exit; }
if (function_exists('mail')) { throw new \RuntimeException('This fixture requires disable_functions=mail.'); }

function check_transport($condition, $label) {
    if (!$condition) { throw new \RuntimeException($label); }
    $GLOBALS['transport_checks'][] = $label;
}

$allowed_host = static function () { return 'https://www.engellektuel.com/'; };
add_filter('home_url', $allowed_host);
$key = wp_generate_uuid4();
$token = str_repeat('b', 64);
$fixture = static function ($unused, $args, $url) use ($key, $token) {
    $query = array();
    parse_str(wp_parse_url($url, PHP_URL_QUERY), $query);
    if ($args['headers']['Authorization'] !== 'Bearer ' . $token || strpos($url, CENTRAL) !== 0) {
        throw new \RuntimeException('Unexpected fixture endpoint');
    }
    $data = array('subject'=>'QA', 'body'=>'Text');
    if ($query['kind'] === 'site') {
        $data['html'] = '<p>Text</p>';
        $data['recipient'] = 'member@example.test';
    } elseif ($query['kind'] === 'reset') {
        $data = array('recipient'=>'member@example.test', 'firstName'=>'Ada', 'lang'=>'tr');
    }
    return array('body'=>wp_json_encode($data), 'headers'=>array(), 'response'=>array('code'=>200));
};
add_filter('pre_http_request', $fixture, 10, 3);
$relay = static function ($kind) use ($key, $token) {
    $id = $kind === 'signup' ? 'member:' . $key : $key;
    $request = new \WP_REST_Request('POST', '/engellektuel/v1/destek-postasi');
    $request->set_header('Content-Type', 'application/json');
    $request->set_body(wp_json_encode(array('kind'=>$kind, 'key'=>$id, 'token'=>$token)));
    return receive($request);
};

$status = null;
check_transport(!send_alternatives('owner@example.test', 'QA', 'Plain', '<p>Plain</p>', array(), $status)
    && $status === 'unavailable', 'Disabled native mail returns unavailable without an uncaught exception');
check_transport($GLOBALS['phpmailer']->AltBody === '', 'PHPMailer alternatives restored after failure');
foreach (array('signup','removal','site','reset') as $kind) {
    $bad = $relay($kind);
    check_transport($bad->get_status() === 503 && $bad->get_data() === null, $kind . ' returns bounded, retryable failure');
}

$throwing_transport = static function () { throw new \RuntimeException('Private transport diagnostic'); };
add_filter('pre_wp_mail', $throwing_transport);
check_transport(!send_alternatives('owner@example.test', 'QA', 'text', '<p>text</p>', array(), $status)
    && $status === 'unknown', 'Custom mail transport exception is isolated');
remove_filter('pre_wp_mail', $throwing_transport);

// A mail API/SMTP plugin can still accept messages when PHP mail() is unavailable.
$sink = static function () { return true; };
add_filter('pre_wp_mail', $sink);
check_transport(send_alternatives('owner@example.test', 'QA', 'text', '<p>text</p>', array(), $status)
    && $status === 'accepted', 'Alternate transport remains available');
foreach (array('signup','removal','site','reset') as $kind) {
    $retried = $relay($kind);
    check_transport($retried->get_status() === 200 && $retried->get_data()['delivered'] === true, $kind . ' succeeds on retry through alternate transport');
}
remove_filter('pre_wp_mail', $sink);

$sink = static function () { return false; };
add_filter('pre_wp_mail', $sink);
check_transport(!send_alternatives('owner@example.test', 'QA', 'text', '<p>text</p>', array(), $status)
    && $status === 'failed', 'Explicit transport failure distinguished from unknown outcome');
remove_filter('pre_wp_mail', $sink);
// This sink builds the actual MIME parts without transmitting. A later plugin
// exception after wp_mail_succeeded must not cause the caller to submit twice.
$original_mailer = $GLOBALS['phpmailer'];
$GLOBALS['phpmailer'] = new class(true) extends \WP_PHPMailer {
    public function postSend() { return true; }
};
$late_failure = static function () { throw new \Error('Failure in post-delivery hook'); };
add_action('wp_mail_succeeded', $late_failure);
check_transport(send_alternatives('owner@example.test', 'QA', 'text', '<p>text</p>', array(), $status)
    && $status === 'accepted', 'Confirmed dispatch preserved after later listener fails');
remove_action('wp_mail_succeeded', $late_failure);
$GLOBALS['phpmailer'] = $original_mailer;

remove_filter('pre_http_request', $fixture, 10);
remove_filter('home_url', $allowed_host);
