// @furki rank=1914 view
// furki — Z519 part 2 drawn (dachrzeczy.js; v281q, D2713–D2715; view only: reads W, writes nothing of it).
//   drawDachRzeczy — view_build.js, each flat roof as it is drawn (so a taller block in front still hides it): its stacks (brick, a dark mouth),
//     its AC units (a metal box, the fan turning in its round grille; a blowing one sends streaks of air off its side — „wiejące”), the old cans
//     (standing or lying, faded and rusty), a striped beach chair on its wooden frame (its shadow on the roof).
//   layer_3452_dachrzDym — the stacks' smoke and the breathing units' steam: decor.js's emitter rows dym_komin and para_wywiew, drawn by
//     view_decor.js decEmit (the nearest within DACHRZV.cap) — a stack always smokes, half the units breathe out steam („zionące”).
//   layer_7022_dachrzDymNoc — at night the smoke's light tops over the dark picture, as layer_7020_decoSmokeNight.
const DACHRZV = { cap: 14, puszki: [['#9a3a28', '#c9c3b6'], ['#4f6b3a', '#d8d2c2'], ['#a8a69e', '#6e6c66'], ['#b8902e', '#6b4a2a'], ['#6b4a2a', '#9a3a28']],
  pasy: [['#c8402e', '#efe8d8'], ['#2f5fa8', '#efe8d8'], ['#e0b030', '#3f7a48'], ['#d46a2a', '#f2e6c8']], rama: '#6a4a2c', powiew: 5, smuga: 0.3 };
function dachRzBox(R, proj, x, y, rx, ry, z0, z1, side, side2, top) {   // a box on the roof: the walls facing the eye (S and N a shade apart from E and W), then its top
  const c = [[x - rx, y - ry], [x + rx, y - ry], [x + rx, y + ry], [x - rx, y + ry]], B = c.map(([a, b]) => proj(a, b, z0)), T = c.map(([a, b]) => proj(a, b, z1));
  const ex = R.ex ?? x, ey = R.ey ?? y, see = [ey < y - ry, ex > x + rx, ey > y + ry, ex < x - rx];
  for (let e = 0; e < 4; e++) { if (!see[e]) continue; const j = (e + 1) % 4; g.fillStyle = e % 2 ? side2 : side; g.beginPath(); g.moveTo(...B[e]); g.lineTo(...B[j]); g.lineTo(...T[j]);
    g.lineTo(...T[e]); g.closePath(); g.fill(); }
  g.fillStyle = top; g.beginPath(); T.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); return T; }
function drawDachRzeczy(R, F, H, proj, sc) {   // view_build.js, after the roof's own items and the dishes
  if (typeof DACHRZ !== 'object' || !DACHRZ.on || !W) return; const L = dachRzOf(W, F); if (!L) return;
  const t = (W.cycle || 0) + (R.alpha || 0), E = R.E ?? PERSP.E;
  for (const q of L) { const z = H, k = sc * persS(E, z);
    if (q.k === 'komin') { const T = dachRzBox(R, proj, q.x, q.y, q.rx, q.ry, z, z + q.dh, '#8a4632', '#74392a', '#9c5a44');
      const [cx, cy] = proj(q.x, q.y, z + q.dh), m = Math.max(1.5, q.rx * 0.6 * k); g.fillStyle = '#1c1410'; g.fillRect(cx - m, cy - m, 2 * m, 2 * m);   // (its mouth, sooty)
      g.strokeStyle = 'rgba(30,16,10,0.55)'; g.lineWidth = 1; g.beginPath(); T.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); continue; }
    if (q.k === 'hvac') { dachRzBox(R, proj, q.x, q.y, q.rx, q.ry, z, z + q.dh, '#8f8d84', '#7b7970', '#b4b2a8');
      const [cx, cy] = proj(q.x, q.y, z + q.dh), fr = Math.max(2, Math.min(q.rx, q.ry) * 0.78 * k);
      g.fillStyle = '#2c2a26'; g.beginPath(); g.arc(cx, cy, fr, 0, 6.283); g.fill(); g.strokeStyle = '#d6d3c8'; g.lineWidth = Math.max(1, fr * 0.12); g.stroke();
      const a0 = t * (q.zion ? 0.35 : 0.7) + q.ph * 6.283; g.strokeStyle = '#9d9a90'; g.lineWidth = Math.max(1, fr * 0.28); g.lineCap = 'round';   // (the fan's three blades, turning)
      g.beginPath(); for (let b = 0; b < 3; b++) { const a = a0 + b * 2.094; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * fr * 0.8, cy + Math.sin(a) * fr * 0.8); } g.stroke(); g.lineCap = 'butt';
      if (!q.zion) dachRzPowiew(proj, q, z, k, t);
      continue; }
    if (q.k === 'puszki') { dachRzPuszki(proj, q, z, k); continue; }
    if (q.k === 'lezak') dachRzLezak(proj, q, z, k); } }
function dachRzPowiew(proj, q, z, k, t) {   // a blowing unit: streaks of air off its side along q.a, each running out and fading
  const ux = Math.sin(q.a), uy = Math.cos(q.a), sx = q.x + ux * (Math.abs(ux) * q.rx + Math.abs(uy) * q.ry), sy = q.y + uy * (Math.abs(ux) * q.rx + Math.abs(uy) * q.ry), n = DACHRZV.powiew;
  g.lineWidth = Math.max(1.2, 0.024 * k); g.lineCap = 'round';
  for (let j = 0; j < n; j++) { const ph = (t * 0.045 + j / n + q.ph) % 1, w = (j / (n - 1) - 0.5) * 0.36, d0 = ph * 0.55, d1 = d0 + DACHRZV.smuga * (1 - ph * 0.5);
    const ox = -uy * w, oy = ux * w, zz = z + q.dh * 0.55 + Math.sin((t + j * 7) * 0.4) * 0.015, [ax, ay] = proj(sx + ox + ux * d0, sy + oy + uy * d0, zz), [bx, by] = proj(sx + ox + ux * d1, sy + oy + uy * d1, zz);
    g.strokeStyle = `rgba(236,242,244,${(0.75 * (1 - ph) * Math.min(1, ph * 6)).toFixed(3)})`; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  g.lineCap = 'butt'; }
function dachRzPuszki(proj, q, z, k) {   // 1–3 old cans: standing (a rim seen from above) or lying (a short body), each faded or rusty
  for (let j = 0; j < q.n; j++) { const v = (q.v >>> (j * 5)) & 31, C = DACHRZV.puszki[v % DACHRZV.puszki.length], a = q.a + j * 2.1, x = q.x + Math.sin(a) * 0.055 * j, y = q.y + Math.cos(a) * 0.055 * j;
    const [px, py] = proj(x, y, z + 0.005), r = Math.max(1.3, 0.028 * k);
    if (v & 1) { const b = a + v; g.save(); g.translate(px, py); g.rotate(b); g.fillStyle = C[0]; g.fillRect(-r * 1.6, -r * 0.8, r * 3.2, r * 1.6); g.fillStyle = C[1];   // (lying)
      g.fillRect(r * 1.2, -r * 0.8, r * 0.45, r * 1.6); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-r * 1.6, r * 0.35, r * 3.2, r * 0.45); g.restore(); continue; }
    const [tx, ty] = proj(x, y, z + 0.055); g.fillStyle = C[0]; g.fillRect(tx - r, ty, 2 * r, Math.max(1, py - ty));
    g.fillStyle = C[1]; g.beginPath(); g.arc(tx, ty, r, 0, 6.283); g.fill(); g.fillStyle = 'rgba(40,30,24,0.55)'; g.beginPath(); g.arc(tx + r * 0.25, ty, r * 0.35, 0, 6.283); g.fill(); } }
function dachRzLezak(proj, q, z, k) {   // a striped beach chair: its wooden frame on the roof, the canvas sagging from the back rail to the front one
  const a = q.a, ux = Math.sin(a), uy = Math.cos(a), vx = uy, vy = -ux, w = q.rx, l = q.ry, P = (u, s, h) => proj(q.x + ux * u + vx * s, q.y + uy * u + vy * s, z + h);
  const sh = [P(-l, -w, 0), P(l, -w, 0), P(l + 0.06, w, 0), P(-l + 0.06, w, 0)]; g.fillStyle = 'rgba(20,14,8,0.25)'; g.beginPath(); sh.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.closePath(); g.fill();
  g.strokeStyle = DACHRZV.rama; g.lineWidth = Math.max(1, 0.02 * k); g.beginPath();
  for (const s of [-w, w]) { g.moveTo(...P(-l, s, 0)); g.lineTo(...P(l * 0.7, s, 0.26)); g.moveTo(...P(l, s, 0)); g.lineTo(...P(-l * 0.2, s, 0.12)); } g.stroke();
  const C = DACHRZV.pasy[q.v % DACHRZV.pasy.length], n = 6, hu = (u) => 0.08 + 0.18 * Math.max(0, (u + l * 0.2) / (l * 0.9));   // (the canvas: low at the seat, up to the back rail)
  for (let j = 0; j < n; j++) { const s0 = -w * 0.9 + (1.8 * w * j) / n, s1 = -w * 0.9 + (1.8 * w * (j + 1)) / n, u0 = -l * 0.45, u1 = l * 0.7;
    g.fillStyle = C[j % 2]; g.beginPath(); g.moveTo(...P(u0, s0, hu(u0))); g.lineTo(...P(u1, s0, hu(u1))); g.lineTo(...P(u1, s1, hu(u1))); g.lineTo(...P(u0, s1, hu(u0))); g.closePath(); g.fill(); }
  g.strokeStyle = DACHRZV.rama; g.beginPath(); g.moveTo(...P(l * 0.7, -w, 0.26)); g.lineTo(...P(l * 0.7, w, 0.26)); g.stroke(); }
let DACHRZEM = null;   // the emitters of this seed's things: [{ k: 'dym_komin' | 'para_wywiew', x, y, z, ph }]
function dachRzEmit() { const C = dachRzeczy(W); if (DACHRZEM && DACHRZEM.c === C) return DACHRZEM.L;
  const L = C.all.filter((q) => q.k === 'komin' || (q.k === 'hvac' && q.zion)).map((q) => ({ k: q.k === 'komin' ? 'dym_komin' : 'para_wywiew', x: q.x, y: q.y, z: q.z + q.dh, ph: q.ph }));
  DACHRZEM = { c: C, L }; return L; }
const dachRzDymOn = () => typeof DACHRZ === 'object' && DACHRZ.on && !!W && typeof decEmit === 'function' && typeof PROP === 'object' && !!PROP.dym_komin && !!PROP.para_wywiew;
function layer_3452_dachrzDym(R) { if (dachRzDymOn()) decEmit(R, decNearest(R, dachRzEmit(), 2.5, DACHRZV.cap), R.alpha); }   // after the buildings, with Z306's smoke
function layer_7022_dachrzDymNoc(R) {   // at night the stacks' smoke lit faintly (its light tops only), as view_decor.js layer_7020
  if (dachRzDymOn() && decNight(R) > 0 && R.L && R.L.lit && !R.L.flat) decEmit(R, decNearest(R, dachRzEmit(), 2.5, DACHRZV.cap).filter((q) => q.k === 'dym_komin'), R.alpha, true); }
