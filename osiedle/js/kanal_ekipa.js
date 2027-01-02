// @furki rank=1349 core
// @furki export=SEWVAN,SEWVANP,kvLead,kvWant,kvKit,kvJobStep,kvObst,kvStats,kvForce,kvParkAt
// @furki switch=SEWVAN url=sewvan default=off z=Z239 d=D2980,D2981,D3076 v=v285 — SEWVAN=0: a manhole's crew and its cones pop up out of sight by it, no van,
// @furki switch=SEWVAN — the lane open (sewer.js sewKit, as v284)
// @furki switch=SEWVANP url=sewvanp default=on z=Z239 d=D2987 v=v285 — SEWVANP=0: a manhole of the calendar opens SEWER.openT (4 s) after its
// @furki switch=SEWVANP — crew starts and a van comes only while its manhole is out of your sight (the van's arrival rarely seen, as D2980)
// furki — Z239 (6.12, PR #5 §2; #8 §3, 19.12: „Ekipa dojeżdża, zabezpiecza miejsce, otwiera właz i kończy pracę.”; the criterion of the row: „furgonetka
// ekipy podjeżdża, staje przy włazie, stawia pachołki (pas zamknięty, ruch objeżdża), otwiera właz, pracuje i odjeżdża”; branch v285e, D2980–D2981, OWN,
// to his veto). The crews of the sewers' calendar (sewer.js stepSewer, W.sewer.jobs) came on foot out of nowhere: their two men and four cones were
// born by the manhole out of everyone's sight. Now (SEWVAN on) a crew comes by its van, through the mechanism the railway crew uses (railfix.js:
// a call of the town's services, services.js addCall kind 'kanal', its van cement.js VT.CREW, services_town.js townUnit's spot and route):
// - a job a player comes near BEFORE it opens: the van is born on a lane out of everyone's sight and drives to the kerb by the manhole (the call's
//   lane, services.js svcAtSpot); there it puts three cones in a taper behind itself and one before it in its lane, four round the manhole on the
//   pavement, and its two men get out of its kerb-side door and walk to the manhole — only then the manhole opens (j.van.hold: the open set waits,
//   at most SEWVAN.late steps past its planned time; never for the guarantee's crew, sewer.js sewGuard). A job already open when a player comes
//   near: its van stands there already (born parked at its stop, out of sight with the rest, as the cones and the men were before).
// - its lane is shut while it stands: in the register (closures.js closeAdd — its box: no car is born in it; no edge shut, so the routes keep the
//   street and a police car still gets to a manhole it watches, kvParkAt) and on the carriageway — the van's body and the lane's cones are obstacles in the lane (omijanie.js omijCiala → kvObst: the traffic goes round them on
//   the other lane when it is free, else it waits; pas_blok.js pasSkip: never a queue's leader, V.awaria's mark).
// - the manhole shut by its calendar (tClose): the men walk back into the van, the cones go, the lane opens, the van drives off as traffic (gone
//   out of sight — services_town.js). A crewman killed (crews.js crewLoss): the job is given up (the manhole shuts, as before), the van leaves.
// - far from every player again (sewer.js's rule: past `far` b, all of it unseen) the whole kit goes, the van too; nobody sees it go.
// v285e (D2987, SEWVANP) — THE ARRIVAL SEEN MORE OFTEN: (a) the calendar plans its van SEWVANP.lead (20–40 s; h32 of the seed, the manhole
// and the job's step — never a player, the calendar stays the seed's and the clock's) before its manhole opens: the job's times all move on by
// that (its open time as long as before); (b) a player on the street within SEWER.near b of manholes still to open: the nearest of them (then
// its id) gets its van now even while its manhole is in his view (nothing is born there — the van comes from out of sight; kvWant), the next one
// when that van is there — the others by the old rule (out of everyone's sight). Host-authoritative, no draw: every page the same.
// Nothing here draws a number but the crew's colours (newPed); host-authoritative (a guest sees the van, the men and the cones as any).
// SEWVAN off (build_core.sh SEWVAN=0, ?sewvan=0): as v284 — no field written.
// v283 (D3076): SEWVAN off by default — the van at work stands in its lane for minutes (V.ai.stopT), red in 10 of the town's traffic checks
// (city_traffic ×3, traffic ×2, zfix244_svc_work, z274_rules, z300, z5_ukosy, zlimo) of v283's full regression; ?sewvan=1 turns it on
const SEWVANSCENA = typeof location !== 'undefined' && /[?&]scena=kanal-(ekipa|przyjazd)(&|$)/.test(location.search || '');   // v283 (D3115): its scenes
// (scenes_v285e.js) — the van on for them, as REZSCENA (D2778); off by default since D3076
const SEWVAN = { on: SVC2.on && SEWER.on && CITYSW('sewvan', typeof FURKI_SEWVAN !== 'undefined' ? FURKI_SEWVAN : SEWVANSCENA), late: 360, give: 900, retry: 25,
  walk: 520, back: 420, reach: 0.45, door: 0.4, free: 1.5, watch: 1.25, stop: 3 };   // late: the most steps a manhole waits for its van past its planned opening
if (SEWVAN.on) { SVC2.veh.kanal = 'CREW'; SVC.work.kanal = 99999; TOWNBASE.kanal = { kind: 'kanal', town: true, name: '' }; }   // (its van: cement.js VT.CREW;
// the job's length is the crew's — kvJobStep ends it)
const SEWVANP = { on: SEWVAN.on && CITYSW('sewvanp', typeof FURKI_SEWVANP !== 'undefined' ? FURKI_SEWVANP : true), lead: [460, 920] };   // (lead: steps, 20–40 s)
Object.assign(RND, { SEWVAN: 2987 });   // (rnd.js: each purpose its own stream — here only hashed, never drawn)
function kvLead(W, j) {   // sewer.js sewPlan: a calendar's job planned with its van's lead — every time of it on by lead − openT (the guarantee's own: never)
  if (!SEWVANP.on || j.sos) return j; const [a, b] = SEWVANP.lead, x = a + h32(RND.SEWVAN, W.seed | 0, j.mh, j.c0) % (b - a + 1) - SEWER.openT;
  j.tOpen += x; j.tClose += x; j.end += x; j.pend += x; return j; }
function kvWant(W, j, surf) {   // sewer.js sewJobStep: a job still to open that is, for a person on the street within SEWER.near b, the nearest such one (then its id; a van
  // still on its way to a nearer one: not yet)
  if (!SEWVANP.on || j.sos || j.quit || j.mat || W.cycle >= j.tOpen) return false; const J = W.sewer.jobs;
  const pre = (q) => q.kind === 'kanal' && !q.done && !q.sos && !q.quit && W.cycle < q.tOpen && (!q.mat || (!!q.van && q.van.k === 'jedzie'));   // (one on its way: one at a time)
  for (const P of surf) { if (P.bot) continue; const p = posOf(W, P), d = Math.hypot(p.x - j.x, p.y - j.y); if (d >= SEWER.near) continue;
    if (!J.some((q) => q !== j && pre(q) && (Math.hypot(p.x - q.x, p.y - q.y) < d || (Math.hypot(p.x - q.x, p.y - q.y) === d && q.id < j.id)))) return true; }
  return false; }
const KVN = { kits: 0, drive: 0, park: 0, arrive: 0, leave: 0, quit: 0, fall: 0 };   // (the tests: how the kits went)
const kvStats = () => ({ ...KVN });
const kvFwd = (V) => { const a = V.st.heading * D2R; return [Math.sin(a), Math.cos(a)]; };
const kvLive = (W, j) => j.crew.filter((p) => W.peds.includes(p) && p.mode === 'crewman');
function kvSpots(V) {   // the lane's cones: a taper behind the van (from its kerb side to the lane's middle) and one before it — [x, y]
  const f = kvFwd(V), r = [f[1], -f[0]], hl = V.t.L / 2, at = (a, l) => [V.st.x + f[0] * a + r[0] * l, V.st.y + f[1] * a + r[1] * l];
  return [at(-hl - 1.6, 0.18), at(-hl - 1.0, 0), at(-hl - 0.45, -0.18), at(hl + 0.4, -0.12)]; }
function kvManCones(j) {   // the four cones round the manhole on the pavement (sewer.js sewKit's places)
  const G = sewNet(), M = G.mh[j.mh], n = G.nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L = Math.hypot(ox, oy) || 1, ac = [ox / L, oy / L], al = [ac[1], -ac[0]];
  return [-1, 1].flatMap((sa) => [-0.25, 0.25].map((so) => [M.x + al[0] * sa * 0.6 + ac[0] * so, M.y + al[1] * sa * 0.6 + ac[1] * so])); }
function kvKit(W, j, force) {   // sewer.js sewJobStep, a crew to be born round a player: → true when its van takes it over (false: the old kit, sewKit)
  if (!SEWVAN.on || !W.calls || !VT.CREW || j.quit || j.kvNo) return false; const pre = W.cycle < j.tOpen && !j.sos;   // (kvNo: its van gave up once — the old kit)
  if (!W.players.some((P) => !P.bot && !sewIn(P) && Math.hypot(posOf(W, P).x - j.x, posOf(W, P).y - j.y) < SEWER.near)) return false;   // (round a bot only:
  // the old kit — the van is for a person to see; a bot's drive never moves the town's police by a van — z285's never-omniscient runs)
  { const e = kvStop(W, j); if (!e || Math.hypot(e.ax - j.x, e.ay - j.y) > SEWVAN.stop) return false; }   // D2987: its stop by the manhole (a junction's can be
  // 6 b off — its men walked past the job's end back to it): else the old kit
  if (!pre && !kvParkOK(W, j)) return false;   // (no room at its stop now: the old kit)
  if (!pre && !force) { const e = kvStop(W, j), h = DIRS[e.dir][2], P0 = { st: { x: e.ax, y: e.ay, heading: h }, t: VT.CREW }, mc = kvManCones(j);   // (all of it out of sight
    // before anything is made: a kit in view is not tried — nothing born, nothing drawn)
    if (![[e.ax, e.ay], ...kvSpots(P0), ...mc, ...[0, 3].map((k) => [(mc[k][0] + j.x) / 2, (mc[k][1] + j.y) / 2])].every(([x, y]) => sewUnseen(W, x, y))) return true; }
  const c = addCall(W, 'kanal', j.x, j.y, j); if (!c) return false; c.job = 'kanal';   // (c.job: services_town.js leaves its van to us)
  c.edges = c.edges.filter((e) => Math.hypot(e.ax - j.x, e.ay - j.y) <= SEWVAN.stop); c.edge = c.edges[0];   // D2987: only a lane by the manhole (the shortest drive
  // took the far one, 4.6 b off: its men walked past the job's end)
  j.van = { k: 'jedzie', call: c, V: null, c0: W.cycle, hold: pre, lane: [], Z: null, t: 0 }; j.mat = true; KVN.kits++;
  if (pre) { KVN.drive++; kvSpawn(W, j); return true; }
  const V = kvPark(W, j, c); kvArrive(W, j, V, true); KVN.park++;
  return true; }
function kvStop(W, j) { const c = { x: j.x, y: j.y }, E = cityCallEdge(c.x, c.y, 'kanal'); return E ? E[0] : null; }
function kvParkOK(W, j) { const e = kvStop(W, j); return !!e && pasFree(W, e.ax, e.ay, SEWVAN.free, null) && !closedAt(W, e.ax, e.ay, 0.5); }
function kvPark(W, j, c) {   // the van at its stop already (a job open before anyone came near): standing in its lane, at work
  const e = c.edges[0], h = DIRS[e.dir][2]; c.edge = e;
  const V = { id: 'CREW', t: VT.CREW, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: e.ax, y: e.ay, w: 0 }, dmg: 0, state: 'ok',
    ai: { lane: 0, d: e.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: SVC.cruise, yieldT: 99999 },
    svc: { call: c, base: TOWNBASE.kanal, phase: 'work', t0: W.cycle, workT: SVC.work.kanal, ev: true } };
  W.veh.push(V); c.unit = V; j.van.V = V; return V; }
function kvSpawn(W, j) {   // its van born out of sight on a lane and sent to the manhole's kerb (services_town.js townUnit), tried every `retry` steps
  const K = j.van, c = K.call; if (W.cycle < (K.tryT || 0)) return; K.tryT = W.cycle + SEWVAN.retry;
  const V = townUnit(W, c); if (!V) return; V.svc.ev = true; W.veh.push(V); c.unit = V; K.V = V;
  eventNear(W, 'door', `jedzie ekipa kanalizacyjna — ${j.name || 'studzienka'}`, j.x, j.y, FEEDLOK.near.svc); }
function kvArrive(W, j, V, quiet) {   // at its stop: the cones, its lane shut, the men out of its kerb-side door to the manhole
  const K = j.van, f = kvFwd(V), hl = V.t.L / 2, door = doorOfBus(V); K.k = 'praca'; K.arr = W.cycle; V.st.v = 0; V.ai.yieldT = 99999;
  K.lane = kvSpots(V).map(([x, y]) => addProp(W, 'cone', x, y));
  j.cones = [...K.lane, ...kvManCones(j).map(([x, y]) => addProp(W, 'cone', ...freeSpot(x, y, PROP.cone.r)))];
  j.crew = [-0.15, 0.15].map((u) => { const [x, y] = pushOutCircle(door[0] + f[0] * u, door[1] + f[1] * u, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
    p.job = j; p.road = true; p.crew = 'crewman'; p.rfix = true; p.car = V; return p; });   // (rfix: never culled far from the players — sim.js cityPeds;
  // v283 D3072 p.car: out of this van, as the ambulance's medics — crews.js D353: born at its door in sight is no pop-in, z162)
  if (quiet) for (const [k, p] of j.crew.entries()) { const [x, y] = kvManCones(j)[k * 3]; Object.assign(p, { x: (x + j.x) / 2, y: (y + j.y) / 2 }); K.hold = false; }
  const x0 = V.st.x - f[0] * (hl + 2), y0 = V.st.y - f[1] * (hl + 2), x1 = V.st.x + f[0] * (hl + 0.8), y1 = V.st.y + f[1] * (hl + 0.8);
  K.Z = closeAdd(W, 'kanal' + j.id, [], [Math.min(x0, x1) - 0.5, Math.min(y0, y1) - 0.5, Math.max(x0, x1) + 0.5, Math.max(y0, y1) + 0.5], 'kanał', W.cycle, W.cycle + 1e9);   // (its box: no car
  // born in it; no edge shut — the routes keep the street, the cars go round it: a police car can still get to the manhole it watches)
  V.awaria = { done: false, kv: true };   // (pas_blok.js pasSkip: round it, never behind it)
  if (!quiet) { KVN.arrive++; eventNear(W, 'door', `ekipa kanalizacyjna na miejscu — pachołki na pasie, otwierają właz: ${j.name || 'studzienka'}`, j.x, j.y, FEEDLOK.near.svc); } }
const kvSpotsOf = (j) => { const K = j.van, V = K && K.V; return [[j.x, j.y], ...(V ? [[V.st.x, V.st.y]] : []), ...j.cones.filter((q) => !q.gone).map((q) => [q.x, q.y]),
  ...kvLive({ peds: j.crew }, j).map((p) => [p.x, p.y])]; };
function kvOff(W, j, now) {   // the whole kit gone (unseen): men, cones, the lane open, the van off the map — the job as before it was born round anyone
  const K = j.van; if (!K) return; for (const q of j.cones) q.gone = true; for (const p of j.crew) { if (W.peds.includes(p) && p.mode === 'crewman') request(W, p, 'gone'); p.crew = null; }
  if (K.Z) K.Z.t1 = W.cycle; const V = K.V; if (V) { V.awaria = null; if (W.veh.includes(V) && V.svc && V.ai) {
    if (sewUnseen(W, V.st.x, V.st.y)) vehRemove(W, V, 'home');   // v283 (D3073): off the map only unseen — in someone's sight (never came in time,
    // z162: gone by the player's door) it drives off as traffic, gone once out of sight (services_town.js 'back', as jobs.js and konwoj.js)
    else { V.svc.phase = 'back'; V.svc.call.done = true; V.ai.yieldT = 0; V.ai.stopT = 0; V.ai.trip = null; } } }
  K.call.done = true; K.call.unit = null; j.cones = []; j.crew = []; j.mat = false; j.van = null; if (!now) KVN.fall++; }
function kvLeave(W, j, why) {   // the job over or given up: the cones off, the lane open, the van drives off as traffic (services.js svcRun: 'back')
  const K = j.van, V = K.V; for (const q of j.cones) q.gone = true; j.cones = []; K.lane = []; if (K.Z) K.Z.t1 = W.cycle; K.k = 'odjazd'; K.hold = false;
  if (V && W.veh.includes(V)) { V.awaria = null; if (V.svc && V.ai) { V.svc.workT = 1; V.ai.yieldT = 0; } } KVN.leave++; if (why === 'quit') KVN.quit++;
  eventNear(W, 'door', why === 'quit' ? 'ekipa kanalizacyjna uciekła — furgonetka odjeżdża, właz zamknięty' : `ekipa kanalizacyjna skończyła — zamknęli właz i odjeżdżają: ${j.name || ''}`,
    j.x, j.y, FEEDLOK.near.svc); }
function kvJobStep(W, j, c, surf) {   // sewer.js sewJobStep, a crew that has its van: the drive, the work, the men back in, the drive off
  const K = j.van, V = K.V, here = !!V && W.veh.includes(V) && !!V.ai && !!V.svc && !W.players.some((Q) => Q.car === V), live = kvLive(W, j);
  const near = (r) => surf.some((P) => { const q = posOf(W, P); return Math.hypot(q.x - j.x, q.y - j.y) < r; }), unseen = () => kvSpotsOf(j).every(([x, y]) => sewUnseen(W, x, y));
  if (K.k !== 'odjazd' && !near(SEWER.far) && unseen()) { kvOff(W, j, false); return; }   // (far from everyone: nobody sees it go)
  if (K.k === 'jedzie') {
    if (K.hold && c >= j.tOpen + SEWVAN.late) K.hold = false;   // D2987: late on its way too — the manhole opens by the calendar (as at work)
    if (j.quit || c >= j.tClose || c - K.c0 > SEWVAN.give) { kvOff(W, j, false); j.kvNo = true; return; }   // (never came: the job as before)
    if (!V || !W.veh.includes(V)) { K.V = null; kvSpawn(W, j); return; }
    if (!here) { kvOff(W, j, false); return; }   // (taken by a player on its way: the job as before, the van his)
    if (V.svc.phase === 'work') kvArrive(W, j, V, false); return; }
  if (K.k === 'praca') {
    if (!here) { for (const p of live) { p.crew = null; request(W, p, 'gone'); } kvLeave(W, j, 'quit'); return; }   // (his van taken: the men walk off)
    V.svc.workT = Math.max(V.svc.workT, 2); K.t++;
    if (K.hold && (live.some((p) => Math.hypot(p.x - j.x, p.y - j.y) < SEWVAN.reach) || c >= j.tOpen + SEWVAN.late)) K.hold = false;   // (at the manhole: it opens)
    if (j.quit || !live.length) { for (const p of live) { p.crew = null; request(W, p, 'gone'); } kvLeave(W, j, 'quit'); return; }
    if (c >= j.tClose || c >= j.end) { K.k = 'pakuje'; K.t = 0; } return; }
  if (K.k === 'pakuje') { K.t++; if (here) V.svc.workT = Math.max(V.svc.workT, 2); const door = here ? doorOfBus(V) : [j.x, j.y];
    for (const p of live) { p.job = { x: door[0], y: door[1], kv: j }; if (Math.hypot(p.x - door[0], p.y - door[1]) < SEWVAN.door || (here && kvBy(V, p)) || K.t > SEWVAN.back || !here) { p.crew = null; request(W, p, 'gone'); } }
    if (!kvLive(W, j).length) kvLeave(W, j, 'end'); return; }
  if (K.k === 'odjazd' && c >= j.end) { K.call.done = true; j.crew = []; j.cones = []; j.mat = false; j.done = true; } }
function kvBy(V, p) {   // D2987: a man at the van's body (its box 0.3 b out) — the van between him and its door held him off it till SEWVAN.back (the job overran its end)
  const f = kvFwd(V), dx = p.x - V.st.x, dy = p.y - V.st.y, a = dx * f[0] + dy * f[1], b = dx * f[1] - dy * f[0]; return Math.abs(a) < V.t.L / 2 + 0.3 && Math.abs(b) < V.t.W / 2 + 0.3; }
function kvObst(W, L) {   // omijanie.js omijCiala: a crew's van at work and its lane's cones lie in the lane — [x, y, r, alive] (never driven over)
  const S = W.sewer; if (!S || !S.jobs) return;
  for (const j of S.jobs) { const K = j.van; if (!K || K.k === 'jedzie' || K.k === 'odjazd' || !K.V || !W.veh.includes(K.V)) continue; const V = K.V, f = kvFwd(V), s = V.t.L / 2 - PASZAMK.carR * 0.8;
    for (const a of [-s, 0, s]) L.push([V.st.x + f[0] * a, V.st.y + f[1] * a, PASZAMK.carR, true]);
    for (const q of K.lane) if (!q.gone) L.push([q.x, q.y, PASZAMK.r * 0.6, true]); } }
function kvForce(W, m, pre, last = 2400) {   // the scenes and tests: a crew by its van at manhole m — pre: before it opens (the van drives in), else parked at work
  const j = forceManhole(W, m, last); if (!j) return null; if (pre) { j.tOpen = W.cycle + SEWER.openT + 400; W.sewer.open = W.sewer.open.filter((q) => q !== m); }
  return kvKit(W, j, true) ? j : null; }
function kvParkAt(W, m) {   // police_sewer.js sewWatchPlan: a police car watching manhole m where a crew's van stands — its spot past the van's front cone
  const j = (W.sewer && W.sewer.jobs || []).find((q) => q.van && q.mh === m && q.van.k === 'praca' && q.van.V && W.veh.includes(q.van.V)); if (!j) return null;
  const V = j.van.V, f = kvFwd(V), a = V.t.L / 2 + SEWVAN.watch; return [V.st.x + f[0] * a, V.st.y + f[1] * a]; }
