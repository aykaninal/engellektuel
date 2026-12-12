import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { setImmediate as settle } from 'node:timers/promises';

import {scanClock} from './helpers/scan-clock.mjs';

const asset = name => readFileSync(new URL('../site/' + name, import.meta.url), 'utf8');
const script = asset('scan-address.js') + '\n' + asset('scan-report-timing.js') + '\n' + asset('browser-cookie-ui.js');
const template = asset('studio-scanner.html');
const words = JSON.parse(asset('scanner-locales/tr.json'));
const report = {status:'ok', origin:'https://example.org', checkedAt:'2026-12-01T12:00:00Z', cookies:[],
  stages:{before_choice:{tested:true,count:0}}, observedCount:0, sourceUrl:'https://whogetsmydata.com/website/example.org'};

function setup() {
  let focused;
  const clock = scanClock();
  const window = new EventTarget(), requests = [];
  function node() {
    const classes = new Set(), attrs = new Map();
    return Object.assign(new EventTarget(), {
      textContent:'', dataset:{}, hidden:true,
      classList:{add:name=>classes.add(name), remove:(...names)=>names.forEach(name=>classes.delete(name)),
        toggle(name) {if (classes.delete(name)) return false; classes.add(name); return true;}, contains:name=>classes.has(name)},
      setAttribute:(name,value)=>attrs.set(name,value), removeAttribute:name=>attrs.delete(name),
      focus() {focused=this;}, replaceChildren() {}, append() {}
    });
  }
  const elements = Object.fromEntries(Array.from(template.matchAll(/ id="([^"]+)"/g), m => [m[1],node()]));
  const at = id => elements[id];
  elements['scanner-copy'].textContent = JSON.stringify(words);
  elements['browser-pause'].dataset = {pause:'Duraklat',resume:'Devam'};
  elements['browser-form'].closest = () => at('console');
  elements['browser-form'].querySelector = () => at('submit');
  elements['browser-status'].parentElement = node();
  elements['browser-pending'].contains = el => ['browser-progress-title','browser-pause','browser-check'].some(id => at(id) === el);
  elements.console = node(); elements.submit = node();
  let current = null;
  const document = {documentElement:{lang:'tr'},get activeElement(){return focused;},getElementById:at,createElement:node,createDocumentFragment:node};
  runInNewContext(script, {
    document,window,location:{search:'?site=example.org&start=1'},URLSearchParams,URL,Intl,Date,AbortController,
    ...clock.globals,
    fetch(path,options){current=Promise.withResolvers();requests.push({path,...options});return current.promise;}
  });
  return {at,window,timers:clock.timers,requests,fire:clock.advance,get focused() {return focused;},
    emit:(id,type)=>at(id).dispatchEvent(new Event(type)),
    submit(){at('browser-agree').checked=true;at('browser-form').dispatchEvent(new Event('submit'));},
    async reply(status,body){current.resolve(Response.json(body,{status}));await settle();},
    async reject(){current.reject(Error('network unavailable'));await settle();}
  };
}

test('an owner link only prefills the form; radar starts with consent and spans queued provider polling', async () => {
  const h = setup(), {at} = h;
  assert.equal(at('browser-site').value,'example.org');
  assert.equal(h.focused,at('browser-agree'));
  assert.equal(at('browser-agree').checked,false);
  assert.equal(h.requests.length,0);
  h.emit('browser-form','submit');
  assert.equal(h.requests.length,0);
  assert.equal(at('browser-status').textContent,words.browser.consentNeeded);
  h.submit();
  assert.equal(at('browser-pending').hidden,false);
  assert.equal(at('browser-target').textContent,'example.org');
  assert.deepEqual(JSON.parse(h.requests[0].body),{site:'example.org',publicReport:true});
  assert.equal(at('browser-phase').textContent,words.browser.running);
  h.emit('browser-pause','click');
  assert.equal(at('browser-pending').classList.contains('radar-paused'),true);
  h.fire(1000);
  assert.equal(at('browser-elapsed').textContent,'00:00:01');
  await h.reply(202,{status:'running',startedAt:234,retryAfter:15});
  assert.equal(at('browser-phase').textContent,words.browser.awaitingReport);
  h.fire(15000);
  assert.equal(JSON.parse(h.requests[1].body).startedAt,234);
  assert.equal(at('browser-pending').classList.contains('radar-paused'),true);
  h.emit('browser-pause','click');
  assert.equal(at('browser-pending').classList.contains('radar-paused'),false);
  await h.reply(200,report);
  assert.equal(at('browser-pending').hidden,true);
  assert.equal(at('browser-report').hidden,false);
  assert.equal(h.timers.size,0);
});

test('restarting abandons the previous response; errors and page exit clean up the running timers', async () => {
  const h = setup(), {at} = h;
  h.submit();
  h.emit('browser-start-over','click');
  assert.equal(at('browser-agree').checked,false);
  assert.equal(h.requests[0].signal.aborted,true);
  await h.reply(200,report);
  assert.equal(at('browser-report').hidden,true);
  assert.equal(h.timers.size,0);
  h.submit();
  await h.reply(429,{});
  assert.equal(at('browser-status').textContent,words.limited);
  assert.equal(at('browser-pending').hidden,true);
  assert.equal(h.timers.size,0);
  h.submit();
  h.window.dispatchEvent(new Event('pagehide'));
  assert.equal(h.requests.at(-1).signal.aborted,true);
  assert.equal(h.timers.size,0);
});

test('a failed poll offers a manual check with a stationary radar, then resumes the original job', async () => {
  const h = setup(), {at} = h;
  h.submit();
  await h.reply(202,{status:'running',startedAt:234,retryAfter:15});
  h.fire(15000);
  await h.reject();
  assert.equal(h.timers.size,0);
  assert.equal(at('browser-check').hidden,false);
  assert.equal(at('browser-pending').classList.contains('awaiting-check'),true);
  h.emit('browser-check','click');
  assert.equal(h.requests.length,3);
  assert.equal(at('browser-pending').classList.contains('awaiting-check'),false);
  assert.equal(JSON.parse(h.requests[2].body).startedAt,234);
  await h.reply(200,report);
  assert.equal(at('browser-pending').hidden,true);
  assert.equal(h.timers.size,0);
});

test('public-report consent with an empty address never submits the example domain', () => {
  const page = setup();
  const input = page.at('browser-site');
  input.value = '';
  input.placeholder = words.placeholder;
  page.emit('browser-site', 'input');
  page.submit();
  assert.equal(input.value, '');
  assert.equal(page.requests.length, 0);
  assert.equal(page.focused, input);
});

test('an early valid cookie result is displayed at five seconds, with no delay before the request', async () => {
  const h = setup();
  h.submit();
  assert.equal(h.requests.length,1);
  h.fire(1200);
  await h.reply(200,report);
  assert.equal(h.at('browser-phase').textContent,words.completed);
  assert.equal(h.at('browser-report').hidden,true);
  h.fire(3799);
  await settle();
  assert.equal(h.at('browser-pending').hidden,false);
  h.fire(1);
  await settle();
  assert.equal(h.at('browser-report').hidden,false);
  assert.equal(h.timers.size,0);
});

test('a restarted cookie scan cannot reveal a previous result, and a malformed result fails immediately', async () => {
  const h = setup();
  h.submit();
  await h.reply(200,report);
  h.emit('browser-start-over','click');
  h.submit();
  await h.reply(200,{status:'ok'});
  assert.equal(h.at('browser-pending').hidden,true);
  assert.equal(h.at('browser-status').textContent,words.browser.unavailable);
  h.fire(6000);
  await settle();
  assert.equal(h.at('browser-report').hidden,true);
  assert.equal(h.timers.size,0);
});
