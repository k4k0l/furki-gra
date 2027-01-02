// @furki rank=307 core
// @furki export=NAPED,napedOf,napedRwd,napedPiv,napedFront,napedStep,napedTrac,napedSeat,NAPEDS
// @furki switch=NAPED url=naped default=on z=Z476 d=D1228 v=znaped — NAPED=0: the drive as v271 — only „rwd” or not (model.js burnStep: Z130's
// @furki switch=NAPED — burnout, launch and low-speed oversteer), the rows' v271 drives; no layer at speed, no 4×4, tracks, drums nor rear steer
// furki — Z476 (Michał 28.12 22:58: „Niektóre auta (jak np. traktor mają przecież napęd na tył!) Zrób rewizję pojazdów, ustal które jaki mają
// napęd. Zaimplementuj mechanikę napędu na przednie i tylne koła … Oraz odpowiadające im zmiany w ruchu pojazdu.”; D1228–D1232, OWN — to his
// veto). Every VT row carries its drive (data, D1228's table — MECHANIKI.md): 'fwd' | 'rwd' | 'awd' | 'tracks' (the tank: it turns on the spot) |
// 'drums' (the roller) | 'rear' (front drive, rear steering: the forklift, the combine) | 'none' (boats, the trailer). The measured model
// (model.js stepPlanar, PARAMS A/B/C/BUS) stays; this layer goes after it, inside burnStep (Z130's place: the host's step and the guest's
// prediction alike), for a person's car only (jazdaCtl's wheel or gear — bots, the traffic and the police drive as v271, D1231). Stateless: each
// step from s0, the keys and the ground (the guest predicts it from his frame). What the driver feels (NAPED below, per step, OWN):
//   rwd — on the gas in a turn the tail steps out, at speed too (over: ° a step at full lock and full pedal, × (1 + snap · wet)); in a slide
//     the gas holds the tail out (hold); Z130's burnout round the front, the launch's fishtail, the marks and the smoke from the rear axle;
//   fwd (and rear) — on the gas at speed it runs wide (under: the share of the turn lost; z391_resp_test's floor: B's fast tap ≥ 0.65 × v249), the gas pulls a slide straight (pull: the share of
//     the slip taken off a step — drifts end sooner), off the gas in a turn the tail moves a little (lift); the burnout round the rear, the
//     marks from the front axle while the wheels spin;
//   awd — a little wide on the gas (awdUnder), no fishtail; on loose ground (wet, grass, sand, mud, snow) it keeps awdKeep of what the ground
//     takes (beach.js sandStep, grip.js wetStep, wies.js fieldStep) and spins the least at a start (spin: the share of the pull lost where
//     the wheels' μ < 1 — on dry asphalt none: the measured start);
//   tracks — no burnout, no drift (the slip pulled straight), the ground takes nothing (mud, sand), at a standstill the steer turns it on
//     the spot (turn ° a step); drums — as tracks on the ground, no burnout; rear — the tail swings out as it steers (the turn is about
//     the front axle, `axle` of the length ahead of the middle).
const NAPED = { on: CITYSW('naped', typeof FURKI_NAPED !== 'undefined' ? FURKI_NAPED : true), over: 0.55, snap: 1.2, hold: 0.35, under: 0.1, pull: 0.12,
  lift: 0.25, awdUnder: 0.08, awdKeep: 0.5, turn: 2.4, axle: 0.32, v0: 0.1, spin: { rwd: 0.7, fwd: 0.85, rear: 0.85, awd: 0.25, tracks: 0, drums: 0 },
  was: new Set(['wóz strażacki', 'furgonetka pancerna', 'czołg', 'ciężarówka wojskowa']),   // NAPED=0: v271's rear drive these rows had (now awd, tracks)
  now: new Set(['traktor', 'laweta', 'klasyk', 'zamiatarka', 'śmieciarka', 'ekipa remontowa', 'betoniarka', 'auto młodej pary', 'taksówka']) };   // (now rwd, not in v271)
const NAPEDS = { fwd: 'napęd na przód', rwd: 'napęd na tył', awd: 'napęd 4×4', tracks: 'gąsienice — skręca w miejscu', drums: 'bębny walca',
  rear: 'napęd na przód, skręca tyłem', none: '' };   // the feed's and the card's words
const napedOf = (t) => (t && t.drive) || 'fwd';   // the row's drive (a row without one: front, as v271's burnStep read it)
function napedRwd(t) {   // model.js burnStep, nitro.js: Z130's rear drive (NAPED=0: v271's rows — the revision's changes taken back by name)
  if (NAPED.on) return napedOf(t) === 'rwd'; return (t.drive === 'rwd' && !NAPED.now.has(t.name)) || NAPED.was.has(t.name); }
function napedPiv(t) {   // burnStep's pivot: +1 round the front (rear drive), −1 round the rear (front drive), 0 the middle (4×4)
  if (!NAPED.on) return napedRwd(t) ? 1 : -1; const d = napedOf(t); return d === 'rwd' ? 1 : d === 'awd' ? 0 : -1; }
const napedNoBurn = (t) => NAPED.on && ['tracks', 'drums', 'none'].includes(napedOf(t));   // (no burnout: tracks, drums, a trailer)
function napedFront(V) {   // slady.js: the marks under the front axle — a burnout or a start on spinning wheels of a front-driven car
  const pw = V.burn > 0 || V.netBurn || V.launch > 0; if (!NAPED.on) return !napedRwd(V.t) && (V.burn > 0 || V.netBurn);
  const d = napedOf(V.t); return pw && (d === 'fwd' || d === 'rear'); }
const napedPerson = (c) => RESP.on && (c.wheel != null || c.gear != null);   // (jazdaCtl: a person's wheel or gear; a bot's keys carry neither;
// RESP off — v251's wheel to the digit, z391_resp_test: no layer either)
function napedStep(V, c, s0, W) {   // model.js burnStep, after Z130's start and before the ground's own steps: the drive at speed
  if (!NAPED.on || !napedPerson(c) || V.t.boat) return; const st = V.st, d = napedOf(V.t), v = s0.v;
  const f = c.gear != null && GAZ.on ? autoForce(c.gas || 0) : c.throttle ? 1 : 0, gas = f > 0 && c.throttle && !c.brake;
  const yaw = wrap(st.heading - s0.heading), slip = wrap(st.heading - st.phi), wet = tunWet(V, W ? wetOf(W) : V.wet || 0);
  const k = Math.min(1, Math.max(0, (v - NAPED.v0) / 0.2)), lock = Math.min(1, Math.abs(st.delta || c.steer || 0));
  const repos = () => { st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); };
  if (gas && v < BURN.overV && st.v > s0.v && KOLA.on && typeof nawMu === 'function') {   // a start: the driven wheels spin on a wet road or grass (the sand,
    // the fields and the mud spin by their own rules — beach.js, wies.js — and are left to them)
    let mu = 0, own = false; for (const [x, y] of wheelsAt(st, V.t)) { const g = tunIn(V) ? null : wheelGround(x, y, wet); if (g && g[2] !== 'trawa') own = true; mu += nawMu(g, null, wet) / 4; }
    const s = NAPED.spin[d] ?? 0.85; if (!own && mu < 1) { st.v = s0.v + (st.v - s0.v) * (1 - s * (1 - mu)); repos(); } }
  if (d === 'tracks' || d === 'drums') { const bk = Math.abs(slip) > 90, sl = bk ? wrap(slip + 180) : slip;   // no drift: the tracks hold (backing too)
    if (Math.abs(sl) > 0.5) { st.phi = st.heading + (bk ? 180 : 0) - sl * 0.3; repos(); }
    if (d === 'tracks' && v < 0.03 && c.steer) st.heading += c.steer * NAPED.turn; return; }   // on the spot
  if (d === 'rwd') {
    if (gas && Math.abs(yaw) > 0.05 && k > 0 && Math.abs(slip) < 60) st.heading += Math.sign(yaw) * NAPED.over * f * lock * k * (1 + NAPED.snap * wet);   // power oversteer
    if (gas && Math.abs(slip) > 8 && Math.abs(slip) < 90) st.heading += Math.sign(slip) * NAPED.hold * f; }   // the gas keeps the tail out
  if (d === 'fwd' || d === 'rear' || d === 'awd') {
    if (gas && Math.abs(yaw) > 0.05 && k > 0) st.heading -= yaw * (d === 'awd' ? NAPED.awdUnder : NAPED.under) * f * k;   // power understeer
    if (d !== 'awd' && gas && Math.abs(slip) > 4 && Math.abs(slip) < 120) { st.phi += slip * NAPED.pull * f; repos(); }   // the gas pulls the slide straight
    if (d !== 'awd' && !c.throttle && !c.brake && !c.back && Math.abs(yaw) > 0.3 && v > 0.2) st.heading += Math.sign(yaw) * NAPED.lift * lock; }   // lift-off
  if (d === 'rear') { const a = NAPED.axle * V.t.L, h0 = s0.heading * D2R, h1 = st.heading * D2R;   // the turn about the front axle: the tail swings out
    st.x += a * (Math.sin(h0) - Math.sin(h1)); st.y += a * (Math.cos(h0) - Math.cos(h1)); } }
function napedTrac(V, c, s0, pre) {   // model.js burnStep, after the ground's steps (sand, wet, fields): 4×4 keeps a share of what the ground took, tracks all
  if (!pre || !napedPerson(c)) return; const d = napedOf(V.t), keep = d === 'awd' ? NAPED.awdKeep : d === 'tracks' || d === 'drums' ? 1 : 0; if (!keep) return;
  const st = V.st; if (st.v < pre.v) st.v += (pre.v - st.v) * keep; st.phi += wrap(pre.phi - st.phi) * keep;
  st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); }
const napedPre = (V) => (NAPED.on && ['awd', 'tracks', 'drums'].includes(napedOf(V.t)) ? { v: V.st.v, phi: V.st.phi } : null);
function napedSeat(W, V, P) {   // sim.js, seated: the feed names the drive („traktor — napęd na tył”)
  if (!NAPED.on || V.t.boat) return; const s = NAPEDS[napedOf(V.t)]; if (s) event(W, 'door', `${V.t.name} — ${s}`, P.id); }
