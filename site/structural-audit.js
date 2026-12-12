(() => {
  'use strict';
  function inspect(snapshot, lang, signal) {
    return new Promise((resolve, reject) => {
      const frame = document.createElement('iframe');
      frame.title = 'Engellektuel';
      frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('inert', '');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.tabIndex = -1;
      frame.referrerPolicy = 'no-referrer';
      // Give axe a viewport without moving focus or hiding the snapshot's contents.
      Object.assign(frame.style, {
        position: 'fixed', left: '-12000px', top: '0', width: '1024px', height: '768px',
        border: '0', pointerEvents: 'none'
      });
      const channel = new MessageChannel();
      function finish(report) {
        clearTimeout(timeout);
        if (signal) signal.removeEventListener('abort', abort);
        channel.port1.close();
        channel.port2.close();
        frame.remove();
        if (signal && signal.aborted) reject(new DOMException('Aborted', 'AbortError'));
        else resolve(report);
      }
      function abort() { finish({status: 'failed'}); }
      const timeout = setTimeout(abort, 25000);
      if (signal && signal.aborted) return abort();
      if (signal) signal.addEventListener('abort', abort, {once: true});
      channel.port1.onmessage = ({data}) => {
        if (data?.status !== 'ok' || !Array.isArray(data.checks)) return finish({status: 'failed'});
        finish({
          ...data, origin: snapshot.origin,
          partial: Boolean(snapshot.partial || data.partial), checkedAt: new Date().toISOString()
        });
      };
      frame.addEventListener('error', abort, {once: true});
      frame.addEventListener('load', () => {
        // An iframe sandboxed without allow-same-origin has an opaque origin.
        frame.contentWindow.postMessage({type: 'eng-structural', html: snapshot.html, lang}, '*', [channel.port2]);
      }, {once: true});
      frame.src = window.engScanConfig?.frame || '/structural-frame.html';
      document.body.append(frame);
    });
  }

  async function run(site, {signal, lang = document.documentElement.lang, onStage} = {}) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    signal?.addEventListener('abort', abort, {once: true});
    const timer = setTimeout(abort, 38000);
    try {
      const response = await fetch(window.engScanConfig?.accessEndpoint || '/api/central/access-snapshot', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({site}), signal: controller.signal,
        credentials: 'omit', cache: 'no-store'
      });
      if (response.status === 429) return {status: 'limited'};
      const snapshot = await response.json();
      if (snapshot.status !== 'ok') return {status: snapshot.status || 'failed', reason:snapshot.reason, httpStatus:snapshot.httpStatus};
      if (!response.ok || typeof snapshot.html !== 'string' || snapshot.html.length > 300000) return {status: 'failed'};
      onStage?.('inspect');
      const report = await inspect(snapshot, lang, controller.signal);
      if (report.status === 'ok') onStage?.('report');
      return report;
    } catch (err) {
      if (signal?.aborted) throw err;
      return {status: 'failed'};
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }
  window.EngStructuralAudit = Object.freeze({run});
})();
