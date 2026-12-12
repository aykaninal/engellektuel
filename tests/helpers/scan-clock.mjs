// A monotonic, isolated clock for scanner UI timers, including provider polling.
export function scanClock() {
  let now = 0, sequence = 0;
  const timers = new Map();
  function schedule(fn, ms, interval = false) {
    const id = ++sequence;
    timers.set(id, {fn, due: now + ms, interval: interval ? ms : 0});
    return id;
  }
  function advance(ms) {
    const end = now + ms;
    while (timers.size) {
      const [id, next] = [...timers].sort((a, b) => a[1].due - b[1].due)[0];
      if (next.due > end) break;
      now = next.due;
      if (next.interval) next.due += next.interval;
      else timers.delete(id);
      next.fn();
    }
    now = end;
  }
  return {advance, timers, globals:{
    performance:{now:() => now},
    setTimeout:schedule, clearTimeout:id => timers.delete(id),
    setInterval:(fn, ms) => schedule(fn, ms, true), clearInterval:id => timers.delete(id),
  }};
}
