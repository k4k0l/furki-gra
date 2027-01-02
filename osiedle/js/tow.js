// @furki rank=710 core
// @furki export=TOW,towRamp,TOWJUMP,TOWKEEP,towCalls
// furki sandbox — K29 / K30 (OWN): tow trucks. A wreck that has burnt out, or a damaged car left standing without a driver, opens a
// tow call (F7, one per car); the tow truck comes out of the workshop, loads the car on its platform and takes it away: a burnt wreck to
// the scrapyard (the pile there waits for the magnet, K26), a damaged car into the workshop. Now and then a tow truck carries a rare car
// round the town. Take the truck: the action key (H) lowers the platform — what is on it rolls off behind, and the lowered platform is
// a ramp: a car driving up it from behind takes off.
const TOW = { load: 20, abandoned: 900, nacz: 230, rareEvery: [5000, 9000], rareStay: 60, rampV: 0.08, rampAngle: 0.5 };
Object.assign(VT, { TOW: { name: 'laweta', p: 'C', L: 1.55, W: 0.56, col: 'tow', m: 2.6, tow: true, drive: 'rwd' }, RARE: { name: 'klasyk', p: 'B', L: 1.2, W: 0.5, col: 'rare', m: 1.2, rare: true, drive: 'rwd' } });
Object.assign(SVC.work, { tow: 120, rare: TOW.rareStay });
Object.assign(BASE_DEF, { tow: { lot: [1, 1], face: 'N', dir: 'E', from: [1, 2], dx: -0.9, veh: 'TOW', name: 'WARSZTAT', go: 'laweta wyjeżdża z warsztatu' },
  junk: { lot: [2, 0], face: 'S', dir: 'W', from: [3, 0], name: 'ZŁOMOWISKO', drop: true } });
// TOWKEEP (k29 review of v197, OWN): the traffic's recycling (stepTraffic) runs before the tow calls (stepTow) — a burnt-out wreck the
// fire brigade had just sprayed (DOUSE: it waited for that) was no longer held by towWaits and, standing out of sight > 300 steps, was
// recycled before its tow call came (k29: 2 of 3, once v197 shifted the timings). Now a cold wreck that will get its call is kept
// for it; and a wreck that holds up a unit (blockingT, K25's rule: > 300 it was let go) goes after block steps, before the unit itself is
// recycled as jammed (stuckOut 300 — they went at the same step, the unit first): K25's rule as it was, only sooner — out of sight only, never
// in view (v197's first cut let it go at once, in view too: chaos „vanish in view”) (on: false — both as before)
const TOWKEEP = { on: true, block: 200 };
const towDue = (W, V) => (MAPCAP.tow && !KIT ? !!(W.bases && W.bases.tow) : SVC2.on) && V.state === 'wreck' && !V.towCalled && !(V.flameT > 0) && !(V.burnT > 0) && !V.svc && !V.cop
  && V.sinkT == null && !V.air && !W.players.some((Q) => Q.car === V);   // (Z244: the town's too — services_town.js)
function towCalls(W) {   // burnt-out wrecks, damaged cars abandoned for a while (not the one you drive)
  const driven = W.veh[W.drive];
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.towCalled || W.players.some((Q) => Q.car === V) || V.svc || V.cop || V.sinkT != null || V.air) continue;
    if (V.state === 'wreck' && !(V.flameT > 0) && !(V.burnT > 0)) { if (towWaits(W, V)) continue; V.towCalled = true; addCall(W, 'tow', V.st.x, V.st.y, V); continue; }   // (Z192: the brigade first)
    if (V.state === 'smoke' && !V.ai && V.st.v < 0.01) { if (++V.idleT > TOW.abandoned) { V.towCalled = true; addCall(W, 'tow', V.st.x, V.st.y, V); } }
    else if (V.t.nacz && V.hitchU == null && V.st.v < 0.01 && V.outC != null && W.cycle - V.outC > TOW.nacz && !(typeof krawezNa === 'function' && !krawezNa(V.st.x, V.st.y))) {
      V.towCalled = !!addCall(W, 'tow', V.st.x, V.st.y, V); }   // v283 (D2846): a semi-trailer torn off in a crash, standing free on a carriageway (naczepa.js) — the
    // tow truck takes it (before: it held its lane for good while in a player's frame — z300_crash seed 14, a sweeper and the cars behind 744 steps)
    else V.idleT = 0; }
}
function towLoad(W, V) {   // on the job: the car goes up on the platform (gone from the street); where to: the scrapyard or the workshop
  const S = V.svc, car = S.call.ref; if (!car || !W.veh.includes(car) || vehKept(W, car, 'tow') || Math.hypot(car.st.x - V.st.x, car.st.y - V.st.y) > SVC.walkR + 2) return;
  lockDrop(W, car); vehRemove(W, car, 'tow'); V.cargoCar = car; car.ai = null; if (car.uid) W.tripStats.removed++;   /* a traffic car leaves the trip balance */
  S.home = car.state === 'wreck' ? (W.bases || {}).junk : S.base;   // (Z233: a board without bases — „wieś” — none, as zatoka's junk)
  event(W, 'door', `laweta zabrała ${car.state === 'wreck' ? 'wrak — na złomowisko' : car.cop ? 'porzucony radiowóz — do warsztatu'
    : 'uszkodzone auto — do warsztatu'}`);   // (Z182: an abandoned police car — police_eyes.js copAbandon; before it none was towed)
}
function towDrop(W, V) {   // at the scrapyard: the wreck onto the pile; then back to the workshop
  const B = W.bases.junk, n = (W.junk = W.junk || []).length; W.junk.push({ x: B.gx + (n % 5 - 2) * 1.1, y: B.gy + 1.4 + Math.floor(n / 5) % 3 * 1.3, car: V.cargoCar, h: W.R() * 40 - 20 });   // in rows on the open yard
  V.cargoCar = null; V.svc.home = V.svc.base; V.ai.trip = null; event(W, 'door', 'wrak zrzucony na złomowisku');
}
function rareRun(W) {   // now and then a tow truck carries a rare car round the town
  if (W.rareT == null) W.rareT = TOW.rareEvery[0] + W.R() * (TOW.rareEvery[1] - TOW.rareEvery[0]); if (--W.rareT > 0) return;
  W.rareT = TOW.rareEvery[0] + W.R() * (TOW.rareEvery[1] - TOW.rareEvery[0]); const far = LOTS[Math.floor(W.R() * LOTS.length)];
  const c = addCall(W, 'rare', (far.x0 + far.x1) / 2, far.j === RIVER.row ? far.y1 + 0.5 : far.y0 - 0.5); if (c) c.rare = true;   // (v60: the lot's road side, not the quay)
}
function towRamp(W, V) {   // H in the tow truck: the platform down (what is on it rolls off behind) or up again
  V.ramp = !V.ramp; W.sfx.push({ type: 'knock' });
  if (V.ramp && V.cargoCar) { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], car = V.cargoCar, k = V.t.L / 2 + car.t.L / 2 + 0.25;
    const [x, y] = pushOutFixed(V.st.x - f[0] * k, V.st.y - f[1] * k, car.t.W / 2); car.st = { ...car.st, x, y, heading: V.st.heading, phi: V.st.heading, v: 0, w: 0, yaw: 0, spin: 0 }; car.ai = null;
      car.unloaded = true; W.veh.push(car); V.cargoCar = null;
    evDla(W, 'door', `platforma w dół — ${car.t.rare ? 'klasyk zjeżdża z lawety, jest twój' : 'auto zjeżdża z lawety'}`, W.players.find((Q) => Q.car === V && !Q.foot)); }
  else event(W, 'door', V.ramp ? 'platforma w dół (skocznia)' : 'platforma w górę');
}
function stepTow(W) {   // (Z379, zport D513: a board's kit with no workshop — its parked trucks' platforms only; its calls are the town's, services_town.js)
  if (!W.bases || !W.bases.tow) { if (KIT) towRamps(W); return; } towCalls(W); rareRun(W);
  for (const V of W.veh) { const S = V.svc; if (!S || !V.t.tow) continue;
    if (S.phase === 'out' && S.call.rare && !V.cargoCar && !S.rareLoaded) { S.rareLoaded = true; V.cargoCar = { id: 'RARE', t: VT.RARE, st: { ...V.st }, dmg: 0, state: 'ok', ai: null }; }   // it leaves the workshop with the car on
    if (S.phase === 'work' && S.call.kind === 'tow' && S.workT === SVC.work.tow - TOW.load) towLoad(W, V); }
  towRamps(W);
}
function towRamps(W) {   // a lowered platform is a ramp: a car driving up it from behind takes off (Z221: over the whole truck)
  // zcost (v252): one pass for a lowered platform and the flights over a truck — with no platform among them no take-off, and the flights' list is
  // the one the last loop would find (towFly changes only its own car)
  let ramp = false; const fly = []; for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.ramp && V.t.tow) { ramp = true; break; } if (TOWJUMP.on && V.air && V.air.tow) fly.push(V); }
  if (!ramp) { for (let j$0 = 0, A$0 = fly; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.air && V.air.tow) towFly(W, V); } return; }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const R = A$0[j$0]; if (!R.ramp || !R.t.tow) continue;   // (its own flag first — one look a vehicle)
    const a = R.st.heading * D2R, f = [Math.sin(a), Math.cos(a)];   // the lowered platform is a ramp
    for (let j$1 = 0, A$1 = W.veh; j$1 < A$1.length; j$1++) { const V = A$1[j$1];
      if (V === R || V.air || V.sinkT != null) continue; const rx = V.st.x - R.st.x, ry = V.st.y - R.st.y, along = rx * f[0] + ry * f[1], lat = Math.abs(rx * f[1] - ry * f[0]);
      const [vx, vy] = velOf(V.st), up = vx * f[0] + vy * f[1]; const nose = along + V.t.L / 2 + R.t.L / 2; if (nose < -0.35 || nose > 0.1 || lat > R.t.W / 2 || up < TOW.rampV) continue;   /* its nose reaching the platform end (just before the bodies touch) */
      let T = Math.round(DRAW.airK * up * TOW.rampAngle); if (TOWJUMP.on) T = Math.max(T, towClear(R, V, along, up));   // Z221: over the whole truck
      if (T > 2) { V.air = { t: 0, T, ...(TOWJUMP.on ? { tow: R, v: up } : {}) }; const Q = carOf(W, V, true); if (Q) event(W, 'hit', 'skok z platformy lawety!', Q.id); } } }   // (D970: any player)
  if (TOWJUMP.on) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.air && V.air.tow) towFly(W, V); }
}
// Z221 (Michał 5.12, the scene policja-boty: „Próbując skakać przez lawetę jak na hopce — samochód teleportuje się podczas skoku na bok lawety”,
// OWN): the jump off the lowered platform lasted by the speed alone (46 × speed × 0.5 steps, ~1.9 b at 0.3 b a step) — the car came down on
// the truck's own body and the collision threw it out sideways (0.3 b in a step). Now the platform is a ramp along the whole truck: the car
// rides up it and over the cab at the speed it took off with (in the air nothing slows it) and comes down only once its tail is past the
// cab (0.15 b clear; a landing that would still touch the truck waits a step, at most 30). TOWJUMP.on = false: v193 byte for byte.
const TOWJUMP = { on: true, clear: 0.15, keep: 0.97, more: 30 };
function towClear(R, V, along, up) {   // the steps the car needs to fly from here (its centre `along` the truck's axis) till its tail is past the cab
  return Math.ceil((R.t.L / 2 + V.t.L / 2 + TOWJUMP.clear - along) / (up * TOWJUMP.keep)) + 1; }
function towFly(W, V) {   // stepTow, a car over a tow truck: its speed kept; its landing put off while it would still touch the truck
  const A = V.air, R = A.tow; V.st.v = Math.max(V.st.v, A.v);
  if (!W.veh.includes(R) || A.t + 1 < A.T || (A.more || 0) >= TOWJUMP.more) return; const [vx, vy] = velOf(V.st), o = obb(V, V.st.x + vx, V.st.y + vy), q = obb(R);
  if (sat(o.poly, q.poly, [o.f, o.r, q.f, q.r])) { A.T++; A.more = (A.more || 0) + 1; } }
