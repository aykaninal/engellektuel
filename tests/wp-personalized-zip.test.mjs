import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {test} from 'node:test';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const templatePath = fileURLToPath(new URL('../dist/indir/engellektuel-wordpress.zip', import.meta.url));
const template = readFileSync(templatePath);
const source = readFileSync(new URL('../central/ui/wordpress-download.js', import.meta.url), 'utf8');
const options = {
  siteKey:'118fb4d3-a6ac-4dd2-9a96-c75217014e02',
  origin:'https://örnek.example/',
  templateUrl:'/indir/engellektuel-wordpress.zip',
};

function browser(fetchImpl = () => new Response(template)) {
  const location = new URL('https://panel.example/panel');
  const captured = {requests:[], links:[], revocations:[]};
  class BrowserUrl extends URL {
    static createObjectURL(blob) {
      captured.blob = blob;
      return 'blob:test-package';
    }
    static revokeObjectURL(href) {
      captured.revocations.push(href);
    }
  }
  const document = {
    body:{append(link) { captured.links.push(link); }},
    createElement(tag) {
      assert.equal(tag, 'a');
      return {click() { this.clicked = true; }, remove() { this.removed = true; }};
    },
  };
  const context = {
    URL:BrowserUrl, Blob, TextEncoder, TextDecoder, location, document, window:{},
    fetch(url, params) {
      captured.requests.push({url, params});
      return fetchImpl();
    },
    setTimeout(fn) { fn(); },
  };
  vm.runInNewContext(source, context);
  return {...context.window.EngellektuelWordPress, captured};
}

test('generated archive preserves every generic plugin file and sets the two public manifest fields', async () => {
  const {download, captured} = browser();
  assert.equal(await download(options), true);
  assert.equal(captured.requests[0].url, 'https://panel.example/indir/engellektuel-wordpress.zip');
  assert.equal(captured.requests[0].params.mode, 'same-origin');
  assert.equal(captured.requests[0].params.redirect, 'error');
  assert.equal(captured.links.length, 1);
  assert.equal(captured.links[0].download, 'engellektuel-wordpress.zip');
  assert.ok(captured.links[0].clicked && captured.links[0].removed);
  assert.deepEqual(captured.revocations, ['blob:test-package']);
  assert.equal(captured.blob.type, 'application/zip');
  const data = Buffer.from(await captured.blob.arrayBuffer());
  const verify = spawnSync('python3', ['-c', `
import io, json, sys, zipfile
original = zipfile.ZipFile(sys.argv[1])
result = zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()))
path = 'erisim-dugmesi/engellektuel-site.json'
assert result.testzip() is None
assert result.namelist() == original.namelist() + [path]
assert result.comment == original.comment
for item in original.infolist():
    result_item = result.getinfo(item.filename)
    assert result.read(item.filename) == original.read(item)
    assert (item.header_offset, item.CRC, item.compress_type) == (result_item.header_offset, result_item.CRC, result_item.compress_type)
assert json.loads(result.read(path)) == {'siteKey': sys.argv[2], 'origin': sys.argv[3]}
`, templatePath, options.siteKey, new URL(options.origin).origin], {input:data, encoding:'utf8'});
  assert.equal(verify.status, 0, verify.stderr);
});

test('an HTTP installation can download a package bound to its actual origin', async () => {
  const {download, captured} = browser();
  assert.equal(await download({...options,origin:'http://www.example.org'}),true);
  assert.ok(captured.links[0].clicked);
});

test('invalid domain, key and cross-origin template fail before the request', async () => {
  const {download, captured} = browser();
  for (const values of [
    {siteKey:options.siteKey.replace('-4d', '-6d')}, {siteKey:42}, {origin:'ftp://example.org'},
    {origin:'https://example.org/foo'}, {origin:'https://example.org/?q=1'}, {origin:'https://foo@example.org'},
    {templateUrl:'https://outside.example/plugin.zip'},
  ]) {
    await assert.rejects(download({...options, ...values}));
  }
  assert.equal(captured.requests.length, 0);
  assert.equal(captured.links.length, 0);
});

test('if selection changes while the template loads, no download starts', async () => {
  let active = true;
  const response = new Response(template);
  const {download, captured} = browser(() => ({
    ok:true, headers:response.headers,
    async arrayBuffer() { active = false; return response.arrayBuffer(); },
  }));
  assert.equal(await download({...options, isCurrent:() => active}), false);
  assert.equal(await download({...options, isCurrent:() => false}), false);
  assert.equal(captured.requests.length, 1);
  assert.equal(captured.links.length, 0);
});

test('malformed template and HTTP failures do not initiate a download', async () => {
  const broken = Buffer.from(template);
  broken[broken.length - 22] = 0;
  for (const response of [new Response(broken), new Response('Unreachable', {status:503})]) {
    const {download, captured} = browser(() => response);
    await assert.rejects(download(options));
    assert.equal(captured.links.length, 0);
  }
});

test('a personalized ZIP cannot inadvertently become the next generic template', async () => {
  const first = browser();
  await first.download(options);
  const second = browser(() => new Response(first.captured.blob));
  await assert.rejects(second.download(options), /invalid_wordpress_zip/);
  assert.equal(second.captured.links.length, 0);
});
