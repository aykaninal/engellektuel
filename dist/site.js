(function () {
  'use strict';
  const picker = document.getElementById('site-language');
  const current = picker.value;
  const copy = JSON.parse(document.getElementById('page-copy').textContent);
  function pageUrl(code) {
    if (picker.dataset.nativeSetup === 'true') {
      const url = new URL(location.href);
      url.searchParams.set('lang',code);
      return url.href;
    }
    const url = new URL('/kurulum-' + code + '.html', location.href);
    url.search = location.search;
    url.hash = location.hash;
    return url.href;
  }
  const syncFlag = window.EngellektuelSitePrefs.bindLanguagePicker(picker, option => {
    location.assign(pageUrl(option.value));
  });
  window.addEventListener('pageshow', () => { picker.value = current; syncFlag?.(); });
  const ownerForm = document.getElementById('owner-form');
  const ownerAddress = document.getElementById('owner-address');
  const ownerResult = document.getElementById('owner-result');
  function showFinder() {
    if (location.hash !== '#izin-paneli') return;
    const container = ownerForm.closest('details');
    if (container) container.open = true;
  }
  showFinder();
  window.addEventListener('hashchange', showFinder);
  function resetDestination() {
    const wordpress = ownerForm.elements.platform.value === 'wp';
    document.getElementById('owner-site-label').hidden = !wordpress;
    document.getElementById('owner-directory-label').hidden = wordpress;
    ownerAddress.placeholder = wordpress ? ownerAddress.dataset.homepageExample : ownerAddress.dataset.directoryExample;
    ownerAddress.setCustomValidity('');
    ownerResult.hidden = true;
    document.getElementById('owner-link').removeAttribute('href');
  }
  ownerForm.addEventListener('input', resetDestination);
  ownerForm.addEventListener('submit', event => {
    event.preventDefault();
    let base;
    try { base = new URL(ownerAddress.value.trim()); } catch (_) {}
    if (!base || base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
      ownerAddress.setCustomValidity(copy.ownerError);
      ownerAddress.reportValidity();
      return;
    }
    const wordpress = ownerForm.elements.platform.value === 'wp';
    if (!base.pathname.endsWith('/')) base.pathname += '/';
    const destination = new URL(wordpress ? 'wp-admin/admin.php?page=engellektuel-consent' : 'index.php', base);
    const link = document.getElementById('owner-link');
    link.href = destination.href;
    link.querySelector('bdi').textContent = destination.host;
    ownerResult.hidden = false;
    link.focus();
  });
  const paths = {
    person:'<circle cx="12" cy="4.4" r="2"/><path d="M3 8.5c6 2 12 2 18 0M12 10v5m0-1-5 7m5-7 5 7"/>',
    code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
    eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
    share:'<circle cx="5" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m7.5 10.7 8.1-4.4m-8.1 7 8.1 4.4"/>',
    wordpress:'<circle cx="12" cy="12" r="9.5"/><path d="m5.5 8 3 9 3.1-7.1 2.6 7.1 3.6-9M5 8h3m2 0h3m3 0h2"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
  };
  document.querySelectorAll('[data-graphic]').forEach(node => {
    node.innerHTML = '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none" focusable="false">' + paths[node.dataset.graphic] + '</svg>';
  });
  const widget = () => window.ErisimDugmesi;
  const launcherPicker = document.getElementById('dugme-simgesi');
  const menuCode = document.getElementById('html-code');
  const shareCode = document.getElementById('share-code');
  let shareUrl;
  function selectedLauncher() {
    return launcherPicker.querySelector('input:checked').value;
  }
  function embedSnippet(url) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = url;
    script.dataset.language = 'auto';
    script.dataset.icon = selectedLauncher();
    return script.outerHTML;
  }
  function previewLauncher() {
    widget()?.setLauncherIcon?.(selectedLauncher());
    menuCode.textContent = embedSnippet(menuCode.dataset.source);
    if (shareUrl) shareCode.textContent = embedSnippet(shareUrl);
  }
  launcherPicker.addEventListener('change',previewLauncher);
  window.addEventListener('erisimdugmesi:ready',previewLauncher);
  window.addEventListener('pageshow',previewLauncher);
  previewLauncher();
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function selectTab(selected,focus) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected',String(active)); tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    }
    document.getElementById('copy-status').textContent = '';
    if (focus) selected.focus();
  }
  function revealDestination() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    const panel = target.closest('[role="tabpanel"]');
    if (panel) selectTab(document.getElementById(panel.getAttribute('aria-labelledby')), false);
    if (target.getAttribute('role') === 'tab') selectTab(target, false);
    let disclosure = target.closest('details');
    while (disclosure) {
      disclosure.open = true;
      disclosure = disclosure.parentElement.closest('details');
    }
    target.scrollIntoView();
  }
  window.addEventListener('hashchange', revealDestination);
  revealDestination();
  tabs.forEach((tab,index) => {
    tab.addEventListener('click',() => selectTab(tab,false));
    tab.addEventListener('keydown',event => {
      const rtl = document.documentElement.dir === 'rtl';
      const forward = (index + 1) % tabs.length;
      const back = (index + tabs.length - 1) % tabs.length;
      const next = {ArrowDown:forward,ArrowUp:back,ArrowRight:rtl ? back : forward,ArrowLeft:rtl ? forward : back,Home:0,End:tabs.length - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault(); selectTab(tabs[next],true);
    });
  });
  const address = document.getElementById('asset-url');
  const shareStatus = document.getElementById('share-status');
  const codeBox = document.getElementById('share-code-box');
  address.addEventListener('invalid',() => { address.setCustomValidity(copy.urlError); });
  address.addEventListener('input',() => {shareUrl = undefined; codeBox.hidden = true; shareStatus.textContent=''; address.setCustomValidity('');});
  document.getElementById('embed-form').addEventListener('submit',event => {
    event.preventDefault();
    let url;
    try { url = new URL(address.value.trim()); } catch (_) {}
    if (!url || url.protocol !== 'https:' || url.username || url.password) {
      address.setCustomValidity(copy.urlError); address.reportValidity(); return;
    }
    shareUrl = url.href;
    shareCode.textContent = embedSnippet(shareUrl);
    codeBox.hidden = false; shareStatus.textContent = copy.shareReady;
  });
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click',async () => {
    const code = document.getElementById(b.dataset.copy);
    const status = document.getElementById('copy-status');
    try { await navigator.clipboard.writeText(code.textContent); status.textContent=copy.copied; }
    catch (_) {
      const r = document.createRange(); r.selectNodeContents(code);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(r);
      status.textContent=copy.selectCopy;
    }
  }));
})();
