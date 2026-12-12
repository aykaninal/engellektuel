import {digest} from './digest.mjs';
import {language} from './site-language.mjs';
import {dispatchPasswordReset, dispatchSignup, dispatchSiteOwnerMail, siteOwnerMailInsert} from './feedback-mail.mjs';
import {checkMutation, fail, json, methodOnly, readJson} from './http.mjs';

const COOKIE = '__Host-eng_owner';
const SESSION_LIFETIME = 30 * 24 * 60 * 60;
const ENCODER = new TextEncoder();
const PROFILE_FIELDS = ['email','firstName','lastName','birthDate','gender','accountType','companyName','phone'];
const PROFILE_COLUMNS = 'email, first_name AS firstName, last_name AS lastName, birth_date AS birthDate, gender, account_type AS accountType, company_name AS companyName, phone';
const SECRET_COLUMNS = 'password_hash AS passwordHash, owner_id AS owner, auth_version AS authVersion, revision';
const LOGIN_ROUNDS = 100000;
const DUMMY_SALT = 'fc3c0007779e5e830624d7267546bd15';

function hex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('');
}

function randomHex(length) {
  return hex(crypto.getRandomValues(new Uint8Array(length)));
}

async function derivePassword(password,salt) {
  const key = await crypto.subtle.importKey('raw', ENCODER.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bytes = Uint8Array.from(salt.match(/../g), pair => parseInt(pair,16));
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-512',iterations:LOGIN_ROUNDS,salt:bytes},key,256);
  return hex(new Uint8Array(bits));
}

async function passwordHash(password) {
  const salt = randomHex(16);
  return 'p512v1$' + salt + '$' + await derivePassword(password,salt);
}

async function passwordMatches(password,stored) {
  const match = /^p512v1\$([0-9a-f]{32})\$([0-9a-f]{64})$/.exec(stored || '');
  const derived = await derivePassword(password,match?.[1] || DUMMY_SALT);
  const expected = match?.[2] || '0'.repeat(64);
  let difference = 0;
  for (let i=0;i<derived.length;i++) difference |= derived.charCodeAt(i) ^ expected.charCodeAt(i);
  return Boolean(match) && difference===0;
}

function normalizedEmail(value) {
  if (typeof value !== 'string') fail(422,'invalid_email');
  const email=value.trim().toLowerCase();
  if (email.length>254 || !/^[^\s@\u0000-\u001f\u007f]+@[^\s@\u0000-\u001f\u007f]+\.[^\s@\u0000-\u001f\u007f]+$/u.test(email)) fail(422,'invalid_email');
  return email;
}

function checkPassword(value) {
  if (typeof value!=='string' || [...value].length<10 || [...value].length>128) fail(422,'invalid_password');
  return value;
}

function textField(value,field,max,optional=false) {
  if (optional && value==null) return '';
  if (typeof value!=='string') fail(422,'invalid_'+field);
  const text=value.trim();
  if ((!optional && !text) || text.length>max || /[\u0000-\u001f\u007f]/u.test(text)) fail(422,'invalid_'+field);
  return text;
}

function validateProfile(input) {
  const email = normalizedEmail(input.email);
  const firstName = textField(input.firstName,'firstName',100);
  const lastName = textField(input.lastName,'lastName',100);
  const birthDate = input.birthDate;
  const parsedDate = typeof birthDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? new Date(birthDate+'T00:00:00Z') : null;
  if (!parsedDate || !Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0,10)!==birthDate || birthDate<'0001-01-01' || birthDate>new Date().toISOString().slice(0,10)) fail(422,'invalid_birthDate');
  if (!['female','male','other','unspecified'].includes(input.gender)) fail(422,'invalid_gender');
  if (!['individual','corporate'].includes(input.accountType)) fail(422,'invalid_accountType');
  const companyName = input.accountType==='corporate' ? textField(input.companyName,'companyName',180) : '';
  const phone=textField(input.phone,'phone',40,true);
  if (phone && (!/^\+?[\d().\-\s]+$/.test(phone) || !/^\d{5,18}$/.test(phone.replace(/\D/g,'')))) fail(422,'invalid_phone');
  return {email,firstName,lastName,birthDate,gender:input.gender,accountType:input.accountType,companyName,phone};
}

function acceptKeys(input,allowed) {
  if (Object.keys(input).some(key=>!allowed.includes(key))) fail(400,'invalid_request');
}

function publicProfile(row) {
  if (!row) return null;
  return {...Object.fromEntries(PROFILE_FIELDS.map(field=>[field,row[field]])),hasPassword:Boolean(row.passwordHash)};
}

function sessionState(identity) {
  const {profile,authType,platformEmail} = identity;
  return {authenticated:Boolean(identity.owner), authType, profile, displayName:profile ? [profile.firstName,profile.lastName].join(' ') : identity.displayName,
    ...(authType==='platform' ? {platformEmail} : {})};
}

function sessionCookie(value,age=SESSION_LIFETIME) {
  return COOKIE+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
}

function findAccount(db,column,value) {
  return db.prepare('SELECT '+PROFILE_COLUMNS+', '+SECRET_COLUMNS+' FROM hub_accounts WHERE '+column+'=?').bind(value).first();
}

export async function getOwnerIdentity(request,db,platform) {
  const match = /(?:^|;\s*)__Host-eng_owner=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get('cookie') || '');
  if (match) {
    const sessionHash=await digest(match[1]);
    const row=await db.prepare('SELECT '+PROFILE_COLUMNS+', a.password_hash AS passwordHash, a.owner_id AS owner FROM hub_accounts a JOIN hub_sessions s ON s.owner_id=a.owner_id AND s.auth_version=a.auth_version WHERE s.session_hash=? AND s.expires_at>?')
      .bind(sessionHash,Math.floor(Date.now()/1000)).first();
    if (row) return {owner:row.owner,profile:publicProfile(row),authType:'member',platformEmail:'',sessionHash};
  }
  if (platform.owner) {
    const row = await findAccount(db,'owner_id',platform.owner);
    return {owner:platform.owner,profile:publicProfile(row),authType:'platform',platformEmail:platform.email,displayName:platform.displayName};
  }
  return {owner:'',profile:null,authType:null,platformEmail:'',displayName:''};
}

async function limitAccount(request,db,operation,email,limitBuckets) {
  const now=Math.floor(Date.now()/60000);
  const windowStart=Math.floor(now/10)*10;
  const tag='member/'+operation+'/'+windowStart+'/';
  const key=await digest(tag+email);
  const address=request.headers.get('cf-connecting-ip') || 'shared';
  const network=await digest(tag+address);
  await limitBuckets(db,now,[[tag+'email/'+key,operation==='register' ? 10 : 20],[tag+'network/'+network,operation==='register' ? 160 : 600]],windowStart+10);
}

async function sessionInsert(db,owner,authVersion) {
  const token=randomHex(32);
  const now=Math.floor(Date.now()/1000);
  const hash=await digest(token);
  return {token,statements:[
    db.prepare('DELETE FROM hub_sessions WHERE expires_at<=?').bind(now),
    db.prepare(`INSERT INTO hub_sessions (session_hash, owner_id, auth_version, expires_at)
      SELECT ?,owner_id,auth_version,? FROM hub_accounts WHERE owner_id=? AND auth_version=?
      RETURNING owner_id`).bind(hash,now+SESSION_LIFETIME,owner,authVersion),
  ]};
}

function createAccountQuery(db,owner,profile,hashed) {
  return db.prepare(`INSERT INTO hub_accounts
    (owner_id,email,first_name,last_name,birth_date,gender,account_type,company_name,phone,password_hash)
    VALUES (?,?,?,?,?,?,?,?,?,?)`).bind(owner,...PROFILE_FIELDS.map(f=>profile[f]),hashed);
}

async function writeAccount(db,statements,email,owner) {
  try { return await db.batch(statements); }
  catch (err) {
    // D1 can wrap SQLite errors. Verify the conflicting email before reporting it.
    const existing = await db.prepare('SELECT owner_id FROM hub_accounts WHERE email=?').bind(email).first();
    if (existing && existing.owner_id!==owner) fail(409,'email_in_use');
    if (String(err?.message).includes('UNIQUE constraint failed: hub_accounts.owner_id')) fail(409,'profile_conflict');
    throw err;
  }
}

async function register(request,env,input,{prepareSiteCreation,limitBuckets}) {
  const db=env.DB;
  acceptKeys(input,[...PROFILE_FIELDS,'password','site']);
  const profile=validateProfile(input);
  const password=checkPassword(input.password);
  const owner='member:'+crypto.randomUUID();
  const firstSite=prepareSiteCreation(db,owner,input.site);
  await limitAccount(request,db,'register',profile.email,limitBuckets);
  const hashed=await passwordHash(password);
  const session=await sessionInsert(db,owner,1);
  const notice=db.prepare('INSERT INTO hub_signup_notifications(owner_id,site_key,created_at) VALUES(?,?,?)')
    .bind(owner,firstSite.key,firstSite.now);
  const memberMail=siteOwnerMailInsert(db,firstSite.key,'welcome',request,input.site.lang);
  await writeAccount(db,[createAccountQuery(db,owner,profile,hashed),...firstSite.statements,notice,memberMail,...session.statements],profile.email,owner);
  // Delivery is retryable from the committed outbox, independent of the visitor’s account.
  try { await Promise.all([dispatchSignup(env,owner),dispatchSiteOwnerMail(env,firstSite.key)]); } catch { /* record stays pending */ }
  return json({...sessionState({owner,authType:'member',profile:{...profile,hasPassword:true}}),siteKey:firstSite.key},201,{'Set-Cookie':sessionCookie(session.token)});
}

async function login(request,db,input,limitBuckets) {
  acceptKeys(input,['email','password']);
  const email = normalizedEmail(input.email);
  const password=input.password;
  if (typeof password!=='string' || !password.length || [...password].length>128) fail(401,'invalid_credentials');
  await limitAccount(request,db,'login',email,limitBuckets);
  const row=await findAccount(db,'email',email);
  if (!await passwordMatches(password,row?.passwordHash)) fail(401,'invalid_credentials');
  const session=await sessionInsert(db,row.owner,row.authVersion);
  const writes=await db.batch(session.statements);
  if (!writes.at(-1).results.length) fail(409,'profile_conflict');
  return json(sessionState({owner:row.owner,authType:'member',profile:publicProfile(row)}),200,{'Set-Cookie':sessionCookie(session.token)});
}

async function updateProfile(request,db,identity,input,limitBuckets) {
  acceptKeys(input,[...PROFILE_FIELDS,'currentPassword','password']);
  const {owner}=identity;
  const previous=await findAccount(db,'owner_id',owner);
  const profile=validateProfile({...publicProfile(previous),...input});
  const credentialChange=Boolean(input.password) || Boolean(previous && previous.email!==profile.email);
  let hashed=previous?.passwordHash || '';
  if (credentialChange && hashed) {
    if (typeof input.currentPassword!=='string' || [...input.currentPassword].length>128) fail(403,'wrong_password');
    await limitAccount(request,db,'password',previous.email,limitBuckets);
    if (!await passwordMatches(input.currentPassword,hashed)) fail(403,'wrong_password');
  } else if (!hashed) {
    if (identity.authType!=='platform') fail(403,'forbidden');
    if (identity.platformEmail && profile.email!==normalizedEmail(identity.platformEmail)) fail(422,'invalid_email');
  }
  if (input.password) hashed=await passwordHash(checkPassword(input.password));
  const assignments='email=?,first_name=?,last_name=?,birth_date=?,gender=?,account_type=?,company_name=?,phone=?,password_hash=?';
  const query=previous
    ? db.prepare('UPDATE hub_accounts SET '+assignments+',auth_version=auth_version+?,revision=revision+1 WHERE owner_id=? AND revision=? RETURNING owner_id')
      .bind(...PROFILE_FIELDS.map(k=>profile[k]),hashed,credentialChange ? 1 : 0,owner,previous.revision)
    : createAccountQuery(db,owner,profile,hashed);
  const writes=[query];
  let token;
  if (identity.authType==='member' && credentialChange) {
    token=randomHex(32);
    // Only the transaction which changed the credential may open a new session.
    writes.push(db.prepare(`INSERT INTO hub_sessions(session_hash,owner_id,auth_version,expires_at)
      SELECT ?,owner_id,auth_version,? FROM hub_accounts WHERE owner_id=? AND changes()=1
      RETURNING owner_id`).bind(await digest(token),Math.floor(Date.now()/1000)+SESSION_LIFETIME,owner));
  }
  const result=await writeAccount(db,writes,profile.email,owner);
  if (previous && !result[0].results.length) fail(409,'profile_conflict');
  return json({profile:{...profile,hasPassword:Boolean(hashed)}},200,token ? {'Set-Cookie':sessionCookie(token)} : {});
}

async function passwordRecovery(request,env,operation,input,limitBuckets) {
  const db=env.DB;
  const now=Math.floor(Date.now()/1000);
  const minute=Math.floor(now/60);
  const windowStart=Math.floor(minute/10)*10;
  const bucket='recovery/'+operation+'/'+windowStart+'/';
  const network=await digest(bucket+(request.headers.get('cf-connecting-ip') || 'shared'));
  const buckets=[[bucket+'network/'+network,120]];

  if (operation==='forgot') {
    acceptKeys(input,['email','lang']);
    const email=normalizedEmail(input.email);
    const locale=language(input.lang) || 'tr';
    buckets.push([bucket+'email/'+await digest(bucket+email),3]);
    await limitBuckets(db,minute,buckets,windowStart+10);
    const id=crypto.randomUUID();
    // Use the same DB operation and client response whether or not a password account exists.
    await db.batch([
      db.prepare('DELETE FROM hub_password_resets WHERE expires_at<=?').bind(now),
      db.prepare(`INSERT INTO hub_password_resets(request_id,owner_id,auth_version,lang,expires_at)
        SELECT ?,owner_id,auth_version,?,? FROM hub_accounts WHERE email=? AND password_hash<>''`)
        .bind(id,locale,now+1800,email)
    ]);
    await dispatchPasswordReset(env,id);
    return json({ok:true},202);
  }

  acceptKeys(input,['token','password']);
  await limitBuckets(db,minute,buckets,windowStart+10);
  if (typeof input.token!=='string' || !/^[a-f0-9]{64}$/.test(input.token)) fail(400,'invalid_reset_token');
  const password=checkPassword(input.password);
  const hash=await digest(input.token);
  const reset=await db.prepare(`SELECT r.request_id,r.owner_id,r.auth_version
    FROM hub_password_resets r JOIN hub_accounts a ON a.owner_id=r.owner_id AND a.auth_version=r.auth_version
    WHERE r.token_hash=? AND r.expires_at>?`).bind(hash,now).first();
  if (!reset) fail(400,'invalid_reset_token');
  const hashed=await passwordHash(password);
  // Compare both credential version and live token again inside the write transaction.
  const [changed]=await db.batch([
    db.prepare(`UPDATE hub_accounts SET password_hash=?,auth_version=auth_version+1,revision=revision+1
      WHERE owner_id=? AND auth_version=? AND EXISTS
      (SELECT 1 FROM hub_password_resets WHERE request_id=? AND token_hash=? AND expires_at>?)
      RETURNING owner_id`).bind(hashed,reset.owner_id,reset.auth_version,reset.request_id,hash,Math.floor(Date.now()/1000)),
    db.prepare(`DELETE FROM hub_password_resets WHERE owner_id=? AND auth_version<=?
      AND EXISTS (SELECT 1 FROM hub_accounts WHERE owner_id=? AND auth_version>?)`)
      .bind(reset.owner_id,reset.auth_version,reset.owner_id,reset.auth_version)
  ]);
  if (!changed.results.length) fail(400,'invalid_reset_token');
  return json({ok:true});
}

export async function handleOwnerAccount(request,env,resource,identity,helpers) {
  const db=env.DB;
  if (resource==='session') {
    methodOnly(request,['GET']);
    return json(sessionState(identity));
  }
  if (resource==='profile') {
    if (!identity.owner) fail(401,'unauthorized');
    methodOnly(request,['GET','PATCH']);
    if (request.method==='GET') return json({profile:identity.profile});
  } else {
    methodOnly(request,['POST']);
  }
  checkMutation(request);
  const input=await readJson(request,8192);
  if (resource==='forgot' || resource==='reset') return passwordRecovery(request,env,resource,input,helpers.limitBuckets);
  if (resource==='logout') {
    acceptKeys(input,[]);
    if (identity.sessionHash) await db.prepare('DELETE FROM hub_sessions WHERE session_hash=?').bind(identity.sessionHash).run();
    return json({authenticated:false},200,{'Set-Cookie':sessionCookie('',0)});
  }
  if (resource==='register') return register(request,env,input,helpers);
  if (resource==='login') return login(request,db,input,helpers.limitBuckets);
  return updateProfile(request,db,identity,input,helpers.limitBuckets);
}
