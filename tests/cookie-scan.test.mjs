import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {after, test} from 'node:test';
import {Miniflare} from 'miniflare';
import {readScanHome, scanCookieSite} from '../central/cookie-scan.mjs';
import {accessSnapshot} from '../central/access-snapshot.mjs';

const site = 'https://store.company.com';
const deploymentHost = 'widget.provider.net';
const doc = (html, headers = {}) => new Response(html, {headers:{'Content-Type':'text/html', ...headers}});
const failure = (status, origin = null) => ({status, origin, cookies:[], tools:[], partial:false});

test('access scans explain a remote response or an unsupported redirect without fetching a challenge or second host', async () => {
  const targets = [
    [new Response(null, {status:403}), 'http', 403],
    [new Response(null, {status:429}), 'http', 429],
    [new Response('verification challenge', {headers:{'cf-mitigated':'challenge','content-type':'text/html'}}), 'restricted'],
    [Response.redirect('https://another.site/private'), 'redirect'],
  ];
  for (const [response, reason, httpStatus] of targets) {
    let calls = 0;
    const data = await accessSnapshot(site, {fetchPage:() => { calls++; return response; }});
    assert.equal(calls, 1);
    assert.equal(data.status, 'unreachable');
    assert.equal(data.reason, reason);
    assert.equal(data.httpStatus, httpStatus);
    assert.equal(data.html, undefined);
  }
});

test('only a public HTTPS hostname or exact homepage origin can be submitted', async () => {
  for (const value of ['http://store.company.com', site + ':443', site + '/shop', site + '?q=1', site + '#x',
    'https://person@store.company.com', '127.0.0.1', 'company.local', 'localhost', 'store.company.com:8443', '']) {
    assert.deepEqual(await scanCookieSite(value, {fetchPage:assert.fail}), failure('invalid'));
  }
  const result = await readScanHome(' STORE.company.com/ ', {fetchPage:() => doc('<p>Store</p>')});
  assert.equal(result.origin, site);
  assert.equal(result.status, 'ok');
});

test('reads names only across the www redirect and handles repeated cookies, expiry and deletions', async () => {
  const calls = [];
  const fetchPage = url => {
    calls.push(url.href);
    if (calls.length === 1) return new Response(null, {status:301, headers:{Location:'https://www.store.company.com/en/', 'Set-Cookie':'language=VALUE_NEVER_EXPOSED; Path=/'}});
    const headers = new Headers({'Content-Type':'text/html'});
    headers.append('Set-Cookie', '_ga=VALUE_NEVER_EXPOSED; Expires=Tue, 19 Jan 2038 03:14:07 GMT, _fbp=VALUE_NEVER_EXPOSED; Path=/');
    headers.append('Set-Cookie', 'session="VALUE_NEVER_EXPOSED, fake=VALUE_NEVER_EXPOSED"; Path=/');
    headers.append('Set-Cookie', 'removed=VALUE_NEVER_EXPOSED; Expires=Fri, 01 Jan 1999 00:00:00 GMT');
    headers.append('Set-Cookie', 'stays=VALUE_NEVER_EXPOSED; Max-Age=600; Expires=Fri, 01 Jan 1999 00:00:00 GMT');
    headers.append('Set-Cookie', 'expired=VALUE_NEVER_EXPOSED; Max-Age=0; Expires=Tue, 19 Jan 2038 03:14:07 GMT');
    return new Response('<a href="/shop">Next page</a>', {headers});
  };
  const data = await scanCookieSite(site, {fetchPage});
  assert.deepEqual(calls, [site + '/', 'https://www.store.company.com/en/']);
  assert.equal(data.status, 'ok');
  assert.deepEqual(data.cookies, [
    {name:'_fbp',category:'marketing'}, {name:'_ga',category:'analytics'}, {name:'language',category:'unknown'},
    {name:'session',category:'unknown'}, {name:'stays',category:'unknown'},
  ]);
  assert.ok(!JSON.stringify(data).includes('VALUE_NEVER_EXPOSED'));
  assert.deepEqual(Object.keys(data).sort(),['cookies','origin','partial','status','tools']);
});

test('omits oversized names, caps results, and marks bounded input as partial', async () => {
  const fields = Array.from({length:51}, (_, i) => 'custom_' + i + '=UNSHARED');
  fields.unshift('a'.repeat(65) + '=UNSHARED');
  const res = await readScanHome(site, {fetchPage:() => doc('x'.repeat(300_000), {'Set-Cookie':fields.join(', ')})});
  assert.ok(res.partial);
  assert.equal(res.html.length, 256 * 1024);
  assert.equal(res.cookies.length, 40);
  assert.ok(res.cookies.every(row => row.name.startsWith('custom_') && row.category === 'unknown'));
});

test('own homepage comes only from the trusted callback and never follows a redirect', async () => {
  const own = 'https://' + deploymentHost;
  assert.equal((await readScanHome(own, {deploymentHost, fetchPage:assert.fail})).status, 'unreachable');
  const response = await readScanHome(own, {deploymentHost, fetchPage:assert.fail, ownHome:() => doc('<h1>Our site</h1>')});
  assert.equal(response.html, '<h1>Our site</h1>');
  const redirect = await readScanHome(own, {deploymentHost, fetchPage:assert.fail, ownHome:() => Response.redirect(own + '/en')});
  assert.equal(redirect.status, 'unreachable');
});

test('target errors, external redirects and other content types return an empty report', async () => {
  const scenarios = [
    ['unreachable', () => new Response('internal detail', {status:503})],
    ['unsupported', () => new Response('file contents', {headers:{'Content-Type':'application/pdf'}})],
    ['unreachable', () => new Response(null, {status:302, headers:{Location:'https://other.company.com'}})],
    ['unreachable', () => new Response(null, {status:302, headers:{Location:'/path?query=hidden'}})],
  ];
  for (const [status, fetchPage] of scenarios) {
    assert.deepEqual(await scanCookieSite(site, {fetchPage}), failure(status,site));
  }
});

test('the deadline ends a scan even when a transport ignores its signal', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let pendingSignal;
  const scan = scanCookieSite(site, {fetchPage:(_url, signal) => {
    pendingSignal = signal;
    return new Promise(() => {});
  }});
  t.mock.timers.tick(8000);
  assert.deepEqual(await scan, failure('unreachable',site));
  assert.equal(pendingSignal.aborted, true);
});

// Use the Worker runtime's HTML parser. Every request uses this in-memory fixture.
const js = await readFile(new URL('../central/cookie-scan.mjs',import.meta.url),'utf8');
const notice = await readFile(new URL('../central/notice-check.mjs',import.meta.url),'utf8');
const worker = new Miniflare({
  modules:[
    {type:'ESModule',path:'index.mjs',contents:`
      import {scanCookieSite} from './cookie-scan.mjs';
      export default {async fetch(request){
        const {html,combined,empty}=await request.json();
        return Response.json(await scanCookieSite('store.company.com', {fetchPage:async()=>{
          if(empty) return new Response(html,{headers:{'Content-Type':'text/html'}});
          const response=new Response(html,{headers:{'Content-Type':'text/html','Set-Cookie':'_gid=PRIVATE; Path=/'}});
          if(combined) {
            const first=response.headers.get('Set-Cookie');
            return {status:200,body:response.body,headers:{getAll:(name)=>name==='Set-Cookie'?[first+', opt=PRIVATE; Path=/']:[],get:name=>response.headers.get(name)}};
          }
          return response;
        }}));
      }}`},
    {type:'ESModule',path:'cookie-scan.mjs',contents:js},
    {type:'ESModule',path:'notice-check.mjs',contents:notice},
  ],
  compatibilityDate:'2025-10-01',
  outboundService:() => new Response(null, {status:503}),
});
after(() => worker.dispose());

test('a complete scan can return no cookies and no tools', async () => {
  const response=await worker.dispatchFetch('https://localhost/',{method:'POST',body:JSON.stringify({html:'<h1>Shop</h1>',empty:true})});
  assert.deepEqual(await response.json(),{status:'ok',origin:site,cookies:[],tools:[],partial:false});
});

test('only script and iframe references identify services, and hints never imply more cookies', async () => {
  const html = `<html><head><title>Meta Pixel</title></head><body>
    <!-- <script src="https://static.hotjar.com/c/hotjar-578.js"></script> -->
    <p>https://www.googleadservices.com/pagead/conversion.js</p>
    <script>const example='<iframe src="https://player.vimeo.com/video/53724"></iframe>';</script>
    <textarea><script src="https://static.hotjar.com/c/hotjar-55.js"></script></textarea>
    <template><script src="https://static.hotjar.com/c/hotjar-998.js"></script></template>
    <img src="https://www.google-analytics.com/analytics.js">
    <script src="https://www.googletagmanager.com/gtm.js?id=private"></script>
    <script type="text/plain" data-eng-consent="marketing" data-src="//connect.facebook.net/en_US/fbevents.js"></script>
    <iframe src="https://www.youtube-nocookie.com/embed/123"></iframe>
    <iframe srcdoc="sample" src="https://player.vimeo.com/video/53724"></iframe>
    <script type="application/json" src="https://static.hotjar.com/c/hotjar-334.js"></script>
    </body></html>`;
  for (const combined of [false,true]) {
    const response=await worker.dispatchFetch('https://localhost/',{method:'POST',body:JSON.stringify({html,combined})});
    const result=await response.json();
    assert.equal(result.status,'ok');assert.equal(result.partial,false);
    assert.deepEqual(result.tools,[{name:'Google Tag Manager',category:'unknown'},{name:'Meta Pixel',category:'marketing'},{name:'YouTube',category:'unknown'}]);
    assert.deepEqual(result.cookies.map(c=>c.name),combined?['_gid','opt']:['_gid']);
    assert.ok(!JSON.stringify(result).includes('PRIVATE'));
  }
});
