import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {handleHub} from '../api.mjs';
import {handleSupportMail} from '../feedback-mail.mjs';
import {createHash, createHmac} from 'node:crypto';

const host='https://portal.example';
const profile={email:'TEst@EXAMPLE.test',password:'sample-only-1234',firstName:'Örnek',lastName:'Üye',birthDate:'1980-02-29',gender:'unspecified',accountType:'individual'};
const site={siteName:'Test kaydı',origin:'https://docs.example',serviceMode:'accessibility'};

function service(t) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const migrations=new URL('../../drizzle/',import.meta.url);
  for (const file of readdirSync(migrations).filter(f=>f.endsWith('.sql')).sort()) db.exec(readFileSync(new URL(file,migrations),'utf8'));
  function prepare(sql,args=[]) {
    const statement=db.prepare(sql);
    function run() {
      let rows=[], changes=0;
      if (statement.columns().length) rows=statement.all(...args);
      else changes=Number(statement.run(...args).changes);
      return {results:rows,meta:{changes}};
    }
    return {bind(...values){return prepare(sql,values);},first(){return statement.get(...args);},all:run,run};
  }
  const env={DB:{prepare,async batch(queries) {
    db.exec('BEGIN');
    try {const results=queries.map(q=>q.run());db.exec('COMMIT');return results;}
    catch (error) {db.exec('ROLLBACK');throw error;}
  }}};
  async function send(route,method='GET',data,headers={}) {
    const response=await handleHub(new Request(host+'/api/central/'+route,{method,headers:{'Content-Type':'application/json',Origin:host,...headers},body:data===undefined?undefined:JSON.stringify(data)}),env);
    return {status:response.status,body:await response.json(),setCookie:response.headers.get('set-cookie'),cookie:response.headers.get('set-cookie')?.split(';')[0]};
  }
  return {db,send,env};
}

test('register reserves email, initializes first site, normalizes optional fields, logs in and signs out',async t=>{
  const {db,send}=service(t);
  const created=await send('register','POST',{...profile,companyName:'ignore for individual',site});
  assert.equal(created.status,201,JSON.stringify(created));
  assert.match(created.setCookie,/^__Host-eng_owner=[a-f0-9]{64}; Path=\/; Secure; HttpOnly; SameSite=Lax/);
  const session=(await send('session','GET',undefined,{Cookie:created.cookie})).body;
  assert.equal(session.authType,'member');
  assert.deepEqual(session.profile,{email:'test@example.test',firstName:'Örnek',lastName:'Üye',birthDate:'1980-02-29',gender:'unspecified',accountType:'individual',companyName:'',phone:'',hasPassword:true});
  const list=await send('sites','GET',undefined,{Cookie:created.cookie});
  assert.deepEqual(list.body.sites.map(s=>[s.key,s.siteName,s.serviceMode]),[[created.body.siteKey,site.siteName,'accessibility']]);
  assert.equal((await send('register','POST',{...profile,site})).status,409);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM hub_sites').get().n,1);
  const notices=db.prepare('SELECT n.*,a.email,s.site_name FROM hub_signup_notifications n JOIN hub_accounts a USING(owner_id) JOIN hub_sites s ON s.site_key=n.site_key').all();
  assert.equal(notices.length,1);
  assert.equal(notices[0].email,'test@example.test');
  assert.equal(notices[0].site_key,created.body.siteKey);
  assert.equal(notices[0].site_name,site.siteName);
  assert.ok(notices[0].created_at);
  assert.notEqual(db.prepare('SELECT password_hash FROM hub_accounts').get().password_hash,profile.password);
  assert.notEqual(db.prepare('SELECT session_hash FROM hub_sessions').get().session_hash,created.cookie.split('=')[1]);
  const login=await send('login','POST',{email:profile.email,password:profile.password});
  assert.equal(login.status,200);
  assert.notEqual(login.cookie,created.cookie);
  assert.equal((await send('logout','POST',{}, {Cookie:login.cookie})).status,200);
  assert.equal((await send('profile','GET',undefined,{Cookie:login.cookie})).status,401);
  assert.equal((await send('profile','GET',undefined,{Cookie:created.cookie})).status,200);
});

test('registration validates full profile and rolls back on first-site failure',async t=>{
  const {db,send}=service(t);
  for(const changed of [{birthDate:'2026-02-30'},{birthDate:'2999-12-30'}, {gender:'anything'}, {accountType:'group'}, {site:{...site,siteName:''}}, {site:{...site,serviceMode:'cookies'}}]) {
    assert.equal((await send('register','POST',{...profile,site,...changed})).status,422);
  }
  assert.equal((await send('register','POST',{...profile,site},{Origin:'https://elsewhere.example'})).status,403);
  db.exec("CREATE TRIGGER reject_site BEFORE INSERT ON hub_sites BEGIN SELECT RAISE(ABORT, 'storage interrupted'); END;");
  assert.equal((await send('register','POST',{...profile,site})).status,503);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM hub_accounts').get().n,0);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM hub_signup_notifications').get().n,0);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM hub_sessions').get().n,0);
});

test('owner can edit profile and change credentials, rotating existing sessions',async t=>{
  const {send}=service(t);
  const {cookie}=await send('register','POST',{...profile,site,accountType:'corporate',companyName:'İlk kurum'});
  const headers={Cookie:cookie};
  assert.equal((await send('profile','PATCH',{phone:'+90 (555) 555 0000',companyName:'Örnek kurum'},headers)).body.profile.companyName,'Örnek kurum');
  assert.equal((await send('profile','PATCH',{accountType:'individual'},headers)).body.profile.companyName,'');
  assert.equal((await send('profile','PATCH',{email:'another@example.test'},headers)).status,403);
  assert.equal((await send('profile','PATCH',{password:'new-password-1234',currentPassword:'not correct'},headers)).status,403);
  const changed=await send('profile','PATCH',{email:'another@example.test',password:'new-password-1234',currentPassword:profile.password},headers);
  assert.equal(changed.status,200,JSON.stringify(changed));
  assert.notEqual(changed.cookie,cookie);
  assert.equal((await send('profile','GET',undefined,headers)).status,401);
  assert.equal((await send('profile','GET',undefined,{Cookie:changed.cookie})).body.profile.email,'another@example.test');
  assert.equal((await send('login','POST',{email:profile.email,password:profile.password})).status,401);
  assert.equal((await send('login','POST',{email:'another@example.test',password:'new-password-1234'})).status,200);
});

test('company name is required for business accounts, including profile edits for prior members', async t => {
  const {db,send} = service(t);
  const corporate = {...profile,site,accountType:'corporate'};
  for (const companyName of [undefined, '', '  \t  ', 'x'.repeat(181)]) {
    const response = await send('register','POST',{...corporate,companyName});
    assert.equal(response.status,422);
    assert.equal(response.body.error,'invalid_companyName');
  }
  assert.equal(db.prepare('SELECT count(*) AS n FROM hub_signup_notifications').get().n,0);
  const created = await send('register','POST',{...corporate,companyName:'  Örnek Şirket  '});
  assert.equal(created.status,201);
  assert.equal(created.body.profile.companyName,'Örnek Şirket');
  assert.equal(created.body.profile.phone,'');

  // Older business profiles were allowed to leave the company name blank.
  db.prepare('UPDATE hub_accounts SET company_name=? WHERE email=?').run('',created.body.profile.email);
  const login = await send('login','POST',{email:profile.email,password:profile.password});
  assert.equal(login.status,200);
  const headers = {Cookie:login.cookie};
  assert.equal((await send('profile','GET',undefined,headers)).body.profile.companyName,'');
  assert.equal((await send('profile','PATCH',{firstName:'Yeni'},headers)).body.error,'invalid_companyName');
  assert.equal((await send('profile','PATCH',{companyName:'  Yenilenen şirket '},headers)).body.profile.companyName,'Yenilenen şirket');
  assert.equal((await send('profile','PATCH',{companyName:'  '},headers)).body.error,'invalid_companyName');
  assert.equal((await send('profile','PATCH',{accountType:'individual',companyName:'Eski şirket'},headers)).body.profile.companyName,'');
  assert.equal((await send('profile','PATCH',{accountType:'corporate'},headers)).body.error,'invalid_companyName');
  assert.equal((await send('profile','PATCH',{accountType:'corporate',companyName:'Yeni şirket'},headers)).status,200);
});

test('legacy sign-in preserves owner and site; same email in a new session cannot take it over',async t=>{
  const {send}=service(t);
  const platform={'oai-authenticated-user-email':'platform@example.test','oai-authenticated-user-id':'old-owner'};
  const {body:{site:saved}}=await send('sites','POST',site,platform);
  assert.equal((await send('session','GET',undefined,platform)).body.authType,'platform');
  const {password, ...details}=profile;
  assert.equal((await send('profile','PATCH',{...details,email:'someone@example.test'},platform)).status,422);
  assert.equal((await send('profile','PATCH',{...details,email:'platform@example.test'},platform)).body.profile.hasPassword,false);
  assert.equal((await send('profile','PATCH',{password},platform)).body.profile.hasPassword,true);
  const {cookie}=await send('login','POST',{email:'platform@example.test',password});
  assert.deepEqual((await send('sites','GET',undefined,{Cookie:cookie})).body.sites.map(s=>s.key),[saved.key]);
  const second=await send('register','POST',{...profile,site});
  assert.equal((await send('sites/'+saved.key,'GET',undefined,{Cookie:second.cookie})).status,404);
  assert.equal((await send('profile','PATCH',{email:profile.email,currentPassword:password},{Cookie:cookie})).status,409);
});

test('only one racing password change retains a valid session, expired cookies cannot authorize',async t=>{
  const {db,send}=service(t);
  const {cookie}=await send('register','POST',{...profile,site});
  const attempts=await Promise.all(['fixture-password-one','fixture-password-two'].map(password=>
    send('profile','PATCH',{password,currentPassword:profile.password},{Cookie:cookie})));
  assert.deepEqual(attempts.map(v=>v.status).sort(),[200,409]);
  const latest=attempts.find(v=>v.status===200).cookie;
  assert.equal((await send('profile','GET',undefined,{Cookie:cookie})).status,401);
  assert.equal((await send('profile','GET',undefined,{Cookie:latest})).status,200);
  db.exec('UPDATE hub_sessions SET expires_at=0');
  assert.equal((await send('profile','GET',undefined,{Cookie:latest})).status,401);
});

test('login throttling is enforced before more password checks and does not mix member emails',async t=>{
  const {send}=service(t);
  const attempt=email=>send('login','POST',{email,password:'never-the-password'});
  for(let count=0;count<20;count++) assert.equal((await attempt('one@example.test')).status,401);
  assert.equal((await attempt('one@example.test')).status,429);
  assert.equal((await attempt('two@example.test')).status,401);
});

function attachRecoveryMailbox(env) {
  const messages=[];
  const claimPackets=[];
  env.supportTransport=async (destination,options)=>{
    assert.ok(['engellektuel.com','www.engellektuel.com'].includes(new URL(destination).hostname));
    const packet=JSON.parse(options.body);
    if (packet.kind!=='reset') return Response.json({delivered:true,token:packet.token});
    const token=createHmac('sha256','isolated-wordpress-auth-salt').update('engellektuel-member-reset-v1|'+packet.key).digest('hex');
    const verifier=createHash('sha256').update(token).digest('hex');
    const messageURL=new URL('/api/central/support-mail/message',host);
    messageURL.search=new URLSearchParams({kind:packet.kind,key:packet.key});
    const message=await handleSupportMail(new Request(messageURL,{method:'POST',headers:{
      Authorization:'Bearer '+packet.token,'X-Engellektuel-Reset-Hash':verifier
    }}),env);
    if (message.status===200) {
      messages.push({...await message.json(),token,verifier});
      claimPackets.push(packet);
      return Response.json({delivered:true,token:packet.token});
    }
    return new Response(null,{status:message.status});
  };
  return {messages,claimPackets};
}

test('private password mail, one-time redemption and prior session revocation',async t=>{
  const {db,env,send}=service(t);
  const {messages,claimPackets}=attachRecoveryMailbox(env);
  const {cookie}=await send('register','POST',{...profile,site});
  const start=email=>send('password/forgot','POST',{email,lang:'de'});
  const unknown=await start('absent@example.test');
  const requested=await start(profile.email);
  assert.equal(unknown.status,202);
  assert.deepEqual(unknown,requested);
  assert.deepEqual(requested.body,{ok:true});
  assert.equal(messages.length,1);
  assert.equal(messages[0].recipient,'test@example.test');
  assert.equal(messages[0].lang,'de');
  const {token,verifier}=messages[0];
  const row=db.prepare('SELECT * FROM hub_password_resets').get();
  assert.equal(row.token_hash,verifier);
  assert.ok(!JSON.stringify(row).includes(token));
  assert.equal(row.mail_claim,null);
  assert.ok(row.sent_at);
  const claim=claimPackets[0];
  const retryMessage=await handleSupportMail(new Request(host+'/api/central/support-mail/message?kind=reset&key='+claim.key,{method:'POST',
    headers:{Authorization:'Bearer '+claim.token,'X-Engellektuel-Reset-Hash':verifier}}),env);
  assert.equal(retryMessage.status,404);
  await start(profile.email);
  const passwords=['new-password-one','new-password-two'];
  const reset=(raw,password)=>send('password/reset','POST',{token:raw,password});
  assert.equal((await reset(token,'short')).body.error,'invalid_password');
  const responses=await Promise.all(passwords.map(password=>reset(token,password)));
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,400]);
  assert.equal(responses.find(r=>r.status===400).body.error,'invalid_reset_token');
  assert.equal(db.prepare('SELECT count(*) AS n FROM hub_password_resets').get().n,0);
  assert.equal((await reset(messages[1].token,passwords[0])).status,400);
  assert.equal((await send('profile','GET',undefined,{Cookie:cookie})).status,401);
  assert.equal((await send('login','POST',{email:profile.email,password:profile.password})).status,401);
  const login=await send('login','POST',{email:profile.email,password:passwords[responses.findIndex(r=>r.status===200)]});
  assert.equal(login.status,200);
  assert.equal((await send('sites','GET',undefined,{Cookie:login.cookie})).body.sites[0].siteName,site.siteName);
});

test('invalid, expired, changed-credential and missing-account recovery cannot alter a password',async t=>{
  const {db,env,send}=service(t);
  const {messages}=attachRecoveryMailbox(env);
  const {cookie}=await send('register','POST',{...profile,site});
  const route='password/forgot', input={email:profile.email,lang:'tr'};
  assert.equal((await send(route,'POST',{...input,returnTo:'https://elsewhere.example'})).status,400);
  assert.equal((await send(route,'POST',input,{Origin:'https://elsewhere.example'})).status,403);
  await send(route,'POST',input);
  db.prepare('UPDATE hub_password_resets SET expires_at=0').run();
  const change=token=>send('password/reset','POST',{token,password:'replacement-pass'});
  assert.equal((await change(messages[0].token)).status,400);
  assert.equal((await change('bogus')).body.error,'invalid_reset_token');
  await send(route,'POST',input);
  assert.equal((await send('profile','PATCH',{email:'changed@example.test',currentPassword:profile.password},{Cookie:cookie})).status,200);
  assert.equal((await change(messages[1].token)).body.error,'invalid_reset_token');
  assert.equal((await send('login','POST',{email:'changed@example.test',password:profile.password})).status,200);
  for (let i=0;i<3;i++) assert.equal((await send(route,'POST',{email:'missing@example.test'})).status,202);
  assert.equal((await send(route,'POST',{email:'missing@example.test'})).status,429);
  assert.equal(messages.length,2);
});

test('site owner gets one localized installation mail per added site with their selected method',async t=>{
  const {db,send,env}=service(t);
  const messages=[], packets=[];
  env.supportTransport=async (_destination,options)=>{
    const packet=JSON.parse(options.body);
    packets.push(packet);
    const url=new URL('/api/central/support-mail/message',host);
    url.search=new URLSearchParams({kind:packet.kind,key:packet.key});
    const response=await handleSupportMail(new Request(url,{method:'POST',headers:{Authorization:'Bearer '+packet.token}}),env);
    assert.equal(response.status,200);
    if(packet.kind==='site') {
      const claim=db.prepare('SELECT mail_claim FROM hub_site_owner_mail WHERE site_key=?').get(packet.key);
      assert.equal(claim.mail_claim, createHash('sha256').update(packet.token).digest('hex'));
      messages.push(await response.json());
    }
    return Response.json({delivered:true,token:packet.token});
  };
  const created=await send('register','POST',{...profile,firstName:'Aykan <Tester>',site:{origin:'www.test.example',serviceMode:'accessibility',installMethod:'manual',lang:'tr'}});
  assert.equal(created.status,201,JSON.stringify(created.body));
  assert.equal(messages.length,1);
  const [welcome]=messages;
  assert.match(welcome.subject,/Hoş geldiniz/);
  assert.match(welcome.body,/Merhaba Aykan <Tester>/);
  assert.match(welcome.html,/Merhaba Aykan &lt;Tester&gt;/);
  assert.match(welcome.body,new RegExp('https://engellektuel\\.com/menu\\.js" data-eng-site="'+created.body.siteKey+'" data-service="accessibility" data-icon="brand"'));
  assert.match(welcome.html,/&lt;script/);
  assert.doesNotMatch(welcome.html,/<script\b/i);
  assert.equal(welcome.recipient,'test@example.test');
  assert.doesNotMatch(JSON.stringify(welcome),/sample-only|1980-02-29/);
  const headers={Cookie:created.cookie};
  const second={origin:'http://shop.example',serviceMode:'both',privacyUrl:'https://shop.example/privacy',installMethod:'wordpress',lang:'de'};
  const added=await send('sites','POST',second,headers);
  assert.equal(added.status,201,JSON.stringify(added.body));
  assert.equal(added.body.site.origin,'http://shop.example');
  assert.equal((await send('sites','POST',second,headers)).status,200);
  assert.equal(messages.length,2);
  const wordpress=messages[1];
  assert.match(wordpress.subject,/Ihre Website wurde hinzugefügt/);
  assert.match(wordpress.body,/WordPress-Plugin/);
  assert.match(wordpress.html,/ZIP-Datei/);
  assert.doesNotMatch(wordpress.body,/<script|\/embed\//);
  assert.match(wordpress.body,new RegExp('site='+added.body.site.key+'#install-card'));
  assert.match(wordpress.html,/href="https:\/\/www\.engellektuel\.com\//);
  assert.deepEqual(packets.map(p=>p.kind).sort(),['signup','site','site']);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM hub_site_owner_mail WHERE sent_at IS NOT NULL').get().n,2);
});

test('new members register with an address and see their chosen method after signing in again', async t => {
  const {send}=service(t);
  const location={origin:'http://www.first.example',serviceMode:'accessibility',installMethod:'wordpress',lang:'tr'};
  const registered=await send('register','POST',{...profile,site:location});
  assert.equal(registered.status,201);
  await send('logout','POST',{}, {Cookie:registered.cookie});
  const login=await send('login','POST',{email:profile.email,password:profile.password});
  assert.equal(login.status,200);
  const headers={Cookie:login.cookie};
  const {body}=await send('sites','GET',undefined,headers);
  assert.deepEqual(body.sites.map(s=>[s.siteName,s.origin,s.installMethod]),[['www.first.example',location.origin,'wordpress']]);
  assert.equal((await send('sites','POST',{origin:'www.second.example',serviceMode:'accessibility',installMethod:'manual'},headers)).status,201);
  const after=(await send('sites','GET',undefined,headers)).body.sites;
  assert.equal(after.find(s=>s.origin==='https://www.second.example').installMethod,'manual');
  assert.equal(after.find(s=>s.key===registered.body.siteKey).installMethod,'wordpress');
});
