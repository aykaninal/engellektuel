// Only the public hostname is shared with a scanner, even when a page URL is pasted.
window.engScanHost = function (value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (text.length > 4096 || /[\s\\]/.test(text)) return null;
  const match = /^(?:https?:\/\/)?([^\/?#:@%]+)(?:[\/?#].*)?$/iu.exec(text);
  if (!match) return null;
  try {
    const host = new URL('https://' + match[1]).hostname;
    const name = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
    const reserved = /\.(?:localhost|local|invalid|internal|test|example|lan|home|corp|onion|arpa|alt)$/i;
    return host.length <= 253 && name.test(host) && !reserved.test(host) ? host : null;
  } catch { return null; }
};

window.engScanRegistration = function (language, service, origin) {
  const target = new URL(window.engScanConfig?.account || 'https://www.engellektuel.com/?eng_page=account');
  target.searchParams.set('account', 'register');
  target.searchParams.set('lang', language.split('-')[0]);
  target.searchParams.set('service', service);
  target.searchParams.set('origin', origin);
  target.searchParams.set('view', 'add');
  return target.href;
};
