(() => {
  'use strict';
  const language = document.getElementById('studio-language');
  const pageLanguage = language.value;
  const options = Array.from(language.options);
  function destination(option) {
    const href = new URL(option.dataset.path, location.origin);
    href.search = location.search;
    href.hash = location.hash;
    return href.href;
  }
  if (document.documentElement.dataset.entry === 'auto') {
    const saved = window.EngellektuelSitePrefs?.preferredLanguage();
    const requested = [new URLSearchParams(location.search).get('lang'), saved, ...(navigator.languages || []), navigator.language]
      .filter(Boolean).map(tag => tag.toLowerCase().split(/[-_]/)[0]);
    const match = requested.map(code => options.find(option => option.value === code)).find(Boolean);
    if (match && match.value !== pageLanguage) {
      location.replace(destination(match));
      return;
    }
  }
  const technicalSections = /^#(?:izin-paneli|erisim-bilgisi|dugme-simgesi|tab-[a-z-]+|panel-[a-z-]+|owner-form|embed-form|html-code|asset-url|share-code)$/;
  if (technicalSections.test(location.hash)) {
    const guide = new URL('/kurulum-' + pageLanguage + '.html', location.origin);
    guide.search = location.search;
    guide.hash = location.hash;
    location.replace(guide.href);
    return;
  }
  const languageFlag = window.EngellektuelSitePrefs.bindLanguagePicker(language, (selected, automatic) => {
    const target = new URL(destination(selected));
    if (automatic) target.pathname = '/';
    target.searchParams.delete('lang');
    location.assign(target.href);
  });
  window.addEventListener('pageshow', () => {
    language.value = pageLanguage;
    languageFlag?.();
  });

  const tabs = Array.from(document.querySelectorAll('#studio-tabs [role="tab"]'));
  function selectTab(tab, focus) {
    for (const item of tabs) {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    }
    if (focus) tab.focus();
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => selectTab(tab, false));
    tab.addEventListener('keydown', event => {
      const current = tabs.indexOf(tab);
      const rtl = document.documentElement.dir === 'rtl';
      let next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const forward = (event.key === 'ArrowRight') !== rtl;
        next = (current + (forward ? 1 : -1) + tabs.length) % tabs.length;
      } else return;
      event.preventDefault();
      selectTab(tabs[next], true);
    });
  }

  const sentence = document.getElementById('studio-sentence');
  const enlarge = document.getElementById('studio-grow');
  const reduce = document.getElementById('studio-shrink');
  const size = document.getElementById('studio-size');
  const scales = [1, 1.25, 1.5, 1.75];
  const percent = new Intl.NumberFormat(document.documentElement.lang, {style: 'percent'});
  let level = 0;
  function changeSize(next) {
    level = Math.max(0, Math.min(scales.length - 1, next));
    const previousFocus = document.activeElement;
    sentence.dataset.level = String(level);
    size.textContent = percent.format(scales[level]);
    reduce.disabled = level === 0;
    enlarge.disabled = level === scales.length - 1;
    if (enlarge.disabled && previousFocus === enlarge) reduce.focus();
    if (reduce.disabled && previousFocus === reduce) enlarge.focus();
  }
  enlarge.addEventListener('click', () => changeSize(level + 1));
  reduce.addEventListener('click', () => changeSize(level - 1));
  changeSize(level);

  const analytics = document.getElementById('studio-analytics');
  const status = document.getElementById('studio-consent-status');
  analytics.checked = false;
  analytics.addEventListener('change', () => { status.textContent = ''; });
  document.getElementById('studio-save').addEventListener('click', () => {
    status.textContent = analytics.checked ? status.dataset.yes : status.dataset.no;
  });
})();
