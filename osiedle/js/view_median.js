// furki sandbox — Z226 / Z225 (the map's revision, slice 3 step B; median.js, curves.js): what the page draws of the avenues' green median and
// of the town's curves. The median: grass between kerbs (palms, trees and the hedge on it are the town's own — view_build.js, view_city.js),
// at each cross street a paved island the people's crossing runs through and zebras over both carriageways. A curve: the asphalt of the arc
// between its kerbs over the corner of the lot inside it, that lot's pavement round it, the land the corner's square gave up outside it (grass
// behind a pavement), the street's marks along the arc (the ring's barrier and lane dashes, a two-way street's middle dashes). Drawing only.
if (typeof LAMPS !== 'undefined' && CITY && CITYNET && CITYNET.bends.length) for (let i = LAMPS.length - 1; i >= 0; i--) {   // (no street lamp on a curve's asphalt)
  const l = LAMPS[i]; if (CITYNET.bends.some((B) => bendOut(B, { x0: l.x - 0.05, x1: l.x + 0.05, y0: l.y - 0.05, y1: l.y + 0.05 }, B.ri - 0.1))) LAMPS.splice(i, 1); }
const bendPts = (B, r, X, Y, back) => { const P = []; for (let k = 0; k <= 18; k++) { const t = (back ? 18 - k : k) * Math.PI / 36;
  P.push([X(B.cx - B.sx * r * Math.cos(t)), Y(B.cy - B.sy * r * Math.sin(t))]); } return P; };   // the arc of radius r from the vertical arm's end to the other
function bendPath(P) { g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); }
function drawMedianGround(R) {   // view_ground.js, after the lots: the medians, their islands; the curves
  const { X, Y, sc, rect, anchor, vis } = R, kerb = Math.max(1, sc * 0.05);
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
  S.bends = CITY && CITYNET ? CITYNET.bends : []; }
function miniMedianPaint(S, x, ppb, Yf) {   // view_minimap.js miniPaint, over the streets: the medians green, each curve's corner land and its arc
  x.fillStyle = MINICOL.grass; for (const Q of S.med || []) x.fillRect(Q.x0 * ppb, Yf(Q.y1), (Q.x1 - Q.x0) * ppb, (Q.y1 - Q.y0) * ppb);
  x.fillStyle = MINICOL.street; for (const C of CITYCULS) { x.beginPath(); x.arc(C.x * ppb, Yf(C.y), C.r * ppb, 0, Math.PI * 2); x.fill(); }   // Z228 Z2
  for (const B of S.bends || []) { const X = (v) => v * ppb, pts = (r, back) => bendPts(B, r, X, Yf, back);
    const path = (P) => { x.beginPath(); P.forEach(([a, b], k) => (k ? x.lineTo(a, b) : x.moveTo(a, b))); };
    path([[X(B.x - B.sx * B.w / 2), Yf(B.y - B.sy * B.w / 2)], ...pts(B.ro)]); x.closePath(); x.fillStyle = MINICOL.land; x.fill();
    path([...pts(B.ro), ...pts(B.ri, true)]); x.closePath(); x.fillStyle = B.w >= 5 ? MINICOL.major : MINICOL.street; x.fill(); }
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
