const installationId = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

// This code runs in the customer's page. The same asset can be cached across
// installations. The uncached configuration call checks the key and site origin.
export const loader = String.raw`(async function () {
  'use strict';
  const source = document.currentScript;
  if (!source || !source.src || !window.fetch) return;
  const address = new URL(source.src);
  const matched = /^\/embed\/([\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12})\.js$/i.exec(address.pathname);
  const branded = address.pathname === '/' && address.searchParams.has('eng_embed');
  const rawKey = branded ? address.searchParams.get('eng_embed') : matched?.[1];
  if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(rawKey || '') || address.username || address.password) return;
  const key = rawKey.toLowerCase();
  if (Array.from(document.scripts).some(tag => tag !== source && tag.dataset.engLoader === key)) return;
  source.dataset.engLoader = key;
  const widgetDisabled = source.dataset.widgetDisabled === 'true';
  const consentDisabled = source.dataset.consentDisabled === 'true';
  if (widgetDisabled && consentDisabled) return;
  const origin = address.origin === 'https://www.engellektuel.com' ? 'https://engellektuel.com' : address.origin;
  function endpoint(resource, parameter) {
    const url = new URL(branded ? '/' : '/api/central/c/' + key + '/' + resource, origin);
    if (branded) {
      url.searchParams.set('eng_widget_api', resource);
      url.searchParams.set('site', key);
    }
    if (parameter) url.searchParams.set(parameter[0], parameter[1]);
    return url.href;
  }
  const eventUrl = endpoint('events');
  const options = {mode:'cors', credentials:'omit', referrerPolicy:'origin', redirect:'error', cache:'no-store'};
  function installedScript(name, isConsent) {
    return Array.from(document.scripts).find(tag => {
      if (!tag.src || (tag.type && !['text/javascript','application/javascript','module'].includes(tag.type))) return false;
      try {
        const url = new URL(tag.src);
        if (!isConsent && url.searchParams.get('edug_asset') === 'widget-v1') return true;
        return (url.pathname.split('/').pop() === name || url.searchParams.get('eng_widget_asset') === name) && (!isConsent || tag.dataset.endpoint);
      } catch (_) { return false; }
    });
  }
  function script(name) {
    const tag = document.createElement('script');
    tag.crossOrigin = 'anonymous';
    tag.referrerPolicy = 'origin';
    if (source.nonce) tag.nonce = source.nonce;
    tag.dataset.language = 'auto';
    tag.src = branded ? origin + '/?eng_widget_asset=' + name : origin + '/' + name;
    return tag;
  }
  try {
    const response = await fetch(endpoint('config', ['services','1']), options);
    if (!response.ok) throw new Error();
    const config = await response.json();
    // Copied tags may describe an older selection. The site owner controls active services here.
    const mode = config.serviceMode === undefined ? 'both' : config.serviceMode;
    if (!['both', 'accessibility', 'cookies'].includes(mode)) throw new Error();
    const showConsent = mode !== 'accessibility' && !consentDisabled;
    if (showConsent && (typeof config.policyVersion !== 'string' || !config.policyVersion || typeof config.privacyUrl !== 'string')) throw new Error();
    const parent = document.head || document.documentElement;
    let connected = config.connected === true;
    function confirmConnection() {
      if (connected) return;
      connected = true;
      fetch(endpoint('connected', ['mode',mode]), Object.assign({}, options, {method:'POST'})).catch(() => {});
    }

    // A page with multiple embeds uses one launcher. Only its first active installer controls the icon.
    if (mode !== 'cookies' && !widgetDisabled && !Array.from(document.scripts).some(tag => tag !== source && tag.dataset.engLauncherSite)) {
      source.dataset.engLauncherSite = key;
      const icon = ['person', 'eye'].includes(config.launcherIcon) ? config.launcherIcon : 'brand';
      const existing = installedScript('erisim-dugmesi.js', false);
      const appearance = {};
      if (['left','right','top-left','top-right','middle-left','middle-right'].includes(source.dataset.position)) appearance.position = source.dataset.position;
      if (['iris','teal','ink','berry'].includes(source.dataset.color)) appearance.color = source.dataset.color;
      function launcherReady() {
        const widget = window.ErisimDugmesi;
        widget?.setLauncherIcon?.(icon);
        widget?.setLauncherAppearance?.(appearance);
        if (mode === 'accessibility' && typeof widget?.open === 'function') confirmConnection();
      }
      if (window.ErisimDugmesi) launcherReady();
      else {
        if (existing || (mode === 'accessibility' && !connected)) {
          window.addEventListener('erisimdugmesi:ready', launcherReady, {once:true});
        }
        if (existing) Object.assign(existing.dataset, appearance, {icon});
        else {
          const widget = script('erisim-dugmesi.js');
          Object.assign(widget.dataset, appearance, {icon});
          if (source.dataset.language) widget.dataset.language = source.dataset.language;
          parent.appendChild(widget);
        }
      }
    }
    if (!showConsent) return;

    const existingConsent = installedScript('engellektuel-consent.js', true);
    function watchConsentReady(tag) {
      if (connected || tag.dataset.engSiteKey !== key || tag.dataset.endpoint !== eventUrl || tag.dataset.policy !== config.policyVersion) return;
      function confirmReady() {
        if (tag.dataset.engConsentReady === 'true') confirmConnection();
      }
      if (tag.dataset.engConsentReady === 'true') confirmReady();
      else tag.addEventListener('load', confirmReady, {once:true});
    }
    if (existingConsent || window.EngellektuelConsent) {
      if (existingConsent) watchConsentReady(existingConsent);
      return;
    }
    const consent = script('engellektuel-consent.js');
    consent.dataset.engSiteKey = key;
    consent.dataset.endpoint = eventUrl;
    consent.dataset.policy = config.policyVersion;
    consent.dataset.privacy = config.privacyUrl;
    if (config.memberEnabled === true) {
      consent.dataset.memberEndpoint = source.dataset.memberEndpoint ?? '/.well-known/engellektuel/member-consent';
    }
    watchConsentReady(consent);
    parent.appendChild(consent);
  } catch (_) {
    delete source.dataset.engLoader;
  }
})();`;

export function serveEmbed(request, env, key) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'Content-Type': 'application/javascript; charset=UTF-8',
  };
  if (!installationId.test(key)) return new Response(null, {status:404, headers});
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {status:405, headers:{...headers, Allow:'GET, HEAD'}});
  }
  headers['Cache-Control'] = 'public, max-age=300';
  return new Response(request.method === 'HEAD' ? null : loader, {headers});
}
