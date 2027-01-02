// @furki rank=404 core
// @furki export=PEDWAKE,pedWake
// @furki switch=PEDWAKE url=pedwake default=on d=D3141 v=v283 — PEDWAKE=0: a car drawing away from someone who stepped into its wake pushes him on as a touch, as v282
// furki sandbox — v283 (D3141, OWN; z13_peds on the Nucbox, seed 23, step 3721: a runner crossing the street jumped 0.27 b in a step).
// He ran 0.12 b a step at the side of a street sweeper driving off along the road, near its rear corner: stepPeds (sim.js) pushed him out
// of its box (0.09 b) and slid him on along it (0.05 b), and then the sweeper's own step (collide.js vehicleVsPeds) found him in its swept
// test — at the sub-positions it had just left, from V.prev, where he now stood — and pushed him out of them again as a touch, 0.095 b
// the way it came from: 0.27 b in all (the laptop, seed 7 with Z13 off: a van, 0.25 b; seed 23: 0.252 b). Now a touch whose car draws away
// from him (c.u < 0: it is closing at nothing) does not throw him on past PEDWAKE.max b from where he stood at the step's start (his own
// move in stepPeds this step: p.vx, p.vy, sim.js) — stepPeds keeps him out of where the car stands. A smaller such touch (a few a run on every board), every other touch,
// the run-over, the bonnet and the knock (those need it closing in) as before — the traces of steps with no such throw do not move.
const PEDWAKE = { on: CITYSW('pedwake', typeof FURKI_PEDWAKE !== 'undefined' ? FURKI_PEDWAKE : true), max: 0.2 };   // max: past a runner's 0.15 b a step
function pedWake(c, p) {   // collide.js vehicleVsPeds: the touch of a car drawing away from him — he stepped into its wake; true: no push
  if (!PEDWAKE.on || !(c.u < 0) || p.vx == null) return false; const k = c.depth + 0.005;   // (the touch's own push, collide.js)
  return Math.hypot(p.vx + c.n[0] * k, p.vy + c.n[1] * k) > PEDWAKE.max; }
