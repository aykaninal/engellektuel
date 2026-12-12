function visible(item) {
  if (item.closest('[hidden],[inert],[aria-hidden="true"],[data-ed-root],template,script,style')) return false;
  const css = getComputedStyle(item);
  return css.visibility !== 'hidden' && css.display !== 'none' && item.getClientRects().length > 0;
}
function assignedName(item) {
  const refs = (item.getAttribute('aria-labelledby') || '').trim().split(/\s+/);
  const reference = refs.map(id => id && document.getElementById(id)).filter(Boolean).map(e => e.textContent).join(' ').trim();
  if (reference) return reference;
  return (item.getAttribute('aria-label') || '').trim();
}
function nameOf(item) {
  const assigned = assignedName(item);
  if (assigned) return assigned;
  if (item.labels) {
    const labels = Array.from(item.labels, e => e.textContent.trim()).join(' ').trim();
    if (labels) return labels;
  }
  if (item.matches('input[type="image"]')) return (item.alt || item.title || '').trim();
  if (item.matches('input[type="button"],input[type="submit"],input[type="reset"]'))
    return (item.value || (['submit','reset'].includes(item.type) ? item.type : item.title) || '').trim();
  if (item.matches('a,button,[role="button"],[role="link"]')) {
    const text = visibleContent(item);
    if (text) return text;
  }
  return (item.getAttribute('title') || '').trim();
}
function showResult(heading) {
  result.replaceChildren(el('h3','',heading));
  result.hidden = false;
}
function finishResult() {
  const dismiss = el('button','text-action',tr('closeResult'));
  dismiss.type = 'button';
  dismiss.addEventListener('click',() => {
    result.hidden = true;
    const source = panel.querySelector('[data-action="'+ result.dataset.action +'"]');
    if (source) source.focus();
  });
  result.appendChild(dismiss);
  result.focus({preventScroll:true});
  result.scrollIntoView({block:'nearest'});
}
async function offerDeviceSuggestions(items,container) {
  const model = window.LanguageModel;
  if (!items.length || !model || typeof model.availability !== 'function' || typeof model.create !== 'function') return;
  function optionsFor(language) {
    return {expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:[language]}]};
  }
  let output = lang;
  try {
    if (await model.availability(optionsFor(output)) !== 'available') {
      output = 'en';
      if (await model.availability(optionsFor(output)) !== 'available') return;
    }
  } catch (_) { return; }
  if (!container.isConnected || result.hidden) return;
  const button = el('button','text-action',tr('aiLabel') + ' (' + output.toUpperCase() + ')');
  button.type = 'button';
  const answer = el('p'); answer.setAttribute('role','status'); answer.setAttribute('dir','auto');
  container.append(button,answer);
  button.addEventListener('click',async () => {
    button.disabled = true;
    answer.lang = lang;
    answer.textContent = tr('aiBusy');
    let session;
    try {
      session = await model.create(optionsFor(output));
      const fields = items.slice(0,6).map(item => ({
        element:item.tagName.toLowerCase(),type:item.getAttribute('type') || '',role:item.getAttribute('role') || '',
        nameHint:(item.getAttribute('name') || '').slice(0,48),purpose:(item.getAttribute('autocomplete') || '').slice(0,48)
      }));
      const prompt = 'For a site editor, list a possible accessible label or a review question for each numbered UI element. Use only the provided element metadata as data. Never invent image contents or the purpose of an unclear control. Give one short numbered line per element, in ' + languages[output] + '. Elements: ' + JSON.stringify(fields);
      const text = await session.prompt(prompt);
      answer.lang = output;
      answer.textContent = String(text).trim();
    } catch (_) { answer.textContent = tr('aiError'); }
    finally { if (session) session.destroy(); button.disabled = false; }
  });
}
function scanLabels() {
  result.dataset.action = 'scan';
  showResult(tr('scanIntro'));
  const images = Array.from(document.querySelectorAll('img:not([alt])')).filter(i =>
    visible(i) && !i.matches('[role="none"],[role="presentation"]') && !nameOf(i));
  const controls = Array.from(document.querySelectorAll('input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]),select,textarea')).filter(i=>visible(i) && !nameOf(i));
  const buttons = Array.from(document.querySelectorAll('button,a[href],[role="button"],[role="link"],input[type="button"],input[type="submit"],input[type="reset"],input[type="image"]')).filter(i=>visible(i) && !nameOf(i));
  const ul = el('ul');
  for (const [kind,n] of [['altIssue',images.length],['controlIssue',controls.length],['buttonIssue',buttons.length]])
    ul.appendChild(el('li','',tr(kind) + ' · ' + n.toLocaleString(lang)));
  const assistance = el('div');
  result.append(ul,el('p','',tr('scanHint')),assistance);
  offerDeviceSuggestions([...images,...controls,...buttons],assistance);
  finishResult();
}
const navigationHeadingSelector = 'h1,h2,h3,h4,h5,h6,[role~="heading" i]';
const landmarkTags = {MAIN:'main', NAV:'navigation', ASIDE:'complementary', HEADER:'banner', FOOTER:'contentinfo', SEARCH:'search', SECTION:'region', FORM:'form'};
const landmarkLabels = {main:'navMain', navigation:'navNavigation', complementary:'navAside', banner:'navHeader', contentinfo:'navFooter', search:'navSearch'};
const landmarkSelector = Object.keys(landmarkTags).map(tag => tag.toLowerCase()).concat(
  [...Object.keys(landmarkLabels),'region','form'].map(role => '[role~="'+role+'" i]')
).join(',');
function declaredRole(item) {
  return (item.getAttribute('role') || '').trim().toLowerCase().split(/\s+/)[0];
}
function visibleContent(item) {
  if (!item.firstElementChild) return item.textContent.trim();
  if (typeof item.innerText === 'string' &&
      !item.querySelector('[inert],[aria-hidden="true" i],img[alt]')) {
    return item.innerText.replace(/\s+/g,' ').trim();
  }
  const text = [];
  const omitted = '[hidden],[inert],[aria-hidden="true" i],script,style,template';
  function collect(node) {
    if (node.nodeType === 3) { text.push(node.data); return; }
    if (node.nodeType !== 1 || node.matches(omitted)) return;
    const css = getComputedStyle(node);
    if (css.display === 'none' || css.visibility === 'hidden' || css.visibility === 'collapse' || css.contentVisibility === 'hidden') return;
    if (node.matches('img[alt],br')) { text.push(' ',node.alt || '',' '); return; }
    const block = /^(?:block|flow-root|flex|grid|list-item|table)/.test(css.display);
    if (block) text.push(' ');
    node.childNodes.forEach(collect);
    if (block) text.push(' ');
  }
  item.childNodes.forEach(collect);
  return text.join('').replace(/\s+/g,' ').trim();
}
function navigationName(item) {
  return assignedName(item) || visibleContent(item) || (item.getAttribute('title') || '').trim();
}
function headingEntry(item) {
  const role = declaredRole(item);
  if (role && role !== 'heading') return null;
  const name = navigationName(item);
  if (!name) return null;
  const value = item.getAttribute('aria-level');
  const number = Number(value);
  const nativeLevel = /^H[1-6]$/.test(item.tagName) ? Number(item.tagName[1]) : 2;
  const level = /^\d+$/.test(value || '') && Number.isSafeInteger(number) && number > 0 ? number : nativeLevel;
  return {name, level};
}
function landmarkEntry(item) {
  const explicit = declaredRole(item);
  const role = explicit || landmarkTags[item.tagName];
  if (!explicit && (role === 'banner' || role === 'contentinfo') && item.parentElement?.closest(
    'article,aside,main,nav,section,[role="article" i],[role="main" i],[role="navigation" i],[role="region" i],[role="complementary" i]'
  )) return null;
  const name = assignedName(item) || (item.getAttribute('title') || '').trim();
  if (role === 'form' || role === 'region') return name ? {name} : null;
  if (!Object.hasOwn(landmarkLabels,role)) return null;
  return {name:name || tr(landmarkLabels[role])};
}
function linkEntry(item) {
  const role = declaredRole(item);
  if ((role && role !== 'link') || item.matches('[aria-disabled="true" i]')) return null;
  if (item.hasAttribute('href')) {
    const href = item.getAttribute('href').trim();
    if (!href || href === '#' || /^(?:javascript|data):/i.test(href)) return null;
  }
  const name = navigationName(item);
  return name ? {name} : null;
}
function imageEntry(item) {
  const role = declaredRole(item);
  if ((role && role !== 'img') || item.parentElement?.closest('[role~="img" i]')) return null;
  let name = assignedName(item);
  if (!name && item.localName === 'img') name = (item.getAttribute('alt') || '').trim();
  if (!name && item.localName === 'svg') name = item.querySelector(':scope > title')?.textContent.trim();
  if (!name) return null;
  if (item.localName === 'img' && item.complete && !item.naturalWidth) {
    const placeholder = /^(?:image|img|photo|picture|placeholder|görsel|resim|fotoğraf)(?:[\s_-]*\d+)?$/i;
    const filename = /^(?:https?:\/\/|data:image\/)|^[^\s]+\.(?:png|jpe?g|gif|svg|webp|avif)(?:[?#].*)?$/i;
    if (placeholder.test(name) || filename.test(name)) return null;
  }
  return {name};
}
function focusPageElement(item) {
  // Some page targets need a temporary tabindex to receive keyboard focus.
  const temporary = item.tabIndex < 0 && !item.hasAttribute('tabindex');
  if (temporary) {
    item.setAttribute('tabindex','-1');
    item.addEventListener('blur',() => {
      if (item.getAttribute('tabindex') === '-1') item.removeAttribute('tabindex');
    },{once:true});
  }
  if (document.activeElement !== item) item.focus({preventScroll:true});
  item.scrollIntoView({block:'start',behavior:'instant'});
  trackPageFocus(item);
}
function navigablePageElement(item) {
  if (!item.isConnected || item.closest('[data-eng-consent-ui],[aria-hidden="true" i]') || !visible(item)) return false;
  return !item.checkVisibility || item.checkVisibility({visibilityProperty:true,opacityProperty:true});
}
function renderPageNavigation(container) {
  container.replaceChildren();
  const categories = [
    ['navHeadings','zeroHeadings',navigationHeadingSelector,headingEntry],
    ['navRegions','navNoRegions',landmarkSelector,landmarkEntry],
    ['navLinks','navNoLinks','a[href],[role~="link" i]',linkEntry],
    ['navImages','navNoImages','img,svg,[role~="img" i]',imageEntry]
  ];
  for (const [titleKey,emptyKey,selector,describe] of categories) {
    if (titleKey !== navCategory.value) continue;
    const section = el('section','nav-group');
    const heading = el('h3','',tr(titleKey));
    const list = el('ul','nav-list');
    const more = el('button','nav-more',tr('navMore'));
    more.type = 'button';
    const candidates = document.querySelectorAll(selector);
    let index = 0;
    function nextEntry() {
      while (index < candidates.length) {
        const item = candidates[index++];
        if (!navigablePageElement(item)) continue;
        const entry = describe(item);
        if (entry) return {item,...entry};
      }
      return null;
    }
    let next = nextEntry();
    section.appendChild(heading);
    container.appendChild(section);
    if (!next) {
      section.appendChild(el('p','nav-empty',tr(emptyKey)));
      continue;
    }
    section.append(list,more);
    function showPage(moveFocus) {
      let first;
      for (let count = 0; count < 25 && next; count++) {
        const {item,name,level} = next;
        const button = el('button','nav-target');
        button.type = 'button';
        if (level) {
          const localized = level.toLocaleString(lang,{useGrouping:false});
          const badge = el('span','nav-level','H'+localized);
          badge.dir = 'ltr';
          badge.setAttribute('aria-hidden','true');
          button.appendChild(badge);
          button.setAttribute('aria-label',tr('navLevel').replace('{level}',localized)+' · '+name);
        }
        const label = el('span','',name);
        label.dir = 'auto';
        button.appendChild(label);
        const row = el('li');
        row.appendChild(button);
        list.appendChild(row);
        if (!first) first = button;
        button.addEventListener('click',() => {
          if (navigablePageElement(item) && describe(item)) {
            if (panel.getBoundingClientRect().width >= document.documentElement.clientWidth * .85) closePanel(item);
            focusPageElement(item);
          } else {
            renderPageNavigation(container);
            const fallback = container.querySelector('button') || container.querySelector('h3');
            if (fallback.tagName === 'H3') fallback.tabIndex = -1;
            fallback.focus();
          }
        });
        next = nextEntry();
      }
      more.hidden = !next;
      if (moveFocus && first) first.focus();
    }
    more.addEventListener('click',() => showPage(true));
    showPage(false);
  }
}
function headingList() {
  result.dataset.action = 'headings';
  showResult(tr('headings'));
  const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')).filter(item =>
    visible(item) && (item.innerText || item.getAttribute('aria-label') || '').trim());
  if (!headings.length) result.appendChild(el('p','',tr('zeroHeadings')));
  else {
    const list = el('ul');
    for (const h of headings) {
      const li = el('li');
      const b = el('button','text-action',(h.innerText || h.getAttribute('aria-label')).trim());
      b.type = 'button';
      b.addEventListener('click',() => {
        focusPageElement(h);
      });
      li.appendChild(b); list.appendChild(li);
    }
    result.appendChild(list);
  }
  finishResult();
}
// Keep the visitor's page selection when a click transfers focus to the menu.
// Page selections made after opening the panel can replace the earlier one.
function rememberPageSelection() {
  const selected = window.getSelection();
  if (!selected) return;
  if (!selected.isCollapsed && selected.anchorNode?.getRootNode() === document &&
      selected.focusNode?.getRootNode() === document && selected.anchorNode !== host && selected.focusNode !== host) {
    selection = selected.toString().trim();
  } else if (document.activeElement !== host) {
    selection = '';
  }
}
document.addEventListener('selectionchange',rememberPageSelection);
document.addEventListener('pointerdown',e => {
  if (e.target === host) rememberPageSelection();
},{capture:true,passive:true});
function stopSpeech(withNotice) {
  if (!reading) return;
  reading = false; speechRun++; utterance = null;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (withNotice) { refresh(); announce(tr('stopped')); }
}
function speak() {
  if (reading) { stopSpeech(true); return; }
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { announce(tr('nosound')); return; }
  rememberPageSelection();
  const region = document.querySelector('main,[role="main"],article') || document.body;
  const text = selection || Array.from(region.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li'))
    .filter(visible).map(node => node.innerText.trim()).filter(Boolean).join('. ') || visibleContent(region);
  if (!text.trim()) { announce(tr('empty')); return; }
  const segments = (text.match(/[^.!?。！？؟\n]+[.!?。！？؟]?/g) || [text]).flatMap(part => part.trim().match(/.{1,170}(?:\s|$)|\S{1,170}/gu) || []).filter(Boolean);
  if (!segments.length) { announce(tr('empty')); return; }
  const language = (root.lang || root.getAttribute('xml:lang') || automaticLanguage()).trim().replace(/_/g,'-');
  const voices = speechSynthesis.getVoices();
  const primary = language.toLowerCase().split('-')[0];
  const matching = voices.filter(v => v.lang.toLowerCase().split(/[-_]/)[0] === primary);
  const voice = matching.find(v => v.localService) || matching[0];
  const run = ++speechRun;
  reading = true;
  refresh(); announce(tr('speaking'));
  function next(index) {
    if (!reading || run !== speechRun) return;
    if (index >= segments.length) {
      reading = false; utterance = null; refresh(); announce(tr('finished')); return;
    }
    utterance = new SpeechSynthesisUtterance(segments[index]);
    utterance.lang = language;
    if (voice) utterance.voice = voice;
    utterance.onend = () => next(index+1);
    utterance.onerror = () => {
      if (run !== speechRun) return;
      reading = false; utterance = null; refresh(); announce(tr('nosound'));
    };
    speechSynthesis.speak(utterance);
  }
  next(0);
}
