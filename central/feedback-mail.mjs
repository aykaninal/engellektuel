import {digest} from './digest.mjs';
import {language,homeLanguage} from './site-language.mjs';
import {siteOwnerMessage} from './site-owner-mail.mjs';

// A one-use claim lets the official WordPress mailer fetch just one message.
// Until its acknowledgement arrives, the event stays in the durable outbox.
const officialHosts = ['www.engellektuel.com','engellektuel.com'];
const relayPath = '/?rest_route=/engellektuel/v1/destek-postasi';
const lease = 300;
const workers = {
  site:{table:'hub_site_owner_mail', key:'site_key', time:'created_at'},
  reset:{table:'hub_password_resets', key:'request_id', time:'expires_at'},
  signup:{table:'hub_signup_notifications', key:'owner_id', time:'created_at'},
  removal:{table:'hub_site_removals', key:'site_key', time:'removed_at'}
};
const reasons = {slow:'Sitemi yavaşlatıyor', alternative:'Başka bir ürüne geçtim', dislike:'Beğenmedim', other:'Diğer'};
const services = {accessibility:'Erişilebilirlik', cookies:'Çerez yönetimi', both:'Erişilebilirlik ve çerez yönetimi'};
const idPattern=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const now = () => Math.floor(Date.now()/1000);
function validKey(kind,key) {
  return typeof key==='string' && ((kind==='removal' || kind==='reset' || kind==='site') ? idPattern.test(key) : kind==='signup' && key.startsWith('member:') && idPattern.test(key.slice(7)));
}
function result(status, payload) {
  return new Response(payload && JSON.stringify(payload), {status,headers:{'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'}});
}
async function claimRecord(db,kind,key,storedClaim) {
  const {table,key:column}=workers[kind];
  return db.prepare(`UPDATE ${table} SET mail_claim=?,mail_claimed_at=? WHERE ${column}=? AND sent_at IS NULL ${kind==='reset' ? 'AND expires_at>?' : ''} AND (mail_claimed_at IS NULL OR mail_claimed_at < ?) RETURNING ${column}`)
    .bind(storedClaim,now(),key,...(kind==='reset' ? [now()] : []),now()-lease).first();
}
async function message(db,kind,key,token,resetHash) {
  const claim='m.mail_claim=? AND m.sent_at IS NULL AND m.mail_claimed_at>=?';
  if (kind==='reset') {
    if (!/^[a-f0-9]{64}$/.test(resetHash || '')) return null;
    const row=await db.prepare(`UPDATE hub_password_resets SET token_hash=?
      WHERE request_id=? AND mail_claim=? AND mail_claimed_at>=? AND sent_at IS NULL
        AND expires_at>? AND (token_hash IS NULL OR token_hash=?)
        AND EXISTS (SELECT 1 FROM hub_accounts a WHERE a.owner_id=hub_password_resets.owner_id
          AND a.auth_version=hub_password_resets.auth_version)
      RETURNING lang,(SELECT email FROM hub_accounts a WHERE a.owner_id=hub_password_resets.owner_id) AS recipient,
        (SELECT first_name FROM hub_accounts a WHERE a.owner_id=hub_password_resets.owner_id) AS firstName`)
      .bind(resetHash,key,await digest(token),now()-lease,now(),resetHash).first();
    return row || null;
  }
  if (kind==='site') {
    const row=await db.prepare(`SELECT m.lang,m.occasion,a.email AS recipient,a.first_name,s.site_key,s.origin,s.service_mode,
      s.install_method,s.launcher_icon,(s.member_key_hash IS NOT NULL) AS member_enabled
      FROM hub_site_owner_mail m JOIN hub_sites s ON s.site_key=m.site_key JOIN hub_accounts a ON a.owner_id=s.owner_id
      WHERE m.site_key=? AND s.removed_at IS NULL AND ${claim}`).bind(key,await digest(token),now()-lease).first();
    return row ? siteOwnerMessage(row) : null;
  }
  if (kind==='signup') {
    const row=await db.prepare(`SELECT a.email,a.first_name,a.last_name,a.account_type,a.company_name,s.site_name,s.origin,s.service_mode,m.created_at
      FROM hub_signup_notifications m JOIN hub_accounts a ON a.owner_id=m.owner_id JOIN hub_sites s ON s.site_key=m.site_key
      WHERE m.owner_id=? AND ${claim}`).bind(key,token,now()-lease).first();
    if (!row) return null;
    return {subject:'Engellektuel · Yeni üyelik',body:[
      'Engellektuel’de yeni bir üyelik oluşturuldu.', '',
      'Ad soyad: '+row.first_name+' '+row.last_name, 'Üye e-postası: '+row.email,
      'Hesap türü: '+(row.account_type==='corporate'?'Kurumsal':'Bireysel'),
      ...(row.account_type==='corporate' && row.company_name?['Şirket: '+row.company_name]:[]),
      'Site adı: '+row.site_name, 'Site adresi: '+row.origin, 'Hizmet: '+services[row.service_mode],
      'Üyelik tarihi (UTC): '+row.created_at
    ].join('\n')};
  }
  const row=await db.prepare(`SELECT m.owner_email,m.site_name,m.origin,m.service_mode,m.site_created_at,m.removed_at,m.reason,m.note FROM hub_site_removals m WHERE m.site_key=? AND ${claim}`).bind(key,token,now()-lease).first();
  if (!row) return null;
  return {subject:'Engellektuel · Bir site kaldırıldı',body:[
    'Üye, aşağıdaki siteyi hesabından kaldırdı.', '',
    'Site adı: '+row.site_name, 'Site adresi: '+row.origin, 'Hizmet: '+services[row.service_mode],
    ...(row.owner_email?['Üye e-postası: '+row.owner_email]:[]),
    'Ekleme tarihi (UTC): '+row.site_created_at, 'Kaldırma tarihi (UTC): '+row.removed_at,
    'Kaldırma nedeni: '+reasons[row.reason], ...(row.note?['Üyenin notu: '+row.note]:[])
  ].join('\n')};
}
async function deliver(env,kind,key) {
  if (!env.supportTransport) return;
  const token=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
  const storedClaim=(kind==='reset' || kind==='site') ? await digest(token) : token;
  if (!await claimRecord(env.DB,kind,key,storedClaim)) return;
  const body=JSON.stringify({kind,key,token});
  let sent=false;
  for (const host of officialHosts) {
    try {
      const res=await env.supportTransport('https://'+host+relayPath,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(12000),
        headers:{'Content-Type':'application/json'},body});
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const ack=await res.json();
        if (ack?.delivered===true && ack.token===token) {sent=true;break;}
      }
    } catch { /* A later attempt can use the record once its lease expires. */ }
  }
  if (sent) {
    const {table,key:column}=workers[kind];
    await env.DB.prepare(`UPDATE ${table} SET sent_at=?,mail_claim=NULL,mail_claimed_at=NULL WHERE ${column}=? AND mail_claim=?`)
      .bind(new Date().toISOString(),key,storedClaim).run();
  }
}
function dispatch(env,kind,key) {
  const work=deliver(env,kind,key).catch(()=>{});
  if (env.deferSupportDelivery) { env.deferSupportDelivery(work); return Promise.resolve(); }
  return work;
}
// Enqueue in the same D1 batch as site creation. A duplicate POST creates no new event.
export function siteOwnerMailInsert(db,key,occasion,request,chosenLanguage) {
  return db.prepare(`INSERT INTO hub_site_owner_mail(site_key,occasion,lang,created_at)
    SELECT s.site_key,?,?,s.created_at FROM hub_sites s JOIN hub_accounts a ON a.owner_id=s.owner_id
    WHERE s.site_key=? AND s.removed_at IS NULL ON CONFLICT(site_key) DO NOTHING`)
    .bind(occasion,language(chosenLanguage) || homeLanguage(request),key);
}
export const dispatchSiteOwnerMail=(env,key)=>dispatch(env,'site',key);
export const dispatchPasswordReset=(env,key)=>dispatch(env,'reset',key);
export const dispatchFeedback=(env,key)=>dispatch(env,'removal',key);
export const dispatchSignup=(env,key)=>dispatch(env,'signup',key);

async function drain(env) {
  // If the owner removed the site before mail could be accepted, its instructions no longer apply.
  await env.DB.prepare('DELETE FROM hub_site_owner_mail WHERE sent_at IS NULL AND site_key IN (SELECT site_key FROM hub_sites WHERE removed_at IS NOT NULL)').run();
  await env.DB.prepare('DELETE FROM hub_password_resets WHERE expires_at<=?').bind(now()).run();
  for (const [kind,{table,key,time}] of Object.entries(workers)) {
    const rows=await env.DB.prepare(`SELECT ${key} AS id FROM ${table} WHERE sent_at IS NULL AND (mail_claimed_at IS NULL OR mail_claimed_at<?) ORDER BY ${time} LIMIT 8`).bind(now()-lease).all();
    await Promise.all(rows.results.map(row=>deliver(env,kind,row.id).catch(()=>{})));
  }
}
export async function handleSupportMail(request,env) {
  const path=new URL(request.url).pathname;
  if (request.method!=='POST') return result(405);
  if (path==='/api/central/support-mail/retry') {
    // WP-Cron wakes this queue. The global lease bounds all wakeups to once per minute.
    const slot=Math.floor(now()/60);
    const acquired=await env.DB.prepare('INSERT INTO hub_limits (bucket,hits,expires_at) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET expires_at=excluded.expires_at WHERE hub_limits.expires_at<=? RETURNING hits')
      .bind('support-mail-retry',slot+1,slot).first();
    if (acquired) {
      const job=drain(env).catch(()=>{});
      if(env.deferSupportDelivery) env.deferSupportDelivery(job); else await job;
    }
    return result(204);
  }
  if (path!=='/api/central/support-mail/message') return result(404);
  const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  const {searchParams}=new URL(request.url);
  const kind=searchParams.get('kind'), key=searchParams.get('key');
  if (!token || !validKey(kind,key)) return result(404);
  const data=await message(env.DB,kind,key,token,request.headers.get('X-Engellektuel-Reset-Hash'));
  return data?result(200,data):result(404);
}
