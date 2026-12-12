import assert from 'node:assert/strict';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {serveEmbed} from '../embed.mjs';

test('hosted embed defaults to the brand and respects the site’s chosen launcher', async () => {
  const key = '00000000-0000-4000-8000-000000000001';
  const src = 'https://service.example/embed/' + key + '.js';
  const script = await serveEmbed(new Request(src), {}, key).text();

  // Older configurations can omit the icon; unsupported values may also be cached.
  for (const [configured, expected] of [[undefined, 'brand'], ['retired', 'brand'],
    ['brand', 'brand'], ['person', 'person'], ['eye', 'eye']]) {
    const currentScript = {src, dataset: {}};
    const scripts = [currentScript];
    const document = {
      currentScript, scripts,
      createElement: () => ({dataset: {}}),
      head: {appendChild: el => scripts.push(el)},
    };
    const config = {serviceMode: 'accessibility', connected: true};
    if (configured !== undefined) config.launcherIcon = configured;
    const fetch = async () => Response.json(config);
    await runInNewContext(script, {URL, document, window: {fetch}, fetch});
    assert.equal(scripts.length, 2);
    assert.equal(scripts[1].dataset.icon, expected);
  }
});

test('an older pasted tag follows the currently saved services and launcher, including cookies-only installations', async () => {
  const key = '00000000-0000-4000-8000-000000000001';
  const src = 'https://service.example/embed/'+key+'.js';
  const loader = await serveEmbed(new Request(src),{},key).text();
  const assets = {accessibility:['erisim-dugmesi.js'], cookies:['engellektuel-consent.js'],
    both:['erisim-dugmesi.js','engellektuel-consent.js']};
  for (const serviceMode of Object.keys(assets)) {
    const currentScript = {src,dataset:{service:serviceMode==='cookies'?'accessibility':'cookies',icon:'person'}};
    const scripts = [currentScript];
    const document = {currentScript,scripts,createElement:()=>({dataset:{}}),head:{appendChild:node=>scripts.push(node)}};
    const fetch = async () => Response.json({serviceMode,launcherIcon:'eye',connected:true,
      policyVersion:'1',privacyUrl:'https://shop.example/privacy'});
    await runInNewContext(loader,{URL,document,window:{fetch},fetch});
    assert.deepEqual(scripts.slice(1).map(s=>s.src.split('/').pop()),assets[serviceMode]);
    if (serviceMode!=='cookies') assert.equal(scripts[1].dataset.icon,'eye');
  }
});

test('branded WordPress embeds keep the loader, service assets, configuration and callbacks on canonical Engellektuel', async () => {
  const key = '00000000-0000-4000-8000-000000000001';
  const base = 'https://engellektuel.com/';
  const api = resource => base + '?eng_widget_api=' + resource + '&site=' + key;
  const script = await serveEmbed(new Request(base + '?eng_embed=' + key), {}, key).text();
  for (const mode of ['accessibility','cookies','both']) {
    const calls = [];
    const listeners = {};
    const currentScript = {src:'https://www.engellektuel.com/?eng_embed=' + key, dataset:{}};
    const scripts = [currentScript];
    const fetch = async (url, opts) => {
      calls.push([url, opts.method || 'GET']);
      return Response.json({serviceMode:mode,policyVersion:'1',privacyUrl:'https://shop.example/privacy',connected:false});
    };
    const document = {
      currentScript, scripts, createElement:() => ({dataset:{},addEventListener:(name, cb) => {listeners[name] = cb;}}),
      head:{appendChild:tag => scripts.push(tag)},
    };
    const window = {fetch,addEventListener:(name, cb) => {listeners[name] = cb;}};
    await runInNewContext(script, {URL,document,window,fetch});
    const assets = scripts.slice(1);
    assert.deepEqual(assets.map(row => new URL(row.src).origin), assets.map(()=>'https://engellektuel.com'));
    assert.deepEqual(assets.map(row => new URL(row.src).searchParams.get('eng_widget_asset')), {
      accessibility:['erisim-dugmesi.js'], cookies:['engellektuel-consent.js'], both:['erisim-dugmesi.js','engellektuel-consent.js'],
    }[mode]);
    if (mode === 'accessibility') {
      window.ErisimDugmesi = {open(){}};
      listeners['erisimdugmesi:ready']();
    } else {
      const consent = assets.at(-1);
      assert.equal(consent.dataset.endpoint,api('events'));
      consent.dataset.engConsentReady = 'true';
      listeners.load();
    }
    assert.deepEqual(calls, [[api('config')+'&services=1','GET'], [api('connected')+'&mode='+mode,'POST']]);
  }
});

test('WordPress appearance reaches hosted launchers while cookie service remains independently available', async () => {
  const key = '00000000-0000-4000-8000-000000000001';
  const src = 'https://service.example/embed/' + key + '.js';
  const loader = await serveEmbed(new Request(src), {}, key).text();
  for (const [position, color, disabled] of [
    ['top-left', 'berry', false], ['middle-right', 'teal', false],
    ['left', 'ink', false], ['right', 'iris', false],
    ['top-right', 'teal', true], ['middle-left', 'iris', true],
  ]) {
    const currentScript = {src, dataset: {position, color, language:'tr', widgetDisabled:String(disabled)}};
    const scripts = [currentScript];
    const document = {currentScript, scripts, createElement: () => ({dataset:{}, addEventListener(){}}),
      head: {appendChild:node => scripts.push(node)}};
    const fetch = async () => Response.json({serviceMode:'both', launcherIcon:'eye', connected:true,
      policyVersion:'1', privacyUrl:'https://shop.example/privacy'});
    await runInNewContext(loader, {URL, document, window:{fetch}, fetch});
    const widget = scripts.find(tag => tag.src.endsWith('/erisim-dugmesi.js'));
    if (disabled) assert.equal(widget, undefined);
    else assert.deepEqual({...widget.dataset}, {language:'tr', position, color, icon:'eye'});
    assert.ok(scripts.some(tag => tag.src.endsWith('/engellektuel-consent.js')));
  }
});

test('WordPress can turn off managed cookie UI without enabling another service or recording a cookie connection', async () => {
  const key = '00000000-0000-4000-8000-000000000001';
  for (const src of ['https://engellektuel.com/?eng_embed='+key,'https://service.example/embed/'+key+'.js']) {
    const loader = await serveEmbed(new Request(src),{},key).text();
    for (const [mode,widgetDisabled,assets] of [
      ['both',false,['erisim-dugmesi.js']], ['cookies',false,[]],
      ['accessibility',false,['erisim-dugmesi.js']], ['both',true,[]],
    ]) {
      const requests = [];
      const currentScript = {src,dataset:{consentDisabled:'true',widgetDisabled:String(widgetDisabled)}};
      const scripts = [currentScript];
      const document = {currentScript,scripts,createElement:()=>({dataset:{}}),head:{appendChild:node=>scripts.push(node)}};
      const fetch = async (url,options)=>{
        requests.push([url,options.method || 'GET']);
        return Response.json({serviceMode:mode,connected:false,policyVersion:'1',privacyUrl:'https://shop.example/privacy',memberEnabled:true});
      };
      await runInNewContext(loader,{URL,document,window:{fetch,addEventListener(){}},fetch});
      assert.deepEqual(scripts.slice(1).map(tag=>{
        const url = new URL(tag.src);
        return url.searchParams.get('eng_widget_asset') || url.pathname.split('/').pop();
      }),assets);
      assert.deepEqual(requests.map(([,method])=>method),widgetDisabled?[]:['GET']);
    }
  }
});
