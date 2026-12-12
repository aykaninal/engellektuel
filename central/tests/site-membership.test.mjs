import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {handleHub} from '../api.mjs';
import {memberDirectory} from '../member-directory.mjs';

const base = 'https://engellektuel.example';
function fixture(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  sql.exec('PRAGMA foreign_keys=ON');
  const folder = new URL('../../drizzle/',import.meta.url);
  for (const file of readdirSync(folder).filter(n=>n.endsWith('.sql')).sort()) {
    sql.exec(readFileSync(new URL(file,folder),'utf8'));
  }
  function prepare(query, values=[]) {
    const statement = sql.prepare(query);
    return {
      bind(...bound) { return prepare(query,bound); },
      first() { return statement.get(...values) || null; },
      all() { return {results:statement.all(...values)}; },
      run() { return {meta:{changes:statement.run(...values).changes},results:[]}; },
      execute() { return statement.columns().length ? this.all() : this.run(); }
    };
  }
  const db = {prepare, batch(queries) {
    sql.exec('BEGIN');
    try {
      const results = queries.map(q => q.execute());
      sql.exec('COMMIT');
      return results;
    } catch (error) { sql.exec('ROLLBACK'); throw error; }
  }};
  async function request(path, method='GET', payload, owner='anna', headers={}) {
    return handleHub(new Request(base+'/api/central/'+path,{
      method, headers:{Origin:base,'Content-Type':'application/json','oai-authenticated-user-id':owner,
        'oai-authenticated-user-email':owner+'@example.org', ...headers}, body:JSON.stringify(payload),
    }),{DB:db});
  }
  async function add(slug, siteName) {
    const body={origin:'https://'+slug+'.example',serviceMode:'both',privacyUrl:'https://'+slug+'.example/privacy',siteName};
    const response=await request('sites','POST',body);
    assert.equal(response.status,201);
    return (await response.json()).site;
  }
  return {sql, db, request, add};
}

test('owner sees dated named sites, removal retires embeds and queues one support snapshot on retry',async t => {
  const {sql,request,add}=fixture(t);
  const first=await add('first','İlk site');
  const site=await add('shop','Çevrim içi mağaza');
  assert.equal(site.siteName,'Çevrim içi mağaza');
  assert.ok(Number.isFinite(Date.parse(site.createdAt)));
  const eventId=crypto.randomUUID();
  sql.prepare(`INSERT INTO hub_events(site_key,event_id,receipt_id,policy_version,action,analytics,marketing,recorded_at)
    VALUES(?,?,?,'1','rejected',0,0,?)`).run(site.key,eventId,crypto.randomUUID(),site.createdAt);
  const path='sites/'+site.key;
  const del=(body, owner='anna')=>request(path,'DELETE',body,owner);
  assert.equal((await del({reason:'unknown'})).status,422);
  assert.equal((await del({reason:'other',note:' '})).status,422);
  assert.equal((await del({reason:'slow',note:'a'.repeat(1001)})).status,422);
  assert.equal((await del({reason:'slow'},'other-account')).status,404);
  assert.equal((await request(path,'DELETE',{reason:'slow'},'anna',{Origin:'https://external.example'})).status,403);
  assert.equal((await del({reason:'other',note:'  Mağazayı kapattım. '})).status,200);
  assert.equal((await del({reason:'slow'})).status,200);
  const removals=sql.prepare('SELECT * FROM hub_site_removals').all();
  assert.equal(removals.length,1);
  assert.equal(removals[0].reason,'other');
  assert.equal(removals[0].note,'Mağazayı kapattım.');
  assert.equal(removals[0].site_name,site.siteName);
  assert.equal(removals[0].origin,site.origin);
  assert.equal(removals[0].site_created_at,site.createdAt);
  assert.equal(removals[0].service_mode,'both');
  assert.equal(removals[0].owner_email,'anna@example.org');
  assert.deepEqual((await (await request('sites')).json()).sites.map(s=>s.key),[first.key]);
  assert.equal((await request(path)).status,404);
  assert.equal((await request(path+'/report')).status,404);
  for (const action of ['config','events','connected']) {
    assert.equal((await request('c/'+site.key+'/'+action,action==='config'?'GET':'POST',undefined,'anna',{Origin:site.origin})).status,404);
  }
  const fresh=await add('shop','Yeni mağaza');
  assert.notEqual(fresh.key,site.key);
  assert.equal(sql.prepare('SELECT site_key FROM hub_events WHERE event_id=?').get(eventId).site_key,site.key);
  assert.equal((await request('c/'+fresh.key+'/config?services=1','GET',undefined,'anna',{Origin:fresh.origin})).status,200);
});

test('simultaneous removals cannot remove the last site; prior installations have a display name',async t => {
  const {request,add,sql}=fixture(t);
  const a=await add('a','Bir');
  const b=await add('b','İki');
  // Older installations predate custom display names.
  sql.prepare("UPDATE hub_sites SET site_name='' WHERE site_key=?").run(a.key);
  assert.equal((await (await request('sites/'+a.key)).json()).site.siteName,'a.example');
  const attempts=await Promise.all([a,b].map(s=>request('sites/'+s.key,'DELETE',{reason:'alternative'})));
  assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);
  const failure=attempts.find(r=>r.status===409);
  assert.equal((await failure.json()).error,'last_site');
  assert.equal(sql.prepare('SELECT count(*) AS n FROM hub_sites WHERE removed_at IS NULL').get().n,1);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM hub_site_removals').get().n,1);
});

test('address-only sites keep explicit HTTP and independently remember the chosen installer', async t => {
  const {request,add} = fixture(t);
  const submit = (origin,installMethod,extra={}) => request('sites','POST',{
    origin,serviceMode:'accessibility',installMethod,...extra,
  });
  const first = await submit('http://www.Aykaninal.com.tr:80/','wordpress');
  assert.equal(first.status,201);
  const {site} = await first.json();
  assert.deepEqual([site.siteName,site.origin,site.installMethod],['www.aykaninal.com.tr','http://www.aykaninal.com.tr','wordpress']);
  const statePath = 'sites/'+site.key;
  assert.equal((await request('c/'+site.key+'/config?services=1','GET',undefined,'anna',{Origin:site.origin})).status,200);
  assert.equal((await request('c/'+site.key+'/config?services=1','GET',undefined,'anna',{Origin:'https://www.aykaninal.com.tr'})).status,403);
  assert.equal((await submit(site.origin,'wordpress')).status,200);
  const other=(await (await submit('WWW.Second.example/','manual')).json()).site;
  assert.equal(other.origin,'https://www.second.example');
  assert.equal((await submit('www.bad.example','invalid')).status,422);
  for (const invalid of ['ftp://www.a.example','http://u:p@www.a.example','www.a.example/private']) assert.equal((await submit(invalid,'manual')).status,422);
  const saved = await request(statePath+'/install-method','PATCH',{installMethod:'manual',expectedInstallMethod:'wordpress'});
  assert.equal((await saved.json()).site.installMethod,'manual');
  const replay = await request(statePath+'/install-method','PATCH',{installMethod:'manual',expectedInstallMethod:'wordpress'});
  assert.equal(replay.status,200);
  assert.equal((await request(statePath+'/install-method','PATCH',{installMethod:'wordpress',expectedInstallMethod:'manual'},'another-owner')).status,404);
  const named=await add('old','Önceki isim');
  const sites=(await (await request('sites')).json()).sites;
  assert.equal(sites.find(x=>x.key===named.key).siteName,'Önceki isim');
  assert.equal(sites.find(x=>x.key===other.key).installMethod,'manual');
  assert.equal(sites.find(x=>x.key===site.key).installMethod,'manual');
  assert.equal((await submit('http://cookies.example','wordpress',{serviceMode:'both',privacyUrl:'http://cookies.example/notice'})).status,201);
  assert.equal((await submit('https://safe.example','manual',{serviceMode:'cookies',privacyUrl:'http://safe.example/notice'})).status,422);
});

test('member and active-site directory requires a fresh, page-bound signature from the official WordPress installation',async t => {
  const {sql, db, add, request}=fixture(t);
  const current=await add('active','Etkin');
  const retired=await add('closed','Eski site');
  await request('sites/'+retired.key,'DELETE',{reason:'alternative'});
  sql.prepare(`INSERT INTO hub_accounts(owner_id,email,first_name,last_name,birth_date,gender,account_type,company_name,phone,password_hash)
    VALUES(?,?,?,?,?,?,?,?,?,?)`).run('anna','ada@example.test','Ada','Örnek','1991-01-01','undisclosed','corporate','Örnek Ltd.','','sensitive');
  const key=await crypto.subtle.generateKey('Ed25519',false,['sign','verify']);
  const url=base+'/api/central/management/members?page=1';
  const call=r=>memberDirectory(r,db,()=>key.publicKey);
  assert.equal((await call(new Request(url))).status,403);
  assert.equal((await call(new Request(url,{method:'POST'}))).status,405);
  const expiry=String(Math.floor(Date.now()/1000)+60);
  const nonce=crypto.randomUUID().replaceAll('-','');
  const signature=Buffer.from(await crypto.subtle.sign('Ed25519',key.privateKey,
    new TextEncoder().encode(['engellektuel-member-directory-v1','1',expiry,nonce].join('\n')))).toString('hex');
  const headers={'X-Engellektuel-Expires':expiry,'X-Engellektuel-Nonce':nonce,'X-Engellektuel-Signature':signature};
  assert.equal((await call(new Request(url.replace('page=1','page=2'),{headers}))).status,403);
  const foreign=await crypto.subtle.generateKey('Ed25519',false,['sign','verify']);
  assert.equal((await memberDirectory(new Request(url,{headers}),db,()=>foreign.publicKey)).status,403);
  const response=await call(new Request(url,{headers}));
  assert.match(response.headers.get('Cache-Control'),/no-store/);
  assert.equal(response.status,200);
  const data=await response.json();
  assert.equal(data.total,1);
  assert.equal(data.rows[0].firstName,'Ada');
  assert.equal(data.rows[0].origin,current.origin);
  assert.equal(data.rows[0].company,'Örnek Ltd.');
  assert.equal(data.rows[0].addedAt,current.createdAt);
  assert.ok(!JSON.stringify(data).includes('sensitive'));
  assert.equal((await call(new Request(url,{headers}))).status,403);
});

test('branded consent keeps the per-network quota separate and accepts only project-signed traffic metadata', async t => {
  const {sql, request, add} = fixture(t);
  const site = await add('relay', 'Tercihler');
  const issued = Math.floor(Date.now()/1000);
  t.mock.method(Date, 'now', () => issued * 1000);
  const keys = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']);
  const publicKey = Buffer.from(await crypto.subtle.exportKey('raw', keys.publicKey)).toString('hex');
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, 'https://engellektuel.com/?rest_route=/engellektuel/v1/member-directory-key');
    return Response.json({publicKey});
  });
  const direct = '192.0.2.12';
  const networkA = '1'.repeat(64);
  const networkB = '2'.repeat(64);
  const event = () => ({action:'rejected', eventId:crypto.randomUUID(), receiptId:crypto.randomUUID(),
    analytics:false, marketing:false, policyVersion:'1'});
  async function proof(e, network) {
    const claim = ['engellektuel-consent-network-v1', site.key, site.origin, e.eventId, issued, network].join('\n');
    const sig = await crypto.subtle.sign('Ed25519', keys.privateKey, new TextEncoder().encode(claim));
    return [issued, network, Buffer.from(sig).toString('hex')].join('.');
  }
  function submit(e, attestation) {
    const headers = {Origin:site.origin, 'cf-connecting-ip':direct};
    if (attestation) headers['X-Engellektuel-Consent-Network'] = attestation;
    return request('c/'+site.key+'/events','POST',e,'',headers);
  }
  for (let n = 0; n < 120; n++) {
    const e = event();
    assert.equal((await submit(e, await proof(e, networkA))).status,204);
    assert.equal((await submit(event())).status,204);
  }
  const extra = event();
  assert.equal((await submit(extra, await proof(extra, networkA))).status,429);
  const other = event();
  assert.equal((await submit(other, await proof(other, networkB))).status,204);
  assert.equal((await submit(event())).status,429);
  assert.equal((await submit(event(), await proof(other, networkB))).status,429);
  assert.equal((await submit(event(), [issued, networkB, '0'.repeat(128)].join('.'))).status,429);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM hub_events').get().n,241);
  const buckets = sql.prepare('SELECT bucket FROM hub_limits').all().map(row => row.bucket);
  assert.ok(buckets.every(bucket => ![networkA, networkB, direct].some(value => bucket.includes(value))));
});
