(() => {
    const index = document.querySelector('.eng-article-index details');
    if (index && window.matchMedia('(max-width: 51rem)').matches) index.open = false;

    const header = document.querySelector('.eng-public-header');
    if (!header) return;

    const toggle = header.querySelector('.eng-public-toggle');
    const nav = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
    if (!nav) return;

    const editions = header.querySelector('details.eng-editions');
    const compact = window.matchMedia('(max-width: 68rem)');

    function setMenu(open) {
        header.dataset.engMenu = open ? 'open' : 'closed';
        toggle.setAttribute('aria-expanded', String(open));
    }

    setMenu(false);
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        if (editions) editions.open = false;
        setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    if (editions) {
        editions.addEventListener('toggle', () => {
            if (editions.open && compact.matches) setMenu(false);
        });
    }

    header.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        if (editions && editions.open) {
            editions.open = false;
            editions.querySelector('summary').focus();
        } else if (compact.matches && toggle.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            toggle.focus();
        } else {
            return;
        }
        event.preventDefault();
    });

    document.addEventListener('click', event => {
        if (editions && !editions.contains(event.target)) editions.open = false;
        if (!header.contains(event.target)) setMenu(false);
    });

    nav.addEventListener('click', event => {
        if (event.target.closest('a[href]')) setMenu(false);
    });

    compact.addEventListener('change', () => setMenu(false));
})();
