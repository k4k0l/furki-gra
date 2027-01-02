// @furki rank=1401 view
// furki — M1 „Oko”, krok 2 (Z368; zedyt, D722, D726, OWN): the big places drawn (latka_miejsca.js: their rows and the board's — LMBOARD, in every
// game on zatoka; latka_apply.js: where a patch put more) and the things a patch put on a roof or the ship's deck (LATKAA.wys — drawn as the
// household things are, view_props2.js drawD2, lifted to their height). The stands, the club and the wheel's platform are boxes of FIXED: view_build.js draws their walls and the club's
// front (its name over the door) as every building's; here what is on top of them and round them:
// - 5.12h the stadium: the pitch (stripes, lines, the centre circle, two goals), the stands' seats in rows and the fans on them — a wave runs
//   round (latka_miejsca.js lmFala), four floodlight masts — at night their light on the pitch;
// - 5.12i the funfair: a paved yard, the Ferris wheel (Z424: from above; two A-frames, two rims, its shadow's spokes, gondolas sliding as it turns — lmMlyn;
//   bulbs on its rim at night), the carousel (its disc, horses going up and down, a striped canopy, turning); the castle, the trampoline and the
//   hot-dog stand are REAG's (view_reakcja.js) — drawn as anywhere;
// - Z377 the club: at night the queue along its front (the figures from above, Z425: view_ludzie.js ludFig), the bouncer at the door, the door lit — a man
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
function lvPitch(R, P) {   // Z516 (D2566): a pitch place drawn as the estate's pitch (view_ground.js K17: grass, lines, the centre circle, the penalty boxes,
  // the goals' white bars — the fence is FIXED's, view_build.js) on its plot's paving
  const { X, Y, sc, anchor } = R, Pt = lmPitch(P.k, P.x, P.y), [a, b] = P.T.rozmiar, rect = (q) => g.fillRect(X(q.x0), Y(q.y1), (q.x1 - q.x0) * sc, (q.y1 - q.y0) * sc);
  if (!Pt) return; g.fillStyle = anchor && typeof PAT === 'object' && PAT.pave ? anchor(PAT.pave, 64) : '#8f8a7e'; rect({ x0: P.x - a / 2, x1: P.x + a / 2, y0: P.y - b / 2, y1: P.y + b / 2 });
  g.fillStyle = anchor && typeof PAT === 'object' && PAT.grass ? anchor(PAT.grass, 64) : LATKAV.grass[0]; rect(Pt);
  g.strokeStyle = 'rgba(240,236,220,0.75)'; g.lineWidth = Math.max(1, sc * 0.04);
  g.strokeRect(X(Pt.x0 + 0.15), Y(Pt.y1 - 0.15), (Pt.x1 - Pt.x0 - 0.3) * sc, (Pt.y1 - Pt.y0 - 0.3) * sc); g.beginPath(); g.moveTo(X(Pt.cx), Y(Pt.y0 + 0.15)); g.lineTo(X(Pt.cx), Y(Pt.y1 - 0.15));
  g.stroke(); g.beginPath(); g.arc(X(Pt.cx), Y(Pt.cy), 0.6 * sc, 0, Math.PI * 2); g.stroke();
  for (const gx of [Pt.x0, Pt.x1]) { const s = gx < Pt.cx ? 1 : -1; g.strokeRect(X(Math.min(gx, gx + s * 0.9)), Y(Pt.cy + 1.1), 0.9 * sc, 2.2 * sc); g.fillStyle = 'rgba(250,250,245,0.9)';
    rect({ x0: Math.min(gx, gx - s * 0.18), x1: Math.max(gx, gx - s * 0.18), y0: Pt.goalY[0], y1: Pt.goalY[1] }); } }
function lvGround(R) {   // under everything standing: the pitch, the funfair's yard
  for (const P of lvAll()) { if (!lvIn(R, P)) continue; const T = P.T;
    if (T.pitch) { lvPitch(R, P); continue; }   // Z516: the estate's pitch (a board's where the stadium stood, or a patch's)
    if (P.k === 'stadion') { const [u0, u1, w0, w1] = T.boisko, n = 8; lvQuad(R, P, -3.8, 3.8, -2.5, 2.5, 0.01, '#6d6a5e');
      for (let k = 0; k < n; k++) lvQuad(R, P, u0 + (u1 - u0) * k / n, u0 + (u1 - u0) * (k + 1) / n, w0, w1, 0.02, LATKAV.grass[k % 2]);
      lvLine(R, P, [[u0 + 0.2, w0 + 0.2], [u1 - 0.2, w0 + 0.2], [u1 - 0.2, w1 - 0.2], [u0 + 0.2, w1 - 0.2], [u0 + 0.2, w0 + 0.2]], 0.03, LATKAV.line, 0.03);
      lvLine(R, P, [[0, w0 + 0.2], [0, w1 - 0.2]], 0.03, LATKAV.line, 0.03);
      lvLine(R, P, Array.from({ length: 25 }, (_, k) => [Math.cos(k / 24 * 2 * Math.PI) * 0.7, Math.sin(k / 24 * 2 * Math.PI) * 0.7]), 0.03, LATKAV.line, 0.03);
      for (const s of [-1, 1]) { const gu = s * (u1 - 0.2); lvLine(R, P, [[gu, -0.9], [gu - s * 0.8, -0.9], [gu - s * 0.8, 0.9], [gu, 0.9]], 0.03, LATKAV.line, 0.03);
        lvLine(R, P, [[gu + s * 0.15, -0.4], [gu, -0.4], [gu, 0.4], [gu + s * 0.15, 0.4]], 0.03, '#f8f8f8', 0.05); } }
    else if (P.k === 'wesole_miasteczko') { const [a, b] = T.rozmiar; lvQuad(R, P, -a / 2, a / 2, -b / 2, b / 2, 0.01, LATKAV.yard);
      for (let k = -3; k <= 3; k++) lvLine(R, P, [[k * a / 7, -b / 2], [k * a / 7, b / 2]], 0.015, 'rgba(90,70,50,0.25)', 0.02);
      const C = T.karuzela, [cx, cy] = lvPt(P, C.u, C.w), [px, py] = lvTop(R, cx, cy, 0)(0, 0), k = 1.3 * R.sc; g.fillStyle = 'rgba(8,5,3,0.3)'; g.beginPath();
      g.arc(px + LATKAV.sun[0] * k, py + LATKAV.sun[1] * k, C.r * 0.8 * R.sc, 0, 6.283); g.fill(); } } }   // (Z424: the canopy's shadow, cast as the wheel's)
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
      if (up > 0.06) for (const q of [-1, 1]) { g.beginPath(); g.arc(px + q * 0.06 * sc, py, Math.max(1, 0.022 * sc), 0, 6.283); g.fill(); } } }   // (Z424: arms up
  // seen from above — two hands beside the head, not a stroke up the screen)
  for (const [u, w] of T.maszty) { const [x, y] = lvPt(P, u, w), a = R.proj(x, y, 1.1), b = R.proj(x, y, T.mh); g.strokeStyle = '#8a8c88'; g.lineWidth = Math.max(1.5, 0.05 * R.sc);
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.fillStyle = '#e8ecf0'; g.fillRect(b[0] - 0.14 * R.sc, b[1] - 0.06 * R.sc, 0.28 * R.sc, 0.12 * R.sc); } }
// Z424 (Michał 26.12 13:42: „Lunapark jest w bezsensownej perspektywie...”, D861): v267 drew the wheel and the carousel standing up on the screen
// (lvUp: a height 0.8 of the ground's scale straight up, the wheel always facing you, the carousel's disc squashed as seen from three quarters);
// zwid's first try put them in the buildings' leaning projection (R.proj) — a tilted hoop of big gondolas that changed shape as the camera moved,
// a canopy twice its base at the frame's edge (the skeptics, 26.12). Now STRAIGHT FROM ABOVE, as the figures (Z425): every point at its place on
// the ground, its height never drawn (no lean, no foreshortening) — the same picture anywhere in the frame, only moved along; the whole ride set
// on its support (lvTop: the wheel on its platform's top as view_build.js draws it, the carousel on the ground). From above a Ferris wheel is
// what it is — a long narrow strip (its two rims edge on, the gondolas sliding along it as it turns, the A-frames along its sides, the axle
// across); its round shape is in its shadow on the ground (LATKAV.sun: the cast shadow per b of height, right and down as the cars'), spokes and all.
LATKAV.sun = [0.3, 0.38];
function lvTop(R, ax, ay, az) {   // → (dx, dy) ↦ the screen point dx, dy b (the board's east, north) from the anchor (ax, ay) seen from above, set on
  // the anchor's own place at its height az (R.proj: where the support's top is drawn) — the same shape anywhere in the frame
  const [px, py] = R.proj(ax, ay, az), kx = R.X(ax + 1) - R.X(ax), ky = R.Y(ay + 1) - R.Y(ay); return (dx, dy) => [px + dx * kx, py + dy * ky]; }
function lvFill(P, col) { g.fillStyle = col; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); }
function lvWheel(R, P) {   // the Ferris wheel from above: its shadow (the wheel's round outline), the A-frames, the rims edge on, the gondolas hanging under them
  // as it turns, the hub (its plane along the place's east–west)
  const M = P.T.mlyn, [cx, cy] = lvPt(P, M.u, M.w), [ux, uy] = lmRot(P.h, 1, 0), [nx, ny] = lmRot(P.h, 0, 1), th = lmMlyn(typeof W === 'object' ? W : null), { sc } = R;
  const z0 = (P.T.bryly[0] && P.T.bryly[0][4]) || 0, T = lvTop(R, cx, cy, z0), at = (u, o) => T(ux * u + nx * o, uy * u + ny * o), [sx, sy] = LATKAV.sun;
  const sh = (u, o, z) => { const [x, y] = at(u, o); return [x + sx * z * sc, y + sy * z * sc]; }, ring = (o) => Array.from({ length: 37 }, (_, k) => k / 36 * 2 * Math.PI)
    .map((a) => sh(Math.cos(a) * M.r, o, M.z + Math.sin(a) * M.r)), line = (pts) => { g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  g.lineCap = 'round'; g.strokeStyle = 'rgba(8,5,3,0.24)'; g.lineWidth = Math.max(1, 0.05 * sc); for (const o of [-0.1, 0.1]) line(ring(o));   // (the shadow: rims,
  g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); for (let k = 0; k < M.n; k++) { const a = th + k / M.n * 2 * Math.PI; g.moveTo(...sh(0, 0, M.z));   // spokes, legs,
    g.lineTo(...sh(Math.cos(a) * M.r, 0, M.z + Math.sin(a) * M.r)); }
  for (const s of [-1, 1]) { g.moveTo(...sh(s * 0.9, 0, 0)); g.lineTo(...sh(0, 0, M.z)); } g.stroke(); g.fillStyle = 'rgba(8,5,3,0.24)';   // gondolas)
  for (let k = 0; k < M.n; k++) { const a = th + k / M.n * 2 * Math.PI, [gx, gy] = sh(Math.cos(a) * M.r, 0, M.z + Math.sin(a) * M.r - 0.16); g.beginPath();
    g.arc(gx, gy, 0.13 * sc, 0, 6.283); g.fill(); }
  g.strokeStyle = '#6a6c68'; g.lineWidth = Math.max(1.5, 0.07 * sc); for (const o of [-0.16, 0.16]) line([at(-0.9, o), at(0.9, o)]);   // the A-frames, along its sides
  g.lineWidth = Math.max(1.5, 0.06 * sc); line([at(0, -0.22), at(0, 0.22)]);   // the axle across
  g.strokeStyle = LATKAV.steel; g.lineWidth = Math.max(1, 0.04 * sc); for (const o of [-0.1, 0.1]) line([at(-M.r, o), at(M.r, o)]);   // the rims edge on
  const G = Array.from({ length: M.n }, (_, k) => th + k / M.n * 2 * Math.PI).map((a, k) => [Math.sin(a), Math.cos(a) * M.r, k]).sort((p, q) => p[0] - q[0]);
  for (const [, u, k] of G) { const c = [at(u - 0.13, -0.1), at(u + 0.13, -0.1), at(u + 0.13, 0.1), at(u - 0.13, 0.1)];   // (the gondolas, the lowest first: each a box seen
    lvFill(c, LATKAV.gond[k % LATKAV.gond.length]); lvFill([c[0], c[1], at(u + 0.13, -0.04), at(u - 0.13, -0.04)], 'rgba(255,255,255,0.22)'); }   // from above, lit edge)
  g.fillStyle = '#e8e2d4'; const [hx, hy] = at(0, 0); g.beginPath(); g.arc(hx, hy, Math.max(2, 0.12 * sc), 0, 6.283); g.fill(); g.lineCap = 'butt'; }
function lvCarousel(R, P) {   // the carousel from above: its deck, the horses going round its outer ring, the striped canopy over the middle, turning
  const C = P.T.karuzela, [cx, cy] = lvPt(P, C.u, C.w), t = typeof W === 'object' && W ? W.cycle || 0 : 0, a0 = (t % C.okres) / C.okres * 2 * Math.PI, { sc } = R;
  const T = lvTop(R, cx, cy, 0), at = (a, r) => T(Math.cos(a) * r, Math.sin(a) * r), ring = (r) => Array.from({ length: 28 }, (_, k) => at(k / 28 * 6.283, r));
  lvFill(ring(C.r), '#8a7a5a'); lvFill(ring(C.r - 0.05), '#d8c8a8');
  for (let k = 0; k < 8; k++) { const a = a0 + k / 8 * 6.283, [px, py] = at(a, C.r * 0.88), [qx, qy] = at(a + 0.2, C.r * 0.88);   // (a horse along its way round: a body
    g.strokeStyle = Math.cos(a * 4) > 0 ? '#f2efe6' : '#8a5a3a'; g.lineWidth = Math.max(2, 0.1 * sc); g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy);   // seen
    g.stroke(); g.fillStyle = '#d8c070'; g.beginPath(); g.arc((px + qx) / 2, (py + qy) / 2, Math.max(1, 0.025 * sc), 0, 6.283); g.fill(); g.lineCap = 'butt'; }   // from above, its pole)
  const top = at(0, 0), rr = C.r * 0.74, rim = ring(rr), sh = Math.floor(a0 / 6.283 * 28);
  for (let k = 0; k < 28; k++) lvFill([top, rim[k], rim[(k + 1) % 28]], LATKAV.stripe[((k + sh) % 28) % 2]);
  g.strokeStyle = '#f0c23a'; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath(); rim.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke();
  g.fillStyle = '#f0c23a'; g.beginPath(); g.arc(top[0], top[1], Math.max(1.5, 0.06 * sc), 0, 6.283); g.fill(); }   // (the finial)
function lvQueue(R, P) {   // the club's queue at night and its bouncer (the figures from above, Z425), the door lit when it lets one in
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
      const top = lvTop(R, cx, cy, (T.bryly[0] && T.bryly[0][4]) || 0);   // (Z424: the bulbs on the rims seen from above, along its strip)
      for (let k = 0; k < 2 * M.n; k++) { const a = th + k / (2 * M.n) * 2 * Math.PI, [px, py] = top(ux * Math.cos(a) * M.r, uy * Math.cos(a) * M.r);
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
