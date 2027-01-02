// @furki rank=1790 view
// furki — Z218 (Michał 5.12: „Dodajmy też pogodę — niech czasem pada deszcz.”), drawing only, OWN. The weather is a pure function of the
// world's seed and its clock (h32, rnd.js — never Math.random nor the date): the day is cut into windows of 4800 steps (two game hours) and
// in about 3 of 10 it rains for a while (a quarter to three fifths of the window, its strength 0.45–1, coming and going over 500 steps); the
// network guest has the host's seed and W.cycle, so the same rain. While it rains: streaks of drops over the picture (a fixed pool, anchored to
// the ground, one path), a darker, bluer light (view_clock.js dayLight), the ground darker and wet (it dries over 2400 steps after the rain),
// puddles on the roads (from each 8-b square's own numbers, worked out once a square) with rings from the drops (a wheel going through throws
// up blue needles, a fast car in the rain a fine spray: framework B's one emitter, view_surfx.js — eachPuddle), the street lamps mirrored on
// the wet ground at night. Nothing here is read by the simulation; Z240: the rain's timetable (rainSlot,
// groundWetAt, its windows) lives in grip.js, where a car on a wet road holds less (WETGRIP) — the picture and the grip from one clock.
// WEATHER.on: false — no rain; WEATHER.force (0–1) — rain now (the scene „deszcz”, the tests); a ?test page: no rain (both are grip.js RAINS's).
const WEATHER = { ramp: 500, n: 260, maxN: 700, tint: [168, 176, 196], chunk: 8, grid: 1.6, share: 0.22, pool: null, puddles: new Map(), now: { rain: 0, wet: 0 } };
for (const k of ['on', 'force']) Object.defineProperty(WEATHER, k, { get: () => RAINS[k], set: (v) => { RAINS[k] = v; }, enumerable: true });   // (one switch)
Object.assign(RND, { PUDDLE: 15 });   // (rnd.js: each purpose its own stream; RAIN: 14 — grip.js)
try { if (new URLSearchParams(typeof location !== 'undefined' ? location.search || '' : '').has('test')) WEATHER.on = false; } catch (e) { /* no address: on */ }
// Z266 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „No way to make it rain; mud and puddles are out of reach for a normal
// player”, D207): the player's weather, USTAWIENIA → POGODA (view_title.js), kept in the browser ('furki.weather'): ZMIENNA ('cycle' — the clock's
// rain, as before and the default: nothing set), DESZCZ ('rain' — it rains all the time, WEATHER.force 0.85 as the scene wies-bloto: the
// picture, the wet grip, the village's mud and puddles), SŁOŃCE ('sun' — never rain, force 0). Only by the player's own choice; a ?test page
// and a scene (?scena — its own weather, scenes2.js) never read it. The network game: the host's choice goes in every frame (town.mjs
// shared.rf), a guest takes the host's (replicate.mjs) — his own never rules there. WEATHERSET.on false: no choice read (v232).
const WEATHERSET = { on: true, modes: ['cycle', 'rain', 'sun'], rain: 0.85, key: 'furki.weather' };
function weatherForce(m) { return m === 'rain' ? WEATHERSET.rain : m === 'sun' ? 0 : null; }   // a choice → WEATHER.force (null: the clock's)
function weatherPick(search, stored) {   // the force a page starts with from the kept choice, or undefined — leave it (a test, a scene, no choice)
  const q = new URLSearchParams(search || ''); if (!WEATHERSET.on || q.has('test') || q.has('scena') || !WEATHERSET.modes.includes(stored)) return undefined;
  return stored === 'cycle' ? undefined : weatherForce(stored); }
function weatherApply(m) { if (WEATHERSET.modes.includes(m)) WEATHER.force = weatherForce(m); return m; }   // the settings' line: honoured at once
if (typeof location !== 'undefined' && location) try {   // (a page with an address only: the headless tests have none)
  const f = weatherPick(location.search, JSON.parse(localStorage.getItem(WEATHERSET.key))); if (f !== undefined) WEATHER.force = f; } catch (e) { /* no storage: the clock's */ }
// Z330 (Michał 19.12 12:51: „Btw deszcz sprawiał klatkowanie na komputerze - Przemyśl jak zrobić go taniej”, D322, D323; OWN): measured in a real
// Chrome (experiments/z330_rain_probe.mjs) — by day the rain's blue tint is what turns on the whole light pass (render.js: the light canvas, its
// multiply over the picture, the film grain's overlay — two blends over every pixel), most of the rain's cost; then the streaks (as many as the
// canvas had DEVICE pixels — a Retina screen drew 2.6× the drops of the same picture at scale 1). RAINFX: css — the drops counted by the
// screen's CSS area (the same look at scale 1 and 2); dayGrain false — no film grain in the day's rain (a dry day has none either; dusk and
// night keep it); adapt — when the frames come late while it rains (their mean over 1.35× the display's own period — the 20th percentile of the
// last 120 frames, at most 60 Hz's — and 4 ms over it, 45 frames running) a level down: 1 — half the streaks and no rings in the puddles,
// 2 — by day the light pass is one flat multiply of the rain's tint (no headlight beams; L.flat); back up after 10 s of good frames (twice as
// long after each relapse). View only; ?det: no adapting. on false: v238's rain.
const RAINFX = { on: true, css: true, dayGrain: false, adapt: true, k: 1.35, slack: 4, up: 45, down: 600, maxLvl: 2,
  lvl: 0, per: 16.7, hist: null, hn: 0, ema: 0, bad: 0, good: 0, wait: 600, last: 0, back: false };   // (lvl…back: the adapting's state)
try { if (new URLSearchParams(typeof location !== 'undefined' ? location.search || '' : '').has('det')) RAINFX.adapt = false; } catch (e) { /* no address */ }
function rainAdapt(L, now) {   // once a frame (the first viewer's): the level from how late the frames come — 0 while it does not rain
  const A = RAINFX; if (!A.adapt) return A.lvl;   // (not adapting: the level as set — 0, or a probe's)
  if (!A.on || !(L.rain > 0) || now == null) { A.lvl = 0; A.bad = A.good = 0; A.wait = A.down; A.last = 0; return A.lvl; }
  const dt = now - A.last; A.last = now; if (!(dt >= 4) || dt > 250) return A.lvl;   // (the first frame, two bunched frames, a hidden tab, a hitch: not counted)
  const H = A.hist || (A.hist = new Float32Array(120)); H[A.hn++ % 120] = dt; A.ema = A.ema ? A.ema * 0.9 + dt * 0.1 : dt;
  if (A.hn % 30 === 0 && A.hn >= 120) A.per = Math.min(16.7, Float32Array.from(H).sort()[24]);   // the display's period: the 20th percentile of 120, ≤ 60 Hz's
  const late = A.ema > Math.max(A.per * A.k, A.per + A.slack); A.bad = late ? A.bad + 1 : 0; A.good = !late && A.ema < A.per * 1.15 ? A.good + 1 : 0;
  if (A.bad >= A.up && A.lvl < A.maxLvl) { A.lvl++; A.bad = 0; if (A.back) A.wait = Math.min(8 * A.down, A.wait * 2); A.back = false; }
  else if (A.good >= A.wait && A.lvl > 0) { A.lvl--; A.good = 0; A.back = true; } return A.lvl; }
function rainLightMode(L) {   // view_clock.js dayLight in the rain: L.grain — the film grain (none in the day's rain), L.flat — level 2 by day: the
  // light pass skipped, the rain's tint one flat multiply instead (layer_7000_weatherTint)
  const A = RAINFX, day = A.on && L.rain > 0 && !L.lit0; L.grain = !(day && !A.dayGrain); L.flat = day && A.lvl >= 2; return L; }
function rainTint(R) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = R.L.fill; g.fillRect(0, 0, R.Wd, R.Hd); g.restore(); }   // (L.flat)
function rainDpr() { if (typeof resDpr === 'function') return resDpr(); const d = typeof devicePixelRatio === 'number' && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(2, d); }   // (as render.js fit)
function rainAt(seed, c) {   // how hard it rains at step c (0–1; grip.js rainSlot: the window's rain)
  const s = rainSlot(seed, Math.floor(c / RAINS.slot)); if (!s || c < s[0] || c > s[1]) return 0;
  const f = Math.min(1, (c - s[0]) / WEATHER.ramp, (s[1] - c) / WEATHER.ramp); return s[2] * f * f * (3 - 2 * f); }
function weatherNow(W, cycle) {   // view_clock.js dayLight: { rain, wet } for this frame (cycle: the light follows the clock)
  const o = WEATHER.now, f = rainForce(W); if (f != null) { o.rain = Math.max(0, Math.min(1, f)); o.wet = o.rain > 0 ? 1 : 0; return o; }   // (Z281: the world's first)
  if (!WEATHER.on || !cycle || !W) { o.rain = 0; o.wet = 0; return o; }
  const c = Math.max(0, W.cycle || 0); const sd = typeof pogSeedOf === 'function' ? pogSeedOf(W) : W.seed | 0; o.rain = rainAt(sd, c); o.wet = groundWetAt(sd, c); return o; }
function rainPool() {   // the drops' fixed numbers: [x, y, speed, length] in 0–1, once
  if (WEATHER.pool) return WEATHER.pool; const n = WEATHER.maxN, P = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) P[i * 4 + k] = u01(h32(RND.RAIN, 7777, i, k));
  return (WEATHER.pool = P); }
function puddlesIn(i, j) {   // the puddles of the 8-b square (i, j): flat [x, y, rx, ry, angle, phase] — on the roads only, worked out once
  const key = i * 4096 + j; let P = WEATHER.puddles.get(key); if (P) return P; const out = [], C = WEATHER.chunk, gd = WEATHER.grid;
  for (let a = 0; a < C / gd; a++) for (let b = 0; b < C / gd; b++) { const u = (q) => u01(h32(RND.PUDDLE, i, j, a, b, q));
    if (u(0) >= WEATHER.share) continue; const x = i * C + (a + 0.2 + 0.6 * u(1)) * gd, y = j * C + (b + 0.2 + 0.6 * u(2)) * gd, rx = 0.22 + 0.32 * u(3);
    if (x < 1 || y < 1 || x > WW - 1 || y > WH - 1 || inWater(x, y) || LOTS.some((l) => x > l.x0 - rx && x < l.x1 + rx && y > l.y0 - rx && y < l.y1 + rx)
      || FIXED.some((F) => x > F.x0 - rx && x < F.x1 + rx && y > F.y0 - rx && y < F.y1 + rx)) continue;
    out.push(x, y, rx, rx * (0.45 + 0.35 * u(4)), u(5) * Math.PI, u(6)); }
  P = new Float32Array(out); WEATHER.puddles.set(key, P); return P; }
function eachPuddle(x0, x1, y0, y1, f) {   // every puddle whose middle is in the box
  const C = WEATHER.chunk; for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(y0 / C); j <= Math.floor(y1 / C); j++) {
    if (i < 0 || j < 0) continue; const P = puddlesIn(i, j);
    for (let k = 0; k < P.length; k += 6) if (P[k] > x0 && P[k] < x1 && P[k + 1] > y0 && P[k + 1] < y1) f(P, k); } }
function drawWet(R) {   // render.js after the ground: the ground darker, the puddles with the sky in them and the drops' rings
  const { Wd, Hd, X, Y, sc, vx0, vx1, vy0, vy1 } = R, L = R.L, w = L.wet; if (!(w > 0)) return;
  g.fillStyle = `rgba(16,22,34,${(0.2 * w).toFixed(3)})`; g.fillRect(0, 0, Wd, Hd);
  g.beginPath(); eachPuddle(vx0, vx1, vy0, vy1, (P, k) => { const x = X(P[k]), y = Y(P[k + 1]), a = P[k + 4], rx = P[k + 2] * sc;
    g.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx); g.ellipse(x, y, rx, P[k + 3] * sc, a, 0, Math.PI * 2); });
  g.fillStyle = `rgba(92,110,138,${(0.55 * w).toFixed(3)})`; g.fill(); g.strokeStyle = `rgba(200,214,236,${(0.32 * w).toFixed(3)})`; g.lineWidth = Math.max(1, sc * 0.02); g.stroke();
  if (L.rain > 0.05 && !(RAINFX.on && RAINFX.lvl >= 1)) { const t = (W.cycle || 0) + (R.alpha ?? 1); g.beginPath();   // (Z330 level 1: no rings)
    const rq = 2 + (KROPLE.on ? Math.round(KROPLE.pud * Math.min(1, L.rain)) : 0);   // (Z505: more rings in a puddle the harder it rains)
    eachPuddle(vx0, vx1, vy0, vy1, (P, k) => { for (let q = 0; q < rq; q++) { const ph = (t / 26 + P[k + 5] + q * (q < 2 ? 0.5 : 0.37)) % 1, ox = (q < 2 ? (q ? -0.35 : 0.3) : 0.6 * (u01(h32(RND.PUDDLE, 903, q, k, P[k] * 10 | 0)) - 0.5)) * P[k + 2], rr = (0.05 + 0.25 * ph) * sc;
      const x = X(P[k] + ox), y = Y(P[k + 1] + (q < 2 ? (q ? 0.1 : -0.08) : 0.5 * (u01(h32(RND.PUDDLE, 904, q, k, P[k + 1] * 10 | 0)) - 0.5)) * P[k + 3]); g.moveTo(x + rr, y); g.ellipse(x, y, rr, rr * 0.6, 0, 0, Math.PI * 2); } });
    g.strokeStyle = `rgba(220,232,250,${(0.4 * L.rain).toFixed(3)})`; g.lineWidth = Math.max(1, sc * 0.012); g.stroke(); } }
function drawRain(R) {   // render.js over the lit picture: the streaks — a fixed pool, as many as the rain is hard, anchored to the ground
  const L = R.L, rain = L.rain; if (!(rain > 0)) return; const { Wd, Hd, cx, cy, sc } = R, P = rainPool(), t = (W.cycle || 0) - 1 + (R.alpha ?? 1);
  const dp = RAINFX.on && RAINFX.css ? rainDpr() : 1, half = RAINFX.on && RAINFX.lvl >= 1 ? 0.5 : 1;   // Z330: CSS area; level 1: half
  const n = Math.min(WEATHER.maxN, Math.round(WEATHER.n * rain * half * Math.min(2.6, Wd * Hd / (dp * dp) / (1056 * 792)))), BW = Wd * 1.2, BH = Hd * 1.2, ox = cx * sc, oy = cy * sc;
  const mod = (a, b) => ((a % b) + b) % b; g.beginPath();
  for (let i = 0; i < n; i++) { const sp = Hd * (0.045 + 0.03 * P[i * 4 + 2]), len = sp * (0.7 + 0.6 * P[i * 4 + 3]);
    const y = mod(P[i * 4 + 1] * BH + t * sp + oy, BH) - Hd * 0.1, x = mod(P[i * 4] * BW - t * sp * 0.22 - ox, BW) - Wd * 0.1;
    g.moveTo(x, y); g.lineTo(x + len * 0.22, y - len); }
  g.strokeStyle = `rgba(196,212,236,${(0.22 + 0.2 * rain - 0.1 * Math.min(1, L.dk)).toFixed(3)})`; g.lineWidth = Math.max(1, Wd / 900); g.stroke(); }
// Z505 (Michał 31.12: „A podczas deszczu powinny być ślady upadku kropel”; D2545, OWN): where the drops land — a splash on the ground: a small ring
// spreading and fading over KROPLE.life steps with two droplets thrown up at its start, on the streets, the pavements, the squares (the roofs and
// the water none: the buildings are drawn over the ground, the water skipped). From the world's place, not the screen's: each KROPLE.cell b square
// has its splashes, each with its own phase, at a new spot of the square every time it lands again (h32 of the square, the splash, its round) —
// they stay on the ground as the camera moves, and a guest draws the same. As many as the rain is hard (KROPLE.n a square at full rain, a
// downpour ×1.6), at most KROPLE.max a frame; none at RAINFX's level 1 and above (slow frames). The puddles get KROPLE.pud more rings each.
const KROPLE = { on: typeof CITYSW === 'function' ? CITYSW('krople', true, 'view') : true, cell: 2, n: 3, life: 7, max: 260, pud: 2, cnt: 0 };
function drawKrople(R) {
  const L = R.L, rain = L.rain; KROPLE.cnt = 0; if (!(rain > 0.05) || (RAINFX.on && RAINFX.lvl >= 1)) return;
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, C = KROPLE.cell, t = (W.cycle || 0) + (R.alpha ?? 1), N = pogDense(rain), dots = [];
  const bk = typeof pixOn === 'function' && pixOn() && PIX.box && typeof pixPs === 'function' ? pixPs() : 1;   // (the pixel filter's block: a ring a block wide, a droplet a
  // block — a 1 px line averaged into a 5 px block fell under one level of brightness and vanished)
  g.beginPath(); let n = 0;
  for (let i = Math.floor(vx0 / C); i <= Math.floor(vx1 / C) && n < KROPLE.max; i++) for (let j = Math.floor(vy0 / C); j <= Math.floor(vy1 / C) && n < KROPLE.max; j++) {
    if (i < 0 || j < 0) continue;
    for (let k = 0; k < N && n < KROPLE.max; k++) { const ph = u01(h32(RND.PUDDLE, 901, i, j, k)), q = t / KROPLE.life + ph, rd = Math.floor(q), f = q - rd, u = (m) => u01(h32(RND.PUDDLE, 902, i, j, k, rd, m));
      const x = (i + u(0)) * C, y = (j + u(1)) * C; if (x < vx0 || x > vx1 || y < vy0 || y > vy1 || inWater(x, y)) continue; n++;
      const r = Math.max(bk, (0.03 + 0.11 * f) * sc), px = X(x), py = Y(y); g.moveTo(px + r, py); g.ellipse(px, py, r, r * 0.6, 0, 0, Math.PI * 2);
      if (f < 0.35) { const a = u(2) * Math.PI * 2, d = (0.03 + 0.12 * f) * sc, h = (0.06 - 0.1 * Math.abs(f - 0.15)) * sc; dots.push(px + Math.cos(a) * d, py - h + Math.sin(a) * d * 0.5, px - Math.cos(a) * d * 0.8, py - h * 0.8 - Math.sin(a) * d * 0.4); } } }
  g.strokeStyle = `rgba(214,228,248,${(0.3 + 0.3 * Math.min(1, rain) - 0.1 * Math.min(1, L.dk || 0)).toFixed(3)})`; g.lineWidth = Math.max(bk, sc * 0.012); g.stroke();
  g.fillStyle = `rgba(226,236,252,${(0.35 + 0.3 * Math.min(1, rain)).toFixed(3)})`; const dd = Math.max(bk, Math.round(sc * 0.018));
  for (let k = 0; k < dots.length; k += 2) g.fillRect(Math.round(dots[k]), Math.round(dots[k + 1]), dd, dd); KROPLE.cnt = n; }
const pogDense = (rain) => Math.max(1, Math.round(KROPLE.n * Math.min(1.6, rain)));   // (splashes a square: the rain's strength; a downpour's 1.6)
function lampMirror(LX, LY, l, sc2, wet) {   // render.js at night: a lamp's light mirrored on the wet ground — a long soft streak under it
  lg.save(); lg.translate(LX(l.x), LY(l.y) + 1.1 * sc2); lg.scale(0.35, 1.25); glow(0, 0, 1.6 * sc2, MAT.lamp, 0.4 * wet); lg.restore(); }
function rainAdaptFrame(R) {   // the first viewer's frame only (the split screen draws two a frame)
  if (typeof viewFirst === 'function' ? !viewFirst() : typeof VP === 'function' && W && W.players && VP() !== W.players[0]) return;   // (zmpgracz, D974: a guest's page too)
  rainAdapt(R.L, typeof performance === 'object' ? performance.now() : null); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1500_weatherWet(R) { rainAdaptFrame(R); if (R.L.wet > 0) drawWet(R); }   // Z218: wet ground, puddles, the drops' rings; Z330: the level
function layer_1527_krople(R) { if (KROPLE.on && R.L.rain > 0) drawKrople(R); }   // Z505: the drops' splashes on the ground (after the wet ground and the puddles)
function layer_7000_weatherTint(R) { if (R.L.flat) rainTint(R); }   // Z330: level 2 by day — the rain's tint flat, in the light pass's place (the splash: view_surfx.js, Z309)
function layer_7100_weatherRain(R) { if (R.L.rain > 0) drawRain(R); }   // Z218: the drops' streaks over the lit picture
