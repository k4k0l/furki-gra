// @furki rank=1965 view
// furki — the touch mode for a phone: Z337 (Michał 20.12 01:17: „nie zawsze mogę próbować na laptopie. Czy możemy dodać eksperymentalny
// tryb mobile?”; D360–D362) and Z468 (27.12 20:30: „sterowanie w wersji mobilnej powinno na gałce odpowiadać kierunkowi obrotu postaci.
// powinno też się dać obrócić bez ruszania się zatem potrzeba pewnie stopniowania wychylenia gałki. obecnie strzałka w górę oznacza chyba
// chodzenie niezależnie od obrotu postaci a obrót możliwy jest tylko przez poruszanie się w innym kierunku.”; zmobile, D1070–D1073, OWN).
// On: auto — the device has only a coarse pointer (matchMedia „(pointer: coarse)” and no „(any-pointer: fine)”: iOS Safari, Android
// Chrome); ?mobile=1 forces it on (a laptop: the mouse works the controls too), ?mobile=0 off (D360).
// THE STICK (Z468, D1070): it floats — it comes down where the thumb lands in the left part of the screen (view_mobui.js lays the zone out:
// under the corner map and the messages, never over them) and shows its ring and knob there. Its direction is the screen's direction the
// figure should face — absolute, as the pad's stick (view_pad.js padStick, D992), not „up = forward”. How far it is pushed is graded
// (MOBSTICK, fractions of the ring's radius): inside `dz` nothing; up to `turn` the figure turns on the spot to face it (no step); up to `run`
// it walks that way (a step only once it faces within PAD.aim, so a turn round is made on the spot first); past `run` it runs (sprint). In a
// car the stick is the pad's in the easy mode: x the analog steer (padSteer), up the gas, down the brake and at a stop reverse (padEasy) — and
// the easy mode itself (view_latwe.js: the wheel's reach falls with the speed, the car straightens itself) is ON by default on a phone, as for
// a pad. The stick's controls join the pad's in view_pad.js padMix (one place for the solo page's ui.js ctlNow and the network page's
// town_demo.mjs controlsNow, host and guest alike: steer and pedal in k/32 — room.mjs takes them, the guest's prediction counts the same).
// THE BUTTONS (D361 kept): they press the keyboard's own keys — synthetic keydown / keyup on the page, so every action is the keyboard's;
// a held button stays pressed until its touch ends (touchend/touchcancel; iOS sends touchmove only on movement — no watchdog); everything is
// let go on touchcancel, visibilitychange (hidden), blur and pagehide. The layout, the top bar, the message drawer: view_mobui.js.
// View only: reads W and the page, never writes W.
const MOB = { on: false, why: '', tap: 140, gap: 120, slop: 14, held: new Map(), touch: new Map(), taps: [], ui: null, lay: null,
  stick: { on: false, id: null, cx: 0, cy: 0, x: 0, y: 0, r: 58, lx: 0, ly: 0, m: 0, grade: '' } };
const MOBSTICK = { dz: 0.16, turn: 0.35, run: 0.85, follow: 1.5, step: 16 };   // of the ring's radius: the dead zone (the pad's PAD.dz), the turn on the
// spot below `turn`, a walk below `run`, a run from it; the finger past follow × the radius drags the ring after it; deg of heading a step's full turn
const MOBKEY = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Space: ' ', KeyH: 'h', KeyF: 'f',
  KeyE: 'e', KeyX: 'x', KeyZ: 'z', KeyK: 'k', KeyG: 'g', KeyT: 't', KeyM: 'm', KeyP: 'p', Tab: 'Tab', Escape: 'Escape', ShiftLeft: 'Shift', KeyB: 'b' };   // (the key's
// `key` for the event; ui.js and the network page read `code`)
function mobileDecide(q, mm) {   // pure: the address's search and matchMedia → { on, why } (why: 'url' or 'auto')
  const v = new URLSearchParams(q || '').get('mobile');
  if (v === '1' || v === '0') return { on: v === '1', why: 'url' };
  const m = (s) => { try { return !!(mm && mm(s).matches); } catch (e) { return false; } };
  return { on: m('(pointer: coarse)') && !m('(any-pointer: fine)'), why: 'auto' }; }
// ---- the stick's model (pure)
const mobClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mobQ = (v) => (typeof padQ === 'function' ? padQ(v) : Math.round(v * 32) / 32);   // (the network's steps: view_pad.js, D1058)
const mobWrap = (a) => (typeof padWrap === 'function' ? padWrap(a) : ((((a + 180) % 360) + 360) % 360) - 180);
const mobAim = () => (typeof PAD === 'object' && PAD && PAD.aim) || 75;
function mobVec(dx, dy, r) {   // pure: the finger's offset from the ring's centre (px, y down) and its radius → { lx, ly } (the pad's axes, at most 1 long) and m
  const d = Math.hypot(dx, dy); if (!(r > 0) || !(d > 0)) return { lx: 0, ly: 0, m: 0 }; const m = Math.min(1, d / r);
  return { lx: (dx / d) * m, ly: (dy / d) * m, m }; }
function mobGrade(m) { return m <= MOBSTICK.dz ? '' : m < MOBSTICK.turn ? 'obrot' : m < MOBSTICK.run ? 'chod' : 'bieg'; }   // pure: the push's grade
function mobFoot(lx, ly, heading) {   // pure: the stick on foot → null (dead zone) or { steer, throttle, sprint, grade, h } — h the screen's direction
  // (0 up, 90 right: the world's heading, view_pad.js padStick); the steer the pad's (difference / 16°, k/32; sim.js walkStep turns by steer ·
  // min(16°, 4° · held steps) — never past the stick's direction)
  const m = Math.hypot(lx, ly), grade = mobGrade(m); if (!grade) return null;
  const h = Math.atan2(lx, -ly) / (Math.PI / 180), d = mobWrap(h - (heading || 0)), steer = mobQ(mobClamp(d / MOBSTICK.step, -1, 1));
  const go = grade !== 'obrot' && Math.abs(d) < mobAim() ? 1 : 0; return { steer, throttle: go, sprint: grade === 'bieg' && go ? 1 : 0, grade, h }; }
function mobCar(lx, ly, v) {   // pure: the stick in a car → { steer, gas, brk } — the pad's: x the analog steer, the angle the pedals (the easy mode's, D993)
  const steer = typeof padSteer === 'function' ? padSteer(lx) : mobQ(lx), e = typeof padEasy === 'function' ? padEasy(lx, ly, v || 0) : { gas: 0, brk: 0 };
  return { steer, gas: e.gas, brk: e.brk }; }
function mobBlocked() {   // the stick drives nothing: the start's flight, a menu, the whole map, the start screen (as the pad: view_pad.js)
  try { if (typeof INTRO === 'object' && INTRO && INTRO.st) return true; if (typeof padMenuOpen === 'function' && padMenuOpen()) return true; } catch (e) { return true; }
  return false; }
function mobMix(c, P) {   // the stick's controls over c (the keys' and the pad's) for player P (his walk or his car) → the controls
  const S = MOB.stick; if (!MOB.on || !S.on || !P || mobBlocked()) return c; const o = { ...c };
  if (P.foot) { const f = mobFoot(S.lx, S.ly, P.foot.heading); if (!f) return c; o.steer = f.steer; o.throttle = Math.max(c.throttle || 0, f.throttle);
    if (f.sprint) o.sprint = 1; return o; }
  if (!P.car) return c; const k = mobCar(S.lx, S.ly, P.car.st ? Math.abs(P.car.st.v) : 0), keyDrive = !!(c.throttle || c.back);
  if (k.steer) o.steer = k.steer;
  if (k.gas) { o.throttle = 1; if (!keyDrive) o.pedal = k.gas; } else if (k.brk) { o.back = 1; if (!keyDrive) o.pedal = k.brk; }
  return o; }
const mobPedal = () => null;   // (ui.js ctlKeys still spreads it — Z353's pedal now rides in padMix: mobMix)
if (typeof padMix === 'function') { const pm0 = padMix;   // the stick after the pads, before the easy mode (view_pad.js padHook: padMix → latweCtl)
  padMix = function (c, k = 0, P = null, net = false) { const o = pm0(c, k, P, net); if (k !== 0 || !MOB.on || !MOB.stick.on) return o;
    const m = mobMix(o, P); if (m !== o && P && !P.foot && m.steer && typeof PAD === 'object' && PAD.slots[0]) PAD.slots[0].an = true;   // (an: an analog
    return m; }; }   // stick steers — the easy mode turns the wheel in at the pad's pace, view_latwe.js)
if (typeof latweOn === 'function') { const lo0 = latweOn;   // D1071: the easy mode on by default on a phone, as for a pad (the address and the kept choice first)
  latweOn = () => { if (!MOB.on) return lo0(); if (LATWE.q === null) LATWE.q = latweQuery() ?? undefined; if (LATWE.q !== undefined) return LATWE.q;
    const s = latweStore(); return s != null ? s : true; }; }
if (typeof latweAsk === 'function') { const la0 = latweAsk; latweAsk = () => (MOB.on ? false : la0()); }   // (its question names L and the d-pad: on a
// phone the switch is in the „więcej” drawer)
if (typeof padhKeyOf === 'function') { const pk0 = padhKeyOf;   // the first goal's chips: the buttons' words on a phone (view_padhint.js)
  padhKeyOf = (b) => (MOB.on ? { A: 'WSIADAJ', X: 'STRZAŁ', B: 'SKOK' }[b] || pk0(b) : pk0(b)); }
// ---- the keys
function mobKey(type, code, shift = false) {   // one synthetic key event on the page, as the keyboard sends it (ui.js, view_title.js, the network page
  // listen on window); shift: with Shift held (v281b, Z486: the radio's long press is Shift+B — ui.js and town_demo.mjs read e.shiftKey)
  if (typeof document !== 'object' || typeof KeyboardEvent !== 'function') return; const k = MOBKEY[code] || code;
  const e = new KeyboardEvent(type, { code, key: shift && k.length === 1 ? k.toUpperCase() : k, shiftKey: !!shift, bubbles: true, cancelable: true });
  (document.body || document).dispatchEvent(e); }
function mobHold(src, code, on) {   // a key held while any of its sources holds it
  let S = MOB.held.get(code); if (!S) MOB.held.set(code, (S = new Set()));
  const was = S.size > 0; if (on) S.add(src); else S.delete(src);
  if (!was && S.size) mobKey('keydown', code); else if (was && !S.size) mobKey('keyup', code); }
function mobTap(code, ms = MOB.tap) { MOB.taps.push([code, ms]); if (MOB.taps.length === 1) mobTapRun(); }   // a short press, queued (two weapon steps: two)
function mobTapRun() {   // held `ms` (a step or more at 10–30/s: weapons.js switches once per press), then MOB.gap ms up
  const q = MOB.taps[0]; if (!q) return; const [code, ms] = q; mobHold('tap', code, true);
  setTimeout(() => { mobHold('tap', code, false); setTimeout(() => { MOB.taps.shift(); mobTapRun(); }, MOB.gap); }, ms); }
function mobNow(code, shift) { mobKey('keydown', code, shift); mobKey('keyup', code, shift); }   // a press at once, in the touch's own handler (iOS: the chat's input may take
// the focus — and its keyboard — only inside the user's gesture)
// ---- the touches (view_mobui.js builds the elements: data-mob = zone, btn, tap, now, more, latwe, el — another module's element clicked;
// tap1 — a press when the finger lifts where it came down: within MOB.slop px, so a swipe that starts on it is not a press — the review: a swipe
// down from the bar's card counter opened the cards too; long — v281b (Z486, D2421): a press on the lift, its key alone when short, with Shift
// when held MOBLONG.ms or longer — the radio's B / Shift+B; past MOBLONG.ms the button says what the lift will do: its data-t2)
const MOBLONG = { ms: 550 };   // ms: a long press (the radio's: the next live station)
function mobRing(show) {   // the ring and the knob where the stick is (idle: faint at its rest place)
  const U = MOB.ui, S = MOB.stick; if (!U || !U.ring) return; const r = S.r, cx = show ? S.cx : U.rest.x, cy = show ? S.cy : U.rest.y;
  Object.assign(U.ring.style, { left: `${(cx - r).toFixed(1)}px`, top: `${(cy - r).toFixed(1)}px`, width: `${2 * r}px`, height: `${2 * r}px` });
  U.ring.classList.toggle('held', !!show); U.ring.setAttribute('data-grade', show ? S.grade : '');
  const k = show ? Math.min(1, S.m) : 0, ang = Math.atan2(S.ly, S.lx), kx = show ? Math.cos(ang) * k * r : 0, ky = show ? Math.sin(ang) * k * r : 0;
  U.knob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`; }
function mobStickAt(x, y) {   // the finger at (x, y): its vector, the grade — the ring dragged after a finger that ran past it
  const S = MOB.stick; let dx = x - S.cx, dy = y - S.cy; const d = Math.hypot(dx, dy), far = MOBSTICK.follow * S.r;
  if (d > far) { const k = 1 - far / d; S.cx += dx * k; S.cy += dy * k; dx = x - S.cx; dy = y - S.cy; }
  const v = mobVec(dx, dy, S.r); S.x = x; S.y = y; S.lx = v.lx; S.ly = v.ly; S.m = v.m; S.grade = mobGrade(v.m); mobRing(true); }
function mobStart(id, el, x, y) {   // a finger (or the mouse) comes down on a control
  const c = el && el.closest ? el.closest('[data-mob]') : null; if (!c || MOB.touch.has(id)) return false;
  const kind = c.getAttribute('data-mob'), T = { kind, el: c, x0: x, y0: y }; if (kind === 'zone' && MOB.stick.on) return false; MOB.touch.set(id, T);
  if (typeof MOBUI === 'object' && MOBUI.more && kind !== 'more' && !(c.closest && c.closest('#mob-more')) && typeof mobuiMore === 'function') mobuiMore(false);   // (a touch
  // elsewhere shuts „więcej”)
  if (typeof SND === 'object' && SND && typeof SND.init === 'function') try { SND.init(); } catch (e) { /* sound stays off */ }   // (a touch is the gesture iOS wants)
  c.classList.add('held');
  if (kind === 'zone') { const S = MOB.stick; S.on = true; S.id = id; S.cx = x; S.cy = y; if (MOB.ui && MOB.ui.R) S.r = MOB.ui.R; mobStickAt(x, y); }
  else if (kind === 'btn') mobHold('btn' + id, c.getAttribute('data-k'), true);
  else if (kind === 'now') { if (typeof mobuiMore === 'function') mobuiMore(false, c.getAttribute('data-k')); mobNow(c.getAttribute('data-k')); }
  else if (kind === 'long') { T.t0 = mobMs(); if (typeof setTimeout === 'function') T.timer = setTimeout(() => mobLongCue(T, true), MOBLONG.ms); }
  return true; }
const mobMs = () => (typeof performance === 'object' && performance ? performance.now() : Date.now());
function mobLongCue(T, on) {   // a long press's cue: its word swapped for data-t2 (RADIO → NA ŻYWO) while held past MOBLONG.ms, back on the lift
  const sp = T.el && T.el.firstElementChild, t2 = T.el && T.el.getAttribute && T.el.getAttribute('data-t2'); if (T.el && T.el.classList) T.el.classList.toggle('dlugo', !!on);
  if (!sp || !t2) return; if (on) { T.t1 = sp.textContent; sp.textContent = t2; } else if (T.t1 != null) { sp.textContent = T.t1; T.t1 = null; } }
function mobMove(id, x, y) { const T = MOB.touch.get(id); if (!T) return; T.x = x; T.y = y; if (T.kind === 'zone') mobStickAt(x, y); }   // (iOS: only when it moves)
function mobEnd(id, cancel, x, y) {   // a finger lifts at (x, y) (or the system takes the touch: cancel) — its keys go up
  const T = MOB.touch.get(id); if (!T) return; MOB.touch.delete(id); T.el.classList.remove('held');
  const fx = x ?? T.x ?? T.x0, fy = y ?? T.y ?? T.y0, still = Math.hypot(fx - T.x0, fy - T.y0) <= MOB.slop;   // (a menu's press: only where it came down)
  if (!still && (T.kind === 'tap1' || T.kind === 'more' || T.kind === 'el' || T.kind === 'latwe')) return;
  if (T.kind === 'zone') { Object.assign(MOB.stick, { on: false, id: null, lx: 0, ly: 0, m: 0, grade: '' }); mobRing(false); }
  else if (T.kind === 'btn') mobHold('btn' + id, T.el.getAttribute('data-k'), false);
  else if (!cancel && T.kind === 'tap') mobTap(T.el.getAttribute('data-k'), +T.el.getAttribute('data-ms') || MOB.tap);
  else if (!cancel && T.kind === 'tap1') mobNow(T.el.getAttribute('data-k'));
  else if (T.kind === 'long') { if (T.timer) clearTimeout(T.timer); mobLongCue(T, false); if (!cancel) mobNow(T.el.getAttribute('data-k'), mobMs() - T.t0 >= MOBLONG.ms); }
  else if (!cancel && T.kind === 'more' && typeof mobuiMore === 'function') mobuiMore();
  else if (!cancel && T.kind === 'el') { const q = document.querySelector(T.el.getAttribute('data-sel')); if (typeof mobuiMore === 'function') mobuiMore(false); if (q) q.click(); }   // (OKO, ZGŁOŚ)
  else if (!cancel && T.kind === 'latwe' && typeof latweSet === 'function' && typeof latweOn === 'function') { latweSet(!latweOn());
    if (typeof mobuiMore === 'function') mobuiMore(true); } }
function mobRelease() {   // everything up: the app goes to the background, the page loses focus, the system cancels the touches
  for (const id of [...MOB.touch.keys()]) mobEnd(id, true); Object.assign(MOB.stick, { on: false, lx: 0, ly: 0, m: 0, grade: '' });
  for (const [code, S] of MOB.held) if (S.size) { S.clear(); mobKey('keyup', code); } }
function mobWire(el) {   // the touches of a control layer (view_mobui.js calls it on its root)
  const opt = { passive: false };
  el.addEventListener('touchstart', (e) => { let took = false; for (const t of e.changedTouches) if (mobStart(t.identifier, t.target, t.clientX, t.clientY)) took = true;
    if (took) e.preventDefault(); }, opt);
  el.addEventListener('touchmove', (e) => { let took = false; for (const t of e.changedTouches) if (MOB.touch.has(t.identifier)) { took = true; mobMove(t.identifier, t.clientX, t.clientY); }
    if (took) e.preventDefault(); }, opt);
  el.addEventListener('touchend', (e) => { let took = false; for (const t of e.changedTouches) if (MOB.touch.has(t.identifier)) { took = true; mobEnd(t.identifier, false, t.clientX, t.clientY); }
    if (took) e.preventDefault(); }, opt);
  el.addEventListener('touchcancel', (e) => { for (const t of e.changedTouches) mobEnd(t.identifier, true); }, opt);
  el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && mobStart('m', e.target, e.clientX, e.clientY)) e.preventDefault(); });   // (?mobile=1 on a laptop)
  el.addEventListener('contextmenu', (e) => e.preventDefault()); }
function mobileSet(on) {   // the mode on or off (a scene turns it on on a laptop); off: the controls hidden, every key up
  if (typeof document !== 'object' || !document.body) return; MOB.on = !!on; if (!MOB.on) mobRelease(); document.body.classList.toggle('mob', MOB.on);
  if (typeof mobuiSet === 'function') mobuiSet(MOB.on);   // (view_mobui.js: built at its load when the mode is on, or here when a scene turns it on)
  if (typeof dispatchEvent === 'function' && typeof Event === 'function') dispatchEvent(new Event('resize')); }   // (ui.js fit: the canvas's new size)
// the key card (view_keycard.js) on a phone: view_mobui.js (mobRows — the phone's buttons worded from the one key table, zmenu D981, U-43;
// it wraps keyCardRows last, after every module's row) and mobCard there (the start card over the faded controls)
if (typeof addEventListener === 'function' && typeof document === 'object' && typeof location === 'object') {
  const D = mobileDecide(location.search, typeof matchMedia === 'function' ? (m) => matchMedia(m) : null); MOB.why = D.why;
  if (D.on) mobileSet(true);
  addEventListener('blur', mobRelease); addEventListener('pagehide', mobRelease);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mobMove('m', e.clientX, e.clientY); });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') mobEnd('m', false, e.clientX, e.clientY); });
  if (typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', () => { if (document.hidden) mobRelease(); }); }
