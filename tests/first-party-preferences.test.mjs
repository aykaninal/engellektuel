import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../site/first-party.js', import.meta.url),'utf8');
const translations = JSON.parse(readFileSync(new URL('../site/first-party-words.json', import.meta.url),'utf8'));
const script = source.replace('/* @servicePrefsWords */ {}',JSON.stringify(translations));
function setup(persisted = {}, blocked = false, tab = new Map(), languages = ['en-US']) {
  const jar = new Map(Object.entries(persisted));
  const listeners = new Map(), children = [];
  const strings = [];
  let focus;
  function node(tag) {
    const n={tag,children:[],attrs:{},events:{},className:'',textContent:'',
      appendChild(el){this.children.push(el); children.push(el);},
      setAttribute(k,v){this.attrs[k]=v;}, removeAttribute(k){delete this.attrs[k];},
      focus(){focus=this;}, addEventListener(k,fn){this.events[k]=fn;},
      showModal(){this.open=true;},close(){this.open=false;}, click(){this.events.click();},
    };
    return n;
  }
  const document = {readyState:'loading',documentElement:{lang:'tr'}, body:node('body'),
    querySelector:()=>null,createElement:node,
    addEventListener:(name,fn)=>listeners.set(name,fn),
    get cookie(){return [...jar].map(([k,v])=>k+'='+v).join('; ');},
    set cookie(value){
      if(blocked)throw Error('Storage blocked');
      const [pair]=value.split(';');
      const [key,code]=pair.split('=');
      if(value.includes('Max-Age=0;'))jar.delete(key);
      else jar.set(key,code);
      strings.push(value);
    }
  };
  const window={};
  const sessionStorage = {
    getItem:key=>tab.get(key) ?? null,
    setItem:(key,value)=>tab.set(key,value),
    removeItem:key=>tab.delete(key),
  };
  runInNewContext(script,{document,window,location:{protocol:'https:'},sessionStorage,navigator:{languages,language:languages[0]},
    MutationObserver:class{observe(){}},localStorage:{removeItem(){}}
  });
  function mount(){listeners.get('DOMContentLoaded')();}
  return {window,document,jar,strings,mount,children,tab,listeners,get focus(){return focus;}};
}

test('opening, saving, reopening and withdrawing language permission controls actual stored language',()=>{
  const page=setup(), api=page.window.EngellektuelSitePrefs;
  api.setLanguage('de');
  assert.equal(api.savedLanguage(),'');
  assert.equal(page.strings.length,0);
  page.mount();
  const byClass=cls=>page.children.find(el=>el.className===cls);
  const opener=byClass('eg-prefs-launch'), dialog=byClass('eg-prefs-dialog');
  const checkbox=page.children.find(el=>el.tag==='input');
  const [reject]=byClass('eg-prefs-actions').children;
  const save=byClass('eg-prefs-save');
  opener.click(); assert.equal(dialog.open,true); assert.equal(checkbox.checked,false);
  checkbox.checked=true; save.click();
  assert.equal(dialog.open,false); assert.equal(page.focus,opener);
  assert.equal(api.savedLanguage(),'de');
  api.setLanguage('de-DE'); assert.equal(api.savedLanguage(),'de');
  opener.click(); assert.equal(checkbox.checked,true);
  checkbox.checked=false; byClass('eg-prefs-close').click(); assert.equal(api.savedLanguage(),'de');
  opener.click(); reject.click(); assert.equal(api.savedLanguage(),'');
  assert.equal(page.jar.has('engellektuel_site_language'),false);
  assert.equal(page.jar.get('engellektuel_preferences_v1'),'essential');
  assert.ok(page.strings.every(item=>item.includes('SameSite=Lax; Secure')));
});

test('an existing language cookie is ignored without permission; blocked persistence is reported',()=>{
  const page=setup({engellektuel_site_language:'de'},true);
  assert.equal(page.window.EngellektuelSitePrefs.savedLanguage(),'');
  page.mount(); page.children.find(el=>el.className==='eg-prefs-launch').click();
  page.children.find(el=>el.className==='eg-prefs-actions').children[0].click();
  assert.equal(page.children.find(el=>el.className==='eg-prefs-status').textContent,translations.tr.blocked);
});


test('all editions expose real switch state, equal accept/reject controls and keyboard dismissal',()=>{
  for (const [lang, words] of Object.entries(translations)) {
    const page=setup();
    page.document.documentElement.lang=lang;
    page.mount();
    const byClass=cls=>page.children.find(el=>el.className===cls);
    const opener=byClass('eg-prefs-launch'), dialog=byClass('eg-prefs-dialog');
    const checkbox=page.children.find(el=>el.tag==='input');
    const state=byClass('eg-prefs-state'), [reject,save,accept]=byClass('eg-prefs-actions').children;
    assert.equal(opener.attrs['aria-expanded'],'false');
    opener.click();
    assert.equal(opener.attrs['aria-expanded'],'true');
    assert.equal(byClass('eg-prefs-required').textContent,words.alwaysActive);
    assert.equal(checkbox.attrs.role,'switch');
    assert.equal(checkbox.attrs['aria-labelledby'],byClass('eg-prefs-choice-name').id);
    assert.ok(page.children.some(el=>el.id===checkbox.attrs['aria-describedby'] && el.textContent===words.languageHelp));
    assert.equal(state.textContent,words.off);
    assert.equal(reject.textContent, words.reject);
    assert.equal(save.textContent, words.save);
    assert.equal(accept.textContent, words.accept);
    checkbox.checked=true; checkbox.events.change();
    assert.equal(state.textContent,words.on);
    dialog.events.cancel({preventDefault(){}});
    assert.equal(page.focus,opener);
    assert.equal(opener.attrs['aria-expanded'],'false');
    assert.equal(page.strings.length,0);
    opener.click(); assert.equal(state.textContent,words.off);
    accept.click();
    assert.equal(page.window.EngellektuelSitePrefs.savedLanguage(),'');
    page.window.EngellektuelSitePrefs.setLanguage(lang);
    assert.equal(page.window.EngellektuelSitePrefs.savedLanguage(),lang);
    opener.click(); assert.equal(state.textContent,words.on);
    reject.click(); assert.equal(page.window.EngellektuelSitePrefs.savedLanguage(),'');
  }
});

test('an existing consent manager suppresses a duplicate launcher',()=>{
  const page=setup();
  page.document.querySelector=()=>({});
  page.mount();
  assert.equal(page.children.length,0);
});

test('a site with its cookie panel switched off keeps language controls for new and returning visitors',()=>{
  for (const cookies of [{}, {engellektuel_preferences_v1:'language',engellektuel_site_language:'fr'}]) {
    const page=setup(cookies);
    page.document.documentElement.hasAttribute=name=>name==='data-engellektuel-language-only';
    page.mount();
    assert.equal(page.children.length,0);
    const api=page.window.EngellektuelSitePrefs;
    assert.equal(api.preferredLanguage(),cookies.engellektuel_site_language || '');
    api.setLanguage('tr');
    assert.equal(api.preferredLanguage(),'tr');
    assert.equal(page.jar.has('engellektuel_preferences_v1'),Object.hasOwn(cookies,'engellektuel_preferences_v1'));
  }
});


test('device language, a manual tab choice and 180-day permission have separate lifetimes',()=>{
  const first=setup({},false,new Map(),['it-IT','el-GR','fr']);
  const api=first.window.EngellektuelSitePrefs;
  assert.equal(api.browserLanguage(),'el');
  assert.equal(api.preferredLanguage(),'');
  assert.equal(first.jar.size,0);
  api.setLanguage('fr-CA');
  assert.equal(api.preferredLanguage(),'fr');
  assert.equal(first.jar.size,0);
  const duringVisit=setup({},false,first.tab);
  assert.equal(duringVisit.window.EngellektuelSitePrefs.preferredLanguage(),'fr');
  assert.equal(setup().window.EngellektuelSitePrefs.preferredLanguage(),'');
  first.mount();
  const opener=first.children.find(el=>el.className==='eg-prefs-launch');
  const [, ,accept]=first.children.find(el=>el.className==='eg-prefs-actions').children;
  opener.click(); accept.click();
  assert.equal(api.savedLanguage(),'fr');
  assert.equal(first.tab.size,0);
  const next=setup(Object.fromEntries(first.jar),false,new Map(),['de-AT']);
  const nextApi=next.window.EngellektuelSitePrefs;
  assert.equal(nextApi.preferredLanguage(),'fr');
  nextApi.setLanguage('auto');
  assert.equal(next.jar.has('engellektuel_site_language'),false);
  assert.equal(next.jar.get('engellektuel_preferences_v1'),'language');
  assert.equal(nextApi.preferredLanguage(),'');
  assert.equal(nextApi.browserLanguage(),'de');
  assert.equal(setup({},false,new Map(),['it-IT']).window.EngellektuelSitePrefs.browserLanguage(),'tr');
});

test('the language picker retains the displayed edition and resolves the device action to a real option',()=>{
  const page=setup({},false,new Map(),['it','de-CH']);
  const api=page.window.EngellektuelSitePrefs;
  const select={value:'tr',options:['tr','de','fr'].map(value=>({value})),
    prepend(opt){this.options.unshift(opt);}, addEventListener(type,fn){this[type]=fn;}};
  const navigation=[];
  const sync=api.bindLanguagePicker(select,(option,automatic)=>navigation.push([option.value,automatic]));
  assert.equal(select.value,'tr');
  assert.equal(select.options[0].textContent,'Cihaz dili (otomatik)');
  select.value='fr'; select.change();
  assert.deepEqual(navigation,[['fr',false]]);
  assert.equal(api.preferredLanguage(),'fr');
  select.value='auto'; select.change();
  assert.equal(api.preferredLanguage(),'');
  assert.equal(select.value,'de');
  assert.deepEqual(navigation,[['fr',false],['de',true]]);
  page.document.documentElement.lang='de'; sync();
  assert.equal(select.options[0].textContent,translations.de.deviceLanguage);
});
