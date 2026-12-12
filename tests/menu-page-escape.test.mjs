import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/interface.js',import.meta.url), 'utf8');
const listener = source.slice(source.indexOf("document.addEventListener('keydown'"),source.indexOf("window.addEventListener('storage'"));

function escape({nativeOverlay = false, pageControl = false, consumedLater = false} = {}) {
  let keydown, pending, closes = 0;
  class PageElement {matches() {return pageControl;}}
  const element = new PageElement();
  const document = {
    addEventListener(_, handler) {keydown = handler;},
    querySelector() {return nativeOverlay ? element : null;}
  };
  vm.runInNewContext(listener,{
    document, host: {}, Element: PageElement, panel: {open:true}, closePanel() {closes++;},
    window: {CSS:{supports:()=>true}}, setTimeout(handler) {pending = handler;}
  });
  const event = {key:'Escape',defaultPrevented:false,composedPath:()=>[element,document]};
  keydown(event);
  if (consumedLater) event.defaultPrevented = true;
  pending?.();
  return closes;
}

test('Escape closes the open widget when keyboard focus has returned to page content', () => {
  assert.equal(escape(),1);
});
test('host dialogs, page controls and later page handlers receive Escape first', () => {
  assert.equal(escape({nativeOverlay:true}),0);
  assert.equal(escape({pageControl:true}),0);
  assert.equal(escape({consumedLater:true}),0);
});
