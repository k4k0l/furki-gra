// furki — Z218 (Michał 5.12: „Dodajmy też pogodę — niech czasem pada deszcz.”), drawing only, OWN. The weather is a pure function of the
// world's seed and its clock (h32, rnd.js — never Math.random nor the date): the day is cut into windows of 4800 steps (two game hours) and
// in about 3 of 10 it rains for a while (a quarter to three fifths of the window, its strength 0.45–1, coming and going over 500 steps); the
// network guest has the host's seed and W.cycle, so the same rain. While it rains: streaks of drops over the picture (a fixed pool, anchored to
// the ground, one path), a darker, bluer light (view_clock.js dayLight), the ground darker and wet (it dries over 2400 steps after the rain),
// puddles on the roads (from each 8-b square's own numbers, worked out once a square) with rings from the drops and spray when a wheel goes
// through, the street lamps mirrored on the wet ground at night. Nothing here is read by the simulation: no car drives differently (no wet
// grip — not done). WEATHER.on: false — no rain; WEATHER.force (0–1) — rain now (the scene „deszcz”, the tests); a ?test page: no rain.
const WEATHER = { on: true, force: null, slot: 4800, p: 0.3, ramp: 500, wetIn: 300, dry: 2400, n: 260, maxN: 700, tint: [168, 176, 196],
  chunk: 8, grid: 1.6, share: 0.22, pool: null, puddles: new Map(), now: { rain: 0, wet: 0 } };
Object.assign(RND, { RAIN: 14, PUDDLE: 15 });   // (rnd.js: each purpose its own stream)
try { if (new URLSearchParams(typeof location !== 'undefined' ? location.search || '' : '').has('test')) WEATHER.on = false; } catch (e) { /* no address: on */ }
function rainSlot(seed, k) {   // window k's rain: [from, to, strength] in steps, or null (a dry window)
  if (k < 0) return null; const u = (i) => u01(h32(RND.RAIN, seed | 0, k, i)), S = WEATHER.slot; if (u(0) >= WEATHER.p) return null;
  const a = k * S + Math.round(S * (0.05 + 0.3 * u(1))), len = Math.round(S * (0.25 + 0.35 * u(2))); return [a, a + len, 0.45 + 0.55 * u(3)]; }
function rainAt(seed, c) {   // how hard it rains at step c (0–1)
  const s = rainSlot(seed, Math.floor(c / WEATHER.slot)); if (!s || c < s[0] || c > s[1]) return 0;
  const f = Math.min(1, (c - s[0]) / WEATHER.ramp, (s[1] - c) / WEATHER.ramp); return s[2] * f * f * (3 - 2 * f); }
function groundWetAt(seed, c) {   // how wet the ground is at step c (0–1): wet soon after the rain starts, dry 2400 steps after it stops
  let w = 0; const k = Math.floor(c / WEATHER.slot);
  for (const s of [rainSlot(seed, k), rainSlot(seed, k - 1)]) { if (!s || c < s[0]) continue;
    w = Math.max(w, c <= s[1] ? Math.min(1, (c - s[0]) / WEATHER.wetIn) : Math.max(0, 1 - (c - s[1]) / WEATHER.dry)); }
  return w; }
function weatherNow(W, cycle) {   // view_clock.js dayLight: { rain, wet } for this frame (cycle: the light follows the clock)
  const o = WEATHER.now; if (WEATHER.force != null) { o.rain = Math.max(0, Math.min(1, WEATHER.force)); o.wet = o.rain > 0 ? 1 : 0; return o; }
  if (!WEATHER.on || !cycle || !W) { o.rain = 0; o.wet = 0; return o; }
  const c = Math.max(0, W.cycle || 0); o.rain = rainAt(W.seed | 0, c); o.wet = groundWetAt(W.seed | 0, c); return o; }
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
  if (L.rain > 0.05) { const t = (W.cycle || 0) + (R.alpha ?? 1); g.beginPath();
    eachPuddle(vx0, vx1, vy0, vy1, (P, k) => { for (let q = 0; q < 2; q++) { const ph = (t / 26 + P[k + 5] + q * 0.5) % 1, ox = (q ? -0.35 : 0.3) * P[k + 2], rr = (0.05 + 0.25 * ph) * sc;
      const x = X(P[k] + ox), y = Y(P[k + 1] + (q ? 0.1 : -0.08) * P[k + 3]); g.moveTo(x + rr, y); g.ellipse(x, y, rr, rr * 0.6, 0, 0, Math.PI * 2); } });
    g.strokeStyle = `rgba(220,232,250,${(0.4 * L.rain).toFixed(3)})`; g.lineWidth = Math.max(1, sc * 0.012); g.stroke(); } }
function drawSplash(R, vpose) {   // render.js after the vehicles: spray from the wheels going through a puddle (and a mist behind a fast car in the rain)
  const L = R.L; if (!(L.wet > 0)) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = R, t = W.cycle || 0; let any = false;
  g.beginPath();
  for (const q of vpose) { const V = q.V, v = Math.abs(V.st.v || 0); if (v < 0.06 || V.t.boat || V.air || q.hid || q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue;
    let hit = false; eachPuddle(q.x - 1.2, q.x + 1.2, q.y - 1.2, q.y + 1.2, (P, k) => { if (Math.hypot(P[k] - q.x, P[k + 1] - q.y) < P[k + 2] + V.t.L * 0.45) hit = true; });
    if (!hit && !(L.rain > 0.3 && v > 0.25)) continue; any = true; const a = q.hd * D2R, fx = Math.sin(a), fy = Math.cos(a), rx = fy, ry = -fx;
    const hl = V.t.L * 0.32, hw = V.t.W * 0.5, n = hit ? 5 : 2, spread = (hit ? 0.25 + 0.6 * Math.min(1, v / 0.4) : 0.15) * (0.8 + 0.2 * Math.sin(t * 1.7 + q.i));
    for (let sd = -1; sd <= 1; sd += 2) for (let w = hit ? 0 : 1; w < 2; w++) for (let k = 0; k < n; k++) {   // (both sides; front and rear wheels in a puddle)
      const fw = w ? -hl : hl, s = (k + 1) / n, b = fw - s * spread * 0.6, sw = sd * (hw + s * spread), ox = q.x + fx * b + rx * sw, oy = q.y + fy * b + ry * sw;
      const px = X(ox), py = Y(oy), d = Math.max(1, sc * (0.035 - 0.015 * s)); g.moveTo(px + d, py); g.arc(px, py, d, 0, Math.PI * 2); } }
  if (any) { g.fillStyle = 'rgba(214,226,244,0.6)'; g.fill(); } }
function drawRain(R) {   // render.js over the lit picture: the streaks — a fixed pool, as many as the rain is hard, anchored to the ground
  const L = R.L, rain = L.rain; if (!(rain > 0)) return; const { Wd, Hd, cx, cy, sc } = R, P = rainPool(), t = (W.cycle || 0) - 1 + (R.alpha ?? 1);
  const n = Math.min(WEATHER.maxN, Math.round(WEATHER.n * rain * Math.min(2.6, Wd * Hd / (1056 * 792)))), BW = Wd * 1.2, BH = Hd * 1.2, ox = cx * sc, oy = cy * sc;
  const mod = (a, b) => ((a % b) + b) % b; g.beginPath();
  for (let i = 0; i < n; i++) { const sp = Hd * (0.045 + 0.03 * P[i * 4 + 2]), len = sp * (0.7 + 0.6 * P[i * 4 + 3]);
    const y = mod(P[i * 4 + 1] * BH + t * sp + oy, BH) - Hd * 0.1, x = mod(P[i * 4] * BW - t * sp * 0.22 - ox, BW) - Wd * 0.1;
    g.moveTo(x, y); g.lineTo(x + len * 0.22, y - len); }
  g.strokeStyle = `rgba(196,212,236,${(0.22 + 0.2 * rain - 0.1 * Math.min(1, L.dk)).toFixed(3)})`; g.lineWidth = Math.max(1, Wd / 900); g.stroke(); }
function lampMirror(LX, LY, l, sc2, wet) {   // render.js at night: a lamp's light mirrored on the wet ground — a long soft streak under it
  lg.save(); lg.translate(LX(l.x), LY(l.y) + 1.1 * sc2); lg.scale(0.35, 1.25); glow(0, 0, 1.6 * sc2, MAT.lamp, 0.4 * wet); lg.restore(); }
