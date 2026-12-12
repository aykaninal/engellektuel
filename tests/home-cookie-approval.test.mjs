import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { homeScanRoute } from '../central/home-scan-route.mjs';

const source = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const origin = 'https://engellektuel.example';
const storageKey = 'engellektuel.cookie-scan.handoff';
const nonce = '1234567890abcdef1234567890abcdef';
const labels = JSON.parse(source('site/scanner-locales/tr.json'));
const cookieScanner = source('site/scan-address.js') + '\n' + source('site/browser-cookie-ui.js');

function visitScanner(location, grant, historyBlocked = false) {
  const nodes = new Map(), storage = new Map();
  let focused, submissions = 0;
  function node(id) {
    if (!nodes.has(id)) {
      nodes.set(id, Object.assign(new EventTarget(), {closest:()=>node('console'), focus:()=>{ focused=id; }}));
    }
    return nodes.get(id);
  }
  if (grant) storage.set(storageKey,JSON.stringify(grant));
  node('scanner-copy').textContent = JSON.stringify(labels);
  node('browser-form').requestSubmit = () => { submissions++; };
  const sessionStorage = {getItem:key=>storage.get(key) ?? null, removeItem:key=>storage.delete(key)};
  const window = Object.assign(new EventTarget(), {sessionStorage});
  const document = {getElementById:node,documentElement:{lang:'tr'}};
  let finalUrl = location;
  const history = {replaceState(_state,_title,url) {
    if (historyBlocked) throw Error('History restricted');
    finalUrl = url;
  }};
  runInNewContext(cookieScanner,{document,window,location,history,Date,Intl,URL,URLSearchParams});
  return {submissions,focused,checked:node('browser-agree').checked,
    site:node('browser-site').value, stored:storage.has(storageKey), finalUrl};
}

function incoming(host, handoff = nonce, start = '1', kind = 'cookies') {
  const query = new URLSearchParams({site:host,kind,lang:'tr',start,handoff});
  const redirect = homeScanRoute(new Request(origin + '/tarama?' + query));
  return new URL(redirect.headers.get('Location'),origin);
}

test('only the cookie route forwards a well-formed handoff when explicitly starting', () => {
  assert.equal(incoming('example.org').searchParams.get('handoff'),nonce);
  for (const url of [incoming('example.org',nonce,'0'), incoming('example.org','1234'),
    incoming('example.org',nonce,'1','accessibility'), incoming('localhost')]) {
    assert.ok(!url.searchParams.has('handoff'));
  }
});

test('one live site-bound approval starts the regular scanner; refreshing or replaying cannot start it again', () => {
  const grant = {nonce, host:'example.org', time:Date.now()};
  const url = incoming('https://EXAMPLE.org/');
  const result = visitScanner(url,grant);
  assert.equal(result.site,'example.org');
  assert.equal(result.submissions,1);
  assert.equal(result.checked,true);
  assert.equal(result.stored,false);
  assert.equal(result.finalUrl.search,'?site=example.org');
  assert.equal(visitScanner(result.finalUrl).submissions,0);
  const replay = visitScanner(url);
  assert.equal(replay.submissions,0);
  assert.equal(replay.checked,false);
  assert.equal(replay.focused,'browser-agree');
  const restrictedHistory = visitScanner(url,grant,true);
  assert.equal(restrictedHistory.submissions,1);
  assert.equal(restrictedHistory.stored,false);
});

test('expired, future, malformed, unbound and missing approvals leave the disclosure unchecked', () => {
  const now = Date.now();
  const mismatches = [
    {nonce,host:'another.org',time:now}, {nonce,host:'example.org',time:now-121000},
    {nonce,host:'example.org',time:now+600000}, {nonce,host:'example.org',time:'date'},
    {nonce:'different',host:'example.org',time:now}, null,
  ];
  for (const grant of mismatches) {
    const result = visitScanner(incoming('example.org'),grant);
    assert.equal(result.submissions,0);
    assert.equal(result.checked,false);
    assert.equal(result.focused,'browser-agree');
  }
});
