// @furki rank=1720 view
// furki sandbox — Z279 (Michał 18.12 20:41: „efekty pikselowe podczas strzałów i uderzeń pocisków”; 22:13: „Prosząc o efekty zderzeń (pikselowe)…”,
// D221): the shooting effects drawn as crisp pixels. Z271 (D212) read „pikselowe” as a complaint and drew them smooth; he asked for pixel ones.
// The same particles as Z271 (view_fx.js: the pool, the impacts read off the steps, the muzzle flashes, the blasts, the flamer, the fires' smoke),
// drawn as square pixels of one size — FXPIX.b of a block (the world's scale: a pixel is the same piece of street at every zoom) — on a grid
// fixed to the ground (a particle moves by whole pixels, at whole screen pixels), with smoothing off and from small palettes: warm fire, sparks,
// smoke greys, dust, blood, chips, glass. A round puff is a pixel disc with a ragged rim (a hash, not Math.random), made once per palette and
// size and stamped scaled by a whole number; a spark, a tracer, a muzzle flash, a blast's ring — rows of pixels. Alpha in FXPIX.alpha steps.
// FXPIX.on false (?fxpix=0): Z271's smooth look; ?fx=0: v234's. View only, nothing in W is written.
const FXPIX = { on: true, b: 1 / 32, nmax: 44, alpha: 5, cache: new Map(), P: 4, gx: 0, gy: 0, la: -1, lc: '', ring: 96 };   // (la, lc: the pass's last alpha and colour)
try { const q = new URLSearchParams(location.search); if (q.get('fxpix') === '0') FXPIX.on = false; } catch (e) { FXPIX.on = true; }   // (headless: on)
const PIXPAL = {   // name: centre → rim
  hot: ['#fffbe6', '#ffe08a', '#ff9a3c', '#d8561c'], fire: ['#ffe07a', '#ffa040', '#e8642a', '#a83a1c'], smoke: ['#5c5550', '#4b4541', '#3b3633'],
  steam: ['#b8b1a7', '#9c948b'], dust: ['#d8c8a8', '#bfab89', '#a29072'], blood: ['#ac170f', '#88110c', '#650b08'], spark: ['#ffffff', '#fff2a8', '#ffb347'],
  chip: ['#5c524a', '#3f3833'], glass: ['#f2fdff', '#c4e8f4', '#9fd0e4'] };
const PIXSPARK = ['#ffb347', '#fff2a8', '#ffffff'];   // a spark's row, tail → head
const PIXCOL = { ring: '#ffe2aa', body: '#46423e', tail: '#ffe08a', trHead: '#fffbe6', trMid: '#ffd27a', trTail: '#ff9a3c', gib: '#a8160f' };
const pixHash = (i, j, s) => { let h = Math.imul(i * 374761393 + j * 668265263 + s * 2246822519, 1274126177) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
function pixDisc(name, n) {   // a pixel disc n pixels across in the palette name (1 canvas pixel = 1 effect pixel), once; null: no canvas here
  const key = name + n; let c = FXPIX.cache.get(key); if (c !== undefined) return c; c = null;
  if (typeof document !== 'undefined' && document && typeof document.createElement === 'function') { c = document.createElement('canvas'); c.width = n; c.height = n;
    const x = c.getContext && c.getContext('2d'), pal = PIXPAL[name] || PIXPAL.dust, h = n / 2;
    if (!x) c = null; else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = Math.hypot(i + 0.5 - h, j + 0.5 - h) / h;
      if (n > 2 && (r > 1 || (r > 0.7 && pixHash(i, j, n) < (r - 0.7) / 0.3))) continue;   // the ragged rim
      x.fillStyle = pal[Math.min(pal.length - 1, Math.floor(Math.min(r, 0.999) * pal.length))]; x.fillRect(i, j, 1, 1); } }
  FXPIX.cache.set(key, c); return c; }
function pixGrid(X, Y, sc) {   // the frame's pixel and its grid, fixed to the ground (whole screen pixels)
  const P = Math.max(2, Math.round(sc * FXPIX.b)); FXPIX.P = P; FXPIX.gx = ((Math.round(X(0)) % P) + P) % P; FXPIX.gy = ((Math.round(Y(0)) % P) + P) % P; return P; }
const pixSX = (v) => FXPIX.gx + Math.round((v - FXPIX.gx) / FXPIX.P) * FXPIX.P, pixSY = (v) => FXPIX.gy + Math.round((v - FXPIX.gy) / FXPIX.P) * FXPIX.P;
const pixA = (a) => (a >= 1 ? 1 : Math.ceil(a * FXPIX.alpha - 1e-6) / FXPIX.alpha);   // alpha in steps
function pixCell(g, x, y, col, a) {   // one pixel at the screen point (x, y), snapped
  if (a <= 0.004) return; const q = pixA(a); if (q !== FXPIX.la) { g.globalAlpha = q; FXPIX.la = q; } if (col !== FXPIX.lc) { g.fillStyle = col; FXPIX.lc = col; }
  g.fillRect(pixSX(x - FXPIX.P / 2), pixSY(y - FXPIX.P / 2), FXPIX.P, FXPIX.P); }
function pixPuff(g, name, x, y, d, a) {   // a round puff d screen pixels across: a pixel disc of whole pixels
  if (a <= 0.004) return; const P = FXPIX.P, n = Math.max(1, Math.min(FXPIX.nmax, Math.round(d / P))), S = pixDisc(name, n);
  if (!S) { pixCell(g, x, y, (PIXPAL[name] || PIXPAL.dust)[0], a); return; }
  const q = pixA(a); if (q !== FXPIX.la) { g.globalAlpha = q; FXPIX.la = q; } g.drawImage(S, pixSX(x - n * P / 2), pixSY(y - n * P / 2), n * P, n * P); }
function pixLine(g, x0, y0, x1, y1, cols, a, wide, mx = 24) {   // a row of pixels from (x0, y0) to (x1, y1): cols — the tail's third, the middle, the head
  const P = FXPIX.P, m = Math.max(1, Math.min(mx, Math.round(Math.hypot(x1 - x0, y1 - y0) / P))), pl = Math.hypot(y0 - y1, x1 - x0) || 1, ox = (y0 - y1) / pl * P, oy = (x1 - x0) / pl * P;
  let lx = NaN, ly = NaN;
  for (let k = 0; k <= m; k++) { const t = k / m, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, sx = pixSX(x - P / 2), sy = pixSY(y - P / 2);
    if (sx === lx && sy === ly) continue; lx = sx; ly = sy;   // (two samples in one pixel: drawn once)
    const col = cols[Math.min(cols.length - 1, Math.floor(t * cols.length * 0.999))], al = a * (0.45 + 0.55 * t);
    pixCell(g, x, y, col, al); if (wide) pixCell(g, x + ox, y + oy, col, al); } }
function pixFlash(g, x, y, rot, L, a) {   // the muzzle flash: a tongue of pixels along rot (the world's angle: screen y down), a white core
  const P = FXPIX.P, ux = Math.cos(rot), uy = -Math.sin(rot), n = Math.max(2, Math.round(L * 0.75 / P)), pal = PIXPAL.hot;
  for (let k = 0; k <= n; k++) { const t = k / n, cx = x + ux * k * P, cy = y + uy * k * P, col = pal[Math.min(3, Math.floor(t * 4))];
    pixCell(g, cx, cy, col, a); if (t < 0.4) { pixCell(g, cx - uy * P, cy + ux * P, col, a); pixCell(g, cx + uy * P, cy - ux * P, col, a); } }
  for (const s of [-0.75, 0.75]) { const vx = Math.cos(rot + s), vy = -Math.sin(rot + s); for (let k = 1; k <= Math.max(1, n >> 2); k++) pixCell(g, x + vx * k * P, y + vy * k * P, pal[1], a); }
  pixCell(g, x, y, '#ffffff', a); }
function pixSpark(g, hx, hy, tx, ty, a) { pixLine(g, tx, ty, hx, hy, PIXSPARK, a, false, 4); }   // a spark: a short row, white at its head
function pixBegin(g, X, Y, sc) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; pixGrid(X, Y, sc); FXPIX.la = -1; FXPIX.lc = ''; return sm; }
function pixParts(g, now, X, Y, sc, glow, b) {   // the pool's particles of one pass (view_fx.js fxParts), as pixels
  for (const q of VFX.P) { if (q.glow !== glow || !q.life) continue; const a = now - q.t0; if (a < 0 || a >= q.life) continue;
    const u = a / q.life, s = a * (1 - q.drag * u * 0.5), wx = q.x + q.vx * s, wy = q.y + q.vy * s; if (wx < b.vx0 || wx > b.vx1 || wy < b.vy0 || wy > b.vy1) continue;
    const e = 1 - (1 - u) * (1 - u), r = (q.r0 + (q.r1 - q.r0) * e) * sc, al = q.a0 * (q.kind === 1 ? (1 - u) * (1 - u) : 1 - u) * (u < 0.08 && q.spr === 'smoke' ? u / 0.08 : 1);
    if (q.kind === 2) { pixFlash(g, X(wx), Y(wy), q.rot, q.r0 * sc, al); continue; }
    if (q.kind === 1) { const v = 1 - q.drag * u; pixSpark(g, X(wx), Y(wy), X(wx - q.vx * v * 2.2), Y(wy - q.vy * v * 2.2), al); continue; }
    pixPuff(g, q.spr, X(wx), Y(wy), Math.max(FXPIX.P, 2 * r), al); } }
// view_fx.js drawFxLit with FXPIX on: the fires' smoke and the pool's lit particles (dust, chips, blood, smoke) as pixels — under the night
function pixFxLit(R) {
  const { X, Y, sc, alpha } = R, now = (W.cycle || 0) - 1 + (alpha ?? 1), sm = pixBegin(g, X, Y, sc);
  for (const q of W.smoke) { if (q.x < R.vx0 || q.x > R.vx1 || q.y < R.vy0 || q.y > R.vy1) continue;
    const r = (q.fire ? (q.big ? 0.22 : 0.1) + q.t * 0.012 : 0.1 + q.t * 0.018) * sc, a = q.fire ? 0.9 * (1 - q.t / 18) : 0.6 * (1 - q.t / 40);
    pixPuff(g, q.fire ? 'fire' : 'smoke', X(q.x + (q.s - 0.5) * 0.1), Y(q.y), 1.9 * r, a); }
  pixParts(g, now, X, Y, sc, false, R); fxEndPass(g, sm); return true; }
// view_fx.js drawFxGlow with FXPIX on: tracers, rockets, flames, the blasts' rings, the bright particles, sparks, flying parts — unlit
function pixFxGlow(c) {
  const { X, Y, sc } = c, al = c.alpha ?? 1, now = (W.cycle || 0) - 1 + al, sm = pixBegin(g, X, Y, sc), P = FXPIX.P;
  for (const s of W.shots || []) { const w = WEAPON[s.w]; if (!w || s.x < c.vx0 || s.x > c.vx1 || s.y < c.vy0 || s.y > c.vy1) continue;
    const sp = Math.hypot(s.vx, s.vy), hx = s.x - s.vx * (1 - al), hy = s.y - s.vy * (1 - al), k = w.kind;
    if (k === 'flame') { const u = Math.min(1, Math.max(0, 1 - s.left / Math.max(0.1, w.range - (w.start || 0)))), r = (0.1 + s.t * 0.011) * sc, j = ((s.t * 7) % 5 - 2) * 0.012;
      pixPuff(g, 'fire', X(hx + j), Y(hy - j), 1.8 * r, 0.95 * (1 - 0.5 * u)); if (u < 0.4) pixPuff(g, 'hot', X(hx), Y(hy), r, 1 - u / 0.4);
      if (u > 0.65) pixPuff(g, 'smoke', X(hx + 0.03), Y(hy + 0.05), 2 * r, (u - 0.65) * 1.4); continue; }
    if (!sp) { if (k === 'rocket') pixPuff(g, 'hot', X(s.x), Y(s.y), 2 * P, 1); else pixCell(g, X(s.x), Y(s.y), PIXCOL.trHead, 1); continue; }   // (a guest's: no speed)
    const ux = s.vx / sp, uy = s.vy / sp, flown = Math.max(0, w.range - s.left);
    if (k === 'rocket') { const L = Math.min(s.w === 'shell' ? 0.22 : 0.3, flown + 0.05);   // the rocket's body two pixels wide, its hot tail
      pixLine(g, X(hx - ux * L), Y(hy - uy * L), X(hx), Y(hy), [PIXCOL.body], 1, true); pixPuff(g, 'hot', X(hx - ux * L), Y(hy - uy * L), (s.w === 'shell' ? 2 : 3) * P, 1); continue; }
    const L = Math.min(sp * 1.2, flown + 0.1);   // a tracer: a row of pixels, hot at its head
    pixLine(g, X(hx - ux * L), Y(hy - uy * L), X(hx), Y(hy), [PIXCOL.trTail, PIXCOL.trMid, PIXCOL.trHead], 1, false); }
  for (const b of W.blasts) { if (b.t >= 16 || b.x < c.vx0 - 3 || b.x > c.vx1 + 3 || b.y < c.vy0 - 3 || b.y > c.vy1 + 3) continue; const u = (b.t + al) / 16;   // the shock ring
    const rr = (0.3 + (b.t + al) * 0.16) * sc, m = Math.min(FXPIX.ring, Math.ceil(2 * Math.PI * rr / P)), cx = X(b.x), cy = Y(b.y), s0 = Math.round(b.x * 31 + b.y * 17) | 0;
    g.globalAlpha = FXPIX.la = pixA(0.6 * (1 - u) * (1 - u)); g.fillStyle = FXPIX.lc = PIXCOL.ring; g.beginPath();
    for (let k = 0; k < m; k++) { if (pixHash(k, s0, 7) < u * 0.7) continue; const an = 2 * Math.PI * k / m;
      g.rect(pixSX(cx + Math.cos(an) * rr - P / 2), pixSY(cy + Math.sin(an) * rr - P / 2), P, P); }
    if (g.globalAlpha > 0.004) g.fill(); }
  pixParts(g, now, X, Y, sc, true, c);
  for (const s of W.sparks) { const u = (s.t + al) / 10; if (u >= 1) continue; pixSpark(g, X(s.x), Y(s.y), X(s.x - s.vx * 4), Y(s.y - s.vy * 4), 1 - u); }   // K23
  for (const q of W.gibs) { const x = X(q.x), y = Y(q.y), col = q.col === 'red' ? PIXCOL.gib : MAT.ped[q.col] || PIXCOL.gib;   // K38: flying parts — a chunk, a drop behind
    pixCell(g, x, y, col, 1); pixCell(g, x + P, y, col, 1); pixCell(g, x, y + P, col, 1); pixCell(g, x - (q.vx || 0) * sc * 2, y + (q.vy || 0) * sc * 2, PIXCOL.gib, 0.8); }
  fxEndPass(g, sm); return true; }
