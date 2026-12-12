// Count only time the scan screen has had a chance to paint in a visible tab.
window.engScanDisplay = function () {
  let remaining = 5000, visibleSince = null, timer, frame, closed = false, release;
  const ready = new Promise(resolve => { release = resolve; });
  function pause() {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (visibleSince !== null) remaining -= performance.now() - visibleSince;
    frame = undefined;
    visibleSince = null;
  }
  function finish() {
    if (closed) return;
    closed = true;
    pause();
    document.removeEventListener?.('visibilitychange', changed);
    release();
  }
  function visible() {
    if (closed || document.hidden) return;
    visibleSince = performance.now();
    timer = setTimeout(finish, Math.max(remaining, 0));
  }
  function changed() {
    pause();
    if (document.hidden || closed) return;
    if (typeof window.requestAnimationFrame === 'function') {
      frame = window.requestAnimationFrame(() => { frame = window.requestAnimationFrame(visible); });
    } else visible();
  }
  document.addEventListener?.('visibilitychange', changed);
  changed();
  return {ready, finish};
};
