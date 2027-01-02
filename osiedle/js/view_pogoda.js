// @furki rank=1795 view
// furki — M10 „Pogoda i woda”, drawing only (zpog, D700–D709, OWN; pogoda.js holds the weather): what each POGODA row looks and sounds like.
// The snow on the ground (white where it lies, the plough's lanes dark and wet, never on the water), the low points' water (a flooded
// underpass), on the cars their layers (WARSTWA: dirt, a cap of snow on a standing car), the plough's blade and beacon, the glints on wet glass
// (Z378 „odblaski na szybach”), the snow on the flat roofs (view_build.js pogRoof), the cloud shadows sailing over the town on a fair day (list
// 5.12 f), the snowflakes, the downpour's denser streaks (view_weather.js weatherNow: pogWeatherNow), the fog, the rain's noise, the legend's
// line and the low points on the whole map (M). Its dice from the view's own hash (h32 of fixed numbers, never W.R): a guest draws the same.
// ?niebo=ulewa|snieg|mgla|deszcz|sucho — this page's weather (a probe, a link to show it; a ?test page none). Nothing here writes the world.
// zui1 (Z455 „Słaba ta śnieżyca! Trzeba to przemyśleć i poprawić” — on his picture a pink-grey haze over everything, no flakes; D935, OWN): the
// snow drawn so it reads as snow and the street stays readable. The ground: white, textured snow on the pavements, yards and squares (LOTS,
// exact to the kerb; no lot is on water), the streets grey slush — darker where the plough passed — so the roads stay dark corridors with the cars on
// them (it was one milky layer over every cell, roads too: the whole picture went white by day and pink-brown by night). The flakes: drawn
// AFTER the pixel filter (a HUD layer under every message — the filter averaged 2-px squares into a grey veil), two depths — far small squares
// and near big ones with a shadow so they show on white too — drifting with a gusty wind; dimmer at night; as many path commands as before. Visibility: a white veil only
// at the picture's edges (blue-grey by night), the middle round you clear — in the fog too.
// zui1 review: a blizzard at full fall (two tiled sheets of flakes and wind streaks under the near flakes) and the lamps' light on the snowy
// lots without its colour (render.js light pass: layer_5080_pogSwiatlo) — by night warm white under a lamp, blue-grey between, not pink-orange.
const POGV = { cell: 1, cloudN: 10, cloudSpan: 40, cloudR: [4, 8],   // (10 clouds a 40 b tile: about half the ground in shade, each smaller than the view)
  cloudV: [0.012, 0.005], cloudA: 0.28, flakeN: 170, snowN: 230, flakeMax: 440, roof: 0.85, fog: 0.62, cnt: { cells: 0, cars: 0, flakes: 0, lots: 0 },
  water: null, snd: null, vol: 0, pool: null, pat: null, lot: 0.92, slush: 0.2, near: 0.5, veil: 0.42, clear: 0.42,   // zui1 (D935): snowN flakes a 1056×792 screen at full
  snowA: 1.85,   // fall (was 170), at most snowA such screens' worth (was 2.6): denser on a usual screen, no more on a big one than before
  sheet: [64, 30], lotSat: 0.9, moon: 'rgb(10,22,46)' };   // zui1 review: the sheets' flakes a tile; the lots' light: its colour taken, the moon's added
Object.assign(RND, { POGV: 93 });   // (rnd.js: the view's own stream — pogoda.js names it too since v281r: the snow's patches)
if (MAT && MAT.car) MAT.car.plow = '#e8902a';   // (the plough's body: view_actors.js draws a type without its own sprite by its colour)
try { const q = new URLSearchParams(typeof location !== 'undefined' ? location.search || '' : ''), id = q.get('niebo');
  if (!q.has('test') && id && POGODA[id] && POG.on) RAINS.force = pogSet(id); } catch (e) { /* no address */ }
function pogWeatherNow(W, o, cycle) {   // view_weather.js weatherNow, wrapped: the row's picture — the downpour denser, snow and fog no streaks (their own layers)
  if (!POG.on || !o) return o; const N = pogNow(W), R = POGODA[N.id]; o.kind = N.id; o.fall = R.opad === 'platki' && (N.f || cycle) ? N.s : 0;
  if (R.opad === 'platki' || (!R.opad && N.f)) o.rain = 0; else if (N.id === 'ulewa') o.rain = Math.min(1.6, o.rain * 1.6); return o; }
if (typeof weatherNow === 'function') { const wn0 = weatherNow; weatherNow = (W, cycle) => pogWeatherNow(W, wn0(W, cycle), cycle); }   // (as kronika's key card)
if (typeof drawClock === 'function') { const dc0 = drawClock;   // (view_clock.js: the clock's sign — snow and fog a cloud too, snow with white flakes under it)
  drawClock = (x, y, r, h, rain) => { const N = POG.on && W ? pogNow(W) : null, sn = N && N.id === 'snieg' && N.s > 0.15; dc0(x, y, r, h, sn || (N && N.id === 'mgla') ? 0.5 : rain);
    if (sn) { const ix = x, iy = y - r * 0.4, ir = r * 0.13; g.fillStyle = '#ffffff'; g.beginPath();
      for (let k = -1; k <= 1; k++) { g.moveTo(ix + k * ir * 0.7 + ir * 0.18, iy + ir * 1.25); g.arc(ix + k * ir * 0.7, iy + ir * 1.25, ir * 0.18, 0, Math.PI * 2); } g.fill(); } }; }
// Z266's settings line (view_title.js POGODA): ZMIENNA → DESZCZ → ULEWA → ŚNIEG → MGŁA → SŁOŃCE, kept in the browser as before ('furki.weather');
// D2190 (v277c): SNIEG off — no ŚNIEG in it (a kept 'snieg' reads as ZMIENNA)
if (POG.on && typeof WEATHERSET === 'object' && typeof weatherForce === 'function') {
  WEATHERSET.modes = ['cycle', 'rain', 'ulewa', 'snieg', 'mgla', 'sun'].filter((m) => m !== 'snieg' || SNIEG.on); const wf0 = weatherForce;
  weatherForce = (m) => { if (m === 'cycle') { pogSet(null); return null; } const f = pogSet(m === 'rain' ? 'deszcz' : m === 'sun' ? 'sucho' : m); return m === 'rain' || m === 'sun' ? wf0(m) : f; };
  if (typeof location !== 'undefined' && location) try {   // (the kept choice read again: view_weather.js read it before the new modes were there)
    const f = weatherPick(location.search, JSON.parse(localStorage.getItem(WEATHERSET.key))); if (f !== undefined) WEATHER.force = f; } catch (e) { /* no storage */ } }
function pogWaterCell(i, j) {   // a cell on the water (no snow there) — worked out once a cell
  const n = WW + 1, k = j * n + i; let M = POGV.water; if (!M || M.n !== n) M = POGV.water = { n, a: new Uint8Array(n * (WH + 1)) };
  if (i < 0 || j < 0 || i > WW || j > WH) return true; let v = M.a[k]; if (!v) { v = M.a[k] = inWater(i + 0.5, j + 0.5) ? 2 : 1; } return v === 2; }
function pogSnowPat() {   // the snow's texture once: white with faint blue-grey hollows and a few glints (a 64 px tile anchored to the ground)
  if (POGV.pat || typeof document === 'undefined' || !document.createElement) return POGV.pat; const C = document.createElement('canvas'); C.width = C.height = 64;
  const q = C.getContext && C.getContext('2d'); if (!q) return null; q.fillStyle = '#eef3f9'; q.fillRect(0, 0, 64, 64);
  for (let k = 0; k < 14; k++) { const u = (m) => u01(h32(RND.POGV, 77, k, m)); q.fillStyle = `rgba(150,170,196,${(0.08 + 0.1 * u(3)).toFixed(2)})`;
    q.beginPath(); q.ellipse(u(0) * 64, u(1) * 64, 4 + 10 * u(2), 2 + 4 * u(2), u(4) * 3, 0, Math.PI * 2); q.fill(); }
  q.fillStyle = '#ffffff'; for (let k = 0; k < 22; k++) { const u = (m) => u01(h32(RND.POGV, 78, k, m)); q.fillRect(Math.floor(u(0) * 64), Math.floor(u(1) * 64), 1, 1); }
  return (POGV.pat = q.createPattern ? q.createPattern(C, 'repeat') : null); }
// Z495 (Michał 31.12: „Śnieżyca może wrócić, ale niech nie zamienia wszystkich bloków na białe… Niech ta biel się akumuluje jak proszek”; D2556,
// OWN — to his veto): the picture's snow settles like powder — slowly and in patches. v281r (D2730): the cover and its patches are the core's
// (pogoda.js pogSnowCurve — the one curve the grip, the plough and this read: from the step the snow began over SNIEGNAR.in steps, ≈ 4 min;
// pogPatch — a point's own threshold: big blots with a fine grain, the same on every machine): at a sixth only the noise's hollows are dusted,
// at half most of the ground, at the full cover all of it. Half-b cells, runs of one step drawn as one rectangle: on the streets the slush by
// its step, on the lots (clipped to them) a powder of white grains (PROSZ.pow) at the low steps, the textured snow at the high ones; the flat
// roofs each whiten when the cover reaches its own place's threshold, powdered first. PROSZ.on false (?proszek=0): v276's even picture of the
// same cover (no patches drawn).
const PROSZ = { on: typeof CITYSW === 'function' ? CITYSW('proszek', true, 'view') : true, cell: 0.25, maxc: 4000,
  pow: null, steps: 6, nz: new Map(), cnt: { cells: 0, runs: 0 } };   // (nz: the core's noise of each 8 b square's cells, worked out once a square)
function pogNoiseCell(i, j) {   // pogNoise at the middle of cell (i, j) of PROSZ.cell — from its 8 b square's table (a cache of the pure function: at most 4096 squares)
  const m = Math.round(8 / PROSZ.cell), I = Math.floor(i / m), J = Math.floor(j / m), key = I * 4096 + J; let T = PROSZ.nz.get(key);
  if (!T) { if (PROSZ.nz.size > 4096) PROSZ.nz.clear(); T = new Float32Array(m * m); for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) T[b * m + a] = pogNoise((I * m + a + 0.5) * PROSZ.cell, (J * m + b + 0.5) * PROSZ.cell);
    PROSZ.nz.set(key, T); }
  return T[(j - J * m) * m + (i - I * m)]; }
function pogPowder(k) {   // a 64 px tile of white grains (k 0: sparse, 1: dense) — the low steps' powder, anchored to the ground like the snow's texture
  const M = PROSZ.pow || (PROSZ.pow = {}); if (k in M) return M[k]; M[k] = null; if (typeof document === 'undefined' || !document.createElement) return null;
  const C = document.createElement('canvas'); C.width = C.height = 64; const q = C.getContext && C.getContext('2d'); if (!q || !q.createPattern) return null;
  const n = k ? 420 : 150; for (let i = 0; i < n; i++) { const u = (m) => u01(h32(RND.POGV, 90 + k, i, m)), r = u(2) < 0.7 ? 1 : 2;
    q.fillStyle = u(3) < 0.12 ? 'rgba(214,224,238,0.9)' : 'rgba(252,253,255,0.97)'; q.fillRect(Math.floor(u(0) * 64), Math.floor(u(1) * 64), r, r); }
  return (M[k] = q.createPattern(C, 'repeat')); }
function drawPogProszek(R, N) {   // Z495: the snow by half-b cells — the slush on every cell off the water, the lots' powder and snow over it
  const { X, Y, sc } = R, c = PROSZ.cell, K = PROSZ.steps, i0 = Math.floor(Math.max(0, R.vx0) / c), i1 = Math.ceil(Math.min(WW, R.vx1) / c), j0 = Math.floor(Math.max(0, R.vy0) / c);
  const j1 = Math.ceil(Math.min(WH, R.vy1) / c), B = Array.from({ length: K }, () => []), C = W.pog && W.pog.clr; let any = false, n = 0, runs = 0;
  const st = Math.max(1, Math.ceil(Math.sqrt(((i1 - i0) * (j1 - j0)) / PROSZ.maxc)));   // (a cap: a view of more than PROSZ.maxc cells — zoomed out — takes every st-th, st wide)
  if (C) for (const k in C) { any = true; break; }
  for (let j = j0; j < j1; j += st) { let a = -1, q = -1; const y = (j + 0.5) * c;
    for (let i = i0; ; i += st) { let b = -1; const end = i >= i1; if (!end) { const x = (i + 0.5) * c; n++;
        if (!pogWaterCell(Math.floor(x), Math.floor(y))) { const s0 = any && C[Math.floor(x) * 4096 + Math.floor(y)] != null ? pogSnowBase(W, x, y, N) : N.snow, v = pogPatch(x, y, N.snow, pogNoiseCell(i, j)) * (s0 / N.snow);
          b = v > 0.04 ? Math.min(K - 1, Math.floor(v * K - 1e-9)) : -1; } }
      if (b !== q) { if (q >= 0) { B[q].push(a, j, i - a); runs++; } a = i; q = b; } if (end) break; } }
  const rects = (L) => { g.beginPath(); for (let k = 0; k < L.length; k += 3) g.rect(X(L[k] * c), Y((L[k + 1] + st) * c), L[k + 2] * c * sc + 0.5, st * c * sc + 0.5); };
  for (let b = 0; b < K; b++) { if (!B[b].length) continue; rects(B[b]); g.fillStyle = `rgba(214,220,230,${(POGV.slush * (0.3 + 0.7 * (b + 1) / K)).toFixed(3)})`; g.fill(); }
  g.save(); g.beginPath(); let nl = 0;   // the lots: clipped to them, the low steps a powder, the high ones the snow's texture
  for (const l of LOTS) { if (l.x1 < R.vx0 || l.x0 > R.vx1 || l.y1 < R.vy0 || l.y0 > R.vy1) continue; g.rect(X(l.x0), Y(l.y1), (l.x1 - l.x0) * sc, (l.y1 - l.y0) * sc); nl++; }
  if (nl) { g.clip(); const pat = pogSnowPat();
    for (let b = 0; b < K; b++) { if (!B[b].length) continue; const f = (b + 1) / K, pw = f <= 0.34 ? pogPowder(0) : f <= 0.5 ? pogPowder(1) : null;
      rects(B[b]); if (pw && R.anchor) { g.globalAlpha = 0.6 + 0.4 * f; g.fillStyle = R.anchor(pw, 64); } else { g.globalAlpha = POGV.lot * Math.min(1, 0.1 + 0.9 * f);
        g.fillStyle = pat && R.anchor ? R.anchor(pat, 32) : '#eef3f9'; } g.fill(); } }
  g.restore(); POGV.cnt.cells = n; POGV.cnt.lots = nl; PROSZ.cnt = { cells: n, runs, cov: N.snow }; }
function drawPogSnieg(R) {   // the snow on the ground: the lots white (exact to the kerb), the streets slush — runs of the same depth one rectangle; the plough's lanes dark
  const N = pogNow(W); if (!(N.snow > 0.01)) return;
  if (PROSZ.on && N.snow < 1 && SNIEGNAR.on) { drawPogProszek(R, N); return; }   // Z495: the powder (above); once all settled (every cell's patch
  // ≥ 1: the cover full) v276's own even snow below — the same picture (lots' luma 176 both), its cost
  if (!(N.snow > 0.03)) return;
  const { X, Y, sc } = R, i0 = Math.max(0, Math.floor(R.vx0)), i1 = Math.min(WW, Math.ceil(R.vx1));
  const j0 = Math.max(0, Math.floor(R.vy0)), j1 = Math.min(WH, Math.ceil(R.vy1)), B = [[], [], [], []], C = W.pog && W.pog.clr; let n = 0, any = false;
  if (C) for (const k in C) { any = true; break; }   // (no lane cleared: the ground's cover everywhere — no look-up a cell)
  for (let j = j0; j < j1; j++) { let a = -1, q = -1;   // the slush on every cell off the water by its depth (none where the plough just passed); the lots over it
    for (let i = i0; i <= i1; i++) { const s = i < i1 && !pogWaterCell(i, j) ? (any && C[i * 4096 + j] != null ? pogSnowBase(W, i + 0.5, j + 0.5, N) : N.snow) : 0;
      const b = s > 0.05 ? Math.min(3, Math.floor(s * 4 - 1e-9)) : -1;
      if (b !== q) { if (q >= 0) { B[q].push(a, j, i - a); n++; } a = i; q = b; } } }
  for (let b = 0; b < 4; b++) { const L = B[b]; if (!L.length) continue; g.beginPath();
    for (let k = 0; k < L.length; k += 3) g.rect(X(L[k]), Y(L[k + 1] + 1), L[k + 2] * sc + 0.5, sc + 0.5);
    g.fillStyle = `rgba(214,220,230,${(POGV.slush * (0.45 + 0.18 * b)).toFixed(3)})`; g.fill(); }
  const pat = pogSnowPat(), cov = POGV.lot * Math.min(1, N.snow * 1.25); let nl = 0;   // the lots: textured white
  g.save(); g.globalAlpha = cov; g.fillStyle = pat && R.anchor ? R.anchor(pat, 32) : '#eef3f9'; g.beginPath();
  for (const l of LOTS) { if (l.x1 < R.vx0 || l.x0 > R.vx1 || l.y1 < R.vy0 || l.y0 > R.vy1) continue; g.rect(X(l.x0), Y(l.y1), (l.x1 - l.x0) * sc, (l.y1 - l.y0) * sc); nl++; }
  g.fill(); g.restore(); POGV.cnt.cells = n; POGV.cnt.lots = nl; }
function drawPogNiecki(R) {   // a flooded low point: brown-grey water to its depth, rings of the rain on it, its rim
  const { X, Y, sc } = R, t = (W.cycle || 0) + (R.alpha ?? 1);
  for (const Q of pogNiecki()) { const l = pogLevel(W, Q.id); if (!(l > 0.02) || !R.vis(Q)) continue; const x = X(Q.x0), y = Y(Q.y1), w = (Q.x1 - Q.x0) * sc, h = (Q.y1 - Q.y0) * sc;
    g.fillStyle = `rgba(74,92,104,${(0.3 + 0.55 * Math.min(1, l)).toFixed(2)})`; g.fillRect(x, y, w, h);
    g.strokeStyle = `rgba(200,214,226,${(0.25 + 0.3 * l).toFixed(2)})`; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath();
    for (let k = 0; k < 6; k++) { const u = u01(h32(RND.POGV, k, Q.x0 * 10 | 0)), v = u01(h32(RND.POGV, k, Q.y0 * 10 | 0, 1)), ph = (t / 30 + u) % 1, r = (0.1 + 0.4 * ph) * sc;
      const cx = x + w * (0.1 + 0.8 * u), cy = y + h * (0.15 + 0.7 * v); g.moveTo(cx + r, cy); g.ellipse(cx, cy, r, r * 0.55, 0, 0, Math.PI * 2); }
    g.stroke(); g.strokeStyle = 'rgba(40,50,58,0.6)'; g.strokeRect(x, y, w, h); } }
function pogCarPose(R, o) { const V = o.V, [X, Y, sc] = R.at(typeof thingZ === 'function' ? thingZ(o.x, o.y, { lay: V.lay, air: V.air }) : 0); return [X(o.x), Y(o.y), sc]; }
const POGSPOT = new WeakMap();   // a car's own dirt spots (from its number, once a car)
function pogSpots(V) { let F = POGSPOT.get(V); if (F) return F; const id = (V.uid ?? V.st.x * 7) | 0;
  F = Float32Array.from({ length: 27 }, (v, k) => u01(h32(RND.POGV, id, Math.floor(k / 3), 2 + (k % 3)))); POGSPOT.set(V, F); return F; }
function drawPogAuta(R) {   // the layers on the cars (dirt, a snow cap), the plough's blade and beacon, the glints on wet glass
  const L = R.vpose || [], N = pogNow(W), glint = POGODA[N.id].odblaski || (R.L && R.L.wet > 0.4); let n = 0;
  for (const o of L) { const V = o.V; if (o.hid || V.t.boat || V.sinkT != null) continue; const d = V.dirt || 0, s = V.sn || 0, plow = !!V.t.plug;
    if (!(d > 0.04 || s > 0.04 || plow || glint)) continue; if (o.x < R.vx0 || o.x > R.vx1 || o.y < R.vy0 || o.y > R.vy1) continue;
    const [x, y, sc] = pogCarPose(R, o), Lh = V.t.L / 2 * sc, Wh = V.t.W / 2 * sc; n++; g.save(); g.translate(x, y); g.rotate(o.hd * D2R);
    if (d > 0.04) { g.fillStyle = `rgba(92,66,40,${(0.12 + 0.38 * d).toFixed(2)})`; g.fillRect(-Wh, Lh * 0.15, Wh * 2, Lh * 0.85);   // (the sills and the rear: splashed)
      g.beginPath(); const k = Math.round(3 + 6 * d), F = pogSpots(V);
      for (let q = 0; q < k; q++) { const r = (0.05 + 0.07 * F[q * 3 + 2]) * sc, px = (-0.9 + 1.8 * F[q * 3]) * Wh, py = (-0.8 + 1.8 * F[q * 3 + 1]) * Lh;
        g.moveTo(px + r, py); g.arc(px, py, r, 0, Math.PI * 2); }
      g.fillStyle = `rgba(74,52,30,${(0.2 + 0.5 * d).toFixed(2)})`; g.fill(); }
    if (s > 0.04) { g.fillStyle = `rgba(246,249,252,${(0.35 + 0.6 * s).toFixed(2)})`; g.fillRect(-Wh * 0.8, -Lh * 0.55, Wh * 1.6, Lh * 1.1); }
    if (plow && V.state !== 'wreck') { g.fillStyle = '#d8d2c4'; g.fillRect(-Wh - 0.35 * sc, -Lh - 0.16 * sc, Wh * 2 + 0.7 * sc, 0.14 * sc);   // the blade, wider than it
      g.fillStyle = '#5a5248'; g.fillRect(-Wh - 0.35 * sc, -Lh - 0.04 * sc, Wh * 2 + 0.7 * sc, 0.04 * sc);
      const on = Math.floor((W.cycle || 0) / 5) % 2; g.fillStyle = on ? '#ffb43a' : '#7a5020'; g.fillRect(-Wh * 0.4, -0.05 * sc, Wh * 0.8, 0.09 * sc); }   // (the beacon)
    if (glint && !plow && !(typeof tunRoof === 'function' && tunRoof(V))) {   // (D1621: no wet glass under a rail tunnel's cover)
      g.strokeStyle = `rgba(232,242,255,${(0.28 + 0.25 * Math.min(1, R.L ? R.L.wet : 1)).toFixed(2)})`; g.lineWidth = Math.max(1, sc * 0.025); g.beginPath();
      g.moveTo(-Wh * 0.55, -Lh * 0.42); g.lineTo(Wh * 0.1, -Lh * 0.6); g.moveTo(-Wh * 0.2, -Lh * 0.36); g.lineTo(Wh * 0.45, -Lh * 0.54); g.stroke(); }   // (the windscreen)
    g.restore(); }
  POGV.cnt.cars = n; }
function pogRoof(g2, top, F) {   // view_build.js after a flat roof: the snow on it (none on a pitched one); Z495: each roof its own place's threshold, powder first
  if (!POG.on) return; const N = pogNow(W); let s = N.snow; if (!(s > 0.05) || !top || top.length < 3) return;
  if (PROSZ.on && F && SNIEGNAR.on) { s = pogPatch((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, s); if (!(s > 0.05)) return;
    if (s < 0.5) { const pw = pogPowder(s < 0.25 ? 0 : 1); if (pw && pw.setTransform && typeof DOMMatrix === 'function') { pw.setTransform(new DOMMatrix().translate(top[0][0], top[0][1]));
      g2.save(); g2.globalAlpha = 0.6 + 0.6 * s; g2.fillStyle = pw; g2.beginPath(); top.forEach((p, i) => (i ? g2.lineTo(...p) : g2.moveTo(...p))); g2.closePath(); g2.fill(); g2.restore(); return; } } }
  g2.fillStyle = `rgba(240,244,250,${(POGV.roof * Math.min(1, s * 1.2)).toFixed(2)})`; g2.beginPath(); top.forEach((p, i) => (i ? g2.lineTo(...p) : g2.moveTo(...p))); g2.closePath(); g2.fill(); }
function pogCloudNear(seed, t, x, y) {   // the nearest cloud shadow's middle to (x, y) at step t: its distance in its radii (< 1: (x, y) in its shade)
  let best = Infinity; const span = POGV.cloudSpan;
  for (let i = 0; i < POGV.cloudN; i++) { const u = (q) => u01(h32(RND.POGV, seed | 0, i, q)), r = POGV.cloudR[0] + (POGV.cloudR[1] - POGV.cloudR[0]) * u(2);
    const cx = ((u(0) * span + t * POGV.cloudV[0]) % span), cy = ((u(1) * span - t * POGV.cloudV[1]) % span + span) % span;
    const dx = ((x - cx) % span + span * 1.5) % span - span / 2, dy = ((y - cy) % span + span * 1.5) % span - span / 2; best = Math.min(best, Math.hypot(dx, dy) / r); }
  return best; }
function drawPogChmury(R) {   // the cloud shadows (5.12 f): soft dark blots sailing with the wind over the ground and the roofs — a fair day, by daylight
  const N = pogNow(W), Rw = POGODA[N.id], k = Rw.niebo.chmury; if (!(k > 0) || N.id !== 'sucho' || (R.L && R.L.dk > 0.6)) return;
  const t = (W.cycle || 0) + (R.alpha ?? 1), span = POGV.cloudSpan, n = Math.round(POGV.cloudN * k / 0.22), a = POGV.cloudA * (1 - (R.L ? R.L.dk : 0)), { X, Y, sc } = R;
  for (let i = 0; i < n; i++) { const u = (q) => u01(h32(RND.POGV, W.seed | 0, i, q)), r = POGV.cloudR[0] + (POGV.cloudR[1] - POGV.cloudR[0]) * u(2);
    const cx0 = ((u(0) * span + t * POGV.cloudV[0]) % span), cy0 = ((u(1) * span - t * POGV.cloudV[1]) % span + span) % span;
    const bx = Math.floor((R.cx - cx0) / span) * span + cx0, by = Math.floor((R.cy - cy0) / span) * span + cy0;
    for (const [ox, oy] of [[0, 0], [span, 0], [0, span], [span, span]]) { const x = bx + ox, y = by + oy;
      if (x + r < R.vx0 || x - r > R.vx1 || y + r < R.vy0 || y - r > R.vy1) continue; const px = X(x), py = Y(y), pr = r * sc, G = g.createRadialGradient(px, py, pr * 0.6, px, py, pr);
      G.addColorStop(0, `rgba(20,24,34,${a.toFixed(3)})`); G.addColorStop(1, 'rgba(20,24,34,0)'); g.fillStyle = G; g.beginPath();
      g.ellipse(px, py, pr, pr * (0.7 + 0.25 * u(3)), u(4) * Math.PI, 0, Math.PI * 2); g.fill(); } } }
function pogCanvas(w, h) {   // a small canvas of the view's own (a flakes' tile) — none on a page without one (a Node test without a canvas)
  try { if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h); } catch (e) { /* (no offscreen canvas) */ }
  if (typeof document === 'undefined' || !document.createElement) return null; const C = document.createElement('canvas'); if (!C || !C.getContext) return null; C.width = w; C.height = h; return C; }
function pogSheet(k, u) {   // zui1 review (Z455: „a light flurry, not a blizzard”): a tile of flakes drawn once — k 0 the far ones (small squares), 1 the middle ones
  // (bigger, and short streaks the wind draws out) — each with a faint blue-grey shadow, so they show on white snow too; one pattern fill a layer a frame
  const key = k + ':' + u, M = POGV.sheets || (POGV.sheets = {}); if (key in M) return M[key]; M[key] = null;
  const T = Math.round((k ? 224 : 160) * u), C = pogCanvas(T, T), q = C && C.getContext ? C.getContext('2d') : null; if (!q || !q.createPattern) return null;
  const n = k ? POGV.sheet[1] : POGV.sheet[0], sh = Math.max(1, Math.round(u));
  const F = []; for (let i = 0; i < n; i++) { const r = (m) => u01(h32(RND.POGV, 515 + k, i, m)); F.push([r(0) * T, r(1) * T, u * (k ? 2.6 + 1.6 * r(2) : 1.4 + 1.1 * r(2)), k && i % 3 === 0]); }
  for (const pass of [0, 1]) { q.fillStyle = pass ? (k ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.85)') : 'rgba(60,80,110,0.6)';
    for (const [x, y, r, streak] of F) { const o = pass ? 0 : sh; if (!streak) { q.fillRect(Math.round(x + o), Math.round(y + o), Math.max(1, Math.round(r)), Math.max(1, Math.round(r))); continue; }
      q.save(); q.translate(Math.round(x + o), Math.round(y + o)); q.rotate(-0.38);   // (a streak: down the wind)
      q.fillRect(0, 0, Math.max(1, Math.round(r * 0.55)), Math.round(r * 3.2)); q.restore(); } }
  return (M[key] = { pat: q.createPattern(C, 'repeat'), T }); }
function drawPogOpad(c) {   // zui1 (D935): the snowflakes over the filtered picture (a HUD layer, crisp), drifting with a gusty wind — review: a blizzard at full fall:
  // two tiled sheets (far small flakes, middle flakes and wind streaks: one pattern fill each) under the near big flakes with their shadow
  const f = (typeof WEATHER === 'object' && WEATHER.now && WEATHER.now.fall) || 0; POGV.cnt.flakes = 0; POGV.cnt.sheets = 0; if (!(f > 0)) return;
  const { Wd, Hd } = c, t = (W.cycle || 0) + (c.alpha ?? 1);
  const dp = typeof rainDpr === 'function' ? rainDpr() : 1, n = Math.min(POGV.flakeMax, Math.round(POGV.snowN * f * Math.min(POGV.snowA, Wd * Hd / (dp * dp) / (1056 * 792))));
  const BW = Wd * 1.1, BH = Hd * 1.1, mod = (a, b) => ((a % b) + b) % b, u = Math.max(1, Math.round(dp)), cx = (c.cx || 0) * (c.sc || 0), cy = (c.cy || 0) * (c.sc || 0);
  const P = POGV.pool || (POGV.pool = Float32Array.from({ length: POGV.flakeMax * 5 }, (v, k) => u01(h32(RND.POGV, 4242, Math.floor(k / 5), k % 5))));   // (once)
  const gust = 0.5 + 0.5 * Math.sin(t / 90), wind = Hd * (0.0035 + 0.0035 * gust), dk = typeof LIGHT === 'object' && LIGHT.dk ? Math.min(1, LIGHT.dk) : 0, nn = Math.round(n * POGV.near);
  g.save(); const dim = 1 - 0.35 * dk;
  for (const k of [0, 1]) { const S = pogSheet(k, u), a = (k ? Math.max(0, Math.min(1, (f - 0.25) / 0.45)) * 0.9 : Math.min(1, f / 0.4) * 0.8) * dim; if (!S || !(a > 0.02)) continue;
    const par = k ? 0.6 : 0.4, ox = mod(t * wind * (k ? 1.2 : 0.8) - cx * par, S.T), oy = mod(t * Hd * (k ? 0.008 : 0.0045) + cy * par, S.T);
    g.globalAlpha = a; g.fillStyle = S.pat; g.translate(ox, oy); g.fillRect(-ox, -oy, Wd, Hd); g.translate(-ox, -oy); POGV.cnt.sheets++; }
  const far = pogBatch(), near = pogBatch();   // (rects only — the near ones' shadow is the canvas's own)
  for (let i = 0, k = 0; i < n; i++, k += 5) { const z = i < nn, sp = Hd * (z ? 0.009 + 0.006 * P[k + 2] : 0.004 + 0.003 * P[k + 2]), par = z ? 0.75 : 0.4;
    const r = u * (z ? 3.5 + 3 * P[k + 3] : 1.5 + 1.2 * P[k + 3]), sway = Math.sin(t / 26 + P[k + 4] * 6.3) * Wd * (z ? 0.012 : 0.006);
    const y = mod(P[k + 1] * BH + t * sp + cy * par, BH) - Hd * 0.05, x = mod(P[k] * BW + t * wind * (z ? 1.4 : 0.8) + sway - cx * par, BW) - Wd * 0.05;
    (z ? near : far).add(x, y, r, z && gust > 0.6 && P[k + 4] < 0.3 ? 2.2 : 1); }   // (in a gust some near ones drawn out by the wind)
  g.globalAlpha = dim; g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); far.rects(g); g.fill();
  g.shadowColor = 'rgba(60,80,110,0.55)'; g.shadowOffsetX = g.shadowOffsetY = Math.max(1, Math.round(u)); g.shadowBlur = 0;   // (the near ones show on white snow too)
  g.fillStyle = '#ffffff'; g.beginPath(); near.rects(g); g.fill(); g.restore(); POGV.cnt.flakes = n; }
const pogBatch = () => ({ p: [],   // (a flat list of flakes x, y, size, stretch — each depth drawn as one path of squares, the board's pixel look)
  add(x, y, r, s = 1) { this.p.push(x, y, r, s); },
  rects(q) { const p = this.p; for (let k = 0; k < p.length; k += 4) { const r = Math.round(p[k + 2]), s = p[k + 3];
    q.rect(Math.round(p[k]), Math.round(p[k + 1]), s > 1 ? Math.round(r * s) : r, s > 1 ? Math.max(1, Math.round(r * 0.6)) : r); } } });
function pogSnowLight(q, R, s2 = 0.5) {   // zui1 review (Z455 „at night a pink-orange haze”): the light pass over the snowy lots — the night's warm ambient and the sodium
  // lamps multiplied over white snow turned it brown and pink. Over the lots the light loses its colour (warm white under a lamp, a cool blue-grey
  // between them: the snow gives back the sky); the streets keep the sodium orange. q: the light layer's context (render.js lg, half size: s2)
  const N = pogNow(W), L = R.L; if (!(N.snow > 0.05) || !L || !L.lit || L.flat || !q) return 0; const { X, Y, sc } = R, cov = Math.min(1, N.snow * 1.25);
  let nl = 0;   // (v281r: the core's cover, building up)
  q.save(); q.beginPath();
  for (const l of LOTS) { if (l.x1 < R.vx0 || l.x0 > R.vx1 || l.y1 < R.vy0 || l.y0 > R.vy1) continue; q.rect(X(l.x0) * s2, Y(l.y1) * s2, (l.x1 - l.x0) * sc * s2, (l.y1 - l.y0) * sc * s2); nl++; }
  if (nl) { q.globalCompositeOperation = 'saturation'; q.globalAlpha = cov * POGV.lotSat; q.fillStyle = 'hsl(35,12%,50%)'; q.fill();
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = cov * Math.min(1, L.dk || 0); q.fillStyle = POGV.moon; q.fill(); }
  q.restore(); POGV.cnt.light = nl; return nl; }
function drawPogMgla(R) {   // the visibility: a veil at the picture's edges, the middle round you clear (fog: grey; snow: white by day, blue-grey by night)
  const N = pogNow(W), D = POGODA[N.id], fall = (typeof WEATHER === 'object' && WEATHER.now && WEATHER.now.fall) || 0, dk = R.L ? R.L.dk || 0 : 0;
  const m = N.id === 'snieg' ? POGV.veil * Math.min(1, fall / 0.8) : D.niebo.mgla * (N.f ? 1 : N.s / Math.max(0.01, D.sila || 1)); if (!(m > 0.02)) return;
  const { Wd, Hd } = R, r0 = Math.min(Wd, Hd) * (N.id === 'snieg' ? POGV.clear : 0.5 * D.widok), r1 = Math.hypot(Wd, Hd) * 0.6;
  const G = g.createRadialGradient(Wd / 2, Hd / 2, r0, Wd / 2, Hd / 2, r1);
  const c = N.id === 'snieg' ? (dk > 0.5 ? '64,74,96' : '232,238,246') : dk > 0.5 ? '70,72,80' : '206,208,212';
  G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(1, `rgba(${c},${Math.min(0.9, (N.id === 'snieg' ? 1 : POGV.fog) * m + (N.id === 'snieg' ? 0 : 0.2)).toFixed(3)})`);
  g.fillStyle = G; g.fillRect(0, 0, Wd, Hd); }
function pogSound() {   // the rain's noise (POGODA dzwiek): the page's sound's noise through a low pass, as loud as it falls (sound.js SND)
  if (typeof SND !== 'object' || !SND.ctx || !SND.noise || !SND.out) return; const C = SND.ctx, N = pogNow(W), D = POGODA[N.id].dzwiek;
  const on = typeof document === 'object' && document.getElementById && document.getElementById('opt-snd') && document.getElementById('opt-snd').checked;
  const v = on && D ? D.szum * Math.max(N.s, N.id === 'ulewa' ? 0.6 : 0) : 0; if (Math.abs(v - POGV.vol) < 0.01 && POGV.snd) return; POGV.vol = v;
  if (!POGV.snd) { const s = C.createBufferSource(); s.buffer = SND.noise; s.loop = true; const f = C.createBiquadFilter(); f.type = 'lowpass'; const gn = C.createGain(); gn.gain.value = 0;
    s.connect(f).connect(gn).connect(SND.out); s.start(); POGV.snd = { f, gn }; }
  POGV.snd.gn.gain.setTargetAtTime(v * 0.25, C.currentTime, 0.6); if (D) POGV.snd.f.frequency.setTargetAtTime(D.ton, C.currentTime, 0.6); }
function mapa_2394_pogoda(M) {   // the whole map (M): the low points, blue while they hold water (zmapa: their words — view_mapa_dane.js niecka)
  if (!POG.on) return; const v = M.v;
  for (const Q of pogNiecki()) { const l = pogLevel(W, Q.id), [x, y] = M.pt(Q.x0, Q.y1);
    g.fillStyle = l > 0.02 ? '#3f8fe0' : 'rgba(120,150,180,0.7)'; g.fillRect(x - 2, y - 2, Math.max(5, (Q.x1 - Q.x0) * v.k) + 4, Math.max(5, (Q.y1 - Q.y0) * v.k) + 4); } }
function jak_2394_pogoda() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (!POG.on) return null;
  return { t: 'Pogoda', d: 'USTAWIENIA → POGODA albo losowa, inna w każdej grze: ulewa zalewa przejazdy pod estakadą (niebieskie na mapie), '
    + (SNIEG.on ? 'czasem pada śnieg — osiada powoli plamami przez kilka minut, a auto ślizga się tym bardziej, im go więcej; potem topnieje; '
      + 'pług odśnieża (wsiądź do pługu, K), ' : 'o świcie bywa mgła, ')   // (D2190: no snow — no plough in the legend; v281r D2735: the snow's build-up)
    + 'auta brudzą się na mokrym i w błocie, myjnia je czyści (scenki „pog-…”)' }; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)`, found by render.js in rank order
function layer_1510_pogSnieg(R) { if (POG.on) drawPogSnieg(R); }   // M10: the snow on the ground, the plough's lanes
function layer_1520_pogNiecki(R) { if (POG.on) drawPogNiecki(R); }   // M10: a flooded underpass
function layer_2030_pogAuta(R) { if (POG.on) drawPogAuta(R); }   // M10: dirt, a snow cap, the plough's blade, the glints on wet glass
function layer_5080_pogSwiatlo(R) { if (POG.on && typeof lg === 'object') pogSnowLight(lg, R, R.s2); }   // zui1 review: the snow's light at night (render.js light pass)
function layer_4900_pogChmury(R) { if (POG.on) drawPogChmury(R); }   // 5.12 f: the cloud shadows (before the light)
function hud_0050_pogPlatki(c) { if (POG.on) drawPogOpad(c); }   // M10, zui1 (D935): the snowflakes — after the pixel filter, under every message
const pogFirst = () => (typeof viewFirst === 'function' ? viewFirst() : typeof VP !== 'function' || !W.players || VP() === W.players[0]);   // (D974: a guest's page too)
function layer_7120_pogMgla(R) { if (POG.on) { drawPogMgla(R); if (pogFirst()) pogSound(); } }   // M10: the fog, the noise
