import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {after, test} from 'node:test';
import {Miniflare} from 'miniflare';

const paths = ['access-scan.mjs','cookie-scan.mjs','notice-check.mjs'];
const modules = await Promise.all(paths.map(async path => ({
  type:'ESModule', path, contents:await readFile(new URL('../central/' + path,import.meta.url),'utf8'),
})));
const worker = new Miniflare({
  modules:[{type:'ESModule', path:'index.mjs', contents:`
    import {scanAccessibilitySite} from './access-scan.mjs';
    export default {async fetch(request) {
      const html = await request.text();
      const fetchPage = () => new Response(html,{headers:{'Content-Type':'text/html'}});
      return Response.json(await scanAccessibilitySite('store.company.com',{fetchPage}));
    }};`}, ...modules],
  compatibilityDate:'2025-10-01', outboundService:() => new Response(null,{status:503}),
});
after(() => worker.dispose());

async function scan(contents) {
  const html = '<!doctype html><html lang="en"><head><title>Shop</title></head><body>' + contents + '</body></html>';
  const response = await worker.dispatchFetch('https://fixture.example.org/',{method:'POST',body:html});
  const report = await response.json();
  assert.equal(report.status,'ok');
  assert.ok(Number.isFinite(Date.parse(report.checkedAt)));
  assert.equal(report.checks.length,10);
  return {...report, byId:Object.fromEntries(report.checks.map(check => [check.id,check]))};
}

test('reads native and ARIA headings; counts the page-level header only',async () => {
  const report = await scan(`<header>Shop</header><main><h1>Catalog</h1><h2>Fruit</h2>
    <div role="heading" aria-level="3">Citrus</div><section><header>Section</header></section>
    <div role="region"><header>Region</header></div></main><dialog open><header role="banner">Dialog</header>
    <main>Nested scope</main></dialog><section hidden><header role="banner"></header><h6>Hidden</h6></section>`);
  for (const id of ['title','lang','headings','main','banners']) assert.equal(report.byId[id].status,'pass',id);
  assert.equal(report.byId.headings.count,3);
  assert.equal(report.byId.banners.count,1);
  for (const id of ['frames','landmarks','formLabels','referencedIds','images']) assert.equal(report.byId[id].status,'na',id);
  assert.equal(report.score,100);
  assert.equal(report.partial,false);
});

test('structural hints distinguish review from conclusively observed source errors',async () => {
  const report = await scan(`<header>Header</header><div role="banner">Another</div><main><h1>Title</h1><h3>Gap</h3></main>
    <main>Related</main><nav aria-label="Navigation"></nav><nav aria-label="Navigation"></nav>
    <aside aria-label="Dates"></aside><div role="complementary" aria-label="Links"></div>`);
  for (const id of ['headings','main','banners','landmarks']) assert.equal(report.byId[id].status,'review',id);
  assert.equal(report.byId.headings.count,1);
  assert.equal(report.byId.landmarks.count,2);
  const empty = await scan('<div role="presentation">Hello</div>');
  assert.equal(empty.byId.main.status,'review');
  assert.equal(empty.byId.headings.status,'review');
  assert.equal(empty.byId.banners.status,'na');
});

test('recognizes visible, wrapped and forward form labels without sending field text or IDs',async () => {
  const report = await scan(`<nav></nav><main><h1>Page</h1>
    <input id="secret-target"><label for="secret-target"><span>Contact</span> email</label>
    <label><span>Phone</span><input type="tel"></label><textarea aria-label="SECRET_INFO"></textarea>
    <label for="postal">Post code</label><select id="postal"><option>Zip</option></select>
    <input type="hidden"><input type="submit"><input type="reset"></main>`);
  assert.equal(report.byId.formLabels.status,'pass');
  assert.equal(report.byId.formLabels.count,4);
  assert.equal(report.byId.referencedIds.status,'pass');
  assert.doesNotMatch(JSON.stringify(report),/secret-target|SECRET_INFO|postal/i);
});

test('missing source names are issues, ambiguous names remain for review',async () => {
  const report = await scan(`<input><label for="bound">A different field <input type="text"></label>
    <input id="bound"><select aria-labelledby="visually-hidden"></select><span hidden id="visually-hidden">City</span>
    <input placeholder="Email"><template><input></template><textarea hidden></textarea>`);
  assert.equal(report.byId.formLabels.status,'issue');
  assert.equal(report.byId.formLabels.count,2);
  assert.equal(report.byId.referencedIds.status,'pass');
  const ambiguous = await scan('<label><select><option>Option only</option></select></label><input title="Email">');
  assert.equal(ambiguous.byId.formLabels.status,'review');
  const empty = await scan('<input type="image" alt="Go"><input type="button" value="More">');
  assert.equal(empty.byId.formLabels.status,'na');
});

test('only duplicate referenced IDs count as issues; hidden targets may supply a name',async () => {
  const report = await scan(`<label for="city">City</label><input id="city"><div hidden id="city"></div>
    <p id="more">Info</p><p id="more">Also info</p><section aria-labelledby="missing"></section>
    <template><b id="city"></b></template>`);
  assert.equal(report.byId.referencedIds.status,'issue');
  assert.equal(report.byId.referencedIds.count,1);
  assert.equal(report.byId.formLabels.status,'review');
  const noDup = await scan('<div aria-labelledby="a b"></div><p id="a" hidden>A</p><p id="b">B</p><template><span id="b"></span></template>');
  assert.equal(noDup.byId.referencedIds.status,'pass');
  const unresolved = await scan('<p aria-describedby="absent"></p>');
  assert.equal(unresolved.byId.referencedIds.status,'review');
});

test('partial source never yields a score or declares a missing late label',async () => {
  const report = await scan('<main><h1>Catalog</h1><input id="later">' + 'x'.repeat(280000) + '<label for="later">Email</label></main>');
  assert.equal(report.partial,true);
  assert.equal(report.score,null);
  assert.equal(report.byId.formLabels.status,'review');
});
