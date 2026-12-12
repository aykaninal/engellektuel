import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {setImmediate as settle} from 'node:timers/promises';
import {runInNewContext} from 'node:vm';
import {scanClock} from './helpers/scan-clock.mjs';
import {homeScanRoute} from '../central/home-scan-route.mjs';

const read = path => readFileSync(new URL('../' + path,import.meta.url),'utf8');
const template = read('site/studio-access-scanner.html');
const script = read('site/scan-address.js') + '\n' + read('site/scan-report-timing.js') + '\n' + read('dist/access-scanner.js');
const words = {...JSON.parse(read('site/scanner-locales/tr.json')), ...JSON.parse(read('site/access-scanner-locales/tr.json'))};

function openScanner(url, historyAllowed = true) {
  let location = new URL(url), focus;
  const clock = scanClock();
  function element() {
    return Object.assign(new EventTarget(), {
      hidden:true, children:[], dataset:{}, value:'', textContent:'', replaceChildren(){}, append(){},
      setAttribute(){}, removeAttribute(){}, focus(){focus = this;},
    });
  }
  const nodes = Object.fromEntries([...template.matchAll(/ id="([^"]+)"/g)].map(([,id]) => [id, element()]));
  const at = id => nodes[id];
  at('scanner-copy').textContent = JSON.stringify(words);
  at('scanner-form').closest = () => element();
  at('access-stages').children = [element(),element(),element()];
  at('access-pending').contains = node => node === at('access-progress-title');
  const document = {documentElement:{lang:'tr'}, get activeElement(){return focus;}, getElementById:at, createElement:element};
  const calls = [];
  const window = new EventTarget();
  window.EngStructuralAudit = {run(origin) {
    const scan = Promise.withResolvers();
    calls.push({origin, ...scan});
    return scan.promise;
  }};
  const history = {replaceState(_state,_title,next) {
    if (!historyAllowed) throw new Error('Restricted history');
    location = new URL(next);
  }};
  runInNewContext(script, {document, window, location, history, URL, URLSearchParams, Intl, Date, AbortController, ...clock.globals});
  return {at, calls, window, fire:clock.advance, timers:clock.timers, get location(){return location;}, get focus(){return focus;},
    submit(){at('scanner-form').dispatchEvent(new Event('submit'));}};
}

test('a homepage submit starts one scan, presents the attempted domain and cause, and can retry', async () => {
  const origin = 'https://engellektuel.example';
  const handoff = homeScanRoute(new Request(origin + '/tarama?kind=accessibility&site=as.com&lang=tr&start=1'));
  const url = new URL(handoff.headers.get('location'),origin);
  const page = openScanner(url);
  assert.equal(page.calls.length,1);
  assert.equal(page.calls[0].origin,'https://as.com');
  assert.equal(page.at('access-pending').hidden,false);
  assert.equal(page.location.searchParams.has('start'),false);
  page.submit();
  assert.equal(page.calls.length,1);
  page.calls[0].resolve({status:'unreachable',reason:'http',httpStatus:403});
  await settle();
  assert.equal(page.at('access-failure').hidden,false);
  assert.equal(page.at('access-failure-site').textContent,'as.com');
  assert.equal(page.at('access-failure-detail').textContent,words.sourceHttp.replace('{code}','403'));
  assert.equal(page.at('scanner-submit').textContent,words.scanRetry);
  assert.equal(page.focus,page.at('access-failure-title'));
  page.at('scanner-site').value = 'example.org';
  page.at('scanner-site').dispatchEvent(new Event('input'));
  assert.equal(page.at('access-failure').hidden,true);
  page.submit();
  assert.equal(page.calls[1].origin,'https://example.org');
  assert.equal(page.location.searchParams.get('site'),'example.org');
  assert.equal(openScanner(page.location).calls.length,0);
  assert.equal(openScanner(url,false).calls.length,1);
});

test('an empty accessibility search never scans the example domain', () => {
  const page = openScanner('https://engellektuel.example/erisilebilirlik-tarayici-tr.html');
  const input = page.at('scanner-site');
  input.placeholder = words.placeholder;
  page.submit();
  assert.equal(input.value, '');
  assert.equal(page.calls.length, 0);
  assert.equal(page.focus, input);
});

test('real accessibility results stay pending until five seconds from the original start', async () => {
  const url = 'https://engellektuel.example/erisilebilirlik-tarayici-tr.html?site=example.org&start=1';
  const data = {status:'ok', origin:'https://example.org', checks:[{title:'Page title', status:'pass'}]};
  for (const duration of [120, 6800]) {
    const page = openScanner(url);
    assert.equal(page.calls.length, 1);
    page.fire(duration);
    page.calls[0].resolve(data);
    await settle();
    if (duration < 5000) {
      assert.equal(page.at('access-meter').value,3);
      assert.equal(page.at('access-pending').hidden,false);
      page.fire(4999 - duration);
      await settle();
      assert.equal(page.at('scanner-results').hidden,true);
      page.fire(1);
      await settle();
    }
    assert.equal(page.at('scanner-results').hidden,false);
    assert.equal(page.at('access-pending').hidden,true);
    assert.equal(page.timers.size,0);
  }
});

test('leaving a ready accessibility report during its display interval cancels the reveal', async () => {
  const page = openScanner('https://engellektuel.example/erisilebilirlik-tarayici-tr.html?site=example.org&start=1');
  page.calls[0].resolve({status:'ok', checks:[{title:'Page title', status:'pass'}]});
  await settle();
  assert.equal(page.at('access-pending').hidden,false);
  page.window.dispatchEvent(new Event('pagehide'));
  page.fire(5000);
  await settle();
  assert.equal(page.at('scanner-results').hidden,true);
  assert.equal(page.at('access-pending').hidden,true);
  assert.equal(page.timers.size,0);
});
