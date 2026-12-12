import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {brandedScanRequest} from '../central/scanner-cors.mjs';
import {scanClock} from './helpers/scan-clock.mjs';

const read = file => readFileSync(new URL('../site/' + file, import.meta.url), 'utf8');

test('full page URLs yield only the domain and private or non-web addresses cannot be handed off', () => {
  const window = {};
  runInNewContext(read('scan-address.js'), {window, URL});
  for (const value of ['http://example.org/a?token=private#fragment', 'HTTPS://example.org/path', 'example.org/?page_id=10']) {
    assert.equal(window.engScanHost(value), 'example.org');
  }
  assert.equal(window.engScanHost('https://Bücher.de/rezension'), 'xn--bcher-kva.de');
  for (const value of ['//host.com', 'localhost', '192.168.0.5', '10.0.0.1', 'a.test', 'file:///secret',
      'https://reports.com@other.com/', 'https://reports.com:7000/request', 'https://reports.com\\other.org/']) {
    assert.equal(window.engScanHost(value), null, value);
  }
  window.engScanConfig = {account:'https://engellektuel.com/?page_id=7'};
  const cta = new URL(window.engScanRegistration('tr', 'cookies', 'https://example.org'));
  assert.equal(cta.origin, 'https://engellektuel.com');
  assert.deepEqual(Object.fromEntries(cta.searchParams), {page_id:'7', account:'register', lang:'tr', service:'cookies', origin:'https://example.org', view:'add'});
});

test('the five seconds start after paint and exclude periods in a hidden tab', async () => {
  const clock = scanClock();
  const document = new EventTarget();
  const frames = new Map();
  let index = 0;
  const window = {
    requestAnimationFrame(fn) { frames.set(++index, fn); return index; },
    cancelAnimationFrame(key) { frames.delete(key); },
  };
  function paint() {
    const active = [...frames.values()];
    frames.clear();
    for (const fn of active) fn();
  }
  document.hidden = false;
  runInNewContext(read('scan-report-timing.js'), {document,window,...clock.globals});
  let displayed = false;
  const view = window.engScanDisplay();
  view.ready.then(() => { displayed = true; });
  clock.advance(5000);
  paint(); paint();
  clock.advance(2999);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  clock.advance(7000);
  await Promise.resolve();
  assert.equal(displayed, false);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  paint(); paint(); clock.advance(2000);
  await Promise.resolve();
  assert.equal(displayed, false);
  clock.advance(1);
  await view.ready;
  assert.equal(displayed, true);
});

test('both anonymous WordPress scan APIs keep the visitor quota and restrict CORS to Engellektuel', async () => {
  const portal = 'https://www.engellektuel.com', edge = 'https://service.example';
  for (const route of ['access-snapshot', 'browser-cookie-scan']) {
    const url = edge + '/api/central/' + route;
    const preflight = new Request(url, {method:'OPTIONS', headers:{Origin:portal}});
    const ready = await brandedScanRequest(preflight, () => assert.fail('unexpected backend call'));
    assert.equal(ready.status, 204);
    assert.equal(ready.headers.get('Access-Control-Allow-Origin'), portal);
    const req = new Request(url, {method:'POST', headers:{Origin:portal, Cookie:'x', 'CF-Connecting-IP':'client', 'Content-Type':'application/json'}, body:'{"site":"example.org"}'});
    const res = await brandedScanRequest(req, async input => {
      assert.equal(input.headers.get('Origin'), edge);
      assert.equal(input.headers.get('CF-Connecting-IP'), 'client');
      assert.equal(input.headers.get('Cookie'), null);
      assert.equal((await input.json()).site, 'example.org');
      return Response.json({status:'limited'}, {status:429});
    });
    assert.equal(res.status, 429);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), portal);
  }
  const privateReq = new Request(edge + '/api/central/profile', {method:'OPTIONS', headers:{Origin:portal}});
  const foreignReq = new Request(edge + '/api/central/access-snapshot', {method:'OPTIONS', headers:{Origin:'https://thirdparty.org'}});
  for (const req of [privateReq, foreignReq]) {
    const res = await brandedScanRequest(req, input => {
      assert.equal(req, input);
      return new Response(null, {status:403});
    });
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
  }
});
