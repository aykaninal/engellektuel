import {cookieCategory, homepage} from './cookie-scan.mjs';
import {boundedText, sameSite} from './notice-check.mjs';

const PROVIDER = 'https://whogetsmydata.com';
const MAX_REPORT_BYTES = 3 * 1024 * 1024;
const MAX_ROWS = 150;
export const POLL_WINDOW_MS = 15 * 60 * 1000;
const CLOCK_TOLERANCE_MS = 60 * 1000;
const STAGE_NAMES = ['before_choice', 'after_reject', 'after_accept'];
const PURPOSES = new Map([
  ['essential','necessary'], ['necessary','necessary'], ['security','necessary'],
  ['functional','functional'], ['preferences','functional'], ['personalization','functional'],
  ['analytics','analytics'], ['statistics','analytics'], ['measurement','analytics'],
  ['advertising','marketing'], ['marketing','marketing'],
]);

function inventory(records) {
  const distinct = new Map();
  const expected = new Map();
  let incomplete = false;
  for (const item of records) {
    if (item?.source !== 'observed' && item?.source !== 'expected') continue;
    const name = item.name;
    const domain = typeof item.domain === 'string' ? item.domain.toLowerCase().replace(/^\./, '') : '';
    if (typeof name !== 'string' || !/^[!#$%&'*+.^_`|~\w-]{1,128}$/.test(name) ||
        homepage(domain)?.hostname !== domain) {
      incomplete = true;
      continue;
    }
    const key = domain + '/' + name;
    const category = PURPOSES.get(item.purpose) || cookieCategory(name);
    if (item.source === 'expected') {
      if (!distinct.has(key)) expected.set(key,{name,domain,category});
      continue;
    }
    expected.delete(key);
    const lifetime = item.lifetime_seconds;
    const row = {
      name, domain, category,
      session:typeof item.session === 'boolean' ? item.session : null,
      lifetimeSeconds:Number.isSafeInteger(lifetime) && lifetime >= 0 ? lifetime : null,
    };
    // Without a cookie path the source cannot distinguish same-name variants.
    const previous = distinct.get(key);
    if (!previous) distinct.set(key, row);
    else {
      if (previous.session !== row.session) previous.session = null;
      if (previous.lifetimeSeconds !== row.lifetimeSeconds) previous.lifetimeSeconds = null;
    }
  }
  const compare = (a,b) => a.name.localeCompare(b.name) || a.domain.localeCompare(b.domain);
  return {
    cookies:[...distinct.values()].sort(compare).slice(0,MAX_ROWS), observedCount:distinct.size,
    expectedCookies:[...expected.values()].sort(compare).slice(0,MAX_ROWS), expectedCount:expected.size,
    partial:incomplete || distinct.size > MAX_ROWS || expected.size > MAX_ROWS,
  };
}

function pending(startedAt) {
  return {status:'running', startedAt, retryAfter:15};
}

function browserReport(data, home, startedAt, poll, now) {
  const subject = homepage(data?.domain);
  const checked = typeof data?.checked_at === 'string' ? Date.parse(data.checked_at) : NaN;
  if (!subject || !sameSite(subject, home) || data.page != null ||
      !Number.isFinite(checked) || checked > now + CLOCK_TOLERANCE_MS) return {status:'unavailable'};
  // A GET during a new job may still return the previous scan, however old it is.
  // A completed POST can return the provider's documented one-hour cache.
  const oldest = startedAt - (poll ? CLOCK_TOLERANCE_MS : 60 * 60 * 1000 + CLOCK_TOLERANCE_MS);
  if (checked < oldest) return poll ? pending(startedAt) : {status:'unavailable'};

  const meta = {origin:home.origin, checkedAt:new Date(checked).toISOString(),
    sourceUrl:PROVIDER + '/website/' + subject.hostname};
  if (data.representative === false) return {status:'blocked', ...meta};
  const rawStages = data.cookie_banner_test?.stages;
  if (data.representative !== true || data.method !== 'browser' || !Array.isArray(data.cookies) ||
      rawStages?.before_choice?.tested !== true) return {status:'unmeasured', ...meta};
  const stages = {};
  for (const name of STAGE_NAMES) {
    const stage = rawStages[name];
    const tested = stage?.tested === true;
    const count = stage?.cookies;
    stages[name] = {tested, count:tested && Number.isSafeInteger(count) && count >= 0 ? count : null};
  }
  return {status:'ok', ...meta, ...inventory(data.cookies), stages};
}

export async function scanBrowserCookies(home, {startedAt = Date.now(), poll = false, transport = fetch} = {}) {
  if (poll && Date.now() - startedAt > POLL_WINDOW_MS) return {status:'timeout'};
  const url = poll ? PROVIDER + '/api/v1/websites/' + home.hostname : PROVIDER + '/api/v1/scan';
  const signal = AbortSignal.timeout(poll ? 14000 : 125000);
  // Workerd implements manual/follow only. No redirect statuses are accepted below.
  const options = {method:poll ? 'GET' : 'POST', credentials:'omit', redirect:'manual', signal,
    headers:{Accept:'application/json'}};
  if (!poll) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify({url:home.hostname});
  }
  try {
    const response = await transport(url, options);
    if (response.status !== 200 || !/^application\/json\b/i.test(response.headers.get('Content-Type') || '')) {
      void response.body?.cancel().catch(() => {});
      if (response.status === 202 || (poll && response.status === 404)) return pending(startedAt);
      if (response.status === 429) return {status:'rate_limited'};
      return {status:'unavailable'};
    }
    const body = await boundedText(response, MAX_REPORT_BYTES);
    if (!body.complete) return {status:'unavailable'};
    return browserReport(JSON.parse(body.text), home, startedAt, poll, Date.now());
  } catch {
    // A start request can time out after the provider has already scheduled the job.
    return signal.aborted ? pending(startedAt) : {status:'unavailable'};
  }
}
