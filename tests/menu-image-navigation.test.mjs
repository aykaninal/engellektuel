import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const actions = readFileSync(new URL('../src/actions.js', import.meta.url), 'utf8');
const state = {
  document: {
    addEventListener() {},
    getElementById(id) { return id === 'chart-label' ? {textContent:'Aylık katılım'} : null; }
  }
};
vm.runInNewContext(actions,state);

function element(localName, attributes = {}, options = {}) {
  return {
    localName,
    getAttribute(key) { return attributes[key] ?? null; },
    querySelector(selector) { return selector === ':scope > title' ? options.title : null; },
    ...options
  };
}

test('image navigation uses meaningful native and ARIA image descriptions', () => {
  const {imageEntry} = state;
  assert.equal(imageEntry(element('img',{alt:'Okuma salonunun girişi'})).name,'Okuma salonunun girişi');
  assert.equal(imageEntry(element('img',{alt:'', 'aria-label':'Kütüphane kat planı'})).name,'Kütüphane kat planı');
  assert.equal(imageEntry(element('figure',{role:'img','aria-labelledby':'chart-label','aria-label':'Grafik'})).name,'Aylık katılım');
  assert.equal(imageEntry(element('svg',{}, {title:{textContent:'Başvuru adımları'}})).name,'Başvuru adımları');
});

test('image navigation skips decorative images, duplicates and broken-image placeholders', () => {
  const {imageEntry} = state;
  assert.equal(imageEntry(element('img',{alt:'',title:'Dekoratif kenarlık'})),null);
  assert.equal(imageEntry(element('svg')),null);
  for (const role of ['presentation','none','button']) {
    assert.equal(imageEntry(element('img',{role, alt:'Rozet'})),null);
  }
  const imageParent = {closest(selector) { return selector === '[role~="img" i]' ? this : null; }};
  assert.equal(imageEntry(element('img',{alt:'Bir grafik dilimi'},{parentElement:imageParent})),null);
  const broken = {complete:true,naturalWidth:0};
  for (const alt of ['Photo 12','görsel','fotoğraf.png','https://example.org/image']) {
    assert.equal(imageEntry(element('img',{alt},broken)),null);
  }
  assert.equal(imageEntry(element('img',{alt:'Koltuk yerleşim planı'},broken)).name,'Koltuk yerleşim planı');
});
