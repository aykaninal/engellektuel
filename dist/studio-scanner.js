(() => {
  const form = document.getElementById('scanner-form');
  const site = document.getElementById('scanner-site');
  const button = document.getElementById('scanner-submit');
  const status = document.getElementById('scanner-status');
  const results = document.getElementById('scanner-results');
  const origin = document.getElementById('scanner-origin');
  const words = JSON.parse(document.getElementById('scanner-copy').textContent);
  const access = form.dataset.mode === 'access';
  const endpoint = access ? '/api/central/access-scan' : '/api/central/cookie-scan';
  let active = null;

  function notice(text, error = false) {
    status.textContent = text;
    status.dataset.error = String(error);
  }

  function busy(value) {
    form.setAttribute('aria-busy', String(value));
    button.setAttribute('aria-disabled', String(value));
  }

  function reset() {
    if (active) active.abort();
    active = null;
    busy(false);
    results.hidden = true;
    site.removeAttribute('aria-invalid');
    site.setAttribute('aria-describedby', 'scanner-scope');
    notice('');
  }

  function invalid() {
    site.setAttribute('aria-invalid', 'true');
    site.setAttribute('aria-describedby', 'scanner-status scanner-scope');
    notice(words.invalid, true);
    site.focus();
  }

  function originInput(value) {
    if (!value || value.length > 300) return null;
    const host = /^(?:https:\/\/)?([^/?#:\s@\\%]+)\/?$/iu.exec(value);
    if (!host) return null;
    try {
      const address = new URL('https://' + host[1]);
      return address.hostname.includes('.') ? address.origin : null;
    } catch {
      return null;
    }
  }

  function renderList(kind, entries) {
    const list = document.getElementById('scanner-' + kind);
    const empty = document.getElementById('scanner-empty-' + kind);
    const rows = document.createDocumentFragment();
    for (const entry of entries) {
      const row = document.createElement('div');
      const name = document.createElement('dt');
      const category = document.createElement('dd');
      name.dir = 'auto';
      name.textContent = entry.name;
      const key = Object.hasOwn(words.categories, entry.category) ? entry.category : 'unknown';
      category.dataset.category = key;
      category.textContent = words.categoryLabel + ' · ' + words.categories[key];
      row.append(name, category);
      rows.append(row);
    }
    list.replaceChildren(rows);
    list.hidden = entries.length === 0;
    empty.hidden = entries.length > 0;
  }

  function validEntries(items) {
    return Array.isArray(items) && items.every(item => item && typeof item.name === 'string' && item.name.length > 0);
  }

  const suggestedSite = new URLSearchParams(location.search).get('site');
  if (suggestedSite && originInput(suggestedSite)) site.value = suggestedSite;
  site.addEventListener('input', reset);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (active) return;
    reset();
    const entered = site.value.trim();
    const address = originInput(entered);
    if (!address) { invalid(); return; }
    const request = new AbortController();
    active = request;
    busy(true);
    notice(words.busy);
    const timeout = setTimeout(() => request.abort(), 30000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, credentials: 'omit',
        cache: 'no-store', signal: request.signal, body: JSON.stringify({site: entered})
      });
      if (active !== request) return;
      if (response.status === 429) { notice(words.limited, true); return; }
      const report = await response.json();
      if (active !== request) return;
      if (report.status === 'invalid') { invalid(); return; }
      if (report.status === 'unsupported' || report.status === 'unreachable') {
        notice(words[report.status], true);
        return;
      }
      if (!response.ok || report.status !== 'ok') {
        notice(words.failed, true);
        return;
      }
      if (access) {
        if (!window.EngellektuelRenderAccessScan(report, words)) { notice(words.failed, true); return; }
      } else {
        if (!validEntries(report.cookies) || !validEntries(report.tools)) { notice(words.failed, true); return; }
        renderList('cookies', report.cookies);
        renderList('tools', report.tools);
      }
      origin.textContent = typeof report.origin === 'string' ? report.origin : address;
      results.hidden = false;
      notice(report.partial ? words.completed + '. ' + words.partial : words.completed);
    } catch {
      if (active === request) notice(words.failed, true);
    } finally {
      clearTimeout(timeout);
      if (active === request) { active = null; busy(false); }
    }
  });
})();
