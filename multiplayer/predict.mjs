// Own driving ahead of the host (CEL-MP MP3): the guest moves its own car at once with the host's own physics — stepPlanar, the spin's decay,
// the buildings (wallStep) — one step per numbered input. A host frame resets it to the host's state after the input the frame acknowledges
// (ack) and replays the inputs the host has not used yet. Other cars are ghosts: copies from that frame driven as the host drives them (rails,
// a braking driver, copControl for a chasing police car), with the host's walls, layers and pairs in his order (collideWorld, hitVehicles:
// motion only); what the predicted car does to them is the host's — the next frame brings it. After the cars, the host's other pushes on
// the own car: loose props (K19), water jets (K22), fresh asphalt (K33), a roller's drum (K34). Arrested, dead or in a wreck: no keys.
const scratch = { sfx: [], sparks: [], events: [], veh: [], players: [], splats: [], flashes: [], peds: [], floaters: [], landings: [], props: [], shake: 0, xR: () => 0.5,
  cycle: 0, draw: null, ferry: null, bag: null };
// (what a hit writes — sound, sparks, flashes — is thrown away; the drawbridge and the ferry are the guest's copies, read only)
export function ghostsOf(W, mine, R = 6) {   // the vehicles near the own car in the guest's copy, as copies the prediction may push
  return W.veh.filter((O) => O !== mine && O.sinkT == null && Math.hypot(O.st.x - mine.st.x, O.st.y - mine.st.y) < R).map((O) => {   // (in the host's order)
    const [vx, vy] = O.vel || [0, 0], sp = Math.hypot(vx, vy), h = O.st.heading, d = O.dyn, cop = d && d.length > 3;   // phi: where it moves (speed is never negative)
    return { id: O.id, nid: O.nid, t: O.t, lay: O.lay, rail: !!O.rail, air: O.air || (O.netAir ? { t: 0, T: 1 } : null), viaSq: !!O.viaSq, pinned: O.pinned || 0,
      ai: O.driver ? (O.rail ? { hit: 0 } : { hit: O.brakes ? 1 : 0, rejoin: O.brakes ? null : {} }) : null,   // (hitVehicles tells rails by it)
      brakes: !!O.brakes, wreck: O.state === 'wreck', turn: O.turn || 0, acc: O.acc || 0,
      cop: cop ? { mode: 'chase', revT: d[3], stuckT: d[4], target: d[5], crew: d[7] ? 0 : 1 } : null, eng: cop ? d[6] : 1, st: O.fine ? { ...O.st } : { x: O.st.x, y: O.st.y,
        heading: h, phi: d ? d[0] : sp > 1e-4 ? h + wrap(Math.atan2(vx, vy) / D2R - h) : h, v: sp, delta: d ? d[1] : 0, yaw: 0, spin: 0, w: d ? d[2] : 0 } }; });   // (fine: exact)
}
const BRAKE = { throttle: 0, brake: 1, steer: 0, back: 0 };
function stepGhost(G, CW, S) {   // as the host moves a car nobody drives: traffic on its rails keeps its speed; a parked or pushed one rolls out (no keys);
  // a knocked traffic driver (a hit here takes him off the rails too: knock) and a police car that is not chasing brake; a chasing one is
  // driven by the host's copControl towards its target — the predicted car when it hunts us (CW: the players as the prediction sees them)
  G.prev = [G.st.x, G.st.y]; G.prevH = G.st.heading;   // (the walls sweep from there)
  if (G.rail && !G.ai.hit) { if (G.turn) { G.st.heading += G.turn; G.st.phi += G.turn; } if (G.acc) G.st.v = Math.max(0, G.st.v + G.acc);   // D43: on its curve, braking
    const [vx, vy] = velOf(G.st); G.st.x += vx; G.st.y += vy; return; }
  const chase = !!(G.cop && CW); if (!chase && Math.abs(G.st.v) < 1e-4 && !G.st.w) return;
  const ctl = chase ? copControl(CW, G) : G.brakes || (G.ai && G.ai.hit) ? BRAKE : NOCTL;
  const bx = G.st.x, by = G.st.y, bh = G.st.heading;   // (Z117 slice 9: a boat as the host steps one — its own handling, kept on the water)
  const g0 = G.st, gp = G.t.boat ? null : turnParams(engineParams(PARAMS[G.t.p], G.eng ?? 1), G.t);   // (Z353: its circle)
  G.st = G.t.boat ? stepBoat(G.st, ctl, G.t.bk) : stepPlanar(G.st, ctl, gp); if (G.t.boat && S) keepAfloat(G, bx, by, bh, S);
  if (!G.t.boat && typeof olejSlizg === 'function' && OLEJ.net && OLEJ.net.length) olejSlizg(G, ctl, g0, null);   // v276d (D2120): on the frame's oil as the host's
  if (!G.t.boat && typeof dynStep === 'function') dynStep(G, ctl, g0, null);   // Z301: its wheels on their ground (wheels.js)
  if (G.st.w) spinStep(G.st);
}
const others = (W, id) => (W && W.players ? W.players.filter((Q) => Q.id !== id && Q.foot) : []);   // the other players on foot, as the frame left them
const huntWorld = (W, ghosts, id, me, draw) => (W && W.players && ghosts.some((G) => G.cop)   // who the police hunt: us where the prediction has us
  ? { players: W.players.map((Q) => (Q.id === id ? { ...Q, ...me } : Q)), draw, cycle: W.cycle, veh: [me.car, ...ghosts].filter(Boolean) } : null);
export function stepCar(car, c, W, ghosts = [], draw = W && W.draw, fields = null, props = null, ferry, boats = []) {   // one step of one car in the host's order (sim.js
  // tick: stepDraw, stepFerry, the vehicles move, keepOnDeck, collideWorld, stepFields, stepLeaves, stepWater, stepSurface, stepCrush); draw: the
  // predictor's own copy of the drawbridge, stepped here as the host steps his; ferry (Z117 slice 9): of the ferry — its timetable stepped and
  // whatever stands on its deck carried, as the host does (none given: the guest's copy, read only); fields: its own copy of the hydrants and the
  // water jets; props: of the loose things round it; boats: copies of the other boats the guest knows (the ferry waits for one in its lane)
  const S = scratch, D0 = DECK; S.draw = draw || null; S.players = typeof MPFIX !== 'undefined' && MPFIX.on ? others(W, car.pid) : [];   // (MPFIX: the
  if (S.draw) { S.veh = [car, ...ghosts]; stepDraw(S); S.veh = []; } S.players = [];   // bridge waits for anyone on foot on it)
  S.ferry = ferry !== undefined ? ferry : W ? W.ferry : null; S.sfx.length = S.sparks.length = S.events.length = S.splats.length = S.flashes.length = 0;
  if (ferry) { S.veh = [car, ...ghosts, ...boats, ...laneOf(ferry)]; S.peds.length = 0; S.props.length = 0; stepFerry(S); S.veh = []; laneStep(ferry); }   // (it sets
  // onDeck and the deck, DECK)
  else car.onDeck = !!S.ferry && !car.air && onDeck(car.st.x, car.st.y);   // W: the guest's copy of the town
  car.prev = [car.st.x, car.st.y]; car.prevH = car.st.heading;
  const c1 = car.pij && typeof pijStep === 'function' ? pijStep(car.pij, c, car.st.v) : c;   // Z461 (zmgmoc, D963): drunk — the keys n steps old, as the host's czarIn
  const cc = jazdaCtl(car, car.air || car.off ? NOCTL : c1, null, true), s0 = car.st;   // in the air, arrested, dead or in a wreck the keys do nothing (sim.js tick: cc);
  // Z353 (D499–D511): the automatic and the wheels as the host steps them (automat.js; the frame's wet road)
  car.st = car.t.boat ? stepBoat(car.st, cc, car.t.bk) : stepPlanar(car.st, cc, turnParams(engineParams(PARAMS[car.t.p], car.eng ?? 1), car.t));   // Z129: a weak engine; Z117 slice 9: a boat
  if (car.t.boat) keepAfloat(car, s0.x, s0.y, s0.heading, S); else { burnStep(car, cc, s0, null); if (typeof dynStep === 'function') dynStep(car, cc, s0, null);
    if (car.opony && typeof oponyStep === 'function') oponyStep(car, cc, s0, null); }   // Z477: a flat or a rim, as the host (opony.js)
      // Z130: a
  // burnout, a start with spinning wheels, the rear stepping out — as the host (a boat: its own handling, the whole hull kept on the water —
  // swim.js); Z301: the wheels on their ground (wheels.js), as the host
  if (car.st.w) spinStep(car.st);   // (the spin dies as the host's: wheels.js)
  const CW = huntWorld(W, ghosts, car.pid, { foot: null, car }, S.draw); for (const G of ghosts) stepGhost(G, CW, S);   // the others move as the host moves them
  deckStep(S, car); if (car.nacz && typeof naczMasa === 'function') { naczMasa(car, car.naczV ?? s0.v); car.naczV = car.st.v; }   // lanrc (Z426): a tractor
  // pulling its trailer — the trailer's mass as the host's stepNaczepa (naczepa.js; the host leads the joint and the jackknife)
  for (const V of [car, ...ghosts]) if (V.wreck) V.st.v *= 1 - DMG.wreckDrag;
  const still = !c.throttle && !c.back, all = car.order || [car, ...ghosts];   // collideWorld in the host's order: the buildings, the viaduct's layers, every pair
  for (const V of all) wallStep(S, V); layerStep(S, car, true); for (const G of ghosts) layerStep(S, G, false);   // (the ghosts' own walls and layers too)
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) { const A = all[a], B = all[b];
    if (A.air || B.air || !A.t.boat !== !B.t.boat || (A.t.roller && B.pinned) || (B.t.roller && A.pinned)) continue;   // the host's skips (K34: under the drum)
    if (typeof naczPara === 'function' && naczPara(A, B)) continue;   // Z388 (zsz1, D740): a tractor and its trailer — one vehicle, as the host's collideWorld
    const LG = typeof LAYERGAP !== 'undefined' && LAYERGAP.on, still0 = (V) => (typeof standing === 'function' ? standing(V) : V.st.v < 1e-4);   // zfix242 (D376,
    // layer_gap.js): as the host's collideWorld — standing: speed 0 and not moved in the step; two layers: the gap over their overlap
    if (still0(A) && still0(B) && (still || (A !== car && B !== car))) continue;   // both standing (with a key held the predicted car still pushes)
    if ((!LG && apart(A, B)) || Math.hypot(A.st.x - B.st.x, A.st.y - B.st.y) > (A.t.L + B.t.L) / 2 + 0.1 + sweepOf(A) + sweepOf(B)) continue;   // a level apart (Z107)
    const m = pairM(A, B);   // zpoj (D660): a thin one swept, as the host's collideWorld (world.js pairM)
    if (m && !(LG && (A.lay || 0) !== (B.lay || 0) && layerGap(A, B, obb(A), obb(B)) > 0.5)) hitVehicles(null, A, B, m); }
  if (car.pdHit) { car.pdHit = false; if (car.dmg >= 1) { if (car.arm) car.dmg = 0.95; else { car.wreck = true; car.off = true; car.st.v *= 0.3; } }   // znet2 (D1171):
    car.eng = engineOf(car); }   // a predicted crash weakens its engine from the next step on (Z129), at 1 a wreck — as the host's damage, explode, trybArmour
  for (const V of all) { let hit = overlapFixed(V), it = 0;   // Z35: shoved by a car, never left inside a wall
    while (hit && it++ < 4) { V.st.x += hit.m.n[0] * (hit.m.depth + 1e-4); V.st.y += hit.m.n[1] * (hit.m.depth + 1e-4); hit = overlapFixed(V); } }
  if (props) propStep(S, car, props, all); if (fields) fieldStep(car, fields); washStep(W, car); leafStep(S, car); if (ferry !== undefined) waterStep(S, car);
  if (W && MAPCAP.surface) softStep(W, car); crushStep(car, ghosts);
  if (typeof tunPush === 'function' && TUNS.length) for (const V of all) tunPush(V);   // v274g (D1801): the rail tunnels' walls and headwalls, as the host's
  // stepRailX after every push of the step (railtun.js; without them a drunk car went on through a headwall the host stopped it at: zmgmoc2_mp Q5)
  if (car.pinned && !car.t.roller) { car.st.v = 0; car.st.w = 0; }   // (the host's stepCrush holds a pinned car every step the drum moves on it)
  DECK = D0;   // (the picture keeps the frame's deck: the others on it are drawn from the frames)
}
let HOLD = null;   // Z117 slice 9 (the verifier): a frame showed the ferry still raising past its ramp's time — the host holds it for a boat in its lane,
// maybe out of the guest's view; the predicted one holds too (a stand-in boat in the lane, far off the deck) until a frame shows it crossing
const holdBoat = () => { if (!HOLD) { const [x, y] = fxy(FX.w, FX.q0 - 50); HOLD = { id: 'BOAT', t: VT.BOAT, st: { x, y, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0,
  spin: 0, w: 0 } }; } return HOLD; };
// znet (D1118): the boats the host's frame says are in the lane (town.mjs laneBoats) move on as they moved — the host steps the vehicles after the
// ferry (sim.js tick), so the next step's ferry sees them where they went; it waits while one is in its lane, as the host's (ferry.js ferryLane)
function laneOf(F) { if (!F.held) return []; if (!F.laneB) return [holdBoat()];   // (an older host: the stand-in far off, held until a frame shows it crossing)
  if (!F.lb) F.lb = F.laneB.map(([x, y, phi, v, turn]) => ({ id: 'BOAT', t: VT.BOAT, turn, st: { x, y, heading: phi, phi, v, delta: 0, yaw: 0, spin: 0, w: 0 } }));
  return F.lb; }
function laneStep(F) { if (!F.lb) return; for (const B of F.lb) { const a = B.st.phi * D2R; B.st.x += Math.sin(a) * B.st.v; B.st.y += Math.cos(a) * B.st.v;
  B.st.phi += B.turn; B.st.heading = B.st.phi; } }
function waterStep(S, V) {   // Z117 slice 9, as stepWater for the own car: off a quay at speed it flies on and drops (leafStep lands it), slow it sinks —
  // no keys any more (the host makes its driver a swimmer, the next frame brings him); a boat floats
  if (V.t.boat) return; if (V.sinkT != null) { if (V.sinkT < SINK) { V.sinkT++; V.st.v *= 0.85; V.st.w = 0; } return; }
  if (!V.air && !V.flewOff && V.st.v > 0.08 && V.prev && inWater(V.st.x, V.st.y) && !inWater(V.prev[0], V.prev[1])) {
    V.air = { t: 0, T: Math.round(3 + 6 * V.st.v), water: true }; V.flewOff = true; return; }
  if (!V.air && (inWater(V.st.x, V.st.y) || drawWater(S, V.st.x, V.st.y))) { V.sinkT = 0; V.off = true; } }
function propStep(S, V0, props, all = [V0]) {   // K19 as stepProps: the loose things roll on (walls bounce them), every car shoves them in the host's
  // order and is held back (Z157 verifier: a cone wedged between the own car, a chasing police car and a wall — the host lets every vehicle shove it)
  for (const p of props) { if (p.gone) continue; const sub = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy) / 0.04));
    for (let k = 0; k < sub; k++) { p.x += p.vx / sub; p.y += p.vy / sub; for (const F of FIXED) { if (p.x + p.r < F.x0 || p.x - p.r > F.x1 || p.y + p.r < F.y0 || p.y - p.r > F.y1) continue;
      const cx = clamp(p.x, F.x0, F.x1), cy = clamp(p.y, F.y0, F.y1), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy); if (d >= p.r) continue;
      const n = d > 1e-6 ? [dx / d, dy / d] : [0, 1]; [p.x, p.y] = pushOutFixed(p.x, p.y, p.r); const vn = p.vx * n[0] + p.vy * n[1];
      if (vn < 0) { p.vx -= (1 + p.e) * vn * n[0]; p.vy -= (1 + p.e) * vn * n[1]; } } }
    p.vx *= p.fr; p.vy *= p.fr; if (Math.hypot(p.vx, p.vy) < 1e-4) { p.vx = 0; p.vy = 0; } }
  for (const V of all) { if (V.sinkT != null || V.air || V.lay === -1) continue; const o = obb(V), [vx, vy] = velOf(V.st); S.props.length = 0;   // (Z478: as stepProps — none in a rail tunnel)
  for (const p of props) { if (p.gone || Math.abs(p.x - V.st.x) > V.t.L || Math.abs(p.y - V.st.y) > V.t.L) continue;
    const c = pedContact(null, V, o, { x: p.x, y: p.y, rad: p.r, vx: p.vx, vy: p.vy }); if (!c) continue;
    p.x += c.n[0] * c.depth; p.y += c.n[1] * c.depth; const rel = (vx - p.vx) * c.n[0] + (vy - p.vy) * c.n[1]; if (rel <= 0) continue;
    hitProp(S, p, c.n[0] * rel * PROP.push, c.n[1] * rel * PROP.push); const k = p.m / (p.m + V.t.m * PROP.carM); setVel(V.st, vx - c.n[0] * rel * k, vy - c.n[1] * rel * k); } }
}
function fieldStep(V, F) {   // K22 as stepFields for the own car: a hydrant hit at ≥ 0.04 breaks (−15 % speed) and throws a jet; a jet pushes the car
  for (const H of F.hyd) { if (H.broken || Math.abs(V.st.x - H.x) > V.t.L || Math.abs(V.st.y - H.y) > V.t.L) continue;
    const c = pedContact(null, V, obb(V), { x: H.x, y: H.y, rad: JET.r }); if (!c || c.u < JET.breakU) continue;
    const [vx, vy] = velOf(V.st), d = Math.hypot(vx, vy) || 1; H.broken = true; setVel(V.st, vx * 0.85, vy * 0.85);
    F.jets.push({ x: H.x, y: H.y, dx: vx / d, dy: vy / d, t: 0, life: JET.life, len: jetReach(H.x, H.y, vx / d, vy / d, JET.len) }); break; }
  for (const J of F.jets) { J.t++; const fade = Math.min(1, (J.life - J.t) / 120); if (fade <= 0 || V.air || inJet(J, V.st.x, V.st.y, V.t.W / 2) == null) continue;
    const [vx, vy] = velOf(V.st); setVel(V.st, vx + J.dx * JET.pushCar * fade, vy + J.dy * JET.pushCar * fade); }
}
function washStep(W, V) {   // fixd270 (D1035): K21 as stepWash for the own car — in the tunnel the brushes push it on out, hold it sideways and pull
  // it to the middle, and turn it the way the host drew when it came in (own[23]; not known yet: no turn until a frame says it)
  if (typeof MAPCAP === 'undefined' || !MAPCAP.wash || V.air || V.sinkT != null || (W && typeof kitNear === 'function' && !kitNear(W, 'wash'))) return;
  const y = V.st.y; if (!(y > WASH.y0 && y < WASH.y1 && inWash(V.st.x, y, washReach(V)))) { V.washTwist = 0; return; }
  const [vx, vy] = velOf(V.st), dir = Math.sign(vx) || 1; setVel(V.st, vx + dir * BRUSH.push, vy * BRUSH.grip + (WASH.lineY - V.st.y) * BRUSH.pull);
  if (V.washTwist) V.st.w = clamp((V.st.w || 0) + V.washTwist * BRUSH.twistCar * 0.6, -3, 3); }
function softStep(W, V) {   // K33 / Z55 as stepSurface: fresh asphalt grabs the wheels (the roller rolls it)
  const A = W.asph, st = V.st; if (!A || !(A.softT > 0) || V.t.roller || V.air) return;
  if (st.x > A.x0 && st.x < A.x1 && st.y > A.y0 && st.y < A.y1) { st.v *= ASPH.stick; st.spin = 0; } }
function crushStep(R, ghosts) {   // K34 as stepCrush for the own roller: its drum pins a car (the car stops, no shove) and climbs it at half speed
  if (!R.t.roller || R.air) return; const v = signedV(R.st); if (Math.abs(v) < 0.004) return; const end = v > 0 ? 1 : -1, [dx, dy, f] = drumOf(R, end);
  for (const V of ghosts) { if (V.t.roller || V.air || V.t.bus) continue; const o = obb(V), at = (k) => ({ x: R.st.x + f[0] * k * (R.t.L / 2 - 0.12), y: R.st.y + f[1] * k * (R.t.L / 2 - 0.12),
      rad: R.t.W / 2 }), c = pedContact(null, V, o, { x: dx + f[0] * end * CRUSH.drum / 2, y: dy + f[1] * end * CRUSH.drum / 2, rad: R.t.W / 2 });
    if (!c && !(V.pinned && [-1, 0, 1].some((k) => pedContact(null, V, o, at(k))))) { if (V.pinned === 1) V.pinned = 0; continue; }   // out from under it
    V.pinned = V.pinned || 1; V.st.v = 0; V.st.w = 0; R.st.v *= 0.5; }
}
export function stepFoot(P, c, W, ghosts = [], draw = W && W.draw, ferry = null) {   // one step on foot as the host walks him: playerIn, stepFerry, stepLayers,
  // playerWater (ferry, Z117 slice 9 with MPFIX on: the predictor's copy of the ferry — the host carries everyone standing on its deck now)
  const S = scratch, mp = typeof MPFIX !== 'undefined' && MPFIX.on; S.veh = ghosts; S.bag = W ? W.bag : null; S.draw = draw || null;
  S.players = mp ? [P, ...others(W, P.id)] : []; if (S.draw) stepDraw(S); S.landings = (W && W.landings) || [];   // (MPFIX: the bridge waits for anyone on it)
  S.sfx.length = S.events.length = S.peds.length = S.floaters.length = 0;
  const CW = huntWorld(W, ghosts, P.id, { foot: P.foot, car: undefined }, S.draw); for (const G of ghosts) stepGhost(G, CW);
  walkStep(S, P, c); const D0 = DECK, carry = !!ferry && mp;
  if (carry) { S.ferry = ferry; S.players = [P]; S.props.length = 0; S.veh = [...ghosts, ...laneOf(ferry)]; stepFerry(S); S.veh = ghosts; laneStep(ferry); }   // (S.veh: the
  // ghosts — on the deck they ride too; znet, D1118: the boats it waits for, as for a car)
  footLayerStep(P.foot); if (mp && S.draw) leafFoot(S, P.foot); playerWater(S, P); S.veh = []; S.players = []; if (carry) DECK = D0;   // (a steep leaf holds him
  // back; into the water, the current, out by the steps)
}
const busyFoot = (f) => !f || !!(f.roof || f.stair || f.ride || f.climb || f.fall || f.scoot || f.sewer || f.step || f.vault || f.zjazd || f.down > 0);   // a ladder, a roof, a train, the
// sewer (Z239), the base's wall (Z276): the host leads
export function pulls(W, car) {   // lanrc (Z426): a tractor with a trailer on its fifth wheel in the frame (naczepa.js naczPara: the guest's copy by the joint)
  return !!(W && W.veh && car && car.t && car.t.ciagnik && typeof naczPara === 'function' && W.veh.some((O) => O !== car && O.t && O.t.nacz && naczPara(car, O))); }
export class Predictor {
  constructor(W) { this.W = W; this.sent = []; this.car = null; this.me = null; this.ghosts = []; this.draw = null; this.fields = null; this.props = null;   // W: the
    this.ferry = null; this.boats = []; }   // guest's copy
  get foot() { return this.me && this.me.foot; }
  step(c) { if (this.car) stepCar(this.car, c, this.W, this.ghosts, this.draw, this.fields, this.props, this.ferry, this.boats);
    else if (this.me && !this.me.dead && !busyFoot(this.me.foot)) stepFoot(this.me, c, this.W, this.ghosts, this.draw, this.ferry); }
  input(seq, c) {   // a numbered input the guest just sent: kept for replay, and the predicted car (or walk) takes the step now
    this.sent.push([seq, c]); if (this.sent.length > 64) this.sent.shift(); this.step(c); return this.car || this.foot; }
  rebase(me, v, ack) {   // me: the guest's copy of himself (applyView); v: the frame's view — the host's exact state after input `ack`
    this.car = null; this.me = null; this.ghosts = []; this.boats = []; this.sent = this.sent.filter(([s]) => s > ack);
    this.draw = this.W && this.W.draw ? { ...this.W.draw } : null;   // the bridge as the frame left it
    this.ferry = this.W && this.W.ferry ? { ...this.W.ferry, log: [], lb: null } : null;   // Z117 slice 9: the ferry too (its timetable, its deck's riders; znet: lb — its
    // lane's boats moved on, laneOf)
    if (this.ferry) this.ferry.held = this.ferry.phase === 'raise' && (this.ferry.lane ?? this.ferry.t >= FERRY.ramp);   // (held for a boat: the frame
    // says one is in its lane (Z228 Z6 — on the new board the ferry steps 0.16 b, every step it was guessed wrong cost that much); a frame without it
    // — held when it left the ferry raising at t ≥ ramp: the verifier's second pass, one step late with >)
    this.fields = this.W && this.W.hydrants && !this.W.city ? { hyd: this.W.hydrants.map((H) => ({ x: H.x, y: H.y, broken: H.broken })),
      jets: (this.W.jets || []).map((J) => ({ ...J })) } : null;   // K22: the hydrants and jets as the frame left them
    this.props = this.W && this.W.netProps ? this.W.netProps.map((p) => ({ ...p })) : null;   // K19: the loose things round us
    if (me && me.car && v.own) {
      const [x, y, heading, phi, sp, delta, yaw, spin, w, lay, viaSq, airT, airLen, wet, eng, burn, launch, sand, ground, pedal, nitro, pg, pij, wt, dm, hi, arm, op, pgw] = v.own, car = me.car,
        sd = sand || [];
      this.car = { id: car.id, t: car.t, st: { x, y, heading, phi, v: sp, delta, yaw, spin, w }, prev: null, prevH: null, lay: lay ?? undefined, viaSq: !!viaSq,
        air: airT >= 0 ? { t: airT, T: airLen, water: !!wet } : null, eng: eng ?? 1, burn: burn || 0, launch: launch || 0,   // Z129: its engine; Z130
        off: !!(me.busted || me.dead) || car.state === 'wreck', wreck: car.state === 'wreck', pid: me.id,   // arrested (until he is let out on foot), dead, a wreck: no keys
        pinned: car.pinned || 0,   // (Z188: dug into the sand, beach.js)
        bog: sd[0] || 0, spinT: sd[1] || 0, freeT: sd[2] || 0, ped: sd[3] || 0,   // v113: under a ghost roller's drum (K34) — no pair with it, held where it is (stepCrush)
        wet: ground || 0, at: autoUnwire(pedal), nitro: nitroUnwire(nitro), pg: pg || 0, pgw: pgw || 0, nacz: pulls(this.W, car),   // Z461 (D963): pij — the host's drunk queue (own[22])
        pij: pij && typeof pijUnwire === 'function' ? pijUnwire(pij) : null, washTwist: wt === 1 || wt === -1 ? wt : 0,
        dmg: dm || 0, hits: hi || 0, arm: !!arm, pd: !((eng ?? 1) < 1 && !dm && !hi),   // znet2 (D1171): own[24–26] — its damage, bullets, armour
        opony: op && typeof oponyUnwire === 'function' ? oponyUnwire(op) : null };   // Z477 (zopony, D1243): own[27] — his tyres (opony.js)
      // (an older host sends none: a weak engine with no damage — pd off, its crashes predicted as before)   // Z240: the host's wet road (town.mjs own[18], grip.js wetStep); Z353: his
      // automatic (own[19], automat.js); zpoj (D662): his nitro (own[20], nitro.js — no copy of it: every replayed Shift fired a fresh charge); M10 (zpog, D707): the snow or
      // the low point's water under it (own[21], pogoda.js pogGrip); fixd270 (D1035): own[23] the way the car wash's brushes turn it (washStep)
      if (this.W) { this.ghosts = ghostsOf(this.W, car); const at = this.W.veh.indexOf(car), ix = new Map(this.W.veh.map((O, k) => [O.nid, k]));
        const gn = new Set(this.ghosts.map((G) => G.nid));   // Z117 slice 9 (the verifier): the boats beyond the ghosts' reach — the host's ferry waits for any in its lane
        const inLane = (O) => !!(this.ferry.held && this.ferry.laneB) && Math.abs(fw(O.st.x, O.st.y) - FX.w) < FERRY.L / 2 + 0.8;   // (znet: those the frame lists, moving)
        this.boats = this.ferry ? this.W.veh.filter((O) => O.t.boat && O !== car && O.sinkT == null && !gn.has(O.nid) && !inLane(O)).map((O) => ({ id: O.id, nid: O.nid, t: O.t,
          st: { ...O.st } })) : [];
        this.car.order = [this.car, ...this.ghosts].sort((A, B) => (A === this.car ? at : ix.get(A.nid)) - (B === this.car ? at : ix.get(B.nid))); }   // the host's order
      if (typeof gatePass === 'function') for (const V of [this.car, ...this.ghosts]) V.bay = gatePass(this.W, V);   // Z157: in a bay as the host has it — its walls
    } else if (me && me.foot && v.foot && !v.foot[12]) {
      const [x, y, heading, turnT, stam, sprinting, hopT, hopTT, hopV, jumpPrev, lay, viaSq, , swimT] = v.foot;
      this.me = { id: me.id, foot: { x, y, heading, turnT, stam, sprinting: !!sprinting, hop: hopT >= 0 ? { t: hopT, T: hopTT, v: hopV } : null, jumpPrev: !!jumpPrev,
        lay: lay ?? undefined, viaSq: !!viaSq, walking: false, down: 0, swim: swimT >= 0 ? { t: swimT } : null } };
      if (this.W) this.ghosts = ghostsOf(this.W, { st: { x, y } });
    } else return null;
    for (const [, c] of this.sent) this.step(c);
    return this.car || this.foot;
  }
}
