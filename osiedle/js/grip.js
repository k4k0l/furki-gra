// @furki rank=570 core
// @furki export=rainForce,RAINS,WETGRIP,GRIP,rainSlot,groundWetAt,wetOf,surfGrip,wetStep,surfMat
// @furki switch=WETGRIP url=wetgrip default=on z=Z240 v=v221 — WETGRIP=0: a wet road drives as a dry one (grip.js WETGRIP; the town and the estate as v221)
// furki — Z240 (6.12, od Michała przez ChatGPT, GitHub PR #5 §3: „Deszcz ma zmieniać właściwości nawierzchni”), step 1, OWN: the ground's
// materials and the wet road. GRIP: one entry a material — how a driven car's tyres hold on it, applied after the model's step (model.js
// burnStep: the host's and the guest's prediction alike; traffic, police and parked cars never meet it, as they never meet the sand):
//   slide — the share of its old way that carries on through a turn, a step (at full depth; none at a crawl, full from 0.08 b/c);
//   drag — the share of its speed it loses a step (at full depth); brake — the share of a brake's bite left (1: all of it).
// „piasek”: the beach's loose sand — its numbers as Z188 set them (beach.js SAND keeps the digging in and the dust; the beach drives the same
// to the last digit). „mokry”: any ground but the sand while it is wet — a road, a pavement, a yard (OWN: the sandbox's ground has no grass
// nor gravel to tell apart yet). Its numbers (OWN, D150 in KOLEJKA.md): a wet road holds ~70 % of a dry one (tyres on wet asphalt μ ≈ 0.5–0.7
// against 0.8–0.9 dry), so a brake bites 0.7 as hard — the stop ~1.4 × longer — and a fifth of the old way carries on through a turn, under
// half the loose sand's 0.55: the car runs wide and its tail lets go easier, never ice; no drag (water on the road does not hold a car back).
// The rain's timetable (Z218; moved here from the drawing, view_weather.js, so the simulation can read how wet the ground is): a pure function
// of the world's seed and its clock (h32 — never Math.random nor the date); a network guest's prediction takes the host's wetness from the
// frame (town.mjs own[18], predict.mjs) — the host's rain rules. RAINS.on false — no rain (a ?test page); RAINS.force (0–1) — rain now (the
// scene „deszcz”, the tests): the ground wet. WETGRIP.on false (?wetgrip=0, build_core.sh WETGRIP=0): a wet road drives as a dry one (v221).
const RAINS = DAYFAST ? { on: true, force: null, slot: 2000, p: 0.3, wetIn: 300, dry: 1000 }   // Z329: a rain window every two game hours (≈ 87 s), the same 3 in 10 — the weather changes ≈ every 1.5 min
  : { on: true, force: null, slot: 4800, p: 0.3, wetIn: 300, dry: 2400 };   // (in about 3 windows of 10, two game hours each, it rains)
const WETGRIP = { on: CITYSW('wetgrip', typeof FURKI_WETGRIP !== 'undefined' ? FURKI_WETGRIP : true), steps: 8 };   // steps: the wetness in eighths
const GRIP = MATS.grip;   // framework B (D305): the materials' grip — mats.js rows, the numbers as v239's table
// Z240 steps 2–3 (PR #5 §3: „ponowne wykorzystanie piasku dla pól i błota”, MAPA-WIES.md, D175, OWN): the ground of a board with fields and dirt
// roads (wies.js groundAt, fieldStep — a board's capabilities fields / dirt; no other board meets them). spin — the share of the throttle's pull
// that bites from a crawl (under 0.12 b/c; the rest spins the driven wheels — brown dust, view_wies.js). pole: ploughed soil — the tyres hold
// less than on the beach's sand (slide 0.42), it drags (a car's top speed ~0.42 b/c, not 0.56), a third of the pull bites; grunt: a dry dirt
// road — a little loose; bloto: mud — a dirt road or the yard wet (a wet field 60 % of the way there): the tail goes, the brake half, a sixth
// of the pull; kaluza: a puddle in a hollow while it is wet — water drags. The tractor keeps 85 % of what each takes (VT.TRACTOR trac).
// (the rows pole, grunt, bloto, kaluza: mats.js, framework B)
Object.assign(RND, { RAIN: 14 });   // (rnd.js: each purpose its own stream)
function rainSlot(seed, k) {   // window k's rain: [from, to, strength] in steps, or null (a dry window)
  if (k < 0) return null; const u = (i) => u01(h32(RND.RAIN, seed | 0, k, i)), S = RAINS.slot; if (u(0) >= RAINS.p) return null;
  const a = k * S + Math.round(S * (0.05 + 0.3 * u(1))), len = Math.round(S * (0.25 + 0.35 * u(2))); return [a, a + len, 0.45 + 0.55 * u(3)]; }
function groundWetAt(seed, c) {   // how wet the ground is at step c (0–1): wet soon after the rain starts, dry 2400 steps after it stops
  let w = 0; const k = Math.floor(c / RAINS.slot);
  for (const s of [rainSlot(seed, k), rainSlot(seed, k - 1)]) { if (!s || c < s[0]) continue;
    w = Math.max(w, c <= s[1] ? Math.min(1, (c - s[0]) / RAINS.wetIn) : Math.max(0, 1 - (c - s[1]) / RAINS.dry)); }
  return w; }
// Z281 (D223, OWN): the weather is the world's — W.weather = { force } (tape.js weather.set: null the clock's, 0 sun, > 0 rain now) rules over
// RAINS.force, which stays this page's own default (the settings' POGODA, a scene, a test, a guest's copy of the host's): no W.weather — as before.
function rainForce(W) { return W && W.weather ? W.weather.force : RAINS.force; }
function wetOf(W) {   // the ground's wetness the cars feel this step (0–1 in eighths — the frame carries it, the guest predicts with it)
  const f = rainForce(W); if (!WETGRIP.on) return 0; if (f != null) return f > 0 ? 1 : 0; if (!RAINS.on) return 0;
  return Math.round(groundWetAt(pogSeedOf(W), Math.max(0, W.cycle || 0)) * WETGRIP.steps) / WETGRIP.steps; }
function surfGrip(st, s0, M, d, fwd) {   // the material M at depth d (0–1) on the step s0 → st: it drags, and part of the old way carries on
  st.v *= 1 - M.drag * d;
  const k = M.slide * d * Math.min(1, s0.v / 0.08);   // the tyres hold less: part of the old way carries on (none at a crawl)
  if (k > 0 && fwd) { st.phi += wrap(s0.phi - st.phi) * k; st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); }
  return k > 0 && fwd; }
function wetStep(V, c, s0, W) {   // model.js burnStep, last (not on the sand — sandStep's): a driven car on a wet road. W: the host (the wetness
  // from the clock, kept on the car for the frame); none: the guest's prediction — the host's from the frame (V.wet)
  const w0 = W ? wetOf(W) : V.wet || 0, w = tunWet(V, w0); if (W && (w0 || V.wet)) V.wet = w0;   // (V.wet: the road's, the frame's; w: its wheels' —
  // v273a D1621: dry under a rail tunnel's cover, railtun.js tunWet)
  if ((MAPCAP.fields || MAPCAP.dirt) && fieldStep(V, c, s0, W, w)) return;   // Z240 steps 2–3: a field, a dirt road, mud, a puddle (wies.js)
  const o = POG.on ? pogGrip(W, V) : null;   // M10 (zpog, D701): snow or a flooded underpass over the wet road (pogoda.js; the guest's from his frame)
  if (!(w || o) || V.air) return;
  if (o && o.M === GRIP.snieg && o.d < 1 && w > 0 && typeof SNIEGNAR === 'object' && SNIEGNAR.on) surfMat(V, c, s0, GRIP.mokry, w * (1 - o.d));   // v281r (D2734):
  // thin or patchy snow on a wet road — the wet under the rest of it too (never less slippery than the rain alone)
  surfMat(V, c, s0, o ? o.M : GRIP.mokry, o ? o.d : w);
  if (o && o.wd) pogWheelPull(V, c, s0, o); }   // D1651: snow under some wheels only — the pull towards the snowy side (pogoda.js)
function surfMat(V, c, s0, M, d) {   // the material M at depth d (0–1) under a car this step — wetStep's; v276d (D2120): mg_olej.js olejSlizg, a car nobody drives on the oil
  const st = V.st, ahead = Math.abs(wrap(s0.heading - s0.phi)) < 90;   // (a brake: the brake key going ahead, the gas backing, the handbrake;
  const brk = st.v < s0.v && (c.brake || c.bp > 0 || (ahead ? c.back : c.throttle)) && Math.abs(wrap(st.phi - s0.phi)) < 90;   // D535: a person's automatic —
  // its brake pedal c.bp, ↓ in D and ↑ in R (automat.js jazdaCtl: back is then the engine pushing in reverse, not the brake); not past a standstill)
  if (brk) st.v = s0.v + (st.v - s0.v) * (1 - (1 - M.brake) * d);   // the brake bites less: the car loses less of its speed
  if (!surfGrip(st, s0, M, d, Math.abs(wrap(st.heading - st.phi)) < 90) && brk) { st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); } }
