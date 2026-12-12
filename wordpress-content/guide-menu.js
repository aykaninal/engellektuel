(() => {
    const link = document.querySelector('.eng-studio-guide-try a');
    if (!link) return;
    link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
        if (typeof window.ErisimDugmesi?.open !== 'function') return;
        event.preventDefault();
        window.ErisimDugmesi.open();
    });
})();
