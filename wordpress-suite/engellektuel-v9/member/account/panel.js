(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const words = window.HUB_WORDS;
  if (!words) return;
  const valid = (language) => Object.prototype.hasOwnProperty.call(words, language);
  const url = new URL(location.href);
  const portal = window.HUB_PORTAL;
  const navigation = JSON.parse($('panel-navigation-data').textContent);
  const publicOrigin = portal?.publicOrigin || location.origin;
  const publicUrl = path => new URL(path, publicOrigin).href;
  function pageUrl(key) {
    const saved = portal?.pages?.[lang]?.[key];
    if (saved) return saved;
    const brand = new URL('https://www.engellektuel.com/');
    const slugs = {accessibility:'erisilebilirlik', cookies:'cerez-izinleri', demo:'deneme', members:'uye-rehberi', contact:'iletisim'};
    if (slugs[key]) {
      brand.pathname = '/engellektuel-' + lang + '/' + slugs[key] + '/';
    } else {
      brand.searchParams.set('eng_lang', lang);
      if (key === 'standards') brand.hash = 'standartlar';
    }
    return brand.href;
  }
  function scannerUrl(kind, site) {
    const target = new URL(portal?.siteHome || 'https://www.engellektuel.com/');
    target.searchParams.set('eng_scan', kind);
    target.searchParams.set('lang', lang);
    target.searchParams.set('site', site);
    return target.href;
  }
  let removingKey = null;
  let removalIssue = '';
  const stored = window.EngellektuelSitePrefs?.preferredLanguage();
  const languages = [url.searchParams.get('lang'), stored, ...(navigator.languages || []), navigator.language, 'tr'];
  let lang = languages.filter(Boolean).map((tag) => tag.toLowerCase().split(/[-_]/)[0]).find(valid) || 'tr';
  let sites = [];
  let selected = null;
  let session = null;
  let report = null;
  let editorMode = null;
  let editorSite = null;
  let siteView = 'setup';
  const requestedService = ['cookies','both'].includes(url.searchParams.get('service')) ? url.searchParams.get('service') : 'accessibility';
  let recommendedOrigin = ['add','register'].includes(url.searchParams.get('view') || url.searchParams.get('account'))
    ? getOrigin(url.searchParams.get('origin') || '') : '';
  let addRequested = url.searchParams.get('view') === 'add' || (url.searchParams.get('account') === 'register' && !!recommendedOrigin);
  let formIssue = null;
  let noticeRequest = 0;
  let noticeMessage = '';
  let reportRequest = 0;
  let listRequest = 0;
  let bootRequest = 0;
  let activePage = 1;
  let filters = {};
  let isSaving = false;
  function savedMode(site) {
    return ['accessibility','cookies'].includes(site?.serviceMode) ? site.serviceMode : 'both';
  }
  const launcherIcons = ['person', 'brand', 'eye'];
  const serviceModes = ['accessibility', 'both', 'cookies'];
  const installations = new Map();
  const methodSaves = new Map();
  let installDraft = null;
  let installMessage = '';
  let installIssue = '';
  let installView = 0;
  const memberChanges = new Set();
  let memberView = 0;
  const actions = ['accepted', 'rejected', 'custom', 'withdrawn'];
  function t(key) { return words[lang][key]; }
  const syncFlag = window.EngellektuelSitePrefs.bindLanguagePicker($('language'), changeLanguage);
  function translate() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
    document.documentElement.dir = ['ar', 'fa'].includes(lang) ? 'rtl' : 'ltr';
    $('language').value = lang;
    document.querySelectorAll('[data-word]').forEach((node) => { node.textContent = t(node.dataset.word); });
    document.querySelectorAll('[data-label]').forEach((node) => { node.setAttribute('aria-label', t(node.dataset.label)); });
    $('notice-status').textContent = noticeMessage ? t(noticeMessage) : '';
    syncFlag?.();
    const home = pageUrl('home');
    const tagline = window.HUB_BRAND_TAGLINES?.[lang];
    const brandFile = lang === 'tr' ? 'studio-logo.svg' : 'studio-logo-' + lang + '.svg';
    const brandUrl = portal?.assetBase ? new URL(brandFile,portal.assetBase).href : '/' + brandFile;
    for (const link of document.querySelectorAll('a.studio-brand')) {
      link.href = home;
      link.querySelector('img').src = brandUrl;
      if (tagline) link.setAttribute('aria-label', t('home') + '. ' + tagline);
    }
    const menu = navigation[lang];
    for (const field of document.querySelectorAll('input[data-address-example]')) {
      field.placeholder = field.dataset.addressExample === "policy" ? "https://www.engellektuel.com/cerez-politikasi/" : menu.examples[field.dataset.addressExample];
    }
    const paths = new Map(menu.links.map(([key, , label]) => [key, {url:pageUrl(key), label}]));
    for (const nav of document.querySelectorAll('nav[data-site-nav="primary"]')) {
      nav.setAttribute('aria-label', nav.closest('footer') ? menu.footerNav : menu.menu);
      for (const link of nav.querySelectorAll('[data-nav-page]')) {
        const item = paths.get(link.dataset.navPage);
        link.href = item.url;
        link.textContent = item.label;
      }
    }
    const social = document.querySelector('[data-footer-social-group]');
    social.setAttribute('aria-label', menu.social.group);
    for (const link of social.querySelectorAll('[data-footer-social]')) {
      const key = link.dataset.footerSocial;
      link.setAttribute('aria-label', menu.social[key]);
      link.title = menu.social[key];
    }
    $('welcome-demo').href = paths.get('demo').url;
    $('member-guide').href = pageUrl('members');
    memberForms.translate();
    recovery.translate();
    paintRemoval();
    updateAuthLinks();
  }
  const platformLogin = $('sign-in');
  const platformLogout = $('sign-out');
  function updateAuthLinks() {
    document.title = t(session ? 'title' : 'memberLogin') + ' · Engellektuel';
    const memberSession = session?.authType === 'member';
    $('member-logout').hidden = !memberSession;
    if (!platformLogin || !platformLogout) return;
    const params = new URLSearchParams({lang});
    if (selected) params.set('site',selected.key);
    if (addRequested) params.set('view','add');
    if (recommendedOrigin) {
      params.set('origin',recommendedOrigin);
      params.set('service',requestedService);
    }
    const returnPath = '/panel?' + params;
    platformLogin.href = publicUrl('/signin-with-chatgpt?return_to=' + encodeURIComponent(returnPath));
    platformLogout.hidden = !session || memberSession;
    if (platformLogout.hidden) {
      platformLogout.removeAttribute('href');
    } else {
      platformLogout.href = publicUrl('/signout-with-chatgpt?return_to=' + encodeURIComponent('/panel?lang=' + lang));
    }
  }
  function setRoute(key) {
    const address = new URL(location.href);
    address.searchParams.set('lang', lang);
    if (key) address.searchParams.set('site', key);
    else address.searchParams.delete('site');
    if (addRequested) address.searchParams.set('view','add');
    else address.searchParams.delete('view');
    if (!recommendedOrigin) {
      address.searchParams.delete('origin');
      address.searchParams.delete('service');
    }
    history.replaceState(null, '', address.pathname + address.search + address.hash);
    updateAuthLinks();
  }
  function feedback(id, message) {
    const node = $(id);
    node.textContent = message;
    node.hidden = !message;
  }
  function errorText(code) {
    const errors = {unauthorized:'unauthorized', forbidden:'unauthorized', not_found:'notFound', site_exists:'exists',
      invalid_origin:'invalid', invalid_notice:'invalid', invalid_policy:'invalid', invalid_request:'invalid',
      invalid_filters:'range', rate_limited:'rate'};
    return t(errors[code] || 'failed');
  }
  function welcome(again) {
    ++reportRequest;
    ++listRequest;
    closeEditor(false, true);
    closeMemberCard();
    selected = null;
    ++installView;
    installations.clear();
    installDraft = null;
    const account = again ? null : new URL(location.href).searchParams.get('account');
    const showRegister = account === 'register';
    const recoveryMode = ['forgot', 'reset'].includes(account) ? account : null;
    memberForms.reset(showRegister || !!recoveryMode);
    session = null;
    updateAuthLinks();
    methodSaves.clear();
    sites = [];
    report = null;
    $('boot').hidden = true;
    $('dashboard').hidden = true;
    if (platformLogout) platformLogout.hidden = true;
    $('welcome').hidden = false;
    $('session-notice').hidden = !again;
    $('rows').replaceChildren();
    $('account-name').textContent = '';
    $('member-logout').hidden = true;
    $('remove-form').reset();
    setRemovalOpen(false);
    $('embed').value = '';
    $('site-picker').replaceChildren();
    $('live').textContent = '';
    recovery.open(recoveryMode);
    if (showRegister) memberForms.open('register');
    else if (again) $('login-email').focus();
  }
  async function request(path, options, asFile) {
    const endpoint = portal?.apiUrl ? portal.apiUrl + encodeURIComponent(path) : '/api/central/' + path;
    const response = await fetch(endpoint, {
      credentials:'same-origin', cache:'no-store', ...options,
      headers:{Accept:asFile ? 'text/csv' : 'application/json', ...(options && options.headers)},
    });
    if (!response.ok) {
      let data = {};
      try { data = await response.json(); } catch (_) {}
      if (response.status === 401 && data.error !== 'wrong_password' && !['session','login','register','password/forgot','password/reset'].includes(path)) welcome(true);
      throw new Error(data.error || (response.status === 401 ? 'unauthorized' : 'unavailable'));
    }
    return asFile ? response.blob() : response.json();
  }
  function clearFormIssue() {
    if (formIssue?.field) {
      $(formIssue.field).removeAttribute('aria-invalid');
      $(formIssue.field).removeAttribute('aria-errormessage');
    }
    formIssue = null;
    feedback('form-error', '');
  }
  function showFormIssue(key, field) {
    clearFormIssue();
    formIssue = {key, field};
    feedback('form-error', t(key));
    if (!field) return;
    $(field).setAttribute('aria-invalid', 'true');
    $(field).setAttribute('aria-errormessage', 'form-error');
    $(field).focus();
  }
  function paintEditorCopy() {
    const titles = {add:'addSite', edit:'settings'};
    const hints = {add:'registerHint', edit:'policyHelp'};
    const buttons = {add:'createSiteCode', edit:'saveNotice'};
    $('edit-heading').textContent = t(titles[editorMode]);
    $('edit-hint').textContent = t(hints[editorMode]);
    $('site-submit').textContent = t(buttons[editorMode]);
    if (formIssue) feedback('form-error', t(formIssue.key));
  }
  function needsNotice() {
    if (editorMode === 'edit') return true;
    return editorMode === 'add' && $('service-mode').value !== 'accessibility';
  }
  function paintServiceFields() {
    const need = needsNotice();
    $('service-field').hidden = editorMode === 'edit';
    $('notice-fields').hidden = !need;
    $('notice-url').disabled = !need;
    $('notice-url').required = need;
    updateNoticeTools();
  }
  function updateNoticeTools() {
    const origin = editorMode === 'edit' ? editorSite?.origin : getOrigin($('site-origin').value);
    const manual = !!origin?.startsWith('http:');
    $('notice-tools').hidden = manual;
    const help = $('notice-help');
    help.dataset.word = manual ? 'noticeInvalidUrl' : 'noticeHelp';
    help.textContent = t(help.dataset.word);
  }
  function paintWorkspace() {
    $('site-editor').hidden = !editorMode;
    $('site-detail').hidden = !selected || !!editorMode;
    $('empty').hidden = sites.length > 0 || !!editorMode;
    $('sitebar').hidden = !sites.length || !!editorMode;
  }
  function closeEditor(returnFocus, preserveIntent = false) {
    const old = editorMode;
    editorMode = null;
    editorSite = null;
    if (addRequested && !preserveIntent) {
      addRequested = false;
      recommendedOrigin = '';
      setRoute(selected?.key);
    }
    clearNoticeResults();
    clearFormIssue();
    paintWorkspace();
    if (returnFocus) $(old === 'edit' ? 'edit' : sites.length ? 'add' : 'empty-add').focus();
  }
  function openEditor(mode) {
    if (!session || editorMode || isSaving || (mode !== 'add' && !selected)) return;
    clearNoticeResults();
    closeMemberCard();
    setRemovalOpen(false);
    $('create-install-note').hidden = true;
    editorMode = mode;
    editorSite = mode === 'add' ? null : selected;
    addRequested = mode === 'add';
    setRoute(selected?.key);
    feedback('live', '');
    clearFormIssue();
    $('site-form').reset();
    const editing = mode !== 'add';
    if (!editing && recommendedOrigin) {
      $('site-origin').value = recommendedOrigin;
    }
    $('service-mode').value = editing ? savedMode(selected) : recommendedOrigin ? requestedService : 'accessibility';
    paintServiceFields();
    paintEditorCopy();
    $('add-method-field').hidden = editing;
    $('origin-label').hidden = editing;
    $('site-origin').disabled = editing;
    if (editing) $('notice-url').value = editorSite.privacyUrl || '';
    paintWorkspace();
    $(editing ? 'notice-url' : 'site-origin').focus();
  }
  function paintSites() {
    $('site-picker').replaceChildren();
    for (const site of sites) {
      const option = document.createElement('option');
      option.value = site.key;
      const host = new URL(site.origin).host;
      option.textContent = site.siteName && site.siteName !== host ? site.siteName + ' · ' + host : site.origin;
      $('site-picker').append(option);
    }
    $('site-picker-wrap').hidden = !sites.length;
    paintWorkspace();
    $('add').disabled = false;
  }
  function clearMemberSecret() {
    ++memberView;
    $('member-secret').value = '';
    $('member-key-box').hidden = true;
  }
  function closeMemberCard() {
    clearMemberSecret();
    $('member-card').open = false;
    feedback('member-error', '');
  }
  function installSettings(site) {
    const serviceMode = savedMode(site);
    const launcherIcon = launcherIcons.includes(site.launcherIcon) ? site.launcherIcon : 'brand';
    return {serviceMode, launcherIcon, expectedServiceMode:serviceMode, expectedLauncherIcon:launcherIcon,
      expectedPolicyVersion:site.policyVersion, privacyUrl:''};
  }
  function embedCode(site, mode, icon) {
    const source = 'https://engellektuel.com/menu.js';
    const iconAttribute = mode === 'cookies' ? '' : ' data-icon="' + icon + '"';
    const relay = site.memberEnabled && mode !== 'accessibility'
      ? ' data-member-endpoint="/.well-known/engellektuel/member-consent"' : '';
    return '<script defer src="' + source + '" data-eng-site="' + encodeURIComponent(site.key) + '" data-service="' + mode + '"' + iconAttribute + relay +
      ' crossorigin="anonymous" referrerpolicy="origin"></script>';
  }
  function paintInstallation() {
    const pending = installations.get(selected.key);
    const choice = pending || installDraft || installSettings(selected);
    const {serviceMode:mode, launcherIcon:icon} = choice;
    for (const value of serviceModes) $('install-mode-' + value).checked = mode === value;
    for (const value of launcherIcons) $('launcher-' + value).checked = icon === value;
    $('installation-services').disabled = !!pending;
    $('launcher-options').hidden = mode === 'cookies';
    $('launcher-options').disabled = !!pending || mode === 'cookies';
    $('copy-code').disabled = $('install-wordpress').disabled = !!pending || memberChanges.has(selected.key);
    $('installation-form').setAttribute('aria-busy', String(!!pending));
    const savingMethod = methodSaves.get(selected.key);
    const method = savingMethod || selected.installMethod || 'manual';
    const isWordPress = method === 'wordpress';
    $('installation-method').value = method;
    $('installation-method').disabled = !!savingMethod || !!pending;
    $('method-manual').hidden = $('manual-instructions').hidden = $('install-where').hidden = isWordPress;
    $('method-wordpress').hidden = !isWordPress;
    $('installation-services').disabled ||= !!savingMethod;
    $('launcher-options').disabled ||= !!savingMethod;
    $('copy-code').disabled ||= !!savingMethod;
    $('install-wordpress').disabled ||= !!savingMethod;
    const needsUrl = mode !== 'accessibility' && !selected.privacyUrl;
    $('install-notice-field').hidden = !needsUrl;
    $('install-notice').disabled = !needsUrl || !!pending;
    $('install-notice').required = needsUrl;
    if ($('install-notice').value !== choice.privacyUrl) $('install-notice').value = choice.privacyUrl;
    $('install-notice').setAttribute('aria-invalid', String(installIssue === 'noticeInvalidUrl'));
    $('install-feedback').textContent = pending ? t('installSaving') : installMessage ? t(installMessage) : '';
    feedback('install-error', installIssue ? t(installIssue) : '');
    $('gated-tags').hidden = mode === 'accessibility';
    const code = embedCode(selected, mode, icon);
    if ($('embed').value !== code) $('embed').value = code;
    $('install-check').textContent = t({both:'installCheckHint', cookies:'installCookiesCheck', accessibility:'installAccessCheck'}[mode]);
    const demo = new URL(pageUrl('demo'));
    demo.searchParams.set('lang', lang);
    demo.searchParams.set('mode', mode);
    if (mode !== 'cookies') demo.searchParams.set('icon', icon);
    $('install-demo').href = demo.href;
  }
  function focusInstaller() {
    if (!selected) return;
    $(selected.installMethod === 'wordpress' ? 'install-wordpress' : 'copy-code').focus();
  }
  async function saveInstallMethod(value) {
    if (!selected || !session || installations.has(selected.key) || methodSaves.has(selected.key)) return;
    const key = selected.key, owner = session;
    const previous = selected.installMethod || 'manual';
    if (value === previous) return;
    methodSaves.set(key, value);
    ++reportRequest;
    installIssue = '';
    paintInstallation();
    try {
      const requestOptions = {method:'PATCH',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({installMethod:value, expectedInstallMethod:previous})};
      const {site} = await request('sites/' + encodeURIComponent(key) + '/install-method', requestOptions);
      if (session !== owner || site.key !== key) return;
      sites = sites.map(item => item.key === key ? {...item,installMethod:site.installMethod} : item);
      if (selected?.key === key) selected = {...selected,installMethod:site.installMethod};
    } catch {
      if (session === owner && selected?.key === key) installIssue = 'failed';
    } finally {
      methodSaves.delete(key);
      if (session === owner && selected?.key === key) {
        paintInstallation();
        loadReport(activePage);
      }
    }
  }
  function paintSiteView() {
    const hasReports = !$('summary').hidden;
    if (!hasReports) siteView = 'setup';
    $('site-views').hidden = !hasReports;
    for (const view of ['setup', 'reports']) {
      const active = view === siteView;
      const tab = $(view + '-tab'), pane = $(view + '-pane');
      pane.hidden = !active;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      if (hasReports) {
        pane.setAttribute('role', 'tabpanel');
        pane.setAttribute('tabindex', '0');
      } else {
        pane.removeAttribute('role');
        pane.removeAttribute('tabindex');
      }
    }
  }
  function switchView(view) {
    if (siteView === 'setup' && view !== siteView) closeMemberCard();
    siteView = view;
    paintSiteView();
  }
  function paintSite() {
    paintWorkspace();
    if (!selected) return;
    paintInstallation();
    const mode = savedMode(selected), consent = mode !== 'accessibility';
    const showReports = consent || !!selected.privacyUrl || (report?.site?.key === selected.key && !!report.total);
    $('summary').hidden = $('history-card').hidden = !showReports;
    paintSiteView();
    $('edit').hidden = $('member-card').hidden = !consent;
    $('site-picker').value = selected.key;
    $('selected-name').textContent = selected.siteName || new URL(selected.origin).host;
    $('selected-origin').textContent = selected.origin;
    $('selected-service').textContent = t({both:'serviceBoth',accessibility:'serviceAccess',cookies:'serviceCookies'}[mode]);
    const added = new Date(selected.createdAt);
    $('selected-date').textContent = Number.isNaN(added.getTime()) ? '—' : new Intl.DateTimeFormat(lang,{
      day:'numeric',month:'long',year:'numeric',
    }).format(added);
    $('selected-date').dateTime = selected.createdAt || '';
    paintRemoval();
    $('open-installed-site').href = selected.origin;
    const scannerLabels = window.HUB_SCAN_LABELS?.[lang];
    if (scannerLabels) {
      const cookieScanner = $('owner-cookie-scan'), accessScanner = $('owner-access-scan');
      cookieScanner.textContent = scannerLabels.cookies;
      cookieScanner.href = scannerUrl('cookies', selected.origin);
      accessScanner.textContent = scannerLabels.access;
      accessScanner.href = scannerUrl('access', selected.origin);
    }
    const badge = $('install-status');
    badge.classList.toggle('connected', !!selected.connectedAt);
    badge.hidden = !selected.connectedAt; badge.textContent = selected.connectedAt ? t('connected') : '';
    const enabled = !!selected.memberEnabled;
    $('member-state').textContent = t(enabled ? 'memberOn' : 'memberOff');
    $('member-toggle').textContent = t(enabled ? 'memberDisable' : 'memberEnable');
    $('member-toggle').disabled = memberChanges.has(selected.key) || installations.has(selected.key);
    $('member-setup').hidden = !enabled;
    if (!enabled && !$('member-key-box').hidden) clearMemberSecret();
  }
  function fmtN(number) { return new Intl.NumberFormat(lang).format(number); }
  function fmtDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(lang, {
      year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'UTC',hourCycle:'h23',
    }).format(date);
  }
  function appendCell(row, value, className) {
    const cell = document.createElement('td');
    cell.textContent = value;
    if (className) cell.className = className;
    row.append(cell);
    return cell;
  }
  function paintReport() {
    if (!report) return;
    for (const key of actions) $('count-' + key).textContent = fmtN(report.counts[key]);
    const rows = $('rows');
    rows.replaceChildren();
    for (const event of report.events) {
      const row = document.createElement('tr');
      appendCell(row, fmtDate(event.recordedAt), 'is-date');
      appendCell(row, event.username || '—').dir = 'auto';
      appendCell(row, t(event.action));
      appendCell(row, t(event.functional ? 'yes' : 'no'));
      appendCell(row, t(event.analytics ? 'yes' : 'no'));
      appendCell(row, t(event.performance ? 'yes' : 'no'));
      appendCell(row, t(event.marketing ? 'yes' : 'no'));
      appendCell(row, event.policyVersion).dir = 'ltr';
      const receipt = appendCell(row, '');
      const code = document.createElement('code');
      code.dir = 'ltr'; code.textContent = event.receiptId;
      receipt.append(code);
      rows.append(row);
    }
    $('table-wrap').hidden = !report.events.length;
    $('table-status').textContent = report.total ? t('total').replace('{n}', fmtN(report.total)) : t('noRecords');
    const pages = Math.max(1, Math.ceil(report.total / report.pageSize));
    activePage = report.page;
    $('page').textContent = t('page').replace('{n}', fmtN(activePage)).replace('{m}', fmtN(pages));
    $('pager').hidden = pages <= 1;
    $('prev').disabled = activePage <= 1;
    $('next').disabled = activePage >= pages;
    $('download').disabled = !report.total;
  }
  async function loadReport(wantedPage) {
    const token = ++reportRequest;
    if (!selected) return;
    const key = selected.key;
    report = null;
    $('rows').replaceChildren();
    for (const action of actions) $('count-' + action).textContent = '—';
    $('table-wrap').hidden = true; $('pager').hidden = true;
    $('table-status').textContent = t('loading');
    $('download').disabled = true;
    feedback('report-error', '');
    const query = new URLSearchParams({...filters,page:String(wantedPage)});
    try {
      const data = await request('sites/' + key + '/report?' + query);
      if (reportRequest !== token || selected?.key !== key) return;
      report = data;
      selected = data.site;
      sites = sites.map((item) => item.key === key ? selected : item);
      paintSite();
      paintReport();
    } catch (error) {
      if (reportRequest !== token) return;
      $('table-status').textContent = '';
      feedback('report-error', errorText(error.message));
    }
  }
  function selectSite(key, reset) {
    const previous = selected?.key;
    selected = sites.find((item) => item.key === key) || sites[0] || null;
    const changed = previous !== selected?.key;
    if (changed || reset) {
      siteView = 'setup';
      setRemovalOpen(false);
      $('remove-form').reset();
      removalIssue = '';
      $('create-install-note').hidden = true;
      ++installView;
      installDraft = null;
      installMessage = '';
      installIssue = '';
      closeMemberCard();
      $('filters').reset();
      filters = {};
      activePage = 1;
      $('install-card').open = !!selected;
    }
    setRoute(selected?.key);
    paintSite();
    if (selected) loadReport(activePage);
  }
  async function loadSites() {
    const token = ++listRequest;
    $('general-error').hidden = true;
    if (!selected && !sites.length) {
      $('table-status').textContent = '';
      $('empty').hidden = true;
      $('add').disabled = true;
    }
    try {
      const data = await request('sites');
      if (token !== listRequest) return;
      sites = data.sites;
      paintSites();
      const requested = new URL(location.href).searchParams.get('site');
      const installed = recommendedOrigin && sites.find(site => site.origin === recommendedOrigin);
      if (installed) {
        addRequested = false;
        recommendedOrigin = '';
        selectSite(installed.key, true);
        if (savedMode(installed) !== 'both' && savedMode(installed) !== requestedService) {
          installDraft = installSettings(installed);
          installDraft.serviceMode = 'both';
          paintInstallation();
        }
        $('install-card').open = true;
        focusInstaller();
      } else {
        selectSite(requested || selected?.key, false);
        if (addRequested) openEditor('add');
      }
      return true;
    } catch (error) {
      if (token !== listRequest) return;
      $('general-error').querySelector('span').textContent = errorText(error.message);
      $('general-error').hidden = false;
    }
  }
  async function boot() {
    const token = ++bootRequest;
    $('boot-status').textContent = t('loading'); $('boot-retry').hidden = true;
    $('member-logout').hidden = true; $('account-editor').hidden = true;
    $('boot').hidden = false; $('dashboard').hidden = true; $('welcome').hidden = true;
    if (platformLogout) platformLogout.hidden = true;
    try {
      const data = await request('session');
      if (token !== bootRequest) return;
      if (!data.authenticated) { welcome(false); return; }
      session = data;
      setAccountRouteAfterLogin();
      $('boot').hidden = true; $('dashboard').hidden = false;
      updateAuthLinks();
      $('account-name').textContent = data.displayName || '';
      $('account-line').hidden = !data.displayName;
      await loadSites();
    } catch (error) {
      if (token !== bootRequest) return;
      if (error.message === 'unauthorized') { welcome(false); return; }
      $('boot-status').textContent = errorText(error.message);
      $('boot-retry').hidden = false;
    }
  }
  function getOrigin(input) {
    const value = input.trim();
    if (!value || value.length > 1700 || /[\s\\@?#]/u.test(value)) return '';
    const hasScheme = /^https?:\/\/[^/]/i.test(value);
    if (!hasScheme && !/^(?:(?:[^/:.]+\.)+[^/:.]+|localhost|\[[\da-f:.]+\])(?::\d+)?\/?$/iu.test(value)) return '';
    try {
      const address = new URL(hasScheme ? value : 'https://' + value);
      if (['http:', 'https:'].includes(address.protocol) && !address.username && !address.password && address.pathname === '/') return address.origin;
    } catch (_) {}
    return '';
  }
  function noticeUrl(value, origin) {
    try {
      if (value.length > 1700 || !/^https?:\/\/[^/\\]/i.test(value)) return '';
      const address = new URL(value);
      if ((address.protocol === 'https:' || address.origin === origin) && !address.username && !address.password) return address.href;
    } catch (_) {}
    return '';
  }
  function showNoticeMessage(key) {
    noticeMessage = key;
    $('notice-status').textContent = key ? t(key) : '';
  }
  function clearNoticeResults() {
    ++noticeRequest;
    showNoticeMessage('');
    $('notice-candidate').hidden = true;
    $('notice-address').textContent = '';
    $('notice-review').removeAttribute('href');
    $('use-notice').hidden = true;
    $('use-notice').disabled = true;
    $('find-notice').disabled = false;
    $('check-notice').disabled = false;
  }
  function showNoticeLink(address, canChoose) {
    $('notice-address').textContent = address;
    $('notice-review').href = address;
    $('use-notice').hidden = !canChoose;
    $('notice-candidate').hidden = false;
  }
  async function inspectNotice(discover) {
    if (!session || !editorMode || isSaving || !needsNotice()) return;
    clearNoticeResults();
    const token = noticeRequest;
    const editing = editorMode !== 'add';
    const origin = getOrigin(editing ? selected.origin : $('site-origin').value);
    if (!origin) {
      showNoticeMessage('noticeInvalidOrigin');
      $('site-origin').focus();
      return;
    }
    if (!editing) $('site-origin').value = origin;
    const address = discover ? '' : noticeUrl($('notice-url').value.trim(), origin);
    if (!discover && !address) {
      showNoticeMessage('noticeInvalidUrl');
      $('notice-url').focus();
      return;
    }
    const payload = discover ? {origin} : {origin, privacyUrl:address};
    showNoticeMessage(discover ? 'findingNotice' : 'checkingNotice');
    $('find-notice').disabled = true;
    $('check-notice').disabled = true;
    try {
      const result = await request('notice-check', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload),
      });
      if (token !== noticeRequest) return;
      const verified = result.status === 'found' && noticeUrl(result.url, origin);
      if (verified) {
        showNoticeMessage(discover ? 'noticeCandidates' : 'noticeReachable');
        showNoticeLink(verified, discover);
      } else if (discover) {
        showNoticeMessage(['not_found','ambiguous'].includes(result.status) ? 'noNoticeFound' : 'noticeLookupError');
        showNoticeLink(origin, false);
      } else {
        const messages = {ambiguous:'noticeAmbiguous', external:'noticeExternal'};
        showNoticeMessage(messages[result.status] || 'noticeUnreachable');
        showNoticeLink(address, false);
      }
    } catch (error) {
      if (token !== noticeRequest) return;
      showNoticeMessage(error.message === 'rate_limited' ? 'rate' : discover ? 'noticeLookupError' : 'noticeUnreachable');
      showNoticeLink(discover ? origin : address, false);
    } finally {
      if (token === noticeRequest) {
        $('find-notice').disabled = false;
        $('check-notice').disabled = false;
      }
    }
  }
  $('site-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSaving || !editorMode) return;
    const ownerSession = session;
    const mode = editorMode;
    const editKey = editorSite?.key;
    const values = {};
    if (mode !== 'edit') values.serviceMode = $('service-mode').value;
    if (mode === 'add') {
      values.installMethod = $('add-method').value;
      values.lang = lang;
      values.origin = getOrigin($('site-origin').value);
      if (!values.origin) return showFormIssue('noticeInvalidOrigin', 'site-origin');
      $('site-origin').value = values.origin;
    }
    if (needsNotice()) {
      values.privacyUrl = noticeUrl($('notice-url').value.trim(), values.origin || editorSite?.origin);
      if (!values.privacyUrl) return showFormIssue('noticeInvalidUrl', 'notice-url');
      if (editKey) values.expectedPolicyVersion = editorSite.policyVersion;
    }
    clearFormIssue();
    isSaving = true;
    $('site-form').setAttribute('aria-busy', 'true');
    $('add-method').disabled = $('service-mode').disabled = true;
    for (const id of ['site-origin','notice-url']) $(id).readOnly = true;
    $('site-submit').disabled = true; $('cancel-edit').disabled = true; $('site-picker').disabled = true;
    try {
      const path = editKey ? 'sites/' + encodeURIComponent(editKey) : 'sites';
      const data = await request(path, {
        method:editKey ? 'PATCH' : 'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values),
      });
      if (session !== ownerSession) return;
      ++listRequest;
      if (sites.some((s) => s.key === data.site.key)) sites = sites.map((s) => s.key === data.site.key ? data.site : s);
      else sites.push(data.site);
      closeEditor(false); paintSites(); selectSite(data.site.key, true);
      if (editKey) {
        feedback('live', t('saved'));
        $('edit').focus();
      } else {
        switchView('setup');
        $('install-card').open = true;
        $('create-install-note').hidden = false;
        focusInstaller();
      }
    } catch (error) {
      if (session !== ownerSession) return;
      if (error.message === 'invalid_policy' && editKey) {
        const snapshot = editorSite;
        const refreshed = await loadSites();
        if (session !== ownerSession || editorSite !== snapshot) return;
        if (!refreshed) {
          showFormIssue('failed');
          return;
        }
        if (selected?.key !== editKey) {
          closeEditor(false);
          return;
        }
        editorSite = selected;
        $('notice-url').value = selected.privacyUrl || '';
        paintServiceFields();
        showFormIssue('noticeChanged');
        $('form-error').focus();
        return;
      }
      const fields = {site_exists:['exists','site-origin'], invalid_origin:['noticeInvalidOrigin','site-origin'],
        invalid_notice:['noticeInvalidUrl','notice-url']};
      const issue = fields[error.message];
      if (issue) showFormIssue(...issue);
      else showFormIssue(error.message === 'rate_limited' ? 'rate' : 'failed');
    } finally {
      $('add-method').disabled = $('service-mode').disabled = false;
      $('site-form').removeAttribute('aria-busy');
      for (const id of ['site-origin','notice-url']) $(id).readOnly = false;
      $('site-submit').disabled = false; $('cancel-edit').disabled = false; $('site-picker').disabled = false; isSaving = false;
    }
  });
  function changeLanguage(option) {
    if (!valid(option.value)) return;
    lang = option.value;
    setRoute(selected?.key || new URL(location.href).searchParams.get('site'));
    translate();
    if (session) {
      paintSite();
      paintReport();
      if (editorMode) paintEditorCopy();
    }
  }
  $('add').addEventListener('click', () => openEditor('add'));
  $('empty-add').addEventListener('click', () => openEditor('add'));
  $('find-notice').addEventListener('click', () => inspectNotice(true));
  $('check-notice').addEventListener('click', () => inspectNotice(false));
  $('notice-review').addEventListener('click', () => { $('use-notice').disabled = false; });
  $('notice-review').addEventListener('auxclick', (event) => {
    if (event.button === 1) $('use-notice').disabled = false;
  });
  $('use-notice').addEventListener('click', () => {
    if (isSaving || $('use-notice').disabled || $('use-notice').hidden) return;
    $('notice-url').value = $('notice-review').href;
    clearFormIssue();
    clearNoticeResults();
    showNoticeMessage('noticeSelected');
    $('notice-url').focus();
  });
  $('site-form').addEventListener('input', clearFormIssue);
  $('site-origin').addEventListener('blur', () => {
    const origin = getOrigin($('site-origin').value);
    if (origin) $('site-origin').value = origin;
  });
  $('site-origin').addEventListener('input', () => { clearNoticeResults(); updateNoticeTools(); });
  $('notice-url').addEventListener('input', clearNoticeResults);
  $('edit').addEventListener('click', () => openEditor('edit'));
  $('service-mode').addEventListener('change', () => {
    clearNoticeResults();
    clearFormIssue();
    paintServiceFields();
  });
  $('cancel-edit').addEventListener('click', () => closeEditor(true));
  $('refresh').addEventListener('click', () => loadReport(activePage));
  $('boot-retry').addEventListener('click', boot);
  $('general-error').querySelector('button').addEventListener('click', loadSites);
  $('site-picker').addEventListener('change', () => { closeEditor(false); feedback('live', ''); selectSite($('site-picker').value, true); });
  $('filters').addEventListener('submit', (event) => {
    event.preventDefault();
    const from = $('filter-from').value, to = $('filter-to').value;
    if (from && to && from > to) { feedback('report-error', t('range')); $('filter-to').focus(); return; }
    filters = {action:$('filter-action').value,from,to};
    loadReport(1);
  });
  $('prev').addEventListener('click', () => loadReport(Math.max(1, activePage-1)));
  $('next').addEventListener('click', () => loadReport(activePage+1));
  for (const view of ['setup', 'reports']) {
    $(view + '-tab').addEventListener('click', () => switchView(view));
  }
  $('site-views').addEventListener('keydown', event => {
    const other = siteView === 'setup' ? 'reports' : 'setup';
    const next = {Home:'setup', End:'reports', ArrowLeft:other, ArrowRight:other}[event.key];
    if (!next) return;
    event.preventDefault();
    switchView(next);
    $(siteView + '-tab').focus();
  });
  $('member-card').addEventListener('toggle', () => {
    if (!$('member-card').open) clearMemberSecret();
  });
  $('member-hide').addEventListener('click', () => {
    clearMemberSecret();
    $('member-toggle').focus();
  });
  platformLogout?.addEventListener('click', closeMemberCard);
  window.addEventListener?.('pagehide', closeMemberCard);
  $('member-toggle').addEventListener('click', async (event) => {
    if (event.detail > 1 || !session || !selected || !$('member-card').open) return;
    const key = selected.key;
    if (memberChanges.has(key) || installations.has(key)) return;
    const ownerSession = session;
    const enabled = !selected.memberEnabled;
    clearMemberSecret();
    const view = memberView;
    memberChanges.add(key);
    paintInstallation();
    $('member-toggle').disabled = true;
    feedback('member-error', '');
    try {
      const data = await request('sites/' + encodeURIComponent(key) + '/member-key', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({enabled}),
      });
      if (session !== ownerSession) return;
      sites = sites.map((site) => site.key === key ? {...site, memberEnabled:data.site.memberEnabled} : site);
      if (selected?.key !== key) return;
      selected.memberEnabled = data.site.memberEnabled;
      paintSite();
      if (enabled && data.secret && memberView === view && $('member-card').open) {
        $('member-secret').value = data.secret;
        $('member-key-box').hidden = false;
        $('member-secret').focus();
        $('member-secret').select();
      }
      loadReport(activePage);
    } catch (error) {
      if (selected?.key !== key) return;
      const alreadyEnabled = error.message === 'member_key_exists';
      if (memberView === view) feedback('member-error', alreadyEnabled ? t('memberAlreadyEnabled') : errorText(error.message));
      if (alreadyEnabled) loadReport(activePage);
    } finally {
      memberChanges.delete(key);
      if (selected?.key === key) {
        $('member-toggle').disabled = installations.has(key);
        paintInstallation();
      }
    }
  });
  function changeInstallation(field, value) {
    if (!selected || installations.has(selected.key)) return;
    installDraft ||= installSettings(selected);
    installDraft[field] = value;
    installMessage = '';
    installIssue = '';
    paintInstallation();
  }
  $('installation-form').addEventListener('change', (event) => {
    const {name, value} = event.target;
    if (event.target.id === 'installation-method') saveInstallMethod(value);
    if (name === 'installService' && serviceModes.includes(value)) changeInstallation('serviceMode', value);
    if (name === 'launcherIcon' && launcherIcons.includes(value)) changeInstallation('launcherIcon', value);
  });
  $('install-notice').addEventListener('input', (event) => changeInstallation('privacyUrl', event.target.value));
  $('installation-form').addEventListener('submit', event => {
    event.preventDefault();
    finishInstallation('copy');
  });
  $('install-wordpress').addEventListener('click', () => finishInstallation('wordpress'));
  async function finishInstallation(action) {
    if (!session || !selected || installations.has(selected.key) || methodSaves.has(selected.key) || memberChanges.has(selected.key)) return;
    const owner = session, key = selected.key, view = installView;
    const current = () => session === owner && selected?.key === key && installView === view;
    const choice = {...(installDraft || installSettings(selected))};
    const {privacyUrl, ...payload} = choice;
    if (choice.serviceMode !== 'accessibility' && !selected.privacyUrl) {
      payload.privacyUrl = noticeUrl(privacyUrl.trim(), selected.origin);
      if (!payload.privacyUrl) {
        installMessage = '';
        installIssue = 'noticeInvalidUrl';
        paintInstallation();
        $('install-notice').focus();
        return;
      }
    }
    installations.set(key, choice);
    const trigger = $(action === 'wordpress' ? 'install-wordpress' : 'copy-code');
    const restoreFocus = document.activeElement === trigger;
    installMessage = '';
    installIssue = '';
    paintSite();

    const savedSite = request('sites/' + encodeURIComponent(key) + '/installation', {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload),
    }).then(({site}) => {
      if (session !== owner || site?.key !== key) throw new Error('unavailable');
      ++listRequest;
      sites = sites.map(item => item.key === key ? site : item);
      if (selected?.key === key) {
        selected = site;
        installDraft = null;
        paintSite();
        loadReport(activePage);
      }
      if (!current()) throw new Error('view_changed');
      return site;
    });
    const codeFor = site => embedCode(site, savedMode(site), site.launcherIcon);
    // Safari requires the write to begin in the original button activation.
    let earlyWrite = null;
    if (action === 'copy' && navigator.clipboard?.write && typeof ClipboardItem === 'function') {
      try {
        const blob = savedSite.then(site => new Blob([codeFor(site)], {type:'text/plain'}));
        blob.catch(() => {});
        const item = new ClipboardItem({'text/plain':blob});
        earlyWrite = navigator.clipboard.write([item]).then(() => true, () => false);
      } catch (_) {}
    }
    try {
      const site = await savedSite;
      if (action === 'wordpress') {
        if (!current()) return;
        try {
          const started = await window.EngellektuelWordPress.download({
            siteKey:site.key, origin:site.origin,
            templateUrl:portal?.widgetZipUrl || publicUrl('/indir/engellektuel-wordpress.zip'),
            isCurrent:current,
          });
          if (current()) {
            if (started) installMessage = 'installWpSaved';
            else installIssue = 'installWpError';
          }
        } catch (_) {
          if (current()) installIssue = 'installWpError';
        }
        return;
      }
      const code = codeFor(site);
      let copied = earlyWrite && await earlyWrite;
      if (!current()) return;
      if (!copied && navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(code); copied = true; } catch (_) {}
      }
      if (!current()) return;
      if (!copied) {
        $('embed').focus();
        $('embed').select();
        try { copied = document.execCommand('copy'); } catch (_) {}
      }
      installMessage = copied ? 'installSavedCopied' : 'installSavedManual';
    } catch (error) {
      if (!current()) return;
      if (error.message === 'installation_conflict') {
        installDraft = null;
        installIssue = 'installConflict';
        await loadReport(activePage);
      } else {
        installIssue = {invalid_notice:'noticeInvalidUrl',rate_limited:'rate'}[error.message] || 'failed';
      }
    } finally {
      if (installations.get(key) === choice) installations.delete(key);
      if (session === owner && selected?.key === key) {
        paintSite();
        if (current() && restoreFocus && document.activeElement === document.body) trigger.focus();
      }
    }
  }
  $('download').addEventListener('click', async () => {
    if (!selected || !report) return;
    const key = selected.key;
    $('download').disabled = true;
    try {
      const blob = await request('sites/' + key + '/csv?' + new URLSearchParams(filters), {}, true);
      if (selected?.key !== key) return;
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href; link.download = 'engellektuel-consent-' + new URL(selected.origin).hostname + '.csv';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch (error) { if (selected?.key === key) feedback('report-error', errorText(error.message)); }
    finally { $('download').disabled = !report?.total; }
  });
  function setAccountRouteAfterLogin() {
    const address = new URL(location.href);
    if (!address.searchParams.has('account')) return;
    address.searchParams.delete('account');
    history.replaceState(null,'',address.pathname + address.search + address.hash);
  }
  function setRemovalOpen(open) {
    $('removal-card').hidden = !open;
    $('open-removal').setAttribute('aria-expanded', String(open));
  }
  $('open-removal').addEventListener('click', () => {
    if (!selected) return;
    const open = $('removal-card').hidden;
    setRemovalOpen(open);
    if (open) $('removal-title').focus();
  });
  function paintRemoval() {
    $('open-removal').hidden = !selected;
    $('remove-origin').textContent = selected ? selected.origin : '';
    const last = sites.length < 2;
    $('last-site-warning').hidden = !last;
    $('remove-form').hidden = last;
    const other = $('remove-reason').value === 'other';
    $('remove-note').required = other;
    $('remove-note').setAttribute('aria-invalid',String(removalIssue === 'removalNoteRequired'));
    $('remove-note-label').textContent = t(other ? 'removalNote' : 'removalNoteOptional');
    feedback('removal-error',removalIssue ? t(removalIssue) : '');
    for (const control of $('remove-form').elements) control.disabled = !!removingKey;
  }
  $('remove-note').addEventListener('input',() => { removalIssue=''; paintRemoval(); });
  $('remove-reason').addEventListener('change',() => { removalIssue = ''; paintRemoval(); });
  $('cancel-remove').addEventListener('click',() => {
    $('remove-form').reset(); removalIssue = '';
    setRemovalOpen(false);
    paintRemoval();
    $('open-removal').focus();
  });
  $('remove-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (removingKey || !selected || sites.length < 2) return;
    const key = selected.key, owner = session;
    const reason = $('remove-reason').value, note = $('remove-note').value.trim();
    if (reason === 'other' && !note) {
      removalIssue = 'removalNoteRequired'; paintRemoval(); $('remove-note').focus(); return;
    }
    removingKey = key; removalIssue = ''; paintRemoval();
    try {
      await request('sites/' + encodeURIComponent(key), {
        method:'DELETE',headers:{'Content-Type':'application/json'}, body:JSON.stringify({reason,note}),
      });
      if (session !== owner) return;
      ++listRequest;
      sites = sites.filter(site => site.key !== key);
      paintSites();
      selectSite(selected?.key === key ? null : selected?.key,false);
      feedback('live',t('removalDone')); $('site-picker').focus();
    } catch (error) {
      if (session !== owner || selected?.key !== key) return;
      if (error.message === 'last_site' || error.message === 'not_found') {
        await loadSites();
        if (session === owner) feedback('live',t(error.message === 'last_site' ? 'lastSiteHint' : 'notFound'));
      } else removalIssue = ['invalid_note','invalid_reason'].includes(error.message) ? 'profileInvalid' : 'failed';
    } finally { removingKey = null; paintRemoval(); }
  });
  $('member-logout').addEventListener('click', async () => {
    if ($('member-logout').disabled) return;
    $('member-logout').disabled = true;
    try {
      await request('logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      ++bootRequest;
      welcome(false); setRoute(null); $('login-email').focus();
    } catch (error) {
      feedback('logout-error',errorText(error.message));
    } finally { $('member-logout').disabled = false; }
  });
  const memberForms = window.createMemberForms({
    $,t,request,boot,getOrigin,focusInstaller,getLanguage:() => lang,noticeUrl,getSession:() => session,
    leaveWelcome:() => { $('welcome').hidden = true; $('dashboard').hidden = true; feedback('logout-error',''); },
    returnToPanel:() => { $('dashboard').hidden = false; },
    getRecommendedOrigin:() => recommendedOrigin,
    registered:key => { addRequested = false; recommendedOrigin = ''; setRoute(key); },
  });
  const recovery = window.createPasswordRecovery({ $, t, request, getLanguage: () => lang });
  translate();
  if (['forgot', 'reset'].includes(url.searchParams.get('account'))) {
    welcome(false);
  } else {
    boot();
  }
})();
