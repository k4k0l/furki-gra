// @furki rank=1160 core
// @furki export=PVN,paveNet,pavePath
// furki — MANIFEST-AI AI-P1 (D93, OWN): the town's pavement net, built once from its streets (CITYNET, CITYRUNS) on first use. Nodes: at
// every junction and dead end the corners of the pavement round it, on the pavement's middle line (half the street plus 0.3 b out); a corner
// inside a building or the water is left out. Edges: along both sides of every street from one junction's corner to the next one's (over a
// bridge too — its pavement), and across each street at a junction from corner to corner (a zebra where the junction has lights); a
// junction's two corners on a side with no street are joined round it; the ferry joins its two slips; the drawbridge's edges are marked
// (raised, they are water). An edge through a building, or over water off a bridge, is not made. Along a lot under 1.2 b wide the pavement
// is marked single-file. pavePath(x0, y0, x1, y1): the shortest way on foot (A* with a binary heap) as points. Nothing in the step uses it
// yet (the people will — AI-P2, AI-P3), so the traces stay.
const PVN = { off: 0.3, narrow: 1.2, step: 0.25, net: null, ms: 0, oneway: true };
// Z249 v22x (the town's review): a one-way street's arm against its way is a street too (CITYNET's exits are the drivers' — a W- or S-bound
// one-way street got no pavement edges along it, and its arm at a junction a 'round' edge straight over its carriageway, no crossing).
// PVN.oneway = false: the net as v221 (nothing in the step reads it)
const paveHas = (N, d) => !!N.ex[d] || (PVN.oneway && !N.dead && !!paveStreet(d === 'E' || d === 'W', d === 'E' || d === 'W' ? N.y : N.x,
  (d === 'E' || d === 'W' ? N.x : N.y) + (d === 'E' || d === 'N' ? 0.25 : -0.25)));
const paveStreet = (hz, c, t) => CITYRUNS.find((R) => R.hz === hz && Math.abs(R.c - c) < 0.01 && t >= R.a - 0.01 && t <= R.b + 0.01);
const paveW = (R) => (R ? roadCls(R.o).w : CITY.road);
function paveWet(x, y, bridgeOk) { if (!wetRaw(x, y)) return false;
  return !(bridgeOk && CITYRUNS.some((R) => R.o.bridge && (R.hz ? Math.abs(y - R.c) <= paveW(R) / 2 + 0.7 && x >= R.a && x <= R.b
    : Math.abs(x - R.c) <= paveW(R) / 2 + 0.7 && y >= R.a && y <= R.b))); }
const paveInB = (x, y) => fixedNear(x, y, x, y).some((F) => (F.kind === 'building' || F.kind === 'wall') && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1);
function paveFree(x0, y0, x1, y1, bridgeOk) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / PVN.step));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (paveInB(x, y) || paveWet(x, y, bridgeOk)) return false; } return true; }
function paveBuild() {
  const t0 = typeof performance === 'object' ? performance.now() : 0, nodes = [], edges = [], at = new Map(), Q = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const corner = (N, sx, sy) => at.get(`${N.i},${N.j},${sx},${sy}`);
  for (const N of CITYNET.nodes.values()) { const wv = paveW(paveStreet(false, N.x, N.y)), wh = paveW(paveStreet(true, N.y, N.x));
    for (const [sx, sy] of Q) { const B = N.bend && N.bend.sx === sx && N.bend.sy === sy && N.bend, q = B && (B.ri - PVN.off) / Math.SQRT2;   // Z225: inside a curve
      const x = B ? B.cx - sx * q : N.x + sx * (wv / 2 + PVN.off), y = B ? B.cy - sy * q : N.y + sy * (wh / 2 + PVN.off);   // its corner on the curve's pavement
      if (x < 0 || y < 0 || x > CITY.W || y > CITY.H || paveInB(x, y) || paveWet(x, y, true)) continue;
      const k = nodes.length; nodes.push({ x, y, J: N, e: [] }); at.set(`${N.i},${N.j},${sx},${sy}`, k); } }
  const edge = (a, b, o) => { if (a == null || b == null || a === b) return; const A = nodes[a], B = nodes[b];
    if (!o.ferry && !paveFree(A.x, A.y, B.x, B.y, !o.cross)) return; const L = { a, b, len: Math.hypot(A.x - B.x, A.y - B.y), ...o };
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const lot = !o.cross && !o.ferry && LOTS.find((l) => mx >= l.x0 && mx <= l.x1 && my >= l.y0 && my <= l.y1); if (lot && Math.min(lot.x1 - lot.x0, lot.y1 - lot.y0) < PVN.narrow) L.narrow = true;
    edges.push(L); A.e.push(edges.length - 1); B.e.push(edges.length - 1); };
  for (const N of CITYNET.nodes.values()) {
    for (const d of ['E', 'N']) { if (!paveHas(N, d) && !(N.dead && N.back === d)) continue; const M = CITYNET.next(N, d); if (!M) continue; const hz = d === 'E';
      const R = paveStreet(hz, hz ? N.y : N.x, hz ? (N.x + M.x) / 2 : (N.y + M.y) / 2), draw = !!(R && R.o.bridge === 'draw');
      for (const s of [1, -1]) edge(corner(N, hz ? 1 : s, hz ? s : 1), corner(M, hz ? -1 : s, hz ? s : -1), { side: true, draw }); }
    const z = !N.dead && !N.nolight;   // across each arm of the junction: a zebra where it has lights
    if (paveHas(N, 'N')) edge(corner(N, -1, 1), corner(N, 1, 1), { cross: true, zebra: z }); if (paveHas(N, 'S')) edge(corner(N, -1, -1), corner(N, 1, -1), { cross: true, zebra: z });
    if (paveHas(N, 'E')) edge(corner(N, 1, -1), corner(N, 1, 1), { cross: true, zebra: z }); if (paveHas(N, 'W')) edge(corner(N, -1, -1), corner(N, -1, 1), { cross: true, zebra: z });
    const around = { N: [[-1, 1], [1, 1]], S: [[-1, -1], [1, -1]], E: [[1, -1], [1, 1]], W: [[-1, -1], [-1, 1]] };   // no street that way: the pavement goes round
    for (const d of ['N', 'S', 'E', 'W']) if (!paveHas(N, d) && !(N.dead && N.back === d)) edge(corner(N, ...around[d][0]), corner(N, ...around[d][1]), { side: true, round: true }); }
  const S = typeof CITYSQ !== 'undefined' && CITYSQ && CITYSQ.pass;   // Z117 slice 11: the passage through a quarter (squares.js) — a node at each mouth
  if (S) { const mouth = (x) => { const k = nodes.length, on = nodes.filter((n) => Math.abs(n.x - x) < 0.01); nodes.push({ x, y: S.y, J: null, e: [], pass: true });   // on its
    // pavement line, joined to the corners next to it along the street, and the two mouths joined through the passage
    for (const sd of [-1, 1]) { const q = on.filter((n) => (n.y - S.y) * sd > 0).sort((a, b) => Math.abs(a.y - S.y) - Math.abs(b.y - S.y))[0];
      if (q) edge(k, nodes.indexOf(q), { side: true }); } return k; };
    edge(mouth(S.x0 + PVN.off), mouth(S.x1 - PVN.off), { side: true, pass: true }); }
  if (CITY.ferry) { const F = CITY.ferry, near = (x) => { let b = null, d = 1e9; nodes.forEach((n, k) => { const e = Math.hypot(n.x - x, n.y - F.at); if (e < d) { d = e; b = k; } }); return b; };
    edge(near(F.q0 - 1), near(F.q1 + 1), { ferry: true }); }   // (the ferry runs along x at y = at, from q0 to q1 — ferry.js FX)
  PVN.ms = typeof performance === 'object' ? performance.now() - t0 : 0; return paveTownFirst({ nodes, edges });
}
function paveTownFirst(G) {   // Z268 (D209): a village's corners (CITYNET N.wies) and every edge to one last, renumbered — the town's net, its nodes' and edges'
  const vil = (k) => !!(G.nodes[k].J && G.nodes[k].J.wies), K = [...G.nodes.keys()], ord = [...K.filter((k) => !vil(k)), ...K.filter(vil)];   // order (the ways'
  if (ord.every((k, i) => k === i)) return G; const at = new Int32Array(ord.length); ord.forEach((k, i) => { at[k] = i; });   // ties), as the board without it
  const nodes = ord.map((k) => ({ ...G.nodes[k], e: [] })), E = G.edges.map((e) => ({ ...e, a: at[e.a], b: at[e.b] })), n0 = K.length - K.filter(vil).length;
  const edges = [...E.filter((e) => e.a < n0 && e.b < n0), ...E.filter((e) => e.a >= n0 || e.b >= n0)];
  edges.forEach((e, i) => { nodes[e.a].e.push(i); nodes[e.b].e.push(i); }); return { nodes, edges }; }
const paveNet = () => PVN.net || (PVN.net = paveBuild());
function paveNear(x, y) {   // the nearest node (the first of equals, as a scan of all of them): Z117 slice 11 — by rings of 4 b cells round
  // the point, stopping once the next ring is farther than the best (the scan of 886 nodes twice a way was a fifth of a way's time)
  const G = paveNet(), C = 4; if (!G.grid) { G.grid = new Map(); G.nodes.forEach((n, k) => { const q = Math.floor(n.x / C) * 4096 + Math.floor(n.y / C);
    if (!G.grid.has(q)) G.grid.set(q, []); G.grid.get(q).push(k); }); }
  const cx = Math.floor(x / C), cy = Math.floor(y / C), see = (i, j) => { const L = G.grid.get(i * 4096 + j); if (L) for (const k of L) { const n = G.nodes[k];
    const e = (n.x - x) ** 2 + (n.y - y) ** 2; if (e < d || (e === d && k < b)) { d = e; b = k; } } };
  let b = -1, d = 1e9;
  for (let r = 0; r <= 4096 / C; r++) { if (r === 0) see(cx, cy);
    else for (let t = -r; t <= r; t++) { see(cx + t, cy - r); see(cx + t, cy + r); if (t > -r && t < r) { see(cx - r, cy + t); see(cx + r, cy + t); } }
    if (b >= 0 && d < (r * C) ** 2) break; }   // (every node past ring r is at least r · C away)
  return b; }
function pavePath(x0, y0, x1, y1, o = {}) {   // the shortest way on foot between two points (o.noFerry, o.raised: the drawbridge up; o.shut: the closed boxes, Z236 C2)
  const G = paveNet(), s = paveNear(x0, y0), t = paveNear(x1, y1); if (s < 0 || t < 0) return null;
  const T = G.nodes[t], g = new Float64Array(G.nodes.length).fill(Infinity), from = new Int32Array(G.nodes.length).fill(-1);
  // Z117 slice 11: the same binary heap in two typed arrays kept on the net (the same order of pops; no pair allocated per push)
  if (!G.hf) { G.hf = new Float64Array(2 * G.edges.length + 2); G.hk = new Int32Array(2 * G.edges.length + 2); } let hf = G.hf, hk = G.hk, hn = 0;
  const swap = (a, b) => { const f = hf[a], k = hk[a]; hf[a] = hf[b]; hk[a] = hk[b]; hf[b] = f; hk[b] = k; };
  const push = (k, f) => { if (hn === hf.length) { const a = new Float64Array(2 * hn), b = new Int32Array(2 * hn); a.set(hf); b.set(hk); G.hf = hf = a; G.hk = hk = b; }
    hf[hn] = f; hk[hn] = k; let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= hf[i]) break; swap(p, i); i = p; } };
  const pop = () => { const top = hk[0]; hn--; if (hn) { hf[0] = hf[hn]; hk[0] = hk[hn]; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
    if (l < hn && hf[l] < hf[m]) m = l; if (r < hn && hf[r] < hf[m]) m = r; if (m === i) break; swap(m, i); i = m; } } return top; };
  g[s] = 0; push(s, Math.hypot(G.nodes[s].x - T.x, G.nodes[s].y - T.y));
  while (hn) { const k = pop(); if (k === t) break; for (const ei of G.nodes[k].e) { const E = G.edges[ei]; if ((o.noFerry && E.ferry) || (o.raised && E.draw)) continue;
    if (o.shut && o.shut.length && closeCut(o.shut, G.nodes[E.a].x, G.nodes[E.a].y, G.nodes[E.b].x, G.nodes[E.b].y)) continue;
    const m = E.a === k ? E.b : E.a, c = g[k] + E.len; if (c < g[m]) { g[m] = c; from[m] = k; push(m, c + Math.hypot(G.nodes[m].x - T.x, G.nodes[m].y - T.y)); } } }
  if (!isFinite(g[t])) return null; const out = []; for (let k = t; k >= 0; k = from[k]) out.unshift([G.nodes[k].x, G.nodes[k].y]); return out; }
