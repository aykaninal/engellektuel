import {language} from './site-language.mjs';

const copy = {
  tr: {
    welcome:'Hoş geldiniz, siteniz eklendi', added:'Siteniz eklendi', hello:'Merhaba {name},',
    intro:'{site} üyelik panelinize eklendi.', service:'Seçtiğiniz hizmet', accessibility:'Erişilebilirlik', cookies:'Çerez yönetimi', both:'Erişilebilirlik ve çerez yönetimi',
    manual:'Bu kodu sitenizin ortak şablonuna, kapanış </body> etiketinden önce bir kez ekleyin.',
    wordpress:'Panelde bu site için hazırlanan WordPress eklentisini indirin. WordPress’te Eklentiler → Yeni Eklenti Ekle → Eklenti Yükle yoluyla ZIP dosyasını yükleyip etkinleştirin.',
    open:'Üyelik panelinde kurulumu aç', download:'Siteye özel WordPress eklentisini al'
  },
  en: {
    welcome:'Welcome, your site has been added', added:'Your site has been added', hello:'Hello {name},',
    intro:'{site} has been added to your member panel.', service:'Your service', accessibility:'Accessibility', cookies:'Cookie management', both:'Accessibility and cookie management',
    manual:'Add this code once to your shared site template, before the closing </body> tag.',
    wordpress:'Download the WordPress plugin prepared for this site in your member panel. In WordPress, open Plugins → Add Plugin → Upload Plugin, upload the ZIP file and activate it.',
    open:'Open installation in your member panel', download:'Get the WordPress plugin for this site'
  },
  de: {
    welcome:'Willkommen, Ihre Website wurde hinzugefügt', added:'Ihre Website wurde hinzugefügt', hello:'Hallo {name},',
    intro:'{site} wurde Ihrem Mitgliedskonto hinzugefügt.', service:'Ihr Dienst', accessibility:'Barrierefreiheit', cookies:'Cookie-Verwaltung', both:'Barrierefreiheit und Cookie-Verwaltung',
    manual:'Fügen Sie diesen Code einmal in die gemeinsame Website-Vorlage vor dem schließenden </body>-Tag ein.',
    wordpress:'Laden Sie das WordPress-Plugin für diese Website im Mitgliedsbereich herunter. Öffnen Sie in WordPress Plugins → Neues Plugin hinzufügen → Plugin hochladen. Laden Sie die ZIP-Datei hoch und aktivieren Sie das Plugin.',
    open:'Installation im Mitgliedsbereich öffnen', download:'WordPress-Plugin für diese Website abrufen'
  },
  fr: {
    welcome:'Bienvenue, votre site a été ajouté', added:'Votre site a été ajouté', hello:'Bonjour {name},',
    intro:'{site} a été ajouté à votre espace membre.', service:'Votre service', accessibility:'Accessibilité', cookies:'Gestion des cookies', both:'Accessibilité et gestion des cookies',
    manual:'Insérez ce code une fois dans le modèle commun de votre site, avant la balise de fermeture </body>.',
    wordpress:'Téléchargez l’extension WordPress de ce site depuis votre espace membre. Dans WordPress, ouvrez Extensions → Ajouter une extension → Téléverser une extension. Téléversez le fichier ZIP et activez l’extension.',
    open:'Ouvrir l’installation dans mon espace membre', download:'Obtenir l’extension WordPress de ce site'
  },
  ru: {
    welcome:'Добро пожаловать! Ваш сайт добавлен', added:'Ваш сайт добавлен', hello:'Здравствуйте, {name}!',
    intro:'Сайт {site} добавлен в ваш личный кабинет.', service:'Выбранная услуга', accessibility:'Доступность', cookies:'Управление файлами cookie', both:'Доступность и управление файлами cookie',
    manual:'Вставьте этот код один раз в общий шаблон сайта перед закрывающим тегом </body>.',
    wordpress:'В личном кабинете скачайте плагин WordPress для этого сайта. В WordPress откройте Плагины → Добавить плагин → Загрузить плагин. Загрузите ZIP-файл и активируйте плагин.',
    open:'Открыть установку в личном кабинете', download:'Получить плагин WordPress для сайта'
  },
  az: {
    welcome:'Xoş gəlmisiniz, saytınız əlavə olundu', added:'Saytınız əlavə olundu', hello:'Salam, {name}!',
    intro:'{site} üzvlük panelinizə əlavə olundu.', service:'Seçdiyiniz xidmət', accessibility:'Əlçatanlıq', cookies:'Kukilərin idarə edilməsi', both:'Əlçatanlıq və kukilərin idarə edilməsi',
    manual:'Bu kodu saytın ümumi şablonunda bağlanan </body> teqindən əvvəl bir dəfə əlavə edin.',
    wordpress:'Paneldə bu sayt üçün hazırlanmış WordPress əlavəsini endirin. WordPress-də Əlavələr → Yeni əlavə → Əlavəni yüklə yolunu açın, ZIP faylını yükləyin və əlavəni aktivləşdirin.',
    open:'Quraşdırmanı üzvlük panelində aç', download:'Bu sayt üçün WordPress əlavəsini əldə et'
  },
  tk: {
    welcome:'Hoş geldiňiz, saýtyňyz goşuldy', added:'Saýtyňyz goşuldy', hello:'Salam, {name}!',
    intro:'{site} agzalyk paneliňize goşuldy.', service:'Saýlan hyzmatyňyz', accessibility:'Elýeterlilik', cookies:'Kukileri dolandyrmak', both:'Elýeterlilik we kukileri dolandyrmak',
    manual:'Şu kody saýtyň umumy şablonyna ýapyjy </body> teginden öň bir gezek goşuň.',
    wordpress:'Panelden şu saýt üçin taýýarlanan WordPress goşundysyny ýükläp alyň. WordPress-de Plugins → Add Plugin → Upload Plugin bölümine giriň, ZIP faýly ýükläň we goşundyny işjeňleşdiriň.',
    open:'Gurnamany agzalyk panelinde aç', download:'Şu saýt üçin WordPress goşundysyny al'
  },
  el: {
    welcome:'Καλώς ήρθατε, ο ιστότοπός σας προστέθηκε', added:'Ο ιστότοπός σας προστέθηκε', hello:'Γεια σας {name},',
    intro:'Ο ιστότοπος {site} προστέθηκε στον πίνακα μέλους σας.', service:'Η υπηρεσία σας', accessibility:'Προσβασιμότητα', cookies:'Διαχείριση cookies', both:'Προσβασιμότητα και διαχείριση cookies',
    manual:'Προσθέστε τον κώδικα μία φορά στο κοινό πρότυπο του ιστοτόπου, πριν από την ετικέτα κλεισίματος </body>.',
    wordpress:'Κατεβάστε από τον πίνακα μέλους το πρόσθετο WordPress που δημιουργήθηκε για αυτόν τον ιστότοπο. Στο WordPress ανοίξτε Πρόσθετα → Προσθήκη νέου → Μεταφόρτωση πρόσθετου. Μεταφορτώστε το αρχείο ZIP και ενεργοποιήστε το πρόσθετο.',
    open:'Άνοιγμα εγκατάστασης στον πίνακα μέλους', download:'Λήψη του πρόσθετου WordPress για τον ιστότοπο'
  },
  ar: {
    welcome:'مرحبًا بك، تمت إضافة موقعك', added:'تمت إضافة موقعك', hello:'مرحبًا {name}،',
    intro:'تمت إضافة {site} إلى لوحة عضويتك.', service:'الخدمة التي اخترتها', accessibility:'إمكانية الوصول', cookies:'إدارة ملفات تعريف الارتباط', both:'إمكانية الوصول وإدارة ملفات تعريف الارتباط',
    manual:'أضف هذا الرمز مرة واحدة إلى القالب المشترك لموقعك قبل وسم الإغلاق </body>.',
    wordpress:'نزّل إضافة ووردبريس الخاصة بهذا الموقع من لوحة عضويتك. في ووردبريس افتح إضافات ← أضف إضافة جديدة ← رفع إضافة، ثم ارفع ملف ZIP وفعّل الإضافة.',
    open:'افتح التثبيت في لوحة العضوية', download:'احصل على إضافة ووردبريس الخاصة بالموقع'
  },
  fa: {
    welcome:'خوش آمدید، سایت شما اضافه شد', added:'سایت شما اضافه شد', hello:'سلام {name}،',
    intro:'{site} به پنل عضویت شما اضافه شد.', service:'سرویس انتخابی شما', accessibility:'دسترس‌پذیری', cookies:'مدیریت کوکی‌ها', both:'دسترس‌پذیری و مدیریت کوکی‌ها',
    manual:'این کد را یک بار در قالب مشترک سایت، پیش از برچسب پایانی </body> قرار دهید.',
    wordpress:'افزونه وردپرس مخصوص این سایت را از پنل عضویت دریافت کنید. در وردپرس به افزونه‌ها ← افزودن افزونه ← بارگذاری افزونه بروید، فایل ZIP را بارگذاری و افزونه را فعال کنید.',
    open:'باز کردن نصب در پنل عضویت', download:'دریافت افزونه وردپرس مخصوص سایت'
  },
  zh: {
    welcome:'欢迎加入，您的网站已添加', added:'您的网站已添加', hello:'{name}，您好！',
    intro:'{site} 已添加到您的会员面板。', service:'所选服务', accessibility:'无障碍功能', cookies:'Cookie 管理', both:'无障碍功能和 Cookie 管理',
    manual:'请将这段代码添加一次到网站的通用模板中，放在 </body> 结束标签之前。',
    wordpress:'请从会员面板下载此网站专用的 WordPress 插件。在 WordPress 中依次打开“插件”“安装插件”“上传插件”，上传 ZIP 文件并启用插件。',
    open:'在会员面板中查看安装信息', download:'获取此网站专用的 WordPress 插件'
  }
};

const esc = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);

export function siteOwnerMessage(row) {
  const lang = language(row.lang) || 'tr';
  const t = copy[lang];
  const service = t[row.service_mode];
  const site = new URL(row.origin).origin;
  const title = row.occasion === 'welcome' ? t.welcome : t.added;
  const greeting = t.hello.replace('{name}', () => row.first_name);
  const intro = t.intro.replace('{site}', () => site);
  const panel = new URL('https://www.engellektuel.com/');
  panel.search = new URLSearchParams({engellektuel_account:'1',lang,site:row.site_key});
  panel.hash = 'install-card';
  const wordpress = row.install_method === 'wordpress';
  const instruction = wordpress ? t.wordpress : t.manual;
  const button = wordpress ? t.download : t.open;
  const icon = ['brand','person','eye'].includes(row.launcher_icon) ? row.launcher_icon : 'brand';
  const iconAttr = row.service_mode === 'cookies' ? '' : ' data-icon="' + icon + '"';
  const relay = row.member_enabled && row.service_mode !== 'accessibility' ? ' data-member-endpoint="/.well-known/engellektuel/member-consent"' : '';
  const snippet = '<script defer src="https://engellektuel.com/menu.js" data-eng-site="' + encodeURIComponent(row.site_key) + '" data-service="' +
    row.service_mode + '"' + iconAttr + relay + ' crossorigin="anonymous" referrerpolicy="origin"></script>';
  const body = [greeting, intro, t.service+' · '+service, instruction, ...(wordpress ? [] : [snippet]), button+'\n'+panel.href].join('\n\n');
  const html = '<!doctype html><html lang="'+lang+'" dir="'+(['ar','fa'].includes(lang)?'rtl':'ltr')+'"><meta charset="utf-8"><body><main>'+
    '<h1>'+esc(title)+'</h1><p>'+esc(greeting)+'</p><p>'+esc(intro)+'</p><p>'+esc(t.service)+' · <strong>'+esc(service)+'</strong></p>'+
    '<p>'+esc(instruction)+'</p>'+(wordpress?'':'<pre dir="ltr" style="white-space:pre-wrap;overflow-wrap:anywhere"><code>'+esc(snippet)+'</code></pre>')+
    '<p><a href="'+esc(panel.href)+'">'+esc(button)+'</a></p></main></body></html>';
  return {recipient:row.recipient, subject:'Engellektuel · '+title, body, html};
}
