(() => {
  'use strict';
  // Keep only semantic structure needed by the selected rules. Never adopt or
  // import nodes from the fetched page into the document that runs the audit.
  const tags = new Set(('a abbr address area article aside b blockquote br button caption cite code col colgroup ' +
    'data datalist dd details dfn div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 ' +
    'header hgroup hr i img input label legend li main map mark menu nav ol optgroup option output p pre ' +
    'q s section select small span strong sub summary sup table tbody td textarea tfoot th thead time tr ul').split(' '));
  const skip = new Set(('applet audio base embed frame frameset head iframe link math meta noembed noframes noscript ' +
    'object portal script source style template title track video').split(' '));
  const attributes = new Set(('accesskey alt autocomplete checked colspan disabled for headers hidden href id inert ' +
    'lang multiple open readonly required role rowspan scope selected tabindex title type').split(' '));
  const references = new Set(('for headers aria-activedescendant aria-controls aria-describedby aria-details ' +
    'aria-errormessage aria-flowto aria-labelledby aria-owns').split(' '));

  function reconstruct(html) {
    const raw = new DOMParser().parseFromString(html, 'text/html');
    const ids = new Map();
    const positions = new WeakMap();
    const tagCount = new Map();
    let nodes = 0;
    let truncated = false;
    function id(original) {
      if (!ids.has(original)) ids.set(original, 'eng-ref-' + ids.size);
      return ids.get(original);
    }
    function copyAttrs(src, dest) {
      for (const attr of src.attributes) {
        const key = attr.name.toLowerCase();
        if (!attributes.has(key) && !/^aria-[a-z-]{1,40}$/.test(key)) continue;
        if (attr.value.length > 4096) { truncated = true; continue; }
        let value = attr.value;
        if (key === 'href') {
          if (!['a', 'area'].includes(dest.localName)) continue;
          value = '#';
        } else if (key === 'id') value = value ? id(value) : '';
        else if (references.has(key)) value = value.trim().split(/\s+/).filter(Boolean).map(id).join(' ');
        dest.setAttribute(key, value);
      }
      // Preserve the presence of a textual button label, without copying form values.
      if (dest.localName === 'input' && ['button','submit','reset'].includes(dest.type) && src.getAttribute('value')?.trim()) dest.value = '•';
      if (src.hasAttribute('style') && /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\s*(?:!\s*important\s*)?(?:;|$)/i.test(src.getAttribute('style'))) dest.hidden = true;
    }
    function append(src, parent, depth) {
      if (++nodes > 10000 || depth > 96) { truncated = true; return; }
      if (src.nodeType === Node.TEXT_NODE) { parent.append(document.createTextNode(src.data)); return; }
      if (src.nodeType !== Node.ELEMENT_NODE) return;
      const tag = src.localName.toLowerCase();
      if (skip.has(tag)) return;
      if (src.namespaceURI !== 'http://www.w3.org/1999/xhtml') {
        // Retain explicit SVG semantics and its text alternative without rendering artwork.
        if (tag === 'svg' && src.namespaceURI === 'http://www.w3.org/2000/svg') {
          const icon = document.createElementNS(src.namespaceURI, 'svg');
          copyAttrs(src, icon);
          for (const child of src.children) {
            if (child.namespaceURI !== src.namespaceURI || !['title', 'desc'].includes(child.localName)) continue;
            const label = document.createElementNS(src.namespaceURI, child.localName);
            copyAttrs(child, label);
            label.textContent = child.textContent;
            icon.append(label);
          }
          parent.append(icon);
        }
        return;
      }
      const dest = document.createElement(tags.has(tag) ? tag : 'span');
      copyAttrs(src, dest);
      const index = (tagCount.get(tag) || 0) + 1;
      tagCount.set(tag, index);
      positions.set(dest, tag + ' #' + index);
      parent.append(dest);
      if (tag === 'textarea') return;
      for (const child of src.childNodes) {
        if (nodes >= 10000) { truncated = true; break; }
        append(child, dest, depth + 1);
      }
    }
    copyAttrs(raw.documentElement, document.documentElement);
    document.title = raw.title || '';
    copyAttrs(raw.body, document.body);
    for (const child of raw.body.childNodes) {
      if (nodes >= 10000) { truncated = true; break; }
      append(child, document.body, 0);
    }
    return {positions, truncated};
  }

  async function inspect(html, lang) {
    const {positions, truncated} = reconstruct(html);
    const language = String(lang || 'en').toLowerCase().split('-')[0];
    // Rule names and instructions come from axe's licensed translations, never from the page.
    const locale = ENG_RULE_TEXT[language] || {};
    const raw = await axe.run(document, {
      runOnly: {type: 'rule', values: Object.keys(ENG_RULE_TEXT.en)}, iframes: false,
      elementRef: true, selectors: false, xpath: false, absolutePaths: false,
      resultTypes: ['violations','incomplete','passes','inapplicable']
    });
    return summarize(raw, language, locale, positions, truncated);
  }

  function summarize(raw, language, locale, positions, truncated) {
    const checks = [];
    const seen = new Set();
    const counts = {issue: 0, review: 0, pass: 0, na: 0};
    // A rule can fail for one node and pass for another. Display it once under
    // its most significant finding and show examples only from that finding.
    const priority = [['violations', 'issue'], ['incomplete', 'review'], ['passes', 'pass'], ['inapplicable', 'na']];
    for (const [group, status] of priority) {
      for (const entry of raw[group]) {
        if (seen.has(entry.id) || !Object.hasOwn(ENG_RULE_TEXT.en, entry.id)) continue;
        seen.add(entry.id);
        const text = locale[entry.id] || ENG_RULE_TEXT.en[entry.id];
        const examples = status === 'issue' || status === 'review'
          ? entry.nodes.slice(0, 3).map(node => positions.get(node.element) || (node.element?.localName || '')).filter(Boolean) : [];
        checks.push({id: entry.id, title: text[0], description: text[1], lang: locale[entry.id] ? language : 'en',
          helpUrl: entry.helpUrl, status, impact: entry.impact, count: entry.nodes.length, examples});
        counts[status]++;
      }
    }
    return {status: 'ok', partial: truncated || seen.size !== Object.keys(ENG_RULE_TEXT.en).length, counts, checks};
  }

  function start(event) {
    const port = event.ports[0];
    if (event.source !== parent || !port || event.data?.type !== 'eng-structural') return;
    removeEventListener('message', start);
    const {html, lang} = event.data;
    if (typeof html !== 'string' || html.length > 300000) { port.postMessage({status:'failed'}); port.close(); return; }
    inspect(html, lang).then(report => port.postMessage(report)).catch(() => port.postMessage({status:'failed'})).finally(() => port.close());
  }
  addEventListener('message', start);
})();
