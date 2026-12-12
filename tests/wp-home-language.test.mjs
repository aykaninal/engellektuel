import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const resolver = readFileSync(new URL('../wordpress-content/home-language.js', import.meta.url), 'utf8');

function neutralHome(current, manual, browser) {
  let destination;
  const location = {href:'https://site.test/wordpress/?eng_auto=1#intro', hash:'#intro', replace(url) { destination = url; }};
  const prefs = {preferredLanguage:() => manual, browserLanguage:fallback => browser || fallback};
  const editions = {fr:'/wordpress/fr/?eng_lang=fr', de:'/wordpress/de/?eng_lang=de', tr:'/wordpress/?eng_lang=tr'};
  runInNewContext(resolver, {document:{documentElement:{lang:current}}, window:{EngellektuelSitePrefs:prefs, engellektuelEditionURLs:editions}, location, URL});
  return destination;
}

test('a neutral WordPress home follows the current tab choice and keeps its anchor', () => {
  assert.equal(neutralHome('fr', 'de', 'fr'), 'https://site.test/wordpress/de/?eng_lang=de#intro');
  assert.equal(neutralHome('fr', '', 'fr'), undefined);
  assert.equal(neutralHome('fr', '', ''), undefined);
  assert.equal(neutralHome('fr', 'en', 'fr'), undefined);
});
