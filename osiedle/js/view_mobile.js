// @furki rank=1965 view
// furki — Z337 (Michał 20.12 01:17: „nie zawsze mogę próbować na laptopie. Czy możemy dodać eksperymentalny tryb mobile? … wydłużymy
// widoczny viewport w górę do krańca ekranu, a pod nim … po lewej przyciski (klakson, skok, uderzenie, ręczny) suwak do wyboru broni a po
// prawej gałka analogowa żeby ogarnąć przyciskanie jednocześnie, np. Up+Left”; D360–D362): an EXPERIMENTAL touch mode for a phone.
// On: auto — the device has only a coarse pointer (matchMedia „(pointer: coarse)” and no „(any-pointer: fine)”: iOS Safari, Android
// Chrome); ?mobile=1 forces it on (a laptop: the mouse works the controls too), ?mobile=0 off. Not a `@furki switch=` header — a view
// module cannot carry one (gen_lists.mjs), so its own key in the address, auto by default (D360).
// Portrait: the game's picture from the top edge (below the notch) down to the panel, the panel ~38% of the height under it — left: four
// square buttons (KLAKSON, SKOK, UDERZENIE, RĘCZNY), the weapon slider, DRZWI and MENU; right: a round stick with 8 directions.
// Landscape: the picture full screen, the same controls over its bottom corners (half see-through).
// View only: never reads the simulation's state for a decision nor writes W; it presses the keyboard's own keys — synthetic keydown and
// keyup on the page (ui.js keys, view_title.js menu, the key card, the flight's skip), so every action is the keyboard's (D361).
// A held stick or button stays pressed until its touch ends (touchend/touchcancel) — no watchdog: iOS sends touchmove only on movement;
// everything is let go on touchcancel, visibilitychange (hidden), blur and pagehide.
const MOB = { on: false, why: '', dead: 0.3, tap: 140, gap: 120, step: 34, held: new Map(), touch: new Map(), taps: [], el: null, knob: null, wpn: null };
const MOBKEY = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Space: ' ', KeyH: 'h', KeyF: 'f',
  KeyE: 'e', KeyX: 'x', KeyZ: 'z', Escape: 'Escape' };   // (the key's `key` for the event; ui.js reads `code`)
// the buttons: what each holds or taps — the keys of ui.js ctlNow (H horn, Space handbrake / on foot jump, F fire / without a gun a blow,
// X / Z weapons, E door) and view_title.js (Escape: the menu)
const MOBBTN = [{ id: 'horn', t: 'KLAKSON', k: 'KeyH' }, { id: 'jump', t: 'SKOK', k: 'Space' }, { id: 'hit', t: 'UDERZENIE', k: 'KeyF' },
  { id: 'hand', t: 'RĘCZNY', k: 'Space' }];
const MOBTAP = [{ id: 'door', t: 'DRZWI', k: 'KeyE' }, { id: 'menu', t: 'MENU', k: 'Escape' }];
function mobileDecide(q, mm) {   // pure: the address's search and matchMedia → { on, why } (why: 'url' or 'auto')
  const v = new URLSearchParams(q || '').get('mobile');
  if (v === '1' || v === '0') return { on: v === '1', why: 'url' };
  const m = (s) => { try { return !!(mm && mm(s).matches); } catch (e) { return false; } };
  return { on: m('(pointer: coarse)') && !m('(any-pointer: fine)'), why: 'auto' }; }
const MOBDIR = [['ArrowRight'], ['ArrowUp', 'ArrowRight'], ['ArrowUp'], ['ArrowUp', 'ArrowLeft'], ['ArrowLeft'], ['ArrowDown', 'ArrowLeft'], ['ArrowDown'],
  ['ArrowDown', 'ArrowRight']];   // (from the right, counter-clockwise: 45° each)
function stickKeys(dx, dy, r, dead = MOB.dead) {   // pure: the finger's offset from the stick's centre (px, y down), its radius → the arrows held
  const d = Math.hypot(dx, dy); if (!(r > 0) || !(d > dead * r)) return [];   // (inside the dead zone: nothing)
  const a = Math.atan2(-dy, dx) * 180 / Math.PI; return MOBDIR[((Math.round(a / 45) % 8) + 8) % 8]; }
// Z353 (D501, Michał 22.12: „potrzebujemy lepszego operowania gazem”, 01:13: „to wszystko powinny być automaty”): in a car the stick is an analog
// pedal — how far it is pushed into a sector with ↑ or ↓ is the depth of that key's pedal (automat.js: in D ↑ the gas, ↓ the brake; c.pedal):
// up to 30 % of its radius nothing (the dead zone), past 75 % all of it, between a share (stickGas). The arrows are held as before (on foot
// a walk is a walk at any push, a sprint the same), the share rides along in ui.js ctlNow (mobPedal) — the sandbox's own controls only
const MOBGAS = { lo: 0.3, hi: 0.75, g: 0, on: false };
function stickGas(dx, dy, r) {   // pure: the finger's offset (px, y down) and the stick's radius → the pedal's depth 0–1 (0 outside the ↑ and ↓ sectors)
  const k = stickKeys(dx, dy, r); if (!(r > 0) || !(k.includes('ArrowUp') || k.includes('ArrowDown'))) return 0;
  return Math.min(1, Math.max(0, (Math.hypot(dx, dy) / r - MOBGAS.lo) / (MOBGAS.hi - MOBGAS.lo))); }
const mobPedal = () => (MOB.on && MOBGAS.on ? { pedal: MOBGAS.g } : null);   // ui.js ctlNow: the stick's depth while a finger holds it
function mobKey(type, code) {   // one synthetic key event on the page, as the keyboard sends it (ui.js, view_title.js listen on window)
  if (typeof document !== 'object' || typeof KeyboardEvent !== 'function') return;
  const e = new KeyboardEvent(type, { code, key: MOBKEY[code] || code, bubbles: true, cancelable: true });
  (document.body || document).dispatchEvent(e); }
function mobHold(src, code, on) {   // a key held while any of its sources holds it (SKOK and RĘCZNY share Space; the stick its arrows)
  let S = MOB.held.get(code); if (!S) MOB.held.set(code, (S = new Set()));
  const was = S.size > 0; if (on) S.add(src); else S.delete(src);
  if (!was && S.size) mobKey('keydown', code); else if (was && !S.size) mobKey('keyup', code); }
function mobTap(code) { MOB.taps.push(code); if (MOB.taps.length === 1) mobTapRun(); }   // a short press, queued (two weapon steps: two presses)
function mobTapRun() {   // held MOB.tap ms (a step or more at 10–30/s: weapons.js switches once per press), then MOB.gap ms up
  const code = MOB.taps[0]; if (!code) return; mobHold('tap', code, true);
  setTimeout(() => { mobHold('tap', code, false); setTimeout(() => { MOB.taps.shift(); mobTapRun(); }, MOB.gap); }, MOB.tap); }
function mobStick(id, x, y) {   // the stick under a finger: its arrows held, the knob drawn where the finger is (clamped to the ring)
  const T = MOB.touch.get(id), r = T.r, dx = x - T.cx, dy = y - T.cy, want = new Set(stickKeys(dx, dy, r));
  MOBGAS.g = stickGas(dx, dy, r); MOBGAS.on = true;   // Z353: the pedal's depth (mobPedal)
  for (const k of MOBDIR.flat()) mobHold('stick' + id, k, want.has(k));
  const d = Math.hypot(dx, dy), f = d > r ? r / d : 1;
  if (MOB.knob) MOB.knob.style.transform = `translate(${(dx * f).toFixed(1)}px, ${(dy * f).toFixed(1)}px)`; }
function mobStart(id, el, x, y) {   // a finger (or the mouse) comes down on a control
  const c = el && el.closest ? el.closest('[data-mob]') : null; if (!c || MOB.touch.has(id)) return false;
  const kind = c.getAttribute('data-mob'), T = { kind, el: c, x0: x, x, moved: 0 }; MOB.touch.set(id, T);
  if (typeof SND === 'object' && SND && typeof SND.init === 'function') try { SND.init(); } catch (e) { /* sound stays off */ }   // (a touch is the gesture iOS wants)
  c.classList.add('held');
  if (kind === 'stick') { const b = c.getBoundingClientRect(); T.cx = b.left + b.width / 2; T.cy = b.top + b.height / 2; T.r = b.width / 2; mobStick(id, x, y); }
  else if (kind === 'btn') mobHold('btn' + id, c.getAttribute('data-k'), true);
  return true; }
function mobMove(id, x, y) {   // a finger moves (iOS: only then — a still finger keeps its keys)
  const T = MOB.touch.get(id); if (!T) return;
  if (T.kind === 'stick') mobStick(id, x, y);
  else if (T.kind === 'wpn') { T.moved = Math.max(T.moved, Math.abs(x - T.x0)); while (Math.abs(x - T.x) >= MOB.step) { const s = Math.sign(x - T.x);
    T.x += s * MOB.step; mobTap(s > 0 ? 'KeyX' : 'KeyZ'); } } }   // (a slide: one weapon per MOB.step px, X next, Z previous)
function mobEnd(id, cancel) {   // a finger lifts (or the system takes the touch: cancel) — its keys go up
  const T = MOB.touch.get(id); if (!T) return; MOB.touch.delete(id); T.el.classList.remove('held');
  if (T.kind === 'stick') { for (const k of MOBDIR.flat()) mobHold('stick' + id, k, false); MOBGAS.g = 0; MOBGAS.on = false; if (MOB.knob) MOB.knob.style.transform = ''; }
  else if (T.kind === 'btn') mobHold('btn' + id, T.el.getAttribute('data-k'), false);
  else if (!cancel && T.kind === 'tap') mobTap(T.el.getAttribute('data-k'));
  else if (!cancel && T.kind === 'wpn' && T.moved < 10) { const b = T.el.getBoundingClientRect(); mobTap(T.x0 < b.left + b.width / 2 ? 'KeyZ' : 'KeyX'); } }
function mobRelease() {   // everything up: the app goes to the background, the page loses focus, the system cancels the touches
  for (const id of [...MOB.touch.keys()]) mobEnd(id, true); MOBGAS.g = 0; MOBGAS.on = false;
  for (const [code, S] of MOB.held) if (S.size) { S.clear(); mobKey('keyup', code); } }
function mobWeapon() {   // the slider's label: the weapon in hand (a view read of W, every 300 ms)
  if (!MOB.wpn || typeof W !== 'object' || !W) return; let s = 'pięści';
  try { if (W.weapon && typeof WEAPON === 'object' && WEAPON[W.weapon]) s = WEAPON[W.weapon].name; } catch (e) { s = '—'; }
  if (MOB.wpn.textContent !== s) MOB.wpn.textContent = s; }
const MOBCSS = `
#mob { display: none; }
body.mob.clean #mob { display: flex; position: fixed; left: 0; right: 0; bottom: 0; height: 38vh; height: 38dvh; z-index: 40; box-sizing: border-box; gap: 10px;
  padding: 10px max(12px, env(safe-area-inset-right, 0px)) max(10px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
  background: #0b0806; justify-content: space-between; align-items: center; }
body.mob.clean .view { inset: auto; top: env(safe-area-inset-top, 0px); left: 0; right: 0; bottom: 38vh; bottom: 38dvh; width: auto; height: auto; margin: 0; }
body.mob, body.mob #mob, body.mob .view { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
body.mob { overscroll-behavior: none; touch-action: manipulation; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
#mob, #mob * { touch-action: none; }
#mob .l { display: flex; flex-direction: column; gap: 8px; width: min(46vw, calc(38vh - 120px), 260px);
  width: min(46vw, calc(38dvh - 120px), 260px); }
#mob .g { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#mob [data-mob] { box-sizing: border-box; display: flex; align-items: center; justify-content: center; text-align: center; border-radius: 8px;
  border: 2px solid #c98a4a; background: rgba(40,22,10,0.92); color: #ffd896; font: 700 12px/1.1 var(--mono); letter-spacing: .04em; cursor: pointer; }
#mob [data-mob].held { background: #ffb347; color: #1a110a; border-color: #ffe1a8; }
#mob .g [data-mob] { aspect-ratio: 1 / 1; width: 100%; }
#mob .w { height: 42px; justify-content: space-between; padding: 0 10px; font-size: 13px; }
#mob .w span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
#mob .t { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#mob .t [data-mob] { height: 34px; font-size: 11px; }
#mob .s { position: relative; flex: none; width: min(42vw, calc(38vh - 30px)); width: min(42vw, calc(38dvh - 30px));
  aspect-ratio: 1 / 1; border-radius: 50%; border-width: 3px; background: radial-gradient(circle, rgba(60,34,14,0.95), rgba(24,13,6,0.95)); }
#mob .s .a { position: absolute; inset: 0; color: #c98a4a; font-size: 15px; pointer-events: none; }
#mob .s .a b { position: absolute; transform: translate(-50%, -50%); }
#mob .s .k { position: absolute; left: 32%; top: 32%; width: 36%; height: 36%; border-radius: 50%; background: #c98a4a; box-shadow: 0 0 0 3px #1a110a inset; pointer-events: none; }
#mob .s.held { background: radial-gradient(circle, rgba(96,56,22,0.95), rgba(24,13,6,0.95)); }
#mob .s.held .k { background: #ffb347; }
@media (orientation: landscape) {
  body.mob.clean .view { top: 0; bottom: 0; }
  body.mob.clean #mob { height: auto; top: auto; background: transparent; pointer-events: none; align-items: flex-end; }
  body.mob.clean #mob > * { pointer-events: auto; opacity: .78; }
  #mob .l { width: min(21vw, calc(100vh - 170px), 180px); } #mob .s { width: min(22vw, 40vh); }
  #mob .g [data-mob] { font-size: 10px; }
}`;
function mobBuild() {   // the panel, its style and the phone's viewport (no pinch and no double-tap zoom over the game)
  const css = document.createElement('style'); css.id = 'mob-css'; css.textContent = MOBCSS; document.head.appendChild(css);
  let vm = document.querySelector('meta[name="viewport"]'); if (!vm) { vm = document.createElement('meta'); vm.name = 'viewport'; document.head.appendChild(vm); }
  vm.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  const el = document.createElement('div'); el.id = 'mob'; el.setAttribute('aria-label', 'Sterowanie dotykowe (tryb mobilny, eksperymentalny)');
  const arrows = ['→', '↗', '↑', '↖', '←', '↙', '↓', '↘'].map((s, i) => { const a = i * Math.PI / 4;
    return `<b style="left:${(50 + Math.cos(a) * 38).toFixed(1)}%;top:${(50 - Math.sin(a) * 38).toFixed(1)}%">${s}</b>`; }).join('');
  el.innerHTML = `<div class="l"><div class="g">${MOBBTN.map((B) => `<div data-mob="btn" data-k="${B.k}" id="mob-${B.id}">${B.t}</div>`).join('')}</div>`
    + `<div data-mob="wpn" class="w" id="mob-wpn"><b>◀</b><span>pięści</span><b>▶</b></div>`
    + `<div class="t">${MOBTAP.map((B) => `<div data-mob="tap" data-k="${B.k}" id="mob-${B.id}">${B.t}</div>`).join('')}</div></div>`
    + `<div data-mob="stick" class="s" id="mob-stick"><div class="a">${arrows}</div><div class="k"></div></div>`;
  document.body.appendChild(el); MOB.el = el; MOB.knob = el.querySelector('.k'); MOB.wpn = el.querySelector('#mob-wpn span');
  const opt = { passive: false };
  el.addEventListener('touchstart', (e) => { e.preventDefault(); for (const t of e.changedTouches) mobStart(t.identifier, t.target, t.clientX, t.clientY); }, opt);
  el.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) mobMove(t.identifier, t.clientX, t.clientY); }, opt);
  el.addEventListener('touchend', (e) => { e.preventDefault(); for (const t of e.changedTouches) mobEnd(t.identifier, false); }, opt);
  el.addEventListener('touchcancel', (e) => { for (const t of e.changedTouches) mobEnd(t.identifier, true); }, opt);
  el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && mobStart('m', e.target, e.clientX, e.clientY)) e.preventDefault(); });   // (?mobile=1 on a laptop)
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mobMove('m', e.clientX, e.clientY); });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') mobEnd('m', false); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('gesturestart', (e) => e.preventDefault(), opt);   // (iOS pinch over the game)
  const cv = document.getElementById('world');   // ui.js watches the canvas's width only; here its height changes (the orientation, the toolbar)
  if (cv && typeof ResizeObserver === 'function') new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (Math.abs(r.height * d - cv.height) > 1 && typeof fit === 'function') fit(); }).observe(cv);
  setInterval(mobWeapon, 300); }
function mobileSet(on) {   // the mode on or off (a scene turns it on on a laptop); off: the panel hidden, every key up
  if (typeof document !== 'object' || !document.body) return; MOB.on = !!on; if (MOB.on && !MOB.el) mobBuild();
  if (!MOB.on) mobRelease(); document.body.classList.toggle('mob', MOB.on);
  if (typeof dispatchEvent === 'function' && typeof Event === 'function') dispatchEvent(new Event('resize')); }   // (ui.js fit: the canvas's new size)
// the key card (view_keycard.js) on a phone: what the panel does, not the keyboard; its first line names the mode
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;
  keyCardRows = (o) => (MOB.on ? [['Tryb mobilny', '(eksperymentalny) · ?mobile=0 wyłącza'], ['gałka', 'jazda i chód, 8 kierunków (gaz + skręt naraz)'],
    ['gałka lekko w górę · w dół', 'w aucie trochę gazu · hamulca — im dalej, tym więcej (Z353)'],
    ['KLAKSON · UDERZENIE', 'klakson, syrena · strzał, bez broni cios'], ['SKOK · RĘCZNY', 'pieszo skok · w aucie ręczny'],
    ['◀ broń ▶', 'przesuń palcem albo dotknij boku'], ['DRZWI · MENU', 'wsiądź / wysiądź · menu'], ['mapa', 'dotknij mapy w rogu']] : kc0(o)); }
if (typeof addEventListener === 'function' && typeof document === 'object' && typeof location === 'object') {
  const D = mobileDecide(location.search, typeof matchMedia === 'function' ? (m) => matchMedia(m) : null); MOB.why = D.why;
  if (D.on) mobileSet(true);
  addEventListener('blur', mobRelease); addEventListener('pagehide', mobRelease);
  if (typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', () => { if (document.hidden) mobRelease(); }); }
