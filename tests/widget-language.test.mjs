import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');
const consent = source('engellektuel-consent.js');
const widget = source('widget.js');
const catalog = source('catalog.js');
const accessibilityLanguage = catalog.slice(catalog.indexOf('function supportedLanguage(')) +
  widget.slice(widget.indexOf('    function automaticLanguage('), widget.indexOf('    function readSaved('));
const consentLanguage = consent.slice(consent.indexOf('  function supported('), consent.indexOf('  function pending('));
const languageCodes = Object.fromEntries(['tr','en','fr','de','ar','el','ru','az','fa','tk','zh'].map(code => [code, true]));

test('both widgets follow browser preferences and let a visitor override or restore automatic selection', () => {
  for (const [script, expression] of [
    [accessibilityLanguage, 'effectiveLanguage()'], [consentLanguage, 'language()']
  ]) {
    const root = {lang:'tr', getAttribute:() => null, hasAttribute:() => false};
    const props = {
      messages:languageCodes, languageNames:languageCodes, root, document:{documentElement:root},
      config:{language:'auto'}, navigator:{languages:['it-IT','fr-CA'], language:'it-IT'},
      key:'menu', read:() => props.visitorLanguage, visitorLanguage:null
    };
    const context = vm.createContext(props);
    vm.runInContext(script, context);
    const selected = () => vm.runInContext(expression, context);
    assert.equal(selected(), 'fr', 'accept the first supported browser locale ahead of the host page');
    props.config.language = 'de';
    assert.equal(selected(), 'de', 'honor an existing explicit installer default');
    root.hasAttribute = name => name === 'data-engellektuel-site';
    props.config.language = 'auto';
    assert.equal(selected(), 'tr', 'start in the chosen edition on an Engellektuel site');
    props.config.language = 'de';
    props.visitorLanguage = 'el';
    assert.equal(selected(), 'el', 'honor a manual visitor choice first');
    props.navigator.languages = ['ar'];
    assert.equal(selected(), 'el', 'browser language changes preserve the manual choice');
    props.visitorLanguage = 'auto';
    assert.equal(selected(), 'ar', 'explicit automatic follows the browser, including on a configured installation');
    props.navigator.languages = [];
    props.navigator.language = 'zh-Hans';
    assert.equal(selected(), 'zh', 'fall back to the single browser locale');
    props.navigator.language = 'it-IT';
    assert.equal(selected(), 'tr', 'fall back to the host page if browser languages are unsupported');
    root.lang = 'it';
    assert.equal(selected(), 'en', 'use the existing final fallback');
  }
});
