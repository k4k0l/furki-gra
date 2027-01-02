// @furki rank=421 core
// @furki export=TURNBODY,turnBodyAhead,ringPick,ringHold
// @furki switch=TURNBODY url=turnbody default=on z=Z274 d=D1181 v=v271 — TURNBODY=0: a town car going straight sees a car ahead only by its
// @furki switch=TURNBODY — middle again (within 0.5 b of its line), a turning car's corner in its lane unseen; the gridlock breaker as v270 (traffic.js)
// furki — zarc (D1181, OWN, 28.12; city_traffic_test on zatoka, seed 7, with STOPLANE, D1180): at junction 20,12 a bus going straight east
// misread an oncoming left-turner (jx_zones.js MISJUDGE, as designed) and drove in while it was on its arc. The car on its arc saw the bus
// (its arc's probe) and waited for it; the bus did not see the car: targetSpeed's look ahead on the straight takes a car only by its middle
// (less than 0.5 b off its line; here 0.73 b, the car turned 49° off the bus's way, its rear corner in the bus's lane), so the bus kept
// driving into its corner and stood there pressed against it with nobody to wait for. No ring of who waits for whom — the gridlock breaker
// (v52) never saw one, and both stood 629 c (the town takes a car away after standing 300 c out of sight). TURNBODY: on the straight, a car
// with a driver turned more than TURNBODY.rot degrees off this car's way (on its arc, knocked askew) is its own oriented body, TURNBODY.m
// wider all round, against this car's width from its nose to its look ahead — in its way, it is waited for (waitOn): a ring is a ring
// the breaker resolves. And the breaker's pick (ringPick): of a ring with cars on their arcs and cars off them, the lowest uid of those off
// their arcs goes — a car on its arc owns its place (collide.js SHOVE), and the breaker's car on its arc, sent on, crept one step a ring
// (its stopT gone, the wait came back) into a bus pressed against it that never moved; the straight one sent on drives into the other and
// leaves its rails (SHOVE: the rejoin driver backs off and goes round). The breaker sent its car on for one step only: moved, its stopT was
// gone and the wait came back for another 240 c — now (ringHold) for TURNBODY.hold steps it keeps going, slowly, through the one it waited
// for, any other reason to stop as before; a straight car whose way is a turning car's body (the bus at 20,12, pressed against it — the
// other's arc runs through its nose) backs off along its lane instead (TURNBODY.back at most, drvmind.js backFree), and the car on its arc goes.
// Cars on the axis, rings of one kind, and every car on the estate as before (experiments/zarc_body_test.js).
const TURNBODY = { on: MAPCAP.townTraffic && CITYSW('turnbody', typeof FURKI_TURNBODY !== 'undefined' ? FURKI_TURNBODY : true), m: 0.05, rot: 10, step: 0.15, hold: 60,
  back: 0.6, backStep: 0.03 };
function turnBodyAhead(V, U, look) {   // U's body turned off V's way lies in V's way between its nose and `look` from its middle, V's full width
  const d = Math.abs((((U.st.heading - V.st.heading) % 180) + 180) % 180); if (Math.min(d, 180 - d) < TURNBODY.rot) return false;
  const a = V.st.heading * D2R, f0 = Math.sin(a), f1 = Math.cos(a), u = U.st.heading * D2R, us = Math.sin(u), uc = Math.cos(u);
  const hl = U.t.L / 2 + TURNBODY.m, hw = U.t.W / 2 + TURNBODY.m, w = V.t.W / 2;
  for (let s = V.t.L / 2; s <= look + 1e-9; s += TURNBODY.step) for (const k of [-1, 0, 1]) {   // (along its way; its left edge, middle, right edge)
    const rx = V.st.x + f0 * s + f1 * k * w - U.st.x, ry = V.st.y + f1 * s - f0 * k * w - U.st.y;
    if (Math.abs(rx * us + ry * uc) < hl && Math.abs(rx * uc - ry * us) < hw) return true; }
  return false; }
function ringPick(ring) {   // the v52 gridlock breaker's car of a wait ring: the lowest uid (TURNBODY, the town: of those off their arcs when both kinds are in it)
  const off = TURNBODY.on ? ring.filter((R) => !R.ai.arc) : ring, pool = off.length && off.length < ring.length ? off : ring;
  return pool.reduce((a, b) => ((b.uid || 0) < (a.uid || 0) ? b : a)); }
// v272fd (D1561, z300_crash_test zatoka seed 7: the breaker fired 13 times at 20,12 — the bus that misread D#24 stood against its body, D#24
// on its arc waited for the bus, the bus for it; nobody else in the ring): that standoff of two — a car off its arc waiting for a car on its arc
// that waits for it — needs no breaker: the one off its arc backs off along its lane at once (as the breaker's car does below), the arc goes
function bodyYield(W, V, target) {   // → 0 while it backs off (TURNBODY.back at most), else target
  const ai = V.ai, U = ai.waitOn; if (ai.bodyBack && ai.bodyBack.by !== U) ai.bodyBack = null;
  if (target !== 0 || ai.arc || !U || !U.ai || !U.ai.arc || U.ai.waitOn !== V || !DIRS[ai.d]) return target;
  const g = ai.bodyBack || (ai.bodyBack = { by: U, back: 0 }), s = Math.min(TURNBODY.backStep, TURNBODY.back - g.back), [dx, dy] = DIRS[ai.d];
  if (s > 1e-6 && backFree(W, V, s, W.veh.filter((Q) => Q !== U))) { V.st.x -= dx * s; V.st.y -= dy * s; V.st.v = 0; g.back += s; }
  return 0; }
function ringHold(W, V, target) {   // the breaker's car (ai.unjamGo: whom it waited for, till when): still held by that one — on, slowly, as the breaker sent it;
  // off its arc against a car on its arc whose body is in its way: it backs off along its lane instead, TURNBODY.back at most
  if (!V.ai.unjamGo) return bodyYield(W, V, target);   // (D1561: no breaker's car — a standoff of two backs off by itself)
  const ai = V.ai, g = ai.unjamGo, U = g.by; if (W.cycle > g.until || !W.veh.includes(U)) { ai.unjamGo = null; return target; }
  if (target !== 0 || ai.waitOn !== U) return target;
  if (!ai.arc && U.ai && U.ai.arc && DIRS[ai.d]) { const s = Math.min(TURNBODY.backStep, TURNBODY.back - (g.back || 0)), [dx, dy] = DIRS[ai.d];
    if (s > 1e-6 && backFree(W, V, s, W.veh.filter((Q) => Q !== U))) { V.st.x -= dx * s; V.st.y -= dy * s; V.st.v = 0; g.back = (g.back || 0) + s; }
    return 0; }   // (room made, it waits for that one again: its arc's way free, the car on it goes)
  ai.waitOn = null; if (SHOVE.on) ai.unjamC = W.cycle; return (ai.cruise || 0.151) * 0.5; }
