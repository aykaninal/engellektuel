
// Only the public hostname is shared with a scanner, even when a page URL is pasted.
window.engScanHost = function (value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (text.length > 4096 || /[\s\\]/.test(text)) return null;
  const match = /^(?:https?:\/\/)?([^\/?#:@%]+)(?:[\/?#].*)?$/iu.exec(text);
  if (!match) return null;
  try {
    const host = new URL('https://' + match[1]).hostname;
    const name = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
    const reserved = /\.(?:localhost|local|invalid|internal|test|example|lan|home|corp|onion|arpa|alt)$/i;
    return host.length <= 253 && name.test(host) && !reserved.test(host) ? host : null;
  } catch { return null; }
};

(() => {
  const id = key => document.getElementById(key);
  const menu = () => window.ErisimDugmesi;
  id('openMenu').onclick = () => menu()?.open();
  const controls = [...document.querySelectorAll('[data-actual]')];
  function refresh() {
    const prefs = menu()?.getPreferences();
    if (prefs) controls.forEach(button => {
      const active = Boolean(prefs[button.dataset.actual]);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  controls.forEach(button => button.onclick = () => {
    menu()?.cycle(button.dataset.actual);
    refresh();
  });
  id('resetMenu').onclick = () => { menu()?.reset(); refresh(); };
  window.addEventListener('erisimdugmesi:change', refresh);
  window.addEventListener('erisimdugmesi:ready', refresh);
  refresh();
  const zoom = id('panelzoom');
  for (const key of ['openPreview', 'zoomPanel']) id(key).onclick = () => zoom.showModal();
  zoom.querySelector('button').onclick = () => zoom.close();
  document.querySelectorAll('[data-s]').forEach(button => button.onclick = () => {
    for (const tab of document.querySelectorAll('[data-s]')) {
      const on = tab === button;
      tab.setAttribute('aria-pressed', String(on));
      id(tab.dataset.s).hidden = !on;
    }
    id('ticketname').textContent = button.textContent;
    id('feedback').textContent = '';
  });
  document.querySelectorAll('[data-time]').forEach(button => button.onclick = () => {
    document.querySelectorAll('[data-time]').forEach(time => time.setAttribute('aria-pressed', String(time === button)));
    id('feedback').textContent = id('ferry').dataset.selected + ' · ' + button.textContent;
  });
  id('checkname').onclick = () => {
    const field = id('alias'), valid = Boolean(field.value.trim());
    field.setAttribute('aria-invalid', String(!valid));
    id('feedback').textContent = valid ? field.dataset.valid : field.labels[0].textContent;
    if (!valid) field.focus();
  };
  let count = 0;
  function quantity(delta) {
    count = Math.max(0, count + delta);
    id('minus').hidden = !count;
    if (!count) id('add').focus();
    id('feedback').textContent = id('shop').dataset.quantity + ' · ' + count.toLocaleString(document.documentElement.lang);
  }
  id('add').onclick = () => quantity(1);
  id('minus').onclick = () => quantity(-1);
  const setup = id('setup'), platform = id('platform');
  id('installMenu').onclick = () => { setup.open = true; setup.querySelector('summary').focus(); };
  function revealLinkedSetup() {
    if (location.hash === '#setup') setup.open = true;
  }
  window.addEventListener('hashchange', revealLinkedSetup);
  revealLinkedSetup();
  platform.onchange = () => {
    const link = id('getpackage');
    link.href = new URL(platform.value, link.href).href;
    link.textContent = platform.selectedOptions[0].textContent + ' · ' + link.dataset.label;
  };
  const scan = id('scanForm'), address = id('addr');
  address.oninput = () => address.setCustomValidity('');
  scan.onsubmit = event => {
    event.preventDefault();
    const host = window.engScanHost(address.value);
    if (!host) { address.setCustomValidity(address.dataset.error); address.reportValidity(); return; }
    const cookie = id('kind').value === 'cookies';
    const url = new URL((cookie ? 'cerez' : 'erisilebilirlik') + '-tarayici-' + document.documentElement.lang + '.html', 'https://erisim-dugmesi-aykan.__CONTACT_HANDLE__.chatgpt.site/');
    url.searchParams.set('site', host);
    if (!cookie) url.searchParams.set('start', '1');
    location.assign(url.href);
  };
})();
