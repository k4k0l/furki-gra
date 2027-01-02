// @furki rank=490 core
// @furki export=planRoute,nbrs,TRIPS,NODE_J
// furki sandbox — M2 (OWN, MIASTO-PRZYCZYNOWE.md §2): persistent trips. Every traffic car keeps an id for its whole life, has a
// destination junction and a route over the junction graph (the river only by its bridges); at the destination it starts the
// next trip. The rails (traffic.js) still drive; this module only says which way to turn. Trip log = W.tripLog (for M5).
const TRIPS = { turnPen: 0, noise: 1.6, rowW: { 0: 1, 2: 1, 3: 3 }, across: null, commute: null, minLen: 12, keepLog: 400 };   // noise: each driver's own liking of each road (±80 %), so equal routes split; rowW: demand per junction row
const NODE_J = HROADS.map((_, j) => j).filter((j) => j !== RIVER.row);   // junction rows (the river took one)
const NBRSC = new Map();   // v283perfC (as v283perfB2's): the town's lists once a junction — its net is fixed when built (world_city.js cityNet) and no caller
// changes a list (planRoute's search asked them at every junction it opened); the key a number for a junction on the integers, else its string
function nbrs(i, j) {   // [i2, j2, dir, length] — roads leaving junction (i, j)
  if (MAPCAP.city) { const k = Number.isInteger(i) && Number.isInteger(j) && i >= 0 && j >= 0 && j < 65536 ? i * 65536 + j : i + ',' + j; let e = NBRSC.get(k);
    if (!e) NBRSC.set(k, (e = cityNbrs(i, j))); return e; }   // v65
  const out = [];
  if (typeof j !== 'number' || (i === VIA.i && j === VIA.j)) return out;   // Z107: the viaduct is no junction; a dead end's far end has no roads out
  for (const [dir, s] of [['E', 1], ['W', -1]]) { let i2 = i + s, len = PX; if (i2 === VIA.i && j === VIA.j) { i2 += s; len += PX; }   // under the viaduct, on
    if (i2 >= 0 && i2 <= NX) out.push([i2, j, dir, len]); }
  for (const [dir, s] of [['N', 1], ['S', -1]]) { let j2 = j + s, len = PY;
    let gone = false; for (let k = 0; k < 3; k++) {   // over the river by a bridge, or a dead end (no route into it); Z107: over the viaduct, on — either order
      if (i === VIA.i && j2 === VIA.j) { j2 += s; len += PY; } else if (j2 === RIVER.row) { if (!RIVER.bridges.includes(i)) { gone = true; break; } j2 += s; len += PY; } else break; }
    if (gone) continue;   // over a bridge, or a dead end (no route into it)
    if (j2 >= 0 && j2 <= NY) out.push([i, j2, dir, len]); }
  return out;
}
function realFrom(i, j, dir) {   // Z107: a lane said to start at the viaduct (no junction) starts at the junction behind it
  if (MAPCAP.city) return [i, j];   // v65: the town has no viaduct or river rows to skip
  const [dx, dy] = DIRS[dir]; for (let k = 0; k < 3 && ((i === VIA.i && j === VIA.j) || j === RIVER.row); k++) { i -= dx; j -= dy; } return [i, j]; }
function planRoute(i0, j0, inDir, i1, j1, taste, pen, notIn) {   // notIn: do not arrive heading this way (K13: the bus has to turn into its stop's road)   // Dijkstra over (junction, arrival direction): length + a penalty per turn, never back the way you came
  if (MAPCAP.townTraffic && routeInt(i0, j0)) { const r = planRoute0(i0, j0, inDir, i1, j1, taste, pen, notIn, true); if (r !== ROUTEOFF) return r; }   // (zwyd: number keys)
  return planRoute0(i0, j0, inDir, i1, j1, taste, pen, notIn, false); }
// zwyd (OWN): in the town (MAPCAP.townTraffic) the search's keys are numbers — (i · 65536 + j) · 64 + the way's number (ROUTEDIR, given as met) — not strings: the
// same states told apart, the same order, the same route. A junction off the integers (none in the towns' nets) starts it again with strings — the
// town's tastes, penalties and closures are pure (cityTaste: a hash, no draw), so a second search finds what the first would have
const ROUTEDIR = new Map(), ROUTEOFF = {}, routeInt = (i, j) => Number.isInteger(i) && Number.isInteger(j) && i >= 0 && j >= 0 && i < 65536 && j < 65536;
const routeDir = (d) => { let k = ROUTEDIR.get(d); if (k === undefined) { k = ROUTEDIR.size; ROUTEDIR.set(d, k); } return k; };
function planRoute0(i0, j0, inDir, i1, j1, taste, pen, notIn, num) {
  if (num && ROUTEDIR.size > 50) return ROUTEOFF;   // (more ways than the key holds: strings)
  const key = num ? (i, j, d) => (i * 65536 + j) * 64 + routeDir(d) : (i, j, d) => i + ',' + j + ',' + d, dist = new Map(), prev = new Map(), open = [[0, i0, j0, inDir, 0]];
  dist.set(key(i0, j0, inDir), 0); let seq = 1;
  while (open.length) { const [c, i, j, d] = routePop(open); if (c > dist.get(key(i, j, d))) continue;   // zwyd: a heap — the old stable sort's order (cost, then push)
    if (i === i1 && j === j1 && (!notIn || d !== notIn) && (d || !notIn)) { const path = []; let k = key(i, j, d); while (prev.has(k)) { const p = prev.get(k); path.unshift({ i: p.i, j: p.j, dir: p.dir }); k = p.from; } return path; }
    for (const [i2, j2, dir, len] of nbrs(i, j)) { if (num && !routeInt(i2, j2)) return ROUTEOFF;   // (zwyd: a junction off the integers — strings)
      if (d && dir === BACK[d]) continue;
      const nc = c + len * (taste ? taste(i, j, dir) : 1) + (d && dir !== d ? TRIPS.turnPen : 0) + (pen ? pen(i, j, dir) : 0) + (ROUTE_EXTRA ? ROUTE_EXTRA(i, j, dir) : 0), k2 = key(i2, j2, dir);
      if (nc < (dist.get(k2) ?? Infinity)) { dist.set(k2, nc); prev.set(k2, { from: key(i, j, d), i, j, dir }); routePush(open, [nc, i2, j2, dir, seq++]); } } }
  return null;
}
// zwyd (OWN): planRoute's open list as a binary heap — it sorted the whole list before every pop (stable: equal costs in the order pushed); the
// heap pops by cost, then by that order (e[4]), so the same junctions come out in the same order and every taste draw happens as before
const routeLess = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[4] < b[4]);
function routePush(H, e) { let k = H.length; H.push(e); while (k > 0) { const p = (k - 1) >> 1; if (!routeLess(H[k], H[p])) break; [H[k], H[p]] = [H[p], H[k]]; k = p; } }
function routePop(H) { const top = H[0], last = H.pop(); if (!H.length) return top; H[0] = last; let k = 0;
  for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && routeLess(H[l], H[m])) m = l; if (r < H.length && routeLess(H[r], H[m])) m = r;
    if (m === k) return top; [H[k], H[m]] = [H[m], H[k]]; k = m; } }
function newTrip(W, V, i, j, inDir) {   // pick a destination far enough away and route to it
  if (V.zpol && V.ai.flee && zpolTrip(W, V, i, j, inDir)) return true;   // Z370 (zpolicja, D1276): the getaway car — away from its chaser (zawody_poscig.js)
  if (V.ai.van) return vanTrip(W, V, i, j, inDir);   // K20: the delivery van only shuttles
  if (MAPCAP.city && V.svc && V.svc.phase !== 'back' && svcTrip(W, V, i, j, inDir)) return true;   // Z244: a town unit out to its call (services_town.js)
  if (W.iceLine && V.ai.ice && iceTrip(W, V, i, j, inDir)) return true;   // Z379 (zport, D513): a board's ice-cream van between its spots (kit_town.js)
  if (W.busLine && V.t.bus && kitBusTrip(W, V, i, j, inDir)) return true;   // Z379 (zport, D538): a board's bus to its nearest stop (kit_town.js)
  if (KIT && KIT.garbRound && V.t.garb && V.depot && kitGarbTrip(W, V, i, j, inDir)) return true;   // Z379 (zport, D542): the depot's garbage truck to its next bin (kit_town.js)
  if (MAPCAP.city) return cityTrip(W, V, i, j, inDir);   // v65: a junction of the town, far enough
  if (V.t.bus && busTrip(W, V, i, j, inDir)) return true;   // K13: buses follow their line
  if (V.ai.ice && iceTrip(W, V, i, j, inDir)) return true;
  if (V.svc && svcTrip(W, V, i, j, inDir)) return true;   // K24: out to the incident, back to the gate   // K18: the ice-cream van goes between its spots
  const tot = NODE_J.reduce((a, q) => a + (TRIPS.rowW[q] ?? 1), 0);
  if (TRIPS.commute && W.R() < TRIPS.commute.share) {   // M5 scenario (a demand you choose for a repeatable trial): north-west → south-east over the river and back
    const north = HROADS[j] > RIVER.y1, i1 = north ? NX - 1 + Math.floor(W.R() * 2) : Math.floor(W.R() * 2), j1 = north ? 0 : NY;
    const path = !(i1 === i && j1 === j) && planRoute(i, j, inDir, i1, j1, V.ai.taste || null); if (path && path.length) { V.ai.trip = { to: [i1, j1], path, t0: W.cycle, from: [i, j], via: [], commute: true }; return true; } }
  const across = W.R() < TRIPS.across, here = Math.sign(HROADS[j] - (RIVER.y0 + RIVER.y1) / 2);   // M5: a share of trips goes over the river (demand you can set)
  for (let k = 0; k < 20; k++) { let u = W.R() * tot, j1 = NODE_J[0]; for (const q of NODE_J) { u -= TRIPS.rowW[q] ?? 1; if (u <= 0) { j1 = q; break; } } const i1 = Math.floor(W.R() * (NX + 1));
    if (TRIPS.across != null && k < 15 && (Math.sign(HROADS[j1] - (RIVER.y0 + RIVER.y1) / 2) !== here) !== across) continue;
    if (Math.abs(VROADS[i1] - VROADS[i]) + Math.abs(HROADS[j1] - HROADS[j]) < TRIPS.minLen) continue;
    if (!V.ai.taste) { const T = new Map(), R = W.R; V.ai.taste = (a, b, dir) => { const k = a + ',' + b + dir; if (!T.has(k)) T.set(k, 1 + TRIPS.noise * (R() - 0.5)); return T.get(k); }; }
    const path = planRoute(i, j, inDir, i1, j1, V.ai.taste); if (!path || !path.length) continue;
    V.ai.trip = { to: [i1, j1], path, t0: W.cycle, from: [i, j], via: [] }; return true; }
  V.ai.trip = null; return false;
}
function finishTrip(W, V) { const t = V.ai.trip; if (t.svc) return; W.tripStats.finished++; W.tripLog.push({ uid: V.uid, from: t.from, to: t.to, t0: t.t0, t1: W.cycle, via: t.via }); if (W.tripLog.length > 2000) W.tripLog.shift();   /* (a long game: the log is kept to the last 2000 trips — heap, Z56) */
  if (W.tripLog.length > TRIPS.keepLog) W.tripLog.shift(); }
function routeTurn(W, V, J) {   // the way to leave junction J; null → the caller falls back to the old random choice
  if (J.dead || J.j === RIVER.row || typeof J.j !== 'number') return null;
  const ai = V.ai; let t = ai.trip; const key = J.i + ',' + J.j, hold = (dir) => { ai.decided = { key, c: W.cycle, trip: ai.trip, dir }; return dir; };
  if (ai.decided && ai.decided.key === key && ai.decided.trip === t && W.cycle - ai.decided.c < 600) return ai.decided.dir;   // v60 (M4): asked again at the same
  // junction (in a queue before it the driver asks twice) the decision holds — a second detour there counted as a flip-flop (a van in the queue at (2,2))
  if (t && J.i === t.to[0] && J.j === t.to[1] && !t.path.some((s) => s.i === J.i && s.j === J.j)) { finishTrip(W, V); t = null; }   // (a route may pass its destination on the way, K18: only the last visit ends it)
  let step = t && t.path.find((s) => s.i === J.i && s.j === J.j);
  if (!step && t && !(MAPCAP.city && (t.svc || t.lane))) {   // off the route (a knock, a blocked exit, a U-turn): same destination, new way (note §3)
    const p = planRoute(J.i, J.j, ai.d, t.to[0], t.to[1], ai.taste); if (p && p.length) { t.path = p; step = p[0]; } }
  // (Z244 fix: a town unit off its way plans anew to its call's lane — svcTrip —, not just to the node past it: it arrived there from
  // any side and went round again; zport D542: so does the garbage truck to its bin, t.lane — kit_town.js kitGarbTrip)
  if (!step) { if (!newTrip(W, V, J.i, J.j, ai.d)) return null; t = ai.trip; step = t.path[0]; }
  // K32: signposted works
  if (ROUTE_EXTRA && ROUTE_EXTRA(J.i, J.j, step.dir) > 0) { const p = planRoute(J.i, J.j, ai.d, t.to[0], t.to[1], ai.taste); if (p && p.length && p[0].dir !== step.dir) { t.path = p; step = p[0];
    t.via.push([J.i, J.j, W.cycle, 'objazd: roboty drogowe']); return hold(take(t, step)); } }
  const why = !(V.svc || V.t.bus || V.t.ice || t.lane) && detour(W, V, J, step);
    /* a route that must end along one lane (a unit's call, a bus stop, the ice-cream spot): a detour straight to the end junction lost that and looped */ if (why) { step = t.path[0]; t.via.push([J.i,
    J.j, W.cycle, why]); return hold(take(t, step)); }
  t.via.push([J.i, J.j, W.cycle]); return hold(take(t, step));
}
const take = (t, step) => { t.path = t.path.slice(t.path.indexOf(step) + 1); return step.dir; };   // a used step is gone: a route through the same junction twice (a loop to arrive from the right side, K18) takes its second step the second time
// M4 (OWN, MIASTO-PRZYCZYNOWE.md §2.4): at a junction the driver looks along its route (20 b): stopped cars and raised drawbridge
// leaves (tall, seen from afar) make those roads dear; a driver who knows the way round (2 of 3, as in the reference model) takes another
// route to the SAME destination if it is at least 15 % cheaper. Decisions happen only at junctions, so a new route holds to the next one.
Object.assign(TRIPS, { detour: true, sight: 30, queueMin: 3, carCost: 6, gateCost: 60, gain: 0.85, uturnWait: 90, know: (V) => V.uid % 3 !== 0 });
const isDrawEdge = MAPCAP.city ? cityIsDrawEdge : (i, j, dir) => i === RIVER.draw && ((j === RIVER.row - 1 && dir === 'N') || (j === RIVER.row + 1 && dir === 'S'));
function seenOnEdge(W, V, i, j, dir, len) {   // stopped cars in the lane of this road, and the drawbridge gates if it is that road
  const [dx, dy] = DIRS[dir], [ox, oy] = laneOff(dir), x0 = VROADS[i] + ox, y0 = HROADS[j] + oy; let cars = 0;
  for (const U of W.veh) { if (U === V || U.st.v > 0.02) continue; const rx = U.st.x - x0, ry = U.st.y - y0, along = rx * dx + ry * dy; if (along > 0 && along < len && Math.abs(rx * dy - ry * dx) < 0.5) cars++; }
  return { cars, gate: gatesDown(W) && isDrawEdge(i, j, dir) };
}
function routeCost(W, path, taste, pen, inDir) { let c = 0, d = inDir;
  for (const s of path) { const e = nbrs(s.i, s.j).find((q) => q[2] === s.dir); if (!e) return Infinity; c += e[3] * (taste ? taste(s.i, s.j, s.dir) : 1) + (d && s.dir !== d ? TRIPS.turnPen : 0) + pen(s.i, s.j, s.dir); d = s.dir; } return c; }
function detour(W, V, J, step) {   // look along the route ahead (TRIPS.sight); queues and raised leaves make those roads dear; a cheaper way (≥ 15 %) to the same place wins
  const ai = V.ai, t = ai.trip; if (!TRIPS.detour || !TRIPS.know(V) || !t) return null;
  const rest = t.path.slice(t.path.indexOf(step)), dear = new Map(); let seen = 0, why = '';
  for (const s of rest) { if (seen > TRIPS.sight) break; const e = nbrs(s.i, s.j).find((q) => q[2] === s.dir); if (!e) break; const o = seenOnEdge(W, V, s.i, s.j, s.dir, e[3]);
    const p = (o.cars >= TRIPS.queueMin ? o.cars * TRIPS.carCost : 0) + (o.gate ? TRIPS.gateCost : 0); if (p) { dear.set(s.i + ',' + s.j + s.dir, p); why = why || [o.gate ? 'podniesiony most' : '', o.cars >= TRIPS.queueMin ? `${o.cars} aut stoi` : ''].filter(Boolean).join(', ') + ` ${Math.round(seen)} bl dalej`; } seen += e[3]; }
  if (!dear.size) return null;
  const pen = (i, j, dir) => dear.get(i + ',' + j + dir) || 0, alt = planRoute(J.i, J.j, ai.d, t.to[0], t.to[1], ai.taste, pen);
  if (!alt || !alt.length || alt.every((s, k) => rest[k] && s.dir === rest[k].dir)) return null;
  if (routeCost(W, alt, ai.taste, pen, ai.d) >= TRIPS.gain * routeCost(W, rest, ai.taste, pen, ai.d)) return null;
  t.path = alt; W.tripStats.detours++; return 'objazd: ' + why;
}
function queueUturn(W, V) {   // M4: waiting in the queue for the raised drawbridge, knows another way, room on the other lane → turns round right here
  const ai = V.ai, st = V.st; if (MAPCAP.city) return false;   // (v66: not in the town yet — its cars wait or take a detour at a junction)
  if (!TRIPS.detour || !TRIPS.know(V) || !ai.gateWait || ai.arc || V.t.bus || !ai.trip || (ai.stopT || 0) < TRIPS.uturnWait) return false;
  if (!onDrawRoad(st.x) || !riverSide(st.y) || Math.abs(st.y - drawMid()) < ROAD) return false;   // in the bridge street, not on the bridge
  const back = BACK[ai.d], Jb = junctionAhead(st.x, st.y, back); if (Jb && Math.hypot(Jb.x - st.x, Jb.y - st.y) < TRAFFIC.box + V.t.L) return false;   // not inside a junction
  const ax = nearest(VROADS, st.x), [ox] = laneOff(back);
  if (W.veh.some((U) => U !== V && Math.abs(U.st.x - (ax + ox)) < 0.6 && Math.abs(U.st.y - st.y) < 1.6)) return false;   // room on the other lane
  const plan = uturnFrom(V, planTurn({ x: ax, y: st.y }, ai.d, back, false)); lockDrop(W, V); ai.arc = plan; ai.ang = plan.a0; ai.turn = back; ai.turnFor = 'u' + W.cycle;
  ai.trip.path = []; ai.trip.via.push([-1, -1, W.cycle, 'zawraca w kolejce do mostu']); W.tripStats.uturns++; return true;
}
