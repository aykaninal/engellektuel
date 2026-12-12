(function (wp) {
    'use strict';
    const data = window.engHomeSectionsEditor;
    if (!data) return;
    const h = wp.element.createElement;
    const { InspectorControls, useBlockProps, MediaUpload, MediaUploadCheck } = wp.blockEditor;
    const { Button, PanelBody, TextareaControl } = wp.components;
    const preview = wp.serverSideRender.ServerSideRender || wp.serverSideRender.default || wp.serverSideRender;
    for (const [name, editions] of Object.entries(data.blocks)) {
        const fields = Object.keys(editions.tr).filter(key => key !== 'heroJump');
        const attributes = Object.fromEntries(['lang', ...fields].map(field => [field, { type: 'string' }]));
        const artwork = name.endsWith('/hero-reference-art');
        if (artwork) attributes.imageId = { type: 'integer' };
        wp.blocks.registerBlockType(name, {
            apiVersion: 2, title: editions[data.lang].title || editions[data.lang].standards, category: 'widgets',
            icon: artwork ? 'format-image' : (name.endsWith('/accessibility-standards') ? 'universal-access-alt' : 'privacy'),
            supports: { html: false, multiple: false }, attributes,
            edit({ attributes: attrs, setAttributes }) {
                const lang = editions[attrs.lang] ? attrs.lang : data.lang;
                const words = editions[lang];
                const imagePicker = artwork && h(MediaUploadCheck, null, h(MediaUpload, {
                    allowedTypes: ['image'], value: attrs.imageId,
                    onSelect: media => setAttributes({ imageId: media.id }),
                    render: ({ open }) => h(Button, { variant: 'secondary', onClick: open }, wp.i18n.__('Replace image'))
                }));
                return h('div', useBlockProps(),
                    h(InspectorControls, null,
                        h(PanelBody, { title: words.title || words.standards }, imagePicker, fields.map(key =>
                            h(TextareaControl, { key, label: words[key], value: attrs[key] ?? words[key],
                                onChange: value => setAttributes({ [key]: value }) })))),
                    h('div', { inert: '', style: { pointerEvents: 'none' } },
                        h(preview, { block: name, attributes: { ...attrs, lang }, httpMethod: 'POST' })));
            },
            save() { return null; }
        });
    }
}(window.wp));
