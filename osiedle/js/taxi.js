// @furki rank=860 core
// @furki export=TAXI,CABCAR,cabCar,stepTaxi,taxiMeter,taxiHint,rankSlots,taxiWorld,taxiRanks,forceFare,farePed,taxiKerb,TAXISTOP
// @furki switch=TAXI url=taxi default=on z=Z238 d=D194 v=v230 — TAXI=0: the town without its taxis (no ranks, no fares, no town taxis; taxi.js TAXI; the town as v229)
// @furki switch=TAXISTOP url=taxistop default=on z=Z238 d=D196 v=v230 — TAXISTOP=0: a fare gets into a taxi still rolling and out of one in motion again (taxi.js TAXISTOP)
// furki sandbox — Z238 taxi (6.12, od Michała przez ChatGPT, GitHub PR #5 §1: „kradnąc taksówkę, wcielamy się w zawód taksówkarza”; OWN, D194):
// the taxi — the second role on the SAME order contract as the pizza (jobs.js: one definition for the town's drivers and the player, offered →
// taken → transit → done / failed / abandoned, paid exactly once on the host). Data only here: JOBDEFS gets a 'taxi' definition (the vehicle
// VT.TAXI gives the role; the pickup is any building of the map — a person at its kerb hails —, the drop a building 30–100 b off, named by its
// street), the ranks are the board's data (CITY.ranks: by a rail station, a row of cars on the pavement; MAPCAP.taxi), taxis parked there for
// the player (taxiWorld; a rank emptied gets one again unseen — taxiRanks). The FARE is a person: born out of everyone's view at the kerb when
// a player is within TAXI.near b (the town's pedestrian budget, events_town.js evRoom), gone again past TAXI.far unseen; a 'crewman' with
// the order's id in p.fare (cement.js stepCrewPed → stepFarePed; a fright sends him off and back as any crew), in the passengers' beige coat
// (col 'fare'), the arm up. The taxi stops by him (the player: ≤ 2.4 b from the kerb's lane point, still, 12 steps; a town driver: his
// services' leg) — o.board: he walks to it and gets in (gone, taxiIn), the meter runs (o.km: the way driven, capped; the time in transit):
// the pay is 4 zł, 0.5 zł a b and 0.15 zł a second (taxiMeter, the host's; the guest draws o.meter from his frame). At the drop's kerb, still 12 steps, he
// gets out on the kerb's side and walks off; the meter is the pay (jobs.js jobDone: once, only a player). A hard hit (the damage's jump >
// JOBS.knock) or wild driving (a slide: TAXI.fear steps of slip > TAXI.slip°, calming slowly) — he screams, and at the next stop jumps out
// and runs: failed 'strach'. Out of the taxi with him aboard — he gets out, walks off: abandoned, the fare over (not back to the pool); before
// he got in, the order goes back to the pool and he hails on. The town's taxis: the pizza drivers' machinery (jobs.js jobUnit: born unseen in
// the traffic's ring round the players, ≤ JOBS.npc of all orders at once), never sent to a fare a player in a free taxi is within 30 b of.
// TAXI.on = false (build_core.sh TAXI=0, ?taxi=0): the town as v229, trace for trace (no definition planned, no taxi, no fare).
const TAXI = { on: CITYSW('taxi', typeof FURKI_TAXI !== 'undefined' ? FURKI_TAXI : true), near: LIFE.P.taksowki.ring[0], far: LIFE.P.taksowki.ring[1], board: 0.5, gap: 1.3, refill: 120, spare: 2,
  slip: 22, slipV: 0.07, fear: 30, calm: 0.25, jump: 8, perS: 0.15, cps: 23, cap: 1.6, capB: 10, late: 400, pid: 3e6 };
// Z238 fix (D196, OWN, 18.12, found with Z262: z230_ahead red with the taxi on — a fare vanished in view, a passenger popped up in view): he got in
// whenever he was within TAXI.board of a town taxi still rolling to its stop (0.035 b/c), and got out wherever the fare ended — a taxi hit
// at speed (0.31 b/c) threw him out in a panic 1 b off. TAXISTOP: he gets in only at a stopped taxi (|v| < JOBS.stopV), into it (p.car: the
// car he went into, as an officer into his patrol car — police_eyes.js); a town taxi past TAXI.late takes him in by the clock only unseen;
// he gets out only once the taxi stands (a fare ended in motion waits in it: V.fareOut), within 1 b of it, his car known (p.car).
// ?taxistop=0, FURKI_TAXISTOP = false (build_core.sh TAXISTOP=0): as before
const TAXISTOP = { on: CITYSW('taxistop', typeof FURKI_TAXISTOP !== 'undefined' ? FURKI_TAXISTOP : true), side: 1.0 };
// Z265 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „a police car wears a TAXI roof sign over its light bar”): a traffic
// car whose driver drew the taxi archetype (drvmind.js) became a cab — any model, so a police car and a bus of the traffic too (zatoka seed 1:
// a POLICE, seed 7: a BUS); the view put the TAXI box on them and jobRole offered fares in a stolen police car. CABCAR: only a private car of
// the traffic (CABCAR.ids) is a cab.
const CABCAR = { ids: ['B', 'C', 'D'] };
const cabCar = (V) => CABCAR.ids.includes(V.id);   // (stepTaxi: may this traffic car be a taxi driver's cab)
VT.TAXI = { ...VT.B, name: 'taksówka', col: 'taxi', taxi: true, drive: 'rwd' };   // a saloon in yellow with the TAXI sign on its roof (view_jobs.js)
JOBDEFS.push({ id: 'taxi', name: 'kurs taksówką', veh: 'TAXI', flag: 'taxi', pax: true, pool: 16, per: 4, p: 0.8, dist: [30, 100], base: 2400, perB: 45, pay: [4, 0.5],
  wait: 3000, cargo: 'pasażer', gate: () => TAXI.on && MAPCAP.taxi, npcOK: (W, o) => !!farePed(W, o) && !W.players.some((Q) => !Q.foot && Q.car && Q.car.t && Q.car.t.taxi
    && !Q.car.job && Math.hypot(Q.car.st.x - o.from.x, Q.car.st.y - o.from.y) <= JOBS.near),   // (a town taxi only for one hailing; a player in a free
  // taxi near: the fare is his to take)
  txt: { offer: 'Taksówka — przyjmij kurs: K', done: 'kurs zakończony', fail: 'kurs nieudany', wreck: 'taksówka rozbita', quit: 'rezygnujesz z kursu — klient czeka dalej',
    out: 'wysiadasz — pasażer odchodzi, kurs przerwany', ring: ['PASAŻER', 'CEL'] },
  why: { strach: 'pasażer wysiadł przerażony', czas: 'pasażer zrezygnował — za długo', ranny: 'pasażer ranny', kierowca: 'pasażer uciekł' } });
const r3t = (v) => Math.round(v * 1000) / 1000;
const onCarriage = (x, y) => CITYRUNS.some((R) => { const u = R.hz ? x : y, c = R.hz ? y : x; return u >= R.a && u <= R.b && Math.abs(c - R.c) < R.w / 2; });
const taxiWall = (x, y, m) => wetRaw(x, y) || fixedNear(x - m, y - m, x + m, y + m).some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
function taxiKerb(L) {   // a leg's pavement from its lane point toward its building: the kerb (the first step off the carriageway, a little in) and the
  // door (the last free step before the wall) — both rounded; the lane point when none
  const dx = L.bx - L.x, dy = L.by - L.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D; let k = null, d = null;
  for (let s = 0; s <= D; s += 0.1) { const x = L.x + ux * s, y = L.y + uy * s; if (taxiWall(x, y, 0.12)) break; d = [x, y];
    if (onCarriage(x, y)) { k = null; continue; } if (!k) k = [x + ux * 0.2, y + uy * 0.2]; }
  if (k && taxiWall(k[0], k[1], 0.12)) k = d; k = k || d || [L.x, L.y]; d = d || k;
  Object.assign(L, { kx: r3t(k[0]), ky: r3t(k[1]), dx: r3t(d[0]), dy: r3t(d[1]) }); return !!(k && !onCarriage(k[0], k[1])); }
function taxiSpots(o) { const a = taxiKerb(o.from); taxiKerb(o.to); return a; }   // jobs.js jobMake: a fare's kerbs (none off the road: no fare)
function taxiMeter(o, c) {   // the meter (zł): the flag, the way driven with him (capped: no gain in circling), the time in transit (to the limit)
  const d = jobDef(o), km = Math.min(o.km || 0, o.dist * TAXI.cap + TAXI.capB), t = Math.max(0, Math.min(c - (o.tLoad || c), o.lim));
  return Math.round(d.pay[0] + d.pay[1] * km + TAXI.perS * t / TAXI.cps); }
const farePed = (W, o) => W.peds.find((p) => p.fare === o.id) || null;
function farePerson(W, x, y, mode, pid) {   // a fare's person, as crowd.js newPed but no draw of the world's streams: his number from the order (his pace
  // by it, peds_pace.js), the passengers' coat
  const p = paceBorn(W, { x, y, h: 0, spd: CROWD.walk, col: 'fare', mode, lot: LOTS[0], dir: 1, ci: 0, tx: x, ty: y, timer: 0, cool: 0, pid }); W.peds.push(p); return p; }
function fareBorn(W, o, door) {   // the fare at his kerb (door: out of the building's door — a taxi already waits for him)
  const L = o.from, x = door ? L.dx : L.kx, y = door ? L.dy : L.ky, p = farePerson(W, x, y, 'crewman', TAXI.pid + o.id * 2);
  Object.assign(p, { crew: 'crewman', fare: o.id, walking: false, h: Math.atan2(L.x - x, L.y - y) / D2R }); return p; }
function fareGo(W, p, run, from) {   // a fare lets go: a passer-by again (run: in a panic away from `from`)
  p.fare = null; p.crew = null; if (run && p.mode !== 'dead') { request(W, p, 'panic'); p.from = from; p.timer = REACT2.panicT; p.walking = true; }
  else if (p.mode === 'crewman') reroute(p); }
function stepFarePed(W, p) {   // cement.js stepCrewPed: the fare stands at his kerb hailing, walks to the taxi stopped for him, back if it left
  const o = W.jobs && W.jobs.list.find((q) => q.id === p.fare); if (!o || !(o.st === 'offered' || o.st === 'taken')) { fareGo(W, p, false); return true; }
  const V = o.board ? jobVeh(W, o) : null, tx = V ? V.st.x : o.from.kx, ty = V ? V.st.y : o.from.ky, d = steer(W, p, tx, ty, CROWD.walk * (V ? 1.2 : 0.8), V ? 0.05 : 0.08, false);
  if (!V && d < 0.15) { p.walking = false; p.h = Math.atan2(o.from.x - p.x, o.from.y - p.y) / D2R; } return true; }
function taxiSide(V) {   // a spot by the taxi off the carriageway — its right (the kerb's) side first —, else just beside it
  const a = V.st.heading * D2R, nx = Math.cos(a), ny = -Math.sin(a);
  const R = TAXISTOP.on ? TAXISTOP.side : 2;   // (TAXISTOP: within 1 b — by its door)
  for (const s of [1, -1]) for (let r = 0.4; r <= R + 0.01; r += 0.2) { const x = V.st.x + nx * s * r, y = V.st.y + ny * s * r;
    if (!onCarriage(x, y) && !taxiWall(x, y, 0.12)) return [x, y]; }
  return [V.st.x + nx * 0.45, V.st.y + ny * 0.45]; }
function taxiOut(W, o, V, run) {   // the passenger gets out by the taxi and walks off (run: screaming, in a panic away from it)
  if (!V) return null; const [x, y] = taxiSide(V), p = farePerson(W, x, y, 'walk', TAXI.pid + o.id * 2 + 1); reroute(p); if (TAXISTOP.on) p.car = V;
  if (run) { request(W, p, 'panic'); p.from = [V.st.x, V.st.y]; p.timer = REACT2.panicT; p.walking = true; W.sfx.push({ type: 'scream' }); } return p; }
function taxiIn(W, o, V, p) {   // he gets in: gone into the car, the meter starts; a town driver's next leg (jobs.js jobLoad)
  if (p) { p.fare = null; p.crew = null; if (TAXISTOP.on) p.car = V; request(W, p, 'gone'); }
  Object.assign(o, { board: false, hold: 0, km: 0, fear: 0, scared: 0 }); jobLoad(W, o, V); o.meter = taxiMeter(o, W.cycle);
  if (o.by !== 'npc') event(W, 'pick', `pasażer wsiadł — cel: ${o.to.name}`, o.by); }
function taxiEnd(W, o, V, end, why) {   // jobs.js jobEnd: a fare's end — the passenger out of the car (in a panic after a fright), the boarding off
  o.board = false; if (o.st !== 'transit' || o.off != null) return; const run = end === 'failed' ? why !== 'czas' : why === 'kierowca';
  if (TAXISTOP.on && V && !V.sinkT && Math.abs(V.st.v) >= JOBS.stopV) { V.fareOut = { id: o.id, run }; return; }   // (TAXISTOP: out once it stands, stepTaxi)
  taxiOut(W, o, V && !V.sinkT ? V : null, run); }
function taxiLeg(W, o, V) {   // jobs.js jobLeg: a town driver at the kerb — waits for his fare to get in (in by the clock unseen), then at the drop
  const t = W.cycle - V.svc.jobT; if (o.st === 'taken') { o.board = true; const p = farePed(W, o);
    if ((!p && t >= JOBS.load) || (t > TAXI.late && !(TAXISTOP.on && p && !NEAR.out(W, p.x, p.y, 1)))) taxiIn(W, o, V, p); return; }
  if (t < JOBS.load || (TAXISTOP.on && Math.abs(V.st.v) >= JOBS.stopV)) return;   // v243 (TAXISTOP): the drop once it stands — KERBARC creeps a unit at its stop on to
  // the kerb (0.035 b/c); the fare ended in that creep left him in the car past the end (z238 miasto after zf moved the town: 0 by the kerb at the drop)
  o.real = true; o.pay = Math.round(jobDef(o).pay[0] + jobDef(o).pay[1] * o.dist); jobDone(W, o); }   // (he gets out: jobEnd → taxiEnd)
function taxiMine(W, o, P, V) {   // jobs.js jobMine: a player's fare, he in his taxi, no wreck — to the fare, the ride and its meter, the fright, the drop
  const st = V.st, hit = V.dmg - o.dmg > JOBS.knock, stop = Math.abs(st.v) < JOBS.stopV; o.dmg = V.dmg;
  if (W.cycle - o.tTake > o.lim && !o.scared) { jobEnd(W, o, 'failed', 'czas'); return; }
  if (o.st === 'taken') { const at = Math.hypot(st.x - o.from.x, st.y - o.from.y) < JOBS.reach && stop; o.hold = at ? o.hold + 1 : 0; o.board = o.hold >= JOBS.hold; return; }
  o.km = r3t(o.km + Math.abs(st.v)); const wild = Math.abs(wrap(st.phi - st.heading)) > TAXI.slip && Math.abs(st.v) > TAXI.slipV;
  o.fear = r3t(Math.max(0, o.fear + (wild ? 1 : -TAXI.calm))); o.meter = taxiMeter(o, W.cycle);
  if (!o.scared && (hit || o.fear > TAXI.fear)) { o.scared = 1; o.hold = 0; W.sfx.push({ type: 'scream', vol: 1, pan: 0, to: P.id });
    event(W, 'door', 'pasażer krzyczy — wysiądzie, gdy tylko staniesz', P.id); }
  if (o.scared) { o.hold = stop ? o.hold + 1 : 0; if (o.hold >= TAXI.jump) jobEnd(W, o, 'failed', 'strach'); return; }
  const at = Math.hypot(st.x - o.to.x, st.y - o.to.y) < JOBS.reach && stop; o.hold = at ? o.hold + 1 : 0; if (o.hold < JOBS.hold) return;
  o.pay = o.meter; jobDone(W, o); }
function taxiHint(W, o) {   // jobs.js jobHint: the bar for a player's fare (the guest's copy too: the host's meter)
  const left = Math.max(0, Math.ceil((o.tTake + o.lim - W.cycle) / CPS));
  if (o.st === 'taken') return `Taksówka — jedź po pasażera: ${o.from.name} · ${left} s · K: rezygnacja`;
  return `Taksówka — kurs: ${o.meter || 0} zł, cel: ${o.to.name}${o.scared ? ' · pasażer krzyczy!' : ` · ${left} s`} · K: rezygnacja`; }
let RANKS = null;   // the ranks' slots, once per map: [x, y, heading, rank, place in the row]
function rankSlots() { if (RANKS && RANKS.city === CITY.id) return RANKS.list;
  RANKS = { city: CITY.id, list: (CITY.ranks || []).flatMap((R, i) => Array.from({ length: R.n }, (_, k) => { const a = R.h * D2R, s = (k - (R.n - 1) / 2) * TAXI.gap;
    return [r3t(R.at[0] + Math.sin(a) * s), r3t(R.at[1] + Math.cos(a) * s), R.h, i, k]; })) }; return RANKS.list; }
const taxiCar = (s) => ({ id: 'TAXI', t: VT.TAXI, st: { v: 0, heading: s[2], phi: s[2], delta: 0, yaw: 0, spin: 0, x: s[0], y: s[1], w: 0 }, dmg: 0, state: 'ok', fireT: 0, rank: 1 });
function taxiWorld(W) { if (TAXI.on && MAPCAP.taxi) for (const s of rankSlots()) W.veh.push(taxiCar(s)); }   // world_city.js: the ranks' taxis
function taxiRanks(W) {   // an empty slot out of everyone's view gets a taxi: a driverless one left unseen elsewhere, else a new one (≤ the slots + TAXI.spare)
  const held = new Set(W.players.flatMap((Q) => [Q.car, Q.entering && Q.entering.V])), slots = rankSlots();
  const atSlot = (V) => slots.some((s) => Math.hypot(V.st.x - s[0], V.st.y - s[1]) < 0.3);
  for (const s of slots) { if (!NEAR.out(W, s[0], s[1], 1) || W.veh.some((V) => Math.hypot(V.st.x - s[0], V.st.y - s[1]) < 0.9)) continue;
    const mine = W.veh.filter((V) => V.t && V.t.taxi && !V.ai && !V.job);
    const V = mine.find((U) => !held.has(U) && U.state === 'ok' && !atSlot(U) && NEAR.out(W, U.st.x, U.st.y, 1));
    if (V) { Object.assign(V.st, { v: 0, heading: s[2], phi: s[2], delta: 0, yaw: 0, spin: 0, x: s[0], y: s[1], w: 0 }); V.dmg = 0; continue; }
    if (mine.length < slots.length + TAXI.spare) W.veh.push(taxiCar(s)); } }
function stepTaxi(W) {   // jobs.js stepJobs, last: the fares' people (born, gone, hurt, getting in), the ranks — the host only
  if (!TAXI.on || !MAPCAP.taxi) return; const J = jobState(W);
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.ai && !V.cab && V.ai.drv && V.ai.drv.arch === 'taxi' && cabCar(V)) V.cab = 1; }   // (Z265: CABCAR)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.fareOut && (V.sinkT != null || Math.abs(V.st.v) < JOBS.stopV)) {   // TAXISTOP: a fare ended in motion gets out now it stands
    if (V.sinkT == null) taxiOut(W, V.fareOut, V, V.fareOut.run); V.fareOut = null; } }   // (a taxi driver's car of the traffic: a cab — taken, the role)
  for (let j$0 = 0, A$0 = J.list; j$0 < A$0.length; j$0++) { const o = A$0[j$0]; if (o.def !== 'taxi') continue; const p = farePed(W, o);
    if ((o.st !== 'offered' && o.st !== 'taken') || o.off != null) { if (p) fareGo(W, p, false); continue; }
    if (p && (p.mode === 'dead' || p.mode === 'carried' || p.mode === 'burning')) { p.fare = null; p.crew = null; jobEnd(W, o, 'failed', 'ranny'); continue; }
    if (!p) { if (o.board && o.by !== 'npc') fareBorn(W, o, true);   // (a town taxi takes him in by the clock: taxiLeg)
      else if (W.players.length && NEAR.of(W, o.from.kx, o.from.ky).d <= TAXI.near && NEAR.out(W, o.from.kx, o.from.ky, 1) && evRoom(W, 1)) fareBorn(W, o, false);
      continue; }
    if (!o.board && (!W.players.length || NEAR.of(W, p.x, p.y).d > TAXI.far) && NEAR.out(W, p.x, p.y, 1)) { p.fare = null; p.crew = null; request(W, p, 'gone'); continue; }
    const V = o.board ? jobVeh(W, o) : null; if (V && p.mode === 'crewman' && Math.hypot(p.x - V.st.x, p.y - V.st.y) < TAXI.board
      && !(TAXISTOP.on && Math.abs(V.st.v) >= JOBS.stopV)) taxiIn(W, o, V, p); }   // (TAXISTOP: only at a stopped taxi)
  if (W.cycle % TAXI.refill === 0) taxiRanks(W); }
function forceFare(W, from, to, seed = 1) {   // the dev scenes and tests: a hailing fare now from building point `from` to `to` ([x, y]), his person there
  const i = JOBDEFS.findIndex((d) => d.id === 'taxi'), o = jobMake(W, i, seed | 0, W.cycle, { from, to }); if (!o) return null;
  o.forced = true; jobState(W).list.push(o); fareBorn(W, o, false); return o; }
