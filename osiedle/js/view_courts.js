// @furki rank=1460 view
// furki — Z190 / Z197, the map's revision, slice 1 (courts.js, deptak.js): drawn on the ground layer (view_ground.js) — the promenade paved
// from tower to tower over its lots' kerbs, lawn beds down its middle, the cafés' tables and chairs (a cup where somebody sits), benches,
// a kamienica's courtyard and its gates paved and the gates' passages in shade, the Osiedle yards' sandboxes and the trzepaki's bars, the
// couples' joined hands (the second one found by his pair's number, or on a guest's page the one nearest to him). People sitting: their legs.
function drawCourts(R) {
  const T = CITYCT, { proj, sc, vis, rect, anchor } = R, poly = (P, col) => { g.fillStyle = col; g.beginPath(); for (const p of P) g.lineTo(...p); g.closePath(); g.fill(); };
  const flat = (q, z) => [[q.x0, q.y0], [q.x1, q.y0], [q.x1, q.y1], [q.x0, q.y1]].map(([x, y]) => proj(x, y, z)), box = (x, y, a, b, z) => ({ x0: x - a, x1: x + a, y0: y - b, y1: y + b, z });
  const P = T.dpt;
  if (P) for (const S of P.segs) { const Q = { x0: S.D.x0 - DPT.back, x1: S.D.x1 + DPT.back, y0: S.L.y0 + 0.03, y1: S.L.y1 - 0.03 };
    if (vis(Q)) { g.fillStyle = anchor(PAT.plaza, 64); rect(Q); } }
  for (const B of T.beds) if (vis(B)) { g.fillStyle = anchor(PAT.grass, 64); rect(B); g.strokeStyle = 'rgba(120,110,96,0.8)'; g.lineWidth = Math.max(1, sc * 0.03);
    g.strokeRect(R.X(B.x0), R.Y(B.y1), (B.x1 - B.x0) * sc, (B.y1 - B.y0) * sc); }
  for (const K of T.kam) { if (!vis(K.O)) continue; g.fillStyle = anchor(PAT.plaza, 64); rect(K.I);   // the courtyard, its gates in shade
    for (const G of K.gates) { const Q = { x0: G.x - G.w / 2, x1: G.x + G.w / 2, y0: G.y0, y1: G.y1 }; rect(Q); g.fillStyle = 'rgba(20,14,10,0.32)'; rect(Q); g.fillStyle = anchor(PAT.plaza, 64); } }
  for (const Y of T.yards) { if (!Y.R || !vis(Y.R)) continue; const s = Y.sand;   // the sandbox: a wooden frame, sand
    poly(flat(s, 0.06), '#a8835a'); poly(flat({ x0: s.x0 + 0.08, x1: s.x1 - 0.08, y0: s.y0 + 0.08, y1: s.y1 - 0.08 }, 0.07), '#e2cd98'); }
  for (const t of [...T.yards, ...T.kam]) { const q = t.trzepak; if (!q || !vis(box(q.x, q.y, 1, 0.3))) continue;   // a trzepak: two posts (FIXED) and the bar
    g.strokeStyle = '#4a4f55'; g.lineWidth = Math.max(1.5, sc * 0.035); g.beginPath();
    for (const s of [-1, 1]) { g.moveTo(...proj(q.x + s * q.w, q.y, 0.3)); g.lineTo(...proj(q.x + s * q.w, q.y, 0.95)); }
    g.moveTo(...proj(q.x - q.w, q.y, 0.95)); g.lineTo(...proj(q.x + q.w, q.y, 0.95)); g.moveTo(...proj(q.x - q.w, q.y, 0.7)); g.lineTo(...proj(q.x + q.w, q.y, 0.7)); g.stroke(); }
  const sitters = W.peds.filter((p) => p.mode === 'sit');
  if (P && !(typeof FILL !== 'undefined' && FILL.dpt)) for (const C of P.cafes) for (const [x, y] of C.t) {   // (Z350: household things — view_fill.js)
    if (!vis(box(x, y, 0.6, 0.6))) continue;   // a café table, two chairs, a cup by each guest
    for (const s of [-1, 1]) poly(flat(box(x, y + s * DPT.chair, 0.11, 0.1), 0.17), '#6b4a30');
    g.fillStyle = 'rgba(10,8,6,0.3)'; g.beginPath(); g.arc(...proj(x + 0.04, y - 0.04, 0), 0.17 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8e2d4'; g.beginPath(); g.arc(...proj(x, y, 0.32), 0.17 * sc, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#9a8f7a'; g.lineWidth = 1; g.stroke();
    for (const s of [-1, 1]) if (sitters.some((p) => Math.abs(p.x - x) < 0.08 && Math.abs(p.y - (y + s * DPT.chair)) < 0.08)) {
      g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(...proj(x + 0.05, y + s * 0.09, 0.34), 0.045 * sc, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4a2c18'; g.beginPath(); g.arc(...proj(x + 0.05, y + s * 0.09, 0.345), 0.028 * sc, 0, Math.PI * 2); g.fill(); } }
  const d2 = typeof PROPS2 !== 'undefined' && PROPS2.on && !!W.d2;   // (Z306: the benches are the household things' — view_props2.js, they can be knocked over)
  for (const s of T.seats) { if (s.k !== 'bench' || d2 || !vis(box(s.x, s.y, 0.4, 0.4))) continue; const a = s.h * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]];   // a bench
    const at = (u, v, z) => proj(s.x + r[0] * u - f[0] * v, s.y + r[1] * u - f[1] * v, z);
    poly([at(-0.2, -0.08, 0.2), at(0.2, -0.08, 0.2), at(0.2, 0.1, 0.2), at(-0.2, 0.1, 0.2)], '#7a5634');
    poly([at(-0.2, 0.12, 0.2), at(0.2, 0.12, 0.2), at(0.2, 0.16, 0.42), at(-0.2, 0.16, 0.42)], '#5e4128'); }
  g.strokeStyle = 'rgba(40,28,20,0.85)'; g.lineWidth = Math.max(1.5, sc * 0.032);   // couples: hand in hand
  for (const q of W.peds) { if (q.mode !== 'couple' || !vis(box(q.x, q.y, 0.5, 0.5))) continue;
    let p = q.cid != null ? W.peds.find((o) => o !== q && o.cid === q.cid) : null, d = 0.45;
    if (!p) for (const o of W.peds) { const e = o !== q && Math.hypot(o.x - q.x, o.y - q.y); if (e && e < d) { d = e; p = o; } }
    if (!p) continue; const at = (o) => { const pp = o.pv || [o.x, o.y]; return proj(lerp(pp[0], o.x, R.alpha), lerp(pp[1], o.y, R.alpha), 0.12); };   // (as drawPed: a step's part)
    g.beginPath(); g.moveTo(...at(q)); g.lineTo(...at(p)); g.stroke(); }
}
function drawSitLegs(g, sc, p) {   // view_actors.js drawPed, in the person's turned frame: sitting — two legs ahead of the body, bent at the seat's edge
  g.strokeStyle = MAT.inkDark; g.lineWidth = Math.max(1.5, 0.03 * sc); g.beginPath();
  for (const s of [-1, 1]) { g.moveTo(s * 0.035 * sc, -0.02 * sc); g.lineTo(s * 0.04 * sc, -0.13 * sc); } g.stroke(); }
function drawPlanter(g, F, proj, H, sc) {   // view_build.js, on a planter's top (a wooden box, kind 'post'): soil, then round shrubs along it
  const e = 0.04, top = [[F.x0 + e, F.y0 + e], [F.x1 - e, F.y0 + e], [F.x1 - e, F.y1 - e], [F.x0 + e, F.y1 - e]].map(([x, y]) => proj(x, y, H));
  g.fillStyle = '#4a3a2a'; g.beginPath(); top.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
  const hz = F.x1 - F.x0 >= F.y1 - F.y0, L = hz ? F.x1 - F.x0 : F.y1 - F.y0, n = Math.max(1, Math.round(L / 0.3)), r = Math.min(0.17, (hz ? F.y1 - F.y0 : F.x1 - F.x0) * 0.6);
  for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = hz ? F.x0 + L * u : (F.x0 + F.x1) / 2, y = hz ? (F.y0 + F.y1) / 2 : F.y0 + L * u, [px, py] = proj(x, y, H + 0.12);
    g.fillStyle = k % 3 === 1 ? '#5f8a3e' : '#46703a'; g.beginPath(); g.arc(px, py, r * sc, 0, Math.PI * 2); g.fill();
    if (k % 2 === 0) { g.fillStyle = k % 4 ? '#d8604a' : '#e8c64a'; g.beginPath(); g.arc(px + r * sc * 0.3, py - r * sc * 0.3, r * sc * 0.28, 0, Math.PI * 2); g.fill(); } } }
