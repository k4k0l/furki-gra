// @furki rank=1770 view
// furki sandbox — Z196 (Michał 5.12: „Jakie elementy proceduralne w mieście możesz jeszcze dodać? Na dachach anteny satelitarne. Jakie jeszcze
// elementy miasta? Może klucze ptaków przelatujące czasem nad planszą?”), drawing only, OWN. (1) Satellite dishes: on about 4 in 10 roofs of the
// blocks and towers (3+ storeys; never a house, a garage, a silo), 1–3 each by the roof's size, each by its building's own number (the same on
// every page and machine), clear of the chimneys and vents, all looking south. (2) A flock: in about 2 of 3 windows of 100 s (2300 steps) a
// V of 5–9 birds crosses high above (6.3 storeys) — over the place your view was when it set off — flapping, in 16 s, with soft shadows on the
// ground (not at night); the time, the heading, the size and the shape from the clock alone (the same for a host and its guest).
// A ?test page draws neither (the probes' pictures stay as they were — as the radio and the minimap): ?birds=1 / ?dishes=1 bring them back.
const SKY = { birds: true, dishes: true, every: 2300, p: 0.65, T: 380, z: 6.3, span: 2.6, n: [5, 9], back: 0.075, side: 0.06, wing: 0.085,
  flap: 0.42, share: 0.4, minH: 3, minA: 4, sun: [0.35, -0.25], duck: 0.75 };   // (Z299: duck — a duck's size up there, × the scale)
Object.assign(RND, { SKY: 10, DISH: 11 });   // (rnd.js: each purpose its own stream)
try { const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''); if (q.has('test')) { SKY.birds = q.has('birds'); SKY.dishes = q.has('dishes'); } }
catch (e) { /* no address: both on */ }
const DISHES = new Map();   // a building → its dishes (worked out once)
function dishesOf(F) {   // the dishes on F's roof: [{ x, y, r, z, dx, dy }] — none on most
  if (DISHES.has(F)) return DISHES.get(F); const out = [], w = F.x1 - F.x0, d = F.y1 - F.y0, k0 = Math.round(F.x0 * 16), k1 = Math.round(F.y0 * 16);
  const ok = F.kind === 'building' && !F.house && !F.garage && !F.wing && !F.silo && !F.shop && (F.h || 0) >= SKY.minH && w >= 2 && d >= 2 && w * d >= SKY.minA;
  if (ok && u01(h32(RND.DISH, k0, k1)) < SKY.share) { const n = Math.min(3, 1 + Math.floor(u01(h32(RND.DISH, k0, k1, 1)) * Math.min(3, w * d / 8)));
    for (let i = 0, t = 0; out.length < n && t < 12; t++) { const u = u01(h32(RND.DISH, k0, k1, 2, t)), v = u01(h32(RND.DISH, k0, k1, 3, t)), x = F.x0 + 0.45 + u * (w - 0.9),
      y = F.y0 + 0.45 + v * (d - 0.9); if ((F.roof || []).some((q) => x > q.x0 - 0.25 && x < q.x1 + 0.25 && y > q.y0 - 0.25 && y < q.y1 + 0.25)) continue;
      if (out.some((o) => Math.hypot(o.x - x, o.y - y) < 0.5)) continue; const a = Math.PI + (u01(h32(RND.DISH, k0, k1, 4, i)) - 0.5) * 0.8;   // south, ±23°
      out.push({ x, y, r: 0.09 + u01(h32(RND.DISH, k0, k1, 5, i)) * 0.05, z: 0.16, dx: Math.sin(a), dy: Math.cos(a) }); i++; } }
  DISHES.set(F, out); return out; }
function drawDishes(g, F, H, proj, sc) {   // view_build.js, after the roof's own items: a pole, the dish turned to the south, its arm and head
  if (!SKY.dishes) return;
  for (const q of dishesOf(F)) { const z = H + q.z, [bx, by] = proj(q.x, q.y, H), [cx, cy] = proj(q.x, q.y, z), [ex, ey] = proj(q.x + q.r, q.y, z), r = Math.max(1.5, Math.hypot(ex - cx, ey - cy));
    const [fx, fy] = proj(q.x + q.dx * 0.13, q.y + q.dy * 0.13, z + 0.03), ang = Math.atan2(fy - cy, fx - cx);
    g.strokeStyle = '#4f4a43'; g.lineWidth = Math.max(1, sc * 0.018); g.beginPath(); g.moveTo(bx, by); g.lineTo(cx, cy); g.stroke();
    g.fillStyle = '#ddd8cd'; g.strokeStyle = '#8c867b'; g.beginPath(); g.ellipse(cx, cy, r, r * 0.5, ang + Math.PI / 2, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#6a645b'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(fx, fy); g.stroke(); g.fillStyle = '#3a3631'; g.beginPath(); g.arc(fx, fy, Math.max(1, r * 0.22), 0, Math.PI * 2);
    g.fill(); } }
function flockAt(c, A) {   // the flock in the air at step c (a fraction between steps is fine), crossing over A — or null
  if (typeof duckFlock === 'function' && typeof ZOOMAP !== 'undefined' && ZOOMAP && ZOOMAP.pond) return duckFlock(c, A);   // Z299 (D241): the pond's ducks (view_animals.js)
  const k = Math.floor(c / SKY.every); if (u01(h32(RND.SKY, k)) >= SKY.p) return null;
  const t0 = k * SKY.every + Math.floor(u01(h32(RND.SKY, k, 1)) * (SKY.every - SKY.T)), u = (c - t0) / SKY.T; if (u < 0 || u > 1) return null;
  const th = u01(h32(RND.SKY, k, 2)) * 2 * Math.PI, f = [Math.sin(th), Math.cos(th)], s = [f[1], -f[0]], off = (u01(h32(RND.SKY, k, 3)) - 0.5) * 1.0;
  const n = SKY.n[0] + Math.floor(u01(h32(RND.SKY, k, 4)) * (SKY.n[1] - SKY.n[0] + 1)), m = (u - 0.5) * 2 * SKY.span;
  const lx = A[0] + f[0] * m + s[0] * off, ly = A[1] + f[1] * m + s[1] * off, birds = [];
  for (let i = 0; i < n; i++) { const rank = Math.ceil(i / 2), side = i % 2 ? 1 : -1, j = (u01(h32(RND.SKY, k, 5, i)) - 0.5) * 0.02;   // the V: each one back and out
    birds.push({ x: lx - f[0] * rank * SKY.back + s[0] * side * rank * SKY.side + j, y: ly - f[1] * rank * SKY.back + s[1] * side * rank * SKY.side - j,
      ph: c * SKY.flap + i * 0.9 + u01(h32(RND.SKY, k, 6, i)) * 2 }); }
  return { k, t0, u, f, n, birds }; }
const SKYA = new Map();   // a viewer → { k, A }: where his view was when the flock of window k set off
function skyAnchor(R, k) {
  const id = typeof VP === 'function' && VP() ? VP().id : 0, o = SKYA.get(id); if (o && o.k === k) return o.A;
  const s = persS(R.E, SKY.z), A = [R.ex + (R.cx - R.ex) / s, R.ey + (R.cy - R.ey) / s]; SKYA.set(id, { k, A }); return A; }   // (the point drawn mid-screen up there)
function drawSky(R, layer) {   // render.js: 'shadow' after the ground, 'birds' after the buildings
  if (!SKY.birds || !W) return; if (typeof drawDuckAir === 'function') drawDuckAir(R, layer);   // Z299: the ducks off the pond and back (view_animals.js)
  const c = (W.cycle || 0) + (R.alpha || 0), F0 = typeof ZOOMAP !== 'undefined' && ZOOMAP && ZOOMAP.pond && typeof duckFlight === 'function' ? duckFlight(Math.floor(c)) : null;
  const k = F0 ? -1 - F0.k : Math.floor(c / SKY.every), A = skyAnchor(R, k), F = flockAt(c, A); if (!F) return;   // (Z299: a flight's own anchor)
  const { proj, sc } = R;
  if (layer === 'shadow') { if (R.dk > 0.5) return; g.fillStyle = 'rgba(22,14,8,0.16)';
    for (const b of F.birds) { const [x, y] = proj(b.x + SKY.sun[0], b.y + SKY.sun[1], 0); g.beginPath();
      g.ellipse(x, y, 0.07 * sc, 0.035 * sc, Math.atan2(-F.f[1], F.f[0]), 0, Math.PI * 2); g.fill(); }
    return; }
  g.strokeStyle = 'rgba(38,30,26,0.9)'; g.lineWidth = Math.max(1.2, 0.022 * sc); g.lineCap = 'round';
  for (const b of F.birds) { const [x, y] = proj(b.x, b.y, SKY.z), [hx, hy] = proj(b.x + F.f[0] * 0.02, b.y + F.f[1] * 0.02, SKY.z), a = Math.atan2(hy - y, hx - x);
    if (F.duck) { drawFlyingDuck(g, x, y, sc * SKY.duck, a, b.ph, F.birds.indexOf(b)); continue; }   // Z299: ducks, not strokes (as small as the old birds)
    const w = SKY.wing * sc, up = Math.sin(b.ph) * 0.45 * w, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
    g.beginPath(); g.moveTo(...P(-w * 0.35 + up * 0.3, -w)); g.lineTo(...P(0, 0)); g.lineTo(...P(-w * 0.35 + up * 0.3, w)); g.stroke(); }   // two wings, beating
  g.lineCap = 'butt'; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1600_skyShadow(R) { drawSky(R, 'shadow'); }   // Z196: a flock's shadows on the ground
function layer_3400_skyBirds(R) { drawSky(R, 'birds'); }   // Z196: the flock high above
