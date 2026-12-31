// @furki rank=1730 view
// furki — framework B (PLAN-RAMY.md §3 B, D307): the one emitter of what a car throws up from what it goes through, drawn as Z279's pixels
// (view_fxpix.js: one pixel size fixed to the ground, alpha in steps, smoothing off). What is thrown and in which colours is the material's own
// (mats.js rows, fx); where — the simulation's answer (mats.js matAt: the same layers and wetness the tyres feel). It took over four drawers:
// the beach's dust cloud (Z188, Z257, Z260: view_coast.js drawDust), the fields' and dirt roads' brown dust (Z240: view_wies.js drawFieldDust),
// the spray in the town's puddles and behind a fast car in the rain (Z218: view_weather.js drawSplash) and Z309's (D264) particles:
// - Z309 (Michał 19.12: „Przejeżdżany żywopłot powinien zostawiać deszcz zielonych listków (pikseli?). Przywalenie w stóg lub snopek siana
//   wywołuje deszcz żółtych igiełek. Najechanie na kałużę lawinę niebieskich igiełek. Jazda po błocie pierdzi brązowymi kropkami.”): a hedge torn
//   through (W.hedgeDown, breakable.js — the guest has it too) — a shower of green leaves, a trickle while a car pushes one (row zywoplot); a
//   haystack (wies.js WIESDECO 'stog') driven into, a hay bale (props2.js) knocked or rolling — yellow straw needles (row siano); a puddle — a
//   hollow's while the ground is wet (row kaluza) and now the town's rain puddles too (view_weather.js eachPuddle) — an avalanche of blue
//   needles off both sides, a big one on the way in; mud — a dirt road or a field wet, the farm's yard, a pigs' wallow — brown dots farting from
//   the rear wheels (row bloto);
// - a puff („puff”: the sand, a dry field or dirt road): pixel discs from the rear wheels growing and fading, more the faster; spinning wheels —
//   dug into the sand (beach.js V.bog / V.spinT rising) or spinning on a field (wies.js V.spinC) — a plume thrown back; „mist” (a wet road):
//   a few pale pixels behind a fast car in the rain.
// Read off the world once a step (a network guest sees what the host does: the cars, the hedges, the bales and the wetness are in its frame); one
// pool, one limit (SURFX.max), each particle a pure function of its age; the view's own hash for the dice (RND.SURFX — never W.R nor W.pR; W
// untouched). ?surfx=0 — none of it.
const SURFX = { on: true, max: 1400, g: 0.008, last: -1, Wd: null, seen: null, prev: null, hay: null, pud: null, dig: null, n: 0, pal: {}, puddle: 0.45,
  pudR: 1, pudV: [0.03, 0.35] };   // Z364 (D520): a splash's share of the row's most — the puddle's radius over pudR b, the speed from pudV[0] to pudV[1] b/c
try { const q = new URLSearchParams(location.search); if (q.get('surfx') === '0') SURFX.on = false; } catch (e) { SURFX.on = true; }   // (headless: on)
Object.assign(RND, { SURFX: 72 });   // (rnd.js: each purpose its own stream — drawing only)
const SXP = [];   // the pool: { x, y, z, vx, vy, vz, t, life, col, k (0 a dot, 1 a needle, 2 a puff), m (the row), on, r0, gr, a0, pal }
let SXI = 0;
const sxH = (...a) => u01(h32(RND.SURFX, ...a));
function sxPal() {   // the rows' colours by their fx's palette name (SURFX.pal: leaf, straw, water, mud, sand, soil, spray) — and pixel discs for the puffs
  for (const [k, R] of Object.entries(MATS.rows)) for (const f of Object.values(R.fx || {})) if (f.pal && f.col) { SURFX.pal[f.pal] = f.col;
    if (typeof PIXPAL !== 'undefined' && f.kind === 'puff') PIXPAL[f.pal] = f.col; }
  return SURFX.pal; }
if (typeof MATS !== 'undefined') sxPal();   // (the rows are the core's, loaded before this view)
function sxAdd(x, y, z, vx, vy, vz, t, life, col, k, m) {
  if (SXP.length < SURFX.max) SXP.push({}); const p = SXP[SXI]; SXI = (SXI + 1) % SURFX.max;
  Object.assign(p, { x, y, z, vx, vy, vz, t, life, col, k, m, on: true }); return p; }
function sxBurst(n, x, y, dx, dy, spread, v0, v1, up, F, k, t, life, seed, m) {   // n particles from (x, y) round the way (dx, dy), thrown up by up
  const P = F.col, base = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) { const a = base + (sxH(seed, i, 1) - 0.5) * 2 * spread, v = v0 + (v1 - v0) * sxH(seed, i, 2);
    sxAdd(x + (sxH(seed, i, 3) - 0.5) * 0.12, y + (sxH(seed, i, 4) - 0.5) * 0.12, 0.03 + 0.1 * sxH(seed, i, 5), Math.cos(a) * v, Math.sin(a) * v,
      up * (0.6 + 0.8 * sxH(seed, i, 6)), t, life * (0.7 + 0.6 * sxH(seed, i, 7)), P[Math.floor(sxH(seed, i, 8) * P.length)], k, m); } }
function sxPuff(F, x, y, vx, vy, t, d, m) {   // one puff of dust: a pixel disc that grows and fades (F: the row's „puff”)
  const p = sxAdd(x, y, 0, vx, vy, 0, t, F.life, F.col[0], 2, m); p.r0 = F.r0; p.gr = F.grow; p.a0 = F.a * (0.55 + 0.45 * d); p.pal = F.pal; return p; }
function sxPuddle(x, y, reach) {   // view_weather.js: a town's rain puddle under the car (the ones drawn while the ground is wet) → its radius (b), 0: none
  if (typeof eachPuddle !== 'function') return 0; let hit = 0;
  eachPuddle(x - 1.2, x + 1.2, y - 1.2, y + 1.2, (P, k) => { if (Math.hypot(P[k] - x, P[k + 1] - y) < P[k + 2] + reach) hit = Math.max(hit, P[k + 2]); }); return hit; }
function sxHollowR(x, y, w) {   // Z364: the radius (b) of the hollow's puddle under (x, y) at wetness w (mats.js MATL kaluza: the same rule), 0: none
  if (typeof WGROUND === 'undefined' || !WGROUND || !WGROUND.hollows) return 0; let best = 0;
  for (const [hx, hy, r] of WGROUND.hollows) { const R = r * (WIES.puddle[0] + (WIES.puddle[1] - WIES.puddle[0]) * w); if (Math.hypot(x - hx, y - hy) < R) best = Math.max(best, R); }
  return best; }
function sxSplash(r, v) {   // Z364 (D520): how much of the row's most a puddle of radius r throws at speed v — 0 to 1, size times speed
  const sz = Math.max(0, Math.min(1, r / SURFX.pudR)), [v0, v1] = SURFX.pudV, sp = Math.max(0, Math.min(1, (v - v0) / (v1 - v0))); return sz * sp; }
function sxGround(V, w, vw) {   // [the row a car throws up from, its depth]: the simulation's material (mats.js matAt) as the eye takes it
  if (typeof tunIn === 'function' && tunIn(V)) return w > 0 && !tunRoof(V) ? ['mokry', w] : [null, 0];   // v273a (D1621): in a rail tunnel its concrete floor
  // (D1519) — wet only in an open cut, under the cover dry: no snow, puddle nor spray thrown there
  const st = V.st, g = matAt(W, st.x, st.y, w);
  if ((!g || g.k === 'mokry') && vw > 0) { const pr = sxPuddle(st.x, st.y, V.t.L * SURFX.puddle); if (pr > 0) return ['kaluza', 1, pr]; }   // (a town's puddle: the drawing's
  // own; its radius — Z364)
  if (!g) return [null, 0]; const k = g.k; if (k === 'kaluza') return [k, g.d, sxHollowR(st.x, st.y, w)];   // (Z364: the hollow's puddle and its radius)
  if ((k === 'grunt' || k === 'pole') && (w > 0.3 || g.yard)) return ['bloto', g.d];   // a dirt road or a field wet, the farm's yard: mud
  return [k, g.d]; }
function sxStep(c) {   // once a step: what each car in play threw up
  if (SURFX.Wd !== W) { SURFX.Wd = W; SURFX.seen = new Set(Object.keys(W.hedgeDown || {})); SURFX.prev = new WeakMap(); SURFX.hay = new WeakMap();
    SURFX.pud = new WeakMap(); SURFX.dig = new WeakMap(); SXP.length = 0; SXI = 0; }   // (WeakMaps: a car or a bale gone from the world is not held)
  sxPal(); const RW = MATS.rows, w = typeof wetOf === 'function' ? wetOf(W) : 0, wn = typeof weatherNow === 'function' ? weatherNow(W, true) : null;
  const vw = wn ? wn.wet : w, rain = wn ? wn.rain : 0, G = typeof hedgeGrid === 'function' ? hedgeGrid() : null, Hf = RW.zywoplot.fx, Sf = RW.siano.fx.hit;
  for (const k of Object.keys(W.hedgeDown || {})) { if (SURFX.seen.has(k)) continue; SURFX.seen.add(k); const h = G && G.list[k]; if (!h) continue;   // a hedge torn
    const side = W.hedgeDown[k], hz = h.y1 - h.y0 < h.x1 - h.x0, F = Hf.hit;
    sxBurst(F.n, (h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, hz ? 0 : side, hz ? side : 0, 1.5, 0.015, 0.06, 0.06, F, 0, c, F.life, c * 7 + +k, 'zywoplot'); }
  if (G) for (const k of Object.keys(W.hedgePush || {})) { const h = G.list[k], F = Hf.push;
    if (h && c % 2 === 0) sxBurst(F.n, (h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, 0, 1, 3.1, 0.006, 0.025, 0.045, F, 0, c, F.life, c * 11 + +k, 'zywoplot'); }
  const stog = typeof WIESDECO !== 'undefined' ? WIESDECO.filter((q) => q.k === 'stog') : [];
  for (const V of W.veh) { const st = V.st, v = Math.abs(st.v || 0); if (V.t.boat || V.air || V.sinkT != null) continue; const id = V;   // (a car's own object: the host's and the guest's live on)
    const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]], sd = Math.sign(st.v || 1), seed = c * 31 + Math.round(st.x * 13 + st.y * 7);
    const b0 = V.bog || 0, t0 = V.spinT || 0, was = SURFX.dig.get(id), dig = !!was && b0 > 0 && (b0 > was[0] || t0 > was[1]); SURFX.dig.set(id, [b0, t0]);   // Z260: dug in
    const spin = dig || (V.spinC != null && c - V.spinC < 3);   // (the wheels spinning: dug into the sand, or on a field — wies.js fieldStep)
    const inS = v > 0.02 && stog.some((q) => Math.hypot(st.x - (q.x0 + q.x1) / 2, st.y - (q.y0 + q.y1) / 2) < (q.x1 - q.x0) / 2 + V.t.L * 0.4);   // into a haystack
    if (inS) { sxBurst(SURFX.hay.get(id) >= c - 20 ? Sf.again : Sf.n, st.x + f[0] * V.t.L * 0.4 * sd, st.y + f[1] * V.t.L * 0.4 * sd, f[0] * sd, f[1] * sd, 1.4, 0.02,
      0.07 + v * 0.3, 0.065, Sf, 1, c, Sf.life, seed + 1, 'siano'); SURFX.hay.set(id, c); }
    if (v < 0.02 && !spin) { SURFX.pud.delete(id); continue; }
    const [m, d, pr] = sxGround(V, w, vw), F = m && RW[m].fx && RW[m].fx.roll; if (m !== 'kaluza') SURFX.pud.delete(id); if (!F) continue;
    const back = (s, u) => [st.x - f[0] * V.t.L * u * sd + r[0] * s * V.t.W * 0.4, st.y - f[1] * V.t.L * u * sd + r[1] * s * V.t.W * 0.4];   // a rear wheel
    if (F.kind === 'puff') { if (v < F.v && !spin) continue; const k = spin ? 2 : Math.min(3, Math.round(F.n * v / F.v));
      for (let j = 0; j < k; j++) { const u = h32(RND.SURFX, c, j, Math.round(st.x * 8)), [x, y] = back(j % 2 ? 1 : -1, 0.45), s = spin ? F.spin : v * F.sp;
        sxPuff(F, x, y, -f[0] * sd * s + (u01(u) - 0.5) * F.jit, -f[1] * sd * s + (u01(u >>> 9) - 0.5) * F.jit, c, d, m); } continue; }
    if (F.kind === 'needles') { const first = !SURFX.pud.has(id); SURFX.pud.set(id, c);   // a puddle: off both sides, a wave on the way in
      const q = sxSplash(pr || 0, v), nq = Math.round((first ? F.first : F.most) * q);   // Z364 (D520): as big as the puddle and the speed — the row's numbers the most
      if (nq > 0) for (const s of [-1, 1]) sxBurst(nq, st.x + r[0] * s * V.t.W * 0.5, st.y + r[1] * s * V.t.W * 0.5,
        r[0] * s - f[0] * sd * 0.4, r[1] * s - f[1] * sd * 0.4, 0.6, 0.01, 0.03 + v * 0.35 * (0.5 + 0.5 * q), 0.05 + v * 0.2 * (0.5 + 0.5 * q), F, 1, c, F.life, seed + 2 + s, m);
      continue; }
    if (F.kind === 'dots' && sxH(seed, Math.floor(c / 3), 9) < F.p + v * F.pv) {   // mud: a fart of dots from the rear wheels now and then
      for (const s of [-1, 1]) { const [x, y] = back(s, 0.42); sxBurst(F.n + Math.round(v * F.nv), x, y, -f[0] * sd, -f[1] * sd, 0.7, 0.008, 0.02 + v * 0.3, 0.03, F, 0, c, F.life, seed + 5 + s, m); }
      continue; }
    if (F.kind === 'mist' && rain > F.rain && v > F.v) for (const s of [-1, 1]) { const [x, y] = back(s, 0.42);   // a wet road in the rain: a fine spray
      sxBurst(F.n, x, y, -f[0] * sd, -f[1] * sd, 0.5, 0.005, 0.01 + v * 0.1, 0.02, F, 0, c, F.life, seed + 7 + s, m); } }
  for (const p of W.props || []) { if (p.gone || (p.kind !== 'bale' && p.kind !== 'sbale')) continue; const sp = Math.hypot(p.vx, p.vy), was = SURFX.prev.get(p) ?? 0;   // bales
    if (sp > 0.01 && (sp > was + 0.015 || c % 3 === 0)) sxBurst(sp > was + 0.015 ? 34 : 4, p.x, p.y, p.vx || 0.01, p.vy, 2.2, 0.006, 0.02 + sp * 0.5, 0.05, Sf, 1, c, 36,
      c * 13 + (p.d2 | 0), 'siano');
    SURFX.prev.set(p, sp); } }
function drawSurfx(R) {   // render.js, after the actors: the pool's particles in view as pixels
  if (!SURFX.on || typeof pixBegin !== 'function' || typeof MATS === 'undefined') return; const c = W.cycle || 0;
  if (c !== SURFX.last) { const n = SURFX.last < 0 || c < SURFX.last ? 1 : Math.min(3, c - SURFX.last); for (let k = n - 1; k >= 0; k--) sxStep(c - k); SURFX.last = c; }
  const { proj, sc } = R, now = c - 1 + (R.alpha ?? 1), sm = pixBegin(g, R.X, R.Y, sc); let n = 0;
  for (const p of SXP) { if (!p.on) continue; const a = now - p.t; if (a < 0) continue; if (a >= p.life) { p.on = false; continue; }
    if (p.k === 2) { const s = Math.min(a, 14), x = p.x + p.vx * s, y = p.y + p.vy * s + a * 0.004; if (x < R.vx0 || x > R.vx1 || y < R.vy0 || y > R.vy1) continue;   // a puff
      const [sx, sy] = proj(x, y, 0); n++; pixPuff(g, p.pal, sx, sy, 2 * (p.r0 + a * p.gr) * sc, p.a0 * (1 - a / p.life)); continue; }
    const tl = Math.min(a, p.vz > 0 ? 2 * p.vz / SURFX.g : 0), x = p.x + p.vx * tl, y = p.y + p.vy * tl, z = Math.max(0, p.z + p.vz * a - 0.5 * SURFX.g * a * a);
    if (x < R.vx0 || x > R.vx1 || y < R.vy0 || y > R.vy1) continue; const [sx, sy] = proj(x, y, z), al = z > 0 ? 1 : 1 - (a - tl) / Math.max(1, p.life - tl); n++;
    if (p.k === 1 && z > 0) { const vz = p.vz - SURFX.g * a, [tx, ty] = proj(x - p.vx * 2.5, y - p.vy * 2.5, Math.max(0, z - vz * 2.5));
      pixLine(g, tx, ty, sx, sy, [p.col], al, false, 3); } else pixCell(g, sx, sy, p.col, al); }
  SURFX.n = n; fxEndPass(g, sm); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_2400_surfx(R) { drawSurfx(R); }   // framework B: everything thrown up from under the wheels and out of hedges and hay, as pixels
