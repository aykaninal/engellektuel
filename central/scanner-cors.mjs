// Only the two anonymous scanner endpoints are usable from the branded WordPress portal.
const origins = new Set(['https://www.engellektuel.com', 'https://engellektuel.com']);
const routes = new Set(['/api/central/access-snapshot', '/api/central/browser-cookie-scan']);

export async function brandedScanRequest(request, run) {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (!routes.has(url.pathname) || !origins.has(origin) || origin === url.origin) return run(request);
  const headers = new Headers({
    'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type', 'Vary':'Origin', 'Cache-Control':'no-store',
  });
  if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
  if (request.method !== 'POST') return new Response(null, {status:405, headers});
  // Preserve the connection metadata used by the normal public scanner quotas. No account is forwarded.
  const upstream = new Request(request);
  upstream.headers.set('Origin', url.origin);
  upstream.headers.delete('Cookie');
  upstream.headers.delete('Authorization');
  const response = await run(upstream);
  const merged = new Headers(response.headers);
  merged.set('Access-Control-Allow-Origin', origin);
  merged.set('Vary', 'Origin');
  return new Response(response.body, {status:response.status, headers:merged});
}
