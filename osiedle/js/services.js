// @furki rank=700 core
// @furki export=SVC,addCall,callEdge,stepServices,copFromStation,YIELDEND,svcRun,PATROLINC
// @furki switch=YIELDSTALL url=yieldstall default=on z=Z324 d=D300 v=v239 — YIELDSTALL=0: a unit on a call lets go only the car it waits on itself (services.js YIELDEND, v237)
// @furki switch=SVCHELD url=svcheld default=off z=z162 d=D3161 v=v283 — SVCHELD=1: a unit held up short of its call (its crew walks on) pulls in to the kerb
// @furki switch=PATROLINC url=patrolinc default=on d=D1370 v=v271 — PATROLINC=0: a passing patrol pulls over at any call within 4 b (the plough's, the bins', the road works'), as v270
// furki sandbox — K24 / F7 (OWN): city services from fixed bases. An incident (a pedestrian run over, a car on fire or blown up) opens a
// call with an id — one call per incident; the base for that kind books one unit, opens its gate and sends it out on the shared road
// graph; the unit pulls in at the kerb by the incident, does its job (the ambulance takes the casualty, the fire engine waits for the
// fire to go out — putting it out comes in K25), drives back and in through its gate. A police patrol passing by an incident pulls over
// with its lights on. Police chases keep the rule of the original (cars turn up 9–13 b away, S5) — but near the station the car comes
// out of the station gate (decision D2).
// Z207 (OWN, found by the review of 5.12): YIELDEND — a car pulled over for a unit on a call that still cannot get past it (a bus at the
// kerb leaves too little room) was told to wait again every 6 steps, and both stood for good (K25 seed 23: 2750 steps); after wait steps
// standing, it is no longer held for keep steps and drives on, the unit after it (on: false — v195)
// Z324c (zsimfix, D300, OWN): YIELDSTALL — only the car the unit waited on itself was let go; one at the kerb that boxed in what the unit waits for
// stood for good: a car rolled up behind one pulled over and could not reach the kerb (its nose 0.3 b in the lane: the unit waited on it, it on the
// one at the kerb — k27 seed 11 on linux, 3000+ steps); a footballer carrying the ball home walked into the ice-cream van pulled over at the kerb and
// stepped out in front of the unit (traffic seed 128). Now any car pulled over at the kerb that has stood wait steps with the unit still behind it
// (the corridor's own test: ≤ 7 b, its lane) is let go as the first was — the pull-over gained the unit nothing; it drives on, the unit after it
const YIELDEND = { on: true, wait: 150, keep: 400, stall: CITYSW('yieldstall', typeof FURKI_YIELDSTALL !== 'undefined' ? FURKI_YIELDSTALL : true) };
const SVCHELD = { on: CITYSW('svcheld', typeof FURKI_SVCHELD !== 'undefined' ? FURKI_SVCHELD : false) };   // D3161 (v283): held up, it pulls in to
// the kerb — off: z162 village green with it, but z303_rag_budget red (+7.5 % at seed 11, the drifted world; +4.4 % without)
function yieldEnd(W, V, U) {   // → true: U is let go (it stood wait steps at the kerb, unit V held up behind it); for keep steps nobody holds it
  if ((YIELDEND.stall || V.ai.waitOn === U) && (U.ai.off || 0) <= -0.5 && (U.ai.stopT || 0) > YIELDEND.wait) U.ai.yEnd = W.cycle + YIELDEND.keep; return W.cycle < (U.ai.yEnd ?? -1); }
// D1370 (zstoj, OWN): PATROLINC — a passing patrol pulls over only at an INCIDENT (K24: a pedestrian run over, a car on fire or blown up — med, fire);
// since K24 every new kind of call (bins, sweeper, road works, mixer, rails, the rare car, the plough) became a stop for any patrol passing within
// patrolR, opted out one by one with c.cicho (tv, cialo, kebab, bins); the plough's call (zpog) never was: a fresh call every 240 c on the same
// snowy street kept a patrol pulled over 300 c after 300 c on an empty road (wieś seed 23: 635 c; zatoka seed 13 on zarc: 599 c). PATROLINC=0: any call, as v270
const PATROLINC = { on: CITYSW('patrolinc', typeof FURKI_PATROLINC !== 'undefined' ? FURKI_PATROLINC : true), kinds: ['med', 'fire'] };
const patrolInc = (q) => !q.cicho && (!PATROLINC.on || PATROLINC.kinds.includes(q.kind));   // svcRun: the calls a passing patrol pulls over at
const SVC = { units: 2, exitWait: 200, walkR: 8, work: { med: 300, fire: 240 }, fireMax: 900, cruise: 0.15, dedupe: 3, gateOpen: 50, patrolR: 4, patrolStop: 300, copGate: 13, expire: 6000, stopBefore: 1.0, keepCalls: 60, keepCallT: 3000 };   // (keepCalls, keepCallT: svcRun's trim of finished calls — estate and town)
const BASE_DEF = { med: { lot: [3, 2], face: 'S', dir: 'W', from: [4, 2], veh: 'AMB', name: 'SZPITAL', go: 'karetka wyjeżdża ze szpitala' },   // gates onto the street north of the river, heading into town (a gate
  fire: { lot: [1, 2], face: 'S', dir: 'W', from: [2, 2], veh: 'FIRE', name: 'STRAŻ', go: 'wóz strażacki wyjeżdża z remizy' },   // facing a map corner sent every run round the whole map)
  police: { lot: [3, 1], face: 'N', dir: 'E', from: [3, 2], veh: 'POLICE', name: 'POLICJA' } };
for (const d of Object.values(BASE_DEF)) d.from = realFrom(d.from[0], d.from[1], d.dir);   // Z107: the police gate's road starts west of the viaduct now
function placeBases(W) {   // our own layout: each base is a building with a gate onto the lane whose kerb is on its side
  W.bases = {}; W.calls = []; W.nextCall = 1;
  for (const [kind, B] of Object.entries(BASE_DEF)) { const l = lotAt(...B.lot), gx = (l.x0 + l.x1) / 2 + (B.dx || 0), gy = B.face === 'N' ? l.y1 - PAVE : l.y0 + PAVE, row = HROADS[B.from[1]];
    W.bases[kind] = { kind, ...B, gx, gy, lx: gx, ly: row + laneOff(B.dir)[1], openT: 0, lastOut: -999, unit: null }; }
  if (GATES.on) gatesInit(W);   // Z157: the bases in a building get a roller door and a bay (gates.js)
}
function callEdge(x, y, kind) {   /* the sweeper stops past the mess, the others a little before */ const sb = kind === 'sweep' ? -2.5 : kind === 'garb' || kind === 'repair' || kind === 'pour' ? 0 : SVC.stopBefore;   /* the garbage truck stops level with the bin */   // the lane to stop in for an incident at (x, y): the nearest road, the lane on the incident's side (its kerb), an edge that exists
  const cands = [];
  for (let j = 0; j < HROADS.length; j++) { if (j === RIVER.row) continue; const i = clamp(Math.floor((x - VROADS[0]) / PX), 0, NX - 1), north = y > HROADS[j];
    // (the stop point: a little before it, out of the junction boxes)
    for (const dir of north ? ['W', 'E'] : ['E', 'W']) cands.push({ d: Math.abs(y - HROADS[j]) + (dir === (north ? 'W' : 'E') ? 0 : 0.01), from: realFrom(...(dir === 'W' ? [i + 1, j] : [i, j]), dir),
      dir, ax: clamp(x - DIRS[dir][0] * sb, VROADS[i] + TRAFFIC.box + 0.6, VROADS[i + 1] - TRAFFIC.box - 0.6), ay: HROADS[j] + laneOff(dir)[1] }); }
  for (let i = 0; i < VROADS.length; i++) { const js = HROADS.map((h, j) => j).filter((j) => j !== RIVER.row), lo = js.filter((j) => HROADS[j] <= y).pop(), hi = js.find((j) => HROADS[j] > y); if (lo == null || hi == null) continue;
    const east = x > VROADS[i]; for (const dir of east ? ['N', 'S'] : ['S', 'N']) cands.push({ d: Math.abs(x - VROADS[i]) + (dir === (east ? 'N' : 'S') ? 0 : 0.01),
      from: realFrom(...(dir === 'N' ? [i, lo] : [i, hi]), dir), dir, ax: VROADS[i] + laneOff(dir)[0], ay: clamp(y - DIRS[dir][1] * sb, HROADS[lo] + TRAFFIC.box + 0.6,
      HROADS[hi] - TRAFFIC.box - 0.6) }); }
  for (const e of cands) if (!DIRS[e.dir][0]) { const back = -DIRS[e.dir][1];   // v60: a unit never stops on a bridge span or a viaduct ramp —
    // back along the lane to just before it (it pulled in to the kerb there and scraped the railings)
    if (e.ay > RIVER.y0 - 0.6 && e.ay < RIVER.y1 + 0.6) e.ay = back < 0 ? RIVER.y0 - 0.6 : RIVER.y1 + 0.6;
    if (onVia(e.ax, e.ay)) e.ay = VIA.y + back * (ROAD / 2 + LEVEL.ramp + 0.3); }
  // (v63: a sweeper drives the mess's own lane)   // both lanes of the nearest road
  const ok = cands.filter((e) => nbrs(e.from[0], e.from[1]).some((q) => q[2] === e.dir)).sort((a, b) => a.d - b.d);
    return ok.length ? ok.filter((e) => e.d < ok[0].d + (kind === 'sweep' ? 0.005 : 0.5)).slice(0, 2) : null;
}
function addCall(W, kind, x, y, ref, sb) {   // one call per incident: nothing new within 3 b of an open call of the same kind (sb: its stop this far before (x, y) — the town, D2180)
  const one = kind === 'tow' || (DOUSE.on && kind === 'fire' && !!ref);   // (a tow call per car; Z192: a fire call per car — crews.js)
  if (!W.calls || W.calls.some((c) => !c.done && c.kind === kind && (one ? c.ref === ref : Math.hypot(c.x - x, c.y - y) < SVC.dedupe))) return null;
  if (W.tryb && closedAt(W, x, y, 1)) return null;   // M6 (ztryb): a mode's shut place — the services stay out (a party game, D622); a unit's route into it searched the whole town
  const edges = MAPCAP.city ? cityCallEdge(x, y, kind, undefined, undefined, sb) : callEdge(x, y, kind);   // (Z244: in the town its lanes — services_town.js)
  if (!edges) return null; const c = { id: W.nextCall++, kind, x, y, t: W.cycle, unit: null, done: false, edges, edge: edges[0], ref }; W.calls.push(c); return c;
}
// v283 (D3110, OWN; z162_popin wieś seed 23: a chain of 12 blown-up cars on the ring road, the fire engine held 7.2 b short of its wreck behind
// another burnt-out one of the same chain, gave up after 500 steps and turned round — none sprayed, so none towed, DOUSE.towWait): held up, a fire
// engine works from where it got within its cannon's aim (firetruck.js CANNON.aim: „the crew still turns the cannon on it”; before: within
// its bare jet, CANNON.len); and standing out of that aim of its own wreck it first takes the call of one still to be sprayed within it
function svcFireNear(W, V, S) { const R = CANNON.aim - 0.5; if (Math.hypot(V.st.x - S.call.x, V.st.y - S.call.y) < R) return;
  const c2 = W.calls.find((q) => !q.done && !q.unit && q.kind === 'fire' && q.ref && unwet(W, q.ref) && Math.hypot(q.ref.st.x - V.st.x, q.ref.st.y - V.st.y) < R);
  if (!c2) return; S.call.unit = null; S.call.tryT = 0; c2.unit = V; c2.x = c2.ref.st.x; c2.y = c2.ref.st.y; S.call = c2; S.held = 0; }
function refPen(c) {   // the stretch of lane where the incident's car stands (a wreck: the queue behind it never moves, S2) is off the route
  const R = c.ref && c.ref.st; if (!R) return null;   // (v60: the stretch is the real edge — over the river, under or over the viaduct)
  return (i, j, dir) => { const e = nbrs(i, j).find((q) => q[2] === dir); if (!e || typeof e[1] !== 'number') return 0; const [dx] = DIRS[dir], [ox, oy] = laneOff(dir);
    if (dx) { const y = HROADS[j] + oy, a = Math.min(VROADS[i], VROADS[e[0]]), b = Math.max(VROADS[i], VROADS[e[0]]); return Math.abs(R.y - y) < 0.6 && R.x > a && R.x < b ? 1e4 : 0; }
    const x = VROADS[i] + ox, a = Math.min(HROADS[j], HROADS[e[1]]), b = Math.max(HROADS[j], HROADS[e[1]]); return Math.abs(R.x - x) < 0.6 && R.y > a && R.y < b ? 1e4 : 0; };
}
// Z244 fix: the streets a town unit turned round in, blocked for good, are off its route (services_town.js townUturn; never set on the estate)
const svcPen = (W, S) => { const p = refPen(S.call), av = S.avoid, bl = W.svcBlk; return !av && !bl ? p   // (and the lanes a car nobody drives holds: W.svcBlk)
  : (i, j, dir) => (p ? p(i, j, dir) : 0) + (av && av.includes(i + ',' + j + dir) ? 1e4 : 0) + (bl ? bl(i, j, dir) : 0); };
function svcTrip(W, V, i, j, inDir) {   // out to the incident's lane, or back to the base's gate lane
  const S = V.svc, H = S.home || S.base, e = S.phase === 'back' ? { from: H.from, dir: H.dir } : S.call.edge;
  const head = e.from[0] === i && e.from[1] === j && inDir !== BACK[e.dir] ? [] : planRoute(i, j, inDir, e.from[0], e.from[1], null, S.phase === 'back' ? null : svcPen(W, S), BACK[e.dir]); if (!head) return false;
  let nb = nbrs(e.from[0], e.from[1]).find((q) => q[2] === e.dir); if (!nb) return false; const tail = [{ i: e.from[0], j: e.from[1], dir: e.dir }];
  if (S.phase !== 'back' && e.thru) { nb = nbrs(e.thru[0], e.thru[1]).find((q) => q[2] === e.dir); if (!nb) return false; tail.push({ i: e.thru[0], j: e.thru[1], dir: e.dir }); }   // (Z244)
  V.ai.trip = { to: [nb[0], nb[1]], path: [...head, ...tail], t0: W.cycle, from: [i, j], via: [], svc: true }; return true;
}
function svcAtSpot(W, V, target) {   // from the rails: pull in by the incident (a little before it), or turn in at the gate
  const S = V.svc, ai = V.ai; if (S.phase === 'work') return 0; if (ai.arc) return target;
  if (S.phase === 'back' && S.base.town) return target;   // Z244: no gate in the town — it drives off, gone out of sight (services_town.js)
  const H = S.home || S.base, p = S.phase === 'back' ? { dir: H.dir, x: H.lx, y: H.ly } : { dir: S.call.edge.dir, x: S.call.edge.ax, y: S.call.edge.ay };
  if (MAPCAP.city && S.phase !== 'back' && S.call.edge.c != null) { const o = cityLaneOff(p.dir, p.x, p.y, ai.lane || 0);   // (Z244: in the town its own lane)
    if (DIRS[p.dir][0]) p.y = S.call.edge.c + o[1]; else p.x = S.call.edge.c + o[0]; }
  if (ai.d !== p.dir) return target; const [dx, dy] = DIRS[ai.d]; if (Math.abs(dx ? V.st.y - p.y : V.st.x - p.x) > 0.35) return target;
  const along = (p.x - V.st.x) * dx + (p.y - V.st.y) * dy; if (V.st.v > 0.02) S.moved = true; const inBox = Math.abs(V.st.x - nearest(VROADS, V.st.x)) < TRAFFIC.box && Math.abs(V.st.y - nearest(HDRIVE, V.st.y)) < TRAFFIC.box; S.near = S.moved && !inBox && along > 0.05 && along < 3 && V.st.v < 0.005 ? (S.near || 0) + 1 : 0;   /* never stops to work inside a junction box (it held a left turn through a whole green) */   // held up just short of it (the wreck itself, a queue): close enough
  if (S.phase === 'back' && GATES.on && H.door) return gateHome(W, V, H, target, along);   // Z157: in through its door (gates.js)
  if (S.base.town && S.call.kind === 'sweep') S.near = 0;   // Z244: the town's sweeper is never „close enough” held up short of its stop — it must drive over the mess
  if (along > 0.05 && along < 3 && S.near < 30) return Math.min(target, Math.max(0.02, along * 0.15)); if ((along > 0.05 && S.near < 30) || along < -0.8) return target;
  if (S.phase === 'back' && GATES.on && !NEAR.out(W, V.st.x, V.st.y)) return target;   // Z157: no door here — gone (or the wreck off) only unseen
  if (S.phase === 'back' && H.drop && V.cargoCar) { towDrop(W, V); return target; }   // K29: the scrapyard, then home
  if (S.phase === 'back') { V.svcHome = true; S.base.openT = SVC.gateOpen; return 0; }   // in through the gate
  if (MAPCAP.city && SVC2.clear) lockDrop(W, V);   // zf2 (D379): stopped to work clear of the junction — its lock back (services_town.js cityCallEdge)
  S.phase = 'work'; S.workT = SVC.work[S.call.kind]; if (S.call.kind !== 'garb' && !S.call.obj) ai.yieldT = 99999;   /* the garbage truck works from its lane (pulling in it hit the bin on the kerb) */ if (!S.job && !S.ev) eventNear(W, 'door', `${V.t.name} na miejscu`, S.call.x, S.call.y, FEEDLOK.near.svc); return 0;
}
function pickEdge(B, c) {   // the lane with the shorter drive from the gate (the far lane of the road costs a little more: the crew crosses it)
  const R = c.ref && c.ref.st, inLane = (e) => R && (DIRS[e.dir][0] ? Math.abs(R.y - e.ay) : Math.abs(R.x - e.ax)) < 0.6;   // a car standing in that lane (the wreck itself) holds the queue the unit would join: take the other lane
  const nb = nbrs(B.from[0], B.from[1]).find((q) => q[2] === B.dir), cost = (e, k) => { const p = planRoute(nb[0], nb[1], B.dir, e.from[0], e.from[1], null, null, BACK[e.dir]); return p ? p.reduce((t,
    q) => t + ((nbrs(q.i, q.j).find((r) => r[2] === q.dir) || [0, 0, 0, PX])[3]), 0) + (k ? 3 : 0) + (inLane(e) ? 1000 : 0) + (ROUTE_EXTRA && ROUTE_EXTRA(e.from[0], e.from[1],
    e.dir) > 0 ? 1e8 : 0) : 1e9; };   /* never a shut lane (K33 asphalt: a garbage truck circled the block) */
  const best = c.edges.map((e, k) => [e, cost(e, k)]).sort((a, b) => a[1] - b[1])[0]; return best[1] >= 1e8 ? null : best[0];   /* every lane to it shut: no unit yet */
}
// Z95: beside the gate only unseen   // something standing in front of the gate (a wreck): pull out beside it
function gateSpot(W, B) { for (const d of [0, 1.2, -1.2, 2.4, -2.4]) if (laneFreeAt(W, B.lx + d, B.ly) && ((!d && !GATES.on) || NEAR.out(W, B.lx + d, B.ly))) return B.lx + d;
  return null; }   // (Z157: a base with no door yet — the workshop, the dump — in front of its gate too only unseen)
function laneFreeAt(W, x, y) { return !W.veh.some((U) => Math.abs(U.st.y - y) < 0.6 && Math.abs(U.st.x - x) < 2.2); }   // that lane only (the gates open onto horizontal lanes)
function copFromStation(W, me, type, P = W.players[0]) {   // D2: near the station the chase car comes out of its gate
  const B = W.bases && W.bases.police; if (!B || Math.hypot(me.x - B.gx, me.y - B.gy) > SVC.copGate) return false;
  if (GATES.on && B.door) return gateCop(W, B, type, P);   // Z157: out through the station's door (gates.js)
  if (!laneFreeAt(W, B.lx, B.ly)) return true;   // gate lane busy: this one waits for it
  addCop(W, B.lx, B.ly, DIRS[B.dir][2], type, 'chase', P.id).gate = true; B.openT = SVC.gateOpen; B.lastOut = W.cycle; eventNear(W, 'door', 'radiowóz wyjeżdża z bramy komisariatu', B.lx, B.ly, FEEDLOK.near.svc); return true;
}
function stepServices(W) {
  if (!W.calls) return; const driven = W.veh[W.drive]; if (GATES.on) stepGates(W);   // Z157: the doors (gates.js)
  if (DOUSE.on) douseCalls(W);   // Z192: every burnt-out wreck waits for the fire brigade (crews.js)
  for (const B of Object.values(W.bases)) if (B.openT > 0) B.openT--;
  for (const c of W.calls) { if (c.unit && (!W.veh.includes(c.unit) || !c.unit.ai || !c.unit.svc)) { if (c.unit.svc && !c.unit.ai) c.unit.svc = null; c.unit = null; }   // the unit was stolen or lost: the call is open again
    if (!c.done && !c.unit && W.cycle - c.t > SVC.expire) { c.done = true; if (c.kind === 'tow' && c.ref) c.ref.towCalled = false; } }   // (a car still waiting for a tow gets a new call later)
  for (const c of W.calls) { if (c.done || c.unit) continue; const B = W.bases[c.kind === 'rare' || c.kind === 'sweep' ? 'tow' : c.kind === 'garb' ? 'junk' : c.kind === 'repair' || c.kind === 'pour' ? 'cement' : c.kind];   /* the workshop is the city depot */ if (!B || W.veh.filter((V) => V.svc && V.svc.base === B).length >= SVC.units) continue;   // two units per base
    if (GATES.on && B.door) { gateBirth(W, B, c); continue; }   // Z157: born in the bay behind its shut door (gates.js)
    if (!B.openT && B.lastOut < W.cycle - SVC.gateOpen * 2) { if (gateSpot(W, B) == null || !pickEdge(B, c)) continue; B.openT = SVC.gateOpen; B.lastOut = W.cycle; B.pending = c; continue; }   // the gate opens first …
    if (B.pending === c && B.openT === 1 && gateSpot(W, B) == null) { B.openT = 2; continue; }   // a car is passing the gate right now: the unit waits in the open gate
    if (B.pending === c && B.openT === 1) { const vt = c.kind === 'sweep' ? 'SWEEP' : c.kind === 'garb' ? 'GARB' : c.kind === 'pour' ? 'MIX' : B.veh, V = { id: vt, t: VT[vt], st: { v: 0, heading: DIRS[B.dir][2], phi: DIRS[B.dir][2], delta: 0, yaw: 0, spin: 0, x: gateSpot(W, B), y: B.ly, w: 0 }, dmg: 0, state: 'ok',   // … then the unit pulls out
      ai: { d: B.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: SVC.cruise }, svc: { call: c, base: B, phase: 'out' } }; W.veh.push(V); c.unit = V; B.pending = null; c.edge = pickEdge(B, c) || c.edges[0]; eventNear(W, 'door', B.go, c.x, c.y, FEEDLOK.near.svc); } }
  svcRun(W, driven);
}
function svcRun(W, driven) {   // the units on their calls: siren, corridor, the job, the passing patrols, home (Z244: the town's too — services_town.js)
  // Z76: heard nearby
  if (W.cycle % 24 === 0) for (let j$0 = 0, A$0 = eachP(W); j$0 < A$0.length; j$0++) { const Q = A$0[j$0];
    const me = Q.foot || (Q === W.players[0] ? driven && driven.st : !Q.foot && Q.car && Q.car.st);   // (D970: each
    if (me && W.veh.some((V) => V.svc && V.ai && V.svc.phase === 'out' && ['med', 'fire'].includes(V.svc.call.kind) && Math.hypot(V.st.x - me.x, V.st.y - me.y) < 8))   // player hears
      W.sfx.push({ type: 'siren', w: 'svc', ...(MPSYM.on ? { to: Q.id } : {}) }); }   // the one near him — was the first player alone)
  if (W.cycle % 6 === 0) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    const S = V.svc; if (!S || !V.ai || S.phase !== 'out' || !['med', 'fire'].includes(S.call.kind)) continue;
    // the siren corridor (as K9): traffic ahead pulls over for an ambulance or a fire engine on a call
    for (let j$1 = 0, A$1 = W.veh; j$1 < A$1.length; j$1++) { const U = A$1[j$1];
      if (U !== V && U.ai && !U.svc && !U.ai.arc && (Math.abs(U.st.x - nearest(VROADS, U.st.x)) > TRAFFIC.box + 1.2   // (not at a junction:
      || Math.abs(U.st.y - nearest(HDRIVE, U.st.y)) > TRAFFIC.box + 1.2) && aheadOf(V, U, HORN.sirenAhead, HORN.sirenLat)   // pulled over there they blocked its turn)
      && !(YIELDEND.on && yieldEnd(W, V, U))) yieldTo(W, U, HORN.sirenYield); } }   // Z207: one it cannot pass drives on in the end
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    const S = V.svc; if (!S || !V.ai || S.phase !== 'out' || !['med', 'fire', 'tow'].includes(S.call.kind)) continue;   /* a crew walks the last stretch; a sweeper or a garbage truck must get there */
    // held up close to it (a queue behind the wreck — no overtaking, S2): the crew walks the rest
    if (V.ai.exit) continue;   // Z157: not while it is still in its bay or doorway (its crew would walk out through the wall)
    if (S.call.kind === 'fire' && DOUSE.on && V.st.v < 0.005) svcFireNear(W, V, S);   // v283 (D3110): held short of its wreck by another still to be sprayed — that one first
    // (v57: a fire engine only within its jet's reach — it worked from 7.5 b with a 4.5 b jet; v283 D3110: its cannon's aim, CANNON.aim 8.5 b)
    S.held = V.st.v < 0.005 && Math.hypot(V.st.x - S.call.x, V.st.y - S.call.y) < (S.call.kind === 'fire' ? CANNON.aim - 0.5 : SVC.walkR) ? (S.held || 0) + 1 : 0; if (S.held > 60) { S.phase = 'work';
      S.workT = SVC.work[S.call.kind]; if (SVCHELD.on && S.call.kind !== 'garb' && !S.call.obj) V.ai.yieldT = 99999;   // (D3161: like one at its spot —
      // to the kerb while its crew walks on, the queue behind it passes)
      eventNear(W, 'door', `${V.t.name} stoi w korku — załoga leci dalej na piechotę`, S.call.x, S.call.y, FEEDLOK.near.svc); } }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; const S = V.svc; if (!S || !V.ai || S.phase !== 'work') continue; S.workT--;   // on the job
    if (MEDIC.on && (S.call.kind === 'med' || S.call.kind === 'cialo') && medicWork(W, V)) S.workT = Math.max(S.workT, 1);   // Z192: the paramedics collect the bodies (crews.js;
    // M8, zpoj D663: the hearse's undertakers the same way — pojazdy_zad.js)
    if (!MEDIC.on && S.call.kind === 'med' && S.workT === Math.floor(SVC.work.med / 2)) { const c = S.call;
      for (let j$1 = 0, A$1 = W.peds; j$1 < A$1.length; j$1++) { const p = A$1[j$1]; if (p.mode === 'dead' && Math.hypot(p.x - c.x, p.y - c.y) < 1.6) p.mode = 'gone'; }
      W.bodies = W.bodies.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) >= 1.6); eventNear(W, 'door', 'karetka zabrała poszkodowanego', c.x, c.y, FEEDLOK.near.svc); }
    if (S.call.kind === 'fire' && S.call.ref && (S.call.ref.flameT > 0 || S.call.ref.burnT > 0) && SVC.work.fire - S.workT < SVC.fireMax) S.workT = Math.max(S.workT, 1);   // stays until the fire is out (putting it out: K25)
    else if (DOUSE.on && S.call.kind === 'fire' && douseKeep(W, S)) S.workT = Math.max(S.workT, 1);   // Z192: and till the wreck is sprayed (crews.js)
    if (S.workT <= 0 && S.call.kind === 'garb' && garbEmpty(W, V)) continue;   // K27: on to the next bin
    if (S.workT <= 0) { S.call.done = true; S.phase = 'back'; V.ai.yieldT = 0; V.ai.stopT = 0; V.ai.trip = null; } }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.lightsT > 0) V.lightsT--; if (!V.t.police || !V.ai || V.cop || V.svc) continue;   // a passing patrol pulls over at an incident, lights only
    const atBox = Math.abs(V.st.x - nearest(VROADS, V.st.x)) < TRAFFIC.box + 0.8 && Math.abs(V.st.y - nearest(HDRIVE, V.st.y)) < TRAFFIC.box + 0.8;   /* not at a junction (a patrol by the box held a left turn through a green) */
    // one patrol per incident (four stacked on one kerb spot, K29 chaos); only an incident's call (D1370 PATROLINC)
    const c = !atBox && W.calls.find((q) => !q.done && patrolInc(q) && Math.hypot(q.x - V.st.x, q.y - V.st.y) < SVC.patrolR && !(V.patrolled || []).includes(q.id));
    if (c) { (V.patrolled = V.patrolled || []).push(c.id);
      if (!c.patrol || !W.veh.includes(c.patrol) || !(c.patrol.lightsT > 0)) { c.patrol = V; V.ai.yieldT = SVC.patrolStop; V.lightsT = SVC.patrolStop; } } }
  if (W.veh.some((V) => V.svcHome)) vehRemove(W, W.veh.filter((V) => V.svcHome), 'home');
  for (let j$0 = 0, A$0 = W.calls; j$0 < A$0.length; j$0++) { const c = A$0[j$0]; if (c.done && c.tDone == null) c.tDone = W.cycle; }
  if (W.calls.length > SVC.keepCalls) W.calls = W.calls.filter((c) => !c.done || W.cycle - c.t < SVC.keepCallT);   // (the town too: services_town.js stepTownSvc → svcRun)
}
