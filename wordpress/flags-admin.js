(() => {
    const colour = document.getElementById('edug-color');
    if (colour) {
        colour.addEventListener('change', () => { colour.form.dataset.edugColor = colour.value; });
    }
    const select = document.getElementById('edug-language');
    if (select && typeof window.EngFlagPicker === 'function') {
        const supported = new Set(Array.from(select.options, option => option.value));
        function automaticLanguage() {
            const candidates = [...(navigator.languages || []), navigator.language, document.documentElement.lang];
            return candidates.map(tag => String(tag || '').toLowerCase().split(/[-_]/)[0])
                .find(code => supported.has(code)) || 'en';
        }
        const syncFlag = window.EngFlagPicker(select, {
            getLanguage: automaticLanguage,
            getLabel: () => select.labels[0].textContent.trim(),
        });
        window.addEventListener('languagechange', syncFlag);
    }
})();
