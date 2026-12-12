(function () {
  'use strict';
  // The build supplies the same two scripts that are distributed to site owners.
  // Inline only the selected service so the opaque frame needs no network access.
  const tools = /* @demoTools */ {};
  const copy = /* @demoCopy */ {};
  const url = new URL(location.href);
  const picker = document.getElementById('language');
  const group = document.getElementById('modes');
  const buttons = Array.from(group.querySelectorAll('input'));
  const requestedLang = [document.documentElement.dataset.demoLanguage, url.searchParams.get('lang'), window.EngellektuelSitePrefs?.preferredLanguage(), ...(navigator.languages || []), navigator.language]
    .map(tag => (tag || '').toLowerCase().split(/[-_]/)[0]);
  let lang = requestedLang.find(code => Object.hasOwn(copy, code)) || 'tr';
  let mode = buttons.find(button => button.value === url.searchParams.get('mode'))?.value || group.querySelector('input[checked]').value;
  const requestedView = url.searchParams.get('view');
  const demoView = ['color', 'menu', 'settings'].includes(requestedView) ? requestedView : null;
  const requestedIcon = url.searchParams.get('icon');
  const icon = ['brand','person','eye'].includes(requestedIcon) ? requestedIcon : 'brand';
  let syncFlag;

  function renderSample() {
    const words = copy[lang];
    const doc = document.implementation.createHTMLDocument(words.library);
    doc.documentElement.lang = document.documentElement.lang;
    doc.documentElement.dir = document.documentElement.dir;
    const viewport = doc.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width,initial-scale=1';
    const policy = doc.createElement('meta');
    policy.httpEquiv = 'Content-Security-Policy';
    policy.content = "connect-src 'none'; object-src 'none'; form-action 'none'";
    // Fragment links in srcdoc normally resolve against the containing page.
    const base = doc.createElement('base');
    base.href = 'about:srcdoc';
    doc.head.append(base, viewport, policy);
    doc.body.append(doc.importNode(document.getElementById('sample').content, true));
    for (const node of doc.querySelectorAll('[data-sample]')) node.textContent = words[node.dataset.sample];
    if (mode === 'accessibility') doc.getElementById('demo-notice').remove();

    function addScript(file, options) {
      const script = doc.createElement('script');
      script.textContent = tools[file].replace(/<\/script/gi, '<\\/script');
      Object.assign(script.dataset, options);
      doc.body.append(script);
    }
    if (mode !== 'cookies') {
      if (demoView) {
        const openMenu = doc.createElement('script');
        openMenu.textContent = `
          window.addEventListener('erisimdugmesi:ready', () => {
            if (${demoView === 'color'}) {
              const program = document.getElementById('program');
              window.scrollTo(0, window.scrollY + program.getBoundingClientRect().top - 16);
            }
            window.ErisimDugmesi.open(${JSON.stringify(demoView)});
          }, {once: true});`;
        doc.body.append(openMenu);
      }
      addScript('erisim-dugmesi.js', {icon, position:'right', language:lang});
    }
    if (mode !== 'accessibility') addScript('engellektuel-consent.js', {preview:'true', privacy:'#demo-notice', language:lang});
    const frame = document.createElement('iframe');
    frame.title = words.library + ' · ' + words[mode];
    frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
    frame.referrerPolicy = 'no-referrer';
    frame.srcdoc = '<!doctype html>' + doc.documentElement.outerHTML;
    document.getElementById('frame-slot').replaceChildren(frame);
  }

  function render() {
    const words = copy[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
    document.documentElement.dir = ['ar','fa'].includes(lang) ? 'rtl' : 'ltr';
    document.title = words.demoTitle + ' · Engellektuel';
    document.querySelector('meta[name="description"]').content = words.demoDescription;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = words.demoDescription;
    const brandFile = lang === 'tr' ? '/studio-logo.svg' : '/studio-logo-' + lang + '.svg';
    for (const link of document.querySelectorAll('a.studio-brand')) {
      link.href = '/' + lang + '.html';
      link.setAttribute('aria-label', words.home + '. ' + words.brandTagline);
      link.querySelector('img').src = brandFile;
    }
    const current = new URL(url.href);
    current.searchParams.set('lang', lang);
    for (const nav of document.querySelectorAll('[data-site-nav="primary"]')) {
      nav.setAttribute('aria-label', nav.closest('footer') ? words.footerNav : words.nav);
      for (const [key, href, label] of words.primaryLinks) {
        const link = nav.querySelector('[data-nav-page="' + key + '"]');
        link.href = key === 'demo' ? current.href : href;
        link.textContent = label;
      }
    }
    document.querySelector('.site-mast .mast-toggle')?.setAttribute('aria-label', words.nav);
    const channels = document.querySelector('[data-footer-social-group]');
    channels.setAttribute('aria-label', words.socialLabels.group);
    for (const item of channels.querySelectorAll('[data-footer-social]')) {
      const key = item.dataset.footerSocial;
      item.setAttribute('aria-label', words.socialLabels[key]);
      item.title = words.socialLabels[key];
    }
    document.getElementById('demo-nav-panel').href = '/panel?lang=' + lang;
    const menuGuide = document.getElementById('demo-guide');
    menuGuide.href = words.menuGuidePath;
    menuGuide.hidden = mode === 'cookies';
    const signupParams = new URLSearchParams({lang, account: 'register', service: mode});
    document.getElementById('demo-signup').href = '/panel?' + signupParams;
    picker.value = lang;
    picker.setAttribute('aria-label', words.language);
    for (const node of document.querySelectorAll('[data-word]')) node.textContent = words[node.dataset.word];
    buttons.forEach(button => { button.checked = button.value === mode; });
    const viewHints = {color: words.colorHint, menu: words.menuHint, settings: words.settingsHint};
    document.getElementById('hint').textContent = demoView && mode !== 'cookies'
      ? viewHints[demoView] : words.hints[mode].replace('{icon}',words.icons[icon]);
    syncFlag?.();
    renderSample();
  }
  function updateUrl() {
    url.pathname = '/hizmetleri-dene-' + lang + '.html';
    url.searchParams.delete('lang');
    url.searchParams.set('mode', mode);
    const canonical = url.origin + url.pathname;
    document.querySelector('link[rel="canonical"]').href = canonical;
    document.querySelector('meta[property="og:url"]').content = canonical;
    history.replaceState(null, '', url.href);
  }
  function changeLanguage(option) {
    lang = option.value;
    updateUrl(); render();
  }
  group.addEventListener('change', event => {
    if (!buttons.includes(event.target)) return;
    mode = event.target.value;
    updateUrl(); render();
  });
  document.getElementById('restart').addEventListener('click', renderSample);
  render();
  syncFlag = window.EngellektuelSitePrefs.bindLanguagePicker(picker, changeLanguage);
})();
