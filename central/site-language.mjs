const supported = new Set(['tr', 'en', 'de', 'fr', 'ru', 'az', 'tk', 'ar', 'fa', 'el', 'zh']);

export function language(tag) {
  if (typeof tag !== 'string') return null;
  const code = tag.toLowerCase().split(/[-_]/)[0];
  return supported.has(code) ? code : null;
}

export function homeLanguage(request) {
  const explicit = language(new URL(request.url).searchParams.get('lang'));
  if (explicit) return explicit;
  const cookie = request.headers.get('Cookie') || '';
  if (/(?:^|;\s*)engellektuel_preferences_v1=language(?:;|$)/.test(cookie)) {
    const stored = /(?:^|;\s*)engellektuel_site_language=([a-z]{2})(?:;|$)/.exec(cookie);
    if (stored && supported.has(stored[1])) return stored[1];
  }
  let selected = 'tr';
  let best = 0;
  const accepted = (request.headers.get('Accept-Language') || '').slice(0, 2048);
  for (const entry of accepted.split(',')) {
    const match = /^\s*([a-z]{2,3}(?:-[a-z0-9]+)*)\s*(?:;\s*q=(0(?:\.\d{1,3})?|1(?:\.0{1,3})?))?\s*$/i.exec(entry);
    if (!match) continue;
    const code = language(match[1]);
    const quality = Number(match[2] ?? 1);
    if (code && quality > best) {
      selected = code;
      best = quality;
    }
  }
  return selected;
}
