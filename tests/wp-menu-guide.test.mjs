import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const zip = process.env.ENG_TEST_WP_CONTENT_ZIP || fileURLToPath(new URL('../dist/indir/engellektuel-wordpress-icerik.zip', import.meta.url));
const archive = path => execFileSync('unzip', ['-p', zip, 'engellektuel-icerik/' + path]);
const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('the native guide ships with localized editable instructions and working section targets in every edition', () => {
  for (const code of Object.keys(JSON.parse(archive('languages.json')))) {
    const catalog = JSON.parse(archive('content/' + code + '.json'));
    const words = JSON.parse(source('site/menu-guide/' + code + '.json'));
    const widget = JSON.parse(source('src/locales/' + code + '.json'));
    const guide = catalog.menuGuide;
    assert.equal(guide.title, words.title);
    assert.ok(catalog.accessibility.blocks.some(([kind,, target]) => kind === 'button' && target === 'page:menuGuide'));
    assert.ok(guide.blocks.some(([kind,, target]) => kind === 'button' && target === 'page:accessibility'));
    assert.ok(guide.blocks.some(([kind, body]) => kind === 'paragraph' && body === words.intro));
    const steps = guide.blocks.find(([kind]) => kind === 'steps')[1];
    assert.ok(steps.some(text => text.includes('Alt + U') && text.includes(widget.copy.guideLink)),
      code + ' instructions place the guide beside the shortcut');
    const headings = guide.blocks.filter(([kind]) => kind === 'heading');
    const index = guide.blocks.find(([kind]) => kind === 'guide-index')[1];
    for (const [anchor, label] of index) {
      assert.ok(headings.some(([, name, level, id]) => id === anchor && name === label && level === 2));
    }
    for (const question of words.questions) assert.ok(headings.some(([, title]) => title === question));
    const from = guide.blocks.findIndex(row => row[3] === 'guide-profiles');
    const to = guide.blocks.findIndex(row => row[3] === 'guide-tasks');
    assert.ok(from < to, code);
    assert.deepEqual(guide.blocks.slice(from, to).filter(([kind,,level]) => kind === 'heading' && level === 3)
      .map(([, title]) => title), widget.profiles.slice(0, 8));
    assert.ok(headings.some(([, , level, id]) => level === 4 && id === 'guide-tool-autoNight'));
    for (const [key, help] of Object.entries(widget.toolHelp)) {
      assert.ok(headings.some(([, , level, id]) => level === 4 && id === 'guide-tool-' + key), code + '/' + key);
      assert.ok(guide.blocks.some(([kind, text]) => kind === 'paragraph' && text === help));
    }
    const [, lang, alt] = guide.blocks.find(([kind]) => kind === 'menu-screen');
    assert.equal(lang, code);
    assert.ok(alt);
    assert.equal(archive('images/engellektuel-menu-' + code + '.webp').toString('ascii', 8, 12), 'WEBP');
  }
});

test('the WordPress guide opens an installed menu and preserves the demo link as fallback', () => {
  let onClick, opened = 0, prevented = 0;
  const window = {};
  const link = {addEventListener(type, fn) { if (type === 'click') onClick = fn; }};
  const document = {querySelector: () => link};
  vm.runInNewContext(source('wordpress-content/guide-menu.js'), {window, document});
  const event = {button:0, preventDefault() { prevented++; }};
  onClick(event);
  window.ErisimDugmesi = {open() { opened++; }};
  onClick({...event, ctrlKey:true});
  onClick(event);
  assert.equal(opened, 1);
  assert.equal(prevented, 1);
});
