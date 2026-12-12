import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {Miniflare} from 'miniflare';
import {scanBrowserCookies, POLL_WINDOW_MS} from '../central/browser-cookie-scan.mjs';
import {handleHub} from '../central/api.mjs';

const home = new URL('https://www.store.company.com');
const current = () => new Date().toISOString();
const cookie = (changes = {}) => ({
  name:'_ga_AB123', domain:'.store.company.com', source:'observed', purpose:'unknown',
  value:'PRIVATE_VALUE', session:false, lifetime_seconds:86400, ...changes,
});
const fixture = (changes = {}) => ({
  domain:'store.company.com', checked_at:current(), representative:true, method:'browser',
  report_url:'https://untrusted.example.org/', page:null, cookies:[
    cookie(), cookie(), cookie({name:'_fbp',source:'expected'}), cookie({name:'other',purpose:'advertising'}),
  ], cookie_banner_test:{stages:{
    before_choice:{tested:true,cookies:1}, after_reject:{tested:false,cookies:0}, after_accept:{tested:true,cookies:3},
  }}, ...changes,
});
const reply = data => async () => Response.json(data);

test('Worker fetch starts and polls the fixed provider without following redirects', async t => {
  const calls = [];
  const modules = ['browser-cookie-scan.mjs','cookie-scan.mjs','notice-check.mjs'].map(path => ({
    type:'ESModule', path, contents:readFileSync(new URL('../central/' + path, import.meta.url),'utf8'),
  }));
  const worker = new Miniflare({
    compatibilityDate:'2025-10-01',
    modules:[
      {type:'ESModule',path:'index.mjs',contents:`
        import {scanBrowserCookies} from './browser-cookie-scan.mjs';
        export default {async fetch(request) {
          const poll = new URL(request.url).searchParams.has('poll');
          return Response.json(await scanBrowserCookies(new URL('https://www.store.company.com/'), {poll}));
        }};`},
      ...modules,
    ],
    outboundService:request => {
      calls.push([request.method,request.url]);
      if (calls.length === 3) return Response.redirect('https://untrusted.company.com/', 307);
      return Response.json(fixture());
    },
  });
  t.after(() => worker.dispose());
  for (const [path,status] of [['/','ok'],['/?poll','ok'],['/','unavailable']]) {
    const response = await worker.dispatchFetch('https://localhost' + path);
    assert.equal((await response.json()).status,status);
  }
  assert.deepEqual(calls,[
    ['POST','https://whogetsmydata.com/api/v1/scan'],
    ['GET','https://whogetsmydata.com/api/v1/websites/www.store.company.com'],
    ['POST','https://whogetsmydata.com/api/v1/scan'],
  ]);
});

test('start only submits the hostname to the documented endpoint, returns observed metadata and real stages', async () => {
  const report = await scanBrowserCookies(home, {transport:async (url, options) => {
    assert.equal(url, 'https://whogetsmydata.com/api/v1/scan');
    assert.equal(options.method, 'POST');
    assert.equal(options.credentials, 'omit');
    assert.deepEqual(JSON.parse(options.body), {url:home.hostname});
    return Response.json(fixture());
  }});
  assert.equal(report.status, 'ok');
  assert.equal(report.sourceUrl,'https://whogetsmydata.com/website/store.company.com');
  assert.equal(report.observedCount,2);
  assert.equal(report.partial,false);
  assert.deepEqual(report.cookies.map(c => [c.name,c.domain,c.category]), [
    ['_ga_AB123','store.company.com','analytics'], ['other','store.company.com','marketing'],
  ]);
  assert.equal(report.stages.before_choice.count,1);
  assert.deepEqual(report.stages.after_reject,{tested:false,count:null});
  assert.deepEqual(report.stages.after_accept,{tested:true,count:3});
  assert.ok(!JSON.stringify(report).includes('PRIVATE_VALUE'));
  assert.ok(!JSON.stringify(report.cookies).includes('_fbp'));
  assert.deepEqual(report.expectedCookies,[{name:'_fbp',domain:'store.company.com',category:'marketing'}]);
});

test('retain measured totals when the provider knows likely names only from its catalogue', async () => {
  const likely = name => cookie({name,source:'expected'});
  const data = fixture({cookies:[likely('_ga'),likely('_ga_P1FGYYGN29'),likely('_ga')],
    cookie_banner_test:{stages:{before_choice:{tested:true,cookies:2},after_reject:{tested:false},after_accept:{tested:false}}}});
  const report = await scanBrowserCookies(home,{transport:reply(data)});
  assert.equal(report.stages.before_choice.count,2);
  assert.deepEqual(report.cookies,[]);
  assert.equal(report.observedCount,0);
  assert.equal(report.expectedCount,2);
  assert.deepEqual(report.expectedCookies.map(row => [row.name,row.category]), [['_ga','analytics'],['_ga_P1FGYYGN29','analytics']]);
  assert.ok(!JSON.stringify(report.expectedCookies).includes('PRIVATE_VALUE'));
  for (const cookies of [[likely('_ga'),cookie({name:'_ga'})],[cookie({name:'_ga'}),likely('_ga')]]) {
    const mixed = await scanBrowserCookies(home,{transport:reply(fixture({cookies}))});
    assert.equal(mixed.observedCount,1);
    assert.equal(mixed.expectedCount,0);
  }
});

test('only representative browser measurements of the requested site count', async () => {
  for (const [fields, status] of [
    [{representative:false},'blocked'], [{representative:null},'unmeasured'], [{method:'source'},'unmeasured'],
    [{cookie_banner_test:null},'unmeasured'], [{cookies:null},'unmeasured'], [{domain:'other.site.org'},'unavailable'],
    [{page:'https://store.company.com/private'},'unavailable'], [{checked_at:null},'unavailable'],
  ]) {
    const report = await scanBrowserCookies(home, {transport:reply(fixture(fields))});
    assert.equal(report.status,status);
    assert.equal(report.cookies,undefined);
  }
});

test('polling neither starts a duplicate scan nor presents an old or absent result as a completed job', async () => {
  const startedAt = Date.now();
  const pending = {status:'running', startedAt, retryAfter:15};
  const poll = (transport, time=startedAt) => scanBrowserCookies(home,{startedAt:time,poll:true,transport});
  assert.deepEqual(await poll(async (url, options) => {
    assert.equal(url,'https://whogetsmydata.com/api/v1/websites/www.store.company.com');
    assert.equal(options.method,'GET');
    assert.equal(options.body, undefined);
    return new Response(null,{status:404});
  }),pending);
  assert.deepEqual(await poll(reply(fixture({checked_at:new Date(startedAt-3600000).toISOString()}))),pending);
  assert.equal((await poll(reply(fixture()))).status,'ok');
  assert.equal((await poll(reply(fixture()),startedAt-POLL_WINDOW_MS-1000)).status,'timeout');
  for (const status of [202,403,429,500]) {
    const result = await scanBrowserCookies(home,{startedAt,transport:async () => new Response(null,{status})});
    assert.equal(result.status, ({202:'running',403:'unavailable',429:'rate_limited',500:'unavailable'})[status]);
  }
});

test('truncated, non-JSON and excess cookie data do not produce an invented empty inventory', async () => {
  const cookies = Array.from({length:190}, (_,i) => cookie({name:'cookie'+i}));
  const report = await scanBrowserCookies(home,{transport:reply(fixture({cookies}))});
  assert.equal(report.status,'ok');
  assert.equal(report.observedCount,190);
  assert.equal(report.cookies.length,150);
  assert.equal(report.partial,true);
  for (const response of [new Response('<html>'),new Response('{',{headers:{'Content-Type':'application/json'}}),
    Response.json(fixture({padding:'a'.repeat(3*1024*1024)}))]) {
    assert.equal((await scanBrowserCookies(home,{transport:async () => response})).status,'unavailable');
  }
});

test('public API requires same-origin explicit acknowledgement and applies its own per-client limits', async t => {
  const now = Date.now();
  t.mock.method(Date,'now',() => now);
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec(readFileSync(new URL('../drizzle/0000_central_consent.sql',import.meta.url),'utf8'));
  const db = {prepare(sql) { return {bind(...values) {return {sql,values};}}; }, async batch(stmts) {
    return stmts.map(({sql,values}) => {
      const stmt = sqlite.prepare(sql);
      if (stmt.columns().length) return {results:stmt.all(...values),meta:{changes:0}};
      return {results:[],meta:{changes:stmt.run(...values).changes}};
    });
  }};
  t.mock.method(globalThis,'fetch',reply(fixture()));
  const origin = 'https://engellektuel.example.org';
  const call = (body, from=origin) => handleHub(new Request(origin + '/api/central/browser-cookie-scan', {
    method:'POST',headers:{Origin:from,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.11'},
    body:JSON.stringify(body),
  }),{DB:db});
  for (const input of [{site:home.href},{site:home.href,publicReport:false},{site:home.href,publicReport:true,email:'private'}]) {
    assert.equal((await call(input)).status,400);
  }
  assert.equal((await call({site:home.href,publicReport:true}, 'https://other.com')).status,403);
  for (const site of ['https://127.0.0.1','https://corp.local','https://user@abc.com/','https://abc.com/private','abc.com?k=1']) {
    assert.equal((await (await call({site,publicReport:true})).json()).status,'invalid');
  }
  const input = {site:home.href,publicReport:true};
  assert.equal((await call({...input, startedAt:Date.now()+100000})).status,400);
  assert.equal((await (await call({...input, startedAt:0})).json()).status,'timeout');
  assert.equal(globalThis.fetch.mock.callCount(),0);
  assert.equal((await (await call(input)).json()).status,'ok');
  assert.equal((await (await call(input)).json()).status,'ok');
  assert.equal((await call(input)).status,429);
  assert.equal((await call({...input,startedAt:Date.now()})).status,200);
  assert.ok(sqlite.prepare('SELECT bucket FROM hub_limits').all().every(({bucket}) =>
    !bucket.includes(home.hostname) && !bucket.includes('192.0.2.11')));
});
