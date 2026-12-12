import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import worker from '../dist/server/index.js';

const origin = 'https://example.org';
const keys = ['home', 'accessibility', 'cookies', 'standards', 'demo', 'contact'];
const routes = ['erisilebilirlik', 'cerez-izinleri', 'kurulum', 'erisilebilirlik-tarayici',
  'cerez-tarayici', 'cerez-yonetimi-rehberi', 'erisilebilirlik-menusu-rehberi'];
const social = ['https://tr.linkedin.com/in/aykaninal', 'https://www.instagram.com/aykaninal/',
  'https://www.youtube.com/@aykaninal', 'https://x.com/aykaninal', 'https://wa.me/905336803285'];
const translations = JSON.parse(await readFile(new URL('../site/nav-locales.json', import.meta.url), 'utf8'));

function clean(text) {
  return text.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').trim();
}
function attr(markup, key) {
  return clean(new RegExp('\\s' + key + '="([^"]*)"', 'i').exec(markup)?.[1] ?? '');
}
function links(markup) {
  return Array.from(markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi), match => ({
    key: attr(match[1], 'data-nav-page'), href: attr(match[1], 'href'), label: clean(match[2]),
    name: attr(match[1], 'aria-label') || clean(match[2]) || attr(match[1], 'title'),
    current: attr(match[1], 'aria-current')
  }));
}
function primary(area) {
  const nav = Array.from(area.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/gi))
    .filter(match => attr(match[1], 'data-site-nav') === 'primary');
  assert.equal(nav.length, 1, 'exactly one primary menu within the landmark');
  return links(nav[0][2]);
}

async function visit(path, headers = {}) {
  const response = await worker.fetch(new Request(new URL(path, origin), {headers}), {});
  assert.equal(response.status, 200, path);
  return response.text();
}

function checkPage(html, pathname, code, offline = false) {
  const header = Array.from(html.matchAll(/<header\b[^>]*>([\s\S]*?)<\/header>/gi))
    .find(match => match[1].includes('data-site-nav="primary"'));
  const footer = Array.from(html.matchAll(/<footer\b[^>]*>([\s\S]*?)<\/footer>/gi))
    .find(match => match[1].includes('data-site-nav="primary"'));
  assert.ok(header, pathname + ' header');
  assert.ok(footer, pathname + ' footer');
  const top = primary(header[1]), bottom = primary(footer[1]);
  const nav = translations[code];
  const navName = landmark => attr(/<nav\b([^>]*\bdata-site-nav="primary"[^>]*)>/i.exec(landmark)[1], 'aria-label');
  assert.equal(navName(footer[1]), nav.footerNav, pathname + ' localized footer landmark');
  assert.notEqual(navName(header[1]), navName(footer[1]), pathname + ' distinct landmark names');
  const localContact = code === 'tr' ? '/iletisim.html' : '/iletisim-' + code + '.html';
  const home = '/' + code + '.html';
  const expected = offline ? ['/?eng_lang=' + code, '/engellektuel-' + code + '/erisilebilirlik/',
    '/engellektuel-' + code + '/cerez-izinleri/', '/?eng_lang=' + code + '#standartlar',
    '/engellektuel-' + code + '/deneme/', '/engellektuel-' + code + '/iletisim/'] : [home, '/erisilebilirlik-' + code + '.html', '/cerez-izinleri-' + code + '.html',
    home + '#standartlar', '/hizmetleri-dene.html?lang=' + code, localContact];
  assert.deepEqual(top.map(link => link.key), keys, pathname);
  assert.deepEqual(bottom, top, pathname + ' primary menus differ');
  if (code === 'tr') assert.match(top[0].label, /^ana\s?sayfa$/iu);
  if (code === 'en') assert.match(top[0].label, /^home$/iu);
  assert.deepEqual(top.map(link => link.label),
    [nav.navHome, nav.navAccessibility, nav.navCookies, nav.navStandards, nav.navDemo, nav.navContact], pathname);
  for (let i = 0; i < keys.length; i++) {
    const url = new URL(top[i].href, new URL(pathname, origin));
    // The negotiated entry may use a fragment link to its own localized home.
    const target = pathname === '/' && url.pathname === '/' && url.hash === '#standartlar'
      ? home + url.hash : url.pathname + url.search + url.hash;
    assert.equal(target, expected[i], pathname + '/' + keys[i]);
  }
  const footerLinks = links(footer[1]);
  if (pathname === home || pathname === '/') {
    const removed = ['/kurulum-' + code + '.html', '/panel', '/engellektuel-logo.png'];
    for (const link of footerLinks) {
      assert.ok(!removed.includes(new URL(link.href, origin).pathname), pathname + ' unexpected footer action: ' + link.href);
    }
  }
  const channels = footerLinks.filter(link => social.includes(link.href));
  assert.deepEqual(channels.map(link => link.href).sort(), [...social].sort(), pathname + ' contact channels');
  for (const channel of channels) assert.ok(channel.name, pathname + ' unnamed channel ' + channel.href);
  const whatsapp = channels.find(link => link.href.startsWith('https://wa.me/'));
  assert.equal(whatsapp.label, 'WhatsApp', pathname + ' visible contact label');
  assert.equal(whatsapp.name, nav.socialWhatsapp, pathname + ' localized accessible contact action');
  return top;
}

test('each localized public page offers matching navigation, four social channels and WhatsApp', async () => {
  for (const code of Object.keys(translations)) {
    const home = '/' + code + '.html';
    const contact = code === 'tr' ? '/iletisim.html' : '/iletisim-' + code + '.html';
    for (const pathname of [home, ...routes.map(slug => '/' + slug + '-' + code + '.html'), contact]) {
      const html = await visit(pathname);
      const nav = checkPage(html, pathname, code);
      if (pathname === home) {
        assert.equal(nav[0].current, 'page', code);
        assert.match(html, /\sid="standartlar"/, code + ' standards anchor');
      }
    }
    const negotiated = await visit('/', {'Accept-Language': code});
    checkPage(negotiated, '/', code);
  }
});


test('member guide chapters remain local while each downloadable copy takes visitors to the public website', async () => {
  const path = '/uye-baglantisi.html';
  const hosted = await visit(path);
  checkPage(hosted, path, 'tr');
  const canonical = hosted.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical);
  const publicHost = 'https://www.engellektuel.com';
  for (const [name, entry] of [
    ['engellektuel-web.zip', 'uye-baglantisi.html'],
    ['engellektuel-wordpress.zip', 'erisim-dugmesi/uye-baglantisi.html'],
    ['engellektuel-izin-paneli.zip', 'uye-baglantisi.html']
  ]) {
    const file = fileURLToPath(new URL('../dist/indir/' + name, import.meta.url));
    const html = execFileSync('unzip', ['-p', file, entry], {encoding:'utf8'});
    const top = checkPage(html, path, 'tr', true);
    assert.ok(links(html).every(link => !link.href.includes('chatgpt.site')), 'no legacy public link in offline guide');
    for (const link of top) assert.equal(new URL(link.href).origin, publicHost);
    const chapterLinks = links(html).filter(link => ['#tr', '#en', '#fr', '#el'].includes(link.href));
    assert.deepEqual(new Set(chapterLinks.map(link => link.href)), new Set(['#tr', '#en', '#fr', '#el']));
    for (const {href} of chapterLinks) assert.ok(html.includes('id="' + href.slice(1) + '"'));
  }
});

test('demo and account pages ship working Turkish navigation in their initial HTML', async () => {
  for (const path of ['/hizmetleri-dene.html', '/panel?lang=tr']) {
    const html = await visit(path);
    checkPage(html, path, 'tr');
    if (path.startsWith('/hizmetleri-dene')) {
      assert.match(html, /data-nav-page="demo"[^>]+aria-current="page"|aria-current="page"[^>]+data-nav-page="demo"/);
    }
  }
});
