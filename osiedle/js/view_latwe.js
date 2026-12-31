// @furki rank=1962 view
// furki — Z465 (Michał 27.12 18:16: „Grałem z nimi - młody odpuścił w pierwszych 3 minutach, starszy pewnie po 10... Starszy twierdził, że
// samochodem trudno się kieruje.”; zpad, D995–D998, OWN, to his veto). ŁATWE STEROWANIE — an assist between the player's hands and his
// controls (view_pad.js padHook, after the pads): what it changes is only what this page sends, so the host, the guest's prediction, the traces and
// every other player see ordinary controls (an analog steer in k/32, a pedal, a lifted gas; room.mjs takes them as the touch stick's). Off, the
// controls pass untouched — the expert feel stays as v269. In a car (not a boat):
//   the wheel — its reach falls with speed (LATWE.steer: all of it up to v0, kmin from v1 on — the same speed in every car) and a key turns it in
//     slower the faster the car goes (tin0 → tin1 s to that reach; a pad's stick at once), back to straight in `out` s when let go; a slide with nothing
//     held is caught (counter-steer up to cs; not on the handbrake: a slide he asked for). The audit's number (audit-jazda.md: a 130 ms tap at
//     176 km/h threw car A 3.9 b sideways on a 3 b street) — with the assist ≤ 1,5 b (latwe_test.js);
//   the top speed — the fast cars (top over cap.top b/step) are held at cap.f of it (the gas eases off over the last `band`; nitro still fires);
//   a wall or the water ahead at speed (over wall.v) — within wall.T s the gas lifts, within wall.Tb s it brakes (wall.bp of the pedal).
// On by default for a pad (PAD.src), off for the keys; the choice is kept in the browser (furki.latwe); the first start asks („Pierwszy raz?”,
// view_pad.js) — L (the keys) or the d-pad ← → (the pad) switches it; ?latwe=1 / ?latwe=0 in the address; a ?test or ?scena page: off unless asked.
// The respawn's safety is Z392's (odrodzenie.js: 3 s untouchable, born out of sight) — the easy mode adds none (it would be the host's world).
// View layer only: reads W and the page, never writes W.
const LATWE = { drift0: true, key: 'furki.latwe', ask: 'furki.latwe.pyt', st: [], q: null, toast: null, pyt: null,
  steer: { v0: 0.12, v1: 0.5, kmin: 0.35, tin0: 0.12, tin1: 0.62, pad: 0.12, out: 0.07, slip: 7, cs: 0.35, csk: 40, v: 0.08 },   // b/step: the reach falls from v0
  // (~36 km/h) to kmin at v1 (150 km/h); s to that reach — keys: tin0 slow, tin1 at v1; a pad's stick: `pad` (its own hand is the gentle one); s back;
  // deg: a slide caught past it; its counter-steer's cap and slope (deg for all of it); b/step: from this speed on
  tc: { s: 0.2, ped: 0.6 },   // the traction control: the steer from which a rear-driven car's gas is held to `ped` below BURN.overV
  turn: { lift: 0.05, key: 0.2, brake: 0.4, v: 0.3, bp: 0.35 },   // the wheel asked over its reach by: lift (a pad's stick; a key — always all the way —
  // from `key` on: ~90 km/h), brake (over v b/step), that brake's pedal
  cap: { top: 0.45, f: 0.85, band: 0.06, ped: 0.45 },   // b/step: the cars capped (A, the motorbike; not B 0.41); the share of the top they keep; the ease-off's
  // width (of the top); their pedal at most (the pull: autoForce, automat.js)
  wall: { v: 0.3, T: 0.85, Tb: 0.4, bp: 0.7, m: 0.18, sees: 0 } };   // b/step (~90 km/h); s ahead: lift, brake; the brake pedal; b to either side of the way
function latweQuery() {   // the address: 1 / 0 / null (none); a probe's page (?test, ?scena) — off unless asked
  const q = typeof location === 'object' && location ? location.search || '' : '', m = /[?&]latwe=([01])/.exec(q);
  return m ? m[1] === '1' : /[?&](test|scena)\b/.test(q) && !/[?&]podp=1/.test(q) ? false : null; }   // (?podp=1: a probe's page as a person's — view_padhint.js)
function latweStore(v) { try { if (v === undefined) { const s = localStorage.getItem(LATWE.key); return s === '1' ? true : s === '0' ? false : null; }
  localStorage.setItem(LATWE.key, v ? '1' : '0'); } catch (e) { return null; } return v; }
function latweOn() {   // the easy mode now: the address, the kept choice, else on for a pad and off for the keys
  if (LATWE.q === null) LATWE.q = latweQuery() ?? undefined; if (LATWE.q !== undefined) return LATWE.q;
  const s = latweStore(); return s != null ? s : typeof PAD === 'object' && PAD.src === 'pad'; }
function latweSet(on) {   // the switch (L, the question's ← →, a menu's row) → the new state; kept in the browser, the address's override gone
  LATWE.q = undefined; latweStore(!!on); LATWE.toast = { text: `łatwe sterowanie: ${on ? 'WŁĄCZONE' : 'WYŁĄCZONE'}`, t: latweNow() }; return !!on; }
const latweNow = () => (typeof performance === 'object' ? performance.now() : 0);
const LATWEROW = { t: 'ŁATWE STEROWANIE', get: () => latweOn(), flip: () => latweSet(!latweOn()) };   // a menu's row (zmenu's lines: { t, get, flip })
const latweG = (v) => Math.min(1, Math.max(0, (v - LATWE.steer.v0) / (LATWE.steer.v1 - LATWE.steer.v0)));   // pure: the speed's share of the reach's fall
function latweAmp(g) { return 1 - (1 - LATWE.steer.kmin) * g; }   // pure: the wheel's reach at that share
function latweSteer(s, t, g, slip, v, dt, hb, an) {   // pure: the assisted steer — s the last one sent, t what the hands ask (−1…1), g the speed's
  // share (latweG), slip the slide (deg, heading − travel), v b/step, dt s, hb the handbrake, an a pad's stick → the new one (−1…1)
  const S = LATWE.steer;
  if (!t && !hb && v > S.v && Math.abs(slip) > S.slip && Math.abs(slip) < 120) return -Math.sign(slip) * Math.min(S.cs, (Math.abs(slip) - S.slip) / S.csk);
  const want = t * latweAmp(g), grow = want !== 0 && Math.sign(want) === Math.sign(s || want) && Math.abs(want) > Math.abs(s);
  const rate = grow ? 1 / (an ? S.pad : S.tin0 + (S.tin1 - S.tin0) * g) : 1 / S.out, d = want - s;
  return s + Math.sign(d) * Math.min(Math.abs(d), rate * dt); }
function latweTop(V) { const p = typeof PARAMS === 'object' ? PARAMS[V.t.p] || PARAMS.B : null; return p && typeof autoTop === 'function' ? autoTop(p) : 0.4; }
function latweCap(V, c, f, top) {   // pure: the gas near the cap → { throttle, pedal } changes (null: none) — the fast cars only, forward, not on nitro
  const C = LATWE.cap; if (top <= C.top || !c.throttle || c.sprint) return null; const lim = Math.max(C.top / top, C.f), u = (lim - f) / C.band;
  if (u >= 1) return null; if (u <= 0) return { throttle: 0, pedal: undefined }; return { pedal: Math.min(c.pedal ?? 1, Math.round(u * 32) / 32) }; }
function latweAhead(st, v, T) {   // a wall, a tree or the water within T s along the car's travel (deptak.js segClear, world.js inWater) → true
  const L = v * (typeof CPS === 'number' ? CPS : 23) * T, a = st.phi * Math.PI / 180, x1 = st.x + L * Math.sin(a), y1 = st.y + L * Math.cos(a);
  if (typeof segClear === 'function' && !segClear(st.x, st.y, x1, y1, LATWE.wall.m)) return true;
  if (typeof inWater === 'function') for (const k of [0.4, 0.7, 1]) if (inWater(st.x + (x1 - st.x) * k, st.y + (y1 - st.y) * k)) return true;
  return false; }
function latweCtl(c, k = 0, P = null, dt) {   // view_pad.js padHook: the easy mode over one player's controls (k: his slot here) → the controls
  const V = P && P.car && !P.foot ? P.car : null, S = LATWE.st[k] || (LATWE.st[k] = { s: 0, t: 0 }), now = latweNow();
  const step = dt ?? (S.t ? Math.min(0.12, Math.max(0, (now - S.t) / 1000)) : 1 / 23); S.t = now;
  if (!latweOn() || !V || V.t.boat || V.dead) { S.s = c.steer || 0; return c; }
  const o0 = { ...c }; if (LATWE.drift0 && o0.drift) o0.drift = 0;   // (the drift mode off: a slide only on the handbrake, D17 kept for the expert)
  const st = V.st, v = Math.abs(st.v), top = latweTop(V), f = top > 0 ? v / top : 0, back = v > 0.01 && Math.abs(latweWrap(st.heading - st.phi)) > 90;
  const slip = v > 0.01 && !back ? latweWrap(st.heading - st.phi) : 0, o = o0;
  const an = typeof PAD === 'object' && !!PAD.slots[k] && !!PAD.slots[k].an, g = back ? 0 : latweG(v);   // (a pad's stick this step: view_pad.js)
  S.s = latweSteer(S.s, c.steer || 0, g, slip, v, step, !!c.brake, an); o.steer = Math.round(S.s * 32) / 32;
  if (back) return o;   // (reversing: the reach and the pace only at a crawl — f 0)
  if (o.throttle && top > LATWE.cap.top && !c.sprint) o.pedal = Math.min(o.pedal ?? 1, LATWE.cap.ped);   // (the fast cars pull like a car: a lighter foot)
  const cap = latweCap(V, o, f, top); if (cap) { if (cap.throttle === 0) o.throttle = 0; if ('pedal' in cap) { if (cap.pedal == null) delete o.pedal; else o.pedal = cap.pedal; } }
  const nn = typeof NAPED === 'object' && NAPED.on, rw = typeof napedRwd === 'function' ? napedRwd(V.t) : V.t.drive === 'rwd';   // Z476 (D1232):
  const nd = nn ? napedOf(V.t) : rw ? 'rwd' : 'fwd', tcOn = nd === 'rwd' ? v < BURN.overV || nn : nn && v > 0.1;
  // the drive layer at speed (naped.js): on the gas in a turn a rear-driven car's tail steps out at any speed, a front-driven one runs wide — a lighter foot for both
  if (o.throttle && Math.abs(c.steer || 0) > LATWE.tc.s && typeof BURN === 'object' && tcOn && nd !== 'tracks' && nd !== 'drums') o.pedal = Math.min(o.pedal ?? 1, LATWE.tc.ped);
  // (a rear-driven car turning on the gas at low speed: a lighter foot, its rear stays behind — model.js power oversteer ∝ the pedal's force, D536)
  const ask = Math.abs(c.steer || 0) - latweAmp(g);   // asked for more wheel than the speed allows: the gas lifts, held hard over it the brake
  if (ask > (an ? LATWE.turn.lift : LATWE.turn.key) && o.throttle && !c.sprint) { o.throttle = 0; delete o.pedal;
    if (ask > LATWE.turn.brake && v > LATWE.turn.v) { o.back = 1; o.pedal = LATWE.turn.bp; } }
  if (v > LATWE.wall.v && !c.back && !c.brake) { const W2 = LATWE.wall;
    if (latweAhead(st, v, W2.Tb)) { o.throttle = 0; o.back = 1; o.pedal = W2.bp; W2.sees++; }
    else if (latweAhead(st, v, W2.T)) { o.throttle = 0; delete o.pedal; W2.sees++; } }
  return o; }
const latweWrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
function latweModal(d) {   // view_pad.js: the first start's question takes the d-pad's ← → (switch) and ↓ (close) while it is up → true: taken
  const Q = LATWE.pyt; if (!Q || Q.hid || latweNow() - Q.t0 > Q.T) return false;   // (v275h, D1948: not while it waits out of a chase)
  if (d === 'LEFT' || d === 'RIGHT') { latweSet(!latweOn()); Q.t0 = latweNow() - Math.min(Q.T - 4000, latweNow() - Q.t0); return true; }
  if (d === 'DOWN') { Q.T = 0; return true; } return d === 'UP'; }
// v275h (D1948; the newcomer's audit D1920 item 8 — „decyzja o odczuciu — rekomendacja, Michał może cofnąć”): the default stays (off for the keys), but the
// question „Pierwszy raz?” is asked only when the hands are free to read it — on foot (the tutorial's first step: „wsiądź do auta”) or in a standing car,
// with no police after him, not swimming, dead or arrested; on the network page not in the first LATWEKIEDY.net ms nor while the line of keys is up (the
// guest's first 5 s had five boxes at once). Up and the car moves off or a star comes: it waits hidden, its 15 s stopped, and comes back when he stands.
// The probe met it at ~30 s in the middle of a chase or in the water (kb/17). LATWEKIEDY.on false: as v275 (asked when the keys' card goes).
const LATWEKIEDY = { on: true, v: 0.03, net: 8000, t0: null };
function latweCalm(P) {   // pure-ish: may the question be up for player P now?
  if (typeof SAMMAPA === 'object' && SAMMAPA.on && typeof MAPA === 'object' && MAPA && MAPA.open) return false;   // v276e (D2134): not over the whole map (M) — it waits
  if (!LATWEKIEDY.on || !P) return true; if (P.dead || P.busted > 0 || (P.wanted || 0) > 0) return false;
  if (P.foot) return !P.foot.swim; const V = P.car; return !V || !V.st || Math.abs(V.st.v) <= LATWEKIEDY.v; }
function latweNetWait(net, keyLine) {   // the network page: its first LATWEKIEDY.net ms in the game and while the line of keys is up — wait
  if (!LATWEKIEDY.on || !net) return false; const now = latweNow(); if (LATWEKIEDY.t0 == null) LATWEKIEDY.t0 = now;
  return now - LATWEKIEDY.t0 < LATWEKIEDY.net || !!keyLine; }
function latweAsk() {   // the first start: the question once per browser (view_padhint.js draws it) → whether it is up now
  const Q = LATWE.pyt; if (Q) return latweNow() - Q.t0 <= Q.T; if (latweQuery() != null) return false;
  let asked = true; try { asked = localStorage.getItem(LATWE.ask) === '1'; if (!asked) localStorage.setItem(LATWE.ask, '1'); } catch (e) { asked = true; }
  if (asked) { LATWE.pyt = { t0: -1e9, T: 0 }; return false; } LATWE.pyt = { t0: latweNow(), T: 15000, seen: latweNow() }; return true; }
if (typeof addEventListener === 'function' && typeof document === 'object') addEventListener('keydown', (e) => {   // L: the switch (not while typing, nor in the editor)
  if (e.code !== 'KeyL' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target || {};
  if (/INPUT|SELECT|TEXTAREA/.test(t.tagName || '') && t.type !== 'checkbox') return; if (typeof EDYTV === 'object' && EDYTV && EDYTV.on) return;
  if (typeof TITLE === 'object' && TITLE && TITLE.shown) return; latweSet(!latweOn()); });
