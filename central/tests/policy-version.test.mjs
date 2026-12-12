import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {handleHub} from '../api.mjs';

const host = 'https://engellektuel.example';
const origin = 'https://shop.example';
const privacyUrl = origin + '/cookies';
function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const migrations = new URL('../../drizzle/', import.meta.url);
  for (const file of readdirSync(migrations).filter(f => f.endsWith('.sql')).sort()) {
    db.exec(readFileSync(new URL(file,migrations),'utf8'));
  }
  function prepare(sql, values = []) {
    const stmt = db.prepare(sql);
    return {
      bind(...args) { return prepare(sql, args); },
      async first() { return stmt.get(...values) || null; },
      execute() {
        if (stmt.columns().length) return {results:stmt.all(...values)};
        stmt.run(...values);
        return {results:[]};
      }
    };
  }
  const env = {DB:{prepare, async batch(queries) {
    db.exec('BEGIN');
    try {
      const result = queries.map(q => q.execute());
      db.exec('COMMIT');
      return result;
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  }}};
  async function request(path,method,body,owner='owner') {
    const url = host+'/api/central/sites'+(path ? '/'+path : '');
    const response = await handleHub(new Request(url,{method,
      headers:{Origin:host,'Content-Type':'application/json','oai-authenticated-user-id':owner},body:JSON.stringify(body)}),env);
    return {status:response.status, ...(await response.json())};
  }
  return {db,request, history(key) {
    return db.prepare('SELECT policy_version FROM hub_policies WHERE site_key=? ORDER BY rowid').all(key).map(r=>r.policy_version);
  }};
}

test('notice publication increments once per revision and retains receipts for the previous text',async t => {
  const {db,request,history} = setup(t);
  const created = await request('','POST',{origin,privacyUrl});
  assert.equal(created.status,201);
  const {key,policyVersion} = created.site;
  assert.equal(policyVersion,'1');
  db.prepare(`INSERT INTO hub_events
    (site_key,event_id,receipt_id,policy_version,action,analytics,marketing,recorded_at)
    VALUES(?,?,?,?,'rejected',0,0,'2026-12-04T10:00:00Z')`).run(key,crypto.randomUUID(),crypto.randomUUID(),policyVersion);

  const publish = (base,url=privacyUrl,owner='owner') => request(key,'PATCH',{privacyUrl:url,expectedPolicyVersion:base},owner);
  const results = await Promise.all([publish('1'),publish('1')]);
  assert.deepEqual(results.map(r=>[r.status,r.site?.policyVersion]),[[200,'2'],[200,'2']]);
  assert.equal((await publish('1')).site.policyVersion,'2');
  assert.equal((await publish('1',privacyUrl+'-other')).status,409);
  assert.equal((await publish('2',privacyUrl+'-changed','another-owner')).status,404);
  assert.equal((await publish('2', privacyUrl+'-changed')).site.policyVersion,'3');
  assert.equal((await publish('1')).status,409);
  assert.equal((await request(key+'/services','PATCH',{serviceMode:'cookies'})).site.policyVersion,'3');
  assert.deepEqual(history(key),['1','2','3']);
  assert.equal(db.prepare('SELECT policy_version FROM hub_events WHERE site_key=?').get(key).policy_version,'1');
});

test('first activation publishes version one and changing only services does not advance it',async t => {
  const {request,history} = setup(t);
  const {key} = (await request('','POST',{origin,serviceMode:'accessibility'})).site;
  assert.deepEqual(history(key),[]);
  const payload = {serviceMode:'both',privacyUrl,expectedPolicyVersion:'1'};
  const services = key+'/services';
  assert.equal((await request(services,'PATCH',payload)).site.policyVersion,'1');
  assert.equal((await request(services,'PATCH',payload)).site.policyVersion,'1');
  assert.equal((await request(services,'PATCH',{serviceMode:'accessibility'})).site.policyVersion,'1');
  assert.equal((await request(services,'PATCH',{serviceMode:'cookies'})).site.policyVersion,'1');
  assert.deepEqual(history(key),['1']);
});

test('automatic numbering respects legacy history, other sites, and numeric versions beyond JS safe integers',async t => {
  const {request,history} = setup(t);
  const legacy = {origin,privacyUrl,policyVersion:'old-release'};
  const first = (await request('','POST',legacy)).site;
  const edit = (key,version) => request(key,'PATCH',{privacyUrl,expectedPolicyVersion:version});
  assert.equal((await edit(first.key,'old-release')).site.policyVersion,'2');
  const legacyNumber = '9007199254740999';
  assert.equal((await request(first.key,'PATCH',{privacyUrl,policyVersion:legacyNumber})).status,200);
  await request(first.key,'PATCH',{privacyUrl,policyVersion:'old-release-b'});
  assert.equal((await edit(first.key,'old-release-b')).site.policyVersion,'9007199254741000');
  const other = (await request('','POST',{origin:'https://other.example',privacyUrl})).site;
  assert.equal((await edit(other.key,'1')).site.policyVersion,'2');
  assert.deepEqual(history(first.key),['old-release','2',legacyNumber,'old-release-b','9007199254741000']);
  const lastNumeric = '9'.repeat(48);
  const capped = (await request('','POST',{origin:'https://archive.example',privacyUrl,policyVersion:lastNumeric})).site;
  assert.equal((await edit(capped.key,lastNumeric)).site.policyVersion,'r2');
  assert.equal((await edit(capped.key,'r2')).site.policyVersion,'r3');
});

test('racing different notice addresses cannot overwrite an update from the same base',async t => {
  const {request, history} = setup(t);
  const {key} = (await request('','POST',{origin,privacyUrl})).site;
  const results = await Promise.all(['-a','-b'].map(suffix =>
    request(key,'PATCH',{privacyUrl:privacyUrl+suffix, expectedPolicyVersion:'1'})));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.deepEqual(history(key),['1','2']);
});

test('saving an installation persists both choices, publishes the first notice once and keeps earlier receipts', async t => {
  const {db,request,history} = setup(t);
  const {site} = await request('','POST',{origin});
  assert.equal(site.serviceMode,'accessibility');
  assert.equal(site.launcherIcon,'brand');
  const save = (base,serviceMode,launcherIcon,extra={},owner) => request(site.key+'/installation','POST',{
    expectedServiceMode:base.serviceMode,expectedLauncherIcon:base.launcherIcon,expectedPolicyVersion:base.policyVersion,
    serviceMode,launcherIcon,...extra
  },owner);
  const connectedAt = '2026-12-04T10:00:00Z';
  db.prepare('UPDATE hub_sites SET connected_at=? WHERE site_key=?').run(connectedAt,site.key);
  assert.equal((await save(site,'both','eye')).status,422);
  assert.equal((await save(site,'cookies','person',{privacyUrl:'http://site.test'})).status,422);
  assert.equal((await save(site,'accessibility','eye',{},'another-owner')).status,404);
  assert.equal((await save(site,'accessibility','retired')).status,422);
  assert.equal((await save(site,'accessibility','eye',{extra:true})).status,400);
  assert.equal((await save(site,'disabled','eye')).status,422);
  assert.deepEqual(history(site.key),[]);
  const updated = (await save(site,'accessibility','eye')).site;
  assert.equal(updated.connectedAt,connectedAt);
  assert.equal((await save(site,'accessibility','eye')).status,200);
  const raced = await Promise.all([save(updated,'cookies','eye',{privacyUrl}),save(updated,'both','person',{privacyUrl})]);
  assert.deepEqual(raced.map(r=>r.status).sort(),[200,409]);
  assert.equal(raced.find(r=>r.status===409).error,'installation_conflict');
  const active = raced.find(r=>r.status===200).site;
  assert.equal(active.connectedAt,null);
  assert.equal(active.privacyUrl,privacyUrl);
  assert.equal(active.policyVersion,'1');
  assert.deepEqual(history(site.key),['1']);
  const cookieMode = (await save(active,'cookies','eye')).site;
  assert.equal(cookieMode.serviceMode,'cookies');
  assert.equal(cookieMode.launcherIcon,'eye');
  assert.equal((await save(cookieMode,'cookies','eye',{privacyUrl:privacyUrl+'-changed'})).status,409);
  db.prepare(`INSERT INTO hub_events (site_key,event_id,receipt_id,policy_version,action,analytics,marketing,recorded_at)
    VALUES(?,?,?,'1','rejected',0,0,?)`).run(site.key,crypto.randomUUID(),crypto.randomUUID(),connectedAt);
  const accessOnly = (await save(cookieMode,'accessibility','eye')).site;
  assert.equal(accessOnly.privacyUrl,privacyUrl);
  const published = (await request(site.key,'PATCH',{expectedPolicyVersion:'1',privacyUrl:privacyUrl+'-v2'})).site;
  assert.equal((await save(accessOnly,'both','brand')).status,409);
  assert.equal((await save(published,'both','person')).site.policyVersion,'2');
  assert.deepEqual(history(site.key),['1','2']);
  assert.equal(db.prepare('SELECT policy_version FROM hub_events WHERE site_key=?').get(site.key).policy_version,'1');
});
