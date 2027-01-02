// @furki rank=587 core
// @furki export=NAWIERZ,NAWT,nawMu,nawGround,nawStep
// @furki switch=NAWIERZ url=nawierz default=on z=Z479 d=D1225 v=znaped — NAWIERZ=0: the wheels' ground as v271 (no median grass,
// @furki switch=NAWIERZ — wet grass as dry grass, no split pull under the brake or the gas: only KOLA's rolling drag; nawierzchnia.js)
// furki — Z479 (Michał 28.12 23:02: „zniknęło ściąganie podczas jazdy kołami na dwóch różnych powierzchniach! Ślizg na mokrej trawie na ręcznym
// zajmuje właściwie tyle samo, co na asfalcie!”; D1225–D1227, OWN — to his veto). What git and the probes found (D1225): KOLA (wheels.js, Z301,
// v237) never went away — car A along a zatoka lawn edge pulls 18–20° in 46 steps in every release from v237 to v271 (the same probe on 9 trees);
// but (1) the board draws grass the wheels never knew: the avenues' green medians (median.js, v205 — older than KOLA) — two wheels on a median,
// two on the asphalt: no pull at all; (2) the grass
// has no wet row (mats.js trawa: one grip in any weather; slip.js gives a wet lawn μ 0.85 — more than a wet road's 0.8), so a handbrake slide
// on wet grass ran 7.91 b against 7.89 b on a wet road; (3) the pull came only from the rolling drag — a brake with two wheels on the grass
// pulled no harder than rolling. This layer, after the wheels' own (wheels.js dynStep, last — the host's step and the guest's prediction alike),
// for a person's car only (jazdaCtl's wheel or gear: bots, the traffic and the police drive as v271):
//   each wheel's ground (4 points; KOLA's wheelsAt) — the materials (mats.js) plus the median grass here; its μ from NAWT
//   (dry, wet: asphalt 1 / 0.7, grass 0.75 / 0.4; the soils, the sand, the mud and a puddle: slip.js slipMu of their row);
//   the median grass drags and slides as a lawn (GRIP.trawa) and turns the car by KOLA's torque (the pavement stays asphalt: a μ or a drag
//   of its own pulled a car on a lawn's edge off the grass — z301_wheels_test (7) — and shook the fast cars on the estate — latwe_test);
//   wet grass: its share of the wheels × the wetness — the brake bites less, part of the old way carries on (NAWIERZ.wet): slides run longer;
//   split μ: the brake or the gas wants more than the slippery side holds — the car turns towards it (NAWIERZ.split per unit of μ across
//   the axle and of speed lost or gained this step; the gas a share of it): two wheels on wet grass under the brake — a clear pull.
// No state (each step from the step's own s0, c and the ground): the guest predicts it exactly from the frame's wetness (V.wet).
const NAWIERZ = { on: CITYSW('nawierz', typeof FURKI_NAWIERZ !== 'undefined' ? FURKI_NAWIERZ : true), split: 75, gas: 0.35,
  wet: { slide: 0.3, drag: 0, brake: 0.62 }, cell: 4 };   // split: ° per (μ across × b/c lost); gas: its share
const NAWT = { asfalt: [1, 0.7], trawa: [0.75, 0.4] };   // [μ dry, μ wet] — the rest from their mats.js rows (slip.js slipMu)
const NAWG = { n: -1, x0: 0, y0: 0, nx: 0, ny: 0, cells: null };   // the median grass by 4 b cells (again when LOTS changes)
function nawRects() {   // [box, kind]: the green medians (median.js MEDIANS; WPOLY.under's drawn grass lies under the airfield's runway — not used)
  const R = [], med = typeof MEDIANS !== 'undefined' && MEDIANS ? MEDIANS.strips : [];
  for (const S of med) R.push([S.hz ? { x0: S.a, x1: S.b, y0: S.c - S.w / 2, y1: S.c + S.w / 2 } : { x0: S.c - S.w / 2, x1: S.c + S.w / 2, y0: S.a, y1: S.b }, 'trawa']);
  return R; }
function nawBuild() {
  const G = NAWG, R = nawRects(); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [q] of R) { x0 = Math.min(x0, q.x0); y0 = Math.min(y0, q.y0); x1 = Math.max(x1, q.x1); y1 = Math.max(y1, q.y1); }
  G.n = LOTS.length; G.x0 = x0; G.y0 = y0; const C = NAWIERZ.cell; G.nx = R.length ? Math.ceil((x1 - x0) / C) + 1 : 0; G.ny = R.length ? Math.ceil((y1 - y0) / C) + 1 : 0;
  G.cells = Array.from({ length: G.nx * G.ny }, () => []);
  for (const e of R) { const q = e[0]; for (let j = Math.floor((q.y0 - y0) / C); j <= Math.floor((q.y1 - y0) / C); j++)
    for (let i = Math.floor((q.x0 - x0) / C); i <= Math.floor((q.x1 - x0) / C); i++) G.cells[j * G.nx + i].push(e); } }
function nawGround(x, y) {   // the ground the materials do not know at (x, y): 'trawa' (a median) or null
  const G = NAWG; if (G.n !== LOTS.length) nawBuild(); const C = NAWIERZ.cell, i = Math.floor((x - G.x0) / C), j = Math.floor((y - G.y0) / C);
  if (!(i >= 0 && j >= 0 && i < G.nx && j < G.ny)) return null;   // (also a wheel at no number — NaN: no ground, not a throw)
  for (const [q, k] of G.cells[j * G.nx + i]) if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return k;
  return null; }
function nawMu(g, k, w) {   // a wheel's μ: its material g (wheels.js wheelGround) or the ground k here (null: asphalt), wet w
  const T = NAWT[g ? g[2] : k || 'asfalt']; if (T) return T[0] + (T[1] - T[0]) * w; return slipMu(g, w); }
function nawStep(V, c, s0, W, P, G, N, w) {   // wheels.js dynStep, last: P the four wheels' points, G their materials, N their loads, w the wetness
  if (!NAWIERZ.on || (c.wheel == null && c.gear == null)) return;   // (a person's car: jazdaCtl's wheel or gear; a bot's keys as v271)
  const st = V.st, ahead = Math.abs(wrap(s0.heading - s0.phi)) < 90, fwd = Math.abs(wrap(st.heading - st.phi)) < 90;
  const brk = (c.brake || c.bp > 0 || (ahead ? c.back : c.throttle)) && Math.abs(wrap(st.phi - s0.phi)) < 90;   // (as wheels.js: the automatic's pedal c.bp)
  const K = G.map((g, i) => (g || tunIn(V) ? null : nawGround(P[i][0], P[i][1])));   // (the ground the materials do not know; D1519: none in a rail tunnel)
  let eg = 0, gw = 0; const dr = K.map((k, i) => { if (k === 'trawa') eg += N[i] / 4;
    if (k === 'trawa' || (G[i] && G[i][2] === 'trawa')) gw += N[i] / 4; return k === 'trawa' ? GRIP.trawa.drag : 0; });
  const fix = (M, d) => { if (brk && st.v < s0.v) st.v = s0.v + (st.v - s0.v) * (1 - (1 - M.brake) * d);   // the brake bites less; part of the old way carries on
    if (!surfGrip(st, s0, M, d, fwd)) { st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); } };
  if (eg > 0) fix(GRIP.trawa, eg);   // the median's grass: as a lawn (wheels.js)
  if (gw > 0 && w > 0) fix(NAWIERZ.wet, gw * w);   // wet grass: a slide carries on, the brake bites less
  const back = Math.cos((st.heading - st.phi) * D2R) < 0 ? -1 : 1, hw = V.t.W * KOLA.s, I = V.t.L * V.t.L + V.t.W * V.t.W;
  let mean = 0; for (const d of dr) mean += d / 4; let tq = 0; for (let i = 0; i < 4; i++) tq += WHEELS[i][1] * (dr[i] - mean) * N[i];
  if (tq) st.heading += KOLA.gain * 3 * hw * tq * st.v * back / I / D2R;   // (KOLA's torque for the wheels on the ground it does not know)
  const mu = G.map((g, i) => nawMu(g, K[i], w)), dmu = (mu[1] + mu[3] - mu[0] - mu[2]) / 2;   // (right minus left)
  const dem = brk && st.v < s0.v ? s0.v - st.v : c.throttle && st.v > s0.v ? (st.v - s0.v) * NAWIERZ.gas : 0;
  if (Math.abs(dmu) > 0.02 && dem > 0) st.heading -= NAWIERZ.split * dmu * dem * back; }   // split μ: towards the slippery side
