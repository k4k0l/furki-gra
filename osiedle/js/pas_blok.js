// @furki rank=1347 core
// @furki export=PASGRUZ,PASZAMK,PASRANNY,pasRoadOK,pasOnRoad,pasCrash,pasGruz,pasRemont,pasAwaria,pasRanny,stepPasBlok,pasObst,pasSkip,pasRanni,pasRannyPick,pasPick,pasReach
// @furki switch=PASGRUZ url=pasgruz default=on z=Z286 d=D1910 v=v275 — PASGRUZ=0: a crash in the town leaves nothing lying on the carriageway (only the drawn
// @furki switch=PASGRUZ — bodywork bits that crumble away, view_debris.js), as v274
// @furki switch=PASZAMK url=paszamk default=on z=Z286 d=D1911 v=v275 — PASZAMK=0: no road works on the carriageway and no broken-down car in a lane
// @furki switch=PASZAMK — (the pavement crews only, crews.js ROADJOB), as v274
// @furki switch=PASRANNY url=pasranny default=on z=Z286 d=D1912 v=v275 — PASRANNY=0: no injured driver after a hard crash, no ambulance to him, as v274
// @furki phase=stepPasBlok | F10 służby | miasto | Z286 (v275d, D1910–D1912): bałagan po stłuczce, remont i awaria zamykają pas, ranny kierowca czeka na karetkę
// furki — Z286 (18.12, PR #6 §2, rows 3, 4, 5, 7 and the ambulance of row 2; branch v275d, D1910–D1912, OWN): what shuts a lane in the town,
// each behind its switch, each through a mechanism that was already there:
// PASGRUZ — a hard crash (collide.js hitVehicles, u ≥ PASGRUZ.u) leaves its mess lying on the carriageway: bits of bumper and glass (props
//   'czesc' and 'trash'), a van's or a lorry's load (crates). Traffic goes round it as round a body (omijanie.js omijTarget reads pasObst: one
//   obstacle per piece; after OMIJ.wait it rolls over it at a crawl); five pieces together call the sweeper (sweeper.js sweepCalls — the pieces
//   are its mess, q.gruz), whose brushes take them; what nobody swept goes out of sight after PASGRUZ.ttl.
// PASZAMK — road works on the carriageway and a broken-down car, now and then out of everyone's sight 8–22 b from a player, on a straight
//   two-way street: the works — cones and a crew of two in orange vests in one lane (cement.js stepCrewPed → stepPasCrew), the car — stopped in
//   its lane with its hazard lights (witness.js hazardOn), steam (state smoke) and a cone behind it; then a tow call (tow.js — the tow truck takes
//   it away). Both shut their lane in the town's register (closures.js closeAdd, by 'road<id>' / 'awaria<id>' — routes avoid it) and are
//   obstacles for the cars already in it (pasObst: a row of circles; nobody rolls over them — round on the middle's side when the oncoming lane is
//   free, else they wait). The works pack up out of sight after PASZAMK.last (a lighter patch stays, as crews.js roadEnd).
// PASRANNY — a crash harder still (u ≥ PASRANNY.u) of a town car (not a player's, not a unit's) leaves its driver hurt: the car stops for good
//   (hazards), an ambulance is called (services.js addCall('med')); its paramedics (crews.js MEDIC) walk to the driver's door, kneel there and
//   take him out (pasRannyPick); then the tow call. No ambulance in PASRANNY.give steps: he crawls out himself.
// v275q (D2005, Michał's call 30.12, revertible — the step's cost): a mess and a hurt driver only from a crash within PASB.near b of a player,
//   one hurt driver in the world at a time, his car gone out of sight once he is out (or nobody saw it for PASRANNY.away), 3–4 pieces aged out sooner.
// The feed lines only near a player (out of sight nothing is said). Every draw from its own stream (rnd.js RND.PAS); new people from W.pR as
// every crew. With all three switches off nothing here runs and nothing is read: the step as v274.
const PASGRUZ = { on: MAPCAP.townTraffic && CITYSW('pasgruz', typeof FURKI_PASGRUZ !== 'undefined' ? FURKI_PASGRUZ : true), u: 0.06, n: [3, 4], van: 1, sweep: 0.125, spread: 0.35, pile: [0.15, 0.45],
  ttl: 600, max: 16, apart: 2.5, gap: 120, stoi: 0.02 };   // v275q (D2005): n 3–4 (was 3–7, a van +1 not +2), ttl 600 out of sight (was 2400), max 16 (was 48); v276j (D2203): stoi
const PASZAMK = { on: MAPCAP.townTraffic && CITYSW('paszamk', typeof FURKI_PASZAMK !== 'undefined' ? FURKI_PASZAMK : true), first: 1800,
  every: { road: [2600, 5200], awaria: [2200, 4800] }, near: 8, far: 22, last: 1500, pack: 1200, len: 0.8, r: 0.3, carR: 0.27, tow: 300, maxT: 4000,
  ahead: 8, behind: 5, apart: 15, clear: 1.8, at: 3.6, held: 300 };
const PASRANNY = { on: MAPCAP.townTraffic && CITYSW('pasranny', typeof FURKI_PASRANNY !== 'undefined' ? FURKI_PASRANNY : true), u: 0.12, settle: 90,
  recall: 900, tries: 3, give: 3600, door: 0.15, jx: 6, apart: 0.5, ring: 0.25,
  away: 240 };   // (ring: D1958, the paramedic's way round the car; away: D2005 — a scene nobody saw this long is over)
const PASB = { on: PASGRUZ.on || PASZAMK.on || PASRANNY.on, near: 24 };   // (near: D2005 — a crash's mess and hurt driver only this near a player)
Object.assign(RND, { PAS: 157 });   // (rnd.js: each purpose its own stream)
Object.assign(PROP, { czesc: { r: 0.06, m: 0.05, fr: 0.84, e: 0.25, col: '#8d939a' } });   // a piece of a car: bumper, lamp, hubcap (props.js draws its block)
const PASTXT = {
  gruz: ['po stłuczce jezdnia jak po sylwestrze — zderzak, szkło i czyjeś zakupy', 'na pasie leży pół zderzaka i kołpak — kierowcy slalomem, każdy trąbi na każdego',
    'z dostawczaka wysypał się towar — melony na asfalcie, przechodnie już przebierają'],
  czysto: 'zamiatarka zjadła resztki stłuczki — po wypadku ani śladu, jakby nic się nie stało',
  road: 'drogowcy rozkopali pas — jeden kopie, jeden patrzy, objazd po przeciwnym', roadEnd: 'drogowcy zwinęli pachołki — dziura ta sama, tylko łata ładniejsza',
  awaria: 'awaria na środku pasa — awaryjne mrugają, kierowca kopie w oponę i dzwoni po lawetę', awariaEnd: 'laweta zabrała grata — korek się rozładował, klaksony ucichły',
  ranny: 'stłuczka z rannym — kierowca wisi na pasach, ktoś dzwoni po karetkę', rannyOut: 'sanitariusze wyciągnęli kierowcę z auta — żyje, klnie i pyta o numer polisy',
  rannySam: 'karetka nie dojechała — ranny kierowca wygramolił się sam i pokuśtykał do monopolowego' };
const pasSay = (W, x, y, t) => { if (!NEAR.out(W, x, y, 2)) event(W, 'door', t); };   // (a feed line only where somebody sees it)
const pasList = (W) => W.pas || (W.pas = { gruz: [], road: [], awaria: [], ranni: [], pend: [], id: 0, roadT: null, awariaT: null });
const pasR = (W, k) => { let n = 0; return () => u01(h32(RND.PAS, W.cycle, k, ++n)); };
const pasOnRoad = (x, y) => onCarriage(x, y);   // (taxi.js: on a street's carriageway — tests)
const pasFwd = (V) => { const a = V.st.heading * D2R; return [Math.sin(a), Math.cos(a)]; };
// ---- the hook in collide.js hitVehicles: a real crash between two vehicles, u — the closing speed
function pasCrash(W, S, T, u) {
  if (!MAPCAP.townTraffic) return; const x = (S.st.x + T.st.x) / 2, y = (S.st.y + T.st.y) / 2;
  if (u < Math.min(PASGRUZ.u, PASRANNY.u) || NEAR.of(W, x, y).d > PASB.near) return;   // v275q (D2005): out of every player's reach a crash stays plain, as v274
  if (PASGRUZ.on && u >= PASGRUZ.u) pasGruz(W, x, y, u, [S, T].find((V) => V.t.p === 'C' && !V.t.bus) || null);
  if (PASRANNY.on && u >= PASRANNY.u) { const V = [T, S].find((U) => pasHurtable(W, U)); if (V && !pasList(W).ranni.some((r) => !r.done)) pasList(W).pend.push(V); }
}
const pasHurtable = (W, V) => !!V.ai && !V.svc && !V.cop && !V.t.boat && !V.t.moto && !V.t.tank && V.state !== 'wreck' && !V.awaria && V.sinkT == null
  && !W.players.some((Q) => Q.car === V) && !pasList(W).pend.includes(V);
// ---- PASGRUZ
function pasGruz(W, x, y, u, van) {   // the mess of one crash on the carriageway round (x, y): pieces, glass, a van's load
  const G = pasList(W); if (!onCarriage(x, y)) return 0;
  if (G.gruz.some((g) => W.cycle - g.c < PASGRUZ.gap && Math.hypot(g.x - x, g.y - y) < PASGRUZ.apart)) return 0;   // (one crash, one mess: its scrapes after it add nothing)
  const live = W.props.filter((q) => q.gruz && !q.gone).length; if (live >= PASGRUZ.max) return 0;
  const R = pasR(W, Math.round(x * 64) * 4099 + Math.round(y * 64)), n = Math.min(PASGRUZ.max - live, PASGRUZ.n[0] + Math.floor(Math.min(1, u / 0.25) * (PASGRUZ.n[1] - PASGRUZ.n[0])));
  const g = { x, y, c: W.cycle, items: [], told: false }, want = n + (van ? PASGRUZ.van : 0); let k = 0;   // v275q (D2005): want pieces placed, 4 more tries for spots
  for (let i = 0; k < want && i < want + 4; i++) { const a = R() * 2 * Math.PI, d = Math.sqrt(R()) * PASGRUZ.spread, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    if (!onCarriage(px, py) || pasUnder(W, px, py)) continue; const kind = van && k >= n ? 'crate' : k % 3 === 2 ? 'trash' : 'czesc', q = addProp(W, kind, px, py, Math.floor(R() * 360));
    q.gruz = true; q.t0 = W.cycle; if (kind === 'trash') q.var = 3; if (kind === 'czesc') q.col = k % 2 ? '#1d1d1f' : '#8d939a'; g.items.push(q); k++; }
  if (!k) return 0; G.gruz.push(g); pasSay(W, x, y, PASTXT.gruz[van ? 2 : Math.floor(R() * 2)]);
  if (u >= PASGRUZ.sweep) addCall(W, 'sweep', x, y);   // v275q (D2005): 3–4 pieces are under sweeper.js SWEEP.need — the sweeper called by the crash itself, from the
  return k; }   // closing speed that gave ≥ 5 pieces before (u ≥ 0.125)
// v275w (D2058): a piece lies on the free asphalt, never under a vehicle's body — z335: the crash's midpoint by the player's standing bus put half
// its mess under the bus, the pile round them reached into the lane beside it, the queue went round it into the bus's corner and pushed it off its spot
// v276j (D2203): under a STANDING body only (|v| < PASGRUZ.stoi, after the crash's push) — a moving car drives off its pieces, they lie where it was,
// as v275 (D2058 for every body moved the mess of every crash of moving cars to their edges, into the lanes: z279, zpoj_nitro, z213, mech_tryby red)
const pasUnder = (W, x, y) => W.veh.some((U) => U.sinkT == null && Math.abs(U.st.v) < PASGRUZ.stoi && Math.abs(U.st.x - x) < 3 && Math.abs(U.st.y - y) < 3 && (() => { const o = obb(U), dx = x - o.x, dy = y - o.y;
  return Math.abs(dx * o.r[0] + dy * o.r[1]) < o.hw + PROP.czesc.r && Math.abs(dx * o.f[0] + dy * o.f[1]) < o.hl + PROP.czesc.r; })());
function pasGruzStep(W, G) {   // swept (the sweeper's brushes take q.gruz — sweeper.js) or out of sight long enough: gone
  for (const g of G.gruz) { for (const q of g.items) if (!q.gone && W.cycle - q.t0 > PASGRUZ.ttl && NEAR.out(W, q.x, q.y, 1)) { q.gone = true; q.old = true; }
    if (!g.done && g.items.every((q) => q.gone)) { g.done = true; if (g.items.some((q) => !q.old)) pasSay(W, g.x, g.y, PASTXT.czysto); } }
  if (G.gruz.length > 12) G.gruz = G.gruz.filter((g) => !g.done); }
// ---- PASZAMK: a lane spot — a town car on a straight two-way street, its lane ahead
function pasPick(W, R, out = true, ok = null) {   // → { V, d, f, x, y } or null: a car 8–22 b from a player, out of sight, no junction 8 b ahead nor 5 b behind
  const P = W.players[Math.floor(R() * W.players.length)], me = P && posOf(W, P), n = W.veh.length, s = Math.floor(R() * n);
  for (let k = 0; k < n; k++) { const V = W.veh[(s + k) % n], ai = V.ai; if (!ai || V.svc || V.cop || V.t.bus || V.t.moto || V.t.boat || V.t.L < 0.6 || V.lay) continue;
    if (ai.arc || ai.hit || ai.rejoin || Math.abs(ai.off || 0) > 0.02 || (ai.turn && ai.turn !== ai.d) || DGDIR[ai.d] || W.players.some((Q) => Q.car === V)) continue;
    const st = V.st; if (out && (!me || !NEAR.out(W, st.x, st.y, 2))) continue; const dm = me ? Math.hypot(me.x - st.x, me.y - st.y) : 0;
    if (out && (dm < PASZAMK.near || dm > PASZAMK.far)) continue;
    const J = junctionAhead(st.x, st.y, ai.d), Jb = junctionAhead(st.x, st.y, BACK[ai.d]); if (!J || !Jb || J.dead || Jb.dead) continue;
    if (Math.hypot(J.x - st.x, J.y - st.y) < PASZAMK.ahead || Math.hypot(Jb.x - st.x, Jb.y - st.y) < PASZAMK.behind) continue;
    const [lox, loy] = laneOff(ai.d, st.x, st.y, ai.lane); if (Math.abs(lox || loy) < 0.3 || (MEDIANS && medMin(ai.d, st.x, st.y))) continue;   // (two-way, no median)
    if (closedAt(W, st.x, st.y, 2) || inWater(st.x, st.y)) continue; const S = { V, d: ai.d, f: pasFwd(V), x: st.x, y: st.y, Jb }; if (!ok || ok(S)) return S; }
  return null; }
function pasShut(W, by, d, Jb, x0, y0, x1, y1, why) {   // its lane shut in the register (closures.js): routes keep off it; null when that cuts the net
  if (!Jb || typeof Jb.i !== 'number' || typeof Jb.j !== 'number' || !nbrs(Jb.i, Jb.j).some((e) => e[2] === d)) return null; const E = [[Jb.i, Jb.j, d]];
  if (!closeKeeps(E)) return null;
  return closeAdd(W, by, E, [Math.min(x0, x1) - 0.5, Math.min(y0, y1) - 0.5, Math.max(x0, x1) + 0.5, Math.max(y0, y1) + 0.5], why, W.cycle, W.cycle + 1e9); }
const pasFree = (W, x, y, r, but) =>
  !W.veh.some((U) => U !== but && Math.hypot(U.st.x - x, U.st.y - y) < r) && !FIXED.some((F) => x > F.x0 - 0.3 && x < F.x1 + 0.3 && y > F.y0 - 0.3 && y < F.y1 + 0.3);
const pasRoadOK = (W, S, at = PASZAMK.at) => { const x = S.x + S.f[0] * at, y = S.y + S.f[1] * at; return onCarriage(x, y) && pasFree(W, x, y, PASZAMK.clear, S.V); };
function pasRemont(W, S, at = PASZAMK.at) {   // road works in S's lane, at b ahead of it: cones, a crew of two, its lane shut
  const G = pasList(W), f = S.f, x = S.x + f[0] * at, y = S.y + f[1] * at, L = PASZAMK.len;   // (on its lane's line: the car is on it, the street straight)
  if (G.road.some((j) => !j.done && Math.hypot(j.x - x, j.y - y) < PASZAMK.apart) || !onCarriage(x, y) || !pasFree(W, x, y, PASZAMK.clear, S.V)) return null;
  const j = { id: ++G.id, x, y, d: S.d, f, c0: W.cycle, end: W.cycle + PASZAMK.last, done: false, quit: false, cones: [], crew: [], Z: null };
  const side = [f[1], -f[0]];   // (right of the way, in the cars' frame: the kerb's side)
  for (const [a, s] of [[-L - 0.1, -0.15], [-L - 0.1, 0.18], [L + 0.1, -0.15], [L + 0.1, 0.18], [0, 0.22]]) j.cones.push(addProp(W, 'cone', x + f[0] * a + side[0] * s, y + f[1] * a + side[1] * s));
  for (const a of [-0.35, 0.35]) { const p = newPed(W, x + f[0] * a + side[0] * 0.05, y + f[1] * a + side[1] * 0.05, 'crewman');
    Object.assign(p, { pasJob: j, crew: 'crewman', spot: [x + f[0] * a + side[0] * 0.05, y + f[1] * a + side[1] * 0.05] }); j.crew.push(p); }
  j.Z = pasShut(W, 'road' + j.id, S.d, S.Jb, x - f[0] * (L + 1), y - f[1] * (L + 1), x + f[0] * (L + 1), y + f[1] * (L + 1), 'remont');
  G.road.push(j); pasSay(W, x, y, PASTXT.road); return j; }
function stepPasCrew(W, p) {   // cement.js stepCrewPed: a road worker at his spot in the lane, bent over the hole; the job over — off he goes out of sight
  const j = p.pasJob; if (!j || j.done) { p.pasJob = null; p.crew = null; request(W, p, 'gone'); return true; }
  const d = steer(W, p, p.spot[0], p.spot[1], CROWD.walk, 0.08, false); if (d < 0.12) { p.walking = false; p.h = Math.atan2(j.x - p.x, j.y - p.y) / D2R; } return true; }
function pasRoadEnd(W, j) {   // packed up: cones and crew gone, the lane open, a lighter patch where they dug (as crews.js roadEnd)
  for (const q of j.cones) q.gone = true; for (const p of j.crew) if (W.peds.includes(p) && p.mode === 'crewman') request(W, p, 'gone'); else { p.pasJob = null; p.crew = null; }
  if (j.Z) j.Z.t1 = W.cycle; if (!j.quit) { (W.patches = W.patches || []).push({ x: j.x, y: j.y, t: W.cycle }); while (W.patches.length > CEM.keepPatch) W.patches.shift(); }
  j.done = true; pasSay(W, j.x, j.y, PASTXT.roadEnd); }
function pasAwaria(W, S) {   // S's car breaks down where it is: stopped in its lane, hazards, steam, a cone behind it; its lane shut; the tow called later
  const V = S.V, G = pasList(W), f = S.f, hl = V.t.L / 2; if (V.awaria) return null;
  V.ai = null; V.st.v = 0; if (V.st.vx != null) { V.st.vx = 0; V.st.vy = 0; } V.hazUntil = 1e12; V.towCalled = true; if (V.state === 'ok') V.state = 'smoke';
  const a = { id: ++G.id, V, c0: W.cycle, x: V.st.x, y: V.st.y, Z: null, cone: null, told: false };
  a.cone = addProp(W, 'cone', V.st.x - f[0] * (hl + 0.7), V.st.y - f[1] * (hl + 0.7));
  a.Z = pasShut(W, 'awaria' + a.id, S.d, S.Jb, V.st.x - f[0] * (hl + 1), V.st.y - f[1] * (hl + 1), V.st.x + f[0] * (hl + 1), V.st.y + f[1] * (hl + 1), 'awaria');
  V.awaria = a; G.awaria.push(a); pasSay(W, V.st.x, V.st.y, PASTXT.awaria); return a; }
function pasAwariaStep(W, a) {   // the tow called after PASZAMK.tow; gone (towed, taken) — its lane open again
  const V = a.V, here = W.veh.includes(V) && !W.players.some((Q) => Q.car === V) && V.state !== 'wreck';
  if (here && !a.ranny && !a.tow && W.cycle - a.c0 >= PASZAMK.tow) { a.tow = true;
    V.towCalled = !!addCall(W, 'tow', V.st.x, V.st.y, V); }   // (a lapsed call: tow.js towCalls again)
  const held = () => W.veh.some((U) => U.ai && U.ai.waitOn === V && (U.ai.stopT || 0) > PASZAMK.held);   // (a car or a unit that cannot go round it — a unit on its call
  // keeps its own rules, omijanie.js — stood behind it PASZAMK.held steps: as TOWKEEP's wreck, tow.js — gone out of sight, never in view;
  // v275q, D2005: a hurt driver's car, him out of it — gone as soon as nobody sees it, no wait for the tow)
  if (here && ((a.rn && !a.ranny) || W.cycle - a.c0 > PASZAMK.maxT || held()) && NEAR.out(W, V.st.x, V.st.y, 2) && vehRemove(W, V, 'tow').length && V.uid != null && W.tripStats) W.tripStats.removed++;
  if (here && W.veh.includes(V)) return false;
  V.awaria = null; if (a.Z) a.Z.t1 = W.cycle; if (a.cone) a.cone.gone = true; a.done = true; if (!W.veh.includes(V)) pasSay(W, a.x, a.y, PASTXT.awariaEnd); return true; }
// ---- PASRANNY
function pasRanny(W, V) {   // V's driver is hurt: the car stays (hazards), the ambulance is called to his door
  const G = pasList(W); if (V.awaria || !W.veh.includes(V)) return null; V.ai = null; V.st.v = 0; if (V.st.vx != null) { V.st.vx = 0; V.st.vy = 0; }
  V.hazUntil = 1e12; V.towCalled = true;   // (towCalled: tow.js keeps off it till we call)
  if (V.state === 'ok') V.state = 'smoke';
  const r = { ranny: true, V, x: V.st.x, y: V.st.y, c: W.cycle, done: false, calls: 1, id: ++G.id };
  const a = { id: r.id, V, c0: W.cycle, x: V.st.x, y: V.st.y, Z: null, cone: null, ranny: r, rn: 1 }; V.awaria = a; G.awaria.push(a); pasDoor(r); G.ranni.push(r);
  pasMedCall(W, V); pasSay(W, V.st.x, V.st.y, PASTXT.ranny); return r; }
function pasMedCall(W, V) {   // the ambulance to his door (D2180, crews.js MEDOBJ: its stop gap b behind his car, on its lane's line — no pull-in to the kerb, services.js svcAtSpot)
  const c = addCall(W, 'med', V.st.x, V.st.y, undefined, MEDOBJ.on ? (V.t.L + VT[SVC2.veh.med].L) / 2 + MEDOBJ.gap : undefined); if (c && MEDOBJ.on) c.obj = true; return c; }
// v275j (D1960, OWN): never a hurt driver's car standing for good in a junction or within PASRANNY.jx b of one — the queue behind it filled the
// box and its approaches, cars of the crash wedged against it, the ambulance stuck in that queue (z5_ukosy, the five-arm junction: 1428 c);
// there the driver is only shaken, the car drives on as v274. Mid-block the traffic goes round it (pasObst) and the queue has room
const pasJx = (V) => typeof CITYNET !== 'undefined' && !!CITYNET && CITYNET.junctions.some((N) => !N.dead && Math.hypot(N.x - V.st.x, N.y - V.st.y) < PASRANNY.jx);
// v275j (D1960): nor one with another vehicle against it — the crash's other car (z5_ukosy: C96 wedged on the bus, knocked again at every rejoin)
// or a police car (z285: pinned between the hurt car and its ambulance, its manhole watch hung on the traffic round it): nothing clears that knot
const pasApart = (W, V) => !W.veh.some((U) => U !== V && U.sinkT == null && Math.hypot(U.st.x - V.st.x, U.st.y - V.st.y) < (V.t.L + U.t.L) / 2 + PASRANNY.apart);
function pasDoor(r) { const V = r.V, a = V.st.heading * D2R, s = V.t.W / 2 + PASRANNY.door; r.x = V.st.x - Math.cos(a) * s; r.y = V.st.y + Math.sin(a) * s; }   // (the driver's door: left)
// D1958 (v275i): the paramedic's way to a hurt driver. The goal: the nearer free door (the driver's, else the passenger's — he is taken out across
// the seats), else the nearer free bumper, PASRANNY.ring b off the body; free — no other car, wall or water there. The way: the shortest through
// the corners of the cars round (each box's corners PASRANNY.ring off it, the free ones), every leg clear of every box — round the hurt car
// and round whatever stands between (a police car, the crash's other car, his own ambulance). Returns [x, y, final, gx, gy, key] — the point
// to walk to now (final: the goal itself), the goal, the point's key (crews.js: given up only when no step brings him nearer it); null: no
// free goal or no way to one (the old door, straight).
function pasReach(W, r, p, gs) {   // (gs: only these goals — 0/1 the doors, 2/3 the bumpers; crews.js medicHome: 3, the ambulance's back, D2121)
  const V = r.V, m = PASRANNY.ring, oV = obb(V), at = (o, u, v) => [o.x + o.r[0] * u + o.f[0] * v, o.y + o.r[1] * u + o.f[1] * v];
  const B = [oV, ...W.veh.filter((U) => U !== V && U.sinkT == null && Math.abs(U.st.x - V.st.x) < 5 && Math.abs(U.st.y - V.st.y) < 5).map((U) => obb(U))];
  const loc = (o, x, y) => { const dx = x - o.x, dy = y - o.y; return [dx * o.r[0] + dy * o.r[1], dx * o.f[0] + dy * o.f[1]]; };
  const inBox = (o, x, y, e) => { const [u, v] = loc(o, x, y); return Math.abs(u) < o.hw + e && Math.abs(v) < o.hl + e; };
  const free = (x, y) => !inWater(x, y) && !B.some((o, i) => i > 0 && inBox(o, x, y, 0.12))
    && Math.hypot(...pushOutCircle(x, y, 0.09, { veh: [] }).map((q, i) => q - (i ? y : x))) < 0.01;
  const cross = (o, A, Z) => {   // the leg A→Z through o's box (a little bigger; from or to a point inside that: hardly bigger)
    const e = inBox(o, A[0], A[1], 0.2) || inBox(o, Z[0], Z[1], 0.2) ? 0.02 : 0.2, [u0, v0] = loc(o, A[0], A[1]), [u1, v1] = loc(o, Z[0], Z[1]), du = u1 - u0, dv = v1 - v0;
    let t0 = 0, t1 = 1; for (const [pp, qq] of [[-du, u0 + o.hw + e], [du, o.hw + e - u0], [-dv, v0 + o.hl + e], [dv, o.hl + e - v0]]) {
      if (Math.abs(pp) < 1e-12) { if (qq < 0) return false; continue; } const t = qq / pp; if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } }
    return t1 > t0; };
  const hx = V.t.W / 2 + m, hl = V.t.L / 2 + m, N = [[p.x, p.y, 'p']];   // the nodes: him, the corners, the goals
  B.forEach((o, bi) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([su, sv], ci) => { const c = at(o, su * (o.hw + m), sv * (o.hl + m)); if (free(c[0], c[1])) N.push([c[0], c[1], bi + ':' + ci]); }));
  const g0 = N.length; [[-hx, 0], [hx, 0], [0, hl], [0, -hl]].forEach(([u, v], gi) => { const c = at(oV, u, v); if (free(c[0], c[1])) N.push([c[0], c[1], 'g' + gi]); });
  if (N.length === g0) return null;
  const D = N.map(() => Infinity), prev = N.map(() => -1), done = N.map(() => false); D[0] = 0;   // Dijkstra over the legs that are clear
  for (;;) { let i = -1; for (let j = 0; j < N.length; j++) if (!done[j] && D[j] < Infinity && (i < 0 || D[j] < D[i])) i = j; if (i < 0) break; done[i] = true;
    if (i >= g0) continue; for (let j = 1; j < N.length; j++) { if (done[j]) continue; const L = D[i] + Math.hypot(N[j][0] - N[i][0], N[j][1] - N[i][1]);
      if (L < D[j] && !B.some((o) => cross(o, N[i], N[j]))) { D[j] = L; prev[j] = i; } } }
  for (const G of [[g0, g0 + 2], [g0 + 2, g0 + 4]]) { let g = -1;   // the doors first, then the bumpers
    for (let j = g0; j < N.length; j++) { const k = +N[j][2].slice(1); if (k >= G[0] - g0 && k < G[1] - g0 && (!gs || gs.includes(k)) && D[j] < Infinity && (g < 0 || D[j] < D[g])) g = j; }
    if (g < 0) continue; let h = g; while (prev[h] > 0) h = prev[h];
    return [N[h][0], N[h][1], h === g, N[g][0], N[g][1], N[h][2]]; }
  return null; }
const pasRanni = (W, c, R) => (W.pas ? W.pas.ranni.filter((r) => !r.done && Math.hypot(r.x - c.x, r.y - c.y) < R) : []);   // crews.js MEDIC: the hurt drivers by a call
function pasRannyPick(W, r) {   // crews.js medicPick: on the stretcher — he is taken; the car waits for the tow
  r.done = true; r.how = 'medic'; if (r.V.awaria && r.V.awaria.ranny === r) r.V.awaria.ranny = null; pasSay(W, r.x, r.y, PASTXT.rannyOut); }
function pasRannyStep(W, r) {   // no ambulance came (its call lapsed or its job ended without him): called again, then he crawls out himself
  if (r.done) return; if (!W.veh.includes(r.V)) { r.done = true; return; } pasDoor(r);
  if (!NEAR.out(W, r.V.st.x, r.V.st.y, 2)) r.seen = W.cycle; else if (W.cycle - (r.seen ?? r.c) > PASRANNY.away) { pasRannyOff(W, r); return; }
  if (W.cycle - r.c > PASRANNY.give) { r.done = true; r.how = 'sam'; if (r.V.awaria) r.V.awaria.ranny = null; pasSay(W, r.x, r.y, PASTXT.rannySam); return; }
  if ((W.cycle - r.c) % PASRANNY.recall === 0 && r.calls < PASRANNY.tries && !W.calls.some((c) => !c.done && c.kind === 'med' && Math.hypot(c.x - r.x, c.y - r.y) < 3.5)) {
    r.calls++; pasMedCall(W, r.V); } }
// v275q (D2005, Michał's call — revertible): a scene nobody has seen for PASRANNY.away steps is over — he was taken off-screen, its ambulance
// call shut (one with no bodies by it; a unit still driving there turns home, one at work finishes), the car goes at once (pasAwariaStep)
function pasRannyOff(W, r) {
  r.done = true; r.how = 'poza'; if (r.V.awaria && r.V.awaria.ranny === r) r.V.awaria.ranny = null; const x = r.V.st.x, y = r.V.st.y;
  for (const c of W.calls) { if (c.done || c.kind !== 'med' || Math.hypot(c.x - x, c.y - y) >= 3.5 || W.bodies.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < MEDIC.r)) continue;
    const U = c.unit, S = U && U.svc; if (S && S.phase !== 'out') continue; c.done = true; if (S && U.ai) { S.phase = 'back'; U.ai.yieldT = 0; U.ai.stopT = 0; U.ai.trip = null; } } }
// ---- the readers in the traffic
function pasObst(W, L) {   // omijanie.js omijCiala: what lies in a lane besides the bodies — [x, y, r, alive] (alive: never rolled over)
  const G = W.pas; if (!G) return;
  for (const g of G.gruz) { if (g.done) continue; let n = 0, sx = 0, sy = 0;   // a mess: one pile round its pieces (v275l, D1970: in loops, no copies — the same sums in the same order)
    for (const q of g.items) if (!q.gone && !q.lifted) { n++; sx += q.x; sy += q.y; } if (!n) continue; const x = sx / n, y = sy / n; let r = -Infinity;
    for (const q of g.items) if (!q.gone && !q.lifted) r = Math.max(r, Math.hypot(q.x - x, q.y - y) + q.r);
    L.push([x, y, Math.min(PASGRUZ.pile[1], Math.max(PASGRUZ.pile[0], r)), false]); }
  for (const j of G.road) if (!j.done) for (let a = -PASZAMK.len; a <= PASZAMK.len + 1e-9; a += PASZAMK.len / 2) L.push([j.x + j.f[0] * a, j.y + j.f[1] * a, PASZAMK.r, true]);
  for (const A of G.awaria) { if (A.done) continue; const V = A.V, f = pasFwd(V), s = V.t.L / 2 - PASZAMK.carR * 0.8;
    for (const a of [-s, 0, s]) L.push([V.st.x + f[0] * a, V.st.y + f[1] * a, PASZAMK.carR, true]); } }
const pasSkip = (W, V, U) => !!U.awaria && !U.awaria.done && !!V.ai && (omijBierze(W, V) || (omijUnit(V) && V.ai.omOff != null));   // traffic.js / idm.js: a car stopped in its lane —
// omijTarget's (round it), not a leader (D2180: an ambulance done — only once it pulls out round it, omijanie.js)
// ---- the step (sim.js, the town)
function stepPasBlok(W) {
  const G = pasList(W);
  if (G.pend.length) { G.pend = G.pend.filter((V) => { if (!W.veh.includes(V) || V.state === 'wreck' || V.awaria) return false;   // (a crash's hurt driver: once the car settles)
    if (!V.ai || V.st.v < 0.01 || W.cycle - (V.pendC ?? (V.pendC = W.cycle)) > PASRANNY.settle) {
      if (!pasJx(V) && pasApart(W, V) && !G.ranni.some((r) => !r.done)) pasRanny(W, V);   // (D2005: one at a time)
      return false; } return true; }); }
  if (G.gruz.length) pasGruzStep(W, G);
  if (PASZAMK.on && W.players.length) {
    const gap = (k) => { const E = PASZAMK.every[k]; return E[0] + Math.floor(u01(h32(RND.PAS, W.cycle, k === 'road' ? 1 : 2)) * (E[1] - E[0])); };
    if (G.roadT == null) G.roadT = W.cycle + PASZAMK.first + gap('road'); if (G.awariaT == null) G.awariaT = W.cycle + PASZAMK.first + gap('awaria');
    if (W.cycle >= G.roadT) { G.roadT = W.cycle + gap('road'); if (!G.road.some((j) => !j.done)) { const S = pasPick(W, pasR(W, 11), true, (Q) => pasRoadOK(W, Q)); if (S) pasRemont(W, S); } }
    if (W.cycle >= G.awariaT) { G.awariaT = W.cycle + gap('awaria'); if (!G.awaria.some((a) => !a.done && !a.ranny)) { const S = pasPick(W, pasR(W, 12)); if (S) pasAwaria(W, S); } } }
  for (const j of G.road) if (!j.done && ((W.cycle >= j.end && (NEAR.out(W, j.x, j.y, 2) || W.cycle >= j.end + PASZAMK.pack))
    || !j.crew.some((p) => W.peds.includes(p) && p.mode === 'crewman' && p.pasJob === j))) { if (W.cycle < j.end) j.quit = true; pasRoadEnd(W, j); }
  for (const r of G.ranni) pasRannyStep(W, r);
  for (const a of G.awaria) if (!a.done) pasAwariaStep(W, a);
  if (G.road.length > 6) G.road = G.road.filter((j) => !j.done); if (G.awaria.length > 6) G.awaria = G.awaria.filter((a) => !a.done);
  if (G.ranni.length > 6) G.ranni = G.ranni.filter((r) => !r.done); }
