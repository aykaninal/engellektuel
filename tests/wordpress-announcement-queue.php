<?php
// Integration fixture. Load only in a private WordPress installation with an outbound mail sink.
namespace Engellektuel\Icerik\Announcements;
if (!defined('ENG_BULLETIN_TEST') || !defined('ABSPATH')) { exit; }

function check($condition, $name) {
    if (!$condition) {
        throw new \RuntimeException($name);
    }
    $GLOBALS['bulletin_checks'][] = $name;
}

function fixture($email, $state, $language, $time) {
    global $wpdb;
    $key = subscriber_key($email);
    $row = array('subscriber'=>$key,'email'=>$email,'given_name'=>'Ada <Example>',
        'lang'=>$language,'consent'=>$state,'revision'=>bin2hex(random_bytes(16)),'changed'=>$time,
        'confirmed'=>$state === 'active' ? sprintf('%.0F',$time*1000000) : 0);
    $row['cancel_hash'] = hash('sha256',cancel_code($row));
    $wpdb->insert(table(), $row);
    return $key;
}

$site = 'engellektuel.com';
add_filter('home_url', static function ($url) use (&$site) {
    return preg_replace('~^https?://[^/]+~','https://' . $site, $url);
});
check(!authorized_profile(), 'anonymous cannot subscribe');
$site = 'clone.invalid';
check(!on_project_site(), 'unofficial sites cannot send announcements');
$site = 'engellektuel.com';
check(ready(), 'WordPress creates durable consent and queue storage');
check(start_verified_campaign('fake') === 'receipt', 'cannot start campaign without mailbox receipt');
function current_test_request() {
    return test_request_id(get_option(option_key('test_v2'), false));
}
function age_test() {
    $row = json_decode(get_option(option_key('test_v2')), true);
    $row['issued'] = time() - 720;
    update_option(option_key('test_v2'), wp_json_encode($row), false);
}

$first_form = current_test_request();
check(send_test('tr','') === 'stale', 'old admin pages require reloading after upgrade');
$throwing_filter = static function () { throw new \Error('simulated transport extension failure'); };
add_filter('pre_wp_mail', $throwing_filter);
check(send_test('tr',$first_form) === 'unknown', 'throwing transport produces a bounded admin notice');
remove_filter('pre_wp_mail', $throwing_filter);
$test_record = json_decode(get_option(option_key('test_v2')), true);
check($test_record['status'] === 'unknown' && empty($test_record['digest']), 'uncertain handoff never authorizes a verification code');
age_test();
check(send_test('tr',$first_form) === 'wait', 'refreshing the same form cannot resend after the cooldown');
$reject = static function () { return false; };
add_filter('pre_wp_mail', $reject);
check(send_test('tr',current_test_request()) === 'failed', 'explicit delivery rejection remains distinct');
remove_filter('pre_wp_mail', $reject);
age_test();
check(send_test('tr',$first_form) === 'stale', 'older historical form cannot reissue a test');
$unavailable = static function () { throw new \Error('Call to undefined function PHPMailer\\PHPMailer\\mail()'); };
add_filter('pre_wp_mail', $unavailable);
check(send_test('tr',current_test_request()) === 'unavailable', 'missing native transport produces the setup notice');
remove_filter('pre_wp_mail', $unavailable);
age_test();
$bad_template = static function () { throw new \RuntimeException('simulated link rendering failure'); };
add_filter('home_url', $bad_template);
check(send_test('tr',current_test_request()) === 'prepare', 'template failure has a distinct notice');
remove_filter('home_url', $bad_template);
check(start_verified_campaign('fake') === 'receipt', 'incomplete tests cannot authorize a campaign');
age_test();
$valid_form = current_test_request();
check(send_test('tr',$valid_form) === 'test', 'test transport accepted');
check(send_test('tr',$valid_form) === 'wait', 'double submit of accepted test sends no second message');
$messages = &$GLOBALS['phpmailer']->captured;
check(count($messages) === 1 && $messages[0]['to'][0][0] === TEST_ADDRESS, 'test goes only to support sink');
check(strpos($messages[0]['mime'],'multipart/alternative') !== false, 'test includes HTML and plain text');
preg_match('/Teslim doğrulama kodu · ([A-Z0-9]{12})/u',$messages[0]['plain'],$match);
check(!empty($match[1]), 'receipt is present in delivered test');
check(start_verified_campaign($match[1]) === 'empty', 'no consent means no member email');
$past = time()-120;
$e1 = fixture('active@example.test','active','de',$past);
$uncertain = fixture('uncertain@example.test','active','en',$past);
$pending = fixture('pending@example.test','pending','en',$past);
$off = fixture('off@example.test','off','tr',$past);
$revoked = fixture('revoked@example.test','active','tr',$past);
$pendingRow = item($pending);
check(signature($pendingRow,'confirm') !== signature($pendingRow,'unsubscribe'), 'confirmation and unsubscribe tokens cannot be exchanged');
check(start_verified_campaign('wrong') === 'receipt', 'wrong receipt rejected with eligible members');
check(start_verified_campaign($match[1]) === 'started', 'valid mailbox receipt starts the campaign');
$new = fixture('late@example.test','active','ar',time()+1);
check(opt_out($revoked,item($revoked)['revision']) === 1, 'opting out before send revokes member');
$bad_recipient = static function ($pre, $atts) {
    if ($atts['to'] === 'uncertain@example.test') { throw new \Error('simulated delivery fault'); }
    return $pre;
};
add_filter('pre_wp_mail', $bad_recipient, 10, 2);
campaign_send_batch();
remove_filter('pre_wp_mail', $bad_recipient, 10);
campaign_send_batch();
check(item($uncertain)['delivery'] === 'unknown', 'indeterminate recipient is recorded once and remaining batch continues');
check(count($messages) === 2 && $messages[1]['to'][0][0] === 'active@example.test', 'only eligible confirmed member gets one message across retries');
check(strpos($messages[1]['plain'],'Hallo Ada <Example>') !== false && strpos($messages[1]['html'],'Ada &lt;Example&gt;') !== false, 'personalized localized, safely escaped HTML');
check(strpos($messages[1]['mime'],'List-Unsubscribe-Post: List-Unsubscribe=One-Click') !== false && strpos($messages[1]['mime'],'List-Unsubscribe: <https://engellektuel.com') !== false, 'one-click unsubscribe headers');
check(item($e1)['delivery'] === 'accepted' && item($pending)['delivery'] === '' && item($new)['delivery'] === '', 'queue status and audience cutoff');
$prev = item($e1);
sync_profile(array('email'=>$prev['email']),array('email'=>'changed@example.test','firstName'=>'Renamed'));
check(item($e1)['email'] === '' && item($e1)['consent'] === 'off' && item($e1)['delivery'] === 'accepted', 'changed address purged, previous send tombstone preserved');
check(opt_out($e1,$prev['revision']) === 0, 'old unsubscribe revision cannot reset new consent records');
foreach (array('tr','en','ru','de','fr','el','az','tk','ar','fa','zh') as $lang) {
    $m = message($lang,'Rüya','https://engellektuel.com/');
    check(strpos($m['text'],'Rüya') !== false && strpos($m['text'],'eng_guide='.$lang)!==false && strpos($m['html'],'lang="'.$lang.'"')!==false, $lang.' has localized, actionable email');
}
