(() => {
  const header = document.querySelector('.site-mast');
  if (!header) return;
  const bar = header.querySelector('.mast-inner');
  const nav = bar?.querySelector('.main-nav');
  const actions = bar?.querySelector('.head-actions');
  const account = actions?.querySelector('.panel-link');
  if (!nav || !account) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'mast-toggle';
  toggle.setAttribute('aria-label', nav.getAttribute('aria-label'));
  nav.id = 'site-navigation';
  toggle.setAttribute('aria-controls', nav.id);
  toggle.innerHTML = '<span aria-hidden="true"></span>';
  const accountPosition = document.createComment('account link');
  const navigationPosition = document.createComment('primary navigation');
  account.before(accountPosition);
  nav.before(navigationPosition);
  actions.after(toggle);

  const narrow = window.matchMedia('(max-width: 68rem)');
  function expanded(state) {
    toggle.setAttribute('aria-expanded', String(state));
    header.toggleAttribute('data-menu-open', state);
  }
  function layout() {
    const focused = document.activeElement;
    const keepNavFocus = focused === account || nav.contains(focused);
    if (narrow.matches) {
      toggle.after(nav);
      nav.after(account);
    } else {
      accountPosition.after(account);
      navigationPosition.after(nav);
    }
    expanded(narrow.matches && keepNavFocus);
    if (keepNavFocus) focused.focus({preventScroll:true});
    else if (!narrow.matches && focused === toggle) nav.querySelector('a')?.focus({preventScroll:true});
  }
  header.dataset.menuReady = '';
  layout();
  narrow.addEventListener('change', layout);
  toggle.addEventListener('click', () => expanded(!header.hasAttribute('data-menu-open')));
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[data-nav-page="standards"]');
    if (!link || !header.hasAttribute('data-menu-open') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
    expanded(false);
    document.getElementById('standartlar')?.focus({preventScroll:true});
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !header.hasAttribute('data-menu-open')) return;
    expanded(false);
    toggle.focus();
    event.preventDefault();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) expanded(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target) && header.hasAttribute('data-menu-open')) expanded(false);
  });
})();
