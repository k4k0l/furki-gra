// @furki rank=850 core
// @furki export=JOBS,JOBDEFS,planJobs,stepJobs,jobKey,jobPresses,jobHint,forceJob,jobFrame,jobApply,jobPlaces,jobState,jobUnit,jobRole,jobLoad
// @furki switch=JOBS url=jobs default=on z=Z238 d=D159 v=v226 — JOBS=0: the town without its orders (no pizza deliveries, no pizza car, no K key; jobs.js JOBS; the town as v224)
// furki sandbox — Z238 (6.12, od Michała przez ChatGPT, GitHub PR #5 §1: „kradnąc taksówkę, wcielamy się w zawód taksówkarza”; OWN, D159):
// jobs — one order for the town's drivers and the player. A DEFINITION (JOBDEFS: which vehicle gives the role, where it picks up — a shop
// front of the map's data, the PIZZA sign — how far it delivers, the time, the pay) is not an INSTANCE (W.jobs.list: plain data — id, its
// seed, pickup and drop with their street's name and their lanes, the time it may take, the pay, its state, who does it, the vehicle by its
// order id, why it ended). The planner runs on the host only, in the step: every JOBS.every steps one draw per definition h32(RND.JOB, W.seed, k)
// — no player, no W.R. Lifecycle: offered → taken (a driver of the town or a player) → transit (the box loaded at the pizzeria) → done
// (paid exactly once, in that transition) / failed (a crash knocked the box out, the vehicle a wreck, out of time, nobody took it) /
// abandoned (the player got out or pressed K, the town's driver was pulled out or lost) — an abandoned order goes back to the pool as
// offered, the same id, and a driver of the town may take it. Every end frees what the order held: the vehicle (V.job, its V.svc leg), the
// box (a prop that lies where it fell, gone unseen) and the player's markers (read from the order: nothing to clear). The town's driver is
// a service unit on two legs (services.js svcTrip / svcAtSpot / services_town.js townSpots): born out of everyone's sight 8–24 b from the
// pizzeria, it drives the shared net to the kerb by it, loads, drives to the customer's kerb, unloads and drives off as traffic. Like all
// the town's traffic it lives round the players (CITYTRAF.ring): past it, unseen, the car is gone and its order goes on by the clock — done at
// the time the rest of its way takes (JOBS.offV b a step, its stops), unless that is past its time (Z236's rule: no simulation far away). The vehicle
// gives the role: in a pizza car the player sees „Dostawa pizzy — przyjmij zlecenie: K”; K takes the nearest offered order, K again quits.
// JOBS.on = false (build_core.sh JOBS=0, ?jobs=0): the town as v224, trace for trace (no order, no pizza car). forceJob: the dev scenes.
const JOBS = { on: CITYSW('jobs', typeof FURKI_JOBS !== 'undefined' ? FURKI_JOBS : true), first: 240, every: 360, pool: 3, npc: 2, near: LIFE.P.zlecenia.ring[0], retry: 25, offV: 0.1, uid: 1e6,
  reach: 2.4, stopV: 0.03, hold: 12, load: 46, knock: 0.05, give: 3000, keep: 12, boxT: 600, boxMax: 1800, cruise: 0.16, ends: 30 };
Object.assign(RND, { JOB: 31 });   // (rnd.js: each purpose its own stream)
const JOBDEFS = [   // data only: the shop front's sign of the map's buildings, distances, time and pay — no place of any one map
  { id: 'pizza', name: 'dostawa pizzy', veh: 'PIZZA', flag: 'pizza', sign: 'PIZZA', p: 0.7, dist: [18, 70], base: 1200, perB: 30, pay: [10, 0.25], wait: 3000, cargo: 'karton',
    txt: { offer: 'Dostawa pizzy — przyjmij zlecenie: K', take: 'odbierz pizzę', go: 'dowieź pizzę', done: 'pizza dowieziona', fail: 'zlecenie nieudane',
      wreck: 'auto zniszczone', quit: 'rezygnujesz ze zlecenia — wraca do puli', ring: ['PIZZERIA', 'KLIENT'] } }];   // (Z238 taxi: taxi.js adds the second)
VT.PIZZA = { name: 'dostawca pizzy', p: 'B', L: 0.9, W: 0.42, col: 'pizza', m: 1, pizza: true, drive: 'rwd' };   // a small car with a box on its roof
PROP.pbox = { r: 0.1, m: 0.05, fr: 0.88, e: 0.25, col: '#e8d6a8' };   // the pizza's box knocked out of the car (as light as a cone: cars push it)
const JOBST = ['offered', 'taken', 'transit', 'done', 'failed'];   // (abandoned: back to offered — W.jobs.ends keeps the end)
const JOBWHY = { karton: 'karton wypadł', czas: 'za późno' };   // (the player's failed order: why, in his words)
const JOBBASE = { kind: 'pizza', town: true, name: '' };   // a town driver's „base”: none — he drives off as traffic (services.js svcAtSpot)
const jobState = (W) => W.jobs || (W.jobs = { list: [], next: 1, ends: [], paid: 0 });
const jobDef = (o) => JOBDEFS.find((d) => d.id === o.def) || JOBDEFS[0];
let JOBPL = null;   // the map's places, once per map: the shops with the definition's sign; every building as a customer's address
function jobPlaces() { if (JOBPL && JOBPL.city === CITY.id) return JOBPL;
  const at = (F) => { const f = F.front, mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2;   // (a shop: the middle of its front; else the building's middle)
    return !f ? [mx, my] : f.side === 'N' ? [mx, F.y1] : f.side === 'S' ? [mx, F.y0] : f.side === 'E' ? [F.x1, my] : [F.x0, my]; };
  const B = FIXED.filter((F) => F.kind === 'building' && F.district && !F.silo && !F.shop && !F.milB && !ruralAt((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2));   // (Z268: none in the
  // fields; v236: none in the military base — no order to its hangar or barracks, and its layout (Z276's helipad) no longer shifts the town's addresses)
  JOBPL = { city: CITY.id, shop: {}, addr: B.map((F) => at(F)) }; for (const d of JOBDEFS) if (d.sign) JOBPL.shop[d.sign] = B.filter((F) => F.front && F.front.name === d.sign).map(at);
  return JOBPL; }
function jobName(x, y) {   // the named street whose carriageway is nearest (within 3 b), else the district — read from the map's data
  let best = '', bd = 3; for (const R of CITYRUNS) { if (!R.o || !R.o.name) continue; const u = R.hz ? x : y, c = R.hz ? y : x; if (u < R.a - 1 || u > R.b + 1) continue;
    const d = Math.max(0, Math.abs(c - R.c) - (R.w || 0) / 2); if (d < bd) { bd = d; best = R.o.name; } }
  if (best) return best; const A = (CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1); return A ? 'dzielnica ' + A.name : 'centrum'; }
function jobSpot(x, y) {   // a pickup or drop: the lanes by the building (services_town.js cityCallEdge), the kerb point, its name — or null
  const e = cityCallEdge(x, y, 'pizza'); if (!e) return null; const ax = Math.round(e[0].ax * 1000) / 1000, ay = Math.round(e[0].ay * 1000) / 1000;
  return { x: ax, y: ay, bx: Math.round(x * 100) / 100, by: Math.round(y * 100) / 100, name: jobName(ax, ay), e }; }
function jobMake(W, i, seed, c0, at) {   // an instance of definition i from its seed (at: {from, to} points given — the dev scenes), or null
  const d = JOBDEFS[i], P = jobPlaces(), S = d.sign ? P.shop[d.sign] || [] : P.addr; let k = 0; const R = () => u01(h32(RND.JOB, seed, ++k));   // (Z238 taxi: a fare at any building)
  if (!at && !S.length) return null; const p0 = at ? at.from : S[Math.floor(R() * S.length)], from = jobSpot(p0[0], p0[1]); if (!from) return null;
  let to = at && at.to ? jobSpot(at.to[0], at.to[1]) : null;
  for (let t = 0; !to && t < 24; t++) { const q = P.addr[Math.floor(R() * P.addr.length)], dd = Math.hypot(q[0] - p0[0], q[1] - p0[1]);
    if (dd >= d.dist[0] && dd <= d.dist[1]) to = jobSpot(q[0], q[1]); }
  if (!to) return null; const dist = Math.round(Math.hypot(to.x - from.x, to.y - from.y));
  const o = { id: jobState(W).next++, def: d.id, seed, st: 'offered', t0: c0, from, to, dist, lim: d.base + d.perB * dist, pay: Math.round(d.pay[0] + d.pay[1] * dist),
    by: null, tTake: null, tLoad: null, c1: null, why: null, dmg: 0, hold: 0, tryT: 0, ab: 0, paid: null, off: null, real: false };
  return d.pax && !taxiSpots(o) ? null : o; }   // (taxi.js: a fare's kerbs)
function planJobs(W) {   // the host's planner: a window every JOBS.every steps, one draw per definition — the seed and the clock only
  const c = W.cycle; if (c < JOBS.first || (c - JOBS.first) % JOBS.every) return; const J = jobState(W), k = (c - JOBS.first) / JOBS.every;
  JOBDEFS.forEach((d, i) => { if (d.zrodlo || (d.gate && !d.gate())) return;   // (M3, zawody.js: a service's job comes from the town's calls, never planned)
    for (let j = 0; j < (d.per || 1); j++) {   // (Z238 taxi: more than one draw a window — the first as the pizza's always was)
      if (J.list.filter((o) => o.def === d.id && o.st === 'offered').length >= (d.pool || JOBS.pool)) return;
      if (u01(j ? h32(RND.JOB, W.seed | 0, k, i, 10 + j) : h32(RND.JOB, W.seed | 0, k, i)) >= d.p) continue;
      const o = jobMake(W, i, j ? h32(RND.JOB, W.seed | 0, k, i, 20 + j) : h32(RND.JOB, W.seed | 0, k, i, 1), c); if (o) J.list.push(o); } }); }
const jobCall = (o, leg) => ({ id: o.id, kind: 'pizza', x: leg.bx, y: leg.by, edges: leg.e, edge: leg.e[0], ref: null, job: o.id });   // a leg as a services' call
const jobVeh = (W, o) => W.veh.find((V) => V.job === o.id) || null;
function jobUnit(W, o) {   // a town driver for order o, born where the drive to the pizzera's kerb is shortest (as services_town.js townUnit)
  const d = jobDef(o), c = jobCall(o, o.from); let best = null, n = 0;
  for (const [x0, y0, dd] of townSpots(W, c)) { if (n >= SVC2.tries) break; if (NEAR.of(W, x0, y0).d > CITYTRAF.ring - 2) continue;   // (born where traffic lives)
    const [ox, oy] = cityLaneOff(dd, x0, y0, 0), x = x0 + ox, y = y0 + oy, J = townSpotOK(W, x, y, dd);
    if (!J) continue; n++;
    for (const [k, e] of c.edges.entries()) { const head = e.from[0] === J.i && e.from[1] === J.j && dd !== BACK[e.dir] ? [] : planRoute(J.i, J.j, dd, e.from[0], e.from[1], null, null, BACK[e.dir]);
      if (!head) continue; const cost = Math.hypot(J.x - x, J.y - y) + head.reduce((s, q) => s + ((nbrs(q.i, q.j).find((r) => r[2] === q.dir) || [0, 0, 0, 1e3])[3]), 0) + (k ? 3 : 0);
      if (!best || cost < best.cost) best = { cost, x, y, d: dd, J, e }; } }
  if (!best) return null; const h = DIRS[best.d][2]; c.edge = best.e;
  const V = { id: d.veh, t: VT[d.veh], st: { v: JOBS.cruise * 0.7, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: best.x, y: best.y, w: 0 }, dmg: 0, state: 'ok',
    ai: { lane: 0, d: best.d, turn: null, arc: null, wait: 0, hit: 0, cruise: JOBS.cruise }, svc: { call: c, base: JOBBASE, phase: 'out', t0: W.cycle, job: o.id }, job: o.id };
  V.uid = JOBS.uid + o.id; V.ai.taste = cityTaste(W, V);   // (its own number, past the traffic's: W.nextUid untouched; AI-F0: its liking of the streets)
  return svcTrip(W, V, best.J.i, best.J.j, best.d) ? V : null; }
function jobLog(W, o, why, end) { const J = jobState(W); J.ends.push([o.id, end, why, o.by, W.cycle]); if (J.ends.length > JOBS.ends) J.ends.shift(); }
function jobBox(W, o, V) {   // the box falls out of the car — behind it, on the road; gone when nobody sees it
  const a = V.st.heading * D2R, x = V.st.x - Math.sin(a) * V.t.L * 0.6, y = V.st.y - Math.cos(a) * V.t.L * 0.6, q = addProp(W, 'pbox', x, y, V.st.heading);
  q.job = o.id; q.jobT = W.cycle; const [vx, vy] = velOf(V.st); q.vx = vx * 0.5; q.vy = vy * 0.5; return q; }
function jobFree(W, o, V, drive) {   // the vehicle let go: no order on it; a town driver drives off as traffic (gone out of sight), a stolen one loses its leg
  if (V) { V.job = null; if (V.svc && V.svc.job === o.id) { if (!V.ai) V.svc = null; else if (drive) { V.svc.phase = 'back'; V.ai.yieldT = 0; V.ai.stopT = 0; V.ai.trip = null; } } } }
function jobEnd(W, o, end, why) {   // an end: 'done' | 'failed' | 'abandoned' (back to the pool as offered); every resource of the order freed
  const d = jobDef(o), V = jobVeh(W, o), P = typeof o.by === 'number' ? playerById(W, o.by) : null, ride = o.st === 'transit';
  const box = !d.pax && !d.zrodlo && ride && (why === 'karton' || why === 'kierowca' || why === 'wrak'), T = d.txt;
  if (box && V) jobBox(W, o, V); if (d.pax) taxiEnd(W, o, V, end, why); if (d.zrodlo) zawEnd(W, o, V, end);   // (taxi.js: the passenger out; zawody.js: the call, the crew)
  jobFree(W, o, V, true); jobLog(W, o, why, end);
  if (P && o.by === P.id) { const t = { done: `${T.done} — ${o.pay} zł`, failed: `${(d.why || JOBWHY)[why] || T.wreck} — ${T.fail}`,
    abandoned: d.pax && ride ? T.out : T.quit }[end]; event(W, end === 'done' ? 'pick' : 'door', t, P.id); }
  if (end === 'abandoned' && !d.zrodlo && !d.tel && !(d.pax && ride) && W.cycle - o.t0 < d.wait * 2) Object.assign(o, {
    st: 'offered', by: null, tTake: null, tLoad: null, hold: 0, ab: o.ab + 1, tryT: W.cycle + 200, forced: false });
  else { o.st = end === 'done' ? 'done' : 'failed'; o.why = why; o.c1 = W.cycle; }
  if (typeof JOBPO !== 'undefined' && JOBPO.on) jobPoEnd(W, o, end, why); }   // Z293 (jobs_po.js, D1930): the rival's takeover, the withdrawn offer, a race's end
function jobDone(W, o) {   // the drop: paid exactly once — only this transition pays, and only a player
  if (o.st !== 'transit' || o.paid != null) return; o.paid = o.by; const P = typeof o.by === 'number' ? playerById(W, o.by) : null;
  if (P && P.id === o.by) { P.money = (P.money || 0) + o.pay; jobState(W).paid += o.pay; W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id }); } jobEnd(W, o, 'done', 'dowiezione'); }
function jobLeg(W, o, V) {   // a town driver at the kerb of his leg: loading or unloading JOBS.load steps, then the next leg or done
  const S = V.svc; if (S.workT !== Infinity) { S.workT = Infinity; S.jobT = W.cycle; }   // (svcRun never ends a job's stop: the order does)
  if (jobDef(o).pax) { taxiLeg(W, o, V); return; }   // (taxi.js: he waits for his fare to get in)
  if (W.cycle - S.jobT < JOBS.load) return;
  if (o.st === 'transit') { o.real = true; jobDone(W, o); return; } jobLoad(W, o, V); }
function jobLoad(W, o, V) {   // loaded (the box, the passenger): in transit; a town driver's next leg — to the drop's kerb
  o.st = 'transit'; o.tLoad = W.cycle; const S = V && V.ai && V.svc && V.svc.job === o.id ? V.svc : null; if (!S) return;
  S.call = jobCall(o, o.to); S.phase = 'out'; S.t0 = W.cycle; S.moved = false; S.near = 0; S.held = 0; S.avoid = null; V.ai.yieldT = 0; V.ai.stopT = 0; V.ai.trip = null; }
function jobOff(W, o, V) {   // the car past the players' ring, unseen: gone; the order goes on by the clock (the rest of its way, its stops)
  const d = o.st === 'taken' ? Math.hypot(V.st.x - o.from.x, V.st.y - o.from.y) + Math.hypot(o.to.x - o.from.x, o.to.y - o.from.y) : Math.hypot(V.st.x - o.to.x, V.st.y - o.to.y);
  o.off = W.cycle + Math.ceil(d / JOBS.offV) + JOBS.load * (o.st === 'taken' ? 2 : 1); V.svcHome = true; V.job = null; }
function jobNpc(W, o) {   // a town driver's order, every step
  if (o.off != null) { if (W.cycle - o.tTake > o.lim) jobEnd(W, o, 'failed', 'czas'); else if (W.cycle >= o.off) { o.st = 'transit'; jobDone(W, o); } return; }
  const V = jobVeh(W, o); if (!V) { jobEnd(W, o, 'abandoned', 'zgubiony'); return; }   // (gone: traffic took it off, out of sight)
  if (V.state === 'wreck') { jobEnd(W, o, 'failed', 'wrak'); return; }
  if (!V.ai || W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V))) { jobEnd(W, o, 'abandoned', 'kierowca'); return; }   // pulled out, stolen
  if (V.dmg - o.dmg > JOBS.knock) { o.dmg = V.dmg; if (o.st === 'transit') { jobEnd(W, o, 'failed', jobDef(o).pax ? 'strach' : 'karton'); return; } } o.dmg = V.dmg;
  if (W.cycle - o.tTake > o.lim) { jobEnd(W, o, 'failed', 'czas'); return; }
  const S = V.svc; if (!S || S.job !== o.id) { jobEnd(W, o, 'abandoned', 'kierowca'); return; }
  if (S.phase === 'work') jobLeg(W, o, V);
  else if (NEAR.of(W, V.st.x, V.st.y).d > CITYTRAF.ring && NEAR.out(W, V.st.x, V.st.y)) jobOff(W, o, V);
  else if (S.phase === 'out' && W.cycle - S.t0 > JOBS.give && NEAR.out(W, V.st.x, V.st.y)) { V.svcHome = true; jobEnd(W, o, 'abandoned', 'utknął'); } }
function jobMine(W, o) {   // a player's order, every step: out of the car or another car — abandoned; the box, the time, the kerbs
  const P = playerById(W, o.by), V = jobVeh(W, o); if (!P || P.id !== o.by || P.dead || P.busted) { jobEnd(W, o, 'abandoned', 'gracz'); return; }
  if ((!V || P.foot || P.car !== V) && !(V && P.foot && jobDef(o).pieszo)) { jobEnd(W, o, 'abandoned', 'wysiadł'); return; }   // (zpolicja, D1278: a row
  // with pieszo goes on with you on foot by its vehicle — the car chase's arrest, zawody_poscig.js)
  if (V.state === 'wreck') { jobEnd(W, o, 'failed', 'wrak'); return; } if (jobDef(o).pax) { taxiMine(W, o, P, V); return; }   // (taxi.js: a fare)
  if (jobDef(o).zrodlo) { zawMine(W, o, P, V); return; }   // (M3, zawody.js: a service's job — its stages)
  if (V.dmg - o.dmg > JOBS.knock) { o.dmg = V.dmg; if (o.st === 'transit') { jobEnd(W, o, 'failed', 'karton'); return; } } o.dmg = V.dmg;
  if (W.cycle - o.tTake > o.lim) { jobEnd(W, o, 'failed', 'czas'); return; }
  const L = o.st === 'taken' ? o.from : o.to, at = Math.hypot(V.st.x - L.x, V.st.y - L.y) < JOBS.reach && Math.abs(V.st.v) < JOBS.stopV;
  o.hold = at ? o.hold + 1 : 0; if (o.hold < JOBS.hold) return; o.hold = 0;
  if (o.st === 'transit') { jobDone(W, o); return; }
  o.st = 'transit'; o.tLoad = W.cycle; event(W, 'pick', `${jobDef(o).txt.got || 'pizza odebrana — dowieź ją'}: ${o.to.name}`, P.id); }   // (zpamiec: the uncle's parcel)
const jobRole = (V) => (V && V.t && V.state !== 'wreck' && JOBDEFS.find((d) => (V.t[d.flag] || (d.pax && V.cab)) && (!d.gate || d.gate()))) || null;   // the role a vehicle gives (a cab: taxi.js)
function jobKey(W, P) {   // K: quit the order you have; in a pizza car (Z238 taxi: in a taxi) take the nearest offered one of its role
  const J = jobState(W), mine = J.list.find((o) => o.by === P.id && (o.st === 'taken' || o.st === 'transit'));
  if (mine) { jobEnd(W, mine, 'abandoned', 'rezygnacja'); return; }
  const tel = J.list.find((o) => o.tel && o.dla === P.id && o.st === 'offered');   // Z417 (zpamiec, D1395): the uncle's offer by phone first — any car (telefon.js)
  if (tel) { if (P.foot || !P.car || P.car.state === 'wreck') { event(W, 'door', 'Wsiądź do auta i wciśnij K — paczka od wujka czeka', P.id); return; }
    Object.assign(tel, { st: 'taken', by: P.id, tTake: W.cycle, dmg: P.car.dmg || 0, hold: 0 }); P.car.job = tel.id;
    event(W, 'pick', `zlecenie od wujka: odbierz paczkę — ${tel.from.name}, ${tel.pay} zł, ${Math.round(tel.lim / CPS)} s`, P.id); return; }
  const V = !P.foot && P.car, r = jobRole(V);
  if (!r) { const on = JOBDEFS.filter((d) => (!d.gate || d.gate()) && !d.tel).map((d) => d.gdzie || (VT[d.veh].pizza ? 'aucie dostawy pizzy' : 'taksówce'));   // (M3: the row's word)
    const say = on.length > 2 ? `${on.slice(0, -1).join(', ')} albo w ${on[on.length - 1]}` : on.join(' albo w ');   // (M3: six roles — a list)
    event(W, 'door', `K — zlecenie przyjmiesz w ${say}`, P.id); return; }
  if (r.zrodlo) { zawKey(W, P, V, r); return; }   // M3 (zawody.js): a service vehicle — the town's call of its kind
  const free = J.list.filter((o) => o.st === 'offered' && o.def === r.id)
    .map((o) => [Math.hypot(o.from.x - V.st.x, o.from.y - V.st.y), o]).sort((a, b) => a[0] - b[0] || a[1].id - b[1].id);
  if (!free.length) { event(W, 'door', 'brak zleceń — spróbuj za chwilę', P.id); return; }
  const o = free[0][1]; Object.assign(o, { st: 'taken', by: P.id, tTake: W.cycle, dmg: V.dmg || 0, hold: 0 }); V.job = o.id;
  event(W, 'pick', r.pax ? `kurs ${o.id}: klient czeka — ${o.from.name}, cel: ${o.to.name}, ${Math.round(o.lim / CPS)} s`
    : `zlecenie ${o.id}: odbierz pizzę — ${o.from.name}, ${o.pay} zł, ${Math.round(o.lim / CPS)} s`, P.id); }
function jobPresses(W, cmds) {   // sim.js F1, after the doors: the job key as a counter in a player's control (a press = it changed)
  for (const P of W.players) { const k = cmds[P.id] && cmds[P.id].job; if (k == null) continue;
    if (P.jobSeen == null) P.jobSeen = k; else if (k !== P.jobSeen) { P.jobSeen = k; jobKey(W, P); } } }
function stepJobs(W) {   // sim.js tick, the town (F6, before the services: a driver's stop is the order's): plan, dispatch, every order, the boxes
  planJobs(W); const J = jobState(W), c = W.cycle, tried = {};   // (one dispatch a step for each role — D194: the taxi's fares never hold the pizza's up)
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; if (V.svc && V.svc.job && !V.ai) V.svc = null; }   // (a stolen pizza car is the thief's, no leg of a service on it)
  for (let j$0 = 0, A$0 = J.list; j$0 < A$0.length; j$0++) { const o = A$0[j$0]; if (o.st === 'taken' || o.st === 'transit') { if (o.by === 'npc') jobNpc(W, o); else jobMine(W, o); continue; }
    if (o.st !== 'offered') continue; const d = jobDef(o); if (c - o.t0 > d.wait) { jobEnd(W, o, 'failed', 'nikt'); continue; }
    if (o.forced || tried[o.def] || c < o.tryT || !W.players.length || NEAR.of(W, o.from.x, o.from.y).d > JOBS.near) continue;
    if (W.veh.filter((V) => V.job && V.svc && V.svc.job && V.id === d.veh).length >= JOBS.npc || (d.npcOK && !d.npcOK(W, o))) continue;   // (the town's drivers
    // of this role at once)
    tried[o.def] = true; o.tryT = c + JOBS.retry; const V = jobUnit(W, o); if (!V) continue;
    W.veh.push(V); Object.assign(o, { st: 'taken', by: 'npc', tTake: c, dmg: 0, hold: 0 }); }
  vehRemove(W, W.veh.filter((V) => V.svcHome && V.svc && V.svc.job), 'home');   // (a lost town driver off the map)
  for (let j$0 = 0, A$0 = W.props || []; j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    if (q.job && !q.gone && ((c - q.jobT > JOBS.boxT && NEAR.out(W, q.x, q.y)) || c - q.jobT > JOBS.boxMax)) q.gone = true; }
  const fin = J.list.filter((o) => o.st === 'done' || o.st === 'failed');   // the list keeps every open order and the last JOBS.keep ended ones (D194: by the ended
  // ones, not by place — with the taxi's 16 fares waiting, the place dropped a delivery the step it ended; nothing in the step reads an ended order)
  if (fin.length > JOBS.keep) { const drop = new Set(fin.slice(0, fin.length - JOBS.keep)); J.list = J.list.filter((o) => !drop.has(o)); }
  stepTaxi(W); }   // Z238 taxi: the fares' people, the ranks (taxi.js; nothing with TAXI off)
function jobHint(W, P) {   // the bar's text for player P (view_jobs.js; the guest's copy too): his order, or the offer in a pizza car — null: nothing
  if (!JOBS.on || !MAPCAP.jobs || !P) return null; const o = W.jobs && W.jobs.list.find((q) => q.by === P.id && (q.st === 'taken' || q.st === 'transit'));
  if (o) { const d = jobDef(o), left = Math.max(0, Math.ceil((o.tTake + o.lim - W.cycle) / CPS)), L = o.st === 'taken' ? o.from : o.to; if (d.pax) return taxiHint(W, o);
    if (d.zrodlo) return zawHint(W, o);   // (M3, zawody.js)
    return `${o.st === 'taken' ? d.txt.take : d.txt.go} — ${L.name} · ${left} s · ${o.pay} zł · K: rezygnacja`; }
  const t = W.jobs && W.jobs.list.find((q) => q.tel && q.dla === P.id && q.st === 'offered');   // Z417 (zpamiec): the uncle's offer waiting
  if (t) return `SMS od wujka: paczka ${t.from.name} → ${t.to.name}, ${t.pay} zł — ${P.foot ? 'wsiądź do auta i ' : ''}K: przyjmij`;
  const g = typeof JOBPO !== 'undefined' ? jobPoHint(W, P) : null; if (g) return g;   // Z293 (jobs_po.js): racing the rival who took his order over
  const r = !P.foot ? jobRole(P.car) : null; return r ? r.txt.offer : null; }
function forceJob(W, from, to, seed = 1) {   // the dev scenes and tests: an offered order from point `from` to point `to` ([x, y]) now, for the player
  const o = jobMake(W, 0, seed | 0, W.cycle, { from, to }); if (o) { o.forced = true; jobState(W).list.push(o); } return o; }   // (the player's: no town
  // driver takes it until it is abandoned once)
function jobFrame(W, P, near) {   // town.mjs: a guest's own order and the boxes lying in his view — [id, state, pickup x, y, name, drop x, y, name, taken, limit, pay]
  const o = W.jobs ? W.jobs.list.find((q) => q.by === P.id && (q.st === 'taken' || q.st === 'transit')) || W.jobs.list.find((q) => q.tel && q.dla === P.id && q.st === 'offered')
    : null;   // (Z417: his phone offer, waiting)
  const box = (typeof NETF === 'object' ? NETF.memo(W, 'jb', (W.props || []).length, () => (W.props || []).filter((q) => q.job && !q.gone))   // v283perfA: the boxes once a step
    : (W.props || []).filter((q) => q.job && !q.gone)).filter((q) => near(q.x, q.y)).flatMap((q) => [Math.round(q.x * 1000) / 1000, Math.round(q.y * 1000) / 1000]);
  const fare = o && jobDef(o).pax ? [JOBDEFS.indexOf(jobDef(o)), o.meter || 0, o.scared ? 1 : 0] : o && jobDef(o).zrodlo ? [JOBDEFS.indexOf(jobDef(o)), o.etap || 0, 0]
    : o && o.tel ? [JOBDEFS.indexOf(jobDef(o)), 0, 0] : [];
  // (Z238 taxi: the role, the host's meter, the fright; M3: the role and its stage)
  return !o && !box.length ? null : [o ? [o.id, JOBST.indexOf(o.st), o.from.x, o.from.y, o.from.name, o.to.x, o.to.y, o.to.name, o.tTake, o.lim, o.pay, ...fare] : 0, box]; }
function jobApply(W, jb, me) {   // replicate.mjs: the guest's copy — his order as the host has it, the boxes where the host has them (never stepped)
  const r = jb && jb[0]; W.jobs = { list: r ? [{ id: r[0], def: (JOBDEFS[r[11] || 0] || JOBDEFS[0]).id, meter: r[12] || 0, etap: r[12] || 0, scared: r[13] || 0,
    st: JOBST[r[1]], from: { x: r[2], y: r[3], name: r[4] }, to: { x: r[5], y: r[6], name: r[7] },
    tTake: r[8], lim: r[9], pay: r[10], by: r[1] ? me : null, ...((JOBDEFS[r[11] || 0] || {}).tel ? { tel: true, dla: me } : {}) }] : [], next: 0, ends: [], paid: 0, guest: true };
  const bx = []; for (let i = 0; jb && i + 1 < jb[1].length; i += 2) bx.push({ ...PROP.pbox, kind: 'pbox', x: jb[1][i], y: jb[1][i + 1], vx: 0, vy: 0, h: 0, w: 0, down: false, t: 0, netJob: 1 });
  W.props = (W.props || []).filter((q) => !q.netJob).concat(bx); }
