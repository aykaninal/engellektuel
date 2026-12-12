import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {dispatchFeedback,dispatchSignup,handleSupportMail} from '../feedback-mail.mjs';

const signups='hub_signup_notifications';
const removals='hub_site_removals';
const central='https://hub.example/api/central/support-mail/';
const relayPath='/?rest_route=/engellektuel/v1/destek-postasi';
const relayUrls=['https://www.engellektuel.com','https://engellektuel.com'].map(host=>host+relayPath);

function setup(t) {
  const sql=new DatabaseSync(':memory:');
  t.after(()=>sql.close());
  sql.exec('PRAGMA foreign_keys=ON');
  const folder=new URL('../../drizzle/',import.meta.url);
  for (const file of readdirSync(folder).filter(name=>name.endsWith('.sql')).sort()) {
    sql.exec(readFileSync(new URL(file,folder),'utf8'));
  }
  function prepare(query,args=[]) {
    const stmt=sql.prepare(query);
    return {
      bind(...values){return prepare(query,values);}, first(){return stmt.get(...args);},
      run(){return stmt.run(...args);}, all(){return {results:stmt.all(...args)};}
    };
  }
  const owner='member:'+crypto.randomUUID(), siteId=crypto.randomUUID();
  const created='2025-10-30T09:45:00.000Z', removed='2026-12-05T13:20:00.000Z';
  sql.prepare(`INSERT INTO hub_accounts (owner_id,email,first_name,last_name,birth_date,gender,account_type,company_name,phone,password_hash)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).run(owner,'contact@example.test','Sınama','Üyesi','1991-07-16','gender-private','corporate','Deneme AŞ','+90 000 000 5544','secret-credential-fixture');
  sql.prepare(`INSERT INTO hub_sites (site_key,owner_id,origin,site_name,service_mode,policy_version,privacy_url,rate_secret,created_at)
    VALUES (?,?,?,?,?,'1','',?,?)`).run(siteId,owner,'https://fixture.example','Yayın sitesi','accessibility','secret-rate-fixture',created);
  const addSignup=()=>sql.prepare('INSERT INTO hub_signup_notifications(owner_id,site_key,created_at) VALUES(?,?,?)').run(owner,siteId,created);
  const addRemoval=()=>sql.prepare(`INSERT INTO hub_site_removals(site_key,owner_id,owner_email,site_name,origin,service_mode,site_created_at,removed_at,reason,note)
    VALUES(?,?,?,?,?,?,?,?,?,?)`).run(siteId,owner,'contact@example.test','Yayın sitesi','https://fixture.example','accessibility',created,removed,'other','Taşındım.');
  const env={DB:{prepare}};
  const message=(claim,override={})=>{
    const {kind,key,token}=Object.assign({},claim,override);
    const url=new URL('message',central);
    url.search=new URLSearchParams({kind,key});
    const headers=token ? {Authorization:'Bearer '+token} : {};
    return handleSupportMail(new Request(url,{method:'POST',headers}),env);
  };
  const retry=()=>handleSupportMail(new Request(central+'retry',{method:'POST'}),env);
  return {sql,env,owner,siteId,created,removed,addSignup,addRemoval,message,retry};
}

test('official WordPress relay gets only the scoped claim, while the callback returns the event-specific support message',async t=>{
  const f=setup(t);f.addSignup();f.addRemoval();
  const calls=[],packets=[],messages=[],callbackCodes=[];
  f.env.supportTransport=async(url,options)=>{
    const claim=JSON.parse(options.body);
    calls.push({url,method:options.method,redirect:options.redirect});
    packets.push(claim);
    const valid=await f.message(claim);
    callbackCodes.push(valid.status);
    messages.push(await valid.json());
    for (const override of [{token:null},{token:'1'.repeat(64)},{key:claim.kind==='signup'?'member:'+crypto.randomUUID():crypto.randomUUID()},
      {kind:claim.kind==='signup'?'removal':'signup',key:claim.kind==='signup'?f.siteId:f.owner}]) {
      callbackCodes.push((await f.message(claim,override)).status);
    }
    return Response.json({delivered:true,token:claim.token});
  };
  await Promise.all([dispatchSignup(f.env,f.owner),dispatchSignup(f.env,f.owner)]);
  await Promise.all([dispatchFeedback(f.env,f.siteId),dispatchFeedback(f.env,f.siteId)]);
  assert.deepEqual(calls,[{url:relayUrls[0],method:'POST',redirect:'manual'},{url:relayUrls[0],method:'POST',redirect:'manual'}]);
  assert.deepEqual(callbackCodes,[200,404,404,404,404,200,404,404,404,404]);
  assert.deepEqual(packets.map(p=>Object.keys(p).sort()),[['key','kind','token'],['key','kind','token']]);
  assert.deepEqual(packets.map(p=>[p.kind,p.key]),[['signup',f.owner],['removal',f.siteId]]);
  assert.ok(packets.every(p=>/^[a-f0-9]{64}$/.test(p.token)));
  assert.notEqual(packets[0].token,packets[1].token);
  assert.match(messages[0].body,/Sınama Üyesi/); assert.match(messages[0].body,/Deneme AŞ/);
  assert.match(messages[0].body,/contact@example.test/); assert.match(messages[0].body,/Yayın sitesi/);
  assert.match(messages[0].body,/Erişilebilirlik/);assert.match(messages[0].body,/2025-10-30/);
  assert.match(messages[1].body,/Diğer/);assert.match(messages[1].body,/Taşındım/);
  assert.match(messages[1].body,/2025-10-30/);assert.match(messages[1].body,/2026-12-05/);
  const outbound=JSON.stringify([packets,messages]);
  for (const secret of ['1991-07-16','gender-private','+90 000 000 5544','secret-credential-fixture','secret-rate-fixture']) {
    assert.equal(outbound.includes(secret),false,secret);
  }
  for (const table of [signups,removals]) {
    const row=f.sql.prepare('SELECT sent_at,mail_claim,mail_claimed_at FROM '+table).get();
    assert.ok(row.sent_at);assert.equal(row.mail_claim,null);assert.equal(row.mail_claimed_at,null);
  }
  for (const packet of packets) assert.equal((await f.message(packet)).status,404);
  await dispatchSignup(f.env,f.owner);await dispatchFeedback(f.env,f.siteId);
  assert.equal(calls.length,2);
});

test('missing or mismatched acknowledgement leaves event queued; expired claim cannot fetch it and retry issues a new token',async t=>{
  const f=setup(t);f.addSignup();
  const sent=[],receipts=new Set(),envelopes=[];
  let loseReply=true;
  f.env.supportTransport=async(url,options)=>{
    const claim=JSON.parse(options.body);
    envelopes.push({url,claim});
    const response=await f.message(claim);
    if (response.status!==200) return new Response(null,{status:403});
    // Simulate the official WordPress receipt surviving a lost HTTP response.
    if (!receipts.has(claim.key)) {receipts.add(claim.key);sent.push(await response.json());}
    if (loseReply && url===relayUrls[0]) return new Response(null,{status:503});
    return Response.json({delivered:true,token:loseReply?'mismatched':claim.token});
  };
  await dispatchSignup(f.env,f.owner);
  assert.deepEqual(envelopes.map(e=>e.url),relayUrls);
  const previous=envelopes[0].claim;
  assert.equal(previous.token,envelopes[1].claim.token);
  assert.equal(f.sql.prepare('SELECT sent_at FROM hub_signup_notifications').get().sent_at,null);
  await dispatchSignup(f.env,f.owner);assert.equal(envelopes.length,2);
  f.sql.exec('UPDATE hub_signup_notifications SET mail_claimed_at=mail_claimed_at-301');
  assert.equal((await f.message(previous)).status,404);
  loseReply=false;
  assert.equal((await f.retry()).status,204);
  assert.equal(envelopes.length,3);assert.equal(envelopes[2].url,relayUrls[0]);
  assert.notEqual(envelopes[2].claim.token,previous.token);
  assert.ok(f.sql.prepare('SELECT sent_at FROM hub_signup_notifications').get().sent_at);
  assert.equal(sent.length,1);
  assert.equal((await f.message(previous)).status,404);
});

test('retry is globally bounded per minute and never follows redirect or sends to a caller-supplied host',async t=>{
  const f=setup(t);
  t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-05T10:00:00Z')});
  const calls=[];
  f.env.supportTransport=async(url,options)=>{
    calls.push({url,redirect:options.redirect});
    if (url===relayUrls[0]) return new Response(null,{status:302,headers:{Location:'https://thirdparty.example/relay'}});
    return Response.json({delivered:true,token:JSON.parse(options.body).token});
  };
  assert.equal((await f.retry()).status,204);
  f.addRemoval();
  assert.equal((await f.retry()).status,204);
  assert.equal(calls.length,0);
  t.mock.timers.tick(60000);
  const attempts=await Promise.all([f.retry(),f.retry(),f.retry()]);
  assert.deepEqual(attempts.map(r=>r.status),[204,204,204]);
  assert.deepEqual(calls,relayUrls.map(url=>({url,redirect:'manual'})));
  assert.ok(f.sql.prepare('SELECT sent_at FROM hub_site_removals').get().sent_at);
  assert.equal((await handleSupportMail(new Request(central+'retry'),f.env)).status,405);
});
