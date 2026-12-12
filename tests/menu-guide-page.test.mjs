import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {Script} from 'node:vm';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const slug = code => '/erisilebilirlik-menusu-rehberi-' + code + '.html';
const editions = ['tr', 'en', 'de', 'fr', 'ru', 'az', 'tk', 'ar', 'fa', 'el', 'zh'];
const htmlLang = code => code === 'zh' ? 'zh-Hans' : code;

function contents(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, entity => ({
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'"
  })[entity]).replace(/\s+/gu, ' ').trim();
}

function tags(html, name) {
  return Array.from(html.matchAll(new RegExp('<' + name + '\\b([^>]*)>', 'gi')), match => {
    return Object.fromEntries(Array.from(
      match[1].matchAll(/\s+([\w:-]+)=(?:"([^"]*)"|'([^']*)')/g),
      attr => [attr[1], contents(attr[2] ?? attr[3])]
    ));
  });
}

const pages = await Promise.all(editions.map(async code => {
  const path = slug(code);
  const [html, locale, home, service] = await Promise.all([
    read('dist' + path), read('src/locales/' + code + '.json'),
    read('dist/' + code + '.html'), read('dist/erisilebilirlik-' + code + '.html')
  ]);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  assert.ok(main, path + ' needs a main landmark');
  return {code, path, html, main, locale: JSON.parse(locale), home, service};
}));

test('every localized menu guide has an indexable canonical URL, reciprocal languages and mobile direction', async () => {
  const sitemap = await read('dist/sitemap.xml');
  const locations = new Set(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), match => match[1]));
  for (const {code, path, html, main} of pages) {
    const document = tags(html, 'html')[0];
    assert.equal(document.lang, htmlLang(code), path);
    assert.equal(document.dir, ['fa', 'ar'].includes(code) ? 'rtl' : 'ltr', path);
    const meta = tags(html, 'meta');
    assert.ok(meta.find(m => m.name === 'viewport')?.content.includes('width=device-width'), path);
    assert.ok(meta.find(m => m.name === 'description')?.content.trim(), path);
    assert.equal(meta.some(m => m.name === 'robots' && /\bnoindex\b/.test(m.content)), false, path);
    const headLinks = tags(html, 'link');
    const canonicals = headLinks.filter(link => link.rel === 'canonical');
    assert.equal(canonicals.length, 1, path);
    const canonical = new URL(canonicals[0].href);
    assert.equal(canonical.pathname, path);
    assert.ok(locations.has(canonical.href), canonical.href);
    for (const other of editions) {
      const alternate = headLinks.find(link => link.rel === 'alternate' && link.hreflang === htmlLang(other));
      assert.equal(alternate?.href, canonical.origin + slug(other), path + ' ↔ ' + other);
    }
    assert.equal(tags(main, 'h1').length, 1, path);
    const screenshot = tags(main, 'img').find(image => image.src === '/studio-media/engellektuel-menu-' + code + '.webp');
    assert.ok(screenshot?.alt.trim() && Number(screenshot.width) > 0 && Number(screenshot.height) > 0, path + ' menu image');
    const asset = await readFile(new URL('../dist' + screenshot.src, import.meta.url));
    assert.equal(asset.toString('ascii', 8, 12), 'WEBP', screenshot.src);
  }
});

test('guide bookmarks resolve and the guide describes each real setting and visitor profile', () => {
  for (const {code, main, locale} of pages) {
    const ids = Array.from(main.matchAll(/\sid=["']([^"']+)["']/g), match => match[1]);
    const links = tags(main, 'a');
    assert.equal(new Set(ids).size, ids.length, code + ' duplicate bookmark');
    const fragments = links.filter(link => link.href?.startsWith('#')).map(link => link.href.slice(1));
    assert.ok(fragments.length >= 3, code + ' section navigation');
    for (const fragment of fragments) assert.ok(ids.includes(fragment), code + ' #' + fragment);
    const expected = [...Object.keys(locale.toolHelp), 'autoNight'];
    assert.deepEqual(ids.filter(id => id.startsWith('guide-tool-')).sort(),
      expected.map(id => 'guide-tool-' + id).sort(), code);
    const definitions = new Map(Array.from(main.matchAll(
      /<dt\b([^>]*)>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi
    ), match => [tags('<dt' + match[1] + '>', 'dt')[0].id, {title: contents(match[2]), detail: contents(match[3])}]));
    for (const id of expected) {
      const row = definitions.get('guide-tool-' + id);
      const title = locale.choices[id]?.[0] ?? locale.copy[id];
      assert.equal(row?.title, contents(title), code + '/' + id + ' title');
      assert.ok(row.detail.includes(contents(id === 'autoNight' ? locale.copy.nightHint : locale.toolHelp[id])), code + '/' + id + ' instructions');
    }
    const disclosures = Array.from(main.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi), match => ({
      name: contents(match[1].match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1] || ''),
      body: contents(match[1])
    }));
    assert.equal(disclosures.length, 8, code + ' eight quick profiles');
    assert.ok(main.indexOf('id="guide-profiles"') < main.indexOf('id="guide-tasks"'));
    const instructions = contents(main.match(/<ol>([\s\S]*?)<\/ol>/i)?.[1] || '');
    assert.ok(contents(main).includes(contents(locale.copy.tabNavigate)), code + ' guide navigator tab');
    for (const key of ['tabProfiles','tabSettings','guideLink']) {
      assert.ok(instructions.includes(contents(locale.copy[key])), code + ' guide instructions for ' + key);
    }
    for (const [index, name] of locale.profiles.slice(0, 8).entries()) {
      assert.ok(disclosures.some(row => row.name.includes(contents(name)) && row.name.includes(contents(locale.profilePurpose[index])) &&
        row.body.includes(contents(locale.profileHelp[index]))), code + '/' + name);
    }
    assert.equal(disclosures.some(row => row.name.includes(contents(locale.choices.autoNight[0]))), false);
  }
});

test('home and service pages link to their guide and the try link opens a working localized demo destination without script', async () => {
  const demo = await read('dist/hizmetleri-dene.html');
  const demoIds = Array.from(demo.matchAll(/\sid="([^"]+)"/g), match => match[1]);
  for (const {code, path, main, home, service} of pages) {
    for (const parent of [home, service]) {
      assert.ok(tags(parent, 'a').some(link => link.href?.split('#')[0] === path), path);
    }
    const actions = tags(main, 'a').filter(link => link['data-widget-target'] === 'menu');
    assert.ok(actions.length > 0, path + ' menu action');
    for (const action of actions) {
      assert.equal(action['aria-haspopup'], 'dialog', path);
      const target = new URL(action.href, 'https://example.org');
      assert.equal(target.origin, 'https://example.org');
      assert.equal(target.pathname, '/hizmetleri-dene.html');
      assert.equal(target.searchParams.get('lang'), code);
      assert.equal(target.searchParams.get('view'), 'menu');
      assert.ok(demoIds.includes(target.hash.slice(1)), path + ' demo bookmark');
    }
  }
});

test('an installed menu links to the canonical guide in the visitor’s chosen menu language', async () => {
  const widget = await read('dist/erisim-dugmesi.js');
  const expression = widget.match(/menuGuideLink\.href = (.*?);/)?.[1];
  assert.ok(expression, 'the distributed widget assigns the guide destination');
  assert.match(widget,/mastTools\.append\(shortcut,menuGuideLink\)/);
  assert.equal((widget.match(/el\('a','menu-guide-link'\)/g) || []).length,1);
  assert.doesNotMatch(widget,/menuGuideLink\.hidden\s*=/);
  const guideHref = new Script(expression);
  for (const {code} of pages) {
    const href = guideHref.runInNewContext({lang: code});
    assert.equal(href, 'https://engellektuel.com/?eng_guide=' + code);
  }
});
