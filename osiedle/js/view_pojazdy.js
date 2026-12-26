// @furki rank=1905 view
// furki — M8 the new vehicles' drawing (zpoj, D660–D663; view only: reads W, never writes it). Each new row of pojazdy.js has `deco` — its RECIPE here:
//   POJDECO[deco] = { body: a body profile as view_cars.js CARBODY (len, wid, the right half's profile from the nose, the glass, the cabin's top, the
//   lamps…), farba: its paint, rys: painted parts [kind, …] in the body's own share coordinates (t 0 the nose … 1 the tail, h −1 … 1 across):
//   ['rect', t0, t1, h0, h1, colour], ['kolo', t, h, r (b), colour], ['linia', t0, h0, t1, h1, colour, width (b)], ['napis', t, text, colour, size (b)],
//   ['krzyz', t, h, r, colour] }. view_cars.js draws it as any ordinary car (carLook → decoLook; the sprite cache, the night's lamps, the brake lights,
//   a wreck's charred colours, the dents on its own outline); what moves is drawn each frame (pojOverlay): the motorbike's rider (M7's upright
//   figure in the pose 'siedzi' when ludzie.js is on the page, else the old figure from above), a TV van's camera crew with its lamp and REC, a food
//   truck's awning and steam while it sells, the flame of nitro (Z362) out of any car's exhaust; the bar NITRO under the speedometer; the
//   canisters by the kerbs. Z373: the struck zones bend the outline — strefyLook (an ordinary car's and a recipe's body: every part of it moved
//   towards the middle, never out of its old outline) and strefyBox (the old vehicles drawn by view_actors.js: their box), creases on top.
const POJV = { late: [], ages: 3, rec: 12, flame: 0.62, steam: 3, crease: 14, siodlo: 0 };   // (crease: px — a body narrower on screen gets none)
// siodlo (zpion fix, the review of 26.12): the rider's pelvis this far over the bike's middle on the screen (b of the body; 0 — on it). The upright
// figure (Z397, 1.2 × the body) lifted 0.06 over the seated pose's own seat floated over the bike — his pelvis 0.13 b over its middle, over the
// edge of a bike going sideways, the body over its front going up the screen; now the pelvis sits on the bike's middle, the feet down by it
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
  for (const r of D.rys) { const c = wreck ? '#2a2420' : r[r[0] === 'rect' ? 5 : r[0] === 'linia' ? 5 : r[0] === 'napis' ? 3 : 4]; g.fillStyle = c; g.strokeStyle = c;
    if (r[0] === 'rect') { const [x0, y0] = P(r[1], r[3]), [x1, y1] = P(r[2], r[4]); g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); }
    else if (r[0] === 'kolo') { const [x, y] = P(r[1], r[2]); g.beginPath(); g.arc(x, y, r[3] * sc, 0, Math.PI * 2); g.fill(); }
    else if (r[0] === 'linia') { const [x0, y0] = P(r[1], r[2]), [x1, y1] = P(r[3], r[4]); g.lineWidth = Math.max(1, r[6] * sc); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    else if (r[0] === 'krzyz') { const [x, y] = P(r[1], r[2]), s = r[3] * sc; g.fillRect(x - s * 0.15, y - s, s * 0.3, s * 2); g.fillRect(x - s * 0.6, y - s * 0.45, s * 1.2, s * 0.3); }
    else if (r[0] === 'napis' && !wreck && sc > 24) { const [x, y] = P(r[1], 0); g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.font = `800 ${Math.max(6, r[4] * sc)}px Inter, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r[2], 0, 0); g.restore(); } } }
// ---- Z373: the bent outline
function strefyMap(Z, L, Wd, half) {   // → (x, y) ↦ the point pushed in by the zones (x across to the right, y along, the nose at −L/2: view_actors.js's frame);
  // (half: the body's half width at a given y — a profiled body; a point moved back where it narrows stays inside; none: a box)
  const hl = L / 2, hw = Wd / 2, d = Z.d, c = Z.c;
  return (x, y) => { let X = x, Y = y;
    if (d[0] > 0) { const R = Math.min(L, Math.max(2.2 * d[0], 0.3 * L)), t = (Y + hl) / R; if (t < 1) Y += d[0] * Math.max(0.3, 1 - 0.6 * Math.min(1, Math.abs(X / hw - c[0]))) * (1 - t); }
    if (d[1] > 0) { const R = Math.min(L, Math.max(2.2 * d[1], 0.3 * L)), t = (hl - Y) / R; if (t < 1) Y -= d[1] * Math.max(0.3, 1 - 0.6 * Math.min(1, Math.abs(X / hw - c[1]))) * (1 - t); }
    if (d[2] > 0) { const R = Math.min(Wd, Math.max(2.2 * d[2], 0.35 * Wd)), t = (hw - X) / R; if (t < 1) X -= d[2] * Math.max(0.3, 1 - 0.6 * Math.min(1, Math.abs(-Y / hl - c[2]))) * (1 - t); }
    if (d[3] > 0) { const R = Math.min(Wd, Math.max(2.2 * d[3], 0.35 * Wd)), t = (X + hw) / R; if (t < 1) X += d[3] * Math.max(0.3, 1 - 0.6 * Math.min(1, Math.abs(-Y / hl - c[3]))) * (1 - t); }
    if (half) { const lim = half(Y); if (Math.abs(X) > lim) X = Math.sign(X) * lim; } return [X, Y]; }; }   // (R ≤ the body: the far side never moves; monotonic)
const STREFYG = new Map();   // (a bent body's parts, by its body, box and zones' code — at most 300 kept)
function strefyGeo(G, V, code) {
  const id = `${G.s}|${G.L}|${G.W}|${code}`; let H = STREFYG.get(id); if (H) return H; const B = G.B, off = (1 - B.len) / 2, hw = G.W / 2 * B.wid;
  const half = (y) => { const t = clamp((y / G.L + 0.5 - off) / B.len, 0, 1), P = B.prof; let k = 1; while (k < P.length - 1 && P[k][0] < t) k++;   // (the profile's width at y)
    const [t0, h0] = P[k - 1], [t1, h1] = P[k]; return hw * (t1 > t0 ? h0 + (h1 - h0) * clamp((t - t0) / (t1 - t0), 0, 1) : h1); };
  const m = strefyMap(V.strefy, G.L, G.W, half), pt = (p) => m(p[0], p[1]), poly = (q) => q.map(pt);
  const lamp = (q) => (q[0] === 'o' ? ['o', ...m(q[1], q[2])] : ['r', pt(q[1]), pt(q[2])]), ys = (y) => m(0, y)[1];
  H = { ...G, out: poly(G.out), glass: G.glass.map(poly), roof: poly(G.roof), bonnet: poly(G.bonnet), head: G.head.map(lamp), tail: G.tail.map(lamp),
    gaps: G.gaps.map(([a, b]) => [pt(a), pt(b)]), blink: G.blink.map(pt), blood: G.blood.map(pt), ws: ys(G.ws), nose: ys(G.nose), bar: ys(G.bar), sign: ys(G.sign),
    len: ys(G.nose + G.len) - ys(G.nose), mirror: V.strefy.d.some((d) => d > 0.04) ? NaN : ys(G.mirror),   // (the stripes nose to tail of the shorter body; a hard blow
    // breaks the mirrors off — NaN: view_cars.js draws none)
    bump: V.strefy.d[0] > 0.03 || V.strefy.d[1] > 0.03 ? G.bump.filter((b, i) => !(V.strefy.d[i] > 0.03)) : G.bump,
    bed: G.bed && [ys(G.bed[0]), ys(G.bed[1]), G.bed[2]], rails: G.rails && [ys(G.rails[0]), ys(G.rails[1]), G.rails[2]], spoiler: G.spoiler && [ys(G.spoiler[0]),
      ys(G.spoiler[1]), G.spoiler[2]] };
  STREFYG.set(id, H); if (STREFYG.size > 300) STREFYG.delete(STREFYG.keys().next().value); return H; }
function strefyLook(V, o) {   // view_cars.js carLook's end: the look with its bent body (zk: the zones' code — the sprite's key), or o itself
  if (!o || !V.strefy || !V.strefy.n || typeof STREFY !== 'object' || !STREFY.on || V.state === 'wreck') return o; const code = strefyCode(V); if (!code) return o;
  return { ...o, g: strefyGeo(o.g, V, code), zk: code }; }
function strefyBox(g, V, Wv, L, sc) {   // view_actors.js: an old vehicle's body (its box) bent by its zones — instead of the rectangle
  const m = strefyMap(V.strefy, L, Wv), n = 8, hl = L / 2, hw = Wv / 2, pts = [];
  for (let k = 0; k < n; k++) pts.push(m(-hw + Wv * k / n, -hl)); for (let k = 0; k < n; k++) pts.push(m(hw, -hl + L * k / n));
  for (let k = 0; k < n; k++) pts.push(m(hw - Wv * k / n, hl)); for (let k = 0; k < n; k++) pts.push(m(-hw, hl - L * k / n));
  g.beginPath(); carPath(g, pts, sc); g.fill(); }
function strefyCreases(g, V, sc) {   // over the body: the crumpled metal along each bent zone — two dark creases and a bright scrape
  const Z = V.strefy, L = V.t.L, Wd = V.t.W, m = strefyMap(Z, L, Wd), hl = L / 2, hw = Wd / 2; if (Wd * sc < POJV.crease) return; g.lineWidth = Math.max(1, 0.012 * sc);
    // (too small on screen: none)
  for (let i = 0; i < 4; i++) { const d = Z.d[i]; if (!(d > 0.012)) continue; const line = (inset) => { const P = []; for (let k = 0; k <= 6;
    k++) { const s = -1 + 2 * k / 6, j = (k % 2 ? 1 : -1) * 0.012;
      P.push(i === 0 ? m(s * hw * 0.9, -hl + inset + j) : i === 1 ? m(s * hw * 0.9, hl - inset - j) : i === 2 ? m(hw - inset - j, s * hl * 0.9) : m(-hw + inset + j, s * hl * 0.9)); } return P; };
    for (const [ins, col] of [[0.02, 'rgba(18,12,8,0.6)'], [Math.min(0.12, d * 0.6 + 0.03), 'rgba(18,12,8,0.4)'], [0.05, 'rgba(255,236,200,0.35)']]) { const P = line(ins); g.strokeStyle = col;
      g.beginPath(); g.moveTo(P[0][0] * sc, P[0][1] * sc); for (const p of P.slice(1)) g.lineTo(p[0] * sc, p[1] * sc); g.stroke(); } } }
// ---- each frame, over the body (view_actors.js, in the vehicle's frame: x across, y along, the nose at −L/2)
function pojOverlay(g, V, look, sc, R, x, y, hd) {
  const L = V.t.L, Wv = V.t.W, cyc = W.cycle || 0, live = V.state !== 'wreck';
  if (V.strefy && V.strefy.n && live && typeof STREFY === 'object' && STREFY.on) strefyCreases(g, V, sc);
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
function layer_2004_pojRiders(R) { const L = POJV.late; POJV.late = []; for (const [x, y, hd, col] of L) ludFig(g, R.X, R.Y, R.sc, x, y, hd * D2R, 'siedzi', 0, col, { z: POJV.siodlo - (POSTAWA.siedzi.siad || 0) }); }
// (M7: a motorbike's rider upright in the seated pose, over the bikes — drawn by the actors' layer, queued by pojMoto)
function drawNitroBar(c) {   // under the speedometer: NITRO, a cell for each charge, the burning one emptying
  const P = VP(); if (!P || P.foot || !P.car || P.dead || typeof NITRO !== 'object' || !NITRO.on) return; const N = P.car.nitro; if (!N || (!N.n && !(N.t > 0))) return;
  const Lc = typeof dayCorner === 'function' ? dayCorner(c, typeof CLOCKUI === 'object' && CLOCKUI.on && dayMode() === 'cycle') : { x: c.Wd - 60, sy: 120, rs: 40 };
  const w = Lc.rs * 2, h = Math.max(8, Math.round(Lc.rs * 0.2)), x0 = Lc.x - Lc.rs, y0 = Lc.sy + Lc.rs + 6, n = AKCJA.nitro.max, cw = (w - (n - 1) * 2) / n;
  g.save(); g.fillStyle = 'rgba(14,10,8,0.74)'; g.fillRect(x0 - 3, y0 - 3, w + 6, h + 6 + h);
  for (let k = 0; k < n; k++) { const on = k < N.n, burn = k === N.n && N.t > 0; g.fillStyle = on ? '#4f9dff' : 'rgba(255,255,255,0.12)'; g.fillRect(x0 + k * (cw + 2), y0, cw, h);
    if (burn) { g.fillStyle = '#ff8a24'; g.fillRect(x0 + k * (cw + 2), y0, cw * N.t / (N.t0 || 1), h); } }
  g.fillStyle = MAT.ink; g.font = `700 ${h}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(N.t > 0 ? 'NITRO!' : `NITRO · ${typeof SPLIT === 'object' && SPLIT.on && P === W.players[0] ? 'prawy Alt' : 'Shift'}`, Lc.x, y0 + h + 1);
  g.restore(); }
function hud_2210_nitro(c) { drawNitroBar(c); }   // Z362: the bar of nitro under the speedometer, in a car with charges
function hud_2399_pojazdy(c) {   // the legend's line with the whole map open (M): the new vehicles, nitro, the zones
  if (typeof POJ !== 'object' || !POJ.on || typeof miniMode !== 'function' || miniMode() !== 'big' || !MAPCAP.city) return;
  const t = 'Pojazdy: karawan po zmarłych, wóz TV na pożary i wybuchy, food truck z kebabem pod parkami, nieliczni motocykliści (spadają jak kukiełki) — w każdym K: zlecenie; '
    + 'nitro: Shift w aucie z ładunkami (sportowe, kanistry N przy krawężnikach); uderzona strefa auta się wgina (scenki „poj-…”)';
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (the legend's next line, view_minimap.js)
  g.save(); g.font = `600 ${Math.round(fs * 0.72)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#e8c27a';
  g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
function pojKeyRows(o = {}) {   // view_keycard.js keyCardRows: the key card's rows of M8 (a town board)
  if (typeof NITRO !== 'object' || !NITRO.on || !MAPCAP.city) return [];
  const two = typeof SPLIT === 'object' && SPLIT.on;   // (zpoj fix, the review of 24.12: on one screen the arrows' player's nitro is his sprint key, right Alt)
  return [[two ? 'Shift / prawy Alt · w aucie' : 'Shift · w aucie', 'nitro z gazem (↑, bez hamulca): zryw z płomieniem — sportowe auto, motocykl i niektóre inne mają ładunki '
    + `(pasek NITRO); kanister N przy krawężniku dodaje${two ? ' — na jednym ekranie: WASD lewy Shift, strzałki prawy Alt' : ''}`]]; }
