// @furki rank=780 core
// @furki export=DOUSE,MEDIC,MEDJAZD,ROADJOB,stepRoadJobs,roadStart,roadEnd,medicWork,douseCalls,towWaits,CREWHURT,crewCalm,crewLoss
// @furki switch=MEDJAZD url=medjazd default=on z=Z286 d=D2121 v=v276 — MEDJAZD=0: the ambulance stands out its job's timer after its paramedics are back in,
// @furki switch=MEDJAZD — stands 150 steps behind the hurt driver's car before it turns round, they walk straight to its back door (crews.js, services_town.js; as v275)
// @furki switch=MEDOBJ url=medobj default=on z=Z286 d=D2180 v=v277 — MEDOBJ=0: the ambulance stops right behind the hurt driver's car and, done, only turns round or waits
// @furki switch=MEDOBJ — behind it, never drives round it (pas_blok.js, omijanie.js, services.js; as v276; off with MEDJAZD=0 too)
// furki sandbox — Z192 (Michał 5.12: „Samochody służb tylko w przypadku policji mają załogę, która wychodzi. Straż pożarna powinna do każdego
// zniszczonego-spalonego samochodu przyjechać przynajmniej raz siknąć wodą… Z karetki powinni wychodzić sanitariusze by zebrać przynajmniej
// zwłoki! xD Albo pozbierać krwawe członki po wybuchu. Zapomniałeś też dodać ubranej w pomarańczowe kamizelki ekipy remontowe!”), all OWN:
// DOUSE — a burnt-out wreck (collide.js explode) is a fire call of its own until a fire engine has sprayed it once (a call that lapsed comes
//   back, three times at most): on the job the cannon wets it 40 steps (a wreck still burning is put out first) and the engine stays till then
//   (600 steps at most); the tow truck leaves it to the brigade up to 3000 steps after the blast. The estate only: the town has no fire
//   station (gates.js cityBases — the police and the depot's garbage truck, sweeper and tow truck).
// MEDIC — on its job the ambulance's two paramedics (white, the second in green) get out at its back with a stretcher, walk to each body and
//   bit within 3.5 b of the call (W.bodies — the dead lie there), kneel 14 steps by it — it goes on the stretcher, gone from the ground with
//   the bits 0.75 b round it — then back to the ambulance and in, at a brisk walk; after 260 steps they pick no more and walk back (the
//   ambulance holds its lane: the queue behind it — traffic_regress counts > 600 c), after 420 the job ends anyway, the rest as before.
// ROADJOB — the town's road works: every 1600–3200 steps (at most 2 at a time) a job starts on a pavement 8–22 b from a player, out of
//   everyone's sight: four cones round the spot, a crew of 2–3 (cement.js crewman); it lasts 1400 steps, then the crew packs up — cones and
//   crew go out of sight (or 1200 steps later), a lighter patch stays. Every crew wears orange vests (view_crews.js, drawn by the mode).
//   Z239 (D161): a second kind of road crew works at the sewers' manholes on the world's calendar, keyed by W.seed (sewer.js stepSewer, W.sewer.jobs);
//   these pavement jobs keep their v225 key (the Z192 / Z245 crews as they were).
// Each .on = false: the services as in v188, byte for byte.
const DOUSE = { on: true, wet: 40, towWait: 3000, every: 25, maxT: 600, tries: 3 };
// v276d (D2121, OWN — to his veto; Z286's leftover, D1958 „powrót do karetki bez zmian”): after the job — (1) both paramedics back in through its
// back door, it goes at once (it stood out its job's timer, ~220 steps, everyone inside); (2) held on its way back by a car nobody drives — the
// hurt driver's it parked behind — it turns round after MEDJAZD.stuck steps (services_town.js townBlocked; SVC2.stuck, 150, before); (3) their walk
// back goes round the cars between them and its back door (pas_blok.js pasReach, the hurt driver's way, D1958), not straight into a car's side
const MEDJAZD = { on: CITYSW('medjazd', typeof FURKI_MEDJAZD !== 'undefined' ? FURKI_MEDJAZD : true), stuck: 20 };
// v277b (D2180, OWN — to his veto; Z286, D2121's leftover): done with a hurt driver, the ambulance stood up to ~600 steps behind his car when it
// could not turn round (a 3 b street: its half circle does not fit, drvmind.js turnRoom; the other lane busy) — it had stopped at the queue's
// gap behind his car (0.5 b nose to bumper) and, a unit, never went round a broken-down car as the traffic does (omijanie.js, pas_blok.js
// pasSkip). MEDOBJ: (1) its stop for a hurt driver is gap b more behind his car (pas_blok.js pasMedSb → services.js addCall → services_town.js
// cityCallEdge, still clear of the junctions); (2) on its way back it pulls out round his car like the traffic round a broken-down one, when the
// other lane is clear (omijanie.js omijTarget, its eased arc); while it is not clear it stays a queue behind his car — its turn round as
// D2121 (services_town.js townBlocked); its nose at his car and still not out (stuck steps): no more pulling out for again steps
const MEDOBJ = { on: MEDJAZD.on && CITYSW('medobj', typeof FURKI_MEDOBJ !== 'undefined' ? FURKI_MEDOBJ : true), gap: 1.0, stuck: 40, again: 200 };
const MEDIC = { on: true, r: 3.5, sweep: 0.75, pick: 14, walk: 0.08, gap: 0.5, max: 8, giveUp: 120, home: 260, maxT: 420, old: 1.6, back: 600, reach: 0.4 };   // (back: M2, D570; reach: D1595)
const ROADJOB = { on: true, every: [1600, 3200], max: 2, near: LIFE.P.roboty.born[0], far: LIFE.P.roboty.born[1], last: 1400, pack: 1200, apart: 15, crew: [2, 3], keep: 8 };
Object.assign(RND, { ROAD: 9 });   // (rnd.js: each purpose its own stream)
// Z245 (Michał 8.12: „Ekipa remontowa jest nieśmiertelna i nieczuła na strzały.”, OWN): CREWHURT — the workers of every crew (crewman: the
// town's road works, the estate's pavement crew, the paramedics) are people like the others. A fist knocks one down (weapons.js FISTLESS kept
// them out); a shot fired within 3 b sends them off as it does a walker (weapons.js scare), a blowing-up car within 6 b into a panic (peds_react.js
// panic), an armed wanted player near them away (witness.js stepTownFear); one killed sends the rest within 6 b running from the body, and his
// road or pavement crew leaves the job — passers-by from then on, the road job packing up out of sight with no patch; a dead worker's body
// stays where he fell when his van's job ends (cement.js swept him away with the crew). Shots, cars and blasts killed them before as well.
const CREWHURT = { r: 6 };
const crewCalm = (p) => p.mode === 'crewman';   // a worker at his work takes fright as a calm walker does
function crewLoss(W, p) {   // collide.js kill, before he is dead: a worker killed — the rest run from him, his own crew leaves the job
  if (!(p.road || p.home || p.medic)) return;
  for (const q of W.peds) { if (q === p || q.mode === 'dead' || q.mode === 'gone') continue;
    if ((p.road && q.road && q.job === p.job) || (p.home && q.home === p.home)) q.crew = null;   // his own crew, wherever: a passer-by after the fright
    if ((q.mode === 'crewman' || (q.mode === 'flee' && q.job)) && Math.hypot(q.x - p.x, q.y - p.y) < CREWHURT.r) {   // (one sent off by the same shot: running now)
      request(W, q, 'panic'); q.from = [p.x, p.y]; q.timer = REACT2.panicT; q.walking = true; } }   // (modes.js request: a threat outranks both)
  if (p.road && p.job && !p.job.done) { p.job.quit = true; p.job.end = Math.min(p.job.end, W.cycle); } }   // (stepRoadJobs: packs up out of sight)
// ---- DOUSE (the estate's fire brigade) ----
const unwet = (W, V) => V.state === 'wreck' && V.wreckAt != null && !V.doused && V.sinkT == null && W.veh.includes(V);
function douseCalls(W) {   // services.js stepServices: every wreck still to be sprayed has an open fire call of its own
  if (W.cycle % DOUSE.every) return;
  for (const V of W.veh) if (unwet(W, V) && !V.air && (V.douseN || 0) < DOUSE.tries && !W.players.some((Q) => !Q.foot && Q.car === V)
    && !W.calls.some((c) => !c.done && c.kind === 'fire' && c.ref === V) && addCall(W, 'fire', V.st.x, V.st.y, V)) V.douseN = (V.douseN || 0) + 1;
}
const douseHold = (W, car) => DOUSE.on && !!car && unwet(W, car);   // firetruck.js: the cannon turns on it
function douseKeep(W, S) { if (!douseHold(W, S.call.ref)) return false; S.douseT = (S.douseT || 0) + 1; return S.douseT < DOUSE.maxT; }   // services.js: stays on the job
const towWaits = (W, V) => DOUSE.on && unwet(W, V) && W.cycle - V.wreckAt < DOUSE.towWait && !wrakWBramie(W, V);   // tow.js: the brigade first (D3142: wrak_brama.js)
function douseJet(W, J) {   // firetruck.js stepCannon: a fire engine's jet on a cold wreck — 40 steps in it and it is done
  for (const V of W.veh) { if (!unwet(W, V) || V.flameT > 0 || V.burnT > 0 || inJetW(W, J, V.st.x, V.st.y, V.t.W / 2) == null) continue;
    V.wetT = (V.wetT || 0) + 1; if (V.wetT >= DOUSE.wet) { V.doused = true; event(W, 'door', 'strażacy polali wrak — tak na wszelki wypadek'); } }
}
// ---- MEDIC (the estate's ambulance) ----
const MEDICTXT = { amb: ['karetka zabrała poszkodowanego', 'sanitariusze zebrali, co zostało — karetka odjeżdża na sygnale', 'sanitariusze zginęli — karetka odjeżdża bez nich',
  'sanitariusze wysiadają z noszami'], karawan: ['karawan zabrał zmarłego', 'karawaniarze zebrali, co zostało — karawan odjeżdża powoli', 'karawaniarze zginęli — karawan odjeżdża sam',
  'karawaniarze w czerni wysiadają z noszami'] };   // (M8, zpoj D663: the hearse's undertakers work as the paramedics — pojazdy_zad.js)
const medicTxt = (V, k) => (V.t.karawan ? MEDICTXT.karawan : MEDICTXT.amb)[k];
function medicWork(W, V) {   // services.js, each step of the ambulance's job → true: the job waits for its crew
  const S = V.svc, c = S.call; if (!S.medic && medicsOut(W, V)) return true;
  if (!S.medic) { medicSweep(W, c); event(W, 'door', medicTxt(V, 0)); S.medic = { end: true }; return false; }   // (nobody to collect)
  const M = S.medic; if (M.end) return false; const out = [M.a, M.b].filter((q) => W.peds.includes(q) && q.mode !== 'dead' && q.mode !== 'gone' && q.medic);   // (a dodge: still out)
  if (out.length && W.cycle - M.c0 < ragMedT(W, c, MEDIC.maxT, RAGSIM.med.max)) return true;   // (Z303, D401)
  if (out.length && BRON.on && W.cycle - M.c0 < ragMedT(W, c, MEDIC.maxT, RAGSIM.med.max) + MEDIC.back && out.some((q) => !NEAR.out(W, q.x, q.y, 1))) {
    M.k = 'home'; return true; }   // M2 (D570): past the limit, in a player's sight, they walk back in — z162: Z343's parts flew further, they vanished where they stood
  for (const q of out) { q.medic = 0; q.crew = null; request(W, q, 'gone'); } M.end = true; const lost = [M.a, M.b].every((q) => q.mode === 'dead');
  if (MEDJAZD.on && !out.length && !lost) S.workT = 0;   // (D2121: all back in — it goes now, services.js)
  if (!lost) medicSweep(W, c, [M.a, M.b]);   // zfix241 (D353): never its own crew's bodies; with both of them killed nobody collects anything
  event(W, 'door', medicTxt(V, lost ? 2 : M.n ? 1 : 0));
  return false; }
function medicsOut(W, V) {   // the first step on the job: with somebody to collect, its two get out at its back with the stretcher
  const S = V.svc, c = S.call; if (!W.bodies.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < MEDIC.r) && !(PASRANNY.on && pasRanni(W, c, MEDIC.r).length)) return false;   // (Z286: a hurt driver)
  const a = V.st.heading * D2R, bx = V.st.x - Math.sin(a) * (V.t.L / 2 + 0.25), by = V.st.y - Math.cos(a) * (V.t.L / 2 + 0.25);
  const mk = (k) => { const s = k ? 0.2 : -0.2, [x, y] = pushOutCircle(bx + Math.cos(a) * s, by - Math.sin(a) * s, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
    p.medic = k + 1; p.col = k ? 'medic2' : 'medic'; p.unit = V; p.load = 0; p.crew = 'crewman'; p.car = V; return p; };   // (crew: back to it after a dodge — sim.js
  // reroute; zfix241, D353: p.car — out of this car, as medicIn's way back in, the taxi's fare and the angry driver)
  S.medic = { a: mk(0), b: mk(1), k: 'go', t: 0, c0: W.cycle, n: 0, tgt: null, tT: 0, skip: [] }; event(W, 'door', medicTxt(V, 3)); return true; }
function medicSweep(W, c, crew = []) {   // the end of the job: what lies within 1.6 b of the call goes too (as the ambulance did before Z192)
  // zfix241 (D353, OWN): z162_popin-wieś (seed 23, east, step 991) — a car killed both paramedics by their ambulance; the job ended (nobody out) and
  // its sweep took their bodies, in the player's view: two people gone where they lay. Nobody carried them: they lie as anyone killed
  for (const p of W.peds) if (p.mode === 'dead' && !crew.includes(p) && Math.hypot(p.x - c.x, p.y - c.y) < MEDIC.old) request(W, p, 'gone');
  W.bodies = W.bodies.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) >= MEDIC.old); }
const medicDoor = (V) => { const a = V.st.heading * D2R; return [V.st.x - Math.sin(a) * (V.t.L / 2 + 0.2), V.st.y - Math.cos(a) * (V.t.L / 2 + 0.2)]; };
function medicHome(W, p, V) {   // D2121: back to the ambulance's back door → [x, y, at the door] — round the cars between (pas_blok.js pasReach: its rear bumper)
  const D = medicDoor(V), A = MEDJAZD.on && PASRANNY.on ? pasReach(W, { V }, p, [3]) : null, at = Math.hypot(D[0] - p.x, D[1] - p.y) < 0.3;
  return A && !A[2] ? [A[0], A[1], at] : [D[0], D[1], at]; }
function medicNext(W, p, M) {   // the nearest body or bit within 3.5 b of the call, not given up on (none, or 8 carried: home)
  const c = p.unit.svc.call; if (M.n >= MEDIC.max && !(RAGSIM.on && ragMedLeft(W, c))) return null; let best = null, bd = 1e9;   // (Z303, D401: a body begun is finished)
  for (const b of W.bodies) { if (M.skip.includes(b) || (Math.hypot(b.x - c.x, b.y - c.y) >= MEDIC.r && !(RAGSIM.on && ragMedNear(b, c)))) continue;   // Z303 (D401): its parts too
    const d = Math.hypot(b.x - p.x, b.y - p.y) - (RAGSIM.on && b.pup && b.pup.got ? 50 : 0); if (d < bd) { bd = d; best = b; } }   // (a body begun: its parts first)
  if (PASRANNY.on) for (const r of pasRanni(W, c, MEDIC.r)) { const d = Math.hypot(r.x - p.x, r.y - p.y); if (!M.skip.includes(r) && d < bd) { bd = d; best = r; } }   // (Z286: his door)
  return best; }
// D1958 (v275i): where the paramedic walks for b — a body: to it; a hurt driver (pas_blok.js pasReach): round his car to the free door or bumper
// [x, y, final, gx, gy, key] (key: the ring point, null for a body)
const medicAim = (W, p, b) => (b.ranny && PASRANNY.on && pasReach(W, b, p)) || [b.x, b.y, true, b.x, b.y, null];
const medicOff = (W, p, b) => { const A = medicAim(W, p, b); return Math.hypot(A[3] - p.x, A[4] - p.y) > MEDIC.reach; };
const medicHas = (W, b) => W.bodies.includes(b) || (!!b.ranny && !b.done);   // (Z286: a hurt driver at his door, pas_blok.js)
function medicPick(W, p, M, b) {   // on the stretcher: the body and the bits round it, gone from the ground; the dead person with it
  if (b.ranny) { pasRannyPick(W, b); M.n++; p.load = M.n; W.sfx.push({ type: 'carry', x: b.x, y: b.y }); return; }   // (Z286: out of his car, pas_blok.js)
  const on = W.bodies.filter((q) => q === b || Math.hypot(q.x - b.x, q.y - b.y) < MEDIC.sweep); W.bodies = W.bodies.filter((q) => !on.includes(q));
  if (RAGSIM.on) ragMedPicked(W, M, on);   // Z303 (D401): the bodies count their parts (ragsim.js)
  for (const q of W.peds) if (q.mode === 'dead' && Math.hypot(q.x - b.x, q.y - b.y) < MEDIC.sweep) request(W, q, 'gone');
  if (!(RAGSIM.on && b.part)) M.n++; p.load = M.n; W.sfx.push({ type: 'carry', x: b.x, y: b.y }); }
// v231 fix E (D205, OWN, 18.12, found with z162_popin_test red on the town with the festival on): a paramedic back in through the ambulance's
// back door (≤ 0.3 b of it, the ambulance ≤ 1.1 b off) was gone with no car of his — in a player's view the same as one vanishing where he
// stood. MEDICCAR: he gets into his own ambulance (p.car = p.unit, as the officer into his car, police_eyes.js, and the taxi's fare, taxi.js
// TAXISTOP) — a ped boarding the car beside him. No switch: no step changes (he is gone either way; the name is read only as he goes)
function medicIn(W, p) { p.medic = 0; p.crew = null; if (p.unit) p.car = p.unit; request(W, p, 'gone'); }   // back in the ambulance
function stepMedic(W, p) {   // cement.js stepCrewPed: the lead (1) walks and picks; his mate (2) carries the stretcher's other end 0.5 b behind
  const V = p.unit, S = V && V.svc, M = S && S.medic;
  if (!M || M.end || !W.veh.includes(V) || !V.ai || (M.a !== p && M.b !== p)) {   // the ambulance gone (stolen, lost): off he walks, a passer-by now
    p.medic = 0; p.unit = null; p.crew = null; request(W, p, 'flee'); p.car = { st: { x: V ? V.st.x : p.x, y: V ? V.st.y : p.y - 1 } }; p.timer = 60; return true; }
  if (p.medic === 2) { const A = M.a, alone = !W.peds.includes(A) || A.mode === 'dead' || A.mode === 'gone' || !A.medic;
    let tx, ty, at = false;
    if (alone) [tx, ty, at] = medicHome(W, p, V); else { const dx = p.x - A.x, dy = p.y - A.y, d = Math.hypot(dx, dy) || 1; tx = A.x + dx / d * MEDIC.gap; ty = A.y + dy / d * MEDIC.gap; }
    const d = steer(W, p, tx, ty, MEDIC.walk * 1.3, 0.04, false); if (alone && (MEDJAZD.on ? at : d < 0.3)) medicIn(W, p); return true; }
  if (M.k === 'go' && W.cycle - M.c0 >= ragMedT(W, p.unit.svc.call, MEDIC.home, RAGSIM.med.home)) { M.k = 'home'; M.tgt = null; }   // (Z303: parts left — longer)   // (time's up: what is left the ambulance sweeps)
  if (M.k === 'go') { if (M.tgt && !medicHas(W, M.tgt)) M.tgt = null; if (!M.tgt) { M.tgt = medicNext(W, p, M); M.tT = 0; M.wk = null; } if (!M.tgt) M.k = 'home'; }
  if (M.k === 'go') { const A = medicAim(W, p, M.tgt), d = steer(W, p, A[0], A[1], MEDIC.walk, A[2] ? 0.18 : 0.04, false);
    if (A[5] != null && (A[5] !== M.wk || d < M.dmin - 0.01)) { M.wk = A[5]; M.dmin = d; M.tT = 0; }   // (D1958: round the hurt driver's car — given up only when stuck)
    if (A[2] && d < 0.25) { M.k = 'pick'; M.t = MEDIC.pick; } else if (++M.tT > MEDIC.giveUp) { M.skip.push(M.tgt); M.tgt = null; } }   // (out of reach: the next)
  else if (M.k === 'pick' && M.tgt && medicOff(W, p, M.tgt)) M.k = 'go';   // (D1595: scared off mid-pick — back to it first)
  else if (M.k === 'pick') { p.walking = false; if (M.tgt) p.h = Math.atan2(M.tgt.x - p.x, M.tgt.y - p.y) / D2R;
    if (--M.t <= 0) { if (M.tgt && medicHas(W, M.tgt)) medicPick(W, p, M, M.tgt); M.tgt = null; M.k = 'go'; } }
  else if (M.k === 'home') { const [tx, ty, at] = medicHome(W, p, V), d = steer(W, p, tx, ty, MEDIC.walk, 0.04, false); if (MEDJAZD.on ? at : d < 0.3) medicIn(W, p); }
  return true; }
// ---- ROADJOB (the town's road works) ----
const roadGap = (W, k) => ROADJOB.every[0] + Math.floor(u01(h32(RND.ROAD, W.cycle, k)) * (ROADJOB.every[1] - ROADJOB.every[0]));
const roadAlive = (W, p) => W.peds.includes(p) && p.mode === 'crewman';
function stepRoadJobs(W) {   // sim.js tick, the town: a job starts now and then, its crew works, it ends and packs up out of sight
  const J = W.roadJobs || (W.roadJobs = []); if (W.roadT == null) W.roadT = W.cycle + roadGap(W, 0);
  if (W.cycle >= W.roadT && W.players.length) { W.roadT = W.cycle + roadGap(W, 1); if (J.filter((j) => !j.done).length < ROADJOB.max) roadStart(W, J); }
  for (const j of J) if (!j.done && W.cycle >= j.end && (NEAR.out(W, j.x, j.y, 2) || W.cycle >= j.end + ROADJOB.pack || !j.crew.some((p) => roadAlive(W, p)))) roadEnd(W, j);
  if (J.length > ROADJOB.keep) W.roadJobs = J.filter((j) => !j.done); }
function roadStart(W, J, at) {   // a pavement spot 8–22 b from a player, out of everyone's sight, not by another job: cones, then the crew
  // (at — Z379, zport D514: a given spot { x, y, l, ci }, a stretch of cracked pavement: kit_town.js townCracks)
  let k = 0; const R = () => u01(h32(RND.ROAD, W.cycle, 100 + ++k)), P = W.players[Math.floor(R() * W.players.length)], me = posOf(W, P);
  const s = at || cityPedSpot(W, R, me, ROADJOB.near, ROADJOB.far, false); if (!s || J.some((j) => !j.done && Math.hypot(j.x - s.x, j.y - s.y) < ROADJOB.apart)) return null;
  if (GATES.on && onDrive(W, s.x, s.y)) return null;   // (never on a base's driveway, gates.js)
  const rg = ringOf(s.l), a = rg[s.ci], b = rg[(s.ci + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, al = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], ac = [al[1], -al[0]];
  const j = { x: s.x, y: s.y, c0: W.cycle, end: W.cycle + ROADJOB.last, done: false };
  j.cones = [-1, 1].flatMap((sa) => [-0.2, 0.2].map((so) => { const [x, y] = freeSpot(s.x + al[0] * sa * 0.8 + ac[0] * so, s.y + al[1] * sa * 0.8 + ac[1] * so, PROP.cone.r);
    return addProp(W, 'cone', x, y); }));
  const n = ROADJOB.crew[0] + (R() < 0.5 ? 0 : ROADJOB.crew[1] - ROADJOB.crew[0]);
  j.crew = Array.from({ length: n }, (_, i) => { const u = (i - (n - 1) / 2) * 0.3, [x, y] = pushOutCircle(s.x + al[0] * u, s.y + al[1] * u, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
    p.job = j; p.road = true; p.crew = 'crewman'; return p; });
  J.push(j); return j; }
function roadEnd(W, j) {   // packed up: cones and crew gone, a lighter patch where they worked
  for (const q of j.cones) q.gone = true; for (const p of j.crew) if (roadAlive(W, p)) request(W, p, 'gone'); else p.crew = null;   // (Z245: one
  // still running or down then walks on — he went back to a finished job and stood there)
  if (!j.quit) { (W.patches = W.patches || []).push({ x: j.x, y: j.y, t: W.cycle }); while (W.patches.length > CEM.keepPatch) W.patches.shift(); } j.done = true; }   // (Z245: left unfinished — no patch)
