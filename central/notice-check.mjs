// Only public HTML is inspected. This module never executes a site's JavaScript.
const HOST = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
const LOCAL = /\.(?:localhost|local|invalid|internal|test|example|lan|home|corp|onion|arpa|alt)$/i;

function publicHost(host) {
  return host.length <= 253 && HOST.test(host) && !LOCAL.test(host);
}

export function publicNoticeUrl(value) {
  return value instanceof URL && value.protocol === 'https:' && !value.port && !value.username &&
    !value.password && publicHost(value.hostname) && value.href.length <= 1700;
}

function sameSite(a, b) {
  return a.hostname.replace(/^www\./, '') === b.hostname.replace(/^www\./, '');
}

function publicAddress(value, type) {
  if (type === 28) {
    let ip;
    try { ip = new URL('https://[' + value + ']/').hostname.slice(1, -1); } catch { return false; }
    const [first, second = '0'] = ip.split(':').map(part => parseInt(part || '0', 16));
    // Global unicast only. Exclude special-purpose, documentation, and transition prefixes.
    return first >= 0x2000 && first <= 0x3fff && first !== 0x2002 &&
      !(first === 0x2001 && (second < 0x200 || second === 0xdb8)) &&
      !(first === 0x3fff && second < 0x1000);
  }
  if (!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(value)) return false;
  const octets = value.split('.').map(Number);
  if (octets.some(octet => octet > 255)) return false;
  const [a, b, c] = octets;
  return a > 0 && a < 224 && a !== 10 && a !== 127 &&
    !(a === 100 && b >= 64 && b <= 127) && !(a === 169 && b === 254) &&
    !(a === 172 && b >= 16 && b <= 31) && !(a === 192 && (b === 168 ||
      (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99))) &&
    !(a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) &&
    !(a === 203 && b === 0 && c === 113);
}

async function boundedText(response, limit, charset = 'utf-8') {
  const reader = response.body?.getReader();
  if (!reader) return {text: '', complete: true};
  let decoder;
  try { decoder = new TextDecoder(charset); } catch { decoder = new TextDecoder(); }
  let text = '', size = 0;
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) return {text: text + decoder.decode(), complete: true};
      const take = Math.min(value.length, limit - size);
      text += decoder.decode(value.subarray(0, take), {stream: true});
      size += take;
      if (take < value.length || size === limit) {
        void reader.cancel().catch(() => {});
        return {text: text + decoder.decode(), complete: false};
      }
    }
  } finally { reader.releaseLock(); }
}

const result = (status, url = null) => ({status, url});

function publicTransport(deploymentHost) {
  const checked = new Map();
  // Cloudflare's legacy routing can bypass the front door for the Worker's own zone.
  // Exclude the deployment suffix as well as local/private destinations on every hop.
  const zone = deploymentHost?.toLowerCase().split('.').slice(-2).join('.');
  function outsideDeployment(host) {
    return zone && host !== zone && !host.endsWith('.' + zone);
  }
  async function resolvePublic(host, signal) {
    const counts = await Promise.all(['A','AAAA'].map(async type => {
      const resolver = new URL('https://cloudflare-dns.com/dns-query');
      resolver.search = new URLSearchParams({name: host, type}).toString();
      const answer = await fetch(resolver, {signal, redirect:'manual', credentials:'omit',
        headers:{Accept:'application/dns-json'}});
      if (!answer.ok) { void answer.body?.cancel(); throw new Error('DNS unavailable'); }
      const body = await boundedText(answer, 24576);
      if (!body.complete) throw new Error('Incomplete DNS answer');
      const data = JSON.parse(body.text);
      if (data.Status !== 0 || data.TC) throw new Error('Unresolved name');
      let count = 0;
      for (const rr of data.Answer || []) {
        if (rr.type === 5) {
          const name = String(rr.data).toLowerCase().replace(/\.$/, '');
          if (!publicHost(name) || !outsideDeployment(name)) throw new Error('Restricted alias');
        }
        if (rr.type === 1 || rr.type === 28) {
          if (!publicAddress(rr.data, rr.type)) throw new Error('Restricted address');
          count++;
        }
      }
      return count;
    }));
    if (!counts.some(Boolean)) throw new Error('No public address');
  }
  return async (url, signal) => {
    // Never fall back to unrestricted Node or a private VPC fetch binding. The production
    // Workers internet transport enforces public routing at connect time, including on
    // a DNS change between this independent DNS check and the request.
    if (globalThis.navigator?.userAgent !== 'Cloudflare-Workers' || !publicHost(deploymentHost || '') ||
        !outsideDeployment(url.hostname)) throw new Error('Public transport unavailable');
    if (!checked.has(url.hostname)) checked.set(url.hostname, resolvePublic(url.hostname, signal));
    await checked.get(url.hostname);
    return fetch(url.href, {method:'GET', redirect:'manual', credentials:'omit', referrerPolicy:'no-referrer',
      headers:{Accept:'text/html, application/xhtml+xml;q=0.9'}, signal});
  };
}

function decodeText(text) {
  const named = {amp:'&', quot:'"', apos:"'", lt:'<', gt:'>', nbsp:' ', ccedil:'ç', Ccedil:'Ç', uuml:'ü', Uuml:'Ü', ouml:'ö', Ouml:'Ö', eacute:'é', auml:'ä', szlig:'ß'};
  return text.replace(/&(#(?:x[0-9a-f]+|\d+)|[a-z][a-z0-9]{1,12});/gi, (whole, value) => {
    if (value[0] !== '#') return Object.hasOwn(named, value) ? named[value] : whole;
    const hex = value[1].toLowerCase() === 'x';
    const n = parseInt(value.slice(hex ? 2 : 1), hex ? 16 : 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
  });
}

function fold(s) {
  return s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g,'i').replace(/ی/g,'ي').replace(/[\u200c\u200d\s_-]+/g,' ').trim();
}

const cookies = /cookies?|κουκι|c[əe]r[əe]z|gutapjyk|кук[аиі]|کوک[یي]|ملفات (?:تعريف الارتباط|الارتباط)|曲奇|kukil|koki/;
const notices = /πολιτικη|ενημερωση|δηλωση|polic|notice|disclosure|statement|information|richtlinie|erklarung|hinweis|politik|politique|declaration|ayd[in]+latma|metni|bildirim|melumat|melumatland|siyas[aeə]t|syyasat|tertip|политик|уведомлен|информац|اطلاعيه|اطلاعیه|سياس|سياست|إشعار|اشعار|بيان|政策|声明|聲明|说明|說明|規範|介绍/;
const privacy = /απορρητ|προστασια προσωπικων δεδομενων|privacy|gizlilik|kisisel veriler|datenschutz|confidentialite|vie privee|конфиденциальн|məxfilik|mexfilik|gizlinlik|خصوصي|حريم|隐私|隱私/;
const details = /συγκαταθεσ|αποθηκευ|απαραιτητ|προτιμησ|διαρκεια|αναλυτικ|anal[yi]t|marketing|necessary|essential|required|preference|session|duration|retention|third.part|personal data|how we use|we (?:use|do not use)|your browser|stored|storage|purpose|zorunlu|gerekli|tercih|sakla|sure|amac|kisisel veri|kullani|kullanmi|verwend|speicher|zweck|erforderlich|einwillig|necessai|finalit|conserv|consent|navigateur|срок|персональн|согласи|использ|обработ|аналит|məqsəd|meqsed|melumat|məlumat|maglumat|ulanyl|saxla|sazlama|ضروري|الضروري|تخزين|موافق|استخدام|اغراض|ذخير|ضرور|استفاده|رضايت|ذخیره|保存|用途|使用|同意|分析|必要|第三方/;
const settings = /ρυθμισεις|προτιμησεις|settings|preferences|einstellungen|parametres|ayarlar|tercih|настрой|إعدادات|اعدادات|تنظيمات|设置|設定/;
const attrs = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseHtml(html) {
  // Keep character offsets identical, including when Turkish text contains uppercase İ.
  const lower = html.replace(/[A-Z]+/g, letters => letters.toLowerCase());
  const headings = [], links = [], sections = new Set(), stack = [];
  let titleText = '', body = '', base = null, partial = false, hasScripts = false;
  let link = null, heading = null, hidden = 0, boilerplate = 0;
  const voids = new Set('area base br col embed hr img input link meta source track wbr param'.split(' '));
  function close() {
    const frame = stack.pop();
    if (frame.link) { if (links.length < 1200) links.push(frame.link); else partial = true; link = null; }
    if (frame.heading) {
      const value = fold(frame.heading.text);
      if (frame.name === 'title') titleText = value;
      else headings.push({level: Number(frame.name[1]), text:value});
      heading = null;
    }
    if (frame.hidden) hidden--;
    if (frame.boilerplate) boilerplate--;
  }
  function append(raw) {
    if (hidden || !raw) return;
    const text = decodeText(raw);
    if (link && link.text.length < 600) link.text += ' ' + text.slice(0, 600);
    if (heading && heading.text.length < 700) heading.text += ' ' + text.slice(0, 700);
    if (!boilerplate && !heading) body += ' ' + text;
  }
  let pos = 0;
  while (pos < html.length) {
    const start = html.indexOf('<', pos);
    if (start < 0) { append(html.slice(pos)); break; }
    append(html.slice(pos, start));
    if (html.startsWith('<!--', start)) {
      const end = html.indexOf('-->', start + 4);
      if (end < 0) { partial = true; break; }
      pos = end + 3; continue;
    }
    let end = start + 1, quote = '';
    for (; end < html.length; end++) {
      const ch = html[end];
      if (quote) { if (ch === quote) quote = ''; }
      else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') break;
    }
    if (end === html.length) { partial = true; break; }
    pos = end + 1;
    const tag = html.slice(start + 1, end);
    const match = /^(\/?)([a-z][a-z0-9:-]*)/i.exec(tag);
    if (!match) continue;
    const name = match[2].toLowerCase();
    if (match[1]) {
      let index = stack.length - 1;
      while (index >= 0 && stack[index].name !== name) index--;
      if (index >= 0) while (stack.length > index) close();
      continue;
    }
    if (['script','style','template','textarea','noscript','iframe'].includes(name)) {
      if (name === 'script') hasScripts = true;
      const finish = lower.indexOf('</' + name, pos);
      if (finish < 0) { partial = true; break; }
      const after = lower.indexOf('>', finish);
      if (after < 0) break;
      pos = after + 1; continue;
    }
    const props = Object.create(null);
    for (const m of tag.slice(match[0].length).matchAll(attrs)) {
      const key = m[1].toLowerCase();
      if (!Object.hasOwn(props,key)) props[key] = decodeText(m[2] ?? m[3] ?? m[4] ?? '');
    }
    if (!hidden && name === 'base' && base === null && props.href) base = props.href;
    if (voids.has(name)) continue;
    if (stack.length >= 150) { partial = true; break; }
    const frame = {name, hidden: 'hidden' in props || props['aria-hidden'] === 'true' || props.role === 'dialog' ||
      /(?:cookie|consent)[-_ ]?(?:banner|popup|modal)|onetrust-banner|cmplz-cookiebanner|cookiebotwidget|cookieconsent|didomi-popup/i.test((props.id || '') + ' ' + (props.class || '')),
      boilerplate: /^(?:nav|footer|header|aside)$/.test(name) || /^(?:navigation|contentinfo|banner)$/.test(props.role || '')};
    if (frame.hidden) hidden++;
    if (frame.boilerplate) boilerplate++;
    stack.push(frame);
    if (hidden) continue;
    if (props.id && sections.size < 4000) sections.add(props.id);
    if (name === 'a' && props.href && !link) {
      frame.link = link = {href:props.href, text:props['aria-label'] || props.title || ''};
    }
    if ((name === 'title' || /^h[1-3]$/.test(name)) && !boilerplate && !heading) {
      frame.heading = heading = {text:''};
    }
  }
  while (stack.length) close();
  return {title:titleText, headings, body:fold(body), links, base, sections, partial, hasScripts};
}

function isNotice(page) {
  const heads = [page.title, ...page.headings.map(h => h.text)];
  if (!page.body || /(?:not found|access denied|page missing|sayfa bulunamadi|404)\b/.test(heads.slice(0,2).join(' '))) return false;
  const bodyHasDetails = page.body.length >= 40 && details.test(page.body);
  if (!bodyHasDetails) return false;
  if (heads.some(h => cookies.test(h) && notices.test(h))) return true;
  if (heads.some(h => privacy.test(h)) && (cookies.test(page.body) || heads.some(h => cookies.test(h)))) return true;
  // A short cookie heading can identify a real notice when the article describes this
  // site's use and provides additional information about purposes, choices or retention.
  const mainHeads = [page.title, ...page.headings.filter(h => h.level === 1).map(h => h.text)];
  if (!mainHeads.some(h => cookies.test(h)) || !cookies.test(page.body) || page.body.length < 100) return false;
  const ownUse = /χρησιμοποιουμε|ο ιστοτοπος μας χρησιμοποιει|we (?:also |do not |don't |never |may )?(?:use|set|store)|cookies? we use|this (?:web)?site (?:uses|sets)|sitemiz|kullaniyoruz|kullanmiyoruz|wir (?:verwenden|nutzen)|nous utilisons|nous n.utilisons|мы используем|на нашем сайте|saytimiz|سايت ما|موقعنا|我们使用|我們使用|本网站|本網站/;
  const specifics = /απαραιτητ|προτιμησ|διατηρησ|τριτων|στατιστικ|analytics|marketing|essential|necessary|retention|preferences|months?|third.part|zorunlu|tercih|sakla|analitik|ay boyunca|dauer|notwendig|speicher|consentement|necessaire|срок|обязательн|məlumat|maglumat|تخزين|موافق|ذخير|رضايت|保存|同意|必要|第三方/;
  return ownUse.test(page.body) && specifics.test(page.body);
}

function candidates(page, landing) {
  let base = landing;
  try { if (page.base) base = new URL(page.base, landing); } catch { /* ignore malformed base */ }
  const urls = new Map();
  for (const a of page.links) {
    let url;
    try { url = new URL(a.href, base); } catch { continue; }
    if (!publicNoticeUrl(url)) continue;
    let path = url.pathname;
    try { path = decodeURIComponent(path); } catch { /* use raw value */ }
    const label = fold(a.text), route = fold(path + ' ' + url.hash);
    if (settings.test(label) && !notices.test(label) && !privacy.test(label)) continue;
    const strength = s => cookies.test(s) ? (notices.test(s) ? 4 : 2) : (privacy.test(s) ? 1 : 0);
    const score = Math.max(strength(label), strength(route));
    if (!score || (url.href === landing.href && !url.hash)) continue;
    if ((urls.get(url.href)?.score || 0) < score) urls.set(url.href, {url, score});
  }
  return [...urls.values()].sort((a, b) => b.score - a.score);
}

export async function checkNotice(origin, privacyUrl = '', {fetchPage, deploymentHost} = {}) {
  let site, target;
  try { site = new URL(origin); target = privacyUrl ? new URL(privacyUrl) : site; }
  catch { return result('unreachable'); }
  if (!publicNoticeUrl(site) || !publicNoticeUrl(target)) return result('unreachable');
  if (!sameSite(target,site)) return result('external');
  fetchPage ??= publicTransport(deploymentHost);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9500);
  let remaining = 7;
  const pages = new Map();
  async function load(start) {
    let url = new URL(start.href);
    for (let redirects = 0; redirects <= 3; redirects++) {
      if (!publicNoticeUrl(url)) return result('unreachable');
      if (!sameSite(url, site)) return result('external');
      const fragment = url.hash;
      url.hash = '';
      if (pages.has(url.href)) return {page:pages.get(url.href), url: new URL(url.href + fragment)};
      if (remaining-- <= 0 || controller.signal.aborted) return result('unreachable');
      let response;
      try { response = await fetchPage(url, controller.signal); } catch { return result('unreachable'); }
      if ([301,302,303,307,308].includes(response.status)) {
        const location = response.headers.get('Location');
        void response.body?.cancel().catch(() => {});
        if (!location) return result('unreachable');
        try { url = new URL(location,url); } catch { return result('unreachable'); }
        if (!url.hash && !location.includes('#')) url.hash = fragment;
        continue;
      }
      const type = response.headers.get('Content-Type') || '';
      if (response.status !== 200 || !/^\s*(?:text\/html|application\/xhtml\+xml)(?:\s*;|\s*$)/i.test(type)) {
        void response.body?.cancel().catch(() => {});
        return result(response.ok ? 'ambiguous' : 'unreachable');
      }
      const {text,complete} = await boundedText(response, 320 * 1024, /charset\s*=\s*["']?([\w.-]+)/i.exec(type)?.[1]);
      const page = parseHtml(text);
      page.partial ||= !complete;
      pages.set(url.href, page);
      url.hash = fragment;
      return {page, url};
    }
    return result('unreachable');
  }
  function matches(loaded) {
    if (!loaded.page || !isNotice(loaded.page)) return false;
    if (!loaded.url.hash) return true;
    try { return loaded.page.sections.has(decodeURIComponent(loaded.url.hash.slice(1))); }
    catch { return false; }
  }
  try {
    const initial = await load(target);
    if (!initial.page) return initial;
    if (matches(initial)) return result('found', initial.url.href);
    if (privacyUrl) return result('ambiguous');
    const list = candidates(initial.page, initial.url);
    const local = list.filter(item => sameSite(item.url, site));
    let attempted = null, bestScore = -1;
    const verified = new Set();
    for (const {url,score} of local.slice(0,3)) {
      if (bestScore > score) break;
      const loaded = await load(url);
      if (matches(loaded)) {
        bestScore = score;
        verified.add(loaded.url.href);
      } else if (loaded.page || loaded.status === 'ambiguous') attempted = 'ambiguous';
      else attempted ??= loaded.status;
    }
    if (verified.size) {
      if (verified.size > 1 || local.slice(3).some(item => item.score === bestScore)) return result('ambiguous');
      return result('found', [...verified][0]);
    }
    if (attempted) return result(attempted);
    if (list.length) return result('external');
    const {partial,hasScripts,body,links} = initial.page;
    return result(partial || (hasScripts && links.length === 0 && body.length < 160) ? 'ambiguous' : 'not_found');
  } catch { return result('unreachable'); }
  finally { clearTimeout(timeout); controller.abort(); }
}

export {boundedText, publicTransport, sameSite};
