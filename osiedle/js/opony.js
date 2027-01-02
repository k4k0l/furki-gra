// @furki rank=875 core
// @furki export=OPONY,OPONYN,oponyOf,oponyHas,oponyBad,oponyFlat,oponyStep,stepOpony,oponyShot,oponyBlast,oponyFix,oponyWire,oponyUnwire,oponyCode,oponyAt,oponyKolczatki
// @furki switch=OPONY url=opony default=on z=Z477 d=D1240 v=v271 — OPONY=0: as v271 — no tyre ever goes flat (bullets, blasts, spike strips,
// @furki switch=OPONY — glass, the uncle's „przebij mu opony”), no spike strip at a roadblock, the motion and the frame as v271
// @furki phase=oponyStep | F3 ruch pojazdów | oba | w pętli aut, po burnStep (Z477, D1240): kapeć i felga zmieniają ruch (skręt, ściąganie, bujanie tyłu, przyczepność, prędkość)
// @furki phase=stepOpony | F6 ruch uliczny i służby | oba | Z477 (D1241–D1244): kolczatka przy blokadzie, szkło na jezdni, kierowca z kapciem zjeżdża i kopie oponę, lakiernia
// furki — Z477 (Michał 28.12 22:58, docs/plan-2212.md: „możesz też wprowadzić PRZESTRZELONE OPONY! Oraz odpowiadające im zmiany w ruchu pojazdu”;
// zopony, D1240–D1244, OWN). Every road vehicle has four tyres (the motorbike two; a boat, the tank's tracks and the roller's drums none):
// 0 the front left, 1 the front right, 2 the rear left, 3 the rear right (a bike: 0 front, 2 rear). A tyre is ok (0), flat (1) or a bare rim (2):
// a flat driven on for OPONY.shred b shreds — rubber bits on the road (the view), then the rim. V.opony = { k: [4 states], d: [4 b driven on
// each flat], ph: the wobble's phase } — only once a tyre was hit (a car never hit has none: the traces and the frame as v271).
// What flattens one: a bullet ending in the car near a wheel (oponyShot: its point in the car's frame, the nearest wheel; a pistol's must be
// within OPONY.zone of it, the machine gun's spray reaches farther at a lower chance), a blast nearby (oponyBlast: each tyre within its reach,
// the nearer the surer), a spike strip the police lay at a level-5 roadblock (stepOpony: across the lane in front of the two cars — every tyre
// that rolls over it), glass of Z363's windows lying on the road (a small chance a step over it), the uncle's „przebij mu opony” (opony_ext.js,
// checked by the host as every op). The dice: h32(RND.OPONY, …) — never W.R, W.pR or W.xR. The respray bay (lakiernia) fits new tyres.
// What it does to the motion — oponyStep, a layer after the model's step as burnStep (sim.js tick for every vehicle with tyres; predict.mjs the
// guest's own car alike, its state in the frame: town.mjs own[27]): a flat front — the turn weaker (understeer) and a pull to the flat's side;
// a flat rear — the tail wobbles and steps out (the turn a little stronger); any flat — less thrust and a lower top speed; a rim — far less grip
// (the way it goes turns less with the car), the brakes bite less, sparks and a screech (the view and its sound); a bad tyre on the driven
// axle (V.t.drive: 'rwd' the rear, 'awd' both, else the front) costs more thrust. A traffic driver with one slows, pulls over to the kerb
// (drivers.js yieldTo), gets out, kicks the tyre and swears (opony_ext.js, PEDMODE opona), then limps on; a police car's crew swears on the radio.
const OPONY = { on: CITYSW('opony', typeof FURKI_OPONY !== 'undefined' ? FURKI_OPONY : true), shred: 35, zone: 0.14, spray: 0.3, mgChance: 0.35, pChance: 0.85,
  blastR: 2.2, spikeLen: 1.5, spikeW: 0.14, spikeAhead: 1.6, glassR: 0.3, glassP: 0.04, glassLie: 2300,
  pull: [0, 0.2, 0.5], under: [0, 0.22, 0.4], wob: [0, 0.75, 1.25], over: [0, 0.12, 0.22], drag: [0, 0.002, 0.005], thrust: [0, 0.06, 0.12], driven: 1.6,
  grip: [0, 0.06, 0.45], brake: [0, 0.1, 0.35], vFull: 0.15, period: 3, aiSlow: 0.06, aiWait: 70, kick: 80, limp: 0.07, say: 60 };
const OPONYN = ['lewa przednia', 'prawa przednia', 'lewa tylna', 'prawa tylna'];
Object.assign(RND, { OPONY: 131 });   // (rnd.js: its own stream — which tyre a shot, a blast, the glass flattens)
const oponyHas = (V) => !!(V && V.t && !V.t.boat && !V.t.tank && !V.t.roller && !V.t.rail);
const oponyIdx = (V) => (V.t && V.t.moto ? [0, 2] : [0, 1, 2, 3]);
function oponyOf(V) { return V.opony || (V.opony = { k: [0, 0, 0, 0], d: [0, 0, 0, 0], ph: 0 }); }
const oponyBad = (V) => !!(V && V.opony && V.opony.k.some((k) => k > 0));
function oponyAt(V, i, x = V.st.x, y = V.st.y, h = V.st.heading) {   // a tyre's point in the world (b): ±0.3 L along, ±0.5 W across (a bike: on its middle line)
  const a = h * D2R, f = i < 2 ? 0.3 * V.t.L : -0.3 * V.t.L, r = V.t.moto ? 0 : (i % 2 ? 0.5 : -0.5) * V.t.W;
  return [x + Math.sin(a) * f + Math.cos(a) * r, y + Math.cos(a) * f - Math.sin(a) * r]; }
function oponyWho(W, V) { return W && W.players ? W.players.find((Q) => Q.car === V && !Q.foot) || null : null; }
function oponyFlat(W, V, i, how) {   // tyre i goes flat (a rim stays a rim) → true when it changed
  if (!OPONY.on || !oponyHas(V) || V.state === 'wreck' || !oponyIdx(V).includes(i)) return false; const o = oponyOf(V); if (o.k[i] > 0) return false;
  o.k[i] = 1; o.d[i] = 0; if (W) { W.sfx.push({ type: 'knock', x: V.st.x, y: V.st.y }); OPONYS.flat++;
    const P = oponyWho(W, V); if (P) event(W, 'hit', `${how || 'przestrzelona opona'} — ${OPONYN[i]}`, P.id);
    if (V.cop && !V.opony.said) { V.opony.said = W.cycle; } }
  return true; }
function oponyFix(W, V) { if (!V || !V.opony) return false; V.opony = null; return true; }   // the respray bay: four new tyres
const OPONYS = { flat: 0, rim: 0, shot: 0, blast: 0, spike: 0, glass: 0, ai: 0, kick: 0, fixed: 0 };
// ---- the motion (a layer after stepPlanar, as burnStep): the host's every vehicle with a bad tyre, the guest's prediction its own car
function oponyStep(V, c, s0, W) {
  const o = V.opony; if (!OPONY.on || !o || !o.k.some((k) => k > 0) || !oponyHas(V)) return; const st = V.st, T = OPONY, v = st.v || 0;
  const drv = V.t.drive === 'rwd' ? [0, 0, 1, 1] : V.t.drive === 'awd' ? [0.5, 0.5, 0.5, 0.5] : [1, 1, 0, 0];
  for (const i of [0, 1, 2, 3]) if (o.k[i] === 1) { o.d[i] += v; if (o.d[i] >= T.shred) { o.k[i] = 2; OPONYS.rim++; } }   // a flat driven on shreds to the rim
  const ks = o.k, sev = (i) => ks[i] || 0, fr = Math.max(sev(0), sev(1)), rr = Math.max(sev(2), sev(3)), vf = Math.min(1, Math.abs(v) / T.vFull);
  const yaw = wrap(st.heading - s0.heading);
  let h = s0.heading + yaw * (1 - T.under[fr]) * (1 + T.over[rr]);   // the front's weaker turn (understeer), the rear's stepping out
  const side = (sev(1) - sev(0)) + 0.4 * (sev(3) - sev(2));   // the pull to the flat's side (+ right: the heading grows)
  h += (side > 0 ? 1 : side < 0 ? -1 : 0) * T.pull[Math.min(2, Math.ceil(Math.abs(side)))] * vf * (V.t.moto ? 0.4 : 1);
  o.ph = (o.ph + Math.abs(v) / T.period) % 1000; if (rr) h += Math.sin(o.ph * 2 * Math.PI) * T.wob[rr] * vf;   // the tail wobbles with the wheel's turn
  let nk = 0, dr = 0, gr = 0, br = 0; for (const i of oponyIdx(V)) { const k = sev(i); if (!k) continue; nk += T.thrust[k] * (1 + (T.driven - 1) * drv[i]);
    dr += T.drag[k]; gr = Math.max(gr, T.grip[k]); br = Math.max(br, T.brake[k]); }
  let v1 = v; if (v1 > s0.v) v1 = s0.v + (v1 - s0.v) * Math.max(0.25, 1 - nk);   // less thrust (the driven axle's more)
  else if (c && c.brake && v1 < s0.v) v1 = s0.v - (s0.v - v1) * (1 - br);   // the brakes bite less on a rim
  v1 = Math.max(0, v1 * (1 - dr));   // the drag: a lower top speed
  const dphi = wrap(st.phi - s0.phi), phi = s0.phi + dphi * (1 - gr * vf);   // a rim's grip: the way it goes turns less with the car
  st.x += v1 * Math.sin(phi * D2R) - v * Math.sin(st.phi * D2R); st.y += v1 * Math.cos(phi * D2R) - v * Math.cos(st.phi * D2R);
  st.v = v1; st.phi = h + wrap(phi - h); st.heading = h; }
// ---- what flattens one
function oponyShot(W, V, s, w, P) {   // weapons.js stepShots: a bullet ending in car V at (s.x, s.y) — the nearest wheel, by the weapon
  if (!OPONY.on || !oponyHas(V) || V.state === 'wreck' || !s) return false; let best = -1, bd = 1e9;
  for (const i of oponyIdx(V)) { const [x, y] = oponyAt(V, i), d = Math.hypot(x - s.x, y - s.y); if (d < bd) { bd = d; best = i; } }
  const mg = s.w === 'mg' || (w && w.spray), r = mg ? OPONY.spray : OPONY.zone; if (best < 0 || bd > r) return false;
  const p = (mg ? OPONY.mgChance : OPONY.pChance) * (1 - 0.5 * bd / r), u = (h32(RND.OPONY, W.cycle | 0, Math.round(s.x * 64), Math.round(s.y * 64)) % 1000) / 1000;
  if (u >= p) return false; OPONYS.shot++; return oponyFlat(W, V, best, 'przestrzelona opona'); }
function oponyBlast(W, x, y, r) {   // weapons.js blast: each tyre within OPONY.blastR × r — the nearer the surer
  if (!OPONY.on) return 0; let n = 0; const R = OPONY.blastR * r;
  for (const V of W.veh) { if (!oponyHas(V) || V.state === 'wreck' || Math.hypot(V.st.x - x, V.st.y - y) > R + V.t.L) continue;
    for (const i of oponyIdx(V)) { const [tx, ty] = oponyAt(V, i), d = Math.hypot(tx - x, ty - y); if (d > R) continue;
      if ((h32(RND.OPONY, W.cycle | 0, V.uid | 0, i, 7) % 1000) / 1000 < 0.9 * (1 - d / R) && oponyFlat(W, V, i, 'wybuch przebił oponę')) { n++; OPONYS.blast++; } } }
  return n; }
// ---- the spike strips (kolczatka): one in front of each level-5 roadblock (police.js roadblock: two cars of mode 'block' across the lane)
function oponyKolczatki(W) {   // the standing roadblocks' strips → W.kolczatki [{x, y, hz, n: the unit's key}] (made, kept, gone with the block)
  const out = [], seen = new Set();
  for (const B of W.veh) { if (!B.cop || B.cop.mode !== 'block' || B.state === 'wreck') continue;
    const key = B.cop.u != null ? 'u' + B.cop.u : 'b' + Math.round(B.st.x * 2) + ',' + Math.round(B.st.y * 2);
    if (seen.has(key)) continue; seen.add(key); const mate = W.veh.find((U) => U !== B && U.cop && U.cop.mode === 'block' && (B.cop.u != null ? U.cop.u === B.cop.u
      : Math.hypot(U.st.x - B.st.x, U.st.y - B.st.y) < 1.6));
    const cx = mate ? (B.st.x + mate.st.x) / 2 : B.st.x, cy = mate ? (B.st.y + mate.st.y) / 2 : B.st.y, hz = Math.abs(Math.sin(B.st.heading * D2R)) < 0.5;   // (heading 0: across a
    // street running east–west — the strip lies along y; 90: along x)
    const P = W.players.find((Q) => Q.id === B.cop.target) || W.players[0], me = P ? posOf(W, P) : null;   // (in front: on the side the hunted one comes from)
    const s = me ? (hz ? Math.sign(me.x - cx) || 1 : Math.sign(me.y - cy) || 1) : 1, old = (W.kolczatki || []).find((q) => q.n === key);
    out.push(old || { x: hz ? cx + s * OPONY.spikeAhead : cx, y: hz ? cy : cy + s * OPONY.spikeAhead, hz, n: key, c: W.cycle }); }
  if (out.length) W.kolczatki = out; else if (W.kolczatki) delete W.kolczatki; return out; }
const onSpike = (q, x, y) => (q.hz ? Math.abs(x - q.x) < OPONY.spikeW / 2 && Math.abs(y - q.y) < OPONY.spikeLen / 2 : Math.abs(y - q.y) < OPONY.spikeW / 2 && Math.abs(x - q.x) < OPONY.spikeLen / 2);
function oponyGlass(W) {   // Z363's glass lying on the road: [x, y] of each broken window's landing within its lying time (szklo.js: the key's window)
  const S = W.szklo; if (!S || !S.okna || typeof szkloPos !== 'function' || typeof SKUTEK !== 'object' || !SKUTEK.szklo || typeof SZKLO !== 'object') return null;
  const m = OPONYG.get(W); if (m && m.v === SZKLO.ver && m.n === S.n) return m.L; const L = [], d = (SKUTEK.szklo.rzut[0] + SKUTEK.szklo.rzut[1]) / 2;
  for (const [k, c] of Object.entries(S.okna)) { const o = szkloPos(k); if (o && o.nx != null) L.push([o.x + o.nx * d, o.y + o.ny * d, c]); }
  OPONYG.set(W, { v: SZKLO.ver, n: S.n, L }); return L; }
const OPONYG = new WeakMap();   // (per world: the glass spots, made again when a window breaks — nothing written in W)
function stepOpony(W) {   // sim.js tick: the strips, the glass, the traffic's drivers with a flat, the respray bay
  if (!OPONY.on) return; const K = oponyKolczatki(W), G = W.szklo ? oponyGlass(W) : null;
  for (const V of W.veh) { if (!oponyHas(V) || V.state === 'wreck') continue; const moving = Math.abs(V.st.v) > 0.01;
    if (K && moving && !V.cop) for (const q of K) { if (Math.abs(V.st.x - q.x) > 2 || Math.abs(V.st.y - q.y) > 2) continue;
      for (const i of oponyIdx(V)) { const [x, y] = oponyAt(V, i), [x0, y0] = V.prev ? oponyAt(V, i, V.prev[0], V.prev[1], V.prevH ?? V.st.heading) : [x, y];
        let on = false; for (let u = 0; u <= 4 && !on; u++) on = onSpike(q, x0 + (x - x0) * u / 4, y0 + (y - y0) * u / 4);   // (swept: a fast tyre never jumps it)
        if (on && oponyFlat(W, V, i, 'kolczatka przebiła oponę')) OPONYS.spike++; } }
    if (G && G.length && moving) for (const [gx, gy, c] of G) { if (W.cycle - c > OPONY.glassLie || Math.abs(V.st.x - gx) > 1.2 || Math.abs(V.st.y - gy) > 1.2) continue;
      for (const i of oponyIdx(V)) { const [x, y] = oponyAt(V, i); if (Math.hypot(x - gx, y - gy) > OPONY.glassR) continue;
        if ((h32(RND.OPONY, W.cycle | 0, V.uid | 0, i, 3) % 1000) / 1000 < OPONY.glassP && oponyFlat(W, V, i, 'szkło na jezdni przebiło oponę')) OPONYS.glass++; } }
    if (V.opony && V.opony.k.some((k) => k > 0) && typeof oponyAi === 'function') oponyAi(W, V); }   // (opony_ext.js: the driver pulls over, kicks it)
  for (const P of W.players) if (P.car && !P.foot && P.sprayT === 25 && P.car.opony && oponyFix(W, P.car)) { OPONYS.fixed++;
    event(W, 'pick', 'lakiernia: nowe opony', P.id); } }
// ---- the network: a vehicle's tyres in one number (2 bits each: 0 ok, 1 flat, 2 rim) and, for the guest's own car, its wire (town.mjs own[27])
const oponyCode = (V) => (V && V.opony ? V.opony.k.reduce((s, k, i) => s | ((k & 3) << (2 * i)), 0) : 0);
function oponyWire(V) { const o = V && V.opony; if (!o || !o.k.some((k) => k > 0)) return 0;
  return [oponyCode(V), ...o.d.map((d) => Math.round(d * 1000) / 1000), Math.round(o.ph * 1e4) / 1e4]; }
function oponyUnwire(w) { if (!Array.isArray(w)) return null; const c = w[0] | 0; return { k: [0, 1, 2, 3].map((i) => (c >> (2 * i)) & 3), d: [1, 2, 3, 4].map((j) => +w[j] || 0), ph: +w[5] || 0 }; }
