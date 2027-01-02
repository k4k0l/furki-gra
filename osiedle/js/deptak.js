// @furki rank=680 core
// @furki export=SIT,DEPTAK,stepCourts,sitDown,stepSit,hitBy,seatTaken,couple
// @furki switch=LOOKSTAND url=- default=on z=Z190,Z197 v=v200 — LOOKSTAND=0: walkers cross in front of a car standing at the crossing again (deptak.js;
// furki — Z190 (Michał 5.12: „knajpki, przed nimi stoliki, ludziki piją kawę; na deptakach pary za rękę — zaczepienie jednego wywołuje
// agresję drugiego (jak z psem)”), the map's revision, slice 1 (OWN): the people of courts.js's places.
// SIT: a walker passing a free seat (a café chair, a bench on the promenade, in a courtyard or a yard) now and then sits down a while — over
// to it, facing its table or the yard (a coffee at a café: drawn), up and on when his time is over or a car comes close; a blast breaks in
// (modes.js SCARED). The promenade keeps its people while somebody is near it: walkers born out of sight on it up to DEPTAK.crowd, café guests
// born on free chairs out of sight. COUPLE (CITYMAP.couples): some of those born on the promenade walk as a pair hand in hand — the second one
// (mode 'couple') keeps at the first one's side; knock either down (a fist, a car) and the other goes for you with his fists (brawl.js
// startBrawl — as the owner of a dog you killed, Z206); a dodge or a fright breaks the pair up. Draws: h32 (RND.SIT, RND.DEPTAK), never W.R or W.pR.
Object.assign(RND, { SIT: 24, DEPTAK: 25 });   // (rnd.js: each purpose its own stream)
const SIT = { p: 0.025, near: 2.6, t: [400, 1200], cafe: [1500, 3600], cool: 1500, go: 300, car: 1.3, kocNear: 4.5, kocP: 0.06, kocNet: 1.5 };   // v283 (D3098):
// koc* — a free blanket on a park's lawn by day draws the walkers of its park from further (kocNear b, over the lawn) and more often (kocP; × kocNet in a
// network room, where the riders take walkers' places in the budget — D646): a park with its blankets empty for minutes read as a dead town
const DEPTAK = { near: LIFE.P.deptak.ring[0], crowd: 6, cafe: 5, all: 16, pairs: 2, couple: 0.3, side: 0.25, keep: 2.5, guest: 6,
  say: ['druga połówka rzuca się na Ciebie z pięściami', 'jego dziewczyna rzuca się na Ciebie z pięściami', 'jej chłopak rzuca się na Ciebie z pięściami'] };
const PEDCOLS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'], HIT = new Set(['down', 'dead', 'carried']);
const PAIRWAIT = new Set(['chat', 'gather', 'gawk', 'idle', 'listen', 'busWait']);   // (the first one stops a while — a chat, a group: the second waits by him)
function stepCourts(W) {   // tick (sim.js), after stepSquares: every 10 c the promenade's people and who sits down; every step the couples
  if (!CITYCT) return; if (!(taktC(W, 'deptak') % 10)) { if (CITYCT.dpt) deptakPeds(W); if (CITYCT.beach) beachPeds(W); sitDown(W); }   // (Z188: beach.js)
  stepPairs(W); }
function seatTaken(W) { const t = new Set(); for (const p of W.peds) if (p.mode === 'sit' && p.seatI != null) t.add(p.seatI); return t; }
function sitDown(W) {   // a walker by a free seat of his lot: sometimes he sits down
  const S = CITYCT.seats; if (!S.length) return; const taken = seatTaken(W);
  for (const p of W.peds) { if (p.mode !== 'walk' || !p.lot || !p.lot.seats || p.cid != null || p.dog || p.role || p.scoot || p.cop || p.crew
    || W.cycle - (p.sitAt ?? -1e9) < SIT.cool || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;   // (zsz1: a walker a NaN reached — props_cell_test's
    // poisoned prop — sits nowhere: h32 takes whole numbers only)
    for (const i of p.lot.seats) { const s = S[i], kc = s.k === 'koc' && !(typeof darkOf === 'function' && darkOf(W.hour ?? 8) > 0.5);   // (D3098: a blanket by day)
      if (taken.has(i) || Math.hypot(s.x - p.x, s.y - p.y) > (kc ? SIT.kocNear : SIT.near) || d2SeatOff(W, i)) continue;   // (Z306: a knocked bench)
      if (u01(h32(RND.SIT, W.cycle, i, Math.round(p.x * 64), Math.round(p.y * 64))) >= (kc ? SIT.kocP * (W.netRoom ? SIT.kocNet : 1) : SIT.p)) continue;
      if (!request(W, p, 'sit')) break; const T = s.k === 'cafe' ? SIT.cafe : SIT.t; taken.add(i); p.seatI = i; p.sitGo = 0;
      p.timer = T[0] + Math.floor(u01(h32(RND.SIT, W.cycle, i, 7)) * (T[1] - T[0])); break; } }
}
function stepSit(W, p) {   // sim.js stepSpecial, mode 'sit': over to his seat, then sitting there facing its table or the yard
  const s = CITYCT && CITYCT.seats[p.seatI]; if (!s || d2SeatOff(W, p.seatI)) { sitUp(W, p); return true; }   // (Z306: his bench knocked off its place)
  if (s.beach && beachStep(W, p, s)) return true;   // Z188: into the shallows a while and back (beach.js)
  const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy);
  if (d > 1e-3) { if (++p.sitGo > SIT.go) { sitUp(W, p); return true; }
    if (d <= p.spd) { p.x = s.x; p.y = s.y; } else [p.x, p.y] = pedStep(p, p.x + dx / d * p.spd, p.y + dy / d * p.spd, dx / d, dy / d);
    p.h = Math.atan2(dx, dy) / D2R; return true; }
  p.h = s.h;
  if (--p.timer <= 0 || sitCar(W, p)) sitUp(W, p);
  return true; }
const DSIT = { q: null, k: 0, b: null, n: 0, x: 0, y: 0, r: 0 };   // (sitCar's grid state — skan.js skanAt)
function sitCar(W, p) {   // stepSit: a car in motion within SIT.car b of him on both axes — v283perfC: asked of the cars the people's loop's copy has near him
  // (skan.js: nothing moves a car while the people walk; a superset of those, in W.veh's order — every car when there is no copy or grid)
  const VL = W.veh, CV = skanOf(W, 'v');
  for (let i = skanAt(DSIT, CV, VL, p.x, p.y, SIT.car + SKAN.m); i < VL.length; i = skanNext(DSIT, VL, i)) { const V = VL[i];
    if (Math.abs(V.st.v) > 0.05 && Math.abs(V.st.x - p.x) < SIT.car && Math.abs(V.st.y - p.y) < SIT.car) return true; }
  return false; }
function sitUp(W, p) { p.seatI = null; p.sitAt = W.cycle; sqLeave(W, p); }   // back to his walk (squares.js)
function deptakPeds(W) {   // the promenade with somebody near it: its walkers (some in pairs) and its café guests, born out of sight
  const P = CITYCT.dpt, m = DEPTAK.near, by = lifeEyes(W).some((Q) => { const q = posOf(W, Q); return q && q.x > P.xa - m && q.x < P.xb + m && q.y > P.y0 - m && q.y < P.y1 + m; });
  if (!by) return; const h = (k) => u01(h32(RND.DEPTAK, W.seed | 0, W.cycle, k)), S = CITYCT.seats;
  let on = 0, sit = 0, all = 0, pairs = 0; for (const p of W.peds) { if (!p.lot || !p.lot.dpt || p.mode === 'dead') continue; all++;   // (all: the promenade's own count,
    // its walkers and those sitting; the town's people round you count them too — cityPeds: fewer born elsewhere while they are many)
    if (p.mode === 'walk' || p.mode === 'couple' || p.mode === 'cross') on++; if (p.mode === 'sit' && S[p.seatI] && S[p.seatI].k === 'cafe') sit++; if (p.fol) pairs++; }
  const zk = zyK('peds', { x: (P.xa + P.xb) / 2, y: (P.y0 + P.y1) / 2 }, W);   // Z336 (zycie.js, D1467): the district's hour (1 with ZYCIE off)
  if (all >= DEPTAK.all * zk) return; const pair = CITYMAP.couples && pairs < DEPTAK.pairs * zk;   // (a pair or two always on it while somebody is near)
  if (on < DEPTAK.crowd * zk || pair) { const l = P.segs[Math.floor(h(1) * P.segs.length)].D, rg = ringOf(l), ci = Math.floor(h(2) * 4), a = rg[ci], b = rg[(ci + 1) % 4], f = h(3);
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
    if (NEAR.out(W, x, y) && NEAR.of(W, x, y).d >= CITYPEDS.near) { const dir = h(4) < 0.5 ? 1 : -1, next = dir > 0 ? (ci + 1) % 4 : ci;
      const p = paceBorn(W, { x, y, h: 0, spd: 0.056 + h(5) * 0.018, col: PEDCOLS[Math.floor(h(6) * 6)], lot: l, dir, ci: next, tx: rg[next][0], ty: rg[next][1],
        mode: 'walk', timer: 0, cool: 0 }); W.peds.push(p);
      if (pair || (CITYMAP.couples && h(7) < DEPTAK.couple)) couple(W, p, h(8), PEDCOLS[Math.floor(h(9) * 6)]); } }
  const C = CITYCT.cafeSeats || (CITYCT.cafeSeats = S.map((s, i) => (s.k === 'cafe' ? i : -1)).filter((i) => i >= 0));
  if (C.length && sit < DEPTAK.cafe) { const i = C[Math.floor(h(10) * C.length)], s = S[i];
    if (!seatTaken(W).has(i) && !d2SeatOff(W, i) && NEAR.out(W, s.x, s.y) && NEAR.of(W, s.x, s.y).d >= DEPTAK.guest) {   // (Z350: no guest on a knocked chair)
      const T = SIT.cafe, p = paceBorn(W, { x: s.x, y: s.y, h: s.h, spd: 0.056 + h(11) * 0.018, col: PEDCOLS[Math.floor(h(12) * 6)], lot: s.lot, dir: 1, ci: 0, tx: s.x, ty: s.y,
        mode: 'sit', timer: T[0] + Math.floor(h(13) * (T[1] - T[0])), cool: 0, seatI: i, sitGo: 0 }); W.peds.push(p); } }
}
function couple(W, p, u, col) {   // a second one born at p's side, hand in hand (his right or his left), the pair at the slower one's pace
  const cid = W.coupleN = (W.coupleN || 0) + 1, side = u < 0.5 ? 1 : -1, dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy) || 1;
  const q = paceBorn(W, { x: p.x + dy / d * side * DEPTAK.side, y: p.y - dx / d * side * DEPTAK.side, h: p.h, spd: p.spd, col, lot: p.lot, dir: p.dir, ci: p.ci,
    tx: p.tx, ty: p.ty, mode: 'couple', timer: 0, cool: 0, cid, side, fol: 1 });
  p.cid = cid; p.spd = p.pace = Math.min(p.spd, q.spd); if (p.walk0) p.walk0 = p.spd; W.peds.push(q); }
function stepCouple(W, q) {   // sim.js stepSpecial, mode 'couple': at the first one's side, his way, holding his hand
  const p = q.cid != null && W.peds.find((o) => o !== q && o.cid === q.cid);
  if (!p) { q.cid = null; q.fol = 0; reroute(q); return true; }
  if (p.mode !== 'walk' && p.mode !== 'cross') return true;   // (stepPairs, after the people's step, decides)
  const a = p.h * D2R, sx = p.x + Math.cos(a) * q.side * DEPTAK.side, sy = p.y - Math.sin(a) * q.side * DEPTAK.side;   // his side: where the hand is
  const tr = q.trail || (q.trail = []); tr.push(p.x, p.y); if (tr.length > 40) tr.splice(0, 2);   // (the last 20 steps of the first one's way)
  let tx = sx, ty = sy;   // the way to his side blocked (a post, a planter, a corner): straight to him if that is clear, else along his last steps
  if (!segClear(q.x, q.y, sx, sy)) { if (segClear(q.x, q.y, p.x, p.y)) { tx = p.x - Math.sin(a) * 0.22; ty = p.y - Math.cos(a) * 0.22; }
    else { let k = tr.length - 2; while (k > 0 && !segClear(q.x, q.y, tr[k], tr[k + 1])) k -= 2;   // v274m (D1861): the newest of his steps in sight — the oldest
      // (20 steps back) sent the second one back past the corner each time a planter took his side (z190_couples zatoka: 1.2 b apart, 29 steps a lap)
      if (k <= 0) { while (tr.length > 2 && Math.hypot(tr[0] - q.x, tr[1] - q.y) < 0.12) tr.splice(0, 2); k = 0; } tx = tr[k]; ty = tr[k + 1]; } }
  const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy);
  if (d > DEPTAK.keep) { q.cid = null; q.fol = 0; p.cid = null; reroute(q); return true; }   // (torn apart: each on his own)
  const v = Math.min(d, Math.max(q.spd, p.spd) * 1.5); if (d > 1e-4) [q.x, q.y] = pedStep(q, q.x + dx / d * v, q.y + dy / d * v, dx / d, dy / d);
  q.h = p.h; q.lot = p.lot; return true; }
function hitBy(W, v) {   // the player who just knocked v down: his fist (a fresh blow, him within reach), else his car by v
  let b = null, d = 0.9;
  if ((v.blowC != null && W.cycle - v.blowC <= 3) || v.mode === 'down') for (const Q of W.players) { if (!Q.foot || Q.dead || !(Q.punchT > 0 || W.cycle - (v.blowC ?? -1e9) <= 3)) continue;
    const e = Math.hypot(Q.foot.x - v.x, Q.foot.y - v.y); if (e < d) { d = e; b = Q; } }
  if (b) return b; d = 2.2;
  for (const Q of W.players) { if (!Q.car || Q.foot || Q.dead) continue; const e = Math.hypot(Q.car.st.x - v.x, Q.car.st.y - v.y); if (e < d) { d = e; b = Q; } }
  return b; }
function stepPairs(W) {   // after the people's step: one of a pair knocked down — the other goes for whoever did it; a dodge or a fright parts them
  const two = new Set(); for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    if (q.fol && q.cid != null) two.add(q.cid); }   // (the second one gone — out of the town's people
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (!p.fol && p.cid != null && !two.has(p.cid)) p.cid = null; }   // round you: the first walks on alone, free to sit down)
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const q = A$0[j$0]; if (!q.fol || q.cid == null) continue; const p = W.peds.find((o) => o !== q && o.cid === q.cid);
    if (!p) { q.cid = null; q.fol = 0; continue; }
    const part = () => { q.cid = null; q.fol = 0; p.cid = null; };
    if (HIT.has(p.mode) || HIT.has(q.mode)) { const [v, o] = HIT.has(p.mode) ? [p, q] : [q, p], P = hitBy(W, v); part();
      if (P && !HIT.has(o.mode) && (o.mode === 'walk' || o.mode === 'cross' || o.mode === 'couple')) { startBrawl(W, o, P);
        if (o.mode === 'brawl') event(W, 'hit', DEPTAK.say[(Math.round(o.x * 7 + o.y * 3) % 3 + 3) % 3], P.id); }
      if (o.mode === 'couple') reroute(o); continue; }
    if (q.mode !== 'couple') { part(); continue; }   // (the second one taken by something else: a dodge, a fright, a fist that missed the first)
    if (p.mode === 'walk' || p.mode === 'cross' || PAIRWAIT.has(p.mode)) continue;
    if (p.mode === 'dodge' && request(W, q, 'dodge')) Object.assign(q, { dvx: p.dvx, dvy: p.dvy, timer: p.timer, cool: p.cool });   // (with him, out of the car's way)
    else reroute(q);
    part(); }
}
function segClear(x0, y0, x1, y1, m = 0.06) {   // nothing fixed across the way from (x0, y0) to (x1, y1), m b to either side (grid.js fixedNear)
  const dx = x1 - x0, dy = y1 - y0;
  for (const F of fixedNear(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m)) {
    let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[x0, dx, F.x0 - m, F.x1 + m], [y0, dy, F.y0 - m, F.y1 + m]]) {
      if (Math.abs(d) < 1e-12) { if (p <= lo || p >= hi) { t0 = 2; break; } continue; }
      const a = (lo - p) / d, b = (hi - p) / d; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }
    if (t0 < t1) return false; }
  return true; }
// Z124 fix found by this slice (city_peds, seed 7: a walker started over the crossing in front of a bus standing at the red light 1.4 b
// away — a standing car was no car to kerbLook; the light turned, the bus ran him over): LOOKSTAND — a traffic car standing with its nose
// to the crossing (his way over the street passes within r before its nose, nearer its axis than its half width + side) and about to go — its
// light green or turning green within `soon` steps, or a bus's stop about to end — makes the walker wait (he walks on round his lot, as
// for a car coming). Only that: a car standing for anything else is no car to him, as before (a wider first cut — any car standing nose to
// the crossing — cut the town's crossings by a sixth; r, side, soon: the narrowest of four tried that still keeps him off that bus). Town only (sim.js kerbLook). On by default; FURKI_LOOKSTAND = false in a headless
// core (build_core.sh LOOKSTAND=0) — as before
const LOOKSTAND = { on: typeof FURKI_LOOKSTAND !== 'undefined' ? !!FURKI_LOOKSTAND : true, r: 2.0, side: 0.3, soon: 25 };
function standWait(W, V, x0, y0, x1, y1) { const ai = V.ai; if (!ai) return false; const a = V.st.heading * D2R, s = Math.sin(a), c = Math.cos(a);
  let lane = false; for (let k = 0; k <= 8 && !lane; k++) { const dx = x0 + (x1 - x0) * k / 8 - V.st.x, dy = y0 + (y1 - y0) * k / 8 - V.st.y, ahead = dx * s + dy * c - V.t.L / 2;
    lane = ahead > 0 && ahead < LOOKSTAND.r && Math.abs(dx * c - dy * s) < V.t.W / 2 + LOOKSTAND.side; }   // (his way over the street crosses its lane before its nose)
  if (!lane) return false;
  if (ai.dwell > 0) return ai.dwell < LOOKSTAND.soon; const q = ai.waitOn && typeof ai.waitOn === 'object' && !!ai.waitOn.st;   // (a bus at its stop; else
  if (ai.waitOn !== 'light' && !q) return false;   // only at a light — v282 D3051: or queued behind a car there, its green on: it goes as that one does)
  const J = junctionAhead(V.st.x, V.st.y, ai.d); if (!J || J.dead || J.nolight) return false;
  const L = TRAFFIC.light, P = L.green + L.amber + L.red + L.flash, ph = lightPhase(W, J.i, J.j), ns = ai.d === 'N' || ai.d === 'S', m = ns ? ph.ns : ph.ew, t = ns ? ph.nsT : ph.ewT;
  return m === 'g' || ((m === 'r' || m === 'f') && P - t < LOOKSTAND.soon); }
