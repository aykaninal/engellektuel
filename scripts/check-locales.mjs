import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const groups = [
  'src/locales',
  'site-locales',
  'site/scanner-locales',
  'site/access-scanner-locales',
];
const languageFiles = async directory => (await readdir(new URL(directory + '/', root)))
  .filter(file => file.endsWith('.json')).sort();

const shape = (value, path = '') => {
  if (Array.isArray(value)) return {type:'array',items:value.map((v,i)=>shape(v,`${path}[${i}]`))};
  if (value && typeof value === 'object') return Object.fromEntries(
    Object.keys(value).sort().map(key => [key, shape(value[key], path ? `${path}.${key}` : key)]));
  return typeof value;
};
const placeholders = value => {
  const found = [];
  const visit = input => {
    if (typeof input === 'string') {
      for (const match of input.matchAll(/\{\{?[A-Za-z][A-Za-z0-9]*\}?\}/g)) found.push(match[0]);
    } else if (Array.isArray(input)) input.forEach(visit);
    else if (input && typeof input === 'object') Object.values(input).forEach(visit);
  };
  visit(value);
  return found.sort();
};
let failed = false;
let referenceLanguages;
for (const directory of groups) {
  const files = await languageFiles(directory);
  if (!files.length) {
    console.error(`No locale files found in ${directory}`);
    failed = true;
    continue;
  }
  const languages = files.map(file => file.slice(0, -5));
  if (referenceLanguages && languages.join(',') !== referenceLanguages.join(',')) {
    console.error(`${directory}: language set differs from src/locales`);
    failed = true;
  } else if (!referenceLanguages) referenceLanguages = languages;

  const entries = [];
  for (const file of files) {
    try {
      const data = JSON.parse(await readFile(new URL(join(directory, file), root), 'utf8'));
      if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('expected a JSON object');
      entries.push([file.slice(0,-5), data]);
    } catch (error) {
      console.error(`${directory}/${file}: ${error.message}`);
      failed = true;
    }
  }
  if (!entries.length) continue;
  const [referenceCode, reference] = entries.find(([code]) => code === 'tr') ?? entries[0];
  const expectedShape = JSON.stringify(shape(reference));
  const expectedPlaceholders = JSON.stringify(placeholders(reference));
  for (const [code, data] of entries) {
    if (JSON.stringify(shape(data)) !== expectedShape) {
      console.error(`${directory}/${code}.json: keys or value structure differ from ${referenceCode}`);
      failed = true;
    }
    if (JSON.stringify(placeholders(data)) !== expectedPlaceholders) {
      console.error(`${directory}/${code}.json: placeholders differ from ${referenceCode}`);
      failed = true;
    }
  }
}
if (failed) process.exitCode = 1;
else console.log(`Localization structure and placeholders validated for ${referenceLanguages.length} languages across ${groups.length} groups.`);
