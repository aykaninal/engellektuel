import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import worker from '../dist/server/index.js';

const home = await readFile(new URL('../dist/tr.html', import.meta.url), 'utf8');
const origin = new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin;
// Preview retains the source templates during the staged migration. Production redirects are
// covered separately, including old sitemap discovery and the native destination of each edition.
const preview = 'https://preview.example.org';
const visit = (path, init) => {
  const url = new URL(path, origin);
  return worker.fetch(new Request(new URL(url.pathname + url.search, preview), init), {});
};
const visitPublished = (path, init) => worker.fetch(new Request(new URL(path, origin), init), {});

test('robots points to the served XML sitemap of canonical public pages', async () => {
  const robots = await visitPublished('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(robots.headers.get('content-type'), /^text\/plain/);
  const rules = await robots.text();
  assert.ok(rules.includes('Sitemap: ' + origin + '/sitemap.xml'));
  assert.doesNotMatch(rules, /^Disallow:\s*\/\s*$/m);

  const response = await visitPublished('/sitemap.xml');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^application\/xml/);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const paths = urls.map(url => new URL(url).pathname);
  assert.equal(new Set(urls).size, urls.length);
  for (const path of ['/', '/hizmetleri-dene.html', '/uye-baglantisi.html', '/iletisim.html', '/cerez-tarayici-en.html', '/erisilebilirlik-tarayici-tr.html']) {
    assert.ok(paths.includes(path), path);
  }
  for (const url of urls) {
    assert.equal(new URL(url).origin, origin);
    assert.doesNotMatch(url, /[?#]|\/panel|\/central-ui\/|\/index\.html$/);
    const page = await visit(url);
    assert.equal(page.status, 200, url);
    assert.equal(page.headers.has('X-Robots-Tag'), false, url);
    assert.ok((await page.text()).includes('<link rel="canonical" href="' + url + '"'), url);
  }
  const head = await visitPublished('/sitemap.xml', {method:'HEAD'});
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  const cached = await visitPublished('/sitemap.xml', {headers:{'If-None-Match': head.headers.get('etag')}});
  assert.equal(cached.status, 304);
});

test('language negotiation keeps the root canonical and routes private reports out of search', async () => {
  const response = await visit('/', {headers:{'Accept-Language':'fr'}});
  const page = await response.text();
  assert.equal(response.headers.get('content-language'), 'fr');
  assert.match(response.headers.get('vary'), /Accept-Language/i);
  assert.ok(page.includes('<link rel="canonical" href="' + origin + '/"'));
  assert.ok(page.includes('<meta property="og:url" content="' + origin + '/"'));
  assert.ok(page.includes('hreflang="fr" href="' + origin + '/fr.html"'));
  const explicit = await visit('/fr.html', {headers:{'If-None-Match':response.headers.get('etag')}});
  assert.equal(explicit.status, 200);
  assert.ok((await explicit.text()).includes('<link rel="canonical" href="' + origin + '/fr.html"'));
  for (const path of ['/panel', '/central-ui/panel.html', '/cerez-tarayici-tr.html?site=example.org', '/erisilebilirlik-tarayici-en.html?site=example.org', '/structural-frame.html', '/logo-secimi.html']) {
    const privatePage = await visit(path, {method:'HEAD'});
    assert.equal(privatePage.status, 200, path);
    assert.equal(privatePage.headers.get('X-Robots-Tag'), 'noindex', path);
  }
});

test('each demo language has a crawlable edition and legacy demo links keep the selected controls', async () => {
  const metadata = JSON.parse(await readFile(new URL('../site/seo-locales.json', import.meta.url), 'utf8'));
  for (const [code, labels] of Object.entries(metadata)) {
    const path = '/hizmetleri-dene-' + code + '.html';
    const page = await visit(path, {headers: {'Accept-Language': code === 'tr' ? 'fr' : 'tr'}});
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.ok(html.includes('<html lang="' + (code === 'zh' ? 'zh-Hans' : code) + '"'), path);
    assert.ok(html.includes('<link rel="canonical" href="' + origin + path + '"'), path);
    assert.ok(html.includes('<title>' + labels.demoTitle + ' · Engellektuel</title>'), path);
    assert.equal([...html.matchAll(/rel="alternate" hreflang=/g)].length, 12);
    const old = await visit('/hizmetleri-dene.html?lang=' + code + '&mode=cookies&view=settings');
    assert.equal(old.status, 308);
    assert.equal(old.headers.get('location'), path + '?mode=cookies&view=settings');
  }
});

test('member guide publishes reachable chapters and technical examples in every supported language', async () => {
  const codes = Object.keys(JSON.parse(await readFile(new URL('../site/seo-locales.json', import.meta.url), 'utf8')));
  for (const code of codes) {
    const path = '/uye-baglantisi-' + code + '.html';
    const page = await visit(path);
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.ok(html.includes('<html lang="' + (code === 'zh' ? 'zh-Hans' : code) + '" dir="' + (['ar','fa'].includes(code) ? 'rtl' : 'ltr') + '">'));
    assert.ok(html.includes('<link rel="canonical" href="' + origin + path + '"'));
    const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(new Set(alternates), new Set([...codes.map(c => c === 'zh' ? 'zh-Hans' : c), 'x-default']));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.ok(html.includes('id="php"') && html.includes('id="protocol"'));
    assert.equal((html.match(/<section(?: lang="[^"]+")?(?: dir="rtl")? id="(?:[a-z]{2})"/g) || []).length, 1);
    assert.ok(html.includes('ENGELLEKTUEL_MEMBER_SECRET') && html.includes('data-member-endpoint'));
  }
});
