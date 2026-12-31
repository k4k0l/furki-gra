// @furki rank=305 core
// @furki export=GAZ,SKRET,RESP,RUSZ,JAZDA,autoLong,autoTop,launchG,turnParams,turnOf,turnYaw,rollMu,wheelMu
// @furki switch=GAZ url=gaz default=on z=Z353 d=D499,D508,D509,D510,D534,D535,D536,D537 v=zjazda — GAZ=0: the measured pedal (a key: all or nothing), the measured
// @furki switch=GAZ — coast (a car loses half its speed in under a second), no automatic: no creep, no gears, ↓ brakes and reverses at once (v247)
// @furki switch=RESP url=resp default=on z=Z391 d=D568 v=zresp — RESP=0: pulling away the pedal's ramp alone (no bite, no launch), the measured
// @furki switch=RESP — wheel's pace, the small circle at every speed and full yaw at speed (v251: a slow pull-away, a sharp turn — Z391)
// @furki switch=RUSZ url=rusz default=on z=Z426 d=D850 v=zjaz — RUSZ=0: as v267 — pulling away the bite (4 weak steps), reverse only after 0.8 s
// @furki switch=RUSZ — on the brake key at a stop and then the pedal's ramp, forward after reversing the same (Z426: over a second)
// @furki phase=turnParams | F3 ruch pojazdów | oba | w pętli aut (Z353, D500): profil auta z najmniejszym kręgiem jego typu (czysta; SKRET wył.: ten sam)
// @furki switch=SKRET url=skret default=on z=Z353 d=D500 v=zjazda — SKRET=0: the measured turn — every class of a profile the same curve
// @furki switch=SKRET — (yaw = d·ymax·(1 − e^(−v/vs)): a sports car's smallest circle 3.4 b across, a three-point turn on a 3 b street; v247)
// furki — Z353 (Michał 22.12 00:23: „Bardziej realistyczne sterowanie - samochód szybko zwalnia, nie ma bezwładności w sensie, że gazu by jechać
// szybko w ogóle nie trzeba trzymać cały czas! Wystarczy się rozpędzić - także potrzebujemy lepszego operowania gazem. A co do skrętów -
// zawracanie sportowym autem "na trzy" to nie jest przesada? Może mamy za duże te promienie skrętu, by czuć lepiej samochód - celem jest
// upakowanie możliwie prawdziwej i jednocześnie zabawnej fizyki!”; 01:13: „to wszystko powinny być automaty ;) … Zaimplementuj”; D499–D503,
// D508–D511, OWN, to his veto). The longitudinal step of a person's car with an automatic gearbox (its controller: automat.js jazdaCtl):
// GAZ (D508): the pedal floored, the car speeds up and tops out exactly as measured (model.js stepLong: v(1 − k − kt) + a); off the pedal it
// rolls on — instead of the measured k·v the air's drag and the engine's braking, both growing with speed: one curve for every class over its
// top speed u = v/top (D537, the review of Z353: the first fit's rolling and engine terms cr + eb·v lost a fifth of the town speed in ~1.1 s, so
// holding 40 % of the top speed took ↑ a third to half the time): a step loses top · (u0 + u2·u² + u3·u³) (COAST below; OWN, to Michał's veto):
// at top speed it keeps ~77 % after a second and half after ~4 s (v247: 44 %, 0.9 s), at 40 % of it a fifth goes in ~3.1 s, at 20 % in ~3.9 s,
// and from 40 % it is down to the creep (D) in ~30 s — off the gas it rolls on in town and still runs down; between, the pedal's force share blends the two
// (autoLong). D509: in a gear with the brake off the car creeps (a torque converter: ~6 km/h, AUTO.creep in automat.js); the pedal's force
// below the kickdown detent is 0.85·depth^0.7 (a progressive pedal), floored all of it (D510). D509: the service brake (↓ in D, ↑ in R) is a pedal too — its
// share blends the measured brake step in; it never turns the car round (the gear does: automat.js). The handbrake as measured.
// Only a person's car has this (sim.js tick, the guest's prediction predict.mjs, the own car's frame own[19]: town.mjs) — traffic, the
// police, the bots and every controller press keys without it (no c.gear): they drive as measured to the last digit (z353_jazda_test (5)).
// SKRET (D500): the turn of a car's wheels as a car's — the bicycle model with understeer, yaw = d · v / R(v), R(v) = R0 · (1 + (v/vu)²): R0 the
// smallest circle's radius at a crawl per class (RADIUS: sports 0.95 b ≈ 4.8 m, a car 1.0, the slow C 1.1, the bus 2.15 — the game's 1 b ≈ 5 m:
// a 0.9 b car is 4.5 m), vu the speed past which it widens, fitted per profile so the curve meets the measured turn (yaw = d·ymax·(1 − e^(−v/vs)))
// in the middle of the car's range; the car turns by whichever is harder, so at speed it turns exactly as v247 (the measured cap per step, the
// AI's corners and the slides as they were: stable) and only at a crawl tighter — the measured cars' smallest circles were 3.4 b (A), 2.8 (B)
// and 2.7 (C) across. A type whose RADIUS is above its profile's measured (a van, an ambulance, a fire engine on profile C: 1.35 b) keeps the
// measured. Rolling on that circle the tyres grip (the measured grip g → gRoll 0.75 by the circle's share): the nose no longer leads the path by
// the measured ~2.4 × the turn a step — that slip, past the drift mode's 8° (D17, on by default), made every full-lock turn on the gas a slide,
// and with the tighter turn it spun out at 0.2 b/c (z99_test's tyre line). A drift's slide, the handbrake (and its extra hb, capBrake) and
// speed past the crossing: the measured turn and grip — a handbrake turn swings and slides as in v247. Like the automatic, only a person's car
// (automat.js jazdaCtl gives his keys c.wheel; the guest's prediction the same): the bots' driving (bot_drive.js, ai_b5_drive_test — its autopilot took
// 705 steps on a route of 532 with it), the police's chase and every controller are tuned on the measured turn and keep it (D500).
// Z391 (D568; Michał 23.12 12:56 after v250/v251: „Samochód stał się bardzo mało responsywny. Dziwnie długo czasu zajmuje mu ruszenie z miejsca.
// Dodatkowo skręcanie jest bardzo gwałtowne - czy może reagować delikatniej?”; OWN, to his veto): RESP — a person's car only (the AI as measured).
// Pulling away (automat.js A.pa: the steps ↑ is held in D since the car stood or crept, under TC.v0): the first TC.n steps are the converter's
// bite — TC.b0 b/c, then × TC.q a step (the same in every class, at most the measured force: it moves within 2 steps, and a key's tap of 1–4
// steps only lets it go — it creeps on, a nudge at a light or a hedge; the stick: its own pedal if deeper); held past them it pulls as v249's
// key, the whole measured force, and rolling (over TC.vb) below TC.u of the top speed the converter's boost on top: × (1 + TC.k · d · grip · (1 − v / (TC.u · top))),
// at most TC.cap (d: what the foot asks for — a held key 1, the stick its pedal's share; grip: rollMu of the ground under the wheels, a tractor's
// own traction kept — none on a field, sand or mud); the gearbox shifts as floored meanwhile. The pedal itself (the HUD, the sound, the
// burnout's share, a press while rolling) keeps v251's ramp; R (reversing) as v251. The wheel (automat.js wheelOf): full lock in WHEEL.in s at
// a standstill growing to WHEEL.in1 from WHEEL.fin of the top speed on (or the measured pace if gentler), back in WHEEL.out; the small circle of
// D500 kept up to WHEEL.k0 b/c (the U-turn on a 3 b street, A and B at 0.1 b/c) and faded to the measured turn by WHEEL.k1 (car A's town speed —
// there it had turned +57 % harder than v249; the circle's grip kept); above WHEEL.u0 of the top speed the yaw cut by up to WHEEL.yk (model.js
// stepPlanar c.sd, c.kf, c.yk; a slide and the handbrake as measured).
const RESP = { on: CITYSW('resp', typeof FURKI_RESP !== 'undefined' ? FURKI_RESP : true),
  TC: { v0: 0.018, n: 4, b0: 0.009, q: 0.6, k: 3, u: 0.5, cap: 1.4, vb: 0.005 },   // b/c (under v0: standing or creeping); the bite's steps, its first b/c a step,
  // decay; the boost (over vb b/c: rolling)
  WHEEL: { in: 0.15, in1: 0.22, fin: 0.5, out: 0.1, u0: 0.4, yk: 0.2, k0: 0.1, k1: 0.16 },   // s to full lock (a standstill, from fin of the top), back; the yaw cut; b/c
  // Z473 (D1201, Michał 28.12 22:29 „Tylko o 10 i już”; from Z465 „samochodem trudno się kieruje”): a person's yaw cap, a profile's share — the sports
  // car A 10 % gentler at speed (its measured 9.7 °/step → 8.73: at full lock as measured up to ~0.28 b/c, 10 % less from ~0.32 b/c on); bots and
  // the traffic drive the measured A, RESP off (?resp=0) is v251's
  capK: { A: 0.9 },
  tq: new Map() };   // (tq: a profile's top speed, once per profile: autoTop)
// Z426 (D850; Michał 26.12 13:42 after v267: „Samochody teraz reagują zbyt wolno - żeby zacząć jechać lub cofać... zajmuje to pewnie ponad sekundę.
// Co sprawia, że na początku auto jest w ogóle nieresponsywne.”; OWN, to his veto): RUSZ — the automatic eats no reaction. Measured (zjaz,
// z426_rusz_test): ↑ from a stop moved 0.05 b only in the 4th step (the bite: TC.n weak steps), ↓ from a stop — or from the car he got into —
// nothing for 0.8 s (D534's HOLD on the brake key, then R) and then the reverse pedal's ramp: 22–26 steps (~1 s) to 0.02 b, forward again after
// reversing 37–41 steps (~1.7 s); and the board's start flight (view_intro.js) ate the first key. Now: the key that means the other way, pressed
// (up the step before: a fresh press, automat.js kp) standing — the car he got into, one leant on a wall on the gas, one the auto-hold keeps
// after he let ↓ go — shifts at once (P → R too); pressed rolling under RUSZ.roll (the creep, a roll after he let go) it brakes at once and
// shifts the moment the car stands; held through the stop from driving it shifts after RUSZ.pause (a beat to see it stand). A gear the brake
// key turned is on trial: let go before its key was held RUSZ.commit at a stretch, the car brakes and stands held (D534: a tap at a light, ↓
// held a moment past the stop, never creep off backwards); held longer it is a reverse (let go: it rolls on, as v267's past 0.8 s + its ramp).
// The bite is gone — a held key pulls with the whole measured force
// from the first step (as v249's key; the converter's boost of D568 once it rolls) and in R the same (the reverse's measured force, no boost).
// The pedal itself (the HUD, the sound, the burnout) keeps its ramp; traffic, the police and the bots as measured.
const RUSZ = { on: CITYSW('rusz', typeof FURKI_RUSZ !== 'undefined' ? FURKI_RUSZ : true), pause: 0.25, roll: 0.05, commit: 0.75, cap: 1.2, a0: 0.01, tap: 0.3 };   // s: held through a
  // stop from driving, then the other gear; b/c: slower — the key brakes at once and turns it as it stands; s: a gear on trial till its key is held so long
  // at a stretch (let go before: held); the boost's cap; b/c²: to the creep's pace; s: forward on trial — let go within a tap held, longer it drives (D903) (OWN)
const GAZ = { on: CITYSW('gaz', typeof FURKI_GAZ !== 'undefined' ? FURKI_GAZ : true) }, SKRET = { on: CITYSW('skret', typeof FURKI_SKRET !== 'undefined' ? FURKI_SKRET : true) };
const JAZDA = { COAST: { u0: 0.0003, u2: 0.0025, u3: 0.011, BUS: { cr: 0, ca: 0, eb: 0.003, cb: 0 } },   // D537: a step's loss over the top speed (u = v/top); b/step²: the bus
  // its measured k, 0.3 %/step — it always rolled on (cr rolling, ca·v² air, eb·v the engine, cb·v³)
  cq: new Map(),   // (a profile's coast terms, once per profile: coastOf)
  VU: { A: 0.328, B: 0.25, C: 0.427, BUS: 0.333 },   // b/step: the profile's understeer speed (R doubles at vu; it meets the measured turn at A 0.4, B 0.25, C 0.25, bus 0.3)
  RADIUS: { A: 0.95, B: 1, D: 1, POLICE: 1, C: 1.1, VAN: 1.45, AMB: 1.4, ICE: 1.35, FIRE: 1.8, SWAT: 1.55, FORK: 0.75, ROLLER: 1.35, BUS: 2.15 },
  rk: { A: 1.06, B: 1.05, C: 1.22, BUS: 1.17 },   // a type not in RADIUS: rk · its length
  gRoll: 0.75, kRoll: 0.25,   // rolling on the wheels' circle the tyres grip: the measured grip g → gRoll by the circle's share kr (all of it at kRoll)
  mu0: 0.6,   // … on dry hard ground (μ 1, wheelMu); on grass (0.85) part of it, on a field (0.58), sand or mud none — they slide as v247 (z240_field_test)
  down0: { bk: 0, b0: 0.007, ar: 0.007, kr: 0.05 }, byT: new Map(), bySteer: new Map(), rT: new Map() };   // (down0: car B's, a profile without)
for (const k of Object.keys(JAZDA.VU)) if (PARAMS[k]) JAZDA.bySteer.set(PARAMS[k].steer, { k, R0: JAZDA.RADIUS[k], vu: JAZDA.VU[k] });   // (a profile's own: model.js PARAMS)
function autoLong(v, back, c, p, turn) {   // model.js stepPlanar for a person's automatic (c.gear: 1 D, −1 R, 0 P) → the speed along the travel
  const kc = p.steer.kc * turn, q = coastOf(p), dn = p.down || JAZDA.down0, gd = c.gear || 0;
  if (!gd) return c.brake ? Math.max(0, v * (1 - p.k - kc - p.kb)) : v * (1 - p.k - kc);   // P: the car you just got into, as v247 untouched (z300's parked car)
  const s = v < 1e-9 ? gd : back ? -1 : 1, flip = s !== (back ? -1 : 1), along = gd === s, g = autoForce(c.gas || 0), push = gd < 0 ? dn.ar : p.a;
  let v1;
  if (c.brake) v1 = along ? Math.max(0, v * (1 - p.k - kc - (gd > 0 ? (p.kt || 0) * g : 0) - p.kb) + push * g) : v * (1 - p.k - kc - p.kb) - push * g;   // (the handbrake as measured)
  else { const off = Math.max(0, v - q.cr - (q.ca + q.cb * v) * v * v - q.eb * v - kc * v), cr = c.creep ? AUTO.creep : null;
    const kick = RUSZ.on && c.pa ? (typeof c.pedal === 'number' ? Math.max(g, autoForce(Math.min(1, Math.max(0, c.pedal)))) : 1) : null;   // D850: a held key
    // pulling away (either gear): all its force — the stick its own pedal
    if (along) { const held = gd > 0 ? v * (1 - p.k - kc - (p.kt || 0)) + p.a : v * (1 - dn.kr) + dn.ar;   // floored: as measured (R: the reverse's)
      const o = cr ? Math.max(off, Math.min(cr.v, v + cr.a)) : off, gl = gd > 0 && c.pa ? launchG(g, v, p, c.lmu ?? c.wheel, c.pa, c.pedal, held - o) : kick ?? g;   // D509: the
      // creep; D568: pulling away (D850: in R too)
      v1 = o + gl * (held - o); if (kick != null) v1 = Math.max(v1, Math.min(v + RUSZ.a0, cr ? cr.v : 0)); }   // (D850: a held key gets the creep's pace at once)
    else { v1 = off - push * (kick ?? g) - (cr ? cr.a : 0); if (kick != null && cr) v1 = Math.min(v1, Math.max(v - RUSZ.a0, -cr.v)); } }   // against the gear (rolled back in
    // D, on in R): the pedal and the creep slow it, then turn it round (D850: a held key — at the floor's pace: off a wall he leant on)
  if (c.bp && v1 > 0) { const br = Math.max(0, v * (1 - p.k - dn.bk) - dn.b0); v1 = v1 > br ? v1 + c.bp * (br - v1) : v1; }   // D509: the service brake
  else if (c.bp) v1 *= 1 - c.bp;   // (it never turns the car round: the gear does, automat.js)
  return flip ? -v1 : v1; }   // (standing: the gear's way)
function autoTop(p) {   // a profile's measured top speed (undamaged: its type's profile; the cap) — once per profile
  let t = RESP.tq.get(p.steer); if (t != null) return t; const b = JAZDA.bySteer.get(p.steer), o = (b && PARAMS[b.k]) || p;
  t = Math.min(o.vcap || Infinity, o.a / (o.k + (o.kt || 0))); RESP.tq.set(p.steer, t); return t; }
function launchG(g, v, p, mu, h, an, f) {   // D568: the force share pulling away, h steps into it (an: the touch stick's pedal, else the key; f: all the force)
  const T = RESP.TC, key = typeof an !== 'number', b = Math.min(1, (T.b0 * Math.pow(T.q, h - 1)) / Math.max(f, 1e-9));   // (the bite: the same b/c in every
  if (h <= T.n && !RUSZ.on) return key ? b : Math.max(g, b);   // class; the stick pushed deeper: its own pedal; D850: no bite)
  const d = key ? 1 : autoForce(Math.min(1, Math.max(0, an)));   // (what the foot asks for: a held key all of it)
  const boost = v > T.vb ? T.k * d * rollMu(mu) * Math.max(0, 1 - v / (T.u * autoTop(p))) : 0;   // (held back — a wall, a car in the way: no boost, it
  return Math.max(g, Math.min(RUSZ.on ? RUSZ.cap : T.cap, d * (1 + boost))); }   // pushes as v249's key)
function coastOf(p) {   // a profile's coast terms (D537): its own (the bus) or the one curve over its measured top speed (a / (k + kt), the cap)
  let q = JAZDA.cq.get(p.steer); if (q) return q; const b = JAZDA.bySteer.get(p.steer), C = JAZDA.COAST, o = (b && PARAMS[b.k]) || p;   // (undamaged: model.js engineParams)
  const top = Math.min(o.vcap || Infinity, o.a / (o.k + (o.kt || 0)));
  q = (b && C[b.k]) || { cr: C.u0 * top, ca: C.u2 / top, eb: 0, cb: C.u3 / (top * top) }; JAZDA.cq.set(p.steer, q); return q; }
function turnOf(p) {   // a profile's turn (R0, vu) — a type's (turnParams) or its profile's own; null: the measured turn
  return !SKRET.on ? null : p.R0 != null ? p : JAZDA.bySteer.get(p.steer) || null; }
function turnParams(p, T) {   // sim.js, predict.mjs: the profile with the type's smallest circle (cached for an undamaged one)
  if (!SKRET.on || !T || !p || !p.steer) return p; const R0 = radiusOf(T), b = JAZDA.bySteer.get(p.steer); if (!b || R0 == null) return p;
  if (p === PARAMS[T.p]) { let o = JAZDA.byT.get(T); if (!o) JAZDA.byT.set(T, (o = { ...p, R0, vu: b.vu })); return o; }
  return { ...p, R0, vu: b.vu }; }
function radiusOf(T) { if (JAZDA.rT.has(T)) return JAZDA.rT.get(T);   // (once per type)
  const k = Object.keys(VT).find((n) => VT[n] === T), b = JAZDA.bySteer.get((PARAMS[T.p] || {}).steer);
  const R = k && JAZDA.RADIUS[k] != null ? JAZDA.RADIUS[k] : b ? JAZDA.rk[b.k] * T.L : null; JAZDA.rT.set(T, R); return R; }
function wheelMu(V, W) {   // the ground's grip under the four wheels now (0–1; wheels.js wheelGround, slip.js slipMu; W null: the guest's — the frame's wet road V.wet)
  if (typeof KOLA === 'undefined' || !KOLA.on) return 1; const w = tunWet(V, W ? (typeof wetOf === 'function' ? wetOf(W) : 0) : V.wet || 0); let m = 0;
  for (const [x, y] of wheelsAt(V.st, V.t)) m += slipMu(tunIn(V) ? null : wheelGround(x, y, w), w); return m / 4; }   // (D1519: a rail tunnel's floor)
const rollMu = (mu) => Math.min(1, Math.max(0, ((mu ?? 1) - JAZDA.mu0) / (1 - JAZDA.mu0)));   // the rolling grip on soft ground: none below mu0 (sand, mud, a field)
function turnYaw(tp, d, v) {   // degrees a step at wheel d (−1…1) and speed v: v / R(v) (model.js stepPlanar takes it where it beats the measured)
  return d * v / (tp.R0 * (1 + (v / tp.vu) * (v / tp.vu))) / D2R; }
