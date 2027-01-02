// @furki rank=820 core
// @furki export=evMake,evState,EVDEFS,TOWNEV,EVJEDEN,evQueued,planTownEvents,stepTownEvents,forceEvent,evSpots,townEvFrame,townEvApply,evRoom,evPlaces,evKid,evDef,ROOMCAP
// @furki switch=TOWNEV url=townev default=on z=Z236 d=D157 v=v224 — TOWNEV=0: the town without its calendar of events (no market, no brass band; events_town.js TOWNEV; the town as v223)
// @furki switch=FESTYN url=festyn default=on z=Z236 d=D197 v=v230 — FESTYN=0 / WESELE=0 / BIEG=0 — the calendar without the festival, the wedding's convoy, the run (events_town.js TOWNEV.kinds)
// @furki switch=WESELE url=wesele default=on z=Z236 d=D197 v=v230 — WESELE=0 / BIEG=0 — the calendar without the festival, the wedding's convoy, the run (events_town.js TOWNEV.kinds)
// @furki switch=BIEG url=bieg default=on z=Z236 d=D197 v=v230 — BIEG=0: the calendar without the festival, the wedding's convoy, the run (events_town.js TOWNEV.kinds)
// @furki switch=ROOMCAP url=roomcap default=off d=D201 v=v231 — ROOMCAP=0: a newcomer of the town's budget (an event's people, a taxi fare) takes all the walkers over it out of view at once again
// @furki switch=ROOMCAP — (events_town.js ROOMCAP)
// @furki switch=EVJEDEN url=evjeden default=on z=Z236 d=D2856 v=v282 — EVJEDEN=0: calendar events born round a player stack up as before (a run, a wedding
// @furki switch=EVJEDEN — and a funeral at once by the 8 players of z231_rooms); on: one at a time round each player, the rest wait unborn (events_town.js evQueued)
// furki sandbox — Z236 C1 (6.12, od Michała przez ChatGPT, GitHub PR #4 C: „Miasto ma wyglądać, jakby miało swoje życie niezależne od gracza”;
// OWN, D157): the town's calendar of events. A DEFINITION (EVDEFS: what, where by the map's data — the districts' kinds, its parks and its
// market — how long, the cooldown, how many at once, how many people it takes from the town's budget) is not an INSTANCE (W.cityEvents.list:
// plain data — id, definition, seed, place, start, planned end, state, the reason it ended — so the network frame carries it). The planner
// runs on the host only, in the step: every TOWNEV.every steps a window k, for each definition one draw h32(RND.EVENT, W.seed, k, i) — no
// player, no W.R, nothing a player does moves it; the cooldown and the limits read the planned times only, so the calendar of a seed is the
// same whoever plays it and wherever (a disrupted event ends early, the next one still waits for the planned end). An event happens anywhere
// in the town; its people and stalls exist only while a player is within `near` b of it (materialised), born when every one of their spots is
// out of everyone's view (traffic_spawn.js outOfSight) and gone again past `far` b, out of view — the event goes on meanwhile (a march moves
// on by the clock: no time skipped, no new instance on the way back). Its people come out of the town's pedestrian budget (CITYPEDS):
// ordinary walkers out of view make room. Two kinds: KIERMASZ (stands) — three crates of melons on a park's or the market's ground, two
// sellers behind them, three buyers going from crate to crate; ORKIESTRA (moves) — a brass band of seven marching on the pavements
// (pavenet.js pavePath) from a park or the market to a block 25–80 b away, playing (the busker's notes, busker.js). The people are
// 'crewman' at their work (cement.js stepCrewPed → stepEvPed): a fright sends them off and back as any crew (crews.js CREWHURT). Disrupted —
// a crate smashed, one of them killed — the event ends at once with its reason ('rozbity', 'ranny') and its people run; at its time it
// ends with 'czas': buyers and the band walk off as passers-by, the stalls go when nobody sees them, then the sellers. Nothing stays behind.
// TOWNEV.on = false (build_core.sh TOWNEV=0, ?townev=0): the town as v223, trace for trace. forceEvent(W, id, seed, at): the dev scenes.
// Z236 C2 (v230, D197, OWN): three more kinds, each its own switch (TOWNEV.kinds; ?festyn=0, ?wesele=0, ?bieg=0; build_core.sh FESTYN=0 …):
// FESTYN (a stage, people) — a stage by a side street, its musicians on it, the audience on the street closed for it (closures.js, the one
// register: the cars keep off it, the events' ways on foot round it), the crowd in the mode `fest` through the arbiter (modes.js request),
// passers-by stopping to listen (events_fest.js); WESELE (cars) — a wedding's convoy of four decorated cars from a house to the church or the
// registry office from the map's data (map_registry.js MAPVENUES), as traffic through the lights, honking, out of the ring's own car budget
// (events_wed.js); BIEG (moves) — a run of eight in tracksuits on the pavements, as the band. A chain: a festival's planned end sends its band
// marching home (gen 1) — TOWNEV.chain caps the generations (an event born of an event born of an event: none). The band's own sound ('brass',
// view_events.js); the radio's lines from these instances (radio_news.js).
const TOWNEV = { on: CITYSW('townev', typeof FURKI_TOWNEV !== 'undefined' ? FURKI_TOWNEV : true), first: 600, every: 450, max: 3, apart: 14,
  near: LIFE.P.wydarzenia.ring[0], far: LIFE.P.wydarzenia.ring[1], keep: 10, pack: 900, hear: 25, note: 45, row: 0.5, chain: 1,
  kinds: { festyn: CITYSW('festyn', typeof FURKI_FESTYN !== 'undefined' ? FURKI_FESTYN : true), wesele: CITYSW('wesele', typeof FURKI_WESELE !== 'undefined' ? FURKI_WESELE : true),
    bieg: CITYSW('bieg', typeof FURKI_BIEG !== 'undefined' ? FURKI_BIEG : true) } };   // (C2: each new kind its own switch; off — never planned)
const EVJEDEN = { on: CITYSW('evjeden', typeof FURKI_EVJEDEN !== 'undefined' ? FURKI_EVJEDEN : true) };
if (!Object.values(TOWNEV.kinds).some(Boolean)) TOWNEV.max = 2;   // (all three off: the calendar of v229, trace for trace)
Object.assign(RND, { EVENT: 30 });   // (rnd.js: each purpose its own stream)
// D (zd, D382): each definition is a place of the frame of places (venue.js VENUE.def) — its rules by name (the kind: VENUE.rule below and in
// events_fest.js, events_wed.js), its places from the board's data (area.from); the numbers the calendar's own, as they were
const EVDEFS = [   // data only: no place of any one map — districts by kind, places from the map's park and market lots
  { id: 'kiermasz', kind: 'stoi', rules: 'stoi', area: { from: 'parki' }, name: 'kiermasz ze straganami', p: 0.5, cool: 900, max: 1, last: [2400, 3600], cost: 5,
    areas: { osiedle: 3, stare: 3, srodmiescie: 2, ogrody: 2, nadmorze: 2, port: 1, zaklady: 1, stocznia: 1 } },
  { id: 'orkiestra', kind: 'idzie', rules: 'idzie', area: { from: 'parki' }, name: 'przemarsz orkiestry dętej', p: 0.4, cool: 1200, max: 1, cost: 7, len: [25, 80],
    v: 0.03, gap: 0.36, n: 7, lead: true,
    cols: ['bandL', 'band'], tune: 'marsz', areas: { stare: 3, srodmiescie: 3, osiedle: 2, nadmorze: 2, ogrody: 1, port: 1 } },
  { id: 'festyn', kind: 'scena', rules: 'scena', area: { from: 'parki' }, name: 'festyn ze sceną', p: 0.35, cool: 1500, max: 1, last: [2400, 3600], cost: 9, fans: 4, kid: 'orkiestra', tune: 'polka',
    areas: { centrum: 4, stare: 3, osiedle: 2, ogrody: 2, srodmiescie: 2, nadmorze: 2, port: 1 } },   // (centrum: the village's church square)
  { id: 'wesele', kind: 'jedzie', rules: 'jedzie', area: { from: 'miejsca' }, name: 'orszak weselny', p: 0.35, cool: 1500, max: 1, cost: 0, cars: 4, len: [15, 95], v: 0.05, stay: 600, leave: 500,
    areas: { osiedle: 3, ogrody: 3, stare: 2, srodmiescie: 1, nadmorze: 1, gospodarstwo: 2 } },   // (the bride's house's district; the church or the registry office)
  { id: 'bieg', kind: 'idzie', rules: 'idzie', area: { from: 'parki' }, name: 'bieg uliczny', p: 0.3, cool: 1500, max: 1, cost: 8, len: [40, 110], v: 0.07, gap: 0.42, n: 8, lead: false,
    cols: ['run1', 'run2'], areas: { ogrody: 3, nadmorze: 3, las: 3, osiedle: 2, srodmiescie: 2, stare: 1 } }].map((d) => VENUE.def(d));
const evDef = (e) => EVDEFS.find((d) => d.id === e.def) || EVDEFS[0];
const evOn = (d) => !TOWNEV.kinds || TOWNEV.kinds[d.id] !== false;
const EVST = ['on', 'end', 'done'], EVCUM = new WeakMap();   // (EVCUM: a march's lengths along its way — scratch, never state)
const evState = (W) => W.cityEvents || (W.cityEvents = { list: [], next: 1, last: {} });
const evArea = (x, y) => (CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1) || null;
let EVPL = null;   // the map's places — its park lots and its market's lot (world_city.js: l.park, l.market), their district's kind — once per map
function evPlaces() { if (EVPL && EVPL.city === CITY.id) return EVPL.list;
  EVPL = { city: CITY.id, list: LOTS.filter((l) => l.park || l.market).map((l) => ({ x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2, kind: l.kind || '' })) }; return EVPL.list; }
function evPick(R, d) {   // a place by its district's weight in the definition (none: null)
  const L = evPlaces().filter((P) => (d.areas[P.kind] || 0) > 0), tot = L.reduce((s, P) => s + d.areas[P.kind], 0); if (!tot) return null;
  let u = R() * tot; for (const P of L) { u -= d.areas[P.kind]; if (u < 0) return P; } return L[L.length - 1]; }
const evHit = (F, x, y, m) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m;
const evFree = (W, x, y, m) => !wetRaw(x, y) && !!inLotAt(x, y) && !fixedNear(x - m, y - m, x + m, y + m).some((F) => evHit(F, x, y, m))
  && !(typeof BREAKABLE !== 'undefined' && BREAKABLE.some((F) => F.broken && evHit(F, x, y, m)))   // (a smashed window or gate still counts: the walls
  // as built — what a player breaks never moves the calendar)
  && !(typeof GATES !== 'undefined' && GATES.on && onDrive(W, x, y));   // (never on a base's driveway, gates.js)
function stallSpots(e) {   // the kiermasz's layout from its row's middle and axis: three crates, two sellers behind, three buyers' spots in front
  const al = e.ax ? [1, 0] : [0, 1], n = [-al[1] * e.sd, al[0] * e.sd], at = (u, v) => [e.x + al[0] * u + n[0] * v, e.y + al[1] * u + n[1] * v];
  return { crates: [-1, 0, 1].map((k) => at(k * TOWNEV.row, 0)), sellers: [-0.5, 0.5].map((k) => at(k * TOWNEV.row, 0.42)),
    buyers: [-1, 0, 1].map((k) => at(k * TOWNEV.row, -0.46)), face: Math.atan2(-n[0], -n[1]) / D2R }; }
function evStall(W, R, P) {   // a clear row round a place: rings of 0.6 b out to 6 b, eight ways each; every crate and person on dry ground in a lot
  const ax = R() < 0.5 ? 1 : 0, sd = R() < 0.5 ? 1 : -1, k0 = Math.floor(R() * 8);
  for (let r = 0; r <= 6; r += 0.6) for (let k = 0; k < (r ? 8 : 1); k++) { const a = (k0 + k) * Math.PI / 4, e = { x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, ax, sd };
    const S = stallSpots(e); if (S.crates.every(([x, y]) => evFree(W, x, y, 0.25)) && [...S.sellers, ...S.buyers].every(([x, y]) => evFree(W, x, y, 0.12))) return e; }
  return null; }
function evRoute(W, R, d, P, c0) {   // a march: from the place to a block's middle 25–80 b away, on the pavements (no ferry, never over the drawbridge;
  // C2: never through a street closed then — closures.js)
  const TL = townLots(); for (let t = 0; t < 16; t++) { const l = TL[Math.floor(R() * TL.length)], bx = (l.x0 + l.x1) / 2, by = (l.y0 + l.y1) / 2, dd = Math.hypot(bx - P.x, by - P.y);
    if (dd < d.len[0] || dd > d.len[1]) continue; const pts = pavePath(P.x, P.y, bx, by, { noFerry: true, raised: true, shut: closeBoxes(W, c0) }); if (!pts || pts.length < 2) continue;
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (L >= d.len[0] && L <= d.len[1] * 1.8) return { pts: pts.flatMap(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]), L }; }
  return null; }
function evMake(W, i, seed, c0, at) {   // an instance of definition i from its seed (at: a place given — the dev scenes), or null: no room for it now
  const d = EVDEFS[i], K = VENUE.rules[d.kind]; let k = 0; const R = () => u01(h32(RND.EVENT, seed, ++k)), P = K.given ? at : at || evPick(R, d); if (!P && !K.given) return null;
  if (P && !at && evState(W).list.some((e) => !e.forced && !e.tape && e.t0 <= c0 && c0 < e.end && Math.hypot(e.x - P.x, e.y - P.y) < TOWNEV.apart)) return null;   // (planned times)
  const e = { id: 0, def: d.id, seed, t0: c0, end: 0, st: 'on', why: null, mat: false, n: 0 };
  if (!K.make(W, R, d, P, e, c0)) return null;   // (the kind's rules: its shape and planned end — below, events_fest.js, events_wed.js)
  const A = (P && evArea(P.x, P.y)) || evArea(e.x, e.y); e.area = A ? A.name : '';   // (C2: the place's district — a run's way may start over the road)
  e.id = evState(W).next++; e.px = P ? P.x : e.x; e.py = P ? P.y : e.y;
  if (e.box) closeAdd(W, 'ev' + e.id, e.edges, e.box, d.name, c0, e.end);   // (C2: the festival's street, closed by the planned times — closures.js)
  return e; }
function planTownEvents(W) {   // the host's planner: a window every TOWNEV.every steps, one draw per definition — the seed and the clock only
  const c = W.cycle; if (W.cityEvents) for (const e of W.cityEvents.list) if (e.end === c && !e.forced && !e.tape && !e.kidT) { e.kidT = c; evKid(W, e); }   // (C2: a chain)
  if (c < TOWNEV.first || (c - TOWNEV.first) % TOWNEV.every) return; const E = evState(W), k = (c - TOWNEV.first) / TOWNEV.every;
  const live = (e) => !e.forced && !e.tape && e.t0 <= c && c < e.end;   // (the planned times; Z281: a command's event — tape.js — outside the limits)
  EVDEFS.forEach((d, i) => { if (!evOn(d) || E.list.filter(live).length >= TOWNEV.max || E.list.filter((e) => live(e) && e.def === d.id).length >= d.max) return;
    if (E.last[d.id] != null && c - E.last[d.id] < d.cool) return; if (u01(h32(RND.EVENT, W.seed | 0, k, i)) >= d.p) return;
    const e = evMake(W, i, h32(RND.EVENT, W.seed | 0, k, i, 1), c); if (!e) return; E.list.push(e); E.last[d.id] = e.end; }); }
function evKid(W, e) {   // C2: an event born of another's planned end (a festival's band marching home) — TOWNEV.chain caps the generations
  const d = evDef(e), i = d.kid ? EVDEFS.findIndex((q) => q.id === d.kid) : -1, E = evState(W), c = W.cycle, g = (e.gen || 0) + 1; if (i < 0 || !evOn(EVDEFS[i])) return null;
  if (g > TOWNEV.chain) { E.capped = (E.capped || 0) + 1; return null; }   // (the cap: counted, never born)
  const live = E.list.filter((q) => !q.forced && !q.tape && q.t0 <= c && c < q.end); if (live.length >= TOWNEV.max || live.filter((q) => q.def === d.kid).length >= EVDEFS[i].max) return null;
  if (E.last[d.kid] != null && c - E.last[d.kid] < EVDEFS[i].cool) return null;   // (its definition's cooldown, as the planner's)
  const q = evMake(W, i, h32(RND.EVENT, e.seed, 77, g), c, { x: e.px, y: e.py, kind: '' }); if (!q) return null; q.gen = g; q.from = e.id; E.list.push(q); E.last[d.kid] = q.end; return q; }
function marchAt(e, s) {   // a point s b along the march's way and its direction (clamped to the way's ends)
  let cum = EVCUM.get(e); const P = e.pts;
  if (!cum) { cum = [0]; for (let i = 2; i < P.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1])); EVCUM.set(e, cum); }
  const L = cum[cum.length - 1], t = Math.max(0, Math.min(L, s)); let j = 1; while (j < cum.length - 1 && cum[j] < t) j++;
  const ax = P[2 * j - 2], ay = P[2 * j - 1], bx = P[2 * j], by = P[2 * j + 1], sl = cum[j] - cum[j - 1] || 1, f = (t - cum[j - 1]) / sl;
  return [ax + (bx - ax) * f, ay + (by - ay) * f, (bx - ax) / sl, (by - ay) / sl]; }
function evSpots(W, e, c = W.cycle) { return VENUE.rules[evDef(e).kind].spots(W, e, c); }   // [x, y, heading, colour] of each of its people now (the band by
// the clock); its things [kind, x, y, h] — by its kind's rules
function evStallSpots(W, e, c) {   // stoi: the sellers behind the crates, the buyers in front
  const S = stallSpots(e), al = e.ax ? [1, 0] : [0, 1];   // (a buyer by his own crate, a step along it now and then)
  const buy = S.buyers.map(([x, y], k) => { const u = u01(h32(RND.EVENT, e.seed, 50 + k, Math.floor((c + k * 61) / 150))) - 0.5; return [x + al[0] * u * 0.3, y + al[1] * u * 0.3,
    S.face + 180, 'ev' + (k + 1)]; });
  return { people: [...S.sellers.map(([x, y]) => [x, y, S.face, 'seller']), ...buy], crates: S.crates.map(([x, y]) => ['crate', x, y, e.ax ? 0 : 90]) }; }
function evMarchSpots(W, e, c) {   // idzie: the band (its leader first) or the run, in rows along its way by the clock
  const d = evDef(e), rows = d.lead ? 1 + Math.ceil((d.n - 1) / 2) : Math.ceil(d.n / 2), s0 = d.v * (c - e.t0) + (rows - 1) * d.gap, people = [];   // (C2: the run as the band)
  for (let k = 0; k < d.n; k++) { const m = d.lead ? k - 1 : k, row = d.lead ? (k ? 1 + Math.floor(m / 2) : 0) : Math.floor(m / 2), lat = d.lead && !k ? 0 : m % 2 ? 0.15 : -0.15;
    const [x, y, ux, uy] = marchAt(e, s0 - row * d.gap); people.push([x - uy * lat, y + ux * lat, Math.atan2(ux, uy) / D2R, d.lead && !k ? d.cols[0] : d.cols[d.lead ? 1 : k % d.cols.length]]); }
  return { people, crates: [] }; }
const evAnchor = (W, e) => (e.pts ? evSpots(W, e).people[0] : [e.x, e.y]);
const evPeople = (W, e) => W.peds.filter((p) => p.cev === e.id), evCrates = (W, e) => (W.props || []).filter((q) => q.cev === e.id && !q.gone);
// v230 fix D (D201, OWN, 18.12, found with z210_ladders_test red on the zatoka with the taxi on): a taxi fare's birth (taxi.js stepTaxi → evRoom(W, 1))
// with the town 54 over its budget took all 55 walkers out of view at once — among them a swimmer who had climbed a ladder that very step (the
// test counts him drowned). ROOMCAP: newcomers take the places of at most their own number — over the budget already (more people round the
// players than CITYPEDS allows, before them), nothing is born now, it waits for the town to settle (cityPeds lets go, refills no more); the budget
// at each birth stays ≤ CITYPEDS' cap. ?roomcap=0, FURKI_ROOMCAP = false (build_core.sh ROOMCAP=0): as v230, the whole overshoot taken at once
const ROOMCAP = { on: CITYSW('roomcap', typeof FURKI_ROOMCAP !== 'undefined' ? FURKI_ROOMCAP : false), wait: 300 };   // (v230: OFF by default — ?roomcap=1)   // (wait: after this many steps of
// refusals in a row the overshoot is taken as before — a town left over its budget (a player gone, one standing still) never starves fares and events)
function evRoom(W, n) {   // the town's pedestrian budget (sim.js cityPeds): walkers out of everyone's view make room for n of the event's people
  const want = Math.min(CITYPEDS.max, CITYPEDS.base + CITYPEDS.per * (W.players.length - 1));
  const live = W.peds.filter((p) => p.mode !== 'dead' && p.mode !== 'gone' && !p.ownBud && NEAR.of(W, p.x, p.y).d < CITYPEDS.far), over = live.length + n - want;   // (D1525)
  if (over <= 0) { W.roomWait = null; return [live.length + n, want]; }
  if (ROOMCAP.on && over > n) { if (W.roomWait == null) W.roomWait = W.cycle; if (W.cycle - W.roomWait < ROOMCAP.wait) return null; }   // (ROOMCAP: waits ≤ wait steps)
  W.roomWait = null;
  const go = live.filter((p) => p.mode === 'walk' && !p.role && !p.crew && !p.cev && !p.dog && !p.cop && !p.busk
    && NEAR.out(W, p.x, p.y)).map((p) => [NEAR.of(W, p.x, p.y).d, p]).sort((a, b) => b[0] - a[0] || (a[1].pid || 0) - (b[1].pid || 0));
  if (go.length < over) return null; for (let k = 0; k < over; k++) request(W, go[k][1], 'gone'); return [live.length - over + n, want]; }
function evQueued(W, e, at) {   // v282 (D2856): one of the calendar's events born round a player at a time — another one already born within the ring
  // of a player near this one's anchor `at`: this one waits unborn (the dev scenes' and the tape's events outside it, on both sides); by the state only
  if (!EVJEDEN.on || e.forced || e.tape) return false; const L = evState(W).list;
  for (const P of W.players) { const q = posOf(W, P); if (Math.hypot(q.x - at[0], q.y - at[1]) > TOWNEV.near) continue;
    for (const o of L) { if (o === e || !o.mat || o.st !== 'on' || o.forced || o.tape) continue; const b = o.lx != null ? [o.lx, o.ly] : evAnchor(W, o);
      if (Math.hypot(q.x - b[0], q.y - b[1]) <= TOWNEV.far) return true; } }
  return false; }
function evMat(W, e, force) {   // its people and things, born out of everyone's view (force: the dev scene — here and now)
  const S = evSpots(W, e), K = VENUE.rules[evDef(e).kind]; if (!force && ![...S.people, ...S.crates.map((q) => q.slice(1))].every(([x, y]) => NEAR.out(W, x, y, 1))) return false;
  if (!force && K.matOK && !K.matOK(W, e)) return false;   // (C2: the stage unseen, no car on the closed street — events_fest.js)
  const b = evRoom(W, S.people.length); if (!b && !force) return false; e.bud = b || [-1, -1];
  for (const [kind, x, y, h] of S.crates) { const [fx, fy] = freeSpot(x, y, PROP[kind].r), q = addProp(W, kind, fx, fy, h); q.cev = e.id; }
  S.people.forEach(([x, y, h, col, m], k) => { const p = newPed(W, x, y, 'crewman'); Object.assign(p, { crew: m || 'crewman', cev: e.id, evk: k, h, walking: false });
    if (m) request(W, p, m); else p.col = col; });   // (C2: the audience in its own mode, through the arbiter — modes.js)
  e.mat = true; e.n = S.people.length; e.nc = K.crates ? S.crates.length : 0; if (K.stage) e.stage = true; return true; }
function evUnmat(W, e) { for (const p of evPeople(W, e)) { p.cev = null; p.crew = null; request(W, p, 'gone'); } for (const q of evCrates(W, e)) q.gone = true; e.mat = false;
  if (e.box) { festLeave(W, e, false); e.stage = false; } }   // (C2: the passers-by who stopped walk on, the stage is gone — out of everyone's view)
function evRelease(W, p, run, from) {   // one of its people is a passer-by again (run: in a panic away from `from`)
  p.cev = null; p.crew = null; if (run && p.mode !== 'dead') { request(W, p, 'panic'); p.from = from; p.timer = REACT2.panicT; p.walking = true; }
  else if (p.mode === 'crewman' || p.mode === 'fest') reroute(p); }
function evEnd(W, e, why) {   // the end: at its time the buyers, the band, the audience walk off; disrupted, everyone runs from it
  e.st = 'end'; e.why = why; e.c1 = W.cycle; const at = evAnchor(W, e), K = VENUE.rules[evDef(e).kind], stay = (p) => p.col === 'seller' || (!!K.stays && K.stays(p));
  for (const p of evPeople(W, e)) if (why !== 'czas' || !stay(p)) evRelease(W, p, why !== 'czas', [at[0], at[1]]);
  if (e.box) festLeave(W, e, why !== 'czas'); }
const evSeen = (W, e) => evPeople(W, e).some((p) => !NEAR.out(W, p.x, p.y, 1)) || evCrates(W, e).some((q) => !NEAR.out(W, q.x, q.y, 1));
function evMusic(W, e, at) {   // C2: the band's and the stage's own tune ('brass', view_events.js) — each player within earshot, quieter and to its side
  const d = evDef(e); if (!d.tune || W.cycle % TOWNEV.note) return;
  for (const P of W.players) { const me = posOf(W, P), dd = Math.hypot(at[0] - me.x, at[1] - me.y);
    if (dd < TOWNEV.hear) W.sfx.push({ type: 'brass', tune: e.tune || d.tune, bar: Math.floor((W.cycle - e.t0) / TOWNEV.note), vol: (1 - dd / TOWNEV.hear) ** 2,
      pan: clamp((at[0] - me.x) / 10, -1, 1), to: P.id }); } }
function stepTownEvents(W) {   // sim.js tick, the town (F6, after the road works): plan, then every instance — its people in or out, disrupted, ended, tidied
  planTownEvents(W); const E = evState(W), c = W.cycle;
  for (const e of E.list) { if (e.st === 'done') continue; const K = VENUE.rules[evDef(e).kind];
    if (K.step) { K.step(W, e); continue; }   // (C2: a kind that steps itself — the wedding's cars, events_wed.js)
    if (e.st === 'on' && e.mat) { const ppl = evPeople(W, e), at = evAnchor(W, e);
      if (ppl.some((p) => p.mode === 'dead' || p.mode === 'carried' || p.mode === 'burning') || (e.box && festHurt(W, e))) { evEnd(W, e, 'ranny'); continue; }
      if (e.nc && evCrates(W, e).length < e.nc) { evEnd(W, e, 'rozbity'); continue; }   // (a crate smashed or sunk: props.js drops it from W.props)
      if (c >= e.end) { evEnd(W, e, 'czas'); continue; }
      const nd = W.players.length ? NEAR.of(W, at[0], at[1]).d : 1e9; if ((nd > TOWNEV.far || !ppl.length) && !evSeen(W, e) && !(e.box && festSeen(W, e))) { evUnmat(W, e); continue; }
      evMusic(W, e, at); if (e.box) festStep(W, e); continue; }
    if (e.st === 'on') { if (c >= e.end) { e.st = 'end'; e.why = 'czas'; e.c1 = c; continue; }
      const at = evAnchor(W, e); if (W.players.length && NEAR.of(W, at[0], at[1]).d <= TOWNEV.near && !evQueued(W, e, at)) evMat(W, e, false); continue; }
    const cr = evCrates(W, e); for (const q of cr) if (NEAR.out(W, q.x, q.y, 1)) q.gone = true;   // (the end: the stalls go unseen, then their sellers)
    if (e.stage && NEAR.out(W, e.x, e.y, 2)) e.stage = false;   // (C2: the stage too, unseen)
    const ppl = evPeople(W, e); if ((!evCrates(W, e).length && !e.stage) || c - e.c1 > TOWNEV.pack) for (const p of ppl) evRelease(W, p, false);
    if (!evPeople(W, e).length && !evCrates(W, e).length && !e.stage) { e.st = 'done'; e.mat = false; } }
  for (const Z of W.closed || []) { const e = E.list.find((q) => 'ev' + q.id === Z.by); Z.hold = !!e && e.st !== 'done' && (e.mat || !!e.stage); }   // (C2)
  closeTidy(W); if (W.closed && W.closed.length) ROUTE_EXTRA = closeRoute(W, W.copBlocks || []);   // (C2: the cars' routes see a closure from its first step)
  if (E.list.length > TOWNEV.keep) E.list = E.list.filter((e, i) => e.st !== 'done' || c < e.end || i >= E.list.length - TOWNEV.keep); }   // (one ended early
  // stays to its planned end: the planner's spacing reads it)
function stepEvPed(W, p) {   // cement.js stepCrewPed: one of an event's people walks to his spot now (the band: his place in the column) and stands
  const e = W.cityEvents && W.cityEvents.list.find((q) => q.id === p.cev); if (!e || e.st === 'done' || (!e.mat && e.st === 'on')) { evRelease(W, p, false); return true; }
  const S = evSpots(W, e).people[p.evk]; if (!S) { evRelease(W, p, false); return true; } const d0 = Math.hypot(S[0] - p.x, S[1] - p.y), D = evDef(e);
  const v = e.pts ? (d0 > 0.3 ? Math.max(CROWD.walk * 1.5, D.v * 1.6) : Math.min(d0, D.v * 1.3)) : CROWD.walk * 0.7, d = steer(W, p, S[0], S[1], v, 0.02, false);
  if (d < 0.05) { p.walking = !!e.pts && e.st === 'on'; p.h = S[2]; } return true; }
function forceEvent(W, id, seed = 1, at = null) {   // the dev scenes: definition id now at the place `at` ({x, y}), its people and stalls there at once
  const i = EVDEFS.findIndex((d) => d.id === id); if (i < 0) return null; const e = evMake(W, i, seed | 0, W.cycle, at); if (!e) return null;
  e.forced = true; evState(W).list.push(e); const K = VENUE.rules[EVDEFS[i].kind]; if (K.force) K.force(W, e); else evMat(W, e, true); return e; }
const EVPROPS = ['crate', 'cone'];   // (the frame's things by kind)
const evCrOf = (W, e) => { if (typeof NETF !== 'object') return evCrates(W, e);   // v283perfA: evCrates of every instance from one pass over W.props a step
  const by = NETF.memo(W, 'ce', (W.props || []).length, () => { const m = new Map(); for (let j$0 = 0, A$0 = W.props || []; j$0 < A$0.length; j$0++) { const q = A$0[j$0];
    if (!q.gone) (m.get(q.cev) || m.set(q.cev, []).get(q.cev)).push(q); }
    return m; }); return by.get(e.id) || []; };   // (for all guests' frames — NETF.memo; the same things in W.props' order)
function townEvFrame(W, near) {   // town.mjs: the instances for a guest's frame — id, definition, state, place, start, end, there, the stage's way (C2);
  // the things standing in his view as [kind, x, y]
  return (W.cityEvents ? W.cityEvents.list : []).filter((e) => e.st !== 'done').map((e) => [e.id, EVDEFS.findIndex((d) => d.id === e.def), EVST.indexOf(e.st),
    Math.round(e.x * 10) / 10, Math.round(e.y * 10) / 10, e.t0, e.end, e.mat ? 1 : 0, (e.ax ? 1 : 0) | (e.sd > 0 ? 2 : 0) | (e.stage ? 4 : 0),
    ...evCrOf(W, e).filter((q) => near(q.x, q.y)).flatMap((q) => [Math.max(0, EVPROPS.indexOf(q.kind)), Math.round(q.x * 1000) / 1000, Math.round(q.y * 1000) / 1000])]); }
function townEvApply(W, ce) {   // replicate.mjs: the guest's copy — the host's instances, the things drawn where the host has them (never stepped)
  W.cityEvents = { list: ce.map((r) => ({ id: r[0], def: (EVDEFS[r[1]] || {}).id, st: EVST[r[2]], x: r[3], y: r[4], t0: r[5], end: r[6], mat: !!r[7],
    ax: r[8] & 1 ? 1 : 0, sd: r[8] & 2 ? 1 : -1, stage: !!(r[8] & 4) })), next: 0, last: {}, guest: true };
  const cr = []; for (const r of ce) for (let i = 9; i + 2 < r.length; i += 3) { const kind = EVPROPS[r[i]] || 'crate';
    cr.push({ ...PROP[kind], kind, x: r[i + 1], y: r[i + 2], vx: 0, vy: 0, h: 0, w: 0, down: false, t: 0, netEv: r[0] }); }
  W.props = (W.props || []).filter((q) => !q.netEv).concat(cr); }
// D (zd, D382): the calendar's two kinds of this module as rules of the frame of places (venue.js): make — the instance's shape and planned end
// from the place P (false: no room now), spots — its people and things now; crates — its crates count (a smashed one ends it)
VENUE.rule('stoi', { crates: true, spots: evStallSpots, make: (W, R, d, P, e, c0) => { const s = evStall(W, R, P); if (!s) return false; Object.assign(e, s);
  e.end = c0 + d.last[0] + Math.floor(R() * (d.last[1] - d.last[0])); return true; } });
VENUE.rule('idzie', { spots: evMarchSpots, make: (W, R, d, P, e, c0) => { const r = evRoute(W, R, d, P, c0); if (!r) return false; e.pts = r.pts; e.x = r.pts[0]; e.y = r.pts[1];
  e.end = c0 + Math.ceil(r.L / d.v); return true; } });
