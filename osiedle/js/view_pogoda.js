// @furki rank=1795 view
// furki — M10 „Pogoda i woda”, drawing only (zpog, D700–D709, OWN; pogoda.js holds the weather): what each POGODA row looks and sounds like.
// The snow on the ground (white where it lies, the plough's lanes dark and wet, never on the water), the low points' water (a flooded
// underpass), on the cars their layers (WARSTWA: dirt, a cap of snow on a standing car), the plough's blade and beacon, the glints on wet glass
// (Z378 „odblaski na szybach”), the snow on the flat roofs (view_build.js pogRoof), the cloud shadows sailing over the town on a fair day (list
// 5.12 f), the snowflakes, the downpour's denser streaks (view_weather.js weatherNow: pogWeatherNow), the fog, the rain's noise, the legend's
// line and the low points on the whole map (M). Its dice from the view's own hash (h32 of fixed numbers, never W.R): a guest draws the same.
// ?niebo=ulewa|snieg|mgla|deszcz|sucho — this page's weather (a probe, a link to show it; a ?test page none). Nothing here writes the world.
const POGV = { cell: 1, cloudN: 10, cloudSpan: 40, cloudR: [4, 8],   // (10 clouds a 40 b tile: about half the ground in shade, each smaller than the view)
  cloudV: [0.012, 0.005], cloudA: 0.28, flakeN: 170, flakeMax: 440, roof: 0.85, fog: 0.62, cnt: { cells: 0, cars: 0, flakes: 0 },
  water: null, snd: null, vol: 0, pool: null };
Object.assign(RND, { POGV: 93 });   // (rnd.js: the view's own stream)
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
// Z266's settings line (view_title.js POGODA): ZMIENNA → DESZCZ → ULEWA → ŚNIEG → MGŁA → SŁOŃCE, kept in the browser as before ('furki.weather')
if (POG.on && typeof WEATHERSET === 'object' && typeof weatherForce === 'function') {
  WEATHERSET.modes = ['cycle', 'rain', 'ulewa', 'snieg', 'mgla', 'sun']; const wf0 = weatherForce;
  weatherForce = (m) => { if (m === 'cycle') { pogSet(null); return null; } const f = pogSet(m === 'rain' ? 'deszcz' : m === 'sun' ? 'sucho' : m); return m === 'rain' || m === 'sun' ? wf0(m) : f; };
  if (typeof location !== 'undefined' && location) try {   // (the kept choice read again: view_weather.js read it before the new modes were there)
    const f = weatherPick(location.search, JSON.parse(localStorage.getItem(WEATHERSET.key))); if (f !== undefined) WEATHER.force = f; } catch (e) { /* no storage */ } }
function pogWaterCell(i, j) {   // a cell on the water (no snow there) — worked out once a cell
  const n = WW + 1, k = j * n + i; let M = POGV.water; if (!M || M.n !== n) M = POGV.water = { n, a: new Uint8Array(n * (WH + 1)) };
  if (i < 0 || j < 0 || i > WW || j > WH) return true; let v = M.a[k]; if (!v) { v = M.a[k] = inWater(i + 0.5, j + 0.5) ? 2 : 1; } return v === 2; }
function drawPogSnieg(R) {   // the snow on the ground: rows of cells in view, a run of the same depth one rectangle; the plough's lanes left dark
  const N = pogNow(W); if (!(N.snow > 0.03)) return; const { X, Y, sc } = R, i0 = Math.max(0, Math.floor(R.vx0)), i1 = Math.min(WW, Math.ceil(R.vx1));
  const j0 = Math.max(0, Math.floor(R.vy0)), j1 = Math.min(WH, Math.ceil(R.vy1)), B = [[], [], [], []], C = W.pog && W.pog.clr; let n = 0, any = false;
  if (C) for (const k in C) { any = true; break; }   // (no lane cleared: the ground's cover everywhere — no look-up a cell)
  for (let j = j0; j < j1; j++) { let a = -1, q = -1;
    for (let i = i0; i <= i1; i++) { const s = i < i1 && !pogWaterCell(i, j) ? (any && C[i * 4096 + j] != null ? pogSnowAt(W, i + 0.5, j + 0.5, N) : N.snow) : 0;
      const b = s > 0.05 ? Math.min(3, Math.floor(s * 4 - 1e-9)) : -1;
      if (b !== q) { if (q >= 0) { B[q].push(a, j, i - a); n++; } a = i; q = b; } } }
  for (let b = 0; b < 4; b++) { const L = B[b]; if (!L.length) continue; g.beginPath();
    for (let k = 0; k < L.length; k += 3) g.rect(X(L[k]), Y(L[k + 1] + 1), L[k + 2] * sc + 0.5, sc + 0.5);
    g.fillStyle = `rgba(236,240,246,${(0.25 + 0.17 * b).toFixed(2)})`; g.fill(); }
  POGV.cnt.cells = n; }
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
    if (glint && !plow) { g.strokeStyle = `rgba(232,242,255,${(0.28 + 0.25 * Math.min(1, R.L ? R.L.wet : 1)).toFixed(2)})`; g.lineWidth = Math.max(1, sc * 0.025); g.beginPath();
      g.moveTo(-Wh * 0.55, -Lh * 0.42); g.lineTo(Wh * 0.1, -Lh * 0.6); g.moveTo(-Wh * 0.2, -Lh * 0.36); g.lineTo(Wh * 0.45, -Lh * 0.54); g.stroke(); }   // (the windscreen)
    g.restore(); }
  POGV.cnt.cars = n; }
function pogRoof(g2, top) {   // view_build.js after a flat roof: the snow on it (none on a pitched one)
  if (!POG.on) return; const s = pogNow(W).snow; if (!(s > 0.05) || !top || top.length < 3) return;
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
function drawPogOpad(R) {   // the snowflakes over the lit picture: a fixed pool, drifting, as many as it snows (by the screen's CSS area, Z330)
  const f = (typeof WEATHER === 'object' && WEATHER.now && WEATHER.now.fall) || 0; if (!(f > 0)) return; const { Wd, Hd, cx, cy, sc } = R, t = (W.cycle || 0) + (R.alpha ?? 1);
  const dp = typeof rainDpr === 'function' ? rainDpr() : 1, n = Math.min(POGV.flakeMax, Math.round(POGV.flakeN * f * Math.min(2.6, Wd * Hd / (dp * dp) / (1056 * 792))));
  const BW = Wd * 1.1, BH = Hd * 1.1, mod = (a, b) => ((a % b) + b) % b, sz = Math.max(1.5, Wd / 700); g.beginPath();
  const P = POGV.pool || (POGV.pool = Float32Array.from({ length: POGV.flakeMax * 5 }, (v, k) => u01(h32(RND.POGV, 4242, Math.floor(k / 5), k % 5))));   // (once)
  for (let i = 0, k = 0; i < n; i++, k += 5) { const sp = Hd * (0.004 + 0.004 * P[k + 2]), r = sz * (0.6 + 0.9 * P[k + 3]);
    const y = mod(P[k + 1] * BH + t * sp + cy * sc * 0.5, BH) - Hd * 0.05, x = mod(P[k] * BW + Math.sin(t / 40 + P[k + 4] * 6.3) * Wd * 0.01 - cx * sc * 0.5, BW) - Wd * 0.05;
    g.rect(x, y, r, r); }
  g.fillStyle = 'rgba(250,252,255,0.85)'; g.fill(); POGV.cnt.flakes = n; }
function drawPogMgla(R) {   // the fog: grey beyond the row's view, clear round the middle of the screen — one gradient a frame
  const N = pogNow(W), m = POGODA[N.id].niebo.mgla * (N.f ? 1 : N.s / Math.max(0.01, POGODA[N.id].sila || 1)); if (!(m > 0.02)) return;
  const { Wd, Hd } = R, r0 = Math.min(Wd, Hd) * 0.5 * POGODA[N.id].widok, r1 = Math.hypot(Wd, Hd) * 0.6, G = g.createRadialGradient(Wd / 2, Hd / 2, r0 * 0.35, Wd / 2, Hd / 2, r1);
  const c = R.L && R.L.dk > 0.5 ? '70,72,80' : '206,208,212';
  G.addColorStop(0, `rgba(${c},${(0.12 * m).toFixed(3)})`); G.addColorStop(1, `rgba(${c},${Math.min(0.92, POGV.fog * m + 0.2).toFixed(3)})`);
  g.fillStyle = G; g.fillRect(0, 0, Wd, Hd); }
function pogSound() {   // the rain's noise (POGODA dzwiek): the page's sound's noise through a low pass, as loud as it falls (sound.js SND)
  if (typeof SND !== 'object' || !SND.ctx || !SND.noise || !SND.out) return; const C = SND.ctx, N = pogNow(W), D = POGODA[N.id].dzwiek;
  const on = typeof document === 'object' && document.getElementById && document.getElementById('opt-snd') && document.getElementById('opt-snd').checked;
  const v = on && D ? D.szum * Math.max(N.s, N.id === 'ulewa' ? 0.6 : 0) : 0; if (Math.abs(v - POGV.vol) < 0.01 && POGV.snd) return; POGV.vol = v;
  if (!POGV.snd) { const s = C.createBufferSource(); s.buffer = SND.noise; s.loop = true; const f = C.createBiquadFilter(); f.type = 'lowpass'; const gn = C.createGain(); gn.gain.value = 0;
    s.connect(f).connect(gn).connect(SND.out); s.start(); POGV.snd = { f, gn }; }
  POGV.snd.gn.gain.setTargetAtTime(v * 0.25, C.currentTime, 0.6); if (D) POGV.snd.f.frequency.setTargetAtTime(D.ton, C.currentTime, 0.6); }
function hud_2394_pogoda(c) {   // the legend's line with the whole map open (M) and the low points on it, blue while they hold water
  if (!POG.on || typeof miniMode !== 'function' || miniMode() !== 'big') return; const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48));
  for (const Q of pogNiecki()) { const l = pogLevel(W, Q.id), x = v.x0 + (Q.x0 - v.wx0) * v.k, y = v.y0 + (v.wy1 - Q.y1) * v.k;
    g.fillStyle = l > 0.02 ? '#3f8fe0' : 'rgba(120,150,180,0.7)'; g.fillRect(x - 2, y - 2, Math.max(5, (Q.x1 - Q.x0) * v.k) + 4, Math.max(5, (Q.y1 - Q.y0) * v.k) + 4); }
  const t = 'Pogoda (USTAWIENIA → POGODA albo losowa, inna w każdej grze): ulewa zalewa przejazdy pod estakadą (niebieskie), śnieg — pług odśnieża (wsiądź do pługu, K), '
    + 'auta brudzą się na mokrym i w błocie, myjnia je czyści (scenki „pog-…”)', y = miniLegNext();
  g.save(); g.font = `600 ${Math.round(fs * 0.72)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#9fd0f0';
  g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)`, found by render.js in rank order
function layer_1510_pogSnieg(R) { if (POG.on) drawPogSnieg(R); }   // M10: the snow on the ground, the plough's lanes
function layer_1520_pogNiecki(R) { if (POG.on) drawPogNiecki(R); }   // M10: a flooded underpass
function layer_2030_pogAuta(R) { if (POG.on) drawPogAuta(R); }   // M10: dirt, a snow cap, the plough's blade, the glints on wet glass
function layer_4900_pogChmury(R) { if (POG.on) drawPogChmury(R); }   // 5.12 f: the cloud shadows (before the light)
function layer_7110_pogOpad(R) { if (POG.on) drawPogOpad(R); }   // M10: the snowflakes
function layer_7120_pogMgla(R) { if (POG.on) { drawPogMgla(R); if (typeof VP !== 'function' || !W.players || VP() === W.players[0]) pogSound(); } }   // M10: the fog, the noise
