import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFile, readdir, mkdir, copyFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const assets = {};
const localeDir = join(root, 'site-locales');
const brandTaglines = {};
const scanLabels = {};
for (const file of await readdir(localeDir)) {
  if (!file.endsWith('.json')) continue;
  const { brandTagline } = JSON.parse(await readFile(join(localeDir, file), 'utf8'));
  if (!brandTagline) throw new Error('Missing brand tagline in ' + file);
  const lang = file.slice(0, -5);
  brandTaglines[lang] = brandTagline;
  const labels = await Promise.all(['scanner-locales', 'access-scanner-locales'].map(async directory =>
    JSON.parse(await readFile(join(root, 'site', directory, file), 'utf8')).title));
  scanLabels[lang] = {cookies: labels[0], access: labels[1]};
}
async function collect(directory, prefix, allowed) {
  for (const file of await readdir(directory,{withFileTypes:true})) {
    if (!file.isFile() || !allowed.has(extname(file.name))) continue;
    const path = prefix === '/central-ui/' && file.name === 'panel.html'
      ? join(dist, '.panel', file.name) : join(directory, file.name);
    let bytes = await readFile(path);
    if (prefix === '/central-ui/' && file.name === 'words.js') {
      bytes = Buffer.concat([bytes, Buffer.from('\nwindow.HUB_BRAND_TAGLINES = ' + JSON.stringify(brandTaglines) + ';\nwindow.HUB_SCAN_LABELS = ' + JSON.stringify(scanLabels) + ';\n')]);
    }
    const binary = /\.(png|webp|zip|woff)$/.test(file.name);
    assets[prefix+file.name] = {
      binary,
      data: bytes.toString(binary ? 'base64' : 'utf8'),
      tag: '"' + createHash('sha256').update(bytes).digest('base64url').slice(0,24) + '"',
    };
  }
}
await collect(dist, '/', new Set(['.html','.js','.css','.png','.webp','.svg','.woff','.txt','.xml']));
await collect(join(dist,'studio-media'), '/studio-media/', new Set(['.webp']));
await collect(join(dist,'indir'), '/indir/', new Set(['.zip']));
await collect(join(root,'central/ui'), '/central-ui/', new Set(['.html','.css','.js']));
for (const name of ['/index.html','/robots.txt','/sitemap.xml','/erisim-dugmesi.js','/engellektuel-consent.js','/central-ui/panel.html','/central-ui/panel.css','/central-ui/panel.js','/central-ui/words.js']) {
  if (!assets[name]) throw new Error('Missing public file '+name);
}
await build({
  entryPoints:[resolve(root,'central/worker.mjs')], outfile:join(dist,'server/index.js'),
  bundle:true, format:'esm', target:'es2022', platform:'browser', legalComments:'none',
  plugins:[{
    name:'public-files',
    setup(builder) {
      builder.onResolve({filter:/^engellektuel:assets$/},()=>({path:'files',namespace:'public'}));
      builder.onLoad({filter:/.*/,namespace:'public'},()=>({contents:JSON.stringify(assets),loader:'json'}));
    },
  }],
});
await mkdir(join(dist,'.openai'),{recursive:true});
await copyFile(join(root,'.openai/hosting.json'),join(dist,'.openai/hosting.json'));
