(function (wp) {
    'use strict';
    const { createElement: h } = wp.element;
    const { PlainText, useBlockProps } = wp.blockEditor;
    const fields = [
        'lang', 'title', 'hint', 'kindLabel', 'access', 'accessHelp', 'cookies', 'cookiesHelp',
        'urlLabel', 'submit', 'cookieSubmit', 'cookieNotice', 'emptyAddress'
    ];
    const attributes = Object.fromEntries(fields.map(field => [field, { type: 'string' }]));
    const data = window.engScannerEditor;
    if (!data) return;
    wp.blocks.registerBlockType('engellektuel/site-scanners', {
        apiVersion: 2, title: 'Engellektuel · ' + data.words[data.lang].title, category: 'widgets', icon: 'search',
        supports: {html: false, multiple: false}, attributes,
        edit({attributes: attrs, setAttributes}) {
            const words = data.words[attrs.lang] || data.words[data.lang];
            const props = useBlockProps({className: 'eng-scan-editor'});
            function field(key, tag) {
                return h(tag, {key}, h(PlainText, {
                    value: attrs[key] === undefined ? words[key] : attrs[key], placeholder: words[key],
                    'aria-label': words[key], onChange: value => setAttributes({[key]: value})
                }));
            }
            return h('div', props, field('title', 'h2'), field('hint', 'p'), field('kindLabel', 'p'),
                h('div', {className:'eng-scan-editor-options'},
                    h('div', null, field('access', 'h3'), field('accessHelp', 'p')),
                    h('div', null, field('cookies', 'h3'), field('cookiesHelp', 'p'))),
                field('urlLabel', 'strong'), field('emptyAddress', 'p'),
                field('submit', 'strong'), field('cookieSubmit', 'strong'), field('cookieNotice', 'p'));
        },
        save() { return null; }
    });
}(window.wp));
