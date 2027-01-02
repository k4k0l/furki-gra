// @furki rank=790 core
// @furki export=GATES,gateHid,gatePath,gatePark,gateFrames,gateFramesSet,onDrive,DEPOT?,cityBases?,stepGates,exitStep?,gatePose
// furki sandbox — Z157 (Michał 4.12: „Pojazdy służb nie mogą teleportować się przed bramę! … system bram w budynkach [jak w oryginale] — brama
// się zwija do góry lub rozsuwa i auto wyjeżdża dopiero stamtąd!”; every number OWN — no door of the original was ever measured). A base in
// a building has a roller door in the wall where its gate was. A unit is born parked in the bay behind the shut door (drawn nowhere while
// the door is shut), the door rolls up (30 c, drawn in 6 frames), the unit drives straight out, stops with its nose at the kerb until its
// lane is free, turns right onto it and only then is traffic; the door rolls down 20 c after the doorway is clear, never onto anything.
// Coming home it turns in through the opened door, parks, and is gone only once the door is shut again. The building stays one solid box
// for everybody (no surgery on FIXED, no new boxes): only a unit holding its base's pass (V.bay) meets it as the three walls round its bay
// (sim.js overlapFixed). Blocked: the unit waits inside and hoots; after 600 c it backs in, the door shuts over it and the base tries again
// 300 c later; a unit coming home to a busy bay drives on round the block (the one going out has right of way). The bases with no building
// (the workshop, the dump) keep their gate strip, and their units come and go on the lane only out of everyone's sight. No pavement slab
// cracks on a driveway, and a road crew called close to a door works far enough aside for its cones to keep clear of it. GATES.on = false: v171.
const GATES = { on: true, open: 30, hold: 20, frames: 6, door: 1.4, high: 0.85, slack: 0.25, back: 0.1, v: 0.05, R: 0.75, up: 4, upT: 30, past: 1.5,
  nose: 0.05, look: 0.3, apron: 0.3, aside: 1.05, glide: 0.02, slide: 150,
  horn: 60, hornAfter: 90, giveUp: 600, retry: 300, units: { med: ['AMB'], fire: ['FIRE'], police: ['POLICE', 'SWAT'], cement: ['CREW', 'MIX'] } };
function gatesInit(W) {   // a door and a bay for each base whose gate is in a building's wall deep enough for its longest unit, turning right onto its lane
  for (const B of Object.values(W.bases)) { const u = GATES.units[B.kind]; if (!u || RIGHT_OF[B.face] !== B.dir) continue;
    const sy = B.face === 'N' ? 1 : -1, depth = Math.max(...u.map((k) => VT[k].L)) + GATES.slack;   // sy: out of the door (N face: +y)
    const F = FIXED.find((G) => G.kind === 'building' && B.gx > G.x0 && B.gx < G.x1 && Math.abs((sy > 0 ? G.y1 : G.y0) - B.gy) < 0.01);
    if (!F || F.y1 - F.y0 < depth + 0.1 || B.gx - GATES.door / 2 < F.x0 + 0.2 || B.gx + GATES.door / 2 > F.x1 - 0.2) continue;
    const x0 = B.gx - GATES.door / 2, x1 = B.gx + GATES.door / 2, y0 = sy > 0 ? B.gy - depth : B.gy, y1 = y0 + depth;
    Object.assign(B, { F, sy, depth, kerb: B.gy + sy * PAVE, row: HROADS[B.from[1]], bay: { x0, x1, y0, y1 }, door: { k: 0, a: 0, holdT: 0 }, occ: null, retry: 0,
      walls: [{ x0: F.x0, x1: x0, y0: F.y0, y1: F.y1 }, { x0: x1, x1: F.x1, y0: F.y0, y1: F.y1 }, sy > 0 ? { x0, x1, y0: F.y0, y1: y0 } : { x0, x1, y0: y1, y1: F.y1 }] }); }
}
const gatePark = (B, L) => B.gy - B.sy * (B.depth - GATES.back - L / 2);   // a parked unit's middle: its back 0.1 b off the bay's back wall, facing out
const gateHead = (B, out) => ((B.sy > 0) === out ? 0 : 180);   // the heading out of the door (or in through it)
const gateS1 = (B, V) => Math.abs(B.kerb - gatePark(B, V.t.L));   // from the parked spot to the kerb line
const gateLen = (B, V, E) => gateS1(B, V) + (B.R || GATES.R) * Math.PI / 2 + (E.way === 'in' ? E.lead : 0);   // (B.R: a town door's own turn, cityBase)
function gatePath(B, V, E, s) {   // the pose s b along the way. Out: straight from the parked spot to the kerb, a right quarter turn (R 0.75, the rails'
  // right turn) onto the lane, then on along it. In: along the lane to the turn (E.lead), a right quarter turn into the doorway, straight in to park
  if (B.mir) { const p = gatePath(B.mir, V, E, s); return { x: 2 * B.gx - p.x, y: p.y, h: (360 - p.h) % 360, ...(p.arc ? { arc: -1, R: p.R } : {}) }; }   // Z117 slice 10: a left turn
  const R = B.R || GATES.R, dx = DIRS[B.dir][0], arc = R * Math.PI / 2, park = gatePark(B, V.t.L), s1 = Math.abs(B.kerb - park), out = E.way === 'out';
  const u = out ? s - s1 : s - E.lead;   // along the turn
  if (out && u <= 0) return { x: B.gx, y: park + B.sy * s, h: gateHead(B, true) };
  if (!out && u <= 0) return { x: B.gx - dx * (R - u), y: B.ly, h: DIRS[B.dir][2] };
  if (u <= arc) { const a = (out ? -dx * Math.PI / 2 : B.sy > 0 ? 0 : Math.PI) + u / R, cx = B.gx + (out ? dx : -dx) * R;
    return { x: cx + Math.sin(a) * R, y: B.kerb + Math.cos(a) * R, h: ((a / D2R + 90) % 360 + 360) % 360, arc: true, ...(B.R ? { R } : {}) }; }
  if (out) return { x: B.gx + dx * (R + u - arc), y: B.ly, h: DIRS[B.dir][2] };
  return { x: B.gx, y: B.kerb - B.sy * Math.min(u - arc, s1), h: gateHead(B, false) };
}
function gatePose(V, p) { const st = V.st; st.x = p.x; st.y = p.y; st.heading = p.h; st.phi = p.h;
  st.yaw = p.arc ? (p.arc < 0 ? -1 : 1) * st.v / (p.R || GATES.R) / D2R : 0; st.delta = 0; st.w = 0; st.spin = 0; }   // (arc −1: a left turn, cityBase)
const gateMeets = (U, R) => { if (U.st.x + U.t.L < R.x0 || U.st.x - U.t.L > R.x1 || U.st.y + U.t.L < R.y0 || U.st.y - U.t.L > R.y1) return false;
  const o = obb(U); return !!sat(o.poly, rectPoly(R), [[1, 0], [0, 1], o.f, o.r]); };
const gateDoorway = (W, B) => W.veh.some((U) => gateMeets(U, { x0: B.bay.x0, x1: B.bay.x1, y0: B.gy - 0.12, y1: B.gy + 0.12 }));
const gateEmpty = (W, B) => !W.veh.some((U) => gateMeets(U, { x0: B.bay.x0, x1: B.bay.x1, y0: Math.min(B.bay.y0, B.gy - 0.12), y1: Math.max(B.bay.y1, B.gy + 0.12) }));
function gateSweep(B, V, E, s0) {   // the unit's way from s0 as gateSwept walks it (every 0.15 b), its box, its outlines when first needed: one call's cars share it
  const len = gateLen(B, V, E) + (E.way === 'out' ? GATES.past : 0), P = []; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let s = s0; s <= len + 1e-9; s += 0.15) { const p = gatePath(B, V, E, s); P.push(p); if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; }
  return { P, O: [], x0, x1, y0, y1 }; }
function gateSwept(B, V, E, s0, U, S) {   // does U meet the unit's outline anywhere on the rest of its way (s0 to the end of its turn, out 1.5 b on along its lane)?
  // D3171 (v283rag): the way walked once a call (S), a car off its box by more than the reach skipped — every point of the way out of reach: the same answer
  S = S || gateSweep(B, V, E, s0); const m = (U.t.L + V.t.L) / 2 + 0.2, ux = U.st.x, uy = U.st.y, mm = m + 1e-6;
  if (ux < S.x0 - mm || ux > S.x1 + mm || uy < S.y0 - mm || uy > S.y1 + mm) return false;
  let q = null; for (let k = 0; k < S.P.length; k++) { const p = S.P[k]; if (Math.hypot(p.x - ux, p.y - uy) > m) continue;
    if (!q) q = obb({ t: { L: U.t.L + 0.1, W: U.t.W + 0.1 }, st: U.st }); const o = S.O[k] || (S.O[k] = obb({ t: V.t, st: { heading: p.h } }, p.x, p.y));
    if (sat(o.poly, q.poly, [o.f, o.r, q.f, q.r])) return true; }
  return false;
}
const gateWayClear = (W, B, V, E) => { let S = null;   // nothing standing on its way (D3171: the way walked once)
  return !W.veh.some((U) => U !== V && U.st.v < 0.01 && !apart(V, U) && gateSwept(B, V, E, E.s, U, S || (S = gateSweep(B, V, E, E.s)))); };
const gateCorridor = (W, B, vt) => gateWayClear(W, B, { t: VT[vt], st: { x: B.gx, y: B.gy } }, gateWay(B, 'out'));   // the way out of the door free of standing cars
const gateFree = (W, B, V, lead) => !B.occ && W.cycle >= B.retry && gateEmpty(W, B) && gateWayClear(W, B, V, { ...gateWay(B, 'in'), lead });   // may turn in
function gateHits(W, V, p) {   // something in front: its outline moved on to p meets a vehicle, a person or a standing cone ahead of it
  const o = obb({ t: V.t, st: { heading: p.h } }, p.x, p.y), f = o.f, st = V.st, ahead = (x, y) => (x - st.x) * f[0] + (y - st.y) * f[1] > 0;
  const inO = (x, y, m) => { const rx = x - o.x, ry = y - o.y; return Math.abs(rx * f[0] + ry * f[1]) < o.hl + m && Math.abs(rx * o.r[0] + ry * o.r[1]) < o.hw + m; };
  return W.veh.some((U) => { if (U === V || apart(V, U) || Math.hypot(U.st.x - p.x, U.st.y - p.y) > (U.t.L + V.t.L) / 2 + 0.5 || !ahead(U.st.x, U.st.y)) return false;
    const q = obb(U); return !!sat(o.poly, q.poly, [o.f, o.r, q.f, q.r]); })
    || W.peds.some((q) => q.mode !== 'dead' && q.mode !== 'gone' && q.mode !== 'carried' && ahead(q.x, q.y) && inO(q.x, q.y, 0.12))
    || W.players.some((P) => P.foot && !P.foot.roof && !P.dead && ahead(P.foot.x, P.foot.y) && inO(P.foot.x, P.foot.y, 0.12))
    || (W.props || []).some((q) => q.block && !q.down && !q.gone && ahead(q.x, q.y) && inO(q.x, q.y, 0.1));
}
function gateLane(W, B, V, E) {   // the lane it turns onto is free: a car moving in it from 4 b upstream (more for one coming fast) to 1.5 b past the end of
  // the turn; one standing still only where the turn really sweeps (a car parked nose to the wall beside the door holds nothing up)
  const dx = DIRS[B.dir][0];
  let S = null; return !W.veh.some((U) => { if (U === V || apart(V, U)) return false; if (U.st.v < 0.01) return gateSwept(B, V, E, E.s, U, S || (S = gateSweep(B, V, E, E.s)));
    if (Math.abs(U.st.y - B.ly) > 0.7 + U.t.W / 2) return false; const u = (U.st.x - B.gx) * dx, vu = Math.max(0, velOf(U.st)[0] * dx);
    return u > -(GATES.up + vu * GATES.upT) - U.t.L / 2 && u < (B.R || GATES.R) + GATES.past + U.t.L / 2; });
}
function gateUnit(B, vt) {   // a unit parked in the bay, facing out, still
  const T = VT[vt], h = gateHead(B, true);
  return { id: vt, t: T, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: B.gx, y: gatePark(B, T.L), w: 0 }, dmg: 0, state: 'ok', bay: B };
}
const gateWay = (B, way) => ({ B, way, ph: way === 'out' ? 'park' : 'wait', s: 0, lead: 0, commit: way === 'in', waitT: 0 });
function gateBirth(W, B, c) {   // K24 with a door: the unit is born in the bay behind the shut door, which then rolls up
  if (B.occ || B.door.k || W.cycle < B.retry || !gateEmpty(W, B) || !pickEdge(B, c)) return;
  const vt = c.kind === 'pour' ? 'MIX' : B.veh, V = gateUnit(B, vt);
  V.ai = { d: B.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: SVC.cruise, exit: gateWay(B, 'out') }; V.svc = { call: c, base: B, phase: 'out' };
  W.veh.push(V); B.occ = V; c.unit = V; c.edge = pickEdge(B, c) || c.edges[0]; eventNear(W, 'door', B.go, c.x, c.y, FEEDLOK.near.svc);
}
function gateCop(W, B, type, P) {   // D2 through the door: one car at a time; the door busy, or its way out blocked — the rest come the original way (S5)
  if (B.occ || B.door.k || W.cycle < B.retry || !gateEmpty(W, B) || !gateCorridor(W, B, type)) return false;
  const T = gateUnit(B, type), V = addCop(W, T.st.x, T.st.y, T.st.heading, type, 'chase', P.id);
  V.st.v = 0; V.gate = true; V.bay = B; V.ai = { d: B.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: SVC.cruise, exit: gateWay(B, 'out') };
  B.occ = V; event(W, 'door', 'radiowóz wyjeżdża z bramy komisariatu'); return true;
}
function gateHome(W, V, H, target, along) {   // K24 home through the door: it stops where the turn in starts, the door rolls up, it turns in and parks
  const a = along - (H.R || GATES.R);   // (the turn in starts R before the door's middle)
  if (a > 3 || a < -0.05 || !gateFree(W, H, V, Math.max(0, a))) return target;   // the bay busy or its way in blocked: on round the block (overshot too)
  if (a > 0.05) return Math.min(target, Math.max(0.02, a * 0.15));
  V.ai.exit = { ...gateWay(H, 'in'), lead: Math.max(0, a) }; V.bay = H; H.occ = V; return 0;
}
function gateHand(W, V, onLane) {   // the door's part ends: on its lane it is traffic (a police car a chase car); knocked off its way, the normal rejoin
  const ai = V.ai, B = ai.exit.B; if (B.occ === V) B.occ = null;
  if (V.cop) { lockDrop(W, V); V.ai = null; return; }
  ai.exit = null; ai.d = B.dir; ai.turn = null; ai.arc = null; ai.turnFor = null; ai.off = 0;
  if (onLane) { const st = V.st; st.y = B.ly; st.heading = DIRS[B.dir][2]; st.phi = st.heading; st.yaw = 0; } else ai.rejoin = rejoinPlan(V);
}
function gateRecover(W, V) {   // after a knock: in its own bay, doorway or on the pavement right in front of it — it glides back onto the door's line
  // (≤ 0.02 b and 3° a cycle, still while that would run it into another vehicle, in the phase it was in — parked behind a door still going up, it waits
  // for it); anywhere else (the road, across it, round a corner), or still not back after 150 c, the normal rejoin takes it (a police car: the chase)
  const E = V.ai.exit, B = E.B, st = V.st, out = E.way === 'out', h0 = gateHead(B, out), park = gatePark(B, V.t.L), s1 = Math.abs(B.kerb - park);
  const own = Math.abs(st.x - B.gx) < GATES.door / 2 + GATES.apron && (st.y - B.kerb) * B.sy <= 0 && (st.y - B.gy) * B.sy > -B.depth;
  E.slideT = (E.slideT || 0) + 1; if (!own || E.slideT > GATES.slide) { gateHand(W, V, false); return false; }
  const yT = park + B.sy * clamp((st.y - park) * B.sy, 0, s1), dx = B.gx - st.x, dy = yT - st.y, d = Math.hypot(dx, dy), k = d > GATES.glide ? GATES.glide / d : 1;
  const nx = st.x + dx * k, ny = st.y + dy * k, nh = st.heading + clamp(wrap(h0 - st.heading), -3, 3), o = obb({ t: V.t, st: { heading: nh } }, nx, ny);
  const blocked = W.veh.some((U) => { if (U === V || apart(V, U) || Math.hypot(U.st.x - nx, U.st.y - ny) > (U.t.L + V.t.L) / 2 + 0.1) return false;
    const q = obb(U); return !!sat(o.poly, q.poly, [o.f, o.r, q.f, q.r]); });
  if (!blocked) { st.x = nx; st.y = ny; st.heading = nh; } st.phi = st.heading; st.v = 0; st.yaw = 0; st.w = 0;
  if (Math.abs(B.gx - st.x) > 1e-3 || Math.abs(yT - st.y) > 1e-3 || Math.abs(wrap(h0 - st.heading)) > 0.01) return false;
  const dd = clamp((st.y - park) * B.sy, 0, s1); E.s = out ? dd : E.lead + (B.R || GATES.R) * Math.PI / 2 + s1 - dd; E.knocked = false; E.slideT = 0;
  if (out) E.commit = E.s > s1 - V.t.L / 2 - GATES.nose; gatePose(V, gatePath(B, V, E, E.s)); return true;
}
function exitStep(W, V) {   // one cycle of a unit going out through its door or in: placed along its way as on the rails; false: knocked — physics drives it
  const ai = V.ai, E = ai.exit, B = E.B, st = V.st; ai.lostT = 0; ai.waitOn = 'light';   // (waiting at its door is a proper wait, never a jam)
  if (ai.hit > 0) { E.knocked = true; st.v = 0; st.w = 0; return true; }   // knocked: it stands where the shove left it (no car of its own driving it)
  if (E.knocked && !gateRecover(W, V)) return true;
  if (V.cop && V.cop.mode !== 'chase' && E.ph === 'park') E.ph = 'shut';   // called off before the door was up: it stays in
  if (E.ph === 'park' || E.ph === 'wait') { st.v = 0; if (B.door.k >= GATES.open) E.ph = 'go'; return true; }
  if (E.ph === 'parked' || E.ph === 'shut') { st.v = 0; return true; }
  if (E.ph === 'back') { st.v = 0; E.s = Math.max(0, E.s - 0.03); gatePose(V, gatePath(B, V, E, E.s)); if (!E.s) E.ph = 'shut'; return true; }   // gave up: back in
  const len = gateLen(B, V, E), out = E.way === 'out', hold = out ? gateS1(B, V) - V.t.L / 2 - GATES.nose : 0;   // hold: the nose 0.05 b short of the kerb
  const free = E.commit || (E.s >= hold - 0.3 && gateLane(W, B, V, E));   // its lane is free (looked at until its nose is in it)
  const tv = gateHits(W, V, gatePath(B, V, E, E.s + GATES.look + st.v)) ? 0 : GATES.v;
  st.v = st.v < tv ? Math.min(tv, st.v + TRAFFIC.accel) : Math.max(tv, st.v - TRAFFIC.decel);
  let s = E.s + st.v; if (!free && s > hold) { s = Math.max(E.s, hold); st.v = 0; } if (s > hold) E.commit = true;
  E.s = Math.min(s, len); gatePose(V, gatePath(B, V, E, E.s)); E.waitT = st.v < 0.005 ? E.waitT + 1 : 0;
  if (E.waitT > GATES.hornAfter && E.waitT % GATES.horn === 0) W.sfx.push({ type: 'horn', x: st.x, y: st.y, npc: true });   // it hoots at what holds it
  if (E.waitT > GATES.giveUp) { if (out && !E.commit) E.ph = 'back'; else if (!out && E.s <= E.lead) { B.retry = W.cycle + GATES.retry; gateHand(W, V, true); }
    else gateHand(W, V, false); return true; }   // (out of the bay already and stuck: the normal rejoin takes it)
  if (E.s >= len) { if (out) gateHand(W, V, true); else { E.ph = 'parked'; st.v = 0; } }
  return true;
}
function stepGates(W) {   // the doors: up while a unit needs one, down 20 c after its doorway is clear (never onto anything); a unit parked behind a shut door is gone
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.bay && !(V.ai && V.ai.exit) && !gateMeets(V, V.bay.F)) V.bay = null; }   // out of its building: the pass ends
  for (let j$0 = 0, A$0 = Object.values(W.bases); j$0 < A$0.length; j$0++) { const B = A$0[j$0]; if (!B.door) continue; const D = B.door;
    const O = B.occ; if (O && O.ai && (O.state === 'wreck' || O.sinkT != null)) { lockDrop(W, O); O.ai = null; O.cop = null; }   // wrecked at its door: no driver —
    // the call opens again (services.js), a tow comes for the wreck (tow.js); the door stays up while it stands in the bay or the doorway
    if (B.occ && (!W.veh.includes(B.occ) || !B.occ.ai || !B.occ.ai.exit)) B.occ = null;   // gone, stolen, wrecked, out on its lane
    const E = B.occ && B.occ.ai.exit, still = E && (E.ph === 'parked' || E.ph === 'shut'), rest = still ? B.occ : null;
    const inBay = W.veh.some((U) => U.bay === B && U !== rest && gateMeets(U, { x0: B.bay.x0, x1: B.bay.x1, y0: Math.min(B.bay.y0, B.gy - 0.12),
      y1: Math.max(B.bay.y1, B.gy + 0.12) }));   // anything else in the bay or its doorway (a stolen unit, a wreck): the door goes up and stays up
    if ((E && !still) || inBay || (D.k && gateDoorway(W, B))) { D.holdT = 0; D.k = Math.min(GATES.open, D.k + 1); } else if (D.k && ++D.holdT > GATES.hold) D.k--;
    D.a = D.k / GATES.open;
    if (still && !D.k) { B.occ.svcHome = true; if (E.ph === 'shut') B.retry = W.cycle + GATES.retry; B.occ = null; } }   // home (or given up) behind the shut door
}
const gateFrame = (B) => Math.ceil(B.door.k * GATES.frames / GATES.open);   // 0 shut … 6 up
function gateHid(W, V) {   // a vehicle in a bay behind a shut door: drawn nowhere (also not through its building when that is see-through, Z118) — never a
  // player's car (the door goes up for it, and the page draws you round your own car)
  if (!W.bases || (W.players && W.players.some((Q) => Q.car === V))) return false; for (const B of Object.values(W.bases)) if (B.door && !B.door.k && V.st.x > B.bay.x0 && V.st.x < B.bay.x1
    && (V.st.y - B.gy) * B.sy < 0 && (V.st.y - B.gy) * B.sy > -B.depth - 0.1) return true;
  return false;
}
function gatePass(W, V) {   // the network guest's prediction (predict.mjs): a car the host has in a bay or its doorway holds that base's pass (nobody
  // else can be there) — so the guest meets the walls round the bay, not the whole block
  if (!GATES.on || !W || !W.bases) return null;
  for (const B of Object.values(W.bases)) if (B.door && gateMeets(V, B.F) && gateMeets(V, { x0: B.bay.x0, x1: B.bay.x1, y0: Math.min(B.bay.y0, B.gy - 0.12),
    y1: Math.max(B.bay.y1, B.gy + 0.12) })) return B;
  return null;
}
function bayHit(V, o) {   // sim.js overlapFixed: a unit with its base's pass meets its building as the three walls round the bay
  let best = null; for (const R of V.bay.walls) { const m = sat(o.poly, rectPoly(R), [[1, 0], [0, 1], o.f, o.r]); if (m && (!best || m.depth > best.depth)) best = m; }
  return best;
}
const onDrive = (W, x, y) => Object.values(W.bases || {}).some((B) => B.door && Math.abs(x - B.gx) < GATES.door / 2 + GATES.apron && (y - B.gy) * B.sy > -0.05
  && (y - B.kerb) * B.sy < 0.05);   // a base's driveway (K31: no cracks there)
function gateAside(W, x, y) {   // K31: a road job in front of a door moves along the pavement until its cones (0.9 b either side) are clear of the doorway
  for (const B of Object.values(W.bases || {})) if (B.door && Math.abs(x - B.gx) < GATES.door / 2 + GATES.aside && (y - B.gy) * B.sy > -0.3 && (y - B.kerb) * B.sy < 0.3)
    return [B.gx + (x < B.gx ? -1 : 1) * (GATES.door / 2 + GATES.aside), y];
  return [x, y];
}
function gateFrames(W) { const f = Object.values(W.bases || {}).filter((B) => B.door).map(gateFrame); return f.some((x) => x) ? f : null; }   // the network frame
function gateFramesSet(W, f) { Object.values(W.bases || {}).filter((B) => B.door).forEach((B, i) => { B.door.k = Math.round(((f && f[i]) || 0) * GATES.open / GATES.frames);
  B.door.a = B.door.k / GATES.open; }); }   // (the guest: none in a frame — every door shut)
// Z117 slice 10 (OWN): the town's bases in buildings, each with a roller door as Z157's — the police station's on its street side (CITYPOLICE:
// near it the chase car comes out of it, D2 as on the estate), the works' depot's three on zak1 (CITYWORKS: its units go out on their rounds,
// one at a time in turn while somebody is within 22 b of it, and drive on as the town's traffic). A door onto a one-way street the wrong way
// for a right turn turns left — its way is the mirror image of a right turn (B.mir); the turn's radius is from the kerb to the lane's middle
// (B.R: 0.75 on a two-way street, as GATES.R). CITYMAP.works off: no bases in the town, nothing here runs (v182).
const DEPOT = { near: LIFE.P.mpo.ring[0], first: 240, every: 900, cruise: 0.12, units: ['GARB', 'SWEEP', 'TOW'], name: 'BAZA MPO',
  go: ['śmieciarka wyjeżdża z bazy MPO', 'zamiatarka rusza z bazy MPO — ulice same się nie zamiotą', 'laweta wyjeżdża z bazy MPO'] };
function cityBase(W, key, o) {   // a base in building o.F, its door's middle at o.gx on its side o.face (N or S), onto the nearest street on that side
  const F = o.F, gx = o.gx, sy = o.face === 'N' ? 1 : -1, gy = sy > 0 ? F.y1 : F.y0;
  const S = CITYRUNS.filter((Q) => Q.hz && gx > Q.a && gx < Q.b && (Q.c - gy) * sy > 0).sort((a, b) => Math.abs(a.c - gy) - Math.abs(b.c - gy))[0]; if (!S) return null;
  const dir = S.o.cls === 'one' ? S.o.dir : RIGHT_OF[o.face], kerb = S.c - sy * S.w / 2, ly = S.c + cityLaneOff(dir, gx, S.c)[1], depth = Math.max(...o.units.map((k) => VT[k].L)) + GATES.slack;
  const x0 = gx - GATES.door / 2, x1 = gx + GATES.door / 2, y0 = sy > 0 ? gy - depth : gy, y1 = y0 + depth;
  const B = { kind: o.kind, name: o.name || '', go: o.go || '', veh: o.veh || o.units[0], dir, face: o.face, gx, gy, lx: gx, ly, F, sy, depth, kerb, R: Math.abs(kerb - ly),
    bay: { x0, x1, y0, y1 }, door: { k: 0, a: 0, holdT: 0 }, occ: null, retry: 0, openT: 0, lastOut: -999, unit: null,
    walls: [{ x0: F.x0, x1: x0, y0: F.y0, y1: F.y1 }, { x0: x1, x1: F.x1, y0: F.y0, y1: F.y1 }, sy > 0 ? { x0, x1, y0: F.y0, y1: y0 } : { x0, x1, y0: y1, y1: F.y1 }] };
  if (dir !== RIGHT_OF[o.face]) B.mir = { ...B, dir: BACK[dir] };   // left onto a one-way street: the mirror image of the right turn
  W.bases[key] = B; return B;
}
function cityBases(W) {   // newCityWorld: the police station's door (1.4 b in from its far corner, off the people's door) and the depot's three
  if (!MAPCAP.city || !CITY.works) return; W.bases = {}; W.depot = { t: DEPOT.first, k: 0 }; const PS = CITYPOLICE;
  if (PS && (PS.side === 'S' || PS.side === 'N')) cityBase(W, 'police', { kind: 'police', F: PS.F, gx: PS.F.x1 - 1.4, face: PS.side, units: GATES.units.police });
  const Y = CITYWORKS && CITYWORKS.yards.find((q) => q.kind === 'depot'), G = Y && Y.parts.find((P) => P.depot);
  if (G) DEPOT.units.forEach((u, k) => cityBase(W, 'depot' + k, { kind: 'depot', F: G, gx: G.x0 + 3 + 4 * k, face: 'S', units: DEPOT.units, veh: u,
    name: k === 1 ? DEPOT.name : '', go: DEPOT.go[k] }));
}
function cityCopDoor(W, me, type, P) {   // police.js spawnCop in the town: near the station the chase car comes out of its door (busy: the usual way)
  const B = W.bases && W.bases.police; if (!B || !B.door || Math.hypot(me.x - B.gx, me.y - B.gy) > SVC.copGate) return false;
  return gateCop(W, B, type, P);
}
function stepTownGates(W) {   // sim.js, the town: the doors; a unit that gave up behind its shut door is gone; the depot's next unit when it is due
  stepGates(W);
  if (W.veh.some((V) => V.svcHome)) vehRemove(W, W.veh.filter((V) => V.svcHome), 'home');
  const D = W.depot, B0 = D && W.bases['depot' + D.k]; if (!B0 || W.cycle < D.t) return;
  if (!W.players.some((P) => { const q = posOf(W, P); return Math.hypot(q.x - B0.gx, q.y - B0.gy) < DEPOT.near; })) return;
  const n = DEPOT.units.length, free = (B) => B && !B.occ && !B.door.k && W.cycle >= B.retry && gateEmpty(W, B) && gateCorridor(W, B, B.veh);
  let j = 0; while (j < n && !free(W.bases['depot' + ((D.k + j) % n)])) j++;   // (the verifier: a car parked at one door no longer stops the
  if (j === n) return; D.k = (D.k + j) % n; const B = W.bases['depot' + D.k];   // whole depot — the next free door in turn goes)
  const V = gateUnit(B, B.veh); V.uid = W.nextUid++; V.depot = 'depot' + D.k;
  V.ai = { lane: 0, d: B.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: DEPOT.cruise, exit: gateWay(B, 'out') };
  W.veh.push(V); B.occ = V; D.t = W.cycle + DEPOT.every; D.k = (D.k + 1) % DEPOT.units.length; event(W, 'door', B.go);
}
