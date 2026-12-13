(() => {
  'use strict';
  if (window.EngellektuelSitePrefs) return;
  const words = {"tr":{"title":"Çerez tercihlerim","essential":"Gerekli çerezler","essentialHelp":"Çerez seçiminiz saklanır. İsteğe bağlı çerezleri reddetmek oturumunuzu kapatmaz.","language":"Dilimi hatırla","languageHelp":"Bu sitedeki tek isteğe bağlı çerezdir. Açarsanız dil seçiminiz bu cihazda 180 gün hatırlanır.","save":"Seçimlerimi kaydet","reject":"İsteğe bağlı çerezleri reddet","close":"Kapat","credit":"{brand} tarafından sunulur","saved":"Seçiminiz kaydedildi.","blocked":"Seçiminiz bu sayfada geçerli. Tarayıcınız kaydetmeye izin vermedi.","accept":"Tümüne izin ver","alwaysActive":"Her zaman açık","on":"Açık","off":"Kapalı","deviceLanguage":"Cihaz Dili (Otomatik)"},"en":{"title":"My cookie preferences","essential":"Essential cookies","essentialHelp":"Your cookie choice is saved. Rejecting optional cookies won’t sign you out.","language":"Remember my language","languageHelp":"This is the site’s only optional cookie. Turn it on to remember your language on this device for 180 days.","save":"Save my choices","reject":"Reject optional cookies","close":"Close","credit":"Provided by {brand}","saved":"Your choice has been saved.","blocked":"Your choice applies on this page. Your browser could not save it.","accept":"Allow all","alwaysActive":"Always on","on":"On","off":"Off","deviceLanguage":"Device language (automatic)"},"de":{"title":"Meine Cookie-Einstellungen","essential":"Erforderliche Cookies","essentialHelp":"Ihre Cookie-Auswahl wird gespeichert. Wenn Sie optionale Cookies ablehnen, bleiben Sie angemeldet.","language":"Meine Sprache merken","languageHelp":"Dies ist das einzige optionale Cookie dieser Website. Wenn Sie es aktivieren, wird Ihre Sprache auf diesem Gerät 180 Tage lang gespeichert.","save":"Meine Auswahl speichern","reject":"Optionale Cookies ablehnen","close":"Schließen","credit":"Bereitgestellt von {brand}","saved":"Ihre Auswahl wurde gespeichert.","blocked":"Ihre Auswahl gilt auf dieser Seite. Ihr Browser konnte sie nicht speichern.","accept":"Alle erlauben","alwaysActive":"Immer aktiv","on":"Ein","off":"Aus","deviceLanguage":"Gerätesprache (automatisch)"},"fr":{"title":"Mes préférences de cookies","essential":"Cookies nécessaires","essentialHelp":"Votre choix est enregistré. Refuser les cookies facultatifs ne vous déconnecte pas.","language":"Mémoriser ma langue","languageHelp":"C’est le seul cookie facultatif de ce site. Activez-le pour mémoriser votre langue sur cet appareil pendant 180 jours.","save":"Enregistrer mes choix","reject":"Refuser les cookies facultatifs","close":"Fermer","credit":"Proposé par {brand}","saved":"Votre choix a été enregistré.","blocked":"Votre choix s’applique sur cette page. Votre navigateur n’a pas pu l’enregistrer.","accept":"Tout autoriser","alwaysActive":"Toujours actifs","on":"Activé","off":"Désactivé","deviceLanguage":"Langue de l’appareil (automatique)"},"ru":{"title":"Мои настройки файлов cookie","essential":"Необходимые файлы cookie","essentialHelp":"Ваш выбор сохраняется. Отказ от необязательных cookie не завершит сеанс.","language":"Запоминать мой язык","languageHelp":"Это единственный необязательный файл cookie на сайте. Включите его, чтобы запомнить язык на этом устройстве на 180 дней.","save":"Сохранить мой выбор","reject":"Отклонить необязательные cookie","close":"Закрыть","credit":"Сервис {brand}","saved":"Ваш выбор сохранён.","blocked":"Выбор действует на этой странице. Браузер не смог его сохранить.","accept":"Разрешить все","alwaysActive":"Всегда включены","on":"Вкл.","off":"Выкл.","deviceLanguage":"Язык устройства (автоматически)"},"el":{"title":"Οι προτιμήσεις μου για τα cookie","essential":"Απαραίτητα cookie","essentialHelp":"Η επιλογή σας αποθηκεύεται. Η απόρριψη των προαιρετικών cookie δεν σας αποσυνδέει.","language":"Απομνημόνευση γλώσσας","languageHelp":"Αυτό είναι το μόνο προαιρετικό cookie του ιστοτόπου. Αν το ενεργοποιήσετε, η γλώσσα σας θα αποθηκευτεί σε αυτή τη συσκευή για 180 ημέρες.","save":"Αποθήκευση επιλογών","reject":"Απόρριψη προαιρετικών cookie","close":"Κλείσιμο","credit":"Παρέχεται από {brand}","saved":"Η επιλογή σας αποθηκεύτηκε.","blocked":"Η επιλογή ισχύει σε αυτήν τη σελίδα. Το πρόγραμμα περιήγησης δεν μπόρεσε να την αποθηκεύσει.","accept":"Να επιτρέπονται όλα","alwaysActive":"Πάντα ενεργά","on":"Ενεργό","off":"Ανενεργό","deviceLanguage":"Γλώσσα συσκευής (αυτόματα)"},"az":{"title":"Kuki seçimlərim","essential":"Zəruri kukilər","essentialHelp":"Kuki seçiminiz yadda saxlanılır. İstəyə bağlı kukiləri rədd etsəniz də, hesabınızdan çıxmayacaqsınız.","language":"Dilimi yadda saxla","languageHelp":"Bu, saytın yeganə istəyə bağlı kukisidir. Aktiv etsəniz, dil seçiminiz bu cihazda 180 gün yadda saxlanacaq.","save":"Seçimlərimi yadda saxla","reject":"İstəyə bağlı kukiləri rədd et","close":"Bağla","credit":"{brand} tərəfindən təqdim olunur","saved":"Seçiminiz saxlanıldı.","blocked":"Seçiminiz bu səhifədə keçərlidir. Brauzeriniz onu saxlaya bilmədi.","accept":"Hamısına icazə ver","alwaysActive":"Həmişə aktivdir","on":"Açıq","off":"Sönülü","deviceLanguage":"Cihazın dili (avtomatik)"},"tk":{"title":"Kuki saýlawlarym","essential":"Zerur kukiler","essentialHelp":"Kuki saýlawyňyz ýatda saklanýar. Hökmany däl kukileri ret etseňiz hem, hasabyňyzdan çykmarsyňyz.","language":"Dilimi ýatda sakla","languageHelp":"Bu saýtdaky ýeke-täk hökmany däl kukidir. Ony açsaňyz, dil saýlawyňyz bu enjamda 180 gün ýatda saklanar.","save":"Saýlawlarymy ýatda sakla","reject":"Hökmany däl kukileri ret et","close":"Ýap","credit":"{brand} tarapyndan hödürlenýär","saved":"Saýlawyňyz ýatda saklandy.","blocked":"Saýlawyňyz bu sahypada güýjünde. Brauzeriňiz ony ýatda saklap bilmedi.","accept":"Ählisine rugsat ber","alwaysActive":"Elmydama işjeň","on":"Açyk","off":"Öçük","deviceLanguage":"Enjamyň dili (awtomatik)"},"ar":{"title":"تفضيلاتي لملفات تعريف الارتباط","essential":"ملفات تعريف الارتباط الضرورية","essentialHelp":"يُحفظ اختيارك. رفض ملفات تعريف الارتباط الاختيارية لا يؤدي إلى تسجيل خروجك.","language":"تذكّر لغتي","languageHelp":"هذا هو ملف تعريف الارتباط الاختياري الوحيد على الموقع. فعّله لتذكّر لغتك على هذا الجهاز لمدة 180 يومًا.","save":"حفظ اختياراتي","reject":"رفض ملفات تعريف الارتباط الاختيارية","close":"إغلاق","credit":"مقدّم من {brand}","saved":"تم حفظ اختيارك.","blocked":"يسري اختيارك على هذه الصفحة. تعذّر على المتصفح حفظه.","accept":"السماح بالكل","alwaysActive":"مفعّلة دائمًا","on":"مفعّل","off":"غير مفعّل","deviceLanguage":"لغة الجهاز (تلقائيًا)"},"fa":{"title":"تنظیمات کوکی من","essential":"کوکی‌های ضروری","essentialHelp":"انتخاب شما ذخیره می‌شود. رد کردن کوکی‌های اختیاری شما را از حسابتان خارج نمی‌کند.","language":"زبان من را به خاطر بسپار","languageHelp":"این تنها کوکی اختیاری سایت است. اگر آن را روشن کنید، زبان انتخابی شما به مدت ۱۸۰ روز در این دستگاه ذخیره می‌شود.","save":"ذخیرهٔ انتخاب‌هایم","reject":"رد کردن کوکی‌های اختیاری","close":"بستن","credit":"ارائه‌شده توسط {brand}","saved":"انتخاب شما ذخیره شد.","blocked":"انتخاب شما در این صفحه اعمال شد. مرورگر نتوانست آن را ذخیره کند.","accept":"اجازه به همه","alwaysActive":"همیشه فعال","on":"روشن","off":"خاموش","deviceLanguage":"زبان دستگاه (خودکار)"},"zh":{"title":"我的 Cookie 偏好设置","essential":"必要 Cookie","essentialHelp":"系统会保存你的选择。拒绝可选 Cookie 不会让你退出登录。","language":"记住我的语言","languageHelp":"这是本站唯一的可选 Cookie。开启后，此设备会记住你的语言选择 180 天。","save":"保存我的选择","reject":"拒绝可选 Cookie","close":"关闭","credit":"由 {brand} 提供","saved":"您的选择已保存。","blocked":"您的选择在本页生效，但浏览器未能保存。","accept":"全部允许","alwaysActive":"始终开启","on":"已开启","off":"已关闭","deviceLanguage":"设备语言（自动）"}};
  const preferenceKey = 'engellektuel_preferences_v1';
  const languageKey = 'engellektuel_site_language';
  const visitKey = 'engellektuel.site.visit-language';
  const lifetime = 180 * 86400;
  let visitOverride;
  let transientChoice = '';
  const locale = value => {
    const code = String(value || '').toLowerCase().split(/[-_]/)[0];
    return Object.hasOwn(words, code) ? code : '';
  };
  function cookie(name) {
    try {
      return document.cookie.split(/;\s*/).find(item => item.startsWith(name + '='))?.slice(name.length + 1) || '';
    } catch (_) { return ''; }
  }
  function writeCookie(name, value, lifetimeSeconds) {
    try {
      document.cookie = name + '=' + value + '; Path=/; Max-Age=' + lifetimeSeconds +
        '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
      return cookie(name) === value;
    } catch (_) { return false; }
  }
  function choice() { return transientChoice || cookie(preferenceKey); }
  function savedLanguage() { return choice() === 'language' ? locale(cookie(languageKey)) : ''; }
  function preferredLanguage() {
    if (visitOverride !== undefined) return visitOverride;
    const saved = savedLanguage();
    if (saved) return saved;
    try { return locale(sessionStorage.getItem(visitKey)); } catch (_) { return ''; }
  }
  function browserLanguage() {
    for (const tag of [...(navigator.languages || []), navigator.language]) {
      const code = locale(tag);
      if (code) return code;
    }
    return 'tr';
  }
  function deviceLanguageLabel(code = document.documentElement.lang) {
    return words[locale(code) || 'tr'].deviceLanguage;
  }
  function setLanguage(value) {
    const code = locale(value);
    if (!code && value !== 'auto') return;
    visitOverride = code;
    try {
      if (code && choice() !== 'language') sessionStorage.setItem(visitKey, code);
      else sessionStorage.removeItem(visitKey);
    } catch (_) { /* A localized link also carries the choice for this visit. */ }
    if (code && choice() === 'language') writeCookie(languageKey,code,lifetime);
    else if (cookie(languageKey)) writeCookie(languageKey,'',0);
  }
  function bindLanguagePicker(select, changeEdition) {
    const automatic = document.createElement('option');
    automatic.value = 'auto';
    const current = preferredLanguage() || 'auto';
    select.prepend(automatic);
    select.value = current;
    const syncFlag = window.EngFlagPicker?.(select, {
      getLanguage: () => select.value === 'auto' ? browserLanguage() : select.value,
      getLabel: () => select.getAttribute('aria-label'),
      onReselect: option => setLanguage(option.value),
    });
    function sync() {
      automatic.lang = document.documentElement.lang;
      automatic.textContent = deviceLanguageLabel();
      syncFlag?.();
    }
    sync();
    select.addEventListener('change', () => {
      const useDevice = select.value === 'auto';
      const code = useDevice ? browserLanguage() : select.value;
      const option = Array.from(select.options).find(item => item.value === code);
      if (!option) return;
      setLanguage(useDevice ? 'auto' : code);
      select.value = useDevice ? 'auto' : option.value;
      sync();
      changeEdition(option, useDevice);
    });
    return sync;
  }
  function apply(remember) {
    const manual = preferredLanguage();
    const next = remember ? 'language' : 'essential';
    const persisted = writeCookie(preferenceKey,next,lifetime);
    transientChoice = persisted ? '' : next;
    try { localStorage.removeItem('engellektuel.site.language'); } catch (_) {}
    if (manual) setLanguage(manual);
    else if (cookie(languageKey)) writeCookie(languageKey,'',0);
    return persisted;
  }
  window.EngellektuelSitePrefs = Object.freeze({
    savedLanguage, preferredLanguage, browserLanguage, deviceLanguageLabel, setLanguage, bindLanguagePicker,
  });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const link = event.target.closest?.('a[data-engellektuel-language]');
    if (link && link.origin === location.origin && (!link.target || link.target === '_self')) {
      setLanguage(link.dataset.engellektuelLanguage);
    }
  });
  function mount() {
    for (const select of document.querySelectorAll?.('#site-language, #studio-language') || []) {
      bindLanguagePicker(select, option => {
        if (!option.dataset.path) return;
        location.assign(option.dataset.path + location.hash);
      });
    }
    if (document.documentElement.hasAttribute?.('data-demo-language') ||
        document.documentElement.hasAttribute?.('data-engellektuel-language-only')) return;
    const activeCmp = '[data-eng-consent-ui]:not([data-eng-preview]),#onetrust-consent-sdk,#CybotCookiebotDialog,.cky-consent-container,.cmplz-cookiebanner';
    if (!document.body || document.querySelector(activeCmp)) return;
    function element(tag,parent,cls) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (parent) parent.appendChild(node);
      return node;
    }
    const wrap = element('div',document.body,'eg-site-prefs');
    const opener = element('button',wrap,'eg-prefs-launch');
    opener.type = 'button';
    opener.setAttribute('aria-haspopup','dialog');
    opener.setAttribute('aria-expanded','false');
    opener.setAttribute('aria-controls','eg-service-preferences');
    opener.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true" focusable="false"><path d="M21 12.2A9 9 0 1 1 11.8 3a4.2 4.2 0 0 0 5.1 4.2 4.3 4.3 0 0 0 4.1 5Z"/><circle cx="8.3" cy="10.1" r=".9"/><circle cx="13.3" cy="14" r=".9"/><circle cx="8" cy="15.5" r=".65"/></svg>';
    const status = element('span',wrap,'eg-prefs-status');
    status.setAttribute('role','status');
    const dialog = element('dialog',wrap,'eg-prefs-dialog');
    dialog.id = 'eg-service-preferences';
    dialog.setAttribute('aria-labelledby','eg-prefs-heading');
    const header = element('div',dialog,'eg-prefs-header');
    const title = element('h2',header);
    title.id = 'eg-prefs-heading'; title.tabIndex = -1;
    const close = element('button',header,'eg-prefs-close');
    close.type = 'button'; close.textContent = '×';
    const list = element('div',dialog,'eg-prefs-categories');
    const required = element('div',list,'eg-prefs-category');
    const requiredHeading = element('div',required,'eg-prefs-row');
    const essential = element('h3',requiredHeading);
    const alwaysActive = element('span',requiredHeading,'eg-prefs-required');
    const essentialText = element('p',required);

    const optional = element('div',list,'eg-prefs-category');
    const label = element('label',optional,'eg-prefs-choice');
    const functional = element('span',label,'eg-prefs-choice-name');
    functional.id = 'eg-prefs-language';
    const control = element('span',label,'eg-prefs-control');
    const state = element('span',control,'eg-prefs-state');
    state.setAttribute('aria-hidden','true');
    const toggle = element('input',control);
    toggle.type = 'checkbox';
    toggle.setAttribute('role','switch');
    toggle.setAttribute('aria-labelledby',functional.id);
    const track = element('span',control,'eg-prefs-track');
    track.setAttribute('aria-hidden','true');
    const thumb = element('span',track,'eg-prefs-thumb');
    thumb.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 3v8M7.3 6.4a8 8 0 1 0 9.4 0"/></svg>';
    const detail = element('p',optional);
    detail.id = 'eg-prefs-detail';
    toggle.setAttribute('aria-describedby',detail.id);

    const actions = element('div',dialog,'eg-prefs-actions');
    const reject = element('button',actions);
    const save = element('button',actions,'eg-prefs-save');
    const accept = element('button',actions);
    reject.type = accept.type = save.type = 'button';
    const brand = element('a',dialog,'eg-prefs-brand');
    brand.href = 'https://www.engellektuel.com'; brand.target = '_blank'; brand.rel = 'noopener noreferrer';
    let labels;
    function updateSwitch() {
      state.textContent = toggle.checked ? labels.on : labels.off;
      control.setAttribute('data-on',String(toggle.checked));
    }
    function translate() {
      const lang = locale(document.documentElement.lang) || locale(navigator.language) || 'tr';
      labels = words[lang];
      wrap.lang = lang;
      wrap.dir = ['ar','fa'].includes(lang) ? 'rtl' : 'ltr';
      opener.setAttribute('aria-label',labels.title);
      opener.title = labels.title;
      title.textContent = labels.title;
      essential.textContent = labels.essential;
      essentialText.textContent = labels.essentialHelp;
      alwaysActive.textContent = labels.alwaysActive;
      functional.textContent = labels.language;
      detail.textContent = labels.languageHelp;
      save.textContent = labels.save;
      reject.textContent = labels.reject;
      accept.textContent = labels.accept;
      close.setAttribute('aria-label',labels.close);
      brand.textContent = labels.credit.replace('{brand}','Engellektuel.com');
      updateSwitch();
    }
    function dismiss() {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      opener.setAttribute('aria-expanded','false');
      opener.focus();
    }
    opener.addEventListener('click', () => {
      if (dialog.open) { dismiss(); return; }
      toggle.checked = choice() === 'language';
      translate();
      status.textContent = '';
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else {
        dialog.setAttribute('open','');
        dialog.setAttribute('aria-modal','true');
      }
      opener.setAttribute('aria-expanded','true');
      title.focus();
    });
    toggle.addEventListener('change',updateSwitch);
    function choose(remember) {
      const persisted = apply(remember);
      dismiss();
      status.textContent = persisted ? labels.saved : labels.blocked;
    }
    save.addEventListener('click',()=>choose(toggle.checked));
    reject.addEventListener('click',()=>choose(false));
    accept.addEventListener('click',()=>choose(true));
    close.addEventListener('click',dismiss);
    dialog.addEventListener('cancel',event=>{ event.preventDefault(); dismiss(); });
    dialog.addEventListener('keydown', event => {
      if (typeof dialog.showModal==='function') return;
      if (event.key==='Escape') { event.preventDefault(); dismiss(); }
      if (event.key==='Tab' && event.shiftKey && [title,close].includes(document.activeElement)) {
        event.preventDefault(); brand.focus();
      } else if (event.key==='Tab' && !event.shiftKey && document.activeElement===brand) {
        event.preventDefault(); close.focus();
      }
    });
    translate();
    const languageObserver = new MutationObserver(translate);
    languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    const cmpObserver = new MutationObserver(records=>{
      if (!records.some(record=>Array.from(record.addedNodes).some(node=>node.nodeType===1 &&
          (node.matches(activeCmp) || node.querySelector(activeCmp))))) return;
      if (dialog.open) dismiss();
      languageObserver.disconnect(); cmpObserver.disconnect(); wrap.remove();
    });
    cmpObserver.observe(document.body,{childList:true,subtree:true});
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
