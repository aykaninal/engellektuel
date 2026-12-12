import {json} from './http.mjs';

const officialHosts = ['engellektuel.com', 'www.engellektuel.com'];
const pageSize = 25;
const bytes = hex => Uint8Array.from(hex.match(/../g), pair => parseInt(pair, 16));

let cachedKey;
let refreshAfter = 0;
async function verificationKey() {
  if (!cachedKey || refreshAfter <= Date.now()) {
    refreshAfter = Date.now() + 60000;
    cachedKey = (async () => {
      for (const host of officialHosts) {
        const url = 'https://' + host + '/?rest_route=/engellektuel/v1/member-directory-key';
        const response = await fetch(url, {redirect:'manual', signal:AbortSignal.timeout(4000)});
        if (response.status >= 300 && response.status < 400) continue;
        if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) throw Error();
        const key = (await response.json())?.publicKey;
        if (typeof key !== 'string' || !/^[a-f0-9]{64}$/.test(key)) throw Error();
        return crypto.subtle.importKey('raw', bytes(key), 'Ed25519', false, ['verify']);
      }
      throw Error();
    })();
  }
  return cachedKey;
}

export async function verifyProjectSignature(claim, signature, getVerificationKey = verificationKey) {
  if (!/^[a-f0-9]{128}$/.test(signature)) return false;
  return crypto.subtle.verify('Ed25519', await getVerificationKey(), bytes(signature), new TextEncoder().encode(claim));
}

export async function memberDirectory(request, db, getVerificationKey = verificationKey) {
  if (request.method !== 'GET') return json({error:'method_not_allowed'}, 405);
  const url = new URL(request.url);
  const page = url.searchParams.get('page');
  if (!/^[1-9][0-9]{0,6}$/.test(page || '') || [...url.searchParams.keys()].length !== 1) return json({error:'invalid_page'}, 400);
  const signature = request.headers.get('X-Engellektuel-Signature') || '';
  const expires = request.headers.get('X-Engellektuel-Expires') || '';
  const nonce = request.headers.get('X-Engellektuel-Nonce') || '';
  const now = Math.floor(Date.now()/1000);
  if (!/^[0-9a-f]{128}$/.test(signature) || !/^[0-9a-f]{32}$/.test(nonce)
      || !/^\d{10}$/.test(expires) || +expires < now || +expires > now + 90) return json({error:'forbidden'}, 403);
  try {
    const claim = ['engellektuel-member-directory-v1', page, expires, nonce].join('\n');
    if (!await verifyProjectSignature(claim, signature, getVerificationKey)) return json({error:'forbidden'}, 403);

    // Only WP administrators on the official installation can issue these short-lived, page-bound requests.
    const used = await db.prepare('INSERT INTO hub_limits(bucket,hits,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO NOTHING RETURNING hits')
      .bind('directory/'+nonce, Math.ceil(+expires/60)).first();
    if (!used) return json({error:'forbidden'}, 403);
    const active = 'SELECT * FROM hub_sites WHERE removed_at IS NULL';
    const result = `FROM owners o LEFT JOIN hub_accounts a ON a.owner_id=o.owner_id
      LEFT JOIN active s ON s.owner_id=o.owner_id LEFT JOIN hub_signup_notifications n ON n.owner_id=o.owner_id`;
    const source = `WITH active AS (${active}), owners AS (SELECT owner_id FROM hub_accounts UNION SELECT owner_id FROM active)`;
    const [count, list] = await db.batch([
      db.prepare(`${source} SELECT COUNT(*) AS total ${result}`),
      db.prepare(`${source} SELECT a.first_name AS firstName, a.last_name AS lastName, a.email, a.phone,
        a.account_type AS accountType, a.company_name AS company, n.created_at AS registeredAt,
        s.site_name AS siteName, s.origin, s.service_mode AS service, s.created_at AS addedAt
        ${result} ORDER BY a.email COLLATE NOCASE, o.owner_id, s.origin COLLATE NOCASE, s.site_key LIMIT ? OFFSET ?`)
        .bind(pageSize,(Number(page)-1)*pageSize)
    ]);
    return json({rows:list.results,total:count.results[0].total,page:Number(page),pageSize});
  } catch {
    return json({error:'unavailable'}, 503);
  }
}
