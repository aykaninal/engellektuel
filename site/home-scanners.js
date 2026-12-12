(() => {
  const homepageHost = window.engScanHost;

  function connectCookieApproval(form,field) {
    const cookieMode = form.querySelector('input[value=cookies]');
    const approval = form.querySelector('.eng-scan-approval');
    const ticket = form.querySelector('input[name=handoff]');
    const buttonLabel = form.querySelector('.eng-scan-cta-cookie');
    if (!approval || !cookieMode || !ticket || !buttonLabel) return;
    try {
      if (new URL(form.action).origin !== location.origin || !window.crypto?.randomUUID || !window.sessionStorage) return;
    } catch { return; }
    const agree = approval.querySelector('input');
    const fallbackLabel = buttonLabel.textContent;
    function updateApproval() {
      const show = cookieMode.checked;
      form.toggleAttribute('data-home-approval',show);
      approval.hidden = !show;
      agree.disabled = !show;
      agree.required = show;
      agree.checked = false;
      ticket.disabled = true;
      ticket.value = '';
      buttonLabel.textContent = show ? form.querySelector('.eng-scan-cta-access').textContent : fallbackLabel;
    }
    form.addEventListener('change',event => {
      if (event.target.name === 'kind') updateApproval();
    });
    updateApproval();
    window.addEventListener('pageshow',updateApproval);

    field.addEventListener('input',() => { agree.checked = false; });
    form.addEventListener('submit', event => {
      const host = homepageHost(field.value);
      ticket.disabled = true;
      if (!host || event.defaultPrevented || agree.disabled || !cookieMode.checked) return;
      if (!agree.checked) {
        event.preventDefault();
        agree.reportValidity();
        agree.focus();
        return;
      }
      if (!event.isTrusted || navigator.userActivation?.isActive === false) return;
      try {
        const nonce = window.crypto.randomUUID().replace(/-/g,'');
        window.sessionStorage.setItem('engellektuel.cookie-scan.handoff',JSON.stringify({nonce,host,time:Date.now()}));
        ticket.value = nonce;
        ticket.disabled = false;
      } catch {
        ticket.disabled = true;
      }
    });
  }

  function connect(form) {
    const field = form.querySelector('input[name="site"]');
    const error = form.querySelector('.eng-scan-error');
    if (!field || !error) return;
    const invalidMessage = field.title || error.textContent;

    function showError() {
      const message = field.value.trim() ? invalidMessage : field.dataset.empty || invalidMessage;
      if (error.textContent !== message) error.textContent = message;
      error.setAttribute('data-visible', '');
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    }

    function reject(event) {
      event.preventDefault();
      showError();
      field.focus();
    }

    field.addEventListener('invalid', reject);
    form.addEventListener('submit',event => {
      const host = homepageHost(field.value);
      if (host) field.value = host;
      else reject(event);
    });
    connectCookieApproval(form,field);

    field.addEventListener('input', () => {
      const fromRedirect = location.hash === '#' + error.id;
      if (!error.hasAttribute('data-visible') && !fromRedirect) return;
      if (!field.validity.valid || !homepageHost(field.value)) {
        showError();
        return;
      }
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      error.removeAttribute('data-visible');
      if (fromRedirect) history.replaceState(history.state, '', location.pathname + location.search);
    });

    if (location.hash === '#' + error.id) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    }
  }

  document.querySelectorAll('form.eng-scan-entry').forEach(connect);
})();
