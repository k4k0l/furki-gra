// @furki rank=1780 view
// furki — Z216, Z217, Z219 (Michał 5.12: „Dodajmy zegar w którymś rogu — może być analogowy z szybko posuwającymi się wskazówkami i zróbmy
// cykl dnia i nocy! Mamy dzień, mamy noc… dodaj jeszcze jakąś paletę na brzask i zachód! (…) Czy pod tym zegarem można by dodać jeszcze
// prędkościomierz, gdy jest się w aucie? To prośba od synka :)”), drawing only, OWN. (1) SPEEDO: under the clock a round gauge with a needle,
// km/h = b/step × 300 (the sports car A tops at 0.62 b/step: 186 of the dial's 200; B and the police 123, the bus 126, the slow C 84), ticks
// every 10, numbers every 40, red from 160; it sweeps to the end and back as you get in; only in a vehicle, for each viewer (a split half its
// own). (2) CLOCKUI: an analogue clock top right, under the page's score — the hands from the world's clock (dayclock.js hourOf(W.cycle): the
// network guest's W.cycle is the host's, so the same hour); a sun, a moon or a rain cloud and the time in digits on its face. The game's day
// stays dayclock.js's 57 600 steps (42 min at 23/s, 32 at 30/s): W.hour feeds the drivers' night (drvmind.js) and the traces — not 24 min.
// (3) DAYCYCLE: the day's light follows the hour — day, a warm sunset (gold → orange → pink → violet, the shadows long), night, a cool dawn
// (blue → blue-pink → pink), each blended smoothly; the street lamps switch on at 18:54 and off at 6:00. Frozen (the old night switch) on a
// ?test page (the probes' pictures as before; ?clock=1 brings the cycle back), in a scene but one that sets its hour, with DOBA unticked.
// Nothing here is read by the simulation. Each part its own switch: DAYCYCLE.on, CLOCKUI.on, SPEEDO.on.
const DAYCYCLE = { on: true, auto: true, shift: 0, lampOn: 18.9, lampOff: 6, night: [104, 88, 78],
  keys: [[0, [104, 88, 78], 1, 1], [4.6, [104, 88, 78], 1, 1], [5.4, [112, 114, 166], 0.85, 1.6], [6.2, [186, 160, 212], 0.5, 1.9],   // night, the blue of dawn
    [7, [246, 206, 208], 0.18, 1.5], [7.8, [255, 255, 255], 0, 1], [16.4, [255, 255, 255], 0, 1], [17.4, [255, 222, 170], 0.04, 1.5],   // pink, day, gold
    [18.4, [255, 168, 118], 0.2, 2.2], [19.2, [226, 126, 138], 0.45, 2.4], [20.1, [140, 100, 128], 0.78, 1.6], [21, [104, 88, 78], 1, 1],   // orange, pink, violet
    [24, [104, 88, 78], 1, 1]] };   // [hour, the light multiplied over the picture, dark (the lamps' layer, 0–1), the shadows' length ×]
const CLOCKUI = { on: true, r: 0.058, min: 22, top: 12, at: -1e9 };
const SPEEDO = { on: true, kmh: 300, max: 200, tick: 10, num: 40, red: 160, r: 0.075, min: 28, ease: 0.35, sweepC: 30, shown: {}, inAt: {},
  labels: ['0', '40', '80', '120', '160', '200'] };
(() => { let q; try { q = new URLSearchParams(typeof location !== 'undefined' ? location.search || '' : ''); } catch (e) { return; }
  const test = q.has('test'), cyc = typeof document !== 'undefined' && document && document.getElementById ? document.getElementById('opt-cycle') : null;
  if (test || q.has('scena')) { DAYCYCLE.auto = false; if (cyc) cyc.checked = false; }   // (a scene that sets its hour ticks it again: scenes.js)
  if (test) { CLOCKUI.on = q.has('zegar') || q.get('clock') === '1'; SPEEDO.on = q.has('speedo'); } })();
function dayMode() {   // 'cycle' (the light from the clock), 'day' or 'night' (the page's night switch, as before)
  const d = typeof document !== 'undefined' && document && document.getElementById ? document : null, el = (k) => (d ? d.getElementById(k) : null);
  if (typeof CLOCKQ !== 'undefined' && CLOCKQ) return 'cycle'; const c = el('opt-cycle');
  if (DAYCYCLE.on && (c ? !!c.checked : DAYCYCLE.auto)) return 'cycle';
  const n = el('opt-night'); return n && n.checked ? 'night' : 'day'; }
const dayHour = (W, alpha = 1) => hourOf(Math.max(0, (W.cycle || 0) - 1 + alpha + DAYCYCLE.shift + (W.dayOff || 0)));   // (smooth between two steps; Z461: the uncle's jump)
const LIGHT = { from: 'day', h: 8, dk: 0, am: [255, 255, 255], fill: '', lit: false, lit0: false, grain: true, flat: false, lamps: true, shk: 1, rain: 0, wet: 0 };
function dayPalette(h, o) {   // the keys blended (smoothstep) → o.am, o.dk, o.shk
  const K = DAYCYCLE.keys; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++;
  const [h0, a0, d0, s0] = K[i], [h1, a1, d1, s1] = K[i + 1], t0 = Math.min(1, Math.max(0, (h - h0) / (h1 - h0))), t = t0 * t0 * (3 - 2 * t0);
  for (let k = 0; k < 3; k++) o.am[k] = Math.round(a0[k] + (a1[k] - a0[k]) * t); o.dk = d0 + (d1 - d0) * t; o.shk = s0 + (s1 - s0) * t; return o; }
function dayLight(W, alpha = 1) {   // render.js: the frame's light — one object, refilled (no allocation but the fill's string)
  const L = LIGHT, m = dayMode(); L.from = m; L.h = dayHour(W, alpha); L.grain = true; L.flat = false;   // (Z330: the grain, the light pass as usual)
  const wx = typeof weatherNow === 'function' ? weatherNow(W, m === 'cycle') : null; L.rain = wx ? wx.rain : 0; L.wet = wx ? wx.wet : 0;
  if (m !== 'cycle' && !L.rain && !L.wet) { L.dk = m === 'night' ? 1 : 0; L.am[0] = L.am[1] = L.am[2] = 255; L.fill = MAT.ambient; L.lit = L.dk > 0; L.lamps = true; L.shk = 1;
    return L; }   // frozen: exactly the old night switch
  if (m === 'cycle') { dayPalette(L.h, L); L.lamps = (L.h >= DAYCYCLE.lampOn || L.h < DAYCYCLE.lampOff) && !(typeof zacmOn === 'function' && zacmOn(W)); }   // (v285g: the eclipse — scen5.js)
  else { L.dk = m === 'night' ? 1 : 0; const n = DAYCYCLE.night; for (let k = 0; k < 3; k++) L.am[k] = L.dk ? n[k] : 255; L.shk = 1; L.lamps = true; }
  L.lit0 = L.am[0] < 255 || L.am[1] < 255 || L.am[2] < 255 || L.dk > 0;   // Z330: lit before the rain's tint (false: only the rain lights the light pass — by day)
  if (L.rain > 0 && typeof WEATHER === 'object') { const T = WEATHER.tint; for (let k = 0; k < 3; k++) L.am[k] = Math.round(L.am[k] * (1 + (T[k] / 255 - 1) * L.rain)); }
  L.lit = L.am[0] < 255 || L.am[1] < 255 || L.am[2] < 255 || L.dk > 0; L.fill = `rgb(${L.am[0]},${L.am[1]},${L.am[2]})`;
  if (L.rain > 0 && typeof rainLightMode === 'function') rainLightMode(L); return L; }   // Z330: L.grain, L.flat (view_weather.js)
function dayCorner(c, withClock) {   // where the clock and the gauge go: top right, under the page's score; sizes from the picture's shorter side
  const { Wd, Hd } = c, u = Math.min(Wd, Hd), m = Math.max(10, Math.round(Wd / 90)), rs0 = Math.max(SPEEDO.min, Math.round(u * SPEEDO.r));
  const rc = withClock ? Math.max(CLOCKUI.min, Math.round(u * CLOCKUI.r)) : 0, top = clockTop(Wd) + Math.round(m / 2), gap = Math.round(m * 0.8);
  const lift = typeof W === 'object' && W && W.game ? 20 + Wd / 15 + 8 + (typeof dolUp === 'function' ? dolUp(Wd, Hd) : 0) : 0,
    mini = typeof MINI === 'object' ? Math.max(MINI.min, Math.round(u * MINI.frac)) : 0;
  const room = Hd - m - mini - lift - m - top - (rc ? 2 * rc + gap : 0), rs = Math.max(16, Math.min(rs0, Math.floor(room / 2)));   // (never over the corner map)
  const x = Wd - m - Math.max(rs, rc); return { x, cy: top + rc, rc, sy: top + (rc ? 2 * rc + gap : 0) + rs, rs, top, m }; }
function clockTop(Wd) {   // under the page's score (top right of the view; the network page has none) — measured, in canvas pixels
  const now = typeof performance !== 'undefined' ? performance.now() : 0; if (now - CLOCKUI.at < 500) return CLOCKUI.top; CLOCKUI.at = now; let top = 12;
  try { const b = document.querySelector('.view .score'), r = cv.getBoundingClientRect(), q = b && b.getBoundingClientRect();
    if (q && q.height > 0 && r.width > 0) top = Math.max(12, Math.round((q.bottom - r.top) * cv.width / r.width)); } catch (e) { top = 12; }
  return (CLOCKUI.top = top); }
function drawDayHud(c) {   // view_hud.js: the clock (while the light follows it), under it the gauge (in a vehicle)
  if (typeof OKOV === 'object' && OKOV && OKOV.on) return;   // (zmapa, U-29: in the free camera no clock and no gauge — they mean nothing there)
  const P = VP(), inCar = SPEEDO.on && !!P && !P.foot && !!P.car && !P.dead, clk = CLOCKUI.on && dayMode() === 'cycle';
  if (!inCar && P) { delete SPEEDO.inAt[P.id]; SPEEDO.shown[P.id] = 0; }
  if (!clk && !inCar) return; const Lc = dayCorner(c, clk); g.save(); g.lineCap = 'round';
  if (clk) drawClock(Lc.x, Lc.cy, Lc.rc, dayHour(W, c.alpha ?? 1), LIGHT.rain);
  if (inCar) { const id = P.id, v = Math.abs(P.car.st.v || 0) * SPEEDO.kmh; if (SPEEDO.inAt[id] == null) SPEEDO.inAt[id] = W.cycle || 0;
    const s = SPEEDO.sweepC > 0 ? ((W.cycle || 0) - SPEEDO.inAt[id] - 1 + (c.alpha ?? 1)) / SPEEDO.sweepC : 1, sw = s > 0 && s < 1 ? SPEEDO.max * Math.sin(Math.PI * s) : 0;
    const was = SPEEDO.shown[id] || 0, now = was + (v - was) * SPEEDO.ease; SPEEDO.shown[id] = now; drawSpeedo(Lc.x, Lc.sy, Lc.rs, Math.max(now, sw), now); }
  g.restore(); }
function drawClock(x, y, r, h, rain) {   // the face, 12 ticks, the hour and the minute hands, a sun / moon / cloud and the time in digits
  g.fillStyle = 'rgba(14,10,8,0.74)'; g.strokeStyle = 'rgba(255,214,150,0.55)'; g.lineWidth = Math.max(1.5, r * 0.06);
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = MAT.ink; g.beginPath();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, l = k % 3 ? 0.12 : 0.22, s = Math.sin(a), co = Math.cos(a);
    g.moveTo(x + s * r * 0.84, y - co * r * 0.84); g.lineTo(x + s * r * (0.84 - l), y - co * r * (0.84 - l)); }
  g.lineWidth = Math.max(1, r * 0.045); g.stroke();
  const day = h >= 6.5 && h < 19.5, ix = x, iy = y - r * 0.4, ir = r * 0.13;   // the sign: sun by day, moon by night, a cloud with rain
  if (rain > 0.15) { g.fillStyle = '#b9c6d8'; g.beginPath(); g.arc(ix - ir * 0.6, iy, ir * 0.75, 0, Math.PI * 2); g.arc(ix + ir * 0.5, iy - ir * 0.25, ir, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8fb4ff'; g.lineWidth = Math.max(1, r * 0.035); g.beginPath();
    for (let k = -1; k <= 1; k++) { g.moveTo(ix + k * ir * 0.7, iy + ir * 0.9); g.lineTo(ix + k * ir * 0.7 - ir * 0.25, iy + ir * 1.5); } g.stroke(); }
  else if (day) { g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill(); }
  else { g.fillStyle = '#e8e2d0'; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(14,10,8,1)'; g.beginPath();
    g.arc(ix + ir * 0.45, iy - ir * 0.2, ir * 0.85, 0, Math.PI * 2); g.fill(); }
  const hh = Math.floor(h), mm = Math.floor((h % 1) * 60);
  g.fillStyle = MAT.ink; g.font = `700 ${Math.max(8, Math.round(r * 0.25))}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(`${hh < 10 ? '0' : ''}${hh}:${mm < 10 ? '0' : ''}${mm}`, x, y + r * 0.45);
  const ah = (h % 12) / 12 * Math.PI * 2, am = (h % 1) * Math.PI * 2;
  g.strokeStyle = MAT.ink; g.lineWidth = Math.max(2, r * 0.09); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5); g.stroke();
  g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(1.5, r * 0.055); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(am) * r * 0.76, y - Math.cos(am) * r * 0.76); g.stroke();
  g.fillStyle = '#ffb347'; g.beginPath(); g.arc(x, y, Math.max(2, r * 0.08), 0, Math.PI * 2); g.fill(); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
const speedoAngle = (v) => Math.PI * 0.75 + Math.min(1.03, Math.max(0, v / SPEEDO.max)) * Math.PI * 1.5;   // 0 bottom left, the dial's end bottom right
function drawSpeedo(x, y, r, needle, kmh) {   // the dial: face, red zone, ticks, numbers, the needle and the speed in digits
  g.fillStyle = 'rgba(14,10,8,0.78)'; g.strokeStyle = 'rgba(255,214,150,0.55)'; g.lineWidth = Math.max(1.5, r * 0.05);
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(224,69,58,0.9)'; g.lineWidth = Math.max(2, r * 0.07); g.lineCap = 'butt'; g.beginPath();
  g.arc(x, y, r * 0.86, speedoAngle(SPEEDO.red), speedoAngle(SPEEDO.max)); g.stroke(); g.lineCap = 'round';
  g.strokeStyle = MAT.ink; g.lineWidth = Math.max(1, r * 0.03); g.beginPath();
  for (let v = 0; v <= SPEEDO.max; v += SPEEDO.tick) { const a = speedoAngle(v), l = v % (SPEEDO.tick * 2) ? 0.08 : 0.15, s = Math.sin(a), co = Math.cos(a);
    g.moveTo(x + co * r * 0.9, y + s * r * 0.9); g.lineTo(x + co * r * (0.9 - l), y + s * r * (0.9 - l)); }
  g.stroke(); g.fillStyle = MAT.ink; g.font = `700 ${Math.max(7, Math.round(r * 0.17))}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 0; k < SPEEDO.labels.length; k++) { const v = k * SPEEDO.num, a = speedoAngle(v); g.fillStyle = v >= SPEEDO.red ? '#ff8a70' : MAT.ink;
    g.fillText(SPEEDO.labels[k], x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); }
  const sp = Math.round(kmh); g.fillStyle = '#ffd896'; g.font = `800 ${Math.max(8, Math.round(r * 0.22))}px "Space Grotesk", Inter, sans-serif`; g.fillText(String(sp), x, y + r * 0.58);
  g.fillStyle = 'rgba(241,232,216,0.7)'; g.font = `600 ${Math.max(6, Math.round(r * 0.12))}px Inter, sans-serif`; g.fillText('km/h', x, y + r * 0.79);
  const a = speedoAngle(needle), co = Math.cos(a), s = Math.sin(a);
  g.strokeStyle = '#ff7a3c'; g.lineWidth = Math.max(2, r * 0.05); g.beginPath(); g.moveTo(x - co * r * 0.14, y - s * r * 0.14); g.lineTo(x + co * r * 0.8, y + s * r * 0.8); g.stroke();
  g.fillStyle = '#2a201a'; g.strokeStyle = '#ff7a3c'; g.lineWidth = Math.max(1, r * 0.03); g.beginPath(); g.arc(x, y, Math.max(3, r * 0.1), 0, Math.PI * 2); g.fill(); g.stroke();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2200_dayhud(c) { drawDayHud(c); }   // Z216, Z219: the clock top right, the speedometer under it in a car
