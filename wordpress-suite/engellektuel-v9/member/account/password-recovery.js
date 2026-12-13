(() => {
  'use strict';

  window.createPasswordRecovery = ({ $, t, request, getLanguage }) => {
    const entry = new URL(location.href);
    let token = '';
    if (entry.searchParams.get('account') === 'reset') {
      const candidate = new URLSearchParams(entry.hash.slice(1)).get('token') || '';
      if (/^[a-f0-9]{64}$/i.test(candidate)) token = candidate;
      if (entry.hash) history.replaceState(history.state, '', entry.pathname + entry.search);
    }

    const forgot = $('forgot-form');
    const reset = $('reset-form');
    const error = $('recovery-error');
    const back = $('recovery-back');
    const securePageRequired = window.HUB_PORTAL?.wordpress && location.protocol !== 'https:';
    let mode = null;
    let issue = '';
    let busy = false;
    let generation = 0;

    function accountRoute(target) {
      const address = new URL(location.href);
      if (target) address.searchParams.set('account', target);
      else address.searchParams.delete('account');
      history.replaceState(history.state, '', address.pathname + address.search + address.hash);
    }

    function translate() {
      $('recovery-heading').textContent = t(mode === 'reset' || mode === 'expired' ? 'resetTitle' : 'forgotPassword');
      error.textContent = issue ? t(issue) : '';
      error.hidden = !issue;
    }

    function clearErrors() {
      issue = '';
      for (const input of [ $('forgot-email'), $('reset-password'), $('reset-confirm') ]) {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-errormessage');
      }
      translate();
    }

    function setError(key, input) {
      issue = key;
      translate();
      if (input) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-errormessage', 'recovery-error');
      }
      (input || error).focus();
    }

    function paint() {
      $('login-view').hidden = !!mode;
      $('recovery-view').hidden = !mode;
      $('welcome').setAttribute('aria-labelledby', mode ? 'recovery-heading' : 'welcome-title');
      $('recovery-help').hidden = mode !== 'forgot' || securePageRequired;
      forgot.hidden = mode !== 'forgot' || securePageRequired;
      reset.hidden = mode !== 'reset' || securePageRequired;
      $('recovery-status').hidden = mode !== 'sent';
      $('retry-forgot').hidden = mode !== 'expired' || securePageRequired;
      translate();
    }

    function setBusy(value) {
      busy = value;
      back.disabled = value;
      for (const form of [forgot, reset]) {
        form.querySelector('button[type="submit"]').disabled = value;
        if (value && !form.hidden) form.setAttribute('aria-busy', 'true');
        else form.removeAttribute('aria-busy');
      }
    }

    function open(nextMode) {
      ++generation;
      setBusy(false);
      clearErrors();
      forgot.reset();
      reset.reset();
      $('reset-success').hidden = true;
      mode = nextMode;
      if (mode === 'reset' && !token) {
        mode = 'expired';
        issue = 'invalidResetLink';
      }
      if (mode !== 'reset') token = '';
      if (nextMode) {
        accountRoute(nextMode);
        if (securePageRequired) issue = 'recoveryHttps';
        if (mode === 'forgot') $('forgot-email').value = $('login-email').value.trim();
        $('login-password').value = '';
      }
      paint();
      if (nextMode) $('recovery-heading').focus();
    }

    function returnToLogin(success = false) {
      accountRoute(null);
      open(null);
      $('reset-success').hidden = !success;
      $(success ? 'reset-success' : 'login-email').focus();
    }

    function expire() {
      mode = 'expired';
      token = '';
      reset.reset();
      paint();
      setError('invalidResetLink');
    }

    $('open-forgot').addEventListener('click', () => open('forgot'));
    $('retry-forgot').addEventListener('click', () => open('forgot'));
    back.addEventListener('click', () => returnToLogin());

    for (const form of [forgot, reset]) {
      form.addEventListener('input', clearErrors);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy || securePageRequired || form.hidden) return;
        const isReset = form === reset;
        clearErrors();
        if (isReset && !token) { expire(); return; }
        const password = $('reset-password').value;
        if (isReset && [...password].length < 10) {
          setError('passwordHelp', $('reset-password'));
          return;
        }
        if (isReset && password !== $('reset-confirm').value) {
          setError('passwordMismatch', $('reset-confirm'));
          return;
        }

        const active = ++generation;
        setBusy(true);
        try {
          const data = isReset ? { token, password } : { email: $('forgot-email').value.trim(), lang: getLanguage() };
          await request(isReset ? 'password/reset' : 'password/forgot', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
          });
          if (active !== generation) return;
          if (isReset) {
            returnToLogin(true);
          } else {
            mode = 'sent';
            forgot.reset();
            paint();
            $('recovery-status').focus();
          }
        } catch (problem) {
          if (active !== generation) return;
          if (problem.message === 'invalid_reset_token') expire();
          else if (problem.message === 'invalid_password') setError('passwordHelp', $('reset-password'));
          else if (problem.message === 'invalid_email') setError('profileInvalid', $('forgot-email'));
          else setError(problem.message === 'rate_limited' ? 'rate' : 'failed');
        } finally {
          if (active === generation) setBusy(false);
        }
      });
    }
    return { open, translate };
  };
})();
