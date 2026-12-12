import { mkdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../.openai/', import.meta.url);
mkdirSync(dir, {recursive: true});
try {
  writeFileSync(new URL('hosting.json', dir), JSON.stringify({
    project_id: 'local-only', d1: 'DB', r2: null
  }) + '\n', {flag: 'wx'});
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}
