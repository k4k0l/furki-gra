// @furki rank=1305 core
// @furki export=SPAWNBACK,backOut,bodyOut,SPAWNFRONT,ARCKEEP,arcKeep,ALTBOX,altBox,EXITBOX,exitBox,SAMEARC,sameArc,YIELDBOX,yieldBox
// @furki switch=SPAWNBACK url=spawnback default=on z=Z324 d=D302,D310 v=v241 — SPAWNBACK=0: a town car may be born in the crossing behind it (world_city.js spawnDraws), the mistakes' odds of v240
// @furki switch=SPAWNFRONT url=spawnfront default=on z=Z324 d=D310 v=v241 — SPAWNFRONT=0: a town car's spot before the junction ahead measured from its middle in a straight line, so a bus or a car in an avenue's outer lane may be born with its front past the stop line (v240; only with SPAWNBACK)
// @furki switch=ARCKEEP url=arckeep default=on z=Z324 d=D310 v=v241 — ARCKEEP=0: past its arc a town car asks the junction it turned in once more (v240; only with SPAWNBACK)
// @furki switch=EXITBOX url=exitbox default=on z=Z153 d=D313 v=v241 — EXITBOX=0: a town car finds room beyond a junction's box as if every box were 2.1 b (v240; only with SPAWNBACK)
// @furki switch=SAMEARC url=samearc default=on z=Z300 d=D313 v=v241 — SAMEARC=0: a car on its turn's arc blind to the car ahead on the same arc (v240; only with SPAWNBACK)
// @furki switch=YIELDBOX url=yieldbox default=on z=Z300 d=D313 v=v241 — YIELDBOX=0: a car pulled over for a unit may take a junction's box it cannot drive into (v240; only with SPAWNBACK)
// @furki switch=ALTBOX url=altbox default=on z=Z324 d=D310 v=v241 — ALTBOX=0: a car that takes another way out (Z29) enters the box as cleared for its old way (v240; only with SPAWNBACK)
// furki sandbox — Z324a (zsimfix, D302, OWN, OFF until Michał decides; z300_crash_test on zatoka, seed 8 c 3929): spawnDraws checks only the
// junction AHEAD of a new car (its stop line + 0.9 b); a street's stretch starts 2 b off the junction's middle — inside an avenue's crossing (its
// stop line 4.3 b off; a quarter of the town's junction sides are that wide). A car was born 0.58 b past the middle of aleja's crossing (210, 160),
// heading west across the avenue's southbound lanes; a car going south took the box 4 steps later and hit it — „a crash in the box without a
// cause”. On: a spot whose rear would stand in the crossing behind it (closer than that junction's stop line less kerb: the line stands 0.6 b
// before the carriageway, a car's rear half 0.5 b behind its middle) is moved on along its lane until its rear is at that stop line (moved, not
// refused: a refused draw draws again and moves every later draw of the town). On 64 seeds of z300 it halved the crashes by a mistake (3.2 →
// 1.7 an hour, below D243's 2–8) — half of them had a car born in a crossing in them; Michał 19.12 11:21: „D302 włączyć i dostroić” — on by
// default, the mistakes retuned (jx_zones.js MISJUDGE, D310).
const SPAWNBACK = { on: CITYSW('spawnback', typeof FURKI_SPAWNBACK !== 'undefined' ? FURKI_SPAWNBACK : true), kerb: 0.6, half: 0.5 };
function backOut(x, y, d, h = SPAWNBACK.half) {   // [x, y] — the spot heading d, moved on out of the crossing behind it if its rear (h behind) would stand in it
  if (!SPAWNBACK.on || !d || !DIRS[d]) return [x, y]; const J = junctionAhead(x, y, BACK[d]); if (!J || J.dead) return [x, y];
  const [dx, dy] = DIRS[d], along = (x - J.x) * dx + (y - J.y) * dy, line = stopBox(J, BACK[d]);
  return along < line - SPAWNBACK.kerb + h ? [x + dx * (line + h - along), y + dy * (line + h - along)] : [x, y]; }
// Z324a, round 3 (D310; z324_spawnback_test, zatoka seeds 1–16: 7 of 1711 births, all buses, their rear up to 0.40 b in the crossing): the
// spot is chosen before the model is drawn (traffic_spawn.js spawnTraffic), so spawnDraws moves it by a car's rear half (0.5 b) — a bus's is
// 0.92 b. Now, the model drawn, a longer body is moved on by its own rear half and that spot passes spawnDraws' checks once more (spotOK:
// not on a car, before the junction ahead's stop line, out of sight …); one that fails gets a car (VT.C, as K13's fourth bus) — never a draw
// more (a draw more would move every later draw of the town)
function bodyOut(spot, L) {   // spawnTraffic: [x, y] for a body of length L on the town's spot, null — the spot as it is, false — a car there
  if (!SPAWNBACK.on || !spot || !spot[4] || L / 2 <= SPAWNBACK.half) return null; const [x, y] = backOut(spot[0], spot[1], spot[2], L / 2);
  return !spot[4](x, y, L / 2) ? false : x === spot[0] && y === spot[1] ? null : [x, y]; }   // (checked again even where not moved: its front)
// SPAWNFRONT (D310 (5), OWN; z300_cross_test on zatoka, seed 11 c 3601, mistakes off — a crash of two buses): spawnDraws kept a spot SPAWNLINE's
// stop line + 0.9 b off the junction ahead as the straight line from its middle, but an avenue's outer lane runs 3.35 b off the junction's
// middle — a bus was born in aleja's southbound lane at (206.65, 182.33), 2.33 b before the middle of (210, 180), its front 0.7 b past the
// stop line (2.1 b); it stood there at red and a bus turning left off aleja into ulica Kurortowa ran along its nose. On 16 seeds of
// z324's scene 9 of 1202 births on zatoka (v240 the same 9) and 1 of 2543 on miasto had their front past the stop line ahead. On: measured
// along its lane, and a body longer than a car's (h past 0.5 b) keeps its extra length more
const SPAWNFRONT = { on: SPAWNBACK.on && MAPCAP.townTraffic && CITYSW('spawnfront', typeof FURKI_SPAWNFRONT !== 'undefined' ? FURKI_SPAWNFRONT : true) };
function frontIn(J, x, y, d, h = SPAWNBACK.half, lim = 3) {   // world_city.js spotOK: true — [x, y] heading d is closer than lim to J's middle (along its lane, from h ahead)
  return (J.x - x) * DIRS[d][0] + (J.y - y) * DIRS[d][1] - Math.max(0, h - SPAWNBACK.half) < lim; }
// D310 (Michał „dostroić”): with no car born in a crossing the mistakes' odds ×2.5 (jx_zones.js MISJUDGE, v240: mis 1/25, blink 1/150) — on 64
// seeds of z300 (zatoka, linux, ARCKEEP and ALTBOX on) 1.7 → 4.1 crashes by a mistake an hour (×2: 2.2, ×3: a car 736 c in a queue), none without a cause.
// D310 (5), round 3: with no car born with its front past the stop line ahead (SPAWNFRONT — it stood in the box at red, the mistakes' usual
// partner) ×2.5 gave 1.1 an hour on zatoka (64 seeds, linux; 0 on z300's 16): ×4 — zatoka 4.7, miasto 4.1, none without a cause, the
// breaker never, longest stop 585 c (×5: zatoka 5.0 with one crash without a cause at seed 29 c 4163, ×6: the breaker 30 times on miasto)
if (SPAWNBACK.on && typeof MISJUDGE !== 'undefined') Object.assign(MISJUDGE, SPAWNFRONT.on ? { mis: 4 / 25, blink: 4 / 150 } : { mis: 1 / 10, blink: 1 / 60 });
if (TURNYIELD.on && typeof MISJUDGE !== 'undefined') { MISJUDGE.mis *= TURNYIELD.mis; MISJUDGE.blink *= TURNYIELD.mis; }   // D336 (turn_yield.js): turners wait for walkers
// ARCKEEP (D310, OWN; z300 on zatoka, seed 24, linux, the gridlock breaker 31 times in one ring): a left turn into an avenue's far carriageway
// ends its arc before the junction's middle (planTurn: the lane lines cross past it), and the arc's end wiped turnFor — the junction ahead was
// the same one, asked once more. routeTurn's held decision (ai.decided, 600 c) answered with the route's way, though the car had taken another
// (Z29: its exit blocked, traffic.js) — the way back: a U-turn in the box, its lock dropped at the half circle's end (M1), the car standing in
// the box unlocked; a left-turner took the box and the two waited on each other. On: past its arc a town car keeps the junction it turned in
// as decided when that junction is still the one ahead (it drives on straight), so no junction is asked twice in one pass.
const ARCKEEP = { on: SPAWNBACK.on && MAPCAP.townTraffic && CITYSW('arckeep', typeof FURKI_ARCKEEP !== 'undefined' ? FURKI_ARCKEEP : true) };
function arcKeep(V, tf) {   // turnFor past V's arc (traffic.js railStep): tf kept while the junction it turned in is still ahead, else null
  if (!ARCKEEP.on || !tf || !V.ai || !V.ai.d) return null; const J = junctionAhead(V.st.x, V.st.y, V.ai.d);
  return J && !J.dead && J.i + ',' + J.j === tf ? tf : null; }
// ALTBOX (D310, OWN; z300_cross_test on wieś, seed 11 c 988, mistakes off, with SPAWNBACK on): a car behind another in the one lane, both to
// turn right, found its exit full (the car ahead turning into it) and took another way out (traffic.js, Z29: a left turn) — but the box had
// been asked (lockOK → jx_zones.js jxOK) for its old way, the same as the car ahead's (no zone between them), so it committed to the left turn
// with the car ahead still in their zone. On: the box is asked again for the way it takes (town junctions only: the estate's box as v240).
const ALTBOX = { on: SPAWNBACK.on && MAPCAP.townTraffic && CITYSW('altbox', typeof FURKI_ALTBOX !== 'undefined' ? FURKI_ALTBOX : true) };
// D313 (z300 on zatoka, 64 seeds, seed 52 c 4816 — a crash in the box without a cause): a bus already holding the box for straight on (E)
// found its exit full and took a left turn (N); lockOK answers a holder „yes” before any check, and its lock kept the old way (jxTake's
// L.mv, never taken again while held) — on its arc it counted as going straight, so an oncoming straight car (W) found no zone with it, went
// and hit it. Now a holder asks for its new way without itself in the box: clear — the lock is taken again for the new way; not clear — it
// keeps its old way and waits for that exit (null)
function altBox(W, J, V) {   // traffic.js targetSpeed, ALTBOX: true — V waits for the box (its new way); false — it may go; null — back to its old way
  const key = J.i + ',' + J.j, L = (W.locks || {})[key];
  if (!L || !L.holders.has(V) || !V.ai.lock || V.ai.lock.key !== key) return !lockOK(W, J, V);
  L.holders.delete(V); const ok = lockOK(W, J, V); L.holders.add(V); if (!ok) { if (JX.pend && JX.pend.V === V) JX.pend = null; return null; }
  lockTake(W, J, V); return false; }
// EXITBOX (D313, OWN; z153_bus_test (6) on zatoka, seed 2, with SPAWNBACK on): exitBlocker asks for the whole car's room beyond the box from
// TRAFFIC.box (2.1 b), but a town junction's box is half the crossing street (stopBox0, STOPLINE): at (198, 116) the 6-b street makes it 3.3 b
// north. A bus behind a short queue (your parked car, two cars behind it) found 2.1 + its length free, drove in and stood with its rear 0.3 b
// inside the box's stop line (118.98 < 119.3); a bus turning left from the south waited on it, the southbound left-turner on that bus, the car behind it — in the lane the first
// car behind your car needed for its turn round (BUSTURN), and that car's queue held the bus: 987 c in one knot. On: the room is counted from the
// box's own edge (town junctions; the estate's boxes are TRAFFIC.box already)
const EXITBOX = { on: SPAWNBACK.on && MAPCAP.townTraffic && CITYSW('exitbox', typeof FURKI_EXITBOX !== 'undefined' ? FURKI_EXITBOX : true) };
const exitBox = (J, e) => (EXITBOX.on ? stopBox0(J, e) : TRAFFIC.box);   // traffic.js exitBlocker: the box's edge beyond the junction's middle, way e
// SAMEARC (D313, OWN; z300 on miasto, 64 seeds, seed 46 c 5399 — a crash in the box without a cause): two cars of one lane turning left one
// behind the other share the box (PREDJ: one way, no zone between them); the first stood on its arc (its exit filled after it committed), the
// second came onto its arc at 0.15 and ran into it — the first a bus (its left arc r 2.25, the car's 1.5: one way to jxProf, two circles), its
// body over the car's arc's end, and the arc's look ahead passes over any car on an arc but a curve's or a joint's own. On: a car on an arc
// of the same turn at the same junction (from and to the same ways) is the car ahead on its way, in the way as on a curve
const SAMEARC = { on: SPAWNBACK.on && MAPCAP.townTraffic && CITYSW('samearc', typeof FURKI_SAMEARC !== 'undefined' ? FURKI_SAMEARC : true) };
const sameArc = (V, U) => SAMEARC.on && !!U.ai && !!U.ai.arc && !!V.ai.turnFor && U.ai.turnFor === V.ai.turnFor && U.ai.d === V.ai.d
  && (U.ai.turn || U.ai.d) === (V.ai.turn || V.ai.d);   // traffic.js railStep's look ahead on an arc
// YIELDBOX (D313, OWN; z300 on zatoka, 64 seeds, seed 5: a car stood 621 c, over the 600 c norm): a car at its stop line pulled over to the
// kerb for an ambulance (yieldT, the siren corridor) took the box at green for its left turn — targetSpeed asks the light and the box, the
// yield holds it still only after — and held it standing two greens; the car beside it, its right turn crossing that way, waited on it. On: a
// car pulled over to the kerb for a unit (off ≤ −0.5: the yield holds it at 0) is not let go at its stop line: it takes no box, and one it
// holds before the box it gives back, as at red. One that could not pull over (off > −0.5) crawls on at 0.04 and takes the box as before
// (miasto, seed 27, every yielding car held: one stood 740 c, Z207's „boxed in” hold stopping its yield's count at red)
const YIELDBOX = { on: SPAWNBACK.on && MAPCAP.townTraffic && CITYSW('yieldbox', typeof FURKI_YIELDBOX !== 'undefined' ? FURKI_YIELDBOX : true) };
const yieldBox = (V) => YIELDBOX.on && V.ai.yieldT > 0 && (V.ai.off || 0) <= -0.5;   // traffic.js targetSpeed
