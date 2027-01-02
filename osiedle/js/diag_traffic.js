// @furki rank=460 core
// @furki export=diagStep,diagTurn,diagAhead,diagPick,DGT,dgGreen,diagRejoin,ENDARC
// @furki switch=ENDARC url=endarc default=on d=D200 v=v231 — ENDARC=0: a car off a diagonal's end whose arc starts just past the end's node drives on straight past it again (diag_traffic.js
// @furki switch=ENDARC — ENDARC)
// furki sandbox — Z225, the diagonal avenue's slice 1 (MAPA-MIASTO.md „ukośna aleja”, OWN; diag.js — its map): the traffic on it. Two more
// directions of a car's rails: G (along the avenue from its end a to b) and H (back), each with its lanes on its right (DIRS.G / DIRS.H, the
// lanes' offsets diagLaneOff). A car on it drives its lane along the avenue's vector (diagStep, from traffic.js railStep — no snapping to the
// grid's lines), keeps behind the car ahead, stops for people in front of it. At a junction it crosses (quayE × og3) it waits for the moment the
// junction's lights give nobody green (both flashing or red), takes the junction for the avenue (no street's car enters while it holds it) and
// crosses straight on. At its end it takes the junction alone (a turning car) and turns off onto the street the avenue leads into — an arc of
// the avenue's angle (diagTurn, also for the way on), held until its exit lane has room. Onto it: at either end a car of the traffic that comes
// along a street at ≤ 60° to the avenue turns into it by its own coin (diagPick — no draw from the world's numbers), under the street's lights
// as any turn. The streets' cars stop before its mouth and hold a junction until past it (diag.js stop / m, traffic.js stopBox, lockTake).
// Knocked off its lane on the avenue, a driver drives back onto it (diagRejoin / diagControl). No bus, service unit or van takes the avenue.
// Z228 slice Z5 (diag.js, diag_net.js): every diagonal piece has its rails (G<n> / H<n>); a junction the end of several of them (a corner of the
// market, a five-arm junction) offers each to the streets' cars by its own coin; at a joint between two pieces of one street a car drives an
// arc of its own lane round it (no lights, no lock; slowed to the arc's speed as on a curve, curves.js bendV), the car ahead on it in the way.
const DGT = { share: 0.5, sharp: 0.3, R: 3.5, Rbus: 5, ease: 0.04, wait: 10, jR: 40 };   // sharp: the share for a 135° turn onto it; jR: a joint's arc at most
Object.assign(RND, { DIAG: 29 });
for (const D of DIAGS) { const [ux, uy] = D.u; DIRS[D.G] = [ux, uy, dgHdg(ux, uy)]; DIRS[D.H] = [-ux, -uy, dgHdg(-ux, -uy)]; }
const dgG = (d) => DGDIR[d].g;
function diagLaneOff(d, lane) { const D = DGDIR[d].S, k = dgG(d) * D.lanes[Math.min(lane || 0, D.lanes.length - 1)]; return [D.r[0] * k, D.r[1] * k]; }
function diagAhead(x, y, d) {   // world_city.js cityJunctionAhead: the piece's next node ahead of a car driving d along it
  const D = DGDIR[d].S, s = dgSQ(x, y, D)[0], g = dgG(d), from = g > 0 ? 'A' : 'B'; let best = null, br = null;   // (never the end it came on at)
  for (const N of D.nodes) { const r = dgRec(N, D); if (r.end !== from && (r.s - s) * g > -0.01 && (!best || (r.s - br.s) * g < 0)) { best = N; br = r; } }
  return best && { x: best.x, y: best.y, i: best.i, j: best.j, dg: br, nolight: best.nolight, ...(best.joint ? { joint: true } : {}) };
}
function diagPick(W, J, d, V) {   // traffic.js chooseTurn: at an end of a diagonal, onto it (its way from here) — or null
  const L = J.dgs ? J.dgs.filter((r) => r.end && r.ins[d]) : J.dg.end && J.dg.ins[d] ? [J.dg] : [];
  if (!L.length || V.t.bus || V.t.ice || V.svc || V.ai.van || V.ai.exit || V.cop) return null;
  const r = L.length > 1 ? L[u01(h32(W.seed | 0, V.uid | 0, RND.DIAG, 900000 + J.dg.k)) * L.length | 0] : L[0], to = r.ins[d];   // (Z5: which of them)
  if (r.seg.id && !dgLaneOK(J, d, to, V)) return null;   // Z5: onto a new piece only from the lane of that turn
  const sharp = DIRS[d][0] * DIRS[to][0] + DIRS[d][1] * DIRS[to][1] < 0.5; if (u01(h32(W.seed | 0, V.uid | 0, RND.DIAG, r.k)) >= (sharp ? DGT.sharp : DGT.share)) return null;
  return diagTurn(J, d, to, false, V.ai.lane).ok ? to : null; }   // (only where its arc fits past the stop line)
function dgLaneOK(J, d, e, V) {   // Z5: on a street of two lanes a way the turn: right onto a diagonal from the kerb lane, left from the inner one
  // (two cars abreast both turning right onto the ring's link met on one arc and stood for good)
  const x = J.x - DIRS[d][0] * 3, y = J.y - DIRS[d][1] * 3, a = cityLaneOff(d, x, y, 0), b = cityLaneOff(d, x, y, 9);
  if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.01 || dgKeep(J, d, e)) return true; const right = DIRS[d][0] * DIRS[e][1] - DIRS[d][1] * DIRS[e][0] < 0;
  return right === ((V.ai.lane || 0) > 0); }
function dgKeep(J, d, e) {   // Z5: the ring round its angled corner and onto the coastal road — a turn ≤ 60° between the ring's street and a new
  // piece of the ring: each lane into its own lane (as round a curve; the junction's lock by the ways keeps two abreast apart, diag_lock.js)
  if (typeof DLK === 'undefined' || !DLK.on || J.joint) return false; const g = DGDIR[d] || DGDIR[e], f = DIRS[d], h = DIRS[e];
  if (!g || !g.S.id || g.S.cls !== 'ring' || (DGDIR[d] && DGDIR[e]) || f[0] * h[0] + f[1] * h[1] < 0.5) return false;
  const st = DGDIR[d] ? e : d, hz = st === 'E' || st === 'W', c = hz ? J.y : J.x, t = hz ? J.x : J.y;
  return CITYRUNS.some((R) => R.hz === hz && Math.abs(R.c - c) < 0.01 && R.a <= t + 0.01 && R.b >= t - 0.01 && R.o.cls === 'ring'); }
// v272fd (D1563, z5_ukosy zatoka: nobody turned onto ulica Wąska from the north, nor onto the ring's angled link): the street a turn comes
// from was read with no side (its point NaN) — cityLaneOff found no street there and gave the default lane (0.75 b); with LANEFIT (D1482) the
// first street of that way (the ring's 1.05 b, 2.1 b): the arc's start 0.3 b off the car's lane, past the stop line, no arc. Now 3 b before the
// junction along it, as dgLaneOK reads it (LANEFIT=0: as v270)
function diagTurn(J, d, e, bus, lane) {   // traffic.js planTurn: an arc from lane d to lane e at the avenue's angle, starting past the stop line
  const a = DIRS[d], b = DIRS[e], cr = a[0] * b[1] - a[1] * b[0], th = Math.abs(Math.atan2(cr, a[0] * b[0] + a[1] * b[1])), right = cr < 0, tn = Math.tan(th / 2), jt = !!J.joint;
  const line = (dir, li, sg) => { if (DGDIR[dir]) { const D = DGDIR[dir].S; return dgXY(0, dgG(dir) * D.lanes[Math.min(li, D.lanes.length - 1)], D); }
    const [ox, oy] = cityLaneOff(dir, J.x + sg * DIRS[dir][0] * 3, J.y + sg * DIRS[dir][1] * 3, li); return [J.x + ox, J.y + oy]; };
  const keep = dgKeep(J, d, e), stop = DGDIR[d] ? (J.dg ? J.dg.dstop[d] : TRAFFIC.box) : stopBox(J, d), P1 = line(d, DGDIR[d] || keep ? lane || 0 : right ? 9 : 0, LANEFIT.on ? -1 : undefined);
  const plan = (lo) => { const P2 = line(e, lo, 1), dx = P2[0] - P1[0], dy = P2[1] - P1[1], t = (dx * b[1] - dy * b[0]) / cr, K = [P1[0] + a[0] * t, P1[1] + a[1] * t];
    const room = stop + 0.3 - ((J.x - K[0]) * a[0] + (J.y - K[1]) * a[1]), R0 = jt ? DGT.jR : bus ? DGT.Rbus : DGT.R;   // (the start S no farther back than the stop line)
    return { K, R: Math.min(R0, Math.max(0.75, room / tn)), ok: room / tn >= 0.75, lo }; };
  let p = plan(jt || keep ? lane || 0 : DGDIR[e] && right ? 1 : 0); if (!jt && !keep && !p.ok && DGDIR[e] && right) p = plan(0);   // (a right turn onto it: its outer lane, if the
  // arc fits; Z5: round a joint in its own lane)
  const T = p.R * tn, S = [p.K[0] - a[0] * T, p.K[1] - a[1] * T], E = [p.K[0] + b[0] * T, p.K[1] + b[1] * T], n = right ? [a[1], -a[0]] : [-a[1], a[0]];
  const C = [S[0] + n[0] * p.R, S[1] + n[1] * p.R];
  return { S, C, E, R: p.R, a0: Math.atan2(S[0] - C[0], S[1] - C[1]), sweep: right ? th : -th, cw: right, dg: true, ok: p.ok, lane: p.lo,   // (lane: out on it)
    ...(jt ? { jb: 'j' + J.i } : {}) };   // (Z5: a joint's arc as a curve's — its speed, the car ahead on it; traffic.js)
}
function dgLockOK(W, J, V, turning) {   // as traffic.js lockOK, the piece's own axis: two of its cars going straight on share a junction
  const key = J.i + ',' + J.j, L = (W.locks || {})[key];
  if (L) for (const H of L.holders) if (!H.ai || !H.ai.lock || H.ai.lock.key !== key || !W.veh.includes(H)) L.holders.delete(H);
  if (DLK.on && DLK.at.has(key)) return dlkOK(W, J, V);   // (Z5: by the ways through it — diag_lock.js)
  if (!L || !L.holders.size || L.holders.has(V)) return true; return !turning && !L.turning && L.axis === DGDIR[V.ai.d].S.ax; }
function dgLockTake(W, J, V, turning) {
  if (V.ai.lock && V.ai.lock.key !== J.i + ',' + J.j) lockDrop(W, V);
  W.locks = W.locks || {}; const key = J.i + ',' + J.j, L = W.locks[key] || (W.locks[key] = { holders: new Set(), axis: null, turning: false });
  if (!L.holders.size) { L.axis = DGDIR[V.ai.d].S.ax; L.turning = false; } L.holders.add(V); if (turning) L.turning = true;
  V.ai.lock = { key, x: J.x, y: J.y, m: turning && V.ai.dgOut ? J.dg.m[V.ai.dgOut] || 0 : 0 }; dlkTake(J, V); }   // (off it: held past the mouth on the street it turns into)
function dgGreen(W, J) {   // the avenue's moment at a junction it crosses: nobody's green or amber, nor a flashing one about to go
  const ph = lightPhase(W, J.i, J.j), L = TRAFFIC.light, P = L.green + L.amber + L.red + L.flash, no = (m, t) => m === 'r' || (m === 'f' && t < P - DGT.wait);
  return no(ph.ns, ph.nsT) && no(ph.ew, ph.ewT); }
function dgEndGo(W, J, V) {   // Z5: off a new piece at a junction with lights — under the lights of the street axis nearest its way (its green;
  // the old avenue's cars turned off in any moment: at a five-arm junction they took the box in the gaps of the green and its streets stood 1400 c)
  if (J.nolight) return true; const ph = lightPhase(W, J.i, J.j), f = DIRS[V.ai.d];
  if (DLK.on && DLK.at.has(J.i + ',' + J.j) && (ph.ns === 'g' || ph.ew === 'g')) return true;   // (Z5: where the box goes by the ways through it, on either
  // street's green — on one axis's the six-arm junction's two avenues, Floriańska both ways and their turners shared one green: diag_lock.js)
  const ns = Math.abs(f[1]) >= Math.abs(f[0]), m = ns ? ph.ns : ph.ew;
  const L = TRAFFIC.light; return m === 'g' || (m === 'f' && (ns ? ph.nsT : ph.ewT) >= L.green + L.amber + L.red + L.flash - 5); }   // (not on amber: it held
  // the box into the cross street's green)
// v230 fix C (D200, OWN, 18.12, found while tracing z5_ukosy red on zatoka — aleja Jagiellońska driven the whole way from its north end 1 time, not 2):
// a turn off a piece's end from its outer lane at a shallow angle (aleja Jagiellońska G1 → S, H1 → N, lane 1) starts its arc 0.05 b PAST
// the end's node (diagTurn: where the two lanes' lines cross, less R·tan(θ/2)); the arc is taken in the step that reaches its start
// (toS ≤ the speed) — but a car one step short of it at 0.1 b/c and more was past the node the next step, diagAhead (a node ahead only)
// gave none, and it drove on straight along the avenue's line past its end, off the street, till traffic took it out of sight (run 0 of that
// test with a town taxi's loop round the block removed — D200, not shipped: B59 from the north end at c 1846, through its end's green at c 2075
// and 5 b on into the block, gone at c 2150).
// ENDARC: a car holding the lock of its piece's end, its way off chosen and no arc yet, still has that end ahead within 1 b past its node —
// the arc taken there (snapped back to its start, < 1 step). ?endarc=0, FURKI_ENDARC = false (build_core.sh ENDARC=0): as before
const ENDARC = { on: CITYSW('endarc', typeof FURKI_ENDARC !== 'undefined' ? FURKI_ENDARC : true), past: 1 };
function dgEndHeld(ai, D, s, g) {   // the end node of piece D whose junction the car holds (ENDARC), as diagAhead gives one — or null
  if (!ENDARC.on || !ai.lock || !ai.dgOut || ai.arc) return null; const N = D.nodes.find((Q) => Q.i + ',' + Q.j === ai.lock.key), r = N && dgRec(N, D);
  if (!r || !r.end || r.end === (g > 0 ? 'A' : 'B') || (r.s - s) * g < -ENDARC.past) return null;
  return { x: N.x, y: N.y, i: N.i, j: N.j, dg: r, nolight: N.nolight, ...(N.joint ? { joint: true } : {}) }; }
function diagStep(W, V) {   // traffic.js railStep: one cycle along the piece
  const ai = V.ai, st = V.st, D = DGDIR[ai.d].S, g = dgG(ai.d), f = DIRS[ai.d], bus = !!V.t.bus; let [s, q] = dgSQ(st.x, st.y, D);
  if (ai.dgIn !== ai.d) { ai.dgIn = ai.d; ai.dgOut = null; ai.off = 0; ai.turn = null; ai.turnFor = null;   // on it: its lane is the one it stands nearest
    ai.lane = D.lanes.reduce((k, c, i) => (Math.abs(g * q - c) < Math.abs(g * q - D.lanes[k]) ? i : k), 0); }
  const ql = g * D.lanes[Math.min(ai.lane || 0, D.lanes.length - 1)];
  if (ai.lock) { const N = D.nodes.find((Q) => Q.i + ',' + Q.j === ai.lock.key), r = N && dgRec(N, D);   // out of a junction past its mouth: let it go
    if (!N || (s - r.s) * g > (r.dm[ai.d] || 0) + V.t.L / 2 + 0.2) lockDrop(W, V); }
  let target = (bus ? 0.8 : 1) * (ai.cruise || 0.151); ai.waitOn = null; ai.idm = false; ai.lead = null;
  const look = TRAFFIC.gap + V.t.L / 2 + st.v * st.v / (2 * TRAFFIC.decel) + 0.4;
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const U = A$0[j$0];
    if (U === V) continue; const rx = U.st.x - st.x, ry = U.st.y - st.y, ah = rx * f[0] + ry * f[1], sd = Math.abs(rx * f[1] - ry * f[0]);
    if (ah > 0 && ah < look + U.t.L / 2 && sd < 0.5 + (U.ai && U.ai.arc ? 0.3 : 0) && !apart(V, U) && !atWater(U)) { target = 0; ai.waitOn = U; break; } }
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (p.mode === 'dead' || atWater(p)) continue; const rx = p.x - st.x, ry = p.y - st.y, ah = rx * f[0] + ry * f[1];
    if (ah > V.t.L / 2 - 0.05 && ah < V.t.L / 2 + 0.5 + st.v * 4 && Math.abs(rx * f[1] - ry * f[0]) < 0.4) { target = 0; ai.waitOn = 'ped'; } }
  for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0];
    const F = P.foot; if (!F || atWater(F)) continue; const rx = F.x - st.x, ry = F.y - st.y, ah = rx * f[0] + ry * f[1];
    if (ah > 0 && ah < V.t.L / 2 + 0.7 && Math.abs(rx * f[1] - ry * f[0]) < 0.45) { target = 0; ai.waitOn = 'player'; } }
  const J = diagAhead(st.x, st.y, ai.d) || dgEndHeld(ai, D, s, g); let arc = null;   // (ENDARC: the end it holds, its arc's start just past the node)
  if (J && J.joint) {   // Z5: a joint — on round it in its lane, at the arc's speed (no lights, no lock)
    if (!ai.dgOut) ai.dgOut = J.dg.outs[0] || null;
    if (ai.dgOut) { arc = diagTurn(J, ai.d, ai.dgOut, bus, ai.lane); const toS = (dgSQ(arc.S[0], arc.S[1], D)[0] - s) * g, vR = bendV(arc.R), left = toS - Math.max(0, st.v);
      target = Math.min(target, left <= 0 ? vR : Math.sqrt(vR * vR + 2 * CURVEC.brake * left)); if (toS > Math.max(st.v, 0.02)) arc = null; } }
  else if (J) { const r = J.dg, dj = (r.s - s) * g, key = J.i + ',' + J.j, has = ai.lock && ai.lock.key === key, stopAt = r.dstop[ai.d] + V.t.L / 2;
    if (r.end && !ai.dgOut) { const o = r.outs.filter((e) => diagTurn(J, ai.d, e, bus, ai.lane).ok);   // (its way off — one whose arc fits)
      ai.dgOut = o.length ? o[u01(h32(W.seed | 0, V.uid | 0, RND.DIAG, 100 + r.k)) * o.length | 0] : null; }
    if (dj < 3.5 + V.t.L / 2 && r.end) target = Math.min(target, TRAFFIC.approach * (bus ? 0.8 : 1));
    if (!has && dj < stopAt + 0.25 + st.v * st.v / (2 * TRAFFIC.decel) + st.v) {
      const L = (W.locks || {})[key], turn = !!r.end, lockOK = dgLockOK(W, J, V, turn), green = turn ? !D.id || dgEndGo(W, J, V) : dgGreen(W, J);
      const blk = turn ? (ai.dgOut ? exitBlocker(W, V, J, ai.dgOut) : 'exit') : W.veh.find((U) => U !== V && U.st.v < 0.1 && Math.abs(dgSQ(U.st.x, U.st.y, D)[1] - ql) < 0.45 + U.t.W / 2
        && (dgSQ(U.st.x, U.st.y, D)[0] - r.s) * g > 0 && (dgSQ(U.st.x, U.st.y, D)[0] - r.s) * g < (r.dm[ai.d] || 0) + V.t.L + TRAFFIC.gap + U.t.L / 2);
      if (green && lockOK && !blk) dgLockTake(W, J, V, turn);
      else if (dj > stopAt - 0.15 || !lockOK) { target = 0; ai.waitOn = !lockOK ? [...(L ? L.holders : [])].find((H) => H !== V) || 'box' : !green ? 'light' : blk || 'exit'; } }
    if (r.end && ai.dgOut && ai.lock && ai.lock.key === key) { arc = diagTurn(J, ai.d, ai.dgOut, bus, ai.lane); const toS = (dgSQ(arc.S[0], arc.S[1], D)[0] - s) * g;
      if (toS > Math.max(st.v, 0.02)) arc = null; } }
  st.v = st.v < target ? Math.min(target, st.v + Math.min(TRAFFIC.accel, PARAMS[V.t.p].a)) : Math.max(target, st.v - TRAFFIC.decel);
  if (arc && st.v > 0) {   // off the piece: onto the arc (traffic.js railStep drives it, its lock the junction's)
    ai.arc = arc; ai.turn = ai.dgOut; ai.ang = arc.a0; ai.dgIn = null; arc.o = null; st.x = arc.S[0]; st.y = arc.S[1]; return true; }
  s += g * st.v; q += Math.max(-DGT.ease, Math.min(DGT.ease, ql - q)); [st.x, st.y] = dgXY(s, q, D);
  st.heading = f[2]; st.phi = f[2]; st.yaw = 0; V.tilt = (V.tilt || 0) * 0.8; ai.first = false; return true;
}
function diagRejoin(V) {   // traffic.js rejoinPlan: knocked on a diagonal (off its junctions' streets) — back to the lane of the way it faces
  for (const D of DIAGS) { const r = dgRejoin1(V, D); if (r) return r; } return null; }
function dgRejoin1(V, D) {
  const st = V.st, [s, q] = dgSQ(st.x, st.y, D); if (s < (D.prev ? -D.e0 : 1) || s > D.L - (D.next ? -D.e1 : 1) || Math.abs(q) > D.hw + 1.5) return null;
  if (D.nodes.some((N) => dgOnArm(dgRec(N, D).arms, st.x, st.y))) return null;
  const d = Math.abs(wrap(st.heading - DIRS[D.G][2])) <= 90 ? D.G : D.H, g = dgG(d);
  const lane = D.lanes.reduce((k, c, i) => (Math.abs(g * q - c) < Math.abs(g * q - D.lanes[k]) ? i : k), 0);
  return { d, line: g * D.lanes[lane], lane, dg: true, t: 0, bt: 0 }; }
function diagControl(W, V) {   // traffic.js aiControl: crawl towards a point 1.8 b ahead on its lane along the piece, reverse when it is behind
  const ai = V.ai, rj = ai.rejoin, st = V.st, D = DGDIR[rj.d].S, g = dgG(rj.d), [s, q] = dgSQ(st.x, st.y, D), lat = q - rj.line, herr = wrap(DIRS[rj.d][2] - st.heading);
  if (Math.abs(lat) < 0.06 && Math.abs(herr) < 6) { if (ai.lostT && (rj.retry || BUSREJOIN.on)) { ai.lostT = 0; ai.lostC = null; ai.kn = null; }
    [st.x, st.y] = dgXY(s, rj.line, D); st.heading = DIRS[rj.d][2]; st.phi = st.heading; ai.d = rj.d; ai.lane = rj.lane; ai.dgIn = null;
    ai.rejoin = null; ai.turn = null; ai.turnFor = null; ai.arc = null; ai.off = 0; return null; }
  if (++rj.t > 500) { ai.rejoin = null; ai.lostT = 1; ai.lostC = W.cycle; return null; }
  const [tx, ty] = dgXY(s + g * 1.8, rj.line, D), e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading), a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)];
  let rev = Math.abs(e) > 95; const busy = (sg) => W.veh.some((U) => { if (U === V) return false; const rx = U.st.x - st.x, ry = U.st.y - st.y, ah = (rx * f[0] + ry * f[1]) * sg;
    return ah > 0 && ah < V.t.L / 2 + 0.5 + U.t.L / 2 && Math.abs(rx * f[1] - ry * f[0]) < V.t.W / 2 + 0.15; });
  if (rj.back > 0) { rj.back--; rev = !rev; } else if (busy(rev ? -1 : 1)) { if (++rj.bt > 40 && !busy(rev ? 1 : -1)) { rj.back = 40; rj.bt = 0; } } else rj.bt = 0;
  const sg = rev ? -1 : 1, blocked = busy(sg), slow = st.v < 0.045 && !blocked;
  return { throttle: !rev && slow ? 1 : 0, back: rev && slow ? 1 : 0, brake: blocked || st.v > 0.07 ? 1 : 0, steer: clamp(sg * e / 40, -1, 1) };
}
