// @furki rank=1039 core
// @furki export=TLOD,tlodKept,tlodNote
// @furki switch=TLOD url=tlod default=off d=D2031 v=v275u — TLOD=1: a town traffic car out of sight on a free road thinks over its way ahead (traffic.js targetSpeed) every 3rd step
// furki — v275u (D2031, OWN; the host's step over its z231_rooms budget, the cost spread over the town's traffic and people): TLOD — a town
// traffic car out of every player's sight cruising on a free road thinks over what is ahead of it (traffic.js targetSpeed: the cars, people,
// props, gates and players in its way, a wreck to gawk at) only every TLOD.n-th step; on the steps between it keeps that speed and only its
// IDM leader (idm.js idmLead) is read anew, so it still follows the car ahead step by step. Free: the last thought found nothing to wait for
// (no waitOn but the car ahead, its IDM leader) and a speed above 0, the car follows by IDM (between junctions: no arc, no lock, its junction ahead farther than IDM's 3.5 b and
// TLOD.jd more), it is no unit, bus, ice-cream van, police car, getaway car or tractor with a trailer, pulls over or round nothing, and at that
// thought it stood TLOD.m b out of every player's frame at the widest zoom (NEAR.out). Deterministic (the world's cycle only); host-only
// (the guests draw the frames). OFF by default (v275u's measurement, D2031: seed 7's zatoka 4d −9 %, but its 8d world goes another way and
// costs more, miasto 4t the same — the switch for a later look); on, the trace changes: cars out of sight react a step or two later to a
// person stepping into their way, a wreck, a crossing's lights.
const TLOD = { on: typeof CITYSW === 'function' ? CITYSW('tlod', typeof FURKI_TLOD !== 'undefined' ? FURKI_TLOD : false) : false,
  n: 3, m: 3, jd: 1.5, skip: 0, think: 0 };   // skip / think: counts (tests)
function tlodFree(W, V, J, far) {   // after a thought: may the next TLOD.n − 1 steps keep it (far: already known out of sight — lodai.js)
  const ai = V.ai, st = V.st; if (!ai.idm || (ai.waitOn != null && !(typeof ai.waitOn === 'object' && ai.waitOn.st)) || !(ai.tlT > 0)) return false;
  if (ai.arc || ai.lock || V.svc || V.cop || V.zpol || V.naczU != null) return false;
  if (V.t.bus || V.t.ice || ai.ice || ai.van || ai.yieldT > 0 || ai.shiftT > 0 || ai.bypass > 0 || ai.bayIn || ai.omOff != null || ai.rejoin) return false;
  if (J && !(Math.hypot(J.x - st.x, J.y - st.y) > (J.bend ? J.bend.r + 6 : 3.5) + V.t.L / 2 + TLOD.jd)) return false;
  return far || NEAR.out(W, st.x, st.y, TLOD.m); }
// traffic.js railStep: tlodKept, else targetSpeed itself and tlodNote — v275w (D2057): railStep calls targetSpeed, never this file (z232_phases zwyd:
// the loops' copies, skan.js, are reached only from railStep)
function tlodKept(W, V) {   // on a step between thoughts: the kept speed (its IDM leader read anew); else null — think now
  const ai = V.ai;
  if ((TLOD.on || LODAI.on) && MAPCAP.townTraffic && ai.tlF && W.cycle > ai.tlC && W.cycle - ai.tlC < (ai.tlN || TLOD.n) && (ai.idm || ai.tlN) && !ai.arc && !ai.lock) {
    TLOD.skip++; if (!ai.idm) return ai.tlT; const a = V.st.heading * D2R; ai.lead = idmLead(W, V, [Math.sin(a), Math.cos(a)]); return ai.tlT; }   // (tlN: LODAI's n —
    // v285a D2915: a car standing at its light, not following by IDM, keeps its 0 with no leader to read)
  return null; }
function tlodNote(W, V, J, t) {   // a thought's speed t (targetSpeed's) kept, and whether the next TLOD.n − 1 steps may keep it → t
  const ai = V.ai; TLOD.think++; ai.tlT = t; ai.tlC = W.cycle; ai.tlF = TLOD.on && MAPCAP.townTraffic && tlodFree(W, V, J); ai.tlN = 0;
  if (!ai.tlF && LODAI.on && lodaiCar(W, V, J, t)) ai.tlF = true; return t; }   // v285a (D2915): far off — LODAI's tier (lodai.js)
