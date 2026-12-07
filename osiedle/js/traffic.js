// furki sandbox — traffic. Cars with drivers run ON RAILS while undisturbed: the centre line of their right-hand lane and a quarter
// circle through each junction (the demo's map encodes one-way lanes and straight / one-turn junctions the same way). Buses take
// wider arcs (their turning circle is ~2.5 b, H9E). When something hits a car it falls back to physics; once it stops near a lane
// it snaps back onto the rails. S2 (OBS-mod): cars keep within 0.005 b of the lane centre, no lane changes, no overtaking.
const TRAFFIC = { count: 20, cruise: [0.125, 0.178], approach: 0.1, accel: 0.012, decel: 0.03, gap: 0.48, box: 2.1, shares: [0.5, 0.25, 0.25],
  light: { green: 96, amber: 40, red: 176, flash: 40 }, startLag: 29, spawnMin: 11, despawn: 19, carjack: 51, blockWait: Infinity, stuckOut: 300, models: ['B', 'C', 'D', 'B', 'C', 'BUS', 'POLICE'],   // S5: a police car drives in traffic at level 0 and ignores you
    // S2
  radius: { car: { right: 0.75, left: 1.5 }, bus: { right: 1.5, left: 2.25 } }, provisional: true };
const VROADS = CITY ? CITYNET.xs : Array.from({ length: NX + 1 }, (_, i) => i * PX + ROAD / 2), HROADS = CITY ? CITYNET.ys : Array.from({ length: NY + 1 }, (_, j) => j * PY + ROAD / 2);
const HDRIVE = CITY ? HROADS : HROADS.filter((_, j) => j !== RIVER.row);   // M1: horizontal roads you can drive along (the river took one)
const DIRS = { N: [0, 1, 0], S: [0, -1, 180], E: [1, 0, 90], W: [-1, 0, 270] };
const BACK = { N: 'S', S: 'N', E: 'W', W: 'E' };
const RIGHT_OF = { N: 'E', E: 'S', S: 'W', W: 'N' }, LEFT_OF = { N: 'W', W: 'S', S: 'E', E: 'N' };
const LANE2 = { N: [0.75, 0], S: [-0.75, 0], E: [0, -0.75], W: [0, 0.75] };   // right-hand traffic
const laneOff = (d, x, y, lane) => (CITY && x != null ? cityLaneOff(d, x, y, lane) : LANE2[d]);   // Z127: in the town by the street's class and the car's lane
const nearest = (arr, v) => arr.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

const inPath = (U, px, py) => {   // a probe point on a turning car's path is blocked by U; a car pulled over to the kerb (K8/K9 yield, bus bay, ice-cream van) is passed like on the straight (lateral < 0.5)
  if (!(U.ai && (U.ai.off || 0) < -0.4)) return Math.hypot(U.st.x - px, U.st.y - py) < U.t.L / 2 + 0.3;
  const a = U.st.heading * D2R, rx = px - U.st.x, ry = py - U.st.y; return Math.abs(rx * Math.sin(a) + ry * Math.cos(a)) < U.t.L / 2 + 0.3 && Math.abs(rx * Math.cos(a) - ry * Math.sin(a)) < 0.5; };
function kerbTaken(W, V) {   // someone already stands in the kerb strip alongside (pulled over, parked): don't pull in on top of them
  const st = V.st, [dx, dy] = DIRS[V.ai.d], [lox, loy] = laneOff(V.ai.d, st.x, st.y, V.ai.lane), lane = dx ? nearest(HDRIVE, st.y) + loy : nearest(VROADS, st.x) + lox;
  const k = Math.sign(dx ? loy : lox) || 1;
  return W.veh.some((U) => { if (U === V) return false; const side = ((dx ? U.st.y : U.st.x) - lane) * k; return side > 0.2 && side < 1.0 && Math.abs(dx ? U.st.x - st.x : U.st.y - st.y) < (U.t.L + V.t.L) / 2 + 0.1; });
}
function mergeBlocker(W, V) {   // a vehicle in this car's own lane, alongside it (it is pulled over to the kerb and wants back)
  const st = V.st, [dx, dy] = DIRS[V.ai.d], [lox, loy] = laneOff(V.ai.d, st.x, st.y, V.ai.lane), lane = dx ? nearest(HDRIVE, st.y) + loy : nearest(VROADS, st.x) + lox;
  return W.veh.find((U) => U !== V && Math.abs(dx ? U.st.y - lane : U.st.x - lane) < U.t.L / 2 + V.t.W / 2 && Math.abs(dx ? U.st.x - st.x : U.st.y - st.y) < (U.t.L + V.t.L) / 2 + 0.15);
}
if (CITY && CITY.lights) Object.assign(TRAFFIC.light, CITY.lights);   // Z3: a board's own light timing (red = the other way's green + amber + flash)
function lightPhase(W, jx, jy) {   // S2: green 96, amber 40, red 176, flashing amber 40 before green (352 c); E–W is half a period later
  if (CITY && typeof CITYL0 !== 'undefined' && CITYL0) { jx = CITYL0[0][jx]; jy = CITYL0[1][jy]; }   // Z190 slice 3: the town's lines numbered as before the grid broke (world_city.js)
  const L = TRAFFIC.light, period = L.green + L.amber + L.red + L.flash, off = (jx * 37 + jy * 61) % period;
  const one = (t) => { t = ((t % period) + period) % period; return t < L.green ? 'g' : t < L.green + L.amber ? 'a' : t < L.green + L.amber + L.red ? 'r' : 'f'; };
  const t = W.cycle + off; return { ns: one(t), ew: one(t + period / 2), nsT: ((t % period) + period) % period, ewT: (((t + period / 2) % period) + period) % period };
}
// Z190 slice 3 (STOPLINE, OWN): in the town a car stops before the crossing street's kerb, not 2.1 b from its middle line — at the ring (6 b) its
// nose stood in the ring's outer lane: on zak1 at the ring's west side every right-turner up the ring waited behind a car waiting for its light
// (traffic_regress: the queues of the south-west corner). On by default in the town; ?stopline=0, FURKI_STOPLINE = false (build_core.sh STOPLINE=0)
const STOPLINE = { on: !!CITY && (typeof FURKI_STOPLINE !== 'undefined' ? !!FURKI_STOPLINE : CITYSW('stopline', true)), at: new Map() };
// Z228 Z2 (LOCKHOLD, OWN): the Z1 board's left-turn deadlock (traffic_regress seed 24: 16541 c) — a turner reaching its arc took the junction's
// lock whoever held it (the M1 radius drops a lock taken at a far stop line the next step, so the box was often free of locks): two left-turners on
// their arcs met in the middle with straight cars between them, stood for good, and none waited for another (no chain for the v52 breaker). Now a
// turner starts its arc only with the box its own — else it waits at the arc's start for the one who holds it, a chain the breaker resolves (the
// breaker's pick goes). On the maps that ask for it (zatoka), off with ?lockhold=0
const LOCKHOLD = { on: !!(CITY && CITY.lockHold) && CITYSW('lockhold', typeof FURKI_LOCKHOLD !== 'undefined' ? FURKI_LOCKHOLD : true) };   // (build_core.sh LOCKHOLD=0)
const stopBox = (J, d) => Math.max(stopBox0(J, d), (J && J.dg && J.dg.stop[d]) || 0);   // (Z225: before the diagonal avenue's mouth — diag.js)
function stopBox0(J, d) {   // the stop line's distance from the junction's middle for a car driving d: half the crossing street and 0.3 b, at least TRAFFIC.box
  if (!STOPLINE.on || !J || J.dead) return TRAFFIC.box; const k = J.i + ',' + J.j + d; if (STOPLINE.at.has(k)) return STOPLINE.at.get(k);
  const hz = d === 'E' || d === 'W', c = hz ? J.x : J.y, u = hz ? J.y : J.x; let w = 0;
  for (const Q of CITYRUNS) if (Q.hz !== hz && Math.abs(Q.c - c) < 0.01 && u >= Q.a - 0.01 && u <= Q.b + 0.01) w = Math.max(w, Q.w);
  const b = Math.max(TRAFFIC.box, w / 2 + 0.3); STOPLINE.at.set(k, b); return b; }
function junctionAhead(x, y, d) {
  if (CITY) return cityJunctionAhead(x, y, d);   // v65: the town's net (world_city.js)
  const [dx, dy] = DIRS[d];
  // Z107: under the viaduct no junction
  if (dx) { const yc = nearest(HDRIVE, y), xs = VROADS.filter((v, i) => (v - x) * dx > -0.01 && !(i === VIA.i && HROADS.indexOf(yc) === VIA.j)); if (!xs.length) return null;
    const xj = dx > 0 ? Math.min(...xs) : Math.max(...xs); return { x: xj, y: yc, i: VROADS.indexOf(xj), j: HROADS.indexOf(yc) }; }
  const xc = nearest(VROADS, x), i = VROADS.indexOf(xc), bridge = RIVER.bridges.includes(i);
  const nodes = HROADS.map((v, j) => (i === VIA.i && j === VIA.j ? null : j !== RIVER.row ? { y: v, j } : bridge ? null : { y: dy > 0 ? RIVER.y0 - RIVER.turn : RIVER.y1 + RIVER.turn,
    j: dy > 0 ? 'ds' : 'dn', dead: true }))
    .filter((n) => n && (n.y - y) * dy > -0.01);   // M1: on a bridge street the river row is no junction; elsewhere the street ends in a turning point at the quay
  if (!bridge && dy) { const yd = dy > 0 ? RIVER.y0 - RIVER.turn : RIVER.y1 + RIVER.turn; if (dy > 0 ? y > yd - 0.01 && y < RIVER.y0 : y < yd + 0.01 && y > RIVER.y1) return { x: xc, y, i, j: dy > 0 ? 'ds' : 'dn', dead: true, back: BACK[d] }; }   // past the turning point by the quay (a rejoin put it there): turn round here, not on over the river (a bus sank, K14)
  if (!nodes.length) return null; const n = nodes.reduce((a, b) => ((b.y - a.y) * dy < 0 ? b : a));
  return n.dead ? { x: xc, y: n.y, i, j: n.j, dead: true, back: BACK[d] } : { x: xc, y: n.y, i, j: n.j };
}
const intoStub = CITY ? cityIntoStub :
  (J, nd) => !J.dead && !RIVER.bridges.includes(J.i) && ((nd === 'N' && J.j === RIVER.row - 1) || (nd === 'S' && J.j === RIVER.row + 1));   // M1: a street ending at the quay
const exitOK = CITY ? cityExitOK :
  (J, nd) => { if (J.dead) return nd === J.back; const [dx, dy] = DIRS[nd]; return dx ? (J.i + dx >= 0 && J.i + dx <= NX) : (J.j + dy >= 0 && J.j + dy <= NY); };   // a road leaves J that way
const exitFree = (W, V, J, e, len) => !exitBlocker(W, V, J, e, len);
function exitBlocker(W, V, J, e, len = J.dead ? 0.9 : TRAFFIC.box + (V ? V.t.L : 1) + TRAFFIC.gap - 0.5) {   /* room beyond the box for the whole car (was 2.6: a car entering behind a short queue stuck in the box and held the crossing traffic) */   // the car standing IN the exit lane within 2.6 b of the junction (M1: at a dead end only the bit right after the U-turn)
  if (J.dg && arguments.length < 5) len += J.dg.m[e] || 0;   // (Z225: past the diagonal avenue's mouth — diag.js)
  const [edx, edy] = DIRS[e], [eox, eoy] = laneOff(e, J.x + edx * 3, J.y + edy * 3, V && V.ai ? V.ai.lane : 0), x0 = J.x + eox, y0 = J.y + eoy;
  // (v63: a queue slowing down ahead is no room — at 0.05 a car rolled in behind it and stood in the box, holding the crossing traffic two light cycles)
  const slow = V && V.ai && (V.ai.exitT || 0) > 200 ? 0.05 : 0.1;   // after 200 c of waiting it squeezes in behind a moving queue (else it starved)
  // (v63: a moving car that already brakes for something — its waitOn — is no room either: one turned in behind it and stood in the box)
  return W.veh.find((U) => { if (U === V || (U.st.v >= slow && !(U.ai && U.ai.waitOn)) || (U.ai && (U.ai.off || 0) <= -0.4)) return false; const rx = U.st.x - x0, ry = U.st.y - y0,
    along = rx * edx + ry * edy,
    lat = Math.abs(rx * edy - ry * edx);
    return along > 0 && along < len + U.t.L / 2 && lat < 0.45 + U.t.W / 2; }) || null;   // lat widened by the half-width: a car standing askew across the lane counts; a car pulled over to the kerb does not (it waited for the fire engine, the engine waited for its exit)
}
function chooseTurn(W, J, d, V) {   // M2: the way the trip's route goes; without a route straight / left / right by the shares, only into roads that exist
  if (J.dead) return J.back;   // M1: the only way out of a dead end is back
  if (J.dg && V) { const g = diagPick(W, J, d, V); if (g) return g; }   // Z225: onto the diagonal avenue (diag_traffic.js)
  if (V) { const r = routeTurn(W, V, J); if (r && exitOK(J, r)) return r; }
  const shut = (nd) => !!(ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, nd) > 0), open = (q) => exitOK(J, q) && !intoStub(J, q) && !shut(q);   // K32: nor into closed works
  const ok = (nd) => exitOK(J, nd) && ((!intoStub(J, nd) && !shut(nd)) || ![d, LEFT_OF[d], RIGHT_OF[d]].some(open));   // M1: no aimless drive into a dead end
  const opts = [[d, TRAFFIC.shares[0]], [LEFT_OF[d], TRAFFIC.shares[1]], [RIGHT_OF[d], TRAFFIC.shares[2]]].filter(([nd]) => ok(nd));
  let u = W.R() * opts.reduce((s, o) => s + o[1], 0); for (const [nd, w] of opts) { if ((u -= w) <= 0) return nd; } return opts[0][0];
}
function planTurn(J, d, e, bus, lane) {   // quarter circle from lane d to lane e: start S (R before the exit lane line), centre C, end E (Z225: on a curve in its lane)
  if (DGDIR[d] || DGDIR[e]) return diagTurn(J, d, e, bus, lane);   // Z225: onto or off the diagonal avenue, an arc of its angle (diag_traffic.js)
  if (e === BACK[d]) {   // M1: U-turn at a dead end, a half circle round the road axis (left, anticlockwise like a left turn)
    const C = [J.x, J.y], [lox, loy] = laneOff(d, J.x, J.y, 0), [eox, eoy] = laneOff(e, J.x, J.y, 0), S = [C[0] + lox, C[1] + loy], E = [C[0] + eox, C[1] + eoy];
    return { S, C, E, R: 0.75, a0: Math.atan2(S[0] - C[0], S[1] - C[1]), sweep: -Math.PI, cw: false };
  }
  const [dx, dy] = DIRS[d], [ex, ey] = DIRS[e], right = e === RIGHT_OF[d];
  const li = J.bend && lane != null ? lane : right ? 9 : 0;   // Z127: right turns kerbside (Z225: round a curve in its lane)
  const [lox, loy] = laneOff(d, J.x - dx * 3, J.y - dy * 3, li), [eox, eoy] = laneOff(e, J.x + ex * 3, J.y + ey * 3, li);
  const K = dx ? [J.x + eox, J.y + loy] : [J.x + lox, J.y + eoy];   // where the two lane lines cross
  const B = J.bend, R = B ? (B.cx - K[0]) * ex + (B.cy - K[1]) * ey   // Z225: a curve — the lane's own arc round the curve's centre (curves.js)
    : Math.max(TRAFFIC.radius[bus ? 'bus' : 'car'][right ? 'right' : 'left'], (K[0] - J.x) * dx + (K[1] - J.y) * dy + 0.05);   // Z226: a left turn into an avenue's
  // far carriageway (past its median) starts before the junction's middle, a wider arc — past the middle the junction ahead was the next one and the
  // car went straight on (no left turn from the market's one-way streets onto the avenue); elsewhere every lane line crosses before 1.5 b
  const S = [K[0] - dx * R, K[1] - dy * R], C = [S[0] + ex * R, S[1] + ey * R], E = [K[0] + ex * R, K[1] + ey * R];
  const a0 = Math.atan2(S[0] - C[0], S[1] - C[1]), a1 = Math.atan2(E[0] - C[0], E[1] - C[1]);
  return B ? { S, C, E, R, a0, sweep: wrap((a1 - a0) / D2R) * D2R, cw: right, bend: B.k } : { S, C, E, R, a0, sweep: wrap((a1 - a0) / D2R) * D2R, cw: right };
}
// Z162 review (OWN): what the simulation counts as 'in view' is each viewer's real drawn frame — a half of the split screen (P.split, set by the
// page for its two players) is 8.85·h tall, not 4.45·h — and a vehicle counts as seen while any part of its body (half its length and width
// across the heading) is in the widest drawn frame (model.js viewH, VIEWF.max). on: false — v171's boxes (the trace's cause check)
const SEEN = { on: true };
const viewTall = (P) => (SEEN.on && P && P.split ? 8.85 : 4.45);   // a frame's height per unit h
const bodyHalf = (V) => { const a = V.st.heading * D2R, s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)), l = V.t.L / 2, w = V.t.W / 2; return [s * l + c * w, c * l + s * w]; };
const bodySeen = (Q, V, cx, cy, v) => { const [bx, by] = bodyHalf(V); return Math.abs(V.st.x - cx) < 5.9 * v / 2 + bx && Math.abs(V.st.y - cy) < viewTall(Q) * v / 2 + by; };
function lockOK(W, J, V) {   // vehicles going straight on one axis may share a junction; a turning vehicle needs it alone
  const L = (W.locks || {})[J.i + ',' + J.j];
  if (L) for (const H of L.holders) if (!H.ai || !H.ai.lock || H.ai.lock.key !== J.i + ',' + J.j || !W.veh.includes(H)) L.holders.delete(H);   // no ghosts
  if (DLK.on && DLK.at.has(J.i + ',' + J.j)) return dlkOK(W, J, V); if (!L || !L.holders.size || L.holders.has(V)) return true;   // (Z5: diag_lock.js)
  const turning = V.ai.turn && V.ai.turn !== V.ai.d, axis = V.ai.d === 'N' || V.ai.d === 'S' ? 'ns' : 'ew';
  return !turning && !L.turning && L.axis === axis;
}
function lockTake(W, J, V) {
  if (V.ai.lock && V.ai.lock.key !== J.i + ',' + J.j) lockDrop(W, V);   // the old junction's lock first (left behind it became a ghost holder)
  W.locks = W.locks || {}; const key = J.i + ',' + J.j, L = W.locks[key] || (W.locks[key] = { holders: new Set(), axis: null, turning: false });
  if (!L.holders.size) { L.axis = V.ai.d === 'N' || V.ai.d === 'S' ? 'ns' : 'ew'; L.turning = false; }
  L.holders.add(V); if (V.ai.turn && V.ai.turn !== V.ai.d) L.turning = true;
  V.ai.lock = MEDIANS ? { key, x: J.x, y: J.y, m: medMin('N', J.x, J.y) + medMin('E', J.x, J.y) } : { key, x: J.x, y: J.y };   // (Z226 m: the box wider by its median)
  if (J.dg) { V.ai.lock.m = (V.ai.lock.m || 0) + (J.dg.m[V.ai.turn || V.ai.d] || 0); dlkTake(J, V); }   // (Z225: and past the diagonal avenue's mouth — diag.js; Z5: diag_lock.js)
}
function lockDrop(W, V) { if (!V.ai || !V.ai.lock) return; const L = W.locks && W.locks[V.ai.lock.key]; if (L) L.holders.delete(V); V.ai.lock = null; }
function targetSpeed(W, V, J) {   // lights, the junction lock, the exit, anything ahead in the path
  const ai = V.ai, st = V.st, bus = !!V.t.bus;
  let target = (bus ? 0.8 : 1) * (ai.cruise || 0.151); ai.waitOn = null;   // M3: what this car waits for (a car, 'light', 'gate', 'ped', 'player')
  if (CITY) target *= gawkSlow(W, V) * (V.state === 'smoke' ? GAWK.smoke : 1);   // AI-T4 (witness.js): slow past a wreck or a fire, slow when smoking
  if (J && J.bend && !ai.arc) target = Math.min(target, bendIn(J.bend, st, ai.d, ai.turn && ai.turn !== ai.d ? planTurn(J, ai.d, ai.turn, bus, ai.lane).R : J.bend.r));   // Z225:
  // slowing for a curve ahead to its lane's speed, no lights nor lock there (curves.js)
  else if (ai.arc && (ai.arc.bend || ai.arc.jb)) target = Math.min(target, bendV(ai.arc.R));   // (Z5: a joint's arc too — diag_traffic.js)
  if (J && !ai.arc && !J.bend) {
    const dj = Math.hypot(J.x - st.x, J.y - st.y), stopAt = stopBox(J, ai.d) + V.t.L / 2;   // (stopBox: STOPLINE)
    if (dj < 3.5) target = Math.min(target, TRAFFIC.approach * (bus ? 0.8 : 1));
    if (dj > stopAt - 0.15 && dj < stopAt + 0.25 + st.v * st.v / (2 * TRAFFIC.decel) + st.v) {
      const ph = J.dead || J.nolight ? { ns: 'g', ew: 'g', nsT: 0, ewT: 0 } : lightPhase(W, J.i, J.j),   // (v65: a town corner has no lights)
        mine = ai.d === 'N' || ai.d === 'S' ? ph.ns : ph.ew;   // M1: no lights at a dead end
      const inBox = !lockOK(W, J, V);
      const shutX = (nd) => !!(ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, nd) > 0);   // K32/K33: a shut road counts as a blocked exit
      let exitBlocked = !exitFree(W, V, J, ai.turn || ai.d) || shutX(ai.turn || ai.d); ai.exitT = exitBlocked ? (ai.exitT || 0) + 1 : 0;   // (v63: how long it waits for room)
      if (!exitBlocked) ai.exitWait = 0;
      if (exitBlocked && !(V.svc && !shutX(ai.turn || ai.d) && (ai.exitWait = (ai.exitWait || 0) + 1) < SVC.exitWait)) {   // Z29: the exit lane is blocked (e.g. the player's car): take another free way out while still before the turn (K24: a unit on a call waits for its own exit first — a queue clears, a detour round the block costs ~1500 c)
        const alt = [ai.d, LEFT_OF[ai.d], RIGHT_OF[ai.d]].filter((nd) => nd !== (ai.turn || ai.d) && exitOK(J, nd) && !intoStub(J, nd) && !shutX(nd) && exitFree(W, V, J, nd)
          && (nd === ai.d || (() => { const pl = planTurn(J, ai.d, nd, bus), [dx, dy] = DIRS[ai.d]; return (pl.S[0] - st.x) * dx + (pl.S[1] - st.y) * dy > 0.05; })()));
        if (alt.length) { ai.turn = alt[Math.floor(W.R() * alt.length)]; exitBlocked = false; } }
      const t = ai.d === 'N' || ai.d === 'S' ? ph.nsT : ph.ewT, L = TRAFFIC.light;
      let go = mine === 'g' || (mine === 'f' && t >= L.green + L.amber + L.red + L.flash - 5)   // the first car leaves 5 c before green;
        || (mine === 'a' && amberGo(ai, t));   // AI-T2: a taxi driver or a Seba goes on an early amber, a retiree never
      if (go && mine === 'g' && amberSafe(ai, t)) { const vc = amberSafeV(dj - stopAt); if (vc < AMBERSAFE.min) go = false; else target = Math.min(target, vc); }   // (drvmind.js)
      const drop = J.dg ? stopBox(J, ai.d) : TRAFFIC.box;   // (Z225: before the diagonal avenue's mouth, its stop line)
      if (!go && ai.lock) { if (dj - V.t.L / 2 > drop - 0.05) lockDrop(W, V); else go = true; }   // stopping before the box gives the lock back; inside it, drive on
      // v57: on a call, through red
      if (!go && V.svc && V.svc.phase === 'out' && ['med', 'fire'].includes(V.svc.call.kind) && lockOK(W, J, V) === true) { go = true; target = Math.min(target, 0.08); }
      // (slowly, only with the junction box free) — an engine on a call waited 195 c at a red light, K25 put out late
      if (!go || inBox || exitBlocked) { target = 0;
        ai.waitOn = inBox ? [...((W.locks || {})[J.i + ',' + J.j] || { holders: [] }).holders].find((H) => H !== V) || 'box' : !go ? 'light' : exitBlocker(W, V, J, ai.turn || ai.d) || 'exit'; }
      // (v60: the box holder first, even at red — a gridlock between two junctions read as 'light', reset its jam count on every red and stood for good)   // 'box' / 'exit' when no culprit is found
      // (was 'light': it hid jams)
      else if (!ai.lock) lockTake(W, J, V);
    }
  }
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)];   // AI-T1 (D103): IDM in the town between junctions only — near one (3.5 b) the old stops
  ai.idm = IDM.on && CITY && !ai.arc && !ai.lock && !(J && Math.hypot(J.x - st.x, J.y - st.y) < (J.bend ? J.bend.r + 6 : 3.5) + V.t.L / 2);   // (Z225: braking for a curve)
  const look = TRAFFIC.gap + V.t.L / 2 + st.v * st.v / (2 * TRAFFIC.decel) + 0.4;
  if (ai.arc) {   // on an arc the path curves: probe points along the rest of the arc and the exit lane, not the straight heading
    const A = ai.arc, sg = Math.sign(A.sweep), [ex, ey] = DIRS[ai.turn || ai.d];
    for (let k = 1; k <= 8; k++) { const sd = k * 0.35; if (sd > look) break; let px, py; const left = Math.abs(A.sweep) - Math.abs(ai.ang - A.a0);
      if (sd / A.R <= left) { const ang = ai.ang + sg * sd / A.R; px = A.C[0] + Math.sin(ang) * A.R; py = A.C[1] + Math.cos(ang) * A.R; } else { const rest = sd - left * A.R; px = A.E[0] + ex * rest; py = A.E[1] + ey * rest; }
      const same = (U) => (A.bend && U.ai.arc.bend === A.bend) || (A.jb && U.ai.arc.jb === A.jb) || (DLK.on && dlkSameArc(A, U.ai.arc));   // (Z5: a joint's arc
      // as a curve's; the arc of the car ahead on one turn at a junction shared by the ways through it, diag_lock.js)
      const hitU = W.veh.find((U) => U !== V && !(U.ai && U.ai.arc && !same(U)) && inPath(U, px, py) && !apart(V, U) && !atWater(U));   // (Z225: on a
      if (hitU) { target = 0; ai.waitOn = hitU; break; }   // curve the car ahead on it too)
      if (sd < V.t.L / 2 + 0.6 && W.peds.some((p) => p.mode !== 'dead' && !atWater(p) && Math.hypot(p.x - px, p.y - py) < V.t.W / 2 + 0.1)) { target = 0; ai.waitOn = 'ped'; break; } }   // v52
  } else for (const U of W.veh) { if (U === V) continue; const rx = U.st.x - st.x, ry = U.st.y - st.y, ahead = rx * f[0] + ry * f[1], side = Math.abs(rx * f[1] - ry * f[0]);
    // M5 variant: a separate turning lane past the bridge queue   // (Z107: one on the viaduct, one under it)
    if (ahead > 0 && ahead < look + U.t.L / 2 && side < 0.5 && !apart(V, U) && !atWater(U)) {   // (Z117 port: a boat at the water's level never in the way)
      if (TRIPS.turnLane && U.ai && U.ai.gateWait && J && !J.dead && ai.turn && ai.turn !== ai.d && Math.hypot(J.x - st.x,
      J.y - st.y) < 6) { ai.bypass = 12; continue; }
      if (!ai.idm) target = 0; if ((!U.ai || passWreck(V, U)) && U.st.v < 0.01) ai.blocker = U; ai.waitOn = U; } }   // (AI-T1: in the town between junctions a leader — idm.js)
  ai.lead = ai.idm ? idmLead(W, V, f) : null;   // AI-T1 (D103): the car ahead in its lane, from the step's snapshot
  const out = KERBARC.on ? kerbOut(V) : 0;   // Z207: pulling out from the kerb it steers away from people standing at the kerb before it
  for (const p of W.peds) { if (p.mode === 'dead' || atWater(p) || (ai.bayIn && p.mode === 'busWait')) continue;   // Z57: the bus rolls in beside the people waiting
    // for it (Z117 port: a swimmer is at the water's level — under a deck too)
    if (CITY && apartAt(V, p.x, p.y, 0)) continue;   // v116: people under a flyover's deck are not in the way of a car on it
    const rx = p.x - st.x, ry = p.y - st.y, ahead = rx * f[0] + ry * f[1];
    if (out && (rx * f[1] - ry * f[0]) * out > V.t.W / 2 - KERBARC.side) continue;   // (on its kerb side: it moves away from them)
    if (ahead > V.t.L / 2 - 0.05 && ahead < V.t.L / 2 + 0.5 + st.v * 4 && Math.abs(rx * f[1] - ry * f[0]) < 0.4) { target = 0; ai.waitOn = 'ped'; } }   // only in front of the nose
  for (const q of W.props || []) { if (!q.block || q.down || q.gone) continue; const rx = q.x - st.x, ry = q.y - st.y, ahead = rx * f[0] + ry * f[1];   // K32: a standing cone is a stop
    if (ahead > V.t.L / 2 - 0.05 && ahead < V.t.L / 2 + 0.5 + st.v * 4 && Math.abs(rx * f[1] - ry * f[0]) < 0.45) { target = 0; ai.waitOn = 'cone'; } }
  { const g = gateAhead(W, V); if (g != null && g > 0 && g < V.t.L / 2 + 0.3 + st.v * st.v / (2 * TRAFFIC.decel) + st.v) { target = 0; ai.waitOn = 'gate'; } }   // M3: gates of the drawbridge
  for (const P of W.players) { const F = P.foot; if (!F || atWater(F) || (CITY && (apartAt(V, F.x, F.y, F.lay) || railUp(F)))) continue;   // Z125 / AI-B1: every player on foot;
    const rx = F.x - st.x, ry = F.y - st.y, ahead = rx * f[0] + ry * f[1];   // (v116: not one a level apart, under a flyover's deck or on it; v118: up on the rail)
    if (ahead > 0 && ahead < V.t.L / 2 + 0.7 && Math.abs(rx * f[1] - ry * f[0]) < 0.45) { target = 0; ai.waitOn = 'player'; } }
  return target;
}
function railStep(W, V) {   // one cycle on the rails; returns false when the car is off the rails (physics drives it)
  const ai = V.ai, st = V.st, bus = !!V.t.bus; if (ai.exit) return exitStep(W, V);   // Z157: out through its base's door, or in (gates.js)
  if (ai.hit > 0 || ai.rejoin || ai.lostT) return false;   // a driver who gave up rejoining stays put (off the rails) until recycled out of sight
  if (DGDIR[ai.d] && !ai.arc) return diagStep(W, V);   // Z225: along the diagonal avenue (diag_traffic.js)
  const J = ai.arc ? null : junctionAhead(st.x, st.y, ai.d);
  if (J && ai.turnFor !== J.i + ',' + J.j) { ai.turn = chooseTurn(W, J, ai.d, V); ai.turnFor = J.i + ',' + J.j; }   // one decision per junction
  if (ai.lock && Math.hypot(ai.lock.x - st.x, ai.lock.y - st.y) > Math.min(TRAFFIC.box + V.t.L / 2 + 0.2, ROAD / 2 + V.t.L / 2 + 0.3) + (ai.lock.m || 0)
    && !ai.arc) lockDrop(W, V);   // M1: out of the junction = rear past the kerb line (long buses held it in a short street); Z226: past a median's width more
  let target = targetSpeed(W, V, J); const p = PARAMS[V.t.p], free0 = target;
  if (target === 0 && st.v < 0.01 && queueUturn(W, V)) return true;   // M4: turning round in the bridge queue (the arc runs from the next cycle)
  // v52: a gridlock breaker. When the chain of who-waits-for-whom comes back to this car, everyone in the ring has stood ≥ 120 c and
  // this one 240 c, the car in the ring with the lowest uid goes, slowly — a ring at a junction resolves instead of lasting for ever.
  if (target === 0 && ai.waitOn && ai.waitOn.ai && (ai.stopT || 0) > 240) { const ring = [V]; let U = ai.waitOn;
    while (U && U.ai && !ring.includes(U) && ring.length < 8) { ring.push(U); U = U.ai.waitOn; }
    if (U === V && ring.every((R) => (R.ai.stopT || 0) > 120) && Math.min(...ring.map((R) => R.uid || 0)) === (V.uid || 0)) {
      target = (ai.cruise || 0.151) * 0.5; ai.waitOn = null; W.unjams = (W.unjams || 0) + 1; if (SHOVE.on) ai.unjamC = W.cycle; } }   // (SHOVE: collide.js)
  if (ai.yieldT > 0) { const hold = KERBARC.on && free0 === 0 && (ai.off || 0) > -0.5 && Math.abs(st.v) < 0.005 && (ai.yHold || 0) < KERBARC.hold;   // Z207: boxed in, it
    if (hold) ai.yHold = (ai.yHold || 0) + 1; else ai.yieldT--; if (KERBARC.on && !(ai.yieldT > 0)) ai.yHold = 0;   // pulls over at the first chance (it slid aside)
    target = Math.min(target, ai.off > -0.5 ? 0.04 : 0); }   // K8/K9: pulled over to the kerb, waiting
  if (V.t.bus) { target = busAtStop(W, V, target); if (ai.dwell > 0) ai.waitOn = 'light'; }   // K13: stopping at a bus stop (a proper wait)
  if (V.t.ice) { target = iceAtSpot(W, V, target); if (ai.serveT > 0) ai.waitOn = 'light'; }   // K18: serving ice cream
  if (V.svc) { target = svcAtSpot(W, V, target); if (V.svc.phase === 'work') ai.waitOn = 'light'; }   // K24: a unit on the job (a proper wait)
  if (PASSBY.on && ai.shiftT > 0 && target < KERBARC.crawl && kerbRoom(W, V, J) > KERBARC.room) target = KERBARC.crawl;   // Z207: out round it at a crawl
  if (KERBARC.on && !bus && ai.yieldT > 0 && (ai.off || 0) > -0.5 && target < KERBARC.crawl && (free0 > 0 || kerbRoom(W, V, J) > KERBARC.room) && !kerbTaken(W, V)) {
    target = free0 > 0 ? Math.min(free0, KERBARC.crawl) : KERBARC.crawl; }   // Z207: a unit at its call, the ice-cream van at its spot, a car held up in a queue with room
  // before the next one: on to the kerb at a crawl (they slid there sideways standing still)
  ai.mergeHold = false; if (!(ai.yieldT > 0) && !(ai.bypass > 0) && !ai.bayIn && (ai.off || 0) < -0.05) {   /* (Z57: not while pulling in to its bay) */ const U = mergeBlocker(W, V), [mx, my] = DIRS[ai.d];
    if (U && (U.st.x - st.x) * mx + (U.st.y - st.y) * my < 0) ai.mergeHold = true;   // it is behind: drive on along the kerb, merge when clear (not into its nose)
    else if (U && !(U.ai && U.ai.waitOn === V)) { ai.mergeHold = true; if (U.ai) { target = 0; ai.waitOn = U; } }
    else if (U) { ai.mergeHold = true; ai.kerbT = Math.max(ai.kerbT || 0, 201); } }   // v63 (OWN, chaos s23): the one ahead waits on this one (at the
    // kerb it stands in its turn) — going first means from the kerb, never sideways into its body (two tow trucks merged into each other, 2000 c)   /* the car behind waits for this one (it stands in
    // its path): this one goes first, or both wait for ever */   // a moving one passes; a parked one (no driver) never will: drive on at the kerb past it   // back from the kerb only into a free
    // lane (it swung into a bus alongside, K18 chaos)
  let kerbHeld = false; if (J && ai.turn && ai.turn !== ai.d && Math.abs(ai.off || 0) > 0.06 && !((ai.kerbT || 0) > 200)) {   /* (v52: held at the kerb, it turns from there) */
    const pl = planTurn(J, ai.d, ai.turn, V.t.bus, ai.lane), [tdx, tdy] = DIRS[ai.d], toS = (pl.S[0] - st.x) * tdx + (pl.S[1] - st.y) * tdy;
    if (KERBARC.on) { if (toS < KERBARC.back) target = Math.min(target, KERBARC.crawl); }   // Z207: back to the lane at a crawl before the turn (it stood and slid)
    else if (toS < 0.6) { target = 0; kerbHeld = true; } }
  ai.kerbT = kerbHeld ? (ai.kerbT || 0) + 1 : Math.abs(ai.off || 0) > 0.06 && (ai.kerbT || 0) > 200 ? ai.kerbT : 0;   // v60: its own count — a stopped car cannot
  // edge back to the lane, and stopT reset on every creep (an ice-cream van at the kerb before its turn, a car behind it in the junction: for good)   /* back on the lane line before the turn starts
  // (the arc starts on it: a patrol coming back from the kerb jumped 0.35 b) */
  if (target > 0 && st.v < 0.005) { if (ai.lag == null) ai.lag = ai.first ? 0 : TRAFFIC.startLag; if (ai.lag > 0) { ai.lag--; target = 0; } } else if (st.v >= 0.005) ai.lag = null;   // S2: start-up lag in a queue
  ai.first = !!(J && Math.hypot(J.x - st.x, J.y - st.y) < stopBox(J, ai.d) + V.t.L / 2 + 0.3);
  if (CITY && hornStep(W, V, target)) return true;   // AI-T3 (D106): the horn, the argument, the turn round (drvmind.js)
  st.v = ai.idm && target > 0 && !ai.arc ? idmStep(V, target, Math.min(V.t.van ? VAN.aiAccel : TRAFFIC.accel, p.a))   // AI-T1: the town follows by IDM
    : st.v < target ? Math.min(target, st.v + Math.min(V.t.van ? VAN.aiAccel : TRAFFIC.accel, p.a)) : Math.max(target, st.v - TRAFFIC.decel);   // K20: the van driver pulls away gently
  if (ai.arc) {   // on the arc
    const A = ai.arc; ai.ang += (st.v / A.R) * Math.sign(A.sweep);
    const done = Math.abs(ai.ang - A.a0) >= Math.abs(A.sweep), ang = done ? A.a0 + A.sweep : ai.ang;
    const fade = A.o ? 1 - Math.abs(ang - A.a0) / Math.abs(A.sweep) : 0;   // v58: the start offset, gone by the end of the turn
    st.x = A.C[0] + Math.sin(ang) * A.R + (A.o ? A.o[0] * fade : 0); st.y = A.C[1] + Math.cos(ang) * A.R + (A.o ? A.o[1] * fade : 0);
    st.heading = ang / D2R + (A.sweep > 0 ? 90 : -90); st.phi = st.heading; st.yaw = (st.v / A.R) / D2R * Math.sign(A.sweep);
    if (done) { if (A.sweep === -Math.PI) lockDrop(W, V);   // M1: the U-turn is behind the queue, so its lock goes as soon as the half circle ends
      if (CITY && !A.bend) ai.lane = A.dg ? A.lane || 0 : ai.turn === RIGHT_OF[ai.d] ? 9 : 0;   // Z127: out of a right turn kerbside, of a left one on
      // the inner lane (the last lane: 9 → max; Z225: onto or off the diagonal avenue, the lane its arc was planned to)
      // (Z225: round a curve in its own lane)
      ai.d = ai.turn; ai.turn = null; ai.arc = null; ai.turnFor = null; ai.arcJ = null; ai.off = 0; st.heading = DIRS[ai.d][2]; st.phi = st.heading; st.yaw = 0; }   /* off = 0: the turn ends on the lane line; a pull-over begun before it would jump (K24 chaos) */
    return true;
  }
  // pass a parked or abandoned car blocking the lane: after a wait, slide towards the centre line, pass, slide back
  if (target === 0 && ai.blocker) ai.blockT = (ai.blockT || 0) + 1; else if (target > 0) ai.blockT = 0;
  const blk = ai.blocker; ai.blocker = null;
  const passOK = PASSBY.on && !CITY && blk && blk.state === 'wreck' && passRoom(V, blk, J);   // Z207: round a wreck, with room to get back before the junction
  if (ai.blockT > (passOK ? PASSBY.wait : TRAFFIC.blockWait)) { ai.shiftT = 70; ai.blockT = 0; if (PASSBY.on) ai.passing = blk; }
  if (ai.bypass > 0) ai.bypass--;
  { const tgt = ai.shiftT > 0 ? 0.85 : ai.yieldT > 0 || ai.bypass > 0 || ai.bayIn ? -0.55 : 0; const toKerb = tgt < (ai.off || 0) - 0.01; ai.dOff = 0;
    // Z57: a bus pulling in to its bay moves sideways only while rolling on (≤ 0.7 × speed), never a crab slide; others as before
    ai.stillT = Math.abs(st.v) < 0.005 && !(ai.dwell > 0) && !(ai.yieldT > 0) && !(ai.lag > 0) ? (ai.stillT || 0) + 1 : 0;
    if (!ai.mergeHold && !(toKerb && kerbTaken(W, V))) {   // pull in only where the kerb strip is free
      const side = V.t.bus && ai.bayIn && W.peds.some((p) => p.mode !== 'dead' && p.mode !== 'busWait' && p.mode !== 'board' && p.mode !== 'alight'
        && Math.abs((p.x - st.x) * Math.sin(st.heading * D2R) + (p.y - st.y) * Math.cos(st.heading * D2R)) < V.t.L / 2
        && Math.abs((p.x - st.x) * Math.cos(st.heading * D2R) - (p.y - st.y) * Math.sin(st.heading * D2R)) < V.t.W / 2 + 0.15);   // v52: someone beside it — no sideways step into them
      // (v63, OWN: 0.15, was 0.35 — someone walking along the pavement 0.3 b from the kerb stopped the bus short of its bay)
      const lim = side ? 0 : V.t.bus && ai.bayIn ? Math.min(0.05, Math.max(ai.stillT > 40 ? 0.004 : 0, 0.7 * Math.abs(st.v))) : 0.05;
      ai.dOff = clamp(tgt - (ai.off || 0), -lim, lim);
      if (V.t.bus && ai.bayIn) ai.inBay = true; else if (ai.inBay && (ai.off || 0) > -0.01) ai.inBay = false;   // (only the bay, not a horn / yield)
      if (V.t.bus && ai.inBay) {   // Z93: in and out of the bay along an S — the sideways speed eases in (≤ 0.004 b/c per cycle), stays ≤ 0.4 × the speed and
        // fades as the lane gets near (12% of what is left), so the body turns out and back gradually (out of the bay it went 35° at once)
        // (v60: stopped short of its bay it slides the rest in at 0.02 b/c — after a turn right before the stop it stood 0.48 b out at 30 c)
        const left = tgt - (ai.off || 0), cap = side ? 0 : Math.max(0.02, 0.7 * Math.abs(st.v)), p0 = ai.dOffP || 0;   // (≥ 0.01: it always ends at the kerb — review v55)
        ai.dOff = Math.abs(left) < 0.002 ? left : clamp(clamp(left * 0.2, -cap, cap), p0 - 0.004, p0 + 0.004); ai.dOffP = ai.dOff; }
      if (KERBARC.on && !(V.t.bus && ai.inBay)) { const left = tgt - (ai.off || 0), p0 = ai.dOffP || 0, sv = Math.abs(st.v);   // Z207: never sideways
        const cap = sv * (sv <= KERBARC.crawl + 1e-9 ? KERBARC.kSlow : KERBARC.k);
        const want = lim === 0 ? 0 : Math.abs(left) < 0.002 ? left : clamp(left * 0.2, -lim, lim), r = clamp(want, p0 - KERBARC.ease, p0 + KERBARC.ease);
        ai.dOff = clamp(clamp(r, Math.min(0, left), Math.max(0, left)), -cap, cap); ai.dOffP = ai.dOff; }   // on the spot: it moves over only while rolling, at most k × its speed
      ai.off = (ai.off || 0) + ai.dOff; } else if (KERBARC.on) ai.dOffP = 0; }
  if (ai.shiftT > 0) ai.shiftT--;   // −: towards the kerb (K8/K9)
  if (PASSBY.on && ai.passing) { const U = ai.passing, [px, py] = DIRS[ai.d];   // Z207: out in the middle until its rear is past the wreck's front
    if (W.veh.includes(U) && (U.st.x - st.x) * px + (U.st.y - st.y) * py > -(U.t.L + V.t.L) / 2 - 0.3) ai.shiftT = Math.max(ai.shiftT, 2); else ai.passing = null; }
  const [dx, dy] = DIRS[ai.d], [lox, loy] = laneOff(ai.d, st.x, st.y, ai.lane), mm = MEDIANS ? medMin(ai.d, st.x, st.y) : 0;   // (Z226: mm — never onto a median)
  if (mm && (ai.off || 0) > Math.abs(lox || loy) - mm - V.t.W / 2 - 0.05) ai.off = Math.abs(lox || loy) - mm - V.t.W / 2 - 0.05;
  const ox = lox - Math.sign(lox) * (ai.off || 0), oy = loy - Math.sign(loy) * (ai.off || 0);   // (Z169 fixes: a unit
  // whose ai never had an offset — a tow truck held off the kerb — got NaN here and spread it to every prop and a player: mp5_match crashed)
  if (dx) { st.y = nearest(HDRIVE, st.y) + oy; st.x += dx * st.v; } else { st.x = nearest(VROADS, st.x) + ox; st.y += dy * st.v; }
  { const lat = ai.dOff || 0, lx = dx ? 0 : -Math.sign(lox) * lat, ly = dx ? -Math.sign(loy) * lat : 0, fv = Math.max(Math.abs(st.v), 0.03) * (st.v < 0 ? -1 : 1);
    // Z93: eased   // Z57: the body is drawn turned the way it moves (view only)
    const tmax = KERBARC.on ? KERBARC.tilt : 25;   // (Z207: up to 45° at a crawl)
    const tt = lat && Math.abs(st.v) >= 0.01 ? clamp(wrap(Math.atan2(dx * fv + lx, dy * fv + ly) / D2R - DIRS[ai.d][2]), -tmax, tmax) : 0;
    V.tilt = (V.tilt || 0) + clamp(tt - (V.tilt || 0), -2.5, 2.5); }
  st.heading = DIRS[ai.d][2]; st.phi = st.heading; st.yaw = 0;
  if (J && ai.turn && ai.turn !== ai.d) {
    const plan = planTurn(J, ai.d, ai.turn, bus, ai.lane), along = (plan.S[0] - st.x) * dx + (plan.S[1] - st.y) * dy;
    if (along <= 0 && along > -0.3 && LOCKHOLD.on && !ai.lock && !J.bend && !lockOK(W, J, V) && !(W.cycle - (ai.unjamC ?? -1e9) < 60)) {   // (Z228 Z2: the box
      st.v = 0; ai.waitOn = [...W.locks[J.i + ',' + J.j].holders].find((H) => H !== V) || 'box'; return true; }   // is not its own: wait at the arc's start)
    if (along <= 0 && along > -0.3) { if (!ai.lock && !J.bend) lockTake(W, J, V); ai.arc = plan; ai.ang = plan.a0;
      const lat = dx ? st.y - plan.S[1] : st.x - plan.S[0]; plan.o = Math.abs(lat) > 0.06 ? (dx ? [0, lat] : [lat, 0]) : null;
      st.x = plan.S[0] + (plan.o ? plan.o[0] : 0); st.y = plan.S[1] + (plan.o ? plan.o[1] : 0); }   // v58: a car still
    // off the lane line at the arc start (at the kerb: the ice-cream van jumped 0.55 b in chaos) keeps its sideways offset, which fades out
    // along the turn; along the lane it snaps to the start as before (every car on its lane line turns exactly as in v57)
    else if (along <= 0 && J.bend) bendJoin(V, plan, -along);   // Z225: on a curve there is no straight on — onto its arc where it is (curves.js)
    else if (along <= 0) ai.turn = ai.d;   // already past the start of the turn (back on the rails inside the junction after a knock): go straight on, never jump back
  }
  return true;
}
// Z207 (Michał 5.12, scene „pies-wdowiec”: „samochody nie przesuwają się w bok w miejscu!”, OWN): KERBARC — a car moving over to the kerb
// (yielding, a patrol at an incident, a unit at its call, the ice-cream van at its spot) or back to its lane slid sideways 0.05 b a step
// whatever its speed, standing still too (on: false — v195; the bus's bay keeps its own Z93/v60 rule): the lateral speed is now at most k × its speed (tan 25°, the body's drawn turn,
// Z57), eased by ease a step (an S, as the bus into its bay, Z93); at a crawl (≤ crawl) the wheel is turned hard: kSlow (45°, the drawn turn up to tilt);
// one stopped at its call or spot, or held up in a queue with room (kerbRoom) before the next, creeps on at crawl until it is at the kerb;
// yielding but boxed in (a red light, the queue up to its bumper) it keeps its yield up to hold steps and pulls over once it can roll;
// off the lane before a turn it slows to crawl within back of the turn's start and steers back on (it stood there and slid back); pulling
// out it is not held up by people standing at the kerb beside its nose (side: their distance inside its half-width) — it steers away
const KERBARC = { on: true, k: 0.466, kSlow: 1, ease: 0.004, crawl: 0.035, room: 0.2, hold: 400, tilt: 45, back: 1.2, side: 0.15 };
// Z207 (z157 review, OWN): PASSBY — a burnt-out wreck standing in a lane held everyone behind it for good: the blocker
// rule (pass a parked car: out towards the middle, 0.85 b, past it, back) waited TRAFFIC.blockWait = Infinity. On the estate a car held up
// wait steps behind one now goes round it — out at a crawl (KERBARC's arc), on in the middle (it clears the oncoming lane: 0.15 b at
// ROAD 3) until its rear is past the wreck's front, then back; a unit called to that very wreck stops behind it as before (on: false — v195)
const PASSBY = { on: true, wait: 90, back: 1.2 };   // (mp2/k29 review of v197: only a wreck — passing empty cars among the players' put cars across the
// lanes; and only with room to be back in its lane, back b past the wreck, before the next junction's box — out in the middle by the box it
// stood face to face with a unit turning in, z157)
function passRoom(V, U, J) { if (!J) return true; const [dx, dy] = DIRS[V.ai.d], st = V.st, far = (U.st.x - st.x) * dx + (U.st.y - st.y) * dy + U.t.L / 2;
  return (J.x - st.x) * dx + (J.y - st.y) * dy - TRAFFIC.box >= far + V.t.L + PASSBY.back; }
const passWreck = (V, U) => PASSBY.on && !CITY && U.state === 'wreck' && !(V.svc && V.svc.phase === 'out' && V.svc.call && Math.hypot(V.svc.call.x - U.st.x,
  V.svc.call.y - U.st.y) < 2.5);
function kerbOut(V) {   // Z207: pulling out from the kerb (wants back on its lane line): the side of the kerb in its own frame (+1 right, −1 left), else 0
  const ai = V.ai; if (!((ai.off || 0) < -0.05) || ai.yieldT > 0 || ai.bypass > 0 || ai.bayIn || ai.shiftT > 0 || ai.arc) return 0;
  const [dx] = DIRS[ai.d], [lox, loy] = laneOff(ai.d, V.st.x, V.st.y, ai.lane), a = V.st.heading * D2R, k = dx ? [0, Math.sign(loy)] : [Math.sign(lox), 0];
  return Math.sign(k[0] * Math.cos(a) - k[1] * Math.sin(a)); }
function kerbRoom(W, V, J) {   // Z207: free road in front of its nose (to the vehicle, person or player ahead, the junction's box), up to 3 b
  const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], nose = V.t.L / 2; let room = 3;
  const ahead = (x, y, w, back) => { const rx = x - st.x, ry = y - st.y, ah = rx * f[0] + ry * f[1];
    if (ah > 0 && Math.abs(rx * f[1] - ry * f[0]) < V.t.W / 2 + w + 0.6) room = Math.min(room, ah - nose - back); };
  for (const U of W.veh) if (U !== V && !apart(V, U) && !atWater(U)) ahead(U.st.x, U.st.y, U.t.W / 2, U.t.L / 2);
  for (const p of W.peds) if (p.mode !== 'dead' && !atWater(p)) ahead(p.x, p.y, 0.1, 0.1);
  for (const P of W.players) if (P.foot && !P.dead) ahead(P.foot.x, P.foot.y, 0.1, 0.1);
  if (J) room = Math.min(room, (J.x - st.x) * f[0] + (J.y - st.y) * f[1] - TRAFFIC.box - nose);
  return room; }
function rejoinPlan(V) {   // Z24/Z25: after a knock the driver DRIVES back into a lane (never a jump): the lane along which the car now
  { const g = DGON && diagRejoin(V); if (g) return g; }   // Z225: on the diagonal avenue, back to its lane (diag_traffic.js)
  const st = V.st, mv = MEDIANS ? medMin('N', st.x, st.y) : 0, mh = MEDIANS ? medMin('E', st.x, st.y) : 0;   // (Z226: an avenue with its median is wider)
  const onV = Math.abs(st.x - nearest(VROADS, st.x)) < ROAD / 2 + (mv && mv + 1), onH = Math.abs(st.y - nearest(HDRIVE, st.y)) < ROAD / 2 + (mh && mh + 1) && !(V.lay && inViaSquare(st.x, st.y));
  // (Z107: knocked on the viaduct's deck, it rejoins along street 3 only — onto row 2's rails it stayed wedged at the railing for ever)   // points, on the road it stands on
  const S = CITY && flyDeckAt(st.x, st.y);   // v116: knocked on a town flyover's deck it rejoins along the flyover only; under it, along the street below
  const axes = S ? (S.hz === !!V.lay ? ['E', 'W'] : ['N', 'S']) : onV && !onH ? ['N', 'S'] : onH && !onV ? ['E', 'W'] : onV ? ['N', 'E', 'S', 'W']
    : Math.abs(st.x - nearest(VROADS, st.x)) < Math.abs(st.y - nearest(HDRIVE, st.y)) ? ['N', 'S'] : ['E', 'W'];   // on a pavement: the nearer road
  const ok = axes.filter((k) => junctionAhead(st.x, st.y, k)), use = ok.length ? ok : axes;   // never towards the map edge with no road ahead (it drove into the wall for ever)
  const d = use.reduce((b, k) => (Math.abs(wrap(st.heading - DIRS[k][2])) < Math.abs(wrap(st.heading - DIRS[b][2])) ? k : b));
  const [ox, oy] = (DIRS[d][0] ? mh : mv) ? laneOff(d, st.x, st.y, 0) : laneOff(d);   // (Z226: an avenue's own inner lane, off its median)
  return { d, line: DIRS[d][0] ? nearest(HDRIVE, st.y) + oy : nearest(VROADS, st.x) + ox, t: 0, ...(CITY && REJOIN.on ? { bt: 0 } : {}) };
  // (v200 fix, drvmind.js REJOIN: its count of steps blocked starts at 0 — undefined, a driver blocked from his first step never backed off)
}
// Z169 fixes (OWN): LOSTV — a 'lost' car (its rejoin gave up, or knocked 6 times in 600 c) stood where it was till it was out of sight;
// beside a player (city_traffic: one wedged at your parked car) that was for ever — and one whose later rejoin brought it back onto its
// lane stood there on the rails for good, still 'lost'. Now a lost car someone sees, with its way along the lane free, tries its lane
// again every 150 c, and once on it is no longer lost (out of sight it is recycled as before, Z148).
const LOSTV = { on: true, retry: 150 };
function aiControl(W, V) {   // the rejoin driver: crawl towards a point 1.2 b ahead on the lane line, reverse when it is behind; rails again once aligned
  if (V.ai.rejoin.dg) return diagControl(W, V);   // Z225 (diag_traffic.js)
  const ai = V.ai, rj = ai.rejoin, st = V.st, [dx, dy, dh] = DIRS[rj.d];
  const lat = dx ? st.y - rj.line : st.x - rj.line, herr = wrap(dh - st.heading);
  if (Math.abs(lat) < 0.06 && Math.abs(herr) < 6) {   // aligned: the last few hundredths are absorbed by the rails (invisible)
    if (LOSTV.on && ai.lostT && rj.retry) { ai.lostT = 0; ai.lostC = null; ai.kn = null; }   // (Z169 fixes: its retry brought it back — no longer lost)
    st.heading = dh; st.phi = dh; if (dx) st.y = rj.line; else st.x = rj.line; ai.d = rj.d; ai.rejoin = null; ai.turn = null; ai.turnFor = null; ai.off = 0; return null; }   // (off = 0: it now stands on the lane line; a kept kerb offset jumped it 0.4 b, K18 chaos)   // Z33: ai.d was left at the old direction → the rails pulled the car to another road
  if (++rj.t > 500) { ai.rejoin = null; ai.lostT = 1; ai.lostC = W.cycle; return null; }   // wedged: give up, it leaves only out of sight
  const tx = dx ? st.x + dx * 1.8 : rj.line, ty = dx ? rj.line : st.y + dy * 1.8, e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading);
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)]; let rev = Math.abs(e) > 95;
  { const k = V.t.L / 2 + 0.45, wet = (sg) => inWater(st.x + f[0] * k * sg, st.y + f[1] * k * sg) || drawWater(W, st.x + f[0] * k * sg, st.y + f[1] * k * sg); if (wet(rev ? -1 : 1) && !wet(rev ? 1 : -1)) rev = !rev; }   // never back (or drive) into the river
  const blockedTo = (s) => { const busy = (x, y, r) => { const rx = x - st.x, ry = y - st.y, ah = (rx * f[0] + ry * f[1]) * s; return ah > 0 && ah < V.t.L / 2 + r && Math.abs(rx * f[1] - ry * f[0]) < V.t.W / 2 + 0.15; };
    return W.veh.some((U) => U !== V && busy(U.st.x, U.st.y, 0.5 + U.t.L / 2)) || W.peds.some((p) => p.mode !== 'dead' && busy(p.x, p.y, 0.5))
      || W.players.some((P) => P.foot && !(CITY && railUp(P.foot)) && busy(P.foot.x, P.foot.y, 0.5))
      || (CITY && REJOIN.on && rejoinWall(V, f, s)); };   // (v200 fix: a wall too, drvmind.js)   // (AI-B1: every player on foot; v118: not one up on the rail)
  if (rj.back > 0) rj.back--; else if (blockedTo(rev ? -1 : 1)) { if (++rj.bt > 40 && !blockedTo(rev ? 1 : -1)) { rj.back = 40; rj.bt = 0; } } else rj.bt = 0;   // face to face with a car that waits for it (a bus rejoining against a queue): back off a little and try again
  if (rj.back > 0) rev = !rev;
  const s = rev ? -1 : 1, blocked = blockedTo(s);
  const slow = st.v < 0.045 && !blocked;
  return { throttle: !rev && slow ? 1 : 0, back: rev && slow ? 1 : 0, brake: blocked || st.v > 0.07 ? 1 : 0, steer: clamp(s * e / 40, -1, 1) };
}
function stepTraffic(W) { stepLanes(W);   // AI-T0 (D95): the lanes' index — read by nothing in the step yet (lanes.js)
  for (const V of W.veh) if (V.ai && V.ai.hit > 0 && --V.ai.hit === 0 && V.state !== 'wreck' && !V.ai.exit) {   // v63 (z_p16): the magnet, wet concrete and the roller hold a car (Z157: not at a door)
    // with ai.hit but leave its turn — a stale turn came back after the rejoin (a 4 b jump onto the arc, then a turn with no direction)
    if (V.ai.arc) { V.ai.arc = null; V.ai.turn = null; V.ai.turnFor = null; lockDrop(W, V); }
    V.ai.rejoin = rejoinPlan(V); }
  if (LOSTV.on) for (const V of W.veh) { const ai = V.ai; if (ai && ai.lostT && !ai.rejoin && !(ai.hit > 0) && V.state !== 'wreck' && V.sinkT == null && ai.lostC != null
    && W.cycle > ai.lostC && (W.cycle - ai.lostC) % LOSTV.retry === 0 && !outOfSight(W, V.st.x, V.st.y)
    && !W.players.some((P) => P.car && P.car !== V && Math.hypot(P.car.st.x - V.st.x, P.car.st.y - V.st.y) < (P.car.t.L + V.t.L) / 2 + 0.3)) {   // (not one a
    // player's car touches: back on the rails it was a wall to his start that a guest's prediction did not foresee — mp3_predict)
    const rj = rejoinPlan(V), [dx, dy] = DIRS[rj.d];   // LOSTV:
      if (!W.veh.some((U) => U !== V && Math.abs((U.st.x - V.st.x) * dy - (U.st.y - V.st.y) * dx) < (V.t.W + U.t.W) / 2 + 0.2   // once more towards its lane, where someone
        && (U.st.x - V.st.x) * dx + (U.st.y - V.st.y) * dy > 0 && (U.st.x - V.st.x) * dx + (U.st.y - V.st.y) * dy < (V.t.L + U.t.L) / 2 + 1)) ai.rejoin = { ...rj, retry: true }; } }
  // sees it and its way along the lane is free (out of sight a lost car is recycled, Z148; one pressed by a car in front stays lost, as before)
  for (const V of W.veh) if (V.ai) V.ai.stopT = V.st.v < 0.01 ? (V.ai.stopT || 0) + 1 : 0;
  for (const V of W.veh) if (V.ai) { const e = waitEnd(V); V.ai.gateWait = e === 'gate';   // the whole queue behind the gates, also the cars held at a junction by it
    V.ai.jamT = V.st.v >= 0.01 || e === 'gate' ? 0 : e === 'light' || e === 'free' ? (V.ai.jamT || 0) : (V.ai.jamT || 0) + 1; }
    // (v60: 'free' — a start lag — pauses the count like a red light; zeroing it let a creeping gridlock on street 2 stand for good)   // UWAGI-CHATGPT: only a real jam counts towards removal; a red
    // light pauses the count (it used to reset it and hid jams that block every green)
  for (const V of W.veh) V.blocking = 0;   // v57: a wreck at the head of a queue that holds up a service unit (not its own tow truck)
  for (const V of W.veh) { if (!V.svc || !V.ai) continue; let U = V.ai.waitOn; for (let k = 0; k < 40 && U && typeof U === 'object' && U.ai && U.ai.waitOn && typeof U.ai.waitOn === 'object';
    k++) U = U.ai.waitOn;
    if (U && typeof U === 'object' && U.state === 'wreck' && !(V.svc.call && V.svc.call.ref === U)) U.blocking = 1; }
  for (const V of W.veh) V.blockingT = V.blocking ? (V.blockingT || 0) + 1 : 0;
  if (TOWKEEP.on) for (const V of W.veh) if (V.blockingT > TOWKEEP.block && V.blockingT <= 300) V.blockingT = 301;   // (k29 review: K25's > 300 sooner — tow.js)
  const keep = (V) => { const mine = W.players.some((Q) => Q.car === V); if (V.sinkT >= SINK && !mine) return false;   // M1: gone under; S5.2: any player's
    // (v57: never a burning one — K25 —, a wreck whose tow truck is coming (unless it has held a queue up > 300 c — K25) — K29 —, a service unit on its job — K31; one stuck on its way home out of
    // sight, with no wreck aboard, counts as home)
    if (TOWKEEP.on && towDue(W, V) && !(V.blockingT > 300)) return true;   // (k29 review: a wreck just sprayed, its tow call comes later in the step — tow.js)
    if (mine || W.players.some((Q) => Q.entering && Q.entering.V === V) || !V.ai
      || V.flameT > 0 || V.burnT > 0 || V.onFire > 0 || (V.towCalled && !(V.blockingT > 300)) || (V.svc && (V.svc.phase !== 'back' || (V.cargoCar && !V.cargoCar.t.rare)))
      || V.ai.exit || (DOUSE.on && !W.city && !(V.blockingT > 300) && towWaits(W, V))) return true;   // Z157: at its base's door (gates.js removes it — only inside, behind the
    // shut door); Z192: a burnt-out wreck waiting for the fire brigade (crews.js), as one waiting for its tow truck
      const d = nearestPlayer(W, V.st.x, V.st.y).d;   // S5.2: from the nearest player
    const seen = W.players.some((Q) => { const q = posOf(W, Q), h = Q.cam.h || 1, cx = q.x + (Q.cam.LE || 0), cy = q.y + (Q.cam.LN || 0);   // S5.2: anybody's view
      return (Math.abs(V.st.x - cx) < 5.9 * h / 2 + 1 && Math.abs(V.st.y - cy) < 4.45 * h / 2 + 1) || (SEEN.on && bodySeen(Q, V, cx, cy, viewH(h, VIEWF.max))); });
        // Z7: the view itself (fly-over zoom and the camera's lead reach past 7 b — a jammed car vanished in view, found with K1 on)
    if (CITY && !seen && d > CITYTRAF.ring) return false;   // v65: in the town traffic lives round you
    const wide = () => W.players.some((Q) => { const q = posOf(W, Q), h = Math.max(Q.cam.h || 1, 1.6), cx = q.x + (Q.cam.LE || 0), cy = q.y + (Q.cam.LN || 0);   // (v164
      return (Math.abs(V.st.x - cx) < 5.9 * h / 2 + 1 && Math.abs(V.st.y - cy) < 4.43 * h + 1)   // review: a split half is 8.85·h tall, the fixed camera 1.6)
        || (SEEN.on && bodySeen(Q, V, cx, cy, Math.max(viewH(Q.cam.h || 1, VIEWF.max), 1.6))); });   // (Z162 review: its body in the drawn frame)
    const lostOut = V.ai.lostT && (d > 12 || (CITY && W.cycle - (V.ai.lostC ?? W.cycle) > CITYTRAF.lost && !wide()));   // Z148: in the town not forever within 12 b
    return seen || (!lostOut && !(V.ai.jamT > TRAFFIC.stuckOut && d > 7)); };   // M3: removal only after 300 c of a real jam out of sight; a queue at the raised drawbridge stays (UWAGI-CHATGPT)   // M2: no despawn by distance any more — cars live on the whole map   // Z7: never vanish in view; Z29: a car stuck long OUT of view is recycled (the original's world is big: queues dissolve off-screen)
  if (W.veh.some((V) => !keep(V))) { W.veh.filter((V) => !keep(V)).forEach((V) => { if (V.svc) V.svcHome = true; lockDrop(W, V); if (V.uid && (V.ai || V.sinkT != null)) { W.tripStats.removed++;
    /* only traffic in the trip balance (a stuck service unit was counted too) */ W.removedLog = (W.removedLog || []).concat([[W.cycle, V.uid, V.ai && V.ai.lostT ? 'lost' : V.ai ? 'stuck' : 'sunk',
    V.st.x.toFixed(1), V.st.y.toFixed(1), !V.ai ? null : typeof V.ai.waitOn === 'object' && V.ai.waitOn ? 'car ' + V.ai.waitOn.uid : V.ai.waitOn]]).slice(-50); } }); W.veh = W.veh.filter(keep);
    for (const Q of W.players) Q.drive = W.veh.indexOf(Q.car); }   // S5.2: every player's car
  spawnStep(W);   // a new car once every 9 steps (traffic_spawn.js)
}
function waitEnd(V) {   // follow what this car waits for: 'gate' | 'light' | 'free' (about to move: start lag) | 'ped' | 'player' | 'parked' | 'loop'
  // (v57: a wreck never 'drives off' — a queue behind one is a jam)
  let U = V; for (let k = 0; k < 40; k++) { if (!U.ai || U.state === 'wreck') return 'parked'; if (U.ai.hit > 0 || U.ai.rejoin || U.ai.lostT) return 'offrail'; const w = U.ai.waitOn;
    if (!w) return 'free'; if (typeof w === 'string') return w; if (w === V) return 'loop'; U = w; } return 'loop';
}
function knock(V, W) { if (V.ai) { if (W) { lockDrop(W, V); wedged(W, V); } V.ai.hit = 40; V.ai.arc = null; V.ai.turn = null; V.ai.rejoin = null; } }   // called by the collision code
function wedged(W, V) {   // v52: knocked 6 times in 600 c without getting 1 b anywhere (its rejoin drove it into the map edge again and again):
  // it gives up (lost) and leaves when out of sight, like a driver that never got back to a lane
  const k = V.ai.kn || (V.ai.kn = { n: 0, c: W.cycle, x: V.st.x, y: V.st.y });
  if (W.cycle - k.c > 600 || Math.hypot(V.st.x - k.x, V.st.y - k.y) > 1) Object.assign(k, { n: 0, c: W.cycle, x: V.st.x, y: V.st.y });
  if (++k.n >= 6) { V.ai.lostT = 1; V.ai.lostC = W.cycle; } }
function carjackDriver(W, V, P = W.players[0]) {   // S5.3: P — the one who pulls the driver out
  // Z15: the pulled-out driver either flees in panic or tries to win the car back (OWN until S2 measures it)
  if (!V.ai) return; const a = V.st.heading * D2R;
  if (V.t.police && !polOf(W).off) {   // Z49 (OWN): out of a patrol car comes a police officer, not a passer-by — at once after you to arrest you; wanted ≥ 3
    W.peds.push({ x: V.st.x + Math.cos(a) * (V.t.W / 2 + 0.3), y: V.st.y - Math.sin(a) * (V.t.W / 2 + 0.3), h: V.st.heading + 90, spd: POLICE.run, col: 'cop', mode: 'cop', cop: true,
      lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, timer: 0, cool: 0, arrestT: 0, target: P.id, ...(POLICE.cap ? { unit: copUnitNew(W) } : {}) });   // (Z164: a unit)
    lockDrop(W, V); V.ai = null; raiseWanted(W, Math.max(1, 3 - (P.wanted || 0)), 'kradzież radiowozu', P); event(W, 'door', 'wyciągasz policjanta z radiowozu — rusza za tobą!'); return; }
  const chase = W.R() < 0.2;   // S2: n=2 walked away at 0.056 b/c; the chase is OWN
  const dry = (x, y) => x > 0.1 && y > 0.1 && x < WW - 0.1 && y < WH - 0.1 && !inWater(x, y), spots = [];   // Z92: thrown clear of the car, on dry ground (on a
  for (const side of [1, -1]) for (const k of chase ? [0.9, 0.6, 0.3] : [0.3]) spots.push(pushOutFixed(V.st.x + side * Math.cos(a) * (V.t.W / 2 + k), V.st.y - side * Math.sin(a) * (V.t.W / 2 + k),
    0.09));
  const [px, py] = spots.find(([x, y]) => dry(x, y)) || [V.st.x, V.st.y];   // bridge 0.9 put him in the river — review v55)
  const p = { x: px, y: py, h: V.st.heading + 90, spd: chase ? 0.075 : 0.056, col: 'p3',
    // Z92: thrown out first (30 c), then after you
    lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, mode: chase ? 'down' : 'flee', timer: chase ? 30 : 70, after: chase ? ['chase', 400, W.cycle + 40] : null, cool: 0, car: V, driver: true };
  lockDrop(W, V); W.peds.push(p); V.ai = null; event(W, 'door', chase ? 'kierowca chce odzyskać auto! (założenie)' : 'kierowca odchodzi (jak w oryginale)');
}
