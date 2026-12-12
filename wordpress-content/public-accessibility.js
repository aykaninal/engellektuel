(() => {
    const section = document.querySelector('.eng-access-service');
    if (!section) return;

    section.querySelectorAll('[data-widget-target]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
            if (typeof window.ErisimDugmesi?.open !== 'function') return;
            event.preventDefault();
            if (link.dataset.widgetTarget === 'color') window.ErisimDugmesi.open('color');
            else window.ErisimDugmesi.open();
        });
    });

    const sample = section.querySelector('#type-sample');
    const smaller = section.querySelector('#sample-smaller');
    const larger = section.querySelector('#sample-larger');
    const scale = section.querySelector('#sample-scale');
    const contrast = section.querySelector('#sample-contrast');
    const steps = [1, 1.25, 1.5, 2];
    const percent = new Intl.NumberFormat(section.closest('[lang]').lang, {style: 'percent'});
    let index = 0;

    function adjust(change) {
        index = Math.min(steps.length - 1, Math.max(0, index + change));
        sample.style.fontSize = steps[index] + 'em';
        scale.textContent = percent.format(steps[index]);
        smaller.disabled = index === 0;
        larger.disabled = index === steps.length - 1;
    }

    smaller.addEventListener('click', () => adjust(-1));
    larger.addEventListener('click', () => adjust(1));
    contrast.addEventListener('click', () => {
        const dark = contrast.getAttribute('aria-pressed') !== 'true';
        contrast.setAttribute('aria-pressed', String(dark));
        sample.classList.toggle('sample-dark', dark);
    });
    adjust(0);
})();
