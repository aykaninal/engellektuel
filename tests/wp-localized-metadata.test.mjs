import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const zip = process.env.ENG_TEST_WP_CONTENT_ZIP || fileURLToPath(new URL('../dist/indir/engellektuel-wordpress-icerik.zip', import.meta.url));
const packaged = path => JSON.parse(execFileSync('unzip', ['-p', zip, 'engellektuel-icerik/' + path]));
const catalog = name => JSON.parse(readFileSync(new URL('../site/' + name + '.json', import.meta.url), 'utf8'));

test('WordPress editions use the same public search metadata and editable hero slogan as the website', () => {
  const search = catalog('seo-locales');
  const studio = catalog('studio-locales');
  const contacts = catalog('contact-locales');
  assert.deepEqual(Object.keys(packaged('languages.json')).sort(), Object.keys(search).sort());
  for (const [code, words] of Object.entries(search)) {
    const {home, demo, contact} = packaged('content/' + code + '.json');
    assert.equal(home.searchTitle, words.homeTitle);
    assert.equal(home.searchDescription, words.homeDescription);
    assert.equal(demo.searchTitle, words.demoTitle);
    assert.equal(demo.searchDescription, words.demoDescription);
    assert.equal(contact.searchDescription, contacts[code].intro);
    const hero = home.blocks.find(([kind,, name]) => kind === 'group' && name === 'eng-studio-hero');
    const intro = hero[1].find(([kind,, name]) => kind === 'group' && name === 'eng-studio-hero-copy');
    assert.ok(intro[1].some(([kind, text]) => kind === 'heading' && text === studio[code].studioHeadline));
  }
});
