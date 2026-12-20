/* Engellektuel 1.12.5 · __CONTACT_NAME__ */
(function () {
  'use strict';
  const script = document.currentScript;
  const config = script ? Object.assign({}, script.dataset) : {};
  const nonce = script && script.nonce;
  const key = 'erisim-dugmesi.v1';
  /*! flag-icons 7.5.0
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
/** Enhance a language select while keeping its value, options and change events authoritative. */
function attachEngFlagPicker(select, options = {}) {
  const ENG_FLAG_IMAGES = {"es":"data:image/svg+xml;base64,__MEDIA_03d7e834a81cd7ae44af0e1b5e358bbf8378e88e08b1ddc6af5231a011bcb6af__","tr":"data:image/png;base64,__MEDIA_2ed71ef26d0726ec4160fcb1e65f49de132908cb712bd4d6c26b1fe2dae5243f__","en":"data:image/png;base64,__MEDIA_1831c423a3df463b195894cf152a19590ef0ea9316b332351232d6d02f1d074d__","de":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX/zAD/AAAAAAF05iypAAAAHUlEQVR42mNcxYAOmBhGhSgUYgwdDQnqC40CWgAATA0BRtmSiz8AAAAASUVORK5CYII=","fr":"data:image/png;base64,__MEDIA_bb1bc06c66cac8526d812a55be0c5ff9b6a1a420f6341457595257981fc3161e__","ru":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX///8AOabVKx69XQKiAAAAHUlEQVR42mNgGAXUB4yhGEJMDKNCFAqxjIYqDYQAuu0A9PdgTNAAAAAASUVORK5CYII=","az":"data:image/png;base64,__MEDIA_5b9c99f036b6289dab271849a22f36497e55ea01985b00e23439ed6c655fafa8__","tk":"data:image/png;base64,__MEDIA_135ad099bd692c6b081b08e5f7a22a0a01e4f82561611b8f102b59b0d80040b7__","el":"data:image/png;base64,__MEDIA_11fd38a89d5f014f21fd0aafae8d24cfc0b0adea747839fb45755d6af6d82564__","zh":"data:image/png;base64,__MEDIA_8910fce3f9cbf24aa2a655b270b8995ba956bb8217e8772f49b1a91bd3897753__","ar":"data:image/png;base64,__MEDIA_b743d0a15645b1c70f1d1f97a32287e4f7bbe7e0339dd331eaf31f4fabe60ca6__","fa":"data:image/png;base64,__MEDIA_e31f8f710c86776a0f8539ff9752473f8668c34fec3b947ce80d7f35bc218ff4__"};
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

  const palette = { iris: '#104fbd', teal: '#16665e', ink: '#25324e', berry: '#913859' };
const customColorValues = ['', '#172138', '#ffffff', '#204da0', '#713c93', '#126358', '#fff1cb'];
const icons = {
  person: '<circle cx="12" cy="4.4" r="2"/><path d="M3 8.5c6.2 2.2 11.8 2.2 18 0M12 10v5m0-1-5 7m5-7 5 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  power: '<path d="M12 2.5v9m5-6.5a8.5 8.5 0 1 1-10 0"/>',
  angle: '<path d="m6 9 6 6 6-6"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/>',
  size: '<path d="m3 19 6-15 6 15m-9.8-5h7.6M16 11h6m-3 0v8"/>',
  line: '<path d="M9 5h12M9 12h9M9 19h12M4 5v14m-2-12 2-2 2 2m-4 10 2 2 2-2"/>',
  spacing: '<path d="m3.5 13 4-9 4 9m-6.8-3h5.6M14 4l3.5 9L21 4M3 19h18m-16-2-2 2 2 2m14-4 2 2-2 2"/>',
  font: '<path d="M3 18 9 4l6 14m-9.8-5h7.6M1.8 18h3.4m8.2 0h3.4M16 9h6m-3 0v9"/>',
  align: '<path d="M3 5h18M3 10h11M3 15h18M3 20h12"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>',
  cursor: '<path d="m6 2 13 12-6.8.9 3.1 6.3-3.1 1.2L9.1 16 5 20Z"/>',
  images: '<path d="M4 8v11a1 1 0 0 0 1 1h14M8 4h11a1 1 0 0 1 1 1v11M4 17l4-4 4 4M3 3l18 18"/><circle cx="15" cy="8" r="1.3"/>',
  motion: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9v6m4-6v6"/>',
  tooltip: '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6l-4 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h6"/>',
  magnify: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5.5 5.5M7.5 10h5M10 7.5v5"/>',
  guide: '<path d="M5 4h14M3 12h18M5 20h14"/><rect x="3" y="9" width="18" height="6" rx="1"/>',
  mask: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  links: '<path d="m9.5 14.5 5-5M8 15l-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m2 10a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 0 0-5-5l-1 1" transform="translate(0 -1)"/>',
  focus: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="3"/>',
  hoverHighlight: '<path d="M3 8V3h5m5 0h5v5M3 13v5h5m2-8 10 4-4 1-2 5Z"/>',
  headingHighlight: '<path d="M6 5v11m8-11v11M6 10h8M3 20h18"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
  speech: '<path d="M3 9h4l5-4v14l-5-4H3Zm13-.7a6 6 0 0 1 0 7.4m3-10a10 10 0 0 1 0 12.6"/>',
  headings: '<path d="M4 4v10m7-10v10M4 9h7m5-3h5m-5 4h4M4 19h17"/>',
  scan: '<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M7 8h10m-5 0v8m-3 0h6"/>',
  check: '<path d="m4 12 5.5 5.5L20 7"/>',
  book: '<path d="M3 5c3.2-1 6.3-.5 9 1.6C14.7 4.5 17.8 4 21 5v13c-3.2-1-6.3-.5-9 1.6C9.3 17.5 6.2 17 3 18Zm9 1.6v13"/>',
  lens: '<circle cx="11" cy="10" r="6"/><path d="m15.5 14.5 5 6"/>',
  keys: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 13h.1M10 15h6"/>',
  reader: '<path d="M4 4h6c1 0 2 1 2 2 0-1 1-2 2-2h6v14h-6c-1 0-2 1-2 2 0-1-1-2-2-2H4Zm8 3v12"/>',
  targets: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="12" r="3"/>',
  mono: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18m3-16v14m3-11v8"/>',
  saturation: '<path d="M12 2S5 11 5 15a7 7 0 0 0 14 0c0-4-7-13-7-13Z"/><path d="M12 18c2 0 3-1 3-3"/>',
  brightness: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  strength: '<circle cx="12" cy="12" r="9"/><path d="M6 12h4m5-2v4m-2-2h4"/>',
  autoNight: '<path d="M19.8 15.6A8.5 8.5 0 0 1 8.4 4.2a8.6 8.6 0 1 0 11.4 11.4Z"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}
const ui9={"tr": ["Erişilebilirlik menüsü", "Profil seçimi", "Tekli ayarlar", "Menüyü büyüt", "Menüyü sola taşı", "Menüyü sağa taşı", "Menüyü küçült", "Etkin ayar sayısı", "İleri yaş desteği", "Yazıyı ve dokunma alanlarını büyütür."], "en": ["Accessibility menu", "Choose a profile", "Individual settings", "Enlarge menu", "Move menu to the left", "Move menu to the right", "Reduce menu size", "Active settings", "Support for older adults", "Enlarges text and touch targets."], "de": ["Menü für Barrierefreiheit", "Profil auswählen", "Einzeleinstellungen", "Menü vergrößern", "Menü nach links verschieben", "Menü nach rechts verschieben", "Menü verkleinern", "Aktive Einstellungen", "Unterstützung im Alter", "Vergrößert Text und Tippflächen."], "fr": ["Menu d’accessibilité", "Choisir un profil", "Réglages individuels", "Agrandir le menu", "Déplacer le menu à gauche", "Déplacer le menu à droite", "Réduire le menu", "Réglages actifs", "Aide aux seniors", "Agrandit le texte et les zones tactiles."], "es": ["Menú de accesibilidad", "Elegir perfil", "Ajustes individuales", "Ampliar el menú", "Mover el menú a la izquierda", "Mover el menú a la derecha", "Reducir el menú", "Ajustes activos", "Apoyo para personas mayores", "Amplía el texto y las zonas táctiles."], "ru": ["Меню специальных возможностей", "Выбор профиля", "Отдельные настройки", "Увеличить меню", "Переместить меню влево", "Переместить меню вправо", "Уменьшить меню", "Активные настройки", "Помощь пожилым людям", "Увеличивает текст и области нажатия."], "az": ["Əlçatanlıq menyusu", "Profil seçimi", "Fərdi ayarlar", "Menyunu böyüt", "Menyunu sola keçir", "Menyunu sağa keçir", "Menyunu kiçilt", "Aktiv ayarların sayı", "Yaşlılar üçün dəstək", "Mətni və toxunma sahələrini böyüdür."], "tk": ["Elýeterlilik menýusy", "Profil saýla", "Aýratyn sazlamalar", "Menýuny ulalt", "Menýuny çepe geçir", "Menýuny saga geçir", "Menýuny kiçelt", "Işjeň sazlamalar", "Ýaşulular üçin goldaw", "Teksti we basylýan ýerleri ulaldýar."], "el": ["Μενού προσβασιμότητας", "Επιλογή προφίλ", "Επιμέρους ρυθμίσεις", "Μεγέθυνση μενού", "Μετακίνηση του μενού αριστερά", "Μετακίνηση του μενού δεξιά", "Σμίκρυνση μενού", "Ενεργές ρυθμίσεις", "Υποστήριξη ηλικιωμένων", "Μεγεθύνει το κείμενο και τις περιοχές αφής."], "ar": ["قائمة تسهيلات الاستخدام", "اختيار ملف شخصي", "إعدادات فردية", "تكبير القائمة", "نقل القائمة إلى اليسار", "نقل القائمة إلى اليمين", "تصغير القائمة", "عدد الإعدادات النشطة", "دعم كبار السن", "يكبّر النص ومناطق اللمس."], "fa": ["منوی دسترس‌پذیری", "انتخاب نمایه", "تنظیمات جداگانه", "بزرگ کردن منو", "انتقال منو به چپ", "انتقال منو به راست", "کوچک کردن منو", "تعداد تنظیمات فعال", "پشتیبانی از سالمندان", "متن و ناحیه‌های لمس را بزرگ می‌کند."], "zh": ["无障碍菜单", "选择配置", "单项设置", "放大菜单", "将菜单移至左侧", "将菜单移至右侧", "缩小菜单", "已启用的设置", "老年人辅助", "放大文字和触控区域。"]};
const profiles = [
  {id:'reading', icon:'book', values:{font:1,line:1,reader:1,tooltip:1,motion:1}},
  {id:'low-vision', icon:'lens', values:{size:2,contrast:2,cursor:1}},
  {id:'focus', icon:'focus', values:{motion:1,mask:1,mute:1}},
  {id:'high-visibility', icon:'contrast', values:{contrast:1,headingHighlight:1,links:1}},
  {id:'reduced-motion', icon:'motion', values:{motion:1}, legacyControls:['images','saturation']},
  {id:'keyboard', icon:'keys', values:{focus:1,links:1}, navigate:true, legacyControls:['reader']},
  {id:'motor', icon:'targets', values:{targets:1,cursor:1,focus:1}},
  {id:'dyslexia', icon:'font', values:{font:1,spacing:2,line:1}, legacyControls:['align']},
  {id:'color-filter', icon:'contrast', values:{links:1,focus:1}, colorFilter:true},
  {id:'senior',icon:'person',values:{size:1,targets:1,line:1}}
];

// Unmatched older combinations continue to work as individual settings.
const legacyProfileIds = [null,'reduced-motion','low-vision','reading','keyboard','dyslexia',null,'motor','focus',null];
const colorProfileIndex = profiles.findIndex(profile => profile.colorFilter);
const colorProfileAids = profiles[colorProfileIndex].values;

const languages = {
  tr: 'Türkçe', en: 'English', ru: 'Русский', de: 'Deutsch', fr: 'Français', el: 'Ελληνικά',
  az: 'Azərbaycanca', tk: 'Türkmençe', ar: 'العربية', fa: 'فارسی', zh: '简体中文', es: 'Español'
};
const messages = {"es":{"choices": {"size": ["Tamaño del texto", "Normal", "125%", "150%", "200%"], "line": ["Interlineado", "Normal", "1,7×", "2×", "2,4×"], "spacing": ["Espacio entre letras", "Normal", "Pequeño", "Medio", "Amplio"], "font": ["Tipo de letra", "Del sitio", "Sin remates", "Con remates", "Monoespaciada"], "align": ["Alineación", "Del sitio", "Izquierda", "Centro", "Derecha"], "contrast": ["Contraste", "Del sitio", "Claro", "Oscuro"], "cursor": ["Puntero", "Del sitio", "Grande oscuro", "Grande blanco"], "images": ["Ocultar imágenes"], "motion": ["Pausar movimiento"], "tooltip": ["Ayuda emergente"], "magnify": ["Lupa de texto"], "guide": ["Guía de lectura"], "mask": ["Máscara de lectura"], "links": ["Resaltar enlaces"], "focus": ["Foco del teclado"], "mute": ["Silenciar contenido"], "targets": ["Ampliar controles"], "reader": ["Modo de lectura"], "colorFilter": ["Filtro para daltonismo", "Desactivado", "Protanopia (rojo)", "Deuteranopia (verde)", "Tritanopia (azul y amarillo)"], "mono": ["Escala de grises"], "saturation": ["Saturación", "Normal", "Baja", "Alta"], "brightness": ["Brillo", "Normal", "Bajo", "Alto"], "strength": ["Nivel de contraste", "Normal", "Moderado", "Fuerte"], "autoNight": ["Modo nocturno automático"], "headingHighlight": ["Resaltar encabezados"], "hoverHighlight": ["Resaltar al pasar el puntero"], "textColor": ["Color del texto", "Color del sitio", "Tinta oscura", "Blanco", "Azul", "Morado", "Verde oscuro", "Crema"], "headingColor": ["Color de los títulos", "Color del sitio", "Tinta oscura", "Blanco", "Azul", "Morado", "Verde oscuro", "Crema"], "backgroundColor": ["Color de fondo", "Color del sitio", "Tinta oscura", "Blanco", "Azul", "Morado", "Verde oscuro", "Crema"]}, "copy": {"quickProfilesHint": "Elige un perfil y ajusta las opciones en Ajustes.", "quickProfilesTitle": "Perfiles rápidos", "tabHelp": "Ayuda", "tabQuickProfiles": "Ajustes rápidos", "quick": "Ajustes rápidos", "contrastSettings": "Contraste", "contrastTheme": "Tema de fondo", "helpSections": "Expandir o contraer una sección", "panelHeading": "Ajustes de accesibilidad", "colorFilterHint": "Elige un filtro para cambiar los colores de la página.", "languageTitle": "Elige el idioma del menú", "languageHint": "Puedes cambiar el idioma automático aquí.", "languageBack": "Cerrar la selección de idioma", "tabProfiles": "Perfiles", "tabSettings": "Ajustes", "tabNavigate": "Navegador de página", "profileIntro": "Elige un perfil y personaliza los ajustes.", "keyboardHelp": "Atajos de teclado", "helpToggle": "Abrir o cerrar el menú", "helpClose": "Cerrar el menú", "helpNext": "Ir a la opción siguiente o anterior", "helpTabs": "Cambia de pestaña con las flechas. Inicio y Fin llevan a la primera y la última.", "navHeadings": "Encabezados", "navRegions": "Secciones", "navLinks": "Enlaces", "navLevel": "Encabezado de nivel {level}", "navNoRegions": "No se encontraron secciones.", "navNoLinks": "No se encontraron enlaces con nombre.", "navMore": "Ver más", "navMain": "Contenido principal", "navHeader": "Cabecera", "navFooter": "Pie de página", "navNavigation": "Menú de navegación", "navAside": "Contenido relacionado", "navSearch": "Buscar", "decrease": "Disminuir", "increase": "Aumentar", "title": "Menú de accesibilidad", "launch": "Abrir el menú de accesibilidad", "close": "Cerrar menú", "profiles": "Perfiles predefinidos", "type": "Texto y contenido", "read": "Lectura y navegación", "tools": "Herramientas de página", "colors": "Colores", "nightHint": "Usa un fondo oscuro cuando el dispositivo está en modo oscuro. Tu elección manual tiene prioridad.", "reset": "Restablecer ajustes", "refreshed": "Ajustes restablecidos.", "off": "Desactivado", "on": "Activado", "default": "Vista predeterminada", "active": "Ajustes activos: {count}", "language": "Idioma del menú", "headings": "Ir a un encabezado", "scan": "Revisar etiquetas", "speech": "Leer en voz alta", "stop": "Detener lectura", "empty": "No hay texto para leer.", "nosound": "Se necesita una voz disponible en el navegador.", "speaking": "Lectura iniciada.", "finished": "Lectura terminada.", "stopped": "Lectura detenida.", "zeroHeadings": "No hay encabezados visibles.", "scanIntro": "Revisión básica de nombres y etiquetas", "altIssue": "Imágenes sin atributo alt", "controlIssue": "Campos sin nombre detectado", "buttonIssue": "Botones o enlaces sin nombre detectado", "scanHint": "Revisa los resultados manualmente.", "closeResult": "Cerrar resultados", "statement": "Información de accesibilidad", "feedback": "Enviar comentarios", "guideLink": "Guía de uso", "opensInNewTab": "Se abre en otra pestaña", "poweredBy": "Con tecnología de Engellektuel.com", "presetOff": "Perfil desactivado.", "readHint": "Toca una línea, mueve el puntero o pulsa Alt y las flechas arriba o abajo.", "bubbleHint": "Toca el texto, pasa el puntero o usa el teclado para enfocar un elemento.", "automatic": "Idioma automático", "aiLabel": "Sugerencias de etiquetas con IA local", "aiBusy": "Generando sugerencias…", "aiError": "El modelo local no pudo generar sugerencias.", "toolsGuide": "¿Para qué sirven estos ajustes?", "nightPurpose": "Seguir el tema del dispositivo", "customColors": "Colores personalizados", "customColorHint": "El color elegido se parece al fondo. Prueba un tono más claro u oscuro.", "navImages": "Imágenes con descripción", "navNoImages": "No hay imágenes con descripción.", "navigationCategory": "¿Qué buscas?", "navigationHint": "Elige un elemento para ir a él."}, "toolHelp": {"size": "Aumenta el tamaño de las letras.", "font": "Cambia la fuente.", "line": "Separa las líneas.", "align": "Cambia la alineación.", "spacing": "Separa las letras.", "magnify": "Amplía el texto señalado.", "contrast": "Elige un fondo claro u oscuro.", "strength": "Aumenta el contraste.", "mono": "Elimina los colores.", "saturation": "Ajusta la intensidad de los colores.", "brightness": "Aclara u oscurece la página.", "colorFilter": "Elige un filtro de color.", "reader": "Simplifica la lectura.", "guide": "Marca la línea actual.", "mask": "Atenúa el resto de la página.", "speech": "Lee en voz alta.", "mute": "Silencia audio y vídeo.", "motion": "Pausa animaciones y vídeos.", "images": "Oculta las imágenes.", "focus": "Marca el elemento seleccionado con el teclado.", "links": "Destaca los enlaces.", "cursor": "Amplía el puntero.", "targets": "Amplía las zonas pulsables.", "tooltip": "Muestra pistas sobre los elementos.", "scan": "Busca etiquetas que faltan.", "headingHighlight": "Destaca los títulos.", "hoverHighlight": "Marca el elemento bajo el puntero.", "textColor": "Cambia el color del texto.", "headingColor": "Cambia el color de los títulos.", "backgroundColor": "Cambia el fondo."}, "profilePurpose": ["Facilita la lectura de textos largos", "Texto grande y fondo oscuro", "Destaca la línea actual", "Destaca títulos y enlaces", "Pausa animaciones y vídeos", "Marca el foco del teclado", "Amplía el puntero y los controles", "Aumenta el espaciado", "Ayuda a distinguir colores"], "profiles": ["Lectura fácil", "Apoyo para baja visión", "Concentración", "Alto contraste", "Reducir movimiento", "Navegación con teclado", "Facilitar los clics", "Apoyo para la dislexia", "Apoyo para el daltonismo"], "profileHelp": ["Cambia la fuente, el interlineado y el diseño de lectura.", "Amplía el texto y el puntero y aplica un fondo oscuro.", "Aplica una máscara de lectura, pausa el movimiento y silencia el sonido.", "Aumenta el contraste y resalta títulos y enlaces.", "Pausa las animaciones y los vídeos.", "Resalta los enlaces y el foco del teclado.", "Amplía los controles y el puntero y resalta el foco.", "Cambia la fuente y separa letras y líneas.", "Selecciona un filtro de color en los ajustes."]},"tr":{"choices":{"size":["Metin boyutu","Standart","%125","%150","%200"],"line":["Satır aralığı","Standart","1,7 kat","2 kat","2,4 kat"],"spacing":["Harf aralığı","Standart","Hafif","Orta","Geniş"],"font":["Okunaklı yazı tipi","Site yazısı","Sade","Serif","Eş aralıklı"],"align":["Metin hizası","Site düzeni","Sola","Ortaya","Sağa"],"contrast":["Kontrast","Site renkleri","Açık zemin","Koyu zemin"],"cursor":["Büyük imleç","Site imleci","Büyük koyu imleç","Büyük beyaz imleç"],"images":["Resimleri gizle"],"motion":["Animasyonları durdur"],"tooltip":["İpuçları"],"magnify":["Metin büyütücü"],"guide":["Okuma rehberi"],"mask":["Okuma maskesi"],"links":["Bağlantıları vurgula"],"focus":["Odağı vurgula"],"mute":["Sessize al"],"targets":["Tıklama alanını büyüt"],"reader":["Okuma modu"],"colorFilter":["Renk körlüğü filtresi","Kapalı","Protanopi (kırmızı)","Döteranopi (yeşil)","Tritanopi (mavi-sarı)"],"mono":["Monokrom (gri tonlar)"],"saturation":["Renk doygunluğu","Standart","Az","Canlı"],"brightness":["Parlaklık","Standart","Loş","Parlak"],"strength":["Kontrast düzeyi","Standart","Hafif","Güçlü"],"autoNight":["Otomatik gece modu"],"headingHighlight":["Başlıkları vurgula"],"hoverHighlight":["Üzerine gelince vurgula"],"textColor":["Metin rengi","Site rengi","Koyu mürekkep","Beyaz","Mavi","Mor","Koyu yeşil","Krem"],"headingColor":["Başlık rengi","Site rengi","Koyu mürekkep","Beyaz","Mavi","Mor","Koyu yeşil","Krem"],"backgroundColor":["Arka plan rengi","Site rengi","Koyu mürekkep","Beyaz","Mavi","Mor","Koyu yeşil","Krem"]},"profiles":["Okuma modu","Az görme desteği","Odaklanma desteği","Yüksek görünürlük","Hareketi azalt","Klavyeyle gezinme","Kolay tıklama","Disleksi için okuma","Renk körlüğü"],"profileHelp":["Sade bir yazı tipi kullanır, satırları kısaltır ve satır aralığını açar. Animasyonları duraklatır. Açıklaması olan öğelerin üzerine geldiğinizde bir ipucu gösterir.","Yazıyı %150 boyutunda, koyu zemin üzerinde açık renkte gösterir. Fare imlecini de büyütür.","Okuduğunuz satırın üstünü ve altını karartır, animasyonları duraklatır ve sayfadaki sesleri kapatır. Okuma şeridini başka bir satıra taşımak için o satıra dokunun.","Açık renkli, yüksek kontrastlı bir zemin kullanır. Başlıkları ve bağlantıları vurgular.","Sayfadaki animasyonları ve oynayan videoları duraklatır. Geçiş efektlerini kapatır.","Bağlantıların altını çizer. Tab tuşuyla ilerlerken hangi öğede olduğunuzu bir çerçeveyle gösterir.","Fare imlecini ve düğmelerin tıklama alanını büyütür. Tab tuşuyla ilerlerken bulunduğunuz öğeyi bir çerçeveyle gösterir.","Sade bir yazı tipi kullanır. Harflerin ve satırların arasını açar, sayfanın yazı yönünü korur.","Bağlantıları ve klavye odağını çerçeveler. Aşağıdaki üç filtreden renkleri en rahat ayırt edebildiğinizi seçin."],"copy":{"quickProfilesHint":"Bir profil seçerek ayarlarını uygulayın. Ayarlar sekmesinde her birini değiştirebilirsiniz.","quickProfilesTitle":"Hazır profiller","tabHelp":"Yardım","tabQuickProfiles":"Hızlı ayarlar","quick":"Hızlı ayarlar","contrastSettings":"Kontrast","contrastTheme":"Zemin","helpSections":"Bölümü aç veya kapat","panelHeading":"Erişilebilirlik ayarları","colorFilterHint":"Bir filtre seçin. Sayfanın renkleri hemen değişir.","languageTitle":"Menü dilini seçin","languageHint":"Menü tarayıcınızın dilinde açılır. Buradan başka bir dil seçebilirsiniz.","languageBack":"Dil seçimini kapat","tabProfiles":"Profiller","tabSettings":"Ayarlar","tabNavigate":"Sayfa gezgini","profileIntro":"Bir profil seçin, ardından ayarları kendinize göre düzenleyin.","keyboardHelp":"Klavye kısayolları","helpToggle":"Menüyü aç veya kapat","helpClose":"Menüyü kapat","helpNext":"Seçenekler arasında ileri veya geri git","helpTabs":"Sağ ve sol oklarla sekme değiştirin. Home ilk sekmeye, End son sekmeye götürür.","navHeadings":"Başlıklar","navRegions":"Sayfa bölgeleri","navLinks":"Bağlantılar","navLevel":"Başlık düzeyi {level}","navNoRegions":"Bu sayfada gezinilecek bölge bulunamadı.","navNoLinks":"Bu sayfada adı olan bir bağlantı bulunamadı.","navMore":"Daha fazla göster","navMain":"Ana içerik","navHeader":"Sayfa üstü","navFooter":"Sayfa altı","navNavigation":"Gezinme menüsü","navAside":"Tamamlayıcı içerik","navSearch":"Arama","decrease":"Azalt","increase":"Artır","title":"Erişilebilirlik menüsü","launch":"Erişilebilirlik menüsünü aç","close":"Menüyü kapat","profiles":"Hazır profiller","type":"İçerik ayarları","read":"Okuma ve gezinme","tools":"Sayfa araçları","colors":"Renk ayarları","nightHint":"Cihazınız koyu görünüme geçtiğinde sayfayı da koyulaştırır. Elle seçtiğiniz açık veya koyu zemin önceliklidir.","reset":"Seçimleri temizle","refreshed":"Varsayılan ayarlar geri yüklendi.","off":"Kapalı","on":"Açık","default":"Standart görünüm","active":"Etkin ayar sayısı: {count}","language":"Menü dili","headings":"Başlıklara git","scan":"Etiketleri denetle","speech":"Metni seslendir","stop":"Seslendirmeyi durdur","empty":"Bu sayfada okunacak metin bulunamadı.","nosound":"Seslendirme için tarayıcında kullanılabilir bir ses gerekiyor.","speaking":"Seslendirme başladı.","finished":"Seslendirme tamamlandı.","stopped":"Seslendirme durduruldu.","zeroHeadings":"Bu sayfada görünür başlık bulunamadı.","scanIntro":"Bu sayfada temel ad ve etiket kontrolü","altIssue":"Alternatif metin niteliği eksik görsel","controlIssue":"Adı bulunamayan form alanı","buttonIssue":"Adı bulunamayan düğme veya bağlantı","scanHint":"Sonuçlar manuel incelemeye yardımcı olur.","closeResult":"Sonucu kapat","statement":"Erişilebilirlik bilgisi","feedback":"Görüş bildir","guideLink":"Kullanım kılavuzu","opensInNewTab":"Yeni sekmede açılır","poweredBy":"Engellektuel.com tarafından sunulur","presetOff":"Profil kaldırıldı.","readHint":"Okuma rehberini veya maskeyi taşımak için sayfada istediğiniz satıra dokunun, imleci hareket ettirin ya da Alt ile birlikte yukarı veya aşağı oka basın.","bubbleHint":"Metin büyütücüyü veya ipucunu denemek için metne dokunun, imleci üzerine getirin ya da klavyeyle ilgili öğeye geçin.","automatic":"Cihaz Dili (Otomatik)","aiLabel":"Cihazda yapay zekâ ile etiket önerileri","aiBusy":"Öneriler hazırlanıyor…","aiError":"Cihazdaki model öneri üretemedi.","toolsGuide":"Bu ayarlar ne işe yarar?","nightPurpose":"Cihazınızın temasını izleyin","customColors":"Özel renkler","customColorHint":"Seçtiğiniz metin veya başlık rengi arka plana çok yakın. Daha rahat okumak için daha açık ya da daha koyu bir renk deneyin.","navImages":"Açıklamalı görseller","navNoImages":"Bu sayfada açıklamalı görsel bulunamadı.","navigationCategory":"Neyi bulmak istersiniz?","navigationHint":"Listedeki bir öğeyi seçerek sayfadaki yerine gidin."},"toolHelp":{"size":"Artı ve eksi düğmeleriyle metni özgün boyutunun %100’ü ile %200’ü arasında ayarlayın. Görseller dahil tüm sayfayı büyütmek için tarayıcınızın yakınlaştırma ayarını kullanın.","font":"Düğmeye her bastığınızda yazı tipi değişir. Sade, serifli ve eş aralıklı seçenekleri sayfanın kendi yazısıyla karşılaştırabilirsiniz.","line":"Satırlar birbirine yakın görünüyorsa artıya basarak aralarını açın. Eksi düğmesiyle aralığı daraltabilirsiniz.","align":"Metni sola, ortaya veya sağa hizalar. Düğmeye yeniden basarak sayfanın kendi hizalamasına dönebilirsiniz.","spacing":"Artı ve eksiyle harflerin arasındaki mesafeyi değiştirin. Seçtiğiniz aralık sayfadaki metne hemen uygulanır.","magnify":"Metne dokunun veya imleci üzerine getirin. Metnin bir bölümünü daha büyük yazıyla ayrı bir kutuda okuyabilirsiniz.","contrast":"Zemin temasından açık veya koyu görünümü seçin. İlk görünüme dönmek için site renklerini seçin.","strength":"Açık ve koyu tonları daha kolay ayırt etmek için kontrast düzeyini listeden seçin.","mono":"Sayfanın renklerini gri tonlarına çevirir. Yeniden basınca renkler geri gelir.","saturation":"Renklerin daha soluk veya daha canlı görünmesini sağlar. Düğmeye basarak iki etkiyi karşılaştırabilirsiniz.","brightness":"Sayfa içeriğini biraz koyulaştırır veya aydınlatır. Ekranınızın parlaklık ayarı aynı kalır.","colorFilter":"Ayarlar bölümünde renk filtresini açın, ardından üç filtreden birini seçin.","reader":"Ana metindeki uzun paragrafları daraltır ve satırların arasını açar. Böylece satır sonundan yeni satırın başına daha kısa bir mesafe kalır.","guide":"Okuduğunuz satırı yatay bir çizgiyle işaretler. Satıra dokunarak veya Alt ile yukarı ya da aşağı oka basarak çizgiyi taşıyabilirsiniz.","mask":"Yalnızca yatay bir şeridi aydınlık bırakır. Şeridi okumak istediğiniz satıra dokunarak veya imleci hareket ettirerek taşıyın.","speech":"Bir metin seçip düğmeye basarak dinleyin. Metin seçmezseniz tarayıcı sayfanın ana içeriğini okur.","mute":"Sayfadaki ses ve video oynatıcılarını sessize alır. Kapatınca her oynatıcı önceki ses durumuna döner.","motion":"Sayfanın stil animasyonlarını ve kendi video oynatıcılarını duraklatır. Yumuşak kaydırma ve geçiş efektleri de kapanır.","images":"Sayfadaki görselleri gizler ve kapladıkları alanı korur. Yeniden basınca aynı yerde görünürler.","focus":"Tab tuşuyla ilerlerken odağın bulunduğu bağlantı, düğme veya alan belirgin bir çerçeveyle gösterilir.","links":"Sayfadaki bağlantıların altını çizer ve çevrelerine bir çerçeve ekler. Böylece bağlantıları metin içinde bulabilirsiniz.","cursor":"Koyu ya da beyaz büyük bir imleç seçin. Her ikisinin de zeminde seçilebilmesini sağlayan bir dış çizgisi vardır.","targets":"Düğmelerin, menü bağlantılarının ve çoğu form alanının tıklanabilir alanını genişletir.","tooltip":"Bir öğeye dokunduğunuzda, üzerine geldiğinizde veya klavyeyle odaklandığınızda sitede tanımlanmış açıklamasını gösterir.","scan":"Alternatif metin bilgisi eksik görselleri ve erişilebilir adı bulunamayan alan, düğme ve bağlantıları sayar. Sonuçlar bu sayfa için menüde açılır.","headingHighlight":"Başlıkların çevresine bir çerçeve ekler. Sayfayı gözden geçirirken yeni bölümün nerede başladığını görebilirsiniz.","hoverHighlight":"İşaretçiyi bir bağlantının, düğmenin veya form alanının üzerine getirdiğinizde öğenin çevresi belirginleşir.","textColor":"Gövde metni için bir renk seçin. Başlık ve arka plan renklerini ayrı ayrı ayarlayabilirsiniz.","headingColor":"Başlıkların rengini seçin. Bu seçim gövde metninin rengini değiştirmez.","backgroundColor":"Sayfa zeminine bir renk seçin. Yazının rahat okunması için metin rengini de ayrıca ayarlayabilirsiniz."},"profilePurpose":["Uzun metinleri rahat okuyun","Koyu zeminde daha büyük yazı","Okuduğunuz satırı öne çıkarın","Başlıkları ve bağlantıları belirginleştirin","Animasyonları ve videoları duraklatın","Tab tuşuyla nerede olduğunuzu görün","İmleci ve tıklama alanlarını büyütün","Harf ve satır aralığını artırın","Renkleri daha kolay ayırt edin"]},"en":{"choices":{"size":["Text size","Default","125%","150%","200%"],"line":["Line height","Default","1.7×","2×","2.4×"],"spacing":["Letter spacing","Default","Slight","Medium","Wide"],"font":["Typeface","Site default","Sans serif","Serif","Monospace"],"align":["Text alignment","Site default","Left","Center","Right"],"contrast":["Contrast","Site colors","Light","Dark"],"cursor":["Mouse pointer","Site pointer","Large dark pointer","Large white pointer"],"images":["Hide images"],"motion":["Pause motion"],"tooltip":["Tooltips"],"magnify":["Text magnifier"],"guide":["Reading guide"],"mask":["Reading mask"],"links":["Highlight links"],"focus":["Keyboard focus"],"mute":["Mute media"],"targets":["Larger targets"],"reader":["Reading layout"],"colorFilter":["Color blindness filter","Off","Protanopia (red)","Deuteranopia (green)","Tritanopia (blue–yellow)"],"mono":["Grayscale"],"saturation":["Saturation","Default","Low","Vivid"],"brightness":["Brightness","Default","Dim","Bright"],"strength":["Contrast level","Default","Moderate","Strong"],"autoNight":["Automatic night mode"],"headingHighlight":["Highlight headings"],"hoverHighlight":["Highlight the item under the pointer"],"textColor":["Text color","Site color","Dark ink","White","Blue","Purple","Dark green","Cream"],"headingColor":["Heading color","Site color","Dark ink","White","Blue","Purple","Dark green","Cream"],"backgroundColor":["Background color","Site color","Dark ink","White","Blue","Purple","Dark green","Cream"]},"profiles":["Reading mode","Low vision support","Focus mode","High visibility","Reduce motion","Keyboard navigation","Easier clicking","Reading with dyslexia","Color vision support"],"profileHelp":["Uses a plain font, adds space between lines and narrows long paragraphs. Point to an item to see its description when the site provides one. It also pauses animations.","Shows text at 150% on a dark background. A larger pointer makes it easier to find your place on the screen.","Dims the area above and below the line you are reading, reduces motion and mutes page media. Tap another line to move the reading window.","Uses a light, high-contrast background and highlights headings and links.","Pauses page animations and playing videos and turns off transition effects.","Underlines links. An outline shows which item has focus as you move with Tab.","Enlarges the pointer and the area you can press on buttons. An outline follows your position as you move with Tab.","Uses a plain font and increases letter and line spacing. The page keeps its original text direction.","Outlines links and keyboard focus. Try the three filters below to find one that makes colors easier for you to tell apart."],"copy":{"quickProfilesHint":"Choose a profile to apply its settings. You can adjust each one in Settings.","quickProfilesTitle":"Quick profiles","tabHelp":"Help","tabQuickProfiles":"Quick settings","quick":"Quick settings","contrastSettings":"Contrast","contrastTheme":"Background theme","helpSections":"Expand or collapse a section","panelHeading":"Accessibility settings","colorFilterHint":"Choose a filter. The page colors change immediately.","languageTitle":"Choose the menu language","languageHint":"The menu opens in your browser language. You can choose another language here.","languageBack":"Close language selection","tabProfiles":"Profiles","tabSettings":"Settings","tabNavigate":"Page navigator","profileIntro":"Choose a profile, then adjust individual settings.","keyboardHelp":"Keyboard shortcuts","helpToggle":"Open or close the menu","helpClose":"Close the menu","helpNext":"Move forward or backward through options","helpTabs":"Use the left and right arrows to switch tabs. Home moves to the first tab and End to the last.","navHeadings":"Headings","navRegions":"Page regions","navLinks":"Links","navLevel":"Heading level {level}","navNoRegions":"No page regions were found.","navNoLinks":"No named links were found on this page.","navMore":"Show more","navMain":"Main content","navHeader":"Page header","navFooter":"Page footer","navNavigation":"Navigation menu","navAside":"Related content","navSearch":"Search","decrease":"Decrease","increase":"Increase","title":"Accessibility menu","launch":"Open accessibility menu","close":"Close menu","profiles":"Preset profiles","type":"Text and content","read":"Reading and navigation","tools":"Page tools","colors":"Colors","nightHint":"Applies a dark background when your device switches to dark mode. A light or dark theme you select yourself takes priority.","reset":"Reset preferences","refreshed":"Default settings restored.","off":"Off","on":"On","default":"Default view","active":"Active settings: {count}","language":"Menu language","headings":"Jump to a heading","scan":"Check labels","speech":"Read text aloud","stop":"Stop reading","empty":"No readable text was found on this page.","nosound":"Reading aloud requires an available browser voice.","speaking":"Reading started.","finished":"Reading finished.","stopped":"Reading stopped.","zeroHeadings":"No visible headings were found.","scanIntro":"Basic name and label check on this page","altIssue":"Images missing an alt attribute","controlIssue":"Fields without a detected name","buttonIssue":"Buttons or links without a detected name","scanHint":"Results support manual review.","closeResult":"Dismiss result","statement":"Accessibility information","feedback":"Send feedback","guideLink":"Menu guide","opensInNewTab":"Opens in a new tab","poweredBy":"Powered by Engellektuel.com","presetOff":"Profile cleared.","readHint":"To move the reading guide or mask, tap a line, move the pointer, or hold Alt and press the Up or Down arrow.","bubbleHint":"To use the magnifier or a tooltip, tap or hover over text on the page, or use the keyboard to focus an item.","automatic":"Device language (automatic)","aiLabel":"On-device AI label suggestions","aiBusy":"Generating suggestions…","aiError":"The on-device model could not produce a suggestion.","toolsGuide":"What do these settings do?","nightPurpose":"Follow your device theme","customColors":"Custom colors","customColorHint":"Your text or heading color is too close to the background. Try a lighter or darker color to make it easier to read.","navImages":"Images with descriptions","navNoImages":"No images with descriptions were found on this page.","navigationCategory":"What would you like to find?","navigationHint":"Choose an item to move to it on this page."},"toolHelp":{"size":"Use plus or minus to set text between 100% and 200% of its original size. To enlarge the whole page, including images, use your browser’s zoom setting.","font":"Press to cycle through plain, serif and monospaced fonts and compare them with the site’s own font.","line":"Increase the gap between lines with plus. Use minus to bring them closer together.","align":"Aligns text to the left, center or right. Keep pressing to return to the site’s original layout.","spacing":"Use plus and minus to adjust the distance between letters. The new spacing appears on the page immediately.","magnify":"Tap or point to text on the page to see a short excerpt in a larger type size.","contrast":"Choose a light or dark background theme. Select the site colors to restore the original appearance.","strength":"Choose a contrast level from the list to increase the difference between light and dark tones.","mono":"Displays the page in shades of gray. Press again to bring the colors back.","saturation":"Makes colors look more muted or more vivid. Press to compare the two effects.","brightness":"Dims or brightens the page content. Your screen’s brightness setting stays the same.","colorFilter":"In Settings, turn on color vision support and choose one of the three filters.","reader":"Narrows long paragraphs in the main text and spaces out the lines so your eyes travel a shorter distance.","guide":"Adds a horizontal guide to mark the line you are reading. Tap a line or hold Alt and press Up or Down to move it.","mask":"Dims the page above and below a horizontal reading window. Tap a line or move your pointer to shift the window.","speech":"Select text and press the button to hear it read aloud. With no selection, the browser reads the page’s main content.","mute":"Mutes audio and video players on the page. Turning it off restores each player’s previous mute setting.","motion":"Pauses the page’s style animations and its own video players. It also turns off smooth scrolling and transition effects.","images":"Hides images while keeping their space in the layout. Press again to show them in the same place.","focus":"Draws a prominent outline around the link, button or field you reach with Tab.","links":"Underlines and outlines links so you can spot them in a paragraph.","cursor":"Choose a large dark or white pointer. Each has a contrasting outline to help you spot it against the page.","targets":"Enlarges the area you can press on buttons, navigation links and most form fields.","tooltip":"Tap, point to or focus an item with the keyboard to see the description the site provides, if available.","scan":"Counts images with missing text alternatives and fields, buttons and links for which it cannot find a name. View the totals for this page in the menu.","headingHighlight":"Outlines headings so you can spot where each section starts as you scan the page.","hoverHighlight":"Point to a link, button or form field to see an outline around it.","textColor":"Choose a color for the body text. You can set the heading and background colors separately.","headingColor":"Choose a color for headings while keeping the body text in its own color.","backgroundColor":"Choose a background for the page. You can also change the text color to make it easier to read."},"profilePurpose":["Follow long passages more easily","Read larger text on a dark background","Keep the current line in view","Make headings and links stand out","Pause animations and videos","See where keyboard focus is","Enlarge the pointer and click targets","Add space between letters and lines","Tell colors apart more easily"]},"de":{"choices":{"size":["Schriftgröße","Standard","125 %","150 %","200 %"],"line":["Zeilenabstand","Standard","1,7-fach","2-fach","2,4-fach"],"spacing":["Buchstabenabstand","Standard","Leicht erhöht","Mittel","Weit"],"font":["Schriftart","Wie auf der Website","Serifenlos","Mit Serifen","Nichtproportional"],"align":["Textausrichtung","Wie auf der Website","Linksbündig","Zentriert","Rechtsbündig"],"contrast":["Kontrast","Website-Farben","Heller Hintergrund","Dunkler Hintergrund"],"cursor":["Mauszeiger","Zeiger der Website","Großer dunkler Zeiger","Großer weißer Zeiger"],"images":["Bilder ausblenden"],"motion":["Animationen anhalten"],"tooltip":["Hinweistexte"],"magnify":["Textlupe"],"guide":["Lesehilfe mit Linie"],"mask":["Lesemaske"],"links":["Links hervorheben"],"focus":["Tastaturfokus hervorheben"],"mute":["Medien stummschalten"],"targets":["Größere Klickflächen"],"reader":["Leseansicht"],"colorFilter":["Filter für Farbsehschwächen","Aus","Protanopie (Rot)","Deuteranopie (Grün)","Tritanopie (Blau und Gelb)"],"mono":["Graustufen"],"saturation":["Farbsättigung","Standard","Gering","Kräftig"],"brightness":["Helligkeit","Standard","Gedimmt","Hell"],"strength":["Kontraststärke","Standard","Mittel","Stark"],"autoNight":["Automatischer Dunkelmodus"],"headingHighlight":["Überschriften hervorheben"],"hoverHighlight":["Element unter dem Zeiger hervorheben"],"textColor":["Textfarbe","Website-Farbe","Dunkle Tinte","Weiß","Blau","Violett","Dunkelgrün","Creme"],"headingColor":["Farbe der Überschriften","Website-Farbe","Dunkle Tinte","Weiß","Blau","Violett","Dunkelgrün","Creme"],"backgroundColor":["Hintergrundfarbe","Website-Farbe","Dunkle Tinte","Weiß","Blau","Violett","Dunkelgrün","Creme"]},"profiles":["Lesemodus","Hilfe bei Sehschwäche","Fokusmodus","Hohe Sichtbarkeit","Bewegung reduzieren","Tastaturnavigation","Leichter klicken","Lesehilfe bei Legasthenie","Farbsehschwäche"],"profileHelp":["Verwendet eine schlichte Schrift, vergrößert den Zeilenabstand und verkürzt lange Textzeilen. Zeigt beim Überfahren vorhandene Beschreibungen an. Animationen werden ebenfalls angehalten.","Zeigt Schrift mit 150 % Größe auf dunklem Hintergrund. Der größere Mauszeiger lässt sich auf dem Bildschirm leichter finden.","Dunkelt den Bereich oberhalb und unterhalb der Lesezeile ab, reduziert Bewegung und schaltet Medien stumm. Tippen Sie zum Verschieben auf eine andere Zeile.","Verwendet einen hellen, kontrastreichen Hintergrund und hebt Überschriften und Links hervor.","Pausiert Animationen und laufende Videos auf der Seite und schaltet Übergangseffekte aus.","Unterstreicht Links. Beim Navigieren mit der Tabulatortaste zeigt ein Rahmen das fokussierte Element.","Vergrößert den Mauszeiger und die Klickfläche von Schaltflächen. Beim Navigieren mit der Tabulatortaste zeigt ein Rahmen Ihre Position.","Verwendet eine schlichte Schrift und vergrößert den Buchstaben- und Zeilenabstand. Die ursprüngliche Schreibrichtung bleibt erhalten.","Umrandet Links und den Tastaturfokus. Probieren Sie die drei Filter aus und wählen Sie den, mit dem Sie die Farben am besten unterscheiden."],"copy":{"quickProfilesHint":"Wählen Sie ein Profil. Unter Einstellungen können Sie jede Einstellung einzeln ändern.","quickProfilesTitle":"Schnellprofile","tabHelp":"Hilfe","tabQuickProfiles":"Schnelleinstellungen","quick":"Schnelleinstellungen","contrastSettings":"Kontrast","contrastTheme":"Hintergrund","helpSections":"Abschnitt öffnen oder schließen","panelHeading":"Einstellungen zur Barrierefreiheit","colorFilterHint":"Wählen Sie einen Filter. Die Seitenfarben ändern sich sofort.","languageTitle":"Menüsprache auswählen","languageHint":"Das Menü öffnet sich in der Sprache Ihres Browsers. Hier können Sie eine andere Sprache wählen.","languageBack":"Sprachauswahl schließen","tabProfiles":"Profile","tabSettings":"Einstellungen","tabNavigate":"Seitennavigator","profileIntro":"Wählen Sie ein Profil und passen Sie einzelne Einstellungen an.","keyboardHelp":"Tastenkürzel","helpToggle":"Menü öffnen oder schließen","helpClose":"Menü schließen","helpNext":"Vorwärts oder rückwärts durch die Optionen wechseln","helpTabs":"Wechseln Sie mit der linken und rechten Pfeiltaste die Registerkarte. Pos1 führt zur ersten, Ende zur letzten.","navHeadings":"Überschriften","navRegions":"Seitenbereiche","navLinks":"Links","navLevel":"Überschrift der Ebene {level}","navNoRegions":"Keine Seitenbereiche gefunden.","navNoLinks":"Auf dieser Seite wurden keine benannten Links gefunden.","navMore":"Mehr anzeigen","navMain":"Hauptinhalt","navHeader":"Kopfbereich","navFooter":"Fußbereich","navNavigation":"Navigationsmenü","navAside":"Ergänzende Inhalte","navSearch":"Suche","decrease":"Verringern","increase":"Erhöhen","title":"Menü für Barrierefreiheit","launch":"Menü für Barrierefreiheit öffnen","close":"Menü schließen","profiles":"Voreingestellte Profile","type":"Text und Inhalt","read":"Lesen und Navigation","tools":"Seitenwerkzeuge","colors":"Farben","nightHint":"Wechselt zum dunklen Hintergrund, wenn Ihr Gerät den Dunkelmodus aktiviert. Ein von Ihnen gewähltes helles oder dunkles Farbschema hat Vorrang.","reset":"Einstellungen zurücksetzen","refreshed":"Die Standardeinstellungen wurden wiederhergestellt.","off":"Aus","on":"Ein","default":"Standardansicht","active":"Aktive Einstellungen: {count}","language":"Menüsprache","headings":"Zu einer Überschrift springen","scan":"Beschriftungen prüfen","speech":"Text vorlesen","stop":"Vorlesen beenden","empty":"Auf dieser Seite wurde kein Text zum Vorlesen gefunden.","nosound":"Zum Vorlesen wird eine im Browser verfügbare Stimme benötigt.","speaking":"Das Vorlesen hat begonnen.","finished":"Der Text wurde bis zum Ende vorgelesen.","stopped":"Das Vorlesen wurde gestoppt.","zeroHeadings":"Auf dieser Seite wurden keine sichtbaren Überschriften gefunden.","scanIntro":"Namen und Beschriftungen auf dieser Seite","altIssue":"Bilder ohne alt-Attribut","controlIssue":"Formularfelder ohne erkennbaren Namen","buttonIssue":"Schaltflächen oder Links ohne erkennbaren Namen","scanHint":"Die Ergebnisse helfen bei der manuellen Prüfung.","closeResult":"Ergebnis schließen","statement":"Informationen zur Barrierefreiheit","feedback":"Rückmeldung geben","guideLink":"Menüanleitung","opensInNewTab":"Öffnet in einem neuen Tab","poweredBy":"Bereitgestellt von Engellektuel.com","presetOff":"Das Profil wurde deaktiviert.","readHint":"Um die Leselinie oder Lesemaske zu verschieben, tippen Sie auf eine Zeile, bewegen Sie den Zeiger oder drücken Sie Alt und die Pfeiltaste nach oben oder unten.","bubbleHint":"Für die Lupe oder einen Hinweis tippen Sie auf einen Text, zeigen Sie mit der Maus darauf oder steuern Sie das Element mit der Tastatur an.","automatic":"Gerätesprache (automatisch)","aiLabel":"KI-Vorschläge für Beschriftungen auf diesem Gerät","aiBusy":"Vorschläge werden erstellt…","aiError":"Die KI auf diesem Gerät konnte keinen Vorschlag erstellen.","toolsGuide":"Was bewirken diese Einstellungen?","nightPurpose":"Gerätedesign übernehmen","customColors":"Eigene Farben","customColorHint":"Die Text- oder Überschriftenfarbe hebt sich kaum vom Hintergrund ab. Versuchen Sie eine hellere oder dunklere Farbe, damit der Text besser lesbar wird.","navImages":"Bilder mit Beschreibung","navNoImages":"Auf dieser Seite wurden keine Bilder mit Beschreibung gefunden.","navigationCategory":"Was möchten Sie finden?","navigationHint":"Wählen Sie einen Eintrag, um zu dieser Stelle auf der Seite zu springen."},"toolHelp":{"size":"Mit Plus und Minus stellen Sie die Schriftgröße zwischen 100 % und 200 % der ursprünglichen Größe ein. Die gesamte Seite einschließlich der Bilder vergrößern Sie mit der Zoomfunktion Ihres Browsers.","font":"Schaltet zwischen einer schlichten Schrift, einer Serifenschrift, einer Festbreitenschrift und der Schrift der Website um.","line":"Plus vergrößert den Abstand zwischen den Zeilen. Mit Minus rücken sie wieder näher zusammen.","align":"Richtet Text linksbündig, mittig oder rechtsbündig aus. Durch weiteres Drücken gelangen Sie zur ursprünglichen Ausrichtung zurück.","spacing":"Mit Plus und Minus ändern Sie den Abstand zwischen Buchstaben. Sie sehen die Wirkung sofort im Text.","magnify":"Tippen Sie auf einen Text oder zeigen Sie mit der Maus darauf. Ein kurzer Ausschnitt erscheint in größerer Schrift.","contrast":"Wählen Sie einen hellen oder dunklen Hintergrund. Mit den Website-Farben stellen Sie das ursprüngliche Aussehen wieder her.","strength":"Wählen Sie eine Kontraststufe aus der Liste, um helle und dunkle Töne stärker voneinander abzuheben.","mono":"Zeigt die Seite in Graustufen an. Erneutes Drücken bringt die Farben zurück.","saturation":"Lässt Farben gedämpfter oder kräftiger erscheinen. Durch Drücken können Sie die Stufen vergleichen.","brightness":"Verdunkelt den Seiteninhalt oder hellt ihn auf. Die Helligkeitseinstellung des Bildschirms bleibt erhalten.","colorFilter":"Aktivieren Sie den Farbfilter unter Einstellungen und wählen Sie einen der drei Filter.","reader":"Begrenzt die Breite langer Absätze im Haupttext und vergrößert den Zeilenabstand. So ist der Weg zum Anfang der nächsten Zeile kürzer.","guide":"Eine waagerechte Linie markiert Ihre Lesestelle. Verschieben Sie sie durch Antippen einer Zeile oder mit Alt und der Pfeiltaste nach oben oder unten.","mask":"Dunkelt die Seite oberhalb und unterhalb eines Lesestreifens ab. Tippen Sie auf eine Zeile oder bewegen Sie den Zeiger, um den Streifen zu verschieben.","speech":"Markieren Sie Text und lassen Sie ihn vorlesen. Ohne Auswahl liest der Browser den Hauptinhalt der Seite vor.","mute":"Schaltet Audio- und Videoplayer auf der Seite stumm. Beim Ausschalten gilt wieder die vorherige Toneinstellung jedes Players.","motion":"Pausiert Seitenanimationen und die eigenen Videoplayer der Seite. Weiches Scrollen und Übergangseffekte werden ausgeschaltet.","images":"Blendet Bilder aus und erhält ihren Platz im Layout. Erneutes Drücken zeigt sie an derselben Stelle wieder an.","focus":"Umrandet den Link, die Schaltfläche oder das Feld, das Sie mit der Tabulatortaste erreichen.","links":"Unterstreicht und umrandet Links, damit sie sich im Text leichter finden lassen.","cursor":"Wählen Sie einen großen dunklen oder weißen Zeiger. Ein kontrastierender Rand hilft, den Zeiger auf der Seite zu erkennen.","targets":"Vergrößert die Klickflächen von Schaltflächen, Navigationslinks und den meisten Formularfeldern.","tooltip":"Tippen Sie ein Element an, zeigen Sie darauf oder wählen Sie es mit der Tastatur aus. Die hinterlegte Beschreibung erscheint, sofern eine vorhanden ist.","scan":"Zählt Bilder mit fehlendem Alternativtext sowie Felder, Schaltflächen und Links ohne erkennbaren Namen. Die Ergebnisse für diese Seite erscheinen im Menü.","headingHighlight":"Umrandet Überschriften, damit Sie beim Überfliegen der Seite den Beginn jedes Abschnitts erkennen.","hoverHighlight":"Zeigen Sie auf einen Link, eine Schaltfläche oder ein Formularfeld. Ein Rahmen hebt das Element hervor.","textColor":"Wählen Sie die Farbe des Fließtexts. Die Farben für Überschriften und Hintergrund können Sie getrennt einstellen.","headingColor":"Wählen Sie eine Farbe für die Überschriften. Der Fließtext behält seine eigene Farbe.","backgroundColor":"Wählen Sie eine Hintergrundfarbe für die Seite. Für eine gut lesbare Kombination können Sie auch die Textfarbe ändern."},"profilePurpose":["Längeren Texten leichter folgen","Größere Schrift auf dunklem Grund","Die aktuelle Zeile hervorheben","Überschriften und Links hervorheben","Animationen und Videos pausieren","Den Tastaturfokus erkennen","Mauszeiger und Klickflächen vergrößern","Mehr Abstand zwischen Buchstaben und Zeilen","Farben leichter unterscheiden"]},"fr":{"choices":{"size":["Taille du texte","Par défaut","125 %","150 %","200 %"],"line":["Interligne","Par défaut","1,7×","2×","2,4×"],"spacing":["Espacement des lettres","Par défaut","Léger","Moyen","Large"],"font":["Police de caractères","Police du site","Sans empattement","Avec empattement","Chasse fixe"],"align":["Alignement du texte","Alignement du site","À gauche","Centré","À droite"],"contrast":["Contraste","Couleurs du site","Fond clair","Fond sombre"],"cursor":["Pointeur de souris","Pointeur du site","Grand pointeur sombre","Grand pointeur blanc"],"images":["Masquer les images"],"motion":["Suspendre les animations"],"tooltip":["Infobulles"],"magnify":["Loupe de texte"],"guide":["Guide de lecture"],"mask":["Masque de lecture"],"links":["Souligner les liens"],"focus":["Renforcer le focus clavier"],"mute":["Couper le son des médias"],"targets":["Agrandir les zones cliquables"],"reader":["Mode lecture"],"colorFilter":["Filtre pour le daltonisme","Désactivé","Protanopie (rouge)","Deutéranopie (vert)","Tritanopie (bleu et jaune)"],"mono":["Niveaux de gris"],"saturation":["Saturation","Par défaut","Faible","Vive"],"brightness":["Luminosité","Par défaut","Atténuée","Élevée"],"strength":["Niveau de contraste","Par défaut","Modéré","Élevé"],"autoNight":["Mode sombre automatique"],"headingHighlight":["Mettre les titres en évidence"],"hoverHighlight":["Mettre en évidence l’élément survolé"],"textColor":["Couleur du texte","Couleur du site","Encre foncée","Blanc","Bleu","Violet","Vert foncé","Crème"],"headingColor":["Couleur des titres","Couleur du site","Encre foncée","Blanc","Bleu","Violet","Vert foncé","Crème"],"backgroundColor":["Couleur de fond","Couleur du site","Encre foncée","Blanc","Bleu","Violet","Vert foncé","Crème"]},"profiles":["Mode lecture","Basse vision","Mode concentration","Visibilité renforcée","Réduire les mouvements","Navigation au clavier","Clic facilité","Lecture et dyslexie","Daltonisme"],"profileHelp":["Utilise une police simple, espace les lignes et réduit la largeur des longs paragraphes. Survolez un élément pour lire sa description si le site en fournit une. Les animations sont également mises en pause.","Affiche le texte à 150 % sur un fond sombre. Le pointeur agrandi se repère plus facilement à l’écran.","Assombrit le contenu au-dessus et au-dessous de la ligne de lecture, réduit les mouvements et coupe le son des médias. Touchez une autre ligne pour déplacer la bande de lecture.","Applique un fond clair à fort contraste et met en évidence les titres et les liens.","Met en pause les animations et les vidéos en cours de lecture et désactive les effets de transition.","Souligne les liens. Un cadre indique l’élément actif lors des déplacements avec la touche Tab.","Agrandit le pointeur et la zone de clic des boutons. Un cadre suit votre position lorsque vous avancez avec la touche de tabulation.","Utilise une police simple et espace les lettres et les lignes. Le sens d’écriture de la page est conservé.","Encadre les liens et l’élément sélectionné au clavier. Essayez les trois filtres et gardez celui qui vous permet de mieux distinguer les couleurs."],"copy":{"quickProfilesHint":"Choisissez un profil pour appliquer ses réglages. Vous pouvez les modifier dans Réglages.","quickProfilesTitle":"Profils rapides","tabHelp":"Aide","tabQuickProfiles":"Réglages rapides","quick":"Réglages rapides","contrastSettings":"Contraste","contrastTheme":"Thème de fond","helpSections":"Ouvrir ou fermer une section","panelHeading":"Paramètres d’accessibilité","colorFilterHint":"Choisissez un filtre. Les couleurs de la page changent aussitôt.","languageTitle":"Choisissez la langue du menu","languageHint":"Le menu s’ouvre dans la langue de votre navigateur. Vous pouvez choisir une autre langue ici.","languageBack":"Fermer le choix de la langue","tabProfiles":"Profils","tabSettings":"Réglages","tabNavigate":"Navigation dans la page","profileIntro":"Choisissez un profil, puis ajustez les réglages à votre convenance.","keyboardHelp":"Raccourcis clavier","helpToggle":"Ouvrir ou fermer le menu","helpClose":"Fermer le menu","helpNext":"Avancer ou reculer parmi les options","helpTabs":"Les flèches gauche et droite changent d’onglet. Début passe au premier onglet et Fin au dernier.","navHeadings":"Titres","navRegions":"Zones de la page","navLinks":"Liens","navLevel":"Titre de niveau {level}","navNoRegions":"Aucune zone de navigation trouvée sur cette page.","navNoLinks":"Aucun lien nommé trouvé sur cette page.","navMore":"Afficher plus","navMain":"Contenu principal","navHeader":"En-tête de page","navFooter":"Pied de page","navNavigation":"Menu de navigation","navAside":"Contenu complémentaire","navSearch":"Recherche","decrease":"Diminuer","increase":"Augmenter","title":"Menu d’accessibilité","launch":"Ouvrir le menu d’accessibilité","close":"Fermer le menu","profiles":"Profils prédéfinis","type":"Texte et contenu","read":"Lecture et navigation","tools":"Outils de la page","colors":"Couleurs","nightHint":"Applique un fond sombre lorsque votre appareil passe en mode sombre. Un thème clair ou sombre choisi manuellement reste prioritaire.","reset":"Réinitialiser les réglages","refreshed":"Les réglages par défaut ont été rétablis.","off":"Désactivé","on":"Activé","default":"Affichage par défaut","active":"Réglages actifs : {count}","language":"Langue du menu","headings":"Aller à un titre","scan":"Vérifier les libellés","speech":"Lire le texte à voix haute","stop":"Arrêter la lecture","empty":"Aucun texte à lire sur cette page.","nosound":"La lecture à voix haute nécessite une voix de synthèse disponible dans votre navigateur.","speaking":"La lecture a commencé.","finished":"La lecture est terminée.","stopped":"La lecture a été interrompue.","zeroHeadings":"Aucun titre visible sur cette page.","scanIntro":"Vérification des noms et des libellés de la page","altIssue":"Images sans attribut alt","controlIssue":"Champs de formulaire sans nom détecté","buttonIssue":"Boutons ou liens sans nom détecté","scanHint":"Ces résultats vous aident à vérifier la page manuellement.","closeResult":"Fermer le résultat","statement":"Informations sur l’accessibilité","feedback":"Envoyer un commentaire","guideLink":"Guide du menu","opensInNewTab":"S’ouvre dans un nouvel onglet","poweredBy":"Proposé par Engellektuel.com","presetOff":"Le profil a été désactivé.","readHint":"Pour déplacer le guide ou le masque de lecture, touchez une ligne, déplacez le pointeur ou maintenez Alt et appuyez sur la flèche du haut ou du bas.","bubbleHint":"Pour utiliser la loupe ou afficher une infobulle, touchez le texte, survolez-le avec le pointeur ou accédez à l’élément au clavier.","automatic":"Langue de l’appareil (automatique)","aiLabel":"Suggestions de libellés par l’IA de l’appareil","aiBusy":"Préparation des suggestions…","aiError":"Le modèle de votre appareil n’a pas pu proposer de libellé.","toolsGuide":"À quoi servent ces réglages ?","nightPurpose":"Suivre le thème de votre appareil","customColors":"Couleurs personnalisées","customColorHint":"La couleur du texte ou des titres est trop proche de celle du fond. Essayez une teinte plus claire ou plus foncée pour faciliter la lecture.","navImages":"Images avec description","navNoImages":"Aucune image avec description n’a été trouvée sur cette page.","navigationCategory":"Que recherchez-vous ?","navigationHint":"Choisissez un élément pour le rejoindre sur la page."},"toolHelp":{"size":"Utilisez les boutons plus et moins pour régler le texte entre 100 % et 200 % de sa taille d’origine. Pour agrandir toute la page, images comprises, utilisez le zoom du navigateur.","font":"Appuyez pour comparer une police simple, une police à empattements, une police à chasse fixe et celle du site.","line":"Le bouton plus écarte les lignes. Utilisez le bouton moins pour les rapprocher.","align":"Aligne le texte à gauche, au centre ou à droite. Appuyez de nouveau pour revenir à la disposition du site.","spacing":"Réglez l’espace entre les lettres avec les boutons plus et moins. Le résultat est visible immédiatement dans le texte.","magnify":"Touchez ou survolez un texte pour en afficher un court extrait en gros caractères.","contrast":"Choisissez un fond clair ou sombre. Sélectionnez les couleurs du site pour retrouver son apparence initiale.","strength":"Choisissez un niveau de contraste dans la liste pour accentuer la différence entre les tons clairs et foncés.","mono":"Affiche la page en niveaux de gris. Appuyez de nouveau pour rétablir les couleurs.","saturation":"Rend les couleurs plus discrètes ou plus vives. Appuyez pour comparer les niveaux.","brightness":"Assombrit ou éclaircit le contenu de la page. La luminosité de votre écran reste inchangée.","colorFilter":"Dans les réglages, activez le filtre de couleur, puis choisissez l’un des trois filtres.","reader":"Réduit la largeur des longs paragraphes du contenu principal et espace les lignes pour faciliter le retour à la ligne suivante.","guide":"Une ligne horizontale indique où vous en êtes. Touchez une ligne ou appuyez sur Alt et la flèche vers le haut ou le bas pour la déplacer.","mask":"Assombrit la page au-dessus et au-dessous d’une bande de lecture. Touchez une ligne ou déplacez le pointeur pour déplacer la bande.","speech":"Sélectionnez du texte, puis appuyez pour l’écouter. Sans sélection, le navigateur lit le contenu principal de la page.","mute":"Coupe le son des lecteurs audio et vidéo de la page. Désactivez ce réglage pour rétablir l’état sonore précédent de chaque lecteur.","motion":"Met en pause les animations et les lecteurs vidéo propres à la page. Désactive aussi le défilement fluide et les effets de transition.","images":"Masque les images tout en conservant leur place dans la page. Appuyez de nouveau pour les réafficher au même endroit.","focus":"Encadre le lien, le bouton ou le champ que vous atteignez avec la touche de tabulation.","links":"Souligne et encadre les liens pour qu’ils se repèrent dans le texte.","cursor":"Choisissez un grand pointeur sombre ou blanc. Un contour contrasté vous aide à le repérer sur la page.","targets":"Agrandit la zone à toucher des boutons, des liens de navigation et de la plupart des champs de formulaire.","tooltip":"Touchez un élément, survolez-le ou placez-y le focus au clavier pour afficher sa description lorsque le site en fournit une.","scan":"Compte les images sans texte alternatif et les champs, boutons et liens dont le nom est introuvable. Le menu affiche les résultats pour cette page.","headingHighlight":"Encadre les titres pour vous aider à repérer le début de chaque section en parcourant la page.","hoverHighlight":"Survolez un lien, un bouton ou un champ de formulaire pour faire apparaître un cadre autour de cet élément.","textColor":"Choisissez une couleur pour le corps du texte. Les couleurs des titres et du fond se règlent séparément.","headingColor":"Choisissez une couleur pour les titres. Le corps du texte conserve sa propre couleur.","backgroundColor":"Choisissez une couleur de fond pour la page. Vous pouvez aussi ajuster la couleur du texte pour faciliter la lecture."},"profilePurpose":["Suivre plus facilement les longs passages","Lire en gros caractères sur fond sombre","Faire ressortir la ligne en cours","Faire ressortir les titres et les liens","Mettre en pause animations et vidéos","Repérer le focus du clavier","Agrandir le pointeur et les zones de clic","Espacer les lettres et les lignes","Distinguer les couleurs plus facilement"]},"ru":{"choices":{"size":["Размер текста","По умолчанию","125 %","150 %","200 %"],"line":["Межстрочный интервал","По умолчанию","1,7×","2×","2,4×"],"spacing":["Межбуквенный интервал","По умолчанию","Небольшой","Средний","Широкий"],"font":["Шрифт","Как на сайте","Без засечек","С засечками","Моноширинный"],"align":["Выравнивание текста","Как на сайте","По левому краю","По центру","По правому краю"],"contrast":["Контраст","Цвета сайта","Светлый фон","Тёмный фон"],"cursor":["Указатель мыши","Указатель сайта","Крупный тёмный указатель","Крупный белый указатель"],"images":["Скрыть изображения"],"motion":["Приостановить анимацию"],"tooltip":["Подсказки"],"magnify":["Текстовая лупа"],"guide":["Линейка для чтения"],"mask":["Маска для чтения"],"links":["Выделить ссылки"],"focus":["Выделить фокус клавиатуры"],"mute":["Отключить звук медиа"],"targets":["Увеличить области нажатия"],"reader":["Режим чтения"],"colorFilter":["Фильтр для дальтоников","Выключен","Протанопия (красный)","Дейтеранопия (зелёный)","Тританопия (синий и жёлтый)"],"mono":["Оттенки серого"],"saturation":["Насыщенность","По умолчанию","Низкая","Высокая"],"brightness":["Яркость","По умолчанию","Пониженная","Повышенная"],"strength":["Уровень контраста","По умолчанию","Умеренный","Высокий"],"autoNight":["Автоматическая тёмная тема"],"headingHighlight":["Выделить заголовки"],"hoverHighlight":["Выделить элемент под указателем"],"textColor":["Цвет текста","Цвет сайта","Тёмно-чернильный","Белый","Синий","Фиолетовый","Тёмно-зелёный","Кремовый"],"headingColor":["Цвет заголовков","Цвет сайта","Тёмно-чернильный","Белый","Синий","Фиолетовый","Тёмно-зелёный","Кремовый"],"backgroundColor":["Цвет фона","Цвет сайта","Тёмно-чернильный","Белый","Синий","Фиолетовый","Тёмно-зелёный","Кремовый"]},"profiles":["Режим чтения","Поддержка слабовидящих","Режим концентрации","Повышенная видимость","Уменьшить движение","Навигация с клавиатуры","Удобное нажатие","Чтение при дислексии","Нарушение цветового зрения"],"profileHelp":["Включает простой шрифт, увеличивает межстрочный интервал и ограничивает ширину длинных абзацев. Наведите указатель на элемент, чтобы увидеть его описание, если оно есть. Анимация также приостанавливается.","Показывает текст в масштабе 150% на тёмном фоне. Увеличенный указатель мыши легче найти на экране.","Затемняет область выше и ниже строки чтения, уменьшает движение и отключает звук на странице. Коснитесь другой строки, чтобы передвинуть светлую полосу.","Включает светлый контрастный фон и выделяет заголовки и ссылки.","Приостанавливает анимацию и воспроизводимые видео на странице и отключает эффекты перехода.","Подчёркивает ссылки. При перемещении клавишей Tab рамка показывает, на каком элементе находится фокус.","Увеличивает указатель и область нажатия кнопок. При переходе клавишей Tab рамка показывает, на каком элементе вы находитесь.","Включает простой шрифт и увеличивает интервалы между буквами и строками. Направление текста сохраняется.","Обводит ссылки и элементы в фокусе клавиатуры. Попробуйте три фильтра ниже и выберите тот, с которым вам проще различать цвета."],"copy":{"quickProfilesHint":"Выберите профиль, чтобы применить его настройки. Каждый параметр можно изменить во вкладке настроек.","quickProfilesTitle":"Готовые профили","tabHelp":"Помощь","tabQuickProfiles":"Быстрые настройки","quick":"Быстрые настройки","contrastSettings":"Контраст","contrastTheme":"Тема фона","helpSections":"Развернуть или свернуть раздел","panelHeading":"Настройки специальных возможностей","colorFilterHint":"Выберите фильтр. Цвета страницы изменятся сразу.","languageTitle":"Выберите язык меню","languageHint":"Меню открывается на языке вашего браузера. Здесь можно выбрать другой язык.","languageBack":"Закрыть выбор языка","tabProfiles":"Профили","tabSettings":"Настройки","tabNavigate":"Навигатор по странице","profileIntro":"Выберите профиль и настройте отдельные параметры.","keyboardHelp":"Сочетания клавиш","helpToggle":"Открыть или закрыть меню","helpClose":"Закрыть меню","helpNext":"Перейти к следующему или предыдущему элементу","helpTabs":"Стрелки влево и вправо переключают вкладки. Home открывает первую вкладку, End — последнюю.","navHeadings":"Заголовки","navRegions":"Области страницы","navLinks":"Ссылки","navLevel":"Заголовок уровня {level}","navNoRegions":"Области для навигации на странице не найдены.","navNoLinks":"На странице не найдены ссылки с названиями.","navMore":"Показать ещё","navMain":"Основное содержимое","navHeader":"Верхняя часть страницы","navFooter":"Нижняя часть страницы","navNavigation":"Меню навигации","navAside":"Дополнительное содержимое","navSearch":"Поиск","decrease":"Уменьшить","increase":"Увеличить","title":"Меню специальных возможностей","launch":"Открыть меню специальных возможностей","close":"Закрыть меню","profiles":"Готовые профили","type":"Текст и содержимое","read":"Чтение и навигация","tools":"Инструменты страницы","colors":"Цвета","nightHint":"Включает тёмный фон, когда устройство переходит в тёмный режим. Приоритет у светлой или тёмной темы, выбранной вручную.","reset":"Сбросить настройки","refreshed":"Восстановлены настройки по умолчанию.","off":"Выкл.","on":"Вкл.","default":"Исходный вид","active":"Активных настроек: {count}","language":"Язык меню","headings":"Перейти к заголовку","scan":"Проверить подписи","speech":"Прочитать текст вслух","stop":"Остановить чтение","empty":"На странице не найден текст для чтения.","nosound":"Для чтения вслух браузеру нужен доступный голос синтеза речи.","speaking":"Чтение началось.","finished":"Текст прочитан до конца.","stopped":"Чтение остановлено.","zeroHeadings":"На странице не найдены видимые заголовки.","scanIntro":"Проверка имён и подписей на странице","altIssue":"Изображения без атрибута alt","controlIssue":"Поля формы без распознанного имени","buttonIssue":"Кнопки или ссылки без распознанного имени","scanHint":"Результаты помогут проверить страницу вручную.","closeResult":"Закрыть результат","statement":"Информация о доступности","feedback":"Оставить отзыв","guideLink":"Руководство по меню","opensInNewTab":"Откроется в новой вкладке","poweredBy":"Сервис Engellektuel.com","presetOff":"Профиль отключён.","readHint":"Чтобы переместить линейку или маску для чтения, коснитесь нужной строки, переместите указатель или нажмите Alt вместе со стрелкой вверх или вниз.","bubbleHint":"Чтобы воспользоваться лупой или подсказкой, коснитесь текста, наведите на него указатель или перейдите к элементу с помощью клавиатуры.","automatic":"Язык устройства (автоматически)","aiLabel":"Варианты подписей от ИИ на устройстве","aiBusy":"Подбираем варианты подписей…","aiError":"Модель на устройстве не смогла предложить подпись.","toolsGuide":"Для чего нужны эти настройки?","nightPurpose":"Следовать теме устройства","customColors":"Свои цвета","customColorHint":"Цвет текста или заголовков почти сливается с фоном. Для удобного чтения попробуйте более светлый или более тёмный цвет.","navImages":"Изображения с описанием","navNoImages":"На этой странице не найдено изображений с описанием.","navigationCategory":"Что вы хотите найти?","navigationHint":"Выберите элемент, чтобы перейти к нему на странице."},"toolHelp":{"size":"Кнопки «плюс» и «минус» меняют размер текста от 100% до 200% исходного размера. Чтобы увеличить всю страницу вместе с изображениями, используйте масштабирование в браузере.","font":"Последовательными нажатиями можно сравнить простой шрифт, шрифт с засечками, моноширинный шрифт и исходный шрифт сайта.","line":"Кнопка «плюс» увеличивает промежуток между строками. Кнопка «минус» сближает их.","align":"Выравнивает текст по левому краю, по центру или по правому краю. Продолжайте нажимать, чтобы вернуть исходное выравнивание.","spacing":"Меняйте расстояние между буквами кнопками «плюс» и «минус». Изменение сразу видно в тексте.","magnify":"Коснитесь текста на странице или наведите на него указатель. Короткий отрывок появится в отдельном окне крупным шрифтом.","contrast":"Выберите светлый или тёмный фон. Чтобы вернуть исходный вид, выберите цвета сайта.","strength":"Выберите в списке уровень контрастности, чтобы усилить различие между светлыми и тёмными тонами.","mono":"Показывает страницу в оттенках серого. Нажмите ещё раз, чтобы вернуть цвета.","saturation":"Делает цвета более приглушёнными или яркими. Нажимайте, чтобы сравнить варианты.","brightness":"Делает содержимое страницы темнее или светлее. Настройки яркости экрана при этом сохраняются.","colorFilter":"В настройках включите цветовой фильтр и выберите один из трёх вариантов.","reader":"Ограничивает ширину длинных абзацев основного текста и увеличивает расстояние между строками. Так взгляду легче вернуться к началу следующей строки.","guide":"Горизонтальная линейка отмечает строку, которую вы читаете. Коснитесь другой строки или нажмите Alt со стрелкой вверх или вниз, чтобы переместить её.","mask":"Затемняет страницу выше и ниже полосы чтения. Чтобы передвинуть полосу, коснитесь строки или переместите указатель.","speech":"Выделите текст и нажмите кнопку, чтобы его прослушать. Если ничего не выделено, браузер прочитает основное содержимое страницы.","mute":"Отключает звук в аудио- и видеоплеерах страницы. При выключении настройки у каждого плеера восстанавливается его прежний режим звука.","motion":"Приостанавливает анимацию и воспроизведение видео в собственных плеерах страницы. Также отключает плавную прокрутку и эффекты перехода.","images":"Скрывает изображения, сохраняя отведённое им место. При повторном нажатии они появляются там же.","focus":"Выделяет заметной рамкой ссылку, кнопку или поле, на которое вы перешли клавишей Tab.","links":"Подчёркивает ссылки и обводит их рамкой, чтобы их было проще заметить в тексте.","cursor":"Выберите крупный тёмный или белый указатель. Контрастная окантовка помогает заметить его на фоне страницы.","targets":"Увеличивает область нажатия кнопок, ссылок в меню и большинства полей формы.","tooltip":"Коснитесь элемента, наведите на него указатель или перейдите к нему с клавиатуры, чтобы увидеть описание, если оно задано на сайте.","scan":"Подсчитывает изображения без альтернативного текста, а также поля, кнопки и ссылки, для которых не удалось найти название. Итоги для этой страницы появятся в меню.","headingHighlight":"Обводит заголовки рамкой, чтобы при беглом просмотре было видно, где начинается каждый раздел.","hoverHighlight":"Наведите указатель на ссылку, кнопку или поле формы, чтобы увидеть рамку вокруг этого элемента.","textColor":"Выберите цвет основного текста. Цвета заголовков и фона настраиваются отдельно.","headingColor":"Выберите цвет заголовков. Основной текст сохранит свой цвет.","backgroundColor":"Выберите цвет фона страницы. Для удобного чтения можно отдельно подобрать цвет текста."},"profilePurpose":["Легче читать длинные тексты","Крупный текст на тёмном фоне","Выделить текущую строку","Выделить заголовки и ссылки","Приостановить анимацию и видео","Видеть фокус клавиатуры","Увеличить указатель и области нажатия","Увеличить интервалы между буквами и строками","Легче различать цвета"]},"az":{"choices":{"size":["Mətnin ölçüsü","Standart","125%","150%","200%"],"line":["Sətirarası məsafə","Standart","1,7 dəfə","2 dəfə","2,4 dəfə"],"spacing":["Hərflərarası məsafə","Standart","Az","Orta","Geniş"],"font":["Şrift","Saytın şrifti","Çərtiksiz","Çərtikli","Sabit enli"],"align":["Mətnin düzülüşü","Saytın seçimi","Sola","Mərkəzə","Sağa"],"contrast":["Kontrast","Saytın rəngləri","Açıq fon","Tünd fon"],"cursor":["Siçan kursoru","Saytın kursoru","İri tünd","İri ağ"],"images":["Şəkilləri gizlət"],"motion":["Hərəkəti dayandır"],"tooltip":["İzahedici ipucları"],"magnify":["Mətn böyüdücüsü"],"guide":["Oxu xətti"],"mask":["Oxu maskası"],"links":["Keçidləri vurğula"],"focus":["Klaviatura fokusunu vurğula"],"mute":["Medianın səsini söndür"],"targets":["Böyük klik sahələri"],"reader":["Oxu görünüşü"],"colorFilter":["Rəng korluğu filtri","Söndürülüb","Protanopiya (qırmızı)","Deyteranopiya (yaşıl)","Tritanopiya (mavi və sarı)"],"mono":["Boz çalarlar"],"saturation":["Rəng doyması","Standart","Zəif","Canlı"],"brightness":["Parlaqlıq","Standart","Zəif","Parlaq"],"strength":["Kontrast səviyyəsi","Standart","Orta","Güclü"],"autoNight":["Avtomatik gecə rejimi"],"headingHighlight":["Başlıqları vurğula"],"hoverHighlight":["Kursorun altındakı elementi vurğula"],"textColor":["Mətnin rəngi","Saytın seçimi","Tünd mürəkkəb rəngi","Ağ","Mavi","Bənövşəyi","Tünd yaşıl","Krem rəngi"],"headingColor":["Başlıqların rəngi","Saytın seçimi","Tünd mürəkkəb rəngi","Ağ","Mavi","Bənövşəyi","Tünd yaşıl","Krem rəngi"],"backgroundColor":["Fonun rəngi","Saytın seçimi","Tünd mürəkkəb rəngi","Ağ","Mavi","Bənövşəyi","Tünd yaşıl","Krem rəngi"]},"profiles":["Oxu rejimi","Zəif görmə dəstəyi","Diqqəti cəmləmə","Yüksək görünürlük","Hərəkəti azalt","Klaviatura ilə naviqasiya","Rahat klikləmə","Disleksiya üçün oxu","Rəngləri ayırd etməyə dəstək"],"profileHelp":["Oxu görünüşündə abzasların sətirləri qısalır, araları açılır və sadə şrift seçilir. İzahı olan elementə yaxınlaşanda ipucu görünür. Animasiyalar da dayandırılır.","Mətni 150%-ə qədər böyüdür və tünd fonda göstərir. Açıq haşiyəli iri kursoru ekranda izləmək asanlaşır.","Oxuduğunuz zolağın kənarlarını qaraldır, hərəkəti azaldır və səhifədəki medianın səsini kəsir. Növbəti sətrə toxunaraq zolağın yerini dəyişin.","Açıq rəngli, yüksək kontrastlı fondan istifadə edir, başlıqları və keçidləri vurğulayır.","Səhifədəki animasiyaları və oynayan videoları dayandırır, keçid effektlərini söndürür.","Keçidlərin altından xətt çəkir. Tab düyməsi ilə irəlilədikcə çərçivə hansı elementdə olduğunuzu göstərir.","Kursoru və düymələr kimi elementlərin basılan sahəsini böyüdür. Tab düyməsi ilə keçəndə cari elementin ətrafında haşiyə görünür.","Sadə şrift seçir, hərflər və sətirlər arasındakı məsafəni artırır. Mətnin yazı istiqaməti qorunur.","Keçidlərə və klaviatura ilə seçilən elementə haşiyə çəkir. Üç rəng filtrini növbə ilə sınayıb sizə uyğun olanı seçə bilərsiniz."],"copy":{"quickProfilesHint":"Ayarları tətbiq etmək üçün profil seçin. Hər ayarı Ayarlar bölməsində dəyişə bilərsiniz.","quickProfilesTitle":"Hazır profillər","tabHelp":"Kömək","tabQuickProfiles":"Sürətli ayarlar","quick":"Sürətli ayarlar","contrastSettings":"Kontrast","contrastTheme":"Fon mövzusu","helpSections":"Bölməni açın və ya bağlayın","panelHeading":"Əlçatanlıq ayarları","colorFilterHint":"Bir filtr seçin. Səhifənin rəngləri dərhal dəyişir.","languageTitle":"Menyunun dilini seçin","languageHint":"Menyu brauzerinizin dilində açılır. Burada başqa dil seçə bilərsiniz.","languageBack":"Dil seçimini bağla","tabProfiles":"Profillər","tabSettings":"Ayarlar","tabNavigate":"Səhifə bələdçisi","profileIntro":"Profil seçin, sonra ayarları özünüzə uyğunlaşdırın.","keyboardHelp":"Klaviatura qısayolları","helpToggle":"Menyunu aç və ya bağla","helpClose":"Menyunu bağla","helpNext":"Seçimlər arasında irəli və ya geri keç","helpTabs":"Vərəqlər arasında sol və sağ oxlarla keçin. Home ilk vərəqə, End isə sonuncuya aparır.","navHeadings":"Başlıqlar","navRegions":"Səhifə bölmələri","navLinks":"Keçidlər","navLevel":"Başlıq səviyyəsi {level}","navNoRegions":"Bu səhifədə keçid üçün bölmə tapılmadı.","navNoLinks":"Bu səhifədə adı olan keçid tapılmadı.","navMore":"Daha çox göstər","navMain":"Əsas məzmun","navHeader":"Səhifənin üst hissəsi","navFooter":"Səhifənin alt hissəsi","navNavigation":"Naviqasiya menyusu","navAside":"Əlavə məzmun","navSearch":"Axtarış","decrease":"Azalt","increase":"Artır","title":"Əlçatanlıq menyusu","launch":"Əlçatanlıq menyusunu aç","close":"Menyunu bağla","profiles":"Hazır profillər","type":"Mətn və məzmun","read":"Oxu və naviqasiya","tools":"Səhifə alətləri","colors":"Rənglər","nightHint":"Cihaz tünd rejimə keçəndə səhifəyə də tünd fon tətbiq olunur. Kontrast üçün özünüz rəng sxemi seçmisinizsə, həmin seçim qüvvədə qalır.","reset":"Ayarları sıfırla","refreshed":"İlkin ayarlar bərpa edildi.","off":"Sönülü","on":"Açıq","default":"Standart görünüş","active":"Aktiv ayarların sayı: {count}","language":"Menyunun dili","headings":"Başlığa keç","scan":"Etiketləri yoxla","speech":"Mətni səsləndir","stop":"Səsləndirməni dayandır","empty":"Bu səhifədə səsləndirilə bilən mətn tapılmadı.","nosound":"Mətni səsləndirmək üçün brauzerinizdə uyğun səs olmalıdır.","speaking":"Səsləndirmə başladı.","finished":"Səsləndirmə tamamlandı.","stopped":"Səsləndirmə dayandırıldı.","zeroHeadings":"Səhifədə görünən başlıq tapılmadı.","scanIntro":"Bu səhifədə ad və etiketlərin ilkin yoxlanışı","altIssue":"Alternativ mətn atributu olmayan şəkillər","controlIssue":"Adı müəyyən edilməyən forma sahələri","buttonIssue":"Adı müəyyən edilməyən düymələr və ya keçidlər","scanHint":"Nəticələr səhifəni əl ilə yoxlamağa kömək edir.","closeResult":"Nəticəni bağla","statement":"Əlçatanlıq haqqında məlumat","feedback":"Rəy göndər","guideLink":"Menyu bələdçisi","opensInNewTab":"Yeni vərəqdə açılır","poweredBy":"Engellektuel.com tərəfindən təqdim olunur","presetOff":"Profil söndürüldü.","readHint":"Oxu xəttini və ya maskanı hərəkət etdirmək üçün istədiyiniz sətrə toxunun, kursoru hərəkət etdirin və ya Alt düyməsini basılı saxlayaraq yuxarı və ya aşağı oxu basın.","bubbleHint":"Böyüdücü və ya ipucundan istifadə etmək üçün səhifədəki mətnə toxunun, kursoru üzərinə gətirin və ya klaviatura ilə həmin elementə keçin.","automatic":"Cihazın dili (avtomatik)","aiLabel":"Cihazdakı süni intellektlə etiket təklifləri","aiBusy":"Təkliflər hazırlanır…","aiError":"Cihazdakı model təklif hazırlaya bilmədi.","toolsGuide":"Bu ayarlar nə üçündür?","nightPurpose":"Gecə istifadə etdiyiniz rəng rejiminə uyğun oxuyun.","customColors":"Fərdi rənglər","navImages":"Təsviri olan şəkillər","navNoImages":"Bu səhifədə təsviri olan şəkil tapılmadı.","customColorHint":"Mətnin və ya başlıqların rəngi fona yaxındır. Daha rahat oxumaq üçün açıq və ya tünd rəng sınayın.","navigationCategory":"Nə tapmaq istəyirsiniz?","navigationHint":"Səhifədə istədiyiniz yerə keçmək üçün siyahıdan bir element seçin."},"toolHelp":{"size":"Artı düyməsi ilə səhifədəki mətni ilkin ölçüsünün iki mislinədək böyüdün. Kiçiltmək üçün mənfi düyməsindən istifadə edin. Bütün səhifəni böyütmək üçün brauzerin miqyas ayarından istifadə edin.","font":"Saytın şriftini, çərtiksiz, çərtikli və ya sabit enli şrifti seçə bilərsiniz. Hansının rahat oxunduğunu eyni abzasda müqayisə edin.","line":"Artı düyməsi ilə sətirlərin arasını açın. Mənfi düyməsi ilə aralığı tədricən əvvəlki ölçüyə qaytara bilərsiniz.","align":"Abzasları və başlıqları sola, mərkəzə və ya sağa düzün. Saytın əvvəlki düzülüşünə də qayıda bilərsiniz.","spacing":"Artı düyməsi hərflərin arasını açır. Sözlər çox seyrək görünürsə, mənfi düyməsi ilə məsafəni azaldın.","magnify":"Mətnə toxunun və ya kursoru üzərinə gətirin. Mətnin bir hissəsi böyüdülmüş şəkildə ayrıca pəncərədə görünür.","contrast":"Açıq fonda tünd mətn və ya tünd fonda açıq mətn seçin. Əvvəlki rənglərə qayıtmaq üçün saytın rənglərini seçin.","strength":"Səhifənin açıq və tünd sahələri arasındakı fərqi artırır. Orta və ya güclü səviyyəni sınayın.","mono":"Səhifəni boz çalarlarda göstərir. Söndürəndə rəngli görünüş bərpa olunur.","saturation":"Səhifədəki rəngləri solğunlaşdırın və ya daha canlı edin. Standart seçim ilkin rəng doymasını bərpa edir.","brightness":"Səhifənin görünüşünü tündləşdirin və ya işıqlandırın. Bu seçim yalnız səhifənin məzmununa təsir edir.","colorFilter":"Ayarlarda rəng filtrini aktivləşdirin və üç filtrdən birini seçin.","reader":"Əsas mətndə uzun sətirləri qısaldır və sətirlər arasını açır. Beləcə bir sətirdən digərinə keçmək asanlaşır.","guide":"Oxuduğunuz sətri üfüqi xətlə işarələyir. Xətti kursorla, ekrana toxunaraq və ya Alt ilə yuxarı və aşağı oxlara basaraq hərəkət etdirin.","mask":"Üfüqi oxu zolağının kənarlarını qaraldır. Zolağın yerini dəyişmək üçün istədiyiniz sətrə toxunun və ya Alt ilə yuxarı və aşağı oxlara basın.","speech":"Seçdiyiniz mətni səsləndirir. Mətn seçilməyibsə, əsas məzmunu oxuyur. Dayandırmaq üçün yenidən basın.","mute":"Səhifədəki audio və video pleyerlərin səsini kəsir. Söndürəndə hər pleyerin əvvəlki səs vəziyyəti bərpa olunur.","motion":"Səhifənin animasiyalarını və oynayan videoları dayandırır. Keçid effektlərini və rəvan sürüşdürməni də söndürür.","images":"Mətndəki şəkilləri görünməz edir, səhifədə tutduqları yer isə qalır. Yenidən basanda şəkillər görünür.","focus":"Klaviatura ilə keçdiyiniz elementi nəzərəçarpan haşiyə ilə göstərir. Tab düyməsinə basaraq növbəti elementi izləyin.","links":"Keçidlərin altından xətt çəkir və ətrafına haşiyə əlavə edir. Beləcə onları adi mətndən rəngə baxmadan da seçə bilərsiniz.","cursor":"İri tünd və ya iri ağ ox seçin. Hər iki kursorun fərqli rəngdə haşiyəsi var. İstəsəniz, saytın kursoruna qayıda bilərsiniz.","targets":"Düymələrin, menyudakı keçidlərin və bir çox forma sahəsinin basılan hissəsini genişləndirir.","tooltip":"İzahı olan şəklə və ya idarəetmə elementinə toxunanda, yaxud üzərinə keçəndə saytın verdiyi izah görünür.","scan":"Şəkillərdə alternativ mətn atributunu, forma sahələrində, düymələrdə və keçidlərdə isə adın olub-olmadığını yoxlayır. Nəticəni görmək üçün basın.","headingHighlight":"Oxuyarkən hər bölmənin başlanğıcını asan tapmaq üçün səhifədəki başlıqları vurğulayır.","hoverHighlight":"Kursoru keçidin, düymənin və ya forma sahəsinin üzərinə aparın. İşarə etdiyiniz element daha aydın görünəcək.","textColor":"Mətnin rəngini başlıqların və fonun rəngindən ayrıca seçin. «Saytın seçimi» mətnin əvvəlki rəngini bərpa edir.","headingColor":"Başlıqların rəngini ayrıca seçərək onları abzaslardan fərqləndirə bilərsiniz. İstəsəniz, başlıqların əvvəlki rənginə qayıdın.","backgroundColor":"Səhifə üçün fon rəngi seçin. Mətn və başlıq rənglərini ayrıca dəyişərək rahat oxunan rəng birləşməsi yarada bilərsiniz."},"profilePurpose":["Uzun mətnləri daha rahat oxuyun","Tünd fonda daha böyük mətn","Oxuduğunuz sətri önə çıxarın","Başlıqları və keçidləri vurğulayın","Animasiyaları və videoları dayandırın","Klaviatura fokusunu izləyin","Göstəricini və klik sahələrini böyüdün","Hərf və sətir aralığını artırın","Rənglə işarələnən məlumatı ayırd edin."]},"tk":{"choices":{"size":["Tekstiň ölçegi","Adaty","125%","150%","200%"],"line":["Setir aralygy","Adaty","1,7 esse","2 esse","2,4 esse"],"spacing":["Harplaryň aralygy","Adaty","Az","Ortaça","Giň"],"font":["Şrift","Saýtyň şrifti","Kertiksiz","Kertikli","Deň inli"],"align":["Teksti deňlemek","Saýtyň sazlamasy","Çepe","Merkeze","Saga"],"contrast":["Kontrast","Saýtyň reňkleri","Açyk fon","Garaňky fon"],"cursor":["Syçanjygyň görkezijisi","Saýtyň görkezijisi","Uly goýy","Uly ak"],"images":["Suratlary gizle"],"motion":["Hereketi duruz"],"tooltip":["Gysga düşündirişler"],"magnify":["Teksti ulaldyjy"],"guide":["Okaýyş çyzygy"],"mask":["Okaýyş maskasy"],"links":["Salgylanmalary tapawutlandyr"],"focus":["Klawiatura fokusyny görkez"],"mute":["Mediýanyň sesini öçür"],"targets":["Uly basyş meýdanlary"],"reader":["Okaýyş görnüşi"],"colorFilter":["Reňkleri tapawutlandyrmak üçin süzgüç","Öçük","Protanopiýa (gyzyl)","Deýteranopiýa (ýaşyl)","Tritanopiýa (gök we sary)"],"mono":["Çal öwüşginler"],"saturation":["Reňk doýgunlygy","Adaty","Pes","Doýgun"],"brightness":["Ýagtylyk","Adaty","Öçügsi","Ýagty"],"strength":["Kontrast derejesi","Adaty","Ortaça","Güýçli"],"autoNight":["Awtomatik gije tertibi"],"headingHighlight":["Sözbaşylary tapawutlandyr"],"hoverHighlight":["Görkezijiniň aşagyndaky elementi tapawutlandyr"],"textColor":["Tekstiň reňki","Saýtyň sazlamasy","Goýy syýa reňki","Ak","Gök","Benewşe","Goýy ýaşyl","Krem reňki"],"headingColor":["Sözbaşylaryň reňki","Saýtyň sazlamasy","Goýy syýa reňki","Ak","Gök","Benewşe","Goýy ýaşyl","Krem reňki"],"backgroundColor":["Fonuň reňki","Saýtyň sazlamasy","Goýy syýa reňki","Ak","Gök","Benewşe","Goýy ýaşyl","Krem reňki"]},"profiles":["Okamak tertibi","Pes görüş üçin goldaw","Ünsi jemlemek","Aýdyň görnüş","Hereketi azalt","Klawiatura bilen gezmek","Aňsat basmak","Disleksiýa üçin okamak","Reňkleri tapawutlandyrmaga ýardam"],"profileHelp":["Abzaslary gysga setirler we ýönekeý şrift bilen görkezýär. Düşündirişi bolan elementiň üstüne görkezijini eltseňiz, gysga maglumat çykýar. Animasiýalar hem saklanýar.","Teksti 150%-e çenli ulaldyp, garaňky fonda görkezýär. Açyk jähekli uly görkezijini ekranda tapmak aňsatlaşýar.","Okaýan zolagyňyzyň daşyny garaňkylaşdyrýar, hereketi azaldýar we sahypadaky sesleri öçürýär. Zolagy indiki setire geçirmek üçin şol ýere degiň.","Açyk reňkli, ýokary kontrastly fon ulanýar we sözbaşylary hem-de baglanyşyklary tapawutlandyrýar.","Sahypadaky animasiýalary we oýnap duran wideolary sägindirýär, geçiş effektlerini öçürýär.","Baglanyşyklaryň aşagyny çyzýar. Tab düwmesi bilen geçeniňizde çarçuwa haýsy elementde durandygyňyzy görkezýär.","Görkezijini we düwmeler ýaly elementleriň basylýan ýerlerini ulaldýar. Tab düwmesi bilen geçeniňizde, saýlanan elementiň daşynda çäk görünýär.","Ýönekeý şrift ulanýar we harplaryň hem-de setirleriň arasyny giňeldýär. Tekstiň ýazuw ugry saklanýar.","Salgylanmalaryň we klawiatura bilen saýlanan elementiň daşyna çyzyk çekýär. Üç reňk süzgüjini synap, özüňize amatlysyny saýlaň."],"copy":{"quickProfilesHint":"Sazlamalary ulanmak üçin profil saýlaň. Her birini Sazlamalar bölüminde üýtgedip bilersiňiz.","quickProfilesTitle":"Taýýar profiller","tabHelp":"Kömek","tabQuickProfiles":"Çalt sazlamalar","quick":"Çalt sazlamalar","contrastSettings":"Kontrast","contrastTheme":"Fon görnüşi","helpSections":"Bölümi açmak ýa-da ýapmak","panelHeading":"Elýeterlilik sazlamalary","colorFilterHint":"Bir süzgüç saýlaň. Sahypadaky reňkler derrew üýtgär.","languageTitle":"Menýunyň dilini saýlaň","languageHint":"Menýu brauzeriňiziň dilinde açylýar. Bu ýerden başga dil saýlap bilersiňiz.","languageBack":"Dil saýlawyny ýap","tabProfiles":"Profiller","tabSettings":"Sazlamalar","tabNavigate":"Sahypa ugrukdyryjysy","profileIntro":"Profil saýlaň, soňra sazlamalary islegiňize görä üýtgediň.","keyboardHelp":"Klawiatura gysga ýollary","helpToggle":"Menýuny aç ýa-da ýap","helpClose":"Menýuny ýap","helpNext":"Saýlawlaryň arasynda öňe ýa-da yza geç","helpTabs":"Bölümler arasynda çep we sag peýkamlar bilen geçiň. Home birinji, End soňky bölüme geçirýär.","navHeadings":"Sözbaşylar","navRegions":"Sahypanyň bölümleri","navLinks":"Baglanyşyklar","navLevel":"Sözbaşy derejesi {level}","navNoRegions":"Bu sahypada geçmek üçin bölüm tapylmady.","navNoLinks":"Bu sahypada atlandyrylan baglanyşyk tapylmady.","navMore":"Has köp görkez","navMain":"Esasy mazmun","navHeader":"Sahypanyň ýokarky bölegi","navFooter":"Sahypanyň aşaky bölegi","navNavigation":"Geçiş menýusy","navAside":"Goşmaça mazmun","navSearch":"Gözleg","decrease":"Azalt","increase":"Artdyr","title":"Elýeterlilik menýusy","launch":"Elýeterlilik menýusyny aç","close":"Menýuny ýap","profiles":"Taýýar profiller","type":"Tekst we mazmun","read":"Okamak we sahypada gezmek","tools":"Sahypanyň gurallary","colors":"Reňkler","nightHint":"Enjam garaňky tertibe geçende sahypanyň fony hem garaňkylanýar. Kontrast üçin özüňiz saýlan reňkleriňiz ileri tutulýar.","reset":"Başlangyç sazlamalary dikelt","refreshed":"Başlangyç sazlamalar dikeldildi.","off":"Öçük","on":"Açyk","default":"Adaty görnüş","active":"Işjeň sazlamalaryň sany: {count}","language":"Menýunyň dili","headings":"Sözbaşa geç","scan":"Bellikleri barla","speech":"Teksti sesli oka","stop":"Sesli okaýşy duruz","empty":"Bu sahypada sesli okamak üçin tekst tapylmady.","nosound":"Sesli okamak üçin brauzeriňizde elýeterli ses bolmaly.","speaking":"Sesli okaýyş başlandy.","finished":"Sesli okaýyş tamamlandy.","stopped":"Sesli okaýyş duruzyldy.","zeroHeadings":"Bu sahypada görünýän sözbaşy tapylmady.","scanIntro":"Bu sahypadaky atlaryň we bellikleriň başlangyç barlagy","altIssue":"Alternatiw tekst atributy bolmadyk suratlar","controlIssue":"Ady tapylmadyk forma meýdanlary","buttonIssue":"Ady tapylmadyk düwmeler ýa-da salgylanmalar","scanHint":"Netijeler sahypany el bilen barlamaga kömek edýär.","closeResult":"Netijäni ýap","statement":"Elýeterlilik barada maglumat","feedback":"Pikir iber","guideLink":"Menýu gollanmasy","opensInNewTab":"Täze goýmada açylýar","poweredBy":"Engellektuel.com tarapyndan hödürlenýär","presetOff":"Profil öçürildi.","readHint":"Okaýyş çyzygyny ýa-da maskany süýşürmek üçin gerekli setire degiň, kursory süýşüriň ýa-da Alt düwmesini basyp saklap, ýokary ýa-da aşak ok düwmesine basyň.","bubbleHint":"Ulaldyjyny ulanmak ýa-da düşündirişi görmek üçin sahypadaky tekste degiň, kursory onuň üstüne getiriň ýa-da klawiatura bilen degişli elemente geçiň.","automatic":"Enjamyň dili (awtomatik)","aiLabel":"Enjamdaky emeli aňyň bellik teklipleri","aiBusy":"Teklipler taýýarlanýar…","aiError":"Enjamdaky model teklip taýýarlap bilmedi.","toolsGuide":"Bu sazlamalar näme edýär?","nightPurpose":"Gijelerine enjamyňyzyň reňk tertibinde okaň.","customColors":"Özüňiz saýlaýan reňkler","navImages":"Düşündirişi bolan suratlar","navNoImages":"Bu sahypada düşündirişi bolan surat tapylmady.","customColorHint":"Tekstiň ýa-da sözbaşylaryň reňki fonuň reňkine ýakyn. Okamak aňsat bolar ýaly has açyk ýa-da has goýy reňki synap görüň.","navigationCategory":"Näme tapmak isleýärsiňiz?","navigationHint":"Sahypadaky ýerine geçmek üçin sanawdan bir elementi saýlaň."},"toolHelp":{"size":"Goşmak düwmesi bilen teksti öňki ölçeginiň iki essesine çenli ulaldyň. Aýyrmak düwmesi ony kem-kemden kiçeldýär. Tutuş sahypany ulaltmak üçin brauzeriň ulaltmak sazlamasyny ulanyň.","font":"Saýtyň şriftini, kertiksiz, kertikli ýa-da deň inli şrifti saýlap bilersiňiz. Okamaga haýsysynyň amatlydygyny bir abzasda deňeşdiriň.","line":"Goşmak düwmesi setirleriň arasyny giňeldýär. Aýyrmak düwmesi bilen aralygy ýene daraldyp bilersiňiz.","align":"Abzaslary we sözbaşylary çepe, merkeze ýa-da saga deňläň. Saýtyň öňki deňlemesini hem saýlap bilersiňiz.","spacing":"Goşmak düwmesi harplaryň arasyny açýar. Sözler aşa seýrek görünse, aýyrmak düwmesine basyň.","magnify":"Tekste degiň ýa-da görkezijini üstüne eltiň. Tekstiň bir bölegi aýratyn penjirede uly harp bilen görkezilýär.","contrast":"Açyk fonda garaňky teksti ýa-da garaňky fonda açyk teksti saýlaň. Öňki görnüşine dolanmak üçin saýtyň reňklerini saýlaň.","strength":"Sahypadaky açyk we garaňky ýerleriň arasyndaky tapawudy artdyrýar. Ortaça ýa-da güýçli derejäni synap görüň.","mono":"Sahypa çal öwüşginlerde görünýär. Bu sazlamany öçürseňiz, reňkler gaýdyp gelýär.","saturation":"Reňkleri has solgun ýa-da has doýgun edip görkezýär. Adaty sazlama öňki reňk doýgunlygyny dikeldýär.","brightness":"Sahypadaky mazmuny öçügsi ýa-da has ýagty edip görkezýär.","colorFilter":"Sazlamalarda reňk süzgüjini açyň we üç süzgüjiň birini saýlaň.","reader":"Esasy tekstdäki uzyn setirleri gysgaldýar we setirleriň arasyny giňeldýär. Bu indiki setiri tapmaga kömek edýär.","guide":"Okaýan setiriňizi kese çyzyk bilen görkezýär. Çyzygy görkeziji, ekrana degmek ýa-da Alt bilen ýokary we aşak ok düwmeleri arkaly süýşüriň.","mask":"Kese okaýyş zolagynyň daşyndaky ýerleri garaňkylaşdyrýar. Zolagy süýşürmek üçin setire degiň ýa-da Alt bilen ýokary we aşak ok düwmelerini ulanyň.","speech":"Saýlan tekstiňizi sesli okaýar. Tekst saýlanmadyk bolsa, esasy mazmuny okaýar. Duruzmak üçin gaýtadan basyň.","mute":"Sahypadaky ses we wideo pleýerleriniň sesini öçürýär. Sazlamany öçüreniňizde, her pleýeriň öňki ses ýagdaýy dikeldilýär.","motion":"Sahypadaky animasiýalary we görkezilýän wideolary duruzýar. Geçiş täsirlerini we endigan süýşürmäni hem öçürýär.","images":"Tekstiň içindäki suratlary gizleýär. Suratlaryň eýeleýän ýeri saklanýar we gaýtadan bassaňyz olar görünýär.","focus":"Klawiatura bilen geçýän elementiňiziň daşyna aýdyň çyzyk çekýär. Indiki elementi görmek üçin Tab düwmesine basyň.","links":"Salgylanmalaryň aşagyna we daşyna çyzyk çekýär. Olary reňkine seretmezden hem adaty tekstden tapawutlandyryp bilersiňiz.","cursor":"Uly goýy ýa-da uly ak ok saýlaň. Ikisiniň hem fonuň üstünde saýgarylýan jähegi bar. Isleseňiz saýtyň görkezijisine dolanyň.","targets":"Düwmeleriň, menýudaky salgylanmalaryň we köp sanly forma meýdanlarynyň basylýan ýerini ulaldýar.","tooltip":"Düşündirişi bolan surata ýa-da dolandyryş elementine degseňiz ýa-da üstüne görkezijini eltseňiz, saýtyň beren düşündirişi görünýär.","scan":"Suratlarda alternatiw tekst üçin atributyň, forma meýdanlarynda, düwmelerde we salgylanmalarda bolsa adyň bardygyny barlaýar. Netijäni görmek üçin basyň.","headingHighlight":"Okaýan wagtyňyz her bölümiň başlanýan ýerini tapmak üçin sahypadaky sözbaşylary tapawutlandyrýar.","hoverHighlight":"Görkezijini salgylanmanyň, düwmäniň ýa-da forma meýdanynyň üstüne eltiň. Şol element has aýdyň görüner.","textColor":"Tekstiň reňkini sözbaşylaryň we fonuň reňkinden aýratyn saýlaň. «Saýtyň sazlamasy» tekstiň öňki reňkini dikeldýär.","headingColor":"Sözbaşylara aýratyn reňk saýlap, olary abzaslardan tapawutlandyryp bilersiňiz. Sözbaşylaryň öňki reňkine hem dolanyp bilersiňiz.","backgroundColor":"Sahypanyň fonuna reňk saýlaň. Okamaga amatly bolmagy üçin tekstiň we sözbaşylaryň reňkini aýratyn sazlap bilersiňiz."},"profilePurpose":["Uzyn tekstleri aňsat okaň","Garaňky fonda has uly ýazgy","Okaýan setiriňizi tapawutlandyryň","Sözbaşylary we baglanyşyklary tapawutlandyryň","Animasiýalary we wideolary sägindiriň","Klawiaturanyň fokusyny görüň","Görkezijini we basylýan ýerleri ulaldyň","Harplaryň we setirleriň arasyny giňeldiň","Reňk bilen bellenen maglumaty saýgarmaga kömek edýär."]},"el":{"choices":{"size":["Μέγεθος κειμένου","Προεπιλογή","125%","150%","200%"],"line":["Διάστιχο","Προεπιλογή","1,7×","2×","2,4×"],"spacing":["Απόσταση γραμμάτων","Προεπιλογή","Μικρή","Μεσαία","Μεγάλη"],"font":["Γραμματοσειρά","Του ιστότοπου","Χωρίς πατούρες","Με πατούρες","Σταθερού πλάτους"],"align":["Στοίχιση κειμένου","Του ιστότοπου","Αριστερά","Στο κέντρο","Δεξιά"],"contrast":["Αντίθεση","Χρώματα ιστότοπου","Ανοιχτό φόντο","Σκούρο φόντο"],"cursor":["Δείκτης ποντικιού","Δείκτης ιστότοπου","Μεγάλος σκούρος δείκτης","Μεγάλος λευκός δείκτης"],"images":["Απόκρυψη εικόνων"],"motion":["Παύση κίνησης"],"tooltip":["Συμβουλές εργαλείων"],"magnify":["Μεγεθυντικός φακός κειμένου"],"guide":["Οδηγός ανάγνωσης"],"mask":["Μάσκα ανάγνωσης"],"links":["Επισήμανση συνδέσμων"],"focus":["Ένδειξη εστίασης πληκτρολογίου"],"mute":["Σίγαση πολυμέσων"],"targets":["Μεγαλύτερες περιοχές κλικ"],"reader":["Διάταξη ανάγνωσης"],"colorFilter":["Φίλτρο αχρωματοψίας","Ανενεργό","Πρωτανωπία (κόκκινο)","Δευτερανωπία (πράσινο)","Τριτανωπία (μπλε και κίτρινο)"],"mono":["Αποχρώσεις του γκρι"],"saturation":["Κορεσμός χρωμάτων","Προεπιλογή","Χαμηλός","Έντονος"],"brightness":["Φωτεινότητα","Προεπιλογή","Χαμηλή","Υψηλή"],"strength":["Επίπεδο αντίθεσης","Προεπιλογή","Μέτριο","Υψηλό"],"autoNight":["Αυτόματη νυχτερινή λειτουργία"],"headingHighlight":["Επισήμανση επικεφαλίδων"],"hoverHighlight":["Επισήμανση στοιχείου κάτω από τον δείκτη"],"textColor":["Χρώμα κειμένου","Χρώμα ιστότοπου","Σκούρο μελανί","Λευκό","Μπλε","Μοβ","Σκούρο πράσινο","Κρεμ"],"headingColor":["Χρώμα επικεφαλίδων","Χρώμα ιστότοπου","Σκούρο μελανί","Λευκό","Μπλε","Μοβ","Σκούρο πράσινο","Κρεμ"],"backgroundColor":["Χρώμα φόντου","Χρώμα ιστότοπου","Σκούρο μελανί","Λευκό","Μπλε","Μοβ","Σκούρο πράσινο","Κρεμ"]},"profiles":["Λειτουργία ανάγνωσης","Υποστήριξη χαμηλής όρασης","Λειτουργία συγκέντρωσης","Ενισχυμένη ορατότητα","Μείωση κίνησης","Πλοήγηση με πληκτρολόγιο","Ευκολότερο κλικ","Ανάγνωση με δυσλεξία","Διάκριση χρωμάτων"],"profileHelp":["Χρησιμοποιεί απλή γραμματοσειρά, αραιώνει τις γραμμές και περιορίζει το πλάτος των μεγάλων παραγράφων. Περάστε τον δείκτη πάνω από ένα στοιχείο για να δείτε την περιγραφή του, εφόσον υπάρχει. Διακόπτει επίσης τις κινούμενες εικόνες.","Εμφανίζει το κείμενο στο 150% σε σκούρο φόντο. Ο μεγαλύτερος δείκτης εντοπίζεται πιο εύκολα στην οθόνη.","Σκουραίνει την περιοχή πάνω και κάτω από τη γραμμή ανάγνωσης, μειώνει την κίνηση και θέτει τα πολυμέσα σε σίγαση. Αγγίξτε άλλη γραμμή για να μετακινήσετε τη φωτεινή λωρίδα.","Χρησιμοποιεί ανοιχτόχρωμο φόντο με έντονη αντίθεση και τονίζει επικεφαλίδες και συνδέσμους.","Διακόπτει προσωρινά τα κινούμενα εφέ και τα βίντεο που παίζουν στη σελίδα και απενεργοποιεί τα εφέ μετάβασης.","Υπογραμμίζει τους συνδέσμους. Ένα πλαίσιο δείχνει το στοιχείο στο οποίο βρίσκεστε όταν κινείστε με το Tab.","Μεγαλώνει τον δείκτη και την επιφάνεια αφής των κουμπιών. Όταν προχωράτε με το Tab, ένα περίγραμμα δείχνει πού βρίσκεστε.","Χρησιμοποιεί απλή γραμματοσειρά και αυξάνει τα διαστήματα ανάμεσα στα γράμματα και τις γραμμές. Διατηρεί την κατεύθυνση γραφής.","Προσθέτει περίγραμμα στους συνδέσμους και στην εστίαση του πληκτρολογίου. Δοκιμάστε τα τρία φίλτρα και επιλέξτε αυτό με το οποίο ξεχωρίζετε καλύτερα τα χρώματα."],"copy":{"quickProfilesHint":"Επιλέξτε προφίλ για να εφαρμοστούν οι ρυθμίσεις του. Μπορείτε να τις αλλάξετε ξεχωριστά στην καρτέλα ρυθμίσεων.","quickProfilesTitle":"Έτοιμα προφίλ","tabHelp":"Βοήθεια","tabQuickProfiles":"Γρήγορες ρυθμίσεις","quick":"Γρήγορες ρυθμίσεις","contrastSettings":"Αντίθεση","contrastTheme":"Θέμα φόντου","helpSections":"Άνοιγμα ή κλείσιμο ενότητας","panelHeading":"Ρυθμίσεις προσβασιμότητας","colorFilterHint":"Επιλέξτε φίλτρο. Τα χρώματα της σελίδας αλλάζουν αμέσως.","languageTitle":"Επιλέξτε γλώσσα μενού","languageHint":"Το μενού ανοίγει στη γλώσσα του προγράμματος περιήγησής σας. Εδώ μπορείτε να επιλέξετε άλλη γλώσσα.","languageBack":"Κλείσιμο επιλογής γλώσσας","tabProfiles":"Προφίλ","tabSettings":"Ρυθμίσεις","tabNavigate":"Πλοήγηση στη σελίδα","profileIntro":"Επιλέξτε προφίλ και προσαρμόστε τις ρυθμίσεις που θέλετε.","keyboardHelp":"Συντομεύσεις πληκτρολογίου","helpToggle":"Άνοιγμα ή κλείσιμο του μενού","helpClose":"Κλείσιμο του μενού","helpNext":"Μετάβαση στην επόμενη ή την προηγούμενη επιλογή","helpTabs":"Χρησιμοποιήστε το αριστερό και το δεξί βέλος για αλλαγή καρτέλας. Το Home ανοίγει την πρώτη και το End την τελευταία.","navHeadings":"Επικεφαλίδες","navRegions":"Περιοχές σελίδας","navLinks":"Σύνδεσμοι","navLevel":"Επικεφαλίδα επιπέδου {level}","navNoRegions":"Δεν βρέθηκαν περιοχές πλοήγησης στη σελίδα.","navNoLinks":"Δεν βρέθηκαν σύνδεσμοι με όνομα στη σελίδα.","navMore":"Εμφάνιση περισσότερων","navMain":"Κύριο περιεχόμενο","navHeader":"Κεφαλίδα σελίδας","navFooter":"Υποσέλιδο","navNavigation":"Μενού πλοήγησης","navAside":"Σχετικό περιεχόμενο","navSearch":"Αναζήτηση","decrease":"Μείωση","increase":"Αύξηση","title":"Μενού προσβασιμότητας","launch":"Άνοιγμα μενού προσβασιμότητας","close":"Κλείσιμο μενού","profiles":"Έτοιμα προφίλ","type":"Κείμενο και περιεχόμενο","read":"Ανάγνωση και πλοήγηση","tools":"Εργαλεία σελίδας","colors":"Χρώματα","nightHint":"Εφαρμόζει σκούρο φόντο όταν η συσκευή σας περνά σε σκοτεινή λειτουργία. Προτεραιότητα έχει το φωτεινό ή σκούρο θέμα που έχετε επιλέξει εσείς.","reset":"Επαναφορά προτιμήσεων","refreshed":"Έγινε επαναφορά των προεπιλεγμένων ρυθμίσεων.","off":"Ανενεργό","on":"Ενεργό","default":"Προεπιλεγμένη προβολή","active":"Ενεργές ρυθμίσεις: {count}","language":"Γλώσσα μενού","headings":"Μετάβαση σε επικεφαλίδα","scan":"Έλεγχος ετικετών","speech":"Εκφώνηση κειμένου","stop":"Διακοπή εκφώνησης","empty":"Δεν βρέθηκε κείμενο για εκφώνηση στη σελίδα.","nosound":"Για την εκφώνηση χρειάζεται διαθέσιμη φωνή στο πρόγραμμα περιήγησης.","speaking":"Η εκφώνηση ξεκίνησε.","finished":"Η εκφώνηση ολοκληρώθηκε.","stopped":"Η εκφώνηση διακόπηκε.","zeroHeadings":"Δεν βρέθηκαν ορατές επικεφαλίδες.","scanIntro":"Βασικός έλεγχος ονομάτων και ετικετών στη σελίδα","altIssue":"Εικόνες χωρίς ιδιότητα alt","controlIssue":"Πεδία χωρίς αναγνωρίσιμο όνομα","buttonIssue":"Κουμπιά ή σύνδεσμοι χωρίς αναγνωρίσιμο όνομα","scanHint":"Χρησιμοποιήστε τα αποτελέσματα ως οδηγό για τον χειροκίνητο έλεγχο.","closeResult":"Κλείσιμο αποτελέσματος","statement":"Πληροφορίες προσβασιμότητας","feedback":"Αποστολή σχολίων","guideLink":"Οδηγός μενού","opensInNewTab":"Ανοίγει σε νέα καρτέλα","poweredBy":"Παρέχεται από το Engellektuel.com","presetOff":"Η επιλογή προφίλ καταργήθηκε.","readHint":"Για να μετακινήσετε τον οδηγό ή τη μάσκα ανάγνωσης, αγγίξτε μια γραμμή, μετακινήστε τον δείκτη ή κρατήστε πατημένο το Alt και πατήστε το πάνω ή το κάτω βέλος.","bubbleHint":"Για να χρησιμοποιήσετε τον μεγεθυντικό φακό ή να δείτε μια υπόδειξη, αγγίξτε το κείμενο, περάστε τον δείκτη από πάνω του ή μεταβείτε στο στοιχείο με το πληκτρολόγιο.","automatic":"Γλώσσα συσκευής (αυτόματα)","aiLabel":"Προτάσεις ετικετών από τεχνητή νοημοσύνη στη συσκευή","aiBusy":"Δημιουργία προτάσεων…","aiError":"Το μοντέλο στη συσκευή δεν μπόρεσε να δημιουργήσει πρόταση.","toolsGuide":"Τι κάνουν αυτές οι ρυθμίσεις;","nightPurpose":"Ακολουθήστε το θέμα της συσκευής","customColors":"Προσαρμοσμένα χρώματα","customColorHint":"Το χρώμα του κειμένου ή των επικεφαλίδων μοιάζει πολύ με το φόντο. Δοκιμάστε πιο ανοιχτό ή πιο σκούρο χρώμα για ευκολότερη ανάγνωση.","navImages":"Εικόνες με περιγραφή","navNoImages":"Δεν βρέθηκαν εικόνες με περιγραφή σε αυτή τη σελίδα.","navigationCategory":"Τι θέλετε να βρείτε;","navigationHint":"Επιλέξτε ένα στοιχείο για να μεταβείτε στη θέση του στη σελίδα."},"toolHelp":{"size":"Χρησιμοποιήστε το συν και το μείον για να ρυθμίσετε το κείμενο από το 100% έως το 200% του αρχικού του μεγέθους. Για να μεγεθύνετε ολόκληρη τη σελίδα μαζί με τις εικόνες, χρησιμοποιήστε το ζουμ του περιηγητή σας.","font":"Πατήστε διαδοχικά για να συγκρίνετε μια απλή γραμματοσειρά, μια γραμματοσειρά με πατούρες, μια σταθερού πλάτους και τη γραμματοσειρά του ιστοτόπου.","line":"Με το συν αυξάνετε την απόσταση ανάμεσα στις γραμμές. Με το μείον τις φέρνετε πιο κοντά.","align":"Στοιχίζει το κείμενο αριστερά, στο κέντρο ή δεξιά. Συνεχίστε να πατάτε για να επιστρέψετε στην αρχική στοίχιση.","spacing":"Αλλάξτε την απόσταση ανάμεσα στα γράμματα με το συν και το μείον. Η αλλαγή φαίνεται αμέσως στο κείμενο.","magnify":"Αγγίξτε ένα κείμενο ή περάστε τον δείκτη από πάνω του. Ένα σύντομο απόσπασμα θα εμφανιστεί με μεγαλύτερα γράμματα.","contrast":"Επιλέξτε φωτεινό ή σκούρο φόντο. Για να επαναφέρετε την αρχική εμφάνιση, επιλέξτε τα χρώματα του ιστοτόπου.","strength":"Επιλέξτε επίπεδο αντίθεσης από τη λίστα για να διακρίνετε ευκολότερα τους φωτεινούς από τους σκούρους τόνους.","mono":"Εμφανίζει τη σελίδα σε αποχρώσεις του γκρι. Πατήστε ξανά για να επαναφέρετε τα χρώματα.","saturation":"Κάνει τα χρώματα πιο απαλά ή πιο ζωηρά. Πατήστε για να συγκρίνετε τα επίπεδα.","brightness":"Σκουραίνει ή φωτίζει το περιεχόμενο της σελίδας. Η ρύθμιση φωτεινότητας της οθόνης σας παραμένει ίδια.","colorFilter":"Στις ρυθμίσεις, ενεργοποιήστε το φίλτρο χρωμάτων και επιλέξτε ένα από τα τρία φίλτρα.","reader":"Περιορίζει το πλάτος των μεγάλων παραγράφων του κύριου κειμένου και αραιώνει τις γραμμές. Έτσι το μάτι διανύει μικρότερη απόσταση ως την αρχή της επόμενης γραμμής.","guide":"Μια οριζόντια γραμμή δείχνει πού διαβάζετε. Αγγίξτε μια γραμμή ή πατήστε Alt και το πάνω ή κάτω βέλος για να τη μετακινήσετε.","mask":"Σκουραίνει τη σελίδα πάνω και κάτω από μια λωρίδα ανάγνωσης. Αγγίξτε μια γραμμή ή μετακινήστε τον δείκτη για να μετακινήσετε τη λωρίδα.","speech":"Επιλέξτε κείμενο και πατήστε το κουμπί για να το ακούσετε. Χωρίς επιλογή ο περιηγητής διαβάζει το κύριο περιεχόμενο της σελίδας.","mute":"Κλείνει τον ήχο των στοιχείων ήχου και βίντεο της σελίδας. Με την απενεργοποίηση, κάθε στοιχείο επιστρέφει στην προηγούμενη κατάσταση ήχου.","motion":"Διακόπτει προσωρινά τα κινούμενα εφέ και τα βίντεο που αναπαράγει η ίδια η σελίδα. Απενεργοποιεί και την ομαλή κύλιση και τα εφέ μετάβασης.","images":"Κρύβει τις εικόνες διατηρώντας τη θέση τους στη σελίδα. Πατήστε ξανά για να εμφανιστούν στο ίδιο σημείο.","focus":"Εμφανίζει έντονο περίγραμμα γύρω από τον σύνδεσμο, το κουμπί ή το πεδίο στο οποίο φτάνετε με το Tab.","links":"Υπογραμμίζει τους συνδέσμους και τους περιβάλλει με πλαίσιο ώστε να ξεχωρίζουν μέσα στο κείμενο.","cursor":"Επιλέξτε μεγάλο σκούρο ή λευκό δείκτη. Το περίγραμμα σε αντίθετο χρώμα σας βοηθά να τον εντοπίζετε πάνω στη σελίδα.","targets":"Αυξάνει την επιφάνεια που μπορείτε να πατήσετε σε κουμπιά, συνδέσμους πλοήγησης και στα περισσότερα πεδία φόρμας.","tooltip":"Αγγίξτε ένα στοιχείο, περάστε τον δείκτη από πάνω του ή εστιάστε σε αυτό με το πληκτρολόγιο για να δείτε την περιγραφή που τυχόν παρέχει ο ιστότοπος.","scan":"Μετρά εικόνες χωρίς εναλλακτικό κείμενο και πεδία, κουμπιά και συνδέσμους για τα οποία δεν βρίσκει όνομα. Τα σύνολα για τη σελίδα εμφανίζονται στο μενού.","headingHighlight":"Προσθέτει πλαίσιο στις επικεφαλίδες ώστε να εντοπίζετε πού ξεκινά κάθε ενότητα καθώς διατρέχετε τη σελίδα.","hoverHighlight":"Μετακινήστε τον δείκτη πάνω από έναν σύνδεσμο, ένα κουμπί ή ένα πεδίο φόρμας για να εμφανιστεί πλαίσιο γύρω του.","textColor":"Επιλέξτε χρώμα για το κυρίως κείμενο. Μπορείτε να ρυθμίσετε ξεχωριστά το χρώμα των επικεφαλίδων και του φόντου.","headingColor":"Επιλέξτε χρώμα για τις επικεφαλίδες. Το κυρίως κείμενο διατηρεί το δικό του χρώμα.","backgroundColor":"Επιλέξτε χρώμα φόντου για τη σελίδα. Για πιο άνετη ανάγνωση, μπορείτε να προσαρμόσετε και το χρώμα του κειμένου."},"profilePurpose":["Διαβάστε μεγάλα κείμενα πιο εύκολα","Μεγαλύτερο κείμενο σε σκούρο φόντο","Ξεχωρίστε τη γραμμή που διαβάζετε","Τονίστε επικεφαλίδες και συνδέσμους","Παύση κινούμενων εφέ και βίντεο","Εντοπίστε την εστίαση του πληκτρολογίου","Μεγαλύτερος δείκτης και στόχοι κλικ","Μεγαλύτερα κενά ανάμεσα σε γράμματα και γραμμές","Διακρίνετε ευκολότερα τα χρώματα"]},"zh":{"choices":{"size":["文字大小","默认","125%","150%","200%"],"line":["行距","默认","1.7 倍","2 倍","2.4 倍"],"spacing":["字间距","默认","稍宽","适中","宽"],"font":["字体","网站默认","无衬线","衬线","等宽"],"align":["文字对齐","网站默认","左对齐","居中","右对齐"],"contrast":["对比度主题","网站配色","浅色背景","深色背景"],"cursor":["鼠标指针","网站默认指针","大号深色","大号白色"],"images":["隐藏图片"],"motion":["暂停动画"],"tooltip":["提示文字"],"magnify":["文字放大镜"],"guide":["阅读辅助线"],"mask":["阅读遮罩"],"links":["突出显示链接"],"focus":["突出显示键盘焦点"],"mute":["媒体静音"],"targets":["增大点击区域"],"reader":["阅读模式"],"colorFilter":["色盲滤镜","关闭","红色盲（Protanopia）","绿色盲（Deuteranopia）","蓝黄色盲（Tritanopia）"],"mono":["灰度显示"],"saturation":["饱和度","默认","低","鲜艳"],"brightness":["亮度","默认","较暗","较亮"],"strength":["对比度强度","默认","中","高"],"autoNight":["自动深色模式"],"headingHighlight":["突出显示标题"],"hoverHighlight":["突出显示指针所指的元素"],"textColor":["正文颜色","网站默认","墨黑色","白色","蓝色","紫色","深绿色","奶油色"],"headingColor":["标题颜色","网站默认","墨黑色","白色","蓝色","紫色","深绿色","奶油色"],"backgroundColor":["背景颜色","网站默认","墨黑色","白色","蓝色","紫色","深绿色","奶油色"]},"profiles":["阅读模式","低视力辅助","专注模式","高可见度","减少动态效果","键盘导航","轻松点击","阅读障碍辅助","色觉辅助"],"profileHelp":["以简洁字体和较宽行距显示正文，缩短过长的段落行。指向有说明的元素可查看提示。同时也会暂停动画。","文字放大到 150%，配合深色背景和带浅色边框的大指针，方便找到正在看的位置。","调暗阅读带以外的区域，减少页面动态效果，并将网页音视频静音。移动指针即可换行阅读。","使用高对比度的浅色背景，并突出显示标题和链接。","暂停页面动画和正在播放的视频，并关闭过渡效果。","为链接添加下划线。使用 Tab 键移动时，边框会标出当前获得焦点的元素。","放大指针和按钮等元素的点击区域。用 Tab 键移动时，边框会标出当前元素。","使用简洁字体并增加字距和行距，保留页面原有的文字方向。","为链接和键盘焦点加上醒目的轮廓。逐个试用三种滤镜，选出最容易区分的配色。"],"copy":{"quickProfilesHint":"选择一种模式以应用其设置。你可以在“设置”中逐项调整。","quickProfilesTitle":"预设模式","tabHelp":"帮助","tabQuickProfiles":"快捷设置","quick":"快捷设置","contrastSettings":"对比度主题","contrastTheme":"背景主题","helpSections":"展开或收起此部分","panelHeading":"无障碍设置","colorFilterHint":"选择滤镜后，页面颜色会立即改变。","languageTitle":"选择菜单语言","languageHint":"菜单默认使用您的浏览器语言。您可以在这里选择其他语言。","languageBack":"关闭语言选择","tabProfiles":"预设方案","tabSettings":"设置","tabNavigate":"页面导航","profileIntro":"选择一项预设，再按需调整各项设置。","keyboardHelp":"键盘快捷键","helpToggle":"打开或关闭菜单","helpClose":"关闭菜单","helpNext":"在选项之间向前或向后移动","helpTabs":"使用左右方向键切换标签页。Home 跳到第一个，End 跳到最后一个。","navHeadings":"标题","navRegions":"页面区域","navLinks":"链接","navLevel":"{level} 级标题","navNoRegions":"此页面没有可供导航的区域。","navNoLinks":"此页面没有带名称的链接。","navMore":"显示更多","navMain":"主要内容","navHeader":"页眉","navFooter":"页脚","navNavigation":"导航菜单","navAside":"补充内容","navSearch":"搜索","decrease":"减小","increase":"增大","title":"无障碍菜单","launch":"打开无障碍菜单","close":"关闭菜单","profiles":"预设方案","type":"文字与内容","read":"阅读与导航","tools":"页面工具","colors":"颜色","nightHint":"设备切换到深色模式时，页面会换成深色背景。手动选择的对比度主题优先。","reset":"重置设置","refreshed":"已恢复默认设置。","off":"已关闭","on":"已开启","default":"默认视图","active":"已启用 {count} 项设置","language":"菜单语言","headings":"跳转到标题","scan":"检查标签","speech":"朗读文字","stop":"停止朗读","empty":"本页没有可朗读的文字。","nosound":"朗读文字需要浏览器提供可用的语音。","speaking":"已开始朗读。","finished":"朗读完毕。","stopped":"已停止朗读。","zeroHeadings":"本页没有可见标题。","scanIntro":"检查本页元素的名称和标签","altIssue":"缺少 alt 属性的图片","controlIssue":"未检测到名称的表单字段","buttonIssue":"未检测到名称的按钮或链接","scanHint":"您可以根据这些结果进一步人工检查页面。","closeResult":"关闭结果","statement":"无障碍信息","feedback":"提供反馈","guideLink":"菜单使用指南","opensInNewTab":"在新标签页中打开","poweredBy":"由 Engellektuel.com 提供","presetOff":"已取消当前预设。","readHint":"要移动阅读辅助线或遮罩，请轻触目标行、移动指针，或按住 Alt 并按向上或向下方向键。","bubbleHint":"要使用放大镜或显示提示，请轻触页面上的文字，将指针悬停在文字上，或用键盘将焦点移至相应元素。","automatic":"设备语言（自动）","aiLabel":"使用设备端 AI 建议标签","aiBusy":"正在生成建议…","aiError":"设备上的模型未能生成建议。","toolsGuide":"这些设置有什么用？","nightPurpose":"随设备切换夜间配色。","customColors":"自定义颜色","navImages":"带说明的图片","navNoImages":"本页未找到带说明的图片。","customColorHint":"所选的文字或标题颜色与背景相近。试试更浅或更深的颜色，让文字更容易辨认。","navigationCategory":"想要查找什么？","navigationHint":"选择列表中的项目即可跳转到页面上的相应位置。"},"toolHelp":{"size":"用加号放大文字，最高可达原字号的两倍。用减号逐级缩小。如需放大整个页面，请使用浏览器自带的缩放功能。","font":"在网站原有字体、无衬线、衬线和等宽字体之间切换。可用一段正文比较效果。","line":"用加号拉开上下两行的距离。按减号可收紧行距，直至恢复默认。","align":"将段落和标题左对齐、居中或右对齐。继续切换可恢复网站原来的对齐方式。","spacing":"用加号加大字符间距。如果一行能容纳的字太少，可用减号调回。","magnify":"指向或轻触一段文字，即可在浮框里看放大的文字片段。用键盘移到链接或按钮也能查看。","contrast":"选择浅底深字或深底浅字的配色。选择“网站配色”即可恢复页面原有的颜色。","strength":"加大页面中明暗区域的反差。可选择中等或较强的效果。","mono":"将页面内容显示为灰度，保留明暗层次。关闭后恢复彩色。","saturation":"选择“低”可让页面颜色变淡，选择“鲜艳”可让颜色更浓。","brightness":"将页面内容调暗或调亮。这个设置只影响网页显示。","colorFilter":"在设置中启用色觉辅助，然后选择三种滤镜之一。","reader":"缩短正文中过长的行，并拉开行距，让目光更容易移到下一行。","guide":"用横线标出当前读到的位置。移动指针、轻触某一行，或按 Alt 加上、下方向键来移动横线。","mask":"调暗横向阅读带以外的内容。轻触要读的位置，或按 Alt 加上、下方向键来移动阅读带。","speech":"先在页面上选中文字，再点此处朗读。未选中文字时会朗读主要内容，再点一次即可停止。","mute":"关闭页面中音频和视频播放器的声音。关闭此设置会恢复播放器原来的静音状态。","motion":"暂停网页样式动画及正在播放的网页视频，同时取消过渡效果和平滑滚动。","images":"让正文中的图片变为透明，同时保留原来所占的位置。再次点选即可显示图片。","focus":"用醒目的边框标出键盘焦点。按 Tab 键可看到接下来能操作哪个元素。","links":"给链接加上下划线和轮廓，即使链接和正文颜色相同也方便查找。","cursor":"可选大号深色或白色箭头，两者都有对比鲜明的轮廓，便于在不同背景上辨认。也可切换回网站默认指针。","targets":"扩大按钮、导航链接和许多表单控件的操作区域，方便轻触或点击。","tooltip":"将指针移到有说明的图片或控件上，或用键盘移到该控件，即可显示网站提供的提示。","scan":"检查当前页面的图片是否缺少替代文本属性，以及表单控件、按钮和链接是否缺少名称。点选后可查看结果。","headingHighlight":"突出显示页面标题，浏览时更容易找到每一节的开头。","hoverHighlight":"将鼠标指针移到链接、按钮或表单控件上，当前所指的元素会突出显示。","textColor":"单独选择正文的颜色，标题和背景颜色可分别设置。选择“网站默认”可恢复正文原来的颜色。","headingColor":"单独选择标题颜色，让标题在段落之间更容易辨认。选择“网站默认”可恢复原有标题颜色。","backgroundColor":"选择页面背景的颜色。文字颜色可以另行设置，方便搭配出易读的组合。"},"profilePurpose":["轻松阅读长段文字","在深色背景上显示大号文字","突出正在阅读的一行","突出显示标题和链接","暂停动画和视频","看清键盘焦点的位置","放大指针和可点击区域","增加字间距和行间距","分辨页面上的颜色提示。"]},"ar":{"choices":{"size":["حجم النص","افتراضي","١٢٥٪","١٥٠٪","٢٠٠٪"],"line":["تباعد الأسطر","افتراضي","١٫٧ ضعف","ضعفان","٢٫٤ ضعف"],"spacing":["تباعد الأحرف","افتراضي","طفيف","متوسط","واسع"],"font":["نوع الخط","خط الموقع","بلا زوائد","بزوائد","ثابت العرض"],"align":["محاذاة النص","إعداد الموقع","يسار","وسط","يمين"],"contrast":["التباين","ألوان الموقع","خلفية فاتحة","خلفية داكنة"],"cursor":["مؤشر الفأرة","مؤشر الموقع","كبير داكن","كبير أبيض"],"images":["إخفاء الصور"],"motion":["إيقاف الحركة"],"tooltip":["تلميحات توضيحية"],"magnify":["مكبّر النص"],"guide":["دليل تتبّع السطر"],"mask":["قناع القراءة"],"links":["إبراز الروابط"],"focus":["إبراز موضع تركيز لوحة المفاتيح"],"mute":["كتم صوت الوسائط"],"targets":["تكبير مساحات النقر"],"reader":["عرض القراءة"],"colorFilter":["مرشّح عمى الألوان","متوقف","بروتانوبيا (الأحمر)","ديوترانوبيا (الأخضر)","تريتانوبيا (الأزرق والأصفر)"],"mono":["تدرّج رمادي"],"saturation":["تشبّع الألوان","افتراضي","منخفض","زاهٍ"],"brightness":["السطوع","افتراضي","خافت","ساطع"],"strength":["مستوى التباين","افتراضي","متوسط","قوي"],"autoNight":["الوضع الليلي التلقائي"],"headingHighlight":["إبراز العناوين"],"hoverHighlight":["إبراز العنصر تحت المؤشر"],"textColor":["لون النص","إعداد الموقع","حبري داكن","أبيض","أزرق","بنفسجي","أخضر داكن","كريمي"],"headingColor":["لون العناوين","إعداد الموقع","حبري داكن","أبيض","أزرق","بنفسجي","أخضر داكن","كريمي"],"backgroundColor":["لون الخلفية","إعداد الموقع","حبري داكن","أبيض","أزرق","بنفسجي","أخضر داكن","كريمي"]},"profiles":["وضع القراءة","دعم ضعف البصر","وضع التركيز","وضوح عالٍ","تقليل الحركة","التنقل بلوحة المفاتيح","تسهيل النقر","القراءة مع عسر القراءة","دعم تمييز الألوان"],"profileHelp":["يعرض الفقرات بخط بسيط وسطور أقصر وأكثر تباعدًا. ويمكنك لمس عنصر له وصف لرؤية التلميح الذي يقدّمه الموقع. ويوقف الرسوم المتحركة مؤقتًا أيضًا.","يعرض النص بحجم ١٥٠٪ على خلفية داكنة. ويضيف مؤشرًا كبيرًا ذا حافة فاتحة ليسهل العثور عليه.","يعتّم ما يحيط بشريط القراءة، ويقلّل الحركة ويكتم صوت الوسائط. المس السطر التالي لنقل الشريط إليه.","يستخدم خلفية فاتحة عالية التباين ويبرز العناوين والروابط.","يوقف الرسوم المتحركة ومقاطع الفيديو قيد التشغيل مؤقتًا ويعطّل مؤثرات الانتقال.","يضع خطًا تحت الروابط. عند التنقل بمفتاح Tab، يوضّح إطار العنصر الذي وصل إليه التركيز.","يكبّر مؤشر الفأرة ومناطق الضغط على الأزرار ونحوها. وعند التنقّل بمفتاح Tab، يظهر إطار حول العنصر الحالي.","يستخدم خطًا بسيطًا ويزيد التباعد بين الحروف والأسطر مع الحفاظ على اتجاه الكتابة.","يضع إطارًا حول الروابط والعنصر المحدّد بلوحة المفاتيح. جرّب مرشّحات الألوان الثلاثة واختر ما يساعدك على التمييز بينها."],"copy":{"quickProfilesHint":"اختر ملفًا لتطبيق إعداداته. يمكنك تغيير كل إعداد من علامة تبويب الإعدادات.","quickProfilesTitle":"ملفات جاهزة","tabHelp":"المساعدة","tabQuickProfiles":"إعدادات سريعة","quick":"إعدادات سريعة","contrastSettings":"التباين","contrastTheme":"مظهر الخلفية","helpSections":"فتح القسم أو طيّه","panelHeading":"إعدادات إمكانية الوصول","colorFilterHint":"اختر مرشّحًا. ستتغيّر ألوان الصفحة فورًا.","languageTitle":"اختر لغة القائمة","languageHint":"تفتح القائمة بلغة متصفحك. يمكنك اختيار لغة أخرى هنا.","languageBack":"إغلاق اختيار اللغة","tabProfiles":"الملفات","tabSettings":"الإعدادات","tabNavigate":"متصفح الصفحة","profileIntro":"اختر ملف تعريف، ثم عدّل الإعدادات كما تفضّل.","keyboardHelp":"اختصارات لوحة المفاتيح","helpToggle":"فتح القائمة أو إغلاقها","helpClose":"إغلاق القائمة","helpNext":"الانتقال إلى الخيار التالي أو السابق","helpTabs":"استخدم السهمين الأيمن والأيسر للتنقل بين التبويبات. ينقلك Home إلى الأول وEnd إلى الأخير.","navHeadings":"العناوين","navRegions":"مناطق الصفحة","navLinks":"الروابط","navLevel":"عنوان من المستوى {level}","navNoRegions":"لم نعثر على مناطق للتنقّل في هذه الصفحة.","navNoLinks":"لم نعثر على روابط تحمل أسماء في هذه الصفحة.","navMore":"عرض المزيد","navMain":"المحتوى الرئيسي","navHeader":"أعلى الصفحة","navFooter":"أسفل الصفحة","navNavigation":"قائمة التنقّل","navAside":"محتوى إضافي","navSearch":"بحث","decrease":"تقليل","increase":"زيادة","title":"قائمة تسهيلات الاستخدام","launch":"فتح قائمة تسهيلات الاستخدام","close":"إغلاق القائمة","profiles":"ملفات تعريف جاهزة","type":"النص والمحتوى","read":"القراءة والتنقّل","tools":"أدوات الصفحة","colors":"الألوان","nightHint":"تظهر الصفحة بخلفية داكنة عندما يستخدم جهازك المظهر الداكن. وإذا اخترت ألوان التباين يدويًا، فلها الأولوية.","reset":"إعادة ضبط التفضيلات","refreshed":"تمت استعادة الإعدادات الافتراضية.","off":"غير مفعّل","on":"مفعّل","default":"العرض الافتراضي","active":"عدد الإعدادات المفعّلة: {count}","language":"لغة القائمة","headings":"الانتقال إلى عنوان","scan":"فحص التسميات","speech":"قراءة النص بصوت عالٍ","stop":"إيقاف القراءة الصوتية","empty":"لم يتم العثور على نص يمكن قراءته بصوت عالٍ في هذه الصفحة.","nosound":"تتطلب القراءة الصوتية توفر صوت في متصفّحك.","speaking":"بدأت القراءة الصوتية.","finished":"اكتملت القراءة الصوتية.","stopped":"توقفت القراءة الصوتية.","zeroHeadings":"لم يتم العثور على عناوين ظاهرة في هذه الصفحة.","scanIntro":"فحص أولي للأسماء والتسميات في هذه الصفحة","altIssue":"صور تفتقر إلى سمة النص البديل","controlIssue":"حقول نماذج تعذّر تحديد أسمائها","buttonIssue":"أزرار أو روابط تعذّر تحديد أسمائها","scanHint":"تساعدك النتائج في مراجعة الصفحة يدويًا.","closeResult":"إغلاق النتيجة","statement":"معلومات حول إمكانية الوصول","feedback":"إرسال ملاحظات","guideLink":"دليل استخدام القائمة","opensInNewTab":"يفتح في علامة تبويب جديدة","poweredBy":"مقدّم من Engellektuel.com","presetOff":"تم إلغاء تفعيل الإعداد المسبق.","readHint":"لتحريك دليل السطر أو قناع القراءة، المس السطر المطلوب، أو حرّك المؤشر، أو اضغط على Alt مع السهم لأعلى أو لأسفل.","bubbleHint":"لاستخدام المكبّر أو عرض تلميح، المس النص في الصفحة، أو مرّر المؤشر فوقه، أو انتقل إلى العنصر بلوحة المفاتيح.","automatic":"لغة الجهاز (تلقائيًا)","aiLabel":"اقتراح تسميات بالذكاء الاصطناعي على جهازك","aiBusy":"جارٍ إعداد الاقتراحات…","aiError":"تعذّر على النموذج الموجود على جهازك تقديم اقتراح.","toolsGuide":"ماذا تفعل هذه الإعدادات؟","nightPurpose":"تتكيّف الصفحة مع المظهر الليلي لجهازك.","customColors":"ألوان مخصّصة","navImages":"الصور ذات الوصف","navNoImages":"لم يُعثر على صور لها وصف في هذه الصفحة.","customColorHint":"لون النص أو العناوين قريب من لون الخلفية. جرّب لونًا أفتح أو أغمق لتسهيل القراءة.","navigationCategory":"ما الذي تود العثور عليه؟","navigationHint":"اختر عنصرًا للانتقال إلى موضعه في الصفحة."},"toolHelp":{"size":"استخدم زر الزيادة لتكبير النص تدريجيًا حتى ضعف حجمه الأصلي، وزر النقصان لتصغيره. لتكبير الصفحة بأكملها، استخدم ميزة التكبير في المتصفح.","font":"اختر خط الموقع أو خطًا بزوائد أو بلا زوائد أو ثابت العرض. قارن شكل فقرة واحدة لتعرف أيّها أريح لك.","line":"اضغط على زر الزيادة لتوسيع المسافة بين السطور. استخدم زر النقصان لتقريبها تدريجيًا.","align":"اختر محاذاة الفقرات والعناوين إلى اليمين أو اليسار أو الوسط. يمكنك أيضًا العودة إلى محاذاة الموقع.","spacing":"يفصل زر الزيادة بين الأحرف أكثر. استخدم زر النقصان إذا بدت الكلمات متباعدة أكثر مما تريد.","magnify":"المس نصًا أو حرّك المؤشر فوقه لعرض مقتطف مكبّر في نافذة صغيرة. ويمكنك استخدام لوحة المفاتيح للوصول إلى نص زر أو رابط.","contrast":"اختر نصًا داكنًا على خلفية فاتحة أو نصًا فاتحًا على خلفية داكنة. اختر ألوان الموقع لاستعادة مظهره الأصلي.","strength":"يزيد الفرق بين المساحات الفاتحة والداكنة في الصفحة. جرّب المستوى المتوسط أو القوي.","mono":"يعرض محتوى الصفحة بدرجات الرمادي. أوقفه للعودة إلى العرض الملوّن.","saturation":"خفّف حدّة ألوان الصفحة أو اجعلها أكثر حيوية. يعيد الخيار الافتراضي درجة التشبّع الأصلية.","brightness":"اجعل محتوى الصفحة أخفت أو أسطع حسب الإضاءة المناسبة لك.","colorFilter":"في الإعدادات، فعّل مرشح الألوان ثم اختر أحد المرشحات الثلاثة.","reader":"يجعل السطور الطويلة في فقرات المحتوى الرئيسي أقصر ويزيد المسافة بينها، فيسهل الانتقال إلى السطر التالي.","guide":"يضع خطًا أفقيًا عند السطر الذي تقرؤه. انقله بالمؤشر أو باللمس أو بالضغط على Alt مع السهم لأعلى أو لأسفل.","mask":"يعتّم المحتوى أعلى شريط القراءة وأسفله. انقل الشريط بلمس السطر المطلوب أو باستخدام Alt مع السهم لأعلى أو لأسفل.","speech":"حدّد نصًا في الصفحة ثم اضغط لسماعه. إذا لم تحدّد نصًا، تُقرأ المحتوى الرئيسي للصفحة. اضغط مجددًا لإيقاف القراءة.","mute":"يكتم مشغّلات الصوت والفيديو داخل الصفحة. عند إيقافه يعود كل مشغّل إلى حالة الصوت التي كان عليها.","motion":"يوقف حركات الصفحة ومقاطع الفيديو التي تُشغَّل داخلها. كما يلغي مؤثرات الانتقال والتمرير السلس.","images":"يخفي الصور داخل المحتوى ويترك مكانها في تخطيط الصفحة. اضغط مجددًا لإظهارها.","focus":"يرسم إطارًا واضحًا حول العنصر الذي تصل إليه بلوحة المفاتيح. استخدم Tab لتتبّع العنصر التالي.","links":"يسطّر الروابط ويحيطها بإطار، فيمكن تمييزها عن النص حتى حين يتشابهان في اللون.","cursor":"اختر سهمًا كبيرًا داكنًا أو أبيض. لكل منهما حافة متباينة لتتبّعه على خلفيات مختلفة، ويمكنك العودة إلى مؤشر الموقع.","targets":"يوسّع مساحة الضغط على الأزرار وروابط التنقّل والعديد من حقول النماذج.","tooltip":"المس صورة أو عنصر تحكّم له وصف، أو حرّك المؤشر فوقه، لعرض التلميح الذي أضافه الموقع.","scan":"يفحص الصور بحثًا عن غياب سمة النص البديل، وحقول النماذج والأزرار والروابط بحثًا عن غياب الاسم. اضغط لعرض النتائج.","headingHighlight":"يبرز عناوين الصفحة لتسهيل تمييز بداية كل قسم أثناء القراءة.","hoverHighlight":"حرّك مؤشر الفأرة فوق رابط أو زر أو حقل في نموذج ليظهر العنصر الذي تشير إليه بوضوح.","textColor":"اختر لون النص بصورة مستقلة عن لون العناوين والخلفية. يعيد خيار «إعداد الموقع» لون النص الأصلي.","headingColor":"اختر لونًا للعناوين وحدها لتسهيل تمييزها عن الفقرات. يمكنك استعادة لونها الأصلي باختيار «إعداد الموقع».","backgroundColor":"اختر لون خلفية الصفحة بشكل مستقل عن لون الكتابة. جرّب لونًا يتيح لك قراءة النص بوضوح."},"profilePurpose":["تابع النصوص الطويلة بسهولة","نص أكبر على خلفية داكنة","أبرز السطر الذي تقرؤه","ميّز العناوين والروابط","أوقف الرسوم المتحركة والفيديو مؤقتًا","تتبّع موضع التركيز بلوحة المفاتيح","كبّر المؤشر ومساحات النقر","زِد التباعد بين الحروف والأسطر","ميّز الإشارات التي تعتمد على اللون."]},"fa":{"choices":{"size":["اندازهٔ متن","پیش‌فرض","۱۲۵٪","۱۵۰٪","۲۰۰٪"],"line":["فاصلهٔ سطرها","پیش‌فرض","۱٫۷ برابر","۲ برابر","۲٫۴ برابر"],"spacing":["فاصلهٔ حروف","پیش‌فرض","کم","متوسط","زیاد"],"font":["قلم","قلم سایت","بدون سریف","سریف‌دار","با عرض ثابت"],"align":["تراز متن","تنظیم سایت","چپ‌چین","وسط‌چین","راست‌چین"],"contrast":["کنتراست","رنگ‌های سایت","زمینهٔ روشن","زمینهٔ تیره"],"cursor":["نشانگر ماوس","نشانگر سایت","بزرگ و تیره","بزرگ و سفید"],"images":["پنهان کردن تصاویر"],"motion":["توقف حرکت"],"tooltip":["راهنمای شناور"],"magnify":["ذره‌بین متن"],"guide":["خط راهنمای خواندن"],"mask":["پوشش تمرکز بر متن"],"links":["برجسته کردن پیوندها"],"focus":["نمایش محل تمرکز صفحه‌کلید"],"mute":["قطع صدای رسانه‌ها"],"targets":["بزرگ کردن ناحیهٔ کلیک"],"reader":["نمای مطالعه"],"colorFilter":["فیلتر کوررنگی","خاموش","پروتانوپیا (قرمز)","دوترانوپیا (سبز)","تریتانوپیا (آبی و زرد)"],"mono":["طیف خاکستری"],"saturation":["اشباع رنگ","پیش‌فرض","کم","زنده"],"brightness":["روشنایی","پیش‌فرض","کم‌نور","پرنور"],"strength":["میزان کنتراست","پیش‌فرض","متوسط","زیاد"],"autoNight":["حالت شب خودکار"],"headingHighlight":["برجسته کردن عنوان‌ها"],"hoverHighlight":["برجسته کردن عنصر زیر نشانگر"],"textColor":["رنگ متن","پیش‌فرض سایت","جوهری تیره","سفید","آبی","بنفش","سبز تیره","کرم"],"headingColor":["رنگ عنوان‌ها","پیش‌فرض سایت","جوهری تیره","سفید","آبی","بنفش","سبز تیره","کرم"],"backgroundColor":["رنگ پس‌زمینه","پیش‌فرض سایت","جوهری تیره","سفید","آبی","بنفش","سبز تیره","کرم"]},"profiles":["حالت مطالعه","پشتیبانی از کم‌بینایی","حالت تمرکز","وضوح بیشتر","کاهش حرکت","پیمایش با صفحه‌کلید","کلیک آسان‌تر","مطالعه با خوانش‌پریشی","کمک به تشخیص رنگ‌ها"],"profileHelp":["بندهای متن را با قلمی ساده، سطرهای کوتاه‌تر و فاصلهٔ بیشتر نشان می‌دهد. برای دیدن راهنما، عنصری را که توضیح دارد لمس کنید. پویانمایی‌ها را نیز متوقف می‌کند.","نوشته را با اندازهٔ ۱۵۰٪ روی زمینهٔ تیره نمایش می‌دهد. نشانگر بزرگ با حاشیهٔ روشن را هم راحت‌تر می‌توان پیدا کرد.","اطراف نوار مطالعه را تیره می‌کند، حرکت‌های صفحه را کاهش می‌دهد و صدای رسانه‌ها را می‌بندد. برای جابه‌جایی نوار، سطر بعدی را لمس کنید.","پس‌زمینه‌ای روشن با کنتراست زیاد به کار می‌برد و عنوان‌ها و پیوندها را برجسته می‌کند.","پویانمایی‌ها و ویدیوهای در حال پخش صفحه را متوقف می‌کند و جلوه‌های گذار را خاموش می‌کند.","زیر پیوندها خط می‌کشد. هنگام حرکت با کلید Tab، یک کادر نشان می‌دهد روی کدام عنصر هستید.","نشانگر و ناحیهٔ لمس دکمه‌ها و برخی گزینه‌های دیگر را بزرگ می‌کند. هنگام حرکت با کلید Tab، کادری دور گزینهٔ فعلی دیده می‌شود.","قلمی ساده به کار می‌برد و فاصلهٔ حروف و سطرها را افزایش می‌دهد. جهت نوشتار صفحه حفظ می‌شود.","دور پیوندها و عنصری که با صفحه‌کلید روی آن هستید خط می‌کشد. سه فیلتر رنگ را امتحان کنید تا مناسب‌ترین را پیدا کنید."],"copy":{"quickProfilesHint":"با انتخاب یک نمایه، تنظیمات آن اعمال می‌شود. می‌توانید هر مورد را در بخش تنظیمات تغییر دهید.","quickProfilesTitle":"نمایه‌های آماده","tabHelp":"راهنما","tabQuickProfiles":"تنظیمات سریع","quick":"تنظیمات سریع","contrastSettings":"کنتراست","contrastTheme":"نمای پس‌زمینه","helpSections":"باز یا بسته کردن بخش","panelHeading":"تنظیمات دسترس‌پذیری","colorFilterHint":"یک فیلتر انتخاب کنید. رنگ‌های صفحه بلافاصله تغییر می‌کنند.","languageTitle":"زبان منو را انتخاب کنید","languageHint":"منو به زبان مرورگر شما باز می‌شود. اینجا می‌توانید زبان دیگری انتخاب کنید.","languageBack":"بستن انتخاب زبان","tabProfiles":"نمایه‌ها","tabSettings":"تنظیمات","tabNavigate":"پیمایش صفحه","profileIntro":"یک نمایه انتخاب کنید و سپس تنظیمات را به دلخواه تغییر دهید.","keyboardHelp":"میان‌برهای صفحه‌کلید","helpToggle":"باز یا بسته کردن منو","helpClose":"بستن منو","helpNext":"رفتن به گزینهٔ بعدی یا قبلی","helpTabs":"با کلیدهای جهت‌دار چپ و راست زبانه را عوض کنید. Home به زبانهٔ اول و End به زبانهٔ آخر می‌رود.","navHeadings":"عنوان‌ها","navRegions":"بخش‌های صفحه","navLinks":"پیوندها","navLevel":"عنوان سطح {level}","navNoRegions":"بخشی برای پیمایش در این صفحه پیدا نشد.","navNoLinks":"در این صفحه پیوندی که نام داشته باشد پیدا نشد.","navMore":"نمایش بیشتر","navMain":"محتوای اصلی","navHeader":"بالای صفحه","navFooter":"پایین صفحه","navNavigation":"منوی پیمایش","navAside":"محتوای تکمیلی","navSearch":"جست‌وجو","decrease":"کم کردن","increase":"زیاد کردن","title":"منوی دسترس‌پذیری","launch":"باز کردن منوی دسترس‌پذیری","close":"بستن منو","profiles":"نمایه‌های آماده","type":"متن و محتوا","read":"خواندن و پیمایش","tools":"ابزارهای صفحه","colors":"رنگ‌ها","nightHint":"با فعال شدن حالت تیرهٔ دستگاه، پس‌زمینهٔ صفحه تیره می‌شود. اگر برای کنتراست رنگی را دستی انتخاب کرده باشید، همان انتخاب اعمال می‌شود.","reset":"بازنشانی تنظیمات","refreshed":"تنظیمات پیش‌فرض بازگردانده شد.","off":"خاموش","on":"روشن","default":"نمای پیش‌فرض","active":"تعداد تنظیمات فعال: {count}","language":"زبان منو","headings":"رفتن به یک عنوان","scan":"بررسی برچسب‌ها","speech":"خواندن متن با صدای بلند","stop":"توقف خواندن","empty":"در این صفحه متنی برای خواندن با صدای بلند پیدا نشد.","nosound":"برای خواندن با صدای بلند، مرورگر شما باید صدایی در دسترس داشته باشد.","speaking":"خواندن شروع شد.","finished":"خواندن به پایان رسید.","stopped":"خواندن متوقف شد.","zeroHeadings":"در این صفحه عنوان قابل‌مشاهده‌ای پیدا نشد.","scanIntro":"بررسی اولیهٔ نام‌ها و برچسب‌های این صفحه","altIssue":"تصاویر بدون ویژگی متن جایگزین","controlIssue":"فیلدهای فرمی که نامشان شناسایی نشد","buttonIssue":"دکمه‌ها یا پیوندهایی که نامشان شناسایی نشد","scanHint":"این نتایج به بررسی دستی صفحه کمک می‌کند.","closeResult":"بستن نتیجه","statement":"اطلاعات دسترس‌پذیری","feedback":"ارسال بازخورد","guideLink":"راهنمای منو","opensInNewTab":"در زبانهٔ جدید باز می‌شود","poweredBy":"ارائه‌شده توسط Engellektuel.com","presetOff":"تنظیمات آماده غیرفعال شد.","readHint":"برای جابه‌جایی خط راهنما یا پوشش تمرکز، خط موردنظر را لمس کنید، نشانگر را حرکت دهید یا کلید Alt را نگه دارید و کلید جهت بالا یا پایین را فشار دهید.","bubbleHint":"برای استفاده از ذره‌بین یا دیدن راهنما، متن صفحه را لمس کنید، نشانگر را روی آن ببرید یا با صفحه‌کلید به آن مورد بروید.","automatic":"زبان دستگاه (خودکار)","aiLabel":"پیشنهاد برچسب با هوش مصنوعی روی دستگاه","aiBusy":"در حال آماده‌سازی پیشنهادها…","aiError":"مدل روی دستگاه نتوانست پیشنهادی ارائه کند.","toolsGuide":"این تنظیمات چه کاری انجام می‌دهند؟","nightPurpose":"صفحه را با ظاهر شبانهٔ دستگاه هماهنگ کنید.","customColors":"رنگ‌های دلخواه","navImages":"تصاویر دارای توضیح","navNoImages":"در این صفحه تصویری با توضیح پیدا نشد.","customColorHint":"رنگ متن یا عنوان به پس‌زمینه نزدیک است. برای خواندن راحت‌تر، رنگی روشن‌تر یا تیره‌تر انتخاب کنید.","navigationCategory":"دنبال چه می‌گردید؟","navigationHint":"برای رفتن به بخش موردنظر در صفحه، یک مورد از فهرست انتخاب کنید."},"toolHelp":{"size":"با دکمهٔ مثبت، نوشته را تا دو برابر اندازهٔ اصلی بزرگ کنید. دکمهٔ منفی آن را پله‌پله کوچک می‌کند. برای بزرگ کردن کل صفحه، از بزرگ‌نمایی مرورگر استفاده کنید.","font":"قلم سایت یا یکی از قلم‌های بدون سریف، سریف‌دار و هم‌عرض را انتخاب کنید. ظاهر یک بند را با این قلم‌ها مقایسه کنید.","line":"با دکمهٔ مثبت، فاصلهٔ دو سطر را بیشتر کنید. با دکمهٔ منفی می‌توانید فاصله را دوباره کمتر کنید.","align":"بندها و عنوان‌ها را راست‌چین، وسط‌چین یا چپ‌چین کنید. می‌توانید چینش اولیهٔ سایت را هم برگردانید.","spacing":"دکمهٔ مثبت فاصلهٔ میان نویسه‌ها را بیشتر می‌کند. اگر متن بیش از حد پراکنده شد، از دکمهٔ منفی استفاده کنید.","magnify":"نوشته را لمس کنید یا نشانگر را روی آن ببرید تا بخشی از آن در کادری بزرگ‌تر نمایش داده شود. برای پیوندها و دکمه‌ها می‌توانید از صفحه‌کلید هم استفاده کنید.","contrast":"نوشتهٔ تیره روی زمینهٔ روشن یا نوشتهٔ روشن روی زمینهٔ تیره را انتخاب کنید. با انتخاب رنگ‌های سایت، ظاهر اولیه برمی‌گردد.","strength":"اختلاف روشنایی بخش‌های تیره و روشن صفحه را بیشتر می‌کند. سطح متوسط یا زیاد را امتحان کنید.","mono":"محتوای صفحه را با طیف‌های خاکستری نشان می‌دهد. با خاموش کردن آن، رنگ‌ها برمی‌گردند.","saturation":"رنگ‌های صفحه را ملایم‌تر یا زنده‌تر کنید. گزینهٔ پیش‌فرض شدت اولیهٔ رنگ‌ها را برمی‌گرداند.","brightness":"محتوای صفحه را کم‌نورتر یا پرنورتر نشان می‌دهد. روشنایی دلخواه خود را انتخاب کنید.","colorFilter":"در تنظیمات، فیلتر رنگ را روشن کنید و یکی از سه فیلتر را انتخاب کنید.","reader":"سطرهای طولانی بندهای متن اصلی را کوتاه‌تر و فاصلهٔ بین آن‌ها را بیشتر می‌کند تا دنبال کردن سطر بعدی آسان‌تر شود.","guide":"یک خط افقی سطری را که می‌خوانید مشخص می‌کند. آن را با نشانگر، لمس صفحه یا نگه داشتن Alt و زدن کلید بالا یا پایین جابه‌جا کنید.","mask":"بالا و پایین یک نوار افقی را تیره می‌کند. برای جابه‌جایی نوار، سطر دلخواه را لمس کنید یا Alt را نگه دارید و کلید بالا یا پایین را بزنید.","speech":"بخشی از متن صفحه را انتخاب کنید تا همان قسمت خوانده شود. اگر متنی انتخاب نشده باشد، محتوای اصلی خوانده می‌شود. برای توقف دوباره فشار دهید.","mute":"صدای پخش‌کننده‌های صوت و ویدیو را در صفحه قطع می‌کند. با خاموش کردن این گزینه، هر پخش‌کننده به وضعیت صدای قبلی‌اش بازمی‌گردد.","motion":"پویانمایی‌های صفحه و ویدیوهای در حال پخش آن را متوقف می‌کند. جلوه‌های گذار و پیمایش نرم نیز غیرفعال می‌شوند.","images":"تصاویر داخل محتوا را پنهان می‌کند و جای آن‌ها را در صفحه نگه می‌دارد. دوباره فشار دهید تا نمایش داده شوند.","focus":"دور عنصری که با صفحه‌کلید به آن می‌رسید کادری مشخص می‌کشد. با کلید Tab به گزینهٔ بعدی بروید و کادر را دنبال کنید.","links":"پیوندها را با زیرخط و کادر مشخص می‌کند تا حتی اگر هم‌رنگ متن باشند بتوانید آن‌ها را پیدا کنید.","cursor":"یک پیکان بزرگ تیره یا سفید انتخاب کنید. هر دو حاشیه‌ای با رنگ متضاد دارند و می‌توانید به نشانگر اصلی سایت برگردید.","targets":"ناحیهٔ قابل لمس یا کلیکِ دکمه‌ها، پیوندهای منو و بسیاری از فیلدهای فرم را بزرگ می‌کند.","tooltip":"تصویر یا گزینه‌ای را که توضیح دارد لمس کنید یا نشانگر را روی آن ببرید تا راهنمایی که سایت نوشته است نمایش داده شود.","scan":"بررسی می‌کند کدام تصویر ویژگی متن جایگزین ندارد و کدام فیلد، دکمه یا پیوند نامی ندارد. برای دیدن نتیجه این گزینه را انتخاب کنید.","headingHighlight":"عنوان‌های صفحه را برجسته می‌کند تا هنگام خواندن، آغاز هر بخش را آسان‌تر پیدا کنید.","hoverHighlight":"نشانگر را روی یک پیوند، دکمه یا فیلد فرم ببرید تا همان عنصر مشخص‌تر دیده شود.","textColor":"رنگ متن را جدا از عنوان‌ها و پس‌زمینه انتخاب کنید. «پیش‌فرض سایت» رنگ اصلی متن را برمی‌گرداند.","headingColor":"رنگ عنوان‌ها را جداگانه انتخاب کنید تا در میان بندهای متن پیدا باشند. می‌توانید رنگ اولیهٔ عنوان‌ها را هم برگردانید.","backgroundColor":"برای پس‌زمینهٔ صفحه رنگ دلخواه انتخاب کنید. رنگ نوشته جداگانه تنظیم می‌شود و می‌توانید ترکیبی خوانا بسازید."},"profilePurpose":["متن‌های بلند را آسان‌تر دنبال کنید","متن بزرگ‌تر روی زمینهٔ تیره","سطری را که می‌خوانید برجسته کنید","عنوان‌ها و پیوندها را برجسته کنید","پویانمایی‌ها و ویدیوها را متوقف کنید","محل تمرکز صفحه‌کلید را ببینید","نشانگر و محدودهٔ کلیک را بزرگ‌تر کنید","فاصلهٔ حروف و سطرها را بیشتر کنید","نشانه‌های رنگی صفحه را از هم تشخیص دهید."]}};
for(const [l,m] of Object.entries(messages)){
 m.profiles.push(ui9[l][8]);m.profilePurpose.push(ui9[l][9]);m.profileHelp.push(ui9[l][9]);
}
// Turkish UX reference: retain stable profile IDs and actual preset effects.
messages.tr.profiles = ['Rahat okuma','Daha büyük yazılar','Odaklanma','Daha net görünüm','Hareketsiz ekran','Klavye ile kullanım','Kolay tıklama','Disleksi dostu okuma','Renkleri ayırt etme','Kolay kullanım'];
messages.tr.profilePurpose = ['Uzun yazıları daha rahat okuyun.','Küçük yazıları daha kolay görün.','Okuduğunuz satıra odaklanın.','Yazıları ve bağlantıları belirginleştirin.','Rahatsız edici hareketleri azaltın.','Fare kullanmadan sayfada gezinin.','Tıklama ve dokunma alanlarını büyütün.','Harfleri ve satırları daha rahat takip edin.','Renkler arasındaki farkları belirginleştirin.','Yazıları ve düğmeleri büyütün.'];
messages.tr.profileHelp[9] = 'Yazıları %125 boyutunda gösterir, satır aralığını açar ve tıklama alanlarını büyütür.';
messages.tr.copy.tabProfiles = 'Profil seçimi';
messages.tr.copy.tabSettings = 'Tekil ayarlar';
messages.tr.copy.reset = 'Ayarları sıfırla';
messages.tr.copy.automatic = 'Otomatik (Tarayıcı dili)';
messages.tr.copy.profileIntro = 'Bir profil seçin. Dilerseniz tekil ayarlardan görünümü değiştirin.';
messages.tr.choices.font[0] = 'Okunabilir yazı tipi';
messages.tr.choices.font[1] = 'Varsayılan';
messages.tr.choices.align[1] = 'Varsayılan';
messages.tr.choices.motion[0] = 'Hareketi azalt';
ui9.tr[1] = 'Profil seçimi';
ui9.tr[2] = 'Tekil ayarlar';
const choices = messages.en.choices;
function supportedLanguage(tag) {
  if (typeof tag !== 'string') return '';
  const primary = tag.trim().toLowerCase().split(/[-_]/, 1)[0];
  return Object.prototype.hasOwnProperty.call(messages, primary) ? primary : '';
}
  function start() {
    if (window.ErisimDugmesi || !document.body || !Element.prototype.attachShadow) return;
    const root = document.documentElement;
    const host = document.createElement('div');
    host.setAttribute('data-ed-root', '');
    const shadow = host.attachShadow({mode: 'open'});
    function style(parent, content) {
      const el = document.createElement('style');
      if (nonce) el.nonce = nonce;
      el.textContent = content;
      parent.appendChild(el);
      return el;
    }
    style(shadow, ":host {\n  all: initial !important;\n  position: fixed !important;\n  top: 0 !important;\n  left: 0 !important;\n  width: 0 !important;\n  height: 0 !important;\n  z-index: 2147483600 !important;\n  direction: ltr !important;\n  isolation: isolate !important;\n  color-scheme: light !important;\n}\n:host([dir=rtl]) { direction: rtl !important; }\n*, *::before, *::after { box-sizing: border-box; }\n[hidden] { display: none !important; }\n.ui, .launcher, .ruler, .bubble, .toast {\n  font: 400 medium/1.45 Inter, system-ui, \"Segoe UI\", Arial, sans-serif;\n  letter-spacing: normal;\n  text-transform: none;\n  text-align: start;\n}\nbutton, select, summary { font: inherit; color: inherit; }\nbutton, select, summary, a { touch-action: manipulation; }\nbutton, summary { cursor: pointer; }\nbutton:disabled { cursor: default; }\nsvg { display: block; flex: none; width: 22px; height: 22px; }\n:focus-visible { outline: 3px solid #3449dc; outline-offset: 2px; }\n\n.launcher {\n  position: fixed;\n  z-index: 3;\n  --ed-launch-gap: 20px;\n  right: max(var(--ed-launch-gap), env(safe-area-inset-right));\n  bottom: max(var(--ed-launch-gap), env(safe-area-inset-bottom));\n  display: grid;\n  place-items: center;\n  width: 58px;\n  height: 58px;\n  padding: 10px;\n  color: white;\n  background: var(--ed-brand);\n  border: 3px solid white;\n  border-radius: 50%;\n  box-shadow: 0 4px 16px #18132f42;\n}\n.launcher.left { right: auto; left: max(var(--ed-launch-gap), env(safe-area-inset-left)); }\n:host([data-ed-position^=top-]) .launcher {\n  top: calc(max(var(--ed-launch-gap), env(safe-area-inset-top)) + var(--wp-admin--admin-bar--height, 0px));\n  bottom: auto;\n}\n:host([data-ed-position^=middle-]) .launcher { top: 50%; bottom: auto; transform: translateY(-50%); }\n.launcher[data-active] { border-color:#58e6cb;box-shadow:0 0 0 1px #103872,0 3px 15px #10274b44,inset 0 0 0 2px #3449dc,inset 0 0 0 4px #58e6cb }\n.launcher:focus-visible { outline: 3px solid #233772; outline-offset: 3px; }\n@media (forced-colors: active) {\n  .launcher[data-active] { border: 4px solid Highlight; }\n  .launcher:focus-visible { outline-color: Highlight; }\n}\n.launcher svg { width: 30px; height: 30px; }\n.launcher[data-icon=brand] { padding: 5px; }\n.launcher[data-icon=brand] svg { width: 100%; height: 100%; }\n\n.ui {\n  --ed-text: #18243a;\n  --ed-muted: #4d5b70;\n  --ed-border: #d9e0e9;\n  --ed-soft: #f2f5f9;\n  --ed-tint: #edf1ff;\n  --ed-gap: clamp(14px, 3vw, 22px);\n  container: edpanel / inline-size;\n  position: fixed;\n  z-index: 4;\n  inset: max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) auto;\n  width: min(478px, 48vw);\n  height: auto;\n  max-width: none;\n  max-height: none;\n  margin: 0;\n  padding: 0;\n  overflow: hidden;\n  border: 1px solid #cbd6e8;\n  border-radius: 20px;\n  color: var(--ed-text);\n  background: white;\n  box-shadow: 0 16px 68px #101b3140;\n  overflow-wrap: anywhere;\n}\n.ui.left { right: auto; left: max(12px, env(safe-area-inset-left)); }\n.ui[open] { display: flex; flex-direction: column; }\n.mast, .language-sheet-head { color: var(--ed-text); background: white; }\n.mast {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto auto;\n  align-items: center;\n  flex: none;\n  gap: 8px;\n  padding: 16px var(--ed-gap) 11px;\n}\n.mast-copy { display: grid; justify-items: start; min-width: 0; }\n.mast-tools { display: flex; align-items: center; min-width: 0; max-width: 100%; gap: 9px; }\n.menu-guide-link { display: inline-flex; align-items: center; gap: .3em; min-width: 0; min-height: 44px; color: var(--ed-brand); font-size: .88em; line-height: 1.35; font-weight: 650; text-decoration: underline; text-underline-offset: .18em; }\n.menu-guide-link > span:last-child { flex: none; }\n.mast h2 { margin: 0; font-size: 1.38em; line-height: 1.18; letter-spacing: -.035em; font-weight: 730; hyphens: auto; }\n.mast h2:focus-visible { outline-offset: 2px; border-radius: 3px; }\n.ui[dir=rtl] .mast h2 { letter-spacing: normal; }\n.mast-shortcut {\n  flex: none;\n  padding: 2px 5px;\n  direction: ltr;\n  unicode-bidi: isolate;\n  border: 1px solid var(--ed-border);\n  border-radius: 4px;\n  color: var(--ed-muted);\n  background: #fafbfd;\n  font: 550 .7em/1.2 ui-monospace, monospace;\n  white-space: nowrap;\n}\n@container edpanel (max-width: 400px) {\n  .mast { row-gap: 0; }\n  .mast-copy { display: contents; }\n  .mast h2 { grid-row: 1; grid-column: 1; }\n  .mast-tools { grid-row: 2; grid-column: 1 / -1; }\n}\n.language-control { display: flex; align-items: center; flex: none; }\n.language-control select { min-height: 44px; max-width: 6em; padding: 4px; border: 1px solid var(--ed-border); border-radius: 9px; background: white; }\n.mast .eng-flag-picker .eng-flag-trigger, .tiny, .language-sheet-close {\n  display: inline-flex;\n  justify-content: center;\n  align-items: center;\n  min-width: 44px;\n  min-height: 44px;\n  border: 1px solid var(--ed-border);\n  border-radius: 10px;\n  color: var(--ed-text);\n  background: white;\n}\n.mast .eng-flag-picker .eng-flag-trigger:hover, .mast .eng-flag-picker .eng-flag-trigger[aria-expanded=true], .tiny:hover, .language-sheet-close:hover { background: var(--ed-soft); }\n.mast .eng-flag-picker .eng-flag-trigger:focus-visible { outline: 3px solid #3449dc; outline-offset: 2px; }\n.tiny, .language-sheet-close { flex: none; padding: 8px; }\n.tiny svg, .language-sheet-close svg { width: 19px; height: 19px; }\n.language-sheet {\n  display: flex;\n  flex: 1 1 0;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n  overflow: hidden;\n  background: white;\n}\n.language-sheet-head {\n  display: flex;\n  flex: none;\n  align-items: center;\n  gap: 10px;\n  padding: 13px var(--ed-gap);\n}\n.language-sheet-title { flex: 1; min-width: 0; margin: 0; font-size: 1.18em; font-weight: 710; line-height: 1.25; letter-spacing: -.025em; }\n.language-sheet-head { border-block-end: 1px solid var(--ed-border); }\n\n.language-sheet-body {\n  flex: 1 1 0;\n  min-width: 0;\n  min-height: 0;\n  padding: 17px var(--ed-gap) max(19px, env(safe-area-inset-bottom));\n  overflow: auto;\n  overscroll-behavior: contain;\n  scrollbar-width: thin;\n  scrollbar-color: #8293ac transparent;\n  scroll-padding: 7px;\n}\n.language-sheet-hint { margin: 0 0 14px; color: var(--ed-muted); font-size: .91em; line-height: 1.55; }\n.language-choices {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, max(146px, 9.15em)), 1fr));\n  align-items: stretch;\n  gap: 8px;\n}\n.language-choice {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  min-width: 0;\n  min-height: 54px;\n  margin: 0;\n  padding: 9px 11px;\n  border: 1px solid var(--ed-border);\n  border-radius: 11px;\n  background: white;\n  color: var(--ed-text);\n  text-align: start;\n  font-size: .94em;\n  line-height: 1.3;\n  font-weight: 580;\n}\n.language-choice[data-value=auto] { grid-column: 1 / -1; margin-bottom: 3px; }\n.language-choice .eng-flag-image, .language-auto { display: block; flex: none; width: 28px; height: 21px; }\n.language-choice .eng-flag-image { padding: 0; object-fit: cover; border-radius: 3px; box-shadow: 0 0 0 1px #211c382e; }\n.language-auto { display: grid; place-items: center; color: var(--ed-brand); font-size: 1.25em; font-weight: 650; line-height: 1; }\n.language-auto svg { width: 22px; height: 22px; }\n.language-choice .eng-flag-name { flex: 0 1 auto; min-width: 0; overflow-wrap: anywhere; text-align: start; }\n.language-choice-dot {\n  margin-inline-start: auto;\n  flex: none;\n  width: 10px;\n  height: 10px;\n  border: 2px solid currentColor;\n  border-radius: 50%;\n  background: currentColor;\n}\n.language-choice[aria-pressed=true] { color: var(--ed-brand); border-color: var(--ed-brand); box-shadow: inset 0 0 0 1px var(--ed-brand); background: var(--ed-tint); font-weight: 680; }\n@media (hover:hover) {\n  .language-choice:hover { border-color: var(--ed-brand); background: #f0f3ff; }\n}\n\n.scroll { flex: 1 1 0; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: #97a3b5 transparent; padding: 21px var(--ed-gap); scroll-padding-block: 8px; }\n.tab-panel { min-width: 0; }\n.tab-panel:focus-visible { outline-offset: -2px; }\n.section-title { margin: 0 0 6px; font-size: 1.2em; font-weight: 700; line-height: 1.28; letter-spacing: -.024em; }\n.section-intro { margin: 0 0 14px; color: var(--ed-muted); font-size: .9em; line-height: 1.45; }\n.tabs {\n  display: grid;\n  grid-template-columns: repeat(3,minmax(0,1fr));\n  flex: none;\n  gap: 3px;\n  padding: 5px;\n  margin-inline: var(--ed-gap);\n  border: 1px solid var(--ed-border);\n  border-radius: 14px;\n  background: var(--ed-soft);\n}\n.tab {\n  min-width: 0;\n  min-height: 44px;\n  padding: 6px 5px;\n  color: #44516a;\n  border: 1px solid transparent;\n  border-radius: 9px;\n  background: transparent;\n  font-weight: 650;\n  font-size: .9em;\n  line-height: 1.2;\n}\n.tab[aria-selected=true] {\n  color: var(--ed-brand);\n  border-color: #c5cde4;\n  background: white;\n  box-shadow: 0 1px 3px #17244214;\n}\n.tab:focus-visible { outline-offset: -3px; }\n.profile-options { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }\n.profile-card {\n  position: relative;\n  display: grid;\n  grid-template-columns: 32px minmax(0,1fr);\n  align-content: center;\n  align-items: center;\n  gap: 9px;\n  min-width: 0;\n  min-height: 76px;\n  padding: 12px;\n  color: var(--ed-text);\n  text-align: start;\n  border: 1px solid #c9d2df;\n  border-radius: 12px;\n  background: white;\n}\n.profile-card > svg {\n  width: 32px;\n  height: 32px;\n  padding: 6px;\n  color: var(--ed-brand);\n  border-radius: 9px;\n  background: var(--ed-soft);\n}\n.profile-card-copy { display: grid; gap: 4px; min-width: 0; overflow-wrap: anywhere; }\n.profile-purpose { color: var(--ed-muted); font-size: .82em; line-height: 1.4; }\n.profile-card strong { font-size: .95em; font-weight: 650; line-height: 1.3; }\n.profile-card[aria-checked=true] { background: var(--ed-tint); border-color: var(--ed-brand); box-shadow: inset 0 0 0 1px var(--ed-brand); }\n.profile-card[aria-checked=true] > svg { color: white; background: var(--ed-brand); }\n.profile-card[aria-checked=true]::before {\n  content: \"\";\n  position: absolute;\n  inset-inline-start: 0;\n  inset-block: 25%;\n  width: 4px;\n  background: var(--ed-brand);\n  border-radius: 3px;\n}\n.profile-card:focus-visible { outline-offset: 1px; }\n.profile-detail { padding: 12px; margin-top: 12px; border-inline-start: 3px solid var(--ed-brand); background: var(--ed-soft); border-radius: 5px; }\n.profile-detail p { margin: 4px 0 0; font-size: .9em; line-height: 1.45; color: var(--ed-muted); }\n.profile-detail .profile-navigation { margin: 3px 0 0; padding-inline: 0; background: transparent; }\n.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n@media (hover:hover) { .tab:hover, .profile-card:hover { border-color: var(--ed-brand); } }\n@container edpanel (max-width: 23em) {\n  .profile-card { grid-template-columns: 25px minmax(0,1fr); gap: 6px; padding: 8px; }\n  .profile-card > svg { width: 25px; height: 25px; padding: 3px; }\n}\n@container edpanel (max-width: 17em) {\n  .profile-card { grid-template-columns: 1fr; align-items: start; gap: 3px; }\n}\n.nav-label { display: block; font-weight: 650; font-size: .9em; margin-bottom: 5px; }\n.nav-category { width: 100%; min-height: 44px; padding: 6px 10px; font: inherit; color: var(--ed-text); background: white; border: 1px solid #8997ad; border-radius: 8px; }\n.page-navigation { margin-block: 16px; }\n.profile-settings { padding: 12px; margin-bottom: 18px; border-inline-start: 3px solid var(--ed-brand); background: var(--ed-soft); border-radius: 5px; }\n.profile-settings h3 { margin: 0 0 6px; font-size: 1em; }\n.profile-settings ul { margin: 0; padding: 0; list-style: none; }\n.profile-settings li { display: flex; justify-content: space-between; gap: 8px; padding-block: 3px; font-size: .86em; line-height: 1.4; }\n.profile-settings li strong { text-align: end; }\n\n.preset {\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  width: 100%;\n  min-width: 0;\n  min-height: 56px;\n  padding: 9px 4px;\n  text-align: start;\n  border: 0;\n  border-block-end: 1px solid var(--ed-border);\n  color: var(--ed-text);\n  background: white;\n}\n.preset > svg { width: 36px; height: 36px; padding: 8px; border-radius: 11px; color: #394964; background: var(--ed-soft); }\n.preset-copy { flex: 1; min-width: 0; }\n.preset-copy strong { display: block; font-size: .99em; font-weight: 665; line-height: 1.3; }\n.preset-purpose, .preset-description { display: block; margin-block-start: 3px; color: var(--ed-muted); font-size: .875em; line-height: 1.4; }\n.preset-description { margin-block-start: 7px; color: var(--ed-text); }\n.preset-state { display: inline-flex; align-items: center; flex: none; }\n.switch {\n  position: relative;\n  display: block;\n  width: 54px;\n  height: 30px;\n  border: 1px solid #738197;\n  border-radius: 999px;\n  background: #edf0f4;\n  color: #46556b;\n}\n.switch-thumb {\n  position: absolute;\n  inset-block-start: 2px;\n  inset-inline-start: 2px;\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  border: 1px solid #78859a;\n  border-radius: 50%;\n  background: white;\n}\n.switch-thumb svg { width: 15px; height: 15px; stroke-width: 2.2; }\n/* Power-off ring and power-on stroke remain distinct without colour. */\n.switch::after {\n  content: \"\";\n  position: absolute;\n  inset-block-start: 50%;\n  inset-inline-end: 8px;\n  width: 8px;\n  height: 8px;\n  border: 1.5px solid currentColor;\n  border-radius: 50%;\n  transform: translateY(-50%);\n}\n.preset[aria-checked=true] { background: #f6f8ff; }\n.preset[aria-checked=true] > svg { color: var(--ed-brand); background: var(--ed-tint); }\n.preset[aria-checked=true] .switch { color: white; border-color: var(--ed-brand); background: var(--ed-brand); }\n.preset[aria-checked=true] .switch-thumb { inset-inline-start: auto; inset-inline-end: 2px; color: var(--ed-brand); border-color: white; }\n.preset[aria-checked=true] .switch::after { inset-inline-end: auto; inset-inline-start: 12px; width: 2px; height: 9px; border: 0; border-radius: 1px; background: currentColor; }\n.preset:focus-visible { outline-offset: -3px; }\n.profile-navigation {\n  display: inline-flex;\n  justify-self: start;\n  align-items: center;\n  gap: 7px;\n  min-height: 44px;\n  margin-inline-start: 4px;\n  padding: 6px 9px;\n  border: 0;\n  border-radius: 7px;\n  color: var(--ed-brand);\n  background: white;\n  font-size: .89em;\n  font-weight: 630;\n  text-align: start;\n  text-decoration: underline;\n  text-underline-offset: .18em;\n}\n.profile-navigation svg { width: 17px; height: 17px; }\n\n.color-filter {\n  min-width: 0;\n  margin: 0;\n  padding: 12px;\n  border: 1px solid var(--ed-border);\n  border-radius: 12px;\n  color: var(--ed-text);\n  background: #f5f7ff;\n}\n.preset[data-color-profile]:has(+ .color-filter:not([hidden])) { border-end-start-radius: 0; border-end-end-radius: 0; }\n.preset[data-color-profile] + .color-filter { border-start-start-radius: 0; border-start-end-radius: 0; }\n.group > .preset[data-color-profile] { margin-top: 8px; }\n.group > .color-filter { margin-top: -1px; }\n.color-filter-label {\n  float: left;\n  width: 100%;\n  margin: 0;\n  padding: 0;\n  font-size: .92em;\n  font-weight: 670;\n  line-height: 1.35;\n}\n.color-filter-hint { clear: both; margin: 0; padding-top: 3px; color: var(--ed-muted); font-size: .81em; line-height: 1.45; }\n.color-filter-options { display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px; margin-top: 9px; }\n.color-filter-option {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n  min-height: 44px;\n  padding: 8px 10px;\n  border: 1px solid #c8c3d4;\n  border-radius: 8px;\n  color: var(--ed-text);\n  background: white;\n  font-size: .91em;\n  line-height: 1.35;\n  cursor: pointer;\n  touch-action: manipulation;\n}\n.color-filter-option input {\n  flex: none;\n  width: 18px;\n  height: 18px;\n  margin: 0;\n  accent-color: var(--ed-brand);\n  cursor: pointer;\n}\n.color-filter-option span { min-width: 0; }\n.color-filter-option:has(input:checked) { color: var(--ed-brand); border-color: var(--ed-brand); background: var(--ed-tint); font-weight: 650; }\n.color-filter-option:focus-within { outline: 3px solid #3449dc; outline-offset: 1px; }\n.color-filter-option:focus-within input { outline: none; }\n@media (hover:hover) {\n  .color-filter-option:hover { border-color: var(--ed-brand); }\n}\n\n.group + .group, .nav-group + .nav-group { margin-block-start: 24px; padding-block-start: 19px; border-block-start: 1px solid var(--ed-border); }\n.group :is(h3, h4), .nav-group h3, .result h3 { margin: 0 0 10px; font-size: 1em; letter-spacing: -.015em; line-height: 1.3; font-weight: 680; }\n.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }\n.tile {\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-direction: column;\n  gap: 5px;\n  min-width: 0;\n  min-height: 96px;\n  padding: 11px 7px;\n  text-align: center;\n  color: var(--ed-text);\n  border: 1px solid transparent;\n  border-radius: 11px;\n  background: var(--ed-soft);\n}\n.tile > svg { width: 21px; height: 21px; color: #33445f; }\n.tile b { font-size: .89em; font-weight: 640; line-height: 1.25; }\n.tile small { color: var(--ed-muted); font-size: .79em; line-height: 1.33; }\n.tile[data-on=true] { border-color: var(--ed-brand); background: var(--ed-tint); }\n.tile[data-on=true] > svg { color: var(--ed-brand); }\n.tile[data-on=true]::after { content: \"\"; position: absolute; top: 5px; inset-inline-end: 5px; width: 7px; height: 7px; border-radius: 50%; background: var(--ed-brand); }\n.tile.stepper { grid-column: span 2; display: grid; grid-template-columns: auto minmax(0,1fr); align-content: center; justify-items: start; gap: 8px; padding-inline: 10px; text-align: start; }\n.step-controls { grid-column: 1 / -1; display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: stretch; width: 100%; background: white; border-radius: 9px; }\n.step-controls small { align-self: center; padding: 2px; justify-self: center; text-align: center; font-weight: 630; font-variant-numeric: tabular-nums; }\n.step-controls button { display: grid; place-items: center; min-width: 44px; min-height: 44px; padding: 2px; border: 1px solid #a5b1c3; border-radius: 9px; color: var(--ed-brand); background: white; font-size: 1.2em; line-height: 1; font-weight: 600; }\n.step-controls button:disabled { color: #7a8699; border-color: #d7deea; background: #f9fafc; }\n.group[data-group=tools] .tile:only-child { grid-column: 1 / -1; flex-direction: row; justify-content: flex-start; gap: 10px; min-height: 50px; padding-inline: 12px; text-align: start; }\n.custom-colors { margin-block-start: 8px; border: 1px solid var(--ed-border); border-radius: 10px; }\n.custom-colors summary { min-height: 44px; padding: 11px; color: var(--ed-text); font-size: .9em; font-weight: 630; }\n.custom-colors summary::marker { color: var(--ed-brand); }\n.color-choice { display: grid; grid-template-columns: minmax(0,.9fr) minmax(0,1.25fr); align-items: center; gap: 8px; padding: 5px 11px; }\n.custom-colors[open] { padding-block-end: 7px; }\n.color-choice label { font-size: .9em; }\n.color-picker { display: flex; align-items: center; gap: 7px; min-width: 0; }\n.color-swatch { flex: none; width: 14px; height: 14px; border: 1px solid #68758b; border-radius: 50%; background: var(--ed-swatch,transparent); }\n.color-picker select { min-width: 0; width: 100%; min-height: 44px; padding: 4px; border: 1px solid #8896a9; border-radius: 7px; background: white; color: var(--ed-text); font-size: .89em; }\n.color-contrast-hint { margin: 0; color: #643c0a; font-size: .9em; line-height: 1.45; }\n.color-contrast-hint:not(:empty) { margin: 4px 11px 2px; padding: 7px 9px; border-inline-start: 3px solid #ad751d; background: #fff3d7; }\n@container edpanel (max-width: 23em) {\n  .color-choice { grid-template-columns: minmax(0,1fr); gap: 2px; }\n}\n.tool-guide { margin-block-start: 6px; }\n.tool-guide summary { min-height: 44px; align-content: center; padding: 10px 4px; color: var(--ed-brand); font-size: .9em; font-weight: 630; }\n.tool-guide dl { margin: 0; padding: 2px 4px 8px; }\n.tool-guide dt { font-size: .93em; font-weight: 660; }\n.tool-guide dd { margin: 2px 0 0; color: var(--ed-muted); font-size: .9em; line-height: 1.5; }\n.tool-guide dd + dt { margin-block-start: 12px; }\n@media (hover:hover) {\n  .preset:hover { background: #f4f6fb; }\n  button.tile:hover, .step-controls button:not(:disabled):hover { border-color: var(--ed-brand); background: var(--ed-tint); }\n}\n@container edpanel (max-width: 25em) {\n  .tile.stepper { padding-inline: 7px; }\n}\n@container edpanel (max-width: 19em) {\n  .grid { grid-template-columns: repeat(2, minmax(0,1fr)); }\n  .tile.stepper { grid-column: 1 / -1; }\n  .preset { gap: 6px; }\n}\n\n.nav-list { margin: 0; padding: 0; list-style: none; border: 1px solid var(--ed-border); border-radius: 12px; background: white; }\n.nav-list li { margin: 0; padding: 0; }\n.nav-list li + li { border-top: 1px solid #e7e4ed; }\n.nav-target { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 47px; padding: 10px 12px; border: 0; border-radius: 9px; color: var(--ed-text); background: none; font-size: .9em; font-weight: 550; text-align: start; }\n.nav-target span[dir=auto] { min-width: 0; }\n.nav-level { flex: none; padding: 4px 6px; border-radius: 6px; color: var(--ed-brand); background: var(--ed-tint); font: 650 .82em/1.25 ui-monospace, monospace; direction: ltr; }\n.nav-target:hover { color: var(--ed-brand); background-color: #eff4fc; }\n.nav-more, .text-action { min-height: 44px; padding: 6px 3px; border: 0; color: var(--ed-brand); background: none; font-size: .86em; text-align: start; text-decoration: underline; text-underline-offset: .18em; }\n.nav-empty { margin: 0; font-size: .87em; color: var(--ed-muted); }\n.result, .keyboard-help { margin: 16px 0 0; padding: 13px; border: 1px solid var(--ed-border); border-radius: 12px; color: var(--ed-text); background: white; }\n.result p, .result ul { margin: 6px 0 9px; font-size: .89em; }\n.result ul { padding-inline-start: 22px; }\n.result li + li { margin-top: 4px; }\n.result p[dir=auto] { white-space: pre-line; }\n.keyboard-help { padding: 0; }\n.keyboard-help summary { min-height: 44px; padding: 12px; color: var(--ed-text); font-size: .87em; font-weight: 650; }\n.keyboard-help summary::marker { color: var(--ed-brand); }\n.keyboard-help summary svg { display: inline-block; vertical-align: middle; margin-inline-end: 6px; width: 18px; height: 18px; color: var(--ed-brand); }\n.keyboard-help dl { display: grid; grid-template-columns: fit-content(45%) minmax(0,1fr); align-items: baseline; gap: 8px 12px; margin: 0; padding: 4px 12px 14px; font-size: .82em; }\n.keyboard-help dt, .keyboard-help dd { margin: 0; min-width: 0; }\n.keyboard-help dd { color: var(--ed-muted); }\nkbd { display: inline-block; max-width: 100%; margin-block: 1px; padding: 2px 5px; color: #393347; background: #f6f5f9; border: 1px solid #d9d5e3; border-bottom-width: 2px; border-radius: 4px; font: 600 .92em/1.3 ui-monospace, monospace; }\n\n.bottom { flex: none; display: grid; grid-template-columns: minmax(0,1fr) minmax(0,auto); align-items: center; gap: 5px 12px; padding: 9px var(--ed-gap) max(8px, env(safe-area-inset-bottom)); border-top: 1px solid var(--ed-border); background: white; }\n.status { min-width: 0; margin: 0; color: var(--ed-muted); font-size: .81em; line-height: 1.38; }\n.reset { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; max-width: 14em; padding: 7px 11px; color: var(--ed-brand); background: white; border: 1px solid var(--ed-border); border-radius: 9px; font-size: .86em; font-weight: 660; line-height: 1.22; }\n.reset svg { width: 16px; height: 16px; }\n.reset:hover { border-color: var(--ed-brand); }\n.foot, .provider { grid-column: 1 / -1; }\n.foot { display: flex; justify-content: center; flex-wrap: wrap; gap: 3px 12px; }\n.foot:empty { display: none; }\n.foot a { color: var(--ed-brand); font-size: .81em; }\n.provider { display: inline-flex; align-items: center; justify-self: center; justify-content: center; gap: 6px; min-height: 44px; min-width: 0; color: #42516b; font-size: .78em; text-align: start; }\n.provider img { display: block; width: 19px; height: 19px; border-radius: 5px; flex: none; }\n.foot a, .provider { text-decoration: underline; text-underline-offset: .18em; }\n.provider:hover { color: var(--ed-brand); }\n\n.ruler, .bubble, .toast { position: fixed; pointer-events: none; }\n.ruler { left: 0; right: 0; z-index: 1; }\n.guide-line { border-bottom: 3px solid #5143c0; background: #ffe96b42; height: 16px; transform: translateY(-50%); }\n.mask-band { height: 82px; transform: translateY(-50%); box-shadow: 0 0 0 220vmax #101225ab; border-block: 2px solid #7164db; }\n.bubble, .toast { max-width: min(400px, calc(100vw - 24px)); background: #101b31; color: white; border: 2px solid white; border-radius: 10px; padding: 9px 15px; box-shadow: 0 2px 12px #20203f44; z-index: 2; overflow-wrap: anywhere; }\n.bubble.big { font-size: 25px; line-height: 1.35; }\n.toast { left: 12px; bottom: 12px; font-size: 14px; }\n\n@media (max-width: 700px) and (orientation: portrait), (max-width: 510px) {\n  .ui, .ui.left { width: 100%; border-radius: 17px 17px 0 0; }\n  .launcher { --ed-launch-gap: 12px; width: 54px; height: 54px; }\n}\n@media (max-width: 380px) {\n  .ui { --ed-gap: 12px; }\n  .mast { column-gap: 7px; }\n  .mast h2 { font-size: 1.24em; }\n  .tab { gap: 4px; font-size: .81em; }\n  .preset { gap: 8px; padding-inline: 2px; }\n  .preset > svg { width: 34px; height: 34px; padding: 7px; }\n  .bottom { grid-template-columns: minmax(0,1fr) minmax(0,1fr); }\n}\n@media (max-width: 285px) {\n  .mast { column-gap: 5px; padding-inline: 8px; }\n  .mast .eng-flag-picker .eng-flag-trigger { min-width: 44px; gap: 4px; padding-inline: 4px; }\n  .language-sheet-head { gap: 6px; padding-inline: 8px; }\n  .tabs { gap: 2px; padding-inline: 5px; }\n  .tab { padding-inline: 2px; }\n  .preset { flex-wrap: wrap; }\n  .preset-copy { min-width: min(75px, 100%); }\n  .preset > svg { width: 27px; height: 27px; padding: 4px; }\n  .bottom { grid-template-columns: 1fr; }\n  .reset { width: 100%; max-width: none; }\n}\n@media (max-height: 470px) {\n  /* On short screens a single scroll surface keeps every setting and footer link reachable. */\n  .ui, .ui.left { top: 0; bottom: 0; height: 100vh; height: 100dvh; overflow-y: auto; overscroll-behavior: contain; border-radius: 0; scroll-padding-top: 75px; }\n  .mast, .language-sheet-head { padding-block: 6px; }\n  .tabs { position: sticky; top: 0; z-index: 1; padding-block: 4px; }\n  .scroll { flex: none; overflow: visible; padding-block: 12px; }\n  .bottom { padding-block: 6px; }\n}\n@media (max-width: 700px) and (orientation: portrait), (max-width: 510px) {\n  .ui, .ui.left { inset: auto 0 0; height: 90vh; height: 90dvh; overflow: hidden; }\n  .mast { padding-block: 5px; }\n  .tabs { position: static; padding-block: 4px; }\n  .scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding-block: 12px; }\n  .bottom { padding-block: 6px max(6px, env(safe-area-inset-bottom)); }\n  .ui[data-follow-page]:has(#ed-view-settings:not([hidden])) { height: 64vh; height: 64dvh; }\n}\n@media (max-width: 510px) and (max-height: 470px) {\n  .ui[open], .ui.left[open] { inset: 0; height: 100vh; height: 100dvh; overflow-y: auto; }\n  .scroll { flex: none; overflow: visible; }\n}\n@media (min-height: 285px) and (max-height: 470px) {\n  .ui[open], .ui.left[open] { width: min(478px, 100vw); overflow-y: auto; }\n  .scroll { flex: none; overflow: visible; }\n  .mast { position: sticky; top: 0; z-index: 2; }\n  .tabs { position: static; }\n  .ui { scroll-padding-block-start: max(110px, 7em); }\n}\n@media (forced-colors: active) {\n  .launcher, .tiny, .reset, .tab, .tile, .preset, .switch, .nav-target, .language-choice, .language-sheet-close { border: 1px solid ButtonText; }\n  .tab[aria-selected=true], .tile[data-on=true], .preset[aria-checked=true], .language-choice[aria-pressed=true] { border: 2px solid Highlight; }\n  .switch, .switch-thumb { forced-color-adjust: none; color: ButtonText; border-color: ButtonText; background: Canvas; }\n  .preset[aria-checked=true] .switch { color: HighlightText; border-color: Highlight; background: Highlight; }\n  .preset[aria-checked=true] .switch-thumb { color: CanvasText; border-color: Canvas; background: Canvas; }\n  .profile-navigation { color: LinkText; }\n  .profile-card { border: 1px solid ButtonText; }\n  .profile-card[aria-checked=true] { border: 3px double Highlight; }\n  .color-filter-option { border-color: ButtonText; }\n  .color-filter-option:has(input:checked) { border: 2px solid Highlight; }\n  .color-filter-option:focus-within { outline-color: Highlight; }\n  .guide-line, .mask-band { border-color: Highlight; }\n  :focus-visible { outline-color: Highlight; }\n}\n@media print { .launcher, .ui, .ruler, .toast, .bubble { display: none !important; } }\n.eng-flag-native[hidden], .eng-flag-picker [hidden] { display:none !important }\n.eng-flag-picker {\n  display:inline-flex; position:relative; flex:none; align-items:center;\n  anchor-scope:--eng-flag-anchor; line-height:1.25; letter-spacing:normal;\n}\n.eng-flag-picker .eng-flag-trigger {\n  anchor-name:--eng-flag-anchor; display:inline-flex; align-items:center; justify-content:center;\n  gap:7px; min-width:48px; min-height:44px; margin:0; padding:7px 8px; border-radius:8px;\n  color:#32344a; background:#fff; border:1px solid #bbbdcc; cursor:pointer; box-sizing:border-box; font:inherit;\n}\n.eng-flag-picker .eng-flag-trigger:hover, .eng-flag-picker .eng-flag-trigger[aria-expanded=true] { background:#f2effe; border-color:#8278b7 }\n.eng-flag-picker img.eng-flag-image {\n  display:block !important; visibility:visible !important; opacity:1 !important; flex:none;\n  width:24px; height:18px; min-width:24px; max-width:none; margin:0; padding:0; border:0;\n  object-fit:cover; border-radius:2px; box-shadow:0 0 0 1px #3334; transform:none;\n}\n.eng-flag-picker img.eng-flag-image[data-flag=tr], .language-choice img.eng-flag-image[data-flag=tr] { height:auto; aspect-ratio:3 / 2; object-fit:contain; }\n.eng-flag-picker .eng-flag-caret {\n  flex:none; width:6px; height:6px; border-right:1.7px solid currentColor; border-bottom:1.7px solid currentColor;\n  transform:translateY(-2px) rotate(45deg);\n}\n.eng-flag-picker .eng-flag-trigger[aria-expanded=true] .eng-flag-caret { transform:translateY(2px) rotate(225deg) }\n.eng-flag-picker .eng-flag-menu {\n  display:block; position:fixed; z-index:2147483647; inset:0; margin:auto;\n  inline-size:min(15rem,calc(100vw - 24px)); block-size:max-content; max-block-size:min(24rem,70vh);\n  max-block-size:min(24rem,70dvh); box-sizing:border-box; overflow:auto; overscroll-behavior:contain;\n  padding:4px; background:#fff; color:#242633; border:1px solid #b9b6c8; border-radius:11px;\n  box-shadow:0 8px 26px #24203438; font:500 15px/1.3 system-ui,sans-serif; letter-spacing:normal;\n}\n@supports (position-area:block-end span-inline-start) and (anchor-scope:--eng-flag-anchor) {\n  .eng-flag-picker .eng-flag-menu {\n    position-anchor:--eng-flag-anchor; position-area:block-end span-inline-start;\n    position-try-fallbacks:flip-block,flip-inline,flip-block flip-inline;\n    inset:auto; margin:5px 0; justify-self:end;\n  }\n}\n.eng-flag-picker .eng-flag-option {\n  position:relative; display:flex; align-items:center; gap:9px; width:100%; min-height:39px; margin:0;\n  padding:6px 8px; box-sizing:border-box; border:0; border-radius:6px; text-align:start;\n  color:inherit; background:transparent; font:inherit; line-height:1.35; cursor:pointer;\n}\n.eng-flag-picker .eng-flag-option[aria-selected=true] { background:#eeeaf9; color:#382a72; font-weight:650 }\n.eng-flag-picker .eng-flag-option:hover { background:#f2f1f6 }\n.eng-flag-picker .eng-flag-option[aria-selected=true]::after { content:\"\"; margin-inline-start:auto; flex:none; width:5px; height:9px; border:solid currentColor; border-width:0 2px 2px 0; transform:rotate(45deg) }\n.eng-flag-picker .eng-flag-trigger:focus-visible, .eng-flag-picker .eng-flag-option:focus-visible { outline:3px solid #61439c; outline-offset:-3px }\n.eng-flag-picker .eng-flag-name { flex:1; text-align:start; overflow-wrap:anywhere; font:inherit }\n.eng-flag-picker .eng-flag-auto { width:24px; height:20px; display:grid; place-items:center; flex:none; font:600 20px/1 system-ui,sans-serif }\n@media(forced-colors:active) {\n  .eng-flag-picker .eng-flag-option[aria-selected=true] { border:1px solid Highlight }\n  .eng-flag-picker img.eng-flag-image { outline:1px solid CanvasText }\n}\n\n\n\n.contrast-group { min-width: 0; }\n.contrast-group .tile { width: 100%; }\n.contrast-group[open] { grid-column: 1 / -1; }\n.contrast-group > summary { cursor: pointer; list-style: none; }\n.contrast-group > summary::-webkit-details-marker { display: none; }\n.contrast-group > summary b::after { content: \" ▾\"; }\n.contrast-group[open] > summary b::after { content: \" ▴\"; }\n.contrast-choice { display: grid; gap: 3px; padding: 7px 0; font-size: .9em; }\n.contrast-choice select { min-height: 44px; max-width: 100%; border: 1px solid #8997ad; background: white; color: var(--ed-text); border-radius: 7px; font: inherit; }\n.menu-section { border-top: 1px solid var(--ed-border); }\n.menu-section-title { min-height: 48px; padding: 13px 4px; color: var(--ed-text); cursor: pointer; font-weight: 680; }\n.menu-section-title::marker { color: var(--ed-brand); }\n.menu-section > .page-navigation { padding: 0 4px 16px; }\n");
    style(document.head, "html[data-ed-line] body :where(p,div,h1,h2,h3,h4,h5,h6,li,td,th,dd,dt,blockquote,figcaption,label,summary,input,textarea,button,span,a){line-height:var(--ed-line-height)!important}\nhtml[data-ed-spacing] body :where(p,div,h1,h2,h3,h4,h5,h6,li,td,th,dd,dt,blockquote,figure,label,button,input,textarea,span,a){letter-spacing:var(--ed-letter-space)!important}\nhtml[data-ed-font] body :where(p,div,h1,h2,h3,h4,h5,h6,li,td,th,dd,dt,blockquote,figcaption,label,button,input,textarea,a,span:not([aria-hidden=\"true\"]):not([class*=\"icon\"])){font-family:var(--ed-typeface)!important}\nhtml[data-ed-align] body :where(p,h1,h2,h3,h4,h5,h6,li,dt,dd,blockquote,figcaption,td,th,article,section){text-align:var(--ed-text-align)!important}\nhtml[data-ed-contrast],html[data-ed-contrast] body,html[data-ed-contrast] body :where(main,article,section,header,footer,nav,aside,div,span,p,h1,h2,h3,h4,h5,h6,ul,ol,li,blockquote,dt,dd,figure,figcaption,table,td,th,form,fieldset,label,button,input,select,textarea,details,summary,pre,code,small,strong,em,b,i,mark,output,kbd){background-color:var(--ed-bg)!important;background-image:none!important;color:var(--ed-fg)!important;text-shadow:none!important;box-shadow:none!important}\nhtml[data-ed-contrast] body :where(a,a *),html[data-ed-contrast] body :where(button,input,select,textarea){color:var(--ed-link)!important}\nhtml[data-ed-contrast] body :where(button,input,select,textarea){border:1px solid currentColor!important}\nhtml[data-ed-links] body a[href],html[data-ed-contrast] body a[href]{text-decoration:underline!important;text-underline-offset:.18em!important;text-decoration-thickness:.15em!important}\nhtml[data-ed-links] body a[href]{outline:2px solid currentColor!important;outline-offset:2px!important}\nhtml[data-ed-focus] body :focus-visible{outline:4px solid #f8ac1d!important;outline-offset:3px!important;box-shadow:0 0 0 7px #19254a!important}\nhtml[data-ed-images] body :where(img,picture){opacity:0!important}\nhtml[data-ed-reader] body :where(main p,article p,[role=\"main\"] p,blockquote){max-inline-size:65ch!important;line-height:var(--ed-line-height,1.8)!important;margin-inline:auto!important}\nhtml[data-ed-targets] body :where(button,input:not([type=\"hidden\"]):not([type=\"checkbox\"]):not([type=\"radio\"]),select,summary,[role=\"button\"],nav a[href]){min-block-size:44px!important;min-inline-size:44px!important}\nhtml[data-ed-targets] body :where(nav a[href],[role=\"button\"]){display:inline-flex;align-items:center}\nbody > svg[data-ed-color-defs]{position:absolute!important;width:0!important;height:0!important;overflow:hidden!important;pointer-events:none!important}\nhtml[data-ed-motion],html[data-ed-motion] body *,html[data-ed-motion] body *::before,html[data-ed-motion] body *::after{animation-play-state:paused!important;transition-duration:0s!important;scroll-behavior:auto!important}\nhtml[data-ed-cursor=\"1\"] {\n  --ed-page-cursor: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='48' viewBox='0 0 40 48'%3E%3Cpath d='M3 2l30 26-14 1 8 15-6 2-8-16-9 12z' fill='%23141a30' stroke='white' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E\");\n}\nhtml[data-ed-cursor=\"2\"] {\n  --ed-page-cursor: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='48' viewBox='0 0 40 48'%3E%3Cpath d='M3 2l30 26-14 1 8 15-6 2-8-16-9 12z' fill='white' stroke='%23141a30' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E\");\n}\nhtml[data-ed-cursor] body,\nhtml[data-ed-cursor] body :not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-color-defs], [data-ed-root] *, [data-eng-consent-ui] *, [data-ed-color-defs] *)) {\n  cursor: var(--ed-page-cursor) 3 2, auto !important;\n}\n\nhtml[data-ed-backgroundcolor],\nhtml[data-ed-backgroundcolor] body,\nhtml[data-ed-backgroundcolor] body :where(main, article, section, header, footer, nav, aside, div, span, p, h1, h2, h3, h4, h5, h6, ul, ol, li, blockquote, dl, dt, dd, figure, figcaption, table, thead, tbody, tfoot, tr, td, th, form, fieldset, legend, label, button, input, select, option, textarea, details, summary, a, pre, code, small, strong, em, b, i, mark, output, kbd, [role=\"heading\" i]):not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-root] *, [data-eng-consent-ui] *)) {\n  background-color: var(--ed-page-bg) !important;\n  background-image: none !important;\n}\nhtml:is([data-ed-textcolor], [data-ed-backgroundcolor]) body,\nhtml:is([data-ed-textcolor], [data-ed-backgroundcolor]) body :not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-color-defs], [data-ed-root] *, [data-eng-consent-ui] *, [data-ed-color-defs] *)) {\n  color: var(--ed-page-ink) !important;\n  text-shadow: none !important;\n}\nhtml[data-ed-headingcolor] body :where(h1, h2, h3, h4, h5, h6, [role~=\"heading\" i]):not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-root] *, [data-eng-consent-ui] *)),\nhtml[data-ed-headingcolor] body :where(h1, h2, h3, h4, h5, h6, [role~=\"heading\" i]) :not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-root] *, [data-eng-consent-ui] *)) {\n  color: var(--ed-page-heading) !important;\n  text-shadow: none !important;\n}\nhtml:is([data-ed-textcolor], [data-ed-backgroundcolor]) body a[href]:not(:where([data-ed-root] *, [data-eng-consent-ui] *)),\nhtml[data-ed-headingcolor] body :where(h1, h2, h3, h4, h5, h6, [role~=\"heading\" i]) a[href]:not(:where([data-ed-root] *, [data-eng-consent-ui] *)) {\n  text-decoration-line: underline !important;\n}\n\nhtml[data-ed-headinghighlight] body :where(h1, h2, h3, h4, h5, h6, [role~=\"heading\" i]):not(:focus-visible):not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-root] *, [data-eng-consent-ui] *)),\nhtml[data-ed-hoverhighlight] body :where(a[href], button, input:not([type=\"hidden\"]), textarea, select, summary, [contenteditable=\"true\" i], [contenteditable=\"\"], [tabindex]:not([tabindex=\"-1\"]), [role~=\"button\" i], [role~=\"link\" i], [role~=\"tab\" i], [role~=\"switch\" i], [role~=\"checkbox\" i], [role~=\"radio\" i], [role~=\"menuitem\" i], [role~=\"option\" i], [role~=\"slider\" i], [role~=\"combobox\" i], [role~=\"textbox\" i]):hover:not(:focus-visible):not(:where([data-ed-root], [data-eng-consent-ui], [data-ed-root] *, [data-eng-consent-ui] *)) {\n  outline: 2px solid var(--ed-outline-ink, #172138) !important;\n  outline-offset: 2px !important;\n  box-shadow: 0 0 0 5px var(--ed-outline-halo, #fff1cb) !important;\n}\n@media (forced-colors: active) {\n  html:is([data-ed-headinghighlight], [data-ed-hoverhighlight]) {\n    --ed-outline-ink: Highlight;\n    --ed-outline-halo: Canvas;\n  }\n}\n");
    const fontSheet = style(document.head, '');
    document.body.appendChild(host);
    function automaticLanguage() {
      const candidates = [...(navigator.languages || []), navigator.language];
      for (const candidate of candidates) {
        const code = supportedLanguage(candidate);
        if (code) return code;
      }
      return 'en';
    }
    function savedLanguage(record) {
      // Older releases also saved the inferred language when changing an unrelated tool.
      return record.languagePreference === 'auto' ? 'auto' : supportedLanguage(record.languagePreference) || null;
    }
    function selectedLanguage() {
      return visitorLanguage || 'auto';
    }
    function effectiveLanguage() {
      const selection = selectedLanguage();
      return selection === 'auto' ? automaticLanguage() : selection;
    }
    function readSaved() {
      try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (_) { return {}; }
    }
    function defaults() { return Object.fromEntries(Object.keys(choices).map(id => [id, 0])); }
    function clean(raw) {
      const out = defaults();
      for (const id of Object.keys(out)) {
        const n = raw && raw[id];
        if (Number.isInteger(n) && n >= 0 && n <= maxValue(id)) out[id] = n;
      }
      return out;
    }
    function maxValue(id) { return Math.max(1, choices[id].length - 2); }
    function restoreColorProfile(record, settings) {
      const state = record.colorProfile;
      const aids = Object.keys(colorProfileAids);
      if (typeof state?.enabled === 'boolean') {
        if (!state.enabled) settings.colorFilter = 0;
        const managed = state.enabled && Array.isArray(state.managed)
          ? aids.filter(id => state.managed.includes(id) && settings[id] === colorProfileAids[id]) : [];
        return {enabled:state.enabled,managed};
      }
      // Older versions identified the profile by its exact preset, including light contrast.
      const priorPreset = {...colorProfileAids,contrast:1};
      const exact = Object.keys(settings).every(id =>
        id === 'colorFilter' || id === 'autoNight' || settings[id] === (priorPreset[id] || 0));
      if (exact) settings.contrast = 0;
      return {enabled:exact || settings.colorFilter !== 0,managed:exact ? aids : []};
    }
    const saved = readSaved();
    let prefs = clean(saved.prefs);
    let colorProfile = restoreColorProfile(saved,prefs);
    function readProfile(record) {
      const state = record.activeProfile;
      if (!state?.previous || typeof state.previous !== 'object' || Array.isArray(state.previous)) return null;
      const id = typeof state.id === 'string' ? state.id : Number.isInteger(state.index) && legacyProfileIds[state.index];
      const index = profiles.findIndex(profile => profile.id === id && !profile.colorFilter);
      if (index < 0) return null;
      const profile = profiles[index];
      const previous = {};
      for (const control of [...Object.keys(profile.values), ...(profile.legacyControls || [])]) {
        const n = state.previous[control];
        if (Number.isInteger(n) && n >= 0 && n <= maxValue(control)) previous[control] = n;
      }
      return Object.keys(previous).length ? {id,index,previous} : null;
    }
    let activeProfile = readProfile(saved);
    let visitorLanguage = savedLanguage(saved);
    let lang = effectiveLanguage();
    function tr(keyName) { return messages[lang].copy[keyName]; }
    function choice(id) { return messages[lang].choices[id]; }
    function value(id) {
      const values = choice(id);
      return values.length === 1 ? tr(prefs[id] ? 'on' : 'off') : values[1 + prefs[id]];
    }
    function store() {
      const profile = activeProfile && {id:activeProfile.id, previous:activeProfile.previous};
      try { localStorage.setItem(key, JSON.stringify({prefs, colorProfile, activeProfile:profile, languagePreference:visitorLanguage})); } catch (_) {}
    }
    function el(tag, cls, content) {
      const element = document.createElement(tag);
      if (cls) element.className = cls;
      if (content !== undefined) element.textContent = content;
      return element;
    }
    function iconButton(cls, glyph, label) {
      const b = el('button', cls);
      b.type = 'button';
      b.innerHTML = icon(glyph);
      if (label) b.setAttribute('aria-label', label);
      return b;
    }
    const launcher = el('button', 'launcher');
    launcher.type = 'button';
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.setAttribute('aria-keyshortcuts', 'Alt+U');
    launcher.setAttribute('aria-controls', 'ed-panel');
    const launcherStatus = el('span');
    launcherStatus.id = 'ed-launch-state';
    launcherStatus.hidden = true;
    const panel = el('dialog', 'ui');
    panel.id = 'ed-panel';
    panel.setAttribute('aria-labelledby', 'ed-title');
    panel.setAttribute('aria-describedby', 'ed-shortcut');
    const guide = el('div', 'ruler guide-line');
    const mask = el('div', 'ruler mask-band');
    const bubble = el('div', 'bubble');
    bubble.dir = 'auto';
    const toast = el('div', 'toast');
    toast.setAttribute('role', 'status');
    for (const item of [mask, guide, bubble]) { item.hidden = true; item.setAttribute('aria-hidden','true'); }
    toast.hidden = true;
    shadow.append(mask, guide, bubble, toast, launcherStatus, launcher, panel);
    const mast = el('div','mast');
    const brandIcon = "data:image/png;base64,__MEDIA_99918ed4870f06340fe4413eed1f673354ec3a231a685c97b9f37fb059605c8a__";
    function setLauncherAppearance(options) {
      if (['left','right','top-left','top-right','middle-left','middle-right'].includes(options.position)) {
        const left = options.position.endsWith('left');
        host.setAttribute('data-ed-position', options.position);
        launcher.classList.toggle('left', left);
        panel.classList.toggle('left', left);
      }
      if (Object.hasOwn(palette, options.color)) host.style.setProperty('--ed-brand', palette[options.color]);
    }
    host.style.setProperty('--ed-brand', '#3449dc');
    setLauncherAppearance({position:'right'});
    setLauncherAppearance(config);
    function setLauncherIcon(value) {
      const id = ['person','eye'].includes(value) ? value : 'brand';
      if (launcher.dataset.icon === id) return id;
      if (id === 'brand') {
        launcher.innerHTML = "<svg aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 65\">\n  <path fill=\"currentColor\" d=\"M59.8 25.1 17.5 39.5c2.8 8.6 11.4 13.1 19.9 10.5 3.9-1.1 7-3.2 9.5-6.8l9.8 5.8c-3.7 6.6-9.3 11.1-16.9 13.3C24.4 66.8 8.2 58.2 3.6 42.6-.9 27.3 7.6 10.9 23.4 5.6 38.2.6 53.6 7.6 59.8 25.1ZM17 28.9l26.1-8.8c-4-4-10.1-5.5-16.1-3.5-5.5 1.9-9.3 6.6-10 12.3Z\" fill-rule=\"evenodd\"/>\n  <path fill=\"#ff7157\" d=\"m43.4 32.3 15.5-5.2-3.3 15.6-9.6-4.3z\"/>\n</svg>\n";
      } else {
        launcher.innerHTML = icon(id === 'eye' ? 'mask' : 'person');
      }
      launcher.dataset.icon = id;
      return id;
    }
    setLauncherIcon(config.icon);
    const mastCopy = el('div','mast-copy');
    const title = el('h2');
    title.id = 'ed-title';
    title.tabIndex = -1;
    const shortcut = el('kbd','mast-shortcut','Alt + U');
    shortcut.dir = 'ltr';
    shortcut.id = 'ed-shortcut';
    const menuGuideLink = el('a','menu-guide-link');
    function syncGuideUrl(){
      const code = supportedLanguage(panel.lang) || supportedLanguage(lang) || 'tr';
      menuGuideLink.href = 'https://engellektuel.com/?eng_v9=kullanim-kilavuzu&dil=' + code;
      menuGuideLink.hreflang = code;
    }
    menuGuideLink.addEventListener('click',syncGuideUrl);
    menuGuideLink.addEventListener('auxclick',syncGuideUrl);
    menuGuideLink.target = '_blank';
    menuGuideLink.rel = 'noopener noreferrer';
    const menuGuideCaption = el('span');
    const menuGuideArrow = el('span','','↗');
    menuGuideArrow.setAttribute('aria-hidden','true');
    menuGuideLink.append(menuGuideCaption,menuGuideArrow);
    const mastTools = el('div','mast-tools');
    mastTools.append(shortcut,menuGuideLink);
    mastCopy.append(title,mastTools);
    const languageControl = el('div','language-control');
    const languageSelect = el('select');
    const automaticOption = new Option(tr('automatic'), 'auto');
    languageSelect.add(automaticOption);
    for (const [code, name] of Object.entries(languages)) {
      const option = new Option(name, code);
      option.lang = code;
      option.dir = 'auto';
      languageSelect.add(option);
    }
    languageSelect.value = selectedLanguage();
    languageControl.append(languageSelect);
    const closeButton = iconButton('tiny','close');
    const emblem=el('a','emblem');emblem.href='https://www.engellektuel.com';emblem.target='_blank';emblem.rel='noopener noreferrer';
    const mark=el('img');mark.src=brandIcon;mark.alt='Engellektüel';emblem.append(mark);
    menuGuideLink.innerHTML=icon('book');
    if(config.credits==='1')mast.append(emblem,title,shortcut,menuGuideLink,closeButton);else {menuGuideLink.remove();mast.append(title,shortcut,closeButton);}
    const controls9=el('div','controls9'),xl=el('button','xl9'),move9=el('button','move9');
    xl.type=move9.type='button';xl.setAttribute('role','switch');
    controls9.append(languageControl,xl);
    function set9(){
     const large=panel.classList.contains('large'),left=panel.classList.contains('left');
     xl.setAttribute('aria-checked',String(large));xl.textContent=ui9[lang][large?6:3];
     move9.textContent=left?ui9[lang][5]+' →':'← '+ui9[lang][4];
    }
    xl.onclick=()=>{panel.classList.toggle('large');set9()};
    move9.onclick=()=>{setLauncherAppearance({position:panel.classList.contains('left')?'right':'left'});set9()};
    style(shadow,".ui#ed-panel{--ed-brand:#104fbd;--ed-tint:#e8f0ff;--ed-border:#abbcd1;--ed-text:#122947;background:#f6f9fd;right:10px;top:10px;bottom:10px;left:auto;width:550px;max-width:calc(100vw - 20px);height:calc(100vh - 20px);height:calc(100dvh - 20px);border-radius:18px}\n.ui#ed-panel.left{right:auto;left:10px}\n.ui#ed-panel.large{width:640px;font-size:19px}\n#ed-panel .mast{display:flex;align-items:center;padding:11px 14px;background:#103971;color:white;gap:8px;border:0}\n#ed-panel .mast h2{color:white;font-size:1.18em;flex:1;min-width:0;letter-spacing:-.02em;text-align:start;overflow-wrap:anywhere}\n.mast .emblem,.mast .menu-guide-link,.mast .tiny{display:grid;place-items:center;box-sizing:border-box;width:42px;height:42px;flex:none;border-radius:10px;background:white;color:#103971;padding:5px;margin:0}\n.emblem img{display:block;width:100%;height:auto;border-radius:6px}\n#ed-panel .mast .menu-guide-link{color:white;background:#214f88;border:1px solid #99b9da}\n.mast .menu-guide-link svg{width:25px;height:25px}\n#ed-panel .mast-shortcut{color:white;background:#ffffff21;font-size:14px;border:0;padding:6px 8px}\n#ed-panel .mast :focus-visible{outline:3px solid #ffdb6e;outline-offset:2px}\n#ed-panel .mast a:hover,#ed-panel .mast button:hover{box-shadow:0 0 0 2px #a5d4ff}\n.controls9{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:12px 14px 9px;flex:none}\n.controls9 .eng-flag-picker,.controls9 .eng-flag-trigger,.controls9 .xl9{width:100%;min-width:0}\n#ed-panel .controls9 .eng-flag-trigger,.controls9 .xl9,.move9{display:flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:600;font-size:.92em;padding:7px 10px;min-height:46px;border-radius:10px;color:#142d4c;background:white;border:1px solid #9eb1c9;overflow-wrap:anywhere}\n.controls9 .eng-flag-caret{margin-inline-start:auto}\n.controls9 .xl9:before{content:\"XL\";color:#1051be;font-weight:750}\n.controls9 .xl9:after{content:\"\";flex:none;width:32px;height:20px;border-radius:16px;background:radial-gradient(circle at 10px 10px,white 7px,transparent 8px),#53677e;margin-inline-start:auto}\n.controls9 .xl9[aria-checked=true]:after{background:radial-gradient(circle at 22px 10px,white 7px,transparent 8px),#104fbd}\n#ed-panel .tabs{padding:0;margin:0 14px;gap:6px;border:0;background:transparent;box-shadow:none}\n#ed-panel .tab{border-radius:10px;border:1px solid #9eafc4;background:white;color:#142d4c;min-height:49px;display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 3px;line-height:1.2;font-weight:650;font-size:.9em;white-space:normal}\n#ed-panel .tab svg{width:19px;height:19px;flex:none}\n#ed-panel .tab[aria-selected=true]{background:#104fbd;color:white;border-color:#104fbd}\n#ed-panel .tab:hover,.controls9 button:hover,.move9:hover{box-shadow:inset 0 0 0 2px #4880cb}\n#ed-panel .scroll{padding:13px 14px}\n#ed-panel .profile-options{gap:9px;grid-template-columns:repeat(2,minmax(0,1fr))}\n#ed-panel .profile-card{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:6px;border-radius:12px;padding:12px;background:white;border:1px solid #acbdd1;min-width:0;position:relative}\n#ed-panel .profile-card>svg{background:none;color:#1051bb;padding:0;width:23px;height:23px}\n#ed-panel .profile-card[aria-checked=true]{background:#e7efff;border-color:#104fbd;box-shadow:inset 0 0 0 1px #104fbd}\n#ed-panel .profile-card[aria-checked=true]:before{display:none}\n#ed-panel .profile-card[aria-checked=true]:after{content:\"\u2713\";position:absolute;inset-inline-end:12px;top:8px;color:#104fbd;font-size:20px;font-weight:bold}\n#ed-panel .profile-card:hover{border-color:#104fbd}\n#ed-panel .profile-purpose{font-size:.9em;color:#40566f}\n#ed-panel .profile-card strong{font-size:1em}\n#ed-panel.large .grid{grid-template-columns:repeat(2,minmax(0,1fr))}\n#ed-panel .move9{width:100%;margin-top:15px;color:#104fbd}\n#ed-panel .bottom{padding:7px 14px 6px;gap:4px 8px;grid-template-columns:1fr 1fr}\n#ed-panel .status{display:flex;align-items:center;gap:7px;font-weight:650;font-size:.9em;color:#142d4c}\n.status b{flex:none;display:grid;place-items:center;border-radius:50%;width:32px;height:32px;background:#e5edf7}\n.status b.active9{background:#104fbd;color:white}\n.notice9{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n#ed-panel .reset:disabled{background:#f4f7fb;color:#506178}\n#ed-panel .language-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n.language-choices>:first-child{grid-column:1/-1}\n.launcher[data-active]{box-shadow:0 0 0 3px #21d9bd,0 0 0 5px #103971,0 5px 14px #16356055}\n@media(max-width:600px){\n.ui#ed-panel,.ui#ed-panel.left{width:100%;max-width:100%;top:auto;bottom:0;right:0;left:0;height:94vh;height:94dvh}\n#ed-panel .mast-shortcut,#ed-panel .tab svg{display:none}\n#ed-panel .mast,#ed-panel .scroll,.controls9{padding:8px;gap:5px}\n#ed-panel .tabs{margin:0 8px}\n#ed-panel .profile-card{padding:9px}\n#ed-panel .controls9 .xl9:before{display:none}\n#ed-panel .controls9 .xl9{padding:5px}\n#ed-panel .bottom{padding:6px 8px}\n}\n@media(max-height:550px){#ed-panel.ui .scroll{flex:none;overflow:visible}#ed-panel.ui{overflow-y:auto}#ed-panel .mast{position:static}}\n@media(forced-colors:active){#ed-panel .tab[aria-selected=true],#ed-panel .profile-card[aria-checked=true]{border:3px double Highlight}}\n@supports not (inset:0){.mast>*+*,.status b,.eng-flag-image,.tab svg,.xl9:before{margin-inline-end:6px}.mast h2{margin-inline-start:7px!important}}\n#ed-panel .profile-card[aria-checked=true]:after{top:7px;right:11px;left:auto;display:block}\n#ed-panel[dir=rtl] .profile-card[aria-checked=true]:after{left:11px;right:auto}\n#ed-panel .reset{width:100%;max-width:none}\n");
    
    const tabList = el('div','tabs');
    tabList.setAttribute('role','tablist');
    tabList.setAttribute('aria-labelledby',title.id);
    const scroll = el('div','scroll');
    function menuTab(id) {
      const tab = el('button','tab');
      tab.id = 'ed-tab-' + id;
      tab.type = 'button';
      tab.setAttribute('role','tab');
      const view = el('section','tab-panel');
      view.id = 'ed-view-' + id;
      view.setAttribute('role','tabpanel');
      view.setAttribute('aria-labelledby',tab.id);
      tab.setAttribute('aria-controls',view.id);
      tabList.append(tab);
      scroll.append(view);
      return {id,tab,view};
    }
    const profileTab = menuTab('profiles');
    const settingsTab = menuTab('settings');
    const navigationTab = menuTab('navigate');
    const menuTabs = [profileTab,settingsTab,navigationTab];
    const profileTitle = el('h3','section-title');
    const profileIntro = el('p','section-intro');
    const profileOptions = el('div','profile-options');
    const profileDetail = el('div','profile-detail');
    profileDetail.hidden = true;
    profileTab.view.append(profileTitle,profileIntro,profileOptions,profileDetail);
    const groups = el('div','settings-groups');
    const result = el('section','result');
    result.hidden = true;
    result.tabIndex = -1;
    const profileSettings = el('section','profile-settings');
    const profileSettingsTitle = el('h3');
    const profileSettingsList = el('ul');
    profileSettings.append(profileSettingsTitle,profileSettingsList);
    settingsTab.view.append(profileSettings,groups,result);
    const navCategory = el('select','nav-category');
    navCategory.id = 'ed-nav-category';
    const navLabel = el('label','nav-label');
    navLabel.htmlFor = navCategory.id;
    const navHint = el('p','section-intro');
    const pageNavigation = el('div','page-navigation');
    const help = el('details','keyboard-help');
    const helpSummary = el('summary');
    helpSummary.innerHTML = icon('keys');
    const helpTitle = el('span');
    helpSummary.append(helpTitle);
    const helpList = el('dl','help-list');
    help.append(helpSummary,helpList);
    navigationTab.view.append(navHint,navLabel,navCategory,pageNavigation,help);
    const bottom = el('div','bottom');
    const status = el('div','status');
    status.setAttribute('role','status');
    const reset = iconButton('reset','reset');
    const foot = el('div','foot');
    const credit = el('a','provider');
    credit.href = 'https://www.engellektuel.com';
    credit.target = '_blank';
    credit.rel = 'noopener noreferrer';
    const frame=el('span','wordmark');
    credit.dir='ltr';
    credit.append(frame);
    const brandFolder=new URL(config.brandFolder||'brand123/',script?.src||document.baseURI);
    let images9=[];
    style(shadow,`
    #ed-panel .bottom .provider{display:block;max-width:100%;width:308px;min-height:0;padding:0;line-height:0;margin:auto;text-decoration:none}
    #ed-panel .provider .wordmark{display:block;position:relative;overflow:hidden;width:100%;padding-bottom:20.7%}
    #ed-panel .provider .wordmark img{position:absolute;width:100%;height:auto;left:0;top:50%;transform:translateY(-50%);display:block;margin:0;padding:0;clip-path:none;border-radius:0;opacity:0}
    #ed-panel .provider .wordmark img.current{opacity:1}
    #ed-panel .provider:focus-visible{outline:3px solid #134aaa;outline-offset:2px}
    @media(max-width:540px),(max-height:680px){#ed-panel .bottom .provider{width:268px}}
    `);
    const slogans=[['tr','Daha Erişilebilir Bir Dijital Dünya'],['en','A More Accessible Digital World'],['de','Eine barrierefreiere digitale Welt'],['ru','Более доступный цифровой мир'],['zh-Hans','让数字世界更无障碍']];
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const names9={tr:'Slogan dillerini değiştir',en:'Rotate slogan languages',de:'Slogansprache wechseln',ru:'Менять язык слогана',zh:'轮换标语语言',fr:'Alterner les langues du slogan',ar:'تبديل لغة الشعار',fa:'تغییر زبان شعار',el:'Εναλλαγή γλώσσας σλόγκαν',az:'Şüarın dilini dəyiş',tk:'Şygaryň dilini üýtget',es:'Alternar idiomas del lema'};
    const rotation9=el('button','rotate9');
    rotation9.type='button';
    rotation9.setAttribute('role','switch');
    settingsTab.view.insertBefore(rotation9,settingsTab.view.firstChild);
    style(shadow,'.rotate9{background:white;border:1px solid #98adc5;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font:inherit;font-weight:600;color:#12345a;width:100%;min-height:48px;padding:10px 12px;margin:0 0 14px;text-align:start}.rotate9:after{content:"";flex:none;width:36px;height:22px;border-radius:16px;background:radial-gradient(circle at 11px 11px,white 8px,transparent 9px),#53677e}.rotate9[aria-checked=true]:after{background:radial-gradient(circle at 25px 11px,white 8px,transparent 9px),#104fbd}.rotate9:focus-visible{outline:3px solid #104fbd;outline-offset:2px}.provider .caption{min-height:1.3em;line-height:1.3;display:block}');
    let sloganIndex=0,sloganTimer=null,override9=null;
    const rotationKey='ed-slogan-v2';
    const motionState=()=>String(!!prefs.motion)+'/'+String(reduced.matches);
    let lastMotion=motionState();
    try{const saved9=JSON.parse(localStorage.getItem(rotationKey));if(saved9&&saved9.state===lastMotion&&typeof saved9.run==='boolean')override9=saved9.run}catch(_){}
    function rememberRotation(value){
      override9=value;
      try{if(value===null)localStorage.removeItem(rotationKey);else localStorage.setItem(rotationKey,JSON.stringify({state:motionState(),run:value}))}catch(_){}
    }
    function showCaption(i){
      sloganIndex=i;
      if(!images9.length){
        if(!panel.open)return;
        images9=slogans.map(([code,line],j)=>{
          const img=el('img');img.lang=code;img.alt='Engellektüel · '+line;
          img.src=new URL(code.split('-')[0]+'.png',brandFolder).href;
          img.addEventListener('load',()=>{if(j===sloganIndex)paintLogo(j)});
          frame.append(img);return img;
        });
      }
      if(images9[i].naturalWidth)paintLogo(i);
    }
    function paintLogo(i){
      if(images9[i].classList.contains('current'))return;
      images9.forEach((img,j)=>{img.classList.toggle('current',i===j);img.setAttribute('aria-hidden',String(i!==j))});
      frame.lang=slogans[i][0];credit.title=slogans[i][1];
      if(!prefs.motion&&!reduced.matches&&images9[i].animate)images9[i].animate([{opacity:.7},{opacity:1}],{duration:260});
    }
    function syncLogo(){if(config.credits!=='1')return;
      if(lastMotion!==motionState()){lastMotion=motionState();rememberRotation(null)}
      const run=override9===null?!prefs.motion:override9;
      rotation9.textContent=names9[lang]||names9.en;
      rotation9.setAttribute('aria-checked',String(run));
      if(!panel.open||document.hidden||!run){
        clearInterval(sloganTimer);sloganTimer=null;showCaption(0);return;
      }
      if(sloganTimer!==null)return;
      showCaption(0);
      sloganTimer=setInterval(()=>{
        showCaption((sloganIndex+1)%slogans.length);
      },2000);
    }
    rotation9.addEventListener('click',()=>{rememberRotation(rotation9.getAttribute('aria-checked')!=='true');syncLogo()});
    document.addEventListener('visibilitychange',syncLogo);
    if(reduced.addEventListener)reduced.addEventListener('change',syncLogo);else reduced.addListener(syncLogo);
    bottom.append(status,reset,foot);if(config.credits==='1')bottom.append(credit);else rotation9.remove();
    scroll.append(move9);
    const notice9=el('span','notice9');notice9.setAttribute('role','status');bottom.append(notice9);
    panel.append(mast,controls9,tabList,scroll,bottom);
    const languageSheet = el('section','language-sheet');
    languageSheet.id = 'ed-language-sheet';
    languageSheet.hidden = true;
    const languageHead = el('header','language-sheet-head');
    const languageTitle = el('h2','language-sheet-title');
    languageTitle.id = 'ed-language-title';
    languageSheet.setAttribute('aria-labelledby',languageTitle.id);
    const languageClose = iconButton('language-sheet-close','close');
    languageHead.append(languageTitle,languageClose);
    const languageBody = el('div','language-sheet-body');
    const languageHint = el('p','language-sheet-hint');
    const languageChoices = el('div','language-choices');
    languageBody.append(languageHint,languageChoices);
    languageSheet.append(languageHead,languageBody);
    panel.append(languageSheet);
    const syncLanguageFlag = typeof attachEngFlagPicker === 'function'
      ? attachEngFlagPicker(languageSelect, {getLanguage:effectiveLanguage, getLabel:() => tr('language'),
        sheet:{panel,sheet:languageSheet,title:languageTitle,hint:languageHint,closeButton:languageClose,choices:languageChoices,
          background:[mast,controls9,tabList,scroll,bottom],panelTitle:title,panelHint:shortcut,
          titleText:() => tr('languageTitle'),hintText:() => tr('languageHint'),closeText:() => tr('languageBack')}
      }) : null;
    let previousFocus = null;
    let selection = '';
    let noticeTimer;
    let reading = false;
    let speechRun = 0;
    let utterance = null;
    function count() { return Object.values(prefs).filter(Boolean).length; }
    function announce(message) {
      clearTimeout(noticeTimer);
      if (panel.open) notice9.textContent = message;
      else { toast.textContent = message; toast.hidden = false; }
      noticeTimer = setTimeout(() => { toast.hidden = true; refreshStatus(); }, 3500);
    }
    function refreshStatus() {
      syncLogo();
      const total = count();
      const active = total > 0 || colorProfile.enabled || reading;
      const description = total ? tr('active').replace('{count}', total.toLocaleString(lang))
        : reading ? tr('speaking')
        : colorProfile.enabled ? messages[lang].profiles[colorProfileIndex] + ' · ' + tr('on')
        : tr('default');
      status.replaceChildren(el('b',total?'active9':'',total.toLocaleString(lang)),el('span','',ui9[lang][7]));
      reset.disabled=!active;
      launcherStatus.textContent = description;
      launcher.toggleAttribute('data-active',active);
      if (active) launcher.setAttribute('aria-describedby',launcherStatus.id);
      else launcher.removeAttribute('aria-describedby');
    }
    function notifyChange() {
      window.dispatchEvent(new CustomEvent('erisimdugmesi:change', {detail: {preferences: {...prefs}, language: lang}}));
    }
    function changed(before) {
      apply(before);
      store();
      refresh();
      notifyChange();
    }
    function chooseProfile(index) {
      const profile = profiles[index];
      if (!profile || profile.colorFilter) return;
      const before = {...prefs};
      const turnOff = activeProfile?.index === index;
      if (activeProfile) Object.assign(prefs,activeProfile.previous);
      activeProfile = null;
      if (!turnOff) {
        const previous = {};
        for (const [id,n] of Object.entries(profile.values)) {
          previous[id] = prefs[id];
          prefs[id] = n;
        }
        activeProfile = {id:profile.id,index,previous};
      }
      changed(before);
      announce(turnOff ? tr('presetOff') : messages[lang].profiles[index]);
    }
    function toggleColorProfile(initialFilter = 0) {
      const before = {...prefs};
      if (colorProfile.enabled) {
        for (const id of colorProfile.managed) {
          if (activeProfile && id in activeProfile.previous) activeProfile.previous[id] = 0;
          else prefs[id] = 0;
        }
        prefs.colorFilter = 0;
        colorProfile = {enabled:false,managed:[]};
      } else {
        const managed = Object.keys(colorProfileAids).filter(id => !(activeProfile?.previous[id] ?? prefs[id]));
        for (const id of managed) {
          if (activeProfile && id in activeProfile.previous) activeProfile.previous[id] = colorProfileAids[id];
          else prefs[id] = colorProfileAids[id];
        }
        prefs.colorFilter = initialFilter;
        colorProfile = {enabled:true,managed};
      }
      changed(before);
      announce(messages[lang].profiles[colorProfileIndex] + ' · ' + tr(colorProfile.enabled ? 'on' : 'off'));
    }
    function cycle(id) {
      if (!Object.prototype.hasOwnProperty.call(choices,id)) return;
      const next = (prefs[id] + 1) % (maxValue(id) + 1);
      if (id === 'colorFilter' && (!colorProfile.enabled || next === 0)) toggleColorProfile(next);
      else setPreference(id,next);
    }
    function setPreference(id,next) {
      if (!Number.isInteger(next) || prefs[id] === next || next < 0 || next > maxValue(id)) return;
      const before = {...prefs};
      if (activeProfile && id in activeProfile.previous) {
        delete activeProfile.previous[id];
        if (!Object.keys(activeProfile.previous).length) activeProfile = null;
      }
      colorProfile.managed = colorProfile.managed.filter(aid => aid !== id);
      prefs[id] = next;
      changed(before);
      let note = choice(id)[0] + ' · ' + value(id);
      if ((id === 'guide' || id === 'mask') && prefs[id]) note += '. ' + tr('readHint');
      if ((id === 'magnify' || id === 'tooltip') && prefs[id]) note += '. ' + tr('bubbleHint');
      announce(note);
    }
    function clearAll() {
      rememberRotation(null);
      const before = prefs;
      prefs = defaults();
      activeProfile = null;
      colorProfile = {enabled:false,managed:[]};
      stopSpeech(false);
      result.hidden = true;
      changed(before);
      announce(tr('refreshed'));
    }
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
    if (button) button.setAttribute('aria-checked',String(index===colorProfileIndex?colorProfile.enabled:activeProfile?.index === index));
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
  button.addEventListener('click',() => index===colorProfileIndex?toggleColorProfile(1):chooseProfile(index));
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
  title.textContent=ui9[lang][0];set9();
  syncGuideUrl();
  menuGuideCaption.textContent = tr('guideLink');
  menuGuideLink.title = tr('guideLink');
  menuGuideLink.setAttribute('aria-label',tr('guideLink') + ' (' + tr('opensInNewTab') + ')');
  credit.setAttribute('aria-label',tr('poweredBy'));
  launcher.setAttribute('aria-label',tr('launch')); launcher.title = tr('launch') + ' (Alt + U)';
  launcher.setAttribute('aria-expanded',String(panel.open));
  closeButton.setAttribute('aria-label',tr('close'));
  languageSelect.setAttribute('aria-label',tr('language'));
  languageSelect.title = tr('language') + ' · ' + languages[lang];
  automaticOption.textContent = tr('automatic');
  languageSelect.value = selectedLanguage();
  if (syncLanguageFlag) syncLanguageFlag();
  profileTab.tab.textContent = ui9[lang][1];
  settingsTab.tab.textContent = ui9[lang][2];
  navigationTab.tab.textContent = navigationShortcut.textContent = tr('tabNavigate');
  menuTabs.forEach((t,i)=>t.tab.insertAdjacentHTML('afterbegin',icon(['person','contrast','lines'][i] === 'lines'?'book':['person','contrast'][i])));
  const trigger9=controls9.querySelector('.eng-flag-trigger');
  if(trigger9){let name=trigger9.querySelector('.name9');if(!name){name=el('span','name9');trigger9.insertBefore(name,trigger9.lastChild)}name.textContent=languages[lang]}
  profileTitle.hidden=profileIntro.hidden=true;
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
    const button = quickProfileButton(index);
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
    syncLogo();launcher.hidden = true;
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
  syncLogo();launcher.setAttribute('aria-expanded','false');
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
    apply(defaults());
    render();
    window.ErisimDugmesi = Object.freeze({open: openPanel, close: closePanel, reset: clearAll, cycle, setLauncherIcon, setLauncherAppearance,
      getPreferences: () => ({...prefs}), version: '1.12.5'});
    window.dispatchEvent(new Event('erisimdugmesi:ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
