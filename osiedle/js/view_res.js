// @furki rank=1956 view
// furki sandbox — Z435 (Michał 26.12, the LAN game with his son on a MacBook Pro M4: „gospodarz · klatek/s 12”, „konsola pokazuje 11 klatek na
// sekundę”; D871, OWN): the picture's resolution follows the frame rate. Measured (z435_host_fps_probe.mjs, the Nucbox): Chrome draws the town
// at Retina size (1920×1440 device px) at 58 frames a second, Firefox — whose 2D canvas is drawn by the CPU — at 21–24 (the solo page 19): every
// frame's draw() 42 ms, of it the pixel filter 24 ms, the ground 10–13, the buildings 4–7; at 1 device pixel a CSS pixel the same Firefox draws
// 60. The pixel filter (view_pix.js, the default ŚREDNIO) turns the world into 2.5-CSS-px blocks anyway, so a slow page loses almost nothing by
// drawing fewer pixels. RES.k — the share of the screen's device pixels the canvas has (fit(), render.js): 1 (as before) until the frames are
// slow — the mean interval of RES.look frames over RES.slow ms (under ~54 a second), the page in front — then once straight down to what the
// measured time asks for (the pixels scale with k²), in steps of RES.steps, never under 1 device px a CSS px; the canvas re-fitted between
// two frames. Two slow windows in a row (one hiccup — a blast, a guest joining, a screenshot — is not enough; review of zmpgra); after RES.up ms
// of frames at the screen's own pace one step back up, each step climbed once a page (RES.tried: slow again → down for good). resDpr(): the device px a
// CSS px the canvas really has —
// fit and every view module that sized its drawing by devicePixelRatio (the messages, the pixel blocks, the rain, the CRT) read it. Off on a
// ?test or ?scena page (the probes' pictures are fixed); ?res=1 never lowers it, ?res=0.5 (… 1) sets k. View only: nothing in W.
// Review of zgpu (27.12): with the GPU filter (view_pixgpu.js) Firefox's host at 0.75 ran at 46–52 a second and stayed there for good (the
// climb back from 0.5 too). Not the bar (22 ms) alone: a browser's frame intervals are whole screen refreshes — at 60 Hz 16.7 or 33.3 ms — so
// their median stays 16.7 ms down to ~40 a second and never saw it. The window is judged by its mean interval too (its two longest left out:
// a hiccup), i.e. the frames a second it really drew: over RES.slow 18.2 ms (under ~53 a second at 60 Hz) slow, RES.fast 18 ms and faster
// towards the climb. A step is kept only where it holds about the screen's pace. Two slow windows by the median (well under 40 a second) step
// down as before; slow by the mean alone it takes three in a row (a 2 s burst of slow frames straddles two windows: not a slow page).
// While view_pixgpu.js times the 2D filter against the GPU one (PGT.st '2d': a few seconds at a new canvas size) no window is judged.
const RES = { k: 1, look: 45, slow: 18.2, fast: 18, up: 20000, wait: 2500, steps: [1, 0.75, 0.5], t: [], last: 0, t0: 0, at: 0, auto: true, why: '', n: 0,
  run: 0, hard: 0, fastAt: 0, tried: {} };
const resCap = () => Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
function resDpr() { return resCap() * RES.k; }   // the canvas's device px a CSS px (render.js fit, view_msgs, view_pix, view_weather, view_crt, view_mobile)
try { const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), r = q.get('res');
  if (q.has('test') || q.has('scena')) RES.auto = false;
  if (r !== null && r !== '') { const v = +r; RES.auto = false; if (Number.isFinite(v)) RES.k = Math.max(0.25, Math.min(1, v)); } } catch (e) { RES.auto = true; }
function resPick(med) {   // the k the measured mean interval asks for (a 16.7 ms frame), as one of RES.steps, ≥ 1 device px a CSS px
  const want = RES.k * Math.sqrt(16.7 / med), floor = 1 / resCap();
  let k = RES.k; for (const s of RES.steps) if (s < RES.k && s >= floor - 1e-6) { k = s; if (s <= want) break; } return k; }
function resLook(now) {   // one drawn frame: its interval kept; two slow windows → the lower resolution, a long fast stretch → a step up (re-fit after the frame)
  if (!RES.auto || resCap() <= 1 + 1e-6) return;
  if (typeof document === 'object' && document && document.hidden) { RES.t.length = 0; RES.last = 0; RES.run = 0; RES.fastAt = 0; return; }
  if (typeof PGT === 'object' && PGT && PGT.st === '2d') { RES.t.length = 0; RES.last = 0; return; }   // (zgpu: view_pixgpu.js times the 2D pass — not the page's pace)
  if (!RES.t0) RES.t0 = now; const dt = RES.last ? now - RES.last : 0; if (RES.last && dt < 4) return; RES.last = now;   // (the split screen: one frame, two halves)
  if (now - Math.max(RES.t0, RES.at) < RES.wait || !(dt > 0) || dt > 250) return; RES.t.push(dt); if (RES.t.length < RES.look) return;
  const s = RES.t.slice().sort((a, b) => a - b), mid = s[s.length >> 1]; s.length -= 2; const med = s.reduce((a, b) => a + b, 0) / s.length;   // (the mean,
  RES.t.length = 0;   // its two longest out)
  if (med <= RES.slow) { RES.run = 0; RES.hard = 0; if (med > RES.fast) RES.fastAt = 0; else if (!RES.fastAt) RES.fastAt = now; else if (now - RES.fastAt >= RES.up) resUp(now);
    return; }
  RES.fastAt = 0; RES.run++; RES.hard = mid > RES.slow ? RES.hard + 1 : 0;
  if (RES.hard < 2 && RES.run < 3) return; RES.run = 0; RES.hard = 0;   // (one slow window: a hiccup — the next one decides; slow by the mean alone: three)
  const k = resPick(med); if (k >= RES.k) return;
  RES.why = `${Math.round(1000 / med)} klatek/s przy ${resDpr().toFixed(2)} px → ${(resCap() * k).toFixed(2)} px na piksel CSS`; resSet(k, now); }
function resUp(now) {   // a long stretch at the screen's pace: one step up, each step once (a climb that proves slow is not tried again)
  RES.fastAt = 0; const up = RES.steps.filter((x) => x > RES.k + 1e-6).pop(); if (!up || RES.tried[up]) return; RES.tried[up] = 1;
  RES.why = `płynnie od ${Math.round(RES.up / 1000)} s przy ${resDpr().toFixed(2)} px → z powrotem ${(resCap() * up).toFixed(2)} px na piksel CSS`; resSet(up, now); }
function resSet(k, now) { RES.k = k; RES.at = now; RES.n++; RES.run = 0; RES.hard = 0; RES.t.length = 0;
  if (typeof setTimeout === 'function') setTimeout(() => { if (typeof fit === 'function') fit(); }, 0); }   // (between two frames: a canvas resized mid-frame is cleared)
function layer_0020_res(R) { resLook(typeof performance === 'object' ? performance.now() : Date.now()); }   // Z435: first in the frame, nothing drawn
