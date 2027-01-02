// @furki rank=1490 view
// furki — Z228 / D142 (MAPA-ZATOKA.md §1 „(A) Woda jako kształty”, OWN): drawing the water of a map made of shapes (water_poly.js) — the older maps
// keep view_city.js's rectangles. Every shape is a ring in one Path2D in world units (made once; a ring an islet's hole by its winding), laid over
// the frame by the level's own scale: clipped at the street's level, the surface a level down filled over the whole clip (Z185: nothing of the
// street shows through), crests drifting with the river's current, ripples on the still water; the quay walls along the shapes' edges where the
// eye sees them; the beach's sand from the map's polygon (wet sand along its shore, surf rolling in), boulders on the rocks, the lighthouse's round
// spot (Z229: the surf as v202's coast had it — the waterline's line, water_poly.js wpSurfLine, pushed out along its normals: the shallows, wave
// fronts parallel to the shore rolling in and breaking into foam, the foam band, the swash running up the wet sand; foam round the rocks);
// the land off the board's west and north edges the town forest. The minimap paints the same rings (miniPoly).
const WPV = { forest: '#2f3d24', forestHi: '#3b4c2c', wall: '#5c5246', rock: ['#7d776c', '#6a655c', '#8e887c'], crest: 0.95,
  sf: { crests: 3, speed: 0.0045, run: 2.6, px: 12, foam: [240, 246, 244], shallow: [92, 184, 178], wet: [92, 70, 44], sheet: [214, 232, 228],
    shoal: [[2.6, 0.16], [1.2, 0.2]], wetBand: [[1.3, 0.09], [0.6, 0.1]] } };   // Z229: the surf (bands: b from the waterline, α;
  // px: a point of a wave's line every ≥ 12 px, of a band's every ≥ 36 px)
function wpPath(key, rings) {   // a Path2D of the rings in world units, made once (null: no Path2D here — the caller traces the rings itself)
  if (typeof Path2D === 'undefined') return null; const C = WPOLY.paths || (WPOLY.paths = {}); if (C[key]) return C[key];
  const p = new Path2D(); for (const R of rings) { p.moveTo(R[0][0], R[0][1]); for (let i = 1; i < R.length; i++) p.lineTo(R[i][0], R[i][1]); p.closePath(); } return (C[key] = p); }
function wpLay(g, at, z) { const [XW, YW] = at(z), e = XW(0), f = YW(0); g.transform(XW(1) - e, 0, 0, YW(1) - f, e, f); }   // world units onto the frame at level z
function wpRings(g, key, rings, clip) {   // the rings as the current path, filled or clipped (non-zero: the islet a hole)
  const p = wpPath(key, rings); if (p) { if (clip) g.clip(p, 'nonzero'); else g.fill(p, 'nonzero'); return; }
  g.beginPath(); for (const R of rings) { g.moveTo(R[0][0], R[0][1]); for (let i = 1; i < R.length; i++) g.lineTo(R[i][0], R[i][1]); g.closePath(); }
  if (clip) g.clip('nonzero'); else g.fill('nonzero'); }
const wpHash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const wpUnder = () => (WPOLY && WPOLY.under) || [];   // Z268: the lots as before the water cut them (view_wies.js miniFields)
function drawPolyUnder(R) {   // view_ground.js, first: the forest off the west and north edges; the shore lots' whole rectangles (the water covers their wet part)
  const { vis, rect, anchor } = R, M = CITY;
  for (const Q of [{ x0: -80, x1: 0, y0: 72, y1: M.H + 80 }, { x0: -80, x1: M.W + 80, y0: M.H, y1: M.H + 80 }]) if (vis(Q)) { g.fillStyle = WPV.forest; rect(Q);
    g.fillStyle = WPV.forestHi; for (let x = Math.floor(Math.max(Q.x0, R.vx0)); x < Math.min(Q.x1, R.vx1); x++) for (let y = Math.floor(Math.max(Q.y0, R.vy0)); y < Math.min(Q.y1, R.vy1); y++) {
      const r = wpHash(x, y, 9); if (r < 0.55) continue; const cx = x + wpHash(x, y, 1), cy = y + wpHash(x, y, 2), k = 0.3 + 0.35 * r;
      g.beginPath(); g.arc(R.X(cx), R.Y(cy), k * R.sc, 0, Math.PI * 2); g.fill(); } }
  for (const l of WPOLY.under || []) if (vis(l)) { g.fillStyle = anchor(PAT.pave, 64); rect(l);
    g.fillStyle = anchor(PAT.grass, 64); rect({ x0: l.x0 + PAVE, y0: l.y0 + PAVE, x1: l.x1 - PAVE, y1: l.y1 - PAVE }); } }
function drawPolyShore(R) {   // view_ground.js, before the water: the beach's sand and wet sand, the rocks' boulders, the lighthouse's spot
  const { vis, sc, X, Y } = R, M = CITY, P = M.beach;
  if (P && vis(wpBox(P))) { const S = typeof sandTile === 'function' ? sandTile() : null; g.fillStyle = S ? R.anchor(S, COASTV.px) : '#e2cd98';
    g.beginPath(); for (const [x, y] of P) g.lineTo(X(x), Y(y)); g.closePath(); g.fill();
    drawSurfSand(R); }
  for (const E of wpShore()) { if (!E.rocks || E.bank || !vis(wpSegBox(E, 1))) continue; const L = Math.hypot(E.b[0] - E.a[0], E.b[1] - E.a[1]);   // boulders on the rocks'
    // edge (Z268: none on a natural bank — its grass and reeds, view_wies.js)
    for (let t = 0.2; t < L; t += 0.55) { const u = t / L, x = E.a[0] + (E.b[0] - E.a[0]) * u, y = E.a[1] + (E.b[1] - E.a[1]) * u, r = wpHash(x * 4, y * 4, 3);
      const px = x - E.n[0] * (0.2 + 0.5 * r), py = y - E.n[1] * (0.2 + 0.5 * r); g.fillStyle = WPV.rock[Math.floor(r * 3)];
      g.beginPath(); g.ellipse(X(px), Y(py), (0.22 + 0.25 * r) * sc, (0.18 + 0.2 * r) * sc, r * 3, 0, Math.PI * 2); g.fill(); } }
  const L0 = M.places.lighthouse; if (L0 && vis({ x0: L0.x - 3, x1: L0.x + 3, y0: L0.y - 3, y1: L0.y + 3 })) {   // the lighthouse's round spot (its tower: Z3)
    g.fillStyle = '#b9b1a2'; g.beginPath(); g.arc(X(L0.x), Y(L0.y), 2.2 * sc, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8f8778'; g.lineWidth = Math.max(1, sc * 0.12); g.stroke(); } }
const wpBox = (P) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
const wpSegBox = (E, m) => ({ x0: Math.min(E.a[0], E.b[0]) - m, x1: Math.max(E.a[0], E.b[0]) + m, y0: Math.min(E.a[1], E.b[1]) - m, y1: Math.max(E.a[1], E.b[1]) + m });
function drawPolyWater(g, W, at, proj, cx, cy, sc, vis) {   // view_city.js drawCityWater, first: the shapes' water, its crests, the quay walls, the surf
  const D = LEVEL.water, [XW, YW, scD] = at(D), B = WPOLY, t = W.cycle || 0, k = scD / sc, M = CITY;
  const hw = g.canvas.width / sc / 2 / k + 2, hh = g.canvas.height / sc / 2 / k + 2, view = { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh };   // (seen a level down)
  g.save(); const T0 = g.getTransform(); wpLay(g, at, 0); wpRings(g, 'water', B.rings, true); g.setTransform(T0);   // the clip: the water's rings at the street's level
  const nz = WATERNOISE.on && drawWaterNoise(g, XW, YW, scD, view, [WATERNOISE.drift * 0.15, WATERNOISE.drift * 0.1], t, typeof LIGHT === 'object' ? LIGHT : null);
  if (!nz) { g.fillStyle = MAT.water; g.fillRect(XW(view.x0), YW(view.y1), (view.x1 - view.x0) * scD, (view.y1 - view.y0) * scD); }
  g.lineCap = 'round'; const C = WPV.crest, calm = wpCalm();   // crests: drifting with the current on the river and the arms, small ripples on still water (the clip keeps them off land)
  for (let iy = Math.floor(view.y0 / C); iy <= view.y1 / C; iy++) for (let ix = Math.floor(view.x0 / C); ix <= view.x1 / C; ix++) {
    const r1 = wpHash(ix, iy, 1), r2 = wpHash(ix, iy, 2), r3 = wpHash(ix, iy, 3), a = 0.5 + 0.5 * Math.sin(t * 0.04 * (0.6 + r3) + r1 * 6.283); if (a < 0.2 || r3 < 0.1) continue;
    let x = (ix + r1) * C, y = (iy + r2) * C; const on = x >= 0 && y >= 0 && x <= M.W && y <= M.H; if (on && calm.size && calm.has(wpShape(x, y))) continue;   // (Z266: a pond's own)
    const [fx, fy] = on ? wpCurrent(x, y) : [0, 0], f = Math.hypot(fx, fy), arm = f > 0;
    const ux = arm ? fx / f : 1, uy = arm ? fy / f : 0; if (arm) { const s = (t * 0.012 + r3 * C) % C; x += ux * s; y += uy * s; }
    const len = (0.4 + 0.45 * r2) * (arm ? 1 : 0.55), bend = 0.14 * (arm ? 1 : 0.5), qx = -uy * len / 2, qy = ux * len / 2;
    g.strokeStyle = `rgba(165,215,220,${(0.22 + 0.4 * a).toFixed(3)})`; g.lineWidth = Math.max(1.2, sc * (0.028 + 0.03 * a)); g.beginPath();
    g.moveTo(XW(x - qx), YW(y - qy)); g.quadraticCurveTo(XW(x + ux * bend), YW(y + uy * bend), XW(x + qx), YW(y + qy)); g.stroke(); }
  g.lineCap = 'butt'; drawPolySurf(g, at, view, t); drawPolyCalm(g, at, view, t); g.restore();
  for (const E of wpShore()) { if (!vis(wpSegBox(E, 1))) continue;
    if (E.kind === 'exit') continue;   // (the beach's surf and the rocks' foam: drawPolySurf, in the clip)
    if ((cx - E.a[0]) * E.n[0] + (cy - E.a[1]) * E.n[1] <= 0) continue;   // a quay's wall face from the street (0) down to the water, where the eye looks past it
    g.fillStyle = WPV.wall; g.beginPath(); for (const [x, y, z] of [[E.a[0], E.a[1], 0], [E.b[0], E.b[1], 0], [E.b[0], E.b[1], D], [E.a[0], E.a[1], D]]) g.lineTo(...proj(x, y, z)); g.fill(); } }
const wpSpan = (l, V, m) => { if (l.box.x1 < V.x0 - m || l.box.x0 > V.x1 + m || l.box.y1 < V.y0 - m || l.box.y0 > V.y1 + m) return null; let a = -1, b = -1;
  for (let i = 0; i < l.n; i++) if (l.x[i] > V.x0 - m && l.x[i] < V.x1 + m && l.y[i] > V.y0 - m && l.y[i] < V.y1 + m) { if (a < 0) a = i; b = i; } return a < 0 ? null : [a, b]; };
function wpTrace(g, l, a, b, k, X, Y, d, gap) {   // the waterline l's points a..b (every k-th) pushed d(i) b along its normal into the water, as the current
  // path; gap(s): no line up to the point s b along it (foam broken in pieces fixed to the line — cheaper than a dashed line)
  g.beginPath(); for (let i = a, last = false; !last; i += k) { if (i >= b) { i = b; last = true; } const o = d(i), px = X(l.x[i] + l.nx[i] * o), py = Y(l.y[i] + l.ny[i] * o);
    if (i === a || (gap && gap(l.s[i]))) g.moveTo(px, py); else g.lineTo(px, py); } }
function wpSurfLight() {   // the surf's light, as the water's (view_perlin.js): the foam warmer at dusk and dawn, amber at night, duller in the rain
  const L = typeof LIGHT === 'object' ? LIGHT : null, warm = L && typeof wnWarm === 'function' ? wnWarm(L) : 0, rain = L ? L.rain || 0 : 0, V = WPV.sf;
  const amb = typeof WATERNOISE === 'object' ? WATERNOISE.amber : [255, 186, 104];
  return { am: 1 - 0.45 * rain, wet: L ? L.wet || 0 : 0, foam: V.foam.map((c, i) => Math.round(c + (amb[i] - c) * 0.35 * warm)).join(','), sh: V.shallow.join(',') }; }
function wpBand(g, l, a, b, k, X, Y, d0, d1) {   // the band between the waterline pushed d0(i) and d1(i) b out (numbers: the same all along), filled
  const f0 = typeof d0 === 'number' ? () => d0 : d0, f1 = typeof d1 === 'number' ? () => d1 : d1; g.beginPath();
  for (let i = a; ; i = Math.min(b, i + k)) { const o = f0(i), px = X(l.x[i] + l.nx[i] * o), py = Y(l.y[i] + l.ny[i] * o); if (i === a) g.moveTo(px, py); else g.lineTo(px, py);
    if (i >= b) break; }
  for (let i = b; ; i = Math.max(a, i - k)) { const o = f1(i); g.lineTo(X(l.x[i] + l.nx[i] * o), Y(l.y[i] + l.ny[i] * o)); if (i <= a) break; } g.closePath(); g.fill(); }
function drawSurfSand(R) {   // drawPolyShore, after the sand: the wet sand darker towards the waterline (wetter in the rain), the swash's glossy sheet running
  // up the sand and back, breathing along the shore, its lacy edge (the bands' outer edge under the water)
  const { X, Y, sc } = R, V = WPV.sf, t = (W.cycle || 0) + (R.alpha ?? 1), Lq = wpSurfLight(), view = { x0: R.vx0, x1: R.vx1, y0: R.vy0, y1: R.vy1 };
  g.lineJoin = 'bevel';
  for (const l of wpSurfLine()) { const sp = wpSpan(l, view, 3); if (!sp) continue; const [a, b] = sp, k = Math.max(1, Math.round(V.px / (0.25 * sc)));
    for (const [w, al] of V.wetBand) { g.fillStyle = `rgba(${V.wet.join(',')},${(al * (1 + 0.6 * Lq.wet)).toFixed(3)})`; wpBand(g, l, a, b, 3 * k, X, Y, -w, 0.1); }
    const up = (i) => -(0.12 + 0.38 * Math.max(0, Math.sin(t * 0.03 + l.s[i] * 0.35)) + 0.05 * Math.sin(l.s[i] * 5.1));
    g.fillStyle = `rgba(${V.sheet.join(',')},${(0.2 * Lq.am).toFixed(3)})`; wpBand(g, l, a, b, k, X, Y, up, 0.1);   // the sheet
    g.strokeStyle = `rgba(${Lq.foam},${(0.45 * Lq.am).toFixed(3)})`; g.lineWidth = Math.max(1, sc * 0.03);
    wpTrace(g, l, a, b, k, X, Y, up, (s) => wpHash(Math.floor(s / 0.4), 1, 6) < 0.25); g.stroke(); }
  g.lineJoin = 'miter'; }
function drawPolySurf(g, at, view, t) {   // drawPolyWater, in the water's clip, at the street's level (as v202's coast): the shallows by the beach, wave fronts
  // parallel to the shore rolling in (a swell first, then breaking — a white crest in pieces fixed to the line, lacy foam left behind it), the
  // foam band at the waterline; foam round the rocks. A handful of fills and strokes along the line in view — no per-pixel work. Returns the
  // foam strokes drawn
  const [X, Y, sc] = at(0), V = WPV.sf, Lq = wpSurfLight(), F = (al) => `rgba(${Lq.foam},${(al * Lq.am).toFixed(3)})`; let n = 0;
  g.lineCap = 'butt'; g.lineJoin = 'bevel';   // (round caps and joins on the foam's many pieces cost twice as much, headless)
  for (const l of wpSurfLine()) { const sp = wpSpan(l, view, 3); if (!sp) continue; const [a, b] = sp, k = Math.max(1, Math.round(V.px / (0.25 * sc)));
    for (const [w, al] of V.shoal) { g.fillStyle = `rgba(${Lq.sh},${(al * Lq.am).toFixed(3)})`; wpBand(g, l, a, b, 3 * k, X, Y, -0.1, w); }
    for (let c = 0; c < V.crests; c++) { const ph = (t * V.speed + c / V.crests) % 1, d0 = V.run * (1 - ph) + 0.1, al = Math.sin(Math.PI * ph) * (0.35 + 0.55 * ph);
      if (al < 0.03) continue; const O = l.o || (l.o = new Float32Array(l.n)), off = (i) => O[i];   // (the front's line worked out once a crest)
      for (let i = a; i <= b; i++) { const s = l.s[i]; O[i] = Math.max(0.05, d0 + 0.14 * Math.sin(s * 1.31 + c * 2.1 + t * 0.011) + 0.08 * Math.sin(s * 3.7 + c)
        + 0.22 * ph * Math.sin(s * 0.53 + c * 4.2)); }
      if (ph < 0.55) { g.strokeStyle = F(0.3 * al); g.lineWidth = Math.max(1, 0.12 * sc); wpTrace(g, l, a, b, k, X, Y, off); g.stroke(); n++; continue; }   // the swell
      const cut = (s) => wpHash(Math.floor(s / 1.4), c, 7) < (ph - 0.5) * 0.5;   // breaking: in pieces, more as it runs in
      if (ph > 0.7) { g.strokeStyle = F(0.35 * al); g.lineWidth = 0.3 * sc; wpTrace(g, l, a, b, k, X, Y, off, cut); g.stroke(); n++; }   // (its white water)
      g.strokeStyle = F(0.95 * al); g.lineWidth = Math.max(1.2, 0.08 * sc); wpTrace(g, l, a, b, k, X, Y, off, cut); g.stroke(); n++;
      g.strokeStyle = F(0.5 * al); g.lineWidth = Math.max(1, 0.035 * sc);   // the lacy foam left behind it
      wpTrace(g, l, a, b, k, X, Y, (i) => off(i) + 0.3 + 0.12 * Math.sin(l.s[i] * 2.3 + c), (s) => wpHash(Math.floor(s / 0.5), c, 8) < 0.45); g.stroke(); n++; }
    const fb = 0.3 + 0.1 * Math.sin(t * 0.07), fo = (i) => 0.32 + 0.14 * Math.sin(t * 0.05 + l.s[i] * 0.7);   // the foam band at the waterline, breathing
    g.fillStyle = F(fb); wpBand(g, l, a, b, k, X, Y, -0.1, fo); n++;
    g.strokeStyle = F(0.5); g.lineWidth = Math.max(1, 0.035 * sc); wpTrace(g, l, a, b, k, X, Y, fo, (s) => wpHash(Math.floor(s / 0.45), 3, 9) < 0.3); g.stroke(); n++;   // its lace
    g.strokeStyle = F(0.6); g.lineWidth = Math.max(1, 0.05 * sc); wpTrace(g, l, a, b, k, X, Y, () => 0.04); g.stroke(); n++; }   // its bright edge
  const br = 0.3 + 0.15 * Math.sin(t * 0.06); g.strokeStyle = F(br); g.lineWidth = Math.max(1, sc * 0.09);   // round the rocks
  g.beginPath(); let r = 0;
  const RK = WPOLY.rocksShore || (WPOLY.rocksShore = wpShore().filter((E) => E.rocks && !E.bank));
  for (const E of RK) { if (E.b[0] < view.x0 - 1 || E.a[0] > view.x1 + 1 || Math.max(E.a[1], E.b[1]) < view.y0 - 1 || Math.min(E.a[1], E.b[1]) > view.y1 + 1) continue;
    if (wpHash(E.a[0] * 2, E.a[1] * 2, 5) < 0.35) continue; const o = 0.2 + 0.1 * Math.sin(t * 0.04 + E.a[0] * 2.3 + E.a[1] * 1.7);
    g.moveTo(X(E.a[0] + E.n[0] * o), Y(E.a[1] + E.n[1] * o)); g.lineTo(X(E.b[0] + E.n[0] * o), Y(E.b[1] + E.n[1] * o)); r++; }
  if (r) { g.stroke(); n++; } g.lineJoin = 'miter'; return n; }
// Z266 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „The 'still' village pond is drawn as rough, glowing sea water”, D207): a
// small enclosed water — a shape marked still, drawn as a polygon, not a dock, not the sea, at most WPV.calm.max b either way (Z268: 70 — the forest lake too; wieś's staw, the
// zatoka's oxbow; the port's rectangular basins and the dry dock stay port water) — is calm: its own dark, greener surface over the noise, no
// crests nor glints, a darker band along its banks, a few lily pads, and now and then a slow ring spreading where a fish or a drop broke it.
// The sea, the bay, the river and the basins as they were. Drawing only (water_poly.js's shapes read, never changed). WPV.calm.on false: v232.
WPV.calm = { on: true, max: 70, deep: '#1b332d', bank: 'rgba(10,20,14,0.38)', bankW: 0.4, ring: [178, 204, 190], rings: 3, period: 260, pads: 0.5, pad: '#3e5a2a', padHi: '#4f6e34' };
function wpCalm() {   // the calm shapes (a Set of WPOLY's shape objects), once a board
  if (WPOLY.calmSet) return WPOLY.calmSet; const V = WPV.calm, out = new Set();
  if (V.on) for (const S of WPOLY.shapes) if (S.still && S.poly && !S.dock && !S.sea && !S.dry && S.box.x1 - S.box.x0 <= V.max && S.box.y1 - S.box.y0 <= V.max) out.add(S);
  return (WPOLY.calmSet = out); }
function drawPolyCalm(g, at, view, t) {   // drawPolyWater, in the water's clip: each calm shape in view (→ how many drawn)
  const V = WPV.calm, L = wpCalm(); if (!L.size) return 0; let n = 0; const T0 = g.getTransform(), [XW, YW, scD] = at(LEVEL.water);
  for (const S of L) { const B = S.box; if (B.x1 < view.x0 || B.x0 > view.x1 || B.y1 < view.y0 || B.y0 > view.y1) continue; n++; const ring = WPOLY.rings[S.k];
    wpLay(g, at, 0); g.fillStyle = V.deep; wpRings(g, 'calm' + S.k, [ring], false);   // the surface: the whole shape's clip, at the street's level
    g.strokeStyle = V.bank; g.lineWidth = V.bankW; g.lineJoin = 'round'; const p = wpPath('calm' + S.k, [ring]);   // (the banks' shade: inside the clip only)
    if (p) g.stroke(p); else { g.beginPath(); ring.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); }
    g.lineJoin = 'miter'; g.setTransform(T0);
    const inP = (x, y) => wpInPoly(ring, x, y), w = B.x1 - B.x0, h = B.y1 - B.y0;
    for (let k = 0; k < 24; k++) { const u = wpHash(S.k, k, 11); if (u > V.pads) continue;   // lily pads, a level down (the surface)
      const x = B.x0 + w * wpHash(S.k, k, 12), y = B.y0 + h * wpHash(S.k, k, 13), r = 0.06 + 0.05 * wpHash(S.k, k, 14), a0 = wpHash(S.k, k, 15) * 6.283;
      if (!inP(x, y) || !inP(x + 0.5, y) || !inP(x - 0.5, y) || !inP(x, y + 0.5) || !inP(x, y - 0.5)) continue;   // (off the banks)
      g.fillStyle = u < V.pads * 0.4 ? V.padHi : V.pad; g.beginPath(); g.moveTo(XW(x), YW(y)); g.arc(XW(x), YW(y), r * scD, a0 + 0.5, a0 + 6.283); g.closePath(); g.fill(); }
    for (let k = 0; k < V.rings; k++) { const c = t + k * V.period / V.rings, cyc = Math.floor(c / V.period), f = (c % V.period) / V.period;   // a slow ring now and then
      let x = 0, y = 0, ok = false; for (let j = 0; j < 4 && !ok; j++) { x = B.x0 + w * wpHash(S.k * 7 + k, cyc, 20 + j); y = B.y0 + h * wpHash(S.k * 7 + k, cyc, 30 + j); ok = inP(x, y); }
      if (!ok) continue; const a = 0.24 * (1 - f) * (1 - f);
      g.strokeStyle = `rgba(${V.ring.join(',')},${a.toFixed(3)})`; g.lineWidth = Math.max(1, 0.03 * scD); g.beginPath();
      for (const q of [1, 0.55]) { const r = (0.08 + 0.55 * f) * q * scD; g.moveTo(XW(x) + r, YW(y)); g.arc(XW(x), YW(y), r, 0, 6.283); } g.stroke(); } }
  return n; }
function miniPoly(S, x, ppb, win, C = MINICOL) {   // view_minimap.js miniPaint, after its water: the beach's sand, then the shapes' water over it
  x.save(); x.setTransform(ppb, 0, 0, -ppb, win ? -win.x0 * ppb : 0, (win ? win.y1 : S.h) * ppb);   // (Z251 v222 win: miniPaint's window of the board)
  if (CITY.beach) { x.fillStyle = C.sand || '#d9c08a'; x.beginPath(); for (const [px, py] of CITY.beach) x.lineTo(px, py); x.closePath(); x.fill(); }
  x.fillStyle = C.water; wpRings(x, 'water', S.wpoly.rings, false); x.restore(); }
if (typeof document !== 'undefined' && typeof setTimeout === 'function' && MAPCAP.waterShapes && CITY.beach && typeof sandTile === 'function') {   // the sand's tile, a piece a task
  const step = () => { try { if (sandTile() === null) setTimeout(step, 0); } catch (e) { SANDPAT = false; } }; setTimeout(step, 0); }
