const buttons = {};
const profileButtons = [];
const colorControls = {};
const customColorIds = ['textColor','headingColor','backgroundColor'];
const colorLuminances = customColorValues.map(hex => {
  if (!hex) return null;
  const [red,green,blue] = [1,3,5].map(offset => {
    const channel = parseInt(hex.slice(offset,offset + 2),16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * red + .7152 * green + .0722 * blue;
});
function refreshColorHint() {
  const hint = groups.querySelector('.color-contrast-hint');
  const background = colorLuminances[prefs.backgroundColor];
  const lowContrast = background !== null && [prefs.textColor,prefs.headingColor].some(index => {
    if (!index) return false;
    const foreground = colorLuminances[index];
    return (Math.max(foreground,background) + .05) / (Math.min(foreground,background) + .05) < 4.5;
  });
  const text = lowContrast ? tr('customColorHint') : '';
  if (hint.textContent !== text) hint.textContent = text;
}
function refresh() {
  refreshStatus();
  panel.toggleAttribute('data-follow-page',Boolean(prefs.guide || prefs.mask || prefs.magnify));
  for (const [id,b] of Object.entries(buttons)) {
    if (b.tagName === 'SELECT') {
      b.value = String(prefs[id]);
      if (customColorIds.includes(id)) b.parentElement.style.setProperty('--ed-swatch',customColorValues[prefs[id]] || 'transparent');
      continue;
    }
    const action = !choices[id];
    const label = action ? tr(id === 'speech' && reading ? 'stop' : id) : choice(id)[0];
    b.querySelector('b').textContent = label;
    if (!action) {
      const caption = value(id);
      b.querySelector('small').textContent = caption;
      b.setAttribute('aria-label',label + ', ' + caption);
      if (b.classList.contains('stepper')) {
        const down = b.querySelector('[data-step="down"]'), up = b.querySelector('[data-step="up"]');
        const focused = shadow.activeElement;
        down.disabled = prefs[id] === 0;
        up.disabled = prefs[id] === maxValue(id);
        if (panel.open && focused === down && down.disabled) up.focus({preventScroll:true});
        else if (panel.open && focused === up && up.disabled) down.focus({preventScroll:true});
      }
      b.dataset.on = String(!!prefs[id]);
      if (maxValue(id) === 1) b.setAttribute('aria-pressed',String(!!prefs[id]));
    } else if (id === 'speech') {
      b.dataset.on = String(reading);
      b.setAttribute('aria-pressed',String(reading));
    }
  }
  const contrastSummary = groups.querySelector('#ed-contrast-group > summary');
  contrastSummary.dataset.on = String(Boolean(prefs.contrast || prefs.strength));
  contrastSummary.querySelector('small').textContent = [value('contrast'),value('strength')].join(' · ');
  refreshColorHint();
  for (const {toggle,group,radios} of Object.values(colorControls)) {
    setPresetState(toggle,colorProfile.enabled);
    if (!colorProfile.enabled && group.contains(shadow.activeElement)) toggle.focus({preventScroll:true});
    group.hidden = !colorProfile.enabled;
    group.disabled = !colorProfile.enabled;
    for (const radio of radios) radio.checked = Number(radio.value) === prefs.colorFilter;
  }
  profileButtons.forEach((button,index) => {
    if (button) button.setAttribute('aria-checked',String(activeProfile?.index === index));
  });
  const index = activeProfile?.index;
  const activeButton = profileButtons[index];
  profileDetail.hidden = !activeButton;
  profileSettings.hidden = !activeButton;
  if (activeButton) {
    profileSettingsTitle.textContent = messages[lang].profiles[index];
    const rows = Object.keys(profiles[index].values).map(id => {
      const row = el('li');
      row.append(el('span','',choice(id)[0]),el('strong','',value(id)));
      return row;
    });
    profileSettingsList.replaceChildren(...rows);
    profileDetailTitle.textContent = messages[lang].profiles[index];
    profileDetailText.textContent = messages[lang].profileHelp[index];
    navigationShortcut.hidden = !profiles[index].navigate;
  }
  const night = groups.querySelector('[data-night]');
  if (night) setPresetState(night,!!prefs.autoNight);
}
function setPresetState(button, enabled) {
  button.setAttribute('aria-checked',String(enabled));
  const purpose = button.querySelector('.preset-purpose');
  const hint = button.querySelector('.preset-description');
  hint.hidden = !enabled;
  button.setAttribute('aria-describedby',enabled ? purpose.id + ' ' + hint.id : purpose.id);
}
function presetButton(glyph, name, purposeText, description, suffix) {
  const button = iconButton('preset',glyph);
  const label = el('span','preset-copy');
  const heading = el('strong','',name);
  const purpose = el('span','preset-purpose',purposeText);
  const hint = el('small','preset-description',description);
  heading.id = 'ed-preset-name-' + suffix;
  purpose.id = 'ed-preset-purpose-' + suffix;
  hint.id = 'ed-preset-hint-' + suffix;
  label.append(heading,purpose,hint);
  button.setAttribute('role','switch');
  button.setAttribute('aria-labelledby',heading.id);
  const state = el('span','preset-state');
  state.setAttribute('aria-hidden','true');
  const track = el('span','switch');
  const thumb = el('span','switch-thumb');
  thumb.innerHTML = icon('power');
  thumb.firstElementChild.classList.add('power-icon');
  track.append(thumb);
  state.append(track);
  button.append(label,state);
  return button;
}
function profileButton(index, suffix) {
  const words = messages[lang];
  return presetButton(profiles[index].icon,words.profiles[index],words.profilePurpose[index],words.profileHelp[index],suffix);
}
function addColorProfile(parent,location) {
  const toggle = profileButton(colorProfileIndex,'color-' + location);
  toggle.dataset.colorProfile = location;
  const group = el('fieldset','color-filter');
  group.id = 'ed-color-filter-' + location;
  toggle.setAttribute('aria-controls',group.id);
  toggle.addEventListener('click',() => toggleColorProfile());
  const legend = el('legend','color-filter-label',choice('colorFilter')[0]);
  const hint = el('p','color-filter-hint',tr('colorFilterHint'));
  hint.id = group.id + '-hint';
  group.setAttribute('aria-describedby',location === 'settings' ? hint.id + ' ed-tool-help-colorFilter' : hint.id);
  const options = el('div','color-filter-options');
  const radios = [];
  for (const [index,name] of choice('colorFilter').slice(2).entries()) {
    const label = el('label','color-filter-option');
    const radio = el('input');
    radio.type = 'radio';
    radio.name = group.id;
    radio.value = String(index + 1);
    radio.dataset.colorFilter = location;
    radio.addEventListener('change',() => {
      if (colorProfile.enabled && radio.checked) setPreference('colorFilter',Number(radio.value));
    });
    label.append(radio,el('span','',name));
    options.append(label);
    radios.push(radio);
  }
  group.append(legend,hint,options);
  parent.append(toggle,group);
  colorControls[location] = {toggle,group,radios};
  return toggle;
}
function colorFocusTarget(location,preferred) {
  const control = colorControls[location];
  if (!control) return null;
  if (!colorProfile.enabled || preferred === 'switch') return control.toggle;
  return control.radios.find(radio => radio.value === preferred) || control.radios.find(radio => radio.checked) || control.radios[0];
}
function stepButton(id, delta, valueId) {
  const down = delta < 0;
  const button = el('button','',down ? '−' : '+');
  button.type = 'button';
  button.dataset.step = down ? 'down' : 'up';
  button.setAttribute('aria-label',choice(id)[0] + ' · ' + tr(down ? 'decrease' : 'increase'));
  button.setAttribute('aria-describedby',valueId + ' ed-tool-help-' + id);
  button.addEventListener('click',() => setPreference(id,prefs[id] + delta));
  return button;
}
function addCustomColors(section) {
  const details = el('details','custom-colors');
  details.id = 'ed-custom-colors';
  details.append(el('summary','',tr('customColors')));
  for (const id of customColorIds) {
    const row = el('div','color-choice');
    const label = el('label','',choice(id)[0]);
    const picker = el('div','color-picker');
    const swatch = el('span','color-swatch');
    swatch.setAttribute('aria-hidden','true');
    const select = el('select');
    select.id = 'ed-color-' + id;
    select.dataset.tool = id;
    select.setAttribute('aria-describedby','ed-tool-help-' + id);
    label.htmlFor = select.id;
    for (const [index,name] of choice(id).slice(1).entries()) select.add(new Option(name,String(index)));
    select.addEventListener('change',() => setPreference(id,Number(select.value)));
    buttons[id] = select;
    picker.append(swatch,select);
    row.append(label,picker);
    details.append(row);
  }
  const hint = el('p','color-contrast-hint');
  hint.setAttribute('role','status');
  details.append(hint);
  section.append(details);
}
function addContrast(grid) {
  const details = el('details','contrast-group');
  details.id = 'ed-contrast-group';
  const summary = el('summary','tile');
  summary.innerHTML = icon('contrast');
  summary.append(el('b','',choice('contrast')[0]),el('small'));
  details.append(summary);
  for (const id of ['contrast','strength']) {
    const label = el('label','contrast-choice',id === 'contrast' ? tr('contrastTheme') : choice(id)[0]);
    const select = el('select');
    select.dataset.tool = id;
    select.setAttribute('aria-describedby','ed-tool-help-' + id);
    for (const [index,name] of choice(id).slice(1).entries()) select.add(new Option(name,String(index)));
    select.addEventListener('change',() => setPreference(id,Number(select.value)));
    label.append(select);
    details.append(label);
    buttons[id] = select;
  }
  grid.append(details);
}
function addGroup(titleKey, ids, parent = groups) {
  const section = el('section','group');
  section.dataset.group = titleKey;
  const grid = el('div','grid');
  const heading = el('h3','',tr(titleKey));
  heading.id = 'ed-group-' + titleKey;
  section.append(heading,grid);
  for (const id of ids) {
    if (id === 'contrast') { addContrast(grid); continue; }
    const stepped = ['size','line','spacing'].includes(id);
    const control = stepped ? el('div','tile stepper') : iconButton('tile',id);
    if (stepped) {
      control.setAttribute('role','group');
      control.innerHTML = icon(id);
    }
    control.append(el('b'));
    control.setAttribute('aria-describedby','ed-tool-help-' + id);
    if (choices[id]) {
      control.dataset.tool = id;
      if (stepped) {
        const steps = el('div','step-controls');
        const current = el('small','step-value');
        current.id = 'ed-value-' + id;
        steps.append(stepButton(id,-1,current.id),current,stepButton(id,1,current.id));
        control.append(steps);
      } else {
        control.append(el('small'));
        control.addEventListener('click',() => cycle(id));
      }
    } else {
      control.dataset.action = id;
      control.addEventListener('click',id === 'scan' ? scanLabels : speak);
    }
    buttons[id] = control;
    grid.append(control);
  }
  if (titleKey === 'colors') {
    addCustomColors(section);
    addColorProfile(section,'settings');
  }
  const guide = el('details','tool-guide');
  guide.id = 'ed-guide-' + titleKey;
  const summary = el('summary');
  const caption = el('span','',tr('toolsGuide'));
  caption.id = guide.id + '-caption';
  summary.append(caption);
  summary.setAttribute('aria-labelledby',heading.id + ' ' + caption.id);
  const list = el('dl');
  const guideIds = titleKey === 'colors' ? [...ids,'strength',...customColorIds,'colorFilter'] : ids;
  for (const id of guideIds) {
    const term = el('dt','',choices[id] ? choice(id)[0] : tr(id));
    const definition = el('dd','',messages[lang].toolHelp[id]);
    definition.id = 'ed-tool-help-' + id;
    list.append(term,definition);
  }
  guide.append(summary,list);
  section.append(guide);
  parent.append(section);
}
// Keep the navigator current on pages that replace content after opening. A visitor
// working through the list keeps their place until focus leaves it.
let navigationTimer;
let navigationDirty = false;
function refreshChangedNavigation() {
  if (!navigationDirty || pageNavigation.contains(shadow.activeElement)) return;
  navigationDirty = false;
  renderPageNavigation(pageNavigation);
}
const navigationObserver = new MutationObserver(() => {
  navigationDirty = true;
  if (!navigationTimer) navigationTimer = setTimeout(() => {
    navigationTimer = undefined;
    refreshChangedNavigation();
  },150);
});
pageNavigation.addEventListener('focusout',() => queueMicrotask(refreshChangedNavigation));
function watchPageNavigation(enabled) {
  navigationObserver.disconnect();
  clearTimeout(navigationTimer);
  navigationTimer = undefined;
  navigationDirty = false;
  if (enabled) navigationObserver.observe(document.body,{
    childList:true,subtree:true,characterData:true,attributes:true,
    attributeFilter:['href','aria-label','aria-labelledby','aria-level','aria-hidden','aria-disabled','aria-expanded','role','alt','title','id','hidden','inert','open','class','style']
  });
}
let selectedTab = profileTab;
function selectTab(next, focus = false) {
  selectedTab = next;
  for (const item of menuTabs) {
    const selected = item === next;
    item.tab.tabIndex = selected ? 0 : -1;
    item.tab.setAttribute('aria-selected',String(selected));
    item.view.hidden = !selected;
  }
  watchPageNavigation(next === navigationTab && panel.open);
  if (next === navigationTab) renderPageNavigation(pageNavigation);
  if (focus) next.tab.focus({preventScroll:true});
  scroll.scrollTop = panel.scrollTop = 0;
}
menuTabs.forEach((item,index) => {
  item.tab.addEventListener('click',() => selectTab(item));
  item.tab.addEventListener('keydown',event => {
    const forward = panel.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const backward = panel.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = menuTabs.length - 1;
    else if (event.key === forward) next = (index + 1) % menuTabs.length;
    else if (event.key === backward) next = (index + menuTabs.length - 1) % menuTabs.length;
    else return;
    event.preventDefault();
    selectTab(menuTabs[next],true);
  });
});
selectTab(profileTab);
navCategory.addEventListener('change',() => renderPageNavigation(pageNavigation));

const profileDetailTitle = el('strong');
const profileDetailText = el('p');
const navigationShortcut = el('button','profile-navigation');
navigationShortcut.type = 'button';
navigationShortcut.addEventListener('click',() => {
  selectTab(navigationTab,true);
});
profileDetail.append(profileDetailTitle,profileDetailText,navigationShortcut);

function quickProfileButton(index) {
  const button = iconButton('profile-card',profiles[index].icon);
  const label = el('strong','',messages[lang].profiles[index]);
  label.id = 'ed-profile-name-' + index;
  const purpose = el('span','profile-purpose',messages[lang].profilePurpose[index]);
  purpose.id = 'ed-profile-purpose-' + index;
  button.setAttribute('role','switch');
  button.setAttribute('aria-labelledby',label.id);
  button.setAttribute('aria-describedby',purpose.id);
  const copy = el('span','profile-card-copy');
  copy.append(label,purpose);
  button.append(copy);
  button.addEventListener('click',() => chooseProfile(index));
  return button;
}

function renderHelp() {
  helpTitle.textContent = tr('keyboardHelp');
  helpList.replaceChildren();
  for (const [keys,description] of [
    ['Alt + U','helpToggle'],['Esc','helpClose'],['Tab / Shift + Tab','helpNext'],['← / → · Home / End','helpTabs'],['Enter / Space','helpSections']
  ]) {
    const term = el('dt');
    const keycap = el('kbd','',keys);
    keycap.dir = 'ltr';
    term.append(keycap);
    helpList.append(term,el('dd','',tr(description)));
  }
}
function addLink(raw, keyName) {
  if (!raw) return;
  try {
    const url = new URL(raw,document.baseURI);
    if (!['http:','https:'].includes(url.protocol)) return;
    const a = el('a','',tr(keyName)); a.href = url.href;
    a.addEventListener('click',() => closePanel());
    foot.appendChild(a);
  } catch (_) {}
}
function render() {
  const focused = shadow.activeElement;
  const tool = focused?.closest('[data-tool],[data-action]');
  const toolName = tool?.dataset.tool || tool?.dataset.action;
  const step = focused?.dataset.step;
  const filterLocation = focused?.dataset.colorFilter || focused?.dataset.colorProfile;
  const filterControl = focused?.dataset.colorProfile ? 'switch' : focused?.value;
  const withinNav = focused && pageNavigation.contains(focused);
  const profileIndex = profileButtons.indexOf(focused);
  const focusedNight = focused?.hasAttribute('data-night');
  const focusedGuide = focused?.matches('summary') ? focused.parentElement.id : '';
  const openGuides = Array.from(scroll.querySelectorAll('.group details[open]'),guide => guide.id);
  host.lang = panel.lang = lang;
  host.dir = panel.dir = ['ar', 'fa'].includes(lang) ? 'rtl' : 'ltr';
  title.textContent = tr('panelHeading');
  menuGuideLink.href = 'https://engellektuel.com/?eng_guide=' + lang;
  menuGuideLink.hreflang = lang;
  menuGuideCaption.textContent = tr('guideLink');
  menuGuideLink.title = tr('opensInNewTab');
  menuGuideLink.setAttribute('aria-label',tr('guideLink') + ' (' + tr('opensInNewTab') + ')');
  creditLabel.textContent = tr('poweredBy');
  launcher.setAttribute('aria-label',tr('launch')); launcher.title = tr('launch') + ' (Alt + U)';
  launcher.setAttribute('aria-expanded',String(panel.open));
  closeButton.setAttribute('aria-label',tr('close'));
  languageSelect.setAttribute('aria-label',tr('language'));
  languageSelect.title = tr('language') + ' · ' + languages[lang];
  automaticOption.textContent = tr('automatic');
  languageSelect.value = selectedLanguage();
  if (syncLanguageFlag) syncLanguageFlag();
  profileTab.tab.textContent = tr('tabProfiles');
  settingsTab.tab.textContent = tr('tabSettings');
  navigationTab.tab.textContent = navigationShortcut.textContent = tr('tabNavigate');
  navHint.textContent = tr('navigationHint');
  navLabel.textContent = tr('navigationCategory');
  const category = navCategory.value || 'navHeadings';
  navCategory.replaceChildren(...['navHeadings','navRegions','navLinks','navImages'].map(key => new Option(tr(key),key)));
  navCategory.value = category;
  profileTitle.textContent = tr('quickProfilesTitle');
  profileIntro.textContent = tr('quickProfilesHint');
  renderHelp();
  profileOptions.replaceChildren();
  profileButtons.length = 0;
  for (const [index,profile] of profiles.entries()) {
    const button = profile.colorFilter ? null : quickProfileButton(index);
    profileButtons.push(button);
    if (button) profileOptions.append(button);
  }
  groups.replaceChildren();
  addGroup('type',['size','font','line','align','spacing','magnify','headingHighlight']);
  addGroup('colors',['contrast','mono','saturation','brightness']);
  const night = presetButton('autoNight',choice('autoNight')[0],tr('nightPurpose'),tr('nightHint'),'night');
  night.setAttribute('data-night','');
  night.addEventListener('click',() => cycle('autoNight'));
  groups.querySelector('[data-group="colors"]').append(night);
  addGroup('read',['guide','motion','reader','mask','speech','mute','images','focus','hoverHighlight','links','cursor','targets','tooltip']);
  addGroup('tools',['scan']);
  for (const id of openGuides) { const detail = shadow.getElementById(id); if (detail) detail.open = true; }
  reset.innerHTML = icon('reset');
  reset.appendChild(el('span','',tr('reset')));
  foot.replaceChildren();
  addLink(config.feedback,'feedback'); addLink(config.statement,'statement');
  result.hidden = true;
  if (selectedTab === navigationTab) renderPageNavigation(pageNavigation);
  refresh();
  if (panel.open && focused && (!focused.isConnected || result.contains(focused))) {
    const control = buttons[toolName];
    const stepControl = step && control?.querySelector('[data-step="' + step + '"]:not(:disabled)');
    const guideSummary = focusedGuide && shadow.getElementById(focusedGuide)?.querySelector('summary');
    const replacement = guideSummary || colorFocusTarget(filterLocation,filterControl) || stepControl || (control?.classList.contains('stepper') ? control.querySelector('button:not(:disabled)') : control)
      || profileButtons[profileIndex] || (focusedNight && night) || (withinNav && navCategory) || title;
    replacement.focus({preventScroll:true});
  }
}
function openPanel(target) {
  if (!panel.open) {
    rememberPageSelection();
    previousFocus = document.activeElement === host ? launcher : document.activeElement;
    if (typeof panel.show === 'function') panel.show();
    else panel.setAttribute('open','');
    launcher.hidden = true;
    selectTab(profileTab);
    scroll.scrollTop = panel.scrollTop = 0;
    launcher.setAttribute('aria-expanded','true'); bubble.hidden = true; toast.hidden = true;
    alignRulers();
    title.focus({preventScroll:true});
  }
  if (target === 'settings') {
    syncLanguageFlag?.closeSheet?.(false);
    selectTab(settingsTab,true);
  } else if (target === 'color') {
    syncLanguageFlag?.closeSheet?.(false);
    selectTab(settingsTab);
    const control = colorFocusTarget('settings');
    control.focus({preventScroll:true});
    control.scrollIntoView({block:'nearest',inline:'nearest'});
  }
}
function closePanel(nextFocus) {
  if (!panel.open) return;
  const pageFocus = document.activeElement;
  watchPageNavigation(false);
  syncLanguageFlag?.closeSheet?.(false);
  launcher.hidden = false;
  if (typeof panel.close === 'function') panel.close(); else panel.removeAttribute('open');
  launcher.setAttribute('aria-expanded','false');
  alignRulers();
  const destination = nextFocus instanceof HTMLElement ? nextFocus :
    pageFocus && pageFocus !== host && pageFocus !== document.body ? pageFocus : previousFocus;
  if (destination && destination.isConnected && destination !== document.body) destination.focus({preventScroll:true});
  else launcher.focus({preventScroll:true});
}
launcher.addEventListener('click',openPanel);
closeButton.addEventListener('click',() => closePanel());
reset.addEventListener('click',clearAll);
languageSelect.addEventListener('change',() => {
  visitorLanguage = languageSelect.value;
  lang = effectiveLanguage();
  store(); render(); notifyChange();
});
function followPage() {
  const next = effectiveLanguage();
  if (lang === next) return;
  lang = next;
  render(); notifyChange();
}
new MutationObserver(followPage).observe(root, {attributes:true, attributeFilter:['lang','xml:lang']});
window.addEventListener('languagechange',followPage);
panel.addEventListener('cancel',e => {
  e.preventDefault();
  if (!syncLanguageFlag?.closeSheet?.(true)) closePanel();
});
panel.addEventListener('keydown',event => {
  if (event.defaultPrevented || event.key !== 'Escape') return;
  event.preventDefault();
  event.stopPropagation();
  closePanel();
});
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && panel.open && !e.defaultPrevented && !e.isComposing &&
      !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    const path = e.composedPath();
    const pageControl = 'dialog[open], [popover], [aria-modal="true"], [role="menu"], [role="listbox"], [aria-expanded="true"], select, input[type="search"]';
    if (path.includes(host) || path.some(node => node instanceof Element && node.matches(pageControl))) return;
    if ([':modal', ':popover-open'].some(selector =>
      window.CSS?.supports('selector(' + selector + ')') && document.querySelector(selector))) return;
    // A page handler registered after this widget may still consume the same key.
    setTimeout(() => {
      if (panel.open && !e.defaultPrevented && !e.cancelBubble) closePanel();
    },0);
    return;
  }
  const menuKey = e.code === 'KeyU' || e.key.toLowerCase() === 'u';
  if (e.defaultPrevented || !e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.repeat && menuKey)) return;
  if (menuKey) { e.preventDefault(); if (panel.open) closePanel(); else openPanel(); }
  else if ((prefs.mask || prefs.guide) && ['ArrowDown','ArrowUp'].includes(e.key)) {
    const target = e.composedPath()[0];
    if (target instanceof Element && (target.isContentEditable || target.closest('input,select,textarea,[role="combobox"],[aria-haspopup="listbox"]'))) return;
    e.preventDefault(); pointerY += e.key === 'ArrowDown' ? 24 : -24; alignRulers();
  }
});
window.addEventListener('storage',e => {
  if (e.key !== key && e.key !== null) return;
  const incoming = readSaved(), before = prefs;
  prefs = clean(incoming.prefs);
  colorProfile = restoreColorProfile(incoming,prefs);
  activeProfile = readProfile(incoming);
  visitorLanguage = savedLanguage(incoming);
  lang = effectiveLanguage();
  apply(before); render();
  notifyChange();
});
