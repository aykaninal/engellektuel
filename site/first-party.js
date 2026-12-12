(() => {
  'use strict';
  if (window.EngellektuelSitePrefs) return;
  const words = /* @servicePrefsWords */ {};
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
    const current = select.value;
    select.prepend(automatic);
    select.value = current;
    const syncFlag = window.EngFlagPicker?.(select, {
      getLanguage: () => document.documentElement.lang,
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
      select.value = option.value;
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
