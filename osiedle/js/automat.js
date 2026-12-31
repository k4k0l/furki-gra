// @furki rank=306 core
// @furki export=AUTO,jazdaCtl,wheelOf,autoNew,autoStep,autoForce,gearsOf,autoWire,autoUnwire,autoLabel,RAMPA
// @furki switch=RAMPA url=rampa default=on z=Z442 d=D895,D1021 v=zlanE — RAMPA=0: the gas pedal's ramp as Z353 built it (sports 0.8 s to the floor,
// @furki switch=RAMPA — a car 1.0, the slow car 1.1, vans, trucks and the bus 1.2: pressed again while rolling it wakes over ~1 s); on: every ramp × 0.4
// @furki phase=jazdaCtl | F3 ruch pojazdów | oba | w pętli aut (Z353, D499, D509, D510): auto gracza-człowieka — automat: pedały z klawiszy, bieg, obroty (V.at; GAZ), przyczepność gruntu (SKRET)
// furki — Z353, Michał 22.12 01:13: „to wszystko powinny być automaty ;) sprawdź jak ludzie opisują wrażenia z jechania automatem? Jak symulować
// głębokość wciśnięcia klawisza jazdy jak pedału gazu? Jak odtworzyć wrażenie że by jechać samochodem i nim manewrować nie trzeba cały czas
// trzymać wciśniętego gazu? Czasem wystarczy się rozpędzić i tylko czasem go lekko wciskać by utrzymać prędkość. Zaimplementuj” (D499, D509, D510, OWN,
// to his veto). How drivers describe an automatic (Wikipedia „Idle creep”, BeamNG / Live for Speed keyboard-throttle threads, an open-world
// game's „Smooth Throttle” mod): let the brake go in D and the car creeps at a walking pace; off the gas it rolls on and a light touch holds the speed; floor it
// and it kicks down a gear; hold the brake at a stop and it goes into reverse. A key is all or nothing, so the keyboard games give it depth by
// time: a held key presses the pedal down over ~1 s, a tap is a shallow press, let go it comes up in ~0.3 s. Here (a person's car only: sim.js
// tick and the guest's prediction call jazdaCtl; traffic, the police, the bots and every controller keep the measured keys — z353_jazda_test):
// D499 / D509 — the pedals from the keys: in D ↑ is the gas and ↓ the brake, in R the other way round; the gas pedal goes down at the class's pace
// (RAMP: sports 0.8 s to the floor, a car 1.0, the slow car 1.1, vans, trucks and the bus 1.2) and up in 0.3 s; the brake pedal down in 0.25 s,
// up in 0.15 s; an analog control (the touch stick, c.pedal 0–1: how far the held key's way is pushed) sets the pedal itself. In D or R with no
// handbrake the car creeps (creep: up to 0.014 b/step ≈ 6 km/h, reached in ~0.8 s; jazda.js autoLong); the car you get into stands in P (as
// v247, no creep) until your first ↑ or ↓. D534 (the review: at a light you could not stand still — let go of ↓ and it crept off): braked to
// a stop (≤ vStop on the brake key) the car is held (A.ah, an auto-hold as many automatics have it): let go of ↓ and it still stands, the
// creep waits; the gas key lets it go (then let go — it creeps). Standing on only the brake key for HOLD (0.8 s) it shifts: D → R, R → D.
// D850 (Z426, jazda.js RUSZ): a fresh press of the brake key at a standstill shifts at once, held through the stop after RUSZ.pause; the new
// gear on trial till its key is held RUSZ.commit (let go before: the brake, held).
// D510 — the gearbox: per class N gears over the top speed, an up-shift at an rpm that rises with the pedal (a light foot shifts at ~45 % of the
// range, floored at ~95 %), a down-shift when the lower gear's rpm falls below its own line, and the kickdown: the pedal past KD (92 %) drops
// gears while the lower one stays under 90 % of the red line — and only past KD the pedal gives the whole measured force (below it 0.85·g^0.7:
// a progressive pedal, as most cars map it — a light foot already pulls, so pressing ↑ now and then holds the speed; autoForce).
// rpm (V.at.rpm: the gear's over the speed, at least the torque converter's idle-to-stall with the pedal) eases
// through a shift over SHIFT; the engine sound follows it (sound.js SND.gear before SND.update). The gears change no force: floored, the car
// runs the measured curve (top speed and acceleration as v247, the pedal's ramp added).
const AUTO = { RAMP: { A: 0.8, B: 1, C: 1.1, BUS: 1.2, VAN: 1.2, FIRE: 1.2, SWAT: 1.2, ROLLER: 1.2, ICE: 1.2, FORK: 1.2, AMB: 1.1 },   // s to the floor (OWN)
  up0: 0.3, bDown: 0.25, bUp: 0.15, HOLD: 0.8, vStop: 0.004, KD: 0.92, kPart: 0.85, prog: 0.7, SHIFT: 0.3,   // s; b/step; the kickdown detent; below it 0.85·g^0.7
  creep: { v: 0.014, a: 0.0008 },   // b/step: ~6 km/h at 1 b ≈ 5 m and 23 steps/s; per step² (OWN)
  GEARS: { A: { N: 5, idle: 900, stall: 3000, red: 7000 }, B: { N: 4, idle: 800, stall: 2600, red: 6200 }, C: { N: 4, idle: 750, stall: 2300, red: 5600 },
    BUS: { N: 4, idle: 600, stall: 1500, red: 2600 } },   // rpm per profile (OWN: a petrol car, a diesel bus)
  byT: new Map() };
// D895 (zlanE, the drive audit of 27.12, OWN — to Michał's veto, Z353 built the pedal at his wish): every time the gas is let go while driving
// (a corner, a gap in the traffic) the pedal came back over its whole ramp — car A pressed again 0.5 s after letting go at 96 km/h gained +3 km/h
// in the first quarter second, where the full force gives ~+16. RAMPA: every class's ramp (AUTO.RAMP and the rows' rampa — pojazdy.js, naczepa.js)
// × k: A 0.32 s, B 0.4, C and the ambulance 0.44, vans, trucks and the bus 0.48 — for a press while rolling (at or over RESP.TC.v0, A.pa 0: the
// key was not held since the car stood or crept). Pulling away (A.pa > 0) keeps Z353's ramp: there the held key already pulls with the whole
// force (jazda.js launchG, RUSZ's kick), so the ramp only made the pedal's own picture — the HUD, the sound, a tap's nudge and what is left when
// the key is let go (z353, z391: a tap at a light still only lets the car go, it creeps). The pedal still comes up in up0; with RESP off
// (?resp=0, v251's pull-away) there is no A.pa and the ramp is Z353's everywhere. ?rampa=0: the ramp as Z353 built it.
const RAMPA = { on: CITYSW('rampa', typeof FURKI_RAMPA !== 'undefined' ? FURKI_RAMPA : true), k: 0.4 };   // (k: the ramp's share; read every step — a test can flip it)
const autoForce = (g) => (g >= AUTO.KD ? 1 : g > 0 ? AUTO.kPart * Math.pow(g, AUTO.prog) : 0);   // the pedal's share of the measured force: past the kickdown detent all of it
function gearsOf(T) {   // a type's gearbox: its profile's rpm, the top speed of each gear (and R) — once per type
  let G = AUTO.byT.get(T); if (G) return G; const p = PARAMS[T.p] || PARAMS.B, b = JAZDA.bySteer.get(p.steer), base = AUTO.GEARS[b ? b.k : 'B'] || AUTO.GEARS.B;
  const vmax = Math.min(p.vcap || Infinity, p.a / (p.k + (p.kt || 0))) * 1.05, dn = p.down || JAZDA.down0, k = Object.keys(VT).find((n) => VT[n] === T);
  G = { ...base, tops: Array.from({ length: base.N }, (_, i) => vmax * Math.pow((i + 1) / base.N, 0.75)), rTop: (dn.ar / dn.kr) * 1.05,
    up: 1 / (((k && AUTO.RAMP[k]) || AUTO.RAMP[b ? b.k : 'B'] || 1) * CPS), down: 1 / (AUTO.up0 * CPS) };
  AUTO.byT.set(T, G); return G; }
const autoNew = (o) => ({ dir: 0, n: 1, ped: 0, bp: 0, hold: 0, rpm: 0, sh: 0, ah: 0, pa: 0, rv: 0, kp: 0, ...o });   // P, the first gear, the pedals up (tests: autoNew({ dir: 1, ped: 1 }))
function autoStep(A, V, c) {   // a step of a person's keys c on the automatic A of car V (its speed before the step) → A changed
  const G = gearsOf(V.t), v = V.st.v, back = Math.abs(wrap(V.st.heading - V.st.phi)) > 90, an = typeof c.pedal === 'number' ? Math.min(1, Math.max(0, c.pedal)) : null;
  if (!A.dir && (c.throttle || c.back)) { A.dir = 1; A.n = 1; while (A.n < G.N && v > 0.75 * G.tops[A.n - 1]) A.n++; }   // P → D at the first key (rolling: its gear)
  let gas = A.dir < 0 ? c.back : c.throttle, brk = A.dir < 0 ? c.throttle : c.back;
  const turn = () => { A.dir = -A.dir; A.hold = 0; A.ped = 0; A.bp = 0; A.n = 1; A.rv = RUSZ.on ? 1 : 0; [gas, brk] = [brk, gas]; };   // (the other way's gear;
  // rv: a gear on trial, D850)
  if (RUSZ.on && A.dir && brk && !gas && !A.hold && !(A.kp & (A.dir < 0 ? 1 : 2)) && v < RUSZ.roll) A.hold = -1;   // D850 (Z426): the brake key just
  // down (up the step before: kp), standing or rolling slowly — the brake at once, the other way's gear the moment it stands (let go before: held, D534)
  if (A.dir && v < AUTO.vStop && brk && !gas) { A.ah = 1; if (A.hold < 0 || ++A.hold >= (RUSZ.on ? RUSZ.pause : AUTO.HOLD) * CPS) turn(); }
  else if (!(A.hold < 0 && brk && !gas)) A.hold = 0;   // standing on the brake key: held (D534), and past HOLD the other way's gear (D850: past
  // RUSZ.pause, held through a stop from driving)
  if (A.dir && v < AUTO.vStop && A.bp > 0 && !gas) A.ah = 1;   // (stopped with the pedal still on its way up: let go the moment it stood — held too)
  if (A.rv) { if (gas) { if (++A.rv > RUSZ.commit * CPS) A.rv = 0; } else if (A.dir < 0 || A.rv <= RUSZ.tap * CPS + 1) { A.ah = 1; A.rv = 1; } else A.rv = 0; }
  // D850: a gear on trial (the brake key turned it at a stop) — let go before its key was held RUSZ.commit at a stretch: the brake, it stands held, and
  // the next press is on trial again (a tap at a light, ↓ held past the stop, ↓ tapped again and again: never creeps off). D903: forward (D after
  // a reverse) only a tap (≤ RUSZ.tap) is held — held longer the car is driving away: let go, it rolls on and the trial is over (feathering ↑)
  if (gas) A.ah = 0;   // (the gas key lets the held car go)
  A.pa = RESP.on && gas && (A.dir > 0 || (RUSZ.on && A.dir < 0)) && (A.pa || v < RESP.TC.v0) ? Math.min(A.pa + 1, 99) : 0;   // D568: the steps the gas
  // key is held since pulling away in D (D850: in R too)
  const up = RAMPA.on && RESP.on && !A.pa && v >= RESP.TC.v0 && (A.dir > 0 || RUSZ.on) ? G.up / RAMPA.k : G.up;   // D895: pressed while rolling (not
  // pulling away: A.pa 0) — the shorter ramp (in R only with RUSZ: without it R has no A.pa, ?rusz=0 stays v267's)
  A.ped = gas ? (an != null ? an : Math.min(1, A.ped + up)) : an != null ? 0 : Math.max(0, A.ped - G.down);   // (from a standstill or the creep; jazda.js launchG)
  A.bp = brk ? (an != null ? an : Math.min(1, A.bp + 1 / (AUTO.bDown * CPS))) : an != null ? 0 : Math.max(0, A.bp - 1 / (AUTO.bUp * CPS));
  if (A.hold < 0 && brk && an == null) A.bp = 1;   // (D850: rolling slowly the key brakes at once)
  const pe = A.pa > (RUSZ.on ? 0 : RESP.TC.n) && an == null ? 1 : A.ped;   // D568: pulling away on a held key the box shifts as floored (its force: jazda.js launchG)
  const e = autoForce(pe), span = G.red - G.idle, rpmIn = (n) => (G.red * v) / G.tops[n - 1];
  if (A.sh > 0) A.sh--;
  else if (A.dir > 0 && !back) {
    if (A.n < G.N && rpmIn(A.n) > G.idle + span * (0.35 + 0.6 * pe)) { A.n++; A.sh = Math.round(AUTO.SHIFT * CPS); }   // up: later the deeper the pedal
    else if (A.n > 1 && (rpmIn(A.n - 1) < G.idle + span * (0.2 + 0.45 * pe) || (pe >= AUTO.KD && rpmIn(A.n - 1) < 0.9 * G.red))) {   // down; the kickdown
      A.n--; A.sh = Math.round(AUTO.SHIFT * CPS); } }
  if (A.dir <= 0 || back) A.n = 1;
  const want = Math.max(A.dir < 0 ? (G.red * v) / G.rTop : rpmIn(A.n), G.idle + (G.stall - G.idle) * (A.dir ? e : 0));
  A.rpm = Math.min(G.red, A.sh > 0 && A.rpm ? A.rpm + (want - A.rpm) * 0.35 : want); if (RUSZ.on) A.kp = (c.throttle ? 1 : 0) | (c.back ? 2 : 0);
  return A; }   // (a shift: the needle eases over; D850: kp — the keys this step, for the next one's fresh press)
function wheelOf(V, c) {   // D568 (RESP, Z391): a person's wheel this step → { sd: the wheel's position, yk: the yaw's share at speed, kf: the small circle's
  // share (model.js stepPlanar takes all three)
  const s = (PARAMS[V.t.p] || PARAMS.B).steer, W = RESP.WHEEL, v = V.st.v, d0 = V.st.delta || 0, t = c.steer || 0, f = v / (gearsOf(V.t).tops.at(-1) / 1.05);
  const tin = W.in + (W.in1 - W.in) * Math.min(1, f / W.fin);   // (s to full lock: in at a standstill, in1 from fin of the top speed on)
  const back = t === 0 || t * d0 < 0, rate = back ? Math.max(s.rr + s.rv * v, 1 / (W.out * CPS)) : Math.min((d0 ? s.r : s.rr) + s.rv * v, 1 / (tin * CPS));
  const u = Math.min(1, Math.max(0, (f - W.u0) / (1 - W.u0))), kf = Math.min(1, Math.max(0, (W.k1 - v) / (W.k1 - W.k0)));   // (the yaw cut above u0; the circle k0 → k1 b/c)
  const ck = RESP.capK[V.t.p];   // Z473 (D1201): a profile's share of the yaw cap for a person (jazda.js RESP.capK)
  return { sd: d0 + Math.sign(t - d0) * Math.min(Math.abs(t - d0), rate), yk: 1 - W.yk * u, kf, ...(ck ? { ycap: s.cap * ck } : null) }; }
function jazdaCtl(V, c, W, person) {   // sim.js tick, predict.mjs stepCar: a person's keys → his automatic's pedals and gear, his wheels' grip
  if (!person && c.drift && c.brake && RECZNY.on) { if (V.at) V.at = null; return { ...c, rzOff: 1 }; }   // D1024: a bot's brake in the drift mode — the drift's drag
  // (Z452's RECZNY is a person's handbrake: model.js stepPlanar reads rzOff; bots press drift and brake to slow for a corner — ai_b5 level 4: 315 steps vs 280)
  if (!person || V.t.boat || !(GAZ.on || SKRET.on || RESP.on)) { if (V.at) V.at = null; return c; }   // (bots, traffic, the police: the measured keys)
  const wh = SKRET.on ? wheelMu(V, W) : 1, rs = RESP.on ? wheelOf(V, c) : null;   // (D568: the wheel)
  if (!GAZ.on) { if (V.at) V.at = null; return { ...c, ...rs, ...(SKRET.on ? { wheel: wh } : null) }; }
  const A = autoStep(V.at || (V.at = autoNew()), V, c);
  return { ...c, throttle: A.dir > 0 && A.ped > 0 ? 1 : 0, back: A.dir < 0 && A.ped > 0 ? 1 : 0, gear: A.dir, gas: A.ped, fwd: A.dir > 0 && c.throttle ? 1 : 0, bp: A.ah ? 1 : A.bp, creep: A.dir && !A.ah ? 1 : 0,
    wheel: wh, ...rs, ...(A.pa ? { pa: A.pa } : null), ...(RESP.on && V.t.trac ? { lmu: 1 - (1 - wh) * (1 - V.t.trac) } : null) }; }   // (held, D534: the brake on, no creep; D568: a tractor's grip)
// (fwd — zpoj, D662: the ↑ key held in D, the gas going down, not a pedal still easing up — nitro.js nitroGas)
// (the keys' meaning after the gearbox: throttle — the engine pushes forward, back — it pushes in reverse; the brake pedal is bp — what the wheels,
// the sand, a burnout and a drift read (model.js burnStep, beach.js sandStep, wheels.js) is what the car does, not which arrow is down: in R ↑ brakes)
const autoWire = (A) => (A && (A.dir || A.ped || A.bp) ? [A.dir, A.ped, A.bp, A.hold, A.n, A.sh, Math.round(A.rpm),
  A.ah ? 1 : 0, A.pa, ...(A.rv || A.kp ? [A.rv, A.kp] : [])] : 0);   // town.mjs own[19] (D534: the hold; D568: the steps pulling away)
// ztech (Z420, D1425): the pedals exact — rounded to 0.001 the guest's ramp ran a hair under the host's (0.739 + k·1/23 against 0.7391…), and a car
// wedged at a wall on throttle and brake popped out on the host a beat before the prediction (mp3 seed 7 with the keys' ramp); rpm only sounds
const autoUnwire = (a) => (Array.isArray(a) ? autoNew({ dir: a[0], ped: a[1], bp: a[2], hold: a[3], n: a[4], sh: a[5], rpm: a[6], ah: a[7] ? 1 : 0, pa: a[8] || 0,
  rv: a[9] || 0, kp: a[10] || 0 }) : null);   // predict.mjs rebase (D850: rv, kp)
const autoLabel = (A) => (!A || !A.dir ? 'P' : (A.dir < 0 ? 'R' : `D${A.n}`) + (A.ah ? ` · stoi (${A.dir < 0 ? '↓' : '↑'} rusza)` : ''));   // the gear as the HUD shows it (D534: held)
