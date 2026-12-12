<?php
namespace Engellektuel\Icerik\Announcements;

defined('ABSPATH') || exit;

function option_key($part) {
    return 'eng_bulletin_' . CAMPAIGN . '_' . $part;
}

function campaign_send_batch() {
    global $wpdb;
    $cutoff = get_option(option_key('started'));
    if (!$cutoff || !on_project_site() || !ready()) {
        return;
    }
    $table = table();
    // If a request ends after saving the start, the next cron can finish the snapshot.
    $wpdb->query($wpdb->prepare("UPDATE {$table} SET campaign=%s,delivery='queued'
        WHERE consent='active' AND confirmed>0 AND confirmed<=%s AND campaign=''", CAMPAIGN, $cutoff));
    $wpdb->query($wpdb->prepare("UPDATE {$table} SET delivery='unknown' WHERE campaign=%s
        AND delivery='sending' AND claimed < %d", CAMPAIGN, time()-HOUR_IN_SECONDS));
    $batch = $wpdb->get_results($wpdb->prepare("SELECT subscriber,revision FROM {$table} WHERE campaign=%s
        AND delivery='queued' AND consent='active' ORDER BY subscriber LIMIT 15", CAMPAIGN), ARRAY_A);
    foreach ($batch as $candidate) {
        // Atomic claim, even when an admin starts a batch while WP-Cron is running.
        $where = array_merge($candidate, array('campaign'=>CAMPAIGN,'consent'=>'active','delivery'=>'queued'));
        if ($wpdb->update($table, array('claimed'=>time(),'delivery'=>'sending'), $where) !== 1) {
            continue;
        }
        $row = item($candidate['subscriber']);
        if (!$row || $row['consent'] !== 'active' || $row['revision'] !== $candidate['revision']) {
            $wpdb->update($table, array('delivery'=>'skipped'), array('subscriber'=>$candidate['subscriber'],'campaign'=>CAMPAIGN,'delivery'=>'sending'));
            continue;
        }
        $delivery = 'failed';
        try {
            $unsubscribe = public_url('unsubscribe', $row);
            $msg = message(localized($row['lang']), $row['given_name'], $unsubscribe);
            $headers = array('List-Unsubscribe: <' . $unsubscribe . '>', 'List-Unsubscribe-Post: List-Unsubscribe=One-Click');
            $delivery = 'unknown';
            $accepted = \Engellektuel\Icerik\Support\send_alternatives($row['email'], $msg['subject'], $msg['text'], $msg['html'], $headers, $delivery);
            $delivery = $accepted ? 'accepted' : (in_array($delivery, array('failed','unavailable','unknown'), true) ? $delivery : 'unknown');
        } catch (\Throwable $error) {
            // A transport extension can throw even after it hands off a message.
            // Retain the phase recorded above and continue with the other recipients.
        }
        $wpdb->update($table, array('delivery'=>$delivery), array('subscriber'=>$row['subscriber'],'campaign'=>CAMPAIGN,'delivery'=>'sending'));
    }
    $remaining = $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$table} WHERE campaign=%s AND delivery IN ('sending','queued')", CAMPAIGN));
    if ($remaining !== null && (int) $remaining === 0) {
        update_option(option_key('finished'), time(), false);
    }
}

function test_code($code, $lang) {
    return hash_hmac('sha256', CAMPAIGN . '|' . $lang . '|' . $code, wp_salt('auth'));
}

function replace_test_record($previous, $next) {
    global $wpdb;
    $name = option_key('test_v2');
    // Reserve once, including the first two simultaneous requests for a new campaign.
    if ($previous === false) {
        $changed = $wpdb->query($wpdb->prepare("INSERT IGNORE INTO {$wpdb->options} (option_name,option_value,autoload) VALUES (%s,%s,'no')", $name, $next));
        wp_cache_delete('notoptions', 'options');
    } else {
        $changed = $wpdb->query($wpdb->prepare("UPDATE {$wpdb->options} SET option_value=%s WHERE option_name=%s AND option_value=%s", $next, $name, $previous));
    }
    wp_cache_delete($name, 'options');
    return $changed === 1;
}

function test_request_id($record) {
    return hash_hmac('sha256', 'test-form|' . CAMPAIGN . '|' . (string) $record, wp_salt('nonce'));
}

function send_test($lang, $request_id) {
    if (get_option(option_key('started'))) {
        return 'started';
    }
    if (!is_string($request_id) || !preg_match('/^[a-f0-9]{64}$/D', $request_id)) {
        return 'stale';
    }
    $now = time();
    $old_raw = get_option(option_key('test_v2'), false);
    $old = $old_raw === false ? array() : json_decode((string) $old_raw, true);
    $cooldown = ($old['status'] ?? '') === 'sending' ? 10 * MINUTE_IN_SECONDS : MINUTE_IN_SECONDS;
    if (($old['request'] ?? '') === $request_id || (int) ($old['issued'] ?? 0) > $now - $cooldown) {
        return 'wait';
    }
    if (!hash_equals(test_request_id($old_raw), $request_id)) {
        return 'stale';
    }
    $test = array('issued'=>$now, 'lang'=>$lang, 'request'=>$request_id, 'status'=>'sending');
    $reservation = wp_json_encode($test);
    if (!replace_test_record($old_raw, $reservation)) {
        return 'wait';
    }
    // Reserving the replacement test also invalidates any earlier delivered code.
    $result = 'prepare';
    try {
        $code = strtoupper(wp_generate_password(12, false, false));
        $msg = message($lang, 'Engellektuel', add_query_arg(array('eng_bulletin'=>'sample','lang'=>$lang), home_url('/','https')));
        $receipt = 'Teslim doğrulama kodu · ' . $code;
        $result = 'unknown';
        $transport = 'unknown';
        $accepted = \Engellektuel\Icerik\Support\send_alternatives(TEST_ADDRESS, '[TEST] ' . $msg['subject'],
            $msg['text'] . "\n\n" . $receipt, $msg['html'] . '<p>' . esc_html($receipt) . '</p>', array(), $transport);
        if ($accepted) {
            $test['digest'] = test_code($code,$lang);
            $result = 'test';
        } else {
            $result = in_array($transport, array('unavailable','failed','unknown'), true) ? $transport : 'unknown';
        }
    } catch (\Throwable $error) {
        // Keep the phase for the admin. Never include addresses or SMTP credentials.
    }
    $test['status'] = $result;
    if (!replace_test_record($reservation, wp_json_encode($test))) {
        return $result === 'test' ? 'receipt_store' : $result;
    }
    return $result;
}

function start_verified_campaign($code) {
    $test = json_decode((string) get_option(option_key('test_v2'), ''), true);
    if (!empty(get_option(option_key('started')))) {
        $result = 'started';
    } elseif (($test['status'] ?? '') !== 'test' || empty($test['digest']) || time()-(int) $test['issued'] > DAY_IN_SECONDS
        || !hash_equals($test['digest'], test_code($code, $test['lang']))) {
        $result = 'receipt';
    } else {
        global $wpdb;
        $table = table();
        $cutoff = consent_clock();
        $active = $wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$table} WHERE consent='active' AND confirmed>0 AND confirmed<=%s", $cutoff));
        if (!$active) {
            $result = 'empty';
        } elseif (add_option(option_key('started'), $cutoff, '', false)) {
            delete_option(option_key('test_v2'));
            wp_schedule_single_event(time()+1, CRON);
            $result = 'started';
        } else {
            $result = 'started';
        }
    }
    return $result;
}

function admin_submit() {
    if (!current_user_can('manage_options') || !on_project_site() || !ready()) {
        wp_die('Bu işlem kullanılamıyor.', '', array('response'=>403));
    }
    check_admin_referer('engellektuel_bulletin_admin');
    $op = sanitize_key(wp_unslash($_POST['operation'] ?? ''));
    $lang = localized(wp_unslash($_POST['lang'] ?? 'tr'));
    if (!in_array($op, array('test','start','continue'), true)) {
        wp_die('Geçersiz işlem.', '', array('response'=>400));
    }
    $result = '';
    try {
        if ($op === 'test') {
            $request_id = wp_unslash($_POST['test_request'] ?? '');
            $result = send_test($lang, $request_id);
        } elseif ($op === 'start') {
            $code = strtoupper(trim(sanitize_text_field(wp_unslash($_POST['receipt'] ?? ''))));
            $result = start_verified_campaign($code);
        } elseif (get_option(option_key('started')) && !get_option(option_key('finished'))) {
            campaign_send_batch();
            $result = 'batch';
        }
    } catch (\Throwable $error) {
        $result = 'interrupted';
    }
    wp_safe_redirect(add_query_arg(array('page'=>'engellektuel-bulletin','result'=>$result,'lang'=>$lang), admin_url('tools.php')));
    exit;
}

function admin_page() {
    if (!current_user_can('manage_options') || !on_project_site() || !ready()) {
        wp_die('Bu sayfa kullanılamıyor.', '', array('response'=>403));
    }
    global $wpdb;
    $table = table();
    $lang = localized(wp_unslash($_GET['lang'] ?? 'tr'));
    $msg = message($lang, 'Aykan', add_query_arg(array('eng_bulletin'=>'sample','lang'=>$lang), home_url('/','https')));
    $notices = array('wait'=>'Bu form daha önce kullanıldı veya başka bir test gönderiliyor. Destek posta kutusunu kontrol edin. Yeni bir deneme için duyuru sayfasını yeniden açın. Tamamlanan testten sonra bir dakika, kesintiye uğrayan testten sonra en fazla on dakika bekleyin.',
        'interrupted'=>'İşlem kesintiye uğradı. Yeniden denemeden önce destek posta kutusunu, aşağıdaki gönderim durumunu ve WordPress hata günlüğünü kontrol edin.',
        'stale'=>'Test formu güncel değil. Duyuru sayfasını yeniden açıp test düğmesini kullanın.',
        'prepare'=>'Test iletisi hazırlanamadan işlem durdu. Bir test kodu kaydedilmedi. WordPress hata günlüğünü kontrol edin.',
        'unavailable'=>'WordPress sunucuda kullanılabilir bir posta aktarımı bulamadı. SMTP eklentisinin etkin olduğunu ve gönderici hesabının yapılandırıldığını kontrol edin. Bir test kodu kaydedilmedi.',
        'unknown'=>'Posta aktarımının sonucu doğrulanamadı. Bu deneme için kod kaydedilmedi. Yeniden göndermeden önce destek posta kutusunu ve WordPress posta günlüklerini kontrol edin.',
        'receipt_store'=>'Test posta sistemine verildi ancak doğrulama kaydı saklanamadı. Gönderim açılmadı. WordPress veritabanını kontrol edin.',
        'test'=>'Test iletisi posta sistemine verildi. Gelen iletideki kod toplu gönderimi açar.',
        'failed'=>'Test iletisi posta sistemine verilemedi. WordPress posta ayarlarını kontrol edin.',
        'receipt'=>'Son 24 saat içinde gelen son test iletisindeki kodu yazın. Süresi dolduysa yeni bir test iletisi gönderin.',
        'empty'=>'Duyuru iznini e-postayla doğrulamış üye bulunamadı. Gönderim başlatılmadı.',
        'started'=>'Duyuru kuyruğu oluşturuldu.', 'batch'=>'Bekleyen alıcılardan en fazla 15 kişi işlendi.');
    $started = get_option(option_key('started'));
    $result = sanitize_key(wp_unslash($_GET['result'] ?? ''));
    $active = $wpdb->get_var("SELECT COUNT(*) FROM {$table} WHERE consent='active'");
    echo '<div class="wrap"><h1>Engellektuel duyurusu</h1>';
    if (isset($notices[$result])) {
        echo '<div class="notice notice-info"><p>' . esc_html($notices[$result]) . '</p></div>';
    }
    echo '<p>Onaylı aboneler: <strong>' . esc_html((string) $active) . '</strong></p>';
    echo '<form method="get"><input type="hidden" name="page" value="engellektuel-bulletin"><label for="bulletin-lang">Önizleme dili</label> <select id="bulletin-lang" name="lang">';
    foreach (\Engellektuel\Icerik\languages() as $value=>$name) {
        echo '<option value="' . esc_attr($value) . '" ' . selected($lang,$value,false) . '>' . esc_html($name) . '</option>';
    }
    echo '</select> <button class="button">Göster</button></form><h2>' . esc_html($msg['subject']) . '</h2>';
    echo '<details open><summary>HTML önizlemesi</summary>' . wp_kses_post($msg['html']) . '</details>';
    echo '<details><summary>Düz metin önizlemesi</summary><pre style="white-space:pre-wrap">' . esc_html($msg['text']) . '</pre></details>';
    echo '<form method="post" action="' . esc_url(admin_url('admin-post.php')) . '"><input type="hidden" name="action" value="engellektuel_bulletin_admin"><input type="hidden" name="lang" value="' . esc_attr($lang) . '">';
    wp_nonce_field('engellektuel_bulletin_admin');
    if (!$started) {
        echo '<h2>Test ve gönderim</h2><p>Test iletisini destek@engellektuel.com adresinde açın. Her abone kendi dilinde, adıyla hitap edilen tek bir ileti alır.</p>';
        echo '<input type="hidden" name="test_request" value="' . esc_attr(test_request_id(get_option(option_key('test_v2'), false))) . '">';
        echo '<button class="button" name="operation" value="test" type="submit">Test iletisini gönder</button>';
        echo '<p><label for="eng-receipt">Test iletisindeki teslim doğrulama kodu</label><br><input type="text" id="eng-receipt" name="receipt" maxlength="12" autocomplete="off"></p>';
        echo '<button class="button button-primary" name="operation" value="start" type="submit">Doğrula ve onaylı abonelere gönder</button>';
    } else {
        $counts = $wpdb->get_results($wpdb->prepare("SELECT delivery, COUNT(*) AS total FROM {$table} WHERE campaign=%s GROUP BY delivery", CAMPAIGN), ARRAY_A);
        $labels = array('queued'=>'Sırada','sending'=>'İşleniyor','accepted'=>'Posta sistemine verildi','failed'=>'Posta sistemi kabul etmedi',
            'unknown'=>'Teslim sonucu belirsiz','unavailable'=>'Posta aktarımı kullanılamıyor','skipped'=>'Abonelikten ayrıldığı için atlandı');
        echo '<h2>Gönderim durumu</h2><ul>';
        foreach ($counts as $entry) {
            echo '<li>' . esc_html(($labels[$entry['delivery']] ?? '') . ' · ' . $entry['total']) . '</li>';
        }
        echo '</ul><p>Posta sistemi tarafından kabul edilen bir iletinin gelen kutusuna ulaştığı ayrıca doğrulanmalıdır. Belirsiz ve başarısız kayıtlar otomatik olarak tekrar gönderilmez. Bu kayıtları SMTP teslim günlükleriyle karşılaştırın.</p>';
        if (!get_option(option_key('finished'))) {
            echo '<button class="button" name="operation" value="continue" type="submit">Sıradaki grubu işle</button>';
        }
    }
    echo '</form></div>';
}

add_action('admin_menu', static function () {
    if (on_project_site()) {
        add_management_page('Engellektuel duyurusu','Engellektuel duyurusu','manage_options','engellektuel-bulletin',__NAMESPACE__ . '\\admin_page');
    }
});
add_action('admin_post_engellektuel_bulletin_admin', __NAMESPACE__ . '\\admin_submit');
add_action(CRON, static function () {
    if (!get_option(option_key('finished'))) {
        campaign_send_batch();
    }
});
add_action('init', static function () {
    if (on_project_site() && get_option(option_key('started')) && !get_option(option_key('finished')) && !wp_next_scheduled(CRON)) {
        wp_schedule_single_event(time()+60, CRON);
    }
});
register_deactivation_hook(__DIR__ . '/engellektuel-icerik.php', static function () {
    wp_clear_scheduled_hook(CRON);
});
