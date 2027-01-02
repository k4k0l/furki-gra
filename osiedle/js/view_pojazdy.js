// @furki rank=1905 view
// furki — M8 the new vehicles' drawing (zpoj, D660–D663; view only: reads W, never writes it). Each new row of pojazdy.js has `deco` — its RECIPE here:
//   POJDECO[deco] = { body: a body profile as view_cars.js CARBODY (len, wid, the right half's profile from the nose, the glass, the cabin's top, the
//   lamps…), farba: its paint, rys: painted parts [kind, …] in the body's own share coordinates (t 0 the nose … 1 the tail, h −1 … 1 across):
//   ['rect', t0, t1, h0, h1, colour], ['kolo', t, h, r (b), colour], ['linia', t0, h0, t1, h1, colour, width (b)], ['napis', t, text, colour, size (b)],
//   ['krzyz', t, h, r, colour] }. view_cars.js draws it as any ordinary car (carLook → decoLook; the sprite cache, the night's lamps, the brake lights,
//   a wreck's charred colours, the dents on its own outline); what moves is drawn each frame (pojOverlay): the motorbike's rider (M7's figure
//   from above in the pose 'siedzi', on the pegs, when ludzie.js is on the page, else the old blob from above), a TV van's camera crew with its lamp and REC, a food
//   truck's awning and steam while it sells, the flame of nitro (Z362) out of any car's exhaust; the bar NITRO under the speedometer; the
//   canisters by the kerbs. Z373: the struck zones bend the outline — strefyLook (an ordinary car's and a recipe's body: every part of it moved
//   towards the middle, never out of its old outline) and strefyBox (the old vehicles drawn by view_actors.js: their box), creases on top.
const POJV = { late: [], ages: 3, rec: 12, flame: 0.62, steam: 3, crease: 14 };   // (crease: px — a body narrower on screen gets none)
// Z427 (Michał 26.12 13:42: „zniszczenia postępują za daleko - po intensywnym obijaniu się zostaje "cieniutki" wrak z kołami wiszącymi w powietrzu
// obok”, D862): each zone stops at its own cap (strefy.js: the front and rear 0.34 of L, a side 0.4 of W), but nothing held the two opposite
// ones together — both sides hammered left 0.2 of the width, front and rear 0.32 of the length: a sliver. Drawn now with POJV.bryla — the body
// keeps at least 0.65 of its length and 0.72 of its width (opposite zones scaled down together when they would take more; one zone alone as
// before, up to its cap — the core's depths, the network's code and the traces untouched); the tyres follow the bent sides (strefyTyres).
POJV.bryla = [0.65, 0.72];
// Z480 (Michał 28.12 23:02: „Model zniszczeń auta jest dalej zbyt zachłanny i po wielu uderzeniach zostawia z auta tylko ogryzek z wystającymi
// kołami”, D1250, OWN): the core's depths reach their caps in a few blows (a side 0.4 of W after ~5 crashes) and the drawing showed them whole —
// held only by POJV.bryla, a car kept 0.65 × 0.72 of itself: a stub, its tyres (on the box's sides) beside it. Now the drawn depth saturates:
// eff = c·(1 − e^(−d/c)), c POJV.dent.f of L at the front and rear, .s of W at a side (a light dent as before, the deepest never past c), the
// dent local to where it was hit (weight 1 − POJV.dent.k·|offset|, at least .w; was 0.3 + 0.6 of the whole face); the rest of the damage shows
// as parts — creases (by the core's depth, as Z427), panels off by the zone's share of its core cap (WRAKV: the bumpers, the bonnet and boot
// lid, a door ajar then gone), cracked then broken glass, each panel thrown on the road when it comes off (wrakDrop); a wreck keeps its dents
// (full size, charred). The core's depths, the network's code and the traces untouched. ?wrak=0: as v271.
POJV.dent = { on: true, f: 0.075, s: 0.075, k: 0.85, w: 0.15 };
// D2793 (the drawing check of 31.12 on the village: the bent camper painted more than the straight one): a profiled or recipe body's struck face
// crumples — n teeth along it, each pushed in up to k more of the dent (never out, never past (1 + k + r) of it, so the map stays monotonic), the
// corner between two struck faces cut off (r of the smaller dent, over the outer w of the end); its creases in its own colours, clipped to it.
POJV.crumple = { n: 7, k: 0.25, r: 0.4, w: 0.35 };   // (D2828: k 0.5 → 0.25, r 0.6 → 0.4 — z480_wrak (1): the van hit 20 times kept 78.9 % of its outline)
try { const q = new URLSearchParams(location.search); if (q.get('wrak') === '0') POJV.dent.on = false; } catch (e) { POJV.dent.on = true; }   // (headless: on)
const WRAKV = { bonnet: 0.6, boot: 0.6, ajar: 0.6, door: 0.97, pekn: 0.2, smash: 0.8, bay: '#231d19', block: '#4a433d', hose: '#15110e', crack: 'rgba(232,240,246,0.8)',
  hole: '#0c0a09', seat: '#3a2f27' };
// (zpion's POJV.siodlo, the upright rider's lift over the seat, is gone with the upright figure — Z425: from above his pelvis is on the bike's middle)
Object.assign(MAT.car, { karawan: '#141416', tv: '#e9ecef', kebab: '#e8b52a', moto: '#b3262a' }); Object.assign(MAT.ped, { zalobnik: '#1c1c22' });
const POJDECO = {
  karawan: { farba: '#141416', body: { len: 1, wid: 0.94, ax: [0.18, 0.82], prof: [[0, 0.8], [0.02, 0.94], [0.06, 1], [0.97, 1], [1, 0.92]],
    ws: [0.24, 0.34, 0.86, 0.76], rw: [0.44, 0.97, 0.78, 0.78], side: [[0.25, 0.42, 0.8, 0.92]], roof: [0.34, 0.44, 0.76, 0.76], head: ['r', 0.008, 0.035, 0.5, 0.86],
    tail: ['r', 0.975, 0.995, 0.55, 0.9], bump: ['#9a9a9e', 0.02], mirror: 0.25, grille: true, gaps: [[0.05, -0.4, 0.22, -0.4], [0.05, 0.4, 0.22, 0.4]] },
    rys: [['rect', 0.5, 0.93, -0.42, 0.42, '#6a4a2c'], ['rect', 0.52, 0.91, -0.34, 0.34, '#87603a'], ['kolo', 0.6, -0.18, 0.04, '#f2efe6'], ['kolo', 0.64, 0.12, 0.035, '#c2263a'],
      ['kolo', 0.7, -0.05, 0.03, '#f2efe6'], ['linia', 0.46, -0.72, 0.96, -0.72, '#5d5f66', 0.02], ['linia', 0.46, 0.72, 0.96, 0.72, '#5d5f66', 0.02],
      ['krzyz', 0.82, 0, 0.06, '#c9b37a']] },   // (the coffin under the long glass, flowers on it, the curtains' rails, a small cross)
  tv: { farba: '#e9ecef', body: { len: 1, wid: 1, ax: [0.2, 0.82], prof: [[0, 0.92], [0.015, 1], [0.99, 1], [1, 0.96]], ws: [0.03, 0.15, 0.9, 0.84],
    side: [[0.05, 0.17, 0.8, 0.94]], roof: [0.15, 0.99, 0.92, 0.92], head: ['r', 0.004, 0.026, 0.6, 0.86], tail: ['r', 0.985, 0.997, 0.7, 0.9], bump: ['#1d1b19', 0.02],
    mirror: 0.06, big: true, gaps: [[0.9, 0, 1, 0]] },
    rys: [['rect', 0.18, 0.97, -0.9, -0.62, '#1f5fbf'], ['rect', 0.18, 0.97, 0.62, 0.9, '#1f5fbf'], ['kolo', 0.55, 0, 0.17, '#d8dde2'], ['kolo', 0.55, 0, 0.12, '#aab2ba'],
      ['linia', 0.55, 0, 0.42, 0, '#5d6670', 0.02], ['rect', 0.78, 0.92, -0.35, 0.35, '#3a4048'], ['napis', 0.3, 'TV', '#c8102e', 0.13]] },   // (the dish, its feed, the mast's box)
  kebab: { farba: '#e8b52a', body: { len: 1, wid: 1, ax: [0.2, 0.8], prof: [[0, 0.9], [0.02, 1], [0.99, 1], [1, 0.95]], ws: [0.03, 0.14, 0.9, 0.84], side: [],
    roof: [0.14, 0.99, 0.94, 0.94], head: ['o', 0.03, 0.6], tail: ['r', 0.985, 0.997, 0.7, 0.9], bump: ['#1d1b19', 0.02], mirror: 0.06, big: true, gaps: [[0.3, -0.94, 0.3, 0.94]] },
    rys: [['rect', 0.2, 0.96, 0.66, 0.94, '#c8321e'], ['rect', 0.2, 0.96, -0.94, -0.66, '#c8321e'], ['napis', 0.52, 'KEBAB', '#7a1a10', 0.12], ['kolo', 0.82, -0.3, 0.06, '#8a8f96'],
      ['kolo', 0.82, 0.3, 0.06, '#8a8f96'], ['rect', 0.2, 0.96, 0.94, 1, '#7a1a10']] },   // (red stripes, the sign on the roof, two vents, the rolled awning)
  moto: { farba: '#b3262a', body: { len: 0.72, wid: 1, ax: [0.1, 0.9], prof: [[0, 0.3], [0.1, 0.42], [0.25, 0.82], [0.5, 0.9], [0.72, 0.62], [0.9, 0.42], [1, 0.3]],
    ws: [0.08, 0.16, 0.7, 0.6], side: [], roof: [0.5, 0.86, 0.5, 0.42], head: ['o', 0.03, 0], tail: ['o', 0.98, 0], bump: null, mirror: 0.2 },
    rys: [['rect', -0.2, 0.06, -0.2, 0.2, '#15110e'], ['rect', 0.94, 1.22, -0.24, 0.24, '#15110e'], ['linia', 0.2, -1.5, 0.2, 1.5, '#2a2622', 0.035],
      ['rect', 0.3, 0.5, -0.4, 0.4, '#e8e2d4']] } };   // (the tyres past the body's ends, the handlebar, the tank's stripe)
for (const [k, D] of Object.entries(POJDECO)) CARBODY['poj_' + k] = { ...D.body, deco: k };
function decoLook(V) {   // view_cars.js carLook for a row with a recipe: { s, k, paint, g, deco } — its paint from the recipe (a respray V.paint over it)
  const D = POJDECO[V.t.deco]; if (!D) return null; const s = 'poj_' + V.t.deco, c = V.lookCode, pi = c != null ? (c >> 3) & 31 : -1;   // (a guest: the host's code —
  const resp = pi >= CARPI.resp ? POLICE.paints[pi - CARPI.resp] : null, paint = (typeof V.paint === 'string' && V.paint) || resp || D.farba;   // its respray, view_cars.js carCode)
  return { s, k: 0, taxi: false, load: 0, rust: 0, pi: 0, base: D.farba, paint, deco: V.t.deco, g: carGeo(s, V.t.L, V.t.W) }; }
function decoBody(g, V, o, sc, wreck) {   // view_cars.js drawCarBody's end (into the sprite): the recipe's painted parts on the body (bent with it, Z373)
  const G = o.g, B = G.B, D = POJDECO[B.deco]; if (!D) return; const hw = G.W / 2 * B.wid, off = (1 - B.len) / 2, L = G.L, m = o.zk && V.strefy ? strefyMap(V.strefy, L, G.W) : null;
  const P = (t, h) => { const x = h * hw, y = (-0.5 + off + t * B.len) * L, q = m ? m(x, y) : [x, y]; return [q[0] * sc, q[1] * sc]; };
  if (m) { g.save(); g.beginPath(); carPath(g, G.out, sc); g.clip(); }   // D2793: a bent body's parts inside its bent outline (a band, a deck never over the dent)
  for (const r of D.rys) { const c = wreck ? '#2a2420' : r[r[0] === 'rect' ? 5 : r[0] === 'linia' ? 5 : r[0] === 'napis' ? 3 : 4]; g.fillStyle = c; g.strokeStyle = c;
    if (r[0] === 'rect') { const [x0, y0] = P(r[1], r[3]), [x1, y1] = P(r[2], r[4]); g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); }
    else if (r[0] === 'kolo') { const [x, y] = P(r[1], r[2]); g.beginPath(); g.arc(x, y, r[3] * sc, 0, Math.PI * 2); g.fill(); }
    else if (r[0] === 'linia') { const [x0, y0] = P(r[1], r[2]), [x1, y1] = P(r[3], r[4]); g.lineWidth = Math.max(1, r[6] * sc); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    else if (r[0] === 'krzyz') { const [x, y] = P(r[1], r[2]), s = r[3] * sc; g.fillRect(x - s * 0.15, y - s, s * 0.3, s * 2); g.fillRect(x - s * 0.6, y - s * 0.45, s * 1.2, s * 0.3); }
    else if (r[0] === 'napis' && !wreck && sc > 24) { const [x, y] = P(r[1], 0); g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.font = `800 ${Math.max(6, r[4] * sc)}px Inter, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r[2], 0, 0); g.restore(); } }
  if (m) g.restore(); }
// ---- Z373: the bent outline
function strefyMap(Z, L, Wd, half) {   // → (x, y) ↦ the point pushed in by the zones (x across to the right, y along, the nose at −L/2: view_actors.js's frame);
  // (half: the body's half width at a given y — a profiled body; a point moved back where it narrows stays inside; none: a box)
  const hl = L / 2, hw = Wd / 2, d = strefyEff(Z.d, L, Wd), c = Z.c, D = POJV.dent, dw = (u) => (D.on ? Math.max(D.w, 1 - D.k * u) : Math.max(0.3, 1 - 0.6 * u));   // (Z480)
  const K = half && D.on ? POJV.crumple : null, saw = (u) => { if (!K) return 1; const f = ((u + 1) / 2 * K.n) % 1; return 1 + K.k * (1 - Math.abs(2 * f - 1)); };   // D2793: the
  // struck face of a profiled body crumpled — teeth along it pushed further in (never out), the ground showing between them
  const cut = (i, x) => { const j = x > 0 ? 2 : 3, u = Math.min(1, Math.abs(x / hw)); return K && d[i] > 0 && d[j] > 0 ? K.r * Math.min(d[i], d[j]) * Math.max(0, (u - 1 + K.w) / K.w) : 0; };
  // (the corner between two struck faces cut off — an end's points by the struck side pushed further back)
  return (x, y) => { let X = x, Y = y; const k0 = cut(0, x), k1 = cut(1, x);
    if (d[0] > 0) { const R = Math.min(L, Math.max(2.2 * d[0], 0.3 * L)), t = (Y + hl) / R; if (t < 1) Y += (d[0] * dw(Math.min(1, Math.abs(X / hw - c[0]))) * saw(X / hw) + k0) * (1 - t); }
    if (d[1] > 0) { const R = Math.min(L, Math.max(2.2 * d[1], 0.3 * L)), t = (hl - Y) / R; if (t < 1) Y -= (d[1] * dw(Math.min(1, Math.abs(X / hw - c[1]))) * saw(X / hw) + k1) * (1 - t); }
    if (d[2] > 0) { const R = Math.min(Wd, Math.max(2.2 * d[2], 0.35 * Wd)), t = (hw - X) / R; if (t < 1) X -= d[2] * dw(Math.min(1, Math.abs(-Y / hl - c[2]))) * saw(Y / hl) * (1 - t); }
    if (d[3] > 0) { const R = Math.min(Wd, Math.max(2.2 * d[3], 0.35 * Wd)), t = (X + hw) / R; if (t < 1) X += d[3] * dw(Math.min(1, Math.abs(-Y / hl - c[3]))) * saw(Y / hl) * (1 - t); }
    if (half) { const lim = half(Y); if (Math.abs(X) > lim) X = Math.sign(X) * lim; } return [X, Y]; }; }   // (R ≤ the body: the far side never moves; monotonic)
function strefyEff(d0, L, Wd) {   // Z427: the zones' depths drawn — opposite ones scaled down together to keep POJV.bryla of the body
  const D = POJV.dent, e = (x, c) => (D.on && x > 0 ? c * (1 - Math.exp(-x / c)) : x), d = D.on ? [e(d0[0], D.f * L), e(d0[1], D.f * L), e(d0[2], D.s * Wd), e(d0[3], D.s * Wd)] : d0;   // (Z480)
  const fl = (1 - POJV.bryla[0]) * L, fw = (1 - POJV.bryla[1]) * Wd, kl = d[0] + d[1] > fl ? fl / (d[0] + d[1]) : 1, kw = d[2] + d[3] > fw ? fw / (d[2] + d[3]) : 1;
  return kl === 1 && kw === 1 ? d : [d[0] * kl, d[1] * kl, d[2] * kw, d[3] * kw]; }
function strefyTyres(V, L, Wd, ys) {   // Z427: the tyres' outer points per axle [[left], [right]] (the car's frame) moved with its bent sides — under
  // the body, never beside it; ONE source for both sets (view_susp.js on the springs, view_cars.js the sprite's peeking out of a narrower body); the box's
  // map, not the profile's (a profile's clamp put a narrow body's tyres on its edge, under it — the skeptic, 26.12)
  const bent = V.strefy && V.strefy.n && typeof STREFY === 'object' && STREFY.on && (V.state !== 'wreck' || POJV.dent.on), m = bent ? strefyMap(V.strefy, L, Wd) : null, hw = Wd / 2;
  return ys.map((y) => (m ? [m(-hw, y), m(hw, y)] : [[-hw, y], [hw, y]])); }
const STREFYG = new Map();   // (a bent body's parts, by its body, box and zones' code — at most 300 kept)
function strefyGeo(G, V, code) {
  const id = `${G.s}|${G.L}|${G.W}|${code}`; let H = STREFYG.get(id); if (H) return H; const B = G.B, off = (1 - B.len) / 2, hw = G.W / 2 * B.wid;
  const half = (y) => { const t = clamp((y / G.L + 0.5 - off) / B.len, 0, 1), P = B.prof; let k = 1; while (k < P.length - 1 && P[k][0] < t) k++;   // (the profile's width at y)
    const [t0, h0] = P[k - 1], [t1, h1] = P[k]; return hw * (t1 > t0 ? h0 + (h1 - h0) * clamp((t - t0) / (t1 - t0), 0, 1) : h1); };
  const m = strefyMap(V.strefy, G.L, G.W, half), pt = (p) => m(p[0], p[1]), poly = (q) => q.map(pt);
  const lamp = (q) => (q[0] === 'o' ? ['o', ...m(q[1], q[2])] : ['r', pt(q[1]), pt(q[2])]), ys = (y) => m(0, y)[1];
  const fine = (q, e) => q.flatMap((a, i) => { const b = q[(i + 1) % q.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / e));   // D2793: the outline
    return Array.from({ length: n }, (_, k) => { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], r = pt(p);   // in short steps — the crumpled
      return k === 0 || Math.hypot(r[0] - p[0], r[1] - p[1]) > 1e-9 ? r : null; }).filter(Boolean); });   // teeth show on it (a step the zones leave where it was: only
  // the body's own corners — the points in between stay on its straight edge)
  H = { ...G, out: POJV.dent.on ? fine(G.out, Math.min(G.L, G.W) / (2 * POJV.crumple.n)) : poly(G.out), glass: G.glass.map(poly), roof: poly(G.roof), bonnet: poly(G.bonnet), head: G.head.map(lamp), tail: G.tail.map(lamp),
    tyreXY: strefyTyres(V, G.L, G.W, G.tyre),   // (Z427: the tyres with the sides — view_cars.js, view_susp.js)
    gaps: G.gaps.map(([a, b]) => [pt(a), pt(b)]), blink: G.blink.map(pt), blood: G.blood.map(pt), ws: ys(G.ws), nose: ys(G.nose), bar: ys(G.bar), sign: ys(G.sign),
    len: ys(G.nose + G.len) - ys(G.nose), mirror: V.strefy.d.some((d) => d > 0.04) ? NaN : ys(G.mirror),   // (the stripes nose to tail of the shorter body; a hard blow
    // breaks the mirrors off — NaN: view_cars.js draws none)
    bump: V.strefy.d[0] > 0.03 || V.strefy.d[1] > 0.03 ? G.bump.filter((b, i) => !(V.strefy.d[i] > 0.03)) : G.bump,
    bed: G.bed && [ys(G.bed[0]), ys(G.bed[1]), G.bed[2]], rails: G.rails && [ys(G.rails[0]), ys(G.rails[1]), G.rails[2]], spoiler: G.spoiler && [ys(G.spoiler[0]),
      ys(G.spoiler[1]), G.spoiler[2]] };
  if (POJV.dent.on) H.tyreXY = H.tyreXY.map((A, k) => A.map(([x, y], j) => { const s = j ? 1 : -1, e = wrakSide(H.out, y, s), keep = Math.max(0, G.W / 2 - half(G.tyre[k]) - SUSPV.peek);   // Z480: a
    return Number.isFinite(e) && s * x > s * e + keep ? [e + s * keep, y] : [x, y]; }));   // tyre never stands out of the bent body more than out of the new one (a nose pushed
  // back brings its narrower front over the axle; the springs add SUSPV.peek to the point — view_susp.js)
  H.half = half;   // (Z480: the profile's half width — strefyCreases)
  H.pm = (t, h) => m(h * hw, (-0.5 + off + t * B.len) * G.L);   // Z480: a point of the body (its shares: t along, h across) where the bent body has it (wrakPanele)
  STREFYG.set(id, H); if (STREFYG.size > 300) STREFYG.delete(STREFYG.keys().next().value); return H; }
function strefyLook(V, o) {   // view_cars.js carLook's end: the look with its bent body (zk: the zones' code — the sprite's key), or o itself
  if (!o || !V.strefy || !V.strefy.n || typeof STREFY !== 'object' || !STREFY.on || (V.state === 'wreck' && !POJV.dent.on)) return o;   // (Z480: a wreck dented too)
  const code = strefyCode(V); if (!code) return o;
  return { ...o, g: strefyGeo(o.g, V, code), zk: code }; }
function strefyBox(g, V, Wv, L, sc) {   // view_actors.js: an old vehicle's body (its box) bent by its zones — instead of the rectangle
  const m = strefyMap(V.strefy, L, Wv), n = 8, hl = L / 2, hw = Wv / 2, pts = [];
  for (let k = 0; k < n; k++) pts.push(m(-hw + Wv * k / n, -hl)); for (let k = 0; k < n; k++) pts.push(m(hw, -hl + L * k / n));
  for (let k = 0; k < n; k++) pts.push(m(hw - Wv * k / n, hl)); for (let k = 0; k < n; k++) pts.push(m(-hw, hl - L * k / n));
  g.beginPath(); carPath(g, pts, sc); g.fill(); }
// ---- Z480 (D1250): the parts that are gone — drawn into the sprite (its key carries the zones' code), thrown on the road when they go
function wrakSide(P, y, s) {   // a polygon's outer x at y on side s (−1 left, 1 right), NaN where it has none
  let m = NaN; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length];
    if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (!(s * x <= s * m)) m = x; } } return m; }
const wrakQ = (V, i) => V.strefy.d[i] / strefyCap(V, i);   // (a zone's core depth, a share of its cap)
function wrakMask(V) {   // the panels off: 1, 2 the front, rear bumper (strefyGeo: past 0.03 b), 4 the bonnet, 8 the boot lid, 16, 32 the right, left door
  const Z = V.strefy; if (!Z || !Z.n) return 0; const X = WRAKV;
  return (Z.d[0] > 0.03 ? 1 : 0) | (Z.d[1] > 0.03 ? 2 : 0) | (wrakQ(V, 0) >= X.bonnet ? 4 : 0) | (wrakQ(V, 1) >= X.boot ? 8 : 0) | (wrakQ(V, 2) >= X.door ? 16 : 0)
    | (wrakQ(V, 3) >= X.door ? 32 : 0); }
function wrakPanele(g, V, o, sc, wreck) {   // view_cars.js drawCarBody, over the glass: the engine bay, the open boot, a door ajar or gone, cracked and broken glass
  const G = o.g, B = G.B, Z = V.strefy, X = WRAKV; if (!POJV.dent.on || !G.pm || !Z || !Z.n) return; const q = [0, 1, 2, 3].map((i) => wrakQ(V, i)), P = G.pm;
  const poly = (pts) => { g.beginPath(); carPath(g, pts.map(([t, h]) => P(t, h)), sc); g.fill(); };
  if (q[0] >= X.bonnet && B.ws[0] > 0.12) { const t1 = B.ws[0] - 0.015; g.fillStyle = X.bay; poly([[0.04, 0.8], [0.04, -0.8], [t1, -0.82], [t1, 0.82]]);   // the bonnet off
    g.fillStyle = X.block; poly([[0.08, 0.4], [0.08, -0.4], [t1 - 0.04, -0.4], [t1 - 0.04, 0.4]]); g.fillStyle = X.hose; poly([[0.06, 0.62], [0.06, 0.5], [t1 - 0.02, 0.5], [t1 - 0.02, 0.62]]); }
  if (q[1] >= X.boot && B.rw && B.rw[1] < 0.9 && !B.bed) { g.fillStyle = X.bay; poly([[B.rw[1] + 0.015, 0.8], [B.rw[1] + 0.015, -0.8], [0.965, -0.78], [0.965, 0.78]]); }   // the boot lid
  if (B.side && B.side.length) { const [t0, t1] = B.side[0], a = Math.max(B.ws[0], t0 - 0.03), b = Math.min(t1, a + 0.3);   // the front door: its opening
    for (const [i, s] of [[2, 1], [3, -1]]) { if (q[i] >= X.door) { g.fillStyle = X.hole; poly([[a, s * 0.76], [a, s * 1.02], [b, s * 1.02], [b, s * 0.76]]);   // gone: the hole
      g.fillStyle = X.seat; poly([[a + 0.05, s * 0.3], [a + 0.05, s * 0.72], [b - 0.05, s * 0.72], [b - 0.05, s * 0.3]]); }   // (the seat inside)
    else if (q[i] >= X.ajar) { g.fillStyle = X.hole; poly([[b - 0.035, s * 0.8], [b - 0.035, s * 1.02], [b, s * 1.02], [b, s * 0.8]]); } } }   // ajar: the gap at its back edge
  if (wreck) return; const zs = [0].concat(B.rw ? [1] : [], ...B.side.map(() => [2, 3]));   // (the glass: windscreen, rear, the side strips right and left; a wreck's: holes)
  g.strokeStyle = X.crack; g.lineWidth = Math.max(1, 0.008 * sc);
  G.glass.forEach((pts, k) => { const u = q[zs[k]]; if (!(u >= X.pekn) || pts.length < 3) return; let cx = 0, cy = 0; for (const p of pts) { cx += p[0] / pts.length; cy += p[1] / pts.length; }
    if (u >= X.smash) { g.fillStyle = X.hole; g.beginPath(); carPath(g, pts, sc); g.fill(); }   // broken: a hole, shards left in its frame
    g.beginPath(); pts.forEach(([x, y], j) => { const [nx, ny] = pts[(j + 1) % pts.length], mx = (x + nx) / 2, my = (y + ny) / 2;
      if (u >= X.smash) { g.moveTo(x * sc, y * sc); g.lineTo((x + (cx - x) * 0.3) * sc, (y + (cy - y) * 0.3) * sc); g.moveTo(mx * sc, my * sc);
        g.lineTo((mx + (cx - mx) * 0.2) * sc, (my + (cy - my) * 0.2) * sc); }
      else { const f = 0.55 + 0.15 * ((j * 7 + k) % 3); g.moveTo(cx * sc, cy * sc); g.lineTo((cx + (x - cx) * f) * sc, (cy + (y - cy) * f) * sc); g.moveTo(cx * sc, cy * sc);
        g.lineTo((cx + (mx - cx) * 0.9) * sc, (cy + (my - cy) * 0.9) * sc); } }); g.stroke(); }); }
function wrakDrop(W, V, r, t0) {   // view_debris.js debStep, a car of this view on a new step: a panel that has just come off flies onto the road in the car's paint
  const o = POJV.dent.on && V.state !== 'wreck' && V.strefy && V.strefy.n && typeof carLook === 'function' ? carLook(V) : null, m = o ? wrakMask(V) : 0, was = r.pan; r.pan = m;
  if (was != null && m & ~was) { r.panNew = (r.panNew || 0) | (m & ~was); r.panC = W.cycle; return; }   // (first seen dented: nothing — host and guest alike, the zones in the frame)
  if (!r.panNew || !(W.cycle > r.panC) || !o || !DEBRIS.on) { if (!o) r.panNew = 0; return; } const nb = r.panNew; r.panNew = 0;   // (thrown a step later, as debHit: its motion after)
  // out sideways along the struck face from its corner, as the bits of a blow (view_debris.js) — never back over its own car, never into the wall it hit
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], rt = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2, hw = V.t.W / 2, bc = o.g.B.bump ? o.g.B.bump[0] : r.paint;
  const zb = V.lay && typeof levelOf === 'function' ? Math.max(0, levelOf(V.st.x, V.st.y, V.lay)) : 0;
  for (let b = 0; b < 6; b++) { if (!(nb & (1 << b)) || DEBRIS.spent >= DEBRIS.burst) continue; const z = [0, 1, 0, 1, 2, 3][b], c = V.strefy.c[z] < 0 ? -1 : 1;
    const lf = z < 2 ? (z === 0 ? hl : -hl) * 0.92 : c * hl * 0.7, lr = z < 2 ? c * (hw + 0.06) : (z === 2 ? hw + 0.06 : -hw - 0.06), sf = z < 2 ? 0 : c, sr = z < 2 ? c : 0;   // (c: where
    // along the face it went in — a front's across it, a side's along it, 1 towards the nose)
    debSeed(V.st.x, V.st.y, W.cycle, 21 + b); const v = 0.02 + 0.02 * debR(), x = V.st.x + f[0] * lf + rt[0] * lr, y = V.st.y + f[1] * lf + rt[1] * lr;
    debAdd('panel', b < 2 ? bc : r.paint, r.rim, x, y, zb, (f[0] * sf + rt[0] * sr) * v + r.vx, (f[1] * sf + rt[1] * sr) * v + r.vy, 0.025 + 0.025 * debR(), (debR() - 0.5) * 0.5, t0, V); } }
function strefyCreases(g, V, sc, look) {   // over the body: the crumpled metal along each bent zone — a dent's shade, dark creases and a bright scrape
  // Z427 (D862, the skeptic of 26.12: with the body's outline held to POJV.bryla a car hit 40 times read as a short clean car): the creases follow
  // the core's depth, not the outline's — the harder hit, the more folds (1 + one per 0.06 b, at most 4) spread deeper into the body and the more
  // jagged (an uneven zigzag), with a shaded band along the bent edge: the metal crumples where the body no longer shrinks
  // Z480: an ordinary body's creases on its own outline (they were on the box's: past a maluch's nose)
  const Z = V.strefy, L = V.t.L, Wd = V.t.W, G = POJV.dent.on && look && look.g && look.g.half ? look.g : null, m = strefyMap(Z, L, Wd, G && G.half);
  const hl = G ? G.B.len * L / 2 : L / 2, hw = G ? G.bw : Wd / 2; if (Wd * sc < POJV.crease) return; g.lineWidth = Math.max(1, 0.012 * sc);
    // (too small on screen: none)
  const pc = G && /^#[0-9a-f]{6}$/i.test(look.paint || '') ? parseInt(look.paint.slice(1), 16) : -1, own = (k, a) => {   // D2793: a profiled body's creases in its own paint
    const r = [pc >> 16, (pc >> 8) & 255, pc & 255].map((v) => Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))); return `rgba(${r.join(',')},${a})`; };
  if (G) { g.save(); g.beginPath(); carPath(g, G.out, sc); g.clip(); }   // (D2793: clipped to the bent body — never over the ground its crumpled edge shows)
  const jag = (k, i) => { const v = Math.sin(k * 12.9898 + i * 78.233) * 43758.5453; return 0.55 + 0.9 * (v - Math.floor(v)); };
  for (let i = 0; i < 4; i++) { const d = Z.d[i]; if (!(d > 0.012)) continue; const a = 0.01 + 0.022 * Math.min(1, d / 0.25), deep = Math.min(0.16, 0.03 + d * 0.5);
    const line = (inset, f) => { const P = []; for (let k = 0; k <= 8; k++) { const s = -1 + 2 * k / 8, j = (k % 2 ? 1 : -1) * a * jag(k + f * 3, i) * (k === 0 || k === 8 ? 0.3 : 1);
      P.push(i === 0 ? m(s * hw * 0.9, -hl + inset + j) : i === 1 ? m(s * hw * 0.9, hl - inset - j) : i === 2 ? m(hw - inset - j, s * hl * 0.9) : m(-hw + inset + j, s * hl * 0.9)); }
      return P; };
    const edge = line(0.005, 0), band = line(deep * 0.7, 9); g.fillStyle = pc >= 0 ? own(0.55, 0.3) : 'rgba(14,10,6,0.18)'; g.beginPath(); g.moveTo(edge[0][0] * sc, edge[0][1] * sc);
    for (const p of edge.slice(1).concat(band.reverse())) g.lineTo(p[0] * sc, p[1] * sc); g.closePath(); g.fill();   // (the dent's shade)
    const n = 1 + Math.min(3, Math.floor(d / 0.06)), folds = [[0.02, pc >= 0 ? own(0.45, 0.9) : 'rgba(18,12,8,0.62)', 0]];
    for (let f = 1; f <= n; f++) folds.push([0.02 + deep * f / n, pc >= 0 ? own(0.5 + 0.05 * f, 0.8) : `rgba(18,12,8,${(0.5 - 0.06 * f).toFixed(2)})`, f]);
    folds.push([0.045, pc >= 0 ? own(1.45, 0.6) : 'rgba(255,236,200,0.38)', 7]);
    for (const [ins, col, f] of folds) { const P = line(ins, f); g.strokeStyle = col;
      g.beginPath(); g.moveTo(P[0][0] * sc, P[0][1] * sc); for (const p of P.slice(1)) g.lineTo(p[0] * sc, p[1] * sc); g.stroke(); } }
  if (G) g.restore(); }
const strefyInBody = (look) => !!(POJV.dent.on && look && look.g && look.g.half);   // D2793: a profiled body's creases go into its sprite (view_cars.js drawCarBody,
// under its recipe's parts), the old vehicles' stay over them (pojOverlay)
// ---- each frame, over the body (view_actors.js, in the vehicle's frame: x across, y along, the nose at −L/2)
function pojOverlay(g, V, look, sc, R, x, y, hd) {
  const L = V.t.L, Wv = V.t.W, cyc = W.cycle || 0, live = V.state !== 'wreck';
  if (V.strefy && V.strefy.n && live && typeof STREFY === 'object' && STREFY.on && !strefyInBody(look)) strefyCreases(g, V, sc, look);
  if (V.t.moto) pojMoto(g, V, sc, x, y, hd);
  const busy = live && V.pojPraca != null && cyc - V.pojPraca < POJV.ages;
  if (busy && V.t.tv) pojTvCrew(g, V, sc, cyc); if (busy && V.t.kebab) pojAwning(g, V, sc, cyc);
  if (V.nitro && V.nitro.t > 0 && live) pojFlame(g, V, sc, cyc); }
function pojMoto(g, V, sc, x, y, hd) {   // a bike lying on its side (a skid of scraped paint), or its rider
  const L = V.t.L, who = typeof pojMotoRider === 'function' ? pojMotoRider(W, V) : null;
  if (V.lezy) { g.strokeStyle = 'rgba(230,220,200,0.5)'; g.lineWidth = Math.max(1, 0.015 * sc); g.beginPath(); g.moveTo((V.lezyH || 1) * 0.1 * sc, -L / 2 * sc);
    g.lineTo((V.lezyH || 1) * 0.12 * sc, L / 2 * sc); g.stroke(); return; }
  if (!who) return; const col = who === 'gracz' ? '#ffd08a' : MAT.ped[['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][(V.uid || 0) % 6]];
  if (typeof ludFig === 'function' && typeof ludLod === 'function' && ludLod()) { POJV.late.push([x, y, hd, col]); return; }   // (M7's figure — the layer after the actors)
  g.fillStyle = col; g.beginPath(); g.ellipse(0, 0.04 * sc, 0.1 * sc, 0.075 * sc, 0, 0, Math.PI * 2); g.fill();   // (the old figure: shoulders, arms to the bars, a helmet)
  g.strokeStyle = col; g.lineWidth = Math.max(1.5, 0.035 * sc); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 0.07 * sc, 0.02 * sc); g.lineTo(s * 0.12 * sc, -0.11 * sc); } g.stroke();
  g.fillStyle = '#1c1c20'; g.beginPath(); g.arc(0, -0.03 * sc, 0.055 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(200,220,255,0.55)';
  g.fillRect(-0.03 * sc, -0.075 * sc, 0.06 * sc, 0.02 * sc); }
function pojTvCrew(g, V, sc, cyc) {   // the TV van at work: the mast up, by its kerb side the cameraman (the camera, its lamp's cone) and the reporter with a microphone
  const L = V.t.L, Wv = V.t.W, sx = Wv / 2 + 0.22; g.strokeStyle = '#5d6670'; g.lineWidth = Math.max(1, 0.025 * sc); g.beginPath(); g.moveTo(0, 0.3 * L * sc);
  g.lineTo(0.35 * sc, 0.12 * L * sc); g.stroke(); g.fillStyle = '#d8dde2'; g.beginPath(); g.arc(0.35 * sc, 0.12 * L * sc, 0.08 * sc, 0, Math.PI * 2); g.fill();
  const gr = g.createLinearGradient(sx * sc, 0, (sx + 1.6) * sc, 0); gr.addColorStop(0, 'rgba(255,246,210,0.5)'); gr.addColorStop(1, 'rgba(255,246,210,0)'); g.fillStyle = gr;
  g.beginPath(); g.moveTo((sx + 0.05) * sc, -0.02 * sc); g.lineTo((sx + 1.6) * sc, -0.55 * sc); g.lineTo((sx + 1.6) * sc, 0.5 * sc); g.closePath(); g.fill();   // (the lamp's cone)
  for (const [dy, col] of [[0, '#33d0e6'], [0.3, '#ff5f9e']]) { g.fillStyle = col; g.beginPath(); g.ellipse(sx * sc, dy * sc, 0.075 * sc, 0.1 * sc, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = MAT.inkDark; g.beginPath(); g.arc((sx + 0.02) * sc, dy * sc, 0.042 * sc, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#2a2a30'; g.fillRect((sx + 0.03) * sc, -0.09 * sc, 0.13 * sc, 0.07 * sc); g.fillStyle = '#3a3a40'; g.fillRect((sx + 0.06) * sc, 0.3 * sc, 0.08 * sc, 0.02 * sc);
  if (Math.floor(cyc / POJV.rec) % 2 === 0) { g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc((sx + 0.05) * sc, -0.11 * sc, Math.max(1.5, 0.022 * sc), 0, Math.PI * 2); g.fill(); } }
function pojAwning(g, V, sc, cyc) {   // the food truck selling: its awning out over the kerb (stripes), the hatch lit, steam from the vents
  const L = V.t.L, Wv = V.t.W, x0 = Wv / 2; g.fillStyle = 'rgba(255,214,140,0.8)'; g.fillRect((x0 - 0.04) * sc, -0.25 * L * sc, 0.05 * sc, 0.5 * L * sc);
  for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#f2efe6' : '#c8321e'; g.fillRect(x0 * sc, (-0.3 + k * 0.1) * L * sc, 0.32 * sc, 0.1 * L * sc); }
  g.fillStyle = 'rgba(235,235,240,0.35)'; for (let k = 0; k < POJV.steam; k++) { const a = ((cyc * 0.03 + k / POJV.steam) % 1), s = (0.05 + a * 0.14) * sc;
    g.beginPath(); g.arc((-0.12 + 0.12 * k) * sc + a * 0.1 * sc, (0.3 * L - a * 0.4) * sc, s, 0, Math.PI * 2); g.fill(); } }
function pojFlame(g, V, sc, cyc) {   // Z362: nitro — two tongues of flame out of the exhaust (blue core, orange edge), flickering with the step
  const L = V.t.L, Wv = V.t.W, f = 0.75 + 0.25 * Math.sin(cyc * 2.3), len = POJV.flame * f * (V.t.moto ? 0.7 : 1), xs = V.t.moto ? [0] : [-Wv * 0.25, Wv * 0.25];
  const glow = g.createRadialGradient(0, (L / 2 + len * 0.4) * sc, 0, 0, (L / 2 + len * 0.4) * sc, len * sc); glow.addColorStop(0, 'rgba(255,170,80,0.45)');
  glow.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = glow; g.beginPath(); g.arc(0, (L / 2 + len * 0.4) * sc, len * sc, 0, Math.PI * 2); g.fill();   // (its glow on the road)
  for (const bx of xs) for (const [w, l, col] of [[0.11, 1, 'rgba(255,140,40,0.9)'], [0.065, 0.75, 'rgba(120,170,255,0.95)'], [0.03, 0.45, 'rgba(240,248,255,0.95)']]) {
    const k = 0.85 + 0.15 * Math.sin(cyc * 3.1 + bx * 40); g.fillStyle = col; g.beginPath(); g.moveTo((bx - w) * sc, L / 2 * sc);
    g.quadraticCurveTo(bx * sc, (L / 2 + len * l * k * 1.3) * sc, (bx + w) * sc, L / 2 * sc); g.closePath(); g.fill(); } }   // (a tongue out of each exhaust)
// ---- the layers: the canisters on the ground, the riders over the bikes; the HUD's bar; the legend's line
function drawNitroCans(R) { const { X, Y, sc, vx0, vx1, vy0, vy1 } = R;
  for (const q of W.nitroCans || []) { if (q.st !== 'ok' || q.x < vx0 - 1 || q.x > vx1 + 1 || q.y < vy0 - 1 || q.y > vy1 + 1) continue; const x = X(q.x), y = Y(q.y), s = 0.13 * sc;
    g.fillStyle = 'rgba(80,160,255,0.22)'; g.beginPath(); g.arc(x, y, s * 2.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8211b'; g.fillRect(x - s * 0.7, y - s, s * 1.4, s * 2);
    g.fillStyle = '#e8e2d4'; g.fillRect(x - s * 0.25, y - s * 1.3, s * 0.5, s * 0.3);
    if (sc > 30) { g.fillStyle = '#ffffff'; g.font = `800 ${Math.round(s * 1.2)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', x, y + s * 0.1); } } }
function layer_1966_nitroCans(R) { if (typeof NITRO === 'object' && NITRO.on && W.nitroCans) drawNitroCans(R); }   // Z362: the canisters of nitro by the kerbs
function layer_2004_pojRiders(R) { const L = POJV.late; POJV.late = []; for (const [x, y, hd, col] of L) ludFig(g, R.X, R.Y, R.sc, x, y, hd * D2R, 'siedzi', 0, col, { rider: true }); }
// (M7: a motorbike's rider from above in the seated pose, over the bikes — drawn by the actors' layer, queued by pojMoto)
function drawNitroBar(c) {   // under the speedometer: NITRO, a cell for each charge, the burning one emptying
  const P = VP(); if (!P || P.foot || !P.car || P.dead || typeof NITRO !== 'object' || !NITRO.on) return; const N = P.car.nitro; if (!N || (!N.n && !(N.t > 0))) return;
  const Lc = typeof dayCorner === 'function' ? dayCorner(c, typeof CLOCKUI === 'object' && CLOCKUI.on && dayMode() === 'cycle') : { x: c.Wd - 60, sy: 120, rs: 40 };
  const w = Lc.rs * 2, h = Math.max(8, Math.round(Lc.rs * 0.2)), x0 = Lc.x - Lc.rs, y0 = Lc.sy + Lc.rs + 6, n = AKCJA.nitro.max, cw = (w - (n - 1) * 2) / n;
  g.save(); g.fillStyle = 'rgba(14,10,8,0.74)'; g.fillRect(x0 - 3, y0 - 3, w + 6, h + 6 + h);
  for (let k = 0; k < n; k++) { const on = k < N.n, burn = k === N.n && N.t > 0; g.fillStyle = on ? '#4f9dff' : 'rgba(255,255,255,0.12)'; g.fillRect(x0 + k * (cw + 2), y0, cw, h);
    if (burn) { g.fillStyle = '#ff8a24'; g.fillRect(x0 + k * (cw + 2), y0, cw * N.t / (N.t0 || 1), h); } }
  g.fillStyle = MAT.ink; g.font = `700 ${h}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(N.t > 0 ? 'NITRO!' : `NITRO · ${typeof SPLIT === 'object' && SPLIT.on && P === W.players[0] ? 'prawy Alt' : 'Shift'}`, Lc.x, y0 + h + 1);
  g.restore(); }
function hud_2210_nitro(c) { if (!(typeof OKOV === 'object' && OKOV && OKOV.on)) drawNitroBar(c); }   // Z362: the bar of nitro under the speedometer (U-29: not in Oko)
function jak_2399_pojazdy() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof POJ !== 'object' || !POJ.on || !MAPCAP.city) return null;
  return { t: 'Pojazdy', d: 'karawan po zmarłych, wóz TV na pożary i wybuchy, food truck z kebabem pod parkami, nieliczni motocykliści (spadają jak kukiełki) — '
    + 'w każdym K: zlecenie; nitro: Shift w aucie z ładunkami (sportowe, kanistry N przy krawężnikach); uderzona strefa auta się wgina (scenki „poj-…”)' }; }
function pojKeyRows(o = {}) {   // view_keycard.js keyCardRows: the key card's rows of M8 (a town board)
  if (typeof NITRO !== 'object' || !NITRO.on || !MAPCAP.city) return [];
  const two = typeof SPLIT === 'object' && SPLIT.on;   // (zpoj fix, the review of 24.12: on one screen the arrows' player's nitro is his sprint key, right Alt)
  return [[two ? 'Shift / prawy Alt · w aucie' : 'Shift · w aucie', 'nitro z gazem (↑, bez hamulca): zryw z płomieniem — sportowe auto, motocykl i niektóre inne mają ładunki '
    + `(pasek NITRO); kanister N przy krawężniku dodaje${two ? ' — na jednym ekranie: WASD lewy Shift, strzałki prawy Alt' : ''}`]]; }
