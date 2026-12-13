(() => {
  'use strict';
  const config = document.currentScript;
  const catalogue = JSON.parse(config.dataset.words);
  const id = key => document.getElementById(key);
  const text = () => catalogue[document.documentElement.lang.split('-')[0]] || catalogue.tr;
  const form = id('member-form');
  const select = id('installation-method');
  const updates = [];

  if (form && form.elements.password) {
    const password = form.elements.password;
    let repeat = form.elements.registrationRepeat;
    if (!repeat) {
      const label = document.createElement('label');
      label.id = 'register-confirm-wrap';
      label.append(document.createElement('span'));
      repeat = document.createElement('input');
      repeat.name = 'registrationRepeat';
      repeat.type = 'password';
      repeat.autocomplete = 'new-password';
      label.append(repeat);
      password.closest('label').after(label);
    }
    const wrap = repeat.closest('label');
    wrap.querySelector('span').removeAttribute('data-word');
    repeat.maxLength = password.maxLength > 0 ? password.maxLength : 128;
    const controls = [password, repeat].map((input, index) => {
      const label = input.closest('label');
      const box = document.createElement('div');
      const row = document.createElement('div');
      const toggle = document.createElement('button');
      const caption = label.querySelector('span');
      input.id ||= 'registration-password-' + index;
      label.htmlFor = input.id;
      label.before(box);
      box.append(label,row);
      row.className = 'pw64';
      row.append(input,toggle);
      if (label.querySelector('small')) box.append(label.querySelector('small'));
      toggle.type = 'button';
      toggle.className = 'password-toggle';
      toggle.setAttribute('aria-controls',input.id);
      function paint() {
        toggle.textContent = input.type === 'password' ? text().show : text().hide;
        toggle.setAttribute('aria-label',toggle.textContent + ' · ' + caption.textContent);
      }
      toggle.onclick = () => { input.type = input.type === 'password' ? 'text' : 'password'; paint(); };
      return {box,paint};
    });
    const error = document.createElement('small');
    error.id = 'repeat-password-error';
    error.className = 'feedback error';
    error.hidden = true;
    error.setAttribute('aria-live','polite');
    controls[1].box.append(error);
    repeat.setAttribute('aria-describedby',error.id);
    function mismatch() { return !repeat.disabled && repeat.value !== password.value; }
    function showError(visible) {
      error.hidden = !visible;
      error.textContent = visible ? text().mismatch : '';
      if (visible) repeat.setAttribute('aria-invalid','true');
      else repeat.removeAttribute('aria-invalid');
    }
    function syncForm() {
      const siteFields = id('member-site-fields');
      const registering = siteFields ? !siteFields.disabled && !siteFields.hidden : new URL(location.href).searchParams.get('account') === 'register';
      controls[1].box.hidden = wrap.hidden = !registering;
      repeat.required = registering;
      repeat.disabled = !registering;
      wrap.firstElementChild.textContent = text().confirm;
      if (!error.hidden) showError(registering && mismatch());
      controls.forEach(control => control.paint());
    }
    // Older portal templates may not provide the repeat field or its registration handler.
    const siteFields = id('member-site-fields');
    if (siteFields) new MutationObserver(syncForm).observe(siteFields,{attributes:true,attributeFilter:['hidden','disabled']});
    repeat.addEventListener('blur',() => showError(Boolean(repeat.value) && mismatch()));
    form.addEventListener('input',() => { if (!error.hidden) showError(mismatch()); });
    form.addEventListener('reset',() => {
      password.type = repeat.type = 'password';
      showError(false);
      queueMicrotask(syncForm);
    });
    form.addEventListener('submit',event => {
      if (!mismatch()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      showError(true);
      repeat.focus();
    },true);
    updates.push(syncForm);
  }

  if (select && id('selected-origin')) {
    const options = ['wordpress','shopify','wix','xenforo','magento','html'];
    const names = ['WordPress','Shopify','Wix','XenForo','Magento'];
    const files = ['Engellektuel-WordPress-1.14.1.zip','Engellektuel-Shopify.zip','Engellektuel-Wix.zip','Engellektuel-XenForo-1.0.1.zip','Engellektuel-Magento.zip','Engellektuel-HTML.zip'];
    const picker = select.closest('.method-picker') || select.parentElement;
    const section = document.createElement('section');
    section.className = 'panel-platforms';
    const title = document.createElement('h3'), grid = document.createElement('div'), tip = document.createElement('p');
    title.id = 'platform-heading';
    grid.className = 'platform-grid';
    grid.setAttribute('role','group');
    grid.setAttribute('aria-labelledby',title.id);
    tip.setAttribute('aria-live','polite');
    section.append(title,grid,tip);
    picker.after(section);
    picker.hidden = true;
    const cached = new Map();
    const origin = () => id('selected-origin').textContent.trim();
    const storageKey = site => 'engellektuel.install.platform.' + site;
    function remembered(site) {
      try { return cached.get(site) || localStorage.getItem(storageKey(site)); }
      catch { return cached.get(site); }
    }
    const independent = id('eng-independent');
    // Preserve the independent installers as secondary downloads, separate from the site-specific embed code.
    const independentLink = document.createElement('a');
    independentLink.download = '';
    independentLink.className = 'button secondary';
    if (independent) independent.replaceChildren(Object.assign(document.createElement('summary'),{textContent:''}),independentLink);
    function paint() {
      const w = text(), site = origin(), saved = remembered(site);
      const current = select.value === 'wordpress' ? 'wordpress' : options.slice(1).includes(saved) ? saved : 'html';
      title.textContent = [site,w.install].filter(Boolean).join(' · ');
      Array.from(grid.children).forEach((button,index) => {
        button.textContent = names[index] || w.custom;
        button.disabled = select.disabled || !site;
        button.setAttribute('aria-pressed',String(options[index] === current));
      });
      tip.textContent = w.instructions[current];
      if (independent) {
        const label = catalogue[document.documentElement.lang.split('-')[0]] || catalogue.tr;
        independent.querySelector('summary').textContent = label.independent;
        independentLink.href = new URL(files[options.indexOf(current)],config.dataset.downloads).href;
        independentLink.textContent = (names[options.indexOf(current)] || w.custom) + ' · ZIP ↓';
      }
    }
    options.forEach(platform => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.platform = platform;
      grid.append(button);
      button.onclick = () => {
        const site = origin();
        if (!site || select.disabled) return;
        if (platform !== 'wordpress') {
          cached.set(site,platform);
          try { localStorage.setItem(storageKey(site),platform); } catch {}
        }
        const method = platform === 'wordpress' ? 'wordpress' : 'manual';
        if (select.value !== method) {
          select.value = method;
          select.dispatchEvent(new Event('change',{bubbles:true}));
        }
        paint();
      };
    });
    const observer = new MutationObserver(paint);
    observer.observe(id('selected-origin'),{childList:true,subtree:true,characterData:true});
    observer.observe(select,{attributes:true,attributeFilter:['disabled']});
    if (id('method-wordpress')) observer.observe(id('method-wordpress'),{attributes:true,attributeFilter:['hidden']});
    updates.push(paint);
  }
  function update() { updates.forEach(fn => fn()); }
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  update();
})();
