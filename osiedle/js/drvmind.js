// @furki rank=1190 core
// @furki export=ARCH,ARCH_D,DRVM,archOf,archWeights,driverOf,amberGo,OSTROZNY,ostrozny,ostroznyLate,ostroznyDue,DRVH,hornStep,cityUturn,BUSTURN,queueOn,turnRoom,backFree,BUSREJOIN,PLAYTURN
// @furki switch=AMBERSAFE url=- default=on z=Z190,Z197 v=v200 — AMBERSAFE=0: a retiree on a stale green no longer eases off to stop at the line (drvmind.js)
// @furki switch=REJOIN url=- default=on z=Z190,Z197 v=v200 — REJOIN=0: a rejoining car presses on a wall again (drvmind.js); all six off: the town as v199)
// @furki switch=BUSTURN url=busturn default=on z=Z153 d=D173 v=v228 — BUSTURN=0: a town car turns round with no look at its body's sweep, the queue behind it never, a bus never (drvmind.js
// @furki switch=BUSTURN — BUSTURN; the town as v227)
// @furki switch=OSTROZNY url=- default=on z=Z509 d=D2505 v=v281 — OSTROZNY=0: a driver who never goes on amber follows a turning or crawling car into a
// @furki switch=OSTROZNY — junction's box again and takes a green he can't get through any more, caught in it when his light goes (drvmind.js; as v280)
// @furki switch=PLAYTURN url=playturn default=on d=D1940 v=v275 — PLAYTURN=0: a town car stopped by you standing in its lane honks for ever (or its driver
// @furki switch=PLAYTURN — gets out), the queue behind it waits for good (drvmind.js; as v274)
// furki — MANIFEST-AI AI-T2 (§4.7; D105, OWN): who drives a town car. drvOf (traits.js, AI-F4) gives each driver his numbers from the
// world's seed and the car's uid; drvmind picks his archetype, weighted by the district he sets off in and the hour (W.hour), which shifts
// them: the taxi driver squeezes in (faster, a shorter headway, through on an early amber), the retiree never (slower, a longer headway,
// he stops on amber), the delivery driver steady, the commuter the middle, "Seba" fast and close. In the town the cruise speed comes from
// here instead of a draw of W.R (the traffic's shared stream). Plain JSON on V.ai.drv; the estate's drivers as before.
const ARCH = { commuter: { w: 40, v: 1, T: 1, amber: 0.25 }, taxi: { w: 15, v: 1.12, T: 0.75, amber: 0.8 }, delivery: { w: 15, v: 0.94, T: 1, amber: 0.3 },
  retiree: { w: 15, v: 0.9, T: 1.25, amber: 0 }, seba: { w: 15, v: 1.2, T: 0.6, amber: 0.9 } };
const ARCH_D = { srodmiescie: { taxi: 2 }, zaklady: { delivery: 2 }, stocznia: { delivery: 2 }, port: { delivery: 1.5 }, osiedle: { retiree: 1.5 }, ogrody: { retiree: 2 } };
const DRVM = { amberT: 8, night: [22, 5], on: true };   // through on amber: its first 8 steps, a leaning over 1/2 (on: false — v156's drivers)
const archNight = (h) => h >= DRVM.night[0] || h < DRVM.night[1];   // (by night no retirees, twice the taxis and Sebas)
function archWeights(kind, hour) { const o = {};
  for (const [k, A] of Object.entries(ARCH)) o[k] = A.w * ((ARCH_D[kind] || {})[k] || 1) * (archNight(hour) ? (k === 'retiree' ? 0 : k === 'taxi' || k === 'seba' ? 2 : 1) : 1);
  return o; }
function archOf(seed, uid, kind, hour) { const Wt = archWeights(kind, hour), tot = Object.values(Wt).reduce((a, b) => a + b, 0);
  let u = u01(h32(seed | 0, uid | 0, RND.DRV, 40)) * tot; for (const [k, w] of Object.entries(Wt)) { if ((u -= w) < 0) return k; } return 'commuter'; }
const areaKind = (x, y) => ((MAPCAP.city && CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1) || { kind: 'osiedle' }).kind;
function driverOf(W, uid, x, y) {   // → V.ai.drv: drvOf's numbers, the archetype, its cruise speed (b/step), headway factor and amber leaning
  const s = W.seed | 0, d = drvOf(s, uid), kind = areaKind(x, y), arch = archOf(s, uid, kind, W.hour ?? DAYCLOCK.start), A = ARCH[arch], [c0, c1] = TRAFFIC.cruise;
  const base = c0 + (c1 - c0) * (d.v0 - DRVR.v0[0]) / (DRVR.v0[1] - DRVR.v0[0]);
  return { ...d, arch, kind, cruise: Math.round(Math.min(c1 * 1.2, Math.max(c0 * 0.8, base * A.v)) * 1e4) / 1e4, Tk: Math.round(A.T * d.T / 39 * 1e3) / 1e3,
    amber: A.amber, redRun: arch === 'retiree' ? 0 : d.redRun }; }
const amberGo = (ai, t) => !!ai.drv && ai.drv.amber > 0.5 && t < TRAFFIC.light.green + DRVM.amberT;   // (t: the phase's clock — amber starts at green's end)
// v200 fix (ai_t2_drivers, seed 7: a retiree at 0.1 b/step 0.06 b before the stop line when amber came — he braked and stopped 0.05 b
// over it, an amber taken; any change of the town's timing could put a retiree there, as base's seed 23 at amber's first step): AMBERSAFE — a
// driver who never goes on amber (amber 0: the retiree), in the last quarter of a green (stale) eases off so he can always stop at the line
// (his speed v with v/2 + v²/(2·decel) ≤ the way to the line); too close to stop at the line any more, he waits there for the next green.
// Town only. On by default; FURKI_AMBERSAFE = false in a headless core (build_core.sh AMBERSAFE=0) — as before
const AMBERSAFE = { on: typeof FURKI_AMBERSAFE !== 'undefined' ? !!FURKI_AMBERSAFE : true, stale: 0.75, min: 0.02 };
const amberSafe = (ai, t) => AMBERSAFE.on && MAPCAP.city && !!ai.drv && ai.drv.amber === 0 && t >= TRAFFIC.light.green * AMBERSAFE.stale;
const amberSafeV = (s) => (s <= 0 ? 0 : TRAFFIC.decel * (Math.sqrt(0.25 + 2 * s / TRAFFIC.decel) - 0.5));   // (the largest v that stops within s)
// v281f (D2505, OWN — ai_t2_drivers' D124 check, retirees on amber or red, on v281's busier town: a retiree bus took the box on green behind
// a bus turning out of it, the turning bus stood 165 steps on its arc and the retiree went on into the box on red; seed 23 the same behind a
// queue): OSTROZNY — a driver who never goes on amber (the retiree, the grandpa: drv.amber 0) at his stop line doesn't follow into the box a car
// from his own approach that holds the box and turns there or crawls (under OSTROZNY.v): he waits at the line till it is out — a careful
// driver never stands in a junction. Town only; FURKI_OSTROZNY = false (build_core.sh OSTROZNY=0): as v280
const OSTROZNY = { on: typeof FURKI_OSTROZNY !== 'undefined' ? !!FURKI_OSTROZNY : true, v: 0.05 };
// The same careful driver at a green he would not get to the junction's middle on any more (at the approach speed, from his speed now, before
// the green ends — seed 7, zatoka: a retiree in a lane 2.35 b off the axis took the box at green's step 55, crossed it at 0.1 b/step and was in
// the middle at amber) — the green is stale for him: AMBERSAFE's ease-off to stop at the line, from that step on (traffic.js targetSpeed)
const ostroznyLate = (V, J, t) => { if (!OSTROZNY.on || !MAPCAP.city || !V.ai.drv || V.ai.drv.amber !== 0) return false;
  const [dx, dy] = DIRS[V.ai.d], st = V.st, ap = TRAFFIC.approach * (V.t.bus ? 0.8 : 1), s = (J.x - st.x) * dx + (J.y - st.y) * dy;
  const T = (s1, v, a) => s1 / ap + Math.max(0, ap - v) / a, G = TRAFFIC.light.green;   // (the steps to the middle from s1 b off it at v)
  if (t + T(s, st.v, TRAFFIC.accel) <= G) return false; const sL = stopBox(J, V.ai.d) + V.t.L / 2 + 0.25;   // (sL: the far end of his stop window)
  if (T(sL, 0, TRAFFIC.accel) <= G) return true; const a = Math.min(V.t.van ? VAN.aiAccel : TRAFFIC.accel, PARAMS[V.t.p].a);   // v283fixC (D3120): a box
  return t + T(s, st.v, a) > T(sL, 0, a); };   // too big to cross in a green from its line — late only when later than from his line at the green's start
// (z5_ukosy zatoka seed 7: at the five-arm junction a retiree bus's line is 7.4 b off the middle — 99 steps from it, the green 84: every green was
// late for him from its first step, he stood for good and the queues behind the box yielded to him, older, the taxi 1035 c; ostroznyDue never
// came — his creep on the flash's last steps reset stopT. Elsewhere as before: the box's middle within a green from the line)
// v282 (D3050, city_traffic miasto seed 7: a retiree behind a turning bus missed a green, at the next the oncoming bus held the box
// till green's step 77 — stale again, he stood 611 steps): one who has stood at his line through a whole red and more is due — he goes on
// his green while it lasts, stale or not (AMBERSAFE's and the late green's ease-off skip him)
const ostroznyDue = (V) => { const L = TRAFFIC.light; return OSTROZNY.on && MAPCAP.city && (V.ai.stopT || 0) > L.amber + L.red + L.flash; };
// v283fixC (D3122, z236_events zatoka: the wedding stood for good — a right-turner took the box at each green with you standing at its bonnet
// in the box, the oncoming bus's left turn yielded to it every green, its rear in the junction behind held a turner there and the wedding
// behind that — you walked behind the wedding): at its stop line a car with a person on foot or a standing cone at its bonnet (the windows of
// traffic.js targetSpeed's own stops for them) is not ready for the box: it waits there as for a walker on its crossing (TURNYIELD's pw), lock given back
function noseHeld(W, V) {   // → 'player' | 'cone' | null (traffic.js targetSpeed, the stop window)
  const st = V.st, a = st.heading * D2R, f0 = Math.sin(a), f1 = Math.cos(a), lo = V.t.L / 2 - 0.05, hi = V.t.L / 2 + 0.5 + st.v * 4;
  for (const P of W.players) { const F = P.foot; if (!F || atWater(F) || (MAPCAP.city && (apartAt(V, F.x, F.y, F.lay) || railUp(F)))) continue;
    const rx = F.x - st.x, ry = F.y - st.y, ah = rx * f0 + ry * f1; if (ah > 0 && ah < V.t.L / 2 + 0.7 && Math.abs(rx * f1 - ry * f0) < 0.45) return 'player'; }
  for (const q of W.props || []) { if (!q.block || q.down || q.gone) continue; const rx = q.x - st.x, ry = q.y - st.y, ah = rx * f0 + ry * f1;
    if (ah > lo && ah < hi && Math.abs(rx * f1 - ry * f0) < 0.45) return 'cone'; }
  return null; }
// v283fixC (D3124, OWN — the lock-drop found under D3122: a bus 1.84 b long went straight on over a junction 5 b before the next one, stopped at
// that one's red with its body in the first box, and a turner took the first box over it): a vehicle longer than the room past the junction (the
// next junction's stop line nearer than its length beyond this box's far edge — a block an ordinary car fits in; a shorter one is a twin junction
// all share, as before) waits at its line when it would reach the next line at its red — its light not green when it gets there (the steps to it
// from its place at the approach speed), or a car crossing its way holding the next box. After a whole light cycle waiting it goes as before
// (never starved). Town only, not on or onto a diagonal avenue (diag_lock.js).
const NOCLEAR = { car: 0.95 + 0.2, m: 0.2 };
function noClear(W, V, J, e) {   // → the next junction's holder it waits for, true (its light), or null (traffic.js targetSpeed, the stop window)
  const ai = V.ai, st = V.st, L = TRAFFIC.light, P = L.green + L.amber + L.red + L.flash; if (!MAPCAP.city || !CITYNET || J.dead || J.dg || !DIRS[e] || DGDIR[e]) return null;
  const N = CITYNET.nodes.get(CITYNET.key(J.i, J.j)), Q = N && N.ex && N.ex[e] && CITYNET.next(N, e); if (!Q || Q.dead || Q.dg) return null;
  const room = Math.abs(Q.x - J.x) + Math.abs(Q.y - J.y) - exitBox(J, e) - stopBox(Q, e);
  if (room < NOCLEAR.car || room >= V.t.L + NOCLEAR.m || (ai.ncT || 0) > P) { ai.ncT = 0; return null; }
  const H = (W.locks || {})[Q.i + ',' + Q.j], U = H && [...H.holders].find((X) => X !== V && X.ai && X.ai.d !== e);
  const s = Math.abs(Q.x - st.x) + Math.abs(Q.y - st.y) - stopBox(Q, e) - V.t.L / 2, ap = TRAFFIC.approach * (V.t.bus ? 0.8 : 1);
  const tq = Math.max(0, s) / ap + Math.max(0, ap - st.v) / TRAFFIC.accel, ph = Q.nolight ? null : lightPhase(W, Q.i, Q.j);
  const red = !!ph && (((e === 'N' || e === 'S' ? ph.nsT : ph.ewT) + tq) % P) >= L.green;   // (its light when it gets there)
  const held = U || red || null; ai.ncT = held ? (ai.ncT || 0) + 1 : 0; return held; }
function ostrozny(W, J, V) {   // → the car V waits for at its line, or null (traffic.js targetSpeed)
  if (!OSTROZNY.on || !MAPCAP.city || !V.ai.drv || V.ai.drv.amber !== 0 || V.ai.lock) return null; const key = J.i + ',' + J.j;
  for (const U of W.veh) { const a = U.ai; if (U !== V && a && a.lock && a.lock.key === key && a.d === V.ai.d && ((a.turn && a.turn !== a.d) || U.st.v < OSTROZNY.v)) return U; }
  return null; }
// AI-T3 (§4.7 the ladder; D106, OWN): a town driver stopped by a car nobody drives, by you on foot or by a walker off the zebras honks
// when his patience runs out (60–300 steps, drvOf's patience; at a walker in the road ≤ 40), then every 60 steps; a horn near shortens
// the patience of the stopped cars round it (a chain); after 3 honks a quick-tempered one (rageProb in its top half) gets out to argue (K8's
// 'rage'); after 4 at a standing car he turns round where the other lane is free and drives another way. The estate as before (S2).
const DRVH = { every: 60, ped: 40, chain: 30, chainR: 4, rage: 3, turn: 4, temper: 0.15, on: true };   // (temper: the top half of drvOf's rageProb, 0–0.3)
// v275g (D1940, OWN): you on foot standing in its lane (the z238 driver by a pizzeria's kerb, zatoka): after 4 honks he did nothing more — a calm
// driver stood for good, and the queue behind him (each waiting on a car WITH a driver) never entered the ladder: 2800 steps, pizza cars caught in it.
// PLAYTURN: after DRVH.turn honks at a player who does not move he turns round as at a standing car; the queue's head may be such a car too (queueOn).
const PLAYTURN = { on: MAPCAP.townTraffic && CITYSW('playturn', typeof FURKI_PLAYTURN !== 'undefined' ? FURKI_PLAYTURN : true),
  foot: { t: { L: 0.4, W: 0.4 } }, back: 1.5 };   // (you on foot as a box in the turn's sweep: the car backs off first, turnRoom, or does not turn)
function hornStep(W, V, target, vi) {   // (vi: V's index in tick()'s car loop, skan.js)   // railStep, the town: one step of the ladder for a car that stands
  if (BUSTURN.on && V.ai.backUp > 0) return backStep(W, V);   // Z153: backing off for its turn round
  const ai = V.ai, st = V.st; if (!DRVH.on || !MAPCAP.city || st.v >= 0.05 || ai.arc) { ai.hornT = 0; if (st.v >= 0.05) ai.honks = 0; return false; }   // (standing:
  // IDM's last creep to 0.48 b behind the leader and the inching after the start lag count as standing)
  const w = ai.waitOn, car = w && w.st && !w.ai && w.st.v < 0.01, J = junctionAhead(st.x, st.y, ai.d), mid = !J || Math.hypot(J.x - st.x, J.y - st.y) > 3.5 + V.t.L / 2;
  const a = st.heading * D2R, sa = Math.sin(a), ca = Math.cos(a), h0 = V.t.L / 2 - 0.05, h1 = V.t.L / 2 + 1.3;   // (z231 v251: the sine, cosine and window once a car)
  const front = (x, y) => { const rx = x - st.x, ry = y - st.y, f = rx * sa + ry * ca;   // (before his bonnet, 1.3 b: targetSpeed's window shrinks when he stands)
    return f > h0 && f < h1 && Math.abs(rx * ca - ry * sa) < 0.45; };
  const pl = () => w === 'player' || W.players.some((Q) => Q.foot && !atWater(Q.foot) && front(Q.foot.x, Q.foot.y));   // (Z117 port: a swimmer under the deck: nobody there)
  const ped = () => { if (w === 'ped') return true; const PL = W.peds, C = SKAN.on ? skanCarPeds(W, V, 'horn', vi) : null, r = h1 + 0.45;   // (zwyd: the people's copy as a sieve —
    for (let i = 0; i < PL.length; i++) { const p = PL[i]; if (skanFar(C, i, p, st.x, st.y, r)) continue;   // skan.js; a person in his window is within h1 + 0.45 on an axis)
      if (p.mode !== 'dead' && p.mode !== 'gone' && front(p.x, p.y) && !atWater(p)) return true; } return false; };
  // (z231 v251: pl and ped asked only when the reasons before them are not — pure tests, the same answer; the town's 4 players: −1 % of a step)
  const why = car ? 'car' : pl() ? 'player' : mid && ped() ? 'ped' : BUSTURN.on && queueOn(w) ? 'queue' : null; if (!why) { ai.hornT = 0; return false; }
  const P = Math.round(60 + 240 * (ai.drv ? ai.drv.patience : 0.5)), due = why === 'ped' ? Math.min(DRVH.ped, P) : ai.honks ? DRVH.every : P;
  if (++ai.hornT < due) return false; ai.hornT = 0; ai.honks = (ai.honks || 0) + 1;
  W.sfx.push({ type: 'horn', x: st.x, y: st.y, npc: true }); stimEmit(W, 'horn', st.x, st.y, null);
  for (const U of W.veh) if (U !== V && U.ai && U.st.v < 0.01 && Math.hypot(U.st.x - st.x, U.st.y - st.y) < DRVH.chainR) U.ai.hornT = (U.ai.hornT || 0) + DRVH.chain;
  const shotNear = OMIJ.on && omijPanika(W, V);   // v283 (D3112): a shot or a blast heard lately where he is — nobody steps out to beat a gunman
  // (v285a_z124 (4) seed 3: after fixC's D3122 a bus driver walked up to you firing your pistol, beat you down 60 steps: three shots not fired)
  if (ai.honks === DRVH.rage && why !== 'ped' && why !== 'queue' && ai.drv && ai.drv.rageProb > DRVH.temper && !shotNear) { const d = driverOut(W, V, 'rage');   // Z181 (MPFIX): at whom
    const Q = W.players.find((R) => R.foot && !atWater(R.foot) && front(R.foot.x, R.foot.y)) || W.players.find((R) => !R.foot && R.car && R.car === w);
    if (RAGEAT.on && Q) d.rageAt = Q.id; return true; }   // (he honked — the player standing before his bonnet, or whose car he waits on)
  if (ai.honks >= DRVH.turn && (why === 'car' || why === 'queue' || (PLAYTURN.on && why === 'player'))) return cityUturn(W, V);   // (D1940: you standing there too)
  return false; }
function cityUturn(W, V, noBack) {   // turn round here, mid-street, when the other lane is free (no junction within reach; a bus only with BUSTURN): a new way from the next junction
  const ai = V.ai, st = V.st, hz = ai.d === 'E' || ai.d === 'W', R = CITYRUNS.find((Q) => Q.hz === hz && (hz ? Math.abs(st.y - Q.c) < 1.5 && st.x >= Q.a && st.x <= Q.b
    : Math.abs(st.x - Q.c) < 1.5 && st.y >= Q.a && st.y <= Q.b)); if (!R || (V.t.bus && !BUSTURN.on) || !ai.trip) return false;
  if (typeof xingNoTurn === 'function' && xingNoTurn(V)) return false;   // Z305 (D412): never by a level crossing (railx.js)
  const back = BACK[ai.d], c = hz ? { x: st.x, y: R.c } : { x: R.c, y: st.y }, Jb = junctionAhead(st.x, st.y, back);
  if (Jb && Math.hypot(Jb.x - st.x, Jb.y - st.y) < TRAFFIC.box + V.t.L) return false; const [ox, oy] = laneOff(back, c.x, c.y, 0);
  if (W.veh.some((U) => U !== V && Math.hypot(U.st.x - (c.x + ox), U.st.y - (c.y + oy)) < 1.6)) return false;   // (room on the other lane)
  if (BUSTURN.on) { const b = turnRoom(W, V, R, c, back); if (b == null) return false;   // Z153: its body's sweep clear, or backed off first
    if (b > 0) { if (noBack) return false; ai.backUp = b; W.tripStats.backoffs = (W.tripStats.backoffs || 0) + 1; return backStep(W, V); } }
  const plan = uturnFrom(V, planTurn(c, ai.d, back, false)); lockDrop(W, V); ai.arc = plan; ai.ang = plan.a0; ai.turn = back; ai.turnFor = 'u' + W.cycle;
  ai.trip.path = []; ai.trip.via.push([-1, -1, W.cycle, 'zawraca: droga zastawiona']); ai.honks = 0; W.tripStats.uturns = (W.tripStats.uturns || 0) + 1; return true; }
// Z153 (D173, OWN; own finding 4.12): at a town's start a queue stood 40–120 s behind your parked car. Measured (z153_queue_probe, seeds
// 1–16, 3000 steps, both boards): the first car behind it honked 4 times and began its turn round, but its half circle (R 0.75) swept its
// front into your car's rear 0.8 b ahead — its arc's own path check stopped it at 4–11° and it stood there for good (on an arc the ladder
// is off); everyone behind it waited on a car with a driver, so never entered the ladder; and a bus was not let turn round at all.
// BUSTURN: (1) before the half circle the body's sweep (box + 0.05 b at 13 poses, and the arc's own probe points every 0.025 b, traffic.js inPath) must
// be clear of every vehicle; if not, it backs straight along its lane (0.02 b a step, ≤ 0.6 b, ≥ 0.1 b kept from whoever is behind) to
// where it is, then turns; (2) the street must hold the sweep (its radius within half the street; never a one-way street, across a median
// or from an avenue's outer lane) and the oncoming lane be clear 7 b ahead; (3) a car standing in a chain of waits whose head is a
// standing car nobody drives honks and turns round as the head does ('queue' — never gets out to argue); (4) a bus is let turn round:
// its longer body is what (1) and (2) check. The town's bus has no line (W.stops is empty there; it drives trips as a car does), so after
// the turn it re-plans to the same goal from the next junction (trips.js routeTurn). Overtaking by the oncoming lane stays with D31.
// Town only; ?busturn=0, FURKI_BUSTURN = false (build_core.sh BUSTURN=0): every step as v227
const BUSTURN = { on: MAPCAP.townTraffic && CITYSW('busturn', typeof FURKI_BUSTURN !== 'undefined' ? FURKI_BUSTURN : true), m: 0.05, back: 0.02, maxBack: 0.6,
  rear: 0.1, chain: 12, clear: 7 };
function queueOn(w) {   // the chain of waits from w ends at a standing car nobody drives (each one in it standing)
  for (let k = 0; k < BUSTURN.chain && w && w.st; k++) { if (!w.ai) return w.st.v < 0.01; if (w.st.v >= 0.05) return false;
    if (PLAYTURN.on && w.ai.waitOn === 'player' && (w.ai.honks || 0) >= DRVH.turn) return true; w = w.ai.waitOn; }   // (D1940: a head honking at you in vain)
  return false; }
function bodyPoly(V, x, y, h, m) { const a = h * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2 + m, hw = V.t.W / 2 + m;
  return { f, r, poly: [[x + f[0] * hl + r[0] * hw, y + f[1] * hl + r[1] * hw], [x + f[0] * hl - r[0] * hw, y + f[1] * hl - r[1] * hw],
    [x - f[0] * hl - r[0] * hw, y - f[1] * hl - r[1] * hw], [x - f[0] * hl + r[0] * hw, y - f[1] * hl + r[1] * hw]] }; }
function sweepClear(V, near, A, feet) {   // V's body along the half circle A, and the arc's probe points, against the vehicles near (D1940: and players on foot)
  const sg = Math.sign(A.sweep), Us = near.map((U) => ({ U, o: bodyPoly(U, U.st.x, U.st.y, U.st.heading, 0) })), Fs = (feet || []).map((F) => ({ F, o: bodyPoly(PLAYTURN.foot, F.x, F.y, 0, 0) }));
  for (let k = 0; k <= 96; k++) { const ang = A.a0 + sg * Math.PI * k / 96, px = A.C[0] + Math.sin(ang) * A.R, py = A.C[1] + Math.cos(ang) * A.R;   // (the probes
    // every 0.025 b: at 13 the arc's own check found a corner of your car's box between two — it stood on its arc at 17°)
    const o = k % 8 ? null : bodyPoly(V, px, py, ang / D2R + (A.sweep > 0 ? 90 : -90), BUSTURN.m);
    for (const { U, o: q } of Us) if ((k && inPath(U, px, py)) || (o && sat(o.poly, q.poly, [o.f, o.r, q.f, q.r]))) return false;
    if (Fs.length) { const h = (ang / D2R + (A.sweep > 0 ? 90 : -90)) * D2R, f0 = Math.sin(h), f1 = Math.cos(h), hi = V.t.L / 2 + 0.71;   // (D1940: and his look
      // for you on foot, traffic.js targetSpeed: never before his bonnet on any pose — he would stand on his arc for good)
      for (const { F, o: q } of Fs) { const rx = F.x - px, ry = F.y - py, a = rx * f0 + ry * f1;
        if ((a > 0 && a < hi && Math.abs(rx * f1 - ry * f0) < 0.46) || Math.hypot(rx, ry) < V.t.W / 2 + 0.2 || (o && sat(o.poly, q.poly, [o.f, o.r, q.f, q.r]))) return false; } } }
  return true; }
function turnRoom(W, V, R, c, back) {   // how far V backs before its half circle (0: none), or null — no turn round here
  const ai = V.ai, st = V.st, [dx, dy] = DIRS[ai.d], [lx, ly] = laneOff(ai.d, c.x, c.y, 0), rad = Math.abs(lx || ly), rho = Math.hypot(rad + V.t.W / 2, V.t.L / 2);
  if (R.o.dir || R.o.med || Math.abs((st.x - c.x - lx) * dy - (st.y - c.y - ly) * dx) > 0.1 || rho + BUSTURN.m > R.w / 2) return null;   // (the street)
  const Ja = junctionAhead(st.x, st.y, ai.d); if (Ja && Math.hypot(Ja.x - st.x, Ja.y - st.y) < TRAFFIC.box + rho) return null;   // (not into a junction)
  const near = W.veh.filter((U) => U !== V && !apart(V, U) && !atWater(U) && Math.hypot(U.st.x - st.x, U.st.y - st.y) < V.t.L + U.t.L + 3);
  const [bx, by] = laneOff(back, c.x, c.y, 0);   // (the oncoming lane clear BUSTURN.clear b ahead, moving or not)
  if (W.veh.some((U) => U !== V && !apart(V, U) && Math.abs((U.st.x - c.x - bx) * dy - (U.st.y - c.y - by) * dx) < 0.6
    && (U.st.x - st.x) * dx + (U.st.y - st.y) * dy > -V.t.L && (U.st.x - st.x) * dx + (U.st.y - st.y) * dy < BUSTURN.clear)) return null;
  const feet = PLAYTURN.on ? W.players.filter((Q) => Q.foot && !atWater(Q.foot) && Math.hypot(Q.foot.x - st.x, Q.foot.y - st.y) < V.t.L + 3).map((Q) => Q.foot) : null;   // (D1940)
  const bMax = feet && ai.waitOn === 'player' ? PLAYTURN.back : BUSTURN.maxBack;   // (D1940: from you, as far back as his look needs)
  for (let b = 0; b <= bMax + 1e-9; b += 0.05) { const cb = { x: c.x - dx * b, y: c.y - dy * b };
    if (b && !backFree(W, V, b, near)) return null;   // (whoever is behind: no further)
    if (sweepClear(V, near, planTurn(cb, ai.d, back, false), feet)) return Math.round(b * 100) / 100; }
  return null; }
function backFree(W, V, b, near) {   // V's body b back along its lane: ≥ BUSTURN.rear from every vehicle, nobody on foot there
  const st = V.st, [dx, dy] = DIRS[V.ai.d], x = st.x - dx * b, y = st.y - dy * b, o = bodyPoly(V, x, y, st.heading, BUSTURN.rear);
  for (const U of near || W.veh) { if (U === V || apart(V, U)) continue; const q = bodyPoly(U, U.st.x, U.st.y, U.st.heading, 0); if (sat(o.poly, q.poly, [o.f, o.r, q.f, q.r])) return false; }
  const foot = (p) => { const rx = p.x - x, ry = p.y - y; return Math.abs(rx * dx + ry * dy) < V.t.L / 2 + BUSTURN.rear + 0.2 && Math.abs(rx * dy - ry * dx) < V.t.W / 2 + 0.25; };
  return !W.peds.some((p) => p.mode !== 'dead' && p.mode !== 'gone' && !atWater(p) && foot(p)) && !W.players.some((Q) => Q.foot && !atWater(Q.foot) && foot(Q.foot)); }
function backStep(W, V) {   // one step of backing straight along its lane; at its end the turn round (or, when blocked, standing again)
  const ai = V.ai, st = V.st, [dx, dy] = DIRS[ai.d], s = Math.min(BUSTURN.back, ai.backUp);
  if (!backFree(W, V, s)) { ai.backUp = 0; st.v = 0; if (ai.backFor) ai.backFor = null; return false; }   // (someone came behind: it stops; the ladder tries again in 60 steps)
  st.x -= dx * s; st.y -= dy * s; st.v = 0; ai.backUp = Math.round((ai.backUp - s) * 1e6) / 1e6;
  if (ai.backUp <= 0) { ai.backUp = 0; if (ai.backFor === 'unit') { ai.backFor = null; townUturn(W, V, true); } else cityUturn(W, V, true); }   // (UNITTURN: a unit's own turn round, services_town.js)
  return true; }
// v200 fix (traffic_regress in the town, seeds 7 and 23: a bus stood 7515 c in the ring's south-west corner by the parked player car — the
// kind of v199's C76): knocked off its way in the corner (two cars turning there touched), the rejoin driver crawled towards its lane and
// nosed into a building's wall; his rule backed off only from a car or a person in front, so he pressed on the wall, was knocked again by
// it every 45 c and stood there in view for good. REJOIN: in the town a wall (a fixed box) within a hand's breadth of his front (or of his
// rear when backing) is in the way as a car is — he backs off 40 c and tries again at another angle; and his count of blocked steps starts
// at 0 (it started undefined: a driver blocked from his first step counted NaN and never backed off — the bus's last 9772 c). On by default;
// FURKI_REJOIN = false in a headless core (build_core.sh REJOIN=0) — as before
const REJOIN = { on: typeof FURKI_REJOIN !== 'undefined' ? !!FURKI_REJOIN : true, gap: 0.15 };
// Z262 (D195, OWN, 18.12, found with Z238's taxi: city_traffic on the town, seed 7 — a bus stood 3228 c in view by the parked player car):
// two buses turning W at the junction by your car touched (c 2455); the one knocked off its arc rejoined towards its lane and its front corner
// pressed on your parked car, which knocked it every step — 6 knocks in 600 c, so it was 'lost' (traffic.js wedged). When the knock wore
// off its rejoin backed off and brought it back onto its lane, aligned — but only a LOSTV retry cleared 'lost', so it stood there on the
// rails for good (a lost driver stays put, traffic.js railStep); the retry never came, its centre 0.8 b from your car's ('a player's car
// touches'), and a lost car in view is never recycled. BUSREJOIN: any rejoin that brings a lost car back onto its lane makes it a driver on
// the rails again (its knock count anew), as a retry does. Town only (on: the board has the town's traffic)
const BUSREJOIN = { on: !!MAPCAP.townTraffic };
function rejoinWall(V, f, s) {   // a fixed box (no tree: its trunk is small) right before the car's front (s 1) or rear (s −1), across its width
  const st = V.st, k = V.t.L / 2 + REJOIN.gap, r = [f[1], -f[0]];
  for (const q of [-0.5, 0, 0.5]) { const x = st.x + f[0] * k * s + r[0] * q * V.t.W, y = st.y + f[1] * k * s + r[1] * q * V.t.W;
    if (fixedNear(x - 0.01, y - 0.01, x + 0.01, y + 0.01).some((F) => F.kind !== 'tree' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return true; }
  return false; }
