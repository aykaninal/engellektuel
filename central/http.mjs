const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Vary': 'Origin, Cookie',
};

class ApiError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}

function json(value, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { ...privateHeaders, ...headers } });
}

function fail(status, code) { throw new ApiError(status, code); }

function methodOnly(request, allowed) {
  if (!allowed.includes(request.method)) fail(405, 'method_not_allowed');
}

function checkMutation(request) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) fail(403, 'forbidden');
}

async function readJson(request,limit=4096) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') fail(415, 'invalid_request');
  if (Number(request.headers.get('Content-Length')) > limit) fail(413, 'invalid_request');
  const reader = request.body?.getReader();
  if (!reader) fail(400, 'invalid_request');
  let size = 0;
  const chunks = [];
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        fail(413, 'invalid_request');
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const data = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { data.set(chunk, offset); offset += chunk.byteLength; }
  try {
    const value = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(data));
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail(400, 'invalid_request');
    return value;
  } catch { fail(400, 'invalid_request'); }
}

export {ApiError, fail, json, methodOnly, privateHeaders, checkMutation, readJson};
