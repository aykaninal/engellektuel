const palette = { iris: '#4b41bd', teal: '#16665e', ink: '#25324e', berry: '#913859' };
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
const profiles = [
  {id:'reading', icon:'book', values:{font:1,line:1,reader:1,tooltip:1,motion:1}},
  {id:'low-vision', icon:'lens', values:{size:2,contrast:2,cursor:1}},
  {id:'focus', icon:'focus', values:{motion:1,mask:1,mute:1}},
  {id:'high-visibility', icon:'contrast', values:{contrast:1,headingHighlight:1,links:1}},
  {id:'reduced-motion', icon:'motion', values:{motion:1}, legacyControls:['images','saturation']},
  {id:'keyboard', icon:'keys', values:{focus:1,links:1}, navigate:true, legacyControls:['reader']},
  {id:'motor', icon:'targets', values:{targets:1,cursor:1,focus:1}},
  {id:'dyslexia', icon:'font', values:{font:1,spacing:2,line:1}, legacyControls:['align']},
  {id:'color-filter', icon:'contrast', values:{links:1,focus:1}, colorFilter:true}
];

// Unmatched older combinations continue to work as individual settings.
const legacyProfileIds = [null,'reduced-motion','low-vision','reading','keyboard','dyslexia',null,'motor','focus',null];
const colorProfileIndex = profiles.findIndex(profile => profile.colorFilter);
const colorProfileAids = profiles[colorProfileIndex].values;

const languages = {
  tr: 'Türkçe', en: 'English', ru: 'Русский', de: 'Deutsch', fr: 'Français', el: 'Ελληνικά',
  az: 'Azərbaycanca', tk: 'Türkmençe', ar: 'العربية', fa: 'فارسی', zh: '简体中文'
};
const messages = /* @locales */;
const choices = messages.en.choices;
function supportedLanguage(tag) {
  if (typeof tag !== 'string') return '';
  const primary = tag.trim().toLowerCase().split(/[-_]/, 1)[0];
  return Object.prototype.hasOwnProperty.call(messages, primary) ? primary : '';
}
