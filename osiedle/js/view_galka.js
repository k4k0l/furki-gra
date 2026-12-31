// @furki rank=2067 view
// furki — Z475 (Michał 28.12 22:29: „Wygląda pięknie, ale zachowanie tej gałki dalej nie pasuje. Gałka analogowa pasuje do postaci, bo obraca
// się w miejscu - ale samochód się nieco ślizga! Na początku gałka pasuje do orientacji pojazdu, ale potem po pierwszym obrocie na skutek
// trzymania gałki, np. w prawo, samochód stoi obrócony o 180 i wychylenie gałki jest wtedy w tył samochodu i zaczyna cofanie! … Może zrobisz
// w takim razie kwerendę jak najlepiej rozwiązuje się problem wygodnego kierowania autem w mobilnych grach z widokiem z góry i ciasnymi
// zakrętami oraz driftowaniem? … niech wynajdzie, zaimplementuje”; zgalka, D1205–D1212, OWN, to his veto). The research and the choice:
// docs/zgalka-sterowanie-dotykowe.md. THE STICK IN A CAR SHOWS THE WAY TO GO (the scheme „kier”, the default): its direction is the screen's
// direction the car should travel — the same stick as on foot (view_mobile.js, Z468), so the thumb learns one thing. A car cannot turn on the
// spot, so between the thumb and the controls stands a small driver (galkaCar) that does with the ordinary controls what a person at the keys
// would do to go that way:
//   the wheel — toward the asked direction by how far off the car is (all of it from `band` deg), led by the turn it already makes (`lead` steps:
//     it straightens before it gets there) and counted from between the nose and the way it really slides (`slipW` of the slide: „samochód się
//     nieco ślizga”) — a slide is caught by the same rule, the counter-steer comes by itself;
//   the gas — the stick's depth (p0 at the dead zone's edge, the floor from m1); the corner's speed — the further the way it goes is from the
//     way asked (from turn.a0 deg), the slower it may go (turn.v0 → turn.v1 b/step at turn.a1): over it the gas lifts, well over it the brake
//     pedal — never below turn.bMin b/step, so the brake key never stands a car still and the gearbox never takes it for reverse;
//   the stick behind the car — NEVER reverse: it turns round going forward, the side kept while it is over side.on deg (toward the free side
//     when both are the same far);
//   reverse only to get out: the nose on a wall with the stick pointing away (stuck.e deg), or the gas on and the car not moving for stuck.t s —
//     it backs out (at most rev.max s, slowly), swinging the nose toward the stick, then goes forward again (a three-point turn by itself);
//   the stick let go — it rolls on (Z353: no gas needed to keep rolling); below park.v b/step the handbrake holds it (an automatic creeps).
// RĘCZNY (the handbrake button) stays the player's: held, the driver does not brake for the corner — the rear slides round toward the stick.
// The old scheme („pedaly”: the stick's x the wheel, up the gas, down the brake and reverse — Z468's, D1070) stays as the other option:
// the Esc menu's USTAWIENIA → GAŁKA W AUCIE and ☰ → JAZDA switch, the choice kept in the browser (furki.galka); ?galka=kier|pedaly in the address.
// What reaches the world is ordinary controls (steer and pedal in k/32, throttle, back, brake): the host, a guest's prediction and the traces
// see nothing new. Boats keep the old stick (their own model). View layer only: reads W and the page, never writes W.
const GALKA = { key: 'furki.galka', pod: 'furki.galka.pod', q: null, st: [], dt: 1 / 23, said: false, last: null,
  dz: 0.16, p0: 0.3, m1: 0.9, band: 28, band0: 14, bv0: 0.1, bv1: 0.3, lead: 1.8, dead: 1.2, hbLead: 1, slipW: 0.5, slipMax: 25,   // of the radius; the pedal; deg: all the
  // wheel from this far off — band0 up to bv0 b/step, band from bv1; steps; deg; share; deg
  turn: { a0: 25, a1: 90, v0: 0.3, v1: 0.095, brake: 1.15, span: 0.15, bMin: 0.08, pMin: 0.35, ease: 0.04, gMin: 0.12 },   // deg; b/step; × the limit: the brake;
  // b/step over it for all the brake pedal; b/step: no brake below; the least brake pedal; b/step under the limit the gas eases off, to gMin of it
  tight: { on: 60, off: 30, v: 0.12, lim: 0.095 },   // a sharp turn begun slowly stays on the wheels' small circle: deg on, deg off, b/step below, its speed
  side: { on: 150, ray: 3, v0: 0.14, v1: 0.24 }, park: { v: 0.05 },   // deg: behind; b: the free side's look; b/step: all the wheel below v0, none from v1 (it
  // brakes straight first); b/step: the handbrake holds below
  stuck: { v: 0.012, t: 0.45, nose: 0.35, e: 60, vp: 0.16, n: 3, nv: 40, r: 1.15 },   // b/step: not moving; s on the gas; b: a wall this close to the nose; deg: the
  // stick this far off; b/step: below it the turn's way is looked along — n + nv·v steps of it, on the wheels' small circle (r b) at least
  rev: { min: 0.35, max: 1.3, v: 0.09, ped: 0.6, slow: 0.2, ok: 50, cool: 0.5, tail: 0.3, wait: 2.5 } };   // s; b/step: backing no faster; its pedals; deg: turned
  // enough; s before the next; b: a wall this close behind ends it; s: at most to the stop and the gear
const GALKANAZWA = { kier: 'KIERUNEK JAZDY', pedaly: 'SKRĘT I PEDAŁY' };
const GALKAOPIS = { kier: 'pokazujesz, dokąd jechać', pedaly: 'w bok skręt, w górę gaz, w dół hamulec i wsteczny' };
function galkaQuery() { const q = typeof location === 'object' && location ? location.search || '' : '', m = /[?&]galka=(kier|pedaly)\b/.exec(q); return m ? m[1] : null; }
function galkaStore(v) { try { if (v === undefined) { const s = localStorage.getItem(GALKA.key); return s === 'kier' || s === 'pedaly' ? s : null; }
  localStorage.setItem(GALKA.key, v); } catch (e) { return null; } return v; }
function galkaTryb() {   // the scheme now: the address, the kept choice, else „kier”
  if (GALKA.q === null) GALKA.q = galkaQuery() ?? undefined; return GALKA.q !== undefined ? GALKA.q : galkaStore() || 'kier'; }
function galkaSet(t) {   // the switch (the menu's row, ☰ JAZDA) → the new scheme; kept in the browser, the address's override gone
  const v = t === 'pedaly' ? 'pedaly' : 'kier'; GALKA.q = undefined; galkaStore(v); GALKA.st = [];
  if (typeof mobuiSay === 'function' && typeof MOBUI === 'object' && MOBUI.on) mobuiSay(`Gałka w aucie: ${GALKANAZWA[v]} — ${GALKAOPIS[v]}`, 'status'); return v; }
const galkaFlip = () => galkaSet(galkaTryb() === 'kier' ? 'pedaly' : 'kier');
const GALKAROW = { t: 'GAŁKA W AUCIE', d: 'KIERUNEK JAZDY — gałka pokazuje, dokąd jechać · SKRĘT I PEDAŁY — jak w v270', val: () => GALKANAZWA[galkaTryb()],
  flip: () => galkaFlip() };   // a menu's row (view_menu.js: { t, val, flip }) — shown on a phone only (the touch mode on)
// ---- the driver (pure but for its memory S)
const galkaWrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180, galkaClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const galkaQ = (v) => Math.round(v * 32) / 32;   // the network's steps (view_pad.js padQ, room.mjs)
const galkaNew = () => ({ car: null, side: 0, tight: false, stuckT: 0, rev: 0, revT: 0, revW: 0, revSide: 0, cool: 0, alt: 1, hbOff: false });
function galkaFree(K, side) {   // nothing fixed within side.ray b to that side of the car (deptak.js segClear) → true
  if (typeof segClear !== 'function') return true; const a = (K.heading + 90 * side) * Math.PI / 180, L = GALKA.side.ray;
  return segClear(K.x, K.y, K.x + Math.sin(a) * L, K.y + Math.cos(a) * L, 0.1); }
function galkaNose(K) {   // a wall right before the nose (stuck.nose b past it) → true
  if (typeof segClear !== 'function') return false; const a = K.heading * Math.PI / 180, d0 = K.L / 2, d1 = d0 + GALKA.stuck.nose;
  return !segClear(K.x + Math.sin(a) * d0, K.y + Math.cos(a) * d0, K.x + Math.sin(a) * d1, K.y + Math.cos(a) * d1, 0.12); }
function galkaTail(K) {   // a wall right behind the tail (rev.tail b and the way of four steps) → true
  if (typeof segClear !== 'function') return false; const a = (K.heading + 180) * Math.PI / 180, d0 = K.L / 2, d1 = d0 + GALKA.rev.tail + K.v * 4;
  return !segClear(K.x + Math.sin(a) * d0, K.y + Math.cos(a) * d0, K.x + Math.sin(a) * d1, K.y + Math.cos(a) * d1, 0.12); }
function galkaPath(K, way, n) {   // the nose's way the next n steps, turning `way` as it does now (the small circle at least): a wall on it → true
  if (typeof segClear !== 'function') return false; const r = Math.PI / 180, d0 = K.L / 2 + 0.1, yw = way * Math.max(Math.abs(K.yaw), K.v / GALKA.stuck.r / r);
  let h = K.heading, x = K.x, y = K.y, px = x + Math.sin(h * r) * d0, py = y + Math.cos(h * r) * d0;
  for (let i = 0; i < n; i++) { h += yw; x += Math.sin(h * r) * K.v; y += Math.cos(h * r) * K.v; const qx = x + Math.sin(h * r) * d0, qy = y + Math.cos(h * r) * d0;
    if (!segClear(px, py, qx, qy, 0.15)) return true; px = qx; py = qy; }
  return false; }
function galkaCar(S, lx, ly, K, o = {}) {   // S: the memory; (lx, ly): the stick (the pad's axes, at most 1 long); K: the car { heading, phi, v, yaw, dir, x, y, L }
  // (v ≥ 0 b/step along phi, yaw deg/step, dir the gear: 1 D, −1 R, 0 P); o: { hb: the player's handbrake, easy: the easy mode shapes the wheel, dt: s }
  // → { steer, throttle, back, pedal, park } — the ordinary controls (park: the handbrake that holds a standing car)
  const G = GALKA, T = G.turn, R = G.rev, dt = o.dt || G.dt, m = Math.hypot(lx, ly), out = { steer: 0, throttle: 0, back: 0, pedal: 0, park: 0 };
  const rolling = K.v > 0.01, back = rolling && Math.abs(galkaWrap(K.heading - K.phi)) > 90, vf = back ? -K.v : K.v;
  if (S.cool > 0) S.cool -= dt;
  if (m <= G.dz) { S.side = 0; S.tight = false; S.stuckT = 0; S.rev = 0; S.hbOff = false; out.park = K.dir && K.v < G.park.v ? 1 : 0; return out; }   // let go: it rolls on, slow it is held
  const h = Math.atan2(lx, -ly) * 180 / Math.PI, slip = !back && K.v > 0.05 ? galkaClamp(galkaWrap(K.heading - K.phi), -G.slipMax, G.slipMax) : 0;
  const e = galkaWrap(h - (K.heading - G.slipW * slip)), ae = Math.abs(e);   // the stick's direction off the car's (between its nose and its slide)
  // RĘCZNY held and the rear swinging round (the model's handbrake spin): the nose at the stick's direction → the handbrake let go by itself, for this press
  // (v272: the spin's flag, or the drift mode's handbrake slide that never sets it — a front-driven car under 0.3 b/c, naped.js: the way it turns)
  const rot = K.spin || (Math.abs(K.yaw) > 0.5 && Math.abs(galkaWrap(K.heading - K.phi)) > 8 ? Math.sign(K.yaw) : 0);
  if (!o.hb) S.hbOff = false; else if (rot && galkaWrap(h - K.heading) * rot <= Math.abs(K.yaw) * G.hbLead) S.hbOff = true;
  if (S.hbOff) { o = { ...o, hb: false }; out.release = 1; }
  // backing out of a dead end: the nose on a wall and the stick pointing away, or the gas on and nothing moves
  if (S.rev > 0) { const going = K.dir < 0 || back; S.revW += dt; if (going) S.revT += dt;   // (first the brake to a stop — the wheel still toward the stick — then backwards)
    const blocked = S.revT > R.min && K.v < 0.004, wall = going && S.revT > 0.1 && galkaTail(K);
    if (S.revT >= R.max || S.revW >= R.wait + R.max || (!going && S.revW >= R.wait) || blocked || wall || (S.revT >= R.min && ae < R.ok)) { S.rev = 0; S.cool = R.cool; S.stuckT = 0; }
    else { out.back = 1; out.pedal = galkaQ(!going ? 1 : K.v > R.v ? R.slow : R.ped); out.steer = going || K.v < 0.012 ? -S.revSide : S.revSide; return out; } }
  const far = !o.hb && S.cool <= 0 && K.dir >= 0 && !back && ae > G.stuck.e;   // (the stick points well away from where the nose is)
  if (far && (K.v < 0.03 ? galkaNose(K) : vf < G.stuck.vp && galkaPath(K, Math.sign(e), Math.round(G.stuck.n + vf * G.stuck.nv)))) S.stuckT = G.stuck.t;   // (at once: a
  // wall before the nose, or on the way of the turn it makes — it will not get round in one go)
  if (!o.hb && S.cool <= 0 && S.stuckT >= G.stuck.t) { S.rev = 1; S.revT = 0; S.revW = 0; S.stuckT = 0; S.side = 0; S.tight = false;
    S.revSide = ae > 20 ? Math.sign(e) : (S.alt = -S.alt); out.back = 1; out.pedal = galkaQ(K.v > 0.03 ? 1 : R.ped); out.steer = K.v > 0.03 ? S.revSide : -S.revSide; return out; }
  // the wheel
  if (ae > G.side.on) { if (!S.side) { const way = Math.abs(K.yaw) > 0.5 ? Math.sign(K.yaw) : Math.sign(e) || 1;
    S.side = ae > 170 && !galkaFree(K, way) && galkaFree(K, -way) ? -way : way; } } else S.side = 0;
  const band = G.band0 + (G.band - G.band0) * galkaClamp((K.v - G.bv0) / (G.bv1 - G.bv0), 0, 1);
  const ep = S.side ? S.side * 180 : e - (back ? 0 : K.yaw * G.lead); let steer = Math.abs(ep) < G.dead ? 0 : galkaClamp(ep / band, -1, 1);
  if (S.side && !o.hb) steer *= galkaClamp((G.side.v1 - vf) / (G.side.v1 - G.side.v0), 0, 1);   // (the stick behind at speed: the brake first, straight, then round)
  if (!o.easy && typeof latweAmp === 'function' && typeof latweG === 'function') steer *= latweAmp(back ? 0 : latweG(K.v));   // (the wheel's reach with speed: the
  // easy mode does it itself, view_latwe.js)
  out.steer = galkaQ(back && K.v > 0.02 ? -steer : steer);   // (rolling backwards the wheel works the other way)
  // the pedals: the stick's depth, the corner's speed
  const off = S.side ? 180 : Math.abs(galkaWrap(h - (K.v > 0.05 && !back ? K.phi : K.heading)));   // the way it goes off the way asked
  if (off > G.tight.on && vf < G.tight.v) S.tight = true; else if (off < G.tight.off) S.tight = false;
  const lim = S.tight ? G.tight.lim : off <= T.a0 ? Infinity : T.v1 + (T.v0 - T.v1) * Math.max(0, 1 - (off - T.a0) / (T.a1 - T.a0));
  const ped = galkaQ(galkaClamp(G.p0 + (1 - G.p0) * (m - G.dz) / (G.m1 - G.dz), G.p0, 1));
  if (!o.hb && vf > lim * T.brake && vf > T.bMin) { out.back = 1; out.pedal = galkaQ(galkaClamp((vf - lim) / T.span, T.pMin, 1)); }
  else if (o.hb || vf <= lim) { out.throttle = 1; out.pedal = o.hb || lim === Infinity ? ped : galkaQ(Math.max(1 / 32, ped * galkaClamp((lim - vf) / T.ease, T.gMin, 1))); }
  S.stuckT = out.throttle && !o.hb && K.v < G.stuck.v ? S.stuckT + dt : 0;
  return out; }
function galkaMix(c, k, P, lx, ly, held) {   // the stick (held: a thumb on it, a pad's past its dead zone) over the keys' controls c for player P's car →
  // the controls, or null: not this scheme's (on foot, a boat, the keys drive)
  const V = P && P.car && !P.foot ? P.car : null; if (!V || !V.st || !V.t || V.t.boat || V.dead) return null;
  const S = GALKA.st[k] || (GALKA.st[k] = galkaNew()), st = V.st; if (S.car !== V) { Object.assign(S, galkaNew()); S.car = V; }
  if (c.throttle || c.back || c.steer) { S.rev = 0; S.stuckT = 0; return null; }   // (a laptop's keys with ?mobile=1: theirs)
  const K = { heading: st.heading, phi: st.phi, v: Math.abs(st.v), yaw: st.yaw || 0, spin: st.spin || 0, dir: V.at ? V.at.dir : 0, x: st.x, y: st.y, L: V.t.L };
  const g = galkaCar(S, held ? lx : 0, held ? ly : 0, K, { hb: !!c.brake, dt: GALKA.dt, easy: typeof latweOn === 'function' && latweOn() }), o = { ...c };
  GALKA.last = g; if (g.steer) o.steer = g.steer;
  if (g.throttle) { o.throttle = 1; o.pedal = g.pedal; } else if (g.back) { o.back = 1; o.pedal = g.pedal; }
  if (g.park) o.brake = 1; else if (g.release) o.brake = 0; return o; }
// ---- the hooks: the phone's stick (view_mobile.js mobMix, called while a thumb is on it), the stick let go, the step's length
const galkaOn = () => typeof MOB === 'object' && !!MOB && MOB.on && galkaTryb() === 'kier';
if (typeof mobMix === 'function') { const mm0 = mobMix;
  mobMix = function (c, P) { if (!galkaOn() || !P || P.foot || mobBlocked()) return mm0(c, P);
    const S = MOB.stick, o = galkaMix(c, 0, P, S.lx, S.ly, S.on); if (o) galkaHint(P); return o || mm0(c, P); }; }
if (typeof padMix === 'function') { const pm1 = padMix;   // (after view_mobile.js's: the stick let go — the car held when it stands)
  padMix = function (c, k = 0, P = null, net = false) { const o = pm1(c, k, P, net);
    if (k !== 0 || !galkaOn() || MOB.stick.on || !P || P.foot || (typeof mobBlocked === 'function' && mobBlocked())) return o;
    return galkaMix(o, 0, P, 0, 0, false) || o; }; }
if (typeof padHook === 'function') { const ph0 = padHook;   // (the step's length: the page's rate, the network's beat)
  padHook = function (c, k = 0, P = null, net = false, dt) { if (dt > 0) GALKA.dt = dt; return ph0(c, k, P, net, dt); }; }
// ---- findable: the first drive's line, the Esc menu's row, ☰ JAZDA, the key card's row
function galkaHint(P) {   // once per browser, the first time the stick drives a car on a phone: what it does, where the switch is
  if (GALKA.said || typeof mobuiSay !== 'function') return; GALKA.said = true;
  try { if (localStorage.getItem(GALKA.pod) === '1') return; localStorage.setItem(GALKA.pod, '1'); } catch (e) { /* (no storage: said once a page) */ }
  mobuiSay('Gałka: pokaż, dokąd jechać. RĘCZNY hamuje. Zmiana: ☰ JAZDA', 'status'); }
if (typeof menuRows === 'function') { const mr0 = menuRows;   // USTAWIENIA: the row after ŁATWE STEROWANIE (view_menu.js)
  menuRows = function () { const R = mr0(); if (typeof MENU !== 'object' || !MENU || MENU.sub !== 'set' || typeof MOB !== 'object' || !MOB.on || R.includes(GALKAROW)) return R;
    const i = R.findIndex((r) => r === (typeof LATWEROW === 'object' ? LATWEROW : null)); R.splice(i + 1, 0, GALKAROW); return R; }; }
const GALKAKARTA = 'pokazuje, dokąd jechać — auto samo skręca i zawraca, nie cofa od gałki; puszczona — toczy się; RĘCZNY — hamulec i zarzucanie tyłem (☰ JAZDA: po staremu)';
if (typeof keyCardRows === 'function') { const kc1 = keyCardRows;   // the key card (after view_mobui.js's phone list): the row of the scheme that is on
  keyCardRows = (o) => kc1(o).map((r) => (Array.isArray(r) && r[0] === 'gałka w aucie' && galkaTryb() === 'kier' ? ['gałka w aucie', GALKAKARTA] : r)); }
function galkaPanel() {   // ☰ więcej: JAZDA — the scheme's switch, a tile of its own in view_mobui.js's panel (a press clicks #galka-flip: view_mobile.js „el”)
  const E = typeof MOBUI === 'object' && MOBUI && MOBUI.built && MOBUI.el ? MOBUI.el.panel : null; if (!E || typeof document !== 'object' || !document.createElement) return null;
  if (!document.getElementById('galka-flip')) { const b = document.createElement('b'); b.id = 'galka-flip'; b.hidden = true; (document.body || E).appendChild(b);
    b.addEventListener('click', () => { galkaFlip(); if (typeof mobuiMore === 'function') mobuiMore(true); }); }
  let d = E.querySelector('#mob-m-galka'); if (!d) { d = document.createElement('div'); d.id = 'mob-m-galka'; d.setAttribute('data-mob', 'el'); d.setAttribute('data-sel', '#galka-flip');
    E.appendChild(d); }
  const t = `JAZDA: ${galkaTryb() === 'kier' ? 'KIERUNEK' : 'PEDAŁY'}`; if (d.textContent !== t) d.textContent = t; return d; }
if (typeof mobuiMore === 'function') { const mo0 = mobuiMore; mobuiMore = function (open, key) { const r = mo0(open, key); galkaPanel(); return r; }; }
