import {readScanHome} from './cookie-scan.mjs';
import {boundedText, publicNoticeUrl, sameSite} from './notice-check.mjs';

const PROVIDER = 'https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed';
const LOCALES = {ar:'ar', de:'de', el:'el', en:'en', fr:'fr', ru:'ru', tr:'tr', zh:'zh-CN'};
const STRATEGY = 'mobile';
const DEADLINE = 80000;
const STATUSES = ['issue','error','review','pass','na'];

function plainText(value, limit) {
  if (typeof value !== 'string') return '';
  return value.replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1')
    .replace(/\u0000|[\u0001-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limit);
}

function helpUrl(description) {
  const target = /\]\((https:\/\/[^\s)]+)\)/.exec(description || '')?.[1];
  if (!target || target.length > 1000) return null;
  try {
    const link = new URL(target);
    if (link.username || link.password || link.port) return null;
    const docs = ['developer.chrome.com','web.dev','www.w3.org','dequeuniversity.com','developer.mozilla.org'];
    return docs.includes(link.hostname) ? link.href : null;
  } catch { return null; }
}

function auditStatus(audit) {
  switch (audit.scoreDisplayMode) {
    case 'binary':
    case 'numeric':
      return Number.isFinite(audit.score) && audit.score >= 0 && audit.score <= 1
        ? (audit.score === 1 ? 'pass' : 'issue') : 'error';
    case 'manual':
    case 'informative':
      return 'review';
    case 'notApplicable':
    case 'not_applicable':
      return 'na';
    default:
      return 'error';
  }
}

function summarizeAudit(id, audit) {
  const status = auditStatus(audit);
  const items = status === 'issue' && Array.isArray(audit.details?.items) ? audit.details.items : null;
  const elements = new Set();
  // Only element types leave the server. Snippets, selectors, text and attributes can identify a visitor.
  for (const item of items || []) {
    const match = /^\s*<([a-z][a-z0-9-]{0,40})(?:\s|\/?>)/i.exec(item?.node?.snippet || '');
    if (match) elements.add(match[1].toLowerCase());
    if (elements.size === 3) break;
  }
  return {
    id, status, title:plainText(audit.title, 340), description:plainText(audit.description, 1300),
    count:items?.length ?? null, elements:[...elements], helpUrl:helpUrl(audit.description),
  };
}

function validDestination(value, origin) {
  try {
    const url = new URL(value);
    return publicNoticeUrl(url) && sameSite(url, new URL(origin));
  } catch { return false; }
}

function summarize(result, report) {
  if (!result || result.runtimeError?.code || !validDestination(result.finalUrl, report.origin)) return report;
  const category = result.categories?.accessibility;
  if (!Array.isArray(category?.auditRefs) || !category.auditRefs.length || category.auditRefs.length > 300 ||
      !result.audits || typeof result.audits !== 'object') return report;
  const checks = [];
  const seen = new Set();
  for (const {id} of category.auditRefs) {
    if (typeof id !== 'string' || !/^[a-z][a-z0-9-]{0,110}$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    if (!Object.hasOwn(result.audits,id) || !result.audits[id]?.title) return report;
    checks.push(summarizeAudit(id, result.audits[id]));
  }
  if (!checks.length) return report;
  const counts = {...report.counts};
  for (const check of checks) counts[check.status]++;
  checks.sort((a,b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status));
  // Preserve Google's weighted accessibility score. Suppress it if any rule errored or none could be graded.
  const scored = counts.pass + counts.issue > 0 && counts.error === 0 &&
    Number.isFinite(category.score) && category.score >= 0 && category.score <= 1;
  return {...report, status:'ok', checks, counts, score:scored ? Math.round(category.score * 100) : null};
}

export async function scanLighthouseSite(input, {locale = 'en', apiKey, fetchProvider = fetch, ...options} = {}) {
  const language = Object.hasOwn(LOCALES, locale) ? LOCALES[locale] : 'en';
  const home = await readScanHome(input, options);
  const report = {
    status:home.status === 'ok' ? 'unavailable' : home.status, origin:home.origin, provider:'Google Lighthouse',
    strategy:STRATEGY, locale:language, score:null, counts:{issue:0,pass:0,review:0,na:0,error:0}, checks:[],
  };
  if (home.status !== 'ok') return report;

  const endpoint = new URL(PROVIDER);
  endpoint.search = new URLSearchParams({
    url:home.origin + '/', category:'ACCESSIBILITY', strategy:'MOBILE', locale:language,
    fields:'lighthouseResult(finalUrl,categories,audits,runtimeError)',
  }).toString();
  const headers = new Headers({Accept:'application/json'});
  if (typeof apiKey === 'string' && apiKey.trim()) headers.set('X-Goog-Api-Key', apiKey.trim());

  const controller = new AbortController();
  async function read() {
    const response = await fetchProvider(endpoint, {headers, redirect:'manual', credentials:'omit', signal:controller.signal});
    if (!response.ok) {
      if (response.status === 403) {
        const body = await boundedText(response, 16384);
        if (/quotaExceeded|rateLimitExceeded|RESOURCE_EXHAUSTED|dailyLimitExceeded/.test(body.text)) return {...report, status:'quota'};
      } else {
        void response.body?.cancel().catch(() => {});
      }
      return response.status === 429 ? {...report, status:'quota'} : report;
    }
    const body = await boundedText(response, 5 * 1024 * 1024);
    if (!body.complete) return report;
    return summarize(JSON.parse(body.text).lighthouseResult, report);
  }

  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => { controller.abort(); resolve(report); }, DEADLINE);
  });
  try { return await Promise.race([read(), timeout]); }
  catch { return report; }
  finally { clearTimeout(timer); controller.abort(); }
}
