// @furki rank=1397 view
// furki — M4 „Wypełnienie” (zwyp2, D590–D594, OWN): the decorations of decor.js drawn from their rows' recipes (PROP[k].rys, .noc, .emiter).
// One reader of the primitives, not a drawing per thing: `tablica` + `napis` (a neon's board with its word, read upright like the shops'
// boards of view_doors.js), `pudlo` + `krata` (a box out of the wall with a fan's grille — an air conditioner), `tag` (a word sprayed on the
// wall, laid in the wall's plane), `worek` (a heap of rubbish bags on the ground); `emiter` (puffs of smoke or steam rising with the wind, each
// a pure function of the time — no pool, nothing kept); `noc` (the light pass at night: a glow at the board and its colour on the pavement,
// some boards flickering). The wall things go in view_build.js's pass of their building, after its walls and doors, only on the walls that
// face the eye (the building's own walls and roof then cover what is behind); the bags under the actors; the manholes' steam before the
// buildings; the roofs' smoke after them. Budgets per frame (DECORV.cap): the nearest emitters and glows only. View only: nothing in W is written.
const DECORV = { cap: { emit: 36, glow: 48 }, rmax: 0.7, wind: [0.55, 0.83], tagFs: 40, tagPx: [18, 32], tagK: 0.3, tagFit: 0.9, tagSkip: 0, spill: [], spillA: { ground: 1.5, aGround: 0.3, board: 0.8, aBoard: 0.22 }, nightTop: 0.42, spr: new Map(), lists: null, gen: -1, drawn: 0, emitted: 0, glows: 0 };
const decHex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const decVar = (q) => PROP[q.k].warianty[q.v % PROP[q.k].warianty.length];
function decLists() {   // the board's items split once: the bags, the low emitters (manholes), the high ones (roofs), the neons (glows)
  if (DECORV.lists && DECORV.gen === DECOR.gen && DECOR.items) return DECORV.lists; const L = { bags: [], low: [], high: [], neon: [] };
  for (const q of decorItems()) { const R = PROP[q.k]; if (q.k === 'worki') L.bags.push(q); else if (R.emiter) (q.z > 0.5 ? L.high : L.low).push(q); if (R.noc) L.neon.push(q); }
  DECORV.lists = L; DECORV.gen = DECOR.gen; return L; }
function decWallPt(q, u, z, d) { const [x, y] = decPt(q.F, q.e, u, d); return [x, y, z]; }
function decFaces(R, F) { const { ex, ey } = R; return [ey < F.y0, ex > F.x1, ey > F.y1, ex < F.x0]; }   // walls S, E, N, W that face the eye
function decNight(R) { const L = R.L || (typeof LIGHT === 'object' ? LIGHT : null); return L && L.lit ? Math.max(0, Math.min(1, (L.dk - 0.15) / 0.55)) : 0; }
function decFlick(q, t) {   // a flickering neon: mostly lit, a burst of on and off now and then (its own phase); the others steady
  const N = PROP[q.k].noc; if (!N || !N.migota || ((q.i * 2654435761) >>> 0) / 4294967296 >= N.migota) return 1;
  const ph = (t + q.i * 37) % 150; return ph < 22 ? (((t >> 1) + q.i) % 3 === 0 ? 0.08 : 0.85) : ph < 26 ? 0 : 1; }
function decorTagCanvas(txt, col, ob) {   // a sprayed word on a canvas of its own (once): fat letters in its colour, a dark outline, a light edge
  const k = txt + col; if (DECORV.spr.has(k)) return DECORV.spr.get(k); let c = null;
  if (typeof document !== 'undefined' && document && typeof document.createElement === 'function') { c = document.createElement('canvas'); const x = c.getContext && c.getContext('2d');
    if (x && x.measureText) { const fs = DECORV.tagFs; x.font = `900 ${fs}px Impact, 'Arial Black', sans-serif`; const w = Math.ceil(x.measureText(txt).width + fs * 0.6);
      c.width = w; c.height = Math.ceil(fs * 1.5); x.font = `900 ${fs}px Impact, 'Arial Black', sans-serif`; x.textBaseline = 'middle'; x.lineJoin = 'round';
      x.lineWidth = fs * 0.22; x.strokeStyle = ob; x.strokeText(txt, fs * 0.3, c.height / 2); x.fillStyle = col; x.fillText(txt, fs * 0.3, c.height / 2);
      x.lineWidth = fs * 0.05; x.strokeStyle = 'rgba(255,255,255,0.55)'; x.strokeText(txt, fs * 0.3, c.height / 2 - fs * 0.04); } else c = null; }
  DECORV.spr.set(k, c); return c; }
function decPara() {   // a white puff (once; null without a canvas): the steam — view_fx.js's grey steam vanishes on the asphalt
  if (DECORV.para !== undefined) return DECORV.para; DECORV.para = null; if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return null;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext && c.getContext('2d'); if (!x || !x.createRadialGradient) return null;
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(250,250,246,0.92)'); gr.addColorStop(0.5, 'rgba(236,236,230,0.45)');
  gr.addColorStop(1, 'rgba(226,226,220,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (DECORV.para = c); }
function decFxSpr(S, k) {   // view_fx.js's smoke or steam sprite copied to a canvas of its own (once): the same look, but not a shot's effect sprite —
  // v256: drawing VFX.spr itself here put Z271's smooth sprites into the pixel-effects default (z279) and outside fxBegin's smoothing (z271)
  const key = '\u0000fx:' + k; if (DECORV.spr.has(key)) return DECORV.spr.get(key); const s = S && S[k]; let c = null;
  if (s && typeof document !== 'undefined' && document && typeof document.createElement === 'function') { c = document.createElement('canvas'); c.width = s.width; c.height = s.height;
    const x = c.getContext && c.getContext('2d'); if (x && x.drawImage) x.drawImage(s, 0, 0); else c = null; }
  DECORV.spr.set(key, c || s || null); return c || s || null; }
const DECORDRAW = {   // the primitives of a row's rys: (R, q, p — the primitive's params, n — the night 0..1)
  pudlo(R, q, p) { const { proj } = R, [c0, c1] = decVar(q), u0 = q.u - q.w / 2, u1 = q.u + q.w / 2, z0 = q.z, z1 = q.z + q.h, d = p.gl;
    const quad = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((pt, i) => (i ? g.lineTo(...proj(...pt)) : g.moveTo(...proj(...pt)))); g.closePath(); g.fill(); };
    quad([decWallPt(q, u0, z1, 0), decWallPt(q, u1, z1, 0), decWallPt(q, u1, z1, d), decWallPt(q, u0, z1, d)], c0);   // its top
    quad([decWallPt(q, u0, z0, d), decWallPt(q, u1, z0, d), decWallPt(q, u1, z1, d), decWallPt(q, u0, z1, d)], c1);   // its face
    quad([decWallPt(q, u0, z0 - 0.05, 0), decWallPt(q, u1, z0 - 0.05, 0), decWallPt(q, u1, z0, d), decWallPt(q, u0, z0, d)],
      'rgba(30,26,22,0.3)'); },   // (its drip stain under it)
  krata(R, q, p) { const { proj, E, sc } = R, [cx, cy] = proj(...decWallPt(q, q.u + q.w * 0.12, q.z + q.h / 2, PROP[q.k].gl + 0.002)), r = p.r * sc * persS(E, q.z);
    if (r < 1.2) return; g.fillStyle = '#4a4c48'; g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.fill(); g.strokeStyle = '#2a2c28'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke(); },
  tablica() { },   // (drawn with its word: napis)
  napis(R, q, p, n) { const { proj, E, sc, Wd, Hd } = R, [txt, col] = decVar(q), [bx, by] = proj(...decWallPt(q, q.u, q.z + q.h / 2, PROP[q.k].gl)), s = persS(E, q.z);
    const fs = Math.round(Math.max(9, Math.min(26, sc * 0.17 * s))), on = n > 0 ? decFlick(q, W.cycle || 0) : 1; g.font = `800 ${fs}px Inter, sans-serif`;
    const pw = g.measureText(txt).width + fs * 0.9, ph = fs * 1.45; if (bx + pw / 2 < 0 || bx - pw / 2 > Wd || by + ph / 2 < 0 || by - ph / 2 > Hd) return;
    const T = PROP[q.k].rys[0].tablica; g.fillStyle = T.tlo; g.fillRect(bx - pw / 2, by - ph / 2, pw, ph); g.lineWidth = Math.max(1.5, fs * 0.12);
    g.strokeStyle = col; g.globalAlpha *= n > 0 ? 0.35 + 0.65 * on : 0.55; g.strokeRect(bx - pw / 2 + 1, by - ph / 2 + 1, pw - 2, ph - 2);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = n > 0 && on > 0.5 ? '#fff6ee' : col; g.fillText(txt, bx, by + fs * 0.04);
    if (n > 0 && on > 0.5) { g.lineWidth = Math.max(1, fs * 0.07); g.strokeStyle = col; g.strokeText(txt, bx, by + fs * 0.04); }
    g.globalAlpha = R.decA; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; },
  tag(R, q, p) {   // a sprayed word read upright (like the neons' boards) on the wall's strip just over its spot; skipped where that strip is too
    // thin on the screen to hold it (the wall seen edge-on, under the eye) — v256 review: laid in the wall's plane it was a sliver no one could read
    const [txt, col] = decVar(q), D = typeof DOORSOF !== 'undefined' ? DOORSOF.get(q.F) : null;
    if (D && D.items && D.items.some((o) => o.e === q.e && Math.abs(o.u - q.u) < (o.hw || 0.3) + q.w / 2 + 0.05)) return;   // (never over a door: view_doors.js)
    const { proj, E, sc } = R, c = decorTagCanvas(txt, col, p.obrys), b = proj(...decWallPt(q, q.u, q.z, 0.004)), t = proj(...decWallPt(q, q.u, (q.F.h || 1) - 0.05, 0.004));
    const fs = Math.max(DECORV.tagPx[0], Math.min(DECORV.tagPx[1], sc * DECORV.tagK * persS(E, q.z))), th = fs * 1.5;
    const tw = c ? th * c.width / c.height : (g.font = `900 ${Math.round(fs)}px Impact, sans-serif`, g.measureText(txt).width + fs * 0.6);
    const dx = t[0] - b[0], dy = t[1] - b[1], dl = Math.hypot(dx, dy), ext = dl > 0 ? (Math.abs(dx) * tw + Math.abs(dy) * th) / (2 * dl) : th;
    if (dl < 2 * ext * DECORV.tagFit) { DECORV.tagSkip++; return; }   // (the wall's strip from the tag's foot to its top cannot hold it: not drawn)
    const cx = b[0] + dx / dl * ext, cy = b[1] + dy / dl * ext;   // (its middle: up the wall from its foot by half its extent — wholly on the wall)
    if (c) { g.drawImage(c, cx - tw / 2, cy - th / 2, tw, th); return; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = fs * 0.22; g.strokeStyle = p.obrys; g.strokeText(txt, cx, cy); g.fillStyle = col; g.fillText(txt, cx, cy);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; },
  worek(R, q, p) { const { proj, E, sc } = R, n = q.n, base = PROP[q.k].warianty;
    for (let i = 0; i < n; i++) { const h = ((q.v + i * 7919) * 2654435761 >>> 0) / 4294967296, rr = p.r[0] + (p.r[1] - p.r[0]) * h, uu = q.u + (i - (n - 1) / 2) * 0.13 + (h - 0.5) * 0.05;
      const [x, y] = decPt(q.F, q.e, uu, 0.12 + h * 0.12), [sx, sy] = proj(x, y, 0), [px, py] = proj(x, y, rr * 0.8), s = persS(E, rr * 0.8) * sc;
      g.fillStyle = 'rgba(14,12,10,0.35)'; g.beginPath(); g.ellipse(sx, sy, rr * sc * 1.15, rr * sc * 0.8, 0, 0, 6.283); g.fill();
      g.fillStyle = base[(q.v + i) % base.length]; g.beginPath(); g.ellipse(px, py, rr * s, rr * s * 0.86, h * 3, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.ellipse(px - rr * s * 0.3, py - rr * s * 0.3, rr * s * 0.35, rr * s * 0.22, 0.6, 0, 6.283); g.fill();
      g.fillStyle = p.wiazanie; const [kx, ky] = proj(x, y, rr * 1.6); g.beginPath(); g.arc(kx, ky, Math.max(1, rr * s * 0.28), 0, 6.283); g.fill(); } } };
function decRecipe(R, q, n) { const rys = PROP[q.k].rys; if (!rys) return; for (const p of rys) for (const key of Object.keys(p)) if (DECORDRAW[key]) DECORDRAW[key](R, q, p[key], n); }
function drawDecorWalls(R, F) {   // view_build.js, after F's walls and doors: its decorations on the walls that face the eye
  if (!DECOR.on || F.kind !== 'building' || !(R.sc > STYLE.win * 0.6)) return; const D = decorOf(F); if (!D) return; const seen = decFaces(R, F), n = decNight(R);
  R.decA = g.globalAlpha; for (const q of D) if (seen[q.e]) { decRecipe(R, q, n); DECORV.drawn++; } g.globalAlpha = R.decA; }
function decInView(R, x, y, m) { return x > R.vx0 - m && x < R.vx1 + m && y > R.vy0 - m && y < R.vy1 + m; }
function decNearest(R, L, m, cap) { const cx = (R.vx0 + R.vx1) / 2, cy = (R.vy0 + R.vy1) / 2, a = L.filter((q) => decInView(R, q.x, q.y, m));
  return a.length <= cap ? a : a.sort((p, q) => Math.hypot(p.x - cx, p.y - cy) - Math.hypot(q.x - cx, q.y - cy)).slice(0, cap); }
function decEmit(R, L, alpha, post) {   // puffs rising from each emitter in view (the nearest within the budget); post: at night, after the light's
  // multiply, only their light tops, faint — v256 review: the night's multiply took the smoke's dark body and the dark roof under it to the same black
  const { proj, E, sc } = R, S0 = typeof fxSprites === 'function' && VFX.on ? fxSprites() : false, t = (W.cycle || 0) + (alpha || 0), w = DECORV.wind, n = post ? decNight(R) : 0;
  const S = S0 && { steam: decFxSpr(S0, 'steam'), smoke: decFxSpr(S0, 'smoke') }, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;   // (soft puffs whatever the frame left)
  for (const q of L) { const M = PROP[q.k].emiter, spr = S && (M.czastka === 'dym' ? S.steam : decPara() || S.steam);   // (steam: a white puff of its own)
    for (let k = 0; k < M.n; k++) { const a = (t / M.okres + k / M.n + q.ph) % 1, z = q.z + M.wznos * a, dr = M.wiatr * a * M.wznos * 0.8;
      const [px, py] = proj(q.x + w[0] * dr, q.y + w[1] * dr, z), al = M.a * (a < 0.12 ? a / 0.12 : 1) * (1 - a);
      const r = Math.min(DECORV.rmax * sc, (M.r[0] + (M.r[1] - M.r[0]) * a) * sc * persS(E, Math.min(z, E * 0.6)));   // (a puff near the eye: no screenful)
      if (r < 0.6 || al < 0.02) continue; g.globalAlpha = al;
      if (spr) { const dk = M.czastka === 'dym', A = S.smoke;   // (a dark body and a light top: it reads on a light roof and on dark asphalt alike)
        if (post) { g.globalAlpha = Math.min(1, al * DECORV.nightTop * n); g.drawImage(decPara() || spr, px - r * 0.8, py - r * 0.9, 1.6 * r, 1.6 * r); continue; }   // (after the light)
        g.globalAlpha = al * (dk ? 1 : 0.3); g.drawImage(A, px - r, py - r, 2 * r, 2 * r); g.globalAlpha = al * (dk ? 0.55 : 1);
        g.drawImage(spr, px - r * 0.8, py - r * 0.9, 1.6 * r, 1.6 * r); } else { g.fillStyle = PROP[q.k].warianty[0][0]; g.beginPath(); g.arc(px, py, r * 0.7, 0, 6.283); g.fill(); } }
    if (!post) DECORV.emitted++; }
  g.globalAlpha = 1; g.imageSmoothingEnabled = sm; }
function decGlow(R) {   // the light pass at night: each neon's board and the pavement under it in its colour (a flickering one goes dark with it)
  const n = decNight(R); DECORV.spill.length = 0; if (!(n > 0) || !DECOR.on) return; const { proj, sc, s2 } = R, faces = new Map();
  for (const q of decNearest(R, decLists().neon, 1.5, DECORV.cap.glow)) { const N = PROP[q.k].noc, on = decFlick(q, W.cycle || 0), col = decHex(decVar(q)[1]);
    if (on < 0.05) continue; if (!faces.has(q.F)) faces.set(q.F, decFaces(R, q.F)); if (!faces.get(q.F)[q.e]) continue;   // (a wall turned away: its own roof
    // covers the pavement there — no coloured light on that roof)
    const [bx, by] = proj(...decWallPt(q, q.u, q.z + q.h / 2, PROP[q.k].gl)); glow(bx * s2, by * s2, N.r * sc * s2, col, N.a * n * on);
    const [gx, gy] = decPt(q.F, q.e, q.u, 0.55), [px, py] = proj(gx, gy, 0); glow(px * s2, py * s2, N.ziemia * sc * s2, col, N.a * 0.6 * n * on); DECORV.glows++;
    DECORV.spill.push([bx, by, px, py, col, n * on]); } }
function decSpill(R) {   // after the light's multiply (v256 review: the coloured light on the pavement drowned in the sodium lamps' white): the neon's
  // colour added over the lit picture — a halo at the board and a pool on the pavement in front of it, from decGlow's list of this frame
  const L = DECORV.spill; if (!L.length) return; const { sc } = R, S = DECORV.spillA; g.save(); g.globalCompositeOperation = 'lighter';
  const pool = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
    gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  for (const [bx, by, px, py, col, a] of L) { pool(px, py, S.ground * sc, col, S.aGround * a); pool(bx, by, S.board * sc, col, S.aBoard * a); }
  g.restore(); L.length = 0; }
// A1-lite: this module's draw layers (render.js finds them by rank)
function layer_1960_decoBags(R) { if (DECOR.on) for (const q of decNearest(R, decLists().bags, 0.6, 400)) decRecipe(R, q, 0); }   // M4: rubbish bags, under the actors
function layer_2490_decoSteam(R) { if (DECOR.on) decEmit(R, decNearest(R, decLists().low, 1, DECORV.cap.emit >> 1), R.alpha); }   // M4: the manholes' steam, before the buildings
function layer_3450_decoSmoke(R) { if (DECOR.on) decEmit(R, decNearest(R, decLists().high, 2.5, DECORV.cap.emit), R.alpha); }   // M4: chimney smoke, vents' steam, over the roofs
function layer_5500_decoGlow(R) { decGlow(R); }   // M4 (Z371): the neons at night
function layer_7010_decoSpill(R) { decSpill(R); }   // M4 (Z371): their colour over the lit picture (the pavement under them)
function layer_7020_decoSmokeNight(R) {   // M4: at night the chimneys' smoke lit faintly over the dark picture (its light tops only)
  if (DECOR.on && decNight(R) > 0 && R.L && R.L.lit && !R.L.flat) decEmit(R, decNearest(R, decLists().high, 2.5, DECORV.cap.emit).filter((q) => PROP[q.k].emiter.czastka === 'dym'), R.alpha, true); }
function hud_2398_wyp(c) {   // M4: the legend's line with the whole map open (M) — what fills the town, where to see it
  if (!DECOR.on || typeof miniMode !== 'function' || miniMode() !== 'big') return;
  const t = 'Miasto: neony nocą (co któryś miga), schody przeciwpożarowe przy blokach — strzałkami na dach, klimatyzatory, graffiti, dym z kominów, para ze studzienek, '
    + 'worki ze śmieciami (scenki „wyp-…”)';
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (the legend's next line, view_minimap.js)
  g.save(); g.font = `600 ${Math.round(fs * 0.72)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#e8c27a';
  g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
// v256 review: the board's decorations built while the page loads (35–55 ms on the laptop, far more on a phone) — not inside the first drawn frame
if (typeof window === 'object' && window && DECOR.on) decorItems();
