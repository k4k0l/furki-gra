// @furki rank=1400 view
// furki — Z308 (Michał 19.12: „Staw ma roślinność - głównie pojedyncze źdźbła wysokich szuwar. A gdyby tak zrobić z tej techniki kępy
// niziutkiej przystrzyżonej trawy gdzieniegdzie (ile się da) albo kępy większej zaniedbanej trawy aż w końcu mniejsze krzaki? … konwencja
// trikowego wykorzystania prostych kształtów w osi pionowej dodaje głębi”, D263, OWN): the pond's reeds' trick (view_wies.js drawReeds — a
// blade is a line from the ground up to a point in perspective, leaning away from the eye) made into the ground's vegetation:
// - short trimmed tufts on the lawns (the gardens, the Osiedle's lots and yards, the parks), as many as the frame allows;
// - tall unkempt grass, swaying, on the waste and the verges (the village's land, the open lots' verges, the meadows, the forests' edges);
// - small bushes here and there — a fan of short dark stems with a few lit leaves at their tips.
// What grows where is a grid of 0.5 b cells read once off the board's data (lots, gardens, yards, fields, the forest's lots), the walls, paths,
// dirt roads, fences and water cut out; each cell's tufts from a hash of its place (the same every frame, nothing stored per tuft). A frame
// draws the cells in view, every blade of one colour in one path; zoomed far out fewer blades, past TUFTS.far none. Static: nothing touches
// them, nothing in W is read but the clock (the wind). ?tufts=0 — none (the ground as v236). Drawn under the shadows (view_ground.js).
const TUFTS = { on: true, c: 0.5, far: 14, full: 40, max: 9000, n: 0, ms: 0,
  lawn: ['#7c9c4c', '#8db05a', '#6a8a40'], wild: ['#a39a56', '#7f8c44', '#b8aa66', '#6a7c3c'], bush: ['#2f4526', '#3e5a2e'], leaf: '#7fa052' };
try { const q = new URLSearchParams(location.search); if (q.get('tufts') === '0') TUFTS.on = false; } catch (e) { TUFTS.on = true; }   // (headless: on)
Object.assign(RND, { TUFT: 71 });   // (rnd.js: each purpose its own stream — the tufts' places and blades, drawing only)
let TGRID = null;   // { nx, ny, a: Uint8Array } — 0 nothing, 1 lawn, 2 wild grass, 3 a bushy edge
function tuftGrid() {
  if (TGRID) return TGRID; const c = TUFTS.c, nx = Math.ceil(WW / c), ny = Math.ceil(WH / c), a = new Uint8Array(nx * ny);
  const fill = (x0, x1, y0, y1, v) => { for (let i = Math.max(0, Math.ceil(x0 / c - 0.5)); i < Math.min(nx, Math.floor(x1 / c + 0.5)); i++)
    for (let j = Math.max(0, Math.ceil(y0 / c - 0.5)); j < Math.min(ny, Math.floor(y1 / c + 0.5)); j++) a[j * nx + i] = v; };
  const open = MAPCAP.city ? CITY.open || [] : [], P = PAVE, wood = [];
  for (const l of LOTS) { if (l.plaza || l.dgPiece) continue;
    if (l.kind === 'las' && l.rural) { wood.push(l); continue; }   // (a village's wood: its floor drawn as one — view_wies.js; tufts at its edge)
    if (l.kind === 'las') { const e = P + 0.3; fill(l.x0 + e, l.x1 - e, l.y0 + e, l.y1 - e, 3); fill(l.x0 + e + 0.9, l.x1 - e - 0.9, l.y0 + e + 0.9, l.y1 - e - 0.9, 2); continue; }   // (a town wood)
    if (l.rural || open.includes(l.kind)) fill(l.x0 + (l.rural ? 0.1 : 0.6), l.x1 - (l.rural ? 0.1 : 0.6), l.y0 + (l.rural ? 0.1 : 0.6), l.y1 - (l.rural ? 0.1 : 0.6), 2);
    else if (l.lawn || l.park) fill(l.x0 + P, l.x1 - P, l.y0 + P, l.y1 - P, 1); }
  if (typeof fillTufts === 'function') fillTufts(fill);   // zwyp (D477): bushes along the lawns' and parks' edges (view_fill.js)
  if (typeof ruralFill === 'function' && MAPCAP.rural) for (const l of ruralFill()) if (l.kind !== 'las') fill(l.x0 + 0.1, l.x1 - 0.1, l.y0 + 0.1, l.y1 - 0.1, 2);
  for (const l of wood) { fill(l.x0 + 0.1, l.x1 - 0.1, l.y0 + 0.1, l.y1 - 0.1, 3); fill(l.x0 + 1.2, l.x1 - 1.2, l.y0 + 1.2, l.y1 - 1.2, 0); }   // (a wood: its edge)
  for (const l of LOTS) if (l.park) { const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2; fill(mx - 0.4, mx + 0.4, l.y0, l.y1, 0); fill(l.x0, l.x1, my - 0.4, my + 0.4, 0); }   // (its paths)
  const T = typeof CITYCT !== 'undefined' ? CITYCT : null; if (T) for (const Y of T.yards) if (Y.R) fill(Y.R.x0, Y.R.x1, Y.R.y0, Y.R.y1, 1);
  if (typeof WGROUND !== 'undefined' && WGROUND) { for (const F of WGROUND.fields) fill(...F.rect, F.crop === 'laka' ? 2 : 0);
    if (WGROUND.yard) fill(...WGROUND.yard, 0); for (const [hx, hy, r] of WGROUND.hollows) fill(hx - r * 1.3, hx + r * 1.3, hy - r, hy + r, 0);
    for (const s of WGROUND.segs) { const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1, w = s.hw + 0.15;
      for (let t = 0; t <= L; t += 0.25) { const x = s.a[0] + (s.b[0] - s.a[0]) * t / L, y = s.a[1] + (s.b[1] - s.a[1]) * t / L; fill(x - w, x + w, y - w, y + w, 0); } } }
  for (const q of typeof WIESDECO !== 'undefined' ? WIESDECO : []) fill(q.x0 - 0.1, q.x1 + 0.1, q.y0 - 0.1, q.y1 + 0.1, 0);
  for (const F of FIXED) fill(F.x0 - 0.12, F.x1 + 0.12, F.y0 - 0.12, F.y1 + 0.12, 0);
  for (const q of typeof CITYDECOR !== 'undefined' ? CITYDECOR : []) fill(q.x0 - 0.12, q.x1 + 0.12, q.y0 - 0.12, q.y1 + 0.12, 0);
  if (T) { for (const Y of T.yards) if (Y.sand) fill(Y.sand.x0 - 0.1, Y.sand.x1 + 0.1, Y.sand.y0 - 0.1, Y.sand.y1 + 0.1, 0);
    for (const b of T.beds || []) if (b.x0 != null) fill(b.x0, b.x1, b.y0, b.y1, 1); }
  if (typeof PITCH !== 'undefined' && PITCH) fill(PITCH.x0, PITCH.x1, PITCH.y0, PITCH.y1, 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (!a[k]) continue; const x = (i + 0.5) * c, y = (j + 0.5) * c;
    if (inWater(x, y) || (MAPCAP.diagonals && typeof diagIn === 'function' && diagIn(x, y, 0.2))) a[k] = 0; }
  return (TGRID = { nx, ny, a }); }
function drawTufts(R) {   // view_ground.js, under the shadows: the tufts, tall grass and bushes in view
  if (!TUFTS.on || !MAPCAP.city || R.sc < TUFTS.far) return; const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const G = tuftGrid(), { X, Y, sc, ex, ey, E } = R, c = TUFTS.c, cyc = (W.cycle || 0) * 0.03, dens = Math.min(1, (sc - TUFTS.far) / (TUFTS.full - TUFTS.far));
  const S = []; for (let k = 0; k <= 40; k++) S.push(persS(E, k * 0.01));   // (the blades' heights: 0.01 b steps)
  const tip = (bx, by, h) => { const s = S[Math.min(40, Math.round(h * 100))]; return [X(ex + (bx - ex) * s), Y(ey + (by - ey) * s)]; };
  const paths = [TUFTS.lawn, TUFTS.wild, TUFTS.bush].map((L) => L.map(() => [])), leaves = [];
  const i0 = Math.max(0, Math.floor(R.vx0 / c)), i1 = Math.min(G.nx - 1, Math.ceil(R.vx1 / c)), j0 = Math.max(0, Math.floor(R.vy0 / c)), j1 = Math.min(G.ny - 1, Math.ceil(R.vy1 / c));
  let n = 0;
  for (let j = j0; j <= j1 && n < TUFTS.max; j++) for (let i = i0; i <= i1; i++) { const v = G.a[j * G.nx + i]; if (!v) continue;
    const u = u01(h32(RND.TUFT, i, j)), bush = v === 3 ? u < 0.25 : u < (v === 2 ? 0.06 : 0.02);
    const m = bush ? 1 : v === 1 ? (u < 0.25 ? 0 : 2) : v === 2 ? (u < 0.12 ? 0 : 2) : 1;
    for (let k = 0; k < m; k++) { const w = h32(RND.TUFT, i, j, k + 1), bx = (i + u01(w) * 0.9 + 0.05) * c, by = (j + u01(h32(RND.TUFT, j, i, k + 7)) * 0.9 + 0.05) * c;
      if (bx < R.vx0 || bx > R.vx1 || by < R.vy0 || by > R.vy1) continue;
      const nb = Math.max(2, Math.round((bush ? 16 : v === 1 ? 5 : 7) * (0.5 + 0.5 * dens))), x0 = X(bx), y0 = Y(by), set = bush ? 2 : v === 1 ? 0 : 1, P = paths[set];
      for (let b = 0; b < nb; b++) { const z = u01(h32(RND.TUFT, i, j, k * 16 + b + 40)), an = z * 6.283, sp = bush ? 0.13 : v === 1 ? 0.055 : 0.07;
        const h = bush ? 0.16 + 0.18 * z : v === 1 ? 0.03 + 0.04 * z : 0.08 + 0.2 * u01(w >>> (b + 3));
        const sw = v === 1 ? 0 : (bush ? 0.006 : 0.02) * Math.sin(cyc + bx * 1.7 + by * 1.3 + b * 0.4), dx = Math.cos(an) * sp * (0.4 + 0.6 * z) + sw, dy = Math.sin(an) * sp * 0.7;
        const [tx, ty] = tip(bx + dx, by + dy, h); P[(b + i + j) % P.length].push(x0 + Math.cos(an) * 0.01 * sc, y0, tx, ty); n++;
        if (bush && b % 2 === 0) leaves.push(tx, ty); } } }
  const lw = Math.max(1, Math.min(2.2, 0.014 * sc)); g.lineCap = 'round';
  [TUFTS.lawn, TUFTS.wild, TUFTS.bush].forEach((L, s) => L.forEach((col, k) => { const A = paths[s][k]; if (!A.length) return; g.strokeStyle = col;
    g.lineWidth = s === 2 ? lw * 1.6 : s === 0 ? lw : lw * 1.15; g.beginPath(); for (let q = 0; q < A.length; q += 4) { g.moveTo(A[q], A[q + 1]); g.lineTo(A[q + 2], A[q + 3]); } g.stroke(); }));
  g.lineCap = 'butt'; if (leaves.length) { g.fillStyle = TUFTS.leaf; const d = Math.max(1.5, 0.034 * sc); g.beginPath();
    for (let q = 0; q < leaves.length; q += 2) { g.moveTo(leaves[q] + d, leaves[q + 1]); g.arc(leaves[q], leaves[q + 1], d, 0, 6.283); } g.fill(); }
  TUFTS.n = n; if (t0) TUFTS.ms = performance.now() - t0; }
