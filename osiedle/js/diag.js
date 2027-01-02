// @furki rank=230 core
// @furki export=DIAG,DIAGC,dgSQ,dgXY,diagIn,DIAGS,DGON,diagSeg,dgRec,dgGaps,DGFILL,DGGAP?
// @furki switch=DGFILL url=dgfill default=on v=v221 — DGFILL=0: the diagonals' gaps unfilled (diag.js DGFILL; no comment in v237's build_core.sh)
// furki sandbox — Z225 (Michał 6.12 on the grid preview: „Uskoki są spoko, ale proszę rozważ dobrze, czy nie dałbyś rady dołożyć prawdziwych
// zakrętów i dróg nieco pod kątem?”), the map's revision, slice 3 step B, the diagonal avenue's slice 1 (MAPA-MIASTO.md „ukośna aleja”, OWN):
// the map's part. One straight avenue off the town's axes (maps.js diag: from a to b, class ave — 2 + 2 lanes, 5 b), from the market's north-west
// corner to the ring by the north bridge, through the junction quayE × og3 on its way (a junction of the grid the line passes within 0.6 b of is
// one of its nodes: an end, or crossed straight on). Here: its geometry (s along it from a, q across it — + the right of G, the way to b), each
// node's distances for the traffic (where the cars of each street stop before its mouth, how far past it they hold the junction), the lots it
// crosses cut along it (each piece walks round on its own ring — a ring's side on the avenue's pavement; the larger piece keeps the lot, the
// other is a lot of its own, drawn by the old one), buildings stepped back off it in strips (stairs along the avenue: FIXED stays rectangles),
// trees, posts and the rest on it gone, mapCheck's checks. The traffic is diag_traffic.js, the drawing view_diag.js. CITYMAP.diag; DIAG=0 — v205's town
// Z228 slice Z5 (MAPA-ZATOKA §3, OWN): many of them. A map's diags (map_zatoka_d.js: [{ pts, cls, name }]) are streets off the axes, each a
// polyline from a junction of the grid to another: its pieces are straight segments as the old avenue (DIAGS; the old town's one avenue is
// DIAGS[0] = DIAG with its rails G / H, a new piece n has G<n> / H<n>), the points between two pieces joints — a node of its own off the grid
// (no lights, no lock: the cars drive an arc of their lane round it, diag_traffic.js). A junction may be the end of several of them (a corner
// of the market with its radial street, a five-arm junction): its records per piece in N.dgs, N.dg the merged one the grid's cars read.
const DIAGC = { pave: 0.6, walk: 0.3, cut: 1.0, step: 2.0, near: 0.6, margin: 0.3, arm: 12, minArea: 2, minBld: 6, nick: 0.5, turn: -0.77,   // turn: cos 140°
  jstop: 3, clear: 1.8, jturn: 46 };   // Z5: a joint's arc starts 3 b before it; no junction's box (1.5 b) within 0.3 b of a new piece; a joint turns ≤ 46°
const dgHdg = (x, y) => ((Math.atan2(x, y) / D2R) + 360) % 360;
function dgMake(a, b, cls, name, keys, id) {   // one straight piece from a to b (its rails keys[0] along it, keys[1] back)
  const [ax, ay] = a, [bx, by] = b, L = Math.hypot(bx - ax, by - ay), u = [(bx - ax) / L, (by - ay) / L], r = [u[1], -u[0]], C = roadCls({ cls });
  return { on: true, A: [ax, ay], B: [bx, by], L, u, r, w: C.w, hw: C.w / 2, lanes: C.lanes, cls, name, nodes: [], cut: [], gone: 0, stairs: 0,
    G: keys[0], H: keys[1], id, ax: id ? 'dg' + id : 'dg', e0: 0, e1: 0 }; }
const DIAGS = (() => { const out = []; if (!MAPCAP.city) return out; const M = CITY.diag;
  if (M) out.push(dgMake(M.a, M.b, M.cls, M.name, ['G', 'H'], 0));
  for (const Q of CITY.diags || []) for (let k = 0; k + 1 < Q.pts.length; k++) { const n = out.length + 1, S = dgMake(Q.pts[k], Q.pts[k + 1], Q.cls, Q.name, ['G' + n, 'H' + n], n);
    S.chain = Q; S.prev = k ? out[out.length - 1] : null; if (S.prev) { S.prev.next = S; const c = S.prev.u[0] * S.u[0] + S.prev.u[1] * S.u[1];
      const e = (S.hw + DIAGC.pave) * Math.tan(Math.acos(Math.max(-1, Math.min(1, c))) / 2) + 0.05; S.e0 = e; S.prev.e1 = e; }   // (a joint: each band on past it)
    out.push(S); }
  return out; })();
const DIAG = DIAGS[0] || { on: false, nodes: [], cut: [] }, DGON = DIAGS.length > 0;
const dgSQ = (x, y, D = DIAG) => [(x - D.A[0]) * D.u[0] + (y - D.A[1]) * D.u[1], (x - D.A[0]) * D.r[0] + (y - D.A[1]) * D.r[1]];
const dgXY = (s, q, D = DIAG) => [D.A[0] + D.u[0] * s + D.r[0] * q, D.A[1] + D.u[1] * s + D.r[1] * q];
function dgIn1(D, x, y, m, s0) { const [s, q] = dgSQ(x, y, D); return s >= s0 - D.e0 && s <= D.L - s0 + D.e1 && Math.abs(q) <= D.hw + DIAGC.pave + m; }
// Z249 (Michał 8.12: „ulice pod kątem bywają niedokończone — zamiast asfaltu idą przez trawę”): the page painted a piece's carriageway and
// pavements only over the lots it cut (view_diag.js) — between them, where no lot and no street lay (the coast road through Nadmorze's green,
// ulica Mariacka over Stare Miasto's open ground), its marks lay on the grass. dgGaps: the 0.5 b cells of its band (out to past its pavements)
// neither on a lot it cut, nor on a street, nor on water, merged along x — the page paints the band over them too. Drawing only (lazy, not
// enumerable: no digest nor trace sees it); DGFILL = false (build_core.sh DGFILL=0, ?dgfill=0): over the lots only, as v220
const DGFILL = CITYSW('dgfill', typeof FURKI_DGFILL !== 'undefined' ? FURKI_DGFILL : true);
// Z249 v22x (the town's review): the gaps also covered the 3 b the band is drawn on past a free end of a chain — over lots the piece does
// not cut there: asphalt wedges into the gardens by ulica Wąska and Kręta, past ulica Sienna's end over the Planty corner, a pavement wedge
// past the east ring's diagonal link (349 cells of 0.5 b on zatoka). Now no gap past a free end. DGGAP.ends = true: as v221
const DGGAP = { ends: false };
function dgGaps(D) {
  if (!DGFILL) return []; if (D.gaps) return D.gaps; const c = 0.5, Q = D.hw + DIAGC.pave + c, x3 = DGGAP.ends ? 3 : 0;   // (v22x: none past a free end)
  const s0 = (D.chain ? -D.e0 - (D.prev ? 0 : x3) : -x3) - c, s1 = (D.chain ? D.L + D.e1 + (D.next ? 0 : x3) : D.L + x3) + c;
  const ends = [dgXY(s0, -Q, D), dgXY(s0, Q, D), dgXY(s1, -Q, D), dgXY(s1, Q, D)], out = [];
  const onRun = (x, y) => CITYRUNS.some((R) => { const a = R.hz ? y : x, u = R.hz ? x : y; return Math.abs(a - R.c) <= R.w / 2 && u >= R.a && u <= R.b; });
  const x0 = Math.floor(Math.min(...ends.map((p) => p[0])) / c) * c, x1 = Math.max(...ends.map((p) => p[0])), y0 = Math.floor(Math.min(...ends.map((p) => p[1])) / c) * c, y1 = Math.max(...ends.map((p) => p[1]));
  for (let y = y0; y < y1; y += c) { let run = null;
    for (let x = x0; x < x1; x += c) { const cx = x + c / 2, cy = y + c / 2, [s, q] = dgSQ(cx, cy, D);
      const gap = Math.abs(q) <= Q && s >= s0 && s <= s1 && !D.cut.some((l) => cx >= l.x0 && cx <= l.x1 && cy >= l.y0 && cy <= l.y1) && !onRun(cx, cy) && !wetRaw(cx, cy);
      if (gap && run) run.x1 = x + c; else if (gap) out.push(run = { x0: x, x1: x + c, y0: y, y1: y + c }); else run = null; } }
  for (const r of out) { r.x0 -= 0.02; r.x1 += 0.02; r.y0 -= 0.02; r.y1 += 0.02; }   // (a hair over each other: no seam between the rows)
  Object.defineProperty(D, 'gaps', { value: out, configurable: true }); return out; }
function diagIn(x, y, m = 0, s0 = 0) {   // on a diagonal's carriageway and pavements (m: more on both sides; s0: that far off its ends' middles)
  if (!DGON) return false; for (const D of DIAGS) if (dgIn1(D, x, y, m, s0)) return true; return false; }
function diagSeg(x, y, m = 0) { for (const D of DIAGS) if (dgIn1(D, x, y, m, 0)) return D; return null; }   // the piece a point is on, or null
function dgClip(P, a, b, c) {   // the part of polygon P where a·x + b·y ≥ c (Sutherland–Hodgman, one edge)
  const out = [], f = (p) => a * p[0] + b * p[1] - c;
  for (let k = 0; k < P.length; k++) { const p = P[k], n = P[(k + 1) % P.length], fp = f(p), fn = f(n); if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fn >= 0)) { const t = fp / (fp - fn); out.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }
  return out; }
const dgArea = (P) => Math.abs(P.reduce((a, p, k) => { const n = P[(k + 1) % P.length]; return a + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2;
function dgSide(P, sg, d, D = DIAG) {   // the part of P on side sg of the piece, ≥ d from its middle line
  const [ax, ay] = D.A, [rx, ry] = D.r; return dgClip(P, sg * rx, sg * ry, d + sg * (rx * ax + ry * ay)); }
function dgRing(P) {   // a piece's walking ring as four corners, clockwise (world.js ringOf): a triangle gets the middle of its side on the avenue,
  // a pentagon its two corners on the avenue as one (the middle of that side — the ring cuts the corner, still inside the piece)
  let Q = P.map((p) => p.slice());
  const onAve = (p) => DIAGS.some((D) => Math.abs(Math.abs(dgSQ(p[0], p[1], D)[1]) - D.hw - DIAGC.walk) < 0.01);   // (Z5: on any piece's walk line)
  for (let k = 0; Q.length > 4 && k < Q.length; k++) { const p = Q[k], n = Q[(k + 1) % Q.length]; if (onAve(p) && onAve(n)) Q.splice(k, 2, [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); }
  if (Q.length === 3) for (let k = 0; k < 3; k++) { const p = Q[k], n = Q[(k + 1) % 3]; if (onAve(p) && onAve(n)) { Q.splice(k + 1, 0, [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); break; } }
  if (Q.length !== 4) return null; let k0 = 0; Q.forEach((p, k) => { if (p[1] - p[0] > Q[k0][1] - Q[k0][0]) k0 = k; });   // from its north-west corner
  return [...Q.slice(k0), ...Q.slice(0, k0)]; }
function diagLots(lots) {   // world_city.js cityLots, last: the lots a piece or its pavements cross — cut along it (a lot beside a junction
  // on it only at its corner: the corner cut off along the avenue's pavement). Z5: piece by piece — a lot cut before keeps its piece (dgP) for the next
  for (const D of DIAGS) dgLots1(lots, D); if (DIAGS.some((D) => D.id) && CITY.curves) dgBends(lots);
  for (let k = lots.length - 1; k >= 0; k--) if (lots[k].dgGone) lots.splice(k, 1); }   // (Z5: a lot the pieces' bands cover whole: gone — its walkers stood on the road)
function dgBends(lots) {   // Z5: a lot inside a curve cut along a new piece — its walkers' corner on the curve again (curves.js bendLots ran before the cut:
  // the piece's ring came from the lot's square corner, on the curve's asphalt)
  for (const B of cityBends(CITY)) { const q = (B.ri - CURVEC.walk) / Math.SQRT2, P = [B.cx - B.sx * q, B.cy - B.sy * q], S = bendBox(B);
    for (const l of lots) { if (!l.rg || !(l.dgCut || l.dgPiece)) continue;
      l.rg.forEach((p, k) => { if (p[0] >= S.x0 && p[0] <= S.x1 && p[1] >= S.y0 && p[1] <= S.y1 && Math.hypot(p[0] - B.cx, p[1] - B.cy) > B.ri - CURVEC.walk + 0.01) {
        l.rg[k] = P.slice(); l.bend = B.k; } }); } } }
function dgLots1(lots, D) {
  const n = lots.length, [ux, uy] = D.u, s0 = ux * D.A[0] + uy * D.A[1], e = D.hw + DIAGC.pave;
  for (let k = 0; k < n; k++) { const l = lots[k], Q = [[l.x0, l.y1], [l.x1, l.y1], [l.x1, l.y0], [l.x0, l.y0]]; if (l.dgGone) continue;
    const B = dgClip(dgClip(dgSide(dgSide(Q, 1, -e, D), -1, -e, D), ux, uy, s0 - D.e0), -ux, -uy, -s0 - D.L - D.e1);
    if (B.length < 3 || dgArea(B) < 0.01) continue; const w = DIAGC.walk, R = l.dgP || [[l.x0 + w, l.y1 - w], [l.x1 - w, l.y1 - w], [l.x1 - w, l.y0 + w], [l.x0 + w, l.y0 + w]];
    const parts = [1, -1].map((sg) => dgSide(R, sg, D.hw + w, D)).filter((P) => P.length >= 3 && dgArea(P) >= DIAGC.minArea).map((P) => ({ P, rg: dgRing(P) }))
      .filter((p) => p.rg).sort((a, b) => dgArea(b.P) - dgArea(a.P));
    D.cut.push(l); l.dgCut = true; if (!parts.length && D.id) { Object.defineProperty(l, 'dgGone', { value: true }); continue; }   // (Z5: none left — no lot)
    if (!parts.length) { l.rg = R.map(() => [l.x0 + w, l.y0 + w]); continue; }   // (none left: its walkers stand)
    l.rg = parts[0].rg; if (D.id) Object.defineProperty(l, 'dgP', { value: parts[0].P, configurable: true });   // (Z5: the piece for the next cut)
    for (const p of parts.slice(1)) { const xs = p.P.map((q) => q[0]), ys = p.P.map((q) => q[1]);
      const N = { i: -1, j: -1, x0: Math.min(...xs) - w, x1: Math.max(...xs) + w, y0: Math.min(...ys) - w, y1: Math.max(...ys) + w, kind: l.kind, city: true, rg: p.rg, dgPiece: l.dgPiece || l };
      if (D.id) Object.defineProperty(N, 'dgP', { value: p.P, configurable: true }); lots.push(N); } }
}
function diagClear(out) {   // world_city.js cityBuildings / cityTrees: a building stepped back off the avenue in strips (each side keeps what lies past its
  // district's set-back from the kerb, strips of DIAGC.step b along x — stairs along the avenue), anything else on it or its pavement gone
  for (const D of DIAGS) dgClear1(out, D); }
function dgClear1(out, D) {
  const [rx, ry] = D.r, near = (F, d) => { const c = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]].map(([x, y]) => dgSQ(x, y, D));
    return Math.max(...c.map((p) => p[0])) > -1 - D.e0 && Math.min(...c.map((p) => p[0])) < D.L + 1 + D.e1 && Math.min(...c.map((p) => p[1])) < d
      && Math.max(...c.map((p) => p[1])) > -d; };
  const n = out.length;
  const atNode = (F) => { const c = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]].map(([x, y]) => dgSQ(x, y, D)[0]), a = Math.min(...c), b = Math.max(...c);
    return D.nodes.some((N) => !N.joint && a > dgRec(N, D).s - 5 && b < dgRec(N, D).s + 5); };   // (a corner of a junction's lot: only off the pavement — the
  // avenue's set-back is along it, its mouth is the junction's)
  const inset = (F) => { const v = F.district ? (CITYSTYLE[F.district] || CITYSTYLE.osiedle).inset : 1; return D.id ? Math.max(v, DIAGC.pave + 0.05) : v; };   // (Z5: off the
  // pavement — a district's set-back of 0.6 left a house's corner on its edge)
  for (let i = n - 1; i >= 0; i--) { const F = out[i], d = F.kind === 'building' && !F.kam && !atNode(F) ? D.hw + inset(F)
    : D.hw + DIAGC.pave + (F.kam ? 0 : 0.2);   // (a kamienica's wing: off its pavement — it stands 0.6 b from its kerbs)
    if (!near(F, d)) continue; if (F.kind !== 'building') { out.splice(i, 1); D.gone++; continue; }
    { const q = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]].map(([x, y]) => dgSQ(x, y, D)[1]);   // a nick of a corner only (all on one side,
      const mq = Math.min(...q.map(Math.abs)); if ((q.every((v) => v > 0) || q.every((v) => v < 0)) && d - mq < DIAGC.nick
        && (!D.id || mq >= D.hw + DIAGC.pave + 0.05)) continue; }   // the pavement clear): it stays (Z5: a house's set-back 1 — its corner off the pavement too)
    const k = Math.max(1, Math.ceil((F.x1 - F.x0) / DIAGC.step)), dx = (F.x1 - F.x0) / k, parts = [];
    for (const sg of [1, -1]) for (let j = 0; j < k; j++) { const xa = F.x0 + j * dx, xb = xa + dx;   // σ·q ≥ d over the whole strip
      const yq = (x) => D.A[1] + (sg * d - rx * (x - D.A[0])) / ry, ya = yq(xa), yb = yq(xb);
      const P = sg * ry > 0 ? { x0: xa, x1: xb, y0: Math.max(F.y0, ya, yb), y1: F.y1 } : { x0: xa, x1: xb, y0: F.y0, y1: Math.min(F.y1, ya, yb) };
      if (P.y1 - P.y0 >= 1.2) parts.push(P); }
    if (parts.reduce((a, P) => a + (P.x1 - P.x0) * (P.y1 - P.y0), 0) < DIAGC.minBld) { out.splice(i, 1); D.gone++; continue; }   // (what is left too small: gone)
    const front = F.front, fk = front && { S: 'y0', N: 'y1', W: 'x0', E: 'x1' }[front.side], fv = front && F[fk], at = out.length;
    Object.assign(F, parts[0], { dgCut: true }); D.stairs++;
    for (const P of parts.slice(1)) { const G = { ...F, ...P, dgCut: true }; delete G.front; Object.defineProperty(G, 'dgOf', { value: F.dgOf || F }); out.push(G); }
    if (front && D.id) { delete F.front; const K = [F, ...out.slice(at)].find((Q) => Math.abs(Q[fk] - fv) < 1e-9); if (K) K.front = front; }   // (Z5: the shop
    // front on the piece whose wall still stands on its street — none: no shop; on a wall stepped back onto the diagonal it had no door, view_doors.js)
    else if (front) F.front = front; }   // (G.dgOf: the building it was cut from, F — one building for its entrances, view_doors.js; not enumerable: no digest sees it)
  if (typeof CITYDECOR !== 'undefined') for (let i = CITYDECOR.length - 1; i >= 0; i--) if (near(CITYDECOR[i], D.hw + DIAGC.pave + 0.2)) CITYDECOR.splice(i, 1);
}
function dgArms(N) {   // the bands [hz, c, a, b, half width] of the streets through a junction, within DIAGC.arm b of it
  if (N.joint) return [];
  return CITYRUNS.filter((R) => (R.hz ? Math.abs(R.c - N.y) < 0.01 && R.a <= N.x + 0.01 && R.b >= N.x - 0.01 : Math.abs(R.c - N.x) < 0.01 && R.a <= N.y + 0.01 && R.b >= N.y - 0.01))
    .map((R) => [R.hz, R.c, Math.max(R.a, (R.hz ? N.x : N.y) - DIAGC.arm), Math.min(R.b, (R.hz ? N.x : N.y) + DIAGC.arm), R.w / 2, R.o.cls === 'one']); }
const dgOnArm = (B, x, y) => B.some(([hz, c, a, b, h]) => (hz ? Math.abs(y - c) <= h && x >= a - h && x <= b + h : Math.abs(x - c) <= h && y >= a - h && y <= b + h));
const dgRec = (N, D) => (N.dgs ? N.dgs.find((r) => r.seg === D) : N.dg);   // a node's record for one piece (the old town's one: N.dg)
