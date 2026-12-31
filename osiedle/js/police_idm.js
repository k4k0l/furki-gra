// @furki rank=1065 core
// @furki export=COPIDM,copFollow
// @furki switch=COPIDM url=copidm default=on z=Z325 d=D303 v=v239 — COPIDM=0: a chasing police car in the town drives at full throttle into a slower car ahead again (police.js copControl, v237)
// furki sandbox — Z325 (zsimfix, D303, OWN; z241_police_reach_test, start y 115): a chasing police car drives by physics at full throttle up to
// POLICE.vmax and saw nothing in its lane — it ran into the back of a slower car driving on ahead of it (v236 shoved it on; since Z301 a hit off a
// corner spins it): it turned across the street, over the kerb and stopped nose-first in a tree, creeping at 0.01–0.03 b/c for good (its stuck
// rule counts only below 0.01). Now in the town (where traffic follows by IDM, idm.js) the chasing car follows a MOVING car ahead in its lane as
// traffic does: the IDM's wish with the leader's gap and speed from the step's snapshot; below zero it lifts the throttle, below brakeAt it brakes.
// A standing car (a queue at a light, a parked one) stays what it was — the chase's own aim takes it round (tried: waiting behind it held the chase
// at every light — z241 three starts over 600 steps; passing it on the left or creeping round it at 0.05 turned the chase in the junction —
// city_police red on both town maps). The car it hunts is no leader (it rams that one on purpose, Z213); the estate's chases as before (D29).
const COPIDM = { on: MAPCAP.townTraffic && CITYSW('copidm', typeof FURKI_COPIDM !== 'undefined' ? FURKI_COPIDM : true), a: 0.02, brakeAt: -0.01, still: 0.02 };
function copFollow(W, V, P, ctl) {   // the chase's controls, with a moving car ahead in its lane respected (→ ctl, changed or not)
  if (!COPIDM.on || ctl.back) return ctl; const st = V.st, a = st.heading * D2R, L = idmLead(W, V, [Math.sin(a), Math.cos(a)]);
  if (!L || !L.U.ai || (P && L.U === P.car) || L.U.st.v < COPIDM.still) return ctl;
  const acc = idmAcc(st.v, POLICE.vmax, L.s, L.dv, COPIDM.a); return acc >= 0 ? ctl : { ...ctl, throttle: 0, brake: acc < COPIDM.brakeAt ? 1 : ctl.brake }; }
