// @furki rank=405 core
// @furki export=KEEP,vehKept,vehRemove,VEHWHY,VEHLOCK,vehFree
// @furki switch=VEHLOCK url=vehlock default=on z=Z232 d=D365 v=v243 — VEHLOCK=0: a vehicle taken out keeps what it held (v242): its junction lock
// @furki switch=VEHLOCK — stays till a car at that junction looks (lockOK's ghost sweep), and its diagonal queue place, a door, a call, a roller's pin (veh_keep.js vehFree)
// furki — framework C, step 1 (PLAN-RAMY.md §3 C, Z232, D335): one shared state of the cars. vehRemove(W, V, why) is the ONLY place a
// vehicle leaves W.veh (V: one vehicle or a list; why: the reason, one of VEHWHY); it asks the KEEP rules first — a vehicle a rule holds for
// that reason stays — and puts every player's car reference right in the same place (P.car, and with it P.drive: players.js carRef; a car
// gone from the world leaves its player with none — what the 8 hand-written 'Q.drive = W.veh.indexOf(Q.car)' did). Adding to W.veh
// (push, concat) stays where it is. zc1_vehctl_test.js holds the ratchet: no 'W.veh = W.veh.filter' nor a splice of W.veh outside this file.
// A KEEP rule: KEEP.def(name, (W, V) => bool, whys) — whys: '*' (every reason) or the list of reasons it guards. The rules are pure (they
// read, never write), so their order never changes the answer; vehKept(W, V, why) gives the first rule that holds (its name) or null.
// What moved here (v241, trace-neutral): the 18 filters of W.veh in 15 files and the 9 exceptions of traffic.js keep() (the town's and the
// estate's recycling of traffic) — the rest of keep() (out of sight, out of the ring, a jam, lost) is the reason itself and stays in traffic.js.
const VEHWHY = ['recycle', 'sunk', 'dorm', 'home', 'release', 'drag', 'meet', 'wed', 'tow', 'roller', 'scene', 'test', 'venue', 'left', 'latka'];   // left: Z231 (D424) veh_left.js
// latka — Z368 (zedyt, D721): the editor's patch laid again — its parked cars out, a board car it takes off (latka_apply.js)
// recycle — traffic out of sight: stuck, lost, out of its ring (traffic.js); sunk — gone under (traffic.js, sim.js SINK); dorm — a vehicle
// sleeps out of the list until a player comes near (wies.js farm, base_army.js pool); home — a unit or a truck done, out of sight (gates.js,
// services.js, jobs.js, base_army.js, police.js, police_eyes.js); release — an arrest's end: his units leave (police.js); drag — the strip's
// racers go home (drag.js); meet — the airfield's meet goes home (airfield.js); wed — the wedding's budget (events_wed.js); tow — a car up
// on the tow truck's platform (tow.js); roller — the asphalt's roller (surface.js); scene, test — a scene's or a test's clearing (scenes.js, testapi.js)
// venue — a place's cars no player took, out of every frame (venue.js venueUnmat, venueTidy)
const KEEP = { rules: [], def(name, pred, whys = '*') {
  if (this.rules.some((r) => r.name === name)) throw new Error(`KEEP.def: ${name} twice`);
  if (whys !== '*' && !(Array.isArray(whys) && whys.every((w) => VEHWHY.includes(w)))) throw new Error(`KEEP.def ${name}: unknown reason in ${whys}`);
  this.rules.push({ name, pred, whys }); } };
function vehKept(W, V, why) { for (const r of KEEP.rules) if ((r.whys === '*' || r.whys.includes(why)) && r.pred(W, V)) return r.name; return null; }
function vehRemove(W, V, why) {   // → the vehicles taken out (in W.veh's order); none — nothing changes
  if (!VEHWHY.includes(why)) throw new Error(`vehRemove: unknown reason ${why}`);
  const L = Array.isArray(V) ? V : [V], go = new Set(L.filter((U) => U && !vehKept(W, U, why))); if (!go.size) return [];
  const out = []; W.veh = W.veh.filter((U) => { if (!go.has(U)) return true; out.push(U); return false; }); if (!out.length) return out;
  for (const Q of W.players || []) { if (Q.car && !W.veh.includes(Q.car)) Q.car = undefined;   // (= Q.drive = W.veh.indexOf(Q.car): -1, no car)
    if (Q.entering && !W.veh.includes(Q.entering.V)) { Q.entering = null; if (Q.foot) Q.foot.walking = false; } }   // z231c repair: the car he climbs into gone
  // (KEEP 'entering' guards only RIDE: one sinking under him went, he climbed on into it — P.car a car out of the world, P.foot null; the next
  // vehRemove left him neither: posOf threw, the host down — mp2_budget dense on zatoka, seed 11, cycle 1880): he stays on his feet by it
  if (VEHLOCK.on) vehFree(W, out); return out;
}
// D365 (zlock, OWN; Rama C step 1 found it, D335): 11 of the 18 old removals never called lockDrop — the car left W.veh still a holder of its
// junction's lock. traffic.js lockOK sweeps such ghosts out, but only when a car comes to that junction's line: till then jx_zones.js jxWatch
// (a committed car waits for an earlier holder) and traffic.js's 'waits for' saw a car that was gone — zlock_leak_probe.js on v242: the town's
// units going home (jobs.js stepJobs, services.js svcRun) left 20 locks in 4 seeds × 2 scenes, one ghost lived 5744 c (miasto). Now what a vehicle
// holds goes with it, whatever the reason and whoever calls: every junction lock it is a holder of (also one whose V.ai was dropped before its
// lock), its place in a diagonal junction's queue (diag_lock.js W.dlkQ), a base's door (gates.js B.occ), a call it was sent to (W.calls c.unit:
// open again), and a roller's pin on a car (crush.js V.crush.by). Each of these had its own lazy sweep (lockOK, dlkOK, stepGates, svcRun) — kept.
const VEHLOCK = { on: CITYSW('vehlock', typeof FURKI_VEHLOCK !== 'undefined' ? FURKI_VEHLOCK : true) };
function vehFree(W, out) {   // vehRemove: what the vehicles taken out held, given back
  const go = new Set(out);
  for (const L of Object.values(W.locks || {})) for (const U of go) L.holders.delete(U);
  for (const U of go) if (U.ai && U.ai.lock) U.ai.lock = null;
  for (const Q of Object.values(W.dlkQ || {})) for (const U of go) Q.delete(U);
  for (const B of Object.values(W.bases || {})) if (B && go.has(B.occ)) B.occ = null;
  for (const c of W.calls || []) if (go.has(c.unit)) c.unit = null;
  for (const V of W.veh) if (V.crush && go.has(V.crush.by)) V.crush.by = null;
}
// The rules. A player's car (also the one he left last, D11) is never taken — whatever the reason (each of the 18 filters kept it already, but
// testapi.js clear, which kept the first player's only); one a player is climbing into — where the old filters said so.
const RIDE = ['recycle', 'dorm', 'drag', 'meet', 'wed', 'left'];
KEEP.def('player', (W, V) => (W.players || []).some((Q) => Q.car === V));
KEEP.def('entering', (W, V) => (W.players || []).some((Q) => Q.entering && Q.entering.V === V), RIDE);
// traffic.js keep() — the traffic's recycling (v57 K25/K29/K31, Z157, Z192): never a burning one, a wreck whose tow truck is coming (unless
// it has held a queue up > 300 c), a service unit on its job, a car leaving the map (it goes by itself), a car without a driver of the
// traffic (parked, a scene's, a player's left behind: scripted, no V.ai)
KEEP.def('towDue', (W, V) => TOWKEEP.on && towDue(W, V) && !(V.blockingT > 300), ['recycle', 'left']);   // (k29 review: a wreck just sprayed, its call comes later — tow.js)
KEEP.def('noAI', (W, V) => !V.ai, ['recycle']);
KEEP.def('burning', (W, V) => V.flameT > 0 || V.burnT > 0 || V.onFire > 0, ['recycle']);
KEEP.def('towCalled', (W, V) => !!V.towCalled && !(V.blockingT > 300), ['recycle']);
KEEP.def('svcJob', (W, V) => !!V.svc && (V.svc.phase !== 'back' || !!(V.cargoCar && !V.cargoCar.t.rare)), ['recycle']);
KEEP.def('exiting', (W, V) => !!(V.ai && V.ai.exit), ['recycle']);   // Z157: at its base's door gates.js takes it — inside, behind the shut door
KEEP.def('brigade', (W, V) => DOUSE.on && (MAPCAP.services || SVC2.on) && !(V.blockingT > 300) && towWaits(W, V), ['recycle']);   // Z192: a burnt-out
// wreck waiting for the fire brigade (crews.js), as one waiting for its tow truck
