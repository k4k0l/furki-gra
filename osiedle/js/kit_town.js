// @furki rank=1027 core
// @furki export=kitWorld,kitLane,kitNode,kitBusTrip,kitGarbTrip,garbAtBin,kitBinStop,townCracks,kitBooths,kitTipSpots,KITTOWN,kitDorm,kitTake,kitNear
// @furki phase=kitDorm | F2 przed ruchem aut | miasto | przy KIT (Z379, zport D513), co 10 kroków: pojazdy zestawu i grajek bez gracza w promieniu 28 b wychodzą z W.veh / W.peds do W.kitDorm, wracają, gdy ktoś podejdzie
// @furki phase=townCracks | F6 ruch uliczny i służby | miasto | przy KIT z cementownią (Z379, zport D514): ciężkie koła kruszą chodnik przy graczach, pęknięty kawałek poza wzrokiem dostaje ekipę drogową, jej koniec go naprawia
// furki — Z379 / Z387 (zport, D513–D516, OWN): the estate's kit put on a town board by its data (map_zatoka_k.js, read through KIT —
// map_registry.js). Nothing of a feature's own behaviour lives here — each feature runs its own module as on the estate (icecream.js, cargo.js,
// busker.js, magnet.js, tow.js, surface.js, concrete.js, phone.js, crowd.js); this file only puts its things where the board's data says, in the
// town's terms: a street's lane and the junction behind a spot (kitLane), a junction by its place (kitNode), the vehicles parked or on their way at
// the start (kitWorld: world_city.js newCityWorld), and the town's side of three features — cracked slabs reported to the town's road crews
// (townCracks: the estate's cement crew is a van from its works, the town's crews come on foot, crews.js ROADJOB), the booths that ring near a
// player and the tip's spots round him (phone.js: the courier game's graph is the estate's). The kit's vehicles (the ice-cream van, the melon van,
// the parked trucks) are never recycled as traffic nor taken as left behind (KEEP 'kit'): they are the board's, as its buildings.
const KITTOWN = { tipNear: 6, tipFar: 22, crackNear: 30, wake: 28, busReach: 40, uid: 4e6, seed: 9379 };
// v251 (z300 / z230 red, measured: the kit's 7 vehicles took W.nextUid 1–7, so every car of the traffic was born with a number 7 higher — another
// driver (traits.js drvOf(seed, uid)), other mistakes (jx_zones.js hashes the uids) — and the busker's birth drew from the people's stream: the
// whole town reshuffled by things parked 100 b away, the crashes at your traffic place 2.6 → 10.3 an hour): the kit's vehicles and people get
// their own numbers past the traffic's (as jobs.js 1e6, the wedding 2e6, the venues 3e6) and the busker his own stream (as the ferry's, ferry.js)
function kitUid(W) { return KITTOWN.uid + (W.kitUid = (W.kitUid || 0) + 1); }
KEEP.def('kit', (W, V) => !!V.kit, ['recycle', 'left']);
function kitLane(x, y, d) {   // a spot by a street's line (x, y on its line, d the way the lane runs) → its lane's point, its heading and the junction behind it
  const hz = d === 'E' || d === 'W', c = hz ? y : x, u = hz ? x : y, s = hz ? DIRS[d][0] : DIRS[d][1], L = CITYNET.lines.get((hz ? 'h' : 'v') + c) || [];
  let N = null; for (const P of L) { const a = hz ? P.x : P.y; if ((a - u) * s <= 0 && (!N || Math.abs(a - u) < Math.abs((hz ? N.x : N.y) - u))) N = P; }
  const [ox, oy] = cityLaneOff(d, hz ? u : c, hz ? c : u, 0);
  return { from: N ? [N.i, N.j] : null, x: hz ? u : c + ox, y: hz ? c + oy : u, h: DIRS[d][2] };
}
function kitNode(x, y) { for (const N of CITYNET.nodes.values()) if (Math.abs(N.x - x) < 0.05 && Math.abs(N.y - y) < 0.05) return [N.i, N.j]; return null; }   // a junction by its place
const kitSt = (x, y, h, v = 0) => ({ v, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 });
const kitRest = (p) => { p.sleep = true; p.sx = p.x; p.sy = p.y; return p; };   // a prop put down at rest as the street's (street_props.js: one shape — D518)
function kitWorld(W) {   // world_city.js newCityWorld: the kit's things at the start
  const K = KIT; if (!K) return;
  ROUTE_EXTRA = null;   // (a fresh world: no shut lane of another world in this process — surface.js keeps one cost for the routes; zmg7's replay found it)
  if (MAPCAP.icecream) { const S = K.icecream, s = kitLane(...S.start);   // K18: its spots, its line of junctions, the van on Plażowa
    W.iceSpots = S.spots.map(([x, y, d], id) => { const e = kitLane(x, y, d); return { id, dir: d, x: e.x, y: e.y }; });
    W.iceLine = S.spots.map(([x, y, d]) => ({ from: kitLane(x, y, d).from, dir: d }));
    W.veh.push({ uid: kitUid(W), id: 'ICE', t: VT.ICE, st: kitSt(s.x, s.y, s.h), dmg: 0, state: 'ok', kit: true,
      ai: { lane: 0, d: S.start[2], turn: null, arc: null, wait: 0, hit: 0, cruise: 0.11, ice: true } }); W.tripStats.spawned++; }
  if (MAPCAP.cargo) { const C = K.cargo, s = kitLane(...C.van), [fx, fy, fh] = C.fork;   // K20: the melon van; K40: the forklift and its crates
    W.vanEnds = C.ends.map(([x, y]) => kitNode(x, y)); W.vanAt = { x: s.x, y: s.y, h: s.h, d: C.van[2], dir: C.van[2], from: s.from }; spawnVan(W);   // (from, dir: its kerb's lane — cargo.js vanTrip)
    W.veh.push({ uid: kitUid(W), id: 'FORK', t: VT.FORK, st: kitSt(fx, fy, fh), dmg: 0, state: 'ok', kit: true });
    for (let k = 0; k < 3; k++) kitRest(addProp(W, 'crate', fx - 1.1 - k * 0.45, fy + 0.05)); }
  if (MAPCAP.magnet) W.junk = K.magnet.junk.map(([x, y, h]) => ({ x, y, h, car: { id: 'C', t: VT.C, st: kitSt(x, y, h), dmg: 1, state: 'wreck', ai: null } }));   // K29: the pile
  if (MAPCAP.tow) for (const T of K.tow.parked) { const [x, y, h] = T.at, V = { uid: kitUid(W), id: 'TOW', t: VT.TOW, st: kitSt(x, y, h), dmg: 0, state: 'ok', kit: true };   // K29/K30
    if (T.ramp) V.ramp = true; if (T.rare) V.cargoCar = { id: 'RARE', t: VT.RARE, st: kitSt(x, y, h), dmg: 0, state: 'ok', ai: null }; W.veh.push(V); }
  if (MAPCAP.surface) { const A = K.surface, e = kitLane(A.x0, A.street, A.dir), y = e.y;   // K33: the soft lane, its cones, the roller
    W.asph = { x0: A.x0, x1: A.x1, y0: y - 0.75, y1: y + 0.75, y, softT: ASPH.soft, edge: [[...kitNode(...A.node), A.dir]], cones: [] }; W.ruts = [];
    for (const cx of [A.x0 - 0.4, A.x1 + 0.4]) for (const dy of [-0.3, 0.3]) { const c = kitRest(addProp(W, 'cone', cx, y + dy)); c.block = true; W.asph.cones.push({ c }); }
    W.veh.push({ uid: kitUid(W), id: 'ROLLER', t: VT.ROLLER, st: kitSt(A.x0 + 0.7, y, 90), dmg: 0, state: 'ok', roller: { dir: 1 }, kit: true }); }
  if (MAPCAP.cement) { const [x, y, h] = K.cement.mixer, [bx, by] = K.cement.base;   // K36: the mixer at the works, its refill
    W.veh.push({ uid: kitUid(W), id: 'MIX', t: VT.MIX, st: kitSt(x, y, h), dmg: 0, state: 'ok', load: CONC.load, kit: true }); W.kitCem = { lx: bx, ly: by }; W.cracks = W.cracks || []; }
  if (K.busStops) W.busLine = W.stops.map((s) => { const hz = s.dir === 'E' || s.dir === 'W', e = hz ? kitLane(s.x, s.c, s.dir) : kitLane(s.c, s.y, s.dir);   // D538
    return e.from ? { id: s.id, dir: s.dir, x: s.x, y: s.y, from: e.from } : null; }).filter(Boolean);
  if (MAPCAP.busker) { const [x, y] = K.busker.at, pR = W.pR, n0 = W.nextPid; W.pR = rng(KITTOWN.seed); W.nextPid = kitUid(W) - 1;   // (his own number, stream)
    const p = newPed(W, x, y, 'walk'); W.pR = pR; W.nextPid = n0; p.busk = true; p.col = 'p3';   // K16: on his pavement
    W.busker = { p, coins: BUSK.coins0, state: 'walk', walkT: 0, from: [-99, -99] }; setUp(W, W.busker); kitRest(W.busker.case); }
  if (K.miejsca && typeof miejsceWorld === 'function') miejsceWorld(W);   // Z366 (zreag, D600): the big places' parked cars (miejsce.js)
}
// D538 (OWN, the zport review: standing 6000 steps at each kit stop no bus stood there once — the town's buses drive trips as cars, and none
// passed westbound, the way both stops face; the PKS stop's 14 boarded came from the village's buses by chance): on a board with stops in its
// kit, a bus picking its next trip goes to the nearest stop within KITTOWN.busReach b of the junction it is at (not the one it went to last),
// arriving on the stop's lane its way (as the estate's line, crowd.js busTrip) — so a bus of the traffic round you comes to the stop you wait at;
// none that near — a trip as before. No draw of W.R: the choice is the geometry's.
function kitBusTrip(W, V, i, j, inDir) {
  const A = CITYNET.nodes.get(CITYNET.key(i, j)), ai = V.ai; if (!A) return false; let e = null, bd = KITTOWN.busReach;
  if (OFERTA.on) ai.busTo = null;
  for (const s of W.busLine) { const d = Math.hypot(s.x - A.x, s.y - A.y); if (s.id !== ai.busLast && d < bd && !(OFERTA.on && (s.id === ai.busLast2 || kitBusTo(W, V, s)))) { bd = d; e = s; } }
  if (!e) return false; if (!kitLaneTrip(W, V, i, j, inDir, e)) return false; if (OFERTA.on) { ai.busLast2 = ai.busLast; ai.busTo = e.id; } ai.busLast = e.id; return true;
}
// v285a (D2907, OWN — PRZYST's cost, D2906): two stops near each other (Hotelowa and Aleja by your start) took every bus round you to and fro
// between them for good (seed 11: three buses within 30 b of you for 2400 steps — the traffic never let them go out of sight). With OFERTA on a
// bus goes to neither of the last two stops it went to, nor to one within KITTOWN.busReach b of a stop another bus is on its way to (ai.busTo:
// one bus at a time for stops that near each other)
// v283fixB (D3100, OWN): the stop itself is not „near” it — a bus on its way to stop s held s from every other bus for its whole trip, and a
// trip to a kit stop can take 1000 steps and more (its lane's way round the blocks; zport seed 7: „Blokowisko” had no bus in 3000 steps, three
// buses one after another holding it while looping). Another bus may go to the same stop (as v284); the pair of near stops keeps one bus at a time.
function kitBusTo(W, V, s) { for (const U of W.veh) { if (U === V || !U.ai || !U.t.bus || U.ai.busTo == null) continue; const q = W.stops[U.ai.busTo];   // (a stop
    if (q && q.id !== s.id && Math.hypot(q.x - s.x, q.y - s.y) < KITTOWN.busReach) return true; } return false;   // near it taken: the next bus for these stops
}   // waits its turn)
function kitLaneTrip(W, V, i, j, inDir, e) { const t = laneTripOf(W, i, j, inDir, e); if (!t) return false; V.ai.trip = t; return true; }   // → onto that lane
function laneTripOf(W, i, j, inDir, e) {   // a trip from junction (i, j) onto a spot's lane its way (e: from — the junction behind it, dir), past the spot (null: none)
  const [fi, fj] = e.from, head = fi === i && fj === j && inDir !== BACK[e.dir] ? [] : planRoute(i, j, inDir, fi, fj, null, null, BACK[e.dir]); if (!head) return null;
  const nb = nbrs(fi, fj).find((q) => q[2] === e.dir); if (!nb) return null;
  return { to: [nb[0], nb[1]], path: [...head, { i: fi, j: fj, dir: e.dir }], t0: W.cycle, from: [i, j], via: [] }; }
// D542 (OWN; Z379 „śmieciarka”, D519 (2) no longer left out — the normal-play check of 22.12: the depot's garbage truck drove 300 b in 5800 steps
// and passed 3 bins, emptying none): on a board with garbRound in its kit, the MPO depot's garbage truck (gates.js DEPOT) goes round the bins as
// the estate's (garbage.js K27): picking its next trip it drives to the nearest bin within garbRound.reach b of its junction that stands on a
// street's pavement on its kerb side (right-hand traffic: a street run, the bin up to garbRound.kerb b past its kerb, not by a junction, a
// one-way street only its way), slows to it, stands GARB.work steps pulled in (as a bus at its stop), empties it and the rubbish round it,
// then the next — never the same bin twice in its round; none that near: a trip as before. No draw of W.R: the choice is the geometry's.
function kitBinStop(x, y) {   // a bin's pavement → the lane beside it, its way, and the junction behind (null: on no street's pavement)
  let best = null; const k = KIT.garbRound.kerb;
  for (const R of CITYRUNS) { const t = R.hz ? x : y, s = (R.hz ? y : x) - R.c, off = Math.abs(s) - R.w / 2; if (t < R.a + 1.5 || t > R.b - 1.5 || off < 0 || off > k || R.o.bridge) continue;
    const d = R.hz ? (s > 0 ? 'W' : 'E') : (s > 0 ? 'N' : 'S'); if (R.o.cls === 'one' && R.o.dir !== d) continue; if (!best || off < best.off) best = { R, t, d, off }; }
  if (!best) return null; const R = best.R, e = R.hz ? kitLane(best.t, R.c, best.d) : kitLane(R.c, best.t, best.d); return e.from ? { dir: best.d, from: e.from } : null; }
function kitGarbTrip(W, V, i, j, inDir) {   // trips.js newTrip: the depot's garbage truck to its next bin (t.lane: off its way it plans anew to the same bin)
  const A = CITYNET.nodes.get(CITYNET.key(i, j)), ai = V.ai, t = ai.trip; if (!A) return false; const done = ai.binsDone || (ai.binsDone = []);
  if (ai.binGo) { const b = ai.binGo; ai.binGo = null;   // (the trip ends at the junction past the bin: decided just after the one before it — the bin still ahead)
    if (t && t.to[0] === i && t.to[1] === j) { if (!b.gone && binOn(V, b, 40)) ai.binNow = b; else done.push(b); }
    else { const s = !b.gone && t && t.lane && (ai.binTry = (ai.binTry || 0) + 1) <= 1 && kitBinStop(b.x, b.y);   // off its way: the same bin anew, once
      if (s && kitLaneTrip(W, V, i, j, inDir, s)) { ai.binGo = b; ai.trip.lane = true; return true; } done.push(b); } }
  const R = KIT.garbRound.reach, near = [];
  for (const b of W.props) { if (b.kind !== 'bin' || b.gone || b === ai.binNow || done.includes(b)) continue; const d = Math.hypot(b.x - A.x, b.y - A.y); if (d < R) near.push([d, b]); }
  near.sort((p, q) => p[0] - q[0]); let best = null;   // (of the 6 nearest, the shortest way there: one across an avenue is a loop round a block)
  for (const [, b] of near) { const s = kitBinStop(b.x, b.y), T = s && laneTripOf(W, i, j, inDir, s); if (!T) continue; const L = tripLen(A, T);
    if (!best || L < best.L) best = { b, T, L }; if (near.indexOf(near.find((q) => q[1] === b)) >= 5) break; }
  if (!best) return false; ai.trip = best.T; ai.trip.lane = true; ai.binGo = best.b; ai.binTry = 0; return true; }
function tripLen(A, T) { let L = 0, P = A; for (const s of [...T.path.map((q) => CITYNET.nodes.get(CITYNET.key(q.i, q.j))), CITYNET.nodes.get(CITYNET.key(...T.to))]) {
  if (s) { L += Math.abs(s.x - P.x) + Math.abs(s.y - P.y); P = s; } } return L; }   // (along the streets: the junctions' steps)
function binOn(V, b, far = 3) {   // the bin beside the truck's lane ahead (its kerb side, up to `far` b on)
  const [dx, dy] = DIRS[V.ai.d], ex = b.x - V.st.x, ey = b.y - V.st.y, along = ex * dx + ey * dy, lat = ex * dy - ey * dx;
  return lat > 0.3 && lat < KIT.garbRound.kerb + 3 && along > -0.3 && along < far ? along : null; }
function garbAtBin(W, V, target) {   // traffic.js: the truck at the bin on its lane — slows to it beside it, stands, empties it, then on
  const ai = V.ai, done = ai.binsDone || (ai.binsDone = []);
  if (ai.binT > 0) { if (--ai.binT === 0) { kitBinEmpty(W, ai.binNow); done.push(ai.binNow); ai.binNow = null; } return 0; }
  if (ai.arc) return target; const b = ai.binNow || ai.binGo; if (!b) return target; const along = b.gone ? null : binOn(V, b);
  if (along == null) { if (b === ai.binNow && (b.gone || binOn(V, b, 40) == null)) { done.push(b); ai.binNow = null; } return target; }   // (passed it, or it is gone)
  if (along > 0.08) return Math.min(target, Math.max(0.02, along * 0.15));
  if (b === ai.binGo) ai.binGo = null; ai.binNow = b; ai.binT = GARB.work; ai.yieldT = GARB.work + 12; return 0; }
function kitBinEmpty(W, b) {   // as garbage.js garbEmpty: the bin emptied and stood up, the rubbish round it picked up
  for (const q of W.props) if (!q.gone && q.kind === 'trash' && Math.hypot(q.x - b.x, q.y - b.y) < GARB.pick) { q.gone = true; W.garbage = (W.garbage || 0) + 1; }
  b.trash = 6; b.w = 0; W.binsEmptied = (W.binsEmptied || 0) + 1; W.sfx.push({ type: 'knock', x: b.x, y: b.y }); }
function kitRingSpot(x, y) {   // the nearest point of a lot's pavement ring to (x, y) → { x, y, l, ci } (a road job's spot, crews.js roadStart)
  let best = null;
  for (const l of LOTS) { if (x < l.x0 - 1.5 || x > l.x1 + 1.5 || y < l.y0 - 1.5 || y > l.y1 + 1.5) continue; const rg = ringOf(l);
    for (let ci = 0; ci < 4; ci++) { const a = rg[ci], b = rg[(ci + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      const m = Math.min(0.5, 0.5 * Math.sqrt(L2)) / Math.sqrt(L2), t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, m, 1 - m), px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(px - x, py - y);
      if (!best || d < best.d) best = { d, x: px, y: py, l, ci }; } }
  return best && best.d < 1.5 ? best : null;
}
function townCracks(W) {   // sim.js tick, a board's kit with the cement works (K31 in the town): heavy wheels crack the slabs round the players;
  // a cracked stretch out of everyone's sight gets a road crew (crews.js roadStart at it); the crew's finished job mends the cracks round it
  const C = W.cracks || (W.cracks = []);
  if (W.cycle % CEM.every === 0) for (const V of W.veh) if (V.t.m >= CEM.heavy && V.st.v > 0.01 && !V.air && NEAR.of(W, V.st.x, V.st.y).d < KITTOWN.crackNear
    && onPavement(V.st.x, V.st.y)) crack(W, V.st.x, V.st.y);
  if (W.cycle % 100 || !ROADJOB.on) return; const J = W.roadJobs || (W.roadJobs = []);
  for (const j of J) if (j.done && !j.mended) { j.mended = true; if (!j.quit) W.cracks = W.cracks.filter((o) => Math.hypot(o.x - j.x, o.y - j.y) >= CEM.cluster + 0.3); }
  if (J.filter((j) => !j.done).length >= ROADJOB.max) return;
  for (const c of C) { if (c.reported) continue; const near = C.filter((o) => Math.hypot(o.x - c.x, o.y - c.y) < CEM.cluster); if (near.length < CEM.need) continue;
    const cx = near.reduce((s, o) => s + o.x, 0) / near.length, cy = near.reduce((s, o) => s + o.y, 0) / near.length, at = NEAR.out(W, cx, cy) && kitRingSpot(cx, cy);
    if (!at) continue; if (roadStart(W, J, at)) near.forEach((o) => { o.reported = true; }); break; }
}
let KITB = null;   // the board's booths (built once)
function kitBooths(W) {   // phone.js: the booths within reach of a player's ear — one of them rings
  KITB = KITB || FIXED.filter((F) => F.kind === 'booth').map((F) => ({ x: (F.x0 + F.x1) / 2, y: (F.y0 + F.y1) / 2 }));
  return KITB.filter((b) => NEAR.of(W, b.x, b.y).d < KIT.phones.near);
}
function kitTipSpots(W, P) {   // phone.js answerPhone: where a tip's crate may lie — lot corners 6–22 b from him (the estate: the courier's graph)
  const me = P.foot || posOf(W, P), out = [];
  for (const l of LOTS) for (const [x, y] of ringOf(l)) { const d = Math.hypot(x - me.x, y - me.y); if (d > KITTOWN.tipNear && d < KITTOWN.tipFar) out.push({ x, y }); }
  return out.length ? out : [{ x: me.x, y: me.y }];
}
// D513 (OWN, measured: the kit's 8 vehicles in W.veh cost the zatoka's step +60 % — every car's look ahead, the walls, the pairs scan the whole
// list): a kit's vehicle with nobody within KITTOWN.wake b (a box) leaves the world's list for W.kitDorm, as a farm's (wies.js stepFarm) — a parked
// one standing, a van of the kit between its turns (no arc, no turn, no lock kept: lockDrop); back at the end of W.veh when a player comes near,
// where it stood (sim.js tick, before the cars move; every 10 steps). Never one a player drives or left (KEEP 'player'), one burning or wrecked.
function kitDorm(W) { if (taktC(W, 'kit') % 10) return; const r = KITTOWN.wake, D = W.kitDorm || (W.kitDorm = []), ps = playersPos(W);   // (zcost: the players' places once)
  const nearAt = (x, y) => ps.some((p) => Math.abs(p.x - x) < r && Math.abs(p.y - y) < r);
  const near = (V) => nearAt(V.st.x, V.st.y) || kitRoute(W, V, nearAt);   // (D539: a van of the kit also awake while you wait on its way)
  const B = W.busker; if (B && B.p) { const p = B.p, inW = W.peds.includes(p);   // the busker too: out of the town's people far off (a town keeps people round
    // its players only — city_peds), back where he played when somebody comes
    if (inW && p.mode === 'busk' && !nearAt(p.x, p.y)) { W.peds = W.peds.filter((q) => q !== p); B.asleep = true; } else if (!inW && B.asleep && nearAt(p.x, p.y)) { W.peds.push(p); B.asleep = false; } }
  const wake = D.filter((V) => near(V) && kitUnseen(W, V.st.x, V.st.y)), rest = W.veh.filter((V) => V.kit && V.state === 'ok' && !V.fireT && !V.flameT && !V.st.w && !V.air && !V.magnet && !V.svc
    && !(V.ai && (V.ai.arc || V.ai.serveT > 0 || V.ai.loadT > 0)) && (V.ai || V.st.v < 1e-4) && !vehKept(W, V, 'dorm') && !near(V));
  if (!wake.length && !rest.length) return; for (const V of rest) lockDrop(W, V);
  vehRemove(W, rest, 'dorm'); W.veh = W.veh.concat(wake); W.kitDorm = D.filter((V) => !wake.includes(V)).concat(rest); }
// v273a (D1620, as pojazdy2.js poj2Unseen, D1560): a kit's vehicle wakes as traffic is born (traffic_spawn.js) — no player nearer than
// TRAFFIC.spawnMin and out of every player's frame (NEAR.out); in the wake box it waits for that while he comes or goes (never parked and then
// driving off in front of him: before, a player jumped beside a sleeping van woke it 3 b off, in his view)
const kitUnseen = (W, x, y) => NEAR.of(W, x, y).d >= TRAFFIC.spawnMin && NEAR.out(W, x, y);
// D539 (OWN, the zport review: the ice-cream van served once, drove off and slept at (34.7, 216.8) just past the box round its spot — never back
// in 6000 steps; the melon van never came to the market end): a van of the kit runs a line, so it is near you also when you stand by one of its
// line's places — the ice-cream van's two spots, the melon van's two ends (the board's data). Waiting there you see it come, as on the estate.
function kitRoute(W, V, f) { if (!V.ai) return false; if (V.ai.ice && W.iceSpots) return W.iceSpots.some((s) => f(s.x, s.y));   // → f true at one of its places
  return V.ai.van && KIT.cargo ? KIT.cargo.ends.some(([x, y]) => f(x, y)) : false; }   // (zcost: asked in place, no list made a vehicle)
function kitTake(W, id) {   // the scenes and tests: the kit's vehicle `id` back in the world's list if asleep (null: none)
  const D = W.kitDorm || [], V = W.veh.find((U) => U.kit && U.id === id) || D.find((U) => U.id === id); if (!V) return null;
  if (D.includes(V)) { W.kitDorm = D.filter((U) => U !== V); W.veh.push(V); } return V; }
// D513 (OWN, measured as kitDorm): a feature's own step (icecream.js stepIce, cargo.js stepCargo and stepForks, magnet.js stepMagnet, concrete.js
// stepConcrete, busker.js stepBusker, fields.js stepWash, surface.js stepAsphalt) runs on a kit board only while a player is within KITTOWN.wake b
// of one of its places or of its vehicles where they are now (its time stands still meanwhile, as the sleeping vehicles'); answered for 10 steps
const kitAt = (W, id) => { const V = W.veh.find((U) => U.id === id && (U.kit || U.t.van)) || (W.kitDorm || []).find((U) => U.id === id); return V ? [[V.st.x, V.st.y]] : []; };
function kitAnchors(W, k) { const K = KIT, c = (r) => [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2];
  if (k === 'wash') return [c(K.wash.lot)]; if (k === 'icecream') return [...kitAt(W, 'ICE'), ...(W.iceSpots || []).map((s) => [s.x, s.y])];
  if (k === 'cargo') return [...kitAt(W, 'VAN'), ...kitAt(W, 'FORK'), K.cargo.fork, ...K.cargo.ends]; if (k === 'magnet') return [c(K.magnet.yard)];   // (D539: the van's line's ends too)
  if (k === 'surface') return [...(W.asph ? [[(W.asph.x0 + W.asph.x1) / 2, W.asph.y]] : []), ...kitAt(W, 'ROLLER')];
  if (k === 'cement') return [...kitAt(W, 'MIX'), K.cement.base, ...(W.concrete || []).filter((b) => b.wet > 0).slice(-1).map((b) => [b.x, b.y])];
  if (k === 'busker') return W.busker && W.busker.p && !W.busker.asleep ? [[W.busker.p.x, W.busker.p.y]] : []; return []; }
function kitNear(W, k) {   // → the kit's place k has a player near (the estate, a board without a kit: always)
  if (!KIT) return true; const C = W.kitNearC || (W.kitNearC = { c: -99, v: {} }), cy = W.cycle;
  if (cy - C.c >= 10 || cy < C.c) { C.c = cy; C.v = {}; } const v = C.v[k]; if (v !== undefined) return v;   // (zcost: an answer of the 10 steps — no more asked)
  const r = KITTOWN.wake, ps = playersPos(W); return (C.v[k] = kitAnchors(W, k).some(([x, y]) => ps.some((p) => Math.abs(p.x - x) < r && Math.abs(p.y - y) < r))); }
