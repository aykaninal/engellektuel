(() => {
  const choice = document.getElementById('example-decision');
  const record = document.getElementById('example-record');
  const opener = document.getElementById('cookie-preview');
  if (!choice || !record || !opener) return;
  const categories = Array.from(record.querySelectorAll('[data-purpose]'));
  const time = document.getElementById('example-time');
  const formatter = new Intl.DateTimeFormat(document.documentElement.lang, {
    timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  document.addEventListener('engellektuel:preview-choice', event => {
    const script = event.target;
    if (!(script instanceof HTMLScriptElement) || script.dataset.preview !== 'true' ||
        script.src !== new URL('/engellektuel-consent.js', location.href).href) return;
    const result = event.detail;
    if (!result || !['accepted', 'rejected', 'custom', 'withdrawn'].includes(result.action) ||
        !categories.every(item => typeof result[item.dataset.purpose] === 'boolean')) return;
    const now = new Date();
    time.dateTime = now.toISOString();
    time.textContent = formatter.format(now);
    for (const item of categories) {
      const enabled = result[item.dataset.purpose];
      item.textContent = enabled ? record.dataset.yes : record.dataset.no;
      item.dataset.allowed = String(enabled);
    }
    record.hidden = false;
    choice.textContent = choice.dataset[result.action];
    opener.textContent = opener.dataset.changeLabel;
  });
})();
