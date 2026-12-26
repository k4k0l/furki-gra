// @furki rank=1401 view
// furki — M1 „Oko”, krok 2 (Z368; zedyt, D722, D726, OWN): the big places drawn (latka_miejsca.js: their rows and the board's — LMBOARD, in every
// game on zatoka; latka_apply.js: where a patch put more) and the things a patch put on a roof or the ship's deck (LATKAA.wys — drawn as the
// household things are, view_props2.js drawD2, lifted to their height). The stands, the club and the wheel's platform are boxes of FIXED: view_build.js draws their walls and the club's
// front (its name over the door) as every building's; here what is on top of them and round them:
// - 5.12h the stadium: the pitch (stripes, lines, the centre circle, two goals), the stands' seats in rows and the fans on them — a wave runs
//   round (latka_miejsca.js lmFala), four floodlight masts — at night their light on the pitch;
// - 5.12i the funfair: a paved yard, the Ferris wheel in perspective (two A-frames, two rims, spokes, gondolas hanging down as it turns — lmMlyn;
//   bulbs on its rim at night), the carousel (its disc, horses going up and down, a striped canopy, turning); the castle, the trampoline and the
//   hot-dog stand are REAG's (view_reakcja.js) — drawn as anywhere;
// - Z377 the club: at night the queue along its front (upright figures, view_ludzie.js ludFig), the bouncer at the door, the door lit — a man
//   goes in every few seconds and the queue steps up (lmKolejka); by day the door is shut and nobody waits.
// View only — nothing in W is written.
const LATKAV = { grass: ['#3f7a3a', '#477f40'], line: 'rgba(240,238,228,0.9)', seats: ['#c8322a', '#e8e2d4', '#2f5d9a'], fans: ['#e8463a', '#f0c23a', '#4ab0e8', '#f2efe6', '#7ad04a'],
  yard: '#b9a98a', stripe: ['#d8322a', '#f2e6c8'], gond: ['#e8463a', '#f0c23a', '#4ab0e8', '#7ad04a', '#c46bff'], steel: '#d8dcd8', bulb: [255, 214, 120], flood: [236, 240, 255],
  club: [255, 90, 200], coats: ['#2a2a32', '#5a2a3a', '#2e4a5a', '#6a5a3a', '#3a3a2a', '#7a2a2a'] };
const LVC = { src: null, all: [] };
function lvAll() {   // D726: the board's places (latka_miejsca.js LMBOARD — in every game on its board) and the patch's (LATKAA.places), one list per patch
  if (!LMBOARD.length) return LATKAA.places; if (LVC.src !== LATKAA.places) { LVC.src = LATKAA.places; LVC.all = LMBOARD.concat(LATKAA.places); } return LVC.all; }
function lvIn(R, P, m = 3) { const [x0, x1, y0, y1] = P.rect; return x1 > R.vx0 - m && x0 < R.vx1 + m && y1 > R.vy0 - m && y0 < R.vy1 + m; }
function lvPt(P, u, w) { const [dx, dy] = lmRot(P.h, u, w); return [P.x + dx, P.y + dy]; }   // the place's frame → the board
function lvQuad(R, P, u0, u1, w0, w1, z, col) { const { proj } = R, c = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([u, w]) => proj(...lvPt(P, u, w), z));
  g.fillStyle = col; g.beginPath(); g.moveTo(c[0][0], c[0][1]); for (let k = 1; k < 4; k++) g.lineTo(c[k][0], c[k][1]); g.closePath(); g.fill(); }
function lvLine(R, P, pts, z, col, w) { const { proj, sc } = R; g.strokeStyle = col; g.lineWidth = Math.max(1, w * sc); g.beginPath();
  pts.forEach(([u, ww], k) => { const [px, py] = proj(...lvPt(P, u, ww), z); if (k) g.lineTo(px, py); else g.moveTo(px, py); }); g.stroke(); }
const lvNight = (R) => Math.max(0, Math.min(1, ((R.dk || 0) - 0.15) / 0.55));
function lvGround(R) {   // under everything standing: the pitch, the funfair's yard
  for (const P of lvAll()) { if (!lvIn(R, P)) continue; const T = P.T;
    if (P.k === 'stadion') { const [u0, u1, w0, w1] = T.boisko, n = 8; lvQuad(R, P, -3.8, 3.8, -2.5, 2.5, 0.01, '#6d6a5e');
      for (let k = 0; k < n; k++) lvQuad(R, P, u0 + (u1 - u0) * k / n, u0 + (u1 - u0) * (k + 1) / n, w0, w1, 0.02, LATKAV.grass[k % 2]);
      lvLine(R, P, [[u0 + 0.2, w0 + 0.2], [u1 - 0.2, w0 + 0.2], [u1 - 0.2, w1 - 0.2], [u0 + 0.2, w1 - 0.2], [u0 + 0.2, w0 + 0.2]], 0.03, LATKAV.line, 0.03);
      lvLine(R, P, [[0, w0 + 0.2], [0, w1 - 0.2]], 0.03, LATKAV.line, 0.03);
      lvLine(R, P, Array.from({ length: 25 }, (_, k) => [Math.cos(k / 24 * 2 * Math.PI) * 0.7, Math.sin(k / 24 * 2 * Math.PI) * 0.7]), 0.03, LATKAV.line, 0.03);
      for (const s of [-1, 1]) { const gu = s * (u1 - 0.2); lvLine(R, P, [[gu, -0.9], [gu - s * 0.8, -0.9], [gu - s * 0.8, 0.9], [gu, 0.9]], 0.03, LATKAV.line, 0.03);
        lvLine(R, P, [[gu + s * 0.15, -0.4], [gu, -0.4], [gu, 0.4], [gu + s * 0.15, 0.4]], 0.03, '#f8f8f8', 0.05); } }
    else if (P.k === 'wesole_miasteczko') { const [a, b] = T.rozmiar; lvQuad(R, P, -a / 2, a / 2, -b / 2, b / 2, 0.01, LATKAV.yard);
      for (let k = -3; k <= 3; k++) lvLine(R, P, [[k * a / 7, -b / 2], [k * a / 7, b / 2]], 0.015, 'rgba(90,70,50,0.25)', 0.02);
      const C = T.karuzela, [cx, cy] = lvPt(P, C.u, C.w), [px, py] = R.proj(cx, cy, 0.02); g.fillStyle = 'rgba(8,5,3,0.3)'; g.beginPath();
      g.ellipse(px, py, (C.r + 0.1) * R.sc, (C.r + 0.1) * R.sc, 0, 0, 6.283); g.fill(); } } }
function lvStands(R, P) {   // the stadium's stands: seats in rows on each top, the fans with the wave, the masts
  const T = P.T, t = (typeof W === 'object' && W) || null;
  for (const F of P.boxes) { const h = F.h, w = F.x1 - F.x0, d = F.y1 - F.y0, along = w >= d, n = 4, { proj, sc } = R;
    for (let k = 0; k < n; k++) { const f0 = k / n, f1 = (k + 1) / n, z = h + 0.01 + k * 0.03, q = along ? [F.x0, F.x1, F.y0 + d * f0, F.y0 + d * f1] : [F.x0 + w * f0, F.x0 + w * f1, F.y0, F.y1];
      const c = [[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]].map(([x, y]) => proj(x, y, z)); g.fillStyle = LATKAV.seats[k % 3]; g.beginPath(); g.moveTo(...c[0]);
      for (let j = 1; j < 4; j++) g.lineTo(...c[j]); g.closePath(); g.fill(); }
    if (sc < 14) continue; const L = along ? w : d, m = Math.floor(L / 0.18);
    for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const s = (j + 0.5) / m, r = (k + 0.5) / n, x = along ? F.x0 + w * s : F.x0 + w * r, y = along ? F.y0 + d * r : F.y0 + d * s;
      if (u01(h32(0xfa75, j, k, Math.round(F.x0 * 4))) > 0.72) continue;
      const a = Math.atan2(y - P.y, x - P.x), up = 0.12 * lmFala(t, a), [px, py] = proj(x, y, h + 0.08 + k * 0.03 + up);
      g.fillStyle = LATKAV.fans[(j * 7 + k * 3) % LATKAV.fans.length]; g.beginPath(); g.arc(px, py, Math.max(1, 0.05 * sc), 0, 6.283); g.fill();
      if (up > 0.06) { g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 0.12 * sc); g.stroke(); } } }
  for (const [u, w] of T.maszty) { const [x, y] = lvPt(P, u, w), a = R.proj(x, y, 1.1), b = R.proj(x, y, T.mh); g.strokeStyle = '#8a8c88'; g.lineWidth = Math.max(1.5, 0.05 * R.sc);
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.fillStyle = '#e8ecf0'; g.fillRect(b[0] - 0.14 * R.sc, b[1] - 0.06 * R.sc, 0.28 * R.sc, 0.12 * R.sc); } }
const lvUp = (R) => (x, y, z) => [R.X(x), R.Y(y) - z * R.sc * 0.8];   // standing up 0.8 of the ground's scale (as v259's figures did): the wheel faces you
function lvWheel(R, P) {   // the Ferris wheel upright: two A-frames, two rims, spokes, the gondolas hanging down as it turns (its plane along the place's east–west)
  const M = P.T.mlyn, [cx, cy] = lvPt(P, M.u, M.w), [ux, uy] = lmRot(P.h, 1, 0), [nx, ny] = lmRot(P.h, 0, 1), th = lmMlyn(typeof W === 'object' ? W : null), { sc } = R, up = lvUp(R);
  const pt = (a, o, dz = 0) => up(cx + ux * Math.cos(a) * M.r + nx * o, cy + uy * Math.cos(a) * M.r + ny * o, M.z + Math.sin(a) * M.r + dz);
  g.fillStyle = 'rgba(8,5,3,0.28)'; const [sx, sy] = up(cx, cy, 0); g.beginPath(); g.ellipse(sx, sy, M.r * 1.1 * sc, 0.3 * sc, 0, 0, 6.283); g.fill();
  g.strokeStyle = '#6a6c68'; g.lineWidth = Math.max(1.5, 0.07 * sc); g.beginPath();
  for (const o of [-0.16, 0.16]) for (const s of [-1, 1]) { g.moveTo(...up(cx + ux * s * 0.9 + nx * o, cy + uy * s * 0.9 + ny * o, 0)); g.lineTo(...up(cx + nx * o, cy + ny * o, M.z)); }
  g.stroke(); g.strokeStyle = LATKAV.steel; g.lineWidth = Math.max(1, 0.04 * sc);
  for (const o of [0.1, -0.1]) { g.beginPath(); for (let k = 0; k <= 36; k++) { const p = pt(k / 36 * 2 * Math.PI, o); if (k) g.lineTo(...p); else g.moveTo(...p); } g.stroke(); }
  g.lineWidth = Math.max(1, 0.022 * sc); g.beginPath(); for (let k = 0; k < M.n; k++) { const a = th + k / M.n * 2 * Math.PI; g.moveTo(...up(cx, cy, M.z)); g.lineTo(...pt(a, 0)); } g.stroke();
  for (let k = 0; k < M.n; k++) { const a = th + k / M.n * 2 * Math.PI, [hx, hy] = pt(a, 0), s = 0.13 * sc;
    g.strokeStyle = '#3a3a3a'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy + s * 0.5); g.stroke();
    g.fillStyle = LATKAV.gond[k % LATKAV.gond.length]; g.fillRect(hx - s, hy + s * 0.5, 2 * s, 1.4 * s);
    g.fillStyle = 'rgba(20,16,12,0.45)'; g.fillRect(hx - s * 0.7, hy + s * 0.7, 1.4 * s, 0.45 * s); }
  g.fillStyle = '#e8e2d4'; const [hx, hy] = up(cx, cy, M.z); g.beginPath(); g.arc(hx, hy, Math.max(2, 0.12 * sc), 0, 6.283); g.fill(); }
function lvCarousel(R, P) {   // the carousel seen from three quarters: its disc, horses going round and up and down, a striped canopy on its post
  const C = P.T.karuzela, [cx, cy] = lvPt(P, C.u, C.w), t = typeof W === 'object' && W ? W.cycle || 0 : 0, a0 = (t % C.okres) / C.okres * 2 * Math.PI, { sc } = R, up = lvUp(R);
  const at = (a, r, z) => up(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, z), ring = (r, z) => Array.from({ length: 28 }, (_, k) => at(k / 28 * 6.283, r, z));
  const poly = (P2, col) => { g.fillStyle = col; g.beginPath(); P2.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  poly(ring(C.r, 0), '#8a7a5a'); poly(ring(C.r, 0.12), '#d8c8a8');
  const horses = Array.from({ length: 8 }, (_, k) => a0 + k / 8 * 6.283).sort((p, q) => Math.sin(p) - Math.sin(q)).reverse();   // (the far ones first)
  for (const a of horses) { const z = 0.32 + 0.1 * Math.sin(a * 3), [px, py] = at(a, C.r * 0.72, z), [bx, by] = at(a, C.r * 0.72, 1.0);
    g.strokeStyle = '#d8c070'; g.lineWidth = Math.max(1, 0.02 * sc); g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke();
    g.fillStyle = Math.cos(a * 4) > 0 ? '#f2efe6' : '#8a5a3a'; g.beginPath(); g.ellipse(px, py, 0.13 * sc, 0.07 * sc, 0, 0, 6.283); g.fill(); }
  const top = up(cx, cy, 1.55), rim = ring(C.r + 0.1, 1.05), sh = Math.floor(a0 / 6.283 * 28);
  for (let k = 0; k < 28; k++) poly([top, rim[k], rim[(k + 1) % 28]], LATKAV.stripe[((k + sh) % 28) % 2]);
  g.strokeStyle = '#f0c23a'; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath(); rim.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); }
function lvQueue(R, P) {   // the club's queue at night and its bouncer (upright figures), the door lit when it lets one in
  const T = P.T, K = T.kolejka, Q = lmKolejka(typeof W === 'object' ? W : null, P.x, P.y), { X, Y, sc } = R, fig = typeof ludFig === 'function' && typeof LUDV === 'object';
  const [du, dw] = T.drzwi, [ux, uy] = lmRot(P.h, 1, 0), face = Math.atan2(-ux, -uy);
  const one = (x, y, h, col, k) => { if (fig) ludFig(g, X, Y, sc, x, y, h, 'stoi', 1.1 + k * 0.7, col); else { const [px, py] = R.proj(x, y, 0.15); g.fillStyle = col; g.beginPath();
    g.arc(px, py, Math.max(2, 0.08 * sc), 0, 6.283); g.fill(); } };
  const [bx, by] = lvPt(P, du - 0.35, K.w + 0.15); one(bx, by, face + Math.PI, '#141414', 99);
  if (!Q.n) return; const s = Math.min(1, Q.ph / 0.25);
  for (let k = 0; k < Q.n; k++) { const slot = Q.wpuszcza ? k + 1 - s : k + 1, [x, y] = lvPt(P, du + slot * K.co, K.w + (k % 2 ? 0.05 : -0.03));
    if (slot < 0.15) continue; one(x, y, face, LATKAV.coats[(k + Math.floor((typeof W === 'object' && W ? W.cycle : 0) / K.okres)) % LATKAV.coats.length], k); } }
function lvWys(R) {   // the things a patch put up on a roof or the deck — drawn as on the ground, lifted to their height
  if (!LATKAA.wys.length || typeof drawD2 !== 'function') return; const { proj } = R;
  for (const q of LATKAA.wys) { if (q.x < R.vx0 - 1 || q.x > R.vx1 + 1 || q.y < R.vy0 - 1 || q.y > R.vy1 + 1) continue; const s = persS(R.E, q.z);
    const R2 = { ...R, proj: (x, y, z) => proj(x, y, z + q.z), X: (x) => proj(x, q.y, q.z)[0], Y: (y) => proj(q.x, y, q.z)[1], sc: R.sc * s }; drawD2(R2, q.k, q.x, q.y, q.h, q.v | 0, null); } }
function lvHigh(R) { for (const P of lvAll()) { if (!lvIn(R, P)) continue; if (P.k === 'stadion') lvStands(R, P); else if (P.k === 'wesole_miasteczko') { lvCarousel(R, P); lvWheel(R, P); } }
  lvWys(R); }
function lvGlow(R) {   // the light pass at night: the floodlights on the pitch, the wheel's bulbs, the club's door
  const n = lvNight(R); if (!(n > 0)) return; const { proj, sc, s2 } = R, t = typeof W === 'object' && W ? W : null;
  for (const P of lvAll()) { if (!lvIn(R, P, 6)) continue; const T = P.T;
    if (P.k === 'stadion') { for (const [u, w] of T.maszty) { const [x, y] = lvPt(P, u, w), [px, py] = proj(x, y, T.mh); glow(px * s2, py * s2, 1.6 * sc * s2, LATKAV.flood, 0.9 * n); }
      const [px, py] = proj(P.x, P.y, 0); glow(px * s2, py * s2, 5.2 * sc * s2, LATKAV.flood, 0.8 * n); }
    else if (P.k === 'wesole_miasteczko') { const M = T.mlyn, [cx, cy] = lvPt(P, M.u, M.w), [ux, uy] = lmRot(P.h, 1, 0), th = lmMlyn(t);
      for (let k = 0; k < 2 * M.n; k++) { const a = th + k / (2 * M.n) * 2 * Math.PI, [px, py] = lvUp(R)(cx + ux * Math.cos(a) * M.r, cy + uy * Math.cos(a) * M.r, M.z + Math.sin(a) * M.r);
        glow(px * s2, py * s2, 0.35 * sc * s2, LATKAV.bulb, 0.8 * n); }
      const [qx, qy] = proj(P.x, P.y, 0); glow(qx * s2, qy * s2, 3.4 * sc * s2, LATKAV.bulb, 0.45 * n); }
    else if (P.k === 'klub' && lmOtwarte(t)) { const [x, y] = lvPt(P, T.drzwi[0], T.drzwi[1] - 0.3), [px, py] = proj(x, y, 0.6); glow(px * s2, py * s2, 1.4 * sc * s2, LATKAV.club, 0.8 * n); } } }
function lvSign(R) {   // the club's neon on its roof by the front (a dark board, pink letters — lit at night after the light, as the mall's name)
  const night = lvNight(R) > 0.3, { proj, sc } = R;
  for (const P of lvAll()) { if (P.k !== 'klub' || !lvIn(R, P)) continue; const T = P.T, h = T.bryly[0][4] + 0.45, [x, y] = lvPt(P, 0, T.drzwi[1] + 0.35), [px, py] = proj(x, y, h);
    const fs = Math.max(8, Math.round(0.34 * sc * persS(R.E || PERSP.E, h))), t = T.szyld; g.save(); g.font = `900 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(t).width + fs; g.fillStyle = '#1a1016'; g.fillRect(px - w / 2, py - fs * 0.75, w, fs * 1.5); g.strokeStyle = '#ff5ad2'; g.lineWidth = Math.max(1, fs * 0.08);
    g.strokeRect(px - w / 2, py - fs * 0.75, w, fs * 1.5); if (night) { g.shadowColor = '#ff5ad2'; g.shadowBlur = fs; } g.fillStyle = night ? '#ffd0f0' : '#ff5ad2'; g.fillText(t, px, py);
    g.restore(); } }
// A1-lite: this module's draw layers
function layer_1062_latkaGround(R) { if (lvAll().length) lvGround(R); }   // Z368: the places on the ground (pitch, funfair's yard)
function layer_2031_latkaQueue(R) { for (const P of lvAll()) if (P.k === 'klub' && lvIn(R, P)) lvQueue(R, P); }   // Z377: the club's queue, among the people
function layer_3030_latkaHigh(R) { if (lvAll().length || LATKAA.wys.length) lvHigh(R); }   // 5.12h/i: stands, the wheel, the carousel; things on roofs
function layer_5510_latkaGlow(R) { if (lvAll().length) lvGlow(R); }   // the places' lights at night
function layer_3035_latkaSign(R) { if (lvAll().length && !(lvNight(R) > 0.3)) lvSign(R); }   // Z377: the club's sign by day, after the buildings
function layer_7035_latkaLit(R) { if (lvAll().length && lvNight(R) > 0.3) lvSign(R); }   // Z377: the club's sign lit at night, over the lit picture
