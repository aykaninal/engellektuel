import { handleHub } from './api.mjs';
import { memberDirectory } from './member-directory.mjs';
import { handleSupportMail } from './feedback-mail.mjs';
import { serveEmbed } from './embed.mjs';
import staticFiles from 'engellektuel:assets';
import { homeLanguage } from './site-language.mjs';
import { brandedRedirect } from './visitor-routing.mjs';
import { homeScanRoute } from './home-scan-route.mjs';
import { brandedScanRequest } from './scanner-cors.mjs';

const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  webp: 'image/webp',
  woff: 'font/woff',
  txt: 'text/plain; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  zip: 'application/zip',
};

const unlistedPages = new Set(['/central-ui/panel.html', '/structural-frame.html', '/ornek.html', '/logo-secimi.html']);

function localizedRoot(html, edition) {
  const path = '/' + edition + '.html';
  return html.replace('data-entry="explicit"', 'data-entry="auto"')
    .replace(/<link rel="canonical"[^>]*>|<meta property="og:url"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
      tag => tag.replaceAll(path, '/'));
}

function assetResponse(request, pathname) {
  let path = pathname;
  const url = new URL(request.url);
  if ((path === '/hizmetleri-dene.html' || path === '/hizmetleri-dene') && url.searchParams.has('lang')
      && (request.method === 'GET' || request.method === 'HEAD')) {
    const code = url.searchParams.get('lang').toLowerCase().split(/[-_]/)[0];
    const target = '/hizmetleri-dene-' + code + '.html';
    if (/^[a-z]{2}$/.test(code) && Object.hasOwn(staticFiles, target)) {
      url.pathname = target;
      url.searchParams.delete('lang');
      return new Response(null, {status: 308, headers: {Location: url.pathname + url.search}});
    }
  }
  const neutralHome = path === '/' || path === '/index.html';
  const edition = neutralHome ? homeLanguage(request) : null;
  if (neutralHome) path = edition === 'tr' ? '/index.html' : '/' + edition + '.html';
  else if (path === '/panel/' || path === '/panel') path = '/central-ui/panel.html';
  else if (!path.includes('.') && Object.hasOwn(staticFiles, path + '.html')) path += '.html';
  if (!Object.hasOwn(staticFiles, path)) return new Response('Not found', {status: 404});
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {status:405, headers:{Allow:'GET, HEAD'}});
  }
  const file = staticFiles[path];
  const ext = path.slice(path.lastIndexOf('.') + 1);
  const localized = neutralHome && edition !== 'tr';
  const tag = localized ? file.tag.slice(0, -1) + '-root"' : file.tag;
  const headers = new Headers({
    'Content-Type': types[ext],
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    ETag: tag,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  const scanWithSite = /^\/(?:cerez|erisilebilirlik)-tarayici-[a-z]+\.html$/.test(path)
    && new URL(request.url).searchParams.has('site');
  if (unlistedPages.has(path) || scanWithSite || ext === 'zip') headers.set('X-Robots-Tag', 'noindex');
  if (neutralHome) {
    headers.set('Content-Language', edition);
    headers.append('Vary', 'Accept-Language, Cookie');
  }
  if (path === '/erisim-dugmesi.js' || path === '/engellektuel-consent.js') {
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
  }
  if (path === '/structural-frame.html') {
    headers.set('Content-Security-Policy', "sandbox allow-scripts; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; object-src 'none'");
    headers.set('Referrer-Policy', 'no-referrer');
  }
  if (path === '/central-ui/panel.html') {
    headers.set('Cache-Control', 'no-store');
    headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'");
  }
  if (ext === 'zip') headers.set('Content-Disposition', 'attachment; filename="'+path.split('/').pop()+'"');
  if (request.headers.get('if-none-match') === tag) return new Response(null,{status:304,headers});
  let body = null;
  if (request.method === 'GET') {
    body = file.binary ? Uint8Array.from(atob(file.data), c => c.charCodeAt(0)) : file.data;
    if (localized) body = localizedRoot(body, edition);
  }
  return new Response(body, {headers});
}

export default {
  async fetch(request, env, ctx) {
    const {pathname} = new URL(request.url);
    const redirect = await brandedRedirect(request);
    if (redirect) return redirect;
    if (pathname === '/tarama') return homeScanRoute(request);
    if (pathname === '/api/central' || pathname.startsWith('/api/central/')) {
      const liveEnv = {...env,supportTransport: fetch,deferSupportDelivery: ctx && (job => ctx.waitUntil(job))};
      if (pathname === '/api/central/management/members') return memberDirectory(request, env.DB);
      if (pathname.startsWith('/api/central/support-mail/')) return handleSupportMail(request,liveEnv);
      return brandedScanRequest(request, input => handleHub(input, liveEnv, {ownHome: () => assetResponse(new Request(new URL('/',request.url)), '/')}));
    }
    const embed = /^\/embed\/([^/]+)\.js$/.exec(pathname);
    if (embed) return serveEmbed(request, env, embed[1]);
    return assetResponse(request, pathname);
  },
};
