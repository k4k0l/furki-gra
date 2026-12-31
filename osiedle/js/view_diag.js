// @furki rank=1520 view
// furki sandbox — Z225, the diagonal avenue's slice 1 (diag.js, diag_traffic.js): what the page draws of it. Over each lot it crosses (the
// streets' asphalt is everywhere under the lots already): its carriageway, a pavement 0.6 b wide along both kerbs, the kerbs; between its
// nodes (out of the junctions' boxes) the avenue's marks — a double solid middle line, dashed lanes, a stop line before each junction. Lamps
// along its pavements (none of the lots' lamps stands on it). The minimap: its carriageway as the town's wide streets. Drawing only.
// Z228 slice Z5: every piece the same way (its lots, its marks between its nodes — a two-lane street a dashed middle line only; no stop line
// at a joint), its band on past a joint (no notch where two pieces meet); the minimap a band per piece.
if (typeof LAMPS !== 'undefined' && DGON) { for (let i = LAMPS.length - 1; i >= 0; i--) if (diagIn(LAMPS[i].x, LAMPS[i].y, 0.2)) LAMPS.splice(i, 1);
  for (const D of DIAGS) for (let k = 0; k + 1 < D.nodes.length; k++) { const a = dgS(D.nodes[k], D) + 6, b = dgS(D.nodes[k + 1], D) - 6;
    for (let s = a; s <= b; s += 4.5) for (const sg of [1, -1]) { const [x, y] = dgXY(s + sg, sg * (D.hw + 0.45), D); LAMPS.push({ x, y }); } } }
// Z249 v228 (the leftover „kropki podwójnej linii i wcięcie krawężnika na stykach ukosów”, e.g. (250,156)): at a joint each piece's band went
// on past it by e0/e1 (diag.js: as far as its outer edge needs) and its marks with it — the two pieces' rectangles overlapped: the outer
// kerb stepped (a notch of one band's corner sticking out past the other's), the inner kerb of one piece ran on into the other's pavement,
// the double middle lines and the lane dashes of both crossed and stuck out past each other. Now both bands and all their marks end on the
// joint's mitre (the line through the joint halving the turn): the kerbs meet in a corner, each line meets its next. DGJOIN.on = false or
// ?dgjoin=0: as v227 (drawing only).
const DGJOIN = { on: typeof CITYSW === 'function' ? CITYSW('dgjoin', true, 'view') : true };
// Z263 (Michał 18.12: „Popracuj też nad łączeniami tych wszystkich dróg...”, own): where a diagonal meets the straight streets, its marks and
// its asphalt as theirs — (1) a two-way diagonal's middle line the town's amber dashes, 0.5 b on 0.5 b (view_city.js drawCityDashes, the
// curves'), not a pale dash of its own; (2) a ring diagonal (the east ring's link, the coast road) the ring's barrier down its middle — the
// grey kerb with its light top, as the ring's straight runs and curves — not an avenue's double amber line (at its ends the barrier ran on into
// a double line); (3) its carriageway over a lot it cut painted out past the lot's edge by half a kerb, so the lot's kerb leaves no thin line
// across the diagonal's asphalt where it crosses a street (the east ring's link at (270, 261.5), (224, 302)); (4) the kerbs drawn after all
// the pieces' asphalt and none over another piece's carriageway (dgKerbIn); (5) the minimap: a two-way diagonal as a street (only the main
// roads' width amber). DGMARK.on = false or ?dgmark=0: as v230 (drawing only).
const DGMARK = { on: typeof CITYSW === 'function' ? CITYSW('dgmark', true, 'view') : true };
function dgMitre(D, end) {   // the joint's mitre at a piece's start (end false) or end: [nx, ny, c] — the piece's side n·X ≥ c (start), ≤ c (end)
  const E = end ? D.next : D.prev; if (!E) return null; const nx = D.u[0] + E.u[0], ny = D.u[1] + E.u[1], m = Math.hypot(nx, ny), J = end ? dgXY(D.L, 0, D) : D.A;
  return [nx / m, ny / m, (J[0] * nx + J[1] * ny) / m]; }
function dgMitreS(D, end, o) {   // where the line o off the middle meets the joint's mitre, along the piece (s from its start)
  const M = dgMitre(D, end), [nx, ny] = M, k = (nx * D.r[0] + ny * D.r[1]) / (nx * D.u[0] + ny * D.u[1]); return (end ? D.L : 0) - o * k; }
function dgBand(P, q0, q1, D = DIAG) {   // the part of polygon P between q0 and q1 across the piece (Z5: a piece of a street with joints — only along it)
  const [rx, ry] = D.r, c = rx * D.A[0] + ry * D.A[1], B = dgClip(dgClip(P, rx, ry, q0 + c), -rx, -ry, -q1 - c); if (!D.chain) return B;
  const [ux, uy] = D.u, s0 = ux * D.A[0] + uy * D.A[1], x3 = DGGAP.ends ? 3 : 0;   // (Z249 v22x: not on past a free end — over a lot across the
  // street it ends at, the band went 3 b into it: diag.js DGGAP)
  const m0 = DGJOIN.on && dgMitre(D, false), m1 = DGJOIN.on && dgMitre(D, true);   // (v228: a joint's end on its mitre)
  const C = m0 ? dgClip(B, m0[0], m0[1], m0[2]) : dgClip(B, ux, uy, s0 - D.e0 - (D.prev ? 0 : x3));
  return m1 ? dgClip(C, -m1[0], -m1[1], -m1[2]) : dgClip(C, -ux, -uy, -s0 - D.L - D.e1 - (D.next ? 0 : x3)); }
function dgKerbIn(D, x, y) {   // Z263: a point of piece D's kerb inside another piece's carriageway (not its joint's neighbour: the mitre ends both there) —
  // where two diagonals meet at a junction (aleja Jagiellońska and Piastowska at (165, 288)) one's kerb ran on over the other's asphalt
  return DIAGS.some((E) => { if (E === D || E === D.prev || E === D.next) return false; const [s, q] = dgSQ(x, y, E); return Math.abs(q) < E.hw - 0.05 && s > 0 && s < E.L; }); }
// Z263 (the critic's pass: aleja Palmowa's end at the ring, (226–228, 302–305.5)): a diagonal's free end at a junction's corner (the east
// ring's link leaves (224, 302), where the ring from the west and aleja Palmowa from the south both end) — on its side away from both (the
// corner turns out there: the ring's kerb meets the diagonal's) the junction's box ran on past the diagonal's kerb: a wedge of asphalt with no
// kerb inside the pavement and the diagonal's pavement strip stopping in the ring's carriageway. dgCorners: per free end, per side whose corner
// is open (just past the diagonal's pavement at its end no street), the streets' bands (as drawn: each run on past its end) off every run's
// own carriageway and off every diagonal's, past the diagonal's kerb on that side — paved, the kerb along the diagonal's side. (DGMARK)
function dgCorners() {
  if (dgCorners.v) return dgCorners.v; const out = [], h = 0.06; if (!DGMARK.on || typeof CITYRUNS === 'undefined' || !CITYRUNS || typeof rectMinus !== 'function') return (dgCorners.v = out);
  const dgArea = (P) => Math.abs(P.reduce((a, p, k) => { const n = P[(k + 1) % P.length]; return a + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2;   // (as diag.js's)
  const ext = (A) => (A.o.slip ? 0 : A.o.med ? A.w / 2 - A.o.med / 2 : A.w / 2), band = (A, e) => (A.hz ? { x0: A.a - e, x1: A.b + e, y0: A.c - A.w / 2, y1: A.c + A.w / 2 }
    : { x0: A.c - A.w / 2, x1: A.c + A.w / 2, y0: A.a - e, y1: A.b + e });
  const B = CITYRUNS.map((A) => band(A, ext(A))), own = CITYRUNS.map((A) => band(A, 0)), more = (typeof CITYCULS !== 'undefined' ? CITYCULS : []).map((Q) => ({ x0: Q.x - Q.r,
    x1: Q.x + Q.r, y0: Q.y - Q.r, y1: Q.y + Q.r })).concat(typeof CITYNET !== 'undefined' && CITYNET && typeof bendBox === 'function' ? CITYNET.bends.map((b) => bendBox(b)) : []);
  const inR = (x, y, r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1, poly = (r) => [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]];
  for (const D of DIAGS) for (const [se, free, dir] of [[-D.e0, !D.prev, 1], [D.L + D.e1, !D.next, -1]]) { if (!free) continue; const hw = D.hw, [rx, ry] = D.r, c = rx * D.A[0] + ry * D.A[1];
    for (const sg of [1, -1]) { const [px, py] = dgXY(se, sg * (hw + DIAGC.pave + 0.4), D);   // just past its pavement at the end: a street there — no open corner
      if (B.some((r) => inR(px, py, r)) || more.some((r) => inR(px, py, r)) || DIAGS.some((E) => E !== D && Math.abs(dgSQ(px, py, E)[1]) < E.hw + DIAGC.pave)) continue;
      const [ux, uy] = D.u, s0 = ux * D.A[0] + uy * D.A[1], w = hw + DIAGC.pave + 2; let P = [];
      B.forEach((r) => { let Q = [{ x0: r.x0 - h, x1: r.x1 + h, y0: r.y0 - h, y1: r.y1 + h }]; for (const o of [...own, ...more]) Q = Q.flatMap((z) => rectMinus(z, { x0: o.x0 - h, x1: o.x1 + h, y0: o.y0 - h, y1: o.y1 + h })); P.push(...Q.map(poly)); });
      P = P.map((Q) => dgClip(dgClip(dgClip(dgClip(Q, sg * rx, sg * ry, sg * c + hw), -sg * rx, -sg * ry, -sg * c - hw - 5), ux, uy, s0 + se - w), -ux, -uy, -s0 - se - w))
        .filter((Q) => Q.length > 2 && dgArea(Q) > 1e-3);
      for (const E of DIAGS) { if (E === D) continue; const [ex, ey] = E.r, ce = ex * E.A[0] + ey * E.A[1];
        P = P.flatMap((Q) => [dgClip(Q, ex, ey, ce + E.hw), dgClip(Q, -ex, -ey, -ce + E.hw)]).filter((Q) => Q.length > 2 && dgArea(Q) > 1e-3); }
      P = P.filter((Q) => { let L = 0; Q.forEach((p, k) => { const n = Q[(k + 1) % Q.length]; L += Math.hypot(n[0] - p[0], n[1] - p[1]); }); return 2 * dgArea(Q) / L > 0.08; });   // (no hairs)
      for (const Q of P) out.push({ D, sg, P: Q, x0: Math.min(...Q.map((p) => p[0])), x1: Math.max(...Q.map((p) => p[0])), y0: Math.min(...Q.map((p) => p[1])), y1: Math.max(...Q.map((p) => p[1])) }); } }
  return (dgCorners.v = out); }
function dgSpan(q, s0, s1, D = DIAG) { return [dgXY(s0, q, D), dgXY(s1, q, D)]; }
const DGTRIM = new WeakMap();   // Z263: per piece its gaps (diag.js dgGaps, cells of 0.5 b) off the straight runs' carriageways
function dgGapsT(D) {   // the gaps' rows sat on a 0.5 b grid, a row's cell kept by its middle — up to 0.48 b of the diagonal's pavement out over a street's
  // asphalt past its kerb line (Mariacka/Szewska (143–143.8, 239): a step 0.1 b below the lot's edge beside it); now cut back to each run's edge (DGMARK)
  if (!DGMARK.on || typeof CITYRUNS === 'undefined' || !CITYRUNS || typeof rectMinus !== 'function') return dgGaps(D); let T = DGTRIM.get(D); if (T) return T; const own = CITYRUNS.map((Q) => (Q.hz ? { x0: Q.a, x1: Q.b, y0: Q.c - Q.w / 2, y1: Q.c + Q.w / 2 }
    : { x0: Q.c - Q.w / 2, x1: Q.c + Q.w / 2, y0: Q.a, y1: Q.b }));
  T = dgGaps(D).flatMap((l) => { let P = [l]; for (const o of own) P = P.flatMap((z) => rectMinus(z, o)); return P; }).filter((r) => r.x1 - r.x0 > 0.01 && r.y1 - r.y0 > 0.01);
  DGTRIM.set(D, T); return T; }
function drawDiag(R) {   // view_ground.js, after the streets' marks (Z249: over the lots it cut and its gaps between them — diag.js dgGaps)
  const { X, Y, sc, anchor, vis } = R, pv = DIAGC.pave, kerb = Math.max(1, sc * 0.05), dw = Math.max(1, sc * 0.06);
  const fill = (P, st) => { if (P.length < 3) return; g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fillStyle = st; g.fill(); };
  const line = ([[x0, y0], [x1, y1]]) => { g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); };
  const dash = ([[x0, y0], [x1, y1]], d, gp) => { const L = Math.hypot(x1 - x0, y1 - y0); if (L < d) return; const n = Math.floor((L + gp) / (d + gp)), o = (L - n * d - (n - 1) * gp) / 2;
    const ux = (x1 - x0) / L, uy = (y1 - y0) / L; g.setLineDash([d * sc, gp * sc]); line([[x0 + ux * o, y0 + uy * o], [x1 - ux * o, y1 - uy * o]]); g.setLineDash([]); };   // Z263:
  // whole dashes only, centred on the span (its ends cut back to n dashes and n − 1 gaps: no stub of one by a stop line or a joint)
  const onRun = (x, y) => typeof CITYRUNS !== 'undefined' && !!CITYRUNS && CITYRUNS.some((Q) => { const a = Q.hz ? y : x, u = Q.hz ? x : y; return Math.abs(a - Q.c) < Q.w / 2 && u > Q.a && u < Q.b; }), kb = [];   // (Z263: the kerbs,
  // drawn after every piece's asphalt)
  for (const D of DIAGS) { const hw = D.hw; for (const l of [...D.cut, ...dgGapsT(D)]) { if (!vis(l)) continue; const P = [[l.x0, l.y1], [l.x1, l.y1], [l.x1, l.y0], [l.x0, l.y0]];
    for (const sg of [1, -1]) { const B = dgBand(P, sg > 0 ? hw : -hw - pv, sg > 0 ? hw + pv : -hw, D); fill(B, anchor(PAT.pave, 64)); if (!DGMARK.on || !D.cut.includes(l)) continue;
      for (let k = 0; k < B.length; k++) { const p = B[k], n = B[(k + 1) % B.length], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2;   // Z263: the pavement's end on the
        // lot's edge, a street beyond — its kerb (at Mariacka/Szewska (143.4, 239.1) the lot's own began only past the strip: a step, no kerb across its end)
        const ox = Math.abs(p[0] - n[0]) < 1e-6 && (Math.abs(p[0] - l.x0) < 1e-6 ? -1 : Math.abs(p[0] - l.x1) < 1e-6 ? 1 : 0), oy = Math.abs(p[1] - n[1]) < 1e-6 && (Math.abs(p[1] - l.y0) < 1e-6 ? -1
          : Math.abs(p[1] - l.y1) < 1e-6 ? 1 : 0); if ((ox || oy) && onRun(mx + 0.1 * ox, my + 0.1 * oy)) kb.push([D, p, n]); } } } }
  for (const D of DIAGS) { const hw = D.hw; for (const l of [...D.cut, ...dgGapsT(D)]) { if (!vis(l)) continue; const P = [[l.x0, l.y1], [l.x1, l.y1], [l.x1, l.y0], [l.x0, l.y0]];
    const ek = DGMARK.on ? kerb / sc / 2 + 0.01 : 0, Pk = [[l.x0 - ek, l.y1 + ek], [l.x1 + ek, l.y1 + ek], [l.x1 + ek, l.y0 - ek], [l.x0 - ek, l.y0 - ek]];
    const A = dgBand(P, -hw, hw, D); fill(ek ? dgBand(Pk, -hw, hw, D) : A, anchor(PAT.asphalt, 64)); g.strokeStyle = MAT.kerb; g.lineWidth = kerb;   // (Z263: over the lot's kerb)
    for (let k = 0; k < A.length; k++) { const p = A[k], n = A[(k + 1) % A.length], qp = dgSQ(p[0], p[1], D)[1], qn = dgSQ(n[0], n[1], D)[1];
      if (Math.abs(Math.abs(qp) - hw) < 0.01 && Math.abs(qn - qp) < 0.01) { if (DGMARK.on) kb.push([D, p, n]); else line([p, n]); } } } }   // (its kerbs: the asphalt's sides)
  for (const K of dgCorners()) { if (!vis(K)) continue; fill(K.P, anchor(PAT.pave, 64)); const hw = K.D.hw;   // Z263: a free end's open corner paved (above)
    for (let k = 0; k < K.P.length; k++) { const p = K.P[k], n = K.P[(k + 1) % K.P.length], qp = dgSQ(p[0], p[1], K.D)[1], qn = dgSQ(n[0], n[1], K.D)[1];
      if (Math.abs(qp - K.sg * hw) < 0.01 && Math.abs(qn - qp) < 0.01) kb.push([K.D, p, n]); } }   // (its kerb: the edge on the diagonal's)
  for (const [D, p, n] of kb) if (!dgKerbIn(D, (p[0] + n[0]) / 2, (p[1] + n[1]) / 2)) line([p, n]);   // Z263: after all the asphalt, none on another piece's
  for (const D of DIAGS) for (let k = 0; k + 1 < D.nodes.length; k++) { const P = D.nodes[k], Q = D.nodes[k + 1], N = dgRec(P, D), M = dgRec(Q, D), hw = D.hw;
    const a = N.s + (P.joint ? -D.e0 : Math.max(N.dstop[D.H], N.dm[D.G])), b = M.s - (Q.joint ? -D.e1 : Math.max(M.dstop[D.G], M.dm[D.H])); if (b - a < 1) continue;
    const [p, q] = dgSpan(0, a, b, D); if (!vis({ x0: Math.min(p[0], q[0]) - 3, x1: Math.max(p[0], q[0]) + 3, y0: Math.min(p[1], q[1]) - 3, y1: Math.max(p[1], q[1]) + 3 })) continue;
    const span = (o, t = 0) => dgSpan(o, P.joint && DGJOIN.on && D.prev ? N.s + dgMitreS(D, false, o) + t : a, Q.joint && DGJOIN.on && D.next ? M.s - D.L + dgMitreS(D, true, o) - t : b, D);   // (v228)
    const ring = DGMARK.on && (D.cls === 'ring' || D.cls === 'fast');
    if (D.cls === 'two') { g.lineWidth = dw; g.strokeStyle = DGMARK.on ? MAT.dash || '#d89a3a' : 'rgba(236,228,210,0.8)';   // (Z263: the town's amber dashes)
      if (DGMARK.on) dash(span(0), 0.5, 0.5); else { g.setLineDash([0.6 * sc, 1.0 * sc]); line(span(0)); g.setLineDash([]); } }
    else { if (ring) { g.lineWidth = Math.max(2, sc * 0.3); g.strokeStyle = '#8e8a80'; line(span(0)); g.lineWidth = Math.max(1, sc * 0.08); g.strokeStyle = '#c9c4b8';
      line(span(0)); g.lineWidth = dw; }   // Z263: the ring's barrier (view_city.js)
      else { g.lineWidth = dw; g.strokeStyle = '#e0a03c'; for (const o of [-0.09, 0.09]) line(span(o)); }   // the double solid line
      const lm = (D.lanes[0] + D.lanes[1]) / 2; g.strokeStyle = 'rgba(236,228,210,0.8)'; if (!DGMARK.on) g.setLineDash([0.6 * sc, 1.4 * sc]);
      for (const o of [-lm, lm]) { const sp = span(D.id ? o : o > 0 ? 1.35 : -1.35, DGMARK.on ? 0.4 : 0); if (DGMARK.on) dash(sp, 0.6, 1.4); else line(sp); } g.setLineDash([]); }   // (the old avenue's lanes split at 1.35;
    // Z263: a lane's dashes stop 0.4 b short of a joint's mitre — a dash no longer bends across it, as at the coast road's (250, 156))
    g.strokeStyle = 'rgba(240,236,224,0.85)'; g.lineWidth = Math.max(1, sc * 0.12);   // the stop lines: the H lanes before P, the G lanes before Q (none at a joint)
    if (!P.joint) line([dgXY(N.s + N.dstop[D.H], -0.15, D), dgXY(N.s + N.dstop[D.H], -hw + 0.1, D)]);
    if (!Q.joint) line([dgXY(M.s - M.dstop[D.G], 0.15, D), dgXY(M.s - M.dstop[D.G], hw - 0.1, D)]); }
}
function diagMini() {   // view_minimap.js: each piece's carriageway (Z263: major — as wide as the town's main roads, which the map draws amber; a two-way one as a street)
  return DIAGS.map((D) => Object.assign([dgXY(-D.e0, -D.hw, D), dgXY(D.L + D.e1, -D.hw, D), dgXY(D.L + D.e1, D.hw, D), dgXY(-D.e0, D.hw, D)],
    { major: !DGMARK.on || 2 * D.hw >= 5 })); }
