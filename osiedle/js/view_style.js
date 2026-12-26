// @furki rank=1620 view
// furki sandbox — Z128 (Michał 2.12: „Zabudowa jest monotonna … domki … spadziste dachy. Bloki miewają różne barwy, a biurowce różne
// elewacje! W [oryginale] stosowano markizy nad szyldami albo pionowe szyldy z napisami”, OWN): the town's buildings drawn with their look —
// a wall's colour by the side it faces, façades on the visible walls (balconies of the blocks, the towers' window grid or glass bands, the
// halls' corrugation), the houses' pitched roofs (two slopes, two gables), shop fronts (a striped awning, a sign with its name — Z139: a board).
// Pure drawing on the frame's projection (render.js proj); the world is not touched.
const STYLE = { win: 18 };   // px per block above which windows are drawn one by one (below: the storey lines only)
function shadeHex(hex, k) {   // a colour darker (k < 1) or lighter (k > 1)
  const n = parseInt(hex.slice(1), 16), f = (c) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
const bil = (Q, u, v) => { const a = [Q[0][0] + (Q[1][0] - Q[0][0]) * u, Q[0][1] + (Q[1][1] - Q[0][1]) * u], b = [Q[3][0] + (Q[2][0] - Q[3][0]) * u, Q[3][1] + (Q[2][1] - Q[3][1]) * u];
  return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };   // Q: base0, base1, top1, top0 on the screen
function styleWall(g, fac, Q, len, H, sc, E) {   // the façade fac on one visible wall face Q (len b long, H storeys high), seen from the eye E
  // Z132: in the original's perspective (model.js PERSP) the storeys grow towards the top — height z sits at (E/(E−z) − 1)/(E/(E−H) − 1) of the way
  // Z139: the grain (brick, panels, metal, glass) comes from view_textures.js; here the structure: storeys, cornices, windows, balconies
  const storeys = Math.max(1, Math.round(H)), big = sc > STYLE.win, sH = persS(E, H), B = {};
  const tz = (v) => (sH - 1 < 1e-6 ? v : (persS(E, Math.max(0, Math.min(1, v)) * H) - 1) / (sH - 1)), at = (u, v) => bil(Q, u, tz(v));
  const add = (col, u0, u1, s, w0, w1) => (B[col] = B[col] || []).push([u0, u1, (s + w0) / storeys, (s + w1) / storeys]);   // a quad in storey s, batched by colour
  const line = (v, col, w) => { const a = at(0, v), b = at(1, v); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  const flush = () => { for (const col in B) { g.fillStyle = col; g.beginPath();
    for (const [u0, u1, v0, v1] of B[col]) { g.moveTo(...at(u0, v0)); g.lineTo(...at(u1, v0)); g.lineTo(...at(u1, v1)); g.lineTo(...at(u0, v1)); } g.fill(); } };   // Z396 (D783): fill closes
  // each quad itself — no closePath (the same pixels; in Chrome's profile 1.3 ms a frame by the funfair's tall façades went to closePath alone)
  if (fac === 'garage') { if (big && len < 1.2) add('rgba(96,90,82,0.85)', 0.12, 0.88, 0, 0, 0.78); flush(); return; }   // Z136: the garage's door on its short sides
  if (fac === 'hall' || fac === 'glass') { for (let s = 1; s < storeys; s++) line(s / storeys, 'rgba(30,36,40,0.35)', Math.max(1, sc * 0.02));
    if (fac === 'hall' && big) { const n = Math.max(1, Math.round(len / 0.9)); for (let k = 0; k < n; k++) add('rgba(150,180,190,0.55)', (k + 0.2) / n, (k + 0.8) / n,
      storeys - 1, 0.62, 0.86); }   // a band of high windows under the eaves
    flush(); return; }
  if (fac === 'barn' || fac === 'church' || fac === 'chalupa') { wiesWall(fac, len, storeys, add, big); flush(); return; }   // Z268 review (below)
  for (let s = 1; s < storeys; s++) line(s / storeys, 'rgba(30,20,14,0.28)', Math.max(1, sc * 0.02));   // storeys
  const brick = fac === 'brick' || fac === 'brickhall';
  if (brick) { for (let s = 1; s <= storeys; s++) add('rgba(236,222,200,0.6)', 0, 1, s - 1, s === storeys ? 0.9 : 0.97, s === storeys ? 1 : 1.03); }   // cornices
  if (!big) { flush(); return; }
  const n = Math.max(1, Math.round(len / (fac === 'house' ? 1.0 : fac === 'grid' ? 0.42 : brick ? 0.55 : 0.6)));
  for (let s = 0; s < storeys; s++) for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, lit = (s * 7 + k * 3) % 6 === 0;
    if (brick) { add('#e6dccb', u - 0.17 / n, u + 0.17 / n, s, 0.2, 0.8); add(lit ? '#f2c98a' : '#2d3a46', u - 0.12 / n, u + 0.12 / n, s, 0.26, 0.75);
      add('rgba(236,222,200,0.85)', u - 0.21 / n, u + 0.21 / n, s, 0.15, 0.2); if (fac === 'brickhall') add('#2d3a46', u - 0.02 / n, u + 0.02 / n, s, 0.26, 0.75); }
    else if (fac === 'grid') add(lit ? 'rgba(255,214,140,0.85)' : 'rgba(40,52,62,0.78)', u - 0.16 / n, u + 0.16 / n, s, 0.18, 0.86);
    else if (fac === 'house') { add(lit ? '#f2c98a' : '#3a3a3c', u - 0.12 / n, u + 0.12 / n, s, 0.3, 0.75);
      add('#4a6a46', u - 0.2 / n, u - 0.13 / n, s, 0.3, 0.75); add('#4a6a46', u + 0.13 / n, u + 0.2 / n, s, 0.3, 0.75); }
    else { add(lit ? 'rgba(255,210,150,0.8)' : 'rgba(46,40,36,0.72)', u - 0.2 / n, u + 0.2 / n, s, 0.3, 0.72);   // large panels: wide windows
      if (k % 2 === 0) { add('rgba(240,228,206,0.8)', u - 0.36 / n, u + 0.36 / n, s, 0.04, 0.11); add('rgba(70,58,48,0.55)', u - 0.36 / n, u + 0.36 / n, s, 0.11, 0.3); } } }
  flush();
}
// Z268 (the review of 18.12: „the barn … rows of town windows along its long side … the church … a long building with rows of windows”, OWN):
// a village's walls — a barn's (or a shed's) boards, its big double door on a long wall, a small hatch under the eaves, no window; a cottage's
// few windows with their shutters over a darker plinth; a church's tall arched windows through its whole height, its door on a short wall
function wiesWall(fac, len, storeys, add, big) {
  const v = (z) => [Math.floor(Math.min(z, storeys - 1e-6)), z - Math.floor(Math.min(z, storeys - 1e-6))], q = (col, u0, u1, z0, z1) => { const [s, w0] = v(z0);
    add(col, u0, u1, s, w0, w0 + z1 - z0); };   // (a quad from height z0 to z1 in storeys, in the storey z0 is in)
  if (fac === 'barn') { if (big) for (let k = 1, n = Math.max(3, Math.round(len / 0.22)); k < n; k++) q('rgba(28,18,10,0.28)', k / n - 0.004, k / n + 0.004, 0, storeys);
    if (len >= 2.6) { const d = Math.min(0.2, 1.1 / len); q('#3b2a1c', 0.5 - d, 0.5 + d, 0, Math.min(storeys, 1.55)); q('rgba(210,190,150,0.5)', 0.497, 0.503, 0, Math.min(storeys, 1.55)); }
    if (storeys > 1) q('#2a2018', 0.46, 0.54, storeys - 0.55, storeys - 0.25); return; }
  if (fac === 'church') { const n = Math.max(1, Math.round(len / 1.6)), top = storeys * 0.86;
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; q('#e9e1cf', u - 0.16 / n, u + 0.16 / n, storeys * 0.22, top); q('#3a4654', u - 0.11 / n, u + 0.11 / n, storeys * 0.26, top - 0.08);
      q('#3a4654', u - 0.06 / n, u + 0.06 / n, top - 0.08, top - 0.01); }   // (its pointed head)
    if (len < 4) q('#4a3022', 0.4, 0.6, 0, Math.min(storeys, 0.8)); return; }
  q('rgba(60,48,36,0.32)', 0, 1, 0, 0.14); if (!big) return;   // a cottage: the plinth, then its windows
  const n = Math.max(1, Math.round(len / 1.7));
  for (let s = 0; s < storeys; s++) for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, lit = (s * 5 + k * 3 + n) % 7 === 0;
    q('#efe8da', u - 0.16 / n, u + 0.16 / n, s + 0.28, s + 0.8); q(lit ? '#f2c98a' : '#34363a', u - 0.12 / n, u + 0.12 / n, s + 0.32, s + 0.76);
    q('#5a6e4a', u - 0.24 / n, u - 0.17 / n, s + 0.3, s + 0.78); q('#5a6e4a', u + 0.17 / n, u + 0.24 / n, s + 0.3, s + 0.78); } }
function styleHouseRoof(g, F, proj, H, sc, E) {   // a pitched roof — gabled (two slopes, two gables) or hipped (four slopes, Z136) — lit by the side each slope faces
  const mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2, C = F.roofCol || '#a3402e', hip = F.roofType === 'hip', ridgeX = hip ? F.x1 - F.x0 >= F.y1 - F.y0
    : F.ridge ? F.ridge === 'x' : F.x1 - F.x0 >= F.y1 - F.y0, Hr = H + (F.roofH ?? (hip ? 0.45 : 0.75)), d = hip ? Math.min(F.x1 - F.x0, F.y1 - F.y0) / 2 : 0;
  const tile = sc && E && typeof texOf === 'function' ? texOf(g, 'tiles', C) : null, gable = F.col ? shadeHex(F.col, 0.82) : '#b8a080';   // Z139: clay tiles
  const r0 = ridgeX ? [F.x0 + d, my] : [mx, F.y0 + d], r1 = ridgeX ? [F.x1 - d, my] : [mx, F.y1 - d], [x0, x1, y0, y1] = [F.x0, F.x1, F.y0, F.y1];
  const faces = ridgeX ? [[[[x0, y0, H], [x1, y0, H], [...r1, Hr], [...r0, Hr]], 1.08, 'x'], [[[x1, y1, H], [x0, y1, H], [...r0, Hr], [...r1, Hr]], 0.78, 'x'],
    [[[x0, y1, H], [x0, y0, H], [...r0, Hr]], hip ? 1.0 : null, 'y'], [[[x1, y0, H], [x1, y1, H], [...r1, Hr]], hip ? 0.86 : null, 'y']]
    : [[[[x0, y1, H], [x0, y0, H], [...r0, Hr], [...r1, Hr]], 1.0, 'y'], [[[x1, y0, H], [x1, y1, H], [...r1, Hr], [...r0, Hr]], 0.85, 'y'],
      [[[x0, y0, H], [x1, y0, H], [...r0, Hr]], hip ? 1.08 : null, 'x'], [[[x1, y1, H], [x0, y1, H], [...r1, Hr]], hip ? 0.78 : null, 'x']];
  const area = (P) => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const shot = faces.map(([pts, k, dir]) => ({ P: pts.map(([x, y, z]) => proj(x, y, z)), k, dir })), sgn = Math.sign(area(shot[0].P)) || 1;
  shot.sort((a, b) => (Math.sign(area(a.P)) === sgn) - (Math.sign(area(b.P)) === sgn));   // the slopes that turn away from the eye first
  for (const { P, k, dir } of shot) { g.beginPath(); for (const p of P) g.lineTo(...p); g.closePath();
    if (k == null) { g.fillStyle = gable; g.fill(); continue; }
    if (!tile) { g.fillStyle = shadeHex(C, k); g.fill(); continue; } const zm = H + (Hr - H) / 2, m = sc * persS(E, zm) / TEXPX, o = proj(0, 0, zm);
    tile.setTransform(new DOMMatrix(dir === 'x' ? [m, 0, 0, m, o[0], o[1]] : [0, m, -m, 0, o[0], o[1]])); g.fillStyle = tile; g.fill();
    g.fillStyle = k < 1 ? `rgba(30,16,10,${(1 - k).toFixed(2)})` : `rgba(255,236,210,${(k - 1).toFixed(2)})`; g.fill(); }
  g.strokeStyle = 'rgba(40,24,16,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...proj(...r0, Hr)); g.lineTo(...proj(...r1, Hr)); g.stroke();
  if (F.chimney != null) { const c = F.chimney, cx = ridgeX ? x0 + (x1 - x0) * c : mx + 0.14, cy = ridgeX ? my + 0.14 : y0 + (y1 - y0) * c, w = 0.09, zt = Hr + 0.3;   // Z136
    const B = [[cx - w, cy - w], [cx + w, cy - w], [cx + w, cy + w], [cx - w, cy + w]], T = B.map(([x, y]) => proj(x, y, zt)), L = B.map(([x, y]) => proj(x, y, H + 0.2));
    g.fillStyle = '#7e4432'; for (let i = 0; i < 4; i++) { g.beginPath(); for (const p of [L[i], L[(i + 1) % 4], T[(i + 1) % 4], T[i]]) g.lineTo(...p); g.closePath(); g.fill(); }
    g.fillStyle = '#3a2a24'; g.beginPath(); for (const p of T) g.lineTo(...p); g.closePath(); g.fill(); }
}
// Z261 (17.12, own — a newcomer's play: „the walker vanishes under shop awnings, only his ring shows”): an awning with a walker or a pedestrian
// under it (its 0.42 b out from the wall and pad round it) is drawn see-through at a — as a block that hides you (Z118). on: false — v228's.
const AWNSEE = { on: true, a: 0.4, pad: 0.2 };
function awnOver(hz, e, out, a0, a1) {   // anyone on foot under this awning (the walkers, the pedestrians alive)
  const d0 = Math.min(e, e + out * 0.42) - AWNSEE.pad, d1 = Math.max(e, e + out * 0.42) + AWNSEE.pad, t0 = a0 - AWNSEE.pad, t1 = a1 + AWNSEE.pad;
  const inn = (x, y) => { const t = hz ? x : y, d = hz ? y : x; return t > t0 && t < t1 && d > d0 && d < d1; };
  if (typeof W !== 'object' || !W) return false; if ((W.players || []).some((Q) => Q.foot && inn(Q.foot.x, Q.foot.y))) return true;
  return (W.peds || []).some((p) => p.mode !== 'dead' && inn(p.x, p.y)); }
function styleFront(g, F, proj, sc, board = true) {   // a shop front on the street side: a striped awning over the ground floor, a board with the shop's name
  const fr = F.front, sd = fr.side, out = sd === 'S' || sd === 'W' ? -1 : 1, hz = sd === 'S' || sd === 'N', e = sd === 'S' ? F.y0 : sd === 'N' ? F.y1 : sd === 'W' ? F.x0 : F.x1;
  const a0 = (hz ? F.x0 : F.y0) + 0.25, a1 = Math.min((hz ? F.x1 : F.y1) - 0.25, a0 + 4),
    P = (t, d, z) => proj(hz ? t : e + out * d, hz ? e + out * d : t, z), n = Math.max(2, Math.round((a1 - a0) / 0.3));   // (one shop: 4 b of a long block)
  const ga = g.globalAlpha, seen = AWNSEE.on && awnOver(hz, e, out, a0, a1); if (seen) g.globalAlpha = ga * AWNSEE.a;   // Z261: someone under it — see-through
  for (let k = 0; k < n; k++) { const t0 = a0 + (a1 - a0) * k / n, t1 = a0 + (a1 - a0) * (k + 1) / n;   // the awning: stripes
    g.fillStyle = fr.aw[k % 2]; g.beginPath(); for (const p of [P(t0, 0, 0.8), P(t1, 0, 0.8), P(t1, 0.42, 0.58), P(t0, 0.42, 0.58)]) g.lineTo(...p); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(30,20,14,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...P(a0, 0.42, 0.58)); g.lineTo(...P(a1, 0.42, 0.58)); g.stroke();
  g.globalAlpha = ga;
  // Z139 (Michał 4.12: „Szyldy mają nieczytelne litery”): a board over the door, its name always upright on the screen, large on dark
  if (sc < 12 || !board) return; const [bx, by] = P((a0 + a1) / 2, 0.62, 1.12); signBoard(g, bx, by, fr.name, sc, fr.aw[0]);   // Z161: none seen from behind
}
function signBoard(g, bx, by, name, sc, edge) {   // Z139: a name upright on the screen, large, light on a dark board edged in the place's colour
  const fs = Math.round(Math.max(11, Math.min(34, sc * 0.3))); g.font = `800 ${fs}px Inter, sans-serif`; const pw = g.measureText(name).width + fs * 0.9, ph = fs * 1.4;
  g.fillStyle = 'rgba(24,18,14,0.94)'; g.fillRect(bx - pw / 2, by - ph / 2, pw, ph); g.strokeStyle = edge; g.lineWidth = Math.max(2, fs * 0.12);
  g.strokeRect(bx - pw / 2, by - ph / 2, pw, ph); g.fillStyle = '#ffe9b8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, bx, by + fs * 0.04);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
// Z117 slice 10 (OWN): the works (world_city.js cityWorks) — a silo of the cement works is a concrete cylinder under a low cone (its box in
// FIXED is its footprint), the yards' fence a row of grey concrete panels, a hall's own board (CEMENTOWNIA) on its roof's edge over the yard
const WORKSLOOK = { n: 18, cone: 0.45, fence: ['#8f8a80', '#b6b0a5'], joint: 'rgba(52,46,40,0.45)', panel: 1.0, sign: '#d8962e' };
function drawSilo(R, F) {
  const { proj, ex, ey, sc } = R, cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, r = (F.x1 - F.x0) / 2, H = F.h || 4, n = WORKSLOOK.n, col = F.col || '#bdb7ab';
  const at = (k, z) => { const a = k * 2 * Math.PI / n; return proj(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z); }, top = proj(cx, cy, H + WORKSLOOK.cone);
  const poly = (pts) => { g.beginPath(); for (const p of pts) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
  for (let k = 0; k < n; k++) { const a = (k + 0.5) * 2 * Math.PI / n, nx = Math.cos(a), ny = Math.sin(a);   // the side turned to the eye, lit from the north-west
    if (nx * (cx + nx * r - ex) + ny * (cy + ny * r - ey) >= 0) continue; g.fillStyle = shadeHex(col, 0.72 + 0.3 * (ny * 0.6 - nx * 0.8 + 1) / 2);
    poly([at(k, 0), at(k + 1, 0), at(k + 1, H), at(k, H)]); g.strokeStyle = WORKSLOOK.joint; g.lineWidth = Math.max(1, sc * 0.015);
    for (const z of [H * 0.34, H * 0.67]) { const p = at(k, z), q = at(k + 1, z); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } }
  const far = (k) => -Math.hypot(cx + Math.cos((k + 0.5) * 2 * Math.PI / n) * r - ex, cy + Math.sin((k + 0.5) * 2 * Math.PI / n) * r - ey);
  for (const k of [...Array(n).keys()].sort((a, b) => far(a) - far(b))) { const a = (k + 0.5) * 2 * Math.PI / n;   // the cone, far facets first
    g.fillStyle = shadeHex(col, 0.85 + 0.25 * (Math.sin(a) * 0.6 - Math.cos(a) * 0.8 + 1) / 2); poly([at(k, H), at(k + 1, H), top]); }
}
function worksFence(R, F, prism) {   // the concrete panels: a low wall, a joint every 1 b on the side towards the eye
  prism(F, 0, F.h, WORKSLOOK.fence[0], WORKSLOOK.fence[1]); const hz = F.x1 - F.x0 >= F.y1 - F.y0, e = hz ? (R.ey < F.y0 ? F.y0 : F.y1) : (R.ex < F.x0 ? F.x0 : F.x1);
  g.strokeStyle = WORKSLOOK.joint; g.lineWidth = Math.max(1, R.sc * 0.015); const a0 = hz ? F.x0 : F.y0, a1 = hz ? F.x1 : F.y1;
  for (let t = a0 + WORKSLOOK.panel; t < a1 - 0.1; t += WORKSLOOK.panel) { const p = R.proj(hz ? t : e, hz ? e : t, 0), q = R.proj(hz ? t : e, hz ? e : t, F.h);
    g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } }
function worksSign(R, F) { const [px, py] = R.proj((F.x0 + F.x1) / 2, F.y0 + 0.35, F.h || 1); signBoard(g, px, py, F.sign, R.sc, WORKSLOOK.sign); }
