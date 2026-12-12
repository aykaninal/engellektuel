import stems from '../wordpress-content/visitor-routes.json' with {type:'json'};
import { homeLanguage, language } from './site-language.mjs';

const brandedOrigin = 'https://www.engellektuel.com';
const publishedHost = 'erisim-dugmesi-aykan.aykaninal.chatgpt.site';
const downloads = new Map([
  ['engellektuel-wordpress.zip','wordpress'], ['erisim-dugmesi-wordpress.zip','wordpress'],
  ['engellektuel-web.zip','web'], ['erisim-dugmesi-web.zip','web'], ['engellektuel-izin-paneli.zip','consent'],
]);
const permitted = new Map([
  ['demo', ['mode','icon','view']],
  ['account', ['account','site','origin','view','service']],
  ['scanAccess', ['site','start']],
  ['scanCookies', ['site','start']], // A one-use cookie handoff cannot cross origins.
  ['start', ['site','kind','start']],
]);
const legacyKeys = new Map(Object.entries(stems).map(([key, name]) => [name, key]));

export function legacyPage(request) {
  const url = new URL(request.url);
  if (url.hostname !== publishedHost || !['GET','HEAD'].includes(request.method)) return null;
  const path = url.pathname.replace(/\/$/, '').replace(/\.html$/, '');
  let lang = homeLanguage(request);
  if (path.startsWith('/indir/')) {
    // The ZIP personalizer and package managers need the same-origin archive bytes.
    if (request.headers.get('Sec-Fetch-Mode') !== 'navigate'
        && !request.headers.get('Accept')?.includes('text/html')) return null;
    const key = downloads.get(path.slice('/indir/'.length));
    return key ? {key:'download', download:key, lang} : null;
  }
  if (!path || path === '/index') return {key:'home', lang, neutral:!url.searchParams.has('lang')};
  if (path === '/panel') {
    // Existing platform identities can still access their pre-membership sites.
    if (request.headers.get('oai-authenticated-user-id') && !url.searchParams.has('account')) return null;
    return {key:'account', lang};
  }
  if (path === '/tarama') return {key:'start', lang};
  if (path === '/ornek' && request.headers.get('Sec-Fetch-Dest') === 'iframe') return null;
  if (path === '/ornek') return {key:'demo',lang};
  if (path === '/hizmetleri-dene') return {key:'demo',lang};
  if (path === '/iletisim') return {key:'contact',lang};
  if (path === '/uye-baglantisi') return {key:'members',lang};
  const match = /^\/(?:([a-z-]+)-)?([a-z]{2})$/.exec(path);
  if (!match || language(match[2]) !== match[2]) return null;
  lang = match[2];
  const key = match[1] ? legacyKeys.get(match[1]) : 'home';
  return key ? {key,lang} : null;
}

export function wordpressDestination(request, page, bridgeReady) {
  const source = new URL(request.url);
  const target = new URL('/',brandedOrigin);
  const {key,lang} = page;
  if (key === 'home' && page.neutral) return target;
  if (key === 'account') {
    // Available on all supported WordPress account releases.
    target.searchParams.set('engellektuel_account','1');
  } else if (!bridgeReady) {
    if (['setup','download','scanAccess','scanCookies','start'].includes(key)) return null;
    // These localized pages are already published independently of the bridge update.
    const slug = ({demo:'deneme', members:'uye-rehberi'})[key] || stems[key];
    if (key === 'home') target.searchParams.set('eng_lang',lang);
    else target.pathname = '/engellektuel-' + lang + '/' + slug + '/';
  } else if (key === 'download') {
    target.searchParams.set('eng_download',page.download);
  } else if (['start','scanAccess','scanCookies'].includes(key)) {
    target.searchParams.set('eng_scan',({start:'start',scanAccess:'access',scanCookies:'cookies'})[key]);
  } else if (key === 'menuGuide') {
    target.searchParams.set('eng_guide',lang);
  } else {
    target.searchParams.set('eng_page',key);
  }
  if (key !== 'menuGuide' && key !== 'download' && (bridgeReady || key === 'account')) target.searchParams.set('lang',lang);
  for (const field of permitted.get(key) || []) {
    const value = source.searchParams.get(field);
    if (value && value.length <= 1800) target.searchParams.set(field,value);
  }
  return target;
}

let check;
let expires = 0;
async function wordpressReady() {
  if (!check || Date.now() >= expires) {
    expires = Date.now() + 60000;
    check = fetch(brandedOrigin + '/?eng_public_routes=1', {
      method:'HEAD', redirect:'follow', signal:AbortSignal.timeout(3000),
    }).then(response => response.ok && response.headers.get('X-Engellektuel-Public-Routes') === '1', () => false);
  }
  return check;
}

export async function brandedRedirect(request) {
  const page = legacyPage(request);
  if (!page) return null;
  const ready = (page.key === 'home' && page.neutral) || page.key === 'account' ? false : await wordpressReady();
  const target = wordpressDestination(request,page,ready);
  // Location has no fragment; browsers keep anchors including guide sections and reset links.
  return target ? new Response(null, {status:302,headers:{
    Location:target.href,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',
  }}) : null;
}
