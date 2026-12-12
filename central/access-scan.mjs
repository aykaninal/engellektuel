import { readScanHome } from './cookie-scan.mjs';

const IDS = ['title', 'lang', 'images', 'frames', 'headings', 'main', 'banners', 'landmarks', 'formLabels', 'referencedIds'];
const EXAMPLE_LIMIT = 3;

function emptyChecks() {
  return IDS.map(id => ({ id, status: 'na', count: 0, examples: [] }));
}

// An accessible-name calculation may depend on CSS, referenced elements or
// runtime state. Report those cases for review without returning their text.
function nameStatus(el, image) {
  const get = attr => (el.getAttribute(attr) || '').trim();
  const role = get('role').toLowerCase();
  if (el.hasAttribute('aria-labelledby') || el.hasAttribute('aria-describedby') && !image && !get('title') && !get('aria-label')) return 'review';
  if (el.hasAttribute('aria-label')) return get('aria-label') ? 'pass' : 'review';
  if (role === 'presentation' || role === 'none') return 'review';
  if (!image) return get('title') ? 'pass' : 'issue';
  if (!el.hasAttribute('alt')) return get('title') ? 'review' : 'issue';
  // An empty alt may be correct for decoration. Intent requires human review.
  return get('alt') ? 'pass' : 'review';
}

function languageStatus(el) {
  const lang = (el.getAttribute('lang') || '').trim();
  if (!lang) return 'issue';
  if (lang.length > 255) return 'issue';
  if (/^(?:und|mul|zxx)(?:-|$)|^x-/i.test(lang)) return 'review';
  try {
    new Intl.Locale(lang);
    return 'pass';
  } catch {
    // The Intl locale grammar omits some valid grandfathered BCP 47 tags.
    return /^(?:i-|sgn-|zh-(?:min|guoyu|hakka|xiang)|art-lojban|no-(?:bok|nyn)|en-gb-oed)/i.test(lang) ? 'review' : 'issue';
  }
}

const textPresent = value => /\S/u.test(value.replace(/&(?:nbsp|Tab|NewLine|#(?:9|10|13|32|160)|#x(?:9|a|d|20|a0));/gi, ' '));
const get = (el, attr) => (el.getAttribute(attr) || '').trim();
const role = el => get(el, 'role').toLowerCase();

async function visibleSource(html, ids, allLabelTargets) {
  const remove = el => el.remove();
  // A hidden element can still be the target of a naming relationship. Exclude
  // inert markup before indexing IDs, then check rendered candidates separately.
  const active = new HTMLRewriter().on('template, noscript, script, style, svg title, math title, body title', {element:remove});
  const source = await active.transform(new Response(html)).text();
  const cleaner = new HTMLRewriter()
    .on('[id]', {element(el) {
      const id = el.getAttribute('id');
      if (id) ids.set(id, (ids.get(id) || 0) + 1);
    }})
    .on('label[for]', {element(el) { allLabelTargets.add(el.getAttribute('for')); }})
    .on('[hidden], [inert]', {element:remove})
    .on('[aria-hidden], [style]', {element(el) {
      if (get(el, 'aria-hidden').toLowerCase() === 'true' ||
        /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!\s*important\s*)?(?:;|$)/i.test(get(el, 'style'))) remove(el);
    }});
  return cleaner.transform(new Response(source)).text();
}

async function inspectStructure(html, record, partial) {
  // A header inside sectioning content is generic unless a role is provided.
  // Landmarks within an embedded document/application/dialog belong to its scope.
  const sectioning = ['article','aside','main','nav','section', ...['article','complementary','main','navigation','region'].map(r => '[role~="' + r + '" i]')];
  const isolated = ['[role~="document" i]', '[role~="application" i]', '[role~="dialog" i]', '[role~="alertdialog" i]', 'dialog'];
  const normalize = new HTMLRewriter()
    .on(sectioning.map(s => s + ' header').join(', '), {element(el) { if (!role(el)) el.setAttribute('role','generic'); }})
    .on(isolated.join(', '), {element(el) { if (el.tagName !== 'body' && el.tagName !== 'html') el.remove(); }});
  const landmarks = {main:0, banner:0, navigation:[], complementary:[]};
  const implicit = {main:'main', header:'banner', nav:'navigation', aside:'complementary'};
  let previousLevel = 0, headings = 0;
  const reader = new HTMLRewriter().on('h1,h2,h3,h4,h5,h6,main,header,nav,aside,[role]', {element(el) {
    if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
    const nativeHeading = /^h([1-6])$/.exec(el.tagName);
    const type = role(el) || (nativeHeading ? 'heading' : implicit[el.tagName]);
    if (type === 'heading') {
      headings++;
      const specified = get(el,'aria-level');
      const level = el.hasAttribute('aria-level') ? (/^[1-9]\d*$/.test(specified) ? Number(specified) : 0) : Number(nativeHeading?.[1] || 0);
      record('headings','heading',level && Number.isSafeInteger(level) && level <= previousLevel + 1 ? 'pass' : 'review');
      previousLevel = Number.isSafeInteger(level) ? level : 0;
    } else if (type === 'main' || type === 'banner') {
      landmarks[type]++;
    } else if (type === 'navigation' || type === 'complementary') {
      const name = el.hasAttribute('aria-labelledby') ? '' : get(el,'aria-label') || get(el,'title');
      landmarks[type].push(name.replace(/\s+/g,' ').toLowerCase());
    }
  }});
  await reader.transform(normalize.transform(new Response(html))).arrayBuffer();
  if (!headings) record('headings','heading','review');
  for (const [id, type] of [['main','main'], ['banners','banner']]) {
    const count = landmarks[type];
    if (count === 0 && type === 'main') record(id,type,'review');
    for (let i = 0; i < count; i++) record(id,type,count === 1 && !partial ? 'pass' : 'review');
  }
  for (const type of ['navigation','complementary']) {
    const names = landmarks[type];
    if (names.length < 2) continue;
    const counts = new Map();
    for (const name of names) counts.set(name, (counts.get(name) || 0) + 1);
    for (const name of names) record('landmarks',type,name && counts.get(name) === 1 ? 'pass' : 'review');
  }
}

function controlStatus(field, explicitLabels, ids, allLabelTargets, partial) {
  if (field.referenced) return 'review';
  if (field.directName) return 'pass';
  const labels = explicitLabels.get(field.id) || [];
  if (field.id && labels.length && ids.get(field.id) !== 1) return 'review';
  const hasText = label => label.text && !label.ambiguous;
  if (labels.some(hasText) || (field.wrappingLabel && hasText(field.wrappingLabel))) return 'pass';
  // Placeholder text, ARIA naming, non-text label contents and labels hidden
  // from the visible document need the browser's accessible-name computation.
  if (partial || field.fallback || field.wrappingLabel || labels.length || (field.id && allLabelTargets.has(field.id))) return 'review';
  return 'issue';
}

async function inspect(html, partial) {
  const checks = emptyChecks();
  const evidence = new Map(checks.map(check => [check.id, {pass: [], issue: [], review: [], totals: {pass:0, issue:0, review:0}, seen:0}]));
  function record(id, tag, status) {
    const group = evidence.get(id);
    const index = ++group.seen;
    group.totals[status]++;
    if (group[status].length < EXAMPLE_LIMIT) group[status].push(tag + ' #' + index);
  }
  let titles = 0, populated = false, rootSeen = false;
  const ids = new Map(), allLabelTargets = new Set(), explicitLabels = new Map();
  const fields = [], labelStack = [];
  const visible = await visibleSource(html, ids, allLabelTargets);
  const reader = new HTMLRewriter()
    .on('title', {
      element() { titles++; },
      text(chunk) { if (textPresent(chunk.text)) populated = true; },
    })
    .on('html', {element(el) {
      if (!rootSeen) { record('lang', 'html', languageStatus(el)); rootSeen = true; }
    }})
    .on('img', {element(el) { record('images', 'img', nameStatus(el, true)); }})
    .on('iframe', {element(el) { record('frames', 'iframe', nameStatus(el, false)); }})
    .on('label', {
      element(el) {
        const target = el.getAttribute('for');
        const label = {target, text:false, ambiguous:labelStack.length > 0, children:0};
        if (labelStack.length) labelStack.at(-1).ambiguous = true;
        if (target) {
          if (!explicitLabels.has(target)) explicitLabels.set(target, []);
          explicitLabels.get(target).push(label);
        }
        labelStack.push(label);
        el.onEndTag(() => { labelStack.pop(); });
      },
      text(chunk) { if (labelStack.length && textPresent(chunk.text)) labelStack.at(-1).text = true; },
    })
    .on('label select, label textarea, label button, label meter, label output, label progress', {element() {
      // A select option or textarea value must not be mistaken for a label.
      if (labelStack.length) labelStack.at(-1).ambiguous = true;
    }})
    .on('input, select, textarea', {element(el) {
      const type = get(el, 'type').toLowerCase();
      if (el.tagName === 'input' && type === 'hidden') return;
      const label = labelStack.at(-1);
      if (label && ++label.children > 1) label.ambiguous = true;
      if (el.tagName === 'input' && /^(submit|reset|button|image)$/.test(type)) return;
      fields.push({
        id:el.getAttribute('id'), tag:el.tagName, wrappingLabel:label?.target === null ? label : null,
        referenced:el.hasAttribute('aria-labelledby'),
        directName:!!get(el,'aria-label'), fallback:!!(get(el,'title') || get(el,'placeholder') || role(el)),
      });
    }})
    .on('label[for], [aria-labelledby], [aria-describedby]', {element(el) {
      const refs = [];
      if (el.tagName === 'label' && el.hasAttribute('for')) refs.push(el.getAttribute('for'));
      for (const attr of ['aria-labelledby','aria-describedby']) {
        if (el.hasAttribute(attr)) {
          for (const id of get(el,attr).split(/[\t\n\f\r ]+/)) refs.push(id);
        }
      }
      const duplicate = refs.some(id => ids.get(id) > 1);
      const resolved = refs.every(id => ids.get(id) === 1);
      record('referencedIds','idref',duplicate ? 'issue' : resolved && !partial ? 'pass' : 'review');
    }});
  await reader.transform(new Response(visible)).arrayBuffer();
  record('title','title',!titles || !populated ? (partial ? 'review' : 'issue') : titles > 1 ? 'review' : 'pass');
  if (!rootSeen) record('lang','html',partial ? 'review' : 'issue');
  for (const field of fields) record('formLabels',field.tag,controlStatus(field, explicitLabels, ids, allLabelTargets, partial));
  await inspectStructure(visible,record,partial);
  for (const check of checks) {
    const group = evidence.get(check.id);
    const status = ['issue', 'review', 'pass'].find(s => group.totals[s]);
    if (status) Object.assign(check, {status, count:group.totals[status], examples:status === 'pass' ? [] : group[status]});
  }
  return checks;
}

export async function scanAccessibilitySite(input, options = {}) {
  const {status, origin, html, partial} = await readScanHome(input, options);
  if (status !== 'ok') return {status, origin, partial:false, score:null, checks:[]};
  try {
    const checks = await inspect(html,partial);
    const graded = checks.filter(c => c.status === 'pass' || c.status === 'issue');
    const passed = graded.filter(c => c.status === 'pass').length;
    const score = partial || !graded.length ? null : Math.round(100 * passed / graded.length);
    return {status, origin, partial, score, checks, checkedAt:new Date().toISOString()};
  } catch {
    return {status, origin, partial:true, score:null, checkedAt:new Date().toISOString(), checks:emptyChecks().map(c => ({...c, status:'review'}))};
  }
}
