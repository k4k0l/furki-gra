// @furki rank=300 core
// @furki export=VT,wrap,DMG,RULE,D2R,stepPlanar,PARAMS,DRIFT,RECZNY,CPS,PERSP,TILT,projAt,eyeFoot,CAM,stepCamera,VIEWF,viewH,persS,persD,FAR,`setCPS: (v) => { CPS = v; }`,burnStep
// @furki switch=RECZNY url=reczny default=on z=Z452 d=D900 v=zv269 — RECZNY=0: in the drift mode (the network page always, the sandbox's
// @furki switch=RECZNY — checkbox) the handbrake is the drift's gentle drag even going straight — it hardly slows the car (lanrc)
// furki sandbox — car model v2.6 and camera v1.1b (furki-lab conformance/car-model.mjs), vehicle types, collision and damage rules.
let CPS = 23;   // D107 (Z145–Z147, Michał 4.12 „wszystko ciut za szybko”): steps a second — the original's ~23.3 (notebook H1, H1b); was 30
// (D43, 2.12) and 20 before; every number here is per step; seconds shown to the player are CPS steps (the sandbox's 10/20/23/30 buttons set it)
const D2R = Math.PI / 180, wrap = (d) => ((d + 180) % 360 + 360) % 360 - 180;
const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
// car model v2.6 (furki-lab conformance/car-model.mjs) — cars A, B, C as measured; the bus fitted in rounds H9C–H9E
const PARAMS = {"A":{"a":0.0237,"k":0.0349,"kb":0.135,"kt":0.0034,"steer":{"r":0.2704,"ymax":40.8836,"vs":1.172,"hb":0.7223,"g":0.2912,"gh":0.7627,"kc":0.0114,"cap":9.7,"capBrake":14.5,"spinV":0.3,"spinCap":9.8918,"spinK":84.6343,"spinDecay":0.145,"spinSlip":2,"spinCapSteer":14.1656,"rv":0.521,"scrub":true,"rr":0.05,"spinRamp":3.6655,"spinBySteer":true,"spinGrip":0.1},"down":{"bk":0.0,"b0":0.011,"ar":0.0136,"kr":0.053}},"B":{"a":0.0146,"k":0.0355,"kb":0.14,"steer":{"r":0.1797,"ymax":9.4915,"vs":0.1791,"hb":0.4843,"g":0.2522,"gh":0.0895,"kc":0.0116,"cap":9.7,"capBrake":14.5,"spinV":0.3,"spinCap":9.5,"spinK":66,"spinDecay":0.145,"spinSlip":2,"spinCapSteer":14.1656,"rv":0.9766,"scrub":true,"rr":0.0829,"spinBySteer":true,"spinGrip":0.1},"down":{"bk":0.0,"b0":0.007,"ar":0.007,"kr":0.05}},"C":{"a":0.00956,"k":0.0342,"kb":0.121,"steer":{"r":0.2917,"ymax":127.7384,"vs":3,"hb":0.6395,"g":0.3295,"gh":0.6493,"kc":0.0384,"cap":9.7,"capBrake":14.5,"spinV":0.3,"spinCap":9.5,"spinK":66,"spinDecay":0.145,"spinSlip":2,"spinCapSteer":14.1656,"rv":0,"scrub":true,"rr":0.153,"spinBySteer":true,"spinGrip":0.1},"down":{"bk":0.0,"b0":0.005,"ar":0.005,"kr":0.04}}};
PARAMS.BUS = { a: 0.0034, k: 0.003, kb: 0.067, kt: 0, vcap: 0.42,   // vcap OWN: the OBS floor (≥ 0.42, H9E); 0.5 until v159 (Z145: above car B's 0.411)
  steer: { r: 0.25, rr: 0.18, rv: 0, ymax: 7, vs: 0.3, hb: 0.45, g: 0.6, gh: 0.45, kc: 0, cap: 6, capBrake: 8,
    spinV: 99, spinCap: 0, spinK: 0, spinDecay: 0, spinSlip: 99, spinCapSteer: 0, scrub: true },
  down: { bk: 0, b0: 0.002, ar: 0.0017, kr: 0.005 } };
const VT = {
  A: { name: 'A · sportowe', p: 'A', L: 0.9, W: 0.42, col: 'car', m: 1, drive: 'rwd' },
  B: { name: 'B', p: 'B', L: 0.95, W: 0.45, col: 'carB', m: 1, drive: 'fwd' },
  C: { name: 'C · wolne', p: 'C', L: 0.9, W: 0.42, col: 'carC', m: 1, drive: 'fwd' },   // Z476 (D1228): drives as a Syrena or a Trabant
  D: { name: 'D (jak B)', p: 'B', L: 0.95, W: 0.43, col: 'carD', m: 1, drive: 'fwd' },
  BUS: { name: 'autobus', p: 'BUS', L: 1.84, W: 0.58, col: 'bus', m: 4.5, bus: true, door: 0.78, drive: 'rwd' },
  POLICE: { name: 'radiowóz', p: 'B', L: 0.95, W: 0.45, col: 'police', m: 1, police: true, drive: 'rwd' },   // S5: white car with a light bar; driving = car B (speed OWN)
  VAN: { name: 'dostawczak', p: 'C', L: 1.25, W: 0.5, col: 'van', m: 1.8, van: true, drive: 'rwd' },   // K20 (OWN): drives like the slow car C
  AMB: { name: 'karetka', p: 'C', L: 1.15, W: 0.5, col: 'amb', m: 1.6, amb: true, drive: 'rwd' },   // K24 (OWN)
  FIRE: { name: 'wóz strażacki', p: 'C', L: 1.45, W: 0.56, col: 'fire', m: 3, fire: true, drive: 'awd' },   // K24 (OWN)
  ICE: { name: 'lodziarka', p: 'C', L: 1.1, W: 0.5, col: 'ice', m: 1.6, ice: true, drive: 'rwd' },   // K18 (OWN)
  FORK: { name: 'wózek widłowy', p: 'C', L: 0.78, W: 0.46, col: 'fork', m: 1.6, fork: true, drive: 'rear' },   // K40 (OWN)
  ROLLER: { name: 'walec', p: 'C', L: 1.05, W: 0.62, col: 'roller', m: 4, roller: true, drive: 'drums' },   // K33 (OWN): slow, heavy, two drums
  SWAT: { name: 'furgonetka pancerna', p: 'C', L: 1.3, W: 0.56, col: 'swat', m: 3, police: true, swat: true, drive: 'awd' },   // OWN: level 5 (the user's request)
};
// collision rules (notebook H9, rounds H9A–H9E)
const RULE = { getIn: 33, killCar: 0.088, killBus: 0.06, carryMin: 0.03, flankKnock: 0.10, dodgeJump: 0.07, dodgeAhead: 0.05, dodgeK: 1.0,
  pushCar: 0.8, pushBus: 0.12, strikerKeep: 0.1, mu: 0.15, pedR: 0.09 };
// car damage → smoke → fire → explosion. S1 (OBS-mod): ~65 wall hits up to 0.52 b/c caused NO damage at all, so walls do not
// damage cars here. Damage from vehicle crashes below is OWN (provisional): S3 measures fires and explosions from gunfire.
const DMG = { hitsToExplode: 16, hitScoreFirst: 10, flameCycles: 20, burnCycles: 150, chainGap: 1.41, chainDelay: 12, pedRadius: 0.9,   // S3 OBS-mod
  u0: 0.05, k: 0.9, smoke: 0.5, push: 0.25, wreckDrag: 0.25 };   // crash damage, push and wreck drag: OWN
// Z129 (Michał 2.12: „przy dużych zniszczeniach auto powinno tracić swoją maksymalną prędkość i przyspieszenie”, OWN): from smoke on
// (half the way to the wreck, by crashes or by bullets) the engine weakens — thrust, and with it top speed, down to 60% at the end
const ENGINE = { from: 0.5, min: 0.6 };
const damageOf = (V) => Math.max(V.dmg || 0, (V.hits || 0) / DMG.hitsToExplode);
const engineOf = (V) => 1 - (1 - ENGINE.min) * clamp((damageOf(V) - ENGINE.from) / (1 - ENGINE.from), 0, 1);
const engineParams = (p, m) => (m < 1 ? { ...p, a: p.a * m } : p);
// Z130 (Michał 2.12: „palenie gumy na ręcznym … w bardziej sportowych autach dupa się ślizga (bo napęd na tył!!!)”, OWN — a state the
// original's measurements never saw, so the measured numbers stay): the handbrake and the throttle together at a standstill — the driven wheels
// spin: the car creeps, smoke from under them, with the wheel turned it spins round its front (rear drive) or its rear (front drive); let the
// handbrake go and it starts with spinning wheels, a rear-driven car fishtailing; a rear-driven car on the throttle in a tight turn at low
// speed steps its rear out. Applied after the model's step (stepPlanar) to a driven car — the host and the guest's prediction alike.
// D536 (the review of Z353: a 5 % tap of the automatic's pedal threw the rear out harder than flooring it — c.throttle is 1 for any pedal): with
// a person's automatic (c.gear) each of these scales with the pedal's force share f (automat.js autoForce): the burnout needs f ≥ fMin (below it
// the handbrake holds the car against the light foot), its swing ∝ f, the launch after it lasts ∝ f, the power oversteer ∝ f; a key: f 1, as v247
const BURN = { v: 0.06, creep: 0.012, yaw: 3.6, pivot: 0.35, launch: 20, fishtail: 1.4, over: 1.7, overV: 0.32, fMin: 0.5 };
function burnStep(V, c, s0, W) {
  if (typeof nitroStep === 'function') nitroStep(V, c, s0, W);   // Z362 (zpoj, D662): Shift — a charge of nitro, the kick and the spin (nitro.js)
  const st = V.st, rwd = napedRwd(V.t), nb = napedNoBurn(V.t), a0 = s0.heading * D2R, f = c.gear != null && GAZ.on ? autoForce(c.gas || 0) : c.throttle ? 1 : 0;   // (D536)
  if (!nb && c.brake && c.throttle && !c.back && s0.v < BURN.v && Math.abs(wrap(s0.heading - s0.phi)) < 90 && f < BURN.fMin) {   // (D536: a light foot on the handbrake)
    const v = Math.min(st.v, BURN.creep * f / BURN.fMin); V.burn = 0; V.launch = 0;
    Object.assign(st, { heading: s0.heading, phi: s0.heading, yaw: 0, spin: 0, v, x: s0.x + Math.sin(a0) * v, y: s0.y + Math.cos(a0) * v }); return; }
  if (!nb && c.brake && c.throttle && !c.back && s0.v < BURN.v && Math.abs(wrap(s0.heading - s0.phi)) < 90) {   // (Z476: no burnout on tracks, drums)
    V.burn = Math.min(300, (V.burn || 0) + 1); V.launch = 0;
    const yaw = (c.steer || 0) * BURN.yaw * f * Math.min(1, V.burn / 10), piv = napedPiv(V.t) * BURN.pivot * V.t.L;   // it bites in over the first steps
    const px = s0.x + Math.sin(a0) * piv, py = s0.y + Math.cos(a0) * piv, h = s0.heading + yaw, a1 = h * D2R, v = Math.min(st.v, BURN.creep);
    Object.assign(st, { heading: h, phi: h, yaw, spin: 0, v, x: px - Math.sin(a1) * piv + Math.sin(a1) * v, y: py - Math.cos(a1) * piv + Math.cos(a1) * v });
    if (W && W.cycle % 2 === 0) { const pv = napedPiv(V.t), bk = (pv > 0 ? -1 : 1) * 0.38 * V.t.L;   // smoke from the driven wheels
      for (const sd of [-1, 1]) W.smoke.push({ x: st.x + Math.sin(a1) * bk + sd * 0.2 * Math.cos(a1), y: st.y + Math.cos(a1) * bk - sd * 0.2 * Math.sin(a1), t: 0, fire: false, big: false,
        s: (W.cycle % 7) / 7 }); }
    return; }
  if (V.burn > 15 && c.throttle && !c.brake) V.launch = Math.round(BURN.launch * f);   // (D536: a light foot, a short launch)
  V.burn = 0;
  if (V.launch > 0) { V.launch--; st.v = s0.v + (st.v - s0.v) * 0.7;   // the start: the wheels spin, less grip
    if (rwd) st.heading += Math.sin(V.launch * 0.9) * BURN.fishtail * V.launch / BURN.launch; }
  else if (rwd && c.throttle && !c.brake && c.steer && s0.v > 0.04 && s0.v < BURN.overV) st.heading += c.steer * BURN.over * f * (1 - s0.v / BURN.overV);   // power oversteer
  napedStep(V, c, s0, W); const pre = napedPre(V);   // Z476 (D1228): the drive at speed; 4×4 and tracks keep part of what the ground takes (naped.js)
  if ((CITYCOAST || WPOLY) && sandStep(V, c, s0, W)) { napedTrac(V, c, s0, pre); return; }   // Z188: on the beach's sand it slides, slows, digs in, dusts (beach.js)
  wetStep(V, c, s0, W); napedTrac(V, c, s0, pre);   // Z240: on a wet road the brake bites less and it runs wide (grip.js)
}
const eFixed = (u) => (u < 0.03 ? 0 : u <= 0.15 ? 0.2 : Math.min(0.55, 0.2 + (u - 0.15) * 1.4));

function stepLong(v, c, p, turn) {
  const thrust = c.throttle ? p.a : 0, kt = p.steer.kc * turn + (c.throttle ? (p.kt || 0) : 0);
  if (c.brake) return Math.max(0, v * (1 - p.k - kt - p.kb) + thrust);
  return v * (1 - p.k - kt) + thrust;
}
// Z78 (OWN, an option, D17): drift. Only when the control carries drift: 1 (the page's checkbox) — bots, tests and the golden trace
// never do, so the measured driving stays the default. The slip settles where the turn rate equals grip × slip (yaw ≈ g · slip):
// the handbrake (a gentle drag instead of the hard brake, no 180° spin, turn ≤ 7°/c, grip 0.12) throws the rear out to ~40°; on the
// throttle a slide over 8° stays loose (grip 0.2: full lock holds ~45°, a countersteer brings it back); off the throttle or past
// 55° the measured grip returns and the car straightens.
const DRIFT = { gBrake: 0.13, gHold: 0.22, capHb: 6, hold: 8, max: 55, span: 35, drag: 0.02, vMin: 0.12, vLo: 0.04, keep: 0.7 };
// Z452 (Michał 27.12 after the LAN game: „ręczny podczas jazdy prosto nie działa?”; D900, OWN — to his veto): since zlanA the network page sends
// drift: 1 (D17 as solo), and the drift's handbrake was only its gentle drag — straight on it slowed the car barely more than letting go (0.57 b/c:
// 0.21 after 40 steps, coasting 0.41; the measured handbrake: 0.000). RECZNY: the drag is the drift's only by the share the car turns or slides —
// the wheel past RECZNY.st or the slip past DRIFT.hold: the drag (the rear thrown out, as D17); straight and not sliding, the measured
// handbrake (the rear wheels locked: it stops as without the drift mode); between them blended.
const RECZNY = { on: CITYSW('reczny', typeof FURKI_RECZNY !== 'undefined' ? FURKI_RECZNY : true), st: 0.35 };   // (st: share)   // keep: a slide scrubs off only 30% of what the measured grip would
function stepPlanar(st, c, p) {
  const s = p.steer, target = c.steer || 0;
  const returning = target === 0 || Math.sign(target) !== Math.sign(st.delta);
  const rate = (returning ? s.rr : s.r) + s.rv * st.v;
  const d = c.sd != null ? c.sd : st.delta + Math.sign(target - st.delta) * Math.min(Math.abs(target - st.delta), rate);   // Z391 (D568): a person's wheel
  let spin = st.spin || 0, v, heading, phi, yaw;
  const slip = wrap(st.heading - st.phi);
  const wv = c.drift ? Math.min(1, Math.max(0, (st.v - DRIFT.vLo) / (DRIFT.vMin - DRIFT.vLo))) : 0, dr = wv > 0;   // Z99: the slide fades in and out with speed
  const wb = dr && c.brake && RECZNY.on && !c.rzOff ? wv * Math.min(1, Math.max(Math.abs(target) / RECZNY.st, Math.abs(slip) / DRIFT.hold)) : wv;   // Z452: the drag's share
  if (c.brake && !spin && !dr && st.v > s.spinV && Math.abs(slip) >= s.spinSlip) spin = s.spinBySteer && target ? Math.sign(target) : Math.sign(slip);
  if (!c.brake || st.v < 0.03) spin = 0;
  if (spin) {
    v = Math.max(0, st.v * (1 - s.spinDecay));
    let mag = Math.min(target === spin ? s.spinCapSteer : s.spinCap, s.spinK * v);
    if (s.spinRamp != null) mag = Math.min(mag, Math.abs(st.yaw || 0) + s.spinRamp);
    yaw = spin * mag; heading = st.heading + yaw; phi = st.heading + slip * 0 + wrap(st.phi - st.heading); phi = phi + (s.spinGrip || 0) * wrap(heading - phi);
  } else {
    const back = Math.abs(wrap(st.heading - st.phi)) > 90, dn = p.down;
    let v1, phi0 = st.phi;
    if (c.gear != null && GAZ.on) { const ad = Math.abs(d), aL = (cx) => autoLong(st.v, back, cx, p, ad);   // Z353 (D508–D510): a person's automatic (jazda.js)
      v1 = dr && c.brake ? wb * aL({ ...c, brake: 0 }) * (1 - DRIFT.drag) + (1 - wb) * aL(c) : aL(c); if (v1 < 0) { v1 = -v1; phi0 = st.phi + 180; } }
    else if (!back) {
      if (c.back && dn) { v1 = st.v * (1 - p.k - dn.bk) - dn.b0; if (v1 < 0) { v1 = -v1; phi0 = st.phi + 180; } }
      else v1 = dr && c.brake ? wb * stepLong(st.v, { ...c, brake: 0 }, p, Math.abs(d)) * (1 - DRIFT.drag) + (1 - wb) * stepLong(st.v, c, p, Math.abs(d))
        : stepLong(st.v, c, p, Math.abs(d));
    } else {
      const kt = s.kc * Math.abs(d) + (c.throttle ? (p.kt || 0) : 0);
      v1 = c.back && dn ? st.v * (1 - dn.kr) + dn.ar : st.v * (1 - p.k - kt - (c.brake ? p.kb : 0)) - (c.throttle ? p.a : 0);
      if (v1 < 0) { v1 = -v1; phi0 = st.phi + 180; }
    }
    const fwd = Math.cos((st.heading - phi0) * D2R) >= 0 ? 1 : -1;
    const ym = d * s.ymax * (1 - Math.exp(-v1 / s.vs)) * (1 + (c.brake ? s.hb : 0)), tk = c.brake || !c.wheel ? null : turnOf(p), y0 = tk ? turnYaw(tk, d, v1) : 0;   // Z353 (D500):
    const kr = Math.abs(y0) > Math.abs(ym) ? 1 - Math.abs(ym / y0) : 0;   // the wheels' circle where it turns harder than the measured (jazda.js), kr its share
    const yb = kr && c.kf != null ? ym + (y0 - ym) * c.kf : y0;   // Z391 (D568): a person's circle fades to the measured turn past k0 b/c (its grip kept: kr)
    const sl = dr && !back && (c.brake || (c.throttle && Math.abs(slip) > DRIFT.hold));   // Z78; Z99: past max the slide fades over span
    const u = sl ? wv * (1 - Math.min(1, Math.max(0, (Math.abs(slip) - DRIFT.max) / DRIFT.span))) : 0;   // (it used to switch off in one cycle)
    const raw = fwd * (kr ? yb + (ym - yb) * u : ym);   // (a drift's slide: the measured turn)
    yaw = Math.sign(raw) * Math.min(Math.abs(raw), c.brake ? s.capBrake : (c.ycap ?? s.cap));   // Z473 (D1201): ycap — a person's own (automat.js wheelOf)
    if (u > 0 && c.brake) yaw = Math.sign(yaw) * Math.min(Math.abs(yaw), DRIFT.capHb + (1 - u) * (s.capBrake - DRIFT.capHb));
    if (c.yk != null && !c.brake) yaw *= 1 - (1 - c.yk) * (1 - u);   // Z391 (D568): a person's gentler turn at speed (automat.js wheelOf; a slide as measured)
    heading = st.heading + yaw;
    const g0 = c.brake ? s.gh : s.g, gN = kr ? g0 + Math.min(1, kr / JAZDA.kRoll) * Math.max(0, JAZDA.gRoll - g0) * rollMu(c.wheel) : g0;   // (Z353: rolling, it grips)
    const g = u > 0 ? gN + u * ((c.brake ? DRIFT.gBrake : DRIFT.gHold) - gN) : gN;
    const rel = (heading - phi0) * D2R, vl = v1 * Math.cos(rel), vt = v1 * Math.sin(rel) * (1 - g);
    v = Math.hypot(vl, vt); phi = heading - Math.atan2(vt, vl) / D2R; if (u > 0) v += (v1 - v) * DRIFT.keep * u;
  }
  if (p.vcap && v > p.vcap) v = p.vcap;
  return { v, heading, phi: heading + wrap(phi - heading), delta: d, yaw, spin, x: st.x + v * Math.sin(phi * D2R), y: st.y + v * Math.cos(phi * D2R), w: st.w || 0 };
}
const CAM = { hmax: 2.05, gh: 4.34, v0: 0.064, kh: 0.20, ru: 0.047, rd: 0.065, ah: 0.007, G: 14.64, kL: 0.948, R: 0.0666,
  alpha: 1.5, AL: 0.0516, vRe: 0.035, pinE: 1.94, pinN: 1.17 };
// Z118 (Michał 2.12: „kamera … bardziej pochylona — stare furki już to odtwarzały … pochylenie, oddalanie, trzęsienie przy szybkiej
// jeździe”): the old furki camera (furki/packages/client/src/three/Game.ts, read only) — tilt 28° from the vertical (CAM_TILT_DEG), a
// rumble past 300 of its 800 px/s, up to 2.5 px. Here the eye stands south of the point it looks at by E·tan(tilt): what is high
// leans north and the walls facing south show. The zoom with speed stays the measured one above (h 1 → 2.05; the old furki 400 → 760).
const TILT = { deg: 0, on: 6.5 };   // Z132 (Michał 3.12: „pochylenie kamery mi się zupełnie nie podoba”): straight down by default; on: the tilt the settings switch to
// Z202 (Michał 5.12: „w oryginale to była chyba jednak kilka stopni”, OWN): on 6.5° at the measured top, 4.5° standing at the default zoom (was 17°, 11°)
// Z132, second round (Michał 3.12: „Ja dalej chcę pochyloną kamerę … Twoje quasi-3D jest zbyt prymitywne. [Oryginał] robił to lepiej”), measured
// on the demo's own frames (notebook/2026-12-04-H5b-perspective.md): the original looks straight down and never tilts — its "tilt" is a true
// perspective from a low eye, 7.4 levels above the street. A 5-level block's roof stands 3.1× as far from the view's centre as its foot,
// a 3-level one 1.6×; the zoom with speed only scales the picture (the same block keeps its 3.1× zoomed in 1× and out ~4×), the eye stays.
const PERSP = { E: 7.4 };
// Z162 (Michał 4.12: „A model widoku 3D z pochyleniem wymaga dopracowania — domyślna kamera powinna być nieco bardziej oddalona także”, OWN).
// (1) viewH, the drawn zoom: standing, the picture shows F times the measured frame (F 1.25 by default: 7.4 b across, not 5.9 — the original's
// own frame at 0.12 b/c); with speed it still reaches the measured top unchanged (h 2.05: 12.1 b). The camera's numbers above stay (OBS).
// The viewer picks F (the settings' ODDALENIE; kept in the browser); the simulation never reads it: traffic's 'seen' and 'wide' boxes (the
// measured h + 1 b) held the widest drawn frame up to 1.25 (Z203: past it the body boxes, SEEN, at max hold it); the bots keep the measured frame
// (bot: 1) until the AI's metrics are measured with the wider one (with def an intercept no longer beats a plain chase: ai_b6_maneuver_test).
// (2) persS: a point z storeys up is drawn E/(E−z) times as far from the eye's foot — exactly up to 5 storeys (the original's tallest, H5b);
// above, our own 6-storey towers keep the 5th storey's top rate (no storey drawn shorter than the one below): a 6-storey roof 4.37× as far
// as its foot, not 5.29×. The physics' heights stay. (3) the tilt setting: the eye's foot keeps its place in the frame at every zoom, as
// the original's zoom only scales the picture — 0.19 of the way to the frame's bottom edge (Z202; it was half-way at 17°).
// Z203 (Michał 5.12: „Dalej jest lepiej i wolę dalej. Można by zrobić jeszcze o 10–15% dalej”, OWN): DALEJ, the default, 1.4 (12% farther than
// v192's 1.25: 8.3 b across standing), TROCHĘ DALEJ 1.2 (a kept 1.25 or 1.15 is no choice now: the new default); the measured top unchanged.
// The simulation reads only max (traffic's body boxes, SEEN): FAR.on false — v192's 1.25 (the trace's cause check).
const FAR = { on: true };
const VIEWF = { on: true, f: 1.4, def: 1.4, opts: [1, 1.2, 1.4], get max() { return FAR.on ? 1.4 : 1.25; }, top: 5, bot: 1 };   // on: false — v171's camera and drawing
const viewH = (h, F) => (!VIEWF.on || F <= 1 || h >= CAM.hmax ? h : Math.max(h, F + (CAM.hmax - F) * (h - 1) / (CAM.hmax - 1)));   // the sim's h → the drawn one
const persS = (E, z) => { const T = VIEWF.top; return !VIEWF.on || z <= T ? E / (E - z) : E / (E - T) + (z - T) * E / ((E - T) * (E - T)); };   // z up: × this
const persD = (E, z) => { const T = VIEWF.top, d = !VIEWF.on || z <= T ? E - z : E - T; return E / (d * d); };   // its rate up the wall (a storey's drawn height)
const eyeFoot = (cx, cy, E, hv = CAM.hmax) => [cx, cy - E * Math.tan(TILT.deg * D2R) * (VIEWF.on ? hv / CAM.hmax : 1)];   // hv: the drawn zoom (Z162)
const projAt = (ex, ey, E, wx, wy, H) => { const s = persS(E, H); return [ex + (wx - ex) * s, ey + (wy - ey) * s]; };   // a point H storeys up → the ground
const RUMBLE = { v0: 0.21, v1: 0.38, amp: 0.08 };   // b/c: the old furki's 300 and 550 of 800 px/s on our fastest car (0.557 b/c); amp in b
const rumbleOf = (v) => clamp((Math.abs(v) - RUMBLE.v0) / (RUMBLE.v1 - RUMBLE.v0), 0, 1) * RUMBLE.amp;
// Z146 (v160, OWN): the rumble is a smooth wobble on the screen — a knot every 3 steps (render's step + alpha), eased between knots — and no
// longer a new random offset every drawn frame added to the camera (that moved the eye too, so a roof H storeys up jumped E/(E−H) times as far)
const RUMBLE_KNOT = 3;
const wobble = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f), a = u01(h32(i, s, 0x5ab1e)), b = u01(h32(i + 1, s, 0x5ab1e)); return a + (b - a) * u - 0.5; };
function stepCamera(c0, car) {   // v118: car.aim — on the town's rail (rail.js railCam): a height to hold (h) and the point the lead is measured from (E, N)
  const C = CAM, c = { ...c0 }, sp = Math.abs(car.v), vE = sp * Math.sin(car.phi * D2R), vN = sp * Math.cos(car.phi * D2R), A = car.aim;
  const Ht = A && A.h ? A.h : Math.min(C.hmax, 1 + C.gh * Math.max(0, sp - C.v0));
  c.dh += clamp(clamp(C.kh * (Ht - c.h), -C.rd, C.ru) - c.dh, -C.ah, C.ah); c.h += c.dh; if (c.h < 1) { c.h = 1; c.dh = 0; }
  c.run = sp > C.vRe ? c.run + 1 : 0;
  let tE, tN;
  if (sp <= C.vRe) { tE = 0; tN = 0; } else if (c.run === 1) { tE = c.LE; tN = c.LN; } else { tE = C.G * vE; tN = C.G * vN; }
  if (A && !(sp > C.vRe && c.run === 1)) { tE += A.E; tN += A.N; }
  const oE = A ? A.E : 0, oN = A ? A.N : 0;
  const r = C.R * c.h ** C.alpha;
  c.dLE += clamp(clamp(C.kL * (tE - c.LE), -r, r) - c.dLE, -C.AL, C.AL); c.LE += c.dLE;
  c.dLN += clamp(clamp(C.kL * (tN - c.LN), -r, r) - c.dLN, -C.AL, C.AL); c.LN += c.dLN;
  if (Math.abs(c.LE - oE) > C.pinE * c.h) { c.LE = oE + Math.sign(c.LE - oE) * C.pinE * c.h; c.dLE = 0; }
  if (Math.abs(c.LN - oN) > C.pinN * c.h) { c.LN = oN + Math.sign(c.LN - oN) * C.pinN * c.h; c.dLN = 0; }
  return c;
}
