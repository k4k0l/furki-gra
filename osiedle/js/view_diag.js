// furki sandbox — Z225, the diagonal avenue's slice 1 (diag.js, diag_traffic.js): what the page draws of it. Over each lot it crosses (the
// streets' asphalt is everywhere under the lots already): its carriageway, a pavement 0.6 b wide along both kerbs, the kerbs; between its
// nodes (out of the junctions' boxes) the avenue's marks — a double solid middle line, dashed lanes, a stop line before each junction. Lamps
// along its pavements (none of the lots' lamps stands on it). The minimap: its carriageway as the town's wide streets. Drawing only.
// Z228 slice Z5: every piece the same way (its lots, its marks between its nodes — a two-lane street a dashed middle line only; no stop line
// at a joint), its band on past a joint (no notch where two pieces meet); the minimap a band per piece.
if (typeof LAMPS !== 'undefined' && DGON) { for (let i = LAMPS.length - 1; i >= 0; i--) if (diagIn(LAMPS[i].x, LAMPS[i].y, 0.2)) LAMPS.splice(i, 1);
  for (const D of DIAGS) for (let k = 0; k + 1 < D.nodes.length; k++) { const a = dgS(D.nodes[k], D) + 6, b = dgS(D.nodes[k + 1], D) - 6;
    for (let s = a; s <= b; s += 4.5) for (const sg of [1, -1]) { const [x, y] = dgXY(s + sg, sg * (D.hw + 0.45), D); LAMPS.push({ x, y }); } } }
function dgBand(P, q0, q1, D = DIAG) {   // the part of polygon P between q0 and q1 across the piece (Z5: a piece of a street with joints — only along it)
  const [rx, ry] = D.r, c = rx * D.A[0] + ry * D.A[1], B = dgClip(dgClip(P, rx, ry, q0 + c), -rx, -ry, -q1 - c); if (!D.chain) return B;
  const [ux, uy] = D.u, s0 = ux * D.A[0] + uy * D.A[1]; return dgClip(dgClip(B, ux, uy, s0 - D.e0 - (D.prev ? 0 : 3)), -ux, -uy, -s0 - D.L - D.e1 - (D.next ? 0 : 3)); }
function dgSpan(q, s0, s1, D = DIAG) { return [dgXY(s0, q, D), dgXY(s1, q, D)]; }
function drawDiag(R) {   // view_ground.js, after the streets' marks
  const { X, Y, sc, anchor, vis } = R, pv = DIAGC.pave, kerb = Math.max(1, sc * 0.05), dw = Math.max(1, sc * 0.06);
  const fill = (P, st) => { if (P.length < 3) return; g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fillStyle = st; g.fill(); };
  const line = ([[x0, y0], [x1, y1]]) => { g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); };
  for (const D of DIAGS) { const hw = D.hw; for (const l of D.cut) { if (!vis(l)) continue; const P = [[l.x0, l.y1], [l.x1, l.y1], [l.x1, l.y0], [l.x0, l.y0]];
    for (const sg of [1, -1]) fill(dgBand(P, sg > 0 ? hw : -hw - pv, sg > 0 ? hw + pv : -hw, D), anchor(PAT.pave, 64)); } }
  for (const D of DIAGS) { const hw = D.hw; for (const l of D.cut) { if (!vis(l)) continue; const P = [[l.x0, l.y1], [l.x1, l.y1], [l.x1, l.y0], [l.x0, l.y0]];
    const A = dgBand(P, -hw, hw, D); fill(A, anchor(PAT.asphalt, 64)); g.strokeStyle = MAT.kerb; g.lineWidth = kerb;
    for (let k = 0; k < A.length; k++) { const p = A[k], n = A[(k + 1) % A.length], qp = dgSQ(p[0], p[1], D)[1], qn = dgSQ(n[0], n[1], D)[1];
      if (Math.abs(Math.abs(qp) - hw) < 0.01 && Math.abs(qn - qp) < 0.01) line([p, n]); } } }   // (its kerbs: the asphalt's sides along it)
  for (const D of DIAGS) for (let k = 0; k + 1 < D.nodes.length; k++) { const P = D.nodes[k], Q = D.nodes[k + 1], N = dgRec(P, D), M = dgRec(Q, D), hw = D.hw;
    const a = N.s + (P.joint ? -D.e0 : Math.max(N.dstop[D.H], N.dm[D.G])), b = M.s - (Q.joint ? -D.e1 : Math.max(M.dstop[D.G], M.dm[D.H])); if (b - a < 1) continue;
    const [p, q] = dgSpan(0, a, b, D); if (!vis({ x0: Math.min(p[0], q[0]) - 3, x1: Math.max(p[0], q[0]) + 3, y0: Math.min(p[1], q[1]) - 3, y1: Math.max(p[1], q[1]) + 3 })) continue;
    if (D.cls === 'two') { g.lineWidth = dw; g.strokeStyle = 'rgba(236,228,210,0.8)'; g.setLineDash([0.6 * sc, 1.0 * sc]); line(dgSpan(0, a, b, D)); g.setLineDash([]); }
    else { g.lineWidth = dw; g.strokeStyle = '#e0a03c'; for (const o of [-0.09, 0.09]) line(dgSpan(o, a, b, D));   // the double solid line
      const lm = (D.lanes[0] + D.lanes[1]) / 2; g.strokeStyle = 'rgba(236,228,210,0.8)'; g.setLineDash([0.6 * sc, 1.4 * sc]);
      for (const o of [-lm, lm]) line(dgSpan(D.id ? o : o > 0 ? 1.35 : -1.35, a, b, D)); g.setLineDash([]); }   // (the old avenue's lanes split at 1.35)
    g.strokeStyle = 'rgba(240,236,224,0.85)'; g.lineWidth = Math.max(1, sc * 0.12);   // the stop lines: the H lanes before P, the G lanes before Q (none at a joint)
    if (!P.joint) line([dgXY(N.s + N.dstop[D.H], -0.15, D), dgXY(N.s + N.dstop[D.H], -hw + 0.1, D)]);
    if (!Q.joint) line([dgXY(M.s - M.dstop[D.G], 0.15, D), dgXY(M.s - M.dstop[D.G], hw - 0.1, D)]); }
}
function diagMini() { return DIAGS.map((D) => [dgXY(-D.e0, -D.hw, D), dgXY(D.L + D.e1, -D.hw, D), dgXY(D.L + D.e1, D.hw, D), dgXY(-D.e0, D.hw, D)]); }   // view_minimap.js
