(() => {
  const controls = Array.from(document.querySelectorAll('[data-setting]'));
  function refresh() {
    const preferences = window.ErisimDugmesi?.getPreferences();
    if (!preferences) return;
    document.getElementById('quick').hidden = false;
    controls.forEach(button => {
      button.setAttribute('aria-pressed', String(Boolean(preferences[button.dataset.setting])));
    });
  }
  document.getElementById('try-menu').addEventListener('click', event => {
    if (window.ErisimDugmesi && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      window.ErisimDugmesi.open();
    }
  });
  controls.forEach(button => button.addEventListener('click', () => {
    window.ErisimDugmesi.cycle(button.dataset.setting);
    refresh();
  }));
  document.getElementById('restore').addEventListener('click', () => {
    window.ErisimDugmesi.reset();
    refresh();
  });
  window.addEventListener('erisimdugmesi:change', refresh);
  window.addEventListener('erisimdugmesi:ready', refresh);
  refresh();
})();
