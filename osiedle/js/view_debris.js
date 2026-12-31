// @furki rank=1740 view
// furki sandbox — Z279 (Michał 18.12 22:13: „Prosząc o efekty zderzeń (pikselowe) to w szczególności dla kolizji aut chciałbym animację latających
// fragmentów w kolorze karoserii - myk kiedyś wykorzystywany w Destruction Derby”, D221, OWN): bits of bodywork fly off a car that hits something.
// The idea of that 1995 game's crash splinters, drawn our own way: square pixel pieces (FXPIX's pixel, view_fxpix.js) in the car's own paint with
// a darker rim, a few pale bits of glass, a black bit of rubber or bumper, sparks off the metal (view_fx.js's pool); each thrown from where it hit
// and never back over its own car: out sideways along the touching faces, the car that drove in throwing its own on with its way (forward, past
// the touch, over the other car), the one shoved away or bounced off a wall leaving its own by the touch (debHit), up in an arc with its shadow
// under it, turning in sixteenths of a turn, bouncing two or three times, sliding to rest, and crumbling away pixel by pixel after a few seconds
// (into the water: gone at once). As many as the blow is strong: a tap two or three, a crash a burst, a car blowing up a cloud of them with a
// door or a bonnet. View only — nothing in W is written: a blow is read off the cars' places between two steps (a car's box touching a wall or
// another car's box while closing on it at u — the step's own test, so a network guest, whose copy has only the cars' places, sees the same; its
// pieces thrown on the next step, once the cars' motion after it is seen), a car turning into a wreck, and a bullet ending in a car (view_fx.js
// fxEnd: the host only — a guest's shots carry no speed). Own dice (a hash of place and step), a fixed pool (DEBRIS.max, the oldest overwritten), at most DEBRIS.burst
// new pieces a step, a whole flight worked out when a piece is thrown (no allocation per frame). DEBRIS.on false (?debris=0): none; ?fx=0: none.
const DEBRIS = { on: true, max: 256, burst: 72, u0: 0.035, uTraffic: 0.08, eps: 0.03, deep: 0.1, cool: 6, g: 0.0062, z0: 0.14, rest: 80, restJ: 40, fade: 22,
  mu: 0.0045, side: 0.03, P: null, i: 0, rec: new Map(), W: null, cyc: -1, spent: 0, seed: 1, view: [], pend: [], o: { x: 0, y: 0, z: 0, th: 0 },
  stats: { hits: 0, blows: 0, flecks: 0, made: 0, cells: 0 } };
try { const q = new URLSearchParams(location.search); if (q.get('debris') === '0') DEBRIS.on = false; } catch (e) { DEBRIS.on = true; }   // (headless: on)
const DEBSH = [[1.2, 1], [2.2, 1], [2.4, 1.4], [3.2, 1.2], [1.6, 1.6], [3.4, 2], [4.2, 1.4],   // 0–6 shards, 7–9 glass, 10–11 rubber, 12–14 panels (pixels)
  [1, 1], [1.6, 1], [2.2, 1.2], [2.6, 1.1], [3.6, 1.2], [10.5, 6.2], [11.6, 5.4], [8.6, 6.8]];
const DEBK = { shard: [0, 7], glass: [7, 3], rubber: [10, 2], panel: [12, 3] };   // a kind: its first shape, how many
const DEBCOL = { glass: '#e6f7fc', glassRim: '#a9d4e6', rubber: '#26231f', rubberRim: '#0e0d0c', shadow: 'rgba(0,0,0,0.3)' };
const DEBCELLS = new Map(), DEBEDGE = new Map(), DEBAX = [[1, 0], [0, 1]], DEBRECT = [[0, 0], [0, 0], [0, 0], [0, 0]], DEBM = { o: 0, nx: 0, ny: 0 };
function debR() { DEBRIS.seed = (Math.imul(DEBRIS.seed, 1664525) + 1013904223) >>> 0; return DEBRIS.seed / 4294967296; }   // the view's own dice
const debSeed = (x, y, c, k) => { DEBRIS.seed = (Math.imul(Math.round(x * 4) * 977 ^ Math.round(y * 4) * 631 ^ Math.imul(k | 0, 40503), 2654435761) ^ c) >>> 0 || 1; };   // (a quarter
// of a block: a guest's copy, its places rounded, throws the same dice as the host)
function debPool() { if (DEBRIS.P) return DEBRIS.P; const F = () => new Float64Array(6);
  DEBRIS.P = Array.from({ length: DEBRIS.max }, () => ({ life: 0, t0: 0, sh: 0, col: '', rim: '', zb: 0, nk: 0, ts: 0, sd: 0, of: null,
    T: F(), X: F(), Y: F(), VX: F(), VY: F(), VZ: F(), ZS: F(), TH: F(), OM: F() })); return DEBRIS.P; }
function debAdd(kind, col, rim, x, y, zb, vx, vy, vz, om, t0, of) {   // a piece (of: its car): its whole flight worked out now — up to four arcs, then a slide to rest
  const q = debPool()[DEBRIS.i], [k0, kn] = DEBK[kind], G = DEBRIS.g; DEBRIS.i = (DEBRIS.i + 1) % DEBRIS.max; DEBRIS.stats.made++; DEBRIS.spent++;
  q.sh = k0 + Math.floor(debR() * kn); q.col = col; q.rim = rim; q.t0 = t0; q.zb = zb; q.of = of || null; q.sd = Math.floor(debR() * 4096);
  let t = 0, z = DEBRIS.z0, th = debR() * 2 * Math.PI, k = 0, sink = 0;
  for (; k < 4; k++) { q.T[k] = t; q.X[k] = x; q.Y[k] = y; q.VX[k] = vx; q.VY[k] = vy; q.VZ[k] = vz; q.ZS[k] = z; q.TH[k] = th; q.OM[k] = om;
    const tl = (vz + Math.sqrt(vz * vz + 2 * G * z)) / G, vl = vz - G * tl; t += tl; x += vx * tl; y += vy * tl; th += om * tl;
    if (!zb && typeof inWater === 'function' && inWater(x, y)) { sink = t; k++; break; }   // into the water: gone where it falls in
    vz = -vl * 0.36; vx *= 0.5; vy *= 0.5; om *= 0.45; z = 0; if (vz < 0.012) { k++; break; } }
  q.nk = k; q.T[k] = t; q.X[k] = x; q.Y[k] = y; q.VX[k] = sink ? 0 : vx; q.VY[k] = sink ? 0 : vy; q.TH[k] = th; q.OM[k] = om * 0.5;
  q.ts = sink ? 0 : Math.hypot(vx, vy) / DEBRIS.mu; q.life = sink ? sink + 1 : t + q.ts + DEBRIS.rest + debR() * DEBRIS.restJ + DEBRIS.fade; return q; }
function debAt(q, a, o) {   // the piece at age a (steps) → o: x, y, z (storeys over its ground), th
  let k = 0; while (k < q.nk - 1 && a >= q.T[k + 1]) k++;
  if (a < q.T[q.nk]) { const t = a - q.T[k]; o.x = q.X[k] + q.VX[k] * t; o.y = q.Y[k] + q.VY[k] * t; o.z = Math.max(0, q.ZS[k] + q.VZ[k] * t - DEBRIS.g * t * t / 2);
    o.th = q.TH[k] + q.OM[k] * t; return o; }
  const n = q.nk, t = Math.min(a - q.T[n], q.ts), d = t - (q.ts > 0 ? t * t / (2 * q.ts) : 0);   // (sliding: slowing evenly to a stop at ts)
  o.x = q.X[n] + q.VX[n] * d; o.y = q.Y[n] + q.VY[n] * d; o.z = 0; o.th = q.TH[n] + q.OM[n] * d; return o; }
function debCells(sh, qa) {   // the pixels of shape sh turned qa sixteenths of a turn: [dx, dy, rim, …] round its middle, made once
  const key = sh * 16 + qa; let c = DEBCELLS.get(key); if (c) return c; const [w, h] = DEBSH[sh], a = qa * Math.PI / 8, ca = Math.cos(a), sa = Math.sin(a);
  const R = Math.ceil(Math.hypot(w, h) / 2), inn = new Set(), L = [];
  for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const u = i * ca + j * sa, v = -i * sa + j * ca;
    if (Math.abs(u) <= w / 2 && Math.abs(v) <= h / 2) { inn.add(i + ',' + j); L.push([i, j]); } }
  if (!L.length) { inn.add('0,0'); L.push([0, 0]); }
  c = []; for (const [i, j] of L) { const rim = L.length <= 3 ? (i === L[L.length - 1][0] && j === L[L.length - 1][1] && L.length > 1 ? 1 : 0)
    : !inn.has(i + 1 + ',' + j) || !inn.has(i - 1 + ',' + j) || !inn.has(i + ',' + (j + 1)) || !inn.has(i + ',' + (j - 1)) ? 1 : 0; c.push(i, j, rim); }
  DEBCELLS.set(key, c); return c; }
function debPaint(V, r) {   // the car's paint (its look on the host and on a guest: view_cars.js carLook) and a darker rim
  const o = typeof carLook === 'function' ? carLook(V) : null, p = (o && o.paint) || (typeof V.paint === 'string' && V.paint) || (V.t && MAT.car[V.t.col]) || '#8a8580';
  let e = DEBEDGE.get(p); if (!e) { e = /^#[0-9a-f]{6}$/i.test(p) && typeof shadeHex === 'function' ? shadeHex(p, 0.6) : p; DEBEDGE.set(p, e); } r.paint = p; r.rim = e; }
function debRec(W, V) {   // the car's record, brought to this step: its speed over the last two steps (r.vx — the last, r.ax — the one before)
  let r = DEBRIS.rec.get(V); const x = V.st.x, y = V.st.y;
  if (!r) { r = { x, y, h: V.st.heading, w: 0, vx: 0, vy: 0, ax: 0, ay: 0, c: W.cycle, n: 0, dc: 1, st: V.state, pst: V.state, paint: '', rim: '', cool: 0, fresh: false };
    DEBRIS.rec.set(V, r);
    debPaint(V, r); return r; }
  r.fresh = false; if (r.c === W.cycle) return r; const dc = W.cycle - r.c, jx = x - r.x, jy = y - r.y;
  if (dc < 0 || dc > 4 || Math.hypot(jx, jy) > 1.5 * dc) { r.n = 0; r.vx = r.vy = r.ax = r.ay = r.w = 0; }   // (a jump: a respawn, a ferry, a car out of view long)
  else { r.ax = r.vx; r.ay = r.vy; r.vx = jx / dc; r.vy = jy / dc; r.w = wrap(V.st.heading - r.h) * D2R / dc; r.n++; r.dc = dc; }   // (r.w: its turn, rad a step)
  r.x = x; r.y = y; r.h = V.st.heading; r.c = W.cycle; r.pst = r.st; r.st = V.state; r.fresh = true; if (V.state !== 'wreck') debPaint(V, r); return r; }
function debSat(PA, PB, A1, A2, eps) {   // separating axes with a margin: null — apart by more than eps; else DEBM: o (overlap, < 0 a gap), n from B to A
  let best = Infinity;
  for (let k = 0; k < 4; k++) { const ax = k < 2 ? A1[k] : A2[k - 2]; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of PA) { const d = p[0] * ax[0] + p[1] * ax[1]; if (d < a0) a0 = d; if (d > a1) a1 = d; }
    for (const p of PB) { const d = p[0] * ax[0] + p[1] * ax[1]; if (d < b0) b0 = d; if (d > b1) b1 = d; }
    const o = Math.min(a1, b1) - Math.max(a0, b0); if (o < -eps) return null;
    if (o < best) { best = o; const s = (a0 + a1) / 2 >= (b0 + b1) / 2 ? 1 : -1; DEBM.o = o; DEBM.nx = ax[0] * s; DEBM.ny = ax[1] * s; } }
  return DEBM; }
const debEps = (r) => DEBRIS.eps + (r.dc - 1) * Math.min(0.3, Math.hypot(r.ax, r.ay));   // (a guest's lost frame: the step of the touch not seen — the
// boxes already a bounce apart, the margin by what the car moved in the steps not seen)
function debDeep(poly, nx, ny, sgn) {   // the point of a box deepest along −n (sgn 1) or +n (sgn −1): a corner, or the middle of a face square to n
  let b = Infinity, b2 = Infinity, i1 = 0, i2 = 0;
  for (let i = 0; i < 4; i++) { const d = sgn * (poly[i][0] * nx + poly[i][1] * ny); if (d < b) { b2 = b; i2 = i1; b = d; i1 = i; } else if (d < b2) { b2 = d; i2 = i; } }
  return b2 - b < 0.06 ? [(poly[i1][0] + poly[i2][0]) / 2, (poly[i1][1] + poly[i2][1]) / 2] : poly[i1]; }
function debMark(W, V, r, O, px, py, nx, ny, u) {   // a blow of strength u (closing speed, b a step) seen on this step at (px, py), n — the way it pushes V
  // (V's box on n's side), O — the other car (null: a wall); its pieces thrown on the next step (debHit), when the motion after it is seen
  if (r.cool > W.cycle) return; r.cool = W.cycle + DEBRIS.cool; DEBRIS.pend.push({ V, r, O, px, py, nx, ny, u, c: W.cycle }); }
function debHit(W, p) {   // a blow seen on step p.c, its pieces thrown now on its clock. Each car's own never cross its box: along n (out of V's face) they keep
  // the pace of whichever face does not run into them — V still driving on into the touch (the striker: the step keeps a tenth of its speed) throws
  // its own on ahead of it with a share of the speed it came with, over the other car (they never chase it); V shoved away or bounced off a wall
  // leaves its own by the other face (the other car's pace, a wall's none) with a little of the gap opening — sideways along the faces they squirt
  // out both ways, carried with V's own drift along them (a scrape: along the wall)
  if (DEBRIS.spent >= DEBRIS.burst) return; const { V, r, O, px, py, nx, ny, u, c } = p; debRec(W, V); const ro = O ? debRec(W, O) : null;
  DEBRIS.stats.hits++; debSeed(px, py, c, Math.round(V.t.L * 97));
  // D287 (v237 fix): a car spun by the hit (Z301 OBROT) turns its box after the touch — a face moves at its middle's pace plus ω × the lever,
  // up to |ω|·L/2 at its ends; its own pieces keep along n the slower of the touch's pace and that bound (the turning box never sweeps back
  // over them; ω = 0: the middle's pace, as v236), along the faces the middle's pace as before; the other car's pace (on) is its touch's own
  const pvx = (q, C) => q.vx + q.w * (py - C.st.y), pvy = (q, C) => q.vy - q.w * (px - C.st.x), tx = -ny, ty = nx;
  const cn = Math.min(pvx(r, V) * nx + pvy(r, V) * ny, r.vx * nx + r.vy * ny - Math.abs(r.w) * V.t.L / 2), on = ro ? pvx(ro, O) * nx + pvy(ro, O) * ny : 0;
  const ct = r.vx * tx + r.vy * ty, gap = Math.max(0, cn - on);
  const on2 = !!O && cn <= 0, came = Math.max(0, -(r.ax * nx + r.ay * ny)), zb = V.lay && typeof levelOf === 'function' ? Math.max(0, levelOf(V.st.x, V.st.y, V.lay)) : 0;
  const s0 = Math.min(0.085, 0.03 + 0.18 * u), z0 = Math.min(0.065, 0.018 + 0.16 * u), room = DEBRIS.burst - DEBRIS.spent;
  const n = Math.min(room, Math.max(2, Math.min(20, Math.round(2 + 50 * (u - DEBRIS.u0))))), gl = u >= 0.12 ? Math.min(4, 1 + Math.round((u - 0.12) * 10)) : 0;
  const vnOf = (ks) => (on2 ? cn - (0.12 + 0.24 * debR()) * came * ks : on + (O ? 0.06 * debR() : 0.1 + 0.2 * debR()) * gap);   // (along n: see above)
  const throw1 = (kind, col, rim, ks, kz, ko) => { const side = debR() < 0.5 ? -1 : 1, vs = Math.max(DEBRIS.side, (0.3 + 0.7 * debR()) * s0) * ks;
    const vn = vnOf(ks), vt = ct * (0.5 + 0.5 * debR()) + side * vs, jt = (debR() - 0.5) * 0.12, jn = O ? 0 : -0.02 - 0.02 * debR();   // (off a wall: from
    debAdd(kind, col, rim, px + tx * jt + nx * jn, py + ty * jt + ny * jn, zb, nx * vn + tx * vt, ny * vn + ty * vt,   // just off the car's face)
      (0.35 + 0.65 * debR()) * z0 * kz, (debR() - 0.5) * 0.8 * ko, c, V); };
  for (let k = 0; k < n; k++) throw1('shard', r.paint, r.rim, 1, 1, 1);
  for (let k = 0; k < gl && DEBRIS.spent < DEBRIS.burst; k++) throw1('glass', DEBCOL.glass, DEBCOL.glassRim, 1.2, 0.7, 1.3);
  if (u >= 0.18 && DEBRIS.spent < DEBRIS.burst) throw1('rubber', DEBCOL.rubber, DEBCOL.rubberRim, 0.7, 0.8, 0.8);
  if (u >= 0.36 && DEBRIS.spent < DEBRIS.burst) throw1('panel', r.paint, r.rim, 0.6, 1.2, 0.4);
  if (u >= 0.06 && typeof fxAdd === 'function' && VFX.P) for (let k = 0, m = Math.min(6, 2 + Math.round(u * 10)); k < m; k++) {   // sparks off the metal (view_fx.js),
    const vn = vnOf(1), v = (0.06 + 0.08 * debR()) * (debR() < 0.5 ? -1 : 1);   // squirting out sideways as the pieces do
    fxAdd('spark', true, 1, px, py, nx * vn + tx * (v + ct * 0.5), ny * vn + ty * (v + ct * 0.5), c, 3 + 3 * debR(), 0.02, 0.02, 1, 0.7); } }
function debBlow(W, V, r, t0) {   // a car blowing up: a cloud of its paint, glass, rubber, a door or a bonnet or two
  DEBRIS.stats.blows++; debSeed(V.st.x, V.st.y, W.cycle, 7); const zb = V.lay && typeof levelOf === 'function' ? Math.max(0, levelOf(V.st.x, V.st.y, V.lay)) : 0;
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], rt = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2, hw = V.t.W / 2;
  const throw1 = (kind, col, rim, ks, kz, ko) => { const lf = (debR() - 0.5) * 2 * hl, lr = (debR() - 0.5) * 2 * hw, x = V.st.x + f[0] * lf + rt[0] * lr, y = V.st.y + f[1] * lf + rt[1] * lr;
    const an = Math.atan2(y - V.st.y, x - V.st.x) + (debR() - 0.5) * 1.2, v = (0.3 + 0.7 * debR()) * 0.09 * ks;
    debAdd(kind, col, rim, x, y, zb, Math.cos(an) * v + r.vx * 0.5, Math.sin(an) * v + r.vy * 0.5, (0.4 + 0.6 * debR()) * 0.085 * kz, (debR() - 0.5) * 0.9 * ko, t0, V); };
  const room = () => DEBRIS.spent < DEBRIS.burst;
  for (let k = 0; k < 2 && room(); k++) throw1('panel', r.paint, r.rim, 0.5, 1.25, 0.35);
  for (let k = 0; k < 26 && room(); k++) throw1('shard', r.paint, r.rim, 1, 1, 1);
  for (let k = 0; k < 6 && room(); k++) throw1('glass', DEBCOL.glass, DEBCOL.glassRim, 1.1, 0.8, 1.3);
  for (let k = 0; k < 3 && room(); k++) throw1('rubber', DEBCOL.rubber, DEBCOL.rubberRim, 0.8, 0.9, 0.8); }
function debFleck(W, V, x, y, dx, dy, t0) {   // view_fx.js fxEnd: a bullet ending in a car — a fleck or two of its paint, now and then a bit of glass
  if (!DEBRIS.on || DEBRIS.spent >= DEBRIS.burst) return; let r = DEBRIS.rec.get(V); if (!r) r = debRec(W, V); DEBRIS.stats.flecks++; debSeed(x, y, W.cycle, 3);
  const zb = V.lay && typeof levelOf === 'function' ? Math.max(0, levelOf(V.st.x, V.st.y, V.lay)) : 0;
  for (let k = 0, n = 1 + Math.floor(debR() * 2); k < n; k++) { const glass = debR() < 0.3, an = Math.atan2(dy, dx) + (debR() - 0.5) * 1.8, v = 0.015 + 0.025 * debR();
    debAdd(glass ? 'glass' : 'shard', glass ? DEBCOL.glass : r.paint, glass ? DEBCOL.glassRim : r.rim, x, y, zb, Math.cos(an) * v, Math.sin(an) * v,
      0.02 + 0.02 * debR(), (debR() - 0.5) * 0.8, t0, V); } }
function debStep(W, R) {   // once a step, for the cars in this view: their places → the blows
  const P = debPool();
  if (DEBRIS.W !== W || W.cycle < DEBRIS.cyc) { DEBRIS.W = W; for (const q of P) q.life = 0; DEBRIS.rec.clear(); DEBRIS.pend.length = 0; DEBRIS.cyc = W.cycle; }   // (a new world)
  else if (W.cycle - DEBRIS.cyc > 4) { DEBRIS.rec.clear(); DEBRIS.pend.length = 0; DEBRIS.cyc = W.cycle; }   // (a long frame: the cars' motion lost, the pieces kept)
  if (W.cycle !== DEBRIS.cyc) { DEBRIS.cyc = W.cycle; DEBRIS.spent = 0;
    if ((W.cycle & 63) === 0) { const S = new Set(W.veh); for (const [V, r] of DEBRIS.rec) if (!S.has(V) || W.cycle - r.c > 8) DEBRIS.rec.delete(V); } }
  const L = DEBRIS.view, m = 1.5, t0 = W.cycle - 1; L.length = 0; let any = false;
  for (const V of W.veh) { const s = V.st; if (!V.t || V.t.boat || s.x < R.vx0 - m || s.x > R.vx1 + m || s.y < R.vy0 - m || s.y > R.vy1 + m) continue;
    const r = debRec(W, V); L.push(V); if (!r.fresh || r.n < 1) continue; any = true;
    if (typeof wrakDrop === 'function') wrakDrop(W, V, r, t0);   // Z480 (D1250): a panel just off — onto the road (view_pojazdy.js)
    if (r.pst !== 'wreck' && V.state === 'wreck') { debBlow(W, V, r, t0); r.cool = W.cycle + 3 * DEBRIS.cool; continue; }   // (blown up: no blow read off it this step)
    if (r.n < 2 || r.cool > W.cycle || V.air || V.netAir || V.sinkT != null || Math.hypot(r.ax, r.ay) + Math.hypot(r.vx, r.vy) < DEBRIS.u0) continue;
    const o = obb(V), rad = o.hl + 0.15, FX = typeof fixedNear === 'function' ? fixedNear(s.x - rad, s.y - rad, s.x + rad, s.y + rad) : FIXED;   // against the walls
    let bu = 0, bx = 0, by = 0; for (const F of FX) { if ((V.bay && F === V.bay.F) || s.x + rad < F.x0 || s.x - rad > F.x1 || s.y + rad < F.y0 || s.y - rad > F.y1) continue;
      DEBRECT[0][0] = DEBRECT[3][0] = F.x0; DEBRECT[1][0] = DEBRECT[2][0] = F.x1; DEBRECT[0][1] = DEBRECT[1][1] = F.y0; DEBRECT[2][1] = DEBRECT[3][1] = F.y1;
      // (deep in a box — a unit in its own bay: the host skips that box, a guest does not know it — is not a touch)
      const M = debSat(o.poly, DEBRECT, DEBAX, [o.f, o.r], debEps(r)); if (!M || M.o > DEBRIS.deep) continue;
      const u = Math.max(-(r.ax * M.nx + r.ay * M.ny), -(r.vx * M.nx + r.vy * M.ny));
      if (u > bu) { bu = u; bx = M.nx; by = M.ny; } }
    if (bu >= DEBRIS.u0) { const p = debDeep(o.poly, bx, by, 1); debMark(W, V, r, null, p[0], p[1], bx, by, bu); } }
  if (any) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {   // against each other (only when a car of this view moved on a step)
    const A = L[i], B = L[j], ra = DEBRIS.rec.get(A), rb = DEBRIS.rec.get(B); if (!(ra.fresh || rb.fresh) || ra.n < 2 || rb.n < 2) continue;
    if ((ra.cool > W.cycle && rb.cool > W.cycle) || A.air || B.air || A.netAir || B.netAir || A.sinkT != null || B.sinkT != null) continue;
    if (Math.hypot(A.st.x - B.st.x, A.st.y - B.st.y) > (A.t.L + B.t.L) / 2 + 0.1 || (typeof apart === 'function' && apart(A, B))) continue;
    if ((A.crush && A.crush.by === B) || (B.crush && B.crush.by === A)) continue;
    const oa = obb(A), ob = obb(B), M = debSat(oa.poly, ob.poly, [oa.f, oa.r], [ob.f, ob.r], Math.max(debEps(ra), debEps(rb))); if (!M || M.o > DEBRIS.deep) continue; const nx = M.nx, ny = M.ny;
    const u = Math.max(-((ra.ax - rb.ax) * nx + (ra.ay - rb.ay) * ny), -((ra.vx - rb.vx) * nx + (ra.vy - rb.vy) * ny));
    const mine = W.players.some((Q) => Q.car === A || Q.car === B); if (u < (mine ? DEBRIS.u0 : DEBRIS.uTraffic)) continue;   // (traffic nudging traffic: the step only stops it)
    const pa = debDeep(oa.poly, nx, ny, 1), pb = debDeep(ob.poly, nx, ny, -1), px = (pa[0] + pb[0]) / 2, py = (pa[1] + pb[1]) / 2, ma = A.t.m || 1, mb = B.t.m || 1;
    debMark(W, A, ra, B, px, py, nx, ny, u * Math.min(1.6, Math.max(0.4, 2 * mb / (ma + mb))));
    debMark(W, B, rb, A, px, py, -nx, -ny, u * Math.min(1.6, Math.max(0.4, 2 * ma / (ma + mb)))); }
  if (DEBRIS.pend.length && DEBRIS.pend[0].c < W.cycle) {   // the blows of the steps before: thrown now (those seen on this step wait for the next)
    let k = 0; for (const p of DEBRIS.pend) { if (p.c < W.cycle) debHit(W, p); else DEBRIS.pend[k++] = p; } DEBRIS.pend.length = k; } }
// render.js, round drawActors: high false — the pieces' shadows and the pieces on the ground (under the cars; the blows read here), true — those in the air.
// The pieces of a pass are gathered first, then filled colour by colour (a car's pieces lie side by side in the pool: a few fills a frame, not three a piece)
function drawDebris(R, high) {
  if (!DEBRIS.on || typeof VFX !== 'object' || !VFX.on || !W || !W.veh) return; if (!high) debStep(W, R); const P0 = DEBRIS.P; if (!P0) return;
  const { X, Y, sc, E, ex, ey } = R, now = (W.cycle || 0) - 1 + (R.alpha ?? 1), o = DEBRIS.o, P = pixGrid(X, Y, sc), D = DEBRIS.draw || debDrawBuf();
  let n = 0, ns = 0;
  for (const q of P0) { if (!q.life) continue; const a = now - q.t0; if (a < 0 || a >= q.life) continue; debAt(q, a, o);
    if (o.x < R.vx0 || o.x > R.vx1 || o.y < R.vy0 || o.y > R.vy1) continue; const up = o.z > 0.004; if (high && !up) continue;
    const C = debCells(q.sh, ((Math.round(o.th / (Math.PI / 8)) % 16) + 16) % 16), fd = Math.max(0, (a - (q.life - DEBRIS.fade)) / DEBRIS.fade);
    if (!high && up) { const s = q.zb ? persS(E, q.zb) : 1, cx = X(ex + (o.x - ex) * s), cy = Y(ey + (o.y - ey) * s);   // its shadow on the ground
      D.sC[ns] = C; D.sx[ns] = pixSX(cx - P / 2); D.sy[ns] = pixSY(cy - P / 2); D.sd2[ns] = q.sd; D.fd2[ns++] = fd; continue; }
    const s = persS(E, q.zb + o.z), cx = X(ex + (o.x - ex) * s), cy = Y(ey + (o.y - ey) * s);   // (up: drawn where its height puts it, as the eye sees it)
    D.C[n] = C; D.q[n] = q; D.x[n] = pixSX(cx - P / 2); D.y[n] = pixSY(cy - P / 2); D.fd[n++] = fd; }
  if (ns) { g.beginPath(); let c = 0; for (let k = 0; k < ns; k++) c += debRects(D.sC[k], D.sx[k], D.sy[k], P, -1, D.sd2[k], D.fd2[k]); if (c) { g.fillStyle = DEBCOL.shadow; g.fill(); } }
  for (const rim of [0, 1]) { let cur = null, c = 0;
    for (let k = 0; k < n; k++) { const col = rim ? D.q[k].rim : D.q[k].col;
      if (col !== cur) { if (c) { g.fillStyle = cur; g.fill(); } g.beginPath(); cur = col; c = 0; } c += debRects(D.C[k], D.x[k], D.y[k], P, rim, D.q[k].sd, D.fd[k]); }
    if (c) { g.fillStyle = cur; g.fill(); } }
  g.globalAlpha = 1; }
function debDrawBuf() { const m = DEBRIS.max, F = () => new Float64Array(m);   // the frame's gathered pieces (made once)
  return (DEBRIS.draw = { C: new Array(m), q: new Array(m), x: F(), y: F(), fd: F(), sC: new Array(m), sx: F(), sy: F(), sd2: F(), fd2: F() }); }
function debRects(C, ax, ay, P, rim, sd, fd) {   // the piece's pixels into the path (rim 0: its body, 1: its rim, −1: all — the shadow), crumbling away as fd goes 0 → 1
  let n = 0;
  for (let k = 0; k < C.length; k += 3) { if (rim >= 0 && C[k + 2] !== rim) continue; if (fd > 0 && pixHash(k, sd, 5) < fd) continue; g.rect(ax + C[k] * P, ay - C[k + 1] * P, P, P); n++; }
  DEBRIS.stats.cells += n; return n; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1800_debrisGround(R) { drawDebris(R, false); }   // Z279: bodywork bits on the ground, the flying ones' shadows
function layer_2100_debrisAir(R) { drawDebris(R, true); }   // Z279: the bits in the air, over the cars
