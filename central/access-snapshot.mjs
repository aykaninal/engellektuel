import { readScanHome } from './cookie-scan.mjs';

// Retain the public document structure required by the isolated audit.
const removed = new Set(['script','style','noscript','template','base','meta','link','object','embed','applet']);
const semantics = new Set('id role lang dir title alt type scope for headers colspan rowspan name tabindex hidden disabled required readonly multiple selected checked open inert autocomplete placeholder list size contenteditable controls'.split(' '));
export async function accessSnapshot(input, options) {
  const home = await readScanHome(input, options);
  if (home.status !== 'ok') return {status:home.status, reason:home.reason, httpStatus:home.httpStatus};
  const cleaned = new HTMLRewriter().on('*', {element(el) {
    if (removed.has(el.tagName)) { el.remove(); return; }
    const hiddenInline = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!\s*important\s*)?(?:;|$)/i.test(el.getAttribute('style') || '');
    const buttonCaption = el.tagName === 'input' && /^(?:button|submit|reset)$/i.test(el.getAttribute('type') || '') && el.getAttribute('value')?.trim();
    for (const [name] of [...el.attributes]) {
      if (name === 'href' && ['a','area'].includes(el.tagName)) el.setAttribute('href','#');
      else if (!semantics.has(name) && !/^aria-[a-z]+$/.test(name)) el.removeAttribute(name);
    }
    if (hiddenInline) el.setAttribute('hidden','');
    if (buttonCaption) el.setAttribute('value','•');
    if (el.tagName === 'textarea') el.setInnerContent('');
  }}).transform(new Response(home.html));
  return {status:'ok',origin:home.origin,checkedAt:new Date().toISOString(),partial:home.partial,html:await cleaned.text()};
}
