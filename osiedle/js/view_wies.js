// @furki rank=1510 view
// furki — Z233 fixture „wieś”, Z240 steps 2–3 (MAPA-WIES.md, D174–D176, OWN): drawing only — what wies.js and grip.js read off a board's data
// (its capabilities fields / dirt / farm): the open lots as grass with a trodden verge, the fields — each crop its colour and rows (along the
// field's long side), the dirt roads with their two ruts, the hollows — a puddle while the ground is wet (the same wetness and size as the
// simulation: grip.js wetOf, wies.js groundAt), a darker dip when dry (the brown dust behind a vehicle on a field or a dirt road: framework
// B's one emitter, view_surfx.js, from mats.js „pole”, „grunt”); the tractor (its big rear wheels, the cab, the exhaust; a farmer in a working one). Nothing here is read by the simulation.
const WIESV = { verge: 0.6, row: 0.5 };
const CROPS = {   // [ground, rows, specks] — muted, in the board's warm palette
  pszenica: ['#b39a4e', '#c8ae5c', '#d8c27a'], jeczmien: ['#a7a056', '#b9b264', '#cfc27e'], rzepak: ['#b8a63a', '#6d7a34', '#d6c44a'],
  kukurydza: ['#3f5a26', '#5b7a34', '#6e8a3c'], ziemniaki: ['#5e4a34', '#55713a', '#6a5a40'], buraki: ['#5a4632', '#4a6a36', '#7a3a3a'],
  sciernisko: ['#b8a578', '#a08e62', '#d0bf92'], laka: ['#566a34', '#61763a', '#c9b46a'] };
Object.assign(MAT.car, { tractor: '#a8452c', combine: '#b8962e' });
function drawFields(R) {   // view_ground.js, after the lots: the open lots, the fields, the dirt roads, the hollows
  if (!WGROUND) return; const { X, Y, sc, vis, rect, anchor } = R, open = CITY.open || [];
  for (const l of LOTS) if (open.includes(l.kind) && !l.plaza && !l.rural && vis(l)) { g.fillStyle = MAT.path; rect(l);   // the verge: a trodden path round it
    g.fillStyle = anchor(PAT.grass, 64); rect({ x0: l.x0 + WIESV.verge, x1: l.x1 - WIESV.verge, y0: l.y0 + WIESV.verge, y1: l.y1 - WIESV.verge }); }
  if (MAPCAP.rural) drawRural(R);   // Z268: a town board's village — the country's ground (below)
  for (const F of WGROUND.fields) { const [x0, x1, y0, y1] = F.rect, B = { x0, x1, y0, y1 }; if (!vis(B)) continue; const C = CROPS[F.crop] || CROPS.laka;
    g.fillStyle = C[0]; rect(B); const along = x1 - x0 >= y1 - y0, n = Math.floor((along ? y1 - y0 : x1 - x0) / WIESV.row);
    g.fillStyle = C[1]; for (let k = 0; k < n; k++) { const t = (along ? y0 : x0) + (k + 0.3) * WIESV.row, q = WIESV.row * (F.crop === 'sciernisko' ? 0.12 : 0.4);
      rect(along ? { x0, x1, y0: t, y1: t + q } : { x0: t, x1: t + q, y0, y1 }); }
    g.fillStyle = C[2]; const cell = 0.9, i0 = Math.max(0, Math.floor((R.vx0 - x0) / cell)), i1 = Math.min((x1 - x0) / cell, (R.vx1 - x0) / cell + 1);   // specks: ears, flowers,
    const j0 = Math.max(0, Math.floor((R.vy0 - y0) / cell)), j1 = Math.min((y1 - y0) / cell, (R.vy1 - y0) / cell + 1);   // leaves (the cells in view only)
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) {
      const u = h32(4400, Math.round(x0), i, j); if (u % 3) continue; const px = x0 + (i + u01(h32(u, 1)) * 0.9) * cell, py = y0 + (j + u01(h32(u, 2)) * 0.9) * cell;
      if (px < R.vx0 || px > R.vx1 || py < R.vy0 || py > R.vy1) continue; g.fillRect(X(px), Y(py), Math.max(1, 0.05 * sc), Math.max(1, 0.05 * sc)); } }
  const w = typeof wetOf === 'function' ? wetOf(W) : 0, mud = (a, dk = 0) => `rgba(${Math.round(112 - 40 * w - dk)},${Math.round(88 - 34 * w - dk * 0.85)},${Math.round(58 - 22 * w - dk * 0.6)},${a})`;
  if (WGROUND.yard) { const [x0, x1, y0, y1] = WGROUND.yard; g.fillStyle = mud(0.95); rect({ x0, x1, y0, y1 }); }
  if (typeof WIESDECO !== 'undefined' && WIESDECO.length) drawWiesDeco(R, mud);   // Z268: the farmsteads' yards, drives, haystacks, woodpiles
  g.lineCap = 'butt';
  for (const s of WGROUND.segs) { if (!vis({ x0: Math.min(s.a[0], s.b[0]) - 2, x1: Math.max(s.a[0], s.b[0]) + 2, y0: Math.min(s.a[1], s.b[1]) - 2, y1: Math.max(s.a[1], s.b[1]) + 2 })) continue;
    const line = (off, wd, col) => { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * off, ny = dx / L * off;
      g.strokeStyle = col; g.lineWidth = Math.max(1, wd * sc); g.beginPath(); g.moveTo(X(s.a[0] + nx), Y(s.a[1] + ny)); g.lineTo(X(s.b[0] + nx), Y(s.b[1] + ny)); g.stroke(); };
    line(0, s.hw * 2, mud(0.95)); for (const o of [-0.32, 0.32]) line(o * s.hw * 2, 0.16, mud(0.6, 30)); }   // (the two ruts)
  g.lineCap = 'butt';
  for (const [hx, hy, r] of WGROUND.hollows) { if (hx < R.vx0 - 2 || hx > R.vx1 + 2 || hy < R.vy0 - 2 || hy > R.vy1 + 2) continue;
    const Rr = r * (WIES.puddle[0] + (WIES.puddle[1] - WIES.puddle[0]) * w);
    g.fillStyle = mud(0.5); g.beginPath(); g.ellipse(X(hx), Y(hy), r * 1.15 * sc, r * 0.8 * sc, 0.3, 0, Math.PI * 2); g.fill();   // the dip itself
    if (w > 0) { g.fillStyle = `rgba(96,86,70,${(0.55 + 0.35 * w).toFixed(3)})`; g.beginPath(); g.ellipse(X(hx), Y(hy), Rr * sc, Rr * 0.72 * sc, 0.3, 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(214,200,168,${(0.18 * w).toFixed(3)})`; g.beginPath(); g.ellipse(X(hx - Rr * 0.25), Y(hy + Rr * 0.15), Rr * 0.45 * sc, Rr * 0.2 * sc, 0.3, 0, Math.PI * 2); g.fill(); } }
}
function drawTractor(g, V, Wv, L, sc) {   // view_actors.js, over its body: the bonnet, the cab, big rear wheels, small front ones, the exhaust
  if (V.t.combine) { drawCombine(g, V, Wv, L, sc); return; } if (V.state === 'wreck') return; const k = (v) => v * sc;
  g.fillStyle = '#1e1a16'; for (const s of [-1, 1]) { g.fillRect(s * Wv / 2 * sc - (s > 0 ? 0 : k(0.16)), k(L * 0.08), k(0.16), k(L * 0.42));   // rear wheels
    g.fillRect(s * Wv * 0.36 * sc - k(0.05), -k(L * 0.46), k(0.1), k(L * 0.2)); }   // front wheels
  g.fillStyle = '#7a2e1c'; g.fillRect(-Wv * 0.22 * sc, -k(L / 2), Wv * 0.44 * sc, k(L * 0.5));   // the bonnet
  g.fillStyle = '#d8d0bc'; g.fillRect(-Wv * 0.34 * sc, k(L * 0.02), Wv * 0.68 * sc, k(L * 0.36));   // the cab's roof
  g.fillStyle = '#2a2622'; g.beginPath(); g.arc(Wv * 0.12 * sc, -k(L * 0.22), k(0.04), 0, Math.PI * 2); g.fill();   // the exhaust
  if (V.farm && !V.farm.off) { g.fillStyle = '#3a5a8a'; g.beginPath(); g.arc(0, k(L * 0.2), k(0.08), 0, Math.PI * 2); g.fill(); } }   // the farmer under the roof
function miniFields(S) {   // view_minimap.js miniStatic: the open lots as grass, each field its crop's colour, the dirt roads and the yard as mud
  if (!WGROUND) return; const open = CITY.open || [];
  for (const l of LOTS) if (open.includes(l.kind) && !l.plaza) S.lots.push({ x0: l.x0 + PAVE, x1: l.x1 - PAVE, y0: l.y0 + PAVE, y1: l.y1 - PAVE });
  for (const l of wpUnder()) if (l.rural) S.lots.push({ x0: l.x0, x1: l.x1, y0: l.y0, y1: l.y1 });   // (Z268: a village lot the water cut — whole, as drawPolyUnder)
  S.fields = WGROUND.fields.map((F) => ({ x0: F.rect[0], x1: F.rect[1], y0: F.rect[2], y1: F.rect[3], col: (CROPS[F.crop] || CROPS.laka)[1] }));
  for (const s of WGROUND.segs) { const hw = s.hw * 0.8, x0 = Math.min(s.a[0], s.b[0]), x1 = Math.max(s.a[0], s.b[0]), y0 = Math.min(s.a[1], s.b[1]), y1 = Math.max(s.a[1], s.b[1]);
    if (x1 - x0 < 0.01 || y1 - y0 < 0.01) S.fields.push({ x0: x0 - hw, x1: x1 + hw, y0: y0 - hw, y1: y1 + hw, col: '#6a523a' });
    else for (let t = 0; t <= 1; t += 0.04) { const x = s.a[0] + (s.b[0] - s.a[0]) * t, y = s.a[1] + (s.b[1] - s.a[1]) * t;
      S.fields.push({ x0: x - hw, x1: x + hw, y0: y - hw, y1: y + hw, col: '#6a523a' }); } }
  if (WGROUND.yard) { const [x0, x1, y0, y1] = WGROUND.yard; S.fields.push({ x0, x1, y0, y1, col: '#6a523a' }); }
  if (MAPCAP.airfield) { const A = CITY.airfield; for (const r of [A.runway, A.taxi, A.apron]) S.fields.push({ x0: r[0], x1: r[1], y0: r[2], y1: r[3], col: '#8b877d' }); }   // Z277
  if (!MAPCAP.rural) return;   // Z268 review: the village's lots green (a wood's dark) under its fields, its country roads narrower and the colour of old asphalt
  const lots = LOTS.filter((l) => l.rural).concat(ruralFill()).map((l) => ({ x0: l.x0, x1: l.x1, y0: l.y0, y1: l.y1, col: l.kind === 'las' ? '#33452a' : '#55703a' }));
  S.fields.unshift(...lots); CITYRUNS.forEach((Q, i) => { const B = S.streets[i]; if (Q.o.cls === 'wiejska' && B) B.rural = { k: Q.w * 0.2, hz: Q.hz }; }); }   // (painted
// so where the map's colours have one — MINICOL.rural; the start flight's ground keeps every carriageway the game's asphalt: view_minimap.js)
function drawCombine(g, V, Wv, L, sc) {   // view_actors.js, over its body: the cutting bar wider than the body with its reel, the cab, the grain tank, the spout
  if (V.state === 'wreck') return; const k = (v) => v * sc, hw = Wv * 0.85, t = (W.cycle || 0) * (V.st.v > 0.01 ? 0.4 : 0);
  g.fillStyle = '#6a5a2a'; g.fillRect(-k(hw), -k(L / 2 + 0.28), k(2 * hw), k(0.3));   // the bar
  g.strokeStyle = '#d8c46a'; g.lineWidth = Math.max(1, k(0.03)); for (let i = 0; i < 6; i++) { const x = -hw + (i + ((t % 1) + 1) % 1) * hw / 3;   // the reel's bats
    if (x > hw) continue; g.beginPath(); g.moveTo(k(x), -k(L / 2 + 0.26)); g.lineTo(k(x), -k(L / 2 - 0.0)); g.stroke(); }
  g.fillStyle = '#1e1a16'; for (const s of [-1, 1]) g.fillRect(s * Wv / 2 * sc - (s > 0 ? 0 : k(0.14)), -k(L * 0.3), k(0.14), k(L * 0.32));   // the big front wheels
  g.fillStyle = '#d8d0bc'; g.fillRect(-Wv * 0.3 * sc, -k(L * 0.42), Wv * 0.6 * sc, k(L * 0.22));   // the cab
  g.fillStyle = '#8a7424'; g.fillRect(-Wv * 0.36 * sc, k(L * 0.0), Wv * 0.72 * sc, k(L * 0.3));   // the grain tank
  g.fillStyle = '#4a3e1a'; g.fillRect(Wv * 0.4 * sc, k(L * 0.05), k(0.5), k(0.07));   // the unloading spout
  if (V.farm && !V.farm.off) { g.fillStyle = '#3a5a8a'; g.beginPath(); g.arc(0, -k(L * 0.32), k(0.08), 0, Math.PI * 2); g.fill(); } }
let WTOWER;   // the church tower (wies.js wiesBuildings: F.tower), found once
function drawWiesHigh(R) {   // render.js, after the buildings: the cross on the church tower's roof — the village's church reads as one from the road
  if (MAPCAP.rural) drawReeds(R);   // (Z268: and the reeds by the natural banks)
  if (WTOWER === undefined) WTOWER = FIXED.find((F) => F.tower) || null; const F = WTOWER; if (!F || !R.vis(F)) return;
  const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, z = (F.h || 1) + (F.roofH ?? 0.75), p = (dx, dy, dz) => R.proj(cx + dx, cy + dy, z + dz);
  g.strokeStyle = '#2a2420'; g.lineWidth = Math.max(1.5, 0.06 * R.sc); g.lineCap = 'round'; g.beginPath();
  const [a, b] = [p(0, 0, 0), p(0, 0, 0.9)], [c, d] = [p(-0.22, 0, 0.62), p(0.22, 0, 0.62)];
  g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.stroke(); g.lineCap = 'butt'; }
// ---- Z268 (the review of 18.12: „the village street is a suburban town street … the water looks like town quays … the forests are town parks …
// each field lot has a pale kerb”, D209, OWN): a town board's village (MAPCAP.rural) drawn as the country — drawing only, the world untouched:
// - every village lot (the houses' too), the lots the water cut and the land no lot claims in its districts: grass to the asphalt's edge, no
//   pavement, no kerb; a wood's lot its dark floor with undergrowth to the grass verge, no paths; the country roads' crumbling gravel shoulders
//   and their patches; the farmsteads' yards and drives of trodden earth, haystacks, woodpiles (wies.js WIESDECO);
// - the natural banks (data `banks`, water_poly.js E.bank): a lush strip of grass and a muddy edge, reeds in the shallows (drawWiesHigh);
// - the town's street lamps go off its lots; a few on wooden poles along the village street (data `vlamps`)
Object.assign(WIESV, { floor: '#33422a', bush: ['#2c3a24', '#3c4d2e'], verge: 0.7, shoulder: 'rgba(124,114,92,0.8)', patch: 'rgba(36,30,26,0.16)',
  bank: '#556e36', bankMud: 'rgba(84,68,46,0.8)', reed: ['#7c8640', '#5f6e34', '#9a9450'] });
let RURALFILL = null;
const bankShore = () => WPOLY.bankShore || (WPOLY.bankShore = wpShore().filter((E) => E.bank));   // (the natural banks' pieces, once)
function ruralFill() {   // the unclaimed land and the water's cut lots in the village's districts, with their kind (once)
  if (RURALFILL) return RURALFILL; const A = (x, y) => CITY.areas.find((Q) => Q.rural && x >= Q.x0 && x <= Q.x1 && y >= Q.y0 && y <= Q.y1);
  const fill = (typeof cityFill === 'function' ? cityFill() : []).map((q) => ({ ...q, kind: (A((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2) || {}).kind })).filter((q) => q.kind);
  return (RURALFILL = fill.concat(wpUnder().filter((l) => l.rural))); }
const roadEdge = (l, all) => { const k = all ? 'rAll' : 'rEdge'; return l[k] || (l[k] = CITYRUNS.filter((Q) => all || Q.o.cls === 'wiejska').flatMap((Q) => {
  const e = Q.w / 2, out = [];   // a lot's sides on a country road (all: on any street)
  for (const [side, v] of Q.hz ? [['S', l.y0], ['N', l.y1]] : [['W', l.x0], ['E', l.x1]]) if (Math.abs(Math.abs(v - Q.c) - e) < 0.05 && (Q.hz ? l.x1 > Q.a && l.x0 < Q.b
    : l.y1 > Q.a && l.y0 < Q.b)) out.push(side); return out; })); };
const inset = (l, sides, d) => ({ x0: l.x0 + (sides.includes('W') ? d : 0), x1: l.x1 - (sides.includes('E') ? d : 0), y0: l.y0 + (sides.includes('S') ? d : 0),
  y1: l.y1 - (sides.includes('N') ? d : 0) });   // (a wood's floor: its grass verge only along a street, none where two woods' lots meet)
function drawRural(R) {
  const { vis, rect, anchor, X, Y, sc } = R, V = WIESV, wood = [], L = LOTS.filter((l) => l.rural && vis(l)).concat(ruralFill().filter(vis));
  g.fillStyle = anchor(PAT.grass, 64); for (const l of L) { rect(l); if (l.kind === 'las') wood.push(l); }
  for (const l of wood) l.fl = inset(l, roadEdge(l, true), V.verge); g.fillStyle = V.floor; for (const l of wood) rect(l.fl);
  for (const [k, col] of V.bush.entries()) { g.fillStyle = col; g.beginPath();   // the undergrowth: a bush in about half the 1 b cells in view
    for (const { fl: f } of wood) for (let x = Math.floor(Math.max(f.x0, R.vx0)); x < Math.min(f.x1, R.vx1); x++)
      for (let y = Math.floor(Math.max(f.y0, R.vy0)); y < Math.min(f.y1, R.vy1); y++) { const u = u01(h32(4800, x, y)); if (u < 0.45 || (u < 0.78) !== !k) continue;
        const cx = x + u01(h32(4801, x, y)), cy = y + u01(h32(4802, x, y)), r = (0.12 + 0.36 * (u - 0.45)) * sc;
        if (cx < f.x0 + 0.1 || cx > f.x1 - 0.1 || cy < f.y0 + 0.1 || cy > f.y1 - 0.1) continue; g.moveTo(X(cx) + r, Y(cy)); g.arc(X(cx), Y(cy), r, 0, 6.283); }
    g.fill(); }
  g.fillStyle = V.shoulder; for (const l of L) for (const s of roadEdge(l)) { const hz = s === 'S' || s === 'N', e = { S: l.y0, N: l.y1, W: l.x0, E: l.x1 }[s];
    const k = s === 'S' || s === 'W' ? 1 : -1, a0 = Math.max(hz ? l.x0 : l.y0, (hz ? R.vx0 : R.vy0) - 1), a1 = Math.min(hz ? l.x1 : l.y1, (hz ? R.vx1 : R.vy1) + 1);
    for (let t = Math.floor(a0 / 0.3) * 0.3; t < a1; t += 0.3) { const w = 0.08 + 0.2 * u01(h32(4813, Math.round(t * 10), Math.round(e * 10)));   // (the gravel
      const v0 = Math.min(e, e + k * w), v1 = Math.max(e, e + k * w); rect(hz ? { x0: t, x1: t + 0.31, y0: v0, y1: v1 } : { x0: v0, x1: v1, y0: t, y1: t + 0.31 }); } }   // crumbling)
  g.fillStyle = V.patch; for (const Q of CITYRUNS) { if (Q.o.cls !== 'wiejska') continue;   // the asphalt's patches
    for (let t = Math.ceil(Q.a); t < Q.b; t += 1.5) { const u = u01(h32(4810, Math.round(Q.c), Math.round(t * 2))); if (u > 0.22) continue;
      const o = (u01(h32(4811, Math.round(Q.c), Math.round(t * 2))) - 0.5) * Q.w * 0.6, a = 1 + 8 * u, b = 0.2 + u01(h32(4812, Math.round(t * 2), Math.round(Q.c))) * 0.35;
      const q = Q.hz ? { x0: t, x1: t + a, y0: Q.c + o - b / 2, y1: Q.c + o + b / 2 } : { x0: Q.c + o - b / 2, x1: Q.c + o + b / 2, y0: t, y1: t + a };
      if (vis(q)) rect(q); } }
  for (const E of bankShore()) { if (!vis(wpSegBox(E, 1))) continue;   // the natural banks: a lush strip on the land, a muddy edge
    for (const [col, d, w] of [[V.bank, 0.3, 0.75], [V.bankMud, 0.04, 0.22]]) { g.strokeStyle = col; g.lineWidth = w * sc; g.lineCap = 'round'; g.beginPath();
      g.moveTo(X(E.a[0] - E.n[0] * d), Y(E.a[1] - E.n[1] * d)); g.lineTo(X(E.b[0] - E.n[0] * d), Y(E.b[1] - E.n[1] * d)); g.stroke(); } } g.lineCap = 'butt'; }
function drawWiesDeco(R, mud) {   // drawFields: the farmsteads' ground and what lies on it (wies.js WIESDECO)
  const { vis, rect, X, Y, sc } = R;
  for (const q of WIESDECO) { if (!vis(q)) continue; const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2;
    if (q.k === 'yard') { g.fillStyle = mud(0.55); rect(q); } else if (q.k === 'drive') { g.fillStyle = mud(0.8); rect(q); }
    else if (q.k === 'stog') { const r = (q.x1 - q.x0) / 2 * sc; g.fillStyle = '#9c7f3e'; g.beginPath(); g.arc(X(cx), Y(cy), r * 1.08, 0, 6.283); g.fill();
      g.fillStyle = '#c9a85a'; g.beginPath(); g.arc(X(cx) - r * 0.12, Y(cy) - r * 0.12, r * 0.88, 0, 6.283); g.fill();
      g.fillStyle = '#dcc07a'; g.beginPath(); g.arc(X(cx) - r * 0.3, Y(cy) - r * 0.3, r * 0.35, 0, 6.283); g.fill(); }
    else if (q.k === 'drewno') { g.fillStyle = '#6a4a2e'; rect(q); g.fillStyle = '#b08a5a'; const n = Math.max(1, Math.round((q.y1 - q.y0) / 0.16));
      for (let i = 0; i < n; i++) { g.beginPath(); g.arc(X(cx), Y(q.y0 + (i + 0.5) * (q.y1 - q.y0) / n), Math.max(1, 0.06 * sc), 0, 6.283); g.fill(); } } } }
function drawReeds(R) {   // drawWiesHigh: reeds in the shallows along the natural banks, swaying a little
  const { vis, proj, sc } = R, t = (W.cycle || 0) * 0.03, z0 = 0.25 * (typeof LEVEL === 'object' && LEVEL ? LEVEL.water : -0.4); g.lineWidth = Math.max(1, 0.025 * sc);
  for (const [k, col] of WIESV.reed.entries()) { g.strokeStyle = col; g.beginPath();
    for (const E of bankShore()) { if (!vis(wpSegBox(E, 1))) continue; const L = Math.hypot(E.b[0] - E.a[0], E.b[1] - E.a[1]);
      for (let s = 0.1; s < L; s += 0.1) { const x = E.a[0] + (E.b[0] - E.a[0]) * s / L, y = E.a[1] + (E.b[1] - E.a[1]) * s / L, u = u01(h32(4820, Math.round(x * 9), Math.round(y * 9)));
        if (u > 0.7 || Math.floor(u * 9) % 3 !== k || u01(h32(4822, Math.round(x / 1.6), Math.round(y / 1.6))) > 0.4) continue;   // (in clumps)
        const d = 0.05 + 0.3 * u01(h32(4821, Math.round(x * 9), Math.round(y * 9))), bx = x + E.n[0] * d, by = y + E.n[1] * d, sw = 0.03 * Math.sin(t + bx * 1.7 + by), h = 0.02 + 0.16 * u;
        g.moveTo(...proj(bx, by, z0)); g.lineTo(...proj(bx + sw - E.n[0] * 0.04, by - E.n[1] * 0.04, h)); } }
    g.stroke(); } }
if (typeof LAMPS !== 'undefined' && MAPCAP.rural) {   // the town's lamps off the village's lots; its own few on wooden poles along its street
  const on = (l, q) => l.x >= q.x0 - 0.01 && l.x <= q.x1 + 0.01 && l.y >= q.y0 - 0.01 && l.y <= q.y1 + 0.01;
  for (let i = LAMPS.length - 1; i >= 0; i--) if (LOTS.some((q) => q.rural && on(LAMPS[i], q))) LAMPS.splice(i, 1);
  for (const [y, x0, x1, s] of CITY.vlamps || []) for (let x = x0, k = 0; x <= x1; x += s, k++) LAMPS.push({ x, y: y + (k % 2 ? 1.7 : -1.7) }); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_3100_wiesHigh(R) { if (MAPCAP.fields) drawWiesHigh(R); }   // Z233 „wieś”: the cross on the church tower
