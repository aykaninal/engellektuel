import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {handleHub} from '../api.mjs';

const origin = 'https://public-scan.example.org';
const routes = ['cookie-scan', 'access-scan'];

function fixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec(readFileSync(new URL('../../drizzle/0000_central_consent.sql', import.meta.url), 'utf8'));
  t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected network call'); });
  function prepare(sql, args = []) {
    return {
      bind(...values) { return prepare(sql, values); },
      execute() {
        const stmt = sqlite.prepare(sql);
        if (stmt.columns().length) return {results:stmt.all(...args), meta:{changes:0}};
        return {results:[], meta:{changes:stmt.run(...args).changes}};
      },
    };
  }
  const db = {prepare, async batch(statements) {
    sqlite.exec('BEGIN');
    try {
      const results = statements.map(statement => statement.execute());
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  }};
  let visits = 0;
  const ownHome = () => {
    visits++;
    return new Response('<!doctype html><html lang="en"><title>Example</title><main><h1>Example</h1></main></html>', {
      headers:{'Content-Type':'text/html', 'Set-Cookie':'_ga=private-test-value; Path=/'},
    });
  };
  const send = (route, {site=origin, method='POST', ip='192.0.2.23', from=origin, raw, type='application/json'} = {}) => {
    const headers = {'Content-Type':type, Origin:from};
    if (ip) headers['CF-Connecting-IP'] = ip;
    const body = method === 'GET' ? undefined : raw ?? JSON.stringify({site});
    return handleHub(new Request(origin + '/api/central/' + route, {method, headers, body}), {DB:db}, {ownHome});
  };
  return {send, sqlite, visits:() => visits};
}

test('anonymous same-origin requests reach the right analyzer and use the trusted local homepage', async t => {
  const {send, visits, sqlite} = fixture(t);
  for (const route of routes) {
    const response = await send(route, {site:new URL(origin).hostname});
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    const report = await response.json();
    assert.equal(report.origin, origin);
    assert.equal(report.status, 'ok');
    if (route === 'cookie-scan') {
      assert.deepEqual(report.cookies, [{name:'_ga',category:'analytics'}]);
      assert.equal(JSON.stringify(report).includes('private-test-value'), false);
    } else {
      assert.ok(Array.isArray(report.checks) && report.checks.length > 0);
    }
  }
  assert.equal(visits(), 2);
  const entries = sqlite.prepare('SELECT bucket FROM hub_limits').all().map(row => row.bucket);
  assert.ok(entries.every(key => !key.includes('192.0.2.23') && !key.includes('example.org') && !key.includes('_ga')));
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM hub_events').get().n, 0);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM hub_sites').get().n, 0);
  assert.equal(globalThis.fetch.mock.callCount(), 0);
});

test('reject malformed, cross-origin, oversized and wrong-method requests before reading a site', async t => {
  const {send, visits} = fixture(t);
  for (const route of routes) {
    for (const [options, status] of [
      [{method:'GET'},405], [{from:'https://elsewhere.example.org'},403],
      [{type:'text/plain'},415], [{raw:'{}'},400], [{raw:'{'},400],
      [{raw:'{"site":42}'},400], [{raw:'{"site":"example.org","extra":1}'},400],
      [{raw:'a'.repeat(4097)},413],
    ]) assert.equal((await send(route, options)).status, status);
    for (const site of ['', 'example.org/contact']) {
      const response = await send(route, {site});
      assert.equal(response.status, 200);
      assert.equal((await response.json()).status, 'invalid');
    }
  }
  assert.equal(visits(), 0);
  assert.equal(globalThis.fetch.mock.callCount(), 0);
});

test('both scan types share short-lived per-requester and global budgets', async t => {
  const {send, visits, sqlite} = fixture(t);
  const start = 1780000000000;
  let clock = start;
  t.mock.method(Date, 'now', () => clock);
  for (let i=0;i<4;i++) assert.equal((await send(routes[i%2])).status, 200);
  const blocked = await send('access-scan');
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('Retry-After'), '60');
  assert.equal((await blocked.json()).error, 'rate_limited');
  assert.equal(visits(), 4);
  for (let i=0;i<26;i++) {
    assert.equal((await send(routes[i%2], {ip:'198.51.100.'+(i+1)})).status, 200);
  }
  assert.equal((await send('cookie-scan', {ip:'203.0.113.3'})).status, 429);
  assert.equal(visits(), 30);
  const previousSeed = sqlite.prepare("SELECT bucket FROM hub_limits WHERE bucket GLOB 'public-scan/key/*'").get().bucket;
  clock += 60000;
  assert.equal((await send('cookie-scan')).status, 200);
  assert.equal(visits(),31);
  assert.equal(sqlite.prepare('SELECT 1 FROM hub_limits WHERE bucket=?').get(previousSeed), undefined);
  assert.equal(globalThis.fetch.mock.callCount(), 0);
});
