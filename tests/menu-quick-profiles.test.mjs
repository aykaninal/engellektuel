import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/widget.js');
const catalog = read('src/catalog.js');
const en = JSON.parse(read('src/locales/en.json'));

function widget(saved = {}) {
  let storage;
  const env = createContext({saved, messages:{en}, choices:en.choices, lang:'en', key:'erisim-dugmesi.v1',
    visitorLanguage:null, localStorage:{setItem:(_, value) => { storage = JSON.parse(value); }}});
  const range = (text, first, last) => text.slice(text.indexOf(first), text.indexOf(last));
  runInContext([
    range(catalog, 'const profiles =', 'const languages ='),
    range(source, 'function defaults()', 'const saved = readSaved()'),
    range(source, 'let prefs = clean(saved.prefs)', 'let visitorLanguage'),
    range(source, 'function tr(', 'function el('),
    'function changed() { store(); } function announce() {}',
    range(source, 'function chooseProfile(', 'function clearAll()')
  ].join('\n'), env);
  const run = statement => runInContext(statement, env);
  return {
    run,
    select: id => run(`chooseProfile(profiles.findIndex(profile => profile.id === ${JSON.stringify(id)}))`),
    record: () => { run('store()'); return storage; },
    snapshot: () => JSON.parse(run('JSON.stringify({prefs,colorProfile,activeProfile})'))
  };
}

const expected = {
  reading:{font:1,line:1,reader:1,tooltip:1,motion:1},
  'low-vision':{size:2,contrast:2,cursor:1},
  focus:{motion:1,mask:1,mute:1},
  'high-visibility':{contrast:1,headingHighlight:1,links:1},
  'reduced-motion':{motion:1},
  keyboard:{focus:1,links:1},
  motor:{targets:1,cursor:1,focus:1},
  dyslexia:{font:1,spacing:2,line:1}
};

test('eight distinct profiles apply the documented controls on one click and can be disabled after reload', () => {
  const menu = widget();
  assert.deepEqual(JSON.parse(menu.run('JSON.stringify(profiles.filter(profile => !profile.colorFilter).map(profile => profile.id))')),Object.keys(expected));
  for (const [id, controls] of Object.entries(expected)) {
    const m = widget();
    m.select(id);
    assert.deepEqual(Object.fromEntries(Object.entries(m.snapshot().prefs).filter(([,v]) => v)), controls);
    const record = m.record();
    assert.equal(record.activeProfile.id,id);
    assert.equal(Object.hasOwn(record.activeProfile,'index'),false);
    const reopened = widget(record);
    reopened.select(id);
    assert.deepEqual(reopened.snapshot(),menu.snapshot());
  }
});

test('switching profiles restores personal settings, including after reload', () => {
  const menu = widget();
  menu.run("setPreference('size',1); setPreference('line',2); setPreference('guide',1)");
  const baseline = menu.snapshot();
  menu.select('low-vision');
  assert.equal(menu.snapshot().prefs.size, 2);
  menu.select('reading');
  assert.equal(menu.snapshot().prefs.contrast, 0);
  assert.equal(menu.snapshot().prefs.line, 1);
  const reopened = widget(menu.record());
  reopened.select('reading');
  assert.deepEqual(reopened.snapshot(), baseline);
});

test('manual edits during focus support survive reload, switching away and disabling a subsequent profile', () => {
  const menu = widget();
  menu.run("setPreference('guide',1); setPreference('mute',1)");
  menu.select('focus');
  menu.run("setPreference('mute',0); setPreference('size',2)");
  const reopened = widget(menu.record());
  reopened.select('motor');
  reopened.select('motor');
  const {prefs, activeProfile} = reopened.snapshot();
  assert.deepEqual([prefs.guide,prefs.mute,prefs.motion,prefs.mask,prefs.size], [1,0,0,0,2]);
  assert.equal(activeProfile, null);
});

test('manually reversing a single-control profile clears its selected indicator and persists across reload', () => {
  const menu = widget();
  menu.select('reduced-motion');
  menu.run("setPreference('motion',0)");
  assert.equal(menu.snapshot().activeProfile,null);
  assert.deepEqual(widget(menu.record()).snapshot(),widget().snapshot());
  assert.equal(widget({prefs:{guide:1},activeProfile:{index:8,previous:{}}}).snapshot().activeProfile,null);
});

test('old numeric selections migrate to the correct stable profiles and release former controls on disable', () => {
  const cases = [
    [1,'reduced-motion',{motion:1,images:1,saturation:1}], [2,'low-vision',expected['low-vision']],
    [3,'reading',expected.reading], [4,'keyboard',{focus:1,links:1,reader:1}],
    [5,'dyslexia',{...expected.dyslexia,align:1}], [7,'motor',expected.motor], [8,'focus',expected.focus]
  ];
  for (const [index,id,values] of cases) {
    const previous = Object.fromEntries(Object.keys(values).map(key => [key,0]));
    const old = widget({prefs:values,activeProfile:{index,previous}});
    assert.equal(old.snapshot().activeProfile.id,id);
    const reopened = widget(old.record());
    reopened.select(id);
    assert.deepEqual(reopened.snapshot(),widget().snapshot());
  }
});

test('retired presets retain individual adaptations without selecting an unrelated profile', () => {
  for (const [index,values] of [[0,{size:1,line:1,targets:1}], [9,{targets:1,cursor:1,motion:1,guide:1}]]) {
    const old = widget({prefs:values,activeProfile:{index,previous:{}}});
    assert.equal(old.snapshot().activeProfile,null);
    old.select('motor');
    old.select('motor');
    assert.deepEqual(Object.fromEntries(Object.entries(old.snapshot().prefs).filter(([,v]) => v)),values);
  }
});

test('color and keyboard aids can be switched off in either order without leaking settings', () => {
  for (const colorFirst of [true,false]) for (const colorOffFirst of [true,false]) {
    const menu = widget();
    menu.run("setPreference('links',1)");
    const baseline = menu.snapshot();
    const color = () => menu.run('toggleColorProfile(1)');
    const keyboard = () => menu.select('keyboard');
    for (const fn of [...(colorFirst ? [color,keyboard] : [keyboard,color]),...(colorOffFirst ? [color,keyboard] : [keyboard,color])]) fn();
    assert.deepEqual(menu.snapshot(),baseline);
  }
});
