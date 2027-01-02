// @furki rank=840 core
// @furki export=WEDQ,WED,wedCars,wedMat,wedRoom,WEDDIR
// @furki switch=WEDDIR url=weddir default=on z=Z236 d=D313 v=v241 — WEDDIR=0: a wedding convoy may be born heading away from its church, round the block (v240; only with SPAWNBACK)
// @furki switch=WEDCLOSE url=wedclose default=on d=D206 v=v232 — WEDCLOSE=0: a wedding convoy drives to its church lane in a street a festival has closed again (and round the block;
// @furki switch=WEDCLOSE — events_wed.js)
// @furki switch=WEDQ url=wedq default=on z=Z274 d=D215 v=v235 — WEDQ=0: a wedding convoy's car takes its own place in a junction's queue again (events_wed.js WEDQ; as v234 with JQUEUE)
// furki sandbox — Z236 C2 (GitHub PR #4 C; D197, OWN): the wedding's convoy — „orszak weselny” — one of the town's events (events_town.js
// EVDEFS, kind 'jedzie'). Its instance: from a house's kerb in a district by the definition's weights (the bride's home, 15–95 b away) to the
// church or the registry office — the first of the board's public places from its data (map_registry.js MAPVENUES: the village's church, else
// the market's registry office); the planned arrival from the way's length on the net with nothing closed, at 0.05 b a step (a column through the lights) — the seed
// and the clock only, the calendar the same whoever plays. Its cars exist only round a player: when one is within 26 b of the house as it sets
// off (the first 200 steps) or of the church in its last 500 steps before the arrival, four cars are born in one lane one behind another, out
// of everyone's view, where traffic lives (services_town.js townSpots / townSpotOK, as the services' units) — the first dark with white ribbons
// and balloons (VT.WED), three guests' maroon cars with a white bow (VT.WEDG; view_events.js). They are units on a leg (services.js svcTrip, svcAtSpot:
// the shared net, the lights, the queues) to their own stops by the church's kerb, one behind another — the others a quarter faster while
// more than 6 b behind the first: a light may split the column, it closes up again —; there they stand the definition's stay and drive
// off as traffic; honking on the way. The car budget, explicitly: the convoy is the town's traffic (V.svc.traf — counted in the ring's 18 and
// the town's cap of 44, traffic_spawn.js notTraf); at its birth the ordinary cars out of everyone's view farthest from the players make room
// (none in view ever goes), or it is not born now. Past the ring, unseen, a car is gone; the event goes on by the clock (born again round the
// church if a player is there before the arrival — never parked in view). A car wrecked or taken by a player ends it ('rozbity' / 'porwany'):
// the others drive off. At its planned end the rest drive off; done when none is left.
const WED = { reach: 16, gap: 1.9, cruise: 0.11, catchUp: 1.25, wait: 6, origin: 200, early: 500, horn: 45, hear: 20, uid: 2e6, tries: 12, retry: 25, near: LIFE.P.wesele.ring[0] };
VT.WED = { name: 'auto młodej pary', p: 'B', L: 0.95, W: 0.45, col: 'wed', m: 1, wed: 1, drive: 'rwd' };   // dark, white ribbons and balloons (view_events.js)
VT.WEDG = { name: 'auto gości weselnych', p: 'B', L: 0.95, W: 0.45, col: 'wedg', m: 1, wed: 2, drive: 'fwd' };   // a white bow on the bonnet
const WEDBASE = { kind: 'wesele', town: true, name: '' }, WEDVTS = ['WED', 'WEDG'], wedCr = (D) => D.cruise || WED.cruise;   // (no gate in the town — it drives off
// as traffic, services.js svcAtSpot; Z514: a convoy's row may name its cars, its pace, its silence and its births on the way — vts, cruise, cicho, mid: pogrzeb.js)
SVC.work.wesele = (EVDEFS.find((d) => d.id === 'wesele') || { stay: 600 }).stay;   // (its stand by the church: svcRun counts it down)
const wedCars = (W, e) => W.veh.filter((V) => V.svc && V.svc.ev === e.id);
// Z274 (18.12, D215 — JQUEUE on by default): at a junction the queue went by who reached his stop line first, so a light split the convoy car
// by car — each guest's car waited out the crossing flow of a whole cycle (the village, seed 7: 350 c a car at the junction 1,1), the bride's
// car drove on alone and stood at the church 36–40 b from the player while its guests were still in the ring (city_traffic_test red on wies).
// WEDQ: a convoy's car coming to a stop line takes the queue place of its convoy's car that was there within `recent` steps (the column
// closed up, nose to tail) and keeps it while it can go on — the column passes a junction as one, the others wait for it; once it has to stop
// (a red light, its exit not free) it queues from its own arrival as anyone (kept, the column's place handed on car to car through a red
// starved a car at the village's 1,2 for two greens, 601 c). ?wedq=0, FURKI_WEDQ = false (build_core.sh WEDQ=0): its own place, as v234
const WEDQ = { on: CITYSW('wedq', typeof FURKI_WEDQ !== 'undefined' ? FURKI_WEDQ : true), recent: 30 };
function wedQueue(W, V, key) {   // traffic.js jqStep: the queue place (the cycle it counts from) of V coming to the stop line of junction `key`
  let c0 = W.cycle; if (V.ai.wq != null) V.ai.wq = null; if (!WEDQ.on || !V.svc || V.svc.ev == null || V.svc.phase === 'back') return c0;
  for (const U of W.veh) { const q = U !== V && U.svc && U.svc.ev === V.svc.ev && U.ai && U.ai.jq; if (q && q.key === key && q.t >= W.cycle - WEDQ.recent) c0 = Math.min(c0, q.c0); }
  if (c0 < W.cycle) V.ai.wq = W.cycle; return c0; }   // (wq: its own arrival, for wedQueueOff)
function wedQueueOff(V) { if (V.ai.wq != null && V.ai.jq) V.ai.jq.c0 = Math.max(V.ai.jq.c0, V.ai.wq); V.ai.wq = null; return null; }   // jqStep: V not ready — its own place
// v231 fix F (D206, OWN, 18.12, found with city_traffic_test red on the village): the village's festival closes the church square's side street
// (closures.js) — the street of the church's kerb the wedding drives to. The turn into it refused (traffic.js chooseTurn: never into a closed
// street), the convoy went round and round the church's block, its leader 44 b from the player while the column's last car stayed in the ring
// (on its way it goes only all together). WEDCLOSE: a convoy drives to a church lane no live closure shuts — its planned one, else the other of
// the planned two, else the nearest of the church's other streets (services_town.js cityCallEdge, skip) —, born or already on its way (re-aimed
// the step its lane closes). The calendar unchanged (its planned times from the lanes with nothing closed). ?wedclose=0, FURKI_WEDCLOSE = false: as v231
const WEDCLOSE = { on: CITYSW('wedclose', typeof FURKI_WEDCLOSE !== 'undefined' ? FURKI_WEDCLOSE : true) };
function wedAim(W, e) {   // the church's lanes to drive to now, the first the one: as planned unless a live closure shuts it
  const shut = (q) => closeShutAt(W, q.from[0], q.from[1], q.dir); if (!WEDCLOSE.on || !W.closed || !W.closed.length || !shut(e.to[0])) return e.to;
  const k = e.to.find((q) => !shut(q)); if (k) return [k, ...e.to.filter((q) => q !== k)];
  const Vn = VENUE.places(evDef(e).area.from)[0], alt = Vn && cityCallEdge(Vn.x, Vn.y, 'wesele', shut, WED.reach); return alt || e.to; }   // (none open within WED.reach: as planned)
function wedEdge(E0, k) {   // car k's own stop in lane E0: one behind another, never back into the junction's box
  const N = CITYNET.nodes.get(CITYNET.key(E0.from[0], E0.from[1])), [ex, ey] = DIRS[E0.dir];
  const room = N ? Math.abs(E0.ax - N.x) + Math.abs(E0.ay - N.y) - TRAFFIC.box - 1 : 0, back = Math.max(0, Math.min(k * WED.gap, room));
  return { ...E0, ax: E0.ax - ex * back, ay: E0.ay - ey * back }; }
function wedReaim(W, e, cars) {   // WEDCLOSE: the cars on their way to a lane closed now drive to the open one (a new way from the next junction)
  if (!WEDCLOSE.on || !W.closed || !W.closed.length) return; let T = null;
  for (const V of cars) { const q = V.svc.call.edge; if (V.svc.phase !== 'out' || !V.ai || !closeShutAt(W, q.from[0], q.from[1], q.dir)) continue;
    T = T || wedAim(W, e); const E0 = T[0]; if (closeShutAt(W, E0.from[0], E0.from[1], E0.dir)) return;   // (no open lane: on as it was)
    const E = wedEdge(E0, V.wedK); V.svc.call.edge = E; V.svc.call.edges = [E]; V.ai.trip = null; } }
function wedMake(W, R, d, e, at) {   // events_town.js evMake: its house, its church, the planned times — or false (no such place now)
  // (zd, D382: the church or the registry office from the frame's source 'miejsca' of its area — venue.js)
  const Vn = VENUE.places(d.area.from)[0]; if (!Vn || !SVC2.on) return false; const to = cityCallEdge(Vn.x, Vn.y, 'wesele'); if (!to) return false;
  const L = at ? [] : LOTS.filter((l) => (d.areas[l.kind] || 0) > 0 && !l.park && !l.market).map((l) => [l, Math.hypot((l.x0 + l.x1) / 2 - Vn.x, (l.y0 + l.y1) / 2 - Vn.y)])
    .filter(([, dd]) => dd >= d.len[0] && dd <= d.len[1]).map(([l]) => l), tot = L.reduce((s, l) => s + d.areas[l.kind], 0);
  for (let t = 0; t < 8; t++) { let o = at;
    if (!o) { if (!tot) return false; let u = R() * tot; for (const l of L) { u -= d.areas[l.kind]; if (u < 0) { const k0 = Math.floor(R() * 4), m = (l.x0 + l.x1) / 2, n = (l.y0 + l.y1) / 2;
      o = [[m, l.y0 + 0.5], [l.x1 - 0.5, n], [m, l.y1 - 0.5], [l.x0 + 0.5, n]].map((_, k, A) => A[(k0 + k) % 4]); break; } } }   // (a house by one of its lot's sides)
    else o = [[o.x, o.y]];
    const from = o.map(([x, y]) => cityCallEdge(x, y, 'wesele')).find(Boolean); if (!from) { if (at) return false; continue; }
    Object.assign(e, { x: from[0].ax, y: from[0].ay, vx: to[0].ax, vy: to[0].ay, vname: Vn.name, vkind: Vn.kind, from, to });
    const ways = to.map((q) => [wedLen(from[0], q), q]).filter((r) => r[0] != null).sort((p, q) => p[0] - q[0]);   // (the church's nearer lane by the way)
    if (!ways.length || (!at && Math.hypot(from[0].ax - ways[0][1].ax, from[0].ay - ways[0][1].ay) < d.len[0] * 0.7)) { if (at) return false; continue; }
    const len = ways[0][0]; e.to = [ways[0][1], ...to.filter((q) => q !== ways[0][1])]; e.vx = e.to[0].ax; e.vy = e.to[0].ay;
    e.arr = e.t0 + Math.ceil(len / d.v); e.end = e.arr + d.stay + d.leave; return true; }
  return false; }
function wedLen(a, b) {   // the way's length on the net with nothing closed (no roadblock, no festival: the calendar is the seed's alone), or null
  const keep = ROUTE_EXTRA; ROUTE_EXTRA = null; const nb = nbrs(a.from[0], a.from[1]).find((q) => q[2] === a.dir);
  const p = nb && planRoute(nb[0], nb[1], a.dir, b.from[0], b.from[1], null, null, BACK[b.dir]); ROUTE_EXTRA = keep; if (!p) return null;
  return nb[3] + p.reduce((s, q) => s + ((nbrs(q.i, q.j).find((r) => r[2] === q.dir) || [0, 0, 0, 0])[3]), 0); }
function wedRoom(W, n, x, y) {   // the car budget: room for n in the ring of the player nearest (x, y) and under the town's cap — [own, want] or null
  const P = W.players.reduce((b, Q) => { const q = posOf(W, Q), dd = Math.hypot(q.x - x, q.y - y); return !b || dd < b[1] ? [Q, dd] : b; }, null)[0], q = posOf(W, P);
  const traf = W.veh.filter((V) => V.ai && V.state !== 'wreck' && !notTraf(V)), want = P.bot ? CITYTRAF.bot : CITYTRAF.count;
  const own = traf.filter((V) => Math.hypot(V.st.x - q.x, V.st.y - q.y) <= CITYTRAF.ring), live = traf.filter((V) => !V.ai.exit).length;
  const over = Math.max(own.length + n - want, live + n - CITYTRAF.cap); if (over <= 0) return [own.length + n, want];
  const mine = (V) => W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
  const go = own.filter((V) => !V.svc && !V.cop && !V.t.bus && !V.ai.arc && !V.ai.exit && !mine(V) && NEAR.out(W, V.st.x, V.st.y))
    .map((V) => [NEAR.of(W, V.st.x, V.st.y).d, V]).sort((a, b) => b[0] - a[0] || (a[1].uid || 0) - (b[1].uid || 0)).slice(0, over).map((r) => r[1]);
  if (go.length < over) return null; wedDrop(W, go); W.tripStats.removed += go.length; return [own.length - over + n, want]; }
function wedDrop(W, L) { if (!L.length) return; for (const V of L) lockDrop(W, V); vehRemove(W, L, 'wed'); }
// WEDDIR (D313, OWN; city_traffic_test on wieś, seed 11, with SPAWNBACK on): the convoy was born round the bride's house in a lane heading
// away from its church — on the very street it had to drive the other way (68–74, 80.8 heading W; the church's lane from (84, 80) east). No
// U-turn on a route: round the village's whole west block (52,48 → 52,16 → 16,16 → 16,80, ~190 b), its leader 46 b from the player while the
// column's last car was still in view (on its way it goes only all together). On: a lane whose way to the church (from the junction ahead,
// come in its way) is more than WEDDIR.slack b longer than the same street's other way (from the junction behind) is skipped
const WEDDIR = { on: CITYSW('weddir', typeof FURKI_WEDDIR !== 'undefined' ? FURKI_WEDDIR : true), slack: 20 };
function wedWay(J, d, E0, memo) {   // the way's length from junction J, come in heading d, to the church lane E0's junction (Infinity: none); memo: wedSpots's
  // (v283perfC: one search its junctions' lengths once — ~9 of 10 the same; nothing changes while it looks)
  if (!J || J.dead || typeof J.i !== 'number') return Infinity; const mk = memo && J.i + ',' + J.j + ',' + d; if (mk && memo.has(mk)) return memo.get(mk);
  const p = planRoute(J.i, J.j, d, E0.from[0], E0.from[1], null, null, BACK[E0.dir]);
  const r = p ? p.reduce((s, q) => s + ((nbrs(q.i, q.j).find((r) => r[2] === q.dir) || [0, 0, 0, 0])[3]), 0) : Infinity; if (mk) memo.set(mk, r); return r; }
function wedBack(x, y, d, E0, memo) {   // WEDDIR: a lane at (x, y) heading d is the long way to the church E0
  if (!WEDDIR.on || !SPAWNBACK.on || !E0) return false; const A = junctionAhead(x, y, d), B = junctionAhead(x, y, BACK[d]);
  const a = A ? Math.hypot(A.x - x, A.y - y) + wedWay(A, d, E0, memo) : Infinity, b = B ? Math.hypot(B.x - x, B.y - y) + wedWay(B, BACK[d], E0, memo) : Infinity;
  return a > b + WEDDIR.slack; }
function wedSpots(W, e, c, force) {   // four places in one lane, one behind another, for the convoy round c ({x, y, edges}) — or null
  let n = 0; const memo = new Map(); for (const [x0, y0, dd] of townSpots(W, c)) { if (!force && NEAR.of(W, x0, y0).d > CITYTRAF.ring - 2) continue; if (++n > WED.tries * 3) break;
    if (!force && wedBack(x0, y0, dd, c.edges[0], memo)) continue;   // (WEDDIR: not heading away from its church)
    const [dx, dy] = DIRS[dd], P = [], ok = (x, y) => { if (!force) return townSpotOK(W, x, y, dd);   // (the dev scene: in view too)
      const J = junctionAhead(x, y, dd); return J && Math.hypot(J.x - x, J.y - y) >= 3 && !wetRaw(x, y) && !flyAt(x, y) ? J : null; };
    for (let k = 0; k < 4; k++) { const [ox, oy] = cityLaneOff(dd, x0 - dx * k * WED.gap, y0 - dy * k * WED.gap, 0), x = x0 - dx * k * WED.gap + ox, y = y0 - dy * k * WED.gap + oy;
      const J = ok(x, y); if (!J || J.dead || typeof J.i !== 'number' || (P.length && (J.i !== P[0][2].i || J.j !== P[0][2].j))) break;
      if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 1.6)) break; P.push([x, y, J]); }
    if (P.length === 4) return { P, d: dd }; }
  return null; }
function wedMat(W, e, force) {   // its cars, born out of everyone's view round the house as it sets off or round the church before the arrival
  const c = W.cycle, home = c - e.t0 <= WED.origin, near = e.arr - WED.early <= c && c < e.arr && !e.arrC, D = evDef(e), f = (c - e.t0) / Math.max(1, e.arr - e.t0);
  const mid = !!D.mid && !e.midOff && !home && !near && c < e.arr && !e.arrC; if (!force && !home && !near && !mid) return false;   // (Z514 mid: a funeral is born on its way too)
  const A = home || force ? { x: e.x, y: e.y } : mid ? { x: e.x + (e.vx - e.x) * f, y: e.y + (e.vy - e.y) * f } : { x: e.vx, y: e.vy };   // (mid: where it is by the clock, as the crow flies)
  if (!force && (!W.players.length || NEAR.of(W, A.x, A.y).d > (mid ? D.midR || WED.near : WED.near))) return false;
  if (!force && typeof evQueued === 'function' && evQueued(W, e, [A.x, A.y])) return false;   // v282 (D2856): another event born round that player — it waits
  if (!force && (c + e.id) % WED.retry) return false;   // (a search plans four routes: once in WED.retry steps)
  const T = wedAim(W, e), S = wedSpots(W, e, { x: A.x, y: A.y, edges: T }, force); if (!S) return false;   // (WEDCLOSE: an open lane of the church)
  const b = W.players.length ? wedRoom(W, 4, S.P[0][0], S.P[0][1]) : [4, 0]; if (!b) return false;
  const E0 = T[0], n0 = (e.nmat = (e.nmat || 0) + 1), h = DIRS[S.d][2], out = [];
  for (const [k, [x, y, J]] of S.P.entries()) { const edge = wedEdge(E0, k);
    const vt = (D.vts || WEDVTS)[k ? 1 : 0], V = { id: vt, t: VT[vt], st: { v: wedCr(D) * 0.5, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok',
      ai: { lane: 0, d: S.d, turn: null, arc: null, wait: 0, hit: 0, cruise: wedCr(D) }, wedK: k, uid: WED.uid + (e.id * 16 + n0) * 4 + k,
      svc: { call: { id: 'w' + e.id, kind: 'wesele', x: e.vx, y: e.vy, edges: [edge], edge, ref: null }, base: WEDBASE, phase: 'out', t0: c, ev: e.id, traf: true } };
    V.ai.taste = cityTaste(W, V); if (!svcTrip(W, V, J.i, J.j, S.d)) return false; out.push(V); }
  W.veh.push(...out); e.mat = true; e.bud = b; return true; }
function wedEnd(W, e, why) {   // the end: the cars still driven by their drivers drive off as traffic; one a player has taken is his
  e.st = 'end'; e.why = why; e.c1 = W.cycle;
  for (const V of wedCars(W, e)) { if (!V.ai) { V.svc = null; continue; } const S = V.svc; S.phase = 'back'; S.call.done = true; V.ai.yieldT = 0; V.ai.stopT = 0; V.ai.trip = null; } }
function wedStep(W, e) {   // events_town.js stepTownEvents, a wedding every step: born, honking, arrived, disrupted, ended, its cars gone unseen
  const c = W.cycle, mine = (V) => W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
  const far = (V) => !mine(V) && NEAR.of(W, V.st.x, V.st.y).d > CITYTRAF.ring && NEAR.out(W, V.st.x, V.st.y), C0 = wedCars(W, e);
  const way = C0.filter((V) => V.svc.phase !== 'back'), unseen = (V) => !mine(V) && NEAR.out(W, V.st.x, V.st.y);
  const lost = way.length && (way.every(far) || (evDef(e).mid && !e.forced && way.some(far) && way.every(unseen)));   // (on its way the column goes only all together)
  // v282 (D2836, city_traffic_test red on miasto, seed 11 c 4410: the funeral's hearse 40.3 b from you, its last two cars at a red 28.6 b off, all
  // four unseen, 85 c): a funeral's slow column (its row's `mid`) with a car past the ring goes all together when none of it is in anyone's view —
  // the event goes on by the clock (a wedding's column as it was: its faster cars close up; a dev scene's forced funeral too — watched)
  const lone = (V) => TURNYIELD.on && far(V) && way.some((U) => U !== V && Math.hypot(U.st.x - V.st.x, U.st.y - V.st.y) > WED.reach);   // D336: a column
  // split (a turner of it waited for walkers and lost its green): a car of it past the ring, unseen, far from the rest goes alone (wieś, seed 11:
  // its first drove on alone, 44.6 b from you)
  if (lost && evDef(e).mid) e.midOff = true;   // v282 (D2857): a funeral's column gone out of the ring is not born again on its way (dropped and reborn
  // round the next step — city_traffic miasto s11: the town's cars 4 fewer for those steps, 9 < 10); at the church as ever
  wedDrop(W, C0.filter((V) => !mine(V) && (V.svcHome || (V.svc.phase === 'back' ? far(V) : lost || lone(V)))));
  const cars = wedCars(W, e);
  if (e.st === 'on') {
    if (cars.some((V) => V.state === 'wreck')) { wedEnd(W, e, 'rozbity'); return; } if (cars.some((V) => !V.ai || mine(V))) { wedEnd(W, e, 'porwany'); return; }
    if (c >= e.end) { wedEnd(W, e, 'czas'); return; } wedReaim(W, e, cars);
    for (const V of cars) { if (V.svc.phase === 'work' && !e.arrC) e.arrC = c;   // (the first car at the church: no more births round it)
      if (V.svc.phase === 'out' && !evDef(e).cicho && V.st.v > 0.03 && (c + V.wedK * 11) % WED.horn === 0 && W.players.some((Q) => { const q = posOf(W, Q); return Math.hypot(q.x - V.st.x, q.y - V.st.y) < WED.hear; }))
        W.sfx.push({ type: 'horn', x: V.st.x, y: V.st.y, npc: true }); }
    for (const V of cars) if (V.svc.phase === 'out' && V.ai) V.ai.cruise = V.wedK && Math.hypot(V.st.x - e.lx, V.st.y - e.ly) > WED.wait
      ? wedCr(evDef(e)) * WED.catchUp : wedCr(evDef(e));
    const L = cars.find((V) => V.svc.phase === 'out'); if (L) { e.lx = L.st.x; e.ly = L.st.y; }   // (the others catch up with the first still on its way)
    e.mat = cars.length > 0; if (!e.mat) wedMat(W, e, false); return; }
  for (const V of cars) if (V.svc.phase !== 'back' && V.ai) { V.svc.phase = 'back'; V.svc.call.done = true; V.ai.trip = null; }
  e.mat = cars.length > 0; if (!cars.length) e.st = 'done'; }
// D (zd, D382): the wedding as a rule of the frame of places (venue.js): its place given (the bride's house — wedMake picks it), cars not people
// (the tape's event.spawn offers only people's kinds), its own step (wedStep), its forced birth (the dev scenes: wedMat here and now)
VENUE.rule('jedzie', { given: true, cars: true, spots: () => ({ people: [], crates: [] }), make: (W, R, d, P, e) => !!wedMake(W, R, d, e, P),
  step: (W, e) => wedStep(W, e), force: (W, e) => wedMat(W, e, true) });
