// @furki rank=1530 view
// furki sandbox — Z187 (Michał 5.12: „Proceduralna woda mi się nie podoba — chodziło mi o coś bardziej wyrafinowanego jak
// godotshaders.com/shader/perlin-procedural-water”), drawing only, OWN. The water's surface from layers of noise, as that shader mixes
// them: dark veins drifting slowly, over them two layers of bright ridges (the lines where a noise crosses zero — the caustic net of that
// shader), the finer one drifting across the other and added (where the two cross, it glints); the whole surface drifts with the current.
// Cheap: the noise is worked out once (tileable 512-px frames, per-pixel JS only then); once a step the layers are composed into one
// 512-px tile (8 b of water — a fixed cost, whatever the screen) and every frame each water in view is filled once with it as a pattern,
// in place of its flat fill (Z135's crests are not drawn). The light: by day the ridges are the sky's pale cyan, at dusk and dawn warmer, at night the
// sodium lamps' amber (the night's light multiplies them dark — they show where a lamp lights the water; the lamps by the water also leave
// a long amber glint on it, waterGlints), in the rain duller, the veins darker and the drops' dimples over it. Both maps: the town's waters
// (view_city.js) and the estate's river (view_levels.js). WATERNOISE.on: false — the v198 water (the flat fill, Z135's crests, the streaks).
const WATERNOISE = { on: true, px: 512, b: 8, sharp: 2.2, drift: 0.012, cross: 0.009, veinA: 0.55, hiA: 0.5, hiB: 0.42, glint: 2.5, tiles: null, glints: null, comp: null, key: '',
  day: [196, 232, 236], amber: [255, 186, 104], vein: [6, 20, 26], dots: [214, 228, 240] };
Object.assign(RND, { WAVES: 23 });   // (rnd.js: each purpose its own stream — the noise's gradients, drawing only)
function wnField(seed, P, N) {   // N×N of three octaves (P, 2P, 4P cells a side; weights 0.6, 0.3, 0.15) of periodic gradient noise, about −1..1 (plain loops:
  // the frames are made in a blink, not seconds)
  const F = new Float32Array(N * N);
  for (const [o, w] of [[1, 0.6], [2, 0.3], [4, 0.15]]) { const Q = P * o, G = new Float32Array(Q * Q * 2), c = N / Q, k = 1.4 * w;
    for (let i = 0; i < Q * Q; i++) { const a = u01(h32(RND.WAVES, seed + o, Q, i)) * Math.PI * 2; G[2 * i] = Math.cos(a); G[2 * i + 1] = Math.sin(a); }
    for (let py = 0; py < N; py++) { const v = py / c, j = Math.floor(v), fv = v - j, j1 = (j + 1) % Q, sv = fv * fv * fv * (fv * (fv * 6 - 15) + 10);
      for (let px = 0; px < N; px++) { const u = px / c, i = Math.floor(u), fu = u - i, i1 = (i + 1) % Q, su = fu * fu * fu * (fu * (fu * 6 - 15) + 10);
        const a0 = (j * Q + i) * 2, a1 = (j * Q + i1) * 2, b0 = (j1 * Q + i) * 2, b1 = (j1 * Q + i1) * 2;
        const n00 = G[a0] * fu + G[a0 + 1] * fv, n10 = G[a1] * (fu - 1) + G[a1 + 1] * fv, n01 = G[b0] * fu + G[b0 + 1] * (fv - 1), n11 = G[b1] * (fu - 1) + G[b1 + 1] * (fv - 1);
        const top = n00 + (n10 - n00) * su, bot = n01 + (n11 - n01) * su; F[py * N + px] += (top + (bot - top) * sv) * k; } } }
  return F; }
function wnUp(F, n) {   // the field n×n made 2n×2n, smoothly and still tileable (the noise is worked out at half the frame's size: 4× quicker)
  const N = 2 * n, U = new Float32Array(N * N);
  for (let y = 0; y < N; y++) { const v = y / 2, j = Math.floor(v), fv = v - j, j1 = (j + 1) % n;
    for (let x = 0; x < N; x++) { const u = x / 2, i = Math.floor(u), fu = u - i, i1 = (i + 1) % n, a = F[j * n + i] + (F[j * n + i1] - F[j * n + i]) * fu;
      U[y * N + x] = a + (F[j1 * n + i] + (F[j1 * n + i1] - F[j1 * n + i]) * fu - a) * fv; } }
  return U; }
function wnAlpha(F, f) { const a = new Uint8ClampedArray(F.length); for (let i = 0; i < F.length; i++) a[i] = 255 * f(F[i]); return a; }   // a frame's alpha, 0–255
function wnTile(a, col) {   // one frame: a canvas of colour col with the alpha a
  const N = WATERNOISE.px, cv2 = document.createElement('canvas'); cv2.width = N; cv2.height = N; const x = cv2.getContext('2d'), im = x.createImageData(N, N), d = im.data;
  for (let i = 0; i < N * N; i++) { d[4 * i] = col[0]; d[4 * i + 1] = col[1]; d[4 * i + 2] = col[2]; d[4 * i + 3] = a[i]; }
  x.putImageData(im, 0, 0); return cv2; }
function wnDots(col) {   // the rain's frame: a ring in 6 of every 16 cells of 32 px
  const N = WATERNOISE.px, cv2 = document.createElement('canvas'); cv2.width = N; cv2.height = N; const x = cv2.getContext('2d');
  x.strokeStyle = `rgb(${col.join(',')})`; x.lineWidth = 1.6;
  for (let j = 0; j < N / 32; j++) for (let i = 0; i < N / 32; i++) { const h = h32(RND.WAVES, 77, i, j); if ((h >>> 28) >= 6) continue;
    x.beginPath(); x.arc(i * 32 + 6 + (h & 15) + 0.5, j * 32 + 6 + ((h >> 4) & 15) + 0.5, 3.2, 0, Math.PI * 2); x.stroke(); }
  return cv2; }
function wnTiles(g) {   // the frames as patterns, made a piece a call (a field, an alpha pass, a tile — each a short task, never one long one; null till
  // then: the flat water), false without a page
  const S = WATERNOISE; if (S.tiles) return S.tiles; if (S.tiles === false || typeof document === 'undefined' || !g || !g.createPattern) return (S.tiles = false);
  const F = S.fields || (S.fields = []), n = S.px / 2; if (F.length < 3) { F.push(wnUp(wnField([1, 5, 9][F.length], [6, 8, 2][F.length], n), n)); return null; }
  const P = S.part || (S.part = { T: {} }), rid = (v, k) => Math.pow(Math.max(0, 1 - Math.abs(v) * 1.6), k);
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  if (!P.a) { P.a = wnAlpha(F[0], (v) => rid(v, 6)); return null; }
  if (!P.b) { P.b = wnAlpha(F[1], (v) => rid(v, 8)); return null; }
  if (!P.v) { P.v = wnAlpha(F[2], (v) => sm(0.05, 0.6, v) * 0.9 + rid(v, 3) * 0.25); return null; }
  const T = P.T, L = [['aDay', P.a, S.day], ['aAmb', P.a, S.amber], ['bDay', P.b, S.day], ['bAmb', P.b, S.amber], ['vein', P.v, S.vein]];
  for (const [k, a, c] of L) if (!T[k]) { T[k] = g.createPattern(wnTile(a, c), 'repeat'); return null; }
  T.dots = g.createPattern(wnDots(S.dots), 'repeat'); S.tiles = T; S.fields = null; S.part = null; return S.tiles; }
function wnWarm(L) {   // how amber the glints are: 0 by day (and in the day's rain), warmer at dusk and dawn (the clock's light redder than blue), 1 at night
  if (!L || !L.am) return 0; return Math.min(1, Math.max(0, L.dk || 0, (L.am[0] - L.am[2]) / 60)); }
function wnCompose(g, t, L) {   // this step's tile: the water's colour, the veins, the ridges, the glints across them, the dimples — all unscaled, at whole
  // pixels (fast copies); then a pattern of it (once a step: t whole)
  const T = wnTiles(g); if (!T) return null; const S = WATERNOISE, N = S.px, warm = wnWarm(L), rain = (L && L.rain) || 0, key = `${t}|${warm.toFixed(2)}|${rain.toFixed(2)}`;
  if (S.key === key && S.pat) return S.pat; if (!S.comp) { S.comp = document.createElement('canvas'); S.comp.width = N; S.comp.height = N; }
  const x = S.comp.getContext('2d'), m = (v) => Math.round(((v % N) + N) % N), hi = (1 - 0.5 * rain) * (1 - 0.4 * warm), c = S.cross * N / S.b;
  const lay = (p, ox, oy, a, op) => { if (a < 0.02) return; p.setTransform(new DOMMatrix().translate(m(ox), m(oy))); x.globalAlpha = Math.min(1, a);
    x.globalCompositeOperation = op; x.fillStyle = p; x.fillRect(0, 0, N, N); };
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = MAT.water; x.fillRect(0, 0, N, N);
  lay(T.vein, t * c * 0.3, -t * c * 0.2, S.veinA * (1 + 0.45 * rain), 'source-over');   // the veins, a slow drift of their own
  lay(T.aDay, 0, 0, S.hiA * hi * (1 - warm), 'source-over'); lay(T.aAmb, 0, 0, S.hiA * hi * warm, 'source-over');   // the ridges (with the surface)
  lay(T.bDay, -t * c * 0.5, t * c * 0.87, S.hiB * hi * (1 - warm), 'lighter'); lay(T.bAmb, -t * c * 0.5, t * c * 0.87, S.hiB * hi * warm, 'lighter');   // across them
  if (rain > 0.05) lay(T.dots, Math.floor(t / 3) * 37, Math.floor(t / 3) * 91, 0.55 * rain, 'source-over');   // the drops' dimples, new ones every 3 steps
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; S.key = key; S.pat = g.createPattern(S.comp, 'repeat'); return S.pat; }
function drawWaterNoise(g, XW, YW, scD, R, flow, t, L) {   // the water rectangle R (world b, at the water's level by XW, YW, scale scD) filled with this step's
  // tile, moved smoothly with its current: false — not drawn (no page), the caller fills it flat. Up to 2.2× the tile's own size it is sampled nearest
  // (a smoothed fill of the whole water cost 2–3× the old water headless; within 2.2× the steps do not show); larger (a sharp screen) smoothed
  const pat = wnCompose(g, Math.floor(t), L); if (!pat) return false; const S = WATERNOISE, x0 = XW(R.x0), x1 = XW(R.x1), y0 = YW(R.y1), y1 = YW(R.y0);
  if (x1 <= x0 || y1 <= y0) return true; const m = (v) => ((v % S.b) + S.b) % S.b, k = scD * S.b / S.px;
  pat.setTransform(new DOMMatrix().translate(XW(m(flow[0] * t)), YW(m(flow[1] * t))).scale(k)); g.fillStyle = pat;
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = k > S.sharp; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.imageSmoothingEnabled = sm; return true; }
function waterFlow(Q) {   // the drift of the noise over a town water: along an arm's long side, the way its current runs (water_city.js); a dock barely moves
  const w = Q.x1 - Q.x0, h = Q.y1 - Q.y0, d = WATERNOISE.drift; if (cityStill(Q.x0, Q.x1, Q.y0, Q.y1)) return [d * 0.15, d * 0.1]; return h > w ? [0, -d] : [d, 0]; }
function waterGlints(R, LX, LY, s2) {   // render.js's light pass at night: each lamp by the water leaves a long amber glint on it, shimmering
  const S = WATERNOISE, L = R.L; if (!S.on || !L || !L.lamps || !L.lit) return; const k = wnWarm(L); if (k < 0.05) return;
  if (!S.glints) { S.glints = []; for (const l of LAMPS) { let best = null; for (let a = 0; a < 8; a++) { const dx = Math.sin(a * Math.PI / 4), dy = Math.cos(a * Math.PI / 4);
    for (let d = 0.4; d <= S.glint; d += 0.2) if (inWater(l.x + dx * d, l.y + dy * d)) { if (!best || d < best.d) best = { d, dx, dy }; break; } }
    if (best) S.glints.push({ x: l.x + best.dx * (best.d + 0.7), y: l.y + best.dy * (best.d + 0.7), i: S.glints.length }); } }
  const t = (W.cycle || 0) + (R.alpha ?? 1);
  for (const q of S.glints) { if (q.x < R.vx0 || q.x > R.vx1 || q.y < R.vy0 || q.y > R.vy1) continue; const [X, Y, sc] = R.at(LEVEL.water);
    lg.save(); lg.translate(X(q.x) * s2, Y(q.y) * s2); lg.scale(0.32, 1.35);   // (a streak down the picture, as a lamp's in water)
    glow(0, 0, 1.1 * sc * s2, MAT.lamp, (0.3 + 0.08 * Math.sin(t * 0.13 + q.i * 1.7)) * k);
    lg.restore(); } }
if (typeof document !== 'undefined' && typeof setTimeout === 'function') {   // the frames made right after the page loads (behind the start screen), a
  // piece a task (v199 review: one loop was a 0.2–0.6 s long task)
  const wnStep = () => { try { if (WATERNOISE.on && typeof g === 'object' && wnTiles(g) === null) setTimeout(wnStep, 0); } catch (e) { WATERNOISE.tiles = false; } };
  setTimeout(wnStep, 0); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_5100_waterGlints(R) { waterGlints(R, R.LX, R.LY, R.s2); }   // Z187: the lamps' amber glints on the water at night
