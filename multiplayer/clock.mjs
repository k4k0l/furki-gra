// The host's clock. Browsers throttle a hidden tab's timers on the main thread to about one call a second (measured
// 27.11: setInterval 50 ms → 1/s after the tab goes to the background, the sim and every guest's frames stopped in bursts),
// but not a dedicated Worker's timers and not the messages it posts. So a Worker only beats time and the page steps the
// world when the beat arrives. Fixed step; catch-up at most MAX_CATCHUP steps per beat, a longer gap is skipped (a jump in
// time, never a long loop that would freeze the tab).
import { TICK_MS } from './room.mjs';
export const STEP_MS = TICK_MS, MAX_CATCHUP = 5;   // D43: 33.3 ms (30 steps a second)

// Pure accumulator: how many steps to run at time `now` (ms). Exported for the Node test.
export function makeAccumulator(step = STEP_MS, max = MAX_CATCHUP) {
  let last = null, acc = 0, skipped = 0;
  return {
    advance(now) {
      if (last === null) { last = now; return 0; }
      acc += Math.max(0, now - last); last = now;
      let n = Math.floor(acc / step + 1e-9); acc = Math.max(0, acc - n * step);   // (a step of 33.3 ms is not exact in floats)
      if (n > max) { skipped += n - max; n = max; acc = 0; }
      return n;
    },
    get skipped() { return skipped; }
  };
}

const BEAT = 'let t = null; onmessage = (e) => { clearInterval(t); if (e.data > 0) t = setInterval(() => postMessage(performance.now()), e.data); };';

// Browser: call onStep(n) with the number of steps due, driven by a Worker beat every step/10 ms (falls back to the page's own
// setInterval where a Worker cannot start, with a console warning — the host then slows down in a background tab).
export function startClock(onStep, step = STEP_MS) {
  const acc = makeAccumulator(step);
  const beat = (now) => { const n = acc.advance(now); if (n) onStep(n); };
  try {
    const w = new Worker(URL.createObjectURL(new Blob([BEAT], { type: 'text/javascript' })));
    w.onmessage = () => beat(performance.now());
    w.postMessage(step / 10);   // MP3.3: a beat every 25 ms let a step fall 25 ms late (75 ms apart) — a key waited up to 90 ms for the screen
    return { stop() { w.postMessage(0); w.terminate(); }, get skipped() { return acc.skipped; }, worker: true };
  } catch (err) {
    console.warn('Zegar bez Workera — w karcie w tle gospodarz zwolni.', err);
    const t = setInterval(() => beat(performance.now()), step / 10);
    return { stop() { clearInterval(t); }, get skipped() { return acc.skipped; }, worker: false };
  }
}
