// @furki rank=1600 view
// furki — Z166 (Michał 4.12: „Dopracuj jeszcze modele aut, proszę. Wszystkie poza dużymi specjalnymi autami wyglądają prawie tak samo — większe
// zróżnicowanie, większe podobieństwo do prawdziwych aut…”, OWN, drawing only): an ordinary car (the types A–D and the police car) gets a body of
// its own, drawn from primitives inside its collision box L × W (model.js VT — the box and the handling stay): a small rounded two-door city car,
// a three-box saloon, an estate, a fastback with a long sloping hatch, a cab-forward van, a pickup with its bed, the sporty coupé (A, your car)
// — the bonnet, cabin and boot, the glass, lights, bumpers, mirrors, the tyres peeking out. Which body and which paint comes from the type and a
// hash of the car (its uid; a guest's net id) — never a draw. In the town a taxi driver's car carries the roof sign, a delivery driver drives a
// van or an estate, a retiree a small car (drvmind.js archetypes). A wreck keeps its shape in charred colours; tail lights glow when the car
// slows hard or stands in traffic, and run at night. V.look (a body's name) overrides the choice — the scenes and the tests use it.
const CARTYPES = { A: ['coupe'], B: ['saloon', 'saloon', 'kombi'], C: ['maluch', 'maluch', 'van', 'pickup'], D: ['fastback', 'fastback', 'kombi'], POLICE: ['police'] };
const CARARCH = { taxi: { B: 'saloon', C: 'maluch', D: 'fastback' }, delivery: { B: 'kombi', C: 'van', D: 'kombi' }, retiree: { B: 'saloon', C: 'maluch' } };
const CARPAINT = { B: ['#ece7dd', '#c9b48a', '#5a3a30', '#3d5a7a', '#d6d0bd', '#2b4a3a', '#8c96a0', '#1e2a44', '#6a1e2a', '#2a2a2e', '#a8987a', '#5e6670', '#9a6a4a',
  '#c8ccd0', '#4a5a3a', '#6a8aa8'],
  C: ['#b3b98d', '#9fb4c4', '#7a2433', '#b08a5a', '#e9e3d3', '#8a8a80', '#4a6a8a', '#c8a8a0', '#3a5a5a', '#d0c8b0', '#5a4a6a', '#2a3a4a', '#6a4030', '#7a9aa0'],
  D: ['#1fd0b8', '#4a2a3a', '#2f4f7a', '#c8c1a8', '#9a8f7a', '#4a4f55', '#101418', '#8aa0b8', '#5a1a20', '#2a5a6a', '#b0b4b8', '#6a5a4a', '#3a4a2a', '#e4e0d8'] };
// (the type's old colour first; 90s paints after it, none near a respray's: police.js — Z383 (D521): 6 → 14–16 a class, each ΔE ≥ 10 from the
// class's others and ≥ 30 from every respray colour; which one is still the car's hash, so the host and every guest agree: carCode)
const CARPI = { bits: 5, resp: 24 };   // Z383 (D521): the paint's field in the look code — 5 bits: a class paint 0–23, a respray 24 + its number
const CARSTYLES = ['coupe', 'saloon', 'kombi', 'fastback', 'maluch', 'van', 'pickup', 'police'];   // (their numbers in a network frame's look code)
// a body: len, wid — its share of the box; prof — its right half from the nose (t 0) to the tail (t 1), h a share of its half-width; ax — the
// axles; ws, rw — the windscreen and the rear glass [t0, t1, h at t0, h at t1]; side — side glass strips [t0, t1, h in, h out]; roof — the cabin's
// top; head, tail — the lamps ['o' round at t, h | 'r' t0, t1, h0, h1]; bump — the bumpers' colour and depth; gaps — panel lines [t0, h0, t1, h1]
const CARBODY = {
  maluch: { len: 0.88, wid: 1, ax: [0.16, 0.84], prof: [[0, 0.56], [0.02, 0.78], [0.06, 0.92], [0.12, 0.99], [0.5, 1], [0.86, 0.99], [0.93, 0.93], [0.98, 0.8], [1, 0.6]],
    ws: [0.22, 0.34, 0.8, 0.68], rw: [0.66, 0.75, 0.68, 0.74], side: [[0.24, 0.7, 0.76, 0.9]], roof: [0.34, 0.66, 0.68, 0.68], head: ['o', 0.05, 0.62],
    tail: ['r', 0.955, 0.985, 0.48, 0.78], bump: ['#cfc8b8', 0.018], mirror: 0.23,
    gaps: [[0.2, -0.82, 0.2, 0.82], [0.83, -0.42, 0.83, 0.42], [0.87, -0.42, 0.87, 0.42], [0.91, -0.42, 0.91, 0.42]] },   // (the engine's louvres at the back)
  saloon: { len: 1, wid: 0.9, ax: [0.2, 0.8], prof: [[0, 0.86], [0.012, 0.96], [0.035, 1], [0.72, 1], [0.9, 0.97], [0.97, 0.92], [1, 0.8]],   // (the boot narrows)
    ws: [0.29, 0.4, 0.86, 0.74], rw: [0.64, 0.73, 0.74, 0.84], side: [[0.3, 0.71, 0.8, 0.92]], roof: [0.4, 0.64, 0.74, 0.74], head: ['r', 0.006, 0.04, 0.48, 0.86],
    tail: ['r', 0.962, 0.99, 0.48, 0.82], bump: ['#cfc8b8', 0.022], mirror: 0.3, grille: true,
    gaps: [[0.74, -0.9, 0.74, 0.9], [0.05, -0.38, 0.27, -0.38], [0.05, 0.38, 0.27, 0.38]] },   // (the boot lid, the bonnet's creases)
  kombi: { len: 1, wid: 0.98, ax: [0.2, 0.8], prof: [[0, 0.8], [0.02, 0.93], [0.05, 1], [0.99, 1], [1, 0.95]],   // (square to the tailgate)
    ws: [0.29, 0.4, 0.86, 0.74], rw: [0.93, 0.975, 0.78, 0.8], side: [[0.3, 0.64, 0.8, 0.92], [0.66, 0.91, 0.8, 0.92]], roof: [0.4, 0.93, 0.74, 0.78],
    head: ['r', 0.012, 0.045, 0.46, 0.82], tail: ['r', 0.975, 0.995, 0.55, 0.9], bump: ['#cfc8b8', 0.022], mirror: 0.3, grille: true, rails: [0.43, 0.9, 0.62],
    gaps: [[0.05, -0.38, 0.27, -0.38], [0.05, 0.38, 0.27, 0.38]] },
  fastback: { len: 1, wid: 0.94, ax: [0.2, 0.8], prof: [[0, 0.62], [0.03, 0.82], [0.08, 0.94], [0.14, 1], [0.94, 1], [0.975, 0.95], [1, 0.84]],   // (the wedge)
    ws: [0.3, 0.42, 0.86, 0.7], rw: [0.6, 0.86, 0.7, 0.78], side: [[0.31, 0.58, 0.78, 0.9], [0.6, 0.8, 0.8, 0.9]], roof: [0.42, 0.6, 0.7, 0.7],
    head: ['r', 0.02, 0.05, 0.3, 0.72], tail: ['r', 0.962, 0.988, 0.38, 0.86], bump: ['#1d1b19', 0.035], mirror: 0.31, gaps: [[0.865, -0.85, 0.865, 0.85]] },
  van: { len: 1, wid: 1, ax: [0.2, 0.82], prof: [[0, 0.94], [0.012, 1], [0.99, 1], [1, 0.97]],   // (a flat face)
    ws: [0.03, 0.15, 0.92, 0.86], side: [[0.05, 0.17, 0.8, 0.94]], roof: [0.15, 0.99, 0.92, 0.92], head: ['r', 0.004, 0.026, 0.6, 0.86], tail: ['r', 0.985, 0.997, 0.7, 0.9],
    bump: ['#1d1b19', 0.02], mirror: 0.06, big: true,
    gaps: [[0.3, -0.86, 0.3, 0.86], [0.45, -0.86, 0.45, 0.86], [0.6, -0.86, 0.6, 0.86], [0.75, -0.86, 0.75, 0.86], [0.9, 0, 1, 0]] },   // (the ribs, the rear doors)
  pickup: { len: 1, wid: 0.98, ax: [0.2, 0.78], prof: [[0, 0.78], [0.03, 0.9], [0.08, 0.97], [0.12, 1], [0.28, 1], [0.31, 0.85], [0.52, 0.85], [0.55, 0.98], [0.995, 0.98],
    [1, 0.95]],   // (fenders, a narrower cab, the bed)
    ws: [0.25, 0.35, 0.84, 0.7], rw: [0.5, 0.535, 0.7, 0.7], side: [[0.33, 0.49, 0.7, 0.81]], roof: [0.35, 0.5, 0.7, 0.7], head: ['o', 0.055, 0.62],
    tail: ['r', 0.985, 0.997, 0.6, 0.9], bump: ['#cfc8b8', 0.02], mirror: 0.26, bed: [0.56, 0.975, 0.84], gaps: [[0.05, 0, 0.23, 0]] },
  coupe: { len: 1, wid: 1, ax: [0.2, 0.78], prof: [[0, 0.58], [0.03, 0.8], [0.08, 0.9], [0.25, 0.92], [0.5, 0.86], [0.68, 0.97], [0.8, 1], [0.93, 0.98], [0.98, 0.9], [1, 0.8]],
    ws: [0.36, 0.48, 0.8, 0.62], rw: [0.62, 0.8, 0.62, 0.56], side: [[0.37, 0.62, 0.68, 0.82]], roof: [0.48, 0.62, 0.62, 0.62], head: ['r', 0.03, 0.05, 0.4, 0.74],
    tail: ['r', 0.975, 0.995, 0.45, 0.88], bump: null, mirror: 0.37, stripes: [0.08, 0.22], spoiler: [0.93, 0.965] },   // (twin stripes, a spoiler)
};
CARBODY.police = { ...CARBODY.fastback, police: true };   // the 90s police fastback: white, blue stripes, the bar on its roof (view_actors.js)
const CARGEO = new Map(), CARLOOK = new WeakMap(), CARBRK = new WeakMap(), CARSHADE = new Map();
function carGeo(s, L, Wd) {   // the body's parts in blocks, the car's frame (x across, y along, the nose at −L/2); cached per body and box
  const id = s + '|' + L + '|' + Wd; let G = CARGEO.get(id); if (G) return G;
  const B = CARBODY[s], hw = Wd / 2 * B.wid, off = (1 - B.len) / 2, P = (t, h) => [h * hw, (-0.5 + off + t * B.len) * L];
  const cw = (pts) => { let a = 0; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length]; a += x0 * y1 - x1 * y0; }
    return a < 0 ? pts.reverse() : pts; };   // every polygon turning as a canvas rect does: overlapping parts of one fill never cancel (nonzero rule)
  const quad = (q, k = 1) => cw([P(q[0], k * q[2]), P(q[0], -k * q[2]), P(q[1], -k * q[3]), P(q[1], k * q[3])]);
  const R = B.prof.map(([t, h]) => P(t, h)), out = cw(R.concat(R.slice().reverse().map(([x, y]) => [-x, y])));
  const strip = (q) => [cw([P(q[0], q[3]), P(q[0], q[2]), P(q[1], q[2]), P(q[1], q[3])]), cw([P(q[0], -q[3]), P(q[0], -q[2]), P(q[1], -q[2]), P(q[1], -q[3])])];
  const lamp = (a) => (a[0] === 'o' ? [['o', ...P(a[1], a[2])], ['o', ...P(a[1], -a[2])]] : [['r', P(a[1], a[3]), P(a[2], a[4])], ['r', P(a[1], -a[3]), P(a[2], -a[4])]]);
  G = { s, L, W: Wd, out, glass: [quad(B.ws)].concat(B.rw ? [quad(B.rw)] : [], ...B.side.map(strip)), roof: quad(B.roof), head: lamp(B.head), tail: lamp(B.tail),
    gaps: (B.gaps || []).map(([t0, h0, t1, h1]) => [P(t0, h0), P(t1, h1)]), ws: P((B.ws[0] + B.ws[1]) / 2, 0)[1], nose: P(0, 0)[1], bonnet: quad([0.03, B.ws[0], 0.85, 0.85]),
    bar: P(B.roof[0] + 0.02, 0)[1], sign: P((B.roof[0] + B.roof[1]) / 2, 0)[1], tyre: B.ax.map((t) => P(t, 0)[1]), B };
  const end = (k) => B.prof[k ? B.prof.length - 1 : 0][1] + 0.04;   // (a bumper as wide as the body's end, a little proud of it)
  G.bump = B.bump ? [[P(0, end(0))[0], P(0, 0)[1], B.bump[1] * L], [P(1, end(1))[0], P(1, 0)[1] - B.bump[1] * L, B.bump[1] * L]] : [];
  const span = (a) => (a ? [P(a[0], 0)[1], P(a[1], 0)[1], (a[2] ?? 0.92) * hw] : null);   // [y0, y1, half-width] of a bed, the rails, a spoiler
  const mid = (q, dy) => (q[0] === 'o' ? [q[1], q[2] + dy] : [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2 + dy]);   // a lamp's middle, a little inward
  G.blink = [...G.head.map((q) => mid(q, 0.03)), ...G.tail.map((q) => mid(q, -0.035))];   // the indicators flash at the lamps (alarm, hazard)
  G.blood = [[-0.5, 0.45], [0.2, 0.3], [0.55, 0.6]].map(([h, f]) => P(Math.max(B.ws[0] * f, 0.09), h));   // blood on the bonnet (a van's: low on its cab)
  Object.assign(G, { bw: hw, len: L * B.len, mirror: P(B.mirror, 0)[1], bed: span(B.bed), rails: span(B.rails), spoiler: span(B.spoiler),
    stripes: B.stripes ? [B.stripes[0] * hw, B.stripes[1] * hw] : null }); CARGEO.set(id, G); return G;
}
// a car's look: on the host from its uid (a parked car without one: where it stood when first drawn — the same for the car's whole life), the
// driver's archetype and V.look; a network guest takes the host's look code (V.lookCode, replicate.mjs) — before one arrives, its net id
function carLook(V) {   // → { s, k, paint, g, … } for an ordinary car; null — a bus, a service, a machine: drawn as before (view_actors.js)
  if (V.t && V.t.deco && typeof decoLook === 'function') { const d = decoLook(V); return typeof strefyLook === 'function' ? strefyLook(V, d) : d; }   // M8: a recipe's (view_pojazdy.js)
  const list = CARTYPES[V.id]; if (!list || V.t !== VT[V.id]) return null;
  let o = CARLOOK.get(V); const want = V.look === 'taxi' ? 'saloon' : typeof V.look === 'string' && CARBODY[V.look] ? V.look : null;   // ('taxi': a saloon with the sign)
  if (!o || (want && o.s !== want) || o.code !== V.lookCode) { const pal = CARPAINT[V.id], c = V.lookCode;
    if (c != null) { const pi = (c >> 3) & 31; o = { code: c, s: CARSTYLES[c & 7] || list[0], k: 0, taxi: !!((c >> 8) & 1), load: (c >> 9) & 3, rust: (c >> 11) & 3,
      pi, base: pal && pi < pal.length ? pal[pi] : pi >= CARPI.resp ? POLICE.paints[pi - CARPI.resp] || MAT.car[V.t.col] : MAT.car[V.t.col] }; }
    else { const key = V.uid ?? (V.nid != null && typeof W === 'object' && W && W.byNid ? V.nid : Math.round(V.st.x * 8) * 4099 + Math.round(V.st.y * 8)), k = h32(key | 0, 0x2166);
      const arch = V.ai && V.ai.drv && V.ai.drv.arch, s = want || (arch && CARARCH[arch] && CARARCH[arch][V.id]) || list[k % list.length], pi = pal ? (k >>> 8) % pal.length : 6;
      o = { s, k, taxi: arch === 'taxi' || V.look === 'taxi' || !!V.t.taxi, load: (k >>> 16) % 3, rust: (k >>> 4) & 3, pi, base: pal ? pal[pi] : MAT.car[V.t.col] }; }
    CARLOOK.set(V, o); }
  o.paint = (typeof V.paint === 'string' && V.paint) || o.base; o.g = carGeo(o.s, V.t.L, V.t.W);
  return typeof strefyLook === 'function' ? strefyLook(V, o) : o;   // Z373 (zpoj, D661): its struck zones bend the body (view_pojazdy.js)
}
function carCode(V) {   // the host's look of an ordinary car for a network frame (town.mjs): body | paint << 3 | taxi << 8 | load << 9 | rust << 11; null — none
  const o = carLook(V); if (!o) return null; const r = typeof V.paint === 'string' ? POLICE.paints.indexOf(V.paint) : -1;   // (a respray: CARPI.resp + its number)
  if (o.deco) return (r >= 0 ? CARPI.resp + r : 0) << 3;   // (M8: a recipe's vehicle — its body is its type's; only a respray goes)
  return CARSTYLES.indexOf(o.s) | (r >= 0 ? CARPI.resp + r : o.pi) << 3 | (o.taxi ? 1 : 0) << 8 | (o.load & 3) << 9 | (o.rust & 3) << 11; }   // (Z383: 5 bits of paint)
function carShade(c) {   // a paint's roof (a little lighter, a light paint a little darker) — cached
  let s = CARSHADE.get(c); if (s) return s; if (!/^#[0-9a-f]{6}$/i.test(c)) return c;   // (not '#rrggbb': the paint itself)
  const n = parseInt(c.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255], lum = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
  s = `rgb(${rgb.map((v) => Math.round(lum > 0.72 ? v * 0.9 : v + (255 - v) * 0.16)).join(',')})`; CARSHADE.set(c, s); return s; }
function carBrakes(V, cyc) {   // slowing harder than it coasts (over 6% of its speed a step, held 6 steps), or a traffic car standing on its brake
  if (V.state === 'wreck') return false; let m = CARBRK.get(V); const v = Math.abs(V.st.v);
  if (!m) { m = { c: cyc, v, hold: 0 }; CARBRK.set(V, m); }
  if (cyc !== m.c) { const n = cyc - m.c; if (n > 0 && n < 6 && (m.v - v) / n > 0.001 + 0.06 * v) m.hold = 6; else m.hold = Math.max(0, m.hold - Math.max(1, n)); m.c = cyc; m.v = v; }
  return m.hold > 0 || (!!(V.ai || V.driver) && v < 0.004 && !(V.ai && V.ai.hit)); }
function carPath(g, pts, sc, dx = 0, dy = 0) { g.moveTo((pts[0][0] + dx) * sc, (pts[0][1] + dy) * sc);
  for (let i = 1; i < pts.length; i++) g.lineTo((pts[i][0] + dx) * sc, (pts[i][1] + dy) * sc); g.closePath(); }
function carLamps(g, list, sc) { for (const q of list) { if (q[0] === 'o') { g.moveTo((q[1] + 0.04) * sc, q[2] * sc); g.arc(q[1] * sc, q[2] * sc, 0.04 * sc, 0, Math.PI * 2); }
  else { const [a, b] = [q[1], q[2]]; g.rect(Math.min(a[0], b[0]) * sc, a[1] * sc, Math.abs(b[0] - a[0]) * sc, (b[1] - a[1]) * sc); } } }
// one car's body in its own frame (translated and turned by view_actors.js); o — its carLook; dk — the night (0–1); lit — headlights on; brake. Zoomed
// out (under CARLOD px a block, the camera's top at speed) the 1–2 px details go: bumpers, grille, mirrors, planks, the panel lines.
const CARLOD = 72, CARRUST = [[[-0.4, -0.2], [0.3, 0.16]], [[0.4, -0.08], [-0.2, 0.24]], [[-0.1, -0.26], [0.5, 0.08]], [[0.2, -0.16], [-0.5, 0.04]]];
function drawCarBody(g, V, o, sc, dk, lit, brake) {
  const G = o.g, B = G.B, hw = G.W / 2, bw = G.bw, wreck = V.state === 'wreck', paint = wreck ? '#2a2420' : o.paint, lw = Math.max(1, 0.012 * sc), fine = sc >= CARLOD;
  g.fillStyle = 'rgba(8,5,3,0.5)'; g.beginPath(); carPath(g, G.out, sc, 0.05, 0.06); g.fill();   // the contact shadow, its own shape
  if (B.wid < 0.99) { g.fillStyle = wreck ? '#3a3330' : '#15110e'; g.beginPath(); G.tyre.forEach((y, i) => { for (const s of [-1, 1]) { const q = G.tyreXY ? G.tyreXY[i][s < 0 ? 0 : 1] : [s * hw, y];
    g.rect((s < 0 ? q[0] : q[0] - 0.055) * sc, (q[1] - 0.07) * sc, 0.055 * sc, 0.14 * sc); } }); g.fill(); }   // the tyres peeking out (a wreck's bare rims; under a
  // full-width body unseen; Z427: with a bent side, where it went)
  g.fillStyle = paint; g.beginPath(); carPath(g, G.out, sc); const mw = B.big ? 0.05 : 0.035;   // the body, and its mirrors (a van's big ones)
  if (fine) for (const s of [-1, 1]) g.rect((s < 0 ? -hw : hw - mw) * sc, (G.mirror - 0.015) * sc, mw * sc, 0.03 * sc); g.fill();
  if (B.police && !wreck) { g.fillStyle = MAT.trim; g.beginPath(); for (const s of [-1, 1]) g.rect((s < 0 ? -bw : bw - 0.04) * sc, (G.nose + 0.06) * sc, 0.04 * sc, (G.len - 0.12) * sc);
    g.fill(); }   // the police's blue side stripes
  if (G.stripes && !wreck) { const [a, b] = G.stripes; g.fillStyle = 'rgba(242,239,230,0.85)'; g.beginPath(); for (const s of [-1, 1]) g.rect((s < 0 ? -b : a) * sc, G.nose * sc,
    (b - a) * sc, G.len * sc); g.fill(); }   // A: twin stripes nose to tail
  if (V.state === 'smoke' && !wreck) { g.fillStyle = 'rgba(22,16,12,0.32)'; g.beginPath(); carPath(g, G.bonnet, sc); g.fill(); }   // soot on the bonnet
  g.fillStyle = wreck ? '#352c25' : carShade(paint); g.beginPath(); carPath(g, G.roof, sc); g.fill();   // the cabin's top
  if (G.bed) { const [y0, y1, x] = G.bed; g.fillStyle = wreck ? '#1d1814' : '#3b3128'; g.fillRect(-x * sc, y0 * sc, 2 * x * sc, (y1 - y0) * sc);   // the pickup's bed, planks, a load
    if (fine) { g.strokeStyle = wreck ? '#2a231e' : '#5a4a3a'; g.lineWidth = lw; g.beginPath(); for (const u of [-0.5, 0, 0.5]) { g.moveTo(u * x * sc, y0 * sc); g.lineTo(u * x * sc, y1 * sc); }
      g.stroke(); }
    if (!wreck && o.load === 1) { g.fillStyle = '#a8743a'; g.fillRect(-0.4 * x * sc, (y0 + 0.04) * sc, 0.5 * x * sc, 0.5 * x * sc); }
    else if (!wreck && o.load === 2) { g.fillStyle = '#d9cba6'; g.beginPath(); for (const u of [-0.4, 0.35]) { g.moveTo((u + 0.25) * x * sc, (y0 + y1) / 2 * sc);
      g.ellipse(u * x * sc, (y0 + y1) / 2 * sc, 0.25 * x * sc, 0.08 * sc, 0, 0, Math.PI * 2); } g.fill(); } }   // (a crate, two sacks)
  g.fillStyle = wreck ? '#100c0a' : 'rgba(24,30,40,0.88)'; g.beginPath(); for (const q of G.glass) carPath(g, q, sc); g.fill();   // the glass (a wreck's: holes)
  if (o.zk && typeof wrakPanele === 'function') wrakPanele(g, V, o, sc, wreck);   // Z480 (D1250): the parts gone — engine bay, boot, doors, cracked glass (view_pojazdy.js)
  if (G.rails) { const [y0, y1, x] = G.rails; g.strokeStyle = wreck ? '#2a2420' : '#bdb6a8'; g.lineWidth = Math.max(1, 0.016 * sc); g.beginPath();
    for (const s of [-1, 1]) { g.moveTo(s * x * sc, y0 * sc); g.lineTo(s * x * sc, y1 * sc); } g.stroke();   // the estate's roof rails, now and then a rolled carpet
    if (!wreck && o.load === 1) { g.fillStyle = '#8a5a3a'; g.fillRect(-x * sc, (y0 + 0.08) * sc, 2 * x * sc, 0.09 * sc); } }
  if (G.spoiler) { const [y0, y1, x] = G.spoiler; g.fillStyle = '#1c1a18'; g.fillRect(-x * sc, y0 * sc, 2 * x * sc, (y1 - y0) * sc); }
  if (B.grille && !wreck && fine) { g.fillStyle = '#2a2622'; g.fillRect(-0.4 * bw * sc, (G.nose + 0.006) * sc, 0.8 * bw * sc, 0.025 * sc); }
  if (G.bump.length && fine) { g.fillStyle = wreck ? '#1a1614' : B.bump[0]; g.beginPath(); for (const [x, y, d] of G.bump) g.rect(-x * sc, y * sc, 2 * x * sc, d * sc); g.fill(); }
  g.fillStyle = wreck ? '#1a1614' : lit && dk > 0 ? '#fff4cf' : '#e9e1c6'; g.beginPath(); carLamps(g, G.head, sc); g.fill();   // headlamps
  g.fillStyle = wreck ? '#1a1614' : brake ? '#ff3b22' : lit && dk > 0 ? '#b8281a' : '#6a1a12'; g.beginPath(); carLamps(g, G.tail, sc); g.fill();   // tail lamps: brake, night, off
  if (o.taxi && !wreck) { const y = G.sign; g.fillStyle = '#f2d65a'; g.fillRect(-0.42 * bw * sc, (y - 0.035) * sc, 0.84 * bw * sc, 0.07 * sc); g.fillStyle = '#1b1714'; g.beginPath();
    for (let k = 0; k < 4; k++) g.rect((-0.42 + k * 0.21) * bw * sc, (y - (k % 2 ? 0 : 0.035)) * sc, 0.21 * bw * sc, 0.035 * sc); g.fill(); }   // TAXI: the roof sign, a checker
  if (wreck) { g.fillStyle = 'rgba(110,62,30,0.55)'; g.beginPath(); for (const [u, t] of CARRUST[o.rust & 3]) { g.moveTo((u * bw + 0.05) * sc, t * G.len * sc);
    g.arc(u * bw * sc, t * G.len * sc, 0.05 * sc, 0, Math.PI * 2); } g.fill(); }   // rust and ash on the wreck (four patterns)
  if (o.zk && !wreck && typeof strefyInBody === 'function' && strefyInBody(o) && typeof STREFY === 'object' && STREFY.on) strefyCreases(g, V, sc, o);   // D2793: the creases
  // in its own paint, clipped to it, under the recipe's parts (view_pojazdy.js; the sprite's key carries the zones' code)
  if (B.deco && typeof decoBody === 'function') decoBody(g, V, o, sc, wreck);
   // M8 (zpoj, D660): a new row's recipe — its painted parts (view_pojazdy.js)
  if (fine) { g.strokeStyle = wreck ? 'rgba(0,0,0,0.5)' : 'rgba(10,6,4,0.4)'; g.lineWidth = lw; g.beginPath(); carPath(g, G.out, sc);   // the outline; panel lines, louvres, ribs
    for (const [a, b] of G.gaps) { g.moveTo(a[0] * sc, a[1] * sc); g.lineTo(b[0] * sc, b[1] * sc); } g.stroke(); }
}
// the frame's cost (Z166, measured on the Nucbox: these ten paths a car cost several times the old six rectangles): a car is drawn once into a sprite
// per look and lamps at a zoom step (8% apart) and then stamped — one drawImage a car a frame. A picture builds at most CARSPR.build new sprites
// (a step crossed while the camera zooms: the nearest step cached is stamped scaled meanwhile; none yet: drawn straight); a look keeps at most 3
// steps (the two halves of the split screen, a step crossed); the least used looks go past CARSPR.px pixels. Off: drawn straight (tests).
const CARSPR = { on: true, q: Math.log(1.08), m: 0.07, build: 4, steps: 3, px: 6e6, stats: { built: 0, scaled: 0, straight: 0 } }, CARSPRS = new Map();   // (m: the
let CARSPRPX = 0, CARBUILT = 0;   // margin round the box — the shadow)
function carSpriteFrame() { CARBUILT = 0; }   // view_actors.js: a new picture (each half of the split screen one)
function stampCar(g, V, o, sc, dk, lit, brake) {
  if (!CARSPR.on) { drawCarBody(g, V, o, sc, dk, lit, brake); return; }
  const wreck = V.state === 'wreck', lamp = wreck ? 0 : (brake ? 2 : 0) + (lit && dk > 0 ? 1 : 0), step = Math.round(Math.log(sc) / CARSPR.q), B = o.g.B;
  const key = `${o.s}|${o.paint}|${V.state}|${lamp}|${o.taxi ? 1 : 0}|${B.bed || B.rails ? o.load : 0}|${wreck ? o.rust : 0}|${V.t.L}|${V.t.W}|${o.zk || 0}`;   // (the load only on
  let E = CARSPRS.get(key); if (E) { CARSPRS.delete(key); CARSPRS.set(key, E); } else { E = new Map(); CARSPRS.set(key, E); }   // a bed or rails, rust only a wreck's)
  let S = E.get(step);
  if (!S && CARBUILT < CARSPR.build) { const sq = Math.exp(step * CARSPR.q), m = CARSPR.m, w = Math.ceil((V.t.W + 2 * m) * sq) + 2, h = Math.ceil((V.t.L + 2 * m) * sq) + 2;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.translate(w / 2, h / 2);
    drawCarBody(x, V, o, sq, lamp & 1, !!(lamp & 1), !!(lamp & 2)); S = { c, w, h, sq }; E.set(step, S); CARSPRPX += w * h; CARBUILT++; CARSPR.stats.built++;
    if (E.size > CARSPR.steps) { let far = null; for (const k of E.keys()) if (far == null || Math.abs(k - step) > Math.abs(far - step)) far = k; const T = E.get(far);
      CARSPRPX -= T.w * T.h; E.delete(far); }   // (the step farthest from this one goes)
    while (CARSPRPX > CARSPR.px && CARSPRS.size > 1) { const [k0, E0] = CARSPRS.entries().next().value; for (const T of E0.values()) CARSPRPX -= T.w * T.h; CARSPRS.delete(k0); } }
  if (!S) { for (const [k, T] of E) if (!S || Math.abs(k - step) < Math.abs(Math.log(S.sq) / CARSPR.q - step)) S = T; if (S) CARSPR.stats.scaled++; }
  if (!S) { CARSPR.stats.straight++; drawCarBody(g, V, o, sc, dk, lit, brake); return; }
  const k = sc / S.sq; g.drawImage(S.c, -S.w / 2 * k, -S.h / 2 * k, S.w * k, S.h * k); }
// Z221 (Michał 5.12, the scene policja-boty: „Laweta podejrzanie wygląda, bo na »pace« ma jakby okno — myślałem, że wiezie samochód, ale tylko
// się rozłożyła i okno zostało”, OWN): a tow truck has no rear window (view_actors.js drew a car's dark glass across its platform); its empty
// platform is a plain steel bed — two side rails, cross ribs, and lowered its tail edge on the street. TOWBED.on = false: drawn as in v193.
const TOWBED = { on: true, rib: 'rgba(40,32,24,0.55)', rail: '#5f5444', tail: '#3e362c' };
function towBed(g, V, Wv, L, sc) {   // the car's own frame (rotated, its rear towards +y): the platform from y0 to y1
  const y0 = (V.ramp ? 0.05 : -0.02) * sc, y1 = y0 + (L * 0.62 + (V.ramp ? 0.25 : 0)) * sc, x0 = -Wv * 0.45 * sc, w = Wv * 0.9 * sc, lw = Math.max(1, 0.025 * sc);
  g.fillStyle = TOWBED.rail; g.fillRect(x0, y0, lw * 1.6, y1 - y0); g.fillRect(x0 + w - lw * 1.6, y0, lw * 1.6, y1 - y0);
  g.strokeStyle = TOWBED.rib; g.lineWidth = lw; g.beginPath(); for (let k = 1; k < 6; k++) { const y = y0 + (y1 - y0) * k / 6; g.moveTo(x0 + lw, y); g.lineTo(x0 + w - lw, y); } g.stroke();
  if (V.ramp) { g.fillStyle = TOWBED.tail; g.fillRect(x0, y1 - lw * 2, w, lw * 2); } }
