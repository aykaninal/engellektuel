import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
const english = JSON.parse(read('locales/en.json'));
const catalog = read('catalog.js').replace('/* @locales */', () => JSON.stringify({en: english}));
const effects = read('effects.js');

function page() {
  const attrs = new Map();
  const css = new Map();
  const prefs = Object.fromEntries(Object.keys(english.choices).map(key => [key, 0]));
  const context = vm.createContext({
    prefs, innerHeight: 720, innerWidth: 960, guide: {}, mask: {}, panel: {open: false},
    root: {
      setAttribute: (key, val) => attrs.set(key, val),
      hasAttribute: key => attrs.has(key),
      removeAttribute: key => attrs.delete(key),
      style: {setProperty: (key, val) => css.set(key, val), removeProperty: key => css.delete(key)}
    },
    window: {matchMedia: () => ({matches: true}), addEventListener() {}},
    document: {addEventListener() {}}, MutationObserver: class { observe() {} }
  });
  vm.runInContext(catalog + '\n' + effects, context);
  function change(settings) {
    const previous = {...prefs};
    Object.assign(prefs, settings);
    context.apply(previous);
  }
  return {change, css, attrs};
}

test('a background on its own supplies legible text and independent explicit colors survive night mode', () => {
  const {change, css} = page();
  const colors = ['#172138', '#ffffff', '#204da0', '#713c93', '#126358', '#fff1cb'];
  colors.forEach((color, index) => {
    change({backgroundColor: index + 1});
    assert.equal(css.get('--ed-page-bg'), color);
    const light = color === '#ffffff' || color === '#fff1cb';
    assert.equal(css.get('--ed-page-ink'), light ? '#172138' : '#ffffff');
  });
  change({autoNight: 1, textColor: 3, headingColor: 4});
  assert.equal(css.get('--ed-page-ink'), '#204da0');
  assert.equal(css.get('--ed-page-heading'), '#713c93');
  change({backgroundColor: 0});
  assert.equal(css.has('--ed-page-bg'), false);
  assert.equal(css.get('--ed-page-ink'), '#204da0');
  change({textColor: 0});
  assert.equal(css.has('--ed-page-ink'), false);
  assert.equal(css.get('--ed-page-heading'), '#713c93');
  change({headingColor: 0});
  assert.equal(css.has('--ed-page-heading'), false);
  assert.ok(css.get('--ed-fg'));
});

test('existing large dark cursor, new white cursor and both page highlights remain independently reversible', () => {
  const {change, attrs} = page();
  change({cursor: 1, headingHighlight: 1, hoverHighlight: 1});
  assert.equal(attrs.get('data-ed-cursor'), '1');
  assert.equal(attrs.get('data-ed-headingHighlight'), '1');
  assert.equal(attrs.get('data-ed-hoverHighlight'), '1');
  change({cursor: 2, headingHighlight: 0});
  assert.equal(attrs.get('data-ed-cursor'), '2');
  assert.equal(attrs.has('data-ed-headingHighlight'), false);
  assert.equal(attrs.get('data-ed-hoverHighlight'), '1');
  change({cursor: 0, hoverHighlight: 0});
  assert.equal(attrs.has('data-ed-hoverHighlight'), false);
  assert.equal(attrs.has('data-ed-cursor'), false);
});
