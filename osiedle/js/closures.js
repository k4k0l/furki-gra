// @furki rank=810 core
// @furki export=CLOSE,closeAdd,closeOf,closedAt,closeBoxes,closeCut,closeKeeps,closeStretches,closeRoute,SHUTTURN
// @furki switch=SHUTTURN url=shutturn default=on z=Z230 d=D1023,D1110 v=v269 — SHUTTURN=0: a town car whose turn was shut after it lined up in that turn's lane waits for it
// @furki switch=SHUTTURN — for good (only its lane's ways out), as v268 (traffic.js railStep's other way out)
// furki sandbox — Z236 C2 (6.12, od Michała przez ChatGPT, GitHub PR #4 C; the C2 plan: „zamknięcia krawędzi w jawnym rejestrze”; D197, OWN):
// the town's register of closed streets — one place. An entry (W.closed, plain data, the host's) closes a street's stretch between two
// junctions: its directed edges for the cars ([i, j, dir]: the junction it leaves and its way), its box (the carriageway and, on the closer's
// side, the pavement — x0, y0, x1, y1), who closed it (by: 'ev<id>'), why, its planned times [t0, t1) and hold (its people still stand there).
// Its readers, all through this module: the cars' routes and turns — ROUTE_EXTRA, composed with the police's roadblocks in police_ai.js
// copBlocks once a step (closeRoute: the only writer of ROUTE_EXTRA in the town), a way decided before the closing (traffic.js chooseTurn);
// a new car's birth (traffic_spawn.js spawnTraffic, services_town.js townSpotOK: never in a live closed stretch — closedOn); the ways on foot the events plan (pavenet.js pavePath o.shut: no edge through a
// box planned live — closeBoxes). Nothing else closes a street in the town. With no entry everything reads as v229 (ROUTE_EXTRA: the police's
// blocks only, the same numbers). closeStretches: the street stretches by a point and whether closing one keeps every junction reachable.
const CLOSE = { pen: 1e6, near: 12, end: 1, step: 0.25 };
// D1023 (v269, OWN, to Michał's veto): a street shut while a car already queued in the lane of its turn into it (the flood under the flyover,
// pogoda.js, from step 950; a police block) — at the stop line traffic.js looks for another free way out, but only the ways its lane allows
// (LANEPICK), and a left-turn lane allows only the left: the car stood there for good (z230_spawnpass, zatoka seed 23: a patrol car 360+ steps
// at (246, 139), the queue and the player beside it stuck). SHUTTURN: when its own way is shut, any open way out will do, from any lane.
// v269 shipped it off (D1023: on without a test); v271 (D1110) on again with experiments/zshut_turn_test.js, red with SHUTTURN=0 on both towns.
const SHUTTURN = { on: MAPCAP.townTraffic && CITYSW('shutturn', typeof FURKI_SHUTTURN !== 'undefined' ? FURKI_SHUTTURN : true) };   // (v271: on again, D1110 — zshut_turn_test; ?shutturn=0 / SHUTTURN=0 off)
const closeList = (W) => W.closed || (W.closed = []);
const closeLive = (Z, c) => (Z.t0 <= c && c < Z.t1) || !!Z.hold;   // (the cars: also while its people still stand on it)
function closeAdd(W, by, edges, box, why, t0, t1) {   // a street stretch closed for [t0, t1) — the planner's times
  const Z = { by, edges: edges.map((e) => e.slice()), box: box.slice(), why, t0, t1, hold: false }; closeList(W).push(Z); return Z; }
const closeOf = (W, by) => (W.closed || []).find((Z) => Z.by === by) || null;
function closeTidy(W) { const c = W.cycle; if (W.closed && W.closed.length) W.closed = W.closed.filter((Z) => closeLive(Z, c) || Z.t0 > c); }   // (past its time, nobody there)
const closeShut = (L, i, j, d) => L.some((Z) => Z.edges.some((e) => e[0] === i && e[1] === j && e[2] === d));
const closeShutAt = (W, i, j, d) => { const c = W.cycle; return closeShut((W.closed || []).filter((Z) => closeLive(Z, c)), i, j, d); };   // (traffic.js chooseTurn)
const closeIn = (B, x, y, m = 0) => x > B[0] - m && x < B[2] + m && y > B[1] - m && y < B[3] + m;
function closeRoute(W, E) {   // police_ai.js copBlocks, the town: ROUTE_EXTRA from the police's blocked edges E and the live closures (null: none)
  const c = W.cycle, L = (W.closed || []).filter((Z) => closeLive(Z, c)); if (!E.length && !L.length) return null;
  return (i, j, d) => (copShut(E, i, j, d) ? 1e6 : 0) + (L.length && closeShut(L, i, j, d) ? CLOSE.pen : 0); }
function closedAt(W, x, y, m = 0) {   // a live closure whose box holds (x, y) — a new car is never born there
  if (!W.closed || !W.closed.length) return null; const c = W.cycle; return W.closed.find((Z) => closeLive(Z, c) && closeIn(Z.box, x, y, m)) || null; }
function closedOn(W, x, y, d) {   // a car born at (x, y) heading d would be in a closed stretch — its box, or its street's edge from the junction behind
  if (closedAt(W, x, y, 0.5)) return true; const J = junctionAhead(x, y, BACK[d]); return !!J && typeof J.i === 'number' && closeShutAt(W, J.i, J.j, d); }
const closeBoxes = (W, c) => (W.closed || []).filter((Z) => Z.t0 <= c && c < Z.t1).map((Z) => Z.box);   // pavePath o.shut: by the planned times only
function closeCut(B, ax, ay, bx, by) {   // pavenet.js pavePath: the edge a–b runs through a box of B
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / CLOSE.step));
  for (const b of B) for (let k = 0; k <= n; k++) if (closeIn(b, ax + (bx - ax) * k / n, ay + (by - ay) * k / n)) return true; return false; }
let CLNET = null;   // the junctions reachable from the first, both ways, with nothing closed — once per map
function closeReach(shut) {   // [forward, backward] counts of junctions reachable from the first one, the edges `shut` closed
  const J = CITYNET.junctions, key = (i, j) => i + ',' + j, cut = (i, j, d) => shut.some((e) => e[0] === i && e[1] === j && e[2] === d), back = new Map();
  for (const N of J) for (const [i2, j2, d] of nbrs(N.i, N.j)) if (!cut(N.i, N.j, d)) { const k = key(i2, j2); if (!back.has(k)) back.set(k, []); back.get(k).push([N.i, N.j]); }
  const walk = (next) => { const seen = new Set([key(J[0].i, J[0].j)]), q = [[J[0].i, J[0].j]];
    while (q.length) { const [i, j] = q.shift(); for (const [i2, j2] of next(i, j)) { const k = key(i2, j2); if (!seen.has(k)) { seen.add(k); q.push([i2, j2]); } } } return seen.size; };
  return [walk((i, j) => nbrs(i, j).filter((e) => !cut(i, j, e[2])).map((e) => [e[0], e[1]])), walk((i, j) => back.get(key(i, j)) || [])]; }
function closeKeeps(edges) {   // closing these edges leaves every junction reachable from every other one as before
  if (!CLNET || CLNET.city !== CITY.id) CLNET = { city: CITY.id, n: closeReach([]) }; const r = closeReach(edges); return r[0] === CLNET.n[0] && r[1] === CLNET.n[1]; }
function closeStretches(x, y) {   // the plain street stretches between two junctions near (x, y), nearest first: { hz, c, a, b, w, edges, s }
  // (straight, a side street — one-way or two-way —, no bridge, flyover, slip; a and b: the stretch between the junctions' boxes; s: the side (x, y) is on)
  const out = [], seen = new Set(), pave = CITY.pave || 0.6, cross = (N, hz) => { const c = hz ? N.x : N.y, t = hz ? N.y : N.x;   // (the street across, at N)
    const R = CITYRUNS.find((Q) => Q.hz !== hz && Math.abs(Q.c - c) < 0.01 && t >= Q.a - 0.01 && t <= Q.b + 0.01); return R ? R.w / 2 + pave + 0.4 : 0; };
  const m = (N, hz) => Math.max((N.bend ? N.bend.r : TRAFFIC.box) + CLOSE.end, cross(N, hz));   // (clear of its junction's box and the street across with its pavements)
  for (const N of CITYNET.junctions) for (const [i2, j2, d] of nbrs(N.i, N.j)) {
    const M = CITYNET.nodes.get(CITYNET.key(i2, j2)); if (!M || typeof i2 !== 'number' || typeof j2 !== 'number') continue; const hz = d === 'E' || d === 'W';
    if (hz ? Math.abs(M.y - N.y) > 0.01 : Math.abs(M.x - N.x) > 0.01) continue; const k = [N.i, N.j, i2, j2].join(); if (seen.has(k)) continue;
    seen.add(k); seen.add([i2, j2, N.i, N.j].join());
    const c = hz ? N.y : N.x, u0 = hz ? Math.min(N.x, M.x) : Math.min(N.y, M.y), u1 = hz ? Math.max(N.x, M.x) : Math.max(N.y, M.y), [P0, P1] = (hz ? N.x < M.x : N.y < M.y) ? [N, M] : [M, N];
    const a = u0 + m(P0, hz), b = u1 - m(P1, hz), R = CITYRUNS.find((Q) => Q.hz === hz && Math.abs(Q.c - c) < 0.01 && (a + b) / 2 >= Q.a && (a + b) / 2 <= Q.b);
    if (!R || b - a < 4 || R.o.bridge || R.o.fly || R.o.slip || R.o.med || !['one', 'two', 'wiejska'].includes(R.o.cls || 'two')) continue;   // (a side street only; Z268: a village's)
    const u = hz ? x : y, off = (hz ? y : x) - c; if (u < a + 1.5 || u > b - 1.5) continue;
    const edges = []; for (const [p, q] of [[N, M], [M, N]]) { const e = nbrs(p.i, p.j).find((r) => r[0] === q.i && r[1] === q.j); if (e) edges.push([p.i, p.j, e[2]]); }
    out.push({ hz, c, a, b, w: R.w, edges, s: off >= 0 ? 1 : -1, d: Math.abs(off) - R.w / 2 }); }
  return out.filter((S) => S.d > 0 && S.d < CLOSE.near).sort((p, q) => p.d - q.d); }
