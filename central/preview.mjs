import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const argv = process.argv.slice(2);
const portIndex = argv.indexOf('--port');
const hostIndex = argv.indexOf('--host');
const wrangler = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const child = spawn(process.execPath, [wrangler,'dev','--config','central/wrangler-preview.json','--local','--persist-to','.wrangler/state','--ip',hostIndex<0?'127.0.0.1':argv[hostIndex+1],'--port',portIndex<0?'4173':argv[portIndex+1],'--inspector-port','0'],{stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false',CLOUDFLARE_CF_FETCH_ENABLED:'false'}});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>child.kill(signal));
child.on('exit',code=>process.exit(code??0));
