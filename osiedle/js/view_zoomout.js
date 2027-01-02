// @furki rank=2001 view
// furki — Z382 (Michał 22.12: „parametryzowalne oddalenie kamery”; D522, OWN, drawing only): the camera's zoom-out as a parameter. One ladder of
// seven levels — Z162's three (JAK ORYGINAŁ, TROCHĘ DALEJ, DALEJ: the drawn F of model.js VIEWF.opts) and four further out (JESZCZE DALEJ, DALEKO,
// BARDZO DALEKO, Z LOTU PTAKA: the drawn height times k 1.2, 1.45, 1.7, 2 — render.js viewZoom); USTAWIENIA → ODDALENIE goes through all seven, the keys − and = (also the keypad's − +) one
// step out or in during the game, a phone two fingers on the picture (apart: closer, together: further). Kept in the browser ('furki.zoom' F as
// before, 'furki.zoomk' k); ?oddal=1.6 — any k from 1 to ZOOMOUT.max for this load (not kept). The simulation never reads it (its own frames —
// life, spawns, the network's VIEW box — stay the widest measured one, CAM.hmax): past that, at the edges of a frame zoomed out further than
// the original's widest, cars and people may be born or leave in sight, and the town is emptier there; a network guest's picture is never
// drawn wider than CAM.hmax (the host tells him what lies in that box only). The split screen: both halves the same level, each its own frame.
const ZOOMOUT = { k: 1, max: 2.2, ladder: [[1, 1], [1.2, 1], [1.4, 1], [1.4, 1.2], [1.4, 1.45], [1.4, 1.7], [1.4, 2]], say: 0, pinch: null,
  names: ['JAK ORYGINAŁ', 'TROCHĘ DALEJ', 'DALEJ', 'JESZCZE DALEJ', 'DALEKO', 'BARDZO DALEKO', 'Z LOTU PTAKA'], keysOut: ['Minus', 'NumpadSubtract'],
  keysIn: ['Equal', 'NumpadAdd'], hint: 'KLAWISZE - I = W GRZE · DALEJ NIŻ ORYGINAŁ: NA BRZEGACH MNIEJ RUCHU' };   // (the start screen's pixel font: no − ×)
ZOOMOUT.h = (h) => { const k = ZOOMOUT.k; if (!(k > 1)) return h;   // render.js viewZoom: the drawn height → times k (a network guest: within the host's box)
  const g = typeof W === 'object' && W && W.byNid && typeof CAM === 'object'; return g ? Math.max(h, Math.min(h * k, CAM.hmax)) : h * k; };
function zoomLevel() {   // the ladder's level nearest to the present F and k
  const f = typeof VIEWF === 'object' ? VIEWF.f : 1, L = ZOOMOUT.ladder; let b = 0, bd = Infinity;
  L.forEach(([F, k], i) => { const d = Math.abs(F - f) + Math.abs(k - ZOOMOUT.k); if (d < bd - 1e-9) { bd = d; b = i; } }); return b; }
function zoomName() { const i = zoomLevel(), [F, k] = ZOOMOUT.ladder[i];   // (a k from the address between two levels: its own number)
  return Math.abs(F - VIEWF.f) + Math.abs(k - ZOOMOUT.k) < 1e-6 ? ZOOMOUT.names[i] : `WŁASNE ${ZOOMOUT.k.toFixed(2).replace(/0$/, '').replace('.', ',')}`; }
function zoomKeep() { try { localStorage.setItem('furki.zoom', JSON.stringify(VIEWF.f)); localStorage.setItem('furki.zoomk', JSON.stringify(ZOOMOUT.k)); } catch (e) { return false; }
  return true; }
function zoomSet(i, keep = true) {   // → the level set (clamped to the ladder)
  const L = ZOOMOUT.ladder, j = Math.max(0, Math.min(L.length - 1, i)); VIEWF.f = L[j][0]; ZOOMOUT.k = L[j][1]; if (keep) zoomKeep();
  ZOOMOUT.say = (typeof performance === 'object' ? performance.now() : 0) + 1600; return j; }
const zoomStep = (d, wrap) => { const n = ZOOMOUT.ladder.length, i = zoomLevel() + d; return zoomSet(wrap ? (i + n) % n : i); };
(function zoomLoad() {   // the browser's choice (as render.js reads 'furki.zoom'; the probes and the panel: the default), then the address
  let q = null; try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
  try { const k = JSON.parse(localStorage.getItem('furki.zoomk')); if (q && !q.has('test') && !q.has('panel') && Number.isFinite(k)) ZOOMOUT.k = Math.max(1, Math.min(ZOOMOUT.max, k)); }
  catch (e) { ZOOMOUT.k = 1; }
  const a = q ? parseFloat((q.get('oddal') || '').replace(',', '.')) : NaN; if (Number.isFinite(a)) ZOOMOUT.k = Math.max(1, Math.min(ZOOMOUT.max, a)); })();
if (typeof TITLE === 'object' && TITLE && Array.isArray(TITLE.set)) { const r = TITLE.set.find((it) => it.t === 'ODDALENIE');   // USTAWIENIA → ODDALENIE: the seven
  if (r) Object.assign(r, { val: () => zoomName(), flip: () => { zoomStep(1, true); }, d: ZOOMOUT.hint }); }
function zoomTyping(e) { const t = e && e.target; return !!t && /INPUT|SELECT|TEXTAREA/.test(t.tagName || '') && t.type !== 'checkbox'; }
function zoomKey(e) {   // the keys − and = during the game (not while typing, not on the start screen: its own keys)
  if (!e || e.repeat || zoomTyping(e) || (typeof TITLE === 'object' && TITLE && TITLE.shown)) return false;
  const d = ZOOMOUT.keysOut.includes(e.code) ? 1 : ZOOMOUT.keysIn.includes(e.code) ? -1 : 0; if (!d) return false;
  zoomStep(d); if (e.preventDefault) e.preventDefault(); return true; }
function zoomTouch(e) {   // a phone: two fingers on the picture — apart closer, together further (a step every 1.25× of their distance)
  const T = e && e.touches ? [...e.touches].filter((t) => t.target === cv) : null;   // D526 (v249 review): both fingers on the picture — the thumb on the stick
  // or a button (view_mobile.js #mob) and one on the picture are play, not a pinch (e.touches lists every finger on the screen)
  if (!T || T.length !== 2) { if (e) ZOOMOUT.pinch = null; return false; }
  const d = Math.hypot(T[0].clientX - T[1].clientX, T[0].clientY - T[1].clientY); if (!(d > 0)) return false;
  if (e.type === 'touchstart' || !ZOOMOUT.pinch) { ZOOMOUT.pinch = { d, i: zoomLevel() }; return true; }
  const want = ZOOMOUT.pinch.i - Math.round(Math.log(d / ZOOMOUT.pinch.d) / Math.log(1.25)); if (want !== zoomLevel()) zoomSet(want);
  if (e.preventDefault) e.preventDefault(); return true; }
if (typeof window === 'object' && window && typeof window.addEventListener === 'function') window.addEventListener('keydown', zoomKey);
if (typeof cv === 'object' && cv && typeof cv.addEventListener === 'function') for (const t of ['touchstart', 'touchmove', 'touchend']) cv.addEventListener(t, zoomTouch, { passive: false });
function drawZoomSay(c) {   // a moment after a change: the level's name under the wanted heads
  const now = typeof performance === 'object' ? performance.now() : 0; if (!(ZOOMOUT.say > now)) return; const { Wd } = c, a = Math.min(1, (ZOOMOUT.say - now) / 400);
  g.save(); g.globalAlpha = a; g.font = `700 ${Math.max(12, Math.round(Wd / 56))}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'center';
  const t = `ODDALENIE: ${zoomName()}`, w = g.measureText(t).width, y = Math.round(Wd / 95 * 7.6);
  g.fillStyle = 'rgba(14,10,8,0.72)'; g.fillRect(Wd / 2 - w / 2 - 10, y - Wd / 56, w + 20, Wd / 56 * 1.45); g.fillStyle = MAT.ink; g.fillText(t, Wd / 2, y); g.restore(); }
// A1-lite (v238): this module's HUD slot — `hud_RANK_name(c)`, found by render.js in rank order
function hud_2250_zoomout(c) { drawZoomSay(c); }   // Z382: ODDALENIE's name for a moment after − or = (or a pinch)
