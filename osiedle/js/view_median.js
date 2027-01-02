// @furki rank=1500 view
// furki sandbox — Z226 / Z225 (the map's revision, slice 3 step B; median.js, curves.js): what the page draws of the avenues' green median and
// of the town's curves. The median: grass between kerbs (palms, trees and the hedge on it are the town's own — view_build.js, view_city.js),
// at each cross street a paved island the people's crossing runs through and zebras over both carriageways. A curve: the asphalt of the arc
// between its kerbs over the corner of the lot inside it, that lot's pavement round it, the land the corner's square gave up outside it (grass
// behind a pavement), the street's marks along the arc (the ring's barrier and lane dashes, a two-way street's middle dashes). Drawing only.
if (typeof LAMPS !== 'undefined' && MAPCAP.city && CITYNET && CITYNET.bends.length) for (let i = LAMPS.length - 1; i >= 0; i--) {   // (no street lamp on a curve's asphalt)
  const l = LAMPS[i]; if (CITYNET.bends.some((B) => bendOut(B, { x0: l.x - 0.05, x1: l.x + 0.05, y0: l.y - 0.05, y1: l.y + 0.05 }, B.ri - 0.1))) LAMPS.splice(i, 1); }
const bendPts = (B, r, X, Y, back) => { const P = []; for (let k = 0; k <= 18; k++) { const t = (back ? 18 - k : k) * Math.PI / 36;
  P.push([X(B.cx - B.sx * r * Math.cos(t)), Y(B.cy - B.sy * r * Math.sin(t))]); } return P; };   // the arc of radius r from the vertical arm's end to the other
function bendPath(P) { g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); }
// Z249 v228 (the town's review, the leftover „pusta zatoczka asfaltu”): a street's band goes on past its last junction by half its width
// (an avenue's: by its carriageway, world_city.js cityLots) — where it ends on a narrower street, that end went past the narrower one's far
// kerb: a bay of bare asphalt with no marks, the traffic lights' posts in it (zatoka: the avenues at (74,193), (74,228), (210,100),
// (224,216), the port's flyover at (224,100), (224,160); where the east ring ends on a diagonal, (278,216), (278,260), and the coast road's
// start (244,141): a pocket of asphalt past the diagonal's kerb, a notch in it; miasto: none). aveEnds: each bay off every other street's
// band (a turning circle's, a curve's square) and off every diagonal's carriageway (its line on past its end: the joint's corner is driven),
// as polygons; drawMedianGround paves them (a hair over the lots round them and over the seam the cut left between the lot beside a bay and
// the one beyond it) with a kerb along the narrower street and along a diagonal's carriageway. Drawing only — the lots, the lanes, the step
// as before. AVEEND.on = false or ?aveend=0: the ground as v227.
const AVEEND = { on: typeof CITYSW === 'function' ? CITYSW('aveend', true, 'view') : true, hair: 0.15, bays: null, seam: true };
// Z263 (the critic's pass: a lot's old kerb in the pavement at the coast road's start, x 241, y 144–151): the seam's hair was cut off every
// diagonal's carriageway on its whole line, and the line of the next piece (the coast road's second, at 45°) runs on back over the seam 13 b
// before its start — so 7 b of the seam's two kerbs stayed. AVEEND.seam: a seam's hair off each diagonal's carriageway only as far as it is
// driven (its ends and 6 b on, as the bays' audit counts it: z249_town_audit_test); false — v230's.
const aveClip = (P, a, b, c) => { const out = [], f = (p) => a * p[0] + b * p[1] - c;   // the part of polygon P where a·x + b·y ≥ c
  for (let i = 0; i < P.length; i++) { const p = P[i], n = P[(i + 1) % P.length], fp = f(p), fn = f(n); if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fn >= 0)) { const t = fp / (fp - fn); out.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } } return out.length > 2 ? out : []; };
function aveEnds() {
  if (!AVEEND.on || typeof CITYRUNS === 'undefined' || !CITYRUNS || typeof CITYNET === 'undefined' || !CITYNET) return []; if (AVEEND.bays) return AVEEND.bays;
  const ext = (A) => (A.o.slip ? 0 : A.o.med ? A.w / 2 - A.o.med / 2 : A.w / 2), out = [], h = AVEEND.hair, DG = typeof DIAGS !== 'undefined' ? DIAGS : [];   // (as cityLots)
  const band = (A) => { const e = ext(A), q = A.w / 2; return A.hz ? { x0: A.a - e, x1: A.b + e, y0: A.c - q, y1: A.c + q } : { x0: A.c - q, x1: A.c + q, y0: A.a - e, y1: A.b + e }; };
  const B = CITYRUNS.map(band), more = CITYCULS.map((Q) => ({ x0: Q.x - Q.r, x1: Q.x + Q.r, y0: Q.y - Q.r, y1: Q.y + Q.r })).concat(CITYNET.bends.map((b) => bendBox(b)));
  const near = (D, r) => [[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]].some(([x, y]) => { const [s] = dgSQ(x, y, D); return s > -D.e0 - 6 && s < D.L + D.e1 + 6; });
  const offDg = (r) => { let P = [[[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]];   // a rectangle off the diagonals' carriageways: polygons
    for (const D of DG) { if (!near(D, r)) continue; const [rx, ry] = D.r, c = rx * D.A[0] + ry * D.A[1];
      P = P.flatMap((Q) => [aveClip(Q, rx, ry, c + D.hw), aveClip(Q, -rx, -ry, -c + D.hw)]).filter((Q) => Q.length); } return P; };
  const offDgB = (r) => { let P = [[[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]];   // (Z263: off each carriageway from 6 b before its start to 6 b past its end)
    for (const D of DG) { if (!near(D, r)) continue; const [rx, ry] = D.r, [ux, uy] = D.u, c = rx * D.A[0] + ry * D.A[1], cu = ux * D.A[0] + uy * D.A[1];
      const s0 = cu - D.e0 - 6, s1 = cu + D.L + D.e1 + 6, mid = (Q) => aveClip(aveClip(Q, -rx, -ry, -c - D.hw), rx, ry, c - D.hw);
      P = P.flatMap((Q) => [aveClip(Q, rx, ry, c + D.hw), aveClip(Q, -rx, -ry, -c + D.hw), aveClip(mid(Q), -ux, -uy, -s0), aveClip(mid(Q), ux, uy, s1)]).filter((Q) => Q.length > 2); }
    return P; };
  CITYRUNS.forEach((A, k) => { const e = ext(A), q = A.w / 2; if (!e) return;
    for (const [t, s] of [[A.a, -1], [A.b, 1]]) {   // the street it ends on: across it, through the end, narrower than the end's reach
      const Q = CITYRUNS.find((C) => C.hz !== A.hz && Math.abs(C.c - t) < C.w / 2 && A.c >= C.a - 0.01 && A.c <= C.b + 0.01); if (!Q) continue;
      const f = Q.c + s * Q.w / 2, end = t + s * e; if ((end - f) * s < 0.05) continue;   // its far kerb, the band's end past it
      let P = [A.hz ? { x0: Math.min(f, end), x1: Math.max(f, end), y0: A.c - q, y1: A.c + q } : { x0: A.c - q, x1: A.c + q, y0: Math.min(f, end), y1: Math.max(f, end) }];
      B.forEach((C, j) => { if (j !== k) P = P.flatMap((p) => rectMinus(p, C)); }); for (const C of more) P = P.flatMap((p) => rectMinus(p, C));
      const lo = s > 0, Z = [], Zs = [];   // (Zs: the seams' hairs)   // the paint: a hair over the lots on the three sides off the narrower street, off every street
      for (const p of P) { let H = [A.hz ? { x0: p.x0 - (lo ? 0 : h), x1: p.x1 + (lo ? h : 0), y0: p.y0 - h, y1: p.y1 + h } : { x0: p.x0 - h, x1: p.x1 + h, y0: p.y0 - (lo ? 0 : h), y1: p.y1 + (lo ? h : 0) }];
        B.forEach((C, j) => { if (j !== k) H = H.flatMap((z) => rectMinus(z, C)); }); for (const C of more) H = H.flatMap((z) => rectMinus(z, C)); Z.push(...H); }
      for (const v of [A.c - q, A.c + q]) for (const l of LOTS) { if (l.dgPiece || Math.abs((A.hz ? l.y1 : l.x1) - v) > 0.01) continue;   // the seam the cut
        // left between the lot beside the bay and the one beyond it (each its own kerb, along the whole block): a hair of pavement over it
        for (const m of LOTS) { if (m.dgPiece || Math.abs((A.hz ? m.y0 : m.x0) - v) > 0.01) continue; const a = Math.max(A.hz ? l.x0 : l.y0, A.hz ? m.x0 : m.y0);
          const b = Math.min(A.hz ? l.x1 : l.y1, A.hz ? m.x1 : m.y1); if (b - a < 0.5 || (s > 0 ? Math.abs(a - end) : Math.abs(b - end)) > 0.01) continue;
          const u0 = s > 0 ? a : a + 0.03, u1 = s > 0 ? b - 0.03 : b; (AVEEND.seam ? Zs : Z).push(A.hz ? { x0: u0, x1: u1, y0: v - h, y1: v + h } : { x0: v - h, x1: v + h, y0: u0, y1: u1 }); } }
      const paint = [...Z.flatMap(offDg), ...Zs.flatMap(offDgB)], bay = P.flatMap(offDg); if (!bay.length) continue;
      out.push({ hz: A.hz, kerb: f, bay, paint, x0: Math.min(...P.map((p) => p.x0)), x1: Math.max(...P.map((p) => p.x1)), y0: Math.min(...P.map((p) => p.y0)),
        y1: Math.max(...P.map((p) => p.y1)), at: A.hz ? [t, A.c] : [A.c, t], name: A.o.name || '' }); } });
  return (AVEEND.bays = out); }
function aveIn(b, x, y) { return b.paint.some((P) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j];   // a point
  if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) s = !s; } return s; }); }   // under a bay's paint (z249_town_audit_test)
function drawAveEnds(R) {   // drawMedianGround: each bay as pavement, its kerbs: the edges on the narrower street's far kerb or a diagonal's
  const { X, Y, sc, anchor, vis } = R, DG = typeof DIAGS !== 'undefined' ? DIAGS : [];
  const onKerb = (p, n, b) => (b.hz ? Math.abs(p[0] - b.kerb) < 1e-6 && Math.abs(n[0] - b.kerb) < 1e-6 : Math.abs(p[1] - b.kerb) < 1e-6 && Math.abs(n[1] - b.kerb) < 1e-6)
    || DG.some((D) => { const a = dgSQ(p[0], p[1], D)[1], c = dgSQ(n[0], n[1], D)[1]; return Math.abs(Math.abs(a) - D.hw) < 1e-6 && Math.abs(c - a) < 1e-6; });
  for (const b of aveEnds()) { if (!vis({ x0: b.x0 - 1, x1: b.x1 + 1, y0: b.y0 - 1, y1: b.y1 + 1 })) continue; g.fillStyle = anchor(PAT.pave, 64);
    for (const P of b.paint) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill(); }
    g.strokeStyle = MAT.kerb; g.lineWidth = Math.max(1, sc * 0.05); g.beginPath();
    for (const P of b.bay) for (let i = 0; i < P.length; i++) { const p = P[i], n = P[(i + 1) % P.length]; if (onKerb(p, n, b)) { g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(n[0]), Y(n[1])); } }
    g.stroke(); } }
function drawMedianGround(R) {   // view_ground.js, after the lots: the medians, their islands; the curves
  const { X, Y, sc, rect, anchor, vis } = R, kerb = Math.max(1, sc * 0.05);
  if (AVEEND.on) drawAveEnds(R);   // Z249 v228: the bays past an avenue's last junction (above)
  if (MEDIANS) { const box = (S) => (S.hz ? { x0: S.a, x1: S.b, y0: S.c - S.w / 2, y1: S.c + S.w / 2 } : { x0: S.c - S.w / 2, x1: S.c + S.w / 2, y0: S.a, y1: S.b });
    g.strokeStyle = MAT.kerb; g.lineWidth = kerb;
    for (const S of MEDIANS.strips) { const Q = box(S); if (!vis(Q)) continue; g.fillStyle = anchor(PAT.grass, 64); rect(Q);
      g.strokeRect(X(Q.x0), Y(Q.y1), (Q.x1 - Q.x0) * sc, (Q.y1 - Q.y0) * sc); }
    for (const S of MEDIANS.isles) { const Q = box(S); if (!vis(Q)) continue; g.fillStyle = anchor(PAT.pave, 64); rect(Q); g.strokeRect(X(Q.x0), Y(Q.y1), (Q.x1 - Q.x0) * sc, (Q.y1 - Q.y0) * sc); } }
  if (CITYCULS.length) drawCuls(R);   // Z228 Z2: the dead-end lanes' turning circles
  if (!(CITYNET && CITYNET.bends.length)) return;
  for (const B of CITYNET.bends) { if (!vis(bendBox(B, 1))) continue; const o = [X(B.x - B.sx * B.w / 2), Y(B.y - B.sy * B.w / 2)];
    bendPath([o, ...bendPts(B, B.ro, X, Y)]); g.closePath(); g.fillStyle = anchor(PAT.grass, 64); g.fill();   // the land outside the curve
    g.save(); g.clip(); bendPath(bendPts(B, B.ro + 0.3, X, Y)); g.strokeStyle = anchor(PAT.pave, 64); g.lineWidth = 0.6 * sc; g.stroke(); g.restore();
    bendPath([...bendPts(B, B.ro, X, Y), ...bendPts(B, B.ri, X, Y, true)]); g.closePath(); g.fillStyle = anchor(PAT.asphalt, 64); g.fill();   // the arc's asphalt
    bendPath(bendPts(B, B.ri - 0.3, X, Y)); g.strokeStyle = anchor(PAT.pave, 64); g.lineWidth = 0.6 * sc; g.stroke();   // the inner lot's pavement round it
    g.strokeStyle = MAT.kerb; g.lineWidth = kerb; for (const r of [B.ri, B.ro]) { bendPath(bendPts(B, r, X, Y)); g.stroke(); }
    const dw = Math.max(1, sc * 0.06);
    if (B.cls === 'ring' || B.cls === 'fast') { bendPath(bendPts(B, B.r, X, Y)); g.strokeStyle = '#8e8a80'; g.lineWidth = Math.max(2, sc * 0.3); g.stroke();
      g.strokeStyle = '#c9c4b8'; g.lineWidth = Math.max(1, sc * 0.08); g.stroke(); g.strokeStyle = 'rgba(236,228,210,0.8)'; g.lineWidth = dw; g.setLineDash([0.6 * sc, 1.4 * sc]);
      for (const k of [-1.58, 1.58]) { bendPath(bendPts(B, B.r + k, X, Y)); g.stroke(); } g.setLineDash([]); }
    else if (B.cls === 'two') { bendPath(bendPts(B, B.r, X, Y)); g.strokeStyle = MAT.dash || '#d89a3a'; g.lineWidth = dw; g.setLineDash([0.5 * sc, 0.5 * sc]); g.stroke(); g.setLineDash([]); } }
}
function drawMedianZebras(R) {   // view_ground.js, after the street marks: zebras over both carriageways of an avenue where people cross its median
  if (!MEDIANS) return; const { rect, vis } = R; g.fillStyle = MAT.zebra;
  for (const Z of MEDIANS.zebras) for (const s of [-1, 1]) { const a = Z.c + s * Z.med / 2, b = Z.c + s * Z.w / 2, u0 = Math.min(a, b), u1 = Math.max(a, b);
    const Q = Z.hz ? { x0: Z.t - 0.28, x1: Z.t + 0.28, y0: u0, y1: u1 } : { x0: u0, x1: u1, y0: Z.t - 0.28, y1: Z.t + 0.28 }; if (!vis(Q)) continue;
    for (let u = u0 + 0.1; u < u1 - 0.15; u += 0.4) rect(Z.hz ? { x0: Q.x0, x1: Q.x1, y0: u, y1: u + 0.2 } : { x0: u, x1: u + 0.2, y0: Q.y0, y1: Q.y1 }); }
}
function miniMedian(S) {   // view_minimap.js miniStatic: the medians' grass, the curves
  S.med = MEDIANS ? MEDIANS.strips.map((Q) => (Q.hz ? { x0: Q.a, x1: Q.b, y0: Q.c - Q.w / 2, y1: Q.c + Q.w / 2 } : { x0: Q.c - Q.w / 2, x1: Q.c + Q.w / 2, y0: Q.a, y1: Q.b })) : [];
  S.bends = MAPCAP.city && CITYNET ? CITYNET.bends : []; }
function miniMedianPaint(S, x, ppb, Yf, C = MINICOL) {   // view_minimap.js miniPaint, over the streets: the medians green, each curve's corner land and its arc
  x.fillStyle = C.grass; for (const Q of S.med || []) x.fillRect(Q.x0 * ppb, Yf(Q.y1), (Q.x1 - Q.x0) * ppb, (Q.y1 - Q.y0) * ppb);
  x.fillStyle = C.street; for (const C of CITYCULS) { x.beginPath(); x.arc(C.x * ppb, Yf(C.y), C.r * ppb, 0, Math.PI * 2); x.fill(); }   // Z228 Z2
  for (const B of S.bends || []) { const X = (v) => v * ppb, pts = (r, back) => bendPts(B, r, X, Yf, back);
    const path = (P) => { x.beginPath(); P.forEach(([a, b], k) => (k ? x.lineTo(a, b) : x.moveTo(a, b))); };
    path([[X(B.x - B.sx * B.w / 2), Yf(B.y - B.sy * B.w / 2)], ...pts(B.ro)]); x.closePath(); x.fillStyle = C.curve || C.land; x.fill();
    path([...pts(B.ro), ...pts(B.ri, true)]); x.closePath(); x.fillStyle = B.w >= 5 ? C.major : C.street; x.fill(); }
}
function drawCuls(R) {   // Z228 Z2: each dead-end lane's turning circle — the land of its square, the lane's band into it, the disc, its kerb and pavement
  const { X, Y, sc, rect, anchor, vis } = R, kerb = Math.max(1, sc * 0.05);
  for (const C of CITYCULS) { const Q = { x0: C.x - C.r, x1: C.x + C.r, y0: C.y - C.r, y1: C.y + C.r }; if (!vis(Q)) continue; const L = C.R, q = L.w / 2;
    g.fillStyle = anchor(PAT.grass, 64); rect(Q); g.fillStyle = anchor(PAT.asphalt, 64);
    rect(L.hz ? { x0: Math.min(C.x, C.x + (C.x === L.b ? -C.r : C.r)), x1: Math.max(C.x, C.x + (C.x === L.b ? -C.r : C.r)), y0: L.c - q, y1: L.c + q }
      : { x0: L.c - q, x1: L.c + q, y0: Math.min(C.y, C.y + (C.y === L.b ? -C.r : C.r)), y1: Math.max(C.y, C.y + (C.y === L.b ? -C.r : C.r)) });
    g.beginPath(); g.arc(X(C.x), Y(C.y), (C.r + 0.3) * sc, 0, Math.PI * 2); g.strokeStyle = anchor(PAT.pave, 64); g.lineWidth = 0.6 * sc; g.stroke();
    g.beginPath(); g.arc(X(C.x), Y(C.y), C.r * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = MAT.kerb; g.lineWidth = kerb; g.stroke(); }
}
