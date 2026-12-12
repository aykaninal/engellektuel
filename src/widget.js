/* Engellektuel 1.11.3 · Aykan İnal */
(function () {
  'use strict';
  const script = document.currentScript;
  const config = script ? Object.assign({}, script.dataset) : {};
  const nonce = script && script.nonce;
  const key = 'erisim-dugmesi.v1';
  /* @flagPicker */
  /* @catalog */
  function start() {
    if (window.ErisimDugmesi || !document.body || !Element.prototype.attachShadow) return;
    const root = document.documentElement;
    const host = document.createElement('div');
    host.setAttribute('data-ed-root', '');
    const shadow = host.attachShadow({mode: 'open'});
    function style(parent, content) {
      const el = document.createElement('style');
      if (nonce) el.nonce = nonce;
      el.textContent = content;
      parent.appendChild(el);
      return el;
    }
    style(shadow, /* @panelcss */);
    style(document.head, /* @pagecss */);
    const fontSheet = style(document.head, '');
    document.body.appendChild(host);
    function automaticLanguage() {
      const candidates = [...(navigator.languages || []), navigator.language, root.lang, root.getAttribute('xml:lang')];
      for (const candidate of candidates) {
        const code = supportedLanguage(candidate);
        if (code) return code;
      }
      return 'en';
    }
    function savedLanguage(record) {
      // Older releases also saved the inferred language when changing an unrelated tool.
      return record.languagePreference === 'auto' ? 'auto' : supportedLanguage(record.languagePreference) || null;
    }
    function selectedLanguage() {
      const siteEdition = root.hasAttribute('data-engellektuel-site') && supportedLanguage(root.lang);
      return visitorLanguage || supportedLanguage(config.language) || siteEdition || 'auto';
    }
    function effectiveLanguage() {
      const selection = selectedLanguage();
      return selection === 'auto' ? automaticLanguage() : selection;
    }
    function readSaved() {
      try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (_) { return {}; }
    }
    function defaults() { return Object.fromEntries(Object.keys(choices).map(id => [id, 0])); }
    function clean(raw) {
      const out = defaults();
      for (const id of Object.keys(out)) {
        const n = raw && raw[id];
        if (Number.isInteger(n) && n >= 0 && n <= maxValue(id)) out[id] = n;
      }
      return out;
    }
    function maxValue(id) { return Math.max(1, choices[id].length - 2); }
    function restoreColorProfile(record, settings) {
      const state = record.colorProfile;
      const aids = Object.keys(colorProfileAids);
      if (typeof state?.enabled === 'boolean') {
        if (!state.enabled) settings.colorFilter = 0;
        const managed = state.enabled && Array.isArray(state.managed)
          ? aids.filter(id => state.managed.includes(id) && settings[id] === colorProfileAids[id]) : [];
        return {enabled:state.enabled,managed};
      }
      // Older versions identified the profile by its exact preset, including light contrast.
      const priorPreset = {...colorProfileAids,contrast:1};
      const exact = Object.keys(settings).every(id =>
        id === 'colorFilter' || id === 'autoNight' || settings[id] === (priorPreset[id] || 0));
      if (exact) settings.contrast = 0;
      return {enabled:exact || settings.colorFilter !== 0,managed:exact ? aids : []};
    }
    const saved = readSaved();
    let prefs = clean(saved.prefs);
    let colorProfile = restoreColorProfile(saved,prefs);
    function readProfile(record) {
      const state = record.activeProfile;
      if (!state?.previous || typeof state.previous !== 'object' || Array.isArray(state.previous)) return null;
      const id = typeof state.id === 'string' ? state.id : Number.isInteger(state.index) && legacyProfileIds[state.index];
      const index = profiles.findIndex(profile => profile.id === id && !profile.colorFilter);
      if (index < 0) return null;
      const profile = profiles[index];
      const previous = {};
      for (const control of [...Object.keys(profile.values), ...(profile.legacyControls || [])]) {
        const n = state.previous[control];
        if (Number.isInteger(n) && n >= 0 && n <= maxValue(control)) previous[control] = n;
      }
      return Object.keys(previous).length ? {id,index,previous} : null;
    }
    let activeProfile = readProfile(saved);
    let visitorLanguage = savedLanguage(saved);
    let lang = effectiveLanguage();
    function tr(keyName) { return messages[lang].copy[keyName]; }
    function choice(id) { return messages[lang].choices[id]; }
    function value(id) {
      const values = choice(id);
      return values.length === 1 ? tr(prefs[id] ? 'on' : 'off') : values[1 + prefs[id]];
    }
    function store() {
      const profile = activeProfile && {id:activeProfile.id, previous:activeProfile.previous};
      try { localStorage.setItem(key, JSON.stringify({prefs, colorProfile, activeProfile:profile, languagePreference:visitorLanguage})); } catch (_) {}
    }
    function el(tag, cls, content) {
      const element = document.createElement(tag);
      if (cls) element.className = cls;
      if (content !== undefined) element.textContent = content;
      return element;
    }
    function iconButton(cls, glyph, label) {
      const b = el('button', cls);
      b.type = 'button';
      b.innerHTML = icon(glyph);
      if (label) b.setAttribute('aria-label', label);
      return b;
    }
    const launcher = el('button', 'launcher');
    launcher.type = 'button';
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-keyshortcuts', 'Alt+U');
    launcher.setAttribute('aria-controls', 'ed-panel');
    const launcherStatus = el('span');
    launcherStatus.id = 'ed-launch-state';
    launcherStatus.hidden = true;
    const panel = el('dialog', 'ui');
    panel.id = 'ed-panel';
    panel.setAttribute('aria-labelledby', 'ed-title');
    panel.setAttribute('aria-describedby', 'ed-shortcut');
    const guide = el('div', 'ruler guide-line');
    const mask = el('div', 'ruler mask-band');
    const bubble = el('div', 'bubble');
    bubble.dir = 'auto';
    const toast = el('div', 'toast');
    toast.setAttribute('role', 'status');
    for (const item of [mask, guide, bubble]) { item.hidden = true; item.setAttribute('aria-hidden','true'); }
    toast.hidden = true;
    shadow.append(mask, guide, bubble, toast, launcherStatus, launcher, panel);
    const mast = el('div','mast');
    const brandIcon = /* @brandicon */;
    function setLauncherAppearance(options) {
      if (['left','right','top-left','top-right','middle-left','middle-right'].includes(options.position)) {
        const left = options.position.endsWith('left');
        host.setAttribute('data-ed-position', options.position);
        launcher.classList.toggle('left', left);
        panel.classList.toggle('left', left);
      }
      if (Object.hasOwn(palette, options.color)) host.style.setProperty('--ed-brand', palette[options.color]);
    }
    host.style.setProperty('--ed-brand', '#3449dc');
    setLauncherAppearance({position:'right'});
    setLauncherAppearance(config);
    function setLauncherIcon(value) {
      const id = ['person','eye'].includes(value) ? value : 'brand';
      if (launcher.dataset.icon === id) return id;
      if (id === 'brand') {
        launcher.innerHTML = /* @launchermark */;
      } else {
        launcher.innerHTML = icon(id === 'eye' ? 'mask' : 'person');
      }
      launcher.dataset.icon = id;
      return id;
    }
    setLauncherIcon(config.icon);
    const mastCopy = el('div','mast-copy');
    const title = el('h2');
    title.id = 'ed-title';
    title.tabIndex = -1;
    const shortcut = el('kbd','mast-shortcut','Alt + U');
    shortcut.dir = 'ltr';
    shortcut.id = 'ed-shortcut';
    const menuGuideLink = el('a','menu-guide-link');
    menuGuideLink.target = '_blank';
    menuGuideLink.rel = 'noopener noreferrer';
    const menuGuideCaption = el('span');
    const menuGuideArrow = el('span','','↗');
    menuGuideArrow.setAttribute('aria-hidden','true');
    menuGuideLink.append(menuGuideCaption,menuGuideArrow);
    const mastTools = el('div','mast-tools');
    mastTools.append(shortcut,menuGuideLink);
    mastCopy.append(title,mastTools);
    const languageControl = el('div','language-control');
    const languageSelect = el('select');
    const automaticOption = new Option(tr('automatic'), 'auto');
    languageSelect.add(automaticOption);
    for (const [code, name] of Object.entries(languages)) {
      const option = new Option(name, code);
      option.lang = code;
      option.dir = 'auto';
      languageSelect.add(option);
    }
    languageSelect.value = selectedLanguage();
    languageControl.append(languageSelect);
    const closeButton = iconButton('tiny','close');
    mast.append(mastCopy,languageControl,closeButton);
    const tabList = el('div','tabs');
    tabList.setAttribute('role','tablist');
    tabList.setAttribute('aria-labelledby',title.id);
    const scroll = el('div','scroll');
    function menuTab(id) {
      const tab = el('button','tab');
      tab.id = 'ed-tab-' + id;
      tab.type = 'button';
      tab.setAttribute('role','tab');
      const view = el('section','tab-panel');
      view.id = 'ed-view-' + id;
      view.setAttribute('role','tabpanel');
      view.setAttribute('aria-labelledby',tab.id);
      tab.setAttribute('aria-controls',view.id);
      tabList.append(tab);
      scroll.append(view);
      return {id,tab,view};
    }
    const profileTab = menuTab('profiles');
    const settingsTab = menuTab('settings');
    const navigationTab = menuTab('navigate');
    const menuTabs = [profileTab,settingsTab,navigationTab];
    const profileTitle = el('h3','section-title');
    const profileIntro = el('p','section-intro');
    const profileOptions = el('div','profile-options');
    const profileDetail = el('div','profile-detail');
    profileDetail.hidden = true;
    profileTab.view.append(profileTitle,profileIntro,profileOptions,profileDetail);
    const groups = el('div','settings-groups');
    const result = el('section','result');
    result.hidden = true;
    result.tabIndex = -1;
    const profileSettings = el('section','profile-settings');
    const profileSettingsTitle = el('h3');
    const profileSettingsList = el('ul');
    profileSettings.append(profileSettingsTitle,profileSettingsList);
    settingsTab.view.append(profileSettings,groups,result);
    const navCategory = el('select','nav-category');
    navCategory.id = 'ed-nav-category';
    const navLabel = el('label','nav-label');
    navLabel.htmlFor = navCategory.id;
    const navHint = el('p','section-intro');
    const pageNavigation = el('div','page-navigation');
    const help = el('details','keyboard-help');
    const helpSummary = el('summary');
    helpSummary.innerHTML = icon('keys');
    const helpTitle = el('span');
    helpSummary.append(helpTitle);
    const helpList = el('dl','help-list');
    help.append(helpSummary,helpList);
    navigationTab.view.append(navHint,navLabel,navCategory,pageNavigation,help);
    const bottom = el('div','bottom');
    const status = el('div','status');
    status.setAttribute('role','status');
    const reset = iconButton('reset','reset');
    const foot = el('div','foot');
    const credit = el('a','provider');
    credit.href = 'https://www.engellektuel.com';
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    const creditIcon = el('img');
    creditIcon.alt = '';
    creditIcon.src = brandIcon;
    const creditLabel = el('span');
    credit.append(creditIcon,creditLabel);
    bottom.append(status,reset,foot,credit);
    panel.append(mast,tabList,scroll,bottom);
    const languageSheet = el('section','language-sheet');
    languageSheet.id = 'ed-language-sheet';
    languageSheet.hidden = true;
    const languageHead = el('header','language-sheet-head');
    const languageTitle = el('h2','language-sheet-title');
    languageTitle.id = 'ed-language-title';
    languageSheet.setAttribute('aria-labelledby',languageTitle.id);
    const languageClose = iconButton('language-sheet-close','close');
    languageHead.append(languageTitle,languageClose);
    const languageBody = el('div','language-sheet-body');
    const languageHint = el('p','language-sheet-hint');
    const languageChoices = el('div','language-choices');
    languageBody.append(languageHint,languageChoices);
    languageSheet.append(languageHead,languageBody);
    panel.append(languageSheet);
    const syncLanguageFlag = typeof attachEngFlagPicker === 'function'
      ? attachEngFlagPicker(languageSelect, {getLanguage:effectiveLanguage, getLabel:() => tr('language'),
        sheet:{panel,sheet:languageSheet,title:languageTitle,hint:languageHint,closeButton:languageClose,choices:languageChoices,
          background:[mast,tabList,scroll,bottom],panelTitle:title,panelHint:shortcut,
          titleText:() => tr('languageTitle'),hintText:() => tr('languageHint'),closeText:() => tr('languageBack')}
      }) : null;
    let previousFocus = null;
    let selection = '';
    let noticeTimer;
    let reading = false;
    let speechRun = 0;
    let utterance = null;
    function count() { return Object.values(prefs).filter(Boolean).length; }
    function announce(message) {
      clearTimeout(noticeTimer);
      if (panel.open) status.textContent = message;
      else { toast.textContent = message; toast.hidden = false; }
      noticeTimer = setTimeout(() => { toast.hidden = true; refreshStatus(); }, 3500);
    }
    function refreshStatus() {
      const total = count();
      const active = total > 0 || colorProfile.enabled || reading;
      const description = total ? tr('active').replace('{count}', total.toLocaleString(lang))
        : reading ? tr('speaking')
        : colorProfile.enabled ? messages[lang].profiles[colorProfileIndex] + ' · ' + tr('on')
        : tr('default');
      status.textContent = description;
      launcherStatus.textContent = description;
      launcher.toggleAttribute('data-active',active);
      if (active) launcher.setAttribute('aria-describedby',launcherStatus.id);
      else launcher.removeAttribute('aria-describedby');
    }
    function notifyChange() {
      window.dispatchEvent(new CustomEvent('erisimdugmesi:change', {detail: {preferences: {...prefs}, language: lang}}));
    }
    function changed(before) {
      apply(before);
      store();
      refresh();
      notifyChange();
    }
    function chooseProfile(index) {
      const profile = profiles[index];
      if (!profile || profile.colorFilter) return;
      const before = {...prefs};
      const turnOff = activeProfile?.index === index;
      if (activeProfile) Object.assign(prefs,activeProfile.previous);
      activeProfile = null;
      if (!turnOff) {
        const previous = {};
        for (const [id,n] of Object.entries(profile.values)) {
          previous[id] = prefs[id];
          prefs[id] = n;
        }
        activeProfile = {id:profile.id,index,previous};
      }
      changed(before);
      announce(turnOff ? tr('presetOff') : messages[lang].profiles[index]);
    }
    function toggleColorProfile(initialFilter = 0) {
      const before = {...prefs};
      if (colorProfile.enabled) {
        for (const id of colorProfile.managed) {
          if (activeProfile && id in activeProfile.previous) activeProfile.previous[id] = 0;
          else prefs[id] = 0;
        }
        prefs.colorFilter = 0;
        colorProfile = {enabled:false,managed:[]};
      } else {
        const managed = Object.keys(colorProfileAids).filter(id => !(activeProfile?.previous[id] ?? prefs[id]));
        for (const id of managed) {
          if (activeProfile && id in activeProfile.previous) activeProfile.previous[id] = colorProfileAids[id];
          else prefs[id] = colorProfileAids[id];
        }
        prefs.colorFilter = initialFilter;
        colorProfile = {enabled:true,managed};
      }
      changed(before);
      announce(messages[lang].profiles[colorProfileIndex] + ' · ' + tr(colorProfile.enabled ? 'on' : 'off'));
    }
    function cycle(id) {
      if (!Object.prototype.hasOwnProperty.call(choices,id)) return;
      const next = (prefs[id] + 1) % (maxValue(id) + 1);
      if (id === 'colorFilter' && (!colorProfile.enabled || next === 0)) toggleColorProfile(next);
      else setPreference(id,next);
    }
    function setPreference(id,next) {
      if (!Number.isInteger(next) || prefs[id] === next || next < 0 || next > maxValue(id)) return;
      const before = {...prefs};
      if (activeProfile && id in activeProfile.previous) {
        delete activeProfile.previous[id];
        if (!Object.keys(activeProfile.previous).length) activeProfile = null;
      }
      colorProfile.managed = colorProfile.managed.filter(aid => aid !== id);
      prefs[id] = next;
      changed(before);
      let note = choice(id)[0] + ' · ' + value(id);
      if ((id === 'guide' || id === 'mask') && prefs[id]) note += '. ' + tr('readHint');
      if ((id === 'magnify' || id === 'tooltip') && prefs[id]) note += '. ' + tr('bubbleHint');
      announce(note);
    }
    function clearAll() {
      const before = prefs;
      prefs = defaults();
      activeProfile = null;
      colorProfile = {enabled:false,managed:[]};
      stopSpeech(false);
      result.hidden = true;
      changed(before);
      announce(tr('refreshed'));
    }
    /* @effects */
    /* @actions */
    /* @interface */
    apply(defaults());
    render();
    window.ErisimDugmesi = Object.freeze({open: openPanel, close: closePanel, reset: clearAll, cycle, setLauncherIcon, setLauncherAppearance,
      getPreferences: () => ({...prefs}), version: '1.11.3'});
    window.dispatchEvent(new Event('erisimdugmesi:ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
