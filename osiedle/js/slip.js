// @furki rank=585 core
// @furki export=SLIP,slipStep,slipMu
// @furki switch=POSLIZG url=poslizg default=on z=Z301 d=D308 v=v241 — POSLIZG=0: no slip from the ground's grip (v241: on by default — Michał's Z301 „nie mamy symulacji poślizgu”)
// @furki switch=POSLIZG — (wheels.js dynStep as v239; ?poslizg=0 or POSLIZG=0 sh build_core.sh: off)
// furki — Z301 F4 (Michał 19.12: „jadąc jednym kołem po trawie a drugim po asfalcie … dochodzi do ściągnięcia na trawę … nie mamy symulacji
// poślizgu”; docs/design/fizyka-aut.md F4, D308, OWN) — framework B's first customer of the material's grip in the dynamics: each axle holds
// the turn only up to its friction circle, F_max = μ · load. μ of a wheel: its ground's (mats.js row, wheels.js wheelGround: 1 − slide · depth —
// grass 0.85, a field 0.58, mud 0.38, a puddle 0.5, the beach's sand 0.45), a bare road wet 1 − 0.2 · w (the row „mokry”); the load: SUSP's
// quasi-static transfer (wheels.js wheelLoads — braking loads the front, so the rear lets go sooner). The turn's demand: v · yaw (b/step²);
// braking and the throttle take their share of the circle first (√(cap² − a_long²)). Past it:
// - the front saturated: understeer — the car turns by only a part of what the measured model gave (ku of the excess), it runs wide;
// - the rear saturated: the tail steps out — the nose turns further than the path (kw of the excess, the way goes on: phi stays), a slip angle
//   the measured grip then brings back (stepPlanar's g), so a hard turn on mud or a braked one on a wet road swings the tail.
// All four wheels on dry asphalt, pavement or paving (μ 1): nothing — the measured driving to the last digit, whatever the switch (the test).
// Every vehicle under the physics, the host's step and the guest's prediction alike (predict.mjs dynStep with the frame's wetness, V.wet).
// amax: a measured car's lateral grip on dry asphalt (car A at 0.45 b/c on full lock: 0.45 · 9.7° = 0.076 b/step²) — the circle's radius at μ 1.
// An axle's dry circle is its own measured driving's: amax at its load, or the demand itself where the measured model already asks more (car A
// on full lock: 0.088 at 0.55 b/c, 0.103 at 0.65) — so an axle with both wheels on dry ground never slips, whatever the other axle stands on
// (one wheel on the grass: only that axle may let go — Z301's case), and a softer axle holds μ (its wheels' load-weighted mean) of that circle.
const SLIP = { on: CITYSW('poslizg', typeof FURKI_POSLIZG !== 'undefined' ? FURKI_POSLIZG : true), amax: 0.076, ku: 0.5, kw: 0.5, vmin: 0.06 };
function slipMu(g, w) {   // a wheel's μ (0–1): its ground's grip (wheels.js wheelGround's [material, depth, name]) or a bare road's, wet w
  return g ? 1 - g[0].slide * g[1] : 1 - GRIP.mokry.slide * w; }
function slipStep(V, c, s0, G, N, w) {   // wheels.js dynStep, last: G — the four wheels' ground, N — their loads (FL, FR, RL, RR)
  const st = V.st, v = st.v; if (!SLIP.on || v < SLIP.vmin) return;
  const mu = G.map((g) => slipMu(g, w)); if (mu.every((m) => m >= 1)) return;   // (dry and hard under every wheel: the measured driving)
  const yaw = wrap(st.heading - s0.heading), aLat = v * Math.abs(yaw) * D2R; if (aLat < 1e-6) return;
  const aLong = Math.abs(v - s0.v), dem = Math.hypot(aLat, aLong), axle = (i, j) => { if (mu[i] >= 1 && mu[j] >= 1) return 0;   // (a dry axle: never)
    const nn = N[i] + N[j], cap = Math.max(SLIP.amax * nn / 2, dem) * (mu[i] * N[i] + mu[j] * N[j]) / nn;   // (μ of the axle's own dry circle)
    return Math.max(0, 1 - Math.sqrt(Math.max(0, cap * cap - aLong * aLong)) / aLat); };   // (the share of the turn past the axle's circle)
  const ef = axle(0, 1), er = axle(2, 3); if (!ef && !er) return;
  if (ef) { const k = 1 - SLIP.ku * ef;   // understeer: the turn and the way's turn cut back, it runs wide
    st.heading = s0.heading + yaw * k; st.phi = s0.phi + wrap(st.phi - s0.phi) * k; st.x = s0.x + v * Math.sin(st.phi * D2R); st.y = s0.y + v * Math.cos(st.phi * D2R); }
  if (er) st.heading += Math.sign(yaw) * Math.abs(yaw) * SLIP.kw * er; }   // oversteer: the tail out — the nose turns on, the way does not
