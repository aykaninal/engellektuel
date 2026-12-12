(() => {
  const byId = id => document.getElementById(id);
  const labels = JSON.parse(byId('scanner-copy').textContent);
  const lang = document.documentElement.lang;
  const states = ['issue', 'review', 'pass', 'na'];
  const numbers = new Intl.NumberFormat(lang);
  const dates = new Intl.DateTimeFormat(lang, {dateStyle:'long', timeStyle:'short'});
  const form = byId('scanner-form'), input = byId('scanner-site'), status = byId('scanner-status'), results = byId('scanner-results');
  const entryConsole = form.closest('.scan-console');
  const progressView = byId('access-pending'), pause = byId('access-pause');
  const failureView = byId('access-failure');
  const milestones = Array.from(byId('access-stages').children);
  let clock;
  let active;

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function address(value) {
    const host = window.engScanHost(value);
    return host ? 'https://' + host : null;
  }
  function safeHelp(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && ['www.w3.org', 'dequeuniversity.com'].includes(url.hostname) ? url.href : null;
    } catch { return null; }
  }
  function reset() {
    if (active) active.abort();
    active = null;
    clearInterval(clock);
    form.removeAttribute('aria-busy');
    byId('scanner-submit').removeAttribute('aria-disabled');
    progressView.hidden = true;
    failureView.hidden = true;
    byId('scanner-submit').textContent = labels.scan;
    entryConsole.hidden = false;
    results.hidden = true;
    byId('access-install').hidden = true;
    byId('access-install-link').removeAttribute('href');
    byId('access-export').replaceChildren();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    status.textContent = '';
    delete status.dataset.error;
  }
  function notice(text, error = false) {
    status.textContent = text;
    status.dataset.error = String(error);
  }
  function showFailure(origin, result = {}) {
    const reason = {timeout:labels.sourceTimeout, redirect:labels.sourceRedirect, restricted:labels.sourceRestricted}[result.reason];
    const http = result.reason === 'http' && Number.isInteger(result.httpStatus) && result.httpStatus >= 100 && result.httpStatus <= 599;
    const detail = http ? labels.sourceHttp.replace('{code}', String(result.httpStatus)) : reason || labels[result.status] || labels.failed;
    byId('access-failure-site').textContent = new URL(origin).hostname;
    byId('access-failure-detail').textContent = detail;
    failureView.hidden = false;
    byId('scanner-submit').textContent = labels.scanRetry;
    notice(labels.scanFailureTitle + '. ' + detail, true);
  }
  function showStage(index) {
    for (const [i, step] of milestones.entries()) {
      step.dataset.done = String(i < index);
      if (i === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    }
    byId('access-meter').value = index;
    byId('access-milestones').textContent = numbers.format(index) + ' / ' + numbers.format(milestones.length);
    notice(index === milestones.length ? labels.completed : milestones[index].textContent);
  }
  function pending(origin) {
    const started = performance.now();
    const timer = byId('access-elapsed');
    function tick() {
      const seconds = Math.floor((performance.now() - started) / 1000);
      timer.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map(n => String(n).padStart(2, '0')).join(':');
    }
    tick();
    clock = setInterval(tick, 1000);
    byId('access-progress-badge').textContent = labels.scanBadge;
    byId('access-progress-title').textContent = labels.scanHeading;
    byId('access-target').textContent = origin;
    progressView.hidden = false;
    entryConsole.hidden = true;
    showStage(0);
    byId('access-progress-title').focus();
    return window.engScanDisplay();
  }
  pause.addEventListener('click', () => {
    const paused = progressView.classList.toggle('radar-paused');
    pause.textContent = paused ? labels.scanResume : labels.scanPause;
  });
  function restart() {
    reset();
    input.focus();
  }
  byId('access-start-over').addEventListener('click', restart);
  byId('access-restart').addEventListener('click', restart);
  window.addEventListener('pagehide', () => { if (active) reset(); });
  function issueLevel(impact) {
    switch (impact) {
      case 'critical':
      case 'serious': return 'high';
      case 'moderate': return 'medium';
      case 'minor': return 'low';
      default: return 'unknown';
    }
  }
  function summarizeAccessibility(byState) {
    const groups = {high: labels.priorityHigh, medium: labels.priorityMedium, low: labels.priorityLow, unknown: labels.priorityUnknown};
    const counts = {high: 0, medium: 0, low: 0, unknown: 0};
    const order = ['critical', 'serious', 'moderate', 'minor'];
    const rank = check => order.includes(check.impact) ? order.indexOf(check.impact) : order.length;
    const ranked = byState.issue.slice().sort((a, b) => rank(a) - rank(b));
    const findings = ranked.map(check => {
      const level = issueLevel(check.impact);
      counts[level]++;
      return {level, label: groups[level], title: check.title, description: check.description || '', lang: check.lang || lang};
    });
    const priorities = Object.entries(groups)
      .filter(([level]) => level !== 'unknown' || counts[level])
      .map(([level, label]) => ({level, label, value: numbers.format(counts[level])}));
    const evaluated = byState.issue.length + byState.pass.length + byState.review.length;
    return {
      ranked, accessibility: {
        evaluated: {label: labels.evaluatedLabel, value: numbers.format(evaluated), help: labels.evaluatedHelp},
        priorityTitle: labels.priorityTitle, priorities, findingsTitle: labels.issueList,
        findings, emptyText: labels.noIssues
      }
    };
  }
  function showOverview(summary) {
    byId('access-evaluated').textContent = summary.evaluated.value;
    const counters = summary.priorities.map(priority => {
      const group = node('div');
      group.dataset.level = priority.level;
      group.append(node('dt', priority.label), node('dd', priority.value));
      return group;
    });
    byId('access-priorities').replaceChildren(...counters);
    const body = byId('access-findings-body');
    if (!summary.findings.length) {
      body.replaceChildren(node('p', summary.emptyText, 'empty-findings'));
      return;
    }
    const list = node('ul');
    for (const finding of summary.findings.slice(0, 3)) {
      const item = node('li');
      item.dataset.level = finding.level;
      const badge = node('span', finding.label, 'priority-badge');
      const content = node('div'), title = node('h3', finding.title);
      title.lang = finding.lang;
      title.dir = 'auto';
      content.append(title);
      if (finding.description) {
        const guidance = node('p', finding.description);
        guidance.lang = finding.lang;
        guidance.dir = 'auto';
        content.append(guidance);
      }
      item.append(badge, content);
      list.append(item);
    }
    body.replaceChildren(list);
    if (summary.findings.length > 3) {
      const more = node('a', labels.detailsLink, 'report-more');
      more.href = '#access-rule-groups';
      body.append(more);
    }
  }
  function makeReport(raw) {
    if (raw?.status !== 'ok' || !Array.isArray(raw.checks) || !raw.checks.length) return null;
    if (raw.checks.some(check => !check || !states.includes(check.status) || typeof check.title !== 'string')) return null;
    const byState = Object.fromEntries(states.map(state => [state, []]));
    for (const check of raw.checks) byState[check.status].push(check);
    const {accessibility, ranked} = summarizeAccessibility(byState);
    byState.issue = ranked;
    const panel = node('section', undefined, 'access-panel');
    panel.id = 'access-rule-groups';
    panel.tabIndex = -1;
    panel.append(node('h2', labels.structureTitle, 'access-panel-title'));
    const row = node('dl', undefined, 'access-metrics'), metrics = [];
    row.setAttribute('aria-label', labels.categories);
    function metric(label, value, state) {
      const box = node('div');
      box.dataset.state = state;
      box.append(node('dt', label), node('dd', value));
      row.append(box);
      metrics.push({label, value});
    }
    for (const state of states) metric(labels[state], numbers.format(byState[state].length), state);
    panel.append(row);
    const note = [labels.scope, raw.partial ? labels.partial : ''].filter(Boolean).join(' ');
    panel.append(node('p', labels.scope, 'access-note'));
    const sections = [], accordion = node('div', undefined, 'access-groups');
    for (const state of states) {
      const checks = byState[state];
      if (!checks.length) continue;
      const details = node('details');
      details.open = state === 'issue';
      const summary = node('summary', labels[state] + ' ');
      summary.append(node('span', numbers.format(checks.length)));
      const list = node('ul'), lines = [];
      for (const check of checks) {
        const li = node('li'), title = node('h3', check.title), desc = node('p', check.description || '');
        title.lang = desc.lang = check.lang || lang;
        title.dir = desc.dir = 'auto';
        li.append(title);
        if (desc.textContent) li.append(desc);
        const examples = check.examples || check.elements;
        const samples = Array.isArray(examples) ? examples.filter(v => typeof v === 'string').slice(0,3) : [];
        if (samples.length) {
          const sample = node('p', labels.example + ' ', 'result-examples');
          sample.append(node('bdi', samples.join(' · ')));
          li.append(sample);
        }
        const help = safeHelp(check.helpUrl);
        if (help) {
          const link = node('a', check.reference || labels.fixGuide, 'access-check-reference');
          link.href = help;
          li.append(link);
        }
        list.append(li);
        lines.push([check.title, check.description, samples.join(' · ')].filter(Boolean).join(' — '));
      }
      details.append(summary, list);
      accordion.append(details);
      sections.push({state, title:labels.structureTitle + ' · ' + labels[state], lines});
    }
    panel.append(accordion);
    return {panel, metrics, sections, note, checkedAt:raw.checkedAt, accessibility};
  }
  const incoming = new URLSearchParams(location.search);
  const query = address((incoming.get('site') || '').trim());
  if (query) input.value = query;
  input.addEventListener('input', reset);
  async function startScan() {
    if (active) return;
    reset();
    const origin = address(input.value.trim());
    if (!origin) {
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby','scanner-status');
      notice(labels.invalid, true);
      input.focus();
      return;
    }
    const controller = new AbortController();
    active = controller;
    const current = () => active === controller && !controller.signal.aborted;
    form.setAttribute('aria-busy', 'true');
    byId('scanner-submit').setAttribute('aria-disabled','true');
    input.value = origin;
    try {
      const currentUrl = new URL(location.href);
      currentUrl.searchParams.set('site', new URL(origin).hostname);
      currentUrl.searchParams.delete('start');
      history.replaceState(history.state, '', currentUrl);
    } catch { /* Some embedded browsers restrict history updates. */ }
    const display = pending(origin);
    controller.signal.addEventListener('abort', display.finish, {once:true});
    try {
      const data = await window.EngStructuralAudit.run(origin, {lang, signal:controller.signal,
        onStage(stage) {
          if (!current()) return;
          if (stage === 'inspect') showStage(1);
          if (stage === 'report') showStage(2);
        }
      });
      if (!current()) return;
      const entry = makeReport(data);
      if (!entry) {
        showFailure(origin, data);
        return;
      }
      byId('access-progress-badge').textContent = labels.completed;
      byId('access-progress-title').textContent = labels.report;
      showStage(milestones.length);
      await display.ready;
      if (!current()) return;
      const reportOrigin = address(data.origin) || origin;
      byId('scanner-origin').textContent = new URL(reportOrigin).hostname;
      byId('access-partial').hidden = !data.partial;
      showOverview(entry.accessibility);
      if (entry.accessibility.findings.length > 0) {
        byId('access-install-link').href = window.engScanRegistration(lang, 'accessibility', reportOrigin);
        byId('access-install').hidden = false;
      }
      byId('access-panels').replaceChildren(entry.panel);
      const time = byId('access-date');
      const checked = new Date(entry.checkedAt || Date.now());
      time.hidden = Number.isNaN(checked.getTime());
      if (!time.hidden) {
        time.dateTime = checked.toISOString();
        time.textContent = dates.format(checked);
      }
      results.hidden = false;
      if (window.EngScanExport) {
        window.EngScanExport.mount(byId('access-export'), {title:labels.report, origin:reportOrigin,
          checkedAt:time.hidden ? undefined : time.dateTime, metrics:entry.metrics, sections:entry.sections, note:entry.note,
          accessibility:entry.accessibility});
      }
      notice(labels.completed);
    } catch { if (current()) showFailure(origin); }
    finally {
      controller.signal.removeEventListener('abort', display.finish);
      display.finish();
      if (current()) {
        clearInterval(clock);
        const returnFocus = progressView.contains(document.activeElement) || document.activeElement === document.body;
        active = null;
        form.removeAttribute('aria-busy');
        byId('scanner-submit').removeAttribute('aria-disabled');
        progressView.hidden = true;
        entryConsole.hidden = !results.hidden;
        if (!failureView.hidden) input.setAttribute('aria-describedby', 'access-failure-detail');
        if (returnFocus) (failureView.hidden ? byId('access-report-title') : byId('access-failure-title')).focus();
      }
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); startScan(); });
  if (query && incoming.get('start') === '1') startScan();
  let printed;
  window.addEventListener('beforeprint', () => {
    if (printed) return;
    printed = [...document.querySelectorAll('.access-groups details')].map(el => [el, el.open]);
    for (const [el] of printed) el.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (printed) for (const [el, open] of printed) el.open = open;
    printed = undefined;
  });
})();
