// @furki rank=580 core
// @furki export=KOLA,LAWNG,lawnAt,wheelGround,wheelsAt,dynStep,spinStep,OBROT,obrotCars,obrotWall,contactPt,SUSP,wheelLoads
// @furki switch=KOLA url=kola default=on z=Z301 d=D266 v=v237 — KOLA=0: no wheels on their ground: no grass, no pull towards it (wheels.js KOLA; every map as v236)
// @furki switch=OBROT url=obrot default=on z=Z301 d=D266 v=v237 — OBROT=0: a hit turns only the struck car by the v236 lever (25·u·lever, ±3, × 0.82; wheels.js OBROT)
// @furki switch=SUSP url=susp default=on z=Z301 d=D266 v=v237 — SUSP=0: equal loads on the four wheels and no body rocking (wheels.js SUSP, view_susp.js)
// furki — Z301 (Michał 19.12: „jadąc jednym kołem po trawie a drugim po asfalcie jedna strona ma mniejszą przyczepność lub większe tarcie
// niż druga - zatem dochodzi do ściągnięcia na trawę … auto uderzone w bok powinno obracać się o własnej osi, odskakiwać”; docs/design/fizyka-aut.md
// variant B, D266, OWN): the vehicle dynamics layers over the measured core (model.js stepPlanar stays the measured driving). Each layer has its own
// switch; on a dry, flat road with no hit they add nothing (the measured driving to the last digit).
// (1) KOLA — four wheels on the ground: each wheel (±0.32 L along, ±0.42 W across, as the tyre marks: surface.js) reads its own ground — a lawn, a
// park, a village lot's grass (GRIP.trawa, new), the beach's sand, a field, a dirt road, mud (grip.js GRIP, wies.js groundAt). The grass drags and
// lets the car slide by the share of the wheels on it (the sand and the fields keep their own centre rules — beach.js sandStep, wies.js
// fieldStep — for the driven car, as before); a wheel that drags harder than the others turns the car about its middle: the torque of the
// drag difference across the car, τ = Σ side · hw · (drag_i − mean) · v · load_i, a step's turn KOLA.gain · 3 τ / (L² + W²) (the box's
// moment of inertia, m (L² + W²) / 12) — two wheels on the grass, two on the asphalt: it pulls towards the grass. A steady pull the tyres
// balance: it turns the heading this step (not a spin carried on in st.w — that one is a hit's, OBROT). Every vehicle under the
// physics (the players, a chasing police car, a car knocked off its rails, a wreck rolling) — not the traffic on its rails (they drive the
// asphalt); the host's step and the guest's prediction alike (predict.mjs). ?kola=0 / build_core KOLA=0: as v236.
// (3, the simulation's part) SUSP — load transfer: braking loads the front wheels, a turn the outer ones (quasi-static, from this step's own
// accelerations — no state to send over the network); the loads weigh each wheel's drag above. The springs that rock the body are drawn
// (view_susp.js). ?susp=0 / SUSP=0: none (equal loads, no rocking).
// (2) OBROT — a side hit spins: the impulse the hit already gives (collide.js hitVehicles: the measured push, OBS S1, unchanged) applied at
// the contact point turns both cars, Δω = (r × J) / I (Hecker, „Collision Response”), with friction along the contact (μ = RULE.mu, capped
// by μ·J); a wall struck with a corner turns the car the same way, the wall's mass endless (hitFixed). The spin then dies on its tyres: w × OBROT.keep − OBROT.fric
// a step (Coulomb friction: a hard hit spins long, a light one hardly at all), not × 0.82, and the sliding tyres scrub its speed; the cap
// ±OBROT.cap °/step (was ±3). A car spinning against a wall (over wallW °/step, under wallD b into a box thicker than `thick`) is pushed out of
// it instead of its turn being taken back (sim.js wallStep, Z8) — it turns about the corner it hit.
// ?obrot=0 / OBROT=0: the v236 lever (25 · u · lever, only the struck car, ±3, × 0.82).
const KOLA = { on: CITYSW('kola', typeof FURKI_KOLA !== 'undefined' ? FURKI_KOLA : true), f: 0.32, s: 0.42, gain: 5, cell: 4 };
const SUSP = { on: CITYSW('susp', typeof FURKI_SUSP !== 'undefined' ? FURKI_SUSP : true), lp: 9, lr: 6, lo: 0.25, hi: 1.75 };   // lp, lr: the load moved
// a unit of acceleration (b/step² along, b·rad/step² across); a wheel's load kept within lo–hi (of a quarter)
const OBROT = { on: CITYSW('obrot', typeof FURKI_OBROT !== 'undefined' ? FURKI_OBROT : true), k: 0.2, wall: 1, cap: 12, keep: 0.93, fric: 0.12, scrub: 0.02,
  wallW: 0.3, wallD: 0.12, thick: 0.3 };   // k (OWN, tuned): B at 0.3 b/c into a standing car's rear quarter turns it 65° (z301_spin_test); wall: its share at a wall
// GRIP.trawa (OWN, D266): a lawn — less grip than asphalt, more than the beach's sand; its row in mats.js (framework B)
const WHEELS = [[1, -1], [1, 1], [-1, -1], [-1, 1]];   // [along: +1 front, across: −1 left / +1 right] — FL, FR, RL, RR
const LAWNG = { n: -1, x0: 0, y0: 0, nx: 0, ny: 0, cells: null };   // the grass's rectangles by 4 b cells (built once; again when LOTS changes)
function lawnRects() {   // the grass's rectangles (also mats.js's layer „trawa”, framework B)
  const R = [], inset = (l) => ({ x0: l.x0 + PAVE, x1: l.x1 - PAVE, y0: l.y0 + PAVE, y1: l.y1 - PAVE });
  for (const l of LOTS) { if (l.lawn) R.push(inset(l)); if (l.park) R.push({ ...inset(l), path: [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2] });   // (a park's cross of paths)
    if (l.rural && !l.lawn && !l.park) R.push({ x0: l.x0, x1: l.x1, y0: l.y0, y1: l.y1 });   // (a village's lot: grass to its edge, view_wies.js drawRural)
    if (l.pitch && typeof PITCH !== 'undefined' && PITCH) R.push({ x0: PITCH.x0, x1: PITCH.x1, y0: PITCH.y0, y1: PITCH.y1 }); }
  return R; }
function lawnBuild() {
  const G = LAWNG, R = lawnRects();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const q of R) { x0 = Math.min(x0, q.x0); y0 = Math.min(y0, q.y0); x1 = Math.max(x1, q.x1); y1 = Math.max(y1, q.y1); }
  G.n = LOTS.length; G.x0 = x0; G.y0 = y0; G.nx = R.length ? Math.ceil((x1 - x0) / KOLA.cell) + 1 : 0; G.ny = R.length ? Math.ceil((y1 - y0) / KOLA.cell) + 1 : 0;
  G.cells = Array.from({ length: G.nx * G.ny }, () => []);
  for (const q of R) for (let j = Math.floor((q.y0 - y0) / KOLA.cell); j <= Math.floor((q.y1 - y0) / KOLA.cell); j++)
    for (let i = Math.floor((q.x0 - x0) / KOLA.cell); i <= Math.floor((q.x1 - x0) / KOLA.cell); i++) G.cells[j * G.nx + i].push(q); }
function lawnAt(x, y) {   // a point on grass (a lawn, a park off its paths, a village lot, the pitch)
  const G = LAWNG; if (G.n !== LOTS.length) lawnBuild(); const i = Math.floor((x - G.x0) / KOLA.cell), j = Math.floor((y - G.y0) / KOLA.cell);
  if (i < 0 || j < 0 || i >= G.nx || j >= G.ny) return false;
  for (const q of G.cells[j * G.nx + i]) if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 && !(q.path && (Math.abs(x - q.path[0]) < 0.3 || Math.abs(y - q.path[1]) < 0.3))) return true;
  return false; }
function wheelGround(x, y, w) {   // the ground under one wheel: [material, depth 0–1, its name] or null (asphalt, a pavement, a yard's paving) —
  // framework B: mats.js matGround (a board's field ground, the beach's sand, the grass, in v239's order), its grip at the wetness w
  const g = matGround(x, y, w); return g ? [matGrip(g, w), g.d, g.k] : null; }
function wheelsAt(st, t) {   // the four wheels' points (FL, FR, RL, RR)
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = t.L * KOLA.f, hw = t.W * KOLA.s;
  return WHEELS.map(([u, s]) => [st.x + f[0] * u * hl + r[0] * s * hw, st.y + f[1] * u * hl + r[1] * s * hw]); }
function wheelLoads(st, s0) {   // SUSP: each wheel's share (1 = a quarter): braking loads the front, a turn the outer side (sums to 4 inside lo–hi)
  if (!SUSP.on) return null; const sg = Math.cos((st.heading - st.phi) * D2R) < 0 ? -1 : 1;   // (backing: the speed's sign along the nose)
  const ax = sg * (st.v - s0.v), ay = sg * st.v * wrap(st.heading - s0.heading) * D2R;
  return WHEELS.map(([u, s]) => clamp(1 - SUSP.lp * ax * u - SUSP.lr * ay * s, SUSP.lo, SUSP.hi)); }
function dynStep(V, c, s0, W) {   // after the model's step (sim.js tick; predict.mjs stepCar, stepGhost): the wheels on their ground
  const st = V.st; if (V.air || V.sinkT != null || V.t.boat || V.t.tank || V.t.roller) return;   // (tracks and drums: their own grip)
  const v = st.v; if (v < 1e-4) return; if (BUMPS.length) bumpCross(V, s0, W);   // Z302: over a speed bump (bumps.js) — PROGI's own switch, not KOLA's
  if (typeof KOLKRAW !== 'undefined' && KOLKRAW.on) kerbStep(V, c, s0, W);   // D1650 (v273d): over a kerb (kraweznik.js) — its own switch, not KOLA's
  if (!KOLA.on) return;   // (KOLA off: the wheels' ground as v236)
  const w = tunWet(V, W ? (typeof wetOf === 'function' ? wetOf(W) : 0) : V.wet || 0), P = wheelsAt(st, V.t), N = wheelLoads(st, s0) || [1, 1, 1, 1];   // (SUSP off: each a quarter)
  const G = P.map(([x, y]) => (tunIn(V) ? null : wheelGround(x, y, w)));   // (each wheel's ground: its drag here, its grip for the slip — slip.js;
  // v272fix D1519: in a rail tunnel (lay −1) its concrete floor — never the lawn or the field over its cover, railtun.js tunIn)
  let mean = 0, grass = 0; const dr = G.map((g, i) => { const d = g ? g[0].drag * g[1] : 0;
    if (g && g[2] === 'trawa') grass += N[i] / 4; mean += d / 4; return d; });
  if (grass > 0) { const ahead = Math.abs(wrap(s0.heading - s0.phi)) < 90, M = GRIP.trawa;   // the grass: it drags, the brake bites less, part of its old way carries on
    const brk = st.v < s0.v && (c.brake || c.bp > 0 || (ahead ? c.back : c.throttle)) && Math.abs(wrap(st.phi - s0.phi)) < 90;   // (D535: c.bp the automatic's brake pedal, grip.js)
    if (brk) st.v = s0.v + (st.v - s0.v) * (1 - (1 - M.brake) * grass);
    if (!surfGrip(st, s0, M, grass, Math.abs(wrap(st.heading - st.phi)) < 90) && brk) { st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); } }
  let tq = 0; for (let i = 0; i < 4; i++) tq += WHEELS[i][1] * (dr[i] - mean) * N[i];
  if (tq) { const back = Math.cos((st.heading - st.phi) * D2R) < 0 ? -1 : 1, hw = V.t.W * KOLA.s;
    st.heading += KOLA.gain * 3 * hw * tq * st.v * back / (V.t.L * V.t.L + V.t.W * V.t.W) / D2R; }   // (rad → °: the heading's unit)
  if (NAWIERZ.on) nawStep(V, c, s0, W, P, G, N, w);   // Z479 (D1225): the ground the materials miss, wet grass, the split pull (nawierzchnia.js)
  if (SLIP.on) slipStep(V, c, s0, G, N, w); }   // Z301 F4 (D308, POSLIZG, off by default): past the friction circle of the ground's grip (slip.js)
function spinStep(st) {   // sim.js tick, predict.mjs: the spin turns the car and dies on its tyres (OBROT; off: × 0.82 as v236)
  st.heading += st.w; if (OBROT.on) { const a = Math.max(0, Math.abs(st.w) * OBROT.keep - OBROT.fric); st.v *= 1 - OBROT.scrub * Math.abs(st.w); st.w = Math.sign(st.w) * a; }
  else st.w *= 0.82;   // (a spinning car's tyres slide: it scrubs speed by OBROT.scrub a degree a step)
  if (Math.abs(st.w) < 0.02) st.w = 0; }
const spinI = (V) => (V.t.L * V.t.L + V.t.W * V.t.W) / 12;   // a box's moment of inertia over its mass
const crossJ = (r, J) => r[1] * J[0] - r[0] * J[1];   // (r × J) in the heading's sense: a push to the right ahead of the middle turns it right
function contactPt(A, B, n) {   // the point two boxes touch at (SAT gives only n and the depth): the middle of the corners of each inside the other
  // (a nose flat on a door: its two corners; a corner into a side: that one), else between the deepest corner of each along n
  const oa = obb(A), ob = obb(B), dot = (q) => q[0] * n[0] + q[1] * n[1], P = [];
  const inside = (o, q) => { const dx = q[0] - o.x, dy = q[1] - o.y; return Math.abs(dx * o.f[0] + dy * o.f[1]) <= o.hl + 0.02 && Math.abs(dx * o.r[0] + dy * o.r[1]) <= o.hw + 0.02; };
  for (const q of oa.poly) if (inside(ob, q)) P.push(q); for (const q of ob.poly) if (inside(oa, q)) P.push(q);
  if (!P.length) { let pa = oa.poly[0], pb = ob.poly[0]; for (const q of oa.poly) if (dot(q) < dot(pa)) pa = q; for (const q of ob.poly) if (dot(q) > dot(pb)) pb = q; P.push(pa, pb); }
  return [P.reduce((a, q) => a + q[0], 0) / P.length, P.reduce((a, q) => a + q[1], 0) / P.length]; }
function obrotCars(A, B, n, S, T, JS, JT, VA, VB) {   // collide.js hitVehicles, after the measured push: JS, JT the impulses over the mass given to
  // the striker S and the struck T (Δv); VA, VB the velocities before the hit — the slide along the contact rubs both round (μ)
  const p = contactPt(A, B, n), k = OBROT.k / D2R, tv = [VA[0] - VB[0], VA[1] - VB[1]], vn = tv[0] * n[0] + tv[1] * n[1], tx = tv[0] - vn * n[0], ty = tv[1] - vn * n[1];
  const ts = Math.hypot(tx, ty), jn = Math.hypot(JT[0], JT[1]) * T.t.m, jt = ts > 1e-6 ? Math.min(RULE.mu * jn, ts * A.t.m * B.t.m / (A.t.m + B.t.m)) / ts : 0;
  const turn = (V, J, sgn) => { if (V.t.tank) return; const r = [p[0] - V.st.x, p[1] - V.st.y], F = [J[0] * V.t.m - sgn * jt * tx, J[1] * V.t.m - sgn * jt * ty];
    V.st.w = clamp((V.st.w || 0) + k * crossJ(r, F) / (V.t.m * spinI(V)), -OBROT.cap, OBROT.cap); };
  turn(S, JS, S === A ? 1 : -1); turn(T, JT, T === A ? 1 : -1); }
function obrotWall(V, n, dv) {   // collide.js hitFixed: the bounce dv (over the mass) at the car's corner deepest in the wall turns it
  if (V.t.tank) return; const Q = obb(V).poly, dot = (q) => q[0] * n[0] + q[1] * n[1], lo = Math.min(...Q.map(dot)), P = Q.filter((q) => dot(q) < lo + 0.02);   // (a face
  // met square: the middle of its corners — no turn)
  const r = [P.reduce((a, q) => a + q[0], 0) / P.length - V.st.x, P.reduce((a, q) => a + q[1], 0) / P.length - V.st.y];
  V.st.w = clamp((V.st.w || 0) + OBROT.k * OBROT.wall / D2R * crossJ(r, dv) / spinI(V), -OBROT.cap, OBROT.cap); }
const spunBy = (w) => Math.sign(w) * (Math.abs(w) + OBROT.fric) / OBROT.keep;   // D288: the turn spinStep gave this step, from the spin it left (OBROT on)
function wallTurnBack(V, hit) {   // sim.js wallStep, Z8: a step's turn that ends in a wall is taken back. D288 (v237 fix, k23_test): a spin out keeps
  // only the spin's own turn, not the driver's steering into the wall (it used to let the whole step's turn through)
  const so = spinOut(V, hit), h = so ? V.prevH + spunBy(V.st.w) : V.prevH; if (so && Math.abs(V.st.heading - h) <= 0.01) return hit;
  V.st.phi = h + wrap(V.st.phi - h); V.st.heading = h; return overlapFixed(V); }
const spinOut = (V, hit) => OBROT.on && Math.abs(V.st.w) > OBROT.wallW && hit.m.depth < OBROT.wallD   // sim.js wallStep: a spin into a thick wall is
  && Math.min(hit.F.x1 - hit.F.x0, hit.F.y1 - hit.F.y0) > OBROT.thick;   // pushed out, not turned back (a fence or a hedge: turned back, as before)
