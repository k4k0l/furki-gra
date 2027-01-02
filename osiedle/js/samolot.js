// @furki rank=922 core
// @furki export=SAMOL,samolotIn,samolotStep,samolotSleep,samolotNew
// @furki switch=SAMOLOT url=samolot default=on z=Z512 d=D2525,D2526 v=v281 — SAMOLOT=0: the old crop-duster as v280 — nobody gets in, it only flies its timetable
// furki — Z512 (Michał 31.12 01:49–02:11: „Stary samolot powinien być wsiadalny i poruszać się jak bardzo wolny samochód, bez możliwości
// startu.”; v281g, D2525–D2526, OWN): the old airfield's crop-duster (airfield.js DUSTER — its timetable flights) is, while it stands parked in its
// open hangar and somebody is near the airfield (airfield.js stepAirfield's own ring, AIR.wake), a vehicle of W.veh: VT.SAMOLOT, taken with
// the door key as any car, driven by the car's model held to SAMOL.vcap (map data airfield.duster.drive: 0.085 b/c — a car of class C tops
// 0.42, the tank 0.2) — wide (its wings 2.3 b), heavy-ish, its prop a blur while it moves (view_airfield.js drawPlaneVeh). It never leaves the
// ground: full throttle down the runway a while and the bar says it will not fly (D2525). While such a vehicle is in the world the timetable's
// plane is not (samolotIn: not drawn, does not shove cars, the drag races do not wait for it — no plane twice): standing untouched on its spot
// when a flight is due, the vehicle goes and the timetable flies it as before (D2526); taken away, the timetable waits until it is gone
// (veh_left.js takes it out of the world long out of sight — the duster is back in its hangar). Draws: none.
const SAMOL = { on: !!(MAPCAP.airfield && CITY.airfield.duster && CITY.airfield.duster.drive) && CITYSW('samolot', typeof FURKI_SAMOLOT !== 'undefined' ? FURKI_SAMOLOT : true),
  vcap: MAPCAP.airfield && CITY.airfield.duster && CITY.airfield.duster.drive ? CITY.airfield.duster.drive.vcap : 0.085, every: 10, home: 0.4, fly: 160, tell: 2400 };
Object.assign(VT, { SAMOLOT: { name: 'stary samolot', p: 'SAMOLOT', L: AIR.plane.L, W: AIR.plane.span, col: 'carC', m: 1.6, samolot: true, drive: 'rwd' } });
PARAMS.SAMOLOT = { ...PARAMS.C, vcap: SAMOL.vcap };   // the slow car's handling held to a crawl (no OBS number changes)
const samolotIn = (W) => !!W && W.veh.some((V) => V.t && V.t.samolot);   // the plane is a vehicle now: the timetable's is not drawn nor flown
function samolotNew() {   // the plane parked on its spot in the open hangar (the timetable's pose at rest)
  const [x, y] = CITY.airfield.duster.park, h = 0;
  return { id: 'SAMOLOT', t: VT.SAMOLOT, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0, samolot: { home: [x, y], run: 0, told: -1e9 } };
}
const samolotHome = (V) => V.state === 'ok' && V.sinkT == null && Math.hypot(V.st.x - V.samolot.home[0], V.st.y - V.samolot.home[1]) < SAMOL.home && Math.abs(V.st.v) < 1e-3;
const samolotUsed = (W, V) => W.players.some((Q) => (!Q.foot && Q.car === V) || (Q.entering && Q.entering.V === V));
function samolotStep(W, p) {   // airfield.js stepAirfield (a player near the airfield; p — the timetable's plane now): the vehicle in, or out for a flight
  if (!SAMOL.on) return; const V = W.veh.find((U) => U.t.samolot);
  if (V && V.samolot) samolotNoFly(W, V);
  if (W.cycle % SAMOL.every) return;
  if (!V && p.t < 0 && !W.veh.some((U) => Math.hypot(U.st.x - CITY.airfield.duster.park[0], U.st.y - CITY.airfield.duster.park[1]) < 1.6)) { W.veh.push(samolotNew()); return; }
  if (V && V.samolot && p.t >= 0 && samolotHome(V) && !samolotUsed(W, V)) vehRemove(W, [V], 'dorm');   // a flight is due: the timetable's plane takes off
}
function samolotSleep(W) {   // airfield.js stepAirfield, nobody near the airfield: the plane standing untouched on its spot leaves the list
  if (!SAMOL.on || W.cycle % SAMOL.every) return; const V = W.veh.find((U) => U.t.samolot && U.samolot);
  if (V && samolotHome(V) && !samolotUsed(W, V)) vehRemove(W, [V], 'dorm'); }
function samolotNoFly(W, V) {   // full throttle at its top speed on the runway a while: the bar says the old crate will not fly (once a while)
  const P = W.players.find((Q) => !Q.foot && Q.car === V), A = CITY.airfield, [x0, x1, y0, y1] = A.runway, S = V.samolot;
  const on = !!P && V.st.v > SAMOL.vcap * 0.95 && V.st.x > x0 && V.st.x < x1 && V.st.y > y0 && V.st.y < y1; S.run = on ? S.run + 1 : 0;
  if (S.run >= SAMOL.fly && W.cycle - S.told > SAMOL.tell) { S.told = W.cycle; event(W, 'hit', 'Ten stary grat już nie poleci — silnik ledwo go pcha po pasie', P.id); } }
