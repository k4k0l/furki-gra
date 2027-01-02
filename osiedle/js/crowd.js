// @furki rank=600 core
// @furki export=CROWD,SEP,PEDSTUCK,doorOfBus,newPed,PKSSTOP,townStops,stepTownStops,busAtStop,stopAhead
// @furki switch=BUSPICK url=buspick default=off d=D3140 v=v283 — BUSPICK=1: the passer-by who waits for the estate's bus picked by one draw, not by a sort with a random comparator
// furki sandbox — F6 / K12 / K13 (OWN): crowds and bus stops. A crowd is pedestrians steering to a point and keeping a little space from
// each other (Reynolds-style seek + separation): nobody queues, they fill the gaps like poured sand. At a stop people gather, a bus
// stops with its door at the stop for a time that depends on how many get off and on, those getting off come out of the door one by one
// and spread in a fan over the pavement, those waiting walk to the door and disappear inside.
const CROWD = { sep: 0.26, push: 0.025, walk: 0.05, gather: 0.35, every: 140, maxWait: 7, doorEvery: 7, dwell0: 40, perPax: 9, maxPeds: 52, minPeds: 42, patience: 3500 };
const BUSPICK = { on: CITYSW('buspick', typeof FURKI_BUSPICK !== 'undefined' ? FURKI_BUSPICK : false) };   // D3140 (stepStops): off — see there
const crowdN = (W) => { let n = 0; for (const p of W.peds) if (!p.lud) n++; return n; };   // the cap counts no M7 cyclist (p.lud: their own budget, D645)
const LINE = [{ from: [1, 2], dir: 'W' }, { from: [3, 0], dir: 'W' }, { from: [1, 2], dir: 'N' }, { from: [3, 3], dir: 'E' }];   // the bus line: the road each stop is on (from that junction, that way)
function busTrip(W, V, i, j, inDir) {   // a bus goes round its stops in order: to the junction before the next stop, then along the stop's road
  const ai = V.ai; for (let k = 0; k < LINE.length; k++) { ai.line = ((ai.line ?? Math.floor(W.pR() * LINE.length)) + 1) % LINE.length; const e = LINE[ai.line];
    const head = e.from[0] === i && e.from[1] === j && inDir !== BACK[e.dir] ? [] : planRoute(i, j, inDir, e.from[0], e.from[1], null, null, BACK[e.dir]); if (!head) continue;   // arrive so that it can turn into the stop's road
    const nb = nbrs(e.from[0], e.from[1]).find((q) => q[2] === e.dir); if (!nb) continue; ai.trip = { to: [nb[0], nb[1]], path: [...head, { i: e.from[0], j: e.from[1], dir: e.dir }], t0: W.cycle, from: [i, j], via: [] }; return true; }
  return false;
}
function placeStops(W) {   // our own layout: kerb-side stops on four lanes buses use (each with a pavement on its kerb side — the bottom road has none to the south)
  const mk = (id, axis, road, dir, at) => { const [ox, oy] = laneOff(dir), lx = axis === 'h' ? at : road + ox, ly = axis === 'h' ? road + oy : at, kx = Math.sign(ox) * 1.1, ky = Math.sign(oy) * 1.1;
    return { id, dir, x: lx, y: ly, px: lx + kx, py: ly + ky, nx: Math.sign(ox), ny: Math.sign(oy) }; };   // (px, py): the waiting spot on the pavement, (nx, ny): towards the kerb side
  W.stops = [mk(0, 'h', HROADS[2], 'W', 7), mk(1, 'h', HROADS[0], 'W', 27), mk(2, 'v', VROADS[1], 'N', 23.5), mk(3, 'h', HROADS[3], 'E', 35)];
}
const doorOfBus = (V) => { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], fw = V.t.door ?? 0.05, sd = V.t.W / 2 + 0.15; return [V.st.x + r[0] * sd + f[0] * fw, V.st.y + r[1] * sd + f[1] * fw]; };
function stopAhead(W, V) {   // the next stop in this bus's lane, with how far its door still has to go
  if (!V.t.bus || !V.ai || V.ai.arc || !W.stops) return null; const [dx, dy] = DIRS[V.ai.d], fw = V.t.door ?? 0.05;
  for (const s of W.stops) { if (s.dir !== V.ai.d || V.ai.served === s.id) continue; const lat = dx ? Math.abs(V.st.y - s.y) : Math.abs(V.st.x - s.x); if (lat > 0.9) continue;   // (0.9: also while pulling in to the bay, Z57)
    const along = (s.x - V.st.x) * dx + (s.y - V.st.y) * dy - fw; if (along > -0.2 && along < 3) return { s, along }; }
  return null;
}
function busAtStop(W, V, target) {   // called from the rails: slow to the stop, then dwell while people get off and on
  // Z57: into the bay while slowing   // (Z93: 3.2, the eased S needs the room)
  const ai = V.ai; if (ai.dwell > 0) return 0; const k = stopAhead(W, V); ai.bayIn = !!k && k.along < 3.2; if (!k) return target;
  if (k.along > 0.05) return Math.min(target, Math.max(0.02, k.along * 0.15));
  const off = Math.min(V.pax ?? 0, 1 + Math.floor(W.pR() * 4)), on = W.peds.filter((p) => p.mode === 'busWait' && p.stop === k.s.id).length;
  const d0 = k.s.pks ? PKSSTOP.dwell : CROWD.dwell0;   // (Z267: a board's PKS stop stands longer)
  ai.dwell = d0 + CROWD.perPax * (off + on); ai.alight = off; ai.atStop = k.s.id; ai.doorT = 0;
  ai.yieldT = ai.dwell + 12; return 0;   // a bus bay: it pulls in to the kerb (the yield offset) so traffic passes
}
function newPed(W, x, y, mode) { const COLS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
  const p = paceBorn(W, { x, y, h: 0, spd: CROWD.walk, col: COLS[Math.floor(W.pR() * 6)], mode, lot: LOTS[0], dir: 1, ci: 0,
  tx: x, ty: y, timer: 0, cool: 0, pid: (W.nextPid = (W.nextPid || 0) + 1) }); W.peds.push(p); return p; }   // AI-F0: a person's own number (Z169: his pace)
const STEER0 = Object.freeze({ veh: Object.freeze([]) });   // (steer's walls only — pushOutCircle reads its W.veh and nothing else of it: one, not a new one a call — v283perfC)
function steer(W, p, tx, ty, spd, stopR, settle = p.mode === 'busWait') {   // seek the target, keep apart from neighbours, walls push out; settle: stop where someone already stands in the way
  let vx = 0, vy = 0; const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
  let blocked = false; const ux = d > 1e-6 ? dx / d : 0, uy = d > 1e-6 ? dy / d : 0;
  const L = W.peds; for (let i = 0; i < L.length; i++) { const q = L[i]; if (q === p || q.mode === 'dead' || q.mode === 'gone') continue; const ex = p.x - q.x, ey = p.y - q.y, e = Math.hypot(ex, ey);
    if (e >= CROWD.sep + 0.06 || e < 1e-6) continue;
    if (-(ex * ux + ey * uy) / e > 0.6 && q.mode === p.mode) blocked = true;   // someone already stands between me and the spot: settle here (sand, not a queue)
    if (e < CROWD.sep) { vx += ex / e * CROWD.push * (1 - e / CROWD.sep) * 2; vy += ey / e * CROWD.push * (1 - e / CROWD.sep) * 2; } }
  if (d > stopR && !(blocked && settle)) { vx += ux * spd; vy += uy * spd; }
  const m = Math.hypot(vx, vy); if (m > spd * 1.2) { vx *= spd * 1.2 / m; vy *= spd * 1.2 / m; }
  if (m > 0.004) { p.h = Math.atan2(vx, vy) / D2R; p.walking = true; } else p.walking = false;
  const o = pushOutCircle(p.x + vx, p.y + vy, 0.09, STEER0); p.x = o[0]; p.y = o[1]; if (inWater(p.x, p.y)) { p.x -= vx; p.y -= vy; }
  return d;
}
function stepCrowdPed(W, p) {   // modes: busWait (gather at the stop), board (to the door), alight (out in a fan, then off on the rings)
  if (p.mode === 'busWait') { if (OFERTA.on && ofStoi(W, p)) { if (++p.waitT > CROWD.patience) reroute(p); return true; }   // (D2907: still, between his looks — oferta.js)
    const s = W.stops[p.stop], bus = OFERTA.on ? ofBusAt(W, s.id) : W.veh.find((V) => V.ai && V.ai.dwell > 0 && V.ai.atStop === s.id); if (++p.waitT > CROWD.patience) { reroute(p); return true; }   // gives up after a while
    if (bus && bus.ai.alight <= 0) { request(W, p, 'board'); if (p.ofSiad) p.ofSiad = false; p.bus = bus; return true; }
    if (p.lawka != null && typeof ofSeat === 'function') { const [bx, by] = ofSeat(s, p.lawka); if (p.ofSiad && p.x === bx && p.y === by) { p.ofSt = true; return true; }   // (seated: stays)
      p.ofSiad = steer(W, p, bx, by, CROWD.walk, 0.03, false) < 0.06; p.ofSt = false;   // v285a (D2902): his seat on
      if (p.ofSiad) { p.x = bx; p.y = by; p.h = Math.atan2(-s.nx, -s.ny) / D2R; } } else { if (p.ofSiad) p.ofSiad = false;
      steer(W, p, s.px, s.py, p.run ? p.spd : CROWD.walk, CROWD.gather); if (OFERTA.on) p.ofSt = !p.walking; }   // the
    // shelter's bench, facing the street (oferta.js ofLawka); the rest as before (Z169: a runner — the bus is coming)
    if (s.deep == null) { s.deep = 3; for (let q = 0.85; q < 3; q += 0.05) { const x = s.x + s.nx * q, y = s.y + s.ny * q; if (inWater(x, y) || FIXED.some((F) => x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1)) { s.deep = Math.max(0.9, q - 0.05); break; } } }   // how deep the pavement is behind this stop (to the building face)
    const k = (p.x - s.x) * s.nx + (p.y - s.y) * s.ny, kk = clamp(k, 0.85, s.deep); if (kk !== k) { p.x += s.nx * (kk - k); p.y += s.ny * (kk - k);
      for (const q of W.peds) { if (q === p || q.mode !== 'busWait' || q.stop !== p.stop) continue; const e = Math.hypot(p.x - q.x, p.y - q.y); if (e >= CROWD.sep) continue;
        const sg = (p.x - q.x) * s.ny - (p.y - q.y) * s.nx >= 0 ? 1 : -1; p.x += s.ny * sg * (CROWD.sep - e); p.y -= s.nx * sg * (CROWD.sep - e); } }   // v63 (k13): pressed
    // onto the kerb line or the wall behind, someone slides along it out of the next one's way (a newcomer landed on someone waiting)
    // the group stays on the pavement: never spills into the lane, never pressed into the wall behind (someone pushed half through a building came out in the hospital alley, Z13 test)
    return true; }
  if (p.mode === 'board') { const V = p.bus; if (!V || !W.veh.includes(V) || !((V.ai && V.ai.dwell > 0) || (!V.ai && zmpBusOpen(W, V)))) { request(W, p, 'busWait'); return true; }
    const [dx, dy] = doorOfBus(V); if (steer(W, p, dx, dy, p.run ? p.spd : CROWD.walk * 1.3, 0.05) < 0.16) { request(W, p, 'gone'); V.pax = (V.pax ?? 0) + 1; } return true; }
  if (p.mode === 'alight') { if (steer(W, p, p.tx, p.ty, CROWD.walk, 0.08) < 0.12 || --p.timer <= 0) reroute(p); return true; }
  return false;
}
function stepStops(W) {
  if (!W.stops) return;
  for (const V of W.veh) { const ai = V.ai; if (!ai || !(ai.dwell > 0)) continue; ai.dwell--;   // people out of the door one by one, fanning out
    if (ai.alight > 0 && ++ai.doorT >= CROWD.doorEvery) { ai.doorT = 0; ai.alight--; V.pax = Math.max(0, (V.pax ?? 0) - 1); const [dx, dy] = doorOfBus(V), s = W.stops[ai.atStop];
      if (crowdN(W) < CROWD.maxPeds) { const a = Math.atan2(s.nx, s.ny) + (W.pR() - 0.5) * 2.1, r = 0.8 + W.pR() * 0.9, p = newPed(W, dx, dy, 'alight'); p.tx = dx + Math.sin(a) * r;
        p.ty = dy + Math.cos(a) * r; p.timer = 160; } }
    if (ai.dwell === 0) { ai.served = ai.atStop; ai.atStop = null; } }
  for (const V of W.veh) if (V.t.bus && V.ai && V.ai.served != null && !(V.ai.dwell > 0)) { const s = W.stops[V.ai.served]; if (Math.hypot(V.st.x - s.x, V.st.y - s.y) > 5) V.ai.served = null; }   // gone past: next time round it stops again
  if (W.cycle % CROWD.every === 0) for (const s of W.stops) {   // now and then a passer-by decides to take the bus
    if (W.peds.filter((p) => p.mode === 'busWait' && p.stop === s.id).length >= CROWD.maxWait) continue;
    const P = W.peds.filter((q) => q.mode === 'walk' && !q.busk && !q.dog && Math.hypot(q.x - s.px, q.y - s.py) < 6);
    const p = !P.length ? null : BUSPICK.on ? P[Math.floor(W.pR() * P.length)] : P.sort(() => W.pR() - 0.5)[0];   // v283 (D3140)
    if (p) { request(W, p, 'busWait'); p.stop = s.id; p.waitT = 0; } }   // (D3140: the sort's random comparator — how often and in what order sort calls it is
  // the engine's own (node 22 ≠ node 25): the estate's trace parts between the two machines at step 0. BUSPICK: one draw, the same on every engine —
  // off: its new trace of the estate flips z245_crew (5) and z157_gate (a unit home) — those first, then on, with a full regression)
  // the street fills up again (out of sight)
  if (W.cycle % 20 === 0 && W.peds.filter((p) => p.mode !== 'dead' && p.mode !== 'gone').length < CROWD.minPeds) { const me = rojAt(W); W.peds.push(spawnPed(W, W.R, ['p1', 'p2',
    'p3', 'p4', 'p5', 'p6'][Math.floor(W.pR() * 6)], false, [me.x, me.y])); }
}
// Z267 (18.12, own — the night audit of v230, package D; D208): a town board with a bus stop in its data (map_wies.js centre.stop, the
// PKS shelter) — buses drove past it at cruise, the town's buses have no line (trips as a car). Now the stop is one of W.stops, on the lane
// of the street nearest to it on its side (right-hand traffic): a bus whose trip passes it pulls in (busAtStop, as the estate's K13 line),
// stands PKSSTOP.dwell steps (4 s) with its doors lit, those it carries get off, walkers near the shelter wait and get on, then it drives on.
// No line and no refill of the street (the estate's stepStops): the trips stay as they were. Boards without a stop in their data
// (miasto, zatoka) never have it on (MAPCAP.busStop).
const PKSSTOP = { on: !!MAPCAP.busStop,
  dwell: 92, kerb: 1.1 };   // dwell: 4 s at CPS 23; kerb: the waiting spot off the lane's centre (as placeStops), never past the shelter's point
function townStops() {   // → W.stops of a town board: its data's stop on the nearest street's kerb lane on the stop's side
  if (!PKSSTOP.on) return []; const out = [];   // (Z379, zport D516: and its kit's stops — the same kind, KIT.busStops)
  for (const S of [CITY.centre.stop, ...((KIT && KIT.busStops) || [])]) { const s = townStop(S, out.length, !out.length); if (!s) { if (!out.length) return []; continue; } out.push(s); }
  return out;
}
function townStop(S, id, pks) {   // one stop of a board: on the nearest street's kerb lane on its side (null: no street by it); pks — the PKS stop
  // (its own shelter in the village's data, its longer dwell; a kit's stop: the estate's shelter and sign — view_actors.js, CROWD.dwell0)
  const [sx, sy] = S.at; let R = null, e = Infinity;
  for (const Q of CITYRUNS) { const at = Q.hz ? sx : sy, d = Math.abs((Q.hz ? sy : sx) - Q.c); if (at >= Q.a && at <= Q.b && d < e) { R = Q; e = d; } }
  if (!R) return null; const sg = Math.sign((R.hz ? sy : sx) - R.c) || 1, dir = R.hz ? (sg > 0 ? 'W' : 'E') : (sg > 0 ? 'N' : 'S');   // right-hand traffic
  const [ox, oy] = cityLaneOff(dir, sx, sy), x = R.hz ? sx : R.c + ox, y = R.hz ? R.c + oy : sy, nx = R.hz ? 0 : sg, ny = R.hz ? sg : 0;
  const k = Math.min(PKSSTOP.kerb, Math.abs((R.hz ? sy - y : sx - x)) - 0.3);
  return { id, dir, x, y, px: x + nx * k, py: y + ny * k, nx, ny, pks, name: S.name, c: R.c };   // (c: its street's line — kit_town.js W.busLine)
}
function stepTownStops(W) {   // the doors at a board's stop: dwell, people off one by one, walkers near it decide to wait (stepStops without the estate's refill)
  if (!W.stops.length) return;
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; const ai = V.ai; if (!ai || !(ai.dwell > 0)) continue; ai.dwell--; const s = W.stops[ai.atStop];
    if (ai.alight > 0 && ++ai.doorT >= CROWD.doorEvery) { ai.doorT = 0; ai.alight--; V.pax = Math.max(0, (V.pax ?? 0) - 1); const [dx, dy] = doorOfBus(V);
      if (crowdN(W) < CROWD.maxPeds) { const a = Math.atan2(s.nx, s.ny) + (W.pR() - 0.5) * 2.1, r = 0.8 + W.pR() * 0.9, p = newPed(W, dx, dy, 'alight');
        p.tx = dx + Math.sin(a) * r; p.ty = dy + Math.cos(a) * r; p.timer = 160; } }
    if (ai.dwell === 0) { ai.served = ai.atStop; ai.atStop = null; ai.yieldT = 0; ai.stopT = 0; } }   // (a planned stop: off the kerb, the gridlock count anew)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.t.bus && V.ai && V.ai.served != null && !(V.ai.dwell > 0)) { const s = W.stops[V.ai.served]; if (Math.hypot(V.st.x - s.x, V.st.y - s.y) > 5) V.ai.served = null; } }
  if (W.cycle % CROWD.every === 0 && W.peds.filter((p) => p.mode === 'busWait').length < CROWD.maxWait) {   // now and then a passer-by by the shelter waits for the bus
    for (let j$0 = 0, A$0 = W.stops; j$0 < A$0.length; j$0++) { const s0 = A$0[j$0];
      const p = W.peds.filter((q) => q.mode === 'walk' && !q.busk && !q.dog && !q.role && !q.crew && Math.hypot(q.x - s0.px, q.y - s0.py) < 6)[0];
      if (p) { request(W, p, 'busWait'); p.stop = s0.id; p.waitT = 0; break; } } }   // (Z379: every stop of the board — the first with a passer-by)
}
// Z169 fixes (OWN): PEDSTUCK — a walker crossing the street into a bus that stood on him (its turn waiting for him) was pushed out of it
// every step, gained and lost a hundredth, and never counted as stuck: both stood for good (city_traffic seed 7: 4555 c). On a step a
// vehicle pushed him out, his progress counts against the nearest he has been — after 25 such steps he goes back; other steps as before.
const PEDSTUCK = { on: true };
// Z13 (OWN, F6): walkers keep a little apart and pass each other on the right (people in a crowd — listeners, the queue at the van, the
// bus stop — keep their own spacing, K12)
// standing people stay as they stand (a packed group is packed: K11)
const SEP = { r: 0.22, near: 0.6, right: 0.012, stand: 0.12 }, SEPM = new Set(['walk', 'cross']),
  STANDM = new Set(['busWait', 'listen', 'chat', 'gawk', 'gather', 'sit', 'couple', 'fest']);   // (Z117 slice 11: on a
// square; Z190: on a seat, hand in hand)
const dgCarr = (x, y) => { const D = diagSeg(x, y); if (!D) return false; const [s, q] = dgSQ(x, y, D); return s > 0 && s < D.L && Math.abs(q) < D.hw - 0.1; };
function separatePeds(W) {
  const P = W.peds.filter((p) => SEPM.has(p.mode) && !p.scoot);   // scooter riders weave round people their own way (K14)
  const FW = (x, y) => (WALLGRID.on ? fixedNear(x - 0.09, y - 0.09, x + 0.09, y + 0.09) : FIXED);   // (Z231 WALLGRID, props.js: the boxes near — the same answer)
  const move = (p, dx, dy) => { const x = p.x + dx, y = p.y + dy; if (inWater(x, y) || FW(x, y).some((F) => x > F.x0 - 0.09 && x < F.x1 + 0.09 && y > F.y0 - 0.09 && y < F.y1 + 0.09)) return;
    if (DGON && dgCarr(x, y) && !dgCarr(p.x, p.y)) return; p.x = x; p.y = y; };   // (Z268: never off a pavement onto a diagonal's carriageway — z5_ukosy)
  for (let a = 0; a < P.length; a++) { const p = P[a]; let px = p.x, py = p.y;   // zwyd: his place read once, again after he moved
    for (let b = a + 1; b < P.length; b++) { const q = P[b], dx = q.x - px, dy = q.y - py;
    if (Math.abs(dx) >= SEP.near || Math.abs(dy) >= SEP.near) continue; const d = Math.hypot(dx, dy); if (d >= SEP.near) continue;   // zperf (D406): far on an axis
    const hp = p.h * D2R, hq = q.h * D2R, fp = [Math.sin(hp), Math.cos(hp)], fq = [Math.sin(hq), Math.cos(hq)];
    if (fp[0] * fq[0] + fp[1] * fq[1] < -0.3 && (dx * fp[0] + dy * fp[1]) > 0) { move(p, fp[1] * SEP.right, -fp[0] * SEP.right); move(q, fq[1] * SEP.right, -fq[0] * SEP.right); }   // face to face: both keep right
    if (d < SEP.r) { const m = (SEP.r - d) / 2, ux = d > 1e-3 ? dx / d : 1, uy = d > 1e-3 ? dy / d : 0; move(p, -ux * m, -uy * m); move(q, ux * m, uy * m); }   // too close: apart
    px = p.x; py = p.y; } }   // (at most 0.11 b each)
  // v63 (OWN, k13): a walker steps round people standing (a group at the stop, the busker's audience, a chat, gawkers) — only the walker moves;
  // before, a passer-by walked straight through them (and, picked to wait, stood on someone)
  const S = W.peds.filter((q) => STANDM.has(q.mode)), ns = S.length, SX = new Float64Array(ns), SY = new Float64Array(ns);   // zwyd: the standing
  for (let k = 0; k < ns; k++) { SX[k] = S[k].x; SY[k] = S[k].y; }   // people's places once (only the walkers move below — the two sets of modes are apart)
  for (let it = 0; it < 2; it++) for (const p of P) { let px = p.x, py = p.y; for (let k = 0; k < ns; k++) {   // two passes: out of one person, not into the next one of a dense group
    const dx = px - SX[k], dy = py - SY[k]; if (Math.abs(dx) >= SEP.stand || Math.abs(dy) >= SEP.stand) continue;   // zperf (D406): far on an axis
    const d = Math.hypot(dx, dy); if (d >= SEP.stand) continue;
    const ux = d > 1e-3 ? dx / d : 1, uy = d > 1e-3 ? dy / d : 0, m = SEP.stand - d, x0 = p.x, y0 = p.y, hr = p.h * D2R;
    // v64: a little to the walker's right too (keep right), and only as close as 0.12 b: people at a stop stand 0.26 b apart, a passer-by
    // squeezes between them — at 0.22 b, pushed straight back as fast as he walked, he stalled behind the busker's audience or in a stop's group
    const rx = Math.cos(hr), ry = -Math.sin(hr); move(p, ux * m + rx * m * 0.5, uy * m + ry * m * 0.5);
    if (p.x === x0 && p.y === y0) { move(p, ux * m, 0); move(p, 0, uy * m); }   // the way aside is a wall: slide along it (walls are rectangles)
    px = p.x; py = p.y; } }   // (zwyd: his place after the push)
}
