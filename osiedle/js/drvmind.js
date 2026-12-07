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
const areaKind = (x, y) => ((CITY && CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1) || { kind: 'osiedle' }).kind;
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
const amberSafe = (ai, t) => AMBERSAFE.on && CITY && !!ai.drv && ai.drv.amber === 0 && t >= TRAFFIC.light.green * AMBERSAFE.stale;
const amberSafeV = (s) => (s <= 0 ? 0 : TRAFFIC.decel * (Math.sqrt(0.25 + 2 * s / TRAFFIC.decel) - 0.5));   // (the largest v that stops within s)
// AI-T3 (§4.7 the ladder; D106, OWN): a town driver stopped by a car nobody drives, by you on foot or by a walker off the zebras honks
// when his patience runs out (60–300 steps, drvOf's patience; at a walker in the road ≤ 40), then every 60 steps; a horn near shortens
// the patience of the stopped cars round it (a chain); after 3 honks a quick-tempered one (rageProb in its top half) gets out to argue (K8's
// 'rage'); after 4 at a standing car he turns round where the other lane is free and drives another way. The estate as before (S2).
const DRVH = { every: 60, ped: 40, chain: 30, chainR: 4, rage: 3, turn: 4, temper: 0.15, on: true };   // (temper: the top half of drvOf's rageProb, 0–0.3)
function hornStep(W, V, target) {   // railStep, the town: one step of the ladder for a car that stands
  const ai = V.ai, st = V.st; if (!DRVH.on || !CITY || st.v >= 0.05 || ai.arc) { ai.hornT = 0; if (st.v >= 0.05) ai.honks = 0; return false; }   // (standing:
  // IDM's last creep to 0.48 b behind the leader and the inching after the start lag count as standing)
  const w = ai.waitOn, car = w && w.st && !w.ai && w.st.v < 0.01, J = junctionAhead(st.x, st.y, ai.d), mid = !J || Math.hypot(J.x - st.x, J.y - st.y) > 3.5 + V.t.L / 2;
  const a = st.heading * D2R, front = (x, y) => { const rx = x - st.x, ry = y - st.y, f = rx * Math.sin(a) + ry * Math.cos(a);   // (before his bonnet, 1.3 b:
    return f > V.t.L / 2 - 0.05 && f < V.t.L / 2 + 1.3 && Math.abs(rx * Math.cos(a) - ry * Math.sin(a)) < 0.45; };   // targetSpeed's window shrinks when he stands)
  const pl = w === 'player' || W.players.some((Q) => Q.foot && !atWater(Q.foot) && front(Q.foot.x, Q.foot.y));   // (Z117 port: a swimmer under the deck: nobody there)
  const ped = w === 'ped' || W.peds.some((p) => p.mode !== 'dead' && p.mode !== 'gone' && !atWater(p) && front(p.x, p.y));
  const why = car ? 'car' : pl ? 'player' : ped && mid ? 'ped' : null; if (!why) { ai.hornT = 0; return false; }
  const P = Math.round(60 + 240 * (ai.drv ? ai.drv.patience : 0.5)), due = why === 'ped' ? Math.min(DRVH.ped, P) : ai.honks ? DRVH.every : P;
  if (++ai.hornT < due) return false; ai.hornT = 0; ai.honks = (ai.honks || 0) + 1;
  W.sfx.push({ type: 'horn', x: st.x, y: st.y, npc: true }); stimEmit(W, 'horn', st.x, st.y, null);
  for (const U of W.veh) if (U !== V && U.ai && U.st.v < 0.01 && Math.hypot(U.st.x - st.x, U.st.y - st.y) < DRVH.chainR) U.ai.hornT = (U.ai.hornT || 0) + DRVH.chain;
  if (ai.honks === DRVH.rage && why !== 'ped' && ai.drv && ai.drv.rageProb > DRVH.temper) { const d = driverOut(W, V, 'rage');   // Z181 (MPFIX): at whom
    const Q = W.players.find((R) => R.foot && !atWater(R.foot) && front(R.foot.x, R.foot.y)) || W.players.find((R) => !R.foot && R.car && R.car === w);
    if (RAGEAT.on && Q) d.rageAt = Q.id; return true; }   // (he honked — the player standing before his bonnet, or whose car he waits on)
  if (ai.honks >= DRVH.turn && why === 'car') return cityUturn(W, V);
  return false; }
function cityUturn(W, V) {   // turn round here, mid-street, when the other lane is free (no junction within reach, not a bus): a new way from the next junction
  const ai = V.ai, st = V.st, hz = ai.d === 'E' || ai.d === 'W', R = CITYRUNS.find((Q) => Q.hz === hz && (hz ? Math.abs(st.y - Q.c) < 1.5 && st.x >= Q.a && st.x <= Q.b
    : Math.abs(st.x - Q.c) < 1.5 && st.y >= Q.a && st.y <= Q.b)); if (!R || V.t.bus || !ai.trip) return false;
  const back = BACK[ai.d], c = hz ? { x: st.x, y: R.c } : { x: R.c, y: st.y }, Jb = junctionAhead(st.x, st.y, back);
  if (Jb && Math.hypot(Jb.x - st.x, Jb.y - st.y) < TRAFFIC.box + V.t.L) return false; const [ox, oy] = laneOff(back, c.x, c.y, 0);
  if (W.veh.some((U) => U !== V && Math.hypot(U.st.x - (c.x + ox), U.st.y - (c.y + oy)) < 1.6)) return false;   // (room on the other lane)
  const plan = planTurn(c, ai.d, back, false); lockDrop(W, V); ai.arc = plan; ai.ang = plan.a0; ai.turn = back; ai.turnFor = 'u' + W.cycle;
  ai.trip.path = []; ai.trip.via.push([-1, -1, W.cycle, 'zawraca: droga zastawiona']); ai.honks = 0; W.tripStats.uturns = (W.tripStats.uturns || 0) + 1; return true; }
// v200 fix (traffic_regress in the town, seeds 7 and 23: a bus stood 7515 c in the ring's south-west corner by the parked player car — the
// kind of v199's C76): knocked off its way in the corner (two cars turning there touched), the rejoin driver crawled towards its lane and
// nosed into a building's wall; his rule backed off only from a car or a person in front, so he pressed on the wall, was knocked again by
// it every 45 c and stood there in view for good. REJOIN: in the town a wall (a fixed box) within a hand's breadth of his front (or of his
// rear when backing) is in the way as a car is — he backs off 40 c and tries again at another angle; and his count of blocked steps starts
// at 0 (it started undefined: a driver blocked from his first step counted NaN and never backed off — the bus's last 9772 c). On by default;
// FURKI_REJOIN = false in a headless core (build_core.sh REJOIN=0) — as before
const REJOIN = { on: typeof FURKI_REJOIN !== 'undefined' ? !!FURKI_REJOIN : true, gap: 0.15 };
function rejoinWall(V, f, s) {   // a fixed box (no tree: its trunk is small) right before the car's front (s 1) or rear (s −1), across its width
  const st = V.st, k = V.t.L / 2 + REJOIN.gap, r = [f[1], -f[0]];
  for (const q of [-0.5, 0, 0.5]) { const x = st.x + f[0] * k * s + r[0] * q * V.t.W, y = st.y + f[1] * k * s + r[1] * q * V.t.W;
    if (fixedNear(x - 0.01, y - 0.01, x + 0.01, y + 0.01).some((F) => F.kind !== 'tree' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return true; }
  return false; }
