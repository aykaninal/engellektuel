import assert from 'node:assert/strict';
import {test} from 'node:test';
import {legacyPage, wordpressDestination, brandedRedirect} from '../visitor-routing.mjs';
import {readFileSync} from 'node:fs';

const published = 'https://erisim-dugmesi-aykan.aykaninal.chatgpt.site';
const brand = 'https://www.engellektuel.com';
const rq = (path, options) => new Request(new URL(path, published), options);
const codes = Object.keys(JSON.parse(readFileSync(new URL('../../site/seo-locales.json', import.meta.url))));
function dest(req, ready) {
  return wordpressDestination(req,legacyPage(req),ready);
}

test('all legacy guide editions land on the native guide, preserving the browser fragment across the redirect', () => {
  for (const lang of codes) {
    const req = rq('/erisilebilirlik-menusu-rehberi-' + lang + '.html#guide-profiles');
    const target = dest(req,true);
    assert.equal(target.href,brand + '/?eng_guide=' + lang);
    assert.equal(target.hash,''); // An unspecified Location fragment inherits the initiating link's fragment.
    assert.equal(dest(req,false).pathname,'/engellektuel-' + lang + '/erisilebilirlik-menusu-rehberi/');
    for (const [stem,slug] of Object.entries({'uye-baglantisi':'uye-rehberi','hizmetleri-dene':'deneme','cerez-izinleri':'cerez-izinleri'})) {
      const legacy = rq('/' + stem + '-' + lang + '.html');
      assert.equal(dest(legacy,false).pathname,'/engellektuel-' + lang + '/' + slug + '/');
      assert.equal(dest(legacy,true).searchParams.get('lang'),lang);
    }
  }
});

test('technical endpoints, embedded previews, package consumers and authenticated legacy sessions keep their existing route', () => {
  for (const path of ['/api/central/session','/signin-with-chatgpt','/embed/abc.js','/wp-admin/',
    '/robots.txt','/sitemap.xml','/central-ui/panel.js','/structural-frame.html','/erisim-dugmesi.js','/indir/bogus.zip']) {
    assert.equal(legacyPage(rq(path)),null,path);
  }
  assert.equal(legacyPage(rq('/indir/engellektuel-wordpress.zip',{headers:{Accept:'*/*'}})),null);
  assert.equal(legacyPage(rq('/ornek',{headers:{'sec-fetch-dest':'iframe'}})),null);
  assert.equal(legacyPage(rq('/panel',{headers:{'oai-authenticated-user-id':'existing-owner'}})),null);
  assert.equal(legacyPage(rq('/panel',{method:'POST'})),null);
  assert.equal(legacyPage(new Request(brand + '/?eng_guide=tr')),null);
});

test('scanners, account setup and downloads keep only documented inputs on the secure public host', () => {
  for (const [stem,kind] of Object.entries({'erisilebilirlik-tarayici':'access','cerez-tarayici':'cookies'})) {
    const source = rq('/' + stem + '-tr.html?site=example.org&start=1&handoff=123&return_to=https://example.org');
    assert.equal(dest(source,false),null);
    const target = dest(source,true);
    assert.equal(target.origin,brand);
    assert.deepEqual(Object.fromEntries(target.searchParams),{eng_scan:kind,lang:'tr',site:'example.org',start:'1'});
  }
  const req = rq('/panel?account=register&service=both&origin=https%3A%2F%2Fexample.org&lang=de&token=secret');
  assert.deepEqual(Object.fromEntries(dest(req,false).searchParams),{engellektuel_account:'1',lang:'de',account:'register',origin:'https://example.org',service:'both'});
  const zip = rq('/indir/engellektuel-web.zip',{headers:{'sec-fetch-mode':'navigate'}});
  assert.equal(dest(zip,false),null);
  assert.equal(dest(zip,true).href,brand + '/?eng_download=web');
});

test('production root moves to the language-negotiated WordPress home while other hosts retain their own pages', async () => {
  const response = await brandedRedirect(rq('/',{headers:{'accept-language':'de'}}));
  assert.equal(response.status,302);
  assert.equal(response.headers.get('Location'),brand + '/');
  assert.equal(await brandedRedirect(new Request('https://staging.example.org/')),null);
  assert.equal(dest(rq('/?lang=fr'),false).href,brand + '/?eng_lang=fr');
});

test('every URL in the legacy migration sitemap has an owned WordPress destination', () => {
  const sitemap = readFileSync(new URL('../../dist/sitemap.xml',import.meta.url),'utf8');
  const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.ok(entries.length >= codes.length * 7);
  for (const url of entries) {
    const request = new Request(url);
    const page = legacyPage(request);
    assert.ok(page,url);
    assert.equal(wordpressDestination(request,page,true).origin,brand,url);
  }
});
