// @furki rank=1991 view
// furki — Z483 KINO (Michał 29.12 01:52–01:56: „wzorem gier z lat 90 moglbys nakrecic cutscenke? … zrobmy INTRO wybierane z opcji w menu
// glownym albo CREDITS. Michal Kakol i Claude... dumnie prezentuja…”; the story and the title's entrance are his, view_kino_dane.js). The player
// of the intro film and the credits: a software 3D renderer of the 90s kind into a 320×200 picture — meshes built in code, perspective,
// back faces culled, the painter's order (faces sorted by depth), flat shading from the sodium lamps and the traffic light, then the picture
// quantised to a fixed 64-colour amber night palette with a 4×4 Bayer dither, scaled up nearest-neighbour and shown through a CRT pass
// (WebGL: scanlines, a curved tube, bloom on the lights, a slight colour fringe, a vignette, a faint flicker; without WebGL a 2D canvas with
// scanlines only; C turns the tube on and off). The characters move by keyframed skeleton poses held at 15 frames a second (the camera moves
// at 30), as the era's rotoscoped films. A synth score and the effects in WebAudio (muted with the start screen's DŹWIĘK: NIE). Any key, a tap
// or a pad button goes to the next part (the film → the title → the credits → back), Esc back to the menu at once. View layer only: nothing
// here reads or writes the world W — it does not change the simulation (golden traces). Pure where it can be: kinoRender(f) draws frame f
// from nothing but f (the node test runs every shot frame by frame and compares the pictures of two runs).
// Michał 29.12 14:07: „To jest piosenka do podłożenia pod intro! … weź z niego dźwięk od początku do końca w 1:36 na końcu zastosuj fadeout”:
// his song „Miasto grzechu” (audio/intro_muzyka.mp3, 0:00–1:36 faded out) plays under the film instead of the synth score, at f/FPS seconds
// (a skip or a seek moves it too; CREDITS: its tail from the roll); loaded only when the film starts; no file — the synth score (D1760).
const KINO = { W: 320, H: 200, FPS: 30, AFPS: 15, st: null, crt: true, hold: false, DIT: 22, el: null, gl: null, c2: null, fb: null };
// (W×H: the era's VGA mode; FPS: the film's frames; AFPS: the characters' held frames; DIT: the dither's amplitude in 0..255 levels)
// v275m (D1976, Z332 E2): the credits name the version, the code's licence and the song's rights — KWYD.lic is release_official.mjs's RELEASE
// (ze2_official_test checks they agree); the version from the page's title „FURKI — vNNN” (the start screen's page; intro.html has none: no line)
// v280d (D2342): the release's name before the page's version — „WERSJA 1.0 (V280)”; KWYD.wyd = release_official.mjs WYDANIE (ze2_official_test)
const KWYD = { lic: 'KOD I TEKSTY GRY: LICENCJA MIT, 2026 K4K0L', song: 'PIOSENKA POZA MIT: WSZELKIE PRAWA ZASTRZEŻONE', wyd: '1.0' };
const kinoWersja = () => { const m = /\bv(\d+)\b/.exec(typeof document === 'object' && document ? String(document.title || '') : '');
  return m ? (KWYD.wyd ? `WERSJA ${KWYD.wyd} (V${m[1]})` : `WERSJA V${m[1]}`) : ''; };
const kRollH = () => KROLL.reduce((y, [s, k]) => { const px = k === 'big' ? 5 : k === 'big2' ? 3 : 1; return y + (k ? px * 7 + (k === 'h' ? 3 : 5) + (px > 2 ? 6 : 0) : 8); }, 0);
// (the roll's height as kOver lays it out; its speed: the last line ends where the 42 lines of v274 ended at 0.55 px a frame, whatever is added)
const KPAL = ('000000 0a0910 121019 1b1622 261e2c 342838 1a2238 2a3450 161311 221d1a 2e2723 3d342e 4e433b 615349 78675a 93806f b09b86 d1bda5 '
  + '1e1006 34190a 4d250c 6a320e 8a4210 aa5414 c66a1c de8428 f09e3a ffb855 ffd283 ffecbf 2c0806 46100a 621a10 802616 a03420 c04428 e05a30 '
  + 'ff3a1a ff9a78 3e2418 643a26 8e5638 b87a54 dca27a 0e1220 18203a 263252 3a4a72 56689a 14222a 23404a 3c6670 6a9aa0 a8d0d0 e6fbf6 062a10 '
  + '0e5a24 1c9a3e 46e070 b4ffc8 f4f0e4 ffffff c8c4bc 4a6ab0').split(' ').map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
// (64 colours: night blues, warm greys, the sodium amber ramp, the car's cherry reds, skin, the tracksuit's navy, glass, the lights' greens, whites)
const KBAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let KLUT = null;
function kinoLut() {   // the nearest palette colour of every 5-bit RGB cube cell (weighted RGB distance)
  if (KLUT) return KLUT; KLUT = new Uint8Array(32768);
  for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) { const R = r * 8.226, G = g * 8.226, B = b * 8.226; let bi = 0, bd = Infinity;
    for (let i = 0; i < KPAL.length; i++) { const p = KPAL[i], dr = R - p[0], dg = G - p[1], db = B - p[2], rm = (R + p[0]) / 2;
      const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db; if (d < bd) { bd = d; bi = i; } }
    KLUT[(r << 10) | (g << 5) | b] = bi; }
  return KLUT; }
function kinoBuf() {   // the frame's buffers: c — linear RGB 0..255 floats; o — the overlay's palette indices (255: none); q — the quantised picture
  if (!KINO.fb) { const n = KINO.W * KINO.H; KINO.fb = { c: new Float32Array(n * 3), o: new Uint8Array(n), q: new Uint8Array(n), shake: [0, 0] }; }
  return KINO.fb; }
function kClear(col) { const B = kinoBuf(), c = B.c; for (let i = 0; i < c.length; i += 3) { c[i] = col[0]; c[i + 1] = col[1]; c[i + 2] = col[2]; } B.o.fill(255); }
function kSpan(y, xa, xb, col, a, mode) {   // one row of a fill: mode 0 opaque, 1 alpha a, 2 additive (× a)
  const c = KINO.fb.c; let i = (y * KINO.W + xa) * 3; const e = (y * KINO.W + xb) * 3, r = col[0], g = col[1], b = col[2];
  if (mode === 0) for (; i <= e; i += 3) { c[i] = r; c[i + 1] = g; c[i + 2] = b; }
  else if (mode === 1) { const k = 1 - a; for (; i <= e; i += 3) { c[i] = c[i] * k + r * a; c[i + 1] = c[i + 1] * k + g * a; c[i + 2] = c[i + 2] * k + b * a; } }
  else for (; i <= e; i += 3) { c[i] += r * a; c[i + 1] += g * a; c[i + 2] += b * a; } }
const KXS = [];
function kPoly(P, col, a = 1, mode = 0) {   // a polygon (flat [x0, y0, x1, y1, …], screen px) filled by scanlines at pixel centres, even–odd
  const W = KINO.W, H = KINO.H, n = P.length >> 1; if (n < 3) return; let y0 = Infinity, y1 = -Infinity;
  for (let i = 1; i < P.length; i += 2) { if (P[i] < y0) y0 = P[i]; if (P[i] > y1) y1 = P[i]; }
  const ys = Math.max(0, Math.ceil(y0 - 0.5)), ye = Math.min(H - 1, Math.floor(y1 - 0.5));
  for (let y = ys; y <= ye; y++) { const sy = y + 0.5; KXS.length = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) { const yi = P[2 * i + 1], yj = P[2 * j + 1];
      if ((yi > sy) !== (yj > sy)) KXS.push(P[2 * i] + (sy - yi) * (P[2 * j] - P[2 * i]) / (yj - yi)); }
    if (KXS.length > 2) KXS.sort((p, q) => p - q); else if (KXS.length === 2 && KXS[0] > KXS[1]) { const t = KXS[0]; KXS[0] = KXS[1]; KXS[1] = t; }
    for (let k = 0; k + 1 < KXS.length; k += 2) { const xa = Math.max(0, Math.ceil(KXS[k] - 0.5)), xb = Math.min(W - 1, Math.ceil(KXS[k + 1] - 0.5) - 1);
      if (xb >= xa) kSpan(y, xa, xb, col, a, mode); } } }
function kRect(x, y, w, h, col, a = 1, mode = 0) { kPoly([x, y, x + w, y, x + w, y + h, x, y + h], col, a, mode); }
function kDisc(cx, cy, r, col, a = 1, mode = 0) {   // a filled circle (a 2D glow, smoke, a halo)
  const y0 = Math.max(0, Math.ceil(cy - r - 0.5)), y1 = Math.min(KINO.H - 1, Math.floor(cy + r - 0.5));
  for (let y = y0; y <= y1; y++) { const dy = y + 0.5 - cy, h = r * r - dy * dy; if (h <= 0) continue; const w = Math.sqrt(h);
    const xa = Math.max(0, Math.ceil(cx - w - 0.5)), xb = Math.min(KINO.W - 1, Math.ceil(cx + w - 0.5) - 1); if (xb >= xa) kSpan(y, xa, xb, col, a, mode); } }
function kGlow(cx, cy, r, col, a = 1) { for (let k = 4; k >= 1; k--) kDisc(cx, cy, r * k / 4, col, a * 0.32, 2); }   // a soft additive halo
function kLine(x0, y0, x1, y1, col, a = 1, mode = 2) {   // a thin line (rain), one pixel a step
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let k = 0; k <= n; k++) { const x = Math.floor(x0 + (x1 - x0) * k / n), y = Math.floor(y0 + (y1 - y0) * k / n);
    if (x >= 0 && y >= 0 && x < KINO.W && y < KINO.H) kSpan(y, x, x, col, a, mode); } }
// ---- the overlay: text and the letterbox in exact palette colours, over the quantised picture
function kDot(x, y, idx, lv = 16) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= KINO.W || y >= KINO.H) return;
  if (lv >= 16 || KBAYER[(y & 3) * 4 + (x & 3)] < lv) KINO.fb.o[y * KINO.W + x] = idx; }
function kORect(x, y, w, h, idx, lv = 16) { for (let j = Math.max(0, y | 0); j < Math.min(KINO.H, (y + h) | 0); j++) for (let i = Math.max(0, x | 0); i < Math.min(KINO.W, (x + w) | 0); i++) kDot(i, j, idx, lv); }
function kTxtW(s, px) { return [...s].length * 6 * px - px; }
function kTxt(s, x, y, px, idx, lv = 16, shadow = 0) {   // the start screen's 5×7 pixel font (view_title.js PIXF) into the overlay; lv < 16: a dithered fade
  if (typeof PIXF !== 'object' || !PIXF) return 0; const put = (dx, dy, k) => ({ fillStyle: 0,
    fillRect(X, Y, w, h) { for (let j = 0; j < Math.max(1, Math.round(h)); j++) for (let i = 0; i < Math.max(1, Math.round(w)); i++) kDot(X + i + dx, Y + j + dy, this.fillStyle - 1000, lv); } });
  if (shadow >= 0) PIXF.text(put(Math.max(1, px >> 1), Math.max(1, px >> 1)), s, x, y, px, () => 1000 + shadow);
  return PIXF.text(put(0, 0), s, x, y, px, () => 1000 + idx); }
function kTxtC(s, y, px, idx, lv = 16, shadow = 0) { return kTxt(s, Math.round((KINO.W - kTxtW(s, px)) / 2), y, px, idx, lv, shadow); }
function kQuant() {   // the RGB buffer → palette indices (ordered dither), the overlay over it
  const B = kinoBuf(), L = kinoLut(), c = B.c, q = B.q, o = B.o, W = KINO.W, D = KINO.DIT;
  for (let y = 0, i = 0; y < KINO.H; y++) for (let x = 0; x < W; x++, i++) { if (o[i] !== 255) { q[i] = o[i]; continue; }
    const d = (KBAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * D, j = i * 3;
    const r = Math.max(0, Math.min(31, ((c[j] + d) / 8.226 + 0.5) | 0)), g = Math.max(0, Math.min(31, ((c[j + 1] + d) / 8.226 + 0.5) | 0)),
      b = Math.max(0, Math.min(31, ((c[j + 2] + d) / 8.226 + 0.5) | 0));
    q[i] = L[(r << 10) | (g << 5) | b]; }
  return q; }
// ---- 3D: 3×4 matrices [r00 r01 r02 tx r10 r11 r12 ty r20 r21 r22 tz]; x right, y up, z forward
const KD = Math.PI / 180;
const mI = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mT = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
const mRx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
const mRy = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; };
const mRz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
const mS = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
function mMul(A, B) { const R = new Array(12);
  for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) R[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c];
    R[r * 4 + 3] = A[r * 4] * B[3] + A[r * 4 + 1] * B[7] + A[r * 4 + 2] * B[11] + A[r * 4 + 3]; }
  return R; }
const mAll = (...L) => L.reduce((A, B) => mMul(A, B));
const mP = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2] + M[3], M[4] * v[0] + M[5] * v[1] + M[6] * v[2] + M[7], M[8] * v[0] + M[9] * v[1] + M[10] * v[2] + M[11]];
const mV = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[4] * v[0] + M[5] * v[1] + M[6] * v[2], M[8] * v[0] + M[9] * v[1] + M[10] * v[2]];
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vN = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vL = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// ---- meshes: { v: [[x, y, z]], f: [{ i: [vertex indices], c: [r, g, b] albedo 0..1, e: emissive [r, g, b] 0..255, n: outward normal, two, a, add }] }
function kMesh() { return { v: [], f: [] }; }
function kFace(m, pts, col, o = {}, centre = null) {   // a face from points; its normal points away from the piece's centre (no winding to keep)
  const b = m.v.length; for (const p of pts) m.v.push(p);
  let n = [0, 0, 0]; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); }
  n = vN(n); const ctr = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length, s[2] + p[2] / pts.length], [0, 0, 0]);
  const out = o.out || (centre ? vSub(ctr, centre) : null); if (out && vDot(n, out) < 0) n = [-n[0], -n[1], -n[2]];
  m.f.push({ i: pts.map((_, k) => b + k), c: col, e: o.e || null, n, two: !!o.two, a: o.a ?? 1, add: !!o.add, bias: o.bias || 0, tag: o.tag || null });
  return m; }
function kBox(m, x0, x1, y0, y1, z0, z1, col, o = {}) {   // an axis box; o.skip: '+x-x+y-y+z-z' faces left out, o.top/o.side/o.front colours
  const C = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], sk = o.skip || '';
  const F = [['-x', [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]], ['+x', [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]],
    ['-y', [[x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]]], ['+y', [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]],
    ['-z', [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]], ['+z', [[x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [x1, y0, z1]]]];
  for (const [k, P] of F) if (!sk.includes(k)) kFace(m, P, (k === '+y' && o.top) || (k[1] === 'z' && o.front) || ((k[1] === 'x') && o.side) || col, k[1] === 'z' && o.frontE ? { ...o, e: o.frontE } : o, C);   // (o.frontE: the z faces glow on their own)
  return m; }
function kTaper(m, y0, y1, w0, d0, w1, d1, col, o = {}) {   // a tapered box along y (a limb, a torso): y0's section w0 × d0, y1's w1 × d1, about x = 0, z = o.z || 0
  const z = o.z || 0, x = o.x || 0, A = [[-w0 / 2, y0, -d0 / 2], [w0 / 2, y0, -d0 / 2], [w0 / 2, y0, d0 / 2], [-w0 / 2, y0, d0 / 2]].map((p) => [p[0] + x, p[1], p[2] + z]);
  const B = [[-w1 / 2, y1, -d1 / 2], [w1 / 2, y1, -d1 / 2], [w1 / 2, y1, d1 / 2], [-w1 / 2, y1, d1 / 2]].map((p) => [p[0] + x, p[1], p[2] + z]);
  const C = [x, (y0 + y1) / 2, z], sk = o.skip || '';
  if (!sk.includes('a')) kFace(m, A, col, o, C); if (!sk.includes('b')) kFace(m, B, o.cap || col, o, C);
  for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; kFace(m, [A[k], A[q], B[q], B[k]], (k === 2 && o.front) || col, o, C); }
  return m; }
function kTaperN(m, y0, y1, r0, r1, n, col, o = {}) {   // an n-sided frustum along y (a rounder head): radii r0 at y0, r1 at y1 (o.sx, o.sz: an oval), about (o.x, o.z)
  const x = o.x || 0, z = o.z || 0, ax = o.sx || 1, az = o.sz || 1, A = [], B = [];
  for (let k = 0; k < n; k++) { const a = (k + 0.5) * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a); A.push([x + c * r0 * ax, y0, z + s * r0 * az]); B.push([x + c * r1 * ax, y1, z + s * r1 * az]); }
  const C = [x, (y0 + y1) / 2, z]; if (!o.noA) kFace(m, A, col, o, C); if (!o.noB) kFace(m, B, o.cap || col, o, C);
  for (let k = 0; k < n; k++) { const q = (k + 1) % n; kFace(m, [A[k], A[q], B[q], B[k]], col, o, C); }
  return m; }
function kCyl(m, axis, c, r, h, n, col, o = {}) {   // an n-sided prism of radius r and half length h about axis 'x' | 'y' | 'z' through c
  const P = (a, s) => { const u = Math.cos(a) * r, w = Math.sin(a) * r;
    return axis === 'x' ? [c[0] + s * h, c[1] + u, c[2] + w] : axis === 'y' ? [c[0] + u, c[1] + s * h, c[2] + w] : [c[0] + u, c[1] + w, c[2] + s * h]; };
  const A = [], B = []; for (let k = 0; k < n; k++) { const a = (k + 0.5) * 2 * Math.PI / n; A.push(P(a, -1)); B.push(P(a, 1)); }
  if (!o.noA) kFace(m, A, o.capA || col, o, c); if (!o.noB) kFace(m, B, o.capB || col, o, c);
  for (let k = 0; k < n; k++) { const q = (k + 1) % n; kFace(m, [A[k], A[q], B[q], B[k]], col, o, c); }
  return m; }
function kLoft(m, prof, hw, col, o = {}) {   // a side profile [[z, y]] (convex, round the outline) extruded across x: ±hw(y) at each point;
  // o.cols[k]: the strip from point k to k+1; o.sideCol: both side faces; o.noSide
  const L = prof.map(([z, y]) => [-hw(y), y, z]), R = prof.map(([z, y]) => [hw(y), y, z]);
  const C = [0, prof.reduce((s, p) => s + p[1], 0) / prof.length, prof.reduce((s, p) => s + p[0], 0) / prof.length];
  if (!o.noSide) { kFace(m, L, o.sideCol || col, { ...o, out: [-1, 0, 0] }); kFace(m, R, o.sideCol || col, { ...o, out: [1, 0, 0] }); }
  for (let k = 0; k < prof.length; k++) { const q = (k + 1) % prof.length; if (o.cols && o.cols[k] === null) continue;
    kFace(m, [L[k], L[q], R[q], R[k]], (o.cols && o.cols[k]) || col, o, C); }
  return m; }
function kMerge(...ms) { const m = kMesh(); for (const a of ms) { const b = m.v.length; m.v.push(...a.v); for (const f of a.f) m.f.push({ ...f, i: f.i.map((k) => k + b) }); } return m; }
function kVox(rows, s, col, o = {}) {   // the pixel font's glyph as cubes (rows of 5 bits, the top row first) — the title's 3D letters
  const m = kMesh(), on = (r, c) => r >= 0 && r < rows.length && c >= 0 && c < 5 && (rows[r] >> (4 - c)) & 1, d = o.d || s;
  for (let r = 0; r < rows.length; r++) for (let c = 0; c < 5; c++) if (on(r, c)) { const x0 = c * s, y0 = (rows.length - 1 - r) * s;
    const skip = (on(r, c - 1) ? '-x' : '') + (on(r, c + 1) ? '+x' : '') + (on(r - 1, c) ? '+y' : '') + (on(r + 1, c) ? '-y' : '');
    kBox(m, x0, x0 + s, y0, y0 + s, -d / 2, d / 2, col, { ...o, skip }); }
  return m; }
// ---- the camera and the frame's draw list
function kCam(p, look, fov = 50, roll = 0) {   // fov: horizontal, degrees
  const f = vN(vSub(look, p)); let r = vN(vX([0, 1, 0], f)); let u = vX(f, r);
  if (roll) { const c = Math.cos(roll * KD), s = Math.sin(roll * KD); const r2 = [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s]; u = vX(f, r2); r = r2; }
  return { p, r, u, f, fl: (KINO.W / 2) / Math.tan(fov * KD / 2), near: 0.05 }; }
function kToCam(C, w) { const d = vSub(w, C.p); return [vDot(d, C.r), vDot(d, C.u), vDot(d, C.f)]; }
function kProj(C, q) { const sh = KINO.fb.shake; return [KINO.W / 2 + q[0] * C.fl / q[2] + sh[0], KINO.H / 2 - q[1] * C.fl / q[2] + sh[1]]; }
function kClipNear(Q, near) {   // a polygon in camera space cut at z = near (Sutherland–Hodgman, one plane)
  const out = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], ia = a[2] >= near, ib = b[2] >= near;
    if (ia) out.push(a); if (ia !== ib) { const t = (near - a[2]) / (b[2] - a[2]); out.push(vL(a, b, t)); } }
  return out; }
function kScene() { return { L: [], items: [], amb: [0.06, 0.05, 0.07], fog: [16, 12, 18], fogK: 0.012, sky: null }; }
// (L: point lights { p, c: [r, g, b] 0..255 at 1 m, r: reach in metres }; amb: the ambient; fog: the haze colour and density a metre)
function kObj(S, mesh, M, o = {}) { S.items.push({ mesh, M, bias: o.bias || 0, tint: o.tint || null, dim: o.dim ?? 1 }); }
function kLight(S, f) {   // a face's colour: albedo × (ambient + lamps) + its own light — flat, once a face, at its centre
  const out = [S.amb[0] * 255, S.amb[1] * 255, S.amb[2] * 255];
  for (const l of S.L) { const d = vSub(l.p, f.ctr), dl = Math.hypot(d[0], d[1], d[2]) || 1; let k = (d[0] * f.wn[0] + d[1] * f.wn[1] + d[2] * f.wn[2]) / dl;
    if (f.two) k = Math.abs(k); if (k <= 0) continue; const at = Math.max(0, 1 - dl / l.r); const w = k * at * at;
    out[0] += l.c[0] * w; out[1] += l.c[1] * w; out[2] += l.c[2] * w; }
  return out; }
function kOff(P) { let l = 1, r = 1, t = 1, b = 1; for (let k = 0; k < P.length; k += 2) { if (P[k] >= 0) l = 0; if (P[k] <= KINO.W) r = 0; if (P[k + 1] >= 0) t = 0; if (P[k + 1] <= KINO.H) b = 0; }
  return l || r || t || b; }
function kRender(S, C, extra = []) {   // the scene through camera C into the RGB buffer: faces lit, culled, clipped, sorted far to near, filled
  const list = [];
  for (const it of S.items) { const M = it.M, V = it.mesh.v.map((v) => mP(M, v));
    for (const f of it.mesh.f) { const W3 = f.i.map((k) => V[k]), ctr = W3.reduce((s, p) => [s[0] + p[0] / W3.length, s[1] + p[1] / W3.length, s[2] + p[2] / W3.length], [0, 0, 0]);
      const wn = vN(mV(M, f.n)), toC = vSub(C.p, ctr), facing = vDot(wn, toC);
      if (facing <= 0 && !f.two) continue;
      const Q = kClipNear(W3.map((w) => kToCam(C, w)), C.near); if (Q.length < 3) continue;
      const P = []; let zs = 0; for (const q of Q) { const s = kProj(C, q); P.push(s[0], s[1]); zs += q[2]; }
      if (kOff(P)) continue;   // (wholly off the screen: no light, no sort)
      const z = zs / Q.length; let col;
      if (f.add || (f.e && !f.c)) col = f.e.slice();
      else { const lit = kLight(S, { ctr, wn: facing > 0 ? wn : [-wn[0], -wn[1], -wn[2]], two: f.two }); col = [f.c[0] * lit[0], f.c[1] * lit[1], f.c[2] * lit[2]];
        if (f.e) { col[0] += f.e[0]; col[1] += f.e[1]; col[2] += f.e[2]; } }
      if (it.tint) { col[0] *= it.tint[0]; col[1] *= it.tint[1]; col[2] *= it.tint[2]; }
      if (it.dim !== 1) { col[0] *= it.dim; col[1] *= it.dim; col[2] *= it.dim; }
      const fg = 1 - Math.exp(-z * S.fogK); if (!f.add) for (let k = 0; k < 3; k++) col[k] = col[k] * (1 - fg) + S.fog[k] * fg;
      list.push({ z: z - it.bias - f.bias, P, col, a: f.a, mode: f.add ? 2 : f.a < 1 ? 1 : 0 }); } }
  for (const e of extra) list.push(e);
  list.sort((p, q) => q.z - p.z);
  for (const e of list) { if (e.fn) e.fn(); else kPoly(e.P, e.col, e.a, e.mode); }
  return list.length; }
// sprites for the draw list: a square snapped to the 320×200 grid (glass, sparks, drops), a soft puff (smoke), a 3D line (rain)
function kSq(C, w, size, col, a = 1, mode = 0) { const q = kToCam(C, w); if (q[2] < C.near) return null; const s = kProj(C, q), px = Math.max(1, Math.round(size * C.fl / q[2]));
  const x = Math.round(s[0] - px / 2), y = Math.round(s[1] - px / 2); return { z: q[2], fn: () => kRect(x, y, px, px, col, a, mode) }; }
function kPuff(C, w, r, col, a) { const q = kToCam(C, w); if (q[2] < C.near) return null; const s = kProj(C, q), R = r * C.fl / q[2];
  return { z: q[2], fn: () => { kDisc(s[0], s[1], R, col, a * 0.55, 1); kDisc(s[0] - R * 0.2, s[1] - R * 0.25, R * 0.62, col, a * 0.45, 1); } }; }
function kGlowAt(C, w, r, col, a = 1) { const q = kToCam(C, w); if (q[2] < C.near) return null; const s = kProj(C, q);
  return { z: q[2] - 0.05, fn: () => kGlow(s[0], s[1], Math.max(1.5, r * C.fl / q[2]), col, a) }; }
function kSeg(C, a3, b3, col, a = 1) { let A = kToCam(C, a3), B = kToCam(C, b3); if (A[2] < C.near && B[2] < C.near) return null;
  if (A[2] < C.near) A = vL(A, B, (C.near - A[2]) / (B[2] - A[2])); if (B[2] < C.near) B = vL(B, A, (C.near - B[2]) / (A[2] - B[2]));
  const s = kProj(C, A), t = kProj(C, B); return { z: (A[2] + B[2]) / 2, fn: () => kLine(s[0], s[1], t[0], t[1], col, a, 2) }; }
// ---- a deterministic noise (no Math.random: frame f always looks the same)
function kH(i, k = 0) { let h = (i * 374761393 + k * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const kE = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };   // ease in–out
const kLerp = (a, b, t) => a + (b - a) * t;
// ---- skeletons: bones { n, p: parent's name, o: the joint's offset in the parent, m: the mesh }; a pose: { at: [x, y, z], yaw, j: { name: [rx, ry, rz] } }
// in degrees (rx > 0 swings a hanging limb forward)
function kRig(S, bones, pose, o = {}) {   // the bones' world matrices from the pose, each bone's mesh into the scene
  const BW = {}, base = mAll(mT(...pose.at), mRy((pose.yaw || 0) * KD), mRx((pose.pitch || 0) * KD), mRz((pose.roll || 0) * KD));
  for (const b of bones) { const a = (pose.j && pose.j[b.n]) || [0, 0, 0], P = b.p ? BW[b.p] : base;
    BW[b.n] = mAll(P, mT(...b.o), mRy(a[1] * KD), mRx(-a[0] * KD), mRz(a[2] * KD)); if (b.m && !(o.hide && o.hide.includes(b.n))) kObj(S, b.m, BW[b.n], o); }
  return BW; }
function kPoseAt(keys, t) {   // keyframes [[t, pose]] → the pose at t, eased between keys (numbers and arrays lerped)
  if (t <= keys[0][0]) return keys[0][1]; const L = keys[keys.length - 1]; if (t >= L[0]) return L[1];
  let i = 0; while (keys[i + 1][0] < t) i++; const [ta, A] = keys[i], [tb, B] = keys[i + 1], u = kE((t - ta) / (tb - ta));
  const mix = (a, b) => (Array.isArray(a) ? a.map((v, k) => kLerp(v, b ? b[k] : v, u)) : typeof a === 'number' ? kLerp(a, b ?? a, u) : a);
  const j = {}; for (const k of new Set([...Object.keys(A.j || {}), ...Object.keys(B.j || {})])) j[k] = mix((A.j || {})[k] || [0, 0, 0], (B.j || {})[k] || [0, 0, 0]);
  return { at: mix(A.at, B.at), yaw: mix(A.yaw || 0, B.yaw || 0), pitch: mix(A.pitch || 0, B.pitch || 0), roll: mix(A.roll || 0, B.roll || 0), j }; }
const kHeld = (f) => Math.floor(f * KINO.AFPS / KINO.FPS) * KINO.FPS / KINO.AFPS;   // the characters' frame: 15 a second, held
// ---- the film: kinoRender(f) → the quantised frame (view_kino_dane.js KFILM: the shots, the captions, the score)
function kinoShotAt(f) { const S = KFILM.shots; let a = 0; for (let i = 0; i < S.length; i++) { if (f < a + S[i].n) return { s: S[i], i, l: f - a, a }; a += S[i].n; }
  return null; }
function kinoLen() { return KFILM.shots.reduce((s, x) => s + x.n, 0); }
function kinoMarks() { const M = {}; let a = 0; for (const s of KFILM.shots) { if (s.mark) M[s.mark] = a; a += s.n; } M.end = a; return M; }
function kinoRender(f) {   // pure: frame f of the whole programme → KINO.fb.q (64-colour indices)
  const B = kinoBuf(), A = kinoShotAt(f); B.shake[0] = 0; B.shake[1] = 0; kClear([0, 0, 0]);
  if (A) A.s.draw(A.l, f, A.s);
  if (typeof KFILM.over === 'function') KFILM.over(f, A);   // the captions, the letterbox
  return kQuant(); }
function kinoHash(q) { let h = 2166136261; for (let i = 0; i < q.length; i++) { h ^= q[i]; h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }
// ---- the screen: an overlay over the page; WebGL's tube or a 2D canvas
const KCRT_VS = 'attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }';
const KCRT_FS = `precision mediump float; uniform sampler2D t; uniform float on; uniform float tm; uniform vec2 res; varying vec2 uv;
vec2 bend(vec2 p) { p = p * 2.0 - 1.0; vec2 o = abs(p.yx) / vec2(5.5, 4.5); p = p + p * o * o; return p * 0.5 + 0.5; }
void main() { vec2 q = mix(uv, bend(uv), on);
  if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec2 px = vec2(1.0 / 320.0, 1.0 / 200.0); float ca = on * 0.7 * length(q - 0.5);
  vec3 c = vec3(texture2D(t, q + vec2(px.x * ca, 0.0)).r, texture2D(t, q).g, texture2D(t, q - vec2(px.x * ca, 0.0)).b);
  vec3 b = vec3(0.0);
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { vec3 s = texture2D(t, q + vec2(float(i), float(j)) * px * 1.7).rgb; b += max(s - 0.5, 0.0); }
  c += on * b * 0.09;
  float row = fract(q.y * 200.0); c *= mix(1.0, 0.62 + 0.38 * sin(row * 3.14159), on);
  float m = mod(gl_FragCoord.x, 3.0); vec3 mk = vec3(m < 1.0 ? 1.0 : 0.85, (m >= 1.0 && m < 2.0) ? 1.0 : 0.85, m >= 2.0 ? 1.0 : 0.85); c *= mix(vec3(1.0), mk, on * 0.7);
  float v = 16.0 * q.x * q.y * (1.0 - q.x) * (1.0 - q.y); c *= mix(1.0, pow(v, 0.22), on);
  c *= 1.0 + on * (0.22 + 0.012 * sin(tm * 47.0));
  gl_FragColor = vec4(c, 1.0); }`;
function kinoScreen() {   // the overlay (built once): a black layer over the whole page, the picture in it at 8:5
  if (KINO.el || typeof document !== 'object' || !document.createElement) return KINO.el;
  const el = document.createElement('div'); el.id = 'kino';
  el.style.cssText = 'position:fixed;inset:0;background:#000;z-index:2147483000;display:none;align-items:center;justify-content:center;touch-action:none;cursor:none';
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;image-rendering:pixelated;image-rendering:crisp-edges'; el.appendChild(cv);
  const ob = document.createElement('div'); ob.id = 'kino-obroc'; ob.textContent = KINOOBROC.t; ob.style.cssText = KINOOBROC.css; el.appendChild(ob); KINO.ob = ob;
  const mw = document.createElement('div'); mw.id = 'kino-muzyka'; mw.textContent = KMUSW.t; mw.style.cssText = KMUSW.css; el.appendChild(mw); KINO.mw = mw;   // v280m (D2362)
  document.body.appendChild(el); KINO.el = el; KINO.cv = cv;
  let gl = null; try { gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); } catch (e) { gl = null; }
  if (gl) { const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const vs = sh(gl.VERTEX_SHADER, KCRT_VS), fs = sh(gl.FRAGMENT_SHADER, KCRT_FS), pr = vs && fs && gl.createProgram();
    if (pr) { gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); }
    if (pr && gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl.useProgram(pr); const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p');
      gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      KINO.gl = { gl, pr, on: gl.getUniformLocation(pr, 'on'), tm: gl.getUniformLocation(pr, 'tm') }; } }
  if (!KINO.gl) KINO.c2 = cv.getContext('2d');
  KINO.rgba = new Uint8Array(KINO.W * KINO.H * 4);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!kinoUnlock()) kinoNext(); });
  return el; }
function kinoFit() {   // the picture's size: 8:5 inside the window, the canvas at the screen's pixels (a WebGL tube) or 4× (2D)
  const iw = innerWidth, ih = innerHeight, w = Math.min(iw, ih * 1.6), h = w / 1.6, cv = KINO.cv; cv.style.width = `${Math.round(w)}px`; cv.style.height = `${Math.round(h)}px`;
  const r = typeof resDpr === 'function' ? resDpr() : Math.min(2, devicePixelRatio || 1), W = KINO.gl ? Math.min(2560, Math.round(w * r)) : KINO.W * 4, H = KINO.gl ? Math.round(W / 1.6) : KINO.H * 4;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  if (KINO.ob && KINO.ob.style) KINO.ob.style.display = kinoObroc(iw, ih) ? 'block' : 'none'; }
// v274j (D1833, D1816 item 6): a phone held upright shows the 8:5 film 390 px wide — its captions ~8 px; the picture stays as it is (the film is Michał's)
// and one line in the empty black under it asks to turn the phone (sideways the captions are ~17 px); the less intrusive of the two ways (bigger
// captions over the picture would cover it and change the film's look)
const KINOOBROC = { t: '↻ obróć telefon poziomo — napisy będą większe', css: 'position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom,0px));'
  + 'text-align:center;color:#ffb347;font:600 15px/1.3 system-ui,sans-serif;padding:0 16px;pointer-events:none;display:none' };
function kinoObroc(iw, ih) { return typeof MOB === 'object' && !!MOB && !!MOB.on && ih > iw * 1.1; }   // pure but MOB: the hint shown (a phone, upright)
function kinoPresent(now) {   // the quantised frame onto the screen
  const q = KINO.fb.q, o = KINO.rgba; for (let i = 0, j = 0; i < q.length; i++, j += 4) { const p = KPAL[q[i]]; o[j] = p[0]; o[j + 1] = p[1]; o[j + 2] = p[2]; o[j + 3] = 255; }
  kinoFit(); const cv = KINO.cv;
  if (KINO.gl) { const { gl } = KINO.gl; gl.viewport(0, 0, cv.width, cv.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, KINO.W, KINO.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, o);
    gl.uniform1f(KINO.gl.on, KINO.crt ? 1 : 0); gl.uniform1f(KINO.gl.tm, (now || 0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return; }
  const g = KINO.c2; if (!g) return; const id = g.createImageData(KINO.W, KINO.H); id.data.set(o);
  if (!KINO.small) { KINO.small = document.createElement('canvas'); KINO.small.width = KINO.W; KINO.small.height = KINO.H; }
  KINO.small.getContext('2d').putImageData(id, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(KINO.small, 0, 0, cv.width, cv.height);
  if (KINO.crt) { g.fillStyle = 'rgba(0,0,0,0.32)'; for (let y = 2; y < cv.height; y += 4) g.fillRect(0, y, cv.width, 2); } }   // (the 2D tube: scanlines only)
// ---- the player
function kinoGo(mode = 'intro', cb = {}) {   // mode 'intro' (the film, the title, the credits) or 'credits' (the roll); cb: { pause, done }
  if (KINO.st) kinoStop('again'); const M = kinoMarks(), el = kinoScreen(); if (!el) return false;
  try { const c = JSON.parse(localStorage.getItem('furki.kinoCrt')); if (c === false) KINO.crt = false; } catch (e) { /* (no storage: the tube on) */ }
  const f0 = mode === 'credits' ? M.roll : 0, st = { mode, f0, t0: performance.now(), f: -1, cb, end: M.end, M };
  KINO.st = st; el.style.display = 'flex'; if (cb.pause) cb.pause(); kinoAudio(true, f0);
  const loop = (now) => { if (KINO.st !== st) return; requestAnimationFrame(loop);
    const f = KINO.hold ? (st.f < 0 ? st.f0 : st.f) : st.f0 + Math.floor((now - st.t0) * KINO.FPS / 1000); if (f >= st.end) { kinoStop('end'); return; }
    if (f !== st.f && f >= 0) { st.f = f; kinoRender(f); kinoPresent(now); kinoAudioTick(f); }
    if (typeof padPoll !== 'function') kinoPad(); };   // (the game page's pad module presses keys for it: view_pad.js)
  requestAnimationFrame(loop); return true; }
const kinoHint = () => (typeof MOB === 'object' && MOB && MOB.on ? 'DOTKNIJ EKRANU — DALEJ' : 'DOWOLNY KLAWISZ — DALEJ · ESC — MENU · C — KINESKOP');   // v274h (D1814):
// the film's first seconds' line (view_kino_dane.js kOver) — a phone has no keys: a tap goes on (kinoScreen's pointerdown), its Esc and C are not there
function kinoPad() {   // a pad on a page without view_pad.js (intro.html): A or any button — the next part; B or START — back
  let L = []; try { L = navigator.getGamepads ? Array.from(navigator.getGamepads() || []).filter(Boolean) : []; } catch (e) { L = []; }
  const now = L.map((g) => g.buttons.map((b) => b.pressed)), was = KINO.padWas || [];
  now.forEach((B, k) => B.forEach((p, i) => { if (p && !(was[k] && was[k][i])) { if (i === 1 || i === 9) kinoStop('esc'); else kinoNext(); } })); KINO.padWas = now; }
function kinoSeek(f) { const st = KINO.st; if (!st) return; st.f0 = f; st.t0 = performance.now(); st.f = -1; kinoAudio(true, f); }
function kinoNext() {   // a key, a tap, a pad button: the next part (the film → the title → the credits → the end)
  const st = KINO.st; if (!st) return; const cur = Math.max(st.f, st.f0), next = [st.M.title, st.M.roll, st.end].find((m) => m > cur + 1);
  if (next == null || next >= st.end) kinoStop('skip'); else kinoSeek(next); }
function kinoStop(why = 'esc') { const st = KINO.st; if (!st) return; KINO.st = null; KMUS.wait = false; if (KINO.mw && KINO.mw.style) KINO.mw.style.display = 'none'; kinoAudio(false); if (KINO.el) KINO.el.style.display = 'none';
  if (st.cb && st.cb.done) st.cb.done(why); }
function kinoKey(e) {   // view_title.js key() asks first: true — the film had the key (any: next part; Esc: back; C: the tube)
  if (!KINO.st) return false; if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  if (e.repeat) return true; const c = e.code;
  if (c === 'Escape' || c === 'Backspace') kinoStop('esc');
  else if (c === 'KeyC') { KINO.crt = !KINO.crt; try { localStorage.setItem('furki.kinoCrt', JSON.stringify(KINO.crt)); } catch (er) { /* (no storage) */ } }
  else if (!/^(Shift|Control|Alt|Meta)/.test(c || '') && !(e.isTrusted !== false && kinoUnlock())) kinoNext();   // (a pad's made-up key cannot start sound: it skips)
  return true; }
// ---- the sound: the game's own way (sound.js SND: WebAudio, its context and noise when it is up), the score's cues by frame
const KAU = { ac: null, out: null, noise: null, next: 0, base: 0, f0: 0, rain: null };
function kinoSoundOn() { try { if (JSON.parse(localStorage.getItem('furki.sound')) === false) return false; } catch (e) { /* (no storage: on) */ }
  const o = typeof document === 'object' && document.getElementById && document.getElementById('opt-snd'); return !o || o.checked !== false; }
const KMUS = { src: 'audio/intro_muzyka.mp3', a: null, bad: false, vol: 0.8, on: false, wait: false };   // the song (D1760); bad: it cannot play — the synth score
function kinoMusic(on, f0 = 0) {   // start the song at frame f0 (→ true) or stop it (→ false; also false when it cannot play)
  const a0 = KMUS.a; KMUS.on = false; if (a0) { try { a0.pause(); } catch (e) { /* (gone) */ } }
  if (!on || KMUS.bad || typeof Audio !== 'function') return false;
  if (!a0) { try { const a = new Audio(); a.preload = 'auto'; a.addEventListener('error', kinoMusicFail); a.src = KMUS.src; KMUS.a = a; }
    catch (e) { KMUS.bad = true; return false; } }   // (lazy: the file is asked for only when the film starts)
  const a = KMUS.a; a.volume = KMUS.vol; try { a.currentTime = f0 / KINO.FPS; } catch (e) { /* (no data yet: the tick sets it) */ } KMUS.on = true;
  try { const p = a.play(); if (p && p.catch) p.catch((e) => { if (e && e.name === 'NotAllowedError') kinoMusicWait(); else if (!e || e.name !== 'AbortError') kinoMusicFail(); }); }
  catch (e) { kinoMusicFail(); }
  return !KMUS.bad; }
// v280m (D2362, Michał 31.12 02:27: „w video intro nie ma obecnie muzyki!”): the browser may refuse to start sound without the page's own gesture
// (a pad's button, a key the browser does not count, a page opened by a link) — before, that refusal was swallowed: no song, no synth score, silence.
// Now the film says so in one line and the next key or tap starts the song at the picture's frame (that press does not skip the part)
const KMUSW = { t: '♪ naciśnij dowolny klawisz albo dotknij ekranu — włączę muzykę', css: 'position:absolute;left:0;right:0;top:calc(14px + env(safe-area-inset-top,0px));'
  + 'text-align:center;color:#ffb347;font:600 15px/1.3 system-ui,sans-serif;padding:0 16px;pointer-events:none;display:none' };
function kinoMusicWait() {   // the song refused for want of a gesture: the line on, the next press starts it (kinoUnlock)
  const st = KINO.st; if (!st || !KMUS.on) return; KMUS.wait = true; if (KINO.mw && KINO.mw.style) KINO.mw.style.display = 'block'; }
function kinoUnlock() {   // a key, a tap, a pad button while the song waits: start it at the frame on the screen (→ true: the press is used up)
  const st = KINO.st; if (!KMUS.wait || !st) return false; KMUS.wait = false; if (KINO.mw && KINO.mw.style) KINO.mw.style.display = 'none';
  kinoMusic(true, Math.max(st.f, st.f0)); return true; }
function kinoMusicFail() {   // the file did not load or play: the synth score from the frame on the screen
  if (KMUS.bad) return; KMUS.bad = true; const st = KINO.st; if (KMUS.on && st) { KMUS.on = false; kinoAudio(true, Math.max(st.f, st.f0)); } }
function kinoAudio(on, f0 = 0) {   // start (at frame f0) or stop the score
  if (KAU.out) { try { KAU.out.gain.cancelScheduledValues(0); KAU.out.gain.value = 0; KAU.out.disconnect(); } catch (e) { /* (gone) */ } KAU.out = null; KAU.rain = null; }
  if (kinoMusic(on && kinoSoundOn(), f0)) return;   // (his song instead of the synth score; DŹWIĘK: NIE — neither)
  if (!on || !kinoSoundOn() || typeof window !== 'object') return;
  try { KAU.ac = (typeof SND === 'object' && SND.ctx) || KAU.ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const C = KAU.ac; if (C.state === 'suspended' && C.resume) C.resume();
  if (!KAU.noise) { KAU.noise = (typeof SND === 'object' && SND.noise) || null;
    if (!KAU.noise) { const b = C.createBuffer(1, C.sampleRate, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = kH(i, 7) * 2 - 1; KAU.noise = b; } }
  KAU.out = C.createGain(); KAU.out.gain.value = 0.55; KAU.out.connect(C.destination); KAU.f0 = f0; KAU.base = C.currentTime + 0.06; KAU.next = f0; }
function kinoAudioTick(f) {   // the cues of the frames up to 6 ahead, at their exact times
  const a = KMUS.a; if (KMUS.on && a && !a.paused && !a.seeking && a.readyState >= 2 && Math.abs(a.currentTime - f / KINO.FPS) > 0.3) {
    try { a.currentTime = f / KINO.FPS; } catch (e) { /* (not seekable yet) */ } }   // (the song late to load, or drifted: back on the picture's time)
  if (!KAU.out || typeof KFILM !== 'object' || !KFILM.score) return; const to = f + 6; if (to <= KAU.next) return;
  const at = (g) => KAU.base + (g - KAU.f0) / KINO.FPS, C = KAU.ac;
  KFILM.score(KAU.next, to, (g, kind, p = {}) => { const t = Math.max(C.currentTime, at(g)); try { kSynth(kind, t, p); } catch (e) { /* (a voice that failed) */ } });
  KAU.next = to; }
function kSynth(kind, t, p) {   // the instruments: a tracker's few voices
  const C = KAU.ac, out = KAU.out, g = C.createGain(); g.connect(out);
  const osc = (type, f) => { const o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); return o; };
  const nz = (f, q, type = 'bandpass') => { const s = C.createBufferSource(); s.buffer = KAU.noise; s.loop = true; const bq = C.createBiquadFilter(); bq.type = type; bq.frequency.setValueAtTime(f, t);
    bq.Q.value = q; s.connect(bq).connect(g); s.start(t, kH(Math.round(t * 1000), 3) * 0.8); return { s, bq }; };
  const env = (v, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const hz = (n) => 440 * 2 ** ((n - 69) / 12), L = p.len || 0.2, V = p.v ?? 1;
  if (kind === 'bass') { const o = osc('sawtooth', hz(p.n)), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(p.cut || 420, t); lp.Q.value = 6;
    lp.frequency.exponentialRampToValueAtTime(120, t + L); o.disconnect(); o.connect(lp).connect(g); env(0.28 * V, 0.005, L); o.start(t); o.stop(t + L + 0.05); }
  else if (kind === 'lead') { const o = osc('square', hz(p.n)), o2 = osc('square', hz(p.n) * 1.005); o.connect(g); o2.connect(g); env(0.07 * V, 0.01, L); o.start(t); o2.start(t); o.stop(t + L + 0.05); o2.stop(t + L + 0.05); }
  else if (kind === 'pad') { for (const n of p.ch) { const o = osc('triangle', hz(n)), o2 = osc('sawtooth', hz(n) * 0.998), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    o.connect(g); o2.connect(lp).connect(g); o.start(t); o2.start(t); o.stop(t + L + 0.3); o2.stop(t + L + 0.3); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035 * V, t + L * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + L + 0.25); }
  else if (kind === 'kick') { const o = osc('sine', 120); o.frequency.exponentialRampToValueAtTime(38, t + 0.16); o.connect(g); env(0.9 * V, 0.003, 0.28); o.start(t); o.stop(t + 0.35); }
  else if (kind === 'snare') { const n = nz(1900, 0.8); env(0.35 * V, 0.002, 0.16); n.s.stop(t + 0.2); const o = osc('triangle', 190); o.connect(g); o.start(t); o.stop(t + 0.08); }
  else if (kind === 'hat') { const n = nz(8000, 1.2, 'highpass'); env(0.12 * V, 0.001, p.len || 0.04); n.s.stop(t + 0.3); }
  else if (kind === 'noise') { const n = nz(p.f || 1000, p.q || 1); if (p.f2) n.bq.frequency.exponentialRampToValueAtTime(p.f2, t + L); env(p.g || 0.3, p.a || 0.005, L); n.s.stop(t + (p.a || 0.005) + L + 0.05); }
  else if (kind === 'boom') { const o = osc('sine', p.f || 80); o.frequency.exponentialRampToValueAtTime(24, t + (p.len || 1.2)); o.connect(g); env(0.9 * V, 0.004, p.len || 1.2); o.start(t); o.stop(t + (p.len || 1.2) + 0.1); }
  else if (kind === 'tink') { const o = osc('sine', p.f || 3000); o.connect(g); env(0.05 * V, 0.001, p.len || 0.25); o.start(t); o.stop(t + (p.len || 0.25) + 0.05); }
  else if (kind === 'type') { const n = nz(3200, 2); env(0.1, 0.001, 0.025); n.s.stop(t + 0.05); }
  else if (kind === 'screech') { const n = nz(p.f || 2300, 9); for (let k = 0; k < 12; k++) n.bq.frequency.setValueAtTime((p.f || 2300) * (1 + 0.12 * Math.sin(k * 1.9)), t + k * L / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25 * V, t + 0.04); g.gain.setValueAtTime(0.25 * V, t + L * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + L); n.s.stop(t + L + 0.05); }
  else if (kind === 'engine') { const o = osc('sawtooth', p.f || 45), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; o.connect(lp).connect(g);
    if (p.f2) o.frequency.exponentialRampToValueAtTime(p.f2, t + L); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * V, t + 0.08);
    g.gain.setValueAtTime(0.16 * V, t + L * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + L); o.start(t); o.stop(t + L + 0.05); }
  else if (kind === 'yelp') { const o = osc('sawtooth', p.f || 700); o.frequency.exponentialRampToValueAtTime(p.f2 || 260, t + L); const lp = C.createBiquadFilter(); lp.type = 'bandpass';
    lp.frequency.value = 1100; lp.Q.value = 1.5; o.connect(lp).connect(g); env(0.14 * V, 0.01, L); o.start(t); o.stop(t + L + 0.05); }
  else if (kind === 'rain') { const n = nz(p.f || 1400, 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 * V, t + 0.8); g.gain.setValueAtTime(0.05 * V, t + L - 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + L); n.s.stop(t + L + 0.05); } }
if (typeof window === 'object' && window && typeof document === 'object' && document && document.addEventListener) {
  document.addEventListener('visibilitychange', () => { if (document.hidden && KINO.st) kinoStop('hidden'); }); }
