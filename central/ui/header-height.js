(() => {
  const header = document.querySelector('[data-sticky-mast]');
  if (!header) return;

  // Anchor links and keyboard focus should clear the header even when labels wrap.
  function updateOffset() {
    const height = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--eg-header-height', height + 'px');
  }
  updateOffset();
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(updateOffset).observe(header);
  } else {
    window.addEventListener('resize', updateOffset);
  }
})();
