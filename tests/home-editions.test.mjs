import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const editions = ['tr', 'en', 'de', 'fr', 'ru', 'az', 'tk', 'ar', 'fa', 'el', 'zh'];

test('each published home links to its contact page and keeps the founder profile there', async () => {
  for (const lang of editions) {
    const contact = lang === 'tr' ? 'iletisim.html' : 'iletisim-' + lang + '.html';
    const get = name => readFile(new URL('../dist/' + name, import.meta.url), 'utf8');
    const [home, contactPage] = await Promise.all([get(lang + '.html'), get(contact)]);
    assert.doesNotMatch(home, /Aykan İnal|aykan-inal\.webp|edition-founder/i, lang);
    assert.ok(home.includes('href="/' + contact + '"'), lang);
    assert.match(contactPage, /Aykan İnal/u, lang);
    assert.match(contactPage, /aykan-inal\.webp/u, lang);
  }
});

test('the initial response selects a supported browser language including regional preferences', async () => {
  const { homeLanguage } = await import('../central/site-language.mjs');
  const pick = (accepted, search = '', cookie = '') => homeLanguage(new Request('https://example.org/' + search,
    { headers: { 'Accept-Language': accepted, Cookie: cookie } }));
  assert.equal(pick('hu-HU, de;q=0.5, fr-CA;q=0.8'), 'fr');
  assert.equal(pick('ar-EG;q=0.9,en-US;q=0.9'), 'ar');
  assert.equal(pick('ru-RU,el;q=0', '?lang=fr-CA'), 'fr');
  assert.equal(pick('ru-RU,el;q=0', '?lang=xx'), 'ru');
  assert.equal(pick('ja,de;q=0,*;q=0.5'), 'tr');
  const saved = 'engellektuel_preferences_v1=language; engellektuel_site_language=el';
  assert.equal(pick('ru', '', saved), 'el');
  assert.equal(pick('ru', '?lang=tr', saved), 'tr');
  assert.equal(pick('ru', '', 'engellektuel_site_language=tr'), 'ru');
});

test('the first homepage section offers labelled scan types and a single native submit action', async () => {
  for (const lang of editions) {
    const home = await readFile(new URL('../dist/' + lang + '.html', import.meta.url), 'utf8');
    const start = home.slice(home.indexOf('<main'));
    assert.ok(start.indexOf('id="site-tarama"') < start.indexOf('class="edition-hero'), lang);
    assert.match(start, /<h1 id="site-tarama-title">[^<]+<\/h1>/);
    const scanner = start.match(/<form class="eng-scan-entry"[^>]*>[\s\S]*?<\/form>/)?.[0];
    assert.ok(scanner, lang);
    assert.match(scanner, /method="get" action="\/tarama"/);
    assert.match(scanner, /name="site"/);
    assert.match(scanner, /<label for="eng-home-address">[^<]+<\/label>/);
    assert.match(scanner, /<legend>[^<]+<\/legend>/);
    assert.match(scanner, /name="kind" value="accessibility"[^>]+ checked>/);
    assert.match(scanner, /name="kind" value="cookies"[^>]+>/);
    assert.equal((scanner.match(/type="submit"/g) || []).length, 1);
    for (const label of ['eng-scan-cta-access', 'eng-scan-cta-cookie']) {
      assert.match(scanner, new RegExp('<span class="' + label + '">[^<{}]+</span>'), lang);
    }
    assert.match(scanner, /class="eng-scan-cookie-note"/);
    assert.match(scanner, /data-empty="[^"{}]+"/);
    assert.match(scanner, /id="eng-home-invalid" class="eng-scan-error" aria-live="polite"/);
    assert.match(home, /src="[^"]*home-scanners\.js/);
    assert.ok(scanner.includes('name="lang" value="' + lang + '"'), lang);
    assert.match(scanner, /name="start" value="1"/);
  }
});

test('scanner handoff only redirects to an internal localized scanner, retaining the selected type', async () => {
  const {homeScanRoute} = await import('../central/home-scan-route.mjs');
  const run = (fields, method = 'GET') => homeScanRoute(new Request(
    'https://engellektuel.example/tarama?' + new URLSearchParams(fields), {method}
  ));
  for (const [kind, slug] of [['accessibility', 'erisilebilirlik-tarayici'], ['cookies', 'cerez-tarayici']]) {
    const response = run({kind, lang:'fr', site:' HTTPS://BÜCHER.de/ ', start:'1'});
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('location'), '/' + slug + '-fr.html?site=xn--bcher-kva.de&start=1');
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  assert.equal(run({kind:'accessibility', site:'example.org'}).headers.get('location'), '/erisilebilirlik-tarayici-tr.html?site=example.org');
  assert.equal(run({kind:'https://foreign.example', site:'example.org', lang:'de'}).headers.get('location'), '/de.html#site-tarama');
  for (const site of ['http://sensitive.example/private?key=abc','127.0.0.1', '//foreign.example', '']) {
    assert.equal(run({kind:'cookies', site, lang:'el'}).headers.get('location'), '/el.html#eng-home-invalid');
  }
  assert.equal(run({}, 'POST').status, 405);
});

test('each homepage pairs the menu image with six links to the local reference sections', async () => {
  const dist = new URL('../dist/', import.meta.url);
  for (const lang of editions) {
    const home = await readFile(new URL(lang + '.html', dist), 'utf8');
    const hero = home.match(/<section class="edition-hero frame"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(hero, lang);
    const image = hero.match(/<img\b[^>]*class="eng-ref-picture"[^>]*>/)?.[0];
    assert.ok(image, lang);
    const src = image.match(/\bsrc="(\/studio-media\/[^"]+)"/)?.[1];
    assert.ok(src, lang);
    assert.doesNotMatch(src, /atelier/, lang);
    assert.match(image, /\balt="[^"{}]+"/);
    const asset = await readFile(new URL(src.slice(1), dist));
    assert.equal(asset.toString('ascii', 8, 12), 'WEBP', src);
    for (const [slug, anchors] of [
      ['erisilebilirlik', ['wcag', 'aria', 'en']],
      ['cerez-izinleri', ['kvkk', 'gdpr', 'lgpd']],
    ]) {
      const page = slug + '-' + lang + '.html';
      const detail = await readFile(new URL(page, dist), 'utf8');
      for (const id of anchors) {
        assert.ok(hero.includes('href="/' + page + '#' + id + '"'), lang + '/' + id);
        assert.ok(detail.includes('id="' + id + '"'), page + '#' + id);
      }
    }
  }
});
