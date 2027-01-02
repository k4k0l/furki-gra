// @furki rank=921 core
// @furki export=HELIL,heliLotWake,heliLotVeh,heliLotDoor,heliLotOf,heliLotMast,heliLotPad,heliLotPut,heliLotFloor
// @furki phase=heliLotVeh | F3 ruch pojazdów | miasto | Z490 (v281g, D2520–D2523): w pętli aut — śmigłowiec z jednostki (V.heli): wirnik, lot, paliwo, lądowanie albo wybuch i spadający wrak; true → koniec kroku tego pojazdu
// @furki switch=HELILOT url=helilot default=on z=Z490 d=D2520,D2521,D2522,D2523 v=v281 — HELILOT=0: the base's second helicopter stands still on its pad as v280
// @furki switch=HELILOT — (base_heli.js heliAt), nobody gets in, nothing flies but the clock's circuit
// furki — Z490 (Michał 31.12 01:49–02:11: „W jednostce wojskowej śmigłowiec powinien być wsiadalny — można wystartować i polatać nad miastem,
// ale jest ograniczone paliwo: jeśli skończy się, a znajdziemy się nad pierwotnym lądowiskiem, lądujemy, a w przeciwnym wypadku śmigłowiec
// wybucha w powietrzu.”; v281g, D2520–D2523, OWN). The base's helicopter that does not fly the clock's circuit (map data base.heli.lot.pad) is a
// vehicle of W.veh while somebody is near the base (as the motor pool's trucks: base_army.js stepPool — out of the list again when nobody is
// and it stands on its pad), taken with the door key as any car (sim.js door). Its own step (sim.js tick's vehicle loop: heliLotVeh — the car's
// model never moves it; its speed stays 0 for the car rules, so no car rule runs a person over with it): with a pilot the rotor spools up
// (HELIL.spool steps); ↑ lifts it and flies it forward, ↓ back, ←→ turn it, space takes it down (to the ground, or to a roof's height + a margin —
// it never sets down on a roof); up past HELIL.clear storeys it is in the air (V.air.heli: no wall, no car, no water, nobody on foot touches
// it) and climbs to HELIL.cruise, over every roof of the town (the tallest is 6 storeys); the camera pulls back and leads it. Fuel (HELIL.fuel
// steps of flight; a third of that a step idling on the ground) — on its own pad, standing, it fills up again. Out of fuel in the air: within
// HELIL.padR b of its own pad it comes down on it (the rotor windmilling, the keys dead) — anywhere else it blows up in the air (D2521): a big
// blast up there, the pilot dead, the burning wreck falls (gravity, spinning) and bursts where it hits (collide.js explode: the people under
// it, the cars by it); into water it sinks. Taken before the base's eyes: the alarm (base_stealth.js milCaught), as the tank. A lost one (a
// wreck, left elsewhere) — a new one stands on its pad once nobody is near the base. Draws: none (no W.R, no h32): the same flight for the
// guest's prediction; the network guest sees it as a vehicle up in the air (replicate.mjs V.netAir) at the cruise height.
const HELIL = { on: !!(typeof MILBASE !== 'undefined' && MILBASE && MILBASE.D.heli && MILBASE.D.heli.lot)
  && CITYSW('helilot', typeof FURKI_HELILOT !== 'undefined' ? FURKI_HELILOT : true),
  spool: 70, down: 140, cruise: 7, climb: 0.05, sink: 0.05, clear: 0.45, a: 0.0055, back: 0.0035, drag: 0.016, side: 0.08, vmax: 0.34, turn: 3.2,
  idle: 0.33, refill: 6, low: 0.25, padR: 2.2, auto: 0.035, g: 0.006, roof: 0.6, lead: 10, camH: 2.4, every: 10, mast: 0.3, spin: 7, tell: 230 };
if (HELIL.on) HELIOUT = MILBASE.D.heli.lot.pad;   // (base_heli.js heliAll: that pad's helicopter is this vehicle now, not the clock's)
Object.assign(VT, { HELI: { name: 'śmigłowiec', p: 'C', L: HELI.L, W: 2 * HELI.half, col: 'tank', m: 6, heli: true, drive: 'none' } });
const heliLotPad = () => MILBASE.D.heli.pads[MILBASE.D.heli.lot.pad];   // [x, y, heading] of its own pad (the mast over the H)
const heliLotMast = (V) => { const a = V.st.heading * D2R; return [V.st.x + Math.sin(a) * HELIL.mast, V.st.y + Math.cos(a) * HELIL.mast]; };   // the
// rotor's mast: HELIL.mast b ahead of the box's middle (the box runs HELI.nose ahead of the mast, the rest behind — base_heli.js heliBox)
const heliLotOf = (W, P) => { const V = P && !P.foot && P.car; return V && V.heli ? V : null; };   // the helicopter P flies, or null
function heliLotNew() {   // the helicopter standing on its pad, its rotor still, full
  const [px, py, ph] = heliLotPad(), a = ph * D2R, x = px - Math.sin(a) * HELIL.mast, y = py - Math.cos(a) * HELIL.mast;
  return { id: 'HELI', t: VT.HELI, st: { v: 0, heading: ph, phi: ph, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0,
    heli: { z: 0, vx: 0, vy: 0, vz: 0, rpm: 0, rot: 0.6 + MILBASE.D.heli.lot.pad * 0.9, fuel: MILBASE.D.heli.lot.fuel, ph: 'ground', by: null, home: [x, y], told: -1e9 } };
}
function heliLotPut(W, P, o = {}) {   // scenes, tests: the helicopter on its pad (a new one if need be); o: x, y (its mast), z, fuel, rpm; P put in it
  const S = W.heliL || (W.heliL = { V: null, dorm: null }); let V = S.V;
  if (!V || V.state !== 'ok' || V.sinkT != null) { V = heliLotNew(); S.V = V; } if (!W.veh.includes(V)) { W.veh.push(V); if (S.dorm === V) S.dorm = null; }
  const H = V.heli; if (o.x != null) { const a = V.st.heading * D2R; V.st.x = o.x - Math.sin(a) * HELIL.mast; V.st.y = o.y - Math.cos(a) * HELIL.mast; }
  if (o.z != null) { H.z = o.z; H.ph = o.z > HELIL.clear ? 'air' : 'ground'; } if (o.fuel != null) H.fuel = o.fuel; if (o.rpm != null) H.rpm = o.rpm;
  if (P) { P.foot = null; P.entering = null; P.car = V; P.dead = 0; P.busted = 0; H.by = P.id; }   // (by: taken already — no alarm from a scene)
  heliLotAir(V, P || null); return V; }
function heliLotWake(W) {   // base_army.js stepBase, every HELIL.every steps: in the list while somebody is near the base, out when nobody is and it rests
  if (!HELIL.on || W.cycle % HELIL.every) return; const S = W.heliL || (W.heliL = { V: null, dorm: null });
  const O = MILBASE.O, cx = (O.x0 + O.x1) / 2, cy = (O.y0 + O.y1) / 2, r = ARMY.pool.wake;
  const near = lifeEyes(W).some((P) => { const q = posOf(W, P); return Math.abs(q.x - cx) < r && Math.abs(q.y - cy) < r; });
  const V = S.V, inW = !!V && W.veh.includes(V), H = V && V.heli, flown = !!V && W.players.some((Q) => (!Q.foot && Q.car === V) || (Q.entering && Q.entering.V === V));
  const home = inW && V.state === 'ok' && V.sinkT == null && H.ph === 'ground' && Math.hypot(V.st.x - H.home[0], V.st.y - H.home[1]) < 0.6;
  if (near) { if (V && !inW && S.dorm === V) { W.veh.push(V); S.dorm = null; } else if (!V) { const N = heliLotNew();   // (a new one only on a clear pad)
      if (!W.veh.some((U) => Math.hypot(U.st.x - N.st.x, U.st.y - N.st.y) < 2)) { S.V = N; W.veh.push(N); } } return; }
  if (home && !flown && !H.rpm) { if (vehRemove(W, [V], 'dorm').length) S.dorm = V; return; }
  if (V && S.dorm !== V && !flown && !home) S.V = null;   // lost (a wreck, sunk, gone, left elsewhere): a new one on its pad next time — the old stays
}
function heliLotVeh(W, V, D, c) {   // sim.js tick's vehicle loop: one step of the helicopter (true — done here; the car's model never moves it)
  const H = V.heli, K = HELIL, st = V.st, P = D && !D.dead && !D.busted ? D : null, k = c || {};
  st.v = 0; st.w = 0; st.yaw = 0; st.delta = 0; st.spin = 0;   // (on its skids nothing rolls; a knock moved it, nothing carries on)
  if (H.ph === 'fall') { heliLotFall(W, V); return true; }
  if (V.state === 'wreck' || V.sinkT != null) { H.rpm = Math.max(0, H.rpm - 1 / K.down); H.rot += HELI.rot * H.rpm; return true; }
  if (P && H.by !== P.id) { H.by = P.id; heliLotStolen(W, V, P); }
  if (!P) H.by = null;
  const air = H.z > K.clear, run = !!P && H.fuel > 0 && H.ph !== 'auto';
  H.rpm = run || (air && H.ph !== 'auto') ? Math.min(1, H.rpm + 1 / K.spool) : H.ph === 'auto' ? Math.max(0.55, H.rpm - 1 / K.down) : Math.max(0, H.rpm - 1 / K.down);
  H.rot += HELI.rot * H.rpm;
  if (H.rpm > 0 && H.fuel > 0 && (P || air)) H.fuel = Math.max(0, H.fuel - (air ? 1 : K.idle));
  const [hx, hy] = heliLotHome(), m = heliLotMast(V), onPad = Math.hypot(m[0] - hx, m[1] - hy) < K.padR;
  if (!air && onPad && H.fuel < MILBASE.D.heli.lot.fuel) H.fuel = Math.min(MILBASE.D.heli.lot.fuel, H.fuel + K.refill);   // (the soldiers fill it on its pad)
  if (P && !air && H.fuel <= 0 && W.cycle - H.told > K.tell * 4) { H.told = W.cycle; event(W, 'hit', 'Bak pusty — śmigłowiec zatankujesz tylko na jego lądowisku w jednostce', P.id); }
  if (air && H.fuel <= 0 && H.ph === 'air') {   // out of fuel up there: over its own pad it comes down; anywhere else it blows up
    if (onPad) { H.ph = 'auto'; if (P) event(W, 'hit', 'Skończyło się paliwo — jesteś nad lądowiskiem, śmigłowiec sam na nim siada', P.id); }
    else { heliLotBoom(W, V, P); return true; } }
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)];
  if (H.ph === 'auto') {   // the keys dead: drifting over the pad's H, the rotor windmilling, down slowly
    H.vx += (hx - m[0]) * 0.004 - H.vx * 0.08; H.vy += (hy - m[1]) * 0.004 - H.vy * 0.08; H.z = Math.max(0, H.z - K.auto);
  } else if (P && H.rpm >= 0.95) {
    const floor = heliLotFloor(V);
    if (k.throttle && H.z < K.cruise) H.z = Math.min(K.cruise, H.z + K.climb);   // ↑: up to the cruise (from the ground: the take-off)
    if (k.brake && H.z > 0) { H.z = Math.max(floor > 0 ? floor + K.roof : 0, H.z - K.sink);   // space: down — to the ground, never onto a roof
      if (floor > 0 && H.z <= floor + K.roof + 1e-6 && W.cycle - H.told > K.tell) { H.told = W.cycle; event(W, 'hit', 'Pod Tobą dach — tu nie usiądziesz, leć nad ulicę albo plac', P.id); } }
    if (H.z > K.clear) {
      st.heading = (st.heading + (k.steer || 0) * K.turn + 360) % 360; st.phi = st.heading;
      const t = (k.throttle ? K.a : 0) - (k.back ? K.back : 0); H.vx += f[0] * t; H.vy += f[1] * t; } }
  if (H.z > K.clear || H.ph === 'auto') {   // in the air: drag, the side-slip dies faster than the way ahead, a top speed
    const fw = H.vx * f[0] + H.vy * f[1], sd = H.vx * f[1] - H.vy * f[0], fw2 = fw * (1 - K.drag), sd2 = sd * (1 - K.side);
    H.vx = f[0] * fw2 + f[1] * sd2; H.vy = f[1] * fw2 - f[0] * sd2; const sp = Math.hypot(H.vx, H.vy); if (sp > K.vmax) { H.vx *= K.vmax / sp; H.vy *= K.vmax / sp; }
    st.x = clamp(st.x + H.vx, 1, WW - 1); st.y = clamp(st.y + H.vy, 1, WH - 1);
  } else { H.vx = 0; H.vy = 0; }
  if (H.z <= 0 && H.ph !== 'ground') { H.z = 0; H.vx = 0; H.vy = 0; if (H.ph === 'auto' && P) event(W, 'hit', 'Wylądowałeś na lądowisku na ostatnich kroplach paliwa', P.id);
    H.ph = 'ground'; }
  if (H.z > K.clear && H.ph === 'ground') H.ph = 'air';
  heliLotAir(V, P);
  return true;
}
function heliLotDoor(W, P, V) {   // sim.js door, in the helicopter: up in the air — no way out (on the ground: the car's own door)
  return V.heli.z > HELIL.clear || V.heli.ph === 'fall' ? 'Za wysoko — przytrzymaj spację, wyląduj, dopiero wysiądziesz.' : null; }
const heliLotHome = () => heliLotPad();   // (its own pad's mast point — the one it took off from: Z490 „nad pierwotnym lądowiskiem”)
function heliLotFloor(V) {   // the tallest roof under its box (storeys), 0 over the ground
  const m = heliLotMast(V), r = 0.5; let h = 0;
  for (const F of fixedNear(m[0] - r, m[1] - r, m[0] + r, m[1] + r)) if (F.kind === 'building' && m[0] > F.x0 - r && m[0] < F.x1 + r && m[1] > F.y0 - r && m[1] < F.y1 + r) h = Math.max(h, F.h || F.hFix || 1);
  return h; }
function heliLotAir(V, P) {   // its place in the car rules: up in the air past HELIL.clear (V.air.heli), the camera pulled back and leading while flown
  const H = V.heli, st = V.st, up = H.z > HELIL.clear || H.ph === 'fall';
  if (up && !(V.air && V.air.heli)) V.air = { t: 0, T: 1e9, heli: true }; else if (!up && V.air && V.air.heli) V.air = null;
  if (P && up && H.ph !== 'fall') st.aim = { h: HELIL.camH, E: H.vx * HELIL.lead, N: H.vy * HELIL.lead, heli: true };
  else if (st.aim && st.aim.heli) delete st.aim; }
function heliLotStolen(W, V, P) {   // taken: the base's alarm if its eyes see it (as the tank — base_army.js milTank)
  event(W, 'wanted', 'Ukradłeś śmigłowiec z jednostki wojskowej! ↑ start, spacja w dół, ←→ obrót — pilnuj paliwa', P.id);
  if (typeof milSeen === 'function' && W.base) { const e = milSeen(W, V.st.x, V.st.y); if (e) milCaught(W, P, e, 'Kradniesz śmigłowiec!'); } }
function heliLotBoom(W, V, P) {   // out of fuel away from its pad: the blast up there, the pilot dead, the wreck starts to fall (heliLotFall)
  const H = V.heli, [x, y] = heliLotMast(V); H.ph = 'fall'; H.vz = 0; H.boom = W.cycle; V.state = 'smoke';
  W.flashes.push({ x, y, r: 4.5, a: 1.4, t: 18 }); W.sfx.push({ type: 'boom' }); W.shake = 16; wstrzas(W, 16, { x, y }); panic(W, x, y); stimEmit(W, 'boom', x, y, V.uid);
  for (let i = 0; i < 14; i++) { const t = i * 2.399, s = 0.06 + 0.012 * (i % 5); W.sparks.push({ x, y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, t: 0 }); }
  if (P) { P.foot = { x: V.st.x, y: V.st.y, heading: V.st.heading, walking: false, down: 60 }; P.entering = null;
    [P.foot.x, P.foot.y] = pushOutCircle(P.foot.x, P.foot.y, 0.1, W); playerDies(W, 'śmigłowiec wybuchł w powietrzu — skończyło się paliwo z dala od lądowiska', P); }
  event(W, 'veh', 'śmigłowiec wybuchł w powietrzu'); heliLotAir(V, null); }
function heliLotFall(W, V) {   // the burning wreck falls, spinning, and bursts where it hits (a building's roof — on it, then pushed off to its side)
  const H = V.heli, st = V.st; H.vz += HELIL.g; H.z -= H.vz; st.x = clamp(st.x + H.vx, 1, WW - 1); st.y = clamp(st.y + H.vy, 1, WH - 1); H.vx *= 0.97; H.vy *= 0.97;
  st.heading = (st.heading + HELIL.spin) % 360; st.phi = st.heading; H.rot += HELI.rot * H.rpm; H.rpm = Math.max(0.2, H.rpm - 0.01);
  const floor = heliLotFloor(V); if (H.z > floor) return;
  H.z = 0; H.ph = 'ground'; H.rpm = 0; V.air = null; V.state = 'ok'; if (st.aim && st.aim.heli) delete st.aim;
  if (inWater(st.x, st.y)) { V.state = 'wreck'; return; }   // (into the water: it sinks — sim.js stepWater)
  explode(W, V, 'heli', null); }
