import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const ui = readFileSync(new URL('../src/interface.js',import.meta.url),'utf8');
const handlers = ui.slice(ui.indexOf('let selectedTab ='),ui.indexOf("navCategory.addEventListener('change'"));

function renderTabs(direction) {
  let focused;
  const makeTab = () => ({
    view:{}, tab:{
      addEventListener(type,fn) { this[type] = fn; },
      setAttribute(name,value) { this[name] = value; },
      focus() { focused = this; }
    }
  });
  const menuTabs = [makeTab(),makeTab(),makeTab()];
  const [profileTab,settingsTab,navigationTab] = menuTabs;
  vm.runInNewContext(handlers,{menuTabs,profileTab,settingsTab,navigationTab,
    panel:{dir:direction},pageNavigation:{},renderPageNavigation(){},watchPageNavigation(){},scroll:{}});
  function active() {
    const selected = menuTabs.filter(({tab})=>tab['aria-selected'] === 'true');
    assert.equal(selected.length,1);
    for (const item of menuTabs) {
      assert.equal(item.tab.tabIndex,item === selected[0] ? 0 : -1);
      assert.equal(item.view.hidden,item !== selected[0]);
    }
    return menuTabs.indexOf(selected[0]);
  }
  function press(key) {
    const event = {key,preventDefault(){this.prevented = true;}};
    menuTabs[active()].tab.keydown(event);
    assert.equal(event.prevented,true);
    assert.equal(focused,menuTabs[active()].tab);
    return active();
  }
  return {menuTabs,active,press};
}

test('tabs expose exactly one focusable selected tab and panel, with keyboard wrapping', () => {
  const {active,press,menuTabs} = renderTabs('ltr');
  assert.equal(active(),0);
  assert.equal(press('ArrowRight'),1);
  assert.equal(press('End'),2);
  assert.equal(press('ArrowRight'),0);
  assert.equal(press('ArrowLeft'),2);
  assert.equal(press('Home'),0);
  menuTabs[2].tab.click();
  assert.equal(active(),2);
});

test('horizontal tab navigation follows the reading direction on RTL pages', () => {
  const {press} = renderTabs('rtl');
  assert.equal(press('ArrowLeft'),1);
  assert.equal(press('ArrowRight'),0);
  assert.equal(press('ArrowRight'),2);
  assert.equal(press('Home'),0);
});
