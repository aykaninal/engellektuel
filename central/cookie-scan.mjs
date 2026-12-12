// All public scans inspect a single anonymous homepage. No subresource is requested.
import {boundedText, publicNoticeUrl, publicTransport, sameSite} from './notice-check.mjs';

const HTML_LIMIT = 256 * 1024;
const MAX_COOKIE_NAMES = 40;
const MAX_COOKIE_FIELDS = 96;
const COOKIE_HEADER_LIMIT = 32 * 1024;
const REDIRECTS = new Set([301, 302, 303, 307, 308]);

const cookieRules = [
  ['necessary', /^(?:__cf_bm|cf_clearance|woocommerce_items_in_cart|woocommerce_cart_hash|wp_woocommerce_session_[a-f0-9]+|wordpress_(?:logged_in|sec)_[a-f0-9]+)$/i],
  ['functional', /^(?:wp-settings-(?:time-)?\d+|pll_language|wp-wpml_current_language)$/i],
  ['analytics', /^(?:_ga(?:_[a-z0-9]+)?|_gid|_gat(?:_[a-z0-9_-]+)?|__utm[abczv]|_clck|_clsk|_pk_(?:id|ses)\.[0-9]+\.[a-z0-9]+)$/i],
  ['marketing', /^(?:_gcl_(?:au|aw|dc)|_fbp|_fbc|_ttp)$/],
];

export function cookieCategory(name) {
  return cookieRules.find(([, pattern]) => pattern.test(name))?.[0] || 'unknown';
}

export function homepage(value) {
  if (typeof value !== 'string') return null;
  const input = value.trim();
  if (!input || input.length > 300) return null;
  const match = /^(?:https:\/\/)?([^/?#:\s@\\%]+)\/?$/iu.exec(input);
  if (!match) return null;
  try {
    const url = new URL('https://' + match[1]);
    return publicNoticeUrl(url) ? url : null;
  } catch { return null; }
}

function safeRedirect(location, current, home) {
  if (!location || location.length > 1700 || /[\\?#\s]/.test(location)) return null;
  const authority = /^(?:[a-z][a-z0-9+.-]*:)?\/\/([^/]*)/i.exec(location);
  if (authority && /[:@%]/.test(authority[1])) return null;
  try {
    const next = new URL(location, current);
    return publicNoticeUrl(next) && sameSite(home, next) ? next : null;
  } catch { return null; }
}

function headerFields(headers) {
  // Workers, Fetch, and older runtimes expose repeated Set-Cookie fields differently.
  if (typeof headers.getSetCookie === 'function') {
    const fields = headers.getSetCookie();
    if (fields.length) return fields;
  }
  if (typeof headers.getAll === 'function') {
    const fields = headers.getAll('Set-Cookie');
    if (fields.length) return fields;
  }
  const field = headers.get('Set-Cookie');
  return field ? [field] : [];
}

function* cookiePairs(field) {
  // A comma in Expires is not a new cookie. Neither is a comma inside a quoted value.
  let start = 0, quoted = false;
  for (let i = 0; i < field.length; i++) {
    if (field[i] === '"') quoted = !quoted;
    if (!quoted && field[i] === ',' && /^\s*[^\s=,;]+\s*=/.test(field.slice(i + 1))) {
      yield field.slice(start, i);
      start = i + 1;
    }
  }
  yield quoted ? undefined : field.slice(start);
}

function offeredName(pair) {
  const parts = pair.split(';');
  const equals = parts[0].indexOf('=');
  const name = equals < 1 ? '' : parts[0].slice(0, equals).trim();
  if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,63}$/.test(name)) return undefined;
  let lifetime, expiry;
  for (const attribute of parts.slice(1)) {
    const pos = attribute.indexOf('=');
    if (pos < 1) continue;
    const key = attribute.slice(0, pos).trim().toLowerCase();
    const value = attribute.slice(pos + 1).trim();
    if (key === 'max-age' && /^-?\d+$/.test(value)) lifetime = Number(value);
    if (key === 'expires' && Number.isFinite(Date.parse(value))) expiry = Date.parse(value);
  }
  // A deletion instruction offers no new cookie, even when its name is well known.
  if (lifetime !== undefined ? lifetime <= 0 : expiry <= Date.now()) return null;
  return name;
}

function addResponseCookies(headers, found) {
  for (const field of headerFields(headers)) {
    found.bytes += field.length;
    if (found.bytes > COOKIE_HEADER_LIMIT) { found.partial = true; return; }
    for (const pair of cookiePairs(field)) {
      if (++found.fields > MAX_COOKIE_FIELDS) { found.partial = true; return; }
      const name = pair === undefined ? undefined : offeredName(pair);
      if (name === null) continue;
      if (!name || (!found.names.has(name) && found.names.size >= MAX_COOKIE_NAMES)) {
        found.partial = true;
        continue;
      }
      found.names.add(name);
    }
  }
}

function discard(response) {
  void response?.body?.cancel().catch(() => {});
}

export async function readScanHome(input, {deploymentHost, fetchPage, ownHome} = {}) {
  const home = homepage(input);
  const failure = (status, details = {}) => ({status, ...details, origin:home?.origin || null, html:'', partial:false, cookies:[], url:''});
  if (!home) return failure('invalid');
  const own = home.hostname === deploymentHost?.toLowerCase();
  if (own && !ownHome) return failure('unreachable');
  const network = own ? null : fetchPage || publicTransport(deploymentHost);
  const found = {names:new Set(), fields:0, bytes:0, partial:false};
  const controller = new AbortController();
  async function read() {
    let current = home;
    const visited = new Set();
    try {
      for (let hop = 0; hop <= 3; hop++) {
        if (controller.signal.aborted) return failure('unreachable', {reason:'timeout'});
        if (visited.has(current.href)) return failure('unreachable', {reason:'redirect'});
        visited.add(current.href);
        const response = own ? await ownHome() : await network(current, controller.signal);
        if (!response || response.redirected) { discard(response); return failure('unreachable'); }
        if (REDIRECTS.has(response.status)) {
          const next = safeRedirect(response.headers.get('Location'), current, home);
          discard(response);
          if (own || !next || next.hostname === deploymentHost?.toLowerCase()) return failure('unreachable', {reason:'redirect'});
          addResponseCookies(response.headers, found);
          current = next;
          continue;
        }
        if (response.headers.get('cf-mitigated') === 'challenge') {
          discard(response);
          return failure('unreachable', {reason:'restricted'});
        }
        if (response.status !== 200) {
          discard(response);
          return failure('unreachable', {reason:'http', httpStatus:response.status});
        }
        const mime = response.headers.get('Content-Type') || '';
        if (!/^\s*(?:text\/html|application\/xhtml\+xml)(?:\s*;|\s*$)/i.test(mime)) {
          discard(response);
          return failure('unsupported');
        }
        addResponseCookies(response.headers, found);
        const {text, complete} = await boundedText(response, HTML_LIMIT, /charset\s*=\s*["']?([\w.-]+)/i.exec(mime)?.[1]);
        if (controller.signal.aborted) return failure('unreachable', {reason:'timeout'});
        return {status:'ok', origin:home.origin, html:text, partial:found.partial || !complete, url:current.href,
          cookies:[...found.names].sort().map(name => ({name, category:cookieCategory(name)}))};
      }
    } catch { return failure('unreachable'); }
    return failure('unreachable', {reason:'redirect'});
  }
  let timer;
  const deadline = new Promise(resolve => {
    timer = setTimeout(() => { controller.abort(); resolve(failure('unreachable', {reason:'timeout'})); }, 8000);
  });
  try { return await Promise.race([read(), deadline]); }
  finally { clearTimeout(timer); controller.abort(); }
}

const toolRules = [
  ['Google Tag Manager', 'unknown', /^(?:www\.)?googletagmanager\.com$/, /^\/(?:gtm\.js|ns\.html)$/],
  ['Google tag', 'unknown', /^(?:www\.)?googletagmanager\.com$/, /^\/gtag\/js\/?$/],
  ['Google Analytics', 'analytics', /^(?:(?:www|ssl)\.)?google-analytics\.com$/, /^\/(?:analytics|ga|urchin)\.js$/],
  ['Microsoft Clarity', 'analytics', /^www\.clarity\.ms$/, /^\/tag\/[^/]+/],
  ['Hotjar', 'analytics', /^static\.hotjar\.com$/, /^\/c\/hotjar-[0-9]+\.js$/],
  ['Meta Pixel', 'marketing', /^connect\.facebook\.net$/, /^\/[a-zA-Z_-]+\/fbevents\.js$/],
  ['Google Ads', 'marketing', /^(?:www\.)?googleadservices\.com$/, /^\/pagead\/conversion(?:_async)?\.js$/],
  ['YouTube', 'unknown', /^(?:www\.)?youtube(?:-nocookie)?\.com$/, /^\/embed\/[^/]+/],
  ['Vimeo', 'unknown', /^player\.vimeo\.com$/, /^\/video\/\d+/],
];

async function serviceHints(home) {
  if (typeof HTMLRewriter !== 'function') return {tools:[], partial:true};
  let base = home.url, baseSeen = false, inert = 0, partial = false;
  const found = new Map();
  const html = new HTMLRewriter()
    .on('template, noscript', {element(element) {
      inert++;
      element.onEndTag(() => { inert--; });
    }})
    .on('base[href]', {element(element) {
      if (inert || baseSeen) return;
      baseSeen = true;
      try { base = new URL(element.getAttribute('href'), home.url).href; } catch { /* document URL applies */ }
    }})
    .on('script, iframe', {element(element) {
      if (inert || element.hasAttribute('srcdoc')) return;
      let src = element.getAttribute('src');
      if (element.tagName === 'script') {
        const type = (element.getAttribute('type') || '').split(';')[0].trim().toLowerCase();
        if (type === 'text/plain' && element.hasAttribute('data-eng-consent')) src = element.getAttribute('data-src');
        else if (type && !/^(?:module|(?:text|application)\/(?:java|ecma)script)$/.test(type)) return;
      }
      if (!src || src.length > 2048) return;
      let url;
      try { url = new URL(src, base); } catch { return; }
      if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.port || url.origin === home.origin) return;
      const rule = toolRules.find(([, , host, path]) => host.test(url.hostname) && path.test(url.pathname));
      if (rule) found.set(rule[0], rule[1]);
    }});
  try { await html.transform(new Response(home.html)).arrayBuffer(); }
  catch { partial = true; }
  return {tools:[...found].sort(([a],[b]) => a.localeCompare(b)).map(([name, category]) => ({name,category})), partial};
}

export async function scanCookieSite(input, options = {}) {
  const home = await readScanHome(input, options);
  const {status, origin, cookies} = home;
  if (status !== 'ok') return {status, origin, cookies, tools:[], partial:false};
  const hints = await serviceHints(home);
  return {status, origin, cookies, tools:hints.tools, partial:home.partial || hints.partial};
}
