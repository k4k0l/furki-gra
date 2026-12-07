// furki — Z190 / Z188 / Z195 (Michał 5.12), the map's revision, slice 2 — drawing only (coast.js, beach.js). „Proceduralny piasek + fale (pole
// odległości od brzegu)”: the sand is one tile worked out once (a 256-px tile of grain, specks and wind ripples from h32 noise, built a piece a
// task after the page loads — no per-pixel work per frame) and laid as a pattern; the waves come from the distance to the shore, which on this
// beach is the plain x − 267 — crests rolling in over the shallows, foaming as they run up, the swash's thin edge, a darker band of wet sand, the
// shallows turquoise towards the open sea; a handful of strokes a frame. Also: the boardwalk's planks, towels and picnic blankets (red-white
// check, blue, stripes, green), the pier's and the jetties' teak decks over the water with their piles and shadows, the breakwater's stones,
// palms (view_build.js), umbrellas (view_actors.js), people lying on towels, wading, fishing from the pier (drawPed), the dust behind a car on
// the sand (render.js, after the actors), the sea round the island on past the world's edge (view_city.js drawCityWater: COASTOUT).
const COASTV = { tile: 256, px: 64, sand: [228, 206, 158], wetA: 0.32, shallow: [64, 168, 172], crests: 3, speed: 0.0045, step: 0.25, dust: 34, puff: 2,
  pats: { check: ['#d8433a', '#f4efe4'], blue: ['#2f6fb8', '#eef2f4'], stripes: ['#f2c14a', '#3a8fb0'], green: ['#3a8a5a', '#e6e8d4'] }, teak: '#a0703f', pier: '#9c7b57' };
const COASTOUT = CITYCOAST ? [{ x0: -60, x1: 0, y0: -60, y1: CITY.H + 60, out: true }, { x0: CITY.W, x1: CITY.W + 60, y0: -60, y1: CITY.H + 60, out: true },
  { x0: 0, x1: CITY.W, y0: -60, y1: 0, out: true }, { x0: 0, x1: CITY.W, y0: CITY.H, y1: CITY.H + 60, out: true }] : [];
let SANDPAT = null, SANDB = null; const DUST = { last: -1, puffs: [] };
function sandTile() {   // the sand's tile (4 b a side): grain, darker and lighter specks, wind ripples — all tileable; built a quarter of its rows a call
  // (each a short task after the page loads), null till then (the sand flat), false without a page
  if (SANDPAT !== null || typeof document === 'undefined' || typeof g !== 'object' || !g || !g.createPattern) return SANDPAT === null ? false : SANDPAT;
  const N = COASTV.tile, Q = 16;
  if (!SANDB) { const cv2 = document.createElement('canvas'); cv2.width = N; cv2.height = N; const x = cv2.getContext('2d'), G = new Float32Array(Q * Q);
    for (let i = 0; i < Q * Q; i++) G[i] = u01(h32(RND.SURF, 5, i));   // value noise, 16 cells a side
    SANDB = { cv2, x, im: x.createImageData(N, N), G, y: 0 }; return null; }
  const { G, im } = SANDB, d = im.data, [r0, g0, b0] = COASTV.sand;
  const vn = (px, py) => { const u = px / N * Q, v = py / N * Q, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, i1 = (i + 1) % Q, j1 = (j + 1) % Q;
    const su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv), a = G[j * Q + i] + (G[j * Q + i1] - G[j * Q + i]) * su;
    return a + (G[j1 * Q + i] + (G[j1 * Q + i1] - G[j1 * Q + i]) * su - a) * sv; };
  for (let py = SANDB.y; py < Math.min(N, SANDB.y + N / 4); py++) for (let px = 0; px < N; px++) { const n = vn(px, py), q = h32(RND.SURF, px, py), s = u01(q);
    const rip = Math.sin((py / N) * Math.PI * 2 * 9 + n * 5.5) * 5, k = (n - 0.5) * 18 + rip + (s < 0.04 ? -26 : s > 0.985 ? 22 : (u01(q >>> 7) - 0.5) * 10), i = 4 * (py * N + px);
    d[i] = r0 + k; d[i + 1] = g0 + k * 0.95; d[i + 2] = b0 + k * 0.8; d[i + 3] = 255; }
  SANDB.y += N / 4; if (SANDB.y < N) return null;
  SANDB.x.putImageData(im, 0, 0); SANDPAT = g.createPattern(SANDB.cv2, 'repeat'); SANDB = null; return SANDPAT; }
if (typeof document !== 'undefined' && typeof setTimeout === 'function' && CITYBEACH) {   // after the page loads, a piece a task (as view_perlin.js's water)
  const sandStep = () => { try { if (sandTile() === null) setTimeout(sandStep, 0); } catch (e) { SANDPAT = false; } }; setTimeout(sandStep, 0); }
function drawCoast(R) {   // view_ground.js, before the water: the beach (sand, wet sand, the shallows and their crests, the boardwalk, towels, blankets), the breakwater
  if (!CITYCOAST) return; const { proj, sc, vis, rect, anchor, X, Y, vy0, vy1 } = R, B = CITYBEACH, C = CITYCOAST;
  for (const Q of wallParts()) { if (!vis(Q)) continue; g.fillStyle = '#8f8778'; rect(Q); g.strokeStyle = 'rgba(40,36,30,0.55)'; g.lineWidth = Math.max(1, sc * 0.02);   // the
    for (const [y, o] of stoneRows(Math.max(Q.y0, vy0), Math.min(Q.y1, vy1))) for (let x = Q.x0 - o; x < Q.x1; x += 0.75) {   // breakwater's blocks,
      const a = Math.max(x, Q.x0), b = Math.min(x + 0.75, Q.x1), c = Math.max(y, Q.y0), d = Math.min(y + COAST.stone, Q.y1);   // in courses fixed to the world
      if (b > a && d > c) g.strokeRect(X(a), Y(d), (b - a) * sc, (d - c) * sc); } }   // (Z224: they slid with the view)
  if (!B || !vis(B)) return; const ya = Math.max(B.y0, vy0), yb = Math.min(B.y1, vy1); if (ya >= yb) return;
  const S = sandTile(); g.fillStyle = S ? anchor(S, COASTV.px) : '#e2cd98'; rect({ x0: B.walk, x1: B.x1, y0: ya, y1: yb });   // the sand
  const wg = g.createLinearGradient(X(B.wet - 0.9), 0, X(B.x1), 0); wg.addColorStop(0, 'rgba(110,84,50,0)'); wg.addColorStop(0.35, `rgba(110,84,50,${COASTV.wetA})`);
  wg.addColorStop(1, `rgba(90,70,44,${COASTV.wetA + 0.1})`); g.fillStyle = wg; rect({ x0: B.wet - 0.9, x1: B.x1, y0: ya, y1: yb });   // wet sand, darker to the water
  const [sr, sg, sb] = COASTV.shallow, t = (W.cycle || 0) + (R.alpha ?? 1), sh = g.createLinearGradient(X(B.wet + 0.3), 0, X(B.x1), 0);
  sh.addColorStop(0, `rgba(${sr},${sg},${sb},0)`); sh.addColorStop(0.5, `rgba(${sr},${sg},${sb},0.4)`); sh.addColorStop(1, `rgba(${sr - 30},${sg - 40},${sb - 30},0.72)`);
  g.fillStyle = sh; rect({ x0: B.wet + 0.3, x1: B.x1, y0: ya, y1: yb });   // the shallows
  g.lineCap = 'round'; const run = B.x1 - B.wet - 0.2;   // crests rolling in: from the shore up the shallows, foaming more as they near the sand, gone at the swash
  for (let k = 0; k < COASTV.crests; k++) { const ph = (t * COASTV.speed + k / COASTV.crests) % 1, xc = B.x1 + 0.2 - ph * run, a = Math.sin(Math.PI * ph) * (0.35 + 0.5 * ph);
    g.strokeStyle = `rgba(246,250,248,${a.toFixed(3)})`; g.lineWidth = Math.max(1.2, sc * (0.03 + 0.06 * ph)); g.beginPath();
    for (let y = Math.floor(ya / COASTV.step) * COASTV.step; y <= yb + COASTV.step; y += COASTV.step) {
      const w = 0.16 * Math.sin(y * 1.31 + k * 2.1 + t * 0.011) + 0.09 * Math.sin(y * 3.7 + k) + 0.25 * ph * Math.sin(y * 0.53 + k * 4.2);
      const px = X(Math.min(B.x1, xc + w)), py = Y(y); if (y === Math.floor(ya / COASTV.step) * COASTV.step) g.moveTo(px, py); else g.lineTo(px, py); }
    g.stroke(); }
  g.strokeStyle = 'rgba(250,252,250,0.5)'; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath();   // the swash's thin edge, breathing in and out
  for (let y = Math.floor(ya / COASTV.step) * COASTV.step, f = true; y <= yb + COASTV.step; y += COASTV.step, f = false) {
    const px = X(B.wet + 0.45 + 0.18 * Math.sin(t * 0.03 + y * 0.9) + 0.06 * Math.sin(y * 5.1)), py = Y(y); if (f) g.moveTo(px, py); else g.lineTo(px, py); }
  g.stroke(); g.lineCap = 'butt';
  const lot = CITYCT && CITYCT.beach && CITYCT.beach.lot, bx0 = lot ? Math.min(lot.x0, B.x0 + 0.6) : B.x0 + 0.6;   // the boardwalk: planks across it
  g.fillStyle = '#b08a5e'; rect({ x0: bx0, x1: B.walk, y0: ya, y1: yb }); g.strokeStyle = 'rgba(70,46,26,0.45)'; g.lineWidth = Math.max(1, sc * 0.015); g.beginPath();
  for (let y = Math.ceil(ya / 0.3) * 0.3; y < yb; y += 0.3) { g.moveTo(X(bx0), Y(y)); g.lineTo(X(B.walk), Y(y)); } g.stroke();
  g.fillStyle = 'rgba(70,46,26,0.6)'; rect({ x0: B.walk - 0.08, x1: B.walk, y0: ya, y1: yb });
  const P = B.pier, ph = P.w / 2; if (P.y + ph > ya && P.y - ph < yb) { g.fillStyle = COASTV.pier; rect({ x0: B.walk, x1: COAST.root, y0: P.y - ph, y1: P.y + ph });   // the pier's
    g.strokeStyle = 'rgba(60,40,22,0.5)'; g.beginPath(); for (let x = B.walk; x < COAST.root; x += 0.3) { g.moveTo(X(x), Y(P.y - ph)); g.lineTo(X(x), Y(P.y + ph)); } g.stroke(); }   // walk
  const T = CITYCT && CITYCT.beach; if (!T) return;
  for (const q of T.blankets) { const s = q.s / 2; if (q.y + s < ya || q.y - s > yb) continue; const [c0, c1] = COASTV.pats[q.pat] || COASTV.pats.check;   // picnic blankets
    g.fillStyle = 'rgba(60,44,24,0.25)'; rect({ x0: q.x - s + 0.05, x1: q.x + s + 0.05, y0: q.y - s - 0.05, y1: q.y + s - 0.05 });
    g.fillStyle = c1; rect({ x0: q.x - s, x1: q.x + s, y0: q.y - s, y1: q.y + s });
    g.fillStyle = c0; const n = 5, e = q.s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const on = q.pat === 'check' || q.pat === 'blue' ? (i + j) % 2 === 0 : q.pat === 'stripes' ? i % 2 === 0 : (i % 2 === 0 || j % 2 === 0);
      if (on) { g.globalAlpha = q.pat === 'green' && (i % 2) !== (j % 2) ? 0.6 : 1; rect({ x0: q.x - s + i * e, x1: q.x - s + (i + 1) * e, y0: q.y - s + j * e, y1: q.y - s + (j + 1) * e }); } }
    g.globalAlpha = 1; }
  for (const q of T.towels) { const a = COAST.towel[1] / 2, b = COAST.towel[0] / 2; if (q.y + b < ya || q.y - b > yb) continue;   // towels (along x: lying feet to the sea)
    g.fillStyle = q.col; rect({ x0: q.x - a, x1: q.x + a, y0: q.y - b, y1: q.y + b }); g.fillStyle = 'rgba(255,255,255,0.75)';
    rect({ x0: q.x - a + 0.12, x1: q.x - a + 0.2, y0: q.y - b, y1: q.y + b }); rect({ x0: q.x + a - 0.2, x1: q.x + a - 0.12, y0: q.y - b, y1: q.y + b }); }
}
function drawCoastDecks(g, W, at, proj, cx, cy, sc, vis) {   // view_city.js drawCityWater, before the ladders: the beach's shore face, the pier's and jetties' decks
  if (!CITYCOAST && !BAY) return; const D = LEVEL.water, [XS, YS, scD] = at(D), [X, Y] = at(0), B = CITYBEACH, t = W.cycle || 0;
  if (B && cx > B.x1 && vis({ x0: B.x1 - 1, x1: B.x1 + 1, y0: B.y0, y1: B.y1 })) {   // the shore seen from the sea: the shallows going down into the deep
    const quad = (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.fill(); };
    const gr = g.createLinearGradient(...proj(B.x1, B.y0, 0), ...proj(B.x1, B.y0, D)); gr.addColorStop(0, 'rgba(72,160,160,0.9)'); gr.addColorStop(1, 'rgba(40,104,112,0.55)'); g.fillStyle = gr;
    quad([[B.x1, B.y0, 0], [B.x1, B.y1, 0], [B.x1, B.y1, D], [B.x1, B.y0, D]]); }
  if (B && vis({ x0: B.x1, x1: B.x1 + 2, y0: B.y0, y1: B.y1 })) { const [XW, YW] = at(D);   // the swell lifting by the shore, on the sea's level
    g.strokeStyle = 'rgba(225,240,240,0.28)'; g.lineWidth = Math.max(1, sc * 0.03);
    for (let k = 0; k < 2; k++) { const xs = B.x1 + 0.5 + ((t * 0.006 + k * 0.5) % 1) * 1.6; g.beginPath();
      for (let y = B.y0; y <= B.y1; y += 0.5) { const px = XW(xs + 0.12 * Math.sin(y * 1.1 + k * 3)), py = YW(y); if (y === B.y0) g.moveTo(px, py); else g.lineTo(px, py); } g.stroke(); } }
  for (const Q of CITYW.decks) { if (Q.kind !== 'pier' || !vis(Q)) continue; const jet = !!Q.jetty;
    g.fillStyle = 'rgba(6,12,14,0.45)'; g.fillRect(XS(Q.x0 + 0.2), YS(Q.y1 - 0.2), (Q.x1 - Q.x0) * scD, (Q.y1 - Q.y0) * scD);   // its shadow on the water
    g.strokeStyle = '#4a3a2a'; g.lineWidth = Math.max(1.5, sc * 0.06); g.beginPath();   // the piles down to the water
    for (let x = Q.x0 + 0.4; x < Q.x1; x += jet ? 2.2 : 1.8) for (const y of [Q.y0 + 0.1, Q.y1 - 0.1]) { if (!wetRaw(x, y)) continue;
      g.moveTo(...proj(x, y, 0)); g.lineTo(...proj(x, y, D)); }
    g.stroke(); g.fillStyle = jet ? COASTV.teak : COASTV.pier; g.fillRect(X(Q.x0), Y(Q.y1), (Q.x1 - Q.x0) * sc, (Q.y1 - Q.y0) * sc);
    g.strokeStyle = jet ? 'rgba(60,34,16,0.5)' : 'rgba(60,40,22,0.45)'; g.lineWidth = Math.max(1, sc * 0.015); g.beginPath();   // planks across its length
    if (Q.x1 - Q.x0 >= Q.y1 - Q.y0) for (let x = Q.x0 + 0.25; x < Q.x1; x += 0.25) { g.moveTo(X(x), Y(Q.y0)); g.lineTo(X(x), Y(Q.y1)); }
    else for (let y = Q.y0 + 0.25; y < Q.y1; y += 0.25) { g.moveTo(X(Q.x0), Y(y)); g.lineTo(X(Q.x1), Y(y)); }
    g.stroke(); if (jet) { g.fillStyle = '#d9d2c2'; for (let x = Q.x0 + 1.2; x < Q.x1; x += 2.1) for (const y of [Q.y0 + 0.08, Q.y1 - 0.08]) {   // cleats
      g.beginPath(); g.arc(X(x), Y(y), Math.max(1, 0.05 * sc), 0, Math.PI * 2); g.fill(); } } }
}
function drawPalm(g, F, proj, sc) {   // view_build.js, a tree with F.palm: a leaning trunk 2 storeys up, a crown of fronds, coconuts
  const H = 1.7 + 0.25 * F.palm, lean = 0.25 * (F.palm - 2), top = proj(F.cx + lean, F.cy + 0.1, H), foot = proj(F.cx, F.cy, 0), mid = proj(F.cx + lean * 0.3, F.cy, H * 0.55);
  g.strokeStyle = '#7a5a3a'; g.lineCap = 'round'; g.lineWidth = Math.max(2, sc * 0.11); g.beginPath(); g.moveTo(...foot); g.quadraticCurveTo(...mid, ...top); g.stroke();
  g.strokeStyle = 'rgba(50,34,20,0.45)'; g.lineWidth = Math.max(1, sc * 0.02);
  for (let k = 1; k < 6; k++) { const u = k / 6, a = proj(F.cx + lean * u * u, F.cy + 0.1 * u, H * u); g.beginPath(); g.arc(a[0], a[1], sc * 0.05, 0, Math.PI); g.stroke(); }   // rings
  const s = persS(PERSP.E, H), L = F.r * 1.25 * sc * s;
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + F.palm, ex = top[0] + Math.cos(a) * L, ey = top[1] + Math.sin(a) * L * 0.9;
    const mx = top[0] + Math.cos(a + 0.25) * L * 0.55, my = top[1] + Math.sin(a + 0.25) * L * 0.5 - L * 0.12;
    g.strokeStyle = k % 2 ? '#3f7a34' : '#4f8f3a'; g.lineWidth = Math.max(2, sc * s * 0.1); g.beginPath(); g.moveTo(...top); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    g.strokeStyle = '#2c5a26'; g.lineWidth = Math.max(1, sc * s * 0.03); g.stroke(); }
  g.fillStyle = '#5a4022'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(top[0] + (k - 1) * sc * s * 0.07, top[1] + sc * s * 0.06, sc * s * 0.055, 0, Math.PI * 2); g.fill(); }
  g.lineCap = 'butt'; }
function drawUmbrella(R, q) {   // view_actors.js, a beach umbrella: standing — its pole and a striped canopy up in perspective; knocked over — lying, turned
  const { proj, sc, X, Y } = R, n = 8, c0 = q.col || '#d8433a', c1 = '#f6f2e8';
  if (!q.down) { const z = 0.8, [px, py] = proj(q.x, q.y, z), r = 0.44 * sc * persS(PERSP.E, z);
    g.fillStyle = 'rgba(40,28,14,0.28)'; g.beginPath(); g.ellipse(X(q.x + 0.25), Y(q.y - 0.2), 0.44 * sc, 0.36 * sc, 0, 0, Math.PI * 2); g.fill();   // its shade on the sand
    g.strokeStyle = '#d9d2c2'; g.lineWidth = Math.max(1.5, sc * 0.03); g.beginPath(); g.moveTo(X(q.x), Y(q.y)); g.lineTo(px, py); g.stroke();
    for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? c1 : c0; g.beginPath(); g.moveTo(px, py); g.arc(px, py, r, k / n * Math.PI * 2, (k + 1) / n * Math.PI * 2); g.closePath(); g.fill(); }
    g.fillStyle = '#5a4a3a'; g.beginPath(); g.arc(px, py, Math.max(1, r * 0.08), 0, Math.PI * 2); g.fill(); return; }
  g.save(); g.translate(X(q.x), Y(q.y)); g.rotate((q.h || 0) * D2R); const r = 0.42 * sc;
  for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? c1 : c0; g.beginPath(); g.moveTo(0, 0); g.ellipse(0, 0, r, r * 0.45, 0, k / n * Math.PI * 2, (k + 1) / n * Math.PI * 2);
    g.closePath(); g.fill(); }
  g.strokeStyle = '#d9d2c2'; g.lineWidth = Math.max(1.5, sc * 0.03); g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 1.6, 0); g.stroke(); g.restore(); }
function beachPose(g, sc, p) {   // view_actors.js drawPed, mode 'sit' on the coast, in the person's turned frame: true — drawn here (lying on a towel), false —
  // drawn as usual after this (wading: rings round him first; on the pier's head: a fishing rod)
  if (!(CITYBEACH || BAYBEACH) || !CITYCT || !CITYCT.beach) return false; const swim = (k) => { for (const a of [0, 0.5]) { const u = ((W.cycle + k * 11) / 40 + a) % 1;
    g.strokeStyle = `rgba(240,250,250,${(0.6 * (1 - u)).toFixed(2)})`; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath();
    g.arc(0, 0, (0.13 + u * 0.3) * sc, 0, Math.PI * 2); g.stroke(); } };
  if (wading(p.x, p.y)) { swim(Math.round(p.x * 7 + p.y * 3)); return false; }
  const s = CITYCT.seats.find((q) => q.beach && Math.abs(q.x - p.x) < 0.06 && Math.abs(q.y - p.y) < 0.06); if (!s) return false;
  if (s.k === 'pier') { g.strokeStyle = '#3a2a1a'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath(); g.moveTo(0.06 * sc, -0.05 * sc); g.lineTo(0.16 * sc, -0.75 * sc); g.stroke();
    g.strokeStyle = 'rgba(240,240,240,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0.16 * sc, -0.75 * sc); g.lineTo(0.2 * sc, -1.0 * sc); g.stroke(); return false; }
  if (s.k !== 'towel') return false;
  g.strokeStyle = '#d9a982'; g.lineWidth = Math.max(1.5, 0.035 * sc); g.beginPath();   // lying on his back, feet to the sea: legs, arms by his sides
  for (const k of [-1, 1]) { g.moveTo(k * 0.04 * sc, -0.1 * sc); g.lineTo(k * 0.05 * sc, -0.34 * sc); g.moveTo(k * 0.09 * sc, 0.12 * sc); g.lineTo(k * 0.11 * sc, -0.06 * sc); } g.stroke();
  g.fillStyle = MAT.ped[p.col] || '#c33'; g.beginPath(); g.ellipse(0, 0.04 * sc, 0.085 * sc, 0.15 * sc, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d9a982'; g.beginPath(); g.arc(0, 0.24 * sc, 0.05 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(0, 0.27 * sc, 0.045 * sc, 0, Math.PI); g.fill();
  return true; }
function drawDust(R) {   // render.js, after the actors: a cloud of sand behind a car fast on the beach (and thrown up by spinning wheels dug in) — puffs born
  // once a step from the car's place and speed (the network guest sees it as the host: no field in the frame), growing and fading
  if (!CITYBEACH) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, c = W.cycle || 0, D = DUST;
  if (c !== D.last) { const n = D.last < 0 || c < D.last ? 1 : Math.min(3, c - D.last); D.last = c;
    for (let s = 0; s < n; s++) for (const V of W.veh) { const st = V.st; if (st.x < vx0 - 2 || st.x > vx1 + 2 || st.y < vy0 - 2 || st.y > vy1 + 2 || V.t.boat) continue;
      const d = sandAt(st.x, st.y), v = Math.abs(st.v || 0), dig = (V.bog || 0) >= SAND.bogIn; if (!d || (v < SAND.dustV && !dig)) continue;
      const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]], k = dig ? 1 : Math.min(3, Math.round(COASTV.puff * v / SAND.dustV));
      for (let j = 0; j < k; j++) { const u = h32(RND.SURF, c - s, j, Math.round(st.x * 8)), side = j % 2 ? 1 : -1, b = V.t.L * 0.45;
        D.puffs.push({ x: st.x - f[0] * b + r[0] * side * V.t.W * 0.4, y: st.y - f[1] * b + r[1] * side * V.t.W * 0.4, t: c - s, dig,
          vx: -f[0] * v * 0.25 + (u01(u) - 0.5) * 0.02, vy: -f[1] * v * 0.25 + (u01(u >>> 9) - 0.5) * 0.02, d }); } } }
  D.puffs = D.puffs.filter((q) => c - q.t < COASTV.dust).slice(-260);
  for (const q of D.puffs) { const age = c - q.t + (R.alpha ?? 1), x = q.x + q.vx * Math.min(age, 14), y = q.y + q.vy * Math.min(age, 14) + age * 0.004;
    if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue; const f = age / COASTV.dust, rr = (0.14 + age * (q.dig ? 0.012 : 0.022)) * sc;
    g.fillStyle = `rgba(120,96,62,${(0.16 * (1 - f)).toFixed(3)})`; g.beginPath(); g.arc(X(x + 0.06), Y(y - 0.06), rr, 0, Math.PI * 2); g.fill();   // (its shade, then the cloud)
    g.fillStyle = `rgba(246,236,212,${(0.62 * (1 - f) * (0.55 + 0.45 * q.d)).toFixed(3)})`; g.beginPath(); g.arc(X(x), Y(y), rr, 0, Math.PI * 2); g.fill(); }
}
