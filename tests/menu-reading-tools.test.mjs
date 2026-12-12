import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const effects = readFileSync(new URL('../src/effects.js', import.meta.url), 'utf8');
const actions = readFileSync(new URL('../src/actions.js', import.meta.url), 'utf8');

function eventSource() {
  const listeners = new Map();
  return {
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(listener);
    },
    emit(type, fields = {}) {
      for (const fn of listeners.get(type) || []) fn(fields);
    }
  };
}

test('reading mask and tooltip follow the exposed page with the mobile panel open', () => {
  class PageElement {
    style = {};
    classList = {toggle() {}};
    getBoundingClientRect() { return {top: 40, bottom: 60, left: 6, width: 100, height: 20}; }
    closest() { return this; }
    getAttribute(name) { return name === 'title' ? 'Read the event details' : null; }
  }
  const mask = new PageElement();
  const bubble = new PageElement();
  const host = new PageElement();
  const target = new PageElement();
  const document = eventSource();
  let paint;
  const state = {
    innerWidth: 375, innerHeight: 740, Element: PageElement, host, mask, bubble, guide: new PageElement(),
    prefs: {mask: 1, tooltip: 1}, document,
    panel: {open: true, getBoundingClientRect: () => ({left:0, right:375, width:375, top:280, height:460})},
    window: {...eventSource(), matchMedia: () => ({matches: false})},
    MutationObserver: class { observe() {} },
    requestAnimationFrame(fn) { paint = fn; return 1; }
  };
  vm.runInNewContext(effects, state);

  document.emit('pointerdown', {target, clientX: 225, clientY: 220, pointerType: 'touch'});
  paint();
  assert.equal(mask.hidden, false);
  assert.equal(mask.style.top, '220px');
  assert.equal(bubble.hidden, false);
  assert.equal(bubble.textContent, 'Read the event details');
  assert.ok(parseFloat(bubble.style.top) + 20 < 280);

  document.emit('pointermove', {target, clientX: 200, clientY: 240});
  document.emit('pointermove', {target:host});
  paint();
  assert.equal(mask.style.top, '220px');
  assert.equal(bubble.hidden, true);

  document.emit('focusin', {target});
  assert.equal(mask.style.top, '50px');
  assert.equal(bubble.hidden, false);
  document.emit('pointercancel');
  assert.equal(bubble.hidden, true);
});

test('speech uses the latest page selection and skips text selected in the widget', () => {
  const document = eventSource(), host = {}, pageNode = {getRootNode: () => document};
  const widgetNode = {getRootNode: () => ({host})};
  let nativeSelection, spoken;
  const state = {
    document, host, selection: '', reading: false, speechRun: 0, root:{lang:'tr'},
    window: {getSelection: () => nativeSelection, speechSynthesis:{}, SpeechSynthesisUtterance: class {}},
    speechSynthesis: {getVoices:() => [], speak(u){spoken = u.text;}},
    SpeechSynthesisUtterance: class {constructor(text){this.text = text;}},
    tr: key => key, refresh() {}, announce() {}
  };
  document.querySelector = () => ({querySelectorAll: () => []});
  vm.runInNewContext(actions, state);
  function select(node, text) {
    nativeSelection = {anchorNode:node, focusNode:node, isCollapsed:!text, toString:() => text};
    document.emit('selectionchange');
  }
  select(pageNode, 'First sentence.');
  select(pageNode, 'Selected while reading.');
  document.activeElement = host;
  select(widgetNode, 'Widget button');
  state.speak();
  assert.equal(spoken, 'Selected while reading.');
  document.activeElement = {};
  select(pageNode, '');
  assert.equal(state.selection, '');
});

test('label scan excludes CSS-hidden button content and keeps visible text and image alternatives', () => {
  const state = {document:eventSource(), getComputedStyle:node => ({display:node.display || 'inline'})};
  vm.runInNewContext(actions, state);
  const hidden = {
    nodeType:1, matches:() => false, display:'none',
    childNodes:[{nodeType:3, data:'Invisible word'}]
  };
  const button = {
    getAttribute:() => null, matches:selector => selector.startsWith('a,button'),
    firstElementChild:hidden, childNodes:[hidden]
  };
  assert.equal(state.nameOf(button), '');
  const image = {nodeType:1, tagName:'IMG', alt:'Library', matches:sel => sel === 'img[alt],br'};
  button.childNodes.push({nodeType:3, data:'Visit'}, image);
  assert.equal(state.nameOf(button), 'Visit Library');
  button.childNodes.push({nodeType:1,matches:() => false,display:'block',childNodes:[{nodeType:3,data:'WCAG 2.2'}]});
  button.childNodes.push({nodeType:3,data:'Keyboard focus'});
  assert.equal(state.nameOf(button),'Visit Library WCAG 2.2 Keyboard focus');
});
