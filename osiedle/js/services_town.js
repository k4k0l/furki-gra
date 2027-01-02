// @furki rank=800 core
// @furki export=SVC2,cityCallEdge,townSpots,townUnit,stepTownSvc,BENDSTOP,UNITTURN,townUturn,UNITRING
// @furki switch=UNITRING url=unitring default=on d=D2837 v=v282 — UNITRING=0: the town's sweeper born for a drive past traffic's ring too (as v281)
// @furki switch=SERVICES2 url=services2 default=on z=Z244 v=v221 — SERVICES2=0: the town without its services on call (no calls, no fire engine, tow truck, sweeper nor ambulance to an incident;
// @furki switch=SERVICES2 — services_town.js SVC2; the town as v220)
// @furki switch=BENDSTOP url=bendstop default=on d=D198 v=v231 — BENDSTOP=0: a stop by a lane (a service's, an order's) keeps only SVC2.edge past a curve's arc ahead again (services_town.js
// @furki switch=BENDSTOP — BENDSTOP; as v230)
// @furki switch=UNITTURN url=unitturn default=on d=D199 v=v231 — UNITTURN=0: a town unit (a service, a pizza car, a town taxi) turns round with no look at its body's sweep again (services_town.js
// @furki switch=UNITTURN — UNITTURN)
// furki sandbox — Z244 (Michał 8.12: „Nie działa wzywanie służb miejskich do wydarzeń na mapie. Spalone samochody nie są gaszone, spalone
// samochody nie są zabierane przez lawetę, zamiatarka nie sprząta śmieci po rozrzuconych śmieciach.”, OWN, D151): the town's services on call.
// The cause, one for all of them: the town (W.city) never had the estate's calls — sim.js ran stepServices, stepTow, stepSweep and stepCannon
// only off the town, newCityWorld made no W.calls (so the fire's, the blast's and the run-over pedestrian's addCall did nothing), towCalls and
// sweepCalls never ran, and the town has no fire station nor hospital (gates.js cityBases: the police and the depot, whose garbage truck,
// sweeper and tow truck only drive rounds); callEdge, pickEdge and gateSpot read the estate's grid. Now (SVC2.on) the town keeps calls as
// the estate does (fire with the brigade's spray of a cold wreck, med, tow, sweep — one per incident), and a call's unit turns up as the S5
// police do: born on a street lane out of everyone's sight 8–24 b from the incident (the shortest drive of the 12 nearest such spots), it drives the
// shared net to the lane by the incident (cityCallEdge), does the estate's job there (the cannon, the paramedics, the platform, the brushes)
// and drives off as traffic — gone once out of sight, a towed wreck with it. One lost on its way 3000 steps (unseen) is gone, its call open again.
// SVC2.on = false (build_core.sh SERVICES2=0, ?services2=0): the town as v220, trace for trace.
const SVC2 = { on: CITYSW('services2', typeof FURKI_SERVICES2 !== 'undefined' ? FURKI_SERVICES2 : true), veh: { fire: 'FIRE', med: 'AMB', tow: 'TOW', sweep: 'SWEEP' },
  near: 8, far: 24, step: 1.5, tries: 12, retry: 25, give: 3000, reach: 10, edge: 1, stuck: 150, clear: true };   // (clear: zf2, D379 — cityCallEdge, svcAtSpot)
// v230 fix (D198, OWN, 18.12, found with Z238's taxi: z225_curves red on the town, seed 11 — a town taxi left its fare's kerb 0.33 b before a
// curve's arc and went round it 0.27 b off its lane's arc): a stop by the lane (a service's, an order's — cityCallEdge) kept only SVC2.edge
// past the arc's start of a curve ahead; the car rolls ~0.65 b on while it pulls in (KERBARC: sideways only while rolling) and needs as much
// again at a crawl to get back onto its lane line — so it began the curve's arc still at the kerb (traffic.js: a turn's start offset, v58),
// off the curve's own lane arc (Z225: never). BENDSTOP: before a curve ahead the stop keeps KERBARC.back more (the crawl back to the lane
// before a turn's start). ?bendstop=0, FURKI_BENDSTOP = false (build_core.sh BENDSTOP=0): as v230
const BENDSTOP = { on: CITYSW('bendstop', typeof FURKI_BENDSTOP !== 'undefined' ? FURKI_BENDSTOP : true) };
const TOWNBASE = {};   // a call's unit's „base” in the town: none — S.base.town (services.js svcAtSpot: no gate to drive back in through)
for (const k of Object.keys(SVC2.veh)) TOWNBASE[k] = { kind: k, town: true, name: '' };
// zf2 fix (D379, OWN, 20.12, found with Z230's z300_crash_test red on the zatoka, seed 32: a car first at the junction of ulica Hotelowa and
// aleja Nadmorska stood 764 c behind an ambulance at work): a stop by the lane kept TRAFFIC.box + SVC2.edge (3.1 b) off a junction's middle,
// but an avenue crossing there is 8 b wide — the stop was on the avenue's own carriageway, the unit's rear in the turn of the first car
// waiting at the junction, for the whole of its work (the class of v242's 594 c behind a pizza car, D370). Now (SVC2.wide) the margin is
// at least the crossing street's half width: a unit, a pizza car, a taxi, a wedding car stops by the kerb past the crossing carriageway.
// And the junction's lock the unit took on its way through is given back when it stops to work (services.js svcAtSpot): the lock's radius
// counts an avenue's median too, so a unit stopped 5 b past the middle still held the box — the first car's turn waited for the whole job.
// SVC2.clear = false (a harness's A/B): both as v243.
const crossHalf = (P, hz) => { let h = 0; for (const R of CITYRUNS) if (R.hz !== hz && !R.o.slip && Math.abs(R.c - (hz ? P.x : P.y)) < 0.01   // (the streets across
  && (hz ? P.y : P.x) > R.a - 0.01 && (hz ? P.y : P.x) < R.b + 0.01) h = Math.max(h, R.w / 2); return h; };   // the lane's run at its node P)
function cityCallEdge(x, y, kind, skip, reach = SVC2.reach, sb0) {   // services.js addCall in the town: up to two lanes to stop in by (x, y) — the nearest street's, the lane on the incident's side first
  // (v231 fix F, D206: skip — lanes not to take, reach — further than a unit's: events_wed.js wedAim)
  const sb = sb0 != null ? sb0 : kind === 'sweep' ? -2.5 : SVC.stopBefore, cands = [];   // (the sweeper stops past the mess; sb0: the caller's — MEDOBJ, D2180)
  const m = (P, hz) => (P.bend ? P.bend.r : Math.max(TRAFFIC.box, SVC2.clear ? crossHalf(P, hz) : 0)) + SVC2.edge;   // (zf2: the crossing street's half width)
  for (const R of CITYRUNS) { if (R.o.slip) continue; const u = R.hz ? x : y, c = R.hz ? y : x, d = Math.max(0, Math.abs(c - R.c) - R.w / 2) + 0.001 * Math.abs(c - R.c);   // (off its carriageway)
    if (u < R.a || u > R.b || d > reach) continue;
    const L = CITYNET.lines.get((R.hz ? 'h' : 'v') + R.c) || [], at = (P) => (R.hz ? P.x : P.y);
    for (const dir of R.hz ? ['W', 'E'] : ['N', 'S']) { if (R.o.cls === 'one' && R.o.dir !== dir) continue; const s = R.hz ? DIRS[dir][0] : DIRS[dir][1];
      let N = null; for (const P of L) if ((at(P) - u) * s <= 0 && (!N || Math.abs(at(P) - u) < Math.abs(at(N) - u))) N = P;   // the node behind the incident on that lane
      if (!N || N.dead || !N.ex[dir]) continue; let Q = CITYNET.next(N, dir), P0 = null; if (!Q || Q.dead || (at(Q) - u) * s < 0) continue;
      if (sb < 0 && (u - s * sb - at(Q) + s * m(Q, R.hz)) * s > 0 && Q.ex[dir]) { const Q2 = CITYNET.next(Q, dir); if (Q2 && !Q2.dead) { P0 = N; N = Q; Q = Q2; } }   // the sweeper:
      // the mess by the junction ahead — on over it, its stop past it (it stopped short of a mess in a junction's box)
      const mq = m(Q, R.hz) + (BENDSTOP.on && Q.bend ? KERBARC.back : 0);   // (BENDSTOP: a curve ahead — room to get back onto the lane before its arc)
      const lo = Math.min(at(N) + s * m(N, R.hz), at(Q) - s * mq), hi = Math.max(at(N) + s * m(N, R.hz), at(Q) - s * mq); if ((at(Q) - at(N)) * s < m(N, R.hz) + mq + 0.5) continue;
      const t = clamp(u - s * sb, lo, hi), [ox, oy] = cityLaneOff(dir, R.hz ? t : R.c, R.hz ? R.c : t, 0), ax = R.hz ? t : R.c + ox, ay = R.hz ? R.c + oy : t;
      if (wetRaw(ax, ay) || flyAt(ax, ay) || (CITY.draw && R.hz && Math.abs(R.c - CITY.draw.at) < 2 && ax > CITY.draw.q0 - 3 && ax < CITY.draw.q1 + 3)) continue;   // (never on a bridge,
      // a flyover, the drawbridge)
      const mine = (R.hz ? dir === 'W' : dir === 'N') === (c > R.c);   // north of a street its W lane, east of it its N lane
      cands.push({ d: d + (mine ? 0 : 0.01), from: P0 ? [P0.i, P0.j] : [N.i, N.j], ...(P0 ? { thru: [N.i, N.j] } : {}), dir, ax, ay, c: R.c }); } }
  const ok = cands.filter((e) => (!skip || !skip(e)) && nbrs(e.from[0], e.from[1]).some((q) => q[2] === e.dir)).sort((a, b) => a.d - b.d);
  return ok.length ? ok.filter((e) => e.d < ok[0].d + (kind === 'sweep' ? 0.005 : 0.5)).slice(0, 2) : null;
}
function townSpots(W, c) {   // the lanes a unit may be born on: out of everyone's sight, 8–24 b from the call, not where traffic is never born — nearest first
  // (Z244 fix: nearest to the start of one of the call's lanes — the drive to the call ends along it; nearest the call, a unit born beside
  // it on the wrong side went round a block of the zatoka for 1000 steps)
  const out = [], F = (c.edges || []).map((e) => CITYNET.nodes.get(CITYNET.key(e.from[0], e.from[1]))).filter(Boolean);
  for (const R of CITYRUNS) { if (R.o.slip || R.b - R.a < 4 || Math.abs(R.c - (R.hz ? c.y : c.x)) > SVC2.far) continue;
    for (let t = R.a + 2; t <= R.b - 2; t += SVC2.step) { const x = R.hz ? t : R.c, y = R.hz ? R.c : t, dd = Math.hypot(x - c.x, y - c.y); if (dd < SVC2.near || dd > SVC2.far) continue;
      const k = F.length ? Math.min(...F.map((N) => Math.hypot(x - N.x, y - N.y))) : dd;
      for (const d of R.hz ? ['E', 'W'] : ['N', 'S']) if (R.o.cls !== 'one' || R.o.dir === d) out.push([x, y, d, k]); } }
  return out.sort((a, b) => a[3] - b[3]);
}
function townSpotOK(W, x, y, d) {   // as the town's traffic is born (world_city.js spawnDraws): dry, off the flyovers, curves, diagonals and drawbridge, nobody there
  if (wetRaw(x, y) || flyAt(x, y) || !NEAR.out(W, x, y) || W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 2.2)) return null;
  if (W.peds.some((p) => p.mode !== 'dead' && Math.abs(p.x - x) < 1.2 && Math.abs(p.y - y) < 1.2 && krawezNa(p.x, p.y))) return null;   // v283 (D3128): nor on a
  // man in the road (a unit born moving into one crossing there knocked him down — zsz1_krawez); the pavement's people not (D3133: a narrow
  // village street's walkers, 1.2 b off the lane, kept units off the nearest spots)
  if (W.closed && W.closed.length && closedOn(W, x, y, d)) return null;   // Z236 C2: never in a closed street (closures.js)
  if (CITY.draw && Math.abs(y - CITY.draw.at) < 2 && (d === 'E' || d === 'W') && x > CITY.draw.q0 - 3 && x < CITY.draw.q1 + 3) return null;
  if (CITYNET.bends.some((B) => Math.hypot(B.x - x, B.y - y) < B.r + 2) || (DGON && diagIn(x, y, 1.5))) return null;
  const J = junctionAhead(x, y, d); return J && !J.dead && typeof J.i === 'number' && Math.hypot(J.x - x, J.y - y) >= 3 ? J : null;
}
// v282 (D2837, z274_rules_test red on the village, seed 7 c 3369: a stłuczka 13 b from you called the sweeper, born 21 b off heading east — its
// shortest drive to the mess's lane went round by the country road, 51.8 b from you, 686 car-steps past the ring; the village's every drive there
// passes a junction 56–65 b off): the sweeper — no siren, no hurry — is born only for a drive whose every junction is within traffic's ring
// (CITYTRAF.ring from the nearest player); none: no sweeper now, tried again later (the glass waits; the call expires as any, SVC.expire). The
// fire brigade, the ambulance and the tow truck as before. ?unitring=0, FURKI_UNITRING = false (build_core.sh UNITRING=0): as v281
const UNITRING = { on: CITYSW('unitring', typeof FURKI_UNITRING !== 'undefined' ? FURKI_UNITRING : true) };
function townOutRing(W, head) {   // a planned drive (planRoute's steps) through a junction past the ring
  for (const q of head) { const N = CITYNET.nodes.get(CITYNET.key(q.i, q.j)); if (N && NEAR.of(W, N.x, N.y).d > CITYTRAF.ring) return true; } return false; }
function townUnit(W, c) {   // the unit for call c, born at the spot with the shortest drive to one of the call's lanes (null: none now — tried again later)
  const vt = SVC2.veh[c.kind]; if (!vt || !VT[vt] || !c.edges) return null; const R = c.ref && c.ref.st, pen = svcPen(W, { call: c });
  const inLane = (e) => R && (DIRS[e.dir][0] ? Math.abs(R.y - e.ay) : Math.abs(R.x - e.ax)) < 0.6;   // (the wreck's own lane: its queue never moves — the other, as pickEdge)
  let best = null, n = 0; const memo = new Map();   // v283perfC: one route a junction, a way and a lane per search — the spots near each other share
  // their junction ahead (~9 searches of 10 were the same); nothing moves in the search, so a second plan is the first (the same route, length, ring)
  for (const [x0, y0, d] of townSpots(W, c)) { if (n >= SVC2.tries) break; const [ox, oy] = cityLaneOff(d, x0, y0, 0), x = x0 + ox, y = y0 + oy, J = townSpotOK(W, x, y, d); if (!J) continue; n++;
    for (const [k, e] of c.edges.entries()) { const mk = J.i + ',' + J.j + ',' + d + ',' + k; let m = memo.get(mk);
      if (!m) { const head = e.from[0] === J.i && e.from[1] === J.j && d !== BACK[e.dir] ? [] : planRoute(J.i, J.j, d, e.from[0], e.from[1], null, pen, BACK[e.dir]);
        memo.set(mk, (m = head ? { len: head.reduce((s, q) => s + ((nbrs(q.i, q.j).find((r) => r[2] === q.dir) || [0, 0, 0, 1e3])[3]), 0),
          out: UNITRING.on && c.kind === 'sweep' && townOutRing(W, head) } : { len: null })); }
      if (m.len === null) continue; const cost = Math.hypot(J.x - x, J.y - y) + m.len + (k ? 3 : 0) + (inLane(e) ? 1000 : 0); if (m.out) continue;   // (D2837)
      if (!best || cost < best.cost) best = { cost, x, y, d, J, e }; } }
  if (!best) return null; const h = DIRS[best.d][2];
  const V = { id: vt, t: VT[vt], st: { v: SVC.cruise * 0.7, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: best.x, y: best.y, w: 0 }, dmg: 0, state: 'ok',
    ai: { lane: 0, d: best.d, turn: null, arc: null, wait: 0, hit: 0, cruise: SVC.cruise }, svc: { call: c, base: TOWNBASE[c.kind], phase: 'out', t0: W.cycle } };
  c.edge = best.e; if (!svcTrip(W, V, best.J.i, best.J.j, best.d)) return null; return V;
}
function stepTownSvc(W) {   // sim.js, the town (SVC2.on): the calls (as services.js stepServices), their units born out of sight, the jobs, the sweeper's brushes
  if (!W.calls) { W.calls = []; W.nextCall = 1; } if (!W.jets) W.jets = []; const driven = W.veh[W.drive];
  W.svcBlk = townBlk(W);   // Z244 fix: the lanes held by cars nobody drives, off the units' routes
  if (DOUSE.on) douseCalls(W);   // Z192: every burnt-out wreck waits for the fire brigade (crews.js)
  for (const V of W.veh) if (V.svc && V.state === 'wreck' && V.svc.base && V.svc.base.town && SVC2.veh[V.svc.call.kind] && V.svc.ev == null) V.svc = null;   // v283 (D3109): a unit blown up is off duty —
  // its call to another (below: no unit), its wreck the tow's and the brigade's as any (before: a burnt-out fire engine held one of the two fire slots for good);
  // the town's call units only (SVC2.veh) — a wedding's or a convoy's car keeps its event's (z236: the wedding ends when one of its cars is wrecked)
  towCalls(W);   // K29: burnt-out wrecks, damaged cars left standing (tow.js)
  for (let j$0 = 0, A$0 = W.calls; j$0 < A$0.length; j$0++) { const c = A$0[j$0];
    if (c.unit && (!W.veh.includes(c.unit) || !c.unit.ai || !c.unit.svc)) { if (c.unit.svc && !c.unit.ai) c.unit.svc = null; c.unit = null; }   // stolen or lost
    if (!c.done && !c.unit && W.cycle - c.t > SVC.expire) { c.done = true; if (c.kind === 'tow' && c.ref) c.ref.towCalled = false; } }
  let tried = false;   // (one unit sought a step: a search plans up to 24 routes, ~2–7 ms)
  for (let j$0 = 0, A$0 = W.calls; j$0 < A$0.length; j$0++) { const c = A$0[j$0];
    if (tried || c.done || c.unit || c.job || !SVC2.veh[c.kind] || W.cycle < (c.tryT || 0)) continue;   // (c.job: a player's — zawody.js)
    if (W.veh.filter((V) => V.svc && V.svc.base && V.svc.base.town && V.svc.call.kind === c.kind).length >= SVC.units) continue;   // two of a kind at a time
    c.tryT = W.cycle + SVC2.retry; tried = true; const V = townUnit(W, c); if (!V) continue;
    W.veh.push(V); c.unit = V; eventNear(W, 'door', `${V.t.name} pędzi na sygnale`, c.x, c.y, FEEDLOK.near.svc); }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; const S = V.svc; if (!S || !S.base || !S.base.town || !V.ai || W.players.some((Q) => Q.car === V)) continue;
    if (S.phase === 'back' && NEAR.out(W, V.st.x, V.st.y)) V.svcHome = true;   // done: gone out of sight (a towed wreck with it)
    else if (S.phase === 'out' && W.cycle - S.t0 > SVC2.give && NEAR.out(W, V.st.x, V.st.y)) { V.svcHome = true; S.call.unit = null; } }   // lost on its way
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.svc && V.svc.base && V.svc.base.town && townBlocked(W, V)) townUturn(W, V); }   // Z244 fix: held for good by a car nobody drives
  svcRun(W, driven);   // (services.js: the siren, its corridor, the job, the patrols, home, the trim of finished calls — SVC.keepCalls)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    const S = V.svc; if (S && V.t.tow && S.phase === 'work' && S.call.kind === 'tow' && S.workT === SVC.work.tow - TOW.load) towLoad(W, V); }   // (tow.js stepTow)
  stepSweep(W);   // K28: the mess's calls, the brushes (sweeper.js)
}
// Z244 fix (the coordinator's merge into v221: with SPAWNLINE the zatoka's s11 tow truck stood for good — it, another unit and a unit going
// home queued behind the player's start car, parked in the junction box of Most Portowy × Hotelowa Zachodnia; traffic turns round only mid-street
// and with a trip, drvmind.js cityUturn): a town unit that has stood SVC2.stuck steps on its way (out or home) with a car nobody drives at the
// end of its chain of who-waits-for-whom (parked, abandoned, a wreck not its own call's) turns round where it stands — on a two-way street,
// the other lane free, not in the junction box behind it; out to its call it then avoids that street (services.js svcPen), going home it
// drives off as traffic.
// v230 fix B (D199, OWN, 18.12; z153_bus_test red on the town, seed 3: a town taxi stood 681 steps on its turn round's arc at 10° behind your
// parked start car): this turn round had no look at the body's sweep (Z153's BUSTURN went into drvmind.js cityUturn only), so a unit — and a
// pizza car or a town taxi is one (jobs.js JOBBASE.town) — 1.4 b behind a parked car swept its front into it, its arc's own check stopped it,
// and on an arc nothing helps it any more. TAXISTOP (D196) only moved the taxi's timeline so that it came to stand there. UNITTURN: the turn
// round of a town unit checks the sweep as cityUturn does (drvmind.js turnRoom: the street holds it, the oncoming lane clear, else it backs
// straight first — backStep, then turns here), no turn round when it cannot. Town only; ?unitturn=0, FURKI_UNITTURN = false (build_core.sh UNITTURN=0): as v230
const UNITTURN = { on: MAPCAP.townTraffic && CITYSW('unitturn', typeof FURKI_UNITTURN !== 'undefined' ? FURKI_UNITTURN : true) };
function townBlocked(W, V) {   // → true: V stands for good behind a car nobody drives
  const ai = V.ai, S = V.svc, lim = MEDJAZD.on && S.phase === 'back' && S.medic ? MEDJAZD.stuck : SVC2.stuck;   // (D2121: an ambulance done with its paramedics' job —
  // behind the hurt driver's car it came for it turns round at once, crews.js MEDJAZD; it stood SVC2.stuck steps more, everyone in)
  if (!ai || S.phase === 'work' || ai.arc || ai.exit || ai.lostT || ai.rejoin || ai.hit > 0 || !((ai.stopT || 0) > lim)) return false;
  if (UNITTURN.on && ai.backUp > 0) return false;   // (UNITTURN: backing off for its turn round — drvmind.js backStep)
  let U = ai.waitOn; for (let k = 0; k < 40 && U && typeof U === 'object' && U.ai && U.ai.waitOn && typeof U.ai.waitOn === 'object'; k++) U = U.ai.waitOn;
  return !!(U && typeof U === 'object' && U.st && !U.ai && U.st.v < 0.01 && U !== S.call.ref);
}
function townUturn(W, V, noBack) {   // as drvmind.js cityUturn, for a unit (with or without a trip): turn round here when the other lane is free
  // (noBack: at the end of its backing off — UNITTURN)
  const ai = V.ai, st = V.st, hz = ai.d === 'E' || ai.d === 'W', R = CITYRUNS.find((Q) => Q.hz === hz && (hz ? Math.abs(st.y - Q.c) < 1.5 && st.x >= Q.a && st.x <= Q.b
    : Math.abs(st.x - Q.c) < 1.5 && st.y >= Q.a && st.y <= Q.b)); if (!R || R.o.cls === 'one') return false;
  if (typeof xingNoTurn === 'function' && xingNoTurn(V)) return false;   // Z305 (D412): never by a level crossing (railx.js)
  const back = BACK[ai.d], c = hz ? { x: st.x, y: R.c } : { x: R.c, y: st.y }, Jb = junctionAhead(st.x, st.y, back);
  if (!Jb || Jb.dead || Math.hypot(Jb.x - st.x, Jb.y - st.y) < TRAFFIC.box + V.t.L) return false; const [ox, oy] = laneOff(back, c.x, c.y, 0);
  if (W.veh.some((U) => U !== V && Math.hypot(U.st.x - (c.x + ox), U.st.y - (c.y + oy)) < 1.6)) return false;   // (room on the other lane)
  if (UNITTURN.on && BUSTURN.on) { const b = turnRoom(W, V, R, c, back); if (b == null) return false;   // UNITTURN: its body's sweep clear, or backed off first
    if (b > 0) { if (noBack) return false; ai.backUp = b; ai.backFor = 'unit'; W.tripStats.backoffs = (W.tripStats.backoffs || 0) + 1; return backStep(W, V); } }
  const S = V.svc; if (S.phase === 'out' && typeof Jb.i === 'number') (S.avoid = S.avoid || []).push(Jb.i + ',' + Jb.j + ai.d);
  if (S.phase === 'out' && S.call.edges.length > 1) S.call.edge = S.call.edges[(S.call.edges.indexOf(S.call.edge) + 1) % S.call.edges.length];   // (the call's other lane)
  const plan = uturnFrom(V, planTurn(c, ai.d, back, false)); lockDrop(W, V); ai.arc = plan; ai.ang = plan.a0; ai.turn = back; ai.turnFor = 'u' + W.cycle;
  ai.trip = null; ai.lane = 0; ai.stopT = 0; eventNear(W, 'door', `${V.t.name} zawraca — droga zastawiona`, V.st.x, V.st.y, FEEDLOK.near.svc); return true; }
function townBlk(W) {   // the lanes a car nobody drives holds for good (parked, abandoned, a wreck — the player's start car in a junction box): a route
  // through such a stretch (a junction's box at its ends too) costs as refPen's; null: none
  const B = W.veh.filter((U) => !U.ai && !U.svc && U.st.v < 0.01 && U.sinkT == null && !U.t.boat && !U.air && !W.players.some((Q) => !Q.foot && Q.car === U)).map((U) => U.st);
  if (!B.length) return null; const m = TRAFFIC.box;
  return (i, j, dir) => { if (typeof i !== 'number' || typeof j !== 'number') return 0; const e = nbrs(i, j).find((q) => q[2] === dir); if (!e || typeof e[1] !== 'number') return 0;
    const s = dir === 'W' || dir === 'N' ? 1 : -1;   // (W lanes north of the line, N lanes east of it)
    if (DIRS[dir][0]) { const y0 = HROADS[j], a = Math.min(VROADS[i], VROADS[e[0]]) - m, b = Math.max(VROADS[i], VROADS[e[0]]) + m;
      return B.some((R) => (R.y - y0) * s > 0.1 && (R.y - y0) * s < 2.6 && R.x > a && R.x < b) ? 1e4 : 0; }
    const x0 = VROADS[i], a = Math.min(HROADS[j], HROADS[e[1]]) - m, b = Math.max(HROADS[j], HROADS[e[1]]) + m;
    return B.some((R) => (R.x - x0) * s > 0.1 && (R.x - x0) * s < 2.6 && R.y > a && R.y < b) ? 1e4 : 0; }; }
