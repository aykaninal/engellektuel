(() => {
  const byId = id => document.getElementById(id);
  const words = JSON.parse(byId('scanner-copy').textContent);
  const copy = words.browser;
  const form = byId('browser-form');
  const site = byId('browser-site');
  const agree = byId('browser-agree');
  const status = byId('browser-status');
  const report = byId('browser-report');
  const check = byId('browser-check');
  const consoleView = form.closest('.scan-console');
  const progress = byId('browser-pending');
  const heading = byId('browser-progress-title');
  const phase = byId('browser-phase');
  const elapsed = byId('browser-elapsed');
  const pause = byId('browser-pause');
  const locale = document.documentElement.lang;
  const number = new Intl.NumberFormat(locale);
  const date = new Intl.DateTimeFormat(locale, {dateStyle:'medium', timeStyle:'short'});
  const endpoint = window.engScanConfig?.cookieEndpoint || '/api/central/browser-cookie-scan';
  let active = null;
  let timer = 0;
  let pending = null;
  let clock = 0;

  function watchClock(job) {
    if (clock) return;
    const tick = () => {
      const seconds = Math.floor((performance.now() - job.clockStart) / 1000);
      elapsed.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map(part => String(part).padStart(2, '0')).join(':');
    };
    tick();
    clock = setInterval(tick, 1000);
  }

  function stopClock() {
    clearInterval(clock);
    clock = 0;
  }

  function showPending(job) {
    const badge = byId('browser-progress-badge');
    badge.textContent = badge.dataset.running;
    heading.textContent = heading.dataset.running;
    byId('browser-target').textContent = job.site;
    progress.classList.remove('radar-paused', 'awaiting-check');
    pause.textContent = pause.dataset.pause;
    consoleView.hidden = true;
    progress.hidden = false;
    heading.focus();
  }

  function hidePending() {
    stopClock();
    progress.hidden = true;
    consoleView.hidden = false;
    phase.textContent = '';
  }

  function notice(message, kind) {
    status.textContent = message;
    status.dataset.kind = kind;
    status.parentElement.dataset.kind = kind;
  }

  function reset() {
    clearTimeout(timer);
    if (active) active.abort();
    active = null;
    pending?.display.finish();
    pending = null;
    hidePending();
    form.removeAttribute('aria-busy');
    form.querySelector('button').disabled = false;
    for (const input of [site, agree]) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    report.hidden = true;
    byId('browser-exports').replaceChildren();
    check.hidden = true;
    notice('', '');
  }

  const addressFrom = window.engScanHost;

  function validation(input, message) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', 'browser-status');
    notice(message, 'error');
    input.focus();
  }

  function duration(cookie) {
    if (cookie.session === true) return copy.session;
    const seconds = cookie.lifetimeSeconds;
    if (!Number.isFinite(seconds) || seconds < 0) return copy.unknown;
    const [unit, unitSeconds] = seconds >= 86400 ? ['day',86400] :
      seconds >= 3600 ? ['hour',3600] : seconds >= 60 ? ['minute',60] : ['second',1];
    return new Intl.NumberFormat(locale, {style:'unit', unit, unitDisplay:'long', maximumFractionDigits:1}).format(seconds / unitSeconds);
  }

  function element(tag, content) {
    const el = document.createElement(tag);
    el.textContent = content;
    return el;
  }

  function sourceUrl(raw) {
    try {
      const url = new URL(raw);
      return url.origin === 'https://whogetsmydata.com' && !url.username && !url.password &&
        url.pathname.startsWith('/website/') ? url.href : null;
    } catch { return null; }
  }

  function showSource(result) {
    const href = sourceUrl(result.sourceUrl);
    const checked = new Date(result.checkedAt);
    if (!href || !result.checkedAt || !Number.isFinite(checked.getTime())) return;
    const link = element('a', copy.source);
    link.href = href;
    link.rel = 'noopener noreferrer';
    status.append(' ', link, ' · ', date.format(checked));
  }

  function prepareReport(result) {
    const href = sourceUrl(result.sourceUrl);
    const checked = new Date(result.checkedAt);
    if (!href || !result.checkedAt || !Number.isFinite(checked.getTime()) ||
        !Array.isArray(result.cookies) || !result.stages || !Number.isInteger(result.observedCount)) {
      throw Error('Invalid report');
    }
    const headline = result.origin;
    byId('browser-origin').textContent = headline;
    byId('browser-install-link').href = window.engScanRegistration(locale, 'cookies', 'https://' + pending.site);

    const timestamp = byId('browser-date');
    timestamp.dateTime = checked.toISOString();
    timestamp.textContent = date.format(checked);
    const stages = document.createDocumentFragment();
    const metrics = [];
    for (const [key, label] of [['before_choice',copy.before], ['after_reject',copy.reject], ['after_accept',copy.accept]]) {
      const item = result.stages[key];
      const measured = item?.tested === true && Number.isInteger(item.count) && item.count >= 0;
      const card = document.createElement('div');
      const value = measured ? number.format(item.count) : copy.untested;
      if (key === 'before_choice') byId('browser-count').textContent = value;
      metrics.push({label:key === 'before_choice' ? copy.baselineTotal : label, value});
      card.append(element('dt',label), element('dd',value));
      if (!measured) card.className = 'stage-missing';
      stages.append(card);
    }
    byId('browser-stages').replaceChildren(stages);

    const categories = new Map();
    function cookieRows(items, confirmed, bodyId) {
      const rows = document.createDocumentFragment();
      const lines = [];
      for (const cookie of items) {
        const row = document.createElement('tr');
        const key = Object.hasOwn(words.categories, cookie.category) ? cookie.category : 'unknown';
        const label = words.categories[key];
        const name = element('th',cookie.name);
        name.scope = 'row';
        name.dir = 'ltr';
        const domain = element('td',cookie.domain || copy.unknown);
        domain.dir = 'auto';
        const fields = [cookie.name, label, domain.textContent];
        row.append(name, element('td',label), domain);
        if (confirmed) {
          const lifetime = duration(cookie);
          row.append(element('td', lifetime));
          fields.push(lifetime);
          categories.set(key,(categories.get(key) || 0) + 1);
        }
        rows.append(row);
        lines.push(fields.join(' · '));
      }
      byId(bodyId).replaceChildren(rows);
      return lines;
    }
    const inventoryLines = cookieRows(result.cookies, true, 'browser-rows');
    const expectedLines = cookieRows(result.expectedCookies || [], false, 'browser-expected-rows');
    const chips = document.createDocumentFragment();
    for (const [key, label] of Object.entries(words.categories)) {
      if (categories.has(key)) {
        const chip = document.createElement('li');
        chip.append(element('strong',number.format(categories.get(key))), ' ', label);
        chips.append(chip);
      }
    }
    byId('browser-categories').replaceChildren(chips);
    byId('browser-categories').hidden = result.partial || !categories.size;
    byId('browser-table-wrap').hidden = !result.cookies.length;
    const missingNames = result.stages.before_choice?.count > 0 || (result.stages.after_reject?.count > 0) ||
      (result.stages.after_accept?.count > 0) ? copy.noNames : copy.empty;
    byId('browser-empty').textContent = missingNames;
    byId('browser-empty').hidden = inventoryLines.length > 0;
    byId('browser-expected').hidden = expectedLines.length === 0;
    byId('browser-source').href = href;
    const sections = [{title:copy.inventory, lines:inventoryLines.length ? inventoryLines : [missingNames]}];
    if (expectedLines.length) sections.push({title:copy.expected, lines:[copy.expectedHint, ...expectedLines]});
    const note = [copy.counts, result.partial ? words.partial : '', copy.adapted].filter(Boolean).join(' ');
    window.EngScanExport?.mount(byId('browser-exports'), {
      title:copy.summary, origin:headline, checkedAt:checked.toISOString(), metrics, sections, note,
      source:{name:'WhoGetsMyData', url:href, license:'CC BY 4.0'},
    });
  }

  function revealReport(result) {
    const moveFocus = progress.contains(document.activeElement);
    hidePending();
    report.hidden = false;
    if (moveFocus) byId('browser-report-title').focus();
    notice(result.partial ? words.completed + '. ' + words.partial : words.completed, 'success');
  }

  function stopWaiting(message, error) {
    clearTimeout(timer);
    pending?.display.finish();
    pending = null;
    const moveFocus = progress.contains(document.activeElement);
    hidePending();
    check.hidden = true;
    form.querySelector('button').disabled = false;
    form.removeAttribute('aria-busy');
    notice(message, error ? 'error' : '');
    if (error && moveFocus) status.focus();
  }

  function allowCheck(message) {
    stopClock();
    progress.classList.add('awaiting-check');
    check.hidden = false;
    check.disabled = false;
    form.removeAttribute('aria-busy');
    phase.textContent = message;
  }

  async function run(job, poll) {
    if (active || pending !== job) return;
    clearTimeout(timer);
    check.hidden = true;
    form.setAttribute('aria-busy', 'true');
    form.querySelector('button').disabled = true;
    progress.classList.remove('awaiting-check');
    watchClock(job);
    const message = poll ? copy.awaitingReport : copy.running;
    if (phase.textContent !== message) phase.textContent = message;
    const controller = new AbortController();
    active = controller;
    const deadline = setTimeout(() => controller.abort(), poll ? 20000 : 145000);
    controller.signal.addEventListener('abort', () => clearTimeout(deadline), {once:true});
    const body = {site:job.site, publicReport:true};
    if (poll) body.startedAt = job.startedAt;
    try {
      const response = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'}, credentials:'omit',
        cache:'no-store', signal:controller.signal, body:JSON.stringify(body),
      });
      if (pending !== job) return;
      if (response.status === 429) { stopWaiting(words.limited, true); return; }
      const result = await response.json();
      if (pending !== job) return;
      if (response.status === 202 && result.status === 'running' && Number.isSafeInteger(result.startedAt)) {
        job.startedAt = result.startedAt;
        if (phase.textContent !== copy.awaitingReport) phase.textContent = copy.awaitingReport;
        job.polls++;
        if (job.polls >= 12) { allowCheck(copy.waiting); return; }
        const wait = Math.max(15, Math.min(90, Number(result.retryAfter) || 20), Math.min(45, job.polls * 5));
        timer = setTimeout(() => run(job, true), wait * 1000);
        return;
      }
      if (!response.ok) { stopWaiting(copy.unavailable,true); return; }
      if (result.status === 'ok') {
        prepareReport(result);
        byId('browser-progress-badge').textContent = words.completed;
        heading.textContent = copy.summary;
        phase.textContent = words.completed;
        clearTimeout(deadline);
        await job.display.ready;
        if (pending !== job || controller.signal.aborted) return;
        revealReport(result);
        pending = null;
        form.querySelector('button').disabled = false;
        form.removeAttribute('aria-busy');
      } else if (result.status === 'invalid') {
        stopWaiting('',false);
        validation(site, words.invalid);
      } else {
        const message = result.status === 'blocked' ? copy.blocked :
          result.status === 'unmeasured' ? copy.sourceOnly : copy.unavailable;
        stopWaiting(message, true);
        if (result.status === 'blocked' || result.status === 'unmeasured') showSource(result);
      }
    } catch {
      if (pending === job) {
        if ((controller.signal.aborted || poll) && Date.now() - job.created < 14 * 60000) allowCheck(copy.waiting);
        else stopWaiting(copy.unavailable,true);
      }
    } finally {
      clearTimeout(deadline);
      if (active === controller) active = null;
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (active || pending) return;
    reset();
    const host = addressFrom(site.value);
    if (!host) { validation(site, words.invalid); return; }
    if (!agree.checked) { validation(agree, copy.consentNeeded); return; }
    const created = Date.now();
    pending = {site:host, startedAt:created, created, clockStart:performance.now(), polls:0};
    showPending(pending);
    pending.display = window.engScanDisplay();
    run(pending,false);
  });
  site.addEventListener('input', () => { agree.checked = false; reset(); });
  agree.addEventListener('change', reset);
  pause.addEventListener('click', () => {
    const paused = progress.classList.toggle('radar-paused');
    pause.textContent = paused ? pause.dataset.resume : pause.dataset.pause;
  });
  check.addEventListener('click', () => {
    if (pending) {
      heading.focus();
      run(pending,true);
    }
  });
  byId('browser-start-over').addEventListener('click', () => {
    reset();
    agree.checked = false;
    site.focus();
  });
  window.addEventListener('pagehide', () => { if (pending) reset(); });
  const incoming = new URLSearchParams(location.search);
  const suggestedSite = incoming.get('site');
  const host = suggestedSite && addressFrom(suggestedSite);
  if (host) {
    site.value = suggestedSite;
    if (incoming.get('start') === '1') {
      let approved = false;
      const nonce = incoming.get('handoff');
      if (/^[a-f0-9]{32}$/.test(nonce || '')) {
        try {
          const key = 'engellektuel.cookie-scan.handoff';
          const grant = JSON.parse(window.sessionStorage.getItem(key));
          if (grant && grant.nonce === nonce) {
            window.sessionStorage.removeItem(key);
            const age = Date.now() - grant.time;
            approved = grant.host === host && Number.isSafeInteger(grant.time) && age >= 0 && age < 120000;
          }
        } catch { /* Without a valid one-use grant the visitor confirms here. */ }
      }
      try {
        const clean = new URL(location.href);
        clean.searchParams.delete('start');
        clean.searchParams.delete('handoff');
        history.replaceState(history.state,'',clean);
      } catch { /* Consuming the grant also protects browsers that restrict history. */ }
      agree.checked = approved;
      if (approved) {
        if (typeof form.requestSubmit === 'function') form.requestSubmit();
        else form.querySelector('button[type=submit]').click();
      } else agree.focus();
    }
  }
})();
