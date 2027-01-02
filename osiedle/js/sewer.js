// @furki rank=870 core
// @furki export=SEWER,sewNet,sewStats,sewState,stepSewer,sewDoor,sewUp,sewStep,sewPick,sewDist,sewNearest,sewLocate,sewNode,sewAt,forceManhole,sewFrame,sewApply,sewHint,sewIn
// @furki switch=SEWER url=sewer default=on z=Z239 d=D160,D163 v=v226 — SEWER=0: the town without its sewers (no manholes, no crews at them; sewer.js SEWER; the town as v225)
// furki sandbox — Z239 (6.12, od Michała przez ChatGPT, GitHub PR #5 §2: „Po wejściu do kanału nie można wyjść gdziekolwiek: dostępność wyjść
// zmienia się w czasie w zależności od rzeczywistej pracy ekip.”; OWN, D160–D163): the town's sewers.
// THE GRAPH (D160) is the map's data, built once from its streets (CITYNET, CITYRUNS) like the pavements' net (pavenet.js): a node under every
// junction and dead end of a street wider than a one-way lane, an edge under the street to the next junction (over the water only along a bridge:
// its pipe), a street 16 b or longer gets a node in its middle; only the largest connected part is kept (its stats: sewStats). Manholes: at every
// middle and dead end, at a junction where the map's own hash says so; each on the pavement beside its node (half the street out and 0.3 b), dry,
// in no building. Nothing random: the same graph on every page and every guest.
// THE CREWS' CALENDAR (D161): with SEWER on a second kind of the town's road works (crews.js ROADJOB: those stay round the players, their key
// as v225) works at the manholes on the world's calendar (W.sewer.jobs) — never born round a player: the host's planner draws, every
// SEWER.every steps, one window k: h32(RND.SEWER, W.seed, k, …) — no player, no W.R — a manhole of the graph and how long its crew
// works (1500–2400 steps); at most SEWER.max at once by the planned times. The crew opens the manhole SEWER.openT steps after it starts and shuts
// it SEWER.closeT steps before it ends: the open set is a world calendar. The crew works where nobody looks too; its men and cones exist only
// while a player on the street is within `near` b (born out of everyone's sight, gone past `far` b unseen), like the town's events (Z236).
// A crew driven off (CREWHURT: one of them killed) shuts it at once.
// UNDERGROUND (D162): on foot by an open manhole the door key takes you down (the nearest car and a scooter first, as ever); you walk the corridor
// on its axis — up: the way you face, down: turn round, left/right: the branch at the next junction (a bend has one way; with none chosen and
// no way straight on you stop there) — and only an open manhole lets you out (the door key at its node). Down there no car, fist, shot nor
// blast reaches you (footZ is LEVEL.sewer, a storey under the street), the police lose sight of you (their eyes see their own level — the
// wanted level cools down by the rules as anywhere out of sight, D163). THE GUARANTEE: after SEWER.grace steps underground, with no manhole
// open (or opening soon) within SEWER.look b along the corridors that stays open long enough to reach it, the host sends a crew to a manhole
// SEWER.sosMin–look b away (the map's hash picks it): it opens SEWER.sosOpen steps later. Only past SEWER.maxT steps with nothing open within reach
// is a player lifted out at the nearest manhole (the last resort; counted in W.sewer.sos — never in an ordinary run).
// SEWER.on false (build_core.sh SEWER=0, ?sewer=0): the town as v225, trace for trace (no manholes, no crews at them).
const SEWER = { on: CITYSW('sewer', typeof FURKI_SEWER !== 'undefined' ? FURKI_SEWER : true), mid: 16, pj: 0.5, off: 0.3, wall: 0.2,
  first: 200, every: 240, p: 0.8, max: 6, tries: 4, apart: 12, last: [1500, 2400], openT: 90, closeT: 90, near: 26, far: 30, pack: 900, keep: 16,
  v: 0.0504, reach: 0.6, at: 0.45, grace: 240, look: 36, sosMin: 6, sosOpen: 120, sosLast: 1400, maxT: 2760, check: 10, lv: -3 };
Object.assign(RND, { SEWER: 32 });   // (rnd.js: each purpose its own stream)
LEVEL.sewer = SEWER.lv;   // (world.js: the levels — the sewer a storey and a half under the street; sameZ never joins it to the street)
let SEWNET = null;   // the map's graph, built on first use, once per map
const sewNet = () => (SEWNET && SEWNET.city === CITY.id ? SEWNET : (SEWNET = sewBuild()));
const sewRun = (hz, c, t0, t1) => CITYRUNS.find((R) => R.hz === hz && Math.abs(R.c - c) < 0.01 && R.a <= Math.min(t0, t1) + 0.01 && R.b >= Math.max(t0, t1) - 0.01);
function sewDry(x0, y0, x1, y1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.5));
  for (let i = 0; i <= n; i++) if (wetRaw(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }
const sewHash = (n, k) => h32(RND.SEWER, Math.round(n.x * 8), Math.round(n.y * 8), k);   // (the map's own hash of a node: no seed — the graph is the map's)
function sewBuild() {   // nodes [{x, y, e: [edge], mh, mid}], edges [{a, b, len, ux, uy}], manholes [{id, n, x, y, name}]
  const t0 = typeof performance === 'object' ? performance.now() : 0, N = [], E = [], at = new Map();
  const node = (x, y, mid) => { const k = Math.round(x * 100) + ',' + Math.round(y * 100); if (at.has(k)) return at.get(k);
    N.push({ x, y, e: [], mh: -1, mid: !!mid }); at.set(k, N.length - 1); return N.length - 1; };
  const edge = (a, b) => { const A = N[a], B = N[b], len = Math.hypot(B.x - A.x, B.y - A.y); E.push({ a, b, len, ux: (B.x - A.x) / len, uy: (B.y - A.y) / len });
    A.e.push(E.length - 1); B.e.push(E.length - 1); };
  for (const J of CITYNET.nodes.values()) for (const d of ['E', 'N']) { const M = CITYNET.next(J, d); if (!M) continue; const hz = d === 'E';
    const R = sewRun(hz, hz ? J.y : J.x, hz ? J.x : J.y, hz ? M.x : M.y), cls = R && (R.o.cls || 'two');   // (Z268: none under a country road)
    if (!R || cls === 'one' || cls === 'wiejska' || (!R.o.bridge && !sewDry(J.x, J.y, M.x, M.y))) continue;   // (a bridge: its pipe)
    const a = node(J.x, J.y), b = node(M.x, M.y), L = Math.hypot(M.x - J.x, M.y - J.y);
    if (L >= SEWER.mid) { const m = node((J.x + M.x) / 2, (J.y + M.y) / 2, true); edge(a, m); edge(m, b); } else edge(a, b); }
  const comp = new Array(N.length).fill(-1); let best = -1, bestN = 0, parts = 0;   // the largest connected part
  for (let i = 0; i < N.length; i++) { if (comp[i] >= 0) continue; const st = [i]; comp[i] = parts; let n = 0;
    while (st.length) { const k = st.pop(); n++; for (const q of N[k].e) { const o = E[q].a === k ? E[q].b : E[q].a; if (comp[o] < 0) { comp[o] = parts; st.push(o); } } }
    if (n > bestN) { bestN = n; best = parts; } parts++; }
  const idx = [], nodes = [], edges = [];
  N.forEach((n, i) => { if (comp[i] === best) { idx[i] = nodes.length; nodes.push({ x: n.x, y: n.y, e: [], mh: -1, mid: n.mid }); } });
  for (const e of E) if (comp[e.a] === best) { edges.push({ ...e, a: idx[e.a], b: idx[e.b] }); nodes[idx[e.a]].e.push(edges.length - 1); nodes[idx[e.b]].e.push(edges.length - 1); }
  const mh = [];
  nodes.forEach((n, i) => { const deg = n.e.length; if (!(n.mid || deg === 1 || (deg >= 3 && u01(sewHash(n, 0)) < SEWER.pj))) return;
    const s = sewSpot(n, edges); if (!s) return; n.mh = mh.length; mh.push({ id: mh.length, n: i, x: s[0], y: s[1], name: typeof jobName === 'function' ? jobName(s[0], s[1]) : '' }); });
  return { city: CITY.id, nodes, edges, mh, parts, dropped: N.length - nodes.length, ms: (typeof performance === 'object' ? performance.now() : 0) - t0 };
}
function sewSpot(n, edges) {   // a manhole's place: on the pavement beside its node (a corner of a junction, a side of a street), dry, clear of every wall
  const hz = n.e.some((k) => Math.abs(edges[k].ux) > 0.5), vt = n.e.some((k) => Math.abs(edges[k].uy) > 0.5), r = SEWER.wall;
  const wv = vt ? paveW(sewRun(false, n.x, n.y, n.y)) : 0, wh = hz ? paveW(sewRun(true, n.y, n.x, n.x)) : 0, c = [];
  if (hz && vt) for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) c.push([n.x + sx * (wv / 2 + SEWER.off), n.y + sy * (wh / 2 + SEWER.off)]);
  else if (hz) for (const s of [1, -1]) c.push([n.x, n.y + s * (wh / 2 + SEWER.off)]); else for (const s of [1, -1]) c.push([n.x + s * (wv / 2 + SEWER.off), n.y]);
  const k0 = sewHash(n, 1) % c.length;
  for (let k = 0; k < c.length; k++) { const [x, y] = c[(k0 + k) % c.length];
    if (x < 1 || y < 1 || x > CITY.W - 1 || y > CITY.H - 1 || wetRaw(x, y) || fixedNear(x - r, y - r, x + r, y + r).some((F) => x > F.x0 - r && x < F.x1 + r && y > F.y0 - r
      && y < F.y1 + r)) continue;
    return [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]; }
  return null; }
function sewStats() {   // the graph's numbers (the tests, the report)
  const G = sewNet(), deg = (k) => G.nodes.filter((n) => n.e.length === k).length;
  return { nodes: G.nodes.length, edges: G.edges.length, mh: G.mh.length, len: Math.round(G.edges.reduce((s, e) => s + e.len, 0)), parts: G.parts, dropped: G.dropped,
    dead: deg(1), cross: G.nodes.filter((n) => n.e.length >= 3).length, ms: Math.round(G.ms * 10) / 10 }; }
// ---- where a player is underground: f.sewer = { e: edge, s: along it from its a, dir: ±1 (the way he faces), t0, m: the manhole he came in by, want, bk, stop }
const sewIn = (P) => !!(P && P.foot && P.foot.sewer);
const sewState = (W) => W.sewer || (W.sewer = { open: [], jobs: [], next: 1, ins: 0, outs: 0, sos: 0, sosN: 0 });
function sewAt(S) { const G = sewNet(), e = G.edges[S.e], A = G.nodes[e.a]; return [A.x + e.ux * S.s, A.y + e.uy * S.s]; }
function sewPlace(f) { const e = sewNet().edges[f.sewer.e], [x, y] = sewAt(f.sewer); f.x = x; f.y = y; f.heading = Math.atan2(e.ux * f.sewer.dir, e.uy * f.sewer.dir) / D2R; }
function sewNode(S) { const e = sewNet().edges[S.e]; return S.s <= SEWER.at ? e.a : S.s >= e.len - SEWER.at ? e.b : -1; }   // the node he stands at, or -1
function sewLocate(x, y) {   // the nearest point of the graph to (x, y): {e, s, d} (a guest's copy knows only where he is)
  const G = sewNet(); let best = null;
  G.edges.forEach((e, k) => { const A = G.nodes[e.a], s = clamp((x - A.x) * e.ux + (y - A.y) * e.uy, 0, e.len), d = Math.hypot(A.x + e.ux * s - x, A.y + e.uy * s - y);
    if (!best || d < best.d - 1e-9) best = { e: k, s, d }; });
  return best; }
function sewDist(S) {   // the length along the corridors from point S ({e, s}) to every node (Dijkstra, a plain scan: a few hundred nodes)
  const G = sewNet(), e = G.edges[S.e], n = G.nodes.length, D = new Float64Array(n).fill(Infinity), done = new Uint8Array(n);
  D[e.a] = S.s; D[e.b] = Math.min(D[e.b], e.len - S.s);
  for (;;) { let k = -1, b = Infinity; for (let i = 0; i < n; i++) if (!done[i] && D[i] < b) { b = D[i]; k = i; } if (k < 0) break; done[k] = 1;
    for (const q of G.nodes[k].e) { const E = G.edges[q], o = E.a === k ? E.b : E.a; if (b + E.len < D[o]) D[o] = b + E.len; } }
  return D; }
function sewNearest(W, S, skip) {   // the nearest open manhole along the corridors from S: {M, d} or null (skip: manholes left out — Z285's watched)
  const G = sewNet(), D = sewDist(S); let best = null; for (const m of (W.sewer && W.sewer.open) || []) { const M = G.mh[m], d = D[M.n]; if (skip && skip.includes(m)) continue;
    if (d < Infinity && (!best || d < best.d)) best = { M, d }; } return best; }
// ---- the door key: down by an open manhole, up at one; the walk along the corridor
function sewDoor(W, P) {   // sim.js door, on foot with no car nor scooter in reach: by an open manhole you go down (a bot never)
  if (!SEWER.on || !MAPCAP.sewers || !W.sewer || P.bot) return null; const f = P.foot;
  if (!f || f.sewer || f.roof || f.stair || f.ride || f.climb || f.fall || f.swim || f.scoot || f.hop || f.down > 0) return null;
  const G = sewNet(); let M = null, bd = SEWER.reach; for (const m of W.sewer.open) { const q = G.mh[m], d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; M = q; } }
  if (!M) return null; const hx = Math.sin(f.heading * D2R), hy = Math.cos(f.heading * D2R); let ek = -1, dot = -2;
  for (const k of G.nodes[M.n].e) { const e = G.edges[k], q = (e.ux * hx + e.uy * hy) * (e.a === M.n ? 1 : -1); if (q > dot) { dot = q; ek = k; } }   // (the corridor
  // nearest the way you faced)
  const e = G.edges[ek], fw = e.a === M.n; f.sewer = { e: ek, s: fw ? 0 : e.len, dir: fw ? 1 : -1, t0: W.cycle, m: M.id, want: 0, bk: 0, stop: -1 };
  f.walking = false; f.slide = null; sewPlace(f); sewState(W).ins++;
  return `schodzisz do kanału (${M.name}) — wyjdziesz tylko otwartym włazem; otwarte teraz: ${W.sewer.open.length}`; }
function sewOut(W, P, M) {   // up the manhole M onto its pavement — on foot as one who just came back (sim.js playerOut's respawn)
  const f = P.foot, [x, y] = pushOutCircle(M.x, M.y, 0.1, W); P.foot = { x, y, heading: f.heading, walking: false, down: 0, stam: f.stam }; }
function sewUp(W, P) {   // sim.js door, underground: at a node with an open manhole you climb out; anywhere else you hear where the open ones are
  const f = P.foot, G = sewNet(), S = sewState(W), k = sewNode(f.sewer), M = k >= 0 && G.nodes[k].mh >= 0 ? G.mh[G.nodes[k].mh] : null;
  if (M && S.open.includes(M.id)) { sewOut(W, P, M); S.outs++; return `wychodzisz z kanału — ${M.name}`; }
  const q = sewNearest(W, f.sewer);
  return (M ? 'właz zamknięty' : 'tu nie ma włazu') + (q ? ` — najbliższy otwarty: ${Math.round(q.d)} bl kanałem (${q.M.name})` : ' — żaden nie jest teraz otwarty, poczekaj na ekipę'); }
function sewPick(S, n) {   // at node n, come along S.e: the branch wanted (left/right) if there is one, else straight on; a bend has one way; none: stop
  const G = sewNet(), e0 = G.edges[S.e], hin = Math.atan2(e0.ux * S.dir, e0.uy * S.dir) / D2R, opts = [];
  for (const k of G.nodes[n].e) { if (k === S.e) continue; const e = G.edges[k], s = e.a === n ? 1 : -1; opts.push([k, wrap(Math.atan2(e.ux * s, e.uy * s) / D2R - hin)]); }
  if (!opts.length) return null; if (opts.length === 1) return opts[0][0];
  if (S.want) { const side = opts.filter((o) => o[1] * S.want > 30).sort((a, b) => Math.abs(a[1] - S.want * 90) - Math.abs(b[1] - S.want * 90))[0]; if (side) return side[0]; }
  const st = opts.find((o) => Math.abs(o[1]) <= 30); return st ? st[0] : null; }
function sewStep(W, f, c) {   // sim.js walkStep, underground (as the fire escape's stairs, roofs.js stepStairs): along the corridor's axis only
  const G = sewNet(), S = f.sewer; f.hop = null; if (c.steer) S.want = Math.sign(c.steer);
  if (c.back && !S.bk) { S.dir = -S.dir; S.want = 0; S.stop = -1; } S.bk = c.back ? 1 : 0;   // down: turn round (a press)
  let go = c.throttle ? SEWER.v : 0; f.walking = go > 0;
  while (go > 1e-9) { const e = G.edges[S.e], end = S.dir > 0 ? e.len : 0, room = Math.abs(end - S.s);
    if (go <= room) { S.s += S.dir * go; break; }
    S.s = end; go -= room; const n = S.dir > 0 ? e.b : e.a, k = sewPick(S, n);
    if (k == null) { f.walking = false; if (S.stop !== n) evDla(W, 'door', G.nodes[n].e.length > 1 ? 'rozwidlenie — strzałką w lewo albo w prawo wybierz odnogę'
      : 'koniec kanału — strzałką w dół zawrócisz', W.players.find((Q) => Q.foot === f)); S.stop = n; break; }
    const E2 = G.edges[k]; S.e = k; S.dir = E2.a === n ? 1 : -1; S.s = S.dir > 0 ? 0 : E2.len; S.want = 0; S.stop = -1; }
  sewPlace(f); }
// ---- the crews' calendar and the open set (the host, every step)
const sewSurf = (W) => W.players.filter((P) => !sewIn(P));   // the players on the street (only they see the street)
const sewUnseen = (W, x, y) => NEAR.out({ players: sewSurf(W), magnet: W.magnet }, x, y, 1);
function sewJob(S, M, c, last, sos, by) { return { id: S.next++, kind: 'kanal', mh: M.id, x: M.x, y: M.y, name: M.name, c0: c, end: c + last, pend: c + last,
  tOpen: c + (sos ? SEWER.sosOpen : SEWER.openT), tClose: c + last - SEWER.closeT, done: false, mat: false, cones: [], crew: [], sos, by: by ?? null }; }
function sewPlan(W, S, c, J) {   // the host's planner: a window every SEWER.every steps, one draw — the seed and the clock only, never a player
  if (c < SEWER.first || (c - SEWER.first) % SEWER.every) return; const k = (c - SEWER.first) / SEWER.every, G = sewNet(), sd = W.seed | 0;
  const live = J.filter((j) => j.kind === 'kanal' && !j.sos && j.c0 <= c && c < j.pend);   // (the planned times: a crew driven off still counts to its planned end)
  if (live.length >= SEWER.max || !G.mh.length || u01(h32(RND.SEWER, sd, k, 0)) >= SEWER.p) return;
  for (let t = 0; t < SEWER.tries; t++) { const M = G.mh[Math.floor(u01(h32(RND.SEWER, sd, k, 1 + t)) * G.mh.length)];
    if (live.some((j) => Math.hypot(j.x - M.x, j.y - M.y) < SEWER.apart) || (typeof GATES !== 'undefined' && GATES.on && onDrive(W, M.x, M.y))) continue;
    J.push(kvLead(W, sewJob(S, M, c, SEWER.last[0] + Math.floor(u01(h32(RND.SEWER, sd, k, 9)) * (SEWER.last[1] - SEWER.last[0])), false))); return; } }   // (D2987: its van's lead, kanal_ekipa.js)
function sewKit(W, j) {   // the crew's four cones round the manhole and its two men either side of it (cement.js stepCrewPed walks them to it)
  const G = sewNet(), M = G.mh[j.mh], n = G.nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L = Math.hypot(ox, oy) || 1, ac = [ox / L, oy / L], al = [ac[1], -ac[0]];
  j.cones = [-1, 1].flatMap((sa) => [-0.25, 0.25].map((so) => { const [x, y] = freeSpot(M.x + al[0] * sa * 0.6 + ac[0] * so, M.y + al[1] * sa * 0.6 + ac[1] * so, PROP.cone.r);
    return addProp(W, 'cone', x, y); }));
  j.crew = [-0.35, 0.35].map((u) => { const [x, y] = pushOutCircle(M.x + al[0] * u, M.y + al[1] * u, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
    p.job = j; p.road = true; p.crew = 'crewman'; return p; });
  j.mat = true; }
const sewKitSpots = (j) => [[j.x, j.y], ...j.cones.map((q) => [q.x, q.y]), ...j.crew.filter((p) => p.mode !== 'gone').map((p) => [p.x, p.y])];
function sewUnkit(W, j) { for (const q of j.cones) q.gone = true; for (const p of j.crew) if (roadAlive(W, p)) request(W, p, 'gone'); else p.crew = null;
  j.cones = []; j.crew = []; j.mat = false; }
function sewJobStep(W, j, c, surf) {   // one manhole's crew: born round the players out of sight, gone unseen, ended at its time (the manhole's state is its times)
  if (j.van) { kvJobStep(W, j, c, surf); return; }   // Z239 (v285e, D2980): a crew that came by its van — its own life (kanal_ekipa.js)
  const near = (r) => surf.some((P) => { const q = posOf(W, P); return Math.hypot(q.x - j.x, q.y - j.y) < r; });
  const alive = j.crew.some((p) => roadAlive(W, p)), unseen = () => sewKitSpots(j).every(([x, y]) => sewUnseen(W, x, y));
  if (c >= j.end) { if (!j.mat || unseen() || c >= j.end + SEWER.pack || !alive) { if (j.mat) sewUnkit(W, j); j.done = true; } return; }
  if (!j.mat) { const w = SEWVAN.on && kvWant(W, j, surf); if (!j.quit && near(SEWER.near) && (w || sewUnseen(W, j.x, j.y)) && !sewState(W).jobs.some((q) => q !== j && q.mat && q.mh === j.mh)) {
    if (SEWVAN.on && kvKit(W, j)) return;   // Z239 (v285e, D2980): by its van (kanal_ekipa.js); D2987 (w): the nearest still to open — its van even in view
    if (w && !sewUnseen(W, j.x, j.y)) return; sewKit(W, j); if (!sewKitSpots(j).every(([x, y]) => sewUnseen(W, x, y))) sewUnkit(W, j); } return; }   // (a cone pushed into view: not now)
  if ((!near(SEWER.far) || !alive) && unseen()) sewUnkit(W, j); }
function sewGuard(W, S, c, J) {   // the guarantee for every player underground: a crew sent to a manhole within reach; past maxT the last resort
  for (const P of W.players) { if (!sewIn(P)) continue; const f = P.foot, t = c - f.sewer.t0;
    if (t < SEWER.grace || (t - SEWER.grace) % SEWER.check) continue; const D = sewDist(f.sewer), G = sewNet(), wt = S.watch || [];   // (Z285: watched — no way out)
    const ok = (j, soon) => !j.done && j.kind === 'kanal' && !wt.includes(j.mh) && j.tOpen <= c + soon && D[G.mh[j.mh].n] <= SEWER.look
      && Math.min(j.tClose, j.end) >= Math.max(c, j.tOpen) + D[G.mh[j.mh].n] / SEWER.v + 30;   // (open long enough to get there)
    if (t >= SEWER.maxT && !J.some((j) => ok(j, 0))) { const M = G.mh.reduce((a, b) => (D[b.n] < D[a.n] ? b : a)); sewOut(W, P, M); S.sos++;
      event(W, 'door', `awaryjne wyjście — ekipa wyciąga cię włazem: ${M.name}`, P.id); continue; }
    if (J.some((j) => ok(j, SEWER.sosOpen) || (j.sos && j.by === P.id && !j.done && c < j.tClose))) continue;
    const C = G.mh.filter((M) => D[M.n] >= SEWER.sosMin && D[M.n] <= SEWER.look && !wt.includes(M.id) && !J.some((j) => !j.done && j.mh === M.id && c < j.tClose));
    const M = C.length ? C[h32(RND.SEWER, W.seed | 0, c, P.id) % C.length] : G.mh.filter((q) => !wt.includes(q.id)).reduce((a, b) => (D[b.n] < D[a.n] ? b : a));
    J.push(sewJob(S, M, c, SEWER.sosLast, true, P.id)); S.sosN++;
    event(W, 'door', `nad tobą słychać ekipę — zaraz otworzą właz: ${M.name}, ${Math.round(D[M.n])} bl kanałem`, P.id); } }
function stepSewer(W) {   // sim.js tick (F10, before the clock moves on), the town: the calendar, the guarantee, every crew, the open set
  const S = sewState(W), J = S.jobs, c = W.cycle, surf = sewSurf(W); sewPlan(W, S, c, J); sewGuard(W, S, c, J);
  if (SEWCH.on) schStep(W);   // Z293 (v285e, D2982): the officers who followed a man down (kanal_poscig.js)
  for (const j of J) if (j.kind === 'kanal' && !j.done) sewJobStep(W, j, c, surf);
  S.open = [...new Set(J.filter((j) => j.kind === 'kanal' && !j.done && c >= j.tOpen && c < Math.min(j.tClose, j.end) && !(j.van && j.van.hold)).map((j) => j.mh))].sort((a, b) => a - b);   // (D2980: a van's
  // manhole waits for its crew)
  if (J.length > SEWER.keep) S.jobs = J.filter((j) => !j.done || c < j.pend); }   // (one ended early stays to its planned end: the planner
// reads its times)
function forceManhole(W, m, last = 2400, kit = false) {   // the dev scenes and tests: a crew at manhole m from now, open at once (kit: its men and cones there now)
  const S = sewState(W), M = sewNet().mh[m]; if (!M) return null; const j = sewJob(S, M, W.cycle, last, false); j.tOpen = W.cycle; j.forced = true;
  S.jobs.push(j); S.open = [...new Set([...S.open, m])].sort((a, b) => a - b); if (kit) sewKit(W, j); return j; }
function sewPut(W, P, m) {   // the dev scenes: player P down in the sewer at manhole m's node, facing along its first corridor
  const G = sewNet(), M = G.mh[m], k = G.nodes[M.n].e[0], e = G.edges[k], fw = e.a === M.n; P.car = null; P.entering = null;
  P.foot = { x: M.x, y: M.y, heading: 0, walking: false, down: 0, sewer: { e: k, s: fw ? 0 : e.len, dir: fw ? 1 : -1, t0: W.cycle, m, want: 0, bk: 0, stop: -1 } };
  sewPlace(P.foot); sewState(W); return P.foot; }
// ---- the network: the open set for everyone, his own time underground and the manhole a crew opens for him
function sewFrame(W, P) {   // town.mjs: [open manholes, 0 | [steps underground, the crew's manhole for him or -1]] — null while there was never a manhole
  if (!W.sewer) return null; const f = P.foot, mine = f && f.sewer ? [W.cycle - f.sewer.t0, ((W.sewer.jobs || []).find((j) => j.sos && j.by === P.id && !j.done) || { mh: -1 }).mh] : 0;
  const out = W.sewer.watch && W.sewer.watch.length ? [W.sewer.open.slice(), mine, W.sewer.watch.slice()] : [W.sewer.open.slice(), mine];   // (Z285: the watched ones)
  const ch = schFrame(W); if (ch) { if (out.length < 3) out.push([]); out.push(ch); } return out; }   // (Z293, D2982: the officers below — kanal_poscig.js)
function sewApply(W, sw) { W.sewer = { open: (sw && sw[0]) || [], mine: (sw && sw[1]) || 0, guest: true, next: 0, ins: 0, outs: 0, sos: 0, sosN: 0 };   // replicate.mjs
  if (sw && sw[2] && sw[2].length) W.sewer.watch = sw[2]; if (sw && sw[3]) schApply(W, sw[3]); }   // (Z293, D2982: the officers below)
function sewHint(W, P) {   // the bar's text underground (view_sewer.js; the guest's copy too) — null on the street
  if (!SEWER.on || !MAPCAP.sewers || !P || !P.foot || !P.foot.sewer) return null; const G = sewNet(), f = P.foot, S = f.sewer.e != null ? f.sewer : sewLocate(f.x, f.y);
  const k = sewNode(S), M = k >= 0 && G.nodes[k].mh >= 0 ? G.mh[G.nodes[k].mh] : null, op = (W.sewer && W.sewer.open) || [], wt = (W.sewer && W.sewer.watch) || [];
  const q = sewNearest(W, S, wt.length ? wt : null), ps = wt.filter((m) => op.includes(m)).length;   // (Z285: the nearest one with no police car at it)
  if (M && op.includes(M.id)) return wt.includes(M.id) ? `KANAŁ · nad tobą otwarty właz, ale PILNUJĄ GO PSY — E: wyjście prosto w radiowóz (${M.name})`
    : `KANAŁ · otwarty właz nad tobą — E: wyjście (${M.name})`;
  return `KANAŁ · ↑ idź ↓ zawróć ←/→ odnoga · otwarte: ${op.length}` + (ps ? ` · psy pilnują ${ps}` : '')
    + (q ? ` · najbliższe${ps ? ' bez psów' : ''} ${Math.round(q.d)} bl (${q.M.name})` : ' · czekaj na ekipę') + schHint(W, P); }   // (Z293, D2982: the officers below)
