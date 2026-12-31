// @furki rank=2056 view
// furki — Oko na dotyku (OWN, zsz1, D746; plan-reszta-2512 §1: „Wolna kamera, zgłoszenia i edytor działają tylko z klawiatury i myszy … Na telefonie
// nie zgłosisz błędu”). In the mobile mode (view_mobile.js MOB.on — a phone, or ?mobile=1) two buttons at the picture's top, left of the score box:
//   OKO     — the free camera on and off (view_oko.js okoToggle, as F2);
//   ZGŁOŚ   — the report: with the camera off it turns it on and says how; with shots taken it opens the report's window (okoOpen: the
//             comment, Wyślij / Pobierz — the window's own buttons are plain HTML, a tap works them).
// With the camera on, the touch on the picture: one finger drags the camera (as the mouse's drag), two fingers pinch the zoom (view_zoomout.js
// zoomStep — a step per ×1.3 of their distance), a tap shows what is there (x, y, z, the layer: OKOV.pick), a double tap — a shot of that spot
// into the report (okoAdd, as the double click); and + / − buttons for the zoom, the stick on the panel still flies it (its arrows). View only:
// the world is read by view_oko.js's own functions, nothing written but the camera's place and the report's draft (as the mouse does).
const OKOD = { el: null, tap: 260, dbl: 320, move: 12, pinch: 1.3, t: new Map(), last: null, pin: null, drag: null };
function okoDotykTap(dt, moved, sinceLast, near) {   // pure: a finger's touch → 'drag' (it moved), 'dbl' (a second tap soon and near the last), 'tap', or '' (held too long)
  if (moved > OKOD.move) return 'drag'; if (dt > OKOD.tap) return ''; return sinceLast != null && sinceLast < OKOD.dbl && near ? 'dbl' : 'tap'; }
function okoDotykPinch(d0, d1) {   // pure: two fingers from distance d0 to d1 → the zoom's step (−1 closer, +1 further, 0 not yet) and the new base distance
  if (!(d0 > 0) || !(d1 > 0)) return [0, d0]; const r = d1 / d0; return r >= OKOD.pinch ? [-1, d1] : r <= 1 / OKOD.pinch ? [1, d1] : [0, d0]; }
const okoDotykOn = () => typeof MOB === 'object' && MOB && MOB.on;
function okoDotykMiejsce(sc, vw) {   // pure: the buttons' place (right, in px from the window's right edge) beside the score box sc (its client rect), never over it
  if (!sc || !(sc.width > 0) || !(vw > 0)) return { right: 8 }; return { right: Math.max(8, Math.round(vw - sc.left + 6)) }; }   // (review 26.12: they covered it)
function okoDotykBtns() {   // the buttons, once (shown only in the mobile mode; + and − only with the camera on)
  if (OKOD.el || typeof document !== 'object' || !document.body) return; const el = document.createElement('div'); el.id = 'oko-dotyk';
  el.innerHTML = '<b data-k="oko">OKO</b><b data-k="zg">ZGŁOŚ</b><b data-k="bl" class="z">+</b><b data-k="dl" class="z">−</b>';
  const css = document.createElement('style'); css.textContent = '#oko-dotyk{position:fixed;top:max(8px,env(safe-area-inset-top,0px));right:8px;z-index:45;display:none;gap:6px}'
    + 'body.mob #oko-dotyk{display:flex}#oko-dotyk b{font:700 12px/1 var(--mono,monospace);color:#ffd896;background:rgba(40,22,10,.88);border:2px solid #c98a4a;'
    + 'border-radius:8px;padding:9px 10px;touch-action:none;-webkit-user-select:none;user-select:none}#oko-dotyk b.z{display:none}#oko-dotyk.on b.z{display:block}'
    + '#oko-dotyk.on b[data-k=oko]{background:#ffb347;color:#1a110a}';
  document.head.appendChild(css); document.body.appendChild(el); OKOD.el = el;
  const go = (k) => { if (typeof okoToggle !== 'function') return;
    if (k === 'oko') okoToggle(!OKOV.on);
    else if (k === 'zg') { if (!OKOV.on) okoToggle(true); if (OKOV.draft && OKOV.draft.shots.length) okoOpen(); else okoSay('Stuknij dwa razy w miejsce, które chcesz zgłosić — potem ZGŁOŚ.'); }
    else if (k === 'bl' && typeof zoomStep === 'function') zoomStep(-1); else if (k === 'dl' && typeof zoomStep === 'function') zoomStep(1); };
  el.addEventListener('touchstart', (e) => { const b = e.target.closest && e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); e.stopPropagation(); go(b.getAttribute('data-k')); },
    { passive: false });
  el.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-k]'); if (b) go(b.getAttribute('data-k')); }); }
function okoDotykXY(t) { const r = cv.getBoundingClientRect(), k = cv.width / (r.width || 1); return [(t.clientX - r.left) * k, (t.clientY - r.top) * k]; }
function okoDotykStart(e) {   // the camera on: fingers on the picture are the camera's, not the game's
  if (!okoDotykOn() || !OKOV.on || (typeof okoUIOpen === 'function' && okoUIOpen())) return; e.preventDefault(); e.stopPropagation(); const now = performance.now();
  if (typeof mapaAte === 'function' && mapaAte(now)) return;   // (zmapa: the tap was on a map — the camera went there, U-20)
  for (const t of e.changedTouches) { const [x, y] = okoDotykXY(t); OKOD.t.set(t.identifier, { x0: x, y0: y, x, y, t0: now }); }
  if (OKOD.t.size === 2) { const [a, b] = [...OKOD.t.values()]; OKOD.pin = Math.hypot(a.x - b.x, a.y - b.y); OKOD.drag = null; }
  else if (OKOD.t.size === 1) { const [a] = [...OKOD.t.values()]; OKOD.drag = { sx: a.x, sy: a.y, x: OKOV.x, y: OKOV.y }; } }
function okoDotykMove(e) {
  if (!okoDotykOn() || !OKOV.on || !OKOD.t.size) return; e.preventDefault(); e.stopPropagation(); const V = typeof lastView === 'object' ? lastView : null;
  for (const t of e.changedTouches) { const q = OKOD.t.get(t.identifier); if (q) [q.x, q.y] = okoDotykXY(t); }
  if (OKOD.t.size >= 2 && OKOD.pin) { const [a, b] = [...OKOD.t.values()], [k, d] = okoDotykPinch(OKOD.pin, Math.hypot(a.x - b.x, a.y - b.y)); OKOD.pin = d;
    if (k && typeof zoomStep === 'function') zoomStep(k); return; }
  if (OKOD.drag && V) { const [a] = [...OKOD.t.values()], D = OKOD.drag; OKOV.x = D.x - (a.x - D.sx) / V.sc; OKOV.y = D.y + (a.y - D.sy) / V.sc; okoClamp(); } }
function okoDotykEnd(e) {
  if (!okoDotykOn() || !OKOV.on) { OKOD.t.clear(); return; } const now = performance.now();
  if (typeof mapaAte === 'function' && mapaAte(now) && !OKOD.t.size) { e.preventDefault(); return; }   // (zmapa: the map's tap, no pick)
  for (const t of e.changedTouches) { const q = OKOD.t.get(t.identifier); OKOD.t.delete(t.identifier); if (!q || OKOD.pin) continue;
    const L = OKOD.last, k = okoDotykTap(now - q.t0, Math.hypot(q.x - q.x0, q.y - q.y0), L ? now - L.t : null, !!L && Math.hypot(L.x - q.x, L.y - q.y) < 40);
    if (k === 'dbl') { OKOD.last = null; okoAdd(q.x, q.y); } else if (k === 'tap') { OKOD.last = { t: now, x: q.x, y: q.y }; const p = okoAt(q.x, q.y); if (p) OKOV.pick = p; } }
  if (OKOD.t.size < 2) OKOD.pin = null; if (!OKOD.t.size) OKOD.drag = null; e.preventDefault(); }
function okoDotykTick() {   // every half second: the buttons there in the mobile mode, their state with the camera, left of the score box
  if (!okoDotykOn()) return; okoDotykBtns(); if (!OKOD.el) return; OKOD.el.classList.toggle('on', !!OKOV.on);
  const sc = document.getElementById('score'), m = okoDotykMiejsce(sc ? sc.getBoundingClientRect() : null, window.innerWidth); OKOD.el.style.right = m.right + 'px'; }
if (typeof cv === 'object' && cv && typeof cv.addEventListener === 'function') {
  cv.addEventListener('touchstart', okoDotykStart, { capture: true, passive: false }); cv.addEventListener('touchmove', okoDotykMove, { capture: true, passive: false });
  cv.addEventListener('touchend', okoDotykEnd, { capture: true, passive: false }); cv.addEventListener('touchcancel', (e) => { OKOD.t.clear(); OKOD.pin = null; OKOD.drag = null; void e; },
    { capture: true }); }
if (typeof window === 'object' && window && typeof document === 'object' && typeof setInterval === 'function') setInterval(okoDotykTick, 500);   // (a page only)
