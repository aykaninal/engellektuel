const typeScale = [1,1.25,1.5,2];
let tagged = new Set();
let sizeFrame = 0;
let pointerY = innerHeight / 2;
function pageReadingArea() {
  const area = {left:0, right:innerWidth, bottom:innerHeight};
  if (!panel.open) return area;
  const rect = panel.getBoundingClientRect();
  if (!rect.width || !rect.height) return area;
  if (rect.width >= innerWidth - 2 && rect.top > 0) area.bottom = rect.top;
  else if (rect.left > innerWidth - rect.right) area.right = rect.left;
  else area.left = rect.right;
  return area;
}
const mediaMute = new Map();
const mediaPaused = new Set();
const nightQuery = window.matchMedia('(prefers-color-scheme: dark)');
if (nightQuery.addEventListener) nightQuery.addEventListener('change',() => { if (prefs.autoNight) apply(prefs); });
function measureFonts() {
  sizeFrame = 0;
  fontSheet.textContent = '';
  const old = tagged;
  tagged = new Set();
  if (!prefs.size) {
    for (const item of old) item.removeAttribute('data-ed-fs');
    return;
  }
  const candidates = new Set(document.body.querySelectorAll('button,input,select,textarea'));
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (node.nodeValue.trim() && parent && parent.namespaceURI === 'http://www.w3.org/1999/xhtml' &&
        !parent.closest('script,style,noscript,template,[data-ed-root]')) candidates.add(parent);
  }
  const values = new Map();
  for (const item of candidates) {
    const base = parseFloat(getComputedStyle(item).fontSize);
    if (!Number.isFinite(base) || base <= 0) continue;
    const token = String(Math.round(base * 100));
    values.set(token, (base * typeScale[prefs.size]).toFixed(2));
    item.setAttribute('data-ed-fs', token);
    tagged.add(item);
  }
  for (const item of old) if (!tagged.has(item)) item.removeAttribute('data-ed-fs');
  fontSheet.textContent = Array.from(values, ([token, px]) => 'html body [data-ed-fs="' + token + '"]{font-size:' + px + 'px!important}').join('\n');
}
function queueFonts() {
  if (!sizeFrame) sizeFrame = requestAnimationFrame(measureFonts);
}
function updateMedia(media) {
  if (prefs.mute) {
    if (!mediaMute.has(media)) mediaMute.set(media,media.muted);
    if (!media.muted) media.muted = true;
  }
  if (prefs.motion && media.tagName === 'VIDEO' && !media.paused) {
    mediaPaused.add(media);
    media.pause();
  }
}
function alignRulers(area = pageReadingArea()) {
  guide.hidden = !prefs.guide;
  mask.hidden = !prefs.mask;
  if (guide.hidden && mask.hidden) return;
  pointerY = Math.max(0,Math.min(area.bottom,pointerY));
  const y = Math.round(pointerY) + 'px';
  if (!guide.hidden) guide.style.top = y;
  if (!mask.hidden) mask.style.top = y;
}
// Bounded sRGB channel mixes move a color cue into a different channel.
// The rows sum to one, so neutral colors retain their intensity.
const colorMixes = [
  [1,0,0, 0,1,0, .50,0,.50], // Red contributes to blue.
  [1,0,0, 0,1,0, 0,.50,.50], // Green contributes to blue.
  [.50,0,.50, 0,1,0, 0,0,1]  // Blue contributes to red.
];
let colorDefinitions = null;
let colorFilterIds = [];
function colorFilterReference(mode) {
  if (!colorMixes[mode-1]) {
    if (colorDefinitions) colorDefinitions.remove();
    colorDefinitions = null;
    return '';
  }
  if (!colorDefinitions) {
    const svg = name => document.createElementNS('http://www.w3.org/2000/svg',name);
    colorDefinitions = svg('svg');
    colorDefinitions.setAttribute('data-ed-color-defs','');
    colorDefinitions.setAttribute('width','0');
    colorDefinitions.setAttribute('height','0');
    colorDefinitions.setAttribute('aria-hidden','true');
    colorDefinitions.setAttribute('focusable','false');
    const defs = svg('defs');
    colorDefinitions.appendChild(defs);
    colorFilterIds = colorMixes.map((mix,index) => {
      const filter = svg('filter');
      const matrix = svg('feColorMatrix');
      let id = 'engellektuel-color-'+(index+1);
      while (document.getElementById(id)) id += '-ed';
      filter.id = id;
      filter.setAttribute('color-interpolation-filters','sRGB');
      matrix.setAttribute('type','matrix');
      matrix.setAttribute('values',[
        ...mix.slice(0,3),0,0, ...mix.slice(3,6),0,0, ...mix.slice(6,9),0,0, 0,0,0,1,0
      ].join(' '));
      filter.appendChild(matrix);
      defs.appendChild(filter);
      return id;
    });
    document.body.appendChild(colorDefinitions);
  }
  return 'url("#'+colorFilterIds[mode-1]+'")';
}
const filterExclusions = '[data-ed-root],[data-eng-consent-ui],[data-ed-color-defs],script,style,link,template';
const filteredNodes = new Map();
let currentFilters = '';
function restoreNativeFilter(node, state) {
  if (node.style.getPropertyValue('filter') !== state.applied || node.style.getPropertyPriority('filter') !== 'important') return;
  if (state.inline) node.style.setProperty('filter',state.inline,state.priority);
  else node.style.removeProperty('filter');
  if (!state.hadStyle && !node.getAttribute('style')) node.removeAttribute('style');
}
function composePageFilter(node) {
  let state = filteredNodes.get(node);
  if (state) {
    state.observer.disconnect();
    restoreNativeFilter(node,state);
  } else {
    state = {observer:new MutationObserver(() => composePageFilter(node))};
    filteredNodes.set(node,state);
  }
  // Read the author's underlying cascade while our declaration is detached.
  // Keep the original inline declaration, including its priority, for reset.
  state.hadStyle = node.hasAttribute('style');
  state.inline = node.style.getPropertyValue('filter');
  state.priority = node.style.getPropertyPriority('filter');
  const nativeFilter = getComputedStyle(node).filter;
  const prefix = nativeFilter && nativeFilter !== 'none' ? nativeFilter+' ' : '';
  node.style.setProperty('filter',prefix+'var(--ed-filters)','important');
  state.applied = node.style.getPropertyValue('filter');
  state.observer.observe(node,{attributes:true,attributeFilter:['class','style']});
}
function stopPageFilter(node,state) {
  state.observer.disconnect();
  restoreNativeFilter(node,state);
  filteredNodes.delete(node);
}
function syncPageFilters(refresh) {
  if (!currentFilters) return;
  for (const [node,state] of filteredNodes) {
    if (node.parentElement !== document.body || node.matches(filterExclusions)) stopPageFilter(node,state);
  }
  for (const node of document.body.children) {
    if (node.style && !node.matches(filterExclusions) && (refresh || !filteredNodes.has(node))) composePageFilter(node);
  }
}
const filterObserver = new MutationObserver(records => syncPageFilters(records.some(record => record.type === 'attributes')));
const refreshPageFilters = () => syncPageFilters(true);
function applyPageFilters(filters) {
  if (filters === currentFilters) return;
  const wasOn = !!currentFilters;
  currentFilters = filters;
  root.toggleAttribute('data-ed-filters',!!filters);
  if (filters && !wasOn) {
    filterObserver.observe(document.body,{childList:true,attributes:true,attributeFilter:['class','style']});
    filterObserver.observe(root,{attributes:true,attributeFilter:['class']});
    window.addEventListener('resize',refreshPageFilters);
    syncPageFilters(false);
  } else if (!filters) {
    filterObserver.disconnect();
    window.removeEventListener('resize',refreshPageFilters);
    for (const [node,state] of filteredNodes) stopPageFilter(node,state);
  }
}
function apply(before) {
  const theme = prefs.contrast || (prefs.autoNight && nightQuery.matches ? 2 : 0);
  const background = customColorValues[prefs.backgroundColor];
  const lightBackground = prefs.backgroundColor === 2 || prefs.backgroundColor === 6;
  const backgroundInk = background ? customColorValues[lightBackground ? 1 : 2] : '';
  const filters = [colorFilterReference(prefs.colorFilter), prefs.mono && 'grayscale(1)', ['', 'saturate(.55)','saturate(1.45)'][prefs.saturation],
    ['', 'brightness(.85)','brightness(1.15)'][prefs.brightness], ['', 'contrast(1.15)','contrast(1.35)'][prefs.strength]].filter(Boolean).join(' ');
  const values = {
    '--ed-line-height': ['', '1.7','2','2.4'][prefs.line],
    '--ed-letter-space': ['','.035em','.075em','.12em'][prefs.spacing],
    '--ed-typeface': ['','Arial, Helvetica, sans-serif','Georgia, serif','monospace'][prefs.font],
    '--ed-text-align': ['','left','center','right'][prefs.align],
    '--ed-bg': ['', '#fff', '#151829'][theme],
    '--ed-fg': ['', '#101320', '#fafafe'][theme],
    '--ed-link': ['', '#27239d', '#ffdc81'][theme],
    '--ed-page-ink': customColorValues[prefs.textColor] || backgroundInk,
    '--ed-page-heading': customColorValues[prefs.headingColor],
    '--ed-page-bg': background,
    '--ed-filters': filters
  };
  for (const [name,val] of Object.entries(values)) {
    if (val) root.style.setProperty(name,val);
    else root.style.removeProperty(name);
  }
  for (const id of Object.keys(choices)) {
    const attr = 'data-ed-' + id;
    if (prefs[id]) root.setAttribute(attr, String(prefs[id]));
    else if (root.hasAttribute(attr)) root.removeAttribute(attr);
  }
  applyPageFilters(filters);
  if (theme) root.setAttribute('data-ed-contrast',String(theme));
  if (prefs.size !== before.size || (prefs.size && prefs.font !== before.font)) {
    if (sizeFrame) cancelAnimationFrame(sizeFrame);
    measureFonts();
  }
  if (!prefs.mute && mediaMute.size) {
    for (const [media,wasMuted] of mediaMute) media.muted = wasMuted;
    mediaMute.clear();
  }
  if (!prefs.motion && mediaPaused.size) {
    for (const media of mediaPaused) if (media.isConnected) {
      const p = media.play(); if (p && p.catch) p.catch(() => {});
    }
    mediaPaused.clear();
  }
  if ((prefs.mute && prefs.mute !== before.mute) || (prefs.motion && prefs.motion !== before.motion))
    document.querySelectorAll('video,audio').forEach(updateMedia);
  if (prefs.tooltip !== before.tooltip || prefs.magnify !== before.magnify) bubble.hidden = true;
  if ((prefs.guide || prefs.mask) && !(before.guide || before.mask)) {
    const area = pageReadingArea();
    if (pointerY >= area.bottom - 20) pointerY = area.bottom / 2;
  }
  alignRulers();
}
function showBubble(target,x,y,area) {
  if ((!prefs.magnify && !prefs.tooltip) || !(target instanceof Element)) {
    bubble.hidden = true;
    return;
  }
  let text = '';
  if (prefs.magnify) {
    const part = target.closest('p,li,label,h1,h2,h3,h4,h5,h6,button,a,summary,blockquote,td,figcaption,dt,dd,span,strong,em');
    if (part) text = part.innerText || part.getAttribute('aria-label') || '';
    else if (target.childElementCount === 0) text = target.textContent || '';
  }
  if (!text && prefs.tooltip) {
    const part = target.closest('[title],[aria-label],img[alt]');
    if (part) text = part.getAttribute('title') || part.getAttribute('aria-label') || part.getAttribute('alt') || '';
  }
  text = text.trim().replace(/\s+/g,' ');
  if (!text) { bubble.hidden = true; return; }
  bubble.classList.toggle('big', !!prefs.magnify);
  bubble.textContent = text.length > 180 ? text.slice(0,177) + '…' : text;
  bubble.style.maxWidth = Math.max(1,Math.min(400,area.right-area.left-12)) + 'px';
  bubble.hidden = false;
  const box = bubble.getBoundingClientRect();
  bubble.style.left = Math.max(area.left+6,Math.min(x+14,area.right-box.width-6)) + 'px';
  bubble.style.top = Math.max(6,Math.min(y+box.height+20 > area.bottom ? y-box.height-12 : y+16,area.bottom-box.height-6)) + 'px';
}
let pointerFrame = 0, latestPoint;
function trackPointer(event) {
  if (!(prefs.mask || prefs.guide || prefs.tooltip || prefs.magnify)) return;
  if (event.target === host) {
    latestPoint = null;
    bubble.hidden = true;
    return;
  }
  latestPoint = {target:event.target,x:event.clientX,y:event.clientY};
  if (pointerFrame) return;
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0;
    if (!latestPoint) return;
    const area = pageReadingArea();
    pointerY = latestPoint.y;
    alignRulers(area);
    showBubble(latestPoint.target,latestPoint.x,latestPoint.y,area);
  });
}
document.addEventListener('pointermove',trackPointer,{passive:true});
document.addEventListener('pointerdown',trackPointer,{passive:true});
document.addEventListener('pointerout', e => {
  if (!e.relatedTarget && e.pointerType !== 'touch') { latestPoint = null; bubble.hidden = true; }
});
document.addEventListener('pointercancel',() => { latestPoint = null; bubble.hidden = true; });
window.addEventListener('scroll',() => { latestPoint = null; bubble.hidden = true; },{passive:true});
function trackPageFocus(target) {
  if (!(prefs.mask || prefs.guide || prefs.tooltip || prefs.magnify)) return;
  latestPoint = null;
  if (target === host || !(target instanceof Element)) { bubble.hidden = true; return; }
  const box = target.getBoundingClientRect(), area = pageReadingArea();
  const visibleTop = Math.max(0,box.top), visibleBottom = Math.min(area.bottom,box.bottom);
  if (visibleBottom < visibleTop) { bubble.hidden = true; return; }
  pointerY = (visibleTop + visibleBottom) / 2;
  alignRulers(area);
  showBubble(target,box.left,pointerY,area);
}
document.addEventListener('focusin', e => trackPageFocus(e.target));
document.addEventListener('play', e => {
  if ((prefs.motion || prefs.mute) && e.target instanceof HTMLMediaElement) updateMedia(e.target);
},true);
document.addEventListener('volumechange',e => {
  if (prefs.mute && e.target instanceof HTMLMediaElement && !e.target.muted) updateMedia(e.target);
},true);
window.addEventListener('resize', () => { if (prefs.size) queueFonts(); alignRulers(); bubble.hidden = true; },{passive:true});
new MutationObserver(records => {
  if (!(prefs.size || prefs.mute || prefs.motion)) return;
  if (prefs.size) queueFonts();
  if (!(prefs.mute || prefs.motion)) return;
  for (const record of records) for (const added of record.addedNodes) {
    if (!(added instanceof Element)) continue;
    if (added.matches('video,audio')) updateMedia(added);
    added.querySelectorAll('video,audio').forEach(updateMedia);
  }
}).observe(document.body,{childList:true,characterData:true,subtree:true});
