import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {setImmediate} from 'node:timers/promises';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

const widget = readFileSync(new URL('../src/engellektuel-consent.js', import.meta.url), 'utf8');
const logic = widget.slice(0, widget.indexOf('  window.EngellektuelConsent =')) +
  '  window.testHooks = {current, save, synchronize};\n})();';
const key = 'engellektuel.consent.v1:/decisions';
const purposes = {functional: true, analytics: true, performance: true, marketing: true};

function storage() {
  const items = new Map();
  return {
    get length() { return items.size; },
    key(index) { return [...items.keys()][index]; },
    getItem(name) { return items.get(name) ?? null; },
    setItem(name, value) { items.set(name, value); },
    removeItem(name) { items.delete(name); }
  };
}

function widgetSession(response) {
  const localStorage = storage();
  const sessionStorage = storage();
  const location = new URL('https://site.test/');
  const fetch = async () => response;
  const window = {localStorage, sessionStorage, crypto: webcrypto, fetch};
  const activated = [];
  const inert = {
    dataset: {engConsent: 'analytics'}, attributes: [], getAttribute: () => null,
    textContent: 'example', after: script => activated.push(script.textContent)
  };
  const document = {
    currentScript: {dataset: {endpoint: '/decisions', policy: '1'}},
    baseURI: location.href, querySelectorAll: () => [inert], createElement: () => ({})
  };
  runInNewContext(logic, {URL, crypto: webcrypto, document, fetch, localStorage, location,
    navigator: {}, sessionStorage, window});
  return {widget: window.testHooks, activated, localStorage};
}

test('only acknowledged decisions can start an optional script', async () => {
  for (const [response, delivery] of [
    [new Response('<html>maintenance</html>', {headers:{'Content-Type':'text/html'}}), 'failed'],
    [new Response(null, {status:204}), 'saved'],
    [Response.json({ok:true}, {status:201}), 'saved']
  ]) {
    const page = widgetSession(response);
    page.widget.save(purposes, 'accepted');
    await setImmediate();
    assert.equal(page.widget.current().delivery, delivery);
    assert.equal(page.activated.length, delivery === 'saved' ? 1 : 0);
  }
});

test('a corrupt saved grant cannot activate optional scripts on the next visit', async () => {
  const first = widgetSession(new Response(null, {status:204}));
  first.widget.save(purposes, 'accepted');
  await setImmediate();
  const record = first.widget.current();
  for (const corrupt of [
    {...record, delivery: 'unknown'},
    {...record, expires: String(record.expires)},
    {...record, event: {...record.event, eventId: [record.event.eventId]}}
  ]) {
    const next = widgetSession(new Response(null, {status:204}));
    next.localStorage.setItem(key, JSON.stringify(corrupt));
    assert.equal(next.widget.current(), null);
    next.widget.synchronize();
    assert.deepEqual(next.activated, []);
  }
});
