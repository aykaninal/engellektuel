(function () {
  'use strict';
  window.createMemberForms = function ({ $, t, request, boot, getSession, getOrigin, getLanguage, focusInstaller, getRecommendedOrigin, noticeUrl, leaveWelcome, returnToPanel, registered }) {
    const form = $('member-form');
    const field = name => form.elements.namedItem(name);
    const labels = {
      invalid_email: ['profileInvalid', 'email'], email_in_use: ['emailInUse', 'email'],
      invalid_credentials: ['authFailed'], wrong_password: ['wrongPassword','currentPassword'],
      invalid_password: ['passwordHelp','password'], invalid_firstName: ['profileInvalid','firstName'],
      invalid_lastName: ['profileInvalid','lastName'], invalid_birthDate: ['profileInvalid','birthDate'],
      invalid_gender: ['profileInvalid','gender'], invalid_accountType: ['profileInvalid','accountType'],
      invalid_companyName: ['invalidCompanyName','companyName'], invalid_phone: ['profileInvalid','phone'],
      invalid_origin: ['noticeInvalidOrigin','origin'],
      invalid_notice: ['noticeInvalidUrl','privacyUrl'], site_exists: ['exists','origin'],
      rate_limited: ['rate'], profile_conflict: ['profileConflict'], unauthorized: ['unauthorized'],
    };
    const fields = ['firstName','lastName','birthDate','gender','phone','accountType','companyName','email'];
    let mode = null;
    let originalProfile = null;
    let hasPassword = false;
    let pending = false;
    let generation = 0;
    let accountError = '', loginError = '';
    const login = $('login-form');
    const localToday = new Date();
    const datePart = n => String(n).padStart(2, '0');
    field('birthDate').max = [localToday.getFullYear(),datePart(localToday.getMonth()+1),datePart(localToday.getDate())].join('-');
    function paintMessage(id, key) {
      $(id).textContent = key ? t(key) : '';
      $(id).hidden = !key;
    }
    function conditional() {
      const corporate = field('accountType').value === 'corporate';
      const company = field('companyName');
      $('company-wrap').hidden = company.disabled = !corporate;
      company.required = corporate;
      if (!corporate) company.value = '';
      const needsNotice = mode === 'register' && field('serviceMode').value !== 'accessibility';
      $('registration-notice-wrap').hidden = field('privacyUrl').disabled = !needsNotice;
      field('privacyUrl').required = needsNotice;
      const credentialsChanged = field('email').value.trim().toLowerCase() !== (originalProfile?.email || '').toLowerCase() || !!field('password').value;
      const challenge = mode === 'profile' && hasPassword && credentialsChanged;
      $('old-password-wrap').hidden = field('currentPassword').disabled = !challenge;
      field('currentPassword').required = challenge;
      if (!challenge) field('currentPassword').value = '';
    }
    function translate() {
      paintMessage('login-error',loginError);
      paintMessage('member-form-error',accountError);
      if (!mode) return;
      const isNew = mode === 'register';
      $('register-confirm-wrap').hidden=!isNew;
      field('registrationRepeat').disabled=!isNew;
      field('registrationRepeat').required=isNew;
      $('member-heading').textContent = t(isNew ? 'memberRegister' : 'profileTitle');
      $('member-help').hidden = !isNew;
      $('member-help').textContent = isNew ? t('registerHintMember') : '';
      $('account-password-label').textContent = t(isNew ? 'accountPassword' : 'newPassword');
      $('member-save').textContent = t(isNew ? 'registerSubmit' : 'profileSave');
      $('member-back').textContent = t(isNew ? 'backToLogin' : 'cancel');
      $('credentials-hint').textContent = t(hasPassword ? 'changeCredentialsHelp' : 'linkCredentials');
    }
    function setQuery(register) {
      const url = new URL(location.href);
      if (register) url.searchParams.set('account','register');
      else url.searchParams.delete('account');
      history.replaceState(null,'',url.pathname + url.search + url.hash);
    }
    function clearIssues() {
      accountError = '';
      paintMessage('member-form-error','');
      for (const input of form.querySelectorAll('[aria-invalid]')) {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-errormessage');
      }
    }
    function reset(keepRoute = false) {
      ++generation;
      mode = null;
      originalProfile = null;
      hasPassword = false;
      pending = false;
      form.reset();
      login.reset();
      loginError = '';
      clearIssues();
      paintMessage('login-error','');
      $('account-editor').hidden = true;
      for (const f of [form,login]) {
        f.removeAttribute('aria-busy');
        f.querySelector('button[type=submit]').disabled = false;
      }
      $('member-back').disabled = false;
      if (!keepRoute) setQuery(false);
    }
    function open(nextMode, session) {
      if (pending) return;
      reset(true);
      mode = nextMode;
      setQuery(mode === 'register');
      leaveWelcome();
      $('account-editor').hidden = false;
      originalProfile = session?.profile || null;
      hasPassword = session?.authType === 'member' || !!originalProfile?.hasPassword || !!session?.hasPassword;
      for (const name of fields) {
        const value = originalProfile?.[name] || (name === 'email' ? session?.platformEmail : '');
        if (value) field(name).value = value;
      }
      const isNew = mode === 'register';
      $('register-confirm-wrap').hidden=!isNew;
      field('registrationRepeat').disabled=!isNew;
      field('registrationRepeat').required=isNew;
      if (isNew) {
        const requestedService = new URL(location.href).searchParams.get('service');
        if (Array.from(field('serviceMode').options).some(option => option.value === requestedService)) {
          field('serviceMode').value = requestedService;
        }
        const origin = getRecommendedOrigin();
        if (origin) {
          field('origin').value = origin;
        }
      }
      field('password').required = isNew;
      field('email').readOnly = !isNew && !hasPassword && !!session?.platformEmail;
      $('member-site-fields').hidden = $('member-site-fields').disabled = !isNew;
      $('credentials-hint').hidden = isNew;
      $('signup-support').hidden = !isNew;
      conditional();
      translate();
      $('member-heading').focus();
    }
    function showIssue(code) {
      const [key, name] = labels[code] || ['failed'];
      accountError = key;
      paintMessage('member-form-error',key);
      if (name && !field(name).disabled) {
        field(name).setAttribute('aria-invalid','true');
        field(name).setAttribute('aria-errormessage','member-form-error');
        field(name).focus();
      }
    }
    function jsonOptions(method, data) {
      return {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};
    }
    function busy(f, value) {
      pending = value;
      f.querySelector('button[type=submit]').disabled = value;
      if (f === form) $('member-back').disabled = value;
      f.setAttribute('aria-busy',String(value));
    }
    $('open-register').addEventListener('click',() => open('register'));
    $('open-profile').addEventListener('click',() => open('profile',getSession()));
    $('member-back').addEventListener('click',() => {
      if (pending) return;
      const profile = mode === 'profile';
      reset();
      if (profile) {
        returnToPanel();
        $('open-profile').focus();
      } else {
        $('welcome').hidden = false;
        $('login-email').focus();
      }
    });
    form.addEventListener('input',() => { clearIssues(); conditional(); });
    form.addEventListener('change',conditional);
    login.addEventListener('input',() => { loginError=''; paintMessage('login-error',''); });
    login.addEventListener('submit',async event => {
      event.preventDefault();
      if (pending) return;
      const token = ++generation;
      busy(login,true);
      try {
        const email = $('login-email').value.trim();
        await request('login', jsonOptions('POST',{email,password:$('login-password').value}));
        if (generation !== token) return;
        reset(); await boot();
        if (getSession()) $('dash-title').focus();
      } catch (error) {
        if (generation !== token) return;
        loginError = labels[error.message]?.[0] || 'failed';
        paintMessage('login-error',loginError);
      } finally { if (generation === token) busy(login,false); }
    });
    form.addEventListener('submit',async event => {
      event.preventDefault();
      if (pending || !mode) return;
      clearIssues();
      const data = Object.fromEntries(fields.map(name => [name,field(name).value.trim()]));
      if (data.accountType === 'corporate' && !data.companyName) return showIssue('invalid_companyName');
      if (field('password').value) data.password = field('password').value;
      if (mode === 'profile' && field('currentPassword').value) data.currentPassword = field('currentPassword').value;
      if (mode === 'register') {
        if(field('registrationRepeat').value!==field('password').value){paintMessage('member-form-error','passwordMismatch');field('registrationRepeat').focus();return}
        const origin = getOrigin(field('origin').value);
        if (!origin) return showIssue('invalid_origin');
        const serviceMode = field('serviceMode').value;
        data.site = {origin,serviceMode,installMethod:field('installMethod').value,lang:getLanguage()};
        if (serviceMode !== 'accessibility') {
          data.site.privacyUrl = noticeUrl(field('privacyUrl').value.trim(), origin);
          if (!data.site.privacyUrl) return showIssue('invalid_notice');
        }
      }
      const token = ++generation;
      const isNew = mode === 'register';
      $('register-confirm-wrap').hidden=!isNew;
      field('registrationRepeat').disabled=!isNew;
      field('registrationRepeat').required=isNew;
      busy(form,true);
      try {
        const result = await request(isNew ? 'register' : 'profile', jsonOptions(isNew ? 'POST' : 'PATCH',data));
        if (generation !== token) return;
        reset();
        if (isNew) registered(result.siteKey);
        await boot();
        if (!getSession()) return;
        if (isNew) focusInstaller();
        else {
          $('live').textContent = t('profileSaved');
          $('open-profile').focus();
        }
      } catch (error) {
        if (generation === token) showIssue(error.message);
      } finally { if (generation === token) busy(form,false); }
    });
    return {open,reset,translate};
  };
}());
