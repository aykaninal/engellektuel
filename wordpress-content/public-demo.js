(() => {
    const root = document.querySelector('.eng-public-demo');
    if (!root) return;
    const frame = root.querySelector('iframe');
    const iconControl = root.querySelector('.eng-demo-icon');
    const icon = iconControl.querySelector('select');
    const signup = root.querySelector('.eng-demo-signup');
    const hint = root.querySelector('.eng-demo-hint');
    const labels = JSON.parse(root.dataset.demoLabels);

    function loadPreview(updateAddress) {
        const mode = root.querySelector('input:checked').value;
        const url = new URL(frame.src);
        url.searchParams.set('mode', mode);
        url.searchParams.set('icon', icon.value);
        frame.title = labels.library + ' · ' + labels.modes[mode];
        frame.src = url.href;
        iconControl.hidden = mode === 'cookies';
        hint.textContent = mode !== 'cookies' && labels.viewHint
            ? labels.viewHint : labels.hints[mode].replace('{icon}', labels.icons[icon.value]);
        const registration = new URL(signup.href);
        registration.searchParams.set('service', mode);
        signup.href = registration.href;
        if (updateAddress) {
            const address = new URL(location.href);
            address.searchParams.set('mode', mode);
            address.searchParams.set('icon', icon.value);
            history.replaceState(history.state, '', address);
        }
    }
    root.addEventListener('change', event => {
        if (event.target.matches('input[name="eng-demo-mode"], select')) loadPreview(true);
    });
    root.querySelector('.eng-demo-restart').addEventListener('click', () => loadPreview(false));
})();
