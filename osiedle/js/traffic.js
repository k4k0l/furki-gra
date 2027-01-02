// @furki rank=420 core
// @furki export=TRAFFIC,carjackDriver,junctionAhead,VROADS,HROADS,targetSpeed,lockOK,exitFree,planTurn,DIRS,STOPLINE,LANEPICK,JQUEUE,jDist,stopBox,railStep,laneOff,lightPhase,LOSTV,rejoinPlan
// @furki export=SEEN,viewTall,stepTraffic,KERBARC,PASSBY,EXITKEEP
// @furki phase=railStep | F3 ruch pojazdów | oba | w pętli aut: auto AI na szynach pasa (V.st, V.ai); true → koniec kroku tego auta; zwyd: indeks i pętli W.veh.forEach podaje dalej (targetSpeed, turnWait/turnHold → turnWalker, hornStep) — klucz kopii pieszych i flag rzeczy (skan.js, reguły w z232_phases_test (4))
// @furki switch=EXITKEEP url=exitkeep default=on z=Z324 d=D301 v=v239 — EXITKEEP=0: a red light wipes how long a car has waited for room in its exit again (traffic.js, v237)
// @furki switch=STOPLINE url=stopline default=on v=v204 — STOPLINE=0 MAP=miasto: town cars stop 2.1 b from a junction's middle again, a nose in a wide street's outer lane (traffic.js STOPLINE)
// @furki switch=LOCKHOLD url=lockhold default=on z=Z228 v=v210 — LOCKHOLD=0 MAP=zatoka: a car drops the junction's lock at its stop line again, a turner takes it at its arc whoever holds it
// @furki switch=LOCKHOLD — (traffic.js)
// @furki switch=TURNJOIN url=turnjoin default=on v=v221 — TURNJOIN=0: a turner joins as before the turn-join rule (traffic.js TURNJOIN; no comment in v237's build_core.sh)
// @furki switch=LEFTYIELD url=leftyield default=on z=Z253 d=D165 v=v226 — LEFTYIELD=0: a left turn no longer yields to an oncoming left-turner already committed (traffic.js LEFTYIELD; the town as
// @furki switch=LEFTYIELD — v225)
// @furki switch=ARCBOX url=arcbox default=on z=Z254 d=D166 v=v226 — ARCBOX=0: a turning town car's path check takes a driverless car as a circle again, not its own box (traffic.js ARCBOX; the
// @furki switch=ARCBOX — town as v225)
// @furki switch=STOPALONG url=stopalong default=on d=D168 v=v227 — STOPALONG=0: every lane measured by the stop window's ring again (traffic.js STOPLINE.along; on by default since Z274/D215)
// @furki switch=STOPLANE url=stoplane default=on z=Z274 d=D1180 v=v271 — STOPLANE=0: a town lane under STOPALONG's limit measured by the ring again — a wide street's outer lane
// @furki switch=STOPLANE — turned right on red before its stop window, its inner lane stopped over a narrow crossing's line (traffic.js jDist, as v270)
// @furki switch=LANEPICK url=lanepick default=on d=D170 v=v227 — LANEPICK=0: a town car keeps its lane before a turn again (traffic.js LANEPICK; on by default since Z274/D215)
// @furki switch=JQUEUE url=jqueue default=on d=D171 v=v227 — JQUEUE=0: a town junction's box to the first in W.veh's order again (traffic.js JQUEUE; on by default since Z274/D215)
// @furki switch=THRULANE url=thrulane default=on d=D2025 v=v275t — THRULANE=0: a town car going straight on into a street whose lane lies elsewhere steps over at the junction's middle again (traffic.js THRULANE; as v275)
// furki sandbox — traffic. Cars with drivers run ON RAILS while undisturbed: the centre line of their right-hand lane and a quarter
// circle through each junction (the demo's map encodes one-way lanes and straight / one-turn junctions the same way). Buses take
// wider arcs (their turning circle is ~2.5 b, H9E). When something hits a car it falls back to physics; once it stops near a lane
// it snaps back onto the rails. S2 (OBS-mod): cars keep within 0.005 b of the lane centre, no lane changes, no overtaking.
const TRAFFIC = { count: LIFE.P.auta.budget.osiedle, cruise: [0.125, 0.178], approach: 0.1, accel: 0.012, decel: 0.03, gap: 0.48, box: 2.1, shares: [0.5, 0.25, 0.25],
  light: { green: 96, amber: 40, red: 176, flash: 40 }, startLag: 29, carjack: 51, blockWait: Infinity, stuckOut: 300, models: ['B', 'C', 'D', 'B', 'C', 'BUS', 'POLICE'],   // S5: a police car drives in traffic at level 0 and ignores you
  spawnMin: LIFE.P.auta.born[0], despawn: 19,   // (spawnMin: life.js 'auta', D368) — S2:
  radius: { car: { right: 0.75, left: 1.5 }, bus: { right: 1.5, left: 2.25 } }, provisional: true };
const VROADS = MAPCAP.city ? CITYNET.xs : Array.from({ length: NX + 1 }, (_, i) => i * PX + ROAD / 2), HROADS = MAPCAP.city ? CITYNET.ys : Array.from({ length: NY + 1 }, (_, j) => j * PY + ROAD / 2);
const HDRIVE = MAPCAP.city ? HROADS : HROADS.filter((_, j) => j !== RIVER.row);   // M1: horizontal roads you can drive along (the river took one)
const DIRS = { N: [0, 1, 0], S: [0, -1, 180], E: [1, 0, 90], W: [-1, 0, 270] };
const BACK = { N: 'S', S: 'N', E: 'W', W: 'E' };
const RIGHT_OF = { N: 'E', E: 'S', S: 'W', W: 'N' }, LEFT_OF = { N: 'W', W: 'S', S: 'E', E: 'N' };
const LANE2 = { N: [0.75, 0], S: [-0.75, 0], E: [0, -0.75], W: [0, 0.75] };   // right-hand traffic
const laneOff = (d, x, y, lane) => (MAPCAP.city && x != null ? cityLaneOff(d, x, y, lane) : LANE2[d]);   // Z127: in the town by the street's class and the car's lane
const nearest = (arr, v) => arr.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

// Z254 (ARCBOX, D166, OWN, 17.12, found with Z253: city_traffic on the old town, seed 4 — a right-turner stood for good at its arc's end, the
// junction behind it locked): the arc's probe took a car with no driver (parked, a wreck, a player's) as a circle of L/2 + 0.3 b whatever its
// heading — the scene's car parked at the kerb 0.75 b beside the exit lane was 'in the path' of every turn into that lane, while the straight
// check (side < 0.5) passed it. ARCBOX: such a car is its own oriented box, 0.3 b wider all round (along L/2 + 0.3 as before, across W/2 + 0.3);
// cars with a driver as before. Town only (the estate as before); ?arcbox=0, FURKI_ARCBOX = false (build_core.sh ARCBOX=0): every step as before
const ARCBOX = { on: MAPCAP.townTraffic && CITYSW('arcbox', typeof FURKI_ARCBOX !== 'undefined' ? FURKI_ARCBOX : true), m: 0.3 };
const inPath = (U, px, py) => {   // a probe point on a turning car's path is blocked by U; a car pulled over to the kerb (K8/K9 yield, bus bay, ice-cream van) is passed like on the straight (lateral < 0.5)
  if (ARCBOX.on && !U.ai) { const a = U.st.heading * D2R, rx = px - U.st.x, ry = py - U.st.y;   // ARCBOX: a driverless car's own box
    return Math.abs(rx * Math.sin(a) + ry * Math.cos(a)) < U.t.L / 2 + ARCBOX.m && Math.abs(rx * Math.cos(a) - ry * Math.sin(a)) < U.t.W / 2 + ARCBOX.m; }
  if (!(U.ai && (U.ai.off || 0) < -0.4)) return Math.hypot(U.st.x - px, U.st.y - py) < U.t.L / 2 + 0.3;
  const a = U.st.heading * D2R, rx = px - U.st.x, ry = py - U.st.y; return Math.abs(rx * Math.sin(a) + ry * Math.cos(a)) < U.t.L / 2 + 0.3 && Math.abs(rx * Math.cos(a) - ry * Math.sin(a)) < 0.5; };
function kerbTaken(W, V) {   // someone already stands in the kerb strip alongside (pulled over, parked): don't pull in on top of them
  const st = V.st, [dx, dy] = DIRS[V.ai.d], [lox, loy] = laneOff(V.ai.d, st.x, st.y, V.ai.lane), lane = dx ? nearest(HDRIVE, st.y) + loy : nearest(VROADS, st.x) + lox;
  const k = Math.sign(dx ? loy : lox) || 1;
  return W.veh.some((U) => { if (U === V) return false; const side = ((dx ? U.st.y : U.st.x) - lane) * k; return side > 0.2 && side < 1.0 && Math.abs(dx ? U.st.x - st.x : U.st.y - st.y) < (U.t.L + V.t.L) / 2 + 0.1; });
}
function mergeBlocker(W, V) {   // a vehicle in this car's own lane, alongside it (it is pulled over to the kerb and wants back)
  const st = V.st, [dx, dy] = DIRS[V.ai.d], [lox, loy] = laneOff(V.ai.d, st.x, st.y, V.ai.lane), lane = dx ? nearest(HDRIVE, st.y) + loy : nearest(VROADS, st.x) + lox;
  return W.veh.find((U) => U !== V && Math.abs(dx ? U.st.y - lane : U.st.x - lane) < U.t.L / 2 + V.t.W / 2 && Math.abs(dx ? U.st.x - st.x : U.st.y - st.y) < (U.t.L + V.t.L) / 2 + 0.15);
}
if (MAPCAP.city && CITY.lights) Object.assign(TRAFFIC.light, CITY.lights);   // Z3: a board's own light timing (red = the other way's green + amber + flash)
function lightPhase(W, jx, jy) {   // S2: green 96, amber 40, red 176, flashing amber 40 before green (352 c); E–W is half a period later
  if (MAPCAP.city && typeof CITYL0 !== 'undefined' && CITYL0) { jx = CITYL0[0][jx]; jy = CITYL0[1][jy]; }   // Z190 slice 3: the town's lines numbered as before the grid broke (world_city.js)
  const L = TRAFFIC.light, period = L.green + L.amber + L.red + L.flash, off = (jx * 37 + jy * 61) % period;
  const one = (t) => { t = ((t % period) + period) % period; return t < L.green ? 'g' : t < L.green + L.amber ? 'a' : t < L.green + L.amber + L.red ? 'r' : 'f'; };
  const t = W.cycle + off; return { ns: one(t), ew: one(t + period / 2), nsT: ((t % period) + period) % period, ewT: (((t + period / 2) % period) + period) % period };
}
// Z190 slice 3 (STOPLINE, OWN): in the town a car stops before the crossing street's kerb, not 2.1 b from its middle line — at the ring (6 b) its
// nose stood in the ring's outer lane: on zak1 at the ring's west side every right-turner up the ring waited behind a car waiting for its light
// (traffic_regress: the queues of the south-west corner). On by default in the town; ?stopline=0, FURKI_STOPLINE = false (build_core.sh STOPLINE=0)
// v226 fix (STOPALONG, OWN, D168; z127_roads_test on zatoka: a bus turning right from aleja Nadmorska's outer lane went through its red light and
// hit a bus crossing on green — 3 samples against ulica Królowej's way): the stop window was a ring round the junction's middle (distance in a
// straight line), and a lane past an avenue's median lies 3.35 b to the side — farther than the window's far edge before the arc's start, so a right
// turn from it never met the light, the lock nor the exit check (every one at red: zatoka 12 per 4000 c, miasto 7, before LEFTYIELD too). Now a
// lane the ring cannot serve — farther off the axis than the window's near edge, so never inside the window from outside — is measured as the
// first lane (0.75 b off the axis): its car meets the window at its stop line, across the road; every nearer lane exactly as before. In the town;
// ON by default since 18.12 (Z274, D215 — Michał: „ruch po przepisach wygląda okej”; D170 had it off over throughput reds):
// ?stopalong=0, FURKI_STOPALONG = false (build_core.sh STOPALONG=0) turns it off; off: the ring for every lane as v226
const STOPLINE = { on: MAPCAP.townTraffic && (typeof FURKI_STOPLINE !== 'undefined' ? !!FURKI_STOPLINE : CITYSW('stopline', true)), at: new Map(),
  along: CITYSW('stopalong', typeof FURKI_STOPALONG !== 'undefined' ? FURKI_STOPALONG : true),   // (on by default since 18.12, Z274/D215: ?stopalong=0)
  lane: MAPCAP.townTraffic && CITYSW('stoplane', typeof FURKI_STOPLANE !== 'undefined' ? FURKI_STOPLANE : true) };   // (zarc, D1180: STOPLANE below)
// zarc (STOPLANE, OWN, D1180, 28.12; found by experiments/zshut_turn_test.js, D1110): STOPALONG measured a lane lim or more off the axis as the
// first lane, every nearer lane by the ring — a jump at lim. A lane just inside it stopped far past its stop line: the outer lane of a wide
// street (3.35 b off the axis; lim 3.70) at 1.90 b before the middle along the street, its stop line 3.85 b — and a right turn from it starts
// its arc 2.85 b before (planTurn: the exit lane's line, R 0.75), so a car rolling up was on its arc before its window and turned on red, into
// a shut street, past SHUTTURN (miasto 7,0 S→W, 7,18 N→E, 18,0 S→W, 18,18 N→E; zatoka 6,1 S→W, 6,21 N→E, 21,21 N→E, 21,5 N→E and S→W; buses
// there too); the inner lane of a wide street before a narrow one (2.35 b off, lim 2.50) stood with its nose 0.67 b from the crossing's middle,
// across its near lane (miasto 7,3 N and 6 more of 182 sampled). STOPLANE: in the town every lane more than 0.75 b off the axis is measured as
// the first lane (continuous: a lane up to 0.75 b off by the ring as before) — every car's stop point at its own stop line, before its arc on
// every approach (experiments/zarc_red_test.js). The estate as before; ?stoplane=0, FURKI_STOPLANE = false (build_core.sh STOPLANE=0): as v270
const jDist = (J, st, d, lim) => { const ex = J.x - st.x, ey = J.y - st.y; if (!STOPLINE.along) return Math.hypot(ex, ey); const [dx, dy] = DIRS[d];   // to J's middle
  const sd = Math.abs(ex * dy - ey * dx); return sd >= lim || (STOPLINE.lane && sd > 0.75) ? Math.hypot(ex * dx + ey * dy, 0.75) : Math.hypot(ex, ey); };   // (STOPALONG: a lane
// lim or more off the axis as if 0.75 b off it; STOPLANE: in the town any lane over 0.75 b off)
// Z274 (D217, OWN — z5_ukosy red with the rules on: zatoka 22,20, a car going straight from the outer lane lost green after green): railStep's
// „first at the line” (no start-up lag, TRAFFIC.startLag 29 c) took the straight-line distance to the junction's middle while the stop window
// took STOPALONG's — a lane 2 b and more off the axis stood at its own stop line and was never first: 29 c of each green standing with the box's
// lock (the others in the box held), then amber took it. Now the same measure as the stop window (curves: the straight line as before);
// with STOPALONG off jDist is that straight line — as v234
const firstDist = (J, V) => (J.bend ? Math.hypot(J.x - V.st.x, J.y - V.st.y) : jDist(J, V.st, V.ai.d, stopBox(J, V.ai.d) + V.t.L / 2 - 0.15));
// Z228 Z2 (LOCKHOLD, OWN): the Z1 board's left-turn deadlock (traffic_regress seed 24: 16541 c) — a turner reaching its arc took the junction's
// lock whoever held it (the M1 radius drops a lock taken at a far stop line the next step, so the box was often free of locks): two left-turners on
// their arcs met in the middle with straight cars between them, stood for good, and none waited for another (no chain for the v52 breaker). Now a
// turner starts its arc only with the box its own — else it waits at the arc's start for the one who holds it, a chain the breaker resolves (the
// breaker's pick goes). On the maps that ask for it (zatoka), off with ?lockhold=0
const LOCKHOLD = { on: MAPCAP.lockHold && CITYSW('lockhold', typeof FURKI_LOCKHOLD !== 'undefined' ? FURKI_LOCKHOLD : true) };   // (build_core.sh LOCKHOLD=0)
// Z253 (ZLEFT, D165, OWN, 17.12, found with Z239: city_traffic on the old town, seed 11 — two left-turners from opposite approaches stood face to face in a
// junction for good; without the sewers seed 3): in the town's junctions one left turn's arc ends where the oncoming left turn's begins
// (planTurn: both through the middle, R ≥ 1.5), so the two may never be in the box together — but the box's lock did not keep them apart: the M1
// radius (railStep) drops the lock of a car still APPROACHING once it is out of its stop window (STOPLINE's stop line lies beyond that radius), and
// nothing takes it again before the arc's start; a left-turner there drives in holding nothing, the oncoming one sees the box free at its stop line
// and commits too, and the arc's start takes the lock whoever is in (traffic.js lockTake, LOCKHOLD only on zatoka). LEFTYIELD: a left turn yields
// to an oncoming left-turner already committed (on its arc, or past its stop window before the middle) — at its stop line as at a red light; two
// committed at once: the one on its arc or nearer its arc's start goes, the other waits where it is, short of the box (no shared lock, no new hold
// for anyone else: straight cars and right turns as before). Town only (the estate as before); ?leftyield=0, FURKI_LEFTYIELD = false
// (build_core.sh LEFTYIELD=0): every step as v225
const TSKP = { q: null, k: 0, b: null, n: 0 }, TSKV = { q: null, k: 0, b: null, n: 0 }, TSKE = { q: null, k: 0, b: null, n: 0 }, TSKQ = { q: null, k: 0, b: null, n: 0 };   // v283perfB: the loops' grid states (skan.js skanBox)
const LEFTYIELD = { on: MAPCAP.townTraffic && CITYSW('leftyield', typeof FURKI_LEFTYIELD !== 'undefined' ? FURKI_LEFTYIELD : true) };
const stopBox = (J, d) => Math.max(stopBox0(J, d), (J && J.dg && J.dg.stop[d]) || 0);   // (Z225: before the diagonal avenue's mouth — diag.js)
const STOPN = new Map(), STOPDN = new Map([['N', 0], ['E', 1], ['S', 2], ['W', 3]]);   // zwyd: STOPLINE.at's numbers again under a number key (no string a call)
function stopBox0(J, d) {   // the stop line's distance from the junction's middle for a car driving d: half the crossing street and 0.3 b, at least TRAFFIC.box
  if (!STOPLINE.on || !J || J.dead) return TRAFFIC.box; const dn = STOPDN.get(d), ok = dn !== undefined && routeInt(J.i, J.j), ni = ok ? (J.i * 65536 + J.j) * 4 + dn : -1;
  if (ok) { const v = STOPN.get(ni); if (v !== undefined) return v; }
  const k = J.i + ',' + J.j + d; if (STOPLINE.at.has(k)) { const v = STOPLINE.at.get(k); if (ok) STOPN.set(ni, v); return v; }
  const hz = d === 'E' || d === 'W', c = hz ? J.x : J.y, u = hz ? J.y : J.x; let w = 0;
  for (const Q of CITYRUNS) if (Q.hz !== hz && Math.abs(Q.c - c) < 0.01 && u >= Q.a - 0.01 && u <= Q.b + 0.01) w = Math.max(w, Q.w);
  const b = Math.max(TRAFFIC.box, w / 2 + 0.3); STOPLINE.at.set(k, b); if (ok) STOPN.set(ni, b); return b; }
function junctionAhead(x, y, d) {
  if (MAPCAP.city) return cityJunctionAhead(x, y, d);   // v65: the town's net (world_city.js)
  const [dx, dy] = DIRS[d];
  // Z107: under the viaduct no junction
  if (dx) { const yc = nearest(HDRIVE, y), xs = VROADS.filter((v, i) => (v - x) * dx > -0.01 && !(i === VIA.i && HROADS.indexOf(yc) === VIA.j)); if (!xs.length) return null;
    const xj = dx > 0 ? Math.min(...xs) : Math.max(...xs); return { x: xj, y: yc, i: VROADS.indexOf(xj), j: HROADS.indexOf(yc) }; }
  const xc = nearest(VROADS, x), i = VROADS.indexOf(xc), bridge = RIVER.bridges.includes(i);
  const nodes = HROADS.map((v, j) => (i === VIA.i && j === VIA.j ? null : j !== RIVER.row ? { y: v, j } : bridge ? null : { y: dy > 0 ? RIVER.y0 - RIVER.turn : RIVER.y1 + RIVER.turn,
    j: dy > 0 ? 'ds' : 'dn', dead: true }))
    .filter((n) => n && (n.y - y) * dy > -0.01);   // M1: on a bridge street the river row is no junction; elsewhere the street ends in a turning point at the quay
  if (!bridge && dy) { const yd = dy > 0 ? RIVER.y0 - RIVER.turn : RIVER.y1 + RIVER.turn; if (dy > 0 ? y > yd - 0.01 && y < RIVER.y0 : y < yd + 0.01 && y > RIVER.y1) return { x: xc, y, i, j: dy > 0 ? 'ds' : 'dn', dead: true, back: BACK[d] }; }   // past the turning point by the quay (a rejoin put it there): turn round here, not on over the river (a bus sank, K14)
  if (!nodes.length) return null; const n = nodes.reduce((a, b) => ((b.y - a.y) * dy < 0 ? b : a));
  return n.dead ? { x: xc, y: n.y, i, j: n.j, dead: true, back: BACK[d] } : { x: xc, y: n.y, i, j: n.j };
}
const intoStub = MAPCAP.city ? cityIntoStub :
  (J, nd) => !J.dead && !RIVER.bridges.includes(J.i) && ((nd === 'N' && J.j === RIVER.row - 1) || (nd === 'S' && J.j === RIVER.row + 1));   // M1: a street ending at the quay
const exitOK = MAPCAP.city ? cityExitOK :
  (J, nd) => { if (J.dead) return nd === J.back; const [dx, dy] = DIRS[nd]; return dx ? (J.i + dx >= 0 && J.i + dx <= NX) : (J.j + dy >= 0 && J.j + dy <= NY); };   // a road leaves J that way
// Z250 (own, 8.12, city_traffic on zatoka seed 7: a car waiting at the end of ulica Hotelowa (186, 160) for its left turn crept past the
// arc's start; railStep then sent it straight on — there no street, it drove 20 b into the river): TURNJOIN — a car past its arc's start
// where straight on is no exit joins the arc where it is. TURNJOIN=0 (build_core.sh, ?turnjoin=0): straight on as v220
// v221 fix (chaos_players, the estate, seed 7: a car rejoined on the lane 1.5 b past its arc's start at the map's edge corner was put 1.05 b
// onto the arc's end in one step): near — it joins the arc only when that moves it at most 0.2 b; farther past (back on the rails inside the
// junction after a knock) it DRIVES into the turn's exit lane, as a rejoin does (rejoinPlan towards the turn), never a jump
const TURNJOIN = { on: typeof CITYSW === 'function' ? CITYSW('turnjoin', typeof FURKI_TURNJOIN !== 'undefined' ? FURKI_TURNJOIN : true) : true, near: 0.2 };   // Z268: SHUTJOIN below (D363)
// v226 fix 2 (LANEPICK, OWN, D170; STOPALONG's reds on zatoka — city_traffic seed 7: 724 c, traffic_regress seed 23: 2 episodes): a town car kept
// the lane it was born or turned into, so on the avenues and the ring (two lanes a side) left-turners stood in the outer lane and right-turners
// in the inner one; at a median junction a left turn from the outer lane waits at its line, holds the box to amber, starves behind the inner lane's
// left-turners. Now a car whose next turn is planned moves over on the straight first — to the inner lane for a left turn, the outer one for a
// right (straight: either) — along an S of len b (or k × the lanes' gap), only while rolling, off no kerb, with the target lane free (a car there
// within its length and 10 steps of its speed behind, or level with the first half of the move; a standing cone) and the move done room b before
// its stop line. No room left and still in the wrong lane: never across at the junction — it goes straight on (where there is one) and
// its route is planned anew at the next one. One-lane sides as before. ON by default since 18.12 (Z274, D215): ?lanepick=0, FURKI_LANEPICK = false
// (build_core.sh LANEPICK=0) turns it off; off: as v226
const LANEPICK = { on: typeof CITYSW === 'function' ? CITYSW('lanepick', typeof FURKI_LANEPICK !== 'undefined' ? FURKI_LANEPICK : true) : true, len: 3.5, k: 3.3, room: 1,
  back: 0.6, cone: 0.45 };
const laneIx = (V) => (V.ai.lane ? 1 : 0);   // LANEPICK: 0 the inner lane, 1 the outer (any lane index past 0: the last lane)
const laneFor = (V, t) => (t === LEFT_OF[V.ai.d] ? 0 : t === RIGHT_OF[V.ai.d] ? 1 : -1);   // the lane a turn wants (straight: −1, either)
function laneGap(V) { const st = V.st, a = laneOff(V.ai.d, st.x, st.y, 0), b = laneOff(V.ai.d, st.x, st.y, 9); return Math.abs(b[0] + b[1]) - Math.abs(a[0] + a[1]); }   // 0: one lane
const laneOK = (V, nd) => !LANEPICK.on || laneFor(V, nd) < 0 || laneGap(V) < 0.5 || laneFor(V, nd) === laneIx(V);   // a turn its lane allows
const laneLc = (ai) => { const L = ai.lc; if (!L || L.d !== ai.d || L.lane !== ai.lane || L.key !== ai.turnFor) return 0; const u = Math.min(1, L.s / L.L); return L.g * (1 - u * u * (3 - 2 * u)); };
function laneFree(W, V, to, Lc) {   // LANEPICK: room in lane `to` for the move — no vehicle there from its length (and 10 steps of its speed) behind to half the move ahead
  const st = V.st, [dx, dy] = DIRS[V.ai.d], lo = laneOff(V.ai.d, st.x, st.y, to), line = dx ? nearest(HDRIVE, st.y) + lo[1] : nearest(VROADS, st.x) + lo[0];
  for (const U of W.veh) { if (U === V || (V.naczU != null && U.uid === V.naczU) || apart(V, U) || atWater(U)) continue;   // (Z388: never its own trailer)
    const a = (U.st.x - st.x) * dx + (U.st.y - st.y) * dy, h = (U.t.L + V.t.L) / 2;
    if (Math.abs((dx ? U.st.y : U.st.x) - line) < 0.45 + U.t.W / 2 && a > -(h + LANEPICK.back + 10 * Math.max(0, U.st.v)) && a < Lc / 2 + h + 0.3) return false; }
  for (const q of W.props || []) { if (!q.block || q.down || q.gone) continue; const a = (q.x - st.x) * dx + (q.y - st.y) * dy;
    if (Math.abs((dx ? q.y : q.x) - line) < LANEPICK.cone && a > -V.t.L / 2 && a < Lc + V.t.L) return false; }
  return true; }
function lanePick(W, V, J) {   // LANEPICK: one step — the move under way, or the decision to start it (or, too late, to give the turn up)
  const ai = V.ai, st = V.st, o0 = laneLc(ai);   // → the step's sideways move (for the drawn turn of the body)
  if (ai.lc) { if (o0 === 0 && !(ai.lc.s < ai.lc.L && ai.lc.d === ai.d && ai.lc.lane === ai.lane && ai.lc.key === ai.turnFor)) { ai.lc = null; return 0; }
    ai.lc.s += Math.max(0, st.v); const d1 = laneLc(ai) - o0; if (ai.lc.s >= ai.lc.L) ai.lc = null; return d1; }
  if (!J || J.dead || J.bend || J.dg || !ai.turn || ai.turn === ai.d || DGDIR[ai.d] || ai.turnFor !== J.i + ',' + J.j) return 0;
  const want = laneFor(V, ai.turn); if (want < 0 || laneIx(V) === want) return 0;
  const gap = laneGap(V); if (gap < 0.5) return 0;
  const [dx, dy] = DIRS[ai.d], toStop = (J.x - st.x) * dx + (J.y - st.y) * dy - stopBox(J, ai.d) - V.t.L / 2, Lc = Math.max(LANEPICK.len, LANEPICK.k * gap);
  if (toStop >= Lc + LANEPICK.room) {
    if (st.v < 0.02 || Math.abs(ai.off || 0) > 0.01 || ai.yieldT > 0 || ai.bypass > 0 || ai.shiftT > 0 || ai.bayIn || ai.dwell > 0 || ai.mergeHold
      || !laneFree(W, V, want ? 9 : 0, Lc)) return 0;
    const from = laneOff(ai.d, st.x, st.y, ai.lane), to = laneOff(ai.d, st.x, st.y, want ? 9 : 0); ai.lane = want ? 9 : 0;
    ai.lc = { g: Math.abs(to[0] + to[1]) - Math.abs(from[0] + from[1]), L: Lc, s: 0, d: ai.d, lane: ai.lane, key: ai.turnFor }; return 0; }
  if (toStop <= 0) return 0;   // (past its stop line — in a queue into the box, or put there: the turn as before, TURNJOIN's too)
  if (exitOK(J, ai.d) && !intoStub(J, ai.d) && !(ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, ai.d) > 0)) ai.turn = ai.d; return 0; }   // (no straight on: the turn as before)
const exitFree = (W, V, J, e, len) => !exitBlocker(W, V, J, e, len);
function exitBlocker(W, V, J, e, len = J.dead ? 0.9 : exitBox(J, e) + (V ? V.t.L : 1) + TRAFFIC.gap - 0.5) {   /* room beyond the box for the whole car (was 2.6: a car entering behind a short queue stuck in the box and held the crossing traffic) */   // the car standing IN the exit lane within 2.6 b of the junction (M1: at a dead end only the bit right after the U-turn)
  if (J.dg && arguments.length < 5) len += J.dg.m[e] || 0;   // (Z225: past the diagonal avenue's mouth — diag.js)
  const [edx, edy] = DIRS[e], [eox, eoy] = laneOff(e, J.x + edx * 3, J.y + edy * 3, V && V.ai ? V.ai.lane : 0), x0 = J.x + eox, y0 = J.y + eoy;
  // (v63: a queue slowing down ahead is no room — at 0.05 a car rolled in behind it and stood in the box, holding the crossing traffic two light cycles)
  const slow = V && V.ai && (V.ai.exitT || 0) > 200 ? 0.05 : 0.1;   // after 200 c of waiting it squeezes in behind a moving queue (else it starved)
  // (v63: a moving car that already brakes for something — its waitOn — is no room either: one turned in behind it and stood in the box)
  const VL = W.veh, CV = SKAN.on ? skanLoop(W) : null, vn = CV ? CV.n : 0, vm = 1.5 * SKAN.m;   // v275u (D2030): the loop's cars' copy as a sieve (skan.js)
  const j0 = skanWin(TSKE, CV, VL, x0, y0, edx, edy, -vm, len + (CV ? CV.lm / 2 : 0) + vm, 0.45 + (CV ? CV.wm / 2 : 0) + vm);   // (v283perfB: the copy's grid, skan.js)
  for (let j = j0; j < VL.length; j = skanNext(TSKE, VL, j)) { const U = VL[j];
    if (j < vn && CV.o[j] === U) { const qx = CV.x[j] - x0, qy = CV.y[j] - y0, qa = qx * edx + qy * edy;   // (the test below: 0 < along < len + L/2, lat < 0.45 + W/2)
      if (!(qa > -vm && qa < len + CV.l[j] / 2 + vm && Math.abs(qx * edy - qy * edx) < 0.45 + CV.w[j] / 2 + vm)) {
        if (SKAN.check && U !== V) skanMissW(U.st, x0, y0, edx, edy, len + U.t.L / 2, 0.45 + U.t.W / 2); continue; } }
    if (U === V) continue; const s = U.st, rx = s.x - x0, ry = s.y - y0, along = rx * edx + ry * edy;   // zwyd: the same tests, the place first
    if (!(along > 0) || (s.v >= slow && !(U.ai && U.ai.waitOn)) || (U.ai && (U.ai.off || 0) <= -0.4)) continue;
    if (along < len + U.t.L / 2 && Math.abs(rx * edy - ry * edx) < 0.45 + U.t.W / 2) return U; }
  return null;   // lat widened by the half-width: a car standing askew across the lane counts; a car pulled over to the kerb does not (it waited for the fire engine, the engine waited for its exit)
}
function chooseTurn(W, J, d, V) {   // M2: the way the trip's route goes; without a route straight / left / right by the shares, only into roads that exist
  if (J.dead) return J.back;   // M1: the only way out of a dead end is back
  if (J.dg && V) { const g = diagPick(W, J, d, V); if (g) return g; }   // Z225: onto the diagonal avenue (diag_traffic.js)
  if (V) { const r = routeTurn(W, V, J); if (r && exitOK(J, r) && !(W.closed && W.closed.length && closeShutAt(W, J.i, J.j, r))) return r; }   // (Z236 C2: a way decided
  // before its street was closed is not taken — closures.js)
  const shut = (nd) => !!(ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, nd) > 0), open = (q) => exitOK(J, q) && !intoStub(J, q) && !shut(q);   // K32: nor into closed works
  const ok = (nd) => exitOK(J, nd) && ((!intoStub(J, nd) && !shut(nd)) || ![d, LEFT_OF[d], RIGHT_OF[d]].some(open));   // M1: no aimless drive into a dead end
  const opts = [[d, TRAFFIC.shares[0]], [LEFT_OF[d], TRAFFIC.shares[1]], [RIGHT_OF[d], TRAFFIC.shares[2]]].filter(([nd]) => ok(nd));
  let u = W.R() * opts.reduce((s, o) => s + o[1], 0); for (const [nd, w] of opts) { if ((u -= w) <= 0) return nd; } return opts[0][0];
}
function planTurn(J, d, e, bus, lane) {   // quarter circle from lane d to lane e: start S (R before the exit lane line), centre C, end E (Z225: on a curve in its lane)
  if (DGDIR[d] || DGDIR[e]) return diagTurn(J, d, e, bus, lane);   // Z225: onto or off the diagonal avenue, an arc of its angle (diag_traffic.js)
  if (e === BACK[d]) {   // M1: U-turn at a dead end, a half circle round the road axis (left, anticlockwise like a left turn)
    const C = [J.x, J.y], [lox, loy] = laneOff(d, J.x, J.y, 0), [eox, eoy] = laneOff(e, J.x, J.y, 0), S = [C[0] + lox, C[1] + loy], E = [C[0] + eox, C[1] + eoy];
    const R = LANEFIT.on && MAPCAP.city ? Math.max(0.3, Math.hypot(S[0] - C[0], S[1] - C[1])) : 0.75;   // (Z482, D1483: round the lane's own distance — LANEFIT)
    return { S, C, E, R, a0: Math.atan2(S[0] - C[0], S[1] - C[1]), sweep: -Math.PI, cw: false };
  }
  const [dx, dy] = DIRS[d], [ex, ey] = DIRS[e], right = e === RIGHT_OF[d];
  const li = J.bend && lane != null ? lane : right ? 9 : 0;   // Z127: right turns kerbside (Z225: round a curve in its lane)
  const [lox, loy] = laneOff(d, J.x - dx * 3, J.y - dy * 3, li), [eox, eoy] = laneOff(e, J.x + ex * 3, J.y + ey * 3, li);
  const K = dx ? [J.x + eox, J.y + loy] : [J.x + lox, J.y + eoy];   // where the two lane lines cross
  const B = J.bend, R = B ? (B.cx - K[0]) * ex + (B.cy - K[1]) * ey   // Z225: a curve — the lane's own arc round the curve's centre (curves.js)
    : Math.max(TRAFFIC.radius[bus ? 'bus' : 'car'][right ? 'right' : 'left'], (K[0] - J.x) * dx + (K[1] - J.y) * dy + 0.05);   // Z226: a left turn into an avenue's
  // far carriageway (past its median) starts before the junction's middle, a wider arc — past the middle the junction ahead was the next one and the
  // car went straight on (no left turn from the market's one-way streets onto the avenue); elsewhere every lane line crosses before 1.5 b
  const S = [K[0] - dx * R, K[1] - dy * R], C = [S[0] + ex * R, S[1] + ey * R], E = [K[0] + ex * R, K[1] + ey * R];
  const a0 = Math.atan2(S[0] - C[0], S[1] - C[1]), a1 = Math.atan2(E[0] - C[0], E[1] - C[1]);
  return B ? { S, C, E, R, a0, sweep: wrap((a1 - a0) / D2R) * D2R, cw: right, bend: B.k } : { S, C, E, R, a0, sweep: wrap((a1 - a0) / D2R) * D2R, cw: right };
}
// Z162 review (OWN): what the simulation counts as 'in view' is each viewer's real drawn frame — a half of the split screen (P.split, set by the
// page for its two players) is 8.85·h tall, not 4.45·h — and a vehicle counts as seen while any part of its body (half its length and width
// across the heading) is in the widest drawn frame (model.js viewH, VIEWF.max). on: false — v171's boxes (the trace's cause check)
const SEEN = { on: true };
const viewTall = (P) => (SEEN.on && P && P.split ? 8.85 : 4.45);   // a frame's height per unit h
const bodyHalf = (V) => { const a = V.st.heading * D2R, s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)), l = V.t.L / 2, w = V.t.W / 2; return [s * l + c * w, c * l + s * w]; };
const bodySeen = (Q, V, cx, cy, v) => { const [bx, by] = bodyHalf(V); return Math.abs(V.st.x - cx) < 5.9 * v / 2 + bx && Math.abs(V.st.y - cy) < viewTall(Q) * v / 2 + by; };
function lockOK(W, J, V) {   // vehicles going straight on one axis may share a junction; a turning vehicle needs it alone
  const L = (W.locks || {})[J.i + ',' + J.j];
  if (L) for (const H of L.holders) if (!H.ai || !H.ai.lock || H.ai.lock.key !== J.i + ',' + J.j || !W.veh.includes(H)) L.holders.delete(H);   // no ghosts
  if (DLK.on && DLK.at.has(J.i + ',' + J.j)) return dlkOK(W, J, V); if (jxAt(J)) return jxOK(W, J, V);   // (Z5: diag_lock.js; Z300 PREDJ: jx_zones.js)
  if (!L || !L.holders.size || L.holders.has(V)) return true;
  const turning = V.ai.turn && V.ai.turn !== V.ai.d, axis = V.ai.d === 'N' || V.ai.d === 'S' ? 'ns' : 'ew';
  return (!turning && !L.turning && L.axis === axis) || (JQUEUE.on && [...L.holders].every((H) => H === V || jqPair(J, H, V)));   // (JQUEUE: a compatible pair)
}
function lockTake(W, J, V) {
  if (V.ai.lock && V.ai.lock.key !== J.i + ',' + J.j) lockDrop(W, V);   // the old junction's lock first (left behind it became a ghost holder)
  W.locks = W.locks || {}; const key = J.i + ',' + J.j, L = W.locks[key] || (W.locks[key] = { holders: new Set(), axis: null, turning: false });
  if (!L.holders.size) { L.axis = V.ai.d === 'N' || V.ai.d === 'S' ? 'ns' : 'ew'; L.turning = false; }
  L.holders.add(V); if (V.ai.turn && V.ai.turn !== V.ai.d) L.turning = true;
  V.ai.lock = MEDIANS ? { key, x: J.x, y: J.y, m: medMin('N', J.x, J.y) + medMin('E', J.x, J.y) } : { key, x: J.x, y: J.y };   // (Z226 m: the box wider by its median)
  if (J.dg) { V.ai.lock.m = (V.ai.lock.m || 0) + (J.dg.m[V.ai.turn || V.ai.d] || 0); dlkTake(J, V); }   // (Z225: and past the diagonal avenue's mouth — diag.js; Z5: diag_lock.js)
  else if (jxAt(J)) jxTake(W, J, V);   // (Z300: its way, its cycle, the box to the far edge — jx_zones.js)
}
// v227 (JQUEUE, OWN, D171; Z256 — STOPALONG's and LANEPICK's reds on zatoka, city_traffic seed 3: uid 54 stood 892 c at (210, 180) already in
// its right turn's lane): the box went to whichever car came first in W.veh's order when it freed — no queue; a turner needs the whole wide box
// alone, and every green the oncoming inner lane's left-turners, nearer the middle, took it first. JQUEUE: a car at its stop line ready to go (its
// light lets it, its exit is free, no LEFTYIELD wait) that would take the box — or join the cars sharing it — waits while a car ready at the same
// junction has stood in its stop window longer (the cycle it came into the window; a tie: the lower uid) and the two may not hold the box together
// (lockOK's rule: only straight on one axis shares). No barging past the oldest. Two more for the box to be one: a box taken at a far stop line
// is kept till the middle (jqHeld — the M1 radius dropped it the next step and the oncoming car took it too: crashes in the old town's box 13,7),
// and a right turn shares it with the oncoming left turn into the same exit of two lanes (jqPair: never nearer than the lanes' gap).
// Town only (MAPCAP.townTraffic; the estate as before); on by default since 18.12 (Z274, D215); ?jqueue=0, FURKI_JQUEUE = false (build_core.sh JQUEUE=0): as v226
// Z324c (zsimfix, D301, OWN): EXITKEEP — how long a car first at the line has waited for room in its exit (exitT: after 200 it squeezes in behind
// a moving queue, v63; exitWait: a unit on a call takes another way out after SVC.exitWait, K24) was wiped whenever the exit was free — and at a red
// light it is: the queue in it moves on its own green. A garbage truck whose exit filled on every green (the side street's turners filled it on
// theirs) stood 900 steps, the counters never past 162 (traffic seed 11, linux). Now a light not green keeps them; they start anew at each junction
const EXITKEEP = { on: CITYSW('exitkeep', typeof FURKI_EXITKEEP !== 'undefined' ? FURKI_EXITKEEP : true) };
const JQUEUE = { on: MAPCAP.townTraffic && (typeof CITYSW === 'function' ? CITYSW('jqueue', typeof FURKI_JQUEUE !== 'undefined' ? FURKI_JQUEUE : true) : true), side: 0.25, gone: 30 };
const jqAxis = (V) => (V.ai.d === 'N' || V.ai.d === 'S' ? 'ns' : 'ew'), jqTurns = (V) => !!(V.ai.turn && V.ai.turn !== V.ai.d);
function jqPair(J, U, V) {   // JQUEUE: a right turn and the oncoming left turn into the same exit of two lanes a side — the right one's arc stays in its
  // corner outside its exit lane's line (planTurn: lane 9 kerbside), the left one ends in the inner lane (lane 0): apart by the lanes' gap all the way
  if (!JQUEUE.on || J.bend || J.dg || J.dead) return false; const r = U.ai.turn === RIGHT_OF[U.ai.d] ? U : V.ai.turn === RIGHT_OF[V.ai.d] ? V : null, l = r === U ? V : U;
  if (!r || l.ai.d !== BACK[r.ai.d] || l.ai.turn !== LEFT_OF[l.ai.d]) return false;
  const e = r.ai.turn, [ex, ey] = DIRS[e], a = laneOff(e, J.x + ex * 3, J.y + ey * 3, 0), b = laneOff(e, J.x + ex * 3, J.y + ey * 3, 9);
  return Math.abs(b[0] + b[1]) - Math.abs(a[0] + a[1]) >= (r.t.W + l.t.W) / 2 + JQUEUE.side; }
const jqShare = (J, U, V) => (jxAt(J) ? jxShare(J, U, V) : (!jqTurns(U) && !jqTurns(V) && jqAxis(U) === jqAxis(V)) || jqPair(J, U, V));   // JQUEUE: two that may hold the box together (lockOK)
const jqGo = (W, J, U) => { if (J.dead || J.nolight) return true; const ph = lightPhase(W, J.i, J.j), ns = U.ai.d === 'N' || U.ai.d === 'S', L = TRAFFIC.light;
  const m = ns ? ph.ns : ph.ew; return m === 'g' || (m === 'f' && (ns ? ph.nsT : ph.ewT) >= L.green + L.amber + L.red + L.flash - 5); };   // (its light lets it go now)
const jqHeld = (V) => { const [dx, dy] = DIRS[V.ai.d]; return (V.ai.lock.x - V.st.x) * dx + (V.ai.lock.y - V.st.y) * dy > 0; };   // JQUEUE: the box given at a far stop
// line kept on the way in, till the middle (the M1 radius took it the next step: the oncoming car took the box too and met it there — D165's flaw)
const jqOlder = (U, V) => U.ai.jq.c0 < V.ai.jq.c0 || (U.ai.jq.c0 === V.ai.jq.c0 && (U.uid || 0) < (V.uid || 0));
function jqStep(W, J, V, ready, inBox) {   // JQUEUE: V in its stop window — its place in the queue; → the older ready car it waits for
  const key = J.i + ',' + J.j, q = V.ai.jq;
  if (!q || q.key !== key || q.t < W.cycle - JQUEUE.gone) V.ai.jq = { key, c0: wedQueue(W, V, key), t: W.cycle, rd: -1 }; else q.t = W.cycle;   // (the window narrows as it
  // brakes: a car slowing to its line is out of it for a few steps — its place kept for `gone` steps)
  if (!ready || V.ai.lock) return ready ? null : wedQueueOff(V); V.ai.jq.rd = W.cycle; if (inBox) return null;   // (its place kept while it holds the box: dropped at a red
  // light or by LEFTYIELD still in its window, it is not the last again)
  for (const U of W.veh) { const a = U.ai; if (U === V || !a || !a.jq || a.jq.key !== key || a.jq.t < W.cycle - 1 || a.lock || a.arc) continue;
    if (a.jq.rd < (a.jq.t === W.cycle ? W.cycle : W.cycle - 1) && !(a.jq.t < W.cycle && a.waitOn === 'light' && jqGo(W, J, U))) continue;   // (ready at its last look — or not looked yet
    // this step, it waited for its light and the light is green now: its first step of green, whatever the order of W.veh. Z274 (D217): an older car
    // that has looked this step must be ready this step — its last step's readiness held a ready car one step behind a car red for it or with
    // its exit blocked)
    if (jqOlder(U, V) && !jqShare(J, U, V)) return U; }
  return null; }
const lyOn = (J, V) => LEFTYIELD.on && !J.dead && !J.dg && V.ai.turn === LEFT_OF[V.ai.d];   // LEFTYIELD: a left-turner at an ordinary junction
function leftCommitted(W, J, V, first) {   // LEFTYIELD: an oncoming left-turner at J already committed — on its arc, or past its stop window before
  const key = J.i + ',' + J.j, back = BACK[V.ai.d], [dx, dy] = DIRS[back];   // the middle (first: only one that goes before V)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const U = A$0[j$0];
    const a = U.ai; if (U === V || !a || a.d !== back || a.turnFor !== key || a.turn !== LEFT_OF[back] || a.hit > 0 || a.rejoin || a.lostT || a.exit) continue;
    if (!a.arc && !((J.x - U.st.x) * dx + (J.y - U.st.y) * dy > 0 && jDist(J, U.st, back, stopBox(J, back) + U.t.L / 2 - 0.15) <= stopBox(J, back) + U.t.L / 2 - 0.15)) continue;
    if (!first || !leftFirst(W, J, V, U)) return U; }
  return null; }
const leftTo = (J, V) => { const pl = planTurn(J, V.ai.d, V.ai.turn, !!V.t.bus, V.ai.lane), [dx, dy] = DIRS[V.ai.d]; return (pl.S[0] - V.st.x) * dx + (pl.S[1] - V.st.y) * dy; };   // to its arc's start
const leftBefore = (J, V) => leftTo(J, V) > 0.05;   // LEFTYIELD: still before its left turn's arc (more than 0.05 b)
function leftFirst(W, J, V, U) {   // LEFTYIELD: of two committed oncoming left-turners V goes first — U not yet on its arc and V nearer its arc's start
  if (U.ai.arc) return false; const a = leftTo(J, V), b = leftTo(J, U); return a < b - 1e-6 || (Math.abs(a - b) <= 1e-6 && W.veh.indexOf(V) < W.veh.indexOf(U)); }   // (a tie: the older)
function lockDrop(W, V) { if (!V.ai || !V.ai.lock) return; const L = W.locks && W.locks[V.ai.lock.key]; if (L) L.holders.delete(V); V.ai.lock = null; }
function targetSpeed(W, V, J, vi) {   // (vi: V's index in tick()'s car loop — the copies' key, skan.js) lights, the junction lock, the exit, anything ahead in the path
  const ai = V.ai, st = V.st, bus = !!V.t.bus;
  let target = (bus ? 0.8 : 1) * (ai.cruise || 0.151); ai.waitOn = null;   // M3: what this car waits for (a car, 'light', 'gate', 'ped', 'player')
  if (MAPCAP.townTraffic) target *= (OTOCZ.on ? otoczK(W, V, gawkSlow(W, V)) : gawkSlow(W, V)) * (V.state === 'smoke' ? GAWK.smoke : 1);   // AI-T4 (witness.js): slow past a wreck or a fire, slow when smoking (v285a D2910: a crowd, a fight, a body, shots — otocz.js)
  if (J && J.bend && !ai.arc) target = Math.min(target, bendIn(J.bend, st, ai.d, ai.turn && ai.turn !== ai.d ? planTurn(J, ai.d, ai.turn, bus, ai.lane).R : J.bend.r));   // Z225:
  // slowing for a curve ahead to its lane's speed, no lights nor lock there (curves.js)
  else if (ai.arc && (ai.arc.bend || ai.arc.jb)) target = Math.min(target, bendV(ai.arc.R));   // (Z5: a joint's arc too — diag_traffic.js)
  if (ai.arc && V.naczU != null && typeof naczArcV === 'function') target = Math.min(target, naczArcV(ai.arc.R));   // zobserw (D1441): a tractor's trailer (naczepa.js)
  const atWork = MAPCAP.city && SVC2.clear && V.svc && V.svc.phase === 'work';   // zfix244 (D429): a unit at work by a junction — no lock, no place in its queue
  if (J && !ai.arc && !J.bend && !atWork) {
    const stopAt = stopBox(J, ai.d) + V.t.L / 2, dj = jDist(J, st, ai.d, stopAt - 0.15);   // (stopBox: STOPLINE; jDist: STOPALONG)
    if (dj < 3.5) target = Math.min(target, TRAFFIC.approach * (bus ? 0.8 : 1));
    if (dj > stopAt - 0.15 && dj < stopAt + 0.25 + st.v * st.v / (2 * TRAFFIC.decel) + st.v) {
      const ph = J.dead || J.nolight ? { ns: 'g', ew: 'g', nsT: 0, ewT: 0 } : lightPhase(W, J.i, J.j),   // (v65: a town corner has no lights)
        mine = ai.d === 'N' || ai.d === 'S' ? ph.ns : ph.ew;   // M1: no lights at a dead end
      let inBox = !lockOK(W, J, V); const lw = lyOn(J, V) ? leftCommitted(W, J, V) : null;   // (LEFTYIELD: an oncoming left-turner committed)
      const shutX = (nd) => !!(ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, nd) > 0);   // K32/K33: a shut road counts as a blocked exit
      let exitBlocked = !exitFree(W, V, J, ai.turn || ai.d) || shutX(ai.turn || ai.d);
      if (EXITKEEP.on && ai.exitJ !== J.i + ',' + J.j) { ai.exitJ = J.i + ',' + J.j; ai.exitT = 0; ai.exitWait = 0; }   // (EXITKEEP: counted per junction)
      const keep = EXITKEEP.on && !exitBlocked && mine !== 'g'; ai.exitT = exitBlocked ? (ai.exitT || 0) + 1 : keep ? ai.exitT || 0 : 0;   // (v63: how long it waits for room)
      if (!exitBlocked && !keep) ai.exitWait = 0;   // (EXITKEEP: not wiped while its light holds it)
      if (exitBlocked && !((V.svc || (ai.ice && W.iceLine)) && !shutX(ai.turn || ai.d) && (ai.exitWait = (ai.exitWait || 0) + 1) < SVC.exitWait)) {   // (zpoj fix: a
        // board's ice-cream van waits for its exit as a unit does — another way out lost its spot for the round: zport_play seeds 5, 7)   // Z29: the exit lane is blocked (e.g. the player's car): take another free way out while still before the turn (K24: a unit on a call waits for its own exit first — a queue clears, a detour round the block costs ~1500 c)
        const shut0 = SHUTTURN.on && shutX(ai.turn || ai.d);   // (D1023, closures.js SHUTTURN: its own way shut — any open way, from any lane, at last back)
        const alt = [ai.d, LEFT_OF[ai.d], RIGHT_OF[ai.d]].filter((nd) => nd !== (ai.turn || ai.d) && exitOK(J, nd) && !intoStub(J, nd) && !shutX(nd) && (laneOK(V, nd) || shut0)
          && exitFree(W, V, J, nd) && (nd === ai.d || (() => { const pl = planTurn(J, ai.d, nd, bus), [dx, dy] = DIRS[ai.d]; return (pl.S[0] - st.x) * dx + (pl.S[1] - st.y) * dy > 0.05; })()));
        if (shut0 && !alt.length && exitOK(J, BACK[ai.d]) && !shutX(BACK[ai.d]) && exitFree(W, V, J, BACK[ai.d])) alt.push(BACK[ai.d]);
        if (alt.length) { const was = ai.turn; ai.turn = alt[Math.floor(W.R() * alt.length)]; exitBlocked = false;
          if (ALTBOX.on) { inBox = altBox(W, J, V); if (inBox === null) { ai.turn = was; inBox = false; exitBlocked = true; } } } }   // (ALTBOX: spawn_back.js)
      const t = ai.d === 'N' || ai.d === 'S' ? ph.nsT : ph.ewT, L = TRAFFIC.light;
      let go = mine === 'g' || (mine === 'f' && t >= L.green + L.amber + L.red + L.flash - 5)   // the first car leaves 5 c before green;
        || (mine === 'a' && amberGo(ai, t));   // AI-T2: a taxi driver or a Seba goes on an early amber, a retiree never
      if (go && mine === 'g' && (amberSafe(ai, t) || ostroznyLate(V, J, t)) && !ostroznyDue(V))   // (v282 D3050: not one due, drvmind.js)
        { const vc = amberSafeV(dj - stopAt); if (vc < AMBERSAFE.min) go = false; else target = Math.min(target, vc); }   // (drvmind.js; v281f D2505: OSTROZNY's stale green)
      if (!go && PASY.on && mine === 'r' && !inBox && !exitBlocked && pasyCzerwStart(W, V, J)) go = true;   // Z502 (D2503): now and then one runs the red, the box free (pasy.js)
      const drop = J.dg ? stopBox(J, ai.d) : TRAFFIC.box;   // (Z225: before the diagonal avenue's mouth, its stop line)
      if (go && yieldBox(V)) go = false;   // (YIELDBOX: pulled over for a unit, it waits as at red — spawn_back.js)
      const jk = J.i + ',' + J.j, own = () => !!ai.lock && ai.lock.key === jk;   // v283fixC (D3123): it holds this junction's lock (now) — the one behind is kept
      if (!go && own()) {   // till its rear is out (M1)
        if (dj - V.t.L / 2 > drop - 0.05) lockDrop(W, V); else go = true; }   // stopping before the box gives the lock back; inside it, drive on
      // v57: on a call, through red
      if (!go && V.svc && V.svc.phase === 'out' && ['med', 'fire'].includes(V.svc.call.kind) && lockOK(W, J, V) === true) { go = true; target = Math.min(target, 0.08); }
      // (slowly, only with the junction box free) — an engine on a call waited 195 c at a red light, K25 put out late
      if (!go && V.zpol && ai.flee && lockOK(W, J, V) === true) go = true;   // Z370 (zpolicja, D1276): the getaway car runs the red, the box free (zawody_poscig.js)
      const pw = TURNYIELD.on && go && !inBox ? turnWait(W, V, J, vi) : null;   // Z323 (D336): a walker on the crossing it turns into (turn_yield.js)
      const cU = go && !inBox ? ostrozny(W, J, V) : null;   // v281f (D2505): a careful driver doesn't follow a turning or crawling car into the box (drvmind.js)
      const nh = go && !inBox && !pw ? noseHeld(W, V) || noClear(W, V, J, ai.turn || ai.d) : null;   // v283fixC (D3122): you or a cone at its bonnet; D3124:
      // no room past the box and the next junction not letting it through — not ready for the box (drvmind.js)
      const qU = JQUEUE.on ? jqStep(W, J, V, go && !exitBlocked && !lw && !pw && !cU && !nh, inBox) : null;   // (JQUEUE: an older car ready for the box)
      if (!go || inBox || exitBlocked || lw || qU || pw || cU || nh) { target = 0;
        ai.waitOn = inBox ? (jxAt(J) && JX.who) || [...((W.locks || {})[J.i + ',' + J.j] || { holders: [] }).holders].find((H) => H !== V) || 'box'
          : qU || (!go ? 'light' : lw && !exitBlocked ? lw : pw && !exitBlocked ? 'ped' : nh && !exitBlocked ? (nh === true ? 'exit' : nh)
            : cU && !exitBlocked ? cU : exitBlocker(W, V, J, ai.turn || ai.d) || 'exit');   // (Z300: the holder it waits for)
        if ((lw || pw || nh) && own() && dj - V.t.L / 2 > drop - 0.05) lockDrop(W, V); }   // (LEFTYIELD, TURNYIELD: yielding before the box it gives its lock back, as at red)
      // (v60: the box holder first, even at red — a gridlock between two junctions read as 'light', reset its jam count on every red and stood for good)   // 'box' / 'exit' when no culprit is found
      // (was 'light': it hid jams)
      else if (!own()) lockTake(W, J, V);   // (D3123: also while it still holds the junction behind — lockTake gives that one back first)
    } else if (lyOn(J, V) && dj <= stopAt - 0.15) {   // LEFTYIELD: past its stop window (committed), before its arc: an oncoming left-turner
      // committed too and first (on its arc, nearer its arc's start, or the lower uid) — it waits where it is, short of the box
      const U = leftCommitted(W, J, V, true); if (U && leftBefore(J, V)) { target = 0; ai.waitOn = U; if (ai.lock && ai.lock.key === J.i + ',' + J.j) lockDrop(W, V); }
    }
  }
  if (PREDJ.on && ai.lock) { const H = jxWatch(W, V); if (H) { target = 0; ai.waitOn = H; } }   // Z300: committed, short of a zone another holds (jx_zones.js)
  if (TURNYIELD.on && target > 0 && turnHold(W, V, J, vi)) { target = 0; ai.waitOn = 'ped'; }   // Z323 (D336): committed, a walker on its exit crossing — short of it
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)];   // AI-T1 (D103): IDM in the town between junctions only — near one (3.5 b) the old stops
  ai.idm = IDM.on && CITY && !ai.arc && !ai.lock && !(J && Math.hypot(J.x - st.x, J.y - st.y) < (J.bend ? J.bend.r + 6 : 3.5) + V.t.L / 2);   // (Z225: braking for a curve)
  const look = TRAFFIC.gap + V.t.L / 2 + st.v * st.v / (2 * TRAFFIC.decel) + 0.4;
  if (ai.arc) {   // on an arc the path curves: probe points along the rest of the arc and the exit lane, not the straight heading
    const A = ai.arc, sg = Math.sign(A.sweep), [ex, ey] = DIRS[ai.turn || ai.d], PX = [], PY = [];
    for (let k = 1; k <= 8; k++) { const sd = k * 0.35; if (sd > look) break; let px, py; const left = Math.abs(A.sweep) - Math.abs(ai.ang - A.a0);
      if (sd / A.R <= left) { const ang = ai.ang + sg * sd / A.R; px = A.C[0] + Math.sin(ang) * A.R; py = A.C[1] + Math.cos(ang) * A.R; } else { const rest = sd - left * A.R; px = A.E[0] + ex * rest; py = A.E[1] + ey * rest; }
      PX.push(px); PY.push(py); }   // zwyd: the probe points first (the same numbers), then only the cars and people that can reach one of them
    const CU = arcNear(W.veh, PX, PY, 'car', null, Math.max(1, 2 * ARCBOX.m + 0.5)); let CP = null;   // (the people: when first asked)
    const CPs = () => CP || (CP = arcNear(W.peds, PX, PY, 'ped', null, V.t.W / 2 + 1));   // (v275a, D1891: to its stopping distance, a walker where he will be — ped_look.js)
    const pFlee = pedLookFlee(V), pLook = !pedLookOff(W, V), aHi = pLook ? Math.max(V.t.L / 2 + 0.6, V.t.L / 2 + pedLookStop(V)) : V.t.L / 2 + 0.6;
    for (let k = 1; k <= PX.length; k++) { const sd = k * 0.35, px = PX[k - 1], py = PY[k - 1];
      const same = (U) => (A.bend && U.ai.arc.bend === A.bend) || (A.jb && U.ai.arc.jb === A.jb) || (DLK.on && dlkSameArc(A, U.ai.arc))
        || sameArc(V, U);   // (Z5: a joint's arc; SAMEARC: spawn_back.js)
      // as a curve's; the arc of the car ahead on one turn at a junction shared by the ways through it, diag_lock.js)
      const own = (U) => V.naczU != null && U.uid === V.naczU;   // (Z388, zsz1: never its own trailer)
      const hitU = CU.find((U) => U !== V && !own(U) && inPath(U, px, py) && !(U.ai && U.ai.arc && !same(U)) && !(MISJUDGE.on && jxBlindTo(W, V, U)) && !apart(V, U) && !atWater(U));   // (Z225: on a
      if (hitU) { target = 0; ai.waitOn = hitU; break; }   // curve the car ahead on it too)
      const pIn = (p) => Math.hypot(p.x - px, p.y - py) < V.t.W / 2 + 0.1 || (pLook && pedLookArc(V, p, px, py, sd));   // (v275a: or where he will be)
      if (!pFlee && sd < aHi && CPs().some((p) => p.mode !== 'dead' && pIn(p) && !atWater(p))) {
        target = 0; ai.waitOn = 'ped'; break; } }   // v52
  } else { const sx = st.x, sy = st.y, f0 = f[0], f1 = f[1];   // zwyd: what does not change in the loops below read once (their cars and people as before)
    const VL = W.veh, CV = SKAN.on ? skanLoop(W) : null, vn = CV ? CV.n : 0, vm = 1.5 * SKAN.m, vw = V.t.W / 2 + 0.1;   // v275u (D2030): the loop's cars' copy as a sieve
    const hm = CV ? CV.lm / 2 : 0;   // (v283perfB: the copy's grid — its window for the longest car, skan.js)
    for (let j = skanWin(TSKV, CV, VL, sx, sy, f0, f1, -vm, look + hm + vm, Math.max(0.5, hm + vw) + vm); j < VL.length; j = skanNext(TSKV, VL, j)) { const U = VL[j];
    if (j < vn && CV.o[j] === U) { const qx = CV.x[j] - sx, qy = CV.y[j] - sy, qa = qx * f0 + qy * f1, hl = CV.l[j] / 2;   // (both tests below need 0 < ahead < look + L/2
      if (!(qa > -vm && qa < look + hl + vm && Math.abs(qx * f1 - qy * f0) < Math.max(0.5, hl + vw) + vm)) {
        if (SKAN.check && U !== V) skanMissW(U.st, sx, sy, f0, f1, look + U.t.L / 2, Math.max(0.5, (U.t.L + V.t.W) / 2 + 0.1)); continue; } }   // and side under 0.5 or (L + W)/2 + 0.1)
    if (U === V || (V.naczU != null && U.uid === V.naczU)) continue;   // zperf (D406): the cheap box first, the pure tests after; Z388: never its trailer
    const rx = U.st.x - sx, ry = U.st.y - sy, ahead = rx * f0 + ry * f1, side = Math.abs(rx * f1 - ry * f0);
    // M5 variant: a separate turning lane past the bridge queue   // (Z107: one on the viaduct, one under it)
    if (side < 0.5 && ahead > 0 && ahead < look + U.t.L / 2 && !(MISJUDGE.on && jxBlindTo(W, V, U)) && !apart(V, U) && !atWater(U)
      && !(PASB.on && pasSkip(W, V, U))) {   // (Z300; Z117 port: no boat in the way; Z286: a broken-down car — round it, pas_blok.js)
      if (TRIPS.turnLane && U.ai && U.ai.gateWait && J && !J.dead && ai.turn && ai.turn !== ai.d && Math.hypot(J.x - st.x,
      J.y - st.y) < 6) { ai.bypass = 12; continue; }
      if (!ai.idm) target = 0; if ((!U.ai || passWreck(V, U)) && U.st.v < 0.01) ai.blocker = U; ai.waitOn = U; }   // (AI-T1: in the town between junctions a leader — idm.js)
    else if (TURNBODY.on && U.ai && ahead > 0 && ahead < look + U.t.L / 2 && side < (U.t.L + V.t.W) / 2 + 0.1 && turnBodyAhead(V, U, look)
      && !(MISJUDGE.on && jxBlindTo(W, V, U)) && !apart(V, U) && !atWater(U)) { if (!ai.idm) target = 0; ai.waitOn = U; } } }   // (D1181: a turned car's body, turn_body.js)
  ai.lead = ai.idm ? idmLead(W, V, f) : null;   // AI-T1 (D103): the car ahead in its lane, from the step's snapshot
  const out = KERBARC.on ? kerbOut(V) : 0;   // Z207: pulling out from the kerb it steers away from people standing at the kerb before it
  const sx = st.x, sy = st.y, f0 = f[0], f1 = f[1], lo = V.t.L / 2 - 0.05, pOff = pedLookOff(W, V), hi0 = V.t.L / 2 + 0.5 + st.v * 4;   // zwyd: read once
  const hi = pOff ? hi0 : Math.max(hi0, V.t.L / 2 + pedLookStop(V)), pLook = !pOff, pStop = pLook ? pedLookStop(V) : 0, plat = pLook ? PEDLOOK.lat : 0.4;   // (v275a, D1890: its stopping distance, ped_look.js)
  const PL = pedLookFlee(V) || (PASY.on && ai.czerw) ? [] : W.peds, CP = SKAN.on ? skanCarPeds(W, V, 'car', vi) : null, mm = 1.5 * SKAN.m;   // zwyd: the people's copy as a sieve (skan.js) — the window SKAN.m wider
  const cn = CP ? CP.n : 0, co = CP ? CP.o : null, cx = CP ? CP.x : null, cy = CP ? CP.y : null, alo = lo - mm, ahi = hi + mm, alat = plat + mm;   // (a getaway car: nobody)
  for (let i = skanWin(TSKP, CP, PL, sx, sy, f0, f1, alo, ahi, alat); i < PL.length; i = skanNext(TSKP, PL, i)) { const p = PL[i];   // (v283perfB: the copy's grid, skan.js)
    if (i < cn && co[i] === p) { const qx = cx[i] - sx, qy = cy[i] - sy, qa = qx * f0 + qy * f1;
      if (!(qa > alo && qa < ahi && Math.abs(qx * f1 - qy * f0) < alat)) { if (SKAN.check) skanMiss(p.x - sx, p.y - sy, f0, f1, lo, hi); continue; } }
    const rx = p.x - sx, ry = p.y - sy, ahead = rx * f0 + ry * f1, lat = rx * f1 - ry * f0;   // zperf (D406): the window first, the pure tests after
    if (!(ahead > lo && ahead < hi && Math.abs(lat) < plat)) continue;   // only in front of the nose
    if (Math.abs(lat) >= 0.4 && !pedLookIn(V, p, ahead, lat, f0, f1, pStop)) continue;   // (v275a: off its band — only one walking into it as the nose gets there)
    if (p.mode === 'dead' || atWater(p) || (ai.bayIn && p.mode === 'busWait')) continue;   // Z57: the bus rolls in beside the people waiting
    // for it (Z117 port: a swimmer is at the water's level — under a deck too)
    if (OMIJ.lie.has(p.mode) && omijBierze(W, V)) continue;   // (Z303-r O1: one lying in the road — round him, omijanie.js; in panic, an arc: a stop as v266)
    if (MAPCAP.city && apartAt(V, p.x, p.y, 0)) continue;   // v116: people under a flyover's deck are not in the way of a car on it
    const kl = (rx * f[1] - ry * f[0]) * out;   // (on its kerb side: it moves away from them — D435: not one at its nose, under KERBARC.near b
    if (out && kl > V.t.W / 2 - KERBARC.side && (ahead - V.t.L / 2 > KERBARC.near || kl > V.t.W / 2 + KERBARC.nearW)) continue;   // off it in its width)
    target = 0; ai.waitOn = 'ped'; }
  const QL = W.props || [], QB = SKAN.on ? skanBlocks(W, V, vi) : null, qn = QB ? QB.n : 0;   // zwyd: the props that are no block passed by their copied flag (skan.js)
  for (let i = skanBlk(TSKQ, QB, QL); i < QL.length; i = skanNext(TSKQ, QL, i)) { const q = QL[i];   // (v283perfB: the blocks only, skan.js)
    if (i < qn && QB.o[i] === q && !QB.b[i]) { if (SKAN.check) { SKAN.q++; if (q.block) SKAN.bad++; } continue; }
    if (!q.block || q.down || q.gone) continue; const rx = q.x - sx, ry = q.y - sy, ahead = rx * f0 + ry * f1;   // K32: a standing cone is a stop
    if (ahead > lo && ahead < hi && Math.abs(rx * f1 - ry * f0) < 0.45) { target = 0; ai.waitOn = 'cone'; } }
  target = omijTarget(W, V, target, f);   // Z303-r O1 (zsz2, D800): round a body or one lying in the lane — slower, its offset ai.omOff (omijanie.js)
  { const g = gateAhead(W, V); if (g != null && g > 0 && g < V.t.L / 2 + 0.3 + st.v * st.v / (2 * TRAFFIC.decel) + st.v) { target = 0; ai.waitOn = 'gate'; } }   // M3: gates of the drawbridge
  { const g = typeof xingAhead === 'function' ? xingAhead(W, V) : null;   // Z305 (D412): a level crossing's lights, or no room past it (railx.js)
    if (g != null && g < V.t.L / 2 + 0.3 + st.v * st.v / (2 * TRAFFIC.decel) + st.v) { target = 0; ai.waitOn = 'gate'; } }
  for (let j$0 = 0, A$0 = W.players; j$0 < A$0.length; j$0++) { const P = A$0[j$0];
    const F = P.foot; if (!F || atWater(F) || (MAPCAP.city && (apartAt(V, F.x, F.y, F.lay) || railUp(F)))) continue;   // Z125 / AI-B1: every player on foot;
    const rx = F.x - st.x, ry = F.y - st.y, ahead = rx * f[0] + ry * f[1];   // (v116: not one a level apart, under a flyover's deck or on it; v118: up on the rail)
    if (ahead > 0 && ahead < V.t.L / 2 + 0.7 && Math.abs(rx * f[1] - ry * f[0]) < 0.45) { target = 0; ai.waitOn = 'player'; } }
  return target;
}
function turnHeld(V, J) {   // SHUTJOIN: a turner waiting at its arc's start just past its junction's middle (a left turn onto a median's avenue) with a shut
  const ai = V.ai, [dx, dy] = DIRS[ai.d], B = junctionAhead(V.st.x - dx * 0.6, V.st.y - dy * 0.6, ai.d);   // street straight on keeps its junction — the next
  return B && ai.turnFor === B.i + ',' + B.j && ROUTE_EXTRA && ROUTE_EXTRA(B.i, B.j, ai.d) > 0 ? B : J; }   // one's decision sent it on into it (Z268)
function railStep(W, V, vi) {   // (vi: V's index in tick()'s loop, skan.js) one cycle on the rails; returns false when the car is off the rails (physics drives it)
  const ai = V.ai, st = V.st, bus = !!V.t.bus; if (ai.exit) return exitStep(W, V);   // Z157: out through its base's door, or in (gates.js)
  if (ai.hit > 0 || ai.rejoin || ai.lostT) return false;   // a driver who gave up rejoining stays put (off the rails) until recycled out of sight
  if (W.olej && W.olej.list.length && olejPoslizg(W, V)) return false;
  if (V.pijak) return false;   // v281l (Z514, D2615): a drunk driver steers it himself (pijak.js, VCTL 'pijak')   // v276d (D2120): on the uncle's oil at speed — it skids off its rails (mg_olej.js)
  if (DGDIR[ai.d] && !ai.arc) return diagStep(W, V);   // Z225: along the diagonal avenue (diag_traffic.js)
  let J = ai.arc ? null : junctionAhead(st.x, st.y, ai.d); if (J && ai.turn && ai.turn !== ai.d && ai.turnFor !== J.i + ',' + J.j) J = turnHeld(V, J);
  if (J && ai.turnFor !== J.i + ',' + J.j) { ai.turn = chooseTurn(W, J, ai.d, V); ai.turnFor = J.i + ',' + J.j; }   // one decision per junction
  if (ai.lock && Math.hypot(ai.lock.x - st.x, ai.lock.y - st.y) > Math.min(TRAFFIC.box + V.t.L / 2 + 0.2, ROAD / 2 + V.t.L / 2 + 0.3) + (ai.lock.m || 0)
    && !ai.arc && !(JQUEUE.on && jqHeld(V))) lockDrop(W, V);   // M1: out of the junction = rear past the kerb line (long buses held it in a short street); Z226: past a median's width more
  const tk = tlodKept(W, V); if (tk === 0 && ai.tlN && Math.abs(st.v) < 0.005) return true;   // (D2031 TLOD: a kept speed between thoughts, else a thought — tlod.js; v275w
  // D2057: targetSpeed called here; v285a D2915: a far car standing at its light or in a standing queue between its thoughts — nothing more to do, lodai.js)
  let target = Math.min(tk != null ? tk : tlodNote(W, V, J, targetSpeed(W, V, J, vi)), bumpSlow(V)); const p = PARAMS[V.t.p];   // (Z302: a speed bump ahead, bumps.js; D2031: tlod.js)
  if (V.t.plansza) target = Math.min(target, p.a / p.k);   // v283 (D3062): a board's own type (pojazdy_planszy.js) never past its own top speed — the driver's
  // cruise is a car's; on the rail nothing else held a trike (vmax × 0.6: 0.168 b/step) under it (0.199 seen, v285e_pojazdy_planszy_test)
  if (STLUCZKA.on && ai.gapa) target = stlGapa(W, V, target);   // Z494 (D2501): a driver looking at his phone, not at the car ahead (stluczka.js)
  if (PASY.on && ai.czerw) target = pasyCzerw(W, V, target, J);   // Z502 (D2503): through his red flat out (pasy.js)
  if (CHARAKTER.on && ai.drv && ai.drv.ch) target = charStep(W, V, J, target);   // Z509 (D2500): the reckless one overtakes (charakter.js)
  if (W.olej && W.olej.list.length) target = Math.min(target, olejWidzi(W, V)); const free0 = target;   // v276d (D2120): oil seen ahead — slow over it (mg_olej.js)
  if (target === 0 && st.v < 0.01 && queueUturn(W, V)) return true;   // M4: turning round in the bridge queue (the arc runs from the next cycle)
  // v52: a gridlock breaker. When the chain of who-waits-for-whom comes back to this car, everyone in the ring has stood ≥ 120 c and
  // this one 240 c, the car in the ring with the lowest uid goes, slowly — a ring at a junction resolves instead of lasting for ever.
  if (TURNBODY.on) target = ringHold(W, V, target);   // (D1181: the breaker's car keeps going through the one it waited for; D1561: a two-car standoff, turn_body.js)
  if (target === 0 && ai.waitOn && ai.waitOn.ai && (ai.stopT || 0) > 240) { const ring = [V]; let U = ai.waitOn;
    while (U && U.ai && !ring.includes(U) && ring.length < 8) { ring.push(U); U = U.ai.waitOn; }
    if (U === V && ring.every((R) => (R.ai.stopT || 0) > 120) && ringPick(ring) === V) {   // (D1181: ringPick, turn_body.js)
      if (TURNBODY.on) ai.unjamGo = { by: ai.waitOn, until: W.cycle + TURNBODY.hold };   // (D1181: kept going, turn_body.js ringHold)
      target = (ai.cruise || 0.151) * 0.5; ai.waitOn = null; W.unjams = (W.unjams || 0) + 1; if (SHOVE.on) ai.unjamC = W.cycle; } }   // (SHOVE: collide.js)
  if (ai.yieldT > 0) { const hold = KERBARC.on && free0 === 0 && (ai.off || 0) > -0.5 && Math.abs(st.v) < 0.005 && (ai.yHold || 0) < KERBARC.hold;   // Z207: boxed in, it
    if (hold) ai.yHold = (ai.yHold || 0) + 1; else ai.yieldT--; if (KERBARC.on && !(ai.yieldT > 0)) ai.yHold = 0;   // pulls over at the first chance (it slid aside)
    target = Math.min(target, ai.off > -0.5 ? 0.04 : 0); }   // K8/K9: pulled over to the kerb, waiting
  if (V.t.bus) { target = busAtStop(W, V, target); if (ai.dwell > 0) ai.waitOn = 'light'; }   // K13: stopping at a bus stop (a proper wait)
  if (V.t.ice) { target = iceAtSpot(W, V, target); if (ai.serveT > 0) ai.waitOn = 'light'; }   // K18: serving ice cream
  if (ai.binGo || ai.binNow) { target = garbAtBin(W, V, target); if (ai.binT > 0) ai.waitOn = 'light'; }   // Z379 (zport, D542): the depot's garbage truck at a bin (kit_town.js)
  if (ai.loadGo || ai.loadT > 0) { target = vanAtLoad(W, V, target); if (ai.loadT > 0) ai.waitOn = 'light'; }   // zpoj fix: a board's melon van loading at the wholesaler (cargo.js)
  if (V.svc) { target = svcAtSpot(W, V, target); if (V.svc.phase === 'work') ai.waitOn = 'light'; }   // K24: a unit on the job (a proper wait)
  if (PASSBY.on && ai.shiftT > 0 && target < KERBARC.crawl && kerbRoom(W, V, J) > KERBARC.room) target = KERBARC.crawl;   // Z207: out round it at a crawl
  if (KERBARC.on && !bus && ai.yieldT > 0 && (ai.off || 0) > -0.5 && target < KERBARC.crawl && (free0 > 0 || kerbRoom(W, V, J) > KERBARC.room) && !kerbTaken(W, V)) {
    target = free0 > 0 ? Math.min(free0, KERBARC.crawl) : KERBARC.crawl; }   // Z207: a unit at its call, the ice-cream van at its spot, a car held up in a queue with room
  // before the next one: on to the kerb at a crawl (they slid there sideways standing still)
  ai.mergeHold = false; if (!(ai.yieldT > 0) && !(ai.bypass > 0) && !ai.bayIn && (ai.off || 0) < -0.05) {   /* (Z57: not while pulling in to its bay) */ const U = mergeBlocker(W, V), [mx, my] = DIRS[ai.d];
    if (U && (U.st.x - st.x) * mx + (U.st.y - st.y) * my < 0) ai.mergeHold = true;   // it is behind: drive on along the kerb, merge when clear (not into its nose)
    else if (U && !(U.ai && U.ai.waitOn === V)) { ai.mergeHold = true; if (U.ai) { target = 0; ai.waitOn = U; } }
    else if (U) { ai.mergeHold = true; ai.kerbT = Math.max(ai.kerbT || 0, 201); } }   // v63 (OWN, chaos s23): the one ahead waits on this one (at the
    // kerb it stands in its turn) — going first means from the kerb, never sideways into its body (two tow trucks merged into each other, 2000 c)   /* the car behind waits for this one (it stands in
    // its path): this one goes first, or both wait for ever */   // a moving one passes; a parked one (no driver) never will: drive on at the kerb past it   // back from the kerb only into a free
    // lane (it swung into a bus alongside, K18 chaos)
  let kerbHeld = false; if (J && ai.turn && ai.turn !== ai.d && Math.abs(ai.off || 0) > 0.06 && !((ai.kerbT || 0) > 200)) {   /* (v52: held at the kerb, it turns from there) */
    const pl = planTurn(J, ai.d, ai.turn, V.t.bus, ai.lane), [tdx, tdy] = DIRS[ai.d], toS = (pl.S[0] - st.x) * tdx + (pl.S[1] - st.y) * tdy;
    if (KERBARC.on) { if (toS < KERBARC.back) target = Math.min(target, KERBARC.crawl); }   // Z207: back to the lane at a crawl before the turn (it stood and slid)
    else if (toS < 0.6) { target = 0; kerbHeld = true; } }
  ai.kerbT = kerbHeld ? (ai.kerbT || 0) + 1 : Math.abs(ai.off || 0) > 0.06 && (ai.kerbT || 0) > 200 ? ai.kerbT : 0;   // v60: its own count — a stopped car cannot
  // edge back to the lane, and stopT reset on every creep (an ice-cream van at the kerb before its turn, a car behind it in the junction: for good)   /* back on the lane line before the turn starts
  // (the arc starts on it: a patrol coming back from the kerb jumped 0.35 b) */
  if (target > 0 && st.v < 0.005) { if (ai.lag == null) ai.lag = ai.first ? 0 : TRAFFIC.startLag; if (ai.lag > 0) { ai.lag--; target = 0; } } else if (st.v >= 0.005) ai.lag = null;   // S2: start-up lag in a queue
  ai.first = !!(J && firstDist(J, V) < stopBox(J, ai.d) + V.t.L / 2 + 0.3);   // (Z274, D217: measured as its stop window)
  if (MAPCAP.townTraffic && hornStep(W, V, target, vi)) return true;   // AI-T3 (D106): the horn, the argument, the turn round (drvmind.js)
  st.v = ai.idm && target > 0 && !ai.arc ? idmStep(V, target, Math.min(V.t.van ? VAN.aiAccel : TRAFFIC.accel, p.a))   // AI-T1: the town follows by IDM
    : st.v < target ? Math.min(target, st.v + Math.min(V.t.van ? VAN.aiAccel : TRAFFIC.accel, p.a)) : Math.max(target, st.v - TRAFFIC.decel);   // K20: the van driver pulls away gently
  if (ai.arc) {   // on the arc
    if (ai.arcOff) { ai.arcOff = false; if (ARCJACK.on) arcRejoin(V); }   // D1033: physics moved it while a player walked to its door (arc_wall.js)
    const A = ai.arc, P = A.p ? arcCarry(A) : null; ai.ang += (st.v / A.R) * Math.sign(A.sweep);   // P: a wall's push kept (arc_wall.js, D434)
    const end = Math.abs(ai.ang - A.a0) >= Math.abs(A.sweep), done = end && !P, ang = end ? A.a0 + A.sweep : ai.ang;
    const fade = A.o ? 1 - Math.abs(ang - A.a0) / Math.abs(A.sweep) : 0;   // v58: the start offset, gone by the end of the turn
    st.x = A.C[0] + Math.sin(ang) * A.R + (A.o ? A.o[0] * fade : 0) + (P ? P[0] : 0);
    st.y = A.C[1] + Math.cos(ang) * A.R + (A.o ? A.o[1] * fade : 0) + (P ? P[1] : 0);
    st.heading = ang / D2R + (A.sweep > 0 ? 90 : -90); st.phi = st.heading; st.yaw = (st.v / A.R) / D2R * Math.sign(A.sweep);
    if (done) { if (A.sweep === -Math.PI) lockDrop(W, V);   // M1: the U-turn is behind the queue, so its lock goes as soon as the half circle ends
      if (MAPCAP.townTraffic && !A.bend) ai.lane = A.dg ? A.lane || 0 : ai.turn === RIGHT_OF[ai.d] ? 9 : 0;   // Z127: out of a right turn kerbside, of a left one on
      // the inner lane (the last lane: 9 → max; Z225: onto or off the diagonal avenue, the lane its arc was planned to)
      // (Z225: round a curve in its own lane)
      // (v283perfB2: an arc whose turn was dropped on the way — diag_traffic.js diagStep on a diagonal's entry — ends on its own way; was a TypeError)
      if (DIRS[ai.turn]) ai.d = ai.turn; ai.turn = null; ai.arc = null; ai.turnFor = arcKeep(V, ai.turnFor); ai.arcJ = null; ai.off = 0; st.heading = DIRS[ai.d][2]; st.phi = st.heading; st.yaw = 0; }   /* off = 0: the turn ends on the lane line; a pull-over begun before it would jump (K24 chaos) */
    return true;
  }
  // pass a parked or abandoned car blocking the lane: after a wait, slide towards the centre line, pass, slide back
  if (target === 0 && ai.blocker) ai.blockT = (ai.blockT || 0) + 1; else if (target > 0) ai.blockT = 0;
  const blk = ai.blocker; ai.blocker = null;
  const passOK = PASSBY.on && !MAPCAP.townTraffic && blk && blk.state === 'wreck' && passRoom(V, blk, J);   // Z207: round a wreck, with room to get back before the junction
  if (ai.blockT > (passOK ? PASSBY.wait : TRAFFIC.blockWait)) { ai.shiftT = 70; ai.blockT = 0; if (PASSBY.on) ai.passing = blk; }
  if (ai.bypass > 0) ai.bypass--;
  { const tgt = ai.omOff != null ? ai.omOff : ai.shiftT > 0 ? 0.85 : ai.yieldT > 0 || ai.bypass > 0 || ai.bayIn ? -0.55 : 0;   // (Z303-r O1: ai.omOff — round a body)
    const toKerb = tgt < (ai.off || 0) - 0.01; ai.dOff = 0;
    // Z57: a bus pulling in to its bay moves sideways only while rolling on (≤ 0.7 × speed), never a crab slide; others as before
    ai.stillT = Math.abs(st.v) < 0.005 && !(ai.dwell > 0) && !(ai.yieldT > 0) && !(ai.lag > 0) ? (ai.stillT || 0) + 1 : 0;
    if (!ai.mergeHold && !(toKerb && kerbTaken(W, V))) {   // pull in only where the kerb strip is free
      const side = V.t.bus && ai.bayIn && W.peds.some((p) => p.mode !== 'dead' && p.mode !== 'busWait' && p.mode !== 'board' && p.mode !== 'alight'
        && Math.abs((p.x - st.x) * Math.sin(st.heading * D2R) + (p.y - st.y) * Math.cos(st.heading * D2R)) < V.t.L / 2
        && Math.abs((p.x - st.x) * Math.cos(st.heading * D2R) - (p.y - st.y) * Math.sin(st.heading * D2R)) < V.t.W / 2 + 0.15);   // v52: someone beside it — no sideways step into them
      // (v63, OWN: 0.15, was 0.35 — someone walking along the pavement 0.3 b from the kerb stopped the bus short of its bay)
      const lim = side ? 0 : V.t.bus && ai.bayIn ? Math.min(0.05, Math.max(ai.stillT > 40 ? 0.004 : 0, 0.7 * Math.abs(st.v))) : 0.05;
      ai.dOff = clamp(tgt - (ai.off || 0), -lim, lim);
      if (V.t.bus && ai.bayIn) ai.inBay = true; else if (ai.inBay && (ai.off || 0) > -0.01) ai.inBay = false;   // (only the bay, not a horn / yield)
      if (V.t.bus && ai.inBay) {   // Z93: in and out of the bay along an S — the sideways speed eases in (≤ 0.004 b/c per cycle), stays ≤ 0.4 × the speed and
        // fades as the lane gets near (12% of what is left), so the body turns out and back gradually (out of the bay it went 35° at once)
        // (v60: stopped short of its bay it slides the rest in at 0.02 b/c — after a turn right before the stop it stood 0.48 b out at 30 c)
        const left = tgt - (ai.off || 0), cap = side ? 0 : Math.max(0.02, 0.7 * Math.abs(st.v)), p0 = ai.dOffP || 0;   // (≥ 0.01: it always ends at the kerb — review v55)
        ai.dOff = Math.abs(left) < 0.002 ? left : clamp(clamp(left * 0.2, -cap, cap), p0 - 0.004, p0 + 0.004); ai.dOffP = ai.dOff; }
      if (KERBARC.on && !(V.t.bus && ai.inBay)) { const left = tgt - (ai.off || 0), p0 = ai.dOffP || 0, sv = Math.abs(st.v);   // Z207: never sideways
        const cap = sv * (sv <= KERBARC.crawl + 1e-9 ? KERBARC.kSlow : KERBARC.k);
        const want = lim === 0 ? 0 : Math.abs(left) < 0.002 ? left : clamp(left * 0.2, -lim, lim), r = clamp(want, p0 - KERBARC.ease, p0 + KERBARC.ease);
        ai.dOff = clamp(clamp(r, Math.min(0, left), Math.max(0, left)), -cap, cap); ai.dOffP = ai.dOff; }   // on the spot: it moves over only while rolling, at most k × its speed
      ai.off = (ai.off || 0) + ai.dOff; } else if (KERBARC.on) ai.dOffP = 0; }
  if (ai.shiftT > 0) ai.shiftT--;   // −: towards the kerb (K8/K9)
  if (PASSBY.on && ai.passing) { const U = ai.passing, [px, py] = DIRS[ai.d];   // Z207: out in the middle until its rear is past the wreck's front
    if (W.veh.includes(U) && (U.st.x - st.x) * px + (U.st.y - st.y) * py > -(U.t.L + V.t.L) / 2 - 0.3) ai.shiftT = Math.max(ai.shiftT, 2);
    else if ((ai.passing = passNext(W, V))) ai.shiftT = Math.max(ai.shiftT, 2); }   // zfix241 (D352): the next one standing in its lane — on past it
  const lcD = LANEPICK.on ? lanePick(W, V, J) : 0;   // (LANEPICK: over to the lane its next turn wants)
  const [dx, dy] = DIRS[ai.d], lo0 = laneOff(ai.d, st.x, st.y, ai.lane), mm = MEDIANS ? medMin(ai.d, st.x, st.y) : 0;   // (Z226: mm — never onto a median)
  const [lox, loy] = THRULANE.on ? thruLane(V, J, lo0) : lo0, thrD = (lox - lo0[0]) + (loy - lo0[1]);   // (THRULANE: over to the exit's lane across the box)
  if (mm && (ai.off || 0) > Math.abs(lo0[0] || lo0[1]) - mm - V.t.W / 2 - 0.05) ai.off = Math.abs(lo0[0] || lo0[1]) - mm - V.t.W / 2 - 0.05;   // (the street's own lane)
  const lc = LANEPICK.on ? laneLc(ai) : 0, ox = lox - Math.sign(lox) * ((ai.off || 0) + lc), oy = loy - Math.sign(loy) * ((ai.off || 0) + lc);   // (Z169 fixes: a unit
  // whose ai never had an offset — a tow truck held off the kerb — got NaN here and spread it to every prop and a player: mp5_match crashed)
  if (dx) { st.y = nearest(HDRIVE, st.y) + oy; st.x += dx * st.v; } else { st.x = nearest(VROADS, st.x) + ox; st.y += dy * st.v; }
  { const lat = (ai.dOff || 0) + lcD + (THRULANE.on ? thruStep(ai, thrD, Math.sign(lox || loy)) : 0), lx = dx ? 0 : -Math.sign(lox) * lat, ly = dx ? -Math.sign(loy) * lat : 0, fv = Math.max(Math.abs(st.v), 0.03) * (st.v < 0 ? -1 : 1);
    // Z93: eased   // Z57: the body is drawn turned the way it moves (view only)
    const tmax = KERBARC.on ? KERBARC.tilt : 25;   // (Z207: up to 45° at a crawl)
    const tt = lat && Math.abs(st.v) >= 0.01 ? clamp(wrap(Math.atan2(dx * fv + lx, dy * fv + ly) / D2R - DIRS[ai.d][2]), -tmax, tmax) : 0;
    V.tilt = (V.tilt || 0) + clamp(tt - (V.tilt || 0), -2.5, 2.5); }
  st.heading = DIRS[ai.d][2]; st.phi = st.heading; st.yaw = 0;
  if (J && ai.turn && ai.turn !== ai.d) {
    const plan = planTurn(J, ai.d, ai.turn, bus, ai.lane), along = (plan.S[0] - st.x) * dx + (plan.S[1] - st.y) * dy;
    if (along <= 0 && along > -0.3 && LOCKHOLD.on && !ai.lock && !J.bend && !lockOK(W, J, V) && !(W.cycle - (ai.unjamC ?? -1e9) < 60)) {   // (Z228 Z2: the box
      st.v = 0; const L = (W.locks || {})[J.i + ',' + J.j]; ai.waitOn = (L && [...L.holders].find((H) => H !== V)) || 'box'; return true; }   // is not its own: wait at
    // the arc's start; D2162: no entry — the diagonal's or a zone's refusal, lockOK — waits for the box)
    if (along <= 0 && along > -0.3) { if (!ai.lock && !J.bend) lockTake(W, J, V); ai.arc = plan; ai.ang = plan.a0;
      const lat = dx ? st.y - plan.S[1] : st.x - plan.S[0]; plan.o = Math.abs(lat) > 0.06 ? (dx ? [0, lat] : [lat, 0]) : null;
      st.x = plan.S[0] + (plan.o ? plan.o[0] : 0); st.y = plan.S[1] + (plan.o ? plan.o[1] : 0); }   // v58: a car still
    // off the lane line at the arc start (at the kerb: the ice-cream van jumped 0.55 b in chaos) keeps its sideways offset, which fades out
    // along the turn; along the lane it snaps to the start as before (every car on its lane line turns exactly as in v57)
    else if (along <= 0 && J.bend) bendJoin(V, plan, -along);   // Z225: on a curve there is no straight on — onto its arc where it is (curves.js)
    else if (along <= 0 && TURNJOIN.on && (!exitOK(J, ai.d) || (ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, ai.d) > 0))) {   // TURNJOIN: no straight on (a T's top;
      // SHUTJOIN: a street shut — a festival's, a roadblock — the turner that crept past its arc's start drove into it) — onto the turn's arc where it is
      // (curves.js bendJoin), not straight on off the street's end; too far past for that: it drives into the exit lane (rejoinPlan towards the turn)
      if (bendGap(V, plan, -along) <= TURNJOIN.near) { if (!ai.lock) lockTake(W, J, V); bendJoin(V, plan, -along); }
      else { if (ai.lock) lockDrop(W, V); ai.rejoin = rejoinPlan(V, ai.turn); ai.turn = null; ai.turnFor = null; } }
    else if (along <= 0) ai.turn = ai.d;   // already past the start of the turn (back on the rails inside the junction after a knock): go straight on, never jump back
  }
  return true;
}
// v275t (D2025, chaos zatoka seed 7, step 16121: the police van SUKA 1.70 b sideways in one step, driving north straight through the ring
// road's junction at 210, 302 — aleja Nadmorska, lane 2.35 b off its line, ends in the junction's middle, szosa nad zatoką, lane 0.65 b, starts
// there: the rails read the lane of the piece the car is on, and the line stepped at the joint; lane 9, 3.35 → 0.65: 2.7 b; the same at 74, 302
// and going south. The only two such joints of the three boards, gen survey): THRULANE — a car going straight on through a junction whose exit
// lane is off its own moves over to it across the box, along an S from its nose's entry (stop window + half its length before the middle) to the
// middle, where the exit piece takes over — never a step; drawn turned the way it moves (tilt). THRULANE=0: as v275 (the step at the middle)
const THRULANE = { on: typeof CITYSW === 'function' ? CITYSW('thrulane', typeof FURKI_THRULANE !== 'undefined' ? FURKI_THRULANE : true) : true, eps: 0.02, ahead: 0.05 };
function thruLane(V, J, lo) {   // THRULANE: the lane line of a straight-on car at its place (lo: its own piece's), blended to the exit's across the box
  const ai = V.ai, st = V.st, no = () => { if (ai.thr) ai.thr = null; return lo; };
  if (!MAPCAP.city || !J || J.dead || J.bend || J.dg || ai.turn !== ai.d || DGDIR[ai.d]) return no();
  const [dx, dy] = DIRS[ai.d], along = (J.x - st.x) * dx + (J.y - st.y) * dy, L = stopBox(J, ai.d) + V.t.L / 2; if (!(along > 0) || along >= L) return no();
  const k1 = laneOff(ai.d, J.x + dx * THRULANE.ahead, J.y + dy * THRULANE.ahead, ai.lane); if (Math.abs(k1[0] - lo[0]) + Math.abs(k1[1] - lo[1]) < THRULANE.eps) return no();
  const u = 1 - along / L, key = J.i + ',' + J.j + ai.d + ai.lane; if (!ai.thr || ai.thr.k !== key) ai.thr = { k: key, u0: u };   // (it starts where it is: a car put
  // or decided straight on inside the window — the police van sent out to a call, born 2 b before the middle — goes over from there, 0.9 b in a step at first)
  const w = ai.thr.u0 >= 1 ? 1 : clamp((u - ai.thr.u0) / (1 - ai.thr.u0), 0, 1), s = w * w * (3 - 2 * w); return [lo[0] + (k1[0] - lo[0]) * s, lo[1] + (k1[1] - lo[1]) * s]; }
function thruStep(ai, d, sg) {   // THRULANE: this step's sideways move of the blend in off's sense (+ towards the street's line; sg: the lane's side) — the body's
  const p = ai.thrP || 0; if (d === 0) { if (p) ai.thrP = 0; return 0; } ai.thrP = d; return -sg * (d - p); }   // drawn turn (d: the blend's offset from its piece's lane; 0 once the exit piece reads)
// Z207 (Michał 5.12, scene „pies-wdowiec”: „samochody nie przesuwają się w bok w miejscu!”, OWN): KERBARC — a car moving over to the kerb
// (yielding, a patrol at an incident, a unit at its call, the ice-cream van at its spot) or back to its lane slid sideways 0.05 b a step
// whatever its speed, standing still too (on: false — v195; the bus's bay keeps its own Z93/v60 rule): the lateral speed is now at most k × its speed (tan 25°, the body's drawn turn,
// Z57), eased by ease a step (an S, as the bus into its bay, Z93); at a crawl (≤ crawl) the wheel is turned hard: kSlow (45°, the drawn turn up to tilt);
// one stopped at its call or spot, or held up in a queue with room (kerbRoom) before the next, creeps on at crawl until it is at the kerb;
// yielding but boxed in (a red light, the queue up to its bumper) it keeps its yield up to hold steps and pulls over once it can roll;
// off the lane before a turn it slows to crawl within back of the turn's start and steers back on (it stood there and slid back); pulling
// out it is not held up by people standing at the kerb beside its nose (side: their distance inside its half-width) — it steers away
const KERBARC = { on: true, k: 0.466, kSlow: 1, ease: 0.004, crawl: 0.035, room: 0.2, hold: 400, tilt: 45, back: 1.2, side: 0.15, near: 0.2, nearW: 0.05 };
// Z207 (z157 review, OWN): PASSBY — a burnt-out wreck standing in a lane held everyone behind it for good: the blocker
// rule (pass a parked car: out towards the middle, 0.85 b, past it, back) waited TRAFFIC.blockWait = Infinity. On the estate a car held up
// wait steps behind one now goes round it — out at a crawl (KERBARC's arc), on in the middle (it clears the oncoming lane: 0.15 b at
// ROAD 3) until its rear is past the wreck's front, then back; a unit called to that very wreck stops behind it as before (on: false — v195)
const PASSBY = { on: true, wait: 90, back: 1.2 };   // (mp2/k29 review of v197: only a wreck — passing empty cars among the players' put cars across the
// lanes; and only with room to be back in its lane, back b past the wreck, before the next junction's box — out in the middle by the box it
// stood face to face with a unit turning in, z157)
function passRoom(V, U, J) { if (!J) return true; const [dx, dy] = DIRS[V.ai.d], st = V.st, far = (U.st.x - st.x) * dx + (U.st.y - st.y) * dy + U.t.L / 2;
  return (J.x - st.x) * dx + (J.y - st.y) * dy - TRAFFIC.box >= far + V.t.L + PASSBY.back; }
function passNext(W, V) {   // zfix241 (D352, OWN): a car passing a wreck ended its pass once its rear was past that wreck — beside the next one of a
  // column (chaos_players seed 7, linux, step 13636: past a wrecked C, beside a wreck D and a burnt bus, it slid back into its lane onto the bus and
  // was pushed out 0.45 b in a step). The pass goes on while something standing in its own lane (a wreck it may pass, a car without a driver) is
  // not yet clear behind (its rear + 0.3, the pass's own margin) or stands alongside ahead within the room the pass needs to get back (PASSBY.back)
  const st = V.st, [dx, dy] = DIRS[V.ai.d], [lox, loy] = laneOff(V.ai.d, st.x, st.y, V.ai.lane), lane = dx ? nearest(HDRIVE, st.y) + loy : nearest(VROADS, st.x) + lox;
  return W.veh.find((U) => { if (U === V || U.st.v >= 0.01 || !(!U.ai || passWreck(V, U)) || Math.abs(dx ? U.st.y - lane : U.st.x - lane) >= U.t.L / 2 + V.t.W / 2) return false;
    const a = (U.st.x - st.x) * dx + (U.st.y - st.y) * dy, h = (U.t.L + V.t.L) / 2; return a > -h - 0.3 && a < h + PASSBY.back; }) || null; }
const passWreck = (V, U) => PASSBY.on && !MAPCAP.townTraffic && U.state === 'wreck' && !(V.svc && V.svc.phase === 'out' && V.svc.call && Math.hypot(V.svc.call.x - U.st.x,
  V.svc.call.y - U.st.y) < 2.5);
function kerbOut(V) {   // Z207: pulling out from the kerb (wants back on its lane line): the side of the kerb in its own frame (+1 right, −1 left), else 0
  const ai = V.ai; if (!((ai.off || 0) < -0.05) || ai.yieldT > 0 || ai.bypass > 0 || ai.bayIn || ai.shiftT > 0 || ai.arc) return 0;
  const [dx] = DIRS[ai.d], [lox, loy] = laneOff(ai.d, V.st.x, V.st.y, ai.lane), a = V.st.heading * D2R, k = dx ? [0, Math.sign(loy)] : [Math.sign(lox), 0];
  return Math.sign(k[0] * Math.cos(a) - k[1] * Math.sin(a)); }
function kerbRoom(W, V, J) {   // Z207: free road in front of its nose (to the vehicle, person or player ahead, the junction's box), up to 3 b
  const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], nose = V.t.L / 2; let room = 3;
  const ahead = (x, y, w, back) => { const rx = x - st.x, ry = y - st.y, ah = rx * f[0] + ry * f[1];
    if (ah > 0 && Math.abs(rx * f[1] - ry * f[0]) < V.t.W / 2 + w + 0.6) room = Math.min(room, ah - nose - back); };
  const may = (x, y, back) => { const ah = (x - st.x) * f[0] + (y - st.y) * f[1]; return ah > 0 && ah - nose - back < 3; };   // v247 (D460): the room unchanged
  for (const U of W.veh) if (U !== V && !(V.naczU != null && U.uid === V.naczU) && may(U.st.x, U.st.y, U.t.L / 2) && !apart(V, U) && !atWater(U))
    ahead(U.st.x, U.st.y, U.t.W / 2, U.t.L / 2);   // (Z388: never its own trailer)
  for (const p of W.peds) if (p.mode !== 'dead' && may(p.x, p.y, 0.1) && !atWater(p)) ahead(p.x, p.y, 0.1, 0.1);
  for (const P of W.players) if (P.foot && !P.dead && !P.foot.sewer) ahead(P.foot.x, P.foot.y, 0.1, 0.1);
  if (J) room = Math.min(room, (J.x - st.x) * f[0] + (J.y - st.y) * f[1] - TRAFFIC.box - nose);
  return room; }
function rejoinPlan(V, want) {   // Z24/Z25: after a knock the driver DRIVES back into a lane (never a jump): the lane along which the car now
  if (want && DGDIR[want]) want = null;   // (Z252 fix, 17.12: TURNJOIN's exit onto the diagonal avenue — laneOff knows only the four axes, the rejoin threw
  // „not iterable” and stopped the step: z230_ahead on zatoka; such a car rejoins the nearest lane as after a knock)
  { const g = !want && DGON && diagRejoin(V); if (g) return g; }   // Z225: on the diagonal avenue, back to its lane (diag_traffic.js; want: TURNJOIN's exit)
  const st = V.st, mv = MEDIANS ? medMin('N', st.x, st.y) : 0, mh = MEDIANS ? medMin('E', st.x, st.y) : 0;   // (Z226: an avenue with its median is wider)
  const onV = Math.abs(st.x - nearest(VROADS, st.x)) < ROAD / 2 + (mv && mv + 1), onH = Math.abs(st.y - nearest(HDRIVE, st.y)) < ROAD / 2 + (mh && mh + 1) && !(V.lay && inViaSquare(st.x, st.y));
  // (Z107: knocked on the viaduct's deck, it rejoins along street 3 only — onto row 2's rails it stayed wedged at the railing for ever)   // points, on the road it stands on
  const S = MAPCAP.city && flyDeckAt(st.x, st.y);   // v116: knocked on a town flyover's deck it rejoins along the flyover only; under it, along the street below
  const axes = S ? (S.hz === !!V.lay ? ['E', 'W'] : ['N', 'S']) : onV && !onH ? ['N', 'S'] : onH && !onV ? ['E', 'W'] : onV ? ['N', 'E', 'S', 'W']
    : Math.abs(st.x - nearest(VROADS, st.x)) < Math.abs(st.y - nearest(HDRIVE, st.y)) ? ['N', 'S'] : ['E', 'W'];   // on a pavement: the nearer road
  const ok = axes.filter((k) => junctionAhead(st.x, st.y, k)), use = ok.length ? ok : axes;   // never towards the map edge with no road ahead (it drove into the wall for ever)
  const d = want || use.reduce((b, k) => (Math.abs(wrap(st.heading - DIRS[k][2])) < Math.abs(wrap(st.heading - DIRS[b][2])) ? k : b));
  if (LANEFIT.on && MAPCAP.city) {   // Z482: the street's own lanes (a one-way's centre, an avenue's two), the nearest — the line the rails keep it on
    const hz = !!DIRS[d][0], base = hz ? nearest(HDRIVE, st.y) : nearest(VROADS, st.x), at = hz ? st.y : st.x; let lane = 0, line = null;
    for (let k = 0, p = null; k < 4; k++) { const o = laneOff(d, st.x, st.y, k), q = base + (hz ? o[1] : o[0]); if (q === p) break;   // (past its last lane: the same line)
      p = q; if (line === null || Math.abs(q - at) < Math.abs(line - at)) { lane = k; line = q; } }
    return { d, line, lane, t: 0, ...(MAPCAP.townTraffic && REJOIN.on ? { bt: 0 } : {}) }; }
  const [ox, oy] = (DIRS[d][0] ? mh : mv) ? laneOff(d, st.x, st.y, 0) : laneOff(d);   // (Z226: an avenue's own inner lane, off its median)
  return { d, line: DIRS[d][0] ? nearest(HDRIVE, st.y) + oy : nearest(VROADS, st.x) + ox, t: 0, ...(MAPCAP.townTraffic && REJOIN.on ? { bt: 0 } : {}) };
  // (v200 fix, drvmind.js REJOIN: its count of steps blocked starts at 0 — undefined, a driver blocked from his first step never backed off)
}
// Z169 fixes (OWN): LOSTV — a 'lost' car (its rejoin gave up, or knocked 6 times in 600 c) stood where it was till it was out of sight;
// beside a player (city_traffic: one wedged at your parked car) that was for ever — and one whose later rejoin brought it back onto its
// lane stood there on the rails for good, still 'lost'. Now a lost car someone sees, with its way along the lane free, tries its lane
// again every 150 c, and once on it is no longer lost (out of sight it is recycled as before, Z148).
const LOSTV = { on: true, retry: 150 };
function aiControl(W, V) {   // the rejoin driver: crawl towards a point 1.2 b ahead on the lane line, reverse when it is behind; rails again once aligned
  if (V.ai.rejoin.dg) return diagControl(W, V);   // Z225 (diag_traffic.js)
  const ai = V.ai, rj = ai.rejoin, st = V.st, [dx, dy, dh] = DIRS[rj.d];
  if (rj.lane != null) { const o = laneOff(rj.d, st.x, st.y, rj.lane); rj.line = dx ? nearest(HDRIVE, st.y) + o[1] : nearest(VROADS, st.x) + o[0]; }   // v283 (D3134):
  // its lane's line where it is now (a one-way's centre fanning out into two lanes: knocked at x 180 it aimed at 216.0, rejoined at 184.7
  // where the lane runs at 215.25 — the rails then set it there in one step, a 0.75 b jump: chaos zatoka seed 23 c 4704)
  const lat = dx ? st.y - rj.line : st.x - rj.line, herr = wrap(dh - st.heading);
  if (Math.abs(lat) < 0.06 && Math.abs(herr) < 6) {   // aligned: the last few hundredths are absorbed by the rails (invisible)
    if (LOSTV.on && ai.lostT && (rj.retry || BUSREJOIN.on)) { ai.lostT = 0; ai.lostC = null; ai.kn = null; }   // (Z169 fixes: back — no longer lost; Z262: any rejoin)
    st.heading = dh; st.phi = dh; if (dx) st.y = rj.line; else st.x = rj.line; ai.d = rj.d; ai.rejoin = null; ai.turn = null; ai.turnFor = null; ai.arc = null; ai.arcJ = null; ai.off = 0; if (rj.lane != null) { ai.lane = rj.lane; ai.lc = null; } return null; }   // Z482: on the lane it rejoined (LANEFIT)   // (off = 0: it now stands on the lane line; a kept kerb offset jumped it 0.4 b, K18 chaos)   // Z33: ai.d was left at the old direction → the rails pulled the car to another road
  if (++rj.t > 500) { ai.rejoin = null; ai.lostT = 1; ai.lostC = W.cycle; return null; }   // wedged: give up, it leaves only out of sight
  const tx = dx ? st.x + dx * 1.8 : rj.line, ty = dx ? rj.line : st.y + dy * 1.8, e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading);
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)]; let rev = Math.abs(e) > 95;
  { const k = V.t.L / 2 + 0.45, wet = (sg) => inWater(st.x + f[0] * k * sg, st.y + f[1] * k * sg) || drawWater(W, st.x + f[0] * k * sg, st.y + f[1] * k * sg); if (wet(rev ? -1 : 1) && !wet(rev ? 1 : -1)) rev = !rev; }   // never back (or drive) into the river
  const blockedTo = (s) => { const busy = (x, y, r) => { const rx = x - st.x, ry = y - st.y, ah = (rx * f[0] + ry * f[1]) * s; return ah > 0 && ah < V.t.L / 2 + r && Math.abs(rx * f[1] - ry * f[0]) < V.t.W / 2 + 0.15; };
    return W.veh.some((U) => U !== V && busy(U.st.x, U.st.y, 0.5 + U.t.L / 2)) || W.peds.some((p) => p.mode !== 'dead' && busy(p.x, p.y, 0.5))
      || W.players.some((P) => P.foot && !P.foot.sewer && !(MAPCAP.city && railUp(P.foot)) && busy(P.foot.x, P.foot.y, 0.5))
      || (MAPCAP.townTraffic && REJOIN.on && rejoinWall(V, f, s)); };   // (v200 fix: a wall too, drvmind.js)   // (AI-B1: every player on foot; v118: not one up on the rail)
  if (rj.back > 0) rj.back--; else if (blockedTo(rev ? -1 : 1)) { if (++rj.bt > 40 && !blockedTo(rev ? 1 : -1)) { rj.back = 40; rj.bt = 0; } } else rj.bt = 0;   // face to face with a car that waits for it (a bus rejoining against a queue): back off a little and try again
  if (rj.back > 0) rev = !rev;
  const s = rev ? -1 : 1, blocked = blockedTo(s);
  const slow = st.v < 0.045 && !blocked;
  return { throttle: !rev && slow ? 1 : 0, back: rev && slow ? 1 : 0, brake: blocked || st.v > 0.07 ? 1 : 0, steer: clamp(s * e / 40, -1, 1) };
}
function stepTraffic(W) { stepLanes(W);   // AI-T0 (D95): the lanes' index — read by nothing in the step yet (lanes.js)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.ai && V.ai.hit > 0 && --V.ai.hit === 0 && V.state !== 'wreck' && !V.ai.exit) {   // v63 (z_p16): the magnet, wet concrete and the roller hold a car (Z157: not at a door)
    // with ai.hit but leave its turn — a stale turn came back after the rejoin (a 4 b jump onto the arc, then a turn with no direction)
    if (V.ai.arc) { V.ai.arc = null; V.ai.turn = null; V.ai.turnFor = null; lockDrop(W, V); }
    V.ai.rejoin = rejoinPlan(V); } }
  if (LOSTV.on) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    const ai = V.ai; if (ai && ai.lostT && !ai.rejoin && !(ai.hit > 0) && V.state !== 'wreck' && V.sinkT == null && ai.lostC != null
    && W.cycle > ai.lostC && (W.cycle - ai.lostC) % LOSTV.retry === 0 && !NEAR.out(W, V.st.x, V.st.y)
    && !W.players.some((P) => P.car && P.car !== V && Math.hypot(P.car.st.x - V.st.x, P.car.st.y - V.st.y) < (P.car.t.L + V.t.L) / 2 + 0.3)) {   // (not one a
    // player's car touches: back on the rails it was a wall to his start that a guest's prediction did not foresee — mp3_predict)
    const rj = rejoinPlan(V), [dx, dy] = DIRS[rj.d];   // LOSTV:
      if (!W.veh.some((U) => U !== V && Math.abs((U.st.x - V.st.x) * dy - (U.st.y - V.st.y) * dx) < (V.t.W + U.t.W) / 2 + 0.2   // once more towards its lane, where someone
        && (U.st.x - V.st.x) * dx + (U.st.y - V.st.y) * dy > 0 && (U.st.x - V.st.x) * dx + (U.st.y - V.st.y) * dy < (V.t.L + U.t.L) / 2 + 1)) ai.rejoin = { ...rj, retry: true }; } }
  // sees it and its way along the lane is free (out of sight a lost car is recycled, Z148; one pressed by a car in front stays lost, as before)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.ai) V.ai.stopT = V.st.v < 0.01 ? (V.ai.stopT || 0) + 1 : 0; }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.ai) { const e = waitEnd(V); V.ai.gateWait = e === 'gate';   // the whole queue behind the gates, also the cars held at a junction by it
    V.ai.jamT = V.st.v >= 0.01 || e === 'gate' ? 0 : e === 'light' || e === 'free' ? (V.ai.jamT || 0) : (V.ai.jamT || 0) + 1; } }
    // (v60: 'free' — a start lag — pauses the count like a red light; zeroing it let a creeping gridlock on street 2 stand for good)   // UWAGI-CHATGPT: only a real jam counts towards removal; a red
    // light pauses the count (it used to reset it and hid jams that block every green)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; V.blocking = 0; }   // v57: a wreck at the head of a queue that holds up a service unit (not its own tow truck)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (!V.svc || !V.ai) continue; let U = V.ai.waitOn; for (let k = 0; k < 40 && U && typeof U === 'object' && U.ai && U.ai.waitOn && typeof U.ai.waitOn === 'object';
    k++) U = U.ai.waitOn;
    if (U && typeof U === 'object' && U.state === 'wreck' && !(V.svc.call && V.svc.call.ref === U)) U.blocking = 1; }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; V.blockingT = V.blocking ? (V.blockingT || 0) + 1 : 0; }
  if (TOWKEEP.on) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.blockingT > TOWKEEP.block && V.blockingT <= 300) V.blockingT = 301; }   // (k29 review: K25's > 300 sooner — tow.js)
  let ND = null, EY = null;   // zwyd: the players' views and the nearest-player distance taken once for the whole filter (KEEP's rules and this are pure)
  const eyesOf = () => EY || (EY = W.players.map((Q) => { const q = posOf(W, Q), h = Q.cam.h || 1, cx = q.x + (Q.cam.LE || 0), cy = q.y + (Q.cam.LN || 0);
    const hv = Q.split ? Math.max(h, viewH(h, VIEWF.def)) : h;   // (zpoj fix: a split half is 8.85 tall at its drawn zoom — z162_popin_test-wies, seed 7: a car
    // 5.8 b above the second player recycled in his half; `wide` below knew it; one screen as before)
    return { Q, h, cx, cy, ax: 5.9 * hv / 2 + 1, ay: (Q.split ? 8.85 : 4.45) * hv / 2 + 1 }; }));
  const outlived = (V) => {   // D335: the traffic's own reason to recycle a car; what keeps one whatever this says — the KEEP rules (veh_keep.js)
      const d = (ND || (ND = NEAR.d(W)))(V.st.x, V.st.y);   // S5.2: from the nearest player (NEAR.d: NEAR.of's distance to the bit)
    const seen = eyesOf().some(({ Q, h, cx, cy, ax, ay }) => (Math.abs(V.st.x - cx) < ax && Math.abs(V.st.y - cy) < ay)   // S5.2: anybody's view
      || (SEEN.on && bodySeen(Q, V, cx, cy, viewH(h, VIEWF.max))));
        // Z7: the view itself (fly-over zoom and the camera's lead reach past 7 b — a jammed car vanished in view, found with K1 on)
    if (MAPCAP.townTraffic && !seen && d > CITYTRAF.ring) return true;   // v65: in the town traffic lives round you
    const wide = () => W.players.some((Q) => { const q = posOf(W, Q), h = Math.max(Q.cam.h || 1, 1.6), cx = q.x + (Q.cam.LE || 0), cy = q.y + (Q.cam.LN || 0);   // (v164
      return (Math.abs(V.st.x - cx) < 5.9 * h / 2 + 1 && Math.abs(V.st.y - cy) < 4.43 * h + 1)   // review: a split half is 8.85·h tall, the fixed camera 1.6)
        || (SEEN.on && bodySeen(Q, V, cx, cy, Math.max(viewH(Q.cam.h || 1, VIEWF.max), 1.6))); });   // (Z162 review: its body in the drawn frame)
    const lostOut = V.ai.lostT && (d > 12 || (MAPCAP.townTraffic && W.cycle - (V.ai.lostC ?? W.cycle) > CITYTRAF.lost && !wide()));   // Z148: in the town not forever within 12 b
    return !(seen || (!lostOut && !(V.ai.jamT > TRAFFIC.stuckOut && d > 7))); };   // M3: removal only after 300 c of a real jam out of sight
    // (a queue at the raised drawbridge stays, UWAGI-CHATGPT); M2: no despawn by distance any more — cars live on the whole map; Z7: never vanish in view;
    // Z29: a car stuck long OUT of view is recycled (the original's world is big: queues dissolve off-screen)
  const why = (V) => (V.sinkT >= SINK ? 'sunk' : 'recycle');   // M1: gone under — only a player's car stays (S5.2: any player's)
  const out = W.veh.filter((V) => !vehKept(W, V, why(V)) && (why(V) === 'sunk' || outlived(V)));   // (v57 K25/K29/K31, Z157, Z192: veh_keep.js)
  if (out.length) { out.forEach((V) => { if (V.svc) V.svcHome = true; lockDrop(W, V); if (V.uid && (V.ai || V.sinkT != null)) { W.tripStats.removed++;
    /* only traffic in the trip balance (a stuck service unit was counted too) */ W.removedLog = (W.removedLog || []).concat([[W.cycle, V.uid, V.ai && V.ai.lostT ? 'lost' : V.ai ? 'stuck' : 'sunk',
    V.st.x.toFixed(1), V.st.y.toFixed(1), !V.ai ? null : typeof V.ai.waitOn === 'object' && V.ai.waitOn ? 'car ' + V.ai.waitOn.uid : V.ai.waitOn]]).slice(-50); } });
    vehRemove(W, out.filter((V) => why(V) === 'sunk'), 'sunk'); vehRemove(W, out.filter((V) => why(V) === 'recycle'), 'recycle'); }   // S5.2: every player's car put right
  spawnStep(W);   // a new car once every 9 steps (traffic_spawn.js)
}
// v283 (D3114): a rejoin done drops a turn's arc begun on its way too (v281e_przebiegi zatoka: a kebab van back on its lane with an arc and no
// turn — railStep ended the arc into ai.d = null, DIRS[null]: the core threw at step 13007)
function waitEnd(V) {   // follow what this car waits for: 'gate' | 'light' | 'free' (about to move: start lag) | 'ped' | 'player' | 'parked' | 'loop'
  // (v57: a wreck never 'drives off' — a queue behind one is a jam)
  let U = V; for (let k = 0; k < 40; k++) { if (!U.ai || U.state === 'wreck') return 'parked'; if (U.ai.hit > 0 || U.ai.rejoin || U.ai.lostT) return 'offrail'; const w = U.ai.waitOn;
    if (!w) return 'free'; if (typeof w === 'string') return w; if (w === V) return 'loop'; U = w; } return 'loop';
}
function knock(V, W) { if (V.ai) { if (W) { lockDrop(W, V); wedged(W, V); } V.ai.hit = 40; V.ai.arc = null; V.ai.turn = null; V.ai.rejoin = null; } }   // called by the collision code
function wedged(W, V) {   // v52: knocked 6 times in 600 c without getting 1 b anywhere (its rejoin drove it into the map edge again and again):
  // it gives up (lost) and leaves when out of sight, like a driver that never got back to a lane
  const k = V.ai.kn || (V.ai.kn = { n: 0, c: W.cycle, x: V.st.x, y: V.st.y });
  if (W.cycle - k.c > 600 || Math.hypot(V.st.x - k.x, V.st.y - k.y) > 1) Object.assign(k, { n: 0, c: W.cycle, x: V.st.x, y: V.st.y });
  if (++k.n >= 6) { V.ai.lostT = 1; V.ai.lostC = W.cycle; } }
function carjackDriver(W, V, P = W.players[0]) {   // S5.3: P — the one who pulls the driver out
  // Z15: the pulled-out driver either flees in panic or tries to win the car back (OWN until S2 measures it)
  if (!V.ai) return; const a = V.st.heading * D2R;
  if (V.t.police && !polOf(W).off) {   // Z49 (OWN): out of a patrol car comes a police officer, not a passer-by — at once after you to arrest you; wanted ≥ 3 (Z272: ≥ 2)
    W.peds.push({ x: V.st.x + Math.cos(a) * (V.t.W / 2 + 0.3), y: V.st.y - Math.sin(a) * (V.t.W / 2 + 0.3), h: V.st.heading + 90, spd: POLICE.run, col: 'cop', mode: 'cop', cop: true,
      lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, timer: 0, cool: 0, arrestT: 0, target: P.id, ...(POLICE.cap ? { unit: copUnitNew(W) } : {}) });   // (Z164: a unit)
    lockDrop(W, V); V.ai = null; easeTheft(W, P); evDla(W, 'door', 'wyciągasz policjanta z radiowozu — rusza za tobą!', P); return; }
  const chase = W.R() < 0.2;   // S2: n=2 walked away at 0.056 b/c; the chase is OWN
  const dry = (x, y) => x > 0.1 && y > 0.1 && x < WW - 0.1 && y < WH - 0.1 && !inWater(x, y), spots = [];   // Z92: thrown clear of the car, on dry ground (on a
  for (const side of [1, -1]) for (const k of chase ? [0.9, 0.6, 0.3] : [0.3]) spots.push(pushOutFixed(V.st.x + side * Math.cos(a) * (V.t.W / 2 + k), V.st.y - side * Math.sin(a) * (V.t.W / 2 + k),
    0.09));
  const [px, py] = spots.find(([x, y]) => dry(x, y)) || [V.st.x, V.st.y];   // bridge 0.9 put him in the river — review v55)
  const p = { x: px, y: py, h: V.st.heading + 90, spd: chase ? 0.075 : 0.056, col: 'p3',
    // Z92: thrown out first (30 c), then after you
    lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, mode: chase ? 'down' : 'flee', timer: chase ? 30 : 70, after: chase ? ['chase', 400, W.cycle + 40] : null, cool: 0, car: V, driver: true };
  p.thief = P.id;   // Z334 (D343 B): who pulled him out — the face he knows while he chases (pamiec.js)
  lockDrop(W, V); W.peds.push(p); V.ai = null; evDla(W, 'door', chase ? 'kierowca chce odzyskać auto — biegnie za Tobą!' : 'kierowca odchodzi, klnąc na czym świat stoi', P);
  if (V.t.limo && typeof limoJack === 'function') limoJack(W, V, P);   // v274d (D1771): the chauffeur in black, the passenger out of the back door (limuzyna.js)
}
