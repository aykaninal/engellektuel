(() => {
  'use strict';
  const settings = JSON.parse(document.getElementById('eng-bulletin-settings').textContent);
  const editor = document.getElementById('account-editor');
  const siteFields = document.getElementById('member-site-fields');
  const language = document.getElementById('language');
  const block = document.createElement('section');
  const title = document.createElement('h2');
  const status = document.createElement('p');
  const enable = document.createElement('button');
  const disable = document.createElement('button');
  title.id = 'eng-bulletin-heading';
  block.setAttribute('aria-labelledby', title.id);
  status.setAttribute('role','status');
  for (const button of [enable, disable]) {
    button.type = 'button';
    button.className = 'button secondary';
  }
  block.append(title, status, enable, disable);
  block.hidden = true;
  editor.append(block);
  let generation = 0;
  let state = '';
  let busy = false;

  function paint() {
    const w = settings.labels[language.value] || settings.labels.tr;
    title.textContent = w.heading;
    enable.textContent = w.optin;
    disable.textContent = w.unsubscribe;
    status.textContent = w[state] || '';
    enable.hidden = state !== 'off' && state !== 'failed';
    disable.hidden = state !== 'active' && state !== 'pending';
    enable.disabled = disable.disabled = busy;
  }

  async function update(want) {
    const version = ++generation;
    busy = true;
    paint();
    try {
      const options = {credentials:'same-origin', cache:'no-store'};
      if (typeof want === 'boolean') {
        options.method = 'POST';
        options.headers = {'Content-Type':'application/json'};
        options.body = JSON.stringify({enable:want,lang:language.value});
      }
      const response = await fetch(settings.url, options);
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (generation === version) state = result.status;
    } catch {
      if (generation === version) state = 'failed';
    } finally {
      if (generation === version) { busy = false; paint(); }
    }
  }

  function visible() {
    const profile = !editor.hidden && siteFields.hidden;
    if (block.hidden === !profile) return;
    block.hidden = !profile;
    state = '';
    if (profile) update();
    else { ++generation; busy = false; }
  }

  enable.addEventListener('click', () => update(true));
  disable.addEventListener('click', () => update(false));
  language.addEventListener('change', paint);
  const watch = new MutationObserver(visible);
  for (const element of [editor,siteFields]) watch.observe(element,{attributes:true,attributeFilter:['hidden']});
  visible();
})();
