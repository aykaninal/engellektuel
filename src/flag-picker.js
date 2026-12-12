/** Enhance a language select while keeping its value, options and change events authoritative. */
function attachEngFlagPicker(select, options = {}) {
  const ENG_FLAG_IMAGES = /* @flagImages */;
  const installed = Symbol.for('engellektuel.flagPicker.sync');
  if (select[installed]) return select[installed];
  if (!select.parentNode || !select.options.length) return () => {};

  const doc = select.ownerDocument;
  const nativeControl = select.closest('label, .language-control') || select;
  const wrapper = doc.createElement('span');
  wrapper.className = 'eng-flag-picker';
  const node = (tag, className, parent) => {
    const element = doc.createElement(tag);
    element.className = className;
    parent.appendChild(element);
    return element;
  };
  const trigger = node('button', 'eng-flag-trigger', wrapper);
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const flag = node('img', 'eng-flag-image', trigger);
  flag.alt = '';
  const arrow = node('span', 'eng-flag-caret', trigger);
  arrow.setAttribute('aria-hidden', 'true');

  const baseCode = value => String(value || '').toLowerCase().split(/[-_]/)[0];
  const activeOption = () => select.options[select.selectedIndex] || select.options[0];
  function syncTrigger() {
    const selected = activeOption();
    const effective = ENG_FLAG_IMAGES[baseCode(selected.value)] ? baseCode(selected.value) :
      baseCode(options.getLanguage?.() || doc.documentElement.lang);
    const chosen = Array.from(select.options).find(option => baseCode(option.value) === effective);
    const effectiveText = chosen?.label || selected.label;
    const label = options.getLabel?.() || select.getAttribute('aria-label') || 'Language';
    const description = [label, effectiveText];
    if (selected !== chosen && selected.label !== effectiveText) description.push(selected.label);
    trigger.setAttribute('aria-label', description.join(' · '));
    trigger.title = description.join(' · ');
    trigger.disabled = select.disabled;
    flag.dataset.flag = effective;
    flag.src = ENG_FLAG_IMAGES[effective] || ENG_FLAG_IMAGES.en;
    return {selected,label};
  }
  function install(sync) {
    select.addEventListener('change', sync);
    nativeControl.after(wrapper);
    nativeControl.hidden = true;
    nativeControl.classList.add('eng-flag-native');
    select.hidden = true;
    select[installed] = sync;
    sync();
    return sync;
  }
  if (options.sheet) {
    return install(attachLanguageSheet(select,trigger,options.sheet,ENG_FLAG_IMAGES,syncTrigger));
  }

  const menu = node('span', 'eng-flag-menu', wrapper);
  menu.id = 'eng-flag-menu-' + (doc.defaultView.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;
  trigger.setAttribute('aria-controls', menu.id);
  const usesPopover = typeof menu.showPopover === 'function';
  if (usesPopover) menu.setAttribute('popover', 'auto');
  let open = false;
  let rows = [];
  let typeBuffer = '';
  let typedAt = 0;

  function sync() {
    const {selected,label} = syncTrigger();
    menu.setAttribute('aria-label', label);
    if (open) {
      for (const row of rows) {
        row.button.setAttribute('aria-selected', String(row.option === selected));
        row.text.textContent = row.option.label;
      }
    }
  }

  function watchOutside(event) {
    if (!event.composedPath().includes(wrapper)) close(false);
  }
  function hideState(restore) {
    open = false;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', watchOutside, true);
    if (restore) trigger.focus({preventScroll:true});
  }
  function close(restore) {
    if (!open) return;
    if (usesPopover && menu.matches(':popover-open')) menu.hidePopover();
    hideState(restore);
  }
  function pick(option) {
    close(true);
    if (select.value === option.value) {
      options.onReselect?.(option);
      return;
    }
    select.value = option.value;
    select.dispatchEvent(new Event('input', {bubbles:true}));
    select.dispatchEvent(new Event('change', {bubbles:true}));
    sync();
  }
  function focusRow(row) {
    if (!row) return;
    row.button.focus({preventScroll:true});
    row.button.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  function show(last) {
    if (open) return;
    menu.replaceChildren();
    rows = [];
    for (const option of select.options) {
      if (option.hidden || option.disabled) continue;
      const button = node('button', 'eng-flag-option', menu);
      button.type = 'button';
      button.tabIndex = -1;
      button.setAttribute('role', 'option');
      const code = baseCode(option.value);
      if (Object.hasOwn(ENG_FLAG_IMAGES, code)) {
        const icon = node('img', 'eng-flag-image', button);
        icon.alt = ''; icon.dataset.flag = code; icon.src = ENG_FLAG_IMAGES[code];
      } else {
        const marker = node('span', 'eng-flag-auto', button);
        marker.setAttribute('aria-hidden', 'true');
        marker.textContent = '↻';
      }
      const text = node('bdi', 'eng-flag-name', button);
      if (option.lang || ENG_FLAG_IMAGES[code]) text.lang = option.lang || code;
      rows.push({option, button, text});
      button.addEventListener('click', () => pick(option));
    }
    open = true;
    sync();
    menu.hidden = false;
    if (usesPopover) menu.showPopover();
    trigger.setAttribute('aria-expanded', 'true');
    doc.addEventListener('pointerdown', watchOutside, true);
    typeBuffer = '';
    focusRow(last ? rows[rows.length - 1] : rows.find(row => row.option === activeOption()) || rows[0]);
  }
  trigger.addEventListener('click', () => open ? close(true) : show(false));
  trigger.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'End' || event.key === 'ArrowUp');
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault(); event.stopPropagation(); close(true); return;
    }
    if (event.key === 'Tab') { close(true); return; }
    const index = rows.findIndex(row => row.button === event.target);
    if (index < 0) return;
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = rows.length - 1;
    else if (event.key === 'ArrowDown') next = (index + 1) % rows.length;
    else if (event.key === 'ArrowUp') next = (index + rows.length - 1) % rows.length;
    else if (event.key.length === 1 && event.key !== ' ' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const now = Date.now();
      typeBuffer = (now - typedAt > 650 ? '' : typeBuffer) + event.key.toLocaleLowerCase();
      typedAt = now;
      for (let step = 1; step <= rows.length; step++) {
        const candidate = (index + step) % rows.length;
        if (rows[candidate].option.label.toLocaleLowerCase().startsWith(typeBuffer)) { next = candidate; break; }
      }
    }
    if (next !== undefined) { event.preventDefault(); event.stopPropagation(); focusRow(rows[next]); }
  });
  menu.addEventListener('toggle', event => {
    if (event.newState === 'closed' && open && !menu.matches(':popover-open')) hideState(false);
  });
  wrapper.addEventListener('focusout', event => {
    if (open && event.relatedTarget && !wrapper.contains(event.relatedTarget)) close(false);
  });
  return install(sync);
}

// This view stays within the widget's modal. Other callers keep the compact flag list.
function attachLanguageSheet(select, trigger, view, flags, syncTrigger) {
  const {panel,sheet,title,hint,closeButton,choices,background} = view;
  trigger.removeAttribute('aria-haspopup');
  trigger.setAttribute('aria-controls',sheet.id);
  const rows = [];
  let parentScroll = 0;
  for (const option of select.options) {
    if (option.hidden || option.disabled) continue;
    const button = document.createElement('button');
    button.className = 'language-choice';
    button.type = 'button';
    button.dataset.value = option.value;
    let marker;
    if (Object.hasOwn(flags,option.value)) {
      marker = document.createElement('img');
      marker.className = 'eng-flag-image';
      marker.alt = '';
      marker.dataset.flag = option.value;
      marker.src = flags[option.value];
    } else {
      marker = document.createElement('span');
      marker.className = 'language-auto';
      marker.setAttribute('aria-hidden','true');
      marker.textContent = '↻';
    }
    const name = document.createElement('bdi');
    name.className = 'eng-flag-name';
    if (option.lang) name.lang = option.lang;
    const dot = document.createElement('span');
    dot.className = 'language-choice-dot';
    dot.setAttribute('aria-hidden','true');
    button.append(marker,name,dot);
    choices.append(button);
    rows.push({button,option,name,dot});
    button.addEventListener('click',() => {
      closeSheet(true);
      if (select.value === option.value) return;
      select.value = option.value;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
  }
  function sync() {
    const {selected} = syncTrigger();
    title.textContent = view.titleText();
    hint.textContent = view.hintText();
    closeButton.setAttribute('aria-label',view.closeText());
    rows.forEach(({button,option,name,dot}) => {
      name.textContent = option.label;
      button.setAttribute('aria-pressed',String(option === selected));
      dot.hidden = option !== selected;
    });
  }
  function openSheet() {
    if (!sheet.hidden) return;
    parentScroll = panel.scrollTop;
    background.forEach(item => { item.hidden = true; });
    sheet.hidden = false;
    panel.scrollTop = 0;
    panel.setAttribute('aria-labelledby',title.id);
    panel.removeAttribute('aria-describedby');
    trigger.setAttribute('aria-expanded','true');
    sync();
    const active = rows.find(row => row.option.selected) || rows[0];
    const target = active?.button || closeButton;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function closeSheet(restore) {
    if (sheet.hidden) return false;
    sheet.hidden = true;
    background.forEach(item => { item.hidden = false; });
    panel.setAttribute('aria-labelledby',view.panelTitle.id);
    panel.setAttribute('aria-describedby',view.panelHint.id);
    trigger.setAttribute('aria-expanded','false');
    panel.scrollTop = parentScroll;
    if (restore) trigger.focus({preventScroll:true});
    return true;
  }
  trigger.addEventListener('click',openSheet);
  trigger.addEventListener('keydown',event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openSheet();
    }
  });
  closeButton.addEventListener('click',() => closeSheet(true));
  sheet.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeSheet(true);
      return;
    }
    const index = rows.findIndex(row => row.button === event.target);
    if (index < 0) return;
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % rows.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + rows.length) % rows.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = rows.length - 1;
    else return;
    event.preventDefault();
    rows[next].button.focus();
  });
  sync.closeSheet = closeSheet;
  return sync;
}
