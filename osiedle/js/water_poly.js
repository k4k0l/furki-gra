// @furki rank=150 core
// @furki export=WPOLY,WPG,wpBuild,wpCell,mapWet,wpShape,wpCurrent,wpShore,wpSurfLine,wpField,wpFieldB,wpGoal,wpSand,wpInPoly
// furki — Z228 / D142 (MAPA-ZATOKA.md §1 „(A) Woda jako kształty”, OWN): water as shapes for a map that has them (maps.js `shapes`; the older
// maps keep their rectangles in `water` and every rule of theirs as it was — WPOLY is null there, inWater takes the old path). A shape is
// { rect: [x0, x1, y0, y1] } | { poly: [[x, y], …] } | { river: [corner, …], r: [fillet radius per inner corner], w: [width per leg] }, with flags:
// sea (still open sea: no current, the beach and rocks its exits), still (a dock, the oxbow), flow: [dx, dy] (a rect's current), dry (land cut
// back out of the water: an islet). Shapes may reach past the world's edge (the sea goes on off the board). Built once from the map:
// - the raster WATERGRID: a cell every 0.25 b, 0 land, else the index + 1 of the last wet shape over the cell's centre (dry shapes clear it);
//   inWater reads it (decks and the ferry stay dry as before) — on the old town's rectangles it gives the rectangles bit for bit (water_poly_test);
// - the current (lazily): along a river the tangent of the nearest point of its centre line, downstream; a rect its own `flow`; else none;
// - the shore (lazily): the edges of every shape, cut where land is on one side and water on the other — quays (a ladder every 12 b, Z210),
//   exits (land side in the map's `beach` or `rocks`: out anywhere, D142), the wall faces and surf drawn by view_wpoly.js;
// - the way to a ladder (lazily): a breadth-first field over the water from every ladder's foot — a swimmer goes down it (waterNext);
// - sand (lazily): inside the map's `beach`, how deep, from a distance field to the water.
// No draws, no clock: the same water for every player of a match.
const WPG = { cell: 0.25, quay: 12, beach: 0.5, rock: 1.5, step: 1, wet: 1.5, walk: 0.8 };
function wpArea(P) { let a = 0; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; a += x0 * y1 - x1 * y0; } return a / 2; }
function wpRiverLine(S) {   // the river's centre line, dense: straight legs between fillet arcs (0.5 b steps) — its points and the width at each
  const C = S.river, pts = [], ws = [], add = (x, y, w) => { const q = pts[pts.length - 1]; if (!q || Math.hypot(q[0] - x, q[1] - y) > 1e-6) { pts.push([x, y]); ws.push(w); } };
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  add(C[0][0], C[0][1], S.w[0]);
  for (let k = 1; k < C.length - 1; k++) { const P = C[k], din = unit(C[k - 1], P), dout = unit(P, C[k + 1]), r = S.r[k - 1], w0 = S.w[k - 1], w1 = S.w[k];
    const A = [P[0] - din[0] * r, P[1] - din[1] * r], B = [P[0] + dout[0] * r, P[1] + dout[1] * r], c = [A[0] + B[0] - P[0], A[1] + B[1] - P[1]];
    const a0 = Math.atan2(A[1] - c[1], A[0] - c[0]); let da = Math.atan2(B[1] - c[1], B[0] - c[0]) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const n = Math.max(2, Math.ceil(Math.abs(da) * r / 0.5)); for (let i = 0; i <= n; i++) { const a = a0 + da * i / n; add(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, w0 + (w1 - w0) * i / n); } }
  const E = C[C.length - 1]; add(E[0], E[1], S.w[S.w.length - 1]); return { pts, w: ws }; }
function wpRiverRing(L) {   // the banks: the centre line offset half its width each side → one closed ring (left bank forward, right bank back)
  const { pts, w } = L, n = pts.length, left = [], right = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = w[i] / 2;
    left.push([pts[i][0] - dy / d * h, pts[i][1] + dx / d * h]); right.push([pts[i][0] + dy / d * h, pts[i][1] - dx / d * h]); }
  return left.concat(right.reverse()); }
function wpRing(S) { if (S.rect) { const [x0, x1, y0, y1] = S.rect; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; } if (S.poly) return S.poly.map((p) => p.slice());
  return wpRiverRing(S.line); }
function wpFill(B, ring, v) {   // every cell whose centre is inside the ring (even–odd, per row) set to v — strictly inside, as inRects
  const C = WPG.cell, { nx, ny, g } = B; let ya = Infinity, yb = -Infinity; for (const p of ring) { ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
  const j0 = Math.max(0, Math.floor(ya / C - 0.5)), j1 = Math.min(ny - 1, Math.ceil(yb / C)), n = ring.length, xs = [];
  for (let j = j0; j <= j1; j++) { const yc = (j + 0.5) * C; xs.length = 0;
    for (let k = 0; k < n; k++) { const [x1, y1] = ring[k], [x2, y2] = ring[(k + 1) % n]; if ((y1 <= yc) !== (y2 <= yc)) xs.push(x1 + (yc - y1) * (x2 - x1) / (y2 - y1)); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.floor(xs[k] / C - 0.5) + 1), i1 = Math.min(nx - 1, Math.ceil(xs[k + 1] / C - 0.5) - 1);
      for (let i = i0; i <= i1; i++) g[j * nx + i] = v; } } }
function wpBuild(M) {   // the raster of map M's shapes (memoised on the map) — { nx, ny, g, shapes, rings, boxes }
  if (M._wp) return M._wp; const C = WPG.cell, nx = Math.round(M.W / C), ny = Math.round(M.H / C);
  const B = { nx, ny, g: new Uint8Array(nx * ny), shapes: [], rings: [], boxes: [], M };
  const list = M.shapes || M.water.map((q) => ({ rect: q })); if (list.length > 254) throw new Error('water_poly: more than 254 shapes');
  list.forEach((S0, k) => { const S = { ...S0, k }; if (S.river) S.line = wpRiverLine(S); const ring = wpRing(S);
    if ((wpArea(ring) > 0) === !!S.dry) ring.reverse();   // (wet rings anticlockwise, dry ones clockwise: one Path2D, non-zero — an islet is a hole)
    B.shapes.push(S); B.rings.push(ring); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    S.box = { x0, x1, y0, y1 }; if (!S.dry) B.boxes.push({ x0: Math.max(0, x0), x1: Math.min(M.W, x1), y0: Math.max(0, y0), y1: Math.min(M.H, y1) }); });
  for (const S of B.shapes) if (!S.dry) wpFill(B, B.rings[S.k], S.k + 1);
  for (const S of B.shapes) if (S.dry) wpFill(B, B.rings[S.k], 0);
  return (M._wp = B); }
function wpCell(B, x, y) { const C = WPG.cell, i = Math.min(B.nx - 1, Math.max(0, Math.floor(x / C))), j = Math.min(B.ny - 1, Math.max(0, Math.floor(y / C)));
  return B.g[j * B.nx + i]; }
const mapWet = (M) => (M.shapes ? ((B) => (x, y) => wpCell(B, x, y) > 0)(wpBuild(M)) : (x, y) => M.water.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1));
const WPOLY = typeof CITY !== 'undefined' && CITY && CITY.shapes ? wpBuild(CITY) : null;
const wpWet = (x, y) => wpCell(WPOLY, x, y) > 0;
const wpShape = (x, y) => { const v = wpCell(WPOLY, x, y); return v ? WPOLY.shapes[v - 1] : null; };   // the shape of the water at a point (null: land)
function wpInPoly(P, x, y) { let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j], xi = a[0], yi = a[1], xj = b[0], yj = b[1];
  if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside; }
const wpExitLand = (x, y) => !!WPOLY && [...(CITY.beach ? [CITY.beach] : []), ...(CITY.rocks || [])].some((P) => wpInPoly(P, x, y));   // out of the sea anywhere here
const wpBankLand = (x, y) => !!WPOLY && (CITY.banks || []).some((P) => wpInPoly(P, x, y));   // Z268 review: a natural bank (data `banks`) — out anywhere, as off
// the rocks (an exit, rocks: no sand; E.bank — drawn as grass and reeds, no boulders: view_wpoly.js, view_wies.js)
// ---- the current: a river along its centre line, downstream; a rect its own flow; still water none
function wpCurrentBuild() {
  const B = WPOLY; if (B.cur) return B.cur; const C = WPG.cell, cur = new Int16Array(B.nx * B.ny).fill(-1), dist = new Float32Array(B.nx * B.ny).fill(1e9), segs = [];
  for (const S of B.shapes) if (S.river) { const { pts, w } = S.line;
    for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
      const r = Math.max(w[k], w[k + 1]) / 2 + 0.5;
      const si = segs.length; segs.push([ux, uy]);
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r) / C)), i1 = Math.min(B.nx - 1, Math.floor((Math.max(ax, bx) + r) / C));
      const j0 = Math.max(0, Math.floor((Math.min(ay, by) - r) / C)), j1 = Math.min(B.ny - 1, Math.floor((Math.max(ay, by) + r) / C));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * B.nx + i; if (B.g[q] !== S.k + 1) continue;
        const px = (i + 0.5) * C - ax, py = (j + 0.5) * C - ay, t = Math.max(0, Math.min(L, px * ux + py * uy)), d = Math.hypot(px - t * ux, py - t * uy);
        if (d < dist[q]) { dist[q] = d; cur[q] = si; } } } }
  return (B.cur = { cell: cur, segs }); }
function wpCurrent(x, y) {   // [dx, dy] a step (water_city.js cityCurrent): SWIM.current along the river's flow, a rect's flow, else none
  const S = wpShape(x, y); if (!S || S.sea || S.still) return [0, 0];
  if (S.flow) return [S.flow[0] * SWIM.current, S.flow[1] * SWIM.current]; if (!S.river) return [0, 0];
  const K = wpCurrentBuild(), C = WPG.cell, B = WPOLY, i = Math.min(B.nx - 1, Math.max(0, Math.floor(x / C))), j = Math.min(B.ny - 1, Math.max(0, Math.floor(y / C)));
  const s = K.cell[j * B.nx + i];
  return s < 0 ? [0, 0] : [K.segs[s][0] * SWIM.current, K.segs[s][1] * SWIM.current]; }
// ---- the shore: every shape's edges where water meets land — quays, exits; and the ladders (water_city.js cityLadders)
function wpShore() {   // [{ a, b, n (into the water), kind: 'quay' | 'exit' }], runs along the edges in 0.5 b pieces (made once)
  const B = WPOLY; if (B.shore) return B.shore; const out = [], h = 0.3;
  for (const S of B.shapes) { const R = B.rings[S.k], n = R.length;
    for (let k = 0; k < n; k++) { const a = R[k], b = R[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, m = Math.max(1, Math.round(L / 0.5));
      for (let i = 0; i < m; i++) { const t = (i + 0.5) * L / m, px = a[0] + ux * t, py = a[1] + uy * t; if (px < 0 || py < 0 || px > CITY.W || py > CITY.H) continue;
        let nx = -uy, ny = ux; const w1 = wpWet(px + nx * h, py + ny * h), w2 = wpWet(px - nx * h, py - ny * h); if (w1 === w2) continue; if (!w1) { nx = -nx; ny = -ny; }
        const bank = wpBankLand(px - nx * h, py - ny * h), kind = bank || wpExitLand(px - nx * h, py - ny * h) ? 'exit' : 'quay', p0 = [a[0] + ux * i * L / m, a[1] + uy * i * L / m];
        const p1 = [a[0] + ux * (i + 1) * L / m, a[1] + uy * (i + 1) * L / m];
        const q = out[out.length - 1], same = q && q.kind === kind && q.S === S.k && !q.bank === !bank && Math.abs(q.n[0] - nx) < 1e-9 && Math.abs(q.n[1] - ny) < 1e-9;
        if (same && Math.hypot(q.b[0] - p0[0], q.b[1] - p0[1]) < 1e-6) q.b = p1;
        else out.push({ a: p0, b: p1, n: [nx, ny], kind, S: S.k, rocks: kind === 'exit' && !(CITY.beach && wpInPoly(CITY.beach, px - nx * h, py - ny * h)),
          ...(bank ? { bank: true } : {}) }); } } }
  return (B.shore = out); }
function wpSurfLine() {   // Z229: the beach's waterline as ordered lines — the shore's exits off the sand joined along their ring, resampled every 0.25 b,
  // each point with its distance along the line and its normal into the water smoothed over ±1 b (the surf's wave fronts are these lines pushed
  // out along the normals: view_wpoly.js); made once. [{ x, y, nx, ny, s: Float32Array, n, L, box }]
  const B = WPOLY; if (B.surf) return B.surf; const runs = [], st = 0.25, out = [];
  for (const E of wpShore()) { if (E.kind !== 'exit' || E.rocks) continue; const q = runs[runs.length - 1], e = q && q[q.length - 1];
    if (e && e.S === E.S && Math.hypot(e.b[0] - E.a[0], e.b[1] - E.a[1]) < 1e-6) q.push(E); else runs.push([E]); }
  for (const Q of runs) { const P = [Q[0].a, ...Q.map((E) => E.b)], cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = cum[cum.length - 1], n = Math.floor(L / st) + 1; if (L < 2) continue;
    const x = new Float32Array(n), y = new Float32Array(n), nx = new Float32Array(n), ny = new Float32Array(n), s = new Float32Array(n);
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (let i = 0, k = 1; i < n; i++) { const t = Math.min(L, i * st); while (k < P.length - 1 && cum[k] < t) k++; const u = (t - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1);
      x[i] = P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u; y[i] = P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u; s[i] = t;
      box.x0 = Math.min(box.x0, x[i]); box.x1 = Math.max(box.x1, x[i]); box.y0 = Math.min(box.y0, y[i]); box.y1 = Math.max(box.y1, y[i]); }
    const sg = (y[Math.min(n - 1, 4)] - y[0]) * Q[0].n[0] - (x[Math.min(n - 1, 4)] - x[0]) * Q[0].n[1] < 0 ? -1 : 1;   // (the water's side, as the first piece says)
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 4), b = Math.min(n - 1, i + 4), tx = x[b] - x[a], ty = y[b] - y[a], m = Math.hypot(tx, ty) || 1;
      nx[i] = sg * ty / m; ny[i] = -sg * tx / m; }
    out.push({ x, y, nx, ny, s, n, L, box }); }
  return (B.surf = out); }
function wpLadders(make, dryFreeAt) {   // the ladders of the polygon water: quays a ladder every WPG.quay b of each run (make: water_city.js's checks), exits (the
  // beach every 0.5 b, rocks every 1.5 b — not drawn as ladders) wherever the top is free
  const out = [], put = (x, y, n, o) => { const hz = Math.abs(n[1]) >= Math.abs(n[0]), s = hz ? Math.sign(n[1]) : Math.sign(n[0]);
    const foot = [x + n[0] * LADDERS.foot, y + n[1] * LADDERS.foot], top = [x - n[0] * LADDERS.top, y - n[1] * LADDERS.top];
    if (!cityWet(...foot) || !dryFreeAt(...top) || out.some((l) => Math.hypot(l.x - x, l.y - y) < (o ? 0.3 : LADDERS.gap))) return false;
    if (!o && make && !make(x, y, top, foot)) return false; out.push({ x, y, hz, s, n, foot, top, ...(o || {}) }); return true; };
  const chains = [];   // the shore's pieces joined into runs along each ring (a curved bank is many short pieces with turning normals)
  for (const E of wpShore()) { const q = chains[chains.length - 1], e = q && q[q.length - 1];
    if (e && e.S === E.S && e.kind === E.kind && e.rocks === E.rocks && !e.bank === !E.bank && Math.hypot(e.b[0] - E.a[0], e.b[1] - E.a[1]) < 1e-6) q.push(E); else chains.push([E]); }
  for (const Q of chains) { const len = Q.map((E) => Math.hypot(E.b[0] - E.a[0], E.b[1] - E.a[1])), L = len.reduce((a, b) => a + b, 0);
    const at = (t) => { let k = 0; while (k < Q.length - 1 && t > len[k]) { t -= len[k]; k++; } const E = Q[k], u = Math.max(0, Math.min(1, t / len[k]));
      return [E.a[0] + (E.b[0] - E.a[0]) * u, E.a[1] + (E.b[1] - E.a[1]) * u, E.n]; };
    if (Q[0].kind === 'exit') { const st = Q[0].rocks ? WPG.rock : WPG.beach; for (let t = st / 2; t < L; t += st) put(...at(t), { beach: true, rocks: Q[0].rocks }); continue; }
    if (L < LADDERS.min) continue; const k = Math.max(1, Math.round(L / WPG.quay));
    for (let i = 0; i < k; i++) for (const d of LADDERS.shift) { const t = (i + 0.5) * L / k + d; if (t < 0 || t > L) continue; if (put(...at(t))) break; } }
  return out; }
// ---- the way to a ladder: a breadth-first field over the water from every ladder's foot (8 neighbours, 5 a side, 7 a diagonal), made once
function wpField() {
  const B = WPOLY; if (B.field) return B.field; const { nx, ny, g } = B, C = WPG.cell, D = new Int32Array(nx * ny).fill(-1), q = [];
  for (const l of cityLadders()) { const i = Math.floor(l.foot[0] / C), j = Math.floor(l.foot[1] / C); if (i < 0 || j < 0 || i >= nx || j >= ny) continue; const k = j * nx + i;
    if (g[k] && D[k] !== 0) { D[k] = 0; q.push(k); } }
  const NB = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]];
  let cur = q, lvl = 0; const buckets = new Map([[0, q]]);   // (a bucket queue by distance: exact for integer steps)
  for (; buckets.size; lvl++) { cur = buckets.get(lvl); if (!cur) continue; buckets.delete(lvl);
    for (const k of cur) { if (D[k] !== lvl) continue; const i = k % nx, j = (k - i) / nx;
      for (const [di, dj, c] of NB) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const m = b * nx + a; if (!g[m]) continue;
        if (di && dj && (!g[j * nx + a] || !g[b * nx + i])) continue;   // (no cutting a land corner)
        const e = lvl + c; if (D[m] >= 0 && D[m] <= e) continue; D[m] = e; let L = buckets.get(e); if (!L) buckets.set(e, (L = [])); L.push(m); } } }
  return (B.field = D); }
const wpFieldB = (v) => (v * WPG.cell) / 5;   // a field value in b
function wpGoal(x, y) {   // a swimmer's next point towards the nearest ladder's foot through the water: 8 cells down the field (null: none reachable)
  const B = WPOLY, D = wpField(), C = WPG.cell, { nx, ny } = B; let i = Math.floor(x / C), j = Math.floor(y / C); if (i < 0 || j < 0 || i >= nx || j >= ny || D[j * nx + i] < 0) return null;
  for (let s = 0; s < 8; s++) { let bi = i, bj = j, bv = D[j * nx + i]; if (!bv) break;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const v = D[b * nx + a];
      if (v >= 0 && v < bv) { bv = v; bi = a; bj = b; } }
    if (bi === i && bj === j) break; i = bi; j = bj; }
  return [(i + 0.5) * C, (j + 0.5) * C]; }
function wpNext(x, y, tx, ty) {   // water_city.js waterNext: straight there when the water holds the whole way, else down the field to the nearest ladder
  const L = Math.hypot(tx - x, ty - y), n = Math.ceil(L / 0.5); let clear = true; for (let k = 1; k < n && clear; k++) clear = wpWet(x + (tx - x) * k / n, y + (ty - y) * k / n);
  return clear ? [tx, ty] : wpGoal(x, y) || [tx, ty]; }
// ---- sand: inside the map's beach, 1 in the dry sand, 0.35 on the wet sand by the water, less towards its inland edge (beach.js, a car's tyres)
function wpSandField() {   // distance in b from each land cell of the beach's box to the nearest water (two-pass chamfer), made once
  const B = WPOLY; if (B.sand) return B.sand; const C = WPG.cell, P = CITY.beach; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const i0 = Math.max(0, Math.floor(x0 / C) - 8), i1 = Math.min(B.nx - 1, Math.ceil(x1 / C) + 8), j0 = Math.max(0, Math.floor(y0 / C) - 8), j1 = Math.min(B.ny - 1, Math.ceil(y1 / C) + 8);
  const w = i1 - i0 + 1, h = j1 - j0 + 1, D = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = B.g[(j + j0) * B.nx + i + i0] ? 0 : 1e9;
  const r2 = Math.SQRT2, pass = (fw) => { for (let jj = 0; jj < h; jj++) { const j = fw ? jj : h - 1 - jj; for (let ii = 0; ii < w; ii++) { const i = fw ? ii : w - 1 - ii, k = j * w + i; let v = D[k];
    const s = fw ? -1 : 1; if (i + s >= 0 && i + s < w) v = Math.min(v, D[k + s] + 1); if (j + s >= 0 && j + s < h) { const r = (j + s) * w;
      v = Math.min(v, D[r + i] + 1); if (i + s >= 0 && i + s < w) v = Math.min(v, D[r + i + s] + r2); if (i - s >= 0 && i - s < w) v = Math.min(v, D[r + i - s] + r2); } D[k] = v; } } };
  pass(true); pass(false); return (B.sand = { i0, j0, w, h, D }); }
function wpSandBox() {   // framework B (mats.js layer „piasek”): the box of the map's beach polygon [x0, x1, y0, y1], or null
  if (!WPOLY) return null; const P = CITY.beach; if (!P) return null; const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; }
function wpSand(x, y) {
  const P = CITY.beach; if (!P || !wpInPoly(P, x, y) || wpWet(x, y)) return 0; const S = wpSandField(), C = WPG.cell;
  const i = Math.floor(x / C) - S.i0, j = Math.floor(y / C) - S.j0, d = i < 0 || j < 0 || i >= S.w || j >= S.h ? 99 : S.D[j * S.w + i] * C;
  if (d < WPG.wet) return 0.35; let e = Infinity; for (let k = 0, m = P.length - 1; k < P.length; m = k++) e = Math.min(e, wpSegD(x, y, P[m], P[k]));
  return e < WPG.walk && d > 3 ? 0.4 + 0.6 * e / WPG.walk : 1; }
function wpSegD(x, y, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }
// ---- the lots: a lot the water reaches keeps for its walkers, trees and spawns the largest dry rectangle inside it; its whole rectangle is
// drawn under (WPOLY.under — the shore's pavement and lawn; the water's clip covers the wet part). Lots under water go. (world_city.js cityLots)
function wpLots(lots, M) {
  const B = wpBuild(M), C = WPG.cell, keep = [], under = [], more = [];
  for (const l of lots) { const i0 = Math.max(0, Math.ceil(l.x0 / C)), i1 = Math.min(B.nx, Math.floor(l.x1 / C)), j0 = Math.max(0, Math.ceil(l.y0 / C)), j1 = Math.min(B.ny, Math.floor(l.y1 / C));
    let wet = 0; const a0 = Math.max(0, Math.floor(l.x0 / C)), a1 = Math.min(B.nx, Math.ceil(l.x1 / C));
    for (let j = Math.max(0, Math.floor(l.y0 / C)); j < Math.min(B.ny, Math.ceil(l.y1 / C)); j++) for (let i = a0; i < a1; i++) if (B.g[j * B.nx + i]) wet++;
    if (!wet) { keep.push(l); continue; } under.push({ ...l }); const R = wpMaxRect(B, i0, i1, j0, j1);
    if (R && (R.i1 - R.i0) * C >= 0.6 && (R.j1 - R.j0) * C >= 0.6) { Object.assign(l, { x0: R.i0 * C, x1: R.i1 * C, y0: R.j0 * C, y1: R.j1 * C, shore: true }); keep.push(l);
      if (M.gardenRows && l.kind === 'ogrody' && !l.park) more.push(...wpPieces(B, l, R, i0, i1, j0, j1)); } }   // Z6 (z136): a garden lot by the water
  lots.length = 0; lots.push(...keep, ...more); B.under = under; }   // (its further pieces last: the other lots' draws as before)
function wpPieces(B, l, R, i0, i1, j0, j1) {   // Z228 Z6: the further dry rectangles of a garden lot the water cuts (≥ 4 b each way; the taken ones as if wet)
  const out = [], C = WPG.cell, set = (Q, v) => { for (let j = Q.j0; j < Q.j1; j++) for (let i = Q.i0; i < Q.i1; i++) B.g[j * B.nx + i] = v; };
  const taken = [R]; set(R, 1);
  for (let k = 0; k < 3; k++) { const Q = wpMaxRect(B, i0, i1, j0, j1); if (!Q || (Q.i1 - Q.i0) * C < 4 || (Q.j1 - Q.j0) * C < 4) break;
    out.push({ ...l, x0: Q.i0 * C, x1: Q.i1 * C, y0: Q.j0 * C, y1: Q.j1 * C, shore: true, piece: true }); taken.push(Q); set(Q, 1); }
  for (const Q of taken) set(Q, 0); return out; }
function wpMaxRect(B, i0, i1, j0, j1) {   // the largest all-dry rectangle of cells [i0, i1) × [j0, j1) (a histogram per row), one cell clear of the water
  const w = i1 - i0; if (w <= 0 || j1 <= j0) return null; const H = new Int32Array(w); let best = null, ba = 0;
  const dry = (i, j) => { for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) if (a >= 0 && b >= 0 && a < B.nx && b < B.ny && B.g[b * B.nx + a]) return false; return true; };
  for (let j = j0; j < j1; j++) { for (let i = 0; i < w; i++) H[i] = dry(i0 + i, j) ? H[i] + 1 : 0;
    const st = []; for (let i = 0; i <= w; i++) { const hh = i < w ? H[i] : 0; let s = i;
      while (st.length && st[st.length - 1][1] >= hh) { const [si, sh] = st.pop(), a = sh * (i - si); if (a > ba) { ba = a; best = { i0: i0 + si, i1: i0 + i, j0: j - sh + 1, j1: j + 1 }; } s = si; }
      st.push([s, hh]); } }
  return best; }
function wpBuoys() {   // water_city.js cityBuoys: the river's fairway — every CBUOY.every b along its line, red by its left bank, green by its right
  const out = []; for (const S of WPOLY.shapes) if (S.river) { const { pts, w } = S.line; let acc = 0, k = 0;
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay); acc += L; if (acc < CBUOY.every) continue; acc = 0; k++;
      const ux = (bx - ax) / L, uy = (by - ay) / L, red = k % 2 === 1, q = (red ? 1 : -1) * w[i] / 4, x = bx - uy * q, y = by + ux * q;
      if (inWater(x, y) && inWater(x + 0.5, y) && inWater(x - 0.5, y) && inWater(x, y + 0.5) && inWater(x, y - 0.5)) out.push({ x, y, red }); } }
  return out; }
if (typeof document !== 'undefined' && typeof setTimeout === 'function') setTimeout(() => { try { if (typeof WPOLY !== 'undefined' && WPOLY) wpField(); }
  catch (e) { } }, 0);   // v207 review: the swimmers' way-out field built right after the page loads (its own ~90 ms task), not on the first swim
