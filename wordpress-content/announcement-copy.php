<?php
namespace Engellektuel\Icerik\Announcements;

defined('ABSPATH') || exit;

// Shared by the member preference, confirmation and two mail alternatives.
function copy_for($lang) {
    static $catalog = array(
        'tr' => array(
            'Engellektuel duyuruları', 'Ürün güncellemelerini e-postayla almak istiyorum', 'E-posta adresime onay bağlantısı gönder', 'Duyurulardan ayrıl',
            'Aboneliğinizi tamamlamak için e-postanızdaki bağlantıyı açın.', 'Duyuruları alıyorsunuz.', 'Duyuru aboneliğiniz kapalı.', 'İşlem tamamlanamadı. Lütfen daha sonra tekrar deneyin.',
            'Engellektuel duyurularına aboneliğinizi onaylayın', 'Aboneliği onayla', 'Merhaba %s,', 'Engellektuel’de rehber, tarama ve kurulum yenilendi',
            'Erişilebilirlik menüsünün kullanım rehberi ve ücretsiz tarayıcılar artık Engellektuel’de. Siteniz için seçtiğiniz hizmetin kurulum koduna veya WordPress eklentisine üyelik panelinden ulaşabilirsiniz.',
            'Kullanım rehberini aç', 'Üyelik panelini aç', 'Bu iletiyi Engellektuel duyurularını almak istediğiniz için aldınız.'),
        'en' => array(
            'Engellektuel updates', 'I would like product updates by email', 'Send a confirmation link to my email', 'Unsubscribe',
            'Open the link in your email to finish subscribing.', 'You are subscribed to updates.', 'You are not subscribed.', 'The request could not be completed. Please try again later.',
            'Confirm your subscription to Engellektuel updates', 'Confirm subscription', 'Hello %s,', 'Engellektuel has updated its guide, scans and installation',
            'The accessibility menu guide and free scanners are now on Engellektuel. Open your member panel to find the installation code or WordPress plugin for the service you chose.',
            'Read the guide', 'Open member panel', 'You received this message because you opted in to Engellektuel updates.'),
        'de' => array(
            'Engellektuel-Neuigkeiten', 'Ich möchte Produktneuigkeiten per E-Mail erhalten', 'Bestätigungslink per E-Mail senden', 'Abmelden',
            'Öffnen Sie den Link in Ihrer E-Mail, um die Anmeldung abzuschließen.', 'Sie erhalten Neuigkeiten.', 'Sie erhalten keine Neuigkeiten.', 'Die Anfrage konnte nicht abgeschlossen werden. Bitte versuchen Sie es später erneut.',
            'Bestätigen Sie Ihre Anmeldung für Engellektuel-Neuigkeiten', 'Anmeldung bestätigen', 'Hallo %s,', 'Engellektuel hat Anleitung, Prüfungen und Installation aktualisiert',
            'Die Anleitung für das Barrierefreiheitsmenü und die kostenlosen Prüfwerkzeuge finden Sie jetzt auf Engellektuel. Im Mitgliederbereich finden Sie den Installationscode oder das WordPress-Plugin für den gewählten Dienst.',
            'Anleitung lesen', 'Mitgliederbereich öffnen', 'Sie erhalten diese Nachricht, weil Sie Engellektuel-Neuigkeiten abonniert haben.'),
        'fr' => array(
            'Actualités Engellektuel', 'Je souhaite recevoir les actualités du service par e-mail', 'Recevoir un lien de confirmation', 'Me désabonner',
            'Ouvrez le lien dans votre e-mail pour confirmer votre abonnement.', 'Vous recevez les actualités.', 'Votre abonnement est désactivé.', 'La demande a échoué. Veuillez réessayer plus tard.',
            'Confirmez votre abonnement aux actualités Engellektuel', 'Confirmer mon abonnement', 'Bonjour %s,', 'Engellektuel a mis à jour le guide, les analyses et l’installation',
            'Le guide du menu d’accessibilité et les outils d’analyse gratuits sont désormais sur Engellektuel. Retrouvez le code d’installation ou l’extension WordPress du service choisi dans votre espace membre.',
            'Lire le guide', 'Ouvrir mon espace membre', 'Ce message vous a été envoyé à la suite de votre inscription aux actualités Engellektuel.'),
        'el' => array(
            'Νέα του Engellektuel', 'Θέλω να λαμβάνω ενημερώσεις μέσω email', 'Αποστολή συνδέσμου επιβεβαίωσης', 'Κατάργηση εγγραφής',
            'Ανοίξτε τον σύνδεσμο στο email σας για να ολοκληρώσετε την εγγραφή.', 'Λαμβάνετε ενημερώσεις.', 'Δεν λαμβάνετε ενημερώσεις.', 'Το αίτημα απέτυχε. Δοκιμάστε ξανά αργότερα.',
            'Επιβεβαιώστε την εγγραφή σας στα νέα του Engellektuel', 'Επιβεβαίωση εγγραφής', 'Γεια σας %s,', 'Το Engellektuel ανανέωσε τον οδηγό, τους ελέγχους και την εγκατάσταση',
            'Ο οδηγός του μενού προσβασιμότητας και τα δωρεάν εργαλεία ελέγχου βρίσκονται πλέον στο Engellektuel. Στον πίνακα μέλους θα βρείτε τον κώδικα εγκατάστασης ή το πρόσθετο WordPress για την υπηρεσία σας.',
            'Άνοιγμα οδηγού', 'Πίνακας μέλους', 'Λάβατε αυτό το μήνυμα επειδή επιλέξατε τις ενημερώσεις του Engellektuel.'),
        'ru' => array(
            'Новости Engellektuel', 'Хочу получать новости сервиса по электронной почте', 'Отправить ссылку для подтверждения', 'Отписаться',
            'Откройте ссылку в письме, чтобы завершить подписку.', 'Вы подписаны на новости.', 'Подписка отключена.', 'Не удалось выполнить запрос. Попробуйте позже.',
            'Подтвердите подписку на новости Engellektuel', 'Подтвердить подписку', 'Здравствуйте, %s!', 'В Engellektuel обновились руководство, проверки и установка',
            'Руководство по меню доступности и бесплатные инструменты проверки теперь доступны на Engellektuel. Код установки или плагин WordPress для выбранной услуги можно найти в личном кабинете.',
            'Открыть руководство', 'Личный кабинет', 'Вы получили это письмо, потому что подписались на новости Engellektuel.'),
        'az' => array(
            'Engellektuel yenilikləri', 'Xidmət yeniliklərini e-poçtla almaq istəyirəm', 'E-poçtuma təsdiq keçidi göndər', 'Abunəlikdən çıx',
            'Abunəliyi tamamlamaq üçün e-poçtunuzdakı keçidi açın.', 'Yeniliklərə abunəsiniz.', 'Abunəliyiniz deaktivdir.', 'Sorğu uğursuz oldu. Daha sonra yenidən cəhd edin.',
            'Engellektuel yeniliklərinə abunəliyinizi təsdiq edin', 'Abunəliyi təsdiq et', 'Salam %s,', 'Engellektuel bələdçini, yoxlamaları və quraşdırmanı yenilədi',
            'Əlçatanlıq menyusunun bələdçisi və pulsuz yoxlama alətləri artıq Engellektuel-dədir. Seçdiyiniz xidmətin quraşdırma kodunu və ya WordPress əlavəsini üzv panelinizdə tapa bilərsiniz.',
            'Bələdçini aç', 'Üzv panelini aç', 'Bu məktubu Engellektuel yeniliklərinə abunə olduğunuz üçün almısınız.'),
        'tk' => array(
            'Engellektuel täzelikleri', 'Hyzmat täzeliklerini e-poçta bilen almak isleýärin', 'E-poçtama tassyklaýyş salgysyny iber', 'Abunalykdan çyk',
            'Abunalygy tamamlamak üçin e-poçtaňyzdaky salgyny açyň.', 'Täzeliklere abuna bolduňyz.', 'Abunalyk öçürilen.', 'Haýyş ýerine ýetirilmedi. Soňrak täzeden synanyşyň.',
            'Engellektuel täzeliklerine abunalygyňyzy tassyklaň', 'Abunalygy tassykla', 'Salam %s,', 'Engellektuel gollanmasyny, barlaglaryny we gurnama usulyny täzeledi',
            'Elýeterlilik menýusynyň gollanmasy we mugt barlag gurallary indi Engellektuel-de. Saýlan hyzmatyňyzyň gurnama koduny ýa-da WordPress goşundysyny agzalyk panelinden tapyp bilersiňiz.',
            'Gollanmany aç', 'Agzalyk panelini aç', 'Bu hat Engellektuel täzeliklerine abuna bolanyňyz üçin iberildi.'),
        'ar' => array(
            'أخبار Engellektuel', 'أرغب في تلقي تحديثات الخدمة عبر البريد الإلكتروني', 'إرسال رابط تأكيد إلى بريدي الإلكتروني', 'إلغاء الاشتراك',
            'افتح الرابط في بريدك الإلكتروني لإتمام الاشتراك.', 'أنت مشترك في التحديثات.', 'الاشتراك غير مفعّل.', 'تعذّر إكمال الطلب. يرجى المحاولة لاحقًا.',
            'تأكيد الاشتراك في أخبار Engellektuel', 'تأكيد الاشتراك', 'مرحبًا %s،', 'تحديث الدليل والفحص والتثبيت في Engellektuel',
            'يتوفر الآن دليل قائمة إمكانية الوصول وأدوات الفحص المجانية على Engellektuel. ستجد رمز التثبيت أو إضافة WordPress للخدمة التي اخترتها في لوحة العضوية.',
            'فتح الدليل', 'فتح لوحة العضوية', 'تلقيت هذه الرسالة لأنك اشتركت في أخبار Engellektuel.'),
        'fa' => array(
            'تازه‌های Engellektuel', 'می‌خواهم تازه‌های خدمات را با ایمیل دریافت کنم', 'ارسال پیوند تأیید به ایمیل من', 'لغو اشتراک',
            'برای تکمیل اشتراک، پیوند موجود در ایمیلتان را باز کنید.', 'اشتراک شما فعال است.', 'اشتراک شما غیرفعال است.', 'درخواست انجام نشد. لطفاً بعداً دوباره تلاش کنید.',
            'اشتراک تازه‌های Engellektuel را تأیید کنید', 'تأیید اشتراک', 'سلام %s،', 'راهنما، بررسی و نصب در Engellektuel به‌روز شد',
            'راهنمای منوی دسترس‌پذیری و ابزارهای رایگان بررسی اکنون در Engellektuel در دسترس‌اند. کد نصب یا افزونهٔ وردپرس مربوط به خدمات انتخابی را در پنل عضویت خواهید یافت.',
            'باز کردن راهنما', 'باز کردن پنل عضویت', 'این ایمیل را دریافت کردید چون در تازه‌های Engellektuel عضو شده‌اید.'),
        'zh' => array(
            'Engellektuel 动态', '我希望通过电子邮件接收产品动态', '发送确认链接到我的邮箱', '退订',
            '请打开邮件中的链接以确认订阅。', '您已订阅动态。', '您尚未订阅。', '请求未能完成，请稍后再试。',
            '确认订阅 Engellektuel 动态', '确认订阅', '%s，您好！', 'Engellektuel 已更新指南、扫描和安装方式',
            '您现在可以在 Engellektuel 查看无障碍菜单指南并使用免费的扫描工具。在会员面板中可以找到所选服务的安装代码或 WordPress 插件。',
            '查看指南', '打开会员面板', '您收到这封邮件是因为您已选择订阅 Engellektuel 动态。'),
    );
    $keys = array('heading','optin','subscribe','unsubscribe','pending','active','off','failed','verifySubject',
        'confirm','greeting','subject','intro','guide','panel','reason');
    return array_combine($keys, $catalog[$lang] ?? $catalog['tr']);
}
