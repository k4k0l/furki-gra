// @furki rank=423 core
// @furki export=VLEFT,stepLeft
// @furki switch=VLEFT url=vleft default=on z=Z231 d=D424 v=v245 — VLEFT=0: a car a player left (or whose driver died) stays on the board for good,
// @furki switch=VLEFT — as in v244: each one more in W.veh (the soak: 79 → 158 cars in an hour of 8 seats, the host's step with them)
// @furki phase=stepLeft | F6 ruch uliczny i służby | oba | Z231 (z231b, D424): auto porzucone (wysiadł gracz, kierowca zginął, gracz wyszedł z gry) — po 2 min poza kadrem wszystkich i z dala znika
// furki — Z231 (GitHub #3 §2, „najpierw stabilne 8 miejsc”; D424, OWN): the cars nobody drives any more. A traffic car is recycled out of sight
// (traffic.js), but a car without a driver of the traffic (veh_keep.js KEEP 'noAI') never was: the one a player got out of (sim.js door: V.outBy,
// V.outC), a traffic car whose driver died or ran (collide.js, drivers.js: V.driverDead), the car of a player who left the game in it — every
// carjack added one for good (the traffic spawns a new car for the one taken). Now such a car goes (vehRemove 'left') once VLEFT.age steps
// passed since it was left, while it is in nobody's frame (NEAR.out, margin VLEFT.m) and the nearest player is over VLEFT.far away. Never a car
// a player has or climbs into (KEEP 'player', 'entering'), a police car, a unit of a service, a burning one, one a tow truck is on its way to,
// a boat, a car sinking. The board's parked cars (never driven) stay. Soak 60 min, miasto (after D421–D424 v1): 15 such cars stayed — a taxi
// a player took and left (V.cab, the traffic's taxi role) and wrecks whose tow call no truck ever took (2 trucks a kind, a wreck off the street:
// the call runs out and comes again, for good) — so a cab goes as any car, and a wreck that waits with no truck coming goes too (its call closed).
// When it was left (driver dead, a player gone) is kept beside the world
// (a WeakMap, as near.js), never in W: a world where nothing is removed steps and hashes as before.
const VLEFT = { on: CITYSW('vleft', typeof FURKI_VLEFT !== 'undefined' ? FURKI_VLEFT : true), age: 120 * 23, far: 30, m: 2, every: 23 };
const VLEFT_AT = new WeakMap();   // car → the step it was left at (when the car itself does not say: V.outC)
const VLEFT_RIDE = new WeakMap();   // world → Map player id → the car he drove at the last step (rebuilt each step: a departed id drops out)
// Review z231b (soak 2 h, miasto: cars nobody drives 23 → 40, „other” — no V.outBy, no V.driverDead): only the door (sim.js) said a player
// left his car; died in it and came back elsewhere (sim.js playerOut), busted and released at the station (police.js release), pulled out
// by an angry or robbed driver (drivers.js rageAt, carjack; pamiec.js ownerYank) — the car stood for good. Now any end of a ride is a leave.
function leftRides(W) { const was = VLEFT_RIDE.get(W), now = new Map();
  for (const Q of W.players || []) if (Q.car && !Q.foot && !(Q.dead > 0) && !(Q.busted > 0)) now.set(Q.id, Q.car);
  if (was) for (const [id, V] of was) if (now.get(id) !== V) VLEFT_AT.set(V, W.cycle);   // (his ride ended this step, by whatever path)
  VLEFT_RIDE.set(W, now); }
const vleftTow = (W, V) => !!V.towCalled && (W.calls || []).some((c) => c.ref === V && !c.done && c.unit);   // (a tow truck on its way to it)
const vleftFree = (W, V) => !V.ai && !V.cop && !V.svc && !V.svcHome && !V.job && !V.drag && !V.pool && !vleftTow(W, V) && !(V.t && V.t.boat) && V.sinkT == null
  && !(V.flameT > 0 || V.burnT > 0 || V.onFire > 0) && !(W.players || []).some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
function stepLeft(W) {   // sim.js tick, after the traffic: once every VLEFT.every steps
  if (!VLEFT.on) return; leftRides(W); if (W.cycle % VLEFT.every) return;
  const go = [];
  for (const V of W.veh) { if (!vleftFree(W, V)) continue;
    const a = VLEFT_AT.get(V); let at = V.outC == null ? a : a == null ? V.outC : Math.max(V.outC, a);   // (the latest leave: an old door, a later ride's end)
    if (at == null && V.driverDead) VLEFT_AT.set(V, (at = W.cycle));   // (its driver's death: from first seen)
    if (at == null || W.cycle - at < VLEFT.age) continue;
    if (NEAR.out(W, V.st.x, V.st.y, VLEFT.m) && NEAR.of(W, V.st.x, V.st.y).d > VLEFT.far) go.push(V); }
  if (!go.length) return; const G = new Set(go);
  for (const c of W.calls || []) if (G.has(c.ref) && !c.done) c.done = true;   // (its tow call, no truck sent yet: closed with it)
  vehRemove(W, go, 'left'); }
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { const P = W.players.find((Q) => Q.id === id);   // a player gone in his car: left now
  if (P && P.car && !P.foot && !P.car.ai) VLEFT_AT.set(P.car, W.cycle); });
