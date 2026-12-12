import { homepage } from './cookie-scan.mjs';
import { homeLanguage } from './site-language.mjs';

export function homeScanRoute(request) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, {status:405, headers:{Allow:'GET, HEAD'}});
  }
  const query = new URL(request.url).searchParams;
  const lang = homeLanguage(request);
  const kind = query.get('kind');
  const site = homepage(query.get('site'));
  let location = '/' + lang + '.html#site-tarama';
  if (!site) {
    location = '/' + lang + '.html#eng-home-invalid';
  } else if (kind === 'accessibility' || kind === 'cookies') {
    const path = kind === 'accessibility' ? 'erisilebilirlik-tarayici' : 'cerez-tarayici';
    const params = new URLSearchParams({site:site.hostname});
    if (query.get('start') === '1') {
      params.set('start', '1');
      const handoff = query.get('handoff');
      if (kind === 'cookies' && /^[a-f0-9]{32}$/.test(handoff || '')) params.set('handoff', handoff);
    }
    location = '/' + path + '-' + lang + '.html?' + params;
  }
  return new Response(null, {status:303, headers:{Location:location, 'Cache-Control':'no-store', 'Referrer-Policy':'no-referrer'}});
}
