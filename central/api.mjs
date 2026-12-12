import { dispatchFeedback, dispatchSiteOwnerMail, siteOwnerMailInsert } from './feedback-mail.mjs';
import {verifyProjectSignature} from './member-directory.mjs';
import {getOwnerIdentity, handleOwnerAccount} from './accounts.mjs';
import {ApiError, fail, json, methodOnly, privateHeaders, checkMutation, readJson} from './http.mjs';
import { checkNotice, publicNoticeUrl } from './notice-check.mjs';
import { homepage, scanCookieSite } from './cookie-scan.mjs';
import { POLL_WINDOW_MS, scanBrowserCookies } from './browser-cookie-scan.mjs';
import { accessSnapshot } from './access-snapshot.mjs';
import { scanLighthouseSite } from './lighthouse-scan.mjs';
import { scanAccessibilitySite } from './access-scan.mjs';

/** Private operations accept a member session or the original Sites identity. */
const BASE = '/api/central';
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const POLICY = /^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/;
const ACTIONS = ['accepted', 'rejected', 'custom', 'withdrawn'];
const SERVICE_MODES = ['both', 'accessibility', 'cookies'];
const LAUNCHER_ICONS = ['person', 'brand', 'eye'];
const PURPOSES = ['functional', 'analytics', 'performance', 'marketing'];
const PAGE_SIZE = 25;
const SAVED_ICON = `CASE WHEN launcher_icon IN ('person','eye') THEN launcher_icon ELSE 'brand' END`;
const SITE_FIELDS = `site_key AS key, origin, COALESCE(NULLIF(site_name,''),substr(origin,instr(origin,'://')+3)) AS siteName, install_method AS installMethod, policy_version AS policyVersion, privacy_url AS privacyUrl, created_at AS createdAt, connected_at AS connectedAt, service_mode AS serviceMode, ${SAVED_ICON} AS launcherIcon, (member_key_hash IS NOT NULL) AS memberEnabled`;
const EVENT_FIELDS = 'event_id AS eventId, receipt_id AS receiptId, action, functional, analytics, performance, marketing, policy_version AS policyVersion, recorded_at AS recordedAt, username';
const utf8 = new TextEncoder();
function ownerId(request) {
  const id = request.headers.get('oai-authenticated-user-id') || '';
  return id.length <= 512 ? id : '';
}

function displayName(request) {
  const raw = request.headers.get('oai-authenticated-user-full-name');
  if (raw && raw.length <= 1024) {
    if (request.headers.get('oai-authenticated-user-full-name-encoding') !== 'percent-encoded-utf-8') return raw;
    try { return decodeURIComponent(raw); } catch { /* fall back to email */ }
  }
  return request.headers.get('oai-authenticated-user-email') || '';
}

function exactKeys(object, keys) {
  return Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
}

function httpsUrl(value, error) {
  if (typeof value !== 'string' || value.length > 1700 || !/^https:\/\//i.test(value.trim())) fail(422, error);
  let url;
  try { url = new URL(value.trim()); } catch { fail(422, error); }
  if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) fail(422, error);
  return url;
}

// Owners of HTTP-only sites may link their own notice without enabling HTTP fetching.
function siteNotice(raw, siteOrigin) {
  if (typeof raw === 'string' && raw.trim().length <= 1700 && /^http:\/\/[^/\\]/i.test(raw.trim())) {
    let url;
    try { url = new URL(raw.trim()); } catch { fail(422,'invalid_notice'); }
    if (url.origin === siteOrigin && !url.username && !url.password) return url.href;
    fail(422,'invalid_notice');
  }
  return httpsUrl(raw, 'invalid_notice').href;
}

function siteOrigin(raw) {
  if (typeof raw !== 'string') fail(422,'invalid_origin');
  const value = raw.trim();
  if (!value || value.length > 1700 || /[\s\\@?#]/u.test(value)) fail(422,'invalid_origin');
  const explicit = /^https?:\/\/[^/]/i.test(value);
  if (!explicit && !/^(?:(?:[^/:.]+\.)+[^/:.]+|localhost|\[[\da-f:.]+\])(?::\d+)?\/?$/iu.test(value)) fail(422,'invalid_origin');
  let url;
  try { url = new URL(explicit ? value : 'https://' + value); } catch { fail(422,'invalid_origin'); }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.pathname !== '/') fail(422,'invalid_origin');
  return url.origin;
}

function policyVersion(value) {
  if (typeof value !== 'string' || !POLICY.test(value)) fail(422, 'invalid_policy');
  return value;
}

function findSite(db, owner, key) {
  return db.prepare(`SELECT ${SITE_FIELDS} FROM hub_sites WHERE owner_id = ? AND site_key = ? AND removed_at IS NULL`).bind(owner, key).first();
}

function serviceMode(value) {
  if (!SERVICE_MODES.includes(value)) fail(422, 'invalid_service_mode');
  return value;
}

export function prepareSiteCreation(db, owner, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail(400,'invalid_request');
  const allowed = ['origin','serviceMode','privacyUrl','policyVersion','siteName','name','installMethod','lang'];
  if (Object.keys(input).some(key => !allowed.includes(key)) || !Object.hasOwn(input,'origin')) fail(400,'invalid_request');
  // Older clients specify only a notice to request the bundled service.
  const defaultMode = input.privacyUrl ? 'both' : 'accessibility';
  const mode = serviceMode(Object.hasOwn(input,'serviceMode') ? input.serviceMode : defaultMode);
  const origin = siteOrigin(input.origin);
  const installMethod = Object.hasOwn(input,'installMethod') ? input.installMethod : 'manual';
  if (!['manual','wordpress'].includes(installMethod)) fail(422,'invalid_install_method');
  if (Object.hasOwn(input,'siteName') && Object.hasOwn(input,'name')) fail(400,'invalid_request');
  const customName = Object.hasOwn(input,'siteName') || Object.hasOwn(input,'name');
  const rawName = customName ? (input.siteName ?? input.name) : new URL(origin).host;
  if (typeof rawName !== 'string' || !rawName.trim() || (customName && [...rawName.trim()].length > 100) ||
      /[\p{Cc}\p{Zl}\p{Zp}]/u.test(rawName)) fail(422,'invalid_site_name');
  const siteName = rawName.trim();
  let policy = ['1', ''];
  if (mode !== 'accessibility' || input.privacyUrl) {
    policy = [policyVersion(Object.hasOwn(input,'policyVersion') ? input.policyVersion : '1'), siteNotice(input.privacyUrl, origin)];
  } else if (Object.hasOwn(input, 'policyVersion') && input.policyVersion !== '1') {
    fail(422,'invalid_policy');
  }
  const [version, notice] = policy;
  const key = crypto.randomUUID();
  const now = new Date().toISOString();
  const statements = [
    db.prepare(`INSERT INTO hub_sites (site_key,owner_id,origin,site_name,service_mode,policy_version,privacy_url,rate_secret,created_at,launcher_icon,install_method)
      VALUES (?,?,?,?,?,?,?,?,?,'brand',?) ON CONFLICT(owner_id,origin) WHERE removed_at IS NULL DO NOTHING`).bind(key, owner, origin, siteName, mode, version, notice, crypto.randomUUID(), now, installMethod),
    db.prepare(`INSERT INTO hub_policies (site_key,policy_version,privacy_url,created_at)
      SELECT site_key,policy_version,privacy_url,created_at FROM hub_sites WHERE site_key=? AND owner_id=? AND privacy_url<>''`).bind(key, owner),
    db.prepare(`SELECT ${SITE_FIELDS} FROM hub_sites WHERE owner_id=? AND origin=? AND removed_at IS NULL`).bind(owner,origin),
  ];
  return {key,now,siteName,mode,version,notice,installMethod,statements};
}

async function createSite(request, env, owner) {
  const db=env.DB;
  const input = await readJson(request);
  const {key,siteName,mode,version,notice,statements} = prepareSiteCreation(db,owner,input);
  const memberMail = siteOwnerMailInsert(db,key,'added',request,input.lang);
  const rows = await db.batch([...statements,memberMail]);
  const site = rows[2].results[0];
  if ((Object.hasOwn(input,'installMethod') && site.installMethod !== input.installMethod) || ((Object.hasOwn(input,'name') || Object.hasOwn(input,'siteName')) && site.siteName !== siteName) || site.serviceMode !== mode || site.policyVersion !== version || site.privacyUrl !== notice) fail(409, 'site_exists');
  if (site.key === key) await dispatchSiteOwnerMail(env,key);
  return json({ site }, site.key === key ? 201 : 200);
}

async function removeSite(request, env, owner, ownerEmail, key) {
  const input = await readJson(request);
  if (!exactKeys(input,['reason']) && !exactKeys(input,['reason','note'])) fail(400,'invalid_request');
  if (!['slow','alternative','dislike','other'].includes(input.reason)) fail(422,'invalid_reason');
  const rawNote = Object.hasOwn(input,'note') ? input.note : '';
  if (typeof rawNote !== 'string') fail(422,'invalid_note');
  const note = rawNote.trim();
  if ([...note].length>1000 || (input.reason==='other' && !note)) fail(422,'invalid_note');
  const db = env.DB;
  const now = new Date().toISOString();
  // The other active installation must still exist at the instant of this write.
  // Keep prior receipts with their original key. Readding the domain gets a fresh key.
  const result = await db.batch([
    db.prepare(`UPDATE hub_sites SET removed_at=?, member_key_hash=NULL
      WHERE site_key=? AND owner_id=? AND removed_at IS NULL AND EXISTS(
        SELECT 1 FROM hub_sites WHERE owner_id=? AND site_key<>? AND removed_at IS NULL)`)
      .bind(now,key,owner,owner,key),
    db.prepare(`INSERT INTO hub_site_removals
      (site_key,owner_id,owner_email,site_name,origin,service_mode,site_created_at,removed_at,reason,note)
      SELECT site_key,owner_id,?,COALESCE(NULLIF(site_name,''),substr(origin,instr(origin,'://')+3)),origin,service_mode,created_at,removed_at,?,?
      FROM hub_sites WHERE site_key=? AND owner_id=? AND removed_at IS NOT NULL AND changes()=1`)
      .bind(ownerEmail,input.reason,note,key,owner),
    db.prepare('SELECT removed_at AS removedAt FROM hub_sites WHERE site_key=? AND owner_id=?').bind(key,owner),
  ]);
  const site = result[2].results[0];
  if (!site) fail(404,'not_found');
  if (!site.removedAt) fail(409,'last_site');
  // The durable feedback snapshot is already committed; dispatch also accepts retries.
  await dispatchFeedback(env,key);
  return json({removed:true});
}

async function saveSiteSettings(db, owner, site, mode, version, notice, launcherIcon) {
  const policyChanged = site.policyVersion !== version || site.privacyUrl !== notice;
  if (policyChanged && site.privacyUrl && site.policyVersion === version) fail(409, 'invalid_policy');
  const install = launcherIcon !== undefined;
  if (!policyChanged && site.serviceMode === mode && (!install || site.launcherIcon === launcherIcon)) return json({site});
  let current = 'owner_id=? AND site_key=? AND removed_at IS NULL AND service_mode=? AND policy_version=? AND privacy_url=?';
  const previous = [owner,site.key,site.serviceMode,site.policyVersion,site.privacyUrl];
  if (install) {
    current += ' AND '+SAVED_ICON+'=?';
    previous.push(site.launcherIcon);
  }
  const statements = [];
  if (policyChanged) {
    // Bind each published version to one URL, and keep both changes in the same transaction.
    statements.push(db.prepare(`INSERT INTO hub_policies (site_key,policy_version,privacy_url,created_at)
      SELECT site_key,?,?,? FROM hub_sites WHERE ${current}
      ON CONFLICT(site_key,policy_version) DO NOTHING`).bind(version,notice,new Date().toISOString(),...previous));
  }
  statements.push(db.prepare(`UPDATE hub_sites SET service_mode=?,policy_version=?,privacy_url=?,
    ${install ? 'launcher_icon=?,' : ''}connected_at=CASE WHEN service_mode=? THEN connected_at ELSE NULL END
    WHERE ${current}${policyChanged ? ' AND changes()=1' : ''}`).bind(mode,version,notice,...(install ? [launcherIcon] : []),mode,...previous));
  statements.push(db.prepare(`SELECT ${SITE_FIELDS} FROM hub_sites WHERE owner_id=? AND site_key=? AND removed_at IS NULL`).bind(owner,site.key));
  const results = await db.batch(statements);
  const updated = results.at(-1).results[0];
  if (!updated) fail(404,'not_found');
  if (updated.serviceMode !== mode || updated.policyVersion !== version || updated.privacyUrl !== notice || (install && updated.launcherIcon !== launcherIcon)) {
    fail(409,install ? 'installation_conflict' : 'invalid_policy');
  }
  return json({site:updated});
}

async function nextPolicyVersion(db, site) {
  // Limit the history to the revision read by this request. Concurrent saves
  // from the same base must calculate the same candidate before the guarded write.
  const history = await db.prepare(`WITH history AS (
    SELECT policy_version AS version FROM hub_policies
    WHERE site_key=? AND rowid <= (SELECT rowid FROM hub_policies WHERE site_key=? AND policy_version=?)
  )
  SELECT COUNT(*) AS total, (SELECT ltrim(version,'0') AS digits FROM history
    WHERE version NOT GLOB '*[^0-9]*' ORDER BY length(ltrim(version,'0')) DESC, digits DESC LIMIT 1) AS highest
  FROM history`).bind(site.key,site.key,site.policyVersion).first();
  const highest = BigInt(history.highest || '0');
  const total = BigInt(history.total);
  const next = String((highest > total ? highest : total) + 1n);
  if (next.length <= 48) return next;
  // An old manually entered 48-digit ceiling cannot be incremented in that field.
  // There are only total stored tokens, so a new r-prefixed token always exists.
  let ordinal = total + 1n;
  while (await db.prepare('SELECT 1 FROM hub_policies WHERE site_key=? AND policy_version=?')
    .bind(site.key,'r'+ordinal).first()) ordinal++;
  return 'r'+ordinal;
}

async function publishNotice(db, owner, site, mode, input, explicitRevision) {
  const notice = siteNotice(input.privacyUrl, site.origin);
  if (Object.hasOwn(input,'policyVersion')) {
    // Existing installations can use their original, explicit-version API.
    return saveSiteSettings(db,owner,site,mode,policyVersion(input.policyVersion),notice);
  }
  const expected = policyVersion(input.expectedPolicyVersion);
  if (expected !== site.policyVersion) {
    if (mode === site.serviceMode && notice === site.privacyUrl) {
      const previous = await db.prepare(`SELECT policy_version AS version FROM hub_policies WHERE site_key=?
        AND rowid < (SELECT rowid FROM hub_policies WHERE site_key=? AND policy_version=?) ORDER BY rowid DESC LIMIT 1`)
        .bind(site.key,site.key,site.policyVersion).first();
      if (previous?.version === expected) return json({site});
    }
    fail(409,'invalid_policy');
  }
  let version = site.policyVersion;
  if (site.privacyUrl && (explicitRevision || notice !== site.privacyUrl)) version = await nextPolicyVersion(db,site);
  return saveSiteSettings(db,owner,site,mode,version,notice);
}

function hasNoticeFields(input, other = []) {
  return exactKeys(input,[...other,'privacyUrl','expectedPolicyVersion']) || exactKeys(input,[...other,'privacyUrl','policyVersion']);
}

async function updateSite(request, db, owner, site) {
  const input = await readJson(request);
  if (!hasNoticeFields(input)) fail(400, 'invalid_request');
  return publishNotice(db,owner,site,site.serviceMode,input,true);
}

async function updateServices(request, db, owner, site) {
  const input = await readJson(request);
  const mode = serviceMode(input.serviceMode);
  if (hasNoticeFields(input,['serviceMode'])) return publishNotice(db,owner,site,mode,input,false);
  if (!exactKeys(input,['serviceMode'])) fail(400,'invalid_request');
  if (mode !== 'accessibility' && !site.privacyUrl) fail(422,'invalid_notice');
  return saveSiteSettings(db,owner,site,mode,site.policyVersion,site.privacyUrl);
}

async function updateInstallation(request, db, owner, site) {
  const input = await readJson(request);
  const fields = ['serviceMode','launcherIcon','expectedServiceMode','expectedLauncherIcon','expectedPolicyVersion'];
  if (!exactKeys(input,fields) && !exactKeys(input,[...fields,'privacyUrl'])) fail(400,'invalid_request');
  const mode = serviceMode(input.serviceMode);
  serviceMode(input.expectedServiceMode);
  if (![input.launcherIcon,input.expectedLauncherIcon].every(icon => LAUNCHER_ICONS.includes(icon))) fail(422,'invalid_launcher_icon');
  if (policyVersion(input.expectedPolicyVersion) !== site.policyVersion) fail(409,'installation_conflict');
  let notice = site.privacyUrl;
  if (Object.hasOwn(input,'privacyUrl')) {
    const submitted = siteNotice(input.privacyUrl, site.origin);
    if (notice && notice !== submitted) fail(409,'installation_conflict');
    if (mode === 'accessibility') fail(422,'invalid_notice');
    notice = submitted;
  }
  if (mode !== 'accessibility' && !notice) fail(422,'invalid_notice');
  if (site.serviceMode !== input.expectedServiceMode || site.launcherIcon !== input.expectedLauncherIcon) {
    if (site.serviceMode === mode && site.launcherIcon === input.launcherIcon && site.privacyUrl === notice) return json({site});
    fail(409,'installation_conflict');
  }
  return saveSiteSettings(db,owner,site,mode,site.policyVersion,notice,input.launcherIcon);
}

async function changeInstallMethod(request, db, owner, site) {
  const input = await readJson(request);
  if (!exactKeys(input, ['installMethod','expectedInstallMethod'])) fail(400,'invalid_request');
  if (![input.installMethod, input.expectedInstallMethod].every(value => ['manual','wordpress'].includes(value))) fail(422,'invalid_install_method');
  const updated = await db.prepare(`UPDATE hub_sites SET install_method=? WHERE owner_id=? AND site_key=? AND removed_at IS NULL
    AND install_method IN (?,?) RETURNING ${SITE_FIELDS}`)
    .bind(input.installMethod, owner, site.key, input.expectedInstallMethod, input.installMethod).first();
  if (!updated) fail(409,'installation_conflict');
  return json({site:updated});
}

async function updateLauncherIcon(request, db, owner, key) {
  const input = await readJson(request);
  if (!exactKeys(input, ['launcherIcon'])) fail(400, 'invalid_request');
  if (!LAUNCHER_ICONS.includes(input.launcherIcon)) fail(422, 'invalid_launcher_icon');
  const site = await db.prepare(`UPDATE hub_sites SET launcher_icon=? WHERE owner_id=? AND site_key=? AND removed_at IS NULL RETURNING ${SITE_FIELDS}`)
    .bind(input.launcherIcon, owner, key).first();
  if (!site) fail(404, 'not_found');
  return json({site});
}

function validateEvent(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) fail(422, 'invalid_request');
  const fields = ['eventId','receiptId','action','policyVersion'];
  const legacyPurposes = ['analytics', 'marketing'];
  const legacy = exactKeys(e, [...fields, ...legacyPurposes]);
  const purposes = legacy ? legacyPurposes : PURPOSES;
  if ((!legacy && !exactKeys(e, [...fields, ...PURPOSES])) || typeof e.eventId !== 'string' || !UUID.test(e.eventId)
      || typeof e.receiptId !== 'string' || !UUID.test(e.receiptId) || !ACTIONS.includes(e.action)
      || !purposes.every(purpose => typeof e[purpose] === 'boolean')
      || typeof e.policyVersion !== 'string' || !POLICY.test(e.policyVersion)) fail(422, 'invalid_request');
  if (e.action === 'accepted' && !purposes.every(purpose => e[purpose])) fail(422, 'invalid_request');
  if ((e.action === 'withdrawn' || e.action === 'rejected') && purposes.some(purpose => e[purpose])) fail(422, 'invalid_request');
  if (legacy) {
    e.functional = false;
    e.performance = false;
  }
  e.eventId = e.eventId.toLowerCase();
  e.receiptId = e.receiptId.toLowerCase();
}

function hex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');
}

async function secretHash(secret) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(secret))));
}

async function manageMemberKey(request, db, owner, site) {
  const input = await readJson(request);
  if (!exactKeys(input,['enabled']) || typeof input.enabled !== 'boolean') fail(400,'invalid_request');
  const secret = input.enabled ? hex(crypto.getRandomValues(new Uint8Array(32))) : undefined;
  const hash = secret ? await secretHash(secret) : null;
  const results = await db.batch([
    db.prepare(`UPDATE hub_sites SET member_key_hash=? WHERE site_key=? AND owner_id=? AND removed_at IS NULL
      AND (? IS NULL OR member_key_hash IS NULL)`).bind(hash,site.key,owner,hash),
    db.prepare(`SELECT ${SITE_FIELDS} FROM hub_sites WHERE site_key=? AND owner_id=? AND removed_at IS NULL`).bind(site.key,owner),
  ]);
  if (!results[1].results.length) fail(404,'not_found');
  if (input.enabled && results[0].meta.changes !== 1) fail(409,'member_key_exists');
  return json({site:results[1].results[0],secret});
}

async function memberReceipt(site, username, browserReceipt) {
  // Use a stable per-site secret independent of the revocable relay credential.
  const key = await crypto.subtle.importKey('raw', utf8.encode(site.rateSecret), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  const message = JSON.stringify(['member-receipt-v1',username,browserReceipt]);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC',key,utf8.encode(message))).subarray(0,16);
  // UUIDv8 keeps these receipts disjoint from browser-generated UUIDv4 receipts.
  bytes[6] = (bytes[6] & 15) | 128;
  bytes[8] = (bytes[8] & 63) | 128;
  const id = hex(bytes);
  return [id.slice(0,8),id.slice(8,12),id.slice(12,16),id.slice(16,20),id.slice(20)].join('-');
}

async function sameEvent(row, event, username, site) {
  // If a successful relay response was lost, the widget can retry anonymously.
  // No existing row is updated. The browser must still supply the same original receipt and decision.
  if (username !== null && row.username !== username) return false;
  let receipt = event.receiptId;
  if (username === null && row.username !== null) receipt = await memberReceipt(site,row.username,receipt);
  return row.receiptId === receipt && row.action === event.action &&
    PURPOSES.every(purpose => Boolean(row[purpose]) === event[purpose]) && row.policyVersion === event.policyVersion;
}

async function consentNetwork(request, site, eventId) {
  const direct = request.headers.get('cf-connecting-ip');
  const proof = request.headers.get('X-Engellektuel-Consent-Network');
  if (!proof) return direct;
  const parts = /^(\d{10})\.([a-f0-9]{64})\.([a-f0-9]{128})$/.exec(proof);
  if (!parts) return direct;
  const [, issued, token, signature] = parts;
  if (Math.abs(Math.floor(Date.now()/1000) - Number(issued)) > 60) return direct;
  const claim = ['engellektuel-consent-network-v1', site.key, site.origin, eventId, issued, token].join('\n');
  try {
    if (await verifyProjectSignature(claim, signature)) return 'relay/' + token;
  } catch { /* A key rotation or discovery outage retains the direct network limit. */ }
  return direct;
}

async function limitWrites(request, db, site, eventId) {
  const minute = Math.floor(Date.now() / 60000);
  const network = await consentNetwork(request, site, eventId);
  const buckets = [[site.key + '/' + minute, 15000]];
  if (network) {
    const key = await crypto.subtle.importKey('raw', utf8.encode(site.rateSecret), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
    const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, utf8.encode(minute + '/' + network)));
    const bucket = Array.from(digest, byte => byte.toString(16).padStart(2,'0')).join('');
    buckets.push([bucket,120]);
  }
  await limitBuckets(db, minute, buckets);
}

async function limitBuckets(db, minute, buckets, expiresAt = minute + 1) {
  const inc = `INSERT INTO hub_limits(bucket,hits,expires_at) VALUES (?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits < ?`;
  const statements = buckets.map(([id,max]) => db.prepare(inc).bind(id, expiresAt, max));
  statements.push(db.prepare('DELETE FROM hub_limits WHERE expires_at <= ?').bind(minute));
  const limits = await db.batch(statements);
  if (!buckets.every((_, index) => limits[index].meta.changes === 1)) fail(429, 'rate_limited');
}

async function scanRateKey(db, minute) {
  // One random HMAC key per minute, shared by all Worker instances and expired with the counters.
  const prefix = 'public-scan/key/' + minute + '/';
  const pattern = prefix + '*';
  const [, row] = await db.batch([
    db.prepare(`INSERT INTO hub_limits (bucket,hits,expires_at)
      SELECT ?,0,? WHERE NOT EXISTS (SELECT 1 FROM hub_limits WHERE bucket GLOB ?)`)
      .bind(prefix + crypto.randomUUID(), minute + 1, pattern),
    db.prepare('SELECT bucket FROM hub_limits WHERE bucket GLOB ? LIMIT 1').bind(pattern),
  ]);
  return crypto.subtle.importKey('raw', utf8.encode(row.results[0].bucket), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
}

async function requesterToken(request, db, minute) {
  const key = await scanRateKey(db, minute);
  const network = request.headers.get('cf-connecting-ip') || 'shared';
  const signature = await crypto.subtle.sign('HMAC', key, utf8.encode(network));
  return hex(new Uint8Array(signature).subarray(0, 16));
}

async function publicScan(request, db, ownHome, scan, {google = false, apiKey} = {}) {
  methodOnly(request, ['POST']);
  checkMutation(request);
  const input = await readJson(request);
  const fields = google ? ['site','locale','publicReport'] : ['site'];
  if (!exactKeys(input, fields) || typeof input.site !== 'string' ||
      (google && (input.publicReport !== true || typeof input.locale !== 'string' || input.locale.length > 16))) fail(400, 'invalid_request');
  const options = {deploymentHost:new URL(request.url).hostname, ownHome, locale:input.locale, apiKey};
  if (!input.site.trim() || input.site.length > 512) return json(await scan('', options));

  const minute = Math.floor(Date.now() / 60000);
  const token = await requesterToken(request, db, minute);
  // A requester who has exhausted their allowance must not use up everybody else's allowance.
  await limitBuckets(db, minute, [['public-scan/requester/' + token, 4]]);
  await limitBuckets(db, minute, [['public-scan/all/' + minute, 30]]);

  return json(await scan(input.site, options));
}

async function publicBrowserScan(request, db) {
  methodOnly(request, ['POST']);
  checkMutation(request);
  const input = await readJson(request);
  const poll = Object.hasOwn(input, 'startedAt');
  if (!exactKeys(input, poll ? ['site','publicReport','startedAt'] : ['site','publicReport']) ||
      input.publicReport !== true || typeof input.site !== 'string') fail(400, 'invalid_request');
  const home = homepage(input.site);
  if (!home) return json({status:'invalid'});
  const now = Date.now();
  const startedAt = poll ? input.startedAt : now;
  if (!Number.isSafeInteger(startedAt) || startedAt < 0 || startedAt > now + 10000) fail(400, 'invalid_request');
  if (now - startedAt > POLL_WINDOW_MS) return json({status:'timeout'});
  const minute = Math.floor(now / 60000);
  const bucket = 'browser-scan/' + (poll ? 'poll/' : 'start/');
  const token = await requesterToken(request, db, minute);
  await limitBuckets(db, minute, [[bucket + token, poll ? 6 : 2]]);
  await limitBuckets(db, minute, [[bucket + 'all/' + minute, poll ? 10 : 4]]);
  if (!poll) {
    // Keep a rolling day below the shared provider's 1,000-scan allowance.
    const hour = Math.floor(minute / 60);
    await limitBuckets(db, minute, [[bucket + 'hour/' + hour, 39]], (hour + 1) * 60);
  }
  const result = await scanBrowserCookies(home, {startedAt, poll});
  if (result.status === 'rate_limited') fail(429, 'rate_limited');
  return result.status === 'running' ? json(result, 202, {'Retry-After':String(result.retryAfter)}) : json(result);
}

async function inspectNotice(request, db, owner) {
  const input = await readJson(request);
  if (!exactKeys(input,['origin']) && !exactKeys(input,['origin','privacyUrl'])) fail(400,'invalid_request');
  const origin = siteOrigin(input.origin);
  if (!publicNoticeUrl(new URL(origin))) fail(422,'invalid_origin');
  let privacyUrl = '';
  if (Object.hasOwn(input,'privacyUrl') && input.privacyUrl !== '') {
    const url = httpsUrl(input.privacyUrl,'invalid_notice');
    if (!publicNoticeUrl(url)) fail(422,'invalid_notice');
    privacyUrl = url.href;
  }
  const minute = Math.floor(Date.now() / 60000);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', utf8.encode(minute + '/' + owner)));
  const bucket = Array.from(digest, byte => byte.toString(16).padStart(2,'0')).join('');
  await limitBuckets(db, minute, [['notice/owner/' + bucket, 6], ['notice/all/' + minute, 90]]);
  return json(await checkNotice(origin, privacyUrl, {deploymentHost:new URL(request.url).hostname}));
}

async function storeEvent(request, db, site, e, username = null, keyHash = null) {
  if (site.serviceMode === 'accessibility') fail(409,'cookies_disabled');
  validateEvent(e);
  if (username !== null) e.receiptId = await memberReceipt(site,username,e.receiptId);
  const get = db.prepare(`SELECT ${EVENT_FIELDS} FROM hub_events WHERE site_key=? AND event_id=?`).bind(site.key,e.eventId);
  const old = await get.first();
  if (old) {
    if (!await sameEvent(old,e,username,site)) fail(409,'conflict');
    // A stale cached page must not release old consent-gated tags after a policy change.
    if (site.policyVersion !== e.policyVersion) fail(409,'invalid_policy');
    return;
  }
  if (site.policyVersion !== e.policyVersion) fail(409,'invalid_policy');
  if (username === null) await limitWrites(request, db, site, e.eventId);
  const now = new Date().toISOString();
  const result = await db.batch([
    db.prepare(`INSERT INTO hub_events(site_key,event_id,receipt_id,action,functional,analytics,performance,marketing,policy_version,recorded_at,username)
      SELECT site_key,?,?,?,?,?,?,?,?,?,? FROM hub_sites WHERE site_key=? AND removed_at IS NULL AND policy_version=? AND service_mode IN ('both','cookies') AND (? IS NULL OR member_key_hash=?)
      ON CONFLICT(site_key,event_id) DO NOTHING`).bind(e.eventId,e.receiptId,e.action,+e.functional,+e.analytics,+e.performance,+e.marketing,e.policyVersion,now,username,site.key,e.policyVersion,keyHash,keyHash),
    db.prepare(`UPDATE hub_sites SET connected_at=? WHERE site_key=? AND removed_at IS NULL AND connected_at IS NULL
      AND service_mode IN ('both','cookies') AND EXISTS(SELECT 1 FROM hub_events WHERE site_key=? AND event_id=?)`).bind(now,site.key,site.key,e.eventId),
    get,
  ]);
  if (!result[2].results.length) fail(409,'invalid_policy');
  if (!await sameEvent(result[2].results[0],e,username,site)) fail(409,'conflict');
}

async function memberEvent(request, db, key) {
  if (new URL(request.url).protocol !== 'https:' || request.headers.has('Origin')) fail(403,'forbidden');
  methodOnly(request,['POST']);
  const bearer = /^Bearer ([a-f0-9]{64})$/i.exec(request.headers.get('Authorization') || '');
  if (!bearer) fail(401,'unauthorized');
  const hash = await secretHash(bearer[1]);
  const site = await db.prepare(`SELECT site_key AS key, policy_version AS policyVersion, service_mode AS serviceMode, rate_secret AS rateSecret
    FROM hub_sites WHERE site_key=? AND removed_at IS NULL AND member_key_hash=?`).bind(key,hash).first();
  if (!site) fail(401,'unauthorized');
  if (site.serviceMode === 'accessibility') fail(409,'cookies_disabled');
  const minute = Math.floor(Date.now() / 60000);
  await limitBuckets(db,minute,[[`member/${key}/${minute}`,15000]]);
  const input = await readJson(request);
  if (!exactKeys(input,['event','username'])) fail(400,'invalid_request');
  const {username} = input;
  if (typeof username !== 'string' || username.length === 0 || username !== username.trim() ||
      [...username].length > 80 || /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(username)) fail(422,'invalid_username');
  await storeEvent(request,db,site,input.event,username,hash);
  return new Response(null,{status:204,headers:privateHeaders});
}

function corsFor(origin, method) {
  return {
    'Cache-Control':'no-store', 'Vary':'Origin', 'X-Content-Type-Options':'nosniff',
    'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Methods':method + ', OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type', 'Access-Control-Max-Age':'600',
  };
}

async function publicApi(request, db, key, resource) {
  const site = await db.prepare(`SELECT ${SITE_FIELDS}, rate_secret AS rateSecret FROM hub_sites WHERE site_key=? AND removed_at IS NULL`).bind(key).first();
  if (!site) fail(404,'not_found');
  let origin = request.headers.get('Origin');
  if (!origin && resource==='config' && request.method==='GET' && request.headers.get('Sec-Fetch-Site')==='same-origin') origin = new URL(request.url).origin;
  if (origin !== site.origin) fail(403, 'forbidden');
  const method = resource === 'config' ? 'GET' : 'POST';
  const cors = corsFor(origin,method);
  try {
    methodOnly(request,[method,'OPTIONS']);
    if (request.method === 'OPTIONS') {
      if (request.headers.get('Access-Control-Request-Method') !== method) fail(405,'method_not_allowed');
      return new Response(null,{status:204,headers:cors});
    }
    const params = new URL(request.url).searchParams;
    if (resource === 'config') {
      // Cached loaders from before service selection assume both assets. Returning only the mode
      // makes those versions stop on exclusive installations until their short-lived script refreshes.
      if (params.get('services') !== '1' && site.serviceMode !== 'both') return json({serviceMode:site.serviceMode},200,cors);
      return json({serviceMode:site.serviceMode,policyVersion:site.policyVersion,privacyUrl:site.privacyUrl,
        connected:Boolean(site.connectedAt),memberEnabled:site.serviceMode !== 'accessibility' && Boolean(site.memberEnabled),launcherIcon:site.launcherIcon},200,cors);
    }
    if (resource === 'events') {
      await storeEvent(request,db,site,await readJson(request));
    } else {
      const mode = params.get('mode') ?? 'both';
      if (mode !== site.serviceMode) fail(409,'service_changed');
      if (!site.connectedAt) await db.prepare('UPDATE hub_sites SET connected_at=? WHERE site_key=? AND removed_at IS NULL AND connected_at IS NULL AND service_mode=?').bind(new Date().toISOString(),key,mode).run();
    }
    return new Response(null,{status:204,headers:cors});
  } catch (e) {
    return errorResponse(e,cors);
  }
}

function filters(params) {
  const clauses = [];
  const values = [];
  const action = params.get('action') || '';
  if (action) {
    if (!ACTIONS.includes(action)) fail(422,'invalid_filters');
    clauses.push('action=?');
    values.push(action);
  }
  const from = params.get('from') || '';
  const to = params.get('to') || '';
  for (const day of [from,to].filter(Boolean)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) fail(422,'invalid_filters');
    const parsed = new Date(day + 'T00:00:00.000Z');
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10)!==day) fail(422,'invalid_filters');
  }
  if (from && to && from>to) fail(422,'invalid_filters');
  if (from) { clauses.push('recorded_at>=?'); values.push(from+'T00:00:00.000Z'); }
  if (to) { clauses.push('recorded_at<=?'); values.push(to+'T23:59:59.999Z'); }
  return {sql: clauses.length ? ' AND '+clauses.join(' AND ') : '', values};
}

function decision(row) {
  return {...row, functional:Boolean(row.functional), analytics:Boolean(row.analytics),
    performance:Boolean(row.performance), marketing:Boolean(row.marketing)};
}

async function report(db, owner, site, query) {
  const history = filters(query);
  let page = Number(query.get('page') || 1);
  if (!Number.isSafeInteger(page) || page<1 || page>10000000) fail(422,'invalid_filters');
  const access = 'site_key=(SELECT site_key FROM hub_sites WHERE owner_id=? AND site_key=? AND removed_at IS NULL)';
  const rows = await db.batch([
    db.prepare(`SELECT action,COUNT(*) AS count FROM hub_events
      WHERE sequence IN (SELECT MAX(sequence) FROM hub_events WHERE ${access} AND policy_version=? GROUP BY receipt_id)
      GROUP BY action`).bind(owner,site.key,site.policyVersion),
    db.prepare(`SELECT COUNT(*) AS count FROM hub_events WHERE ${access}${history.sql}`).bind(owner,site.key,...history.values),
    db.prepare(`SELECT ${EVENT_FIELDS} FROM hub_events WHERE ${access}${history.sql} ORDER BY sequence DESC LIMIT ? OFFSET ?`).bind(owner,site.key,...history.values,PAGE_SIZE,(page-1)*PAGE_SIZE),
  ]);
  const counts = Object.fromEntries(ACTIONS.map(action=>[action,0]));
  for (const row of rows[0].results) counts[row.action] = row.count;
  return json({site,counts,events:rows[2].results.map(decision),total:rows[1].results[0].count,page,pageSize:PAGE_SIZE});
}

async function exportCsv(db, owner, site, query) {
  const history = filters(query);
  const access = 'site_key=(SELECT site_key FROM hub_sites WHERE owner_id=? AND site_key=? AND removed_at IS NULL)';
  const maximum = await db.prepare(`SELECT MAX(sequence) AS last FROM hub_events WHERE ${access}${history.sql}`).bind(owner,site.key,...history.values).first();
  // Bound by a high-water mark so decisions collected while downloading are not mixed in.
  let cursor = maximum.last;
  function csvRow(values) {
    return values.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')+'\r\n';
  }
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(utf8.encode('\uFEFF' + csvRow(['recorded_at_utc','action','analytics','marketing','policy_version','receipt_id','event_id','functional','performance','username'])));
    },
    async pull(controller) {
      if (cursor == null) { controller.close(); return; }
      const {results} = await db.prepare(`SELECT sequence, ${EVENT_FIELDS} FROM hub_events WHERE ${access}${history.sql}
        AND sequence<=? ORDER BY sequence DESC LIMIT 500`).bind(owner,site.key,...history.values,cursor).all();
      if (!results.length) { controller.close(); return; }
      const lines = results.map(r=>{
        // Neutralize spreadsheet formulas, including triggers normalized by some readers.
        const name = r.username || '';
        const cell = /^[=+@-]/.test(name.normalize('NFKC').trimStart()) ? "'"+name : name;
        return csvRow([r.recordedAt,r.action,r.analytics,r.marketing,r.policyVersion,r.receiptId,r.eventId,r.functional,r.performance,cell]);
      });
      cursor = results.length<500 ? null : results[results.length-1].sequence-1;
      controller.enqueue(utf8.encode(lines.join('')));
    },
  });
  return new Response(body,{headers:{...privateHeaders,'Content-Type':'text/csv; charset=utf-8',
    'Content-Disposition':'attachment; filename="engellektuel-'+site.key+'-'+new Date().toISOString().slice(0,10)+'.csv"'}});
}

function errorResponse(error, headers = {}) {
  if (!(error instanceof ApiError)) return json({error:'unavailable'},503,headers);
  const extra = error.status === 429 ? {'Retry-After':'60'} : {};
  return json({error:error.message},error.status,{...headers,...extra});
}

export async function handleHub(request, env, {ownHome} = {}) {
  try {
    const url = new URL(request.url);
    const segments = url.pathname.slice(BASE.length).split('/').filter(Boolean);
    if (!url.pathname.startsWith(BASE+'/')) fail(404,'not_found');
    const [resource,key,sub] = segments;
    if (segments.length === 1 && resource === 'lighthouse-scan') {
      return await publicScan(request, env.DB, ownHome, scanLighthouseSite, {google:true,apiKey:env.PAGESPEED_API_KEY});
    }
    if (segments.length === 1 && resource === 'access-snapshot') return await publicScan(request, env.DB, ownHome, accessSnapshot);
    if (segments.length===1 && resource==='browser-cookie-scan') return await publicBrowserScan(request, env.DB);
    if (segments.length===1 && (resource==='cookie-scan' || resource==='access-scan')) {
      return await publicScan(request, env.DB, ownHome, resource==='cookie-scan' ? scanCookieSite : scanAccessibilitySite);
    }
    if (resource==='c' && segments.length===3 && UUID.test(key) && ['events','connected','config'].includes(sub)) {
      return await publicApi(request,env.DB,key.toLowerCase(),sub);
    }
    if (resource==='member-events' && segments.length===2 && UUID.test(key)) {
      return await memberEvent(request,env.DB,key.toLowerCase());
    }
    if (resource==='password' && segments.length===2 && (key==='forgot' || key==='reset')) {
      return await handleOwnerAccount(request,env,key,null,{limitBuckets});
    }
    const identity = await getOwnerIdentity(request, env.DB, {
      owner:ownerId(request), displayName:displayName(request),
      email:request.headers.get('oai-authenticated-user-email') || '',
    });
    if (segments.length===1 && ['session','register','login','logout','profile'].includes(resource)) {
      return await handleOwnerAccount(request,env,resource,identity,{prepareSiteCreation,limitBuckets});
    }
    const owner = identity.owner;
    if (!owner) fail(401,'unauthorized');
    if (resource === 'notice-check' && segments.length === 1) {
      methodOnly(request,['POST']);
      checkMutation(request);
      return await inspectNotice(request,env.DB,owner);
    }
    if (resource !== 'sites') fail(404,'not_found');
    if (segments.length === 1) {
      methodOnly(request,['GET','POST']);
      if (request.method==='POST') { checkMutation(request); return await createSite(request,env,owner); }
      const {results} = await env.DB.prepare(`SELECT ${SITE_FIELDS} FROM hub_sites WHERE owner_id=? AND removed_at IS NULL ORDER BY created_at DESC, site_key`).bind(owner).all();
      return json({sites:results});
    }
    if (!UUID.test(key) || segments.length>3) fail(404,'not_found');
    if (segments.length===2 && request.method==='DELETE') {
      checkMutation(request);
      return await removeSite(request,env,owner,identity.profile?.email || identity.platformEmail || '',key.toLowerCase());
    }
    const site = await findSite(env.DB,owner,key.toLowerCase());
    if (!site) fail(404,'not_found');
    if (segments.length===2) {
      methodOnly(request,['GET','PATCH']);
      if (request.method==='PATCH') { checkMutation(request); return await updateSite(request,env.DB,owner,site); }
      return json({site});
    }
    if (sub==='services') {
      methodOnly(request,['PATCH']);
      checkMutation(request);
      return await updateServices(request,env.DB,owner,site);
    }
    if (sub==='install-method') {
      methodOnly(request,['PATCH']);
      checkMutation(request);
      return await changeInstallMethod(request,env.DB,owner,site);
    }
    if (sub==='installation') {
      methodOnly(request,['POST']);
      checkMutation(request);
      return await updateInstallation(request,env.DB,owner,site);
    }
    if (sub==='launcher-icon') {
      methodOnly(request,['POST']);
      checkMutation(request);
      return await updateLauncherIcon(request,env.DB,owner,site.key);
    }
    if (sub==='member-key') {
      methodOnly(request,['POST']);
      checkMutation(request);
      return await manageMemberKey(request,env.DB,owner,site);
    }
    methodOnly(request,['GET']);
    if (sub==='report') return await report(env.DB,owner,site,url.searchParams);
    if (sub==='csv') return await exportCsv(env.DB,owner,site,url.searchParams);
    fail(404,'not_found');
  } catch (error) { return errorResponse(error); }
}
