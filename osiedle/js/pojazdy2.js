// @furki rank=1097 core
// @furki export=POJ2,POJ2ROWS,POJ2IDS,POJ2Z,poj2Step,poj2Posts,poj2Site,poj2OnRail,poj2RampLane,poj2Of,poj2Zatrzymanie,poj2Mapa,poj2Ped,poj2Budz,poj2New,poj2ZatrzTu
// @furki switch=POJ2 url=pojazdy2 default=on z=Z388 d=D1380 v=v271 — POJ2=0: no quad, golf cart, police van („suka”), mobile crane nor camper at their places
// @furki switch=POJ2 — and no arrests for the van to pick up (the rows stay in VT: a scene can still put one down); the traces are v270's
// @furki phase=poj2Step | F6 ruch uliczny i służby | miasto | Z388 (zpojazdy, D1380–D1384): quad, wózek golfowy, „suka”, dźwig, kamper — na swoich miejscach, budzą się przy graczu (pojazdy2.js)
// furki — Z388 rest (zpojazdy, D1380–D1384, OWN; Michał 22.12, docs/plan-2212.md: „zaproponuj kolejne pojazdy i je zaimplementuj” — quad, wózek
// golfowy, policyjna „suka”, dźwig samojezdny, kamper). Five more rows of the vehicles' table (model.js VT, as pojazdy.js's M8 rows: a body recipe in
// view_pojazdy2.js, drivable by E as any car), each with a PLACE and a reason to be there — never in the town's traffic mix (pojazdy.js pojMix is
// untouched: the traffic's draws and uids stay):
//   QUAD — the lifeguard's quad on the beach (the village: in the field): he rides it there and back along the sand; drives like car B, 4×4
//   GOLF — the park keepers' golf cart („ZIELEŃ MIEJSKA”) going there and back along the biggest park; its own slow electric curve from car C
//   SUKA — the police's prisoner van, parked by the station; the town's own call: every POJ2Z.every steps a patrol on foot holds a man in cuffs
//     out of sight near a player (an officer by him) — the van drives there (services_town.js: a unit born out of sight), the officer leads the
//     man into its back, then it drives to the police station's lane (a second call, its own) and hands them over; K in it — the same job yours.
//     It is NOT the armoured van (VT.SWAT, the police's level 5, the foot chase of zpolicja's D1277): its own row, white and blue with barred windows.
//   DZWIG — a mobile crane at the cement works (zatoka; zreag's construction site is built in parallel — the crane may move there when both
//     are on main, D1383): outriggers out, the boom slewing slowly with a pallet of bricks; take it — the outriggers come in, the operator swears
//   KAMPER — a camper parked on the beach (the village: by the pond) with its owner at his barbecue; take it — he runs after you with the fork
// Their places (poj2Posts) are the board's data asked once (the beach, the biggest park, the police station, the cement works, the pond), a free
// spot off the road. A post's vehicle sleeps out of W.veh (W.poj2Dorm, as the kit's — kit_town.js kitDorm) while no player is within POJ2.wake b
// and wakes where it stands when one comes; taken by a player it is his (wolny): an ordinary vehicle, never put to sleep again. Their own numbers
// (POJ2.uid, 5.5e6 — past M8's 5e6) and no draw of any world stream: h32 only. The drive field (fwd/rwd/awd) is the row's: znaped (v271, D1228)
// reads it for every row; here it only decides the burnout's side (model.js burnStep: 'rwd'), as for every older row.
const POJ2 = { on: CITYSW('pojazdy2', typeof FURKI_POJ2 !== 'undefined' ? FURKI_POJ2 : true), uid: 5.5e6, wake: 28, every: 10, reach: 0.7, wait: 46, turn: 5,
  jazda: { GOLF: 0.035, QUAD: 0.05 }, look: 0.75, trasa: { GOLF: 9, QUAD: 7 } };   // (jazda: b/c — a scripted crawl, the patrols; trasa: half its there-and-back, b)
const POJ2Z = { every: 2300, r: [14, 40], near: 60, work: 420, lead: 0.035, in: 0.15, hand: 60, gain: 0.1, stall: 120 };   // the van's call (r: the arrest b from a player; in: b to its back door)
// (v272fe, D1571: in 0.5 → 0.15 — at 0.5 b the man and his officer went out of sight half a step short of the door, 1.26 b from the van's middle: a pop-out in the
// frame of a player who drove up meanwhile, z230_ahead/z230_pedfair miasto seed 47 on the Nucbox; now they step up to the open back door and in)
Object.assign(RND, { POJ2: 132 });   // (v272: 131 is OPONY — opony.js, zopony; the two streams were one)
const POJ2ROWS = {
  QUAD: { name: 'quad ratownika', p: 'B', L: 0.56, W: 0.36, col: 'quad', m: 0.45, quad: true, piach: true, drive: 'awd', deco: 'quad', siedzenia: 1, rampa: 0.7, skret: 0.8,
    miejsce: 'plaża (na wsi: pole)', dowod: { jedzie: true, objazd: true } },
  GOLF: { name: 'wózek golfowy', p: 'GOLF', L: 0.72, W: 0.4, col: 'golf', m: 0.5, golf: true, drive: 'rwd', deco: 'golf', siedzenia: 2, moc: { od: 'C', a: 0.7, k: 1 },
    rampa: 0.8, skret: 0.85, miejsce: 'największy park', dowod: { jedzie: true, objazd: true } },
  SUKA: { name: '„suka” — więźniarka policji', p: 'C', L: 1.25, W: 0.5, col: 'suka', m: 2, suka: true, drive: 'rwd', deco: 'suka', siedzenia: 2, zadanie: 'suka',
    rampa: 1.2, skret: 1.45, miejsce: 'komisariat', dowod: { jedzie: true, zadanie: 'suka' } },
  DZWIG: { name: 'dźwig samojezdny', p: 'DZWIG', L: 1.75, W: 0.6, col: 'dzwig', m: 4.5, dzwig: true, drive: 'awd', deco: 'dzwig', siedzenia: 1, moc: { od: 'C', a: 0.75, k: 1 },
    rampa: 1.6, skret: 1.7, miejsce: 'cementownia', dowod: { jedzie: true } },
  KAMPER: { name: 'kamper', p: 'C', L: 1.35, W: 0.54, col: 'kamper', m: 2.4, kamper: true, drive: 'fwd', deco: 'kamper', siedzenia: 4, rampa: 1.3, skret: 1.5,
    miejsce: 'plaża (na wsi: staw)', dowod: { jedzie: true } } };
const POJ2IDS = Object.keys(POJ2ROWS);
for (const id of POJ2IDS) { const r = POJ2ROWS[id];
  if (r.moc && PARAMS[r.moc.od]) { const b = PARAMS[r.moc.od]; PARAMS[id] = { ...b, a: b.a * r.moc.a, k: b.k * r.moc.k, kt: (b.kt || 0) * r.moc.k }; }   // (its steer the profile's:
  VT[id] = r; if (r.rampa) AUTO.RAMP[id] = r.rampa; if (r.skret) JAZDA.RADIUS[id] = r.skret; }   // the gearbox and the turn read the profile it is made from — as M8's MOTO)
Object.assign(SVC2.veh, { suka: 'SUKA' }); Object.assign(SVC.work, { suka: POJ2Z.work, sukak: POJ2Z.hand });
TOWNBASE.suka = { kind: 'suka', town: true, name: '' }; TOWNBASE.sukak = TOWNBASE.suka;
const poj2Of = (V) => (V && V.t && POJ2ROWS[V.id] === V.t ? V.t : null);   // a vehicle of this table (its row), else null
const poj2R = (W, ...k) => u01(h32(RND.POJ2, W.seed | 0, ...k.map((v) => Math.round(v * 16))));
function poj2Free(x, y, r) {   // a spot for a parked body of radius r: dry, off the carriageway, clear of every fixed box
  if (inWater(x, y) || (typeof onRoad === 'function' && onRoad(x, y)) || poj2RampLane(x, y, r) || poj2OnRail(x, y, r)) return false;
  return !fixedNear(x - r, y - r, x + r, y + r).some((F) => x > F.x0 - r && x < F.x1 + r && y > F.y0 - r && y < F.y1 + r); }
function poj2RampLane(x, y, r) {   // D1541: on a jump ramp's way — its run-up (8 b) or its flight and landing (16 b): the crane stood at the building site's landing
  return typeof RAMPS !== 'undefined' && RAMPS.some((R) => { const dx = x - R.x, dy = y - R.y, al = dx * R.f[0] + dy * R.f[1], la = dx * R.r[0] + dy * R.r[1];
    return al > -8 - r && al < 16 + r && Math.abs(la) < R.w / 2 + r + 0.5; }); }   // (zjump_test: from 0.41 b/c to 0.14 into it, down in the yard 12 b short)
function poj2OnRail(x, y, r) {   // v273e (D1660): on the village train's track — its bed and r + 0.5 b either side (the loop over the streets: onRoad)
  if (typeof RAILW === 'undefined' || !RAILW) return false; const m = RAILXC.bed + r + 0.5;
  return RAILW.segs.some((G) => { const k = (x - G.x) * G.ux + (y - G.y) * G.uy; return k > -m && k < G.L + m && Math.abs((y - G.y) * G.ux - (x - G.x) * G.uy) < m; }); }
function poj2Site() {   // v273e (D1660): the crane's place on every town board — { at, max, ok, gdzie } or null
  // the cement works (zatoka: its kit's base, as D1380), else the works' cement yard (miasto: inside its fence, clear of the building site's
  // scaffolding and tower crane — reag_duze.js DUZENA.budowa), else the village's church under repair (wieś), else a farm's yard
  const cem = KIT && KIT.cement && KIT.cement.base; if (cem) return { at: [cem[0] - 2, cem[1] - 2], max: 10, h: 0, ok: () => true, gdzie: 'cementownia' };
  const Y = typeof CITYWORKS !== 'undefined' && CITYWORKS && CITYWORKS.yards.find((q) => q.kind === 'cement'), P = CITY.places || {};
  if (Y) { const I = Y.in, D = typeof DUZENA === 'object' && DUZENA.budowa ? [...DUZENA.budowa('dzwig'), ...DUZENA.budowa('rusztowanie')] : [];
    return { at: [(I.x0 + I.x1) / 2, (I.y0 + I.y1) / 2], max: 12, gdzie: 'cementownia',
      ok: (x, y) => x > I.x0 + 1.2 && x < I.x1 - 1.2 && y > I.y0 + 1.2 && y < I.y1 - 1.2 && D.every((q) => Math.hypot(q[0] - x, q[1] - y) > 3.5) }; }
  const c = P.church || P.farm; return c ? { at: [c.x, c.y], max: 14, ok: () => true, gdzie: P.church ? 'kościół' : 'gospodarstwo' } : null; }
function poj2Open(a, r, far) {   // the heading (0, 90, 180, 270) with the longest free run from a (up to far b, steps of 0.5 b; the first of the longest)
  let best = 0, bh = 0; for (const h of [0, 90, 180, 270]) { const f = [Math.sin(h * D2R), Math.cos(h * D2R)]; let d = 0;
    while (d < far && poj2Free(a[0] + f[0] * (d + 0.5), a[1] + f[1] * (d + 0.5), r)) d += 0.5; if (d > best) { best = d; bh = h; } }
  return bh; }
function poj2Near(x, y, r, max = 8, ok = () => true) {   // the free spot nearest (x, y) within max b (rings of 0.5 b), or null
  if (poj2Free(x, y, r) && ok(x, y)) return [x, y];
  for (let d = 0.5; d <= max; d += 0.5) { const n = Math.max(8, Math.round(d * 8));
    for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (poj2Free(px, py, r) && ok(px, py)) return [px, py]; } }
  return null; }
const poj2Sand = (x, y) => typeof sandAt === 'function' && !!sandAt(x, y);
function poj2Beach() {   // the beach's middle: the board's own place (zatoka), else a beach lot (miasto) — null: none
  const P = MAPCAP.city && CITY.places; if (P && P.beach && Number.isFinite(P.beach.x)) return [P.beach.x, P.beach.y];
  const l = LOTS.find((q) => q.beach); return l ? [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2] : null; }
function poj2Pair(a, len, r, ok) {   // a there-and-back: two free points len b either side of a along x or y (the longer that fits) → [[x, y], [x, y]] or null
  for (const s of [1, 0.7, 0.45]) for (const [dx, dy] of [[1, 0], [0, 1]]) { const d = len * s, p = [a[0] - dx * d, a[1] - dy * d], q = [a[0] + dx * d, a[1] + dy * d];
    let fine = true; for (let t = 0; t <= 1.0001 && fine; t += 0.1) { const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; fine = poj2Free(x, y, r) && ok(x, y); }
    if (fine) return [p, q]; }
  return null; }
let POJ2POSTS = null;   // the board's posts (fixed data: asked once a page — the places never move)
function poj2Posts() {   // → [{ id, x, y, h, route?, kier? (a driver aboard), crew? ('grill'), name }] on this board
  const b = (MAPNOW && MAPNOW.id) || 'osiedle'; if (POJ2POSTS && POJ2POSTS.b === b) return POJ2POSTS.L; const L = []; POJ2POSTS = { b, L };
  if (!MAPCAP.city) return L; const P = CITY.places || {}, add = (id, at, h, o = {}) => { if (at) L.push({ id, x: at[0], y: at[1], h, name: VT[id].name, ...o }); };
  const beach = poj2Beach(), sandy = (x, y) => !beach || poj2Sand(x, y) || !(typeof sandAt === 'function');
  if (beach) { const a = poj2Near(beach[0], beach[1], 0.5, 10, sandy), r = a && poj2Pair(a, POJ2.trasa.QUAD, 0.4, sandy);
    if (a) add('QUAD', r ? r[0] : a, r ? Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]) / D2R : 0, { route: r, kier: 1 });
    const k = poj2Near(beach[0] + 6, beach[1] + 4, 0.85, 18, (x, y) => !poj2Sand(x, y) && [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dy]) => poj2Sand(x + dx, y + dy)))
      || poj2Near(beach[0] + 6, beach[1] + 4, 0.85, 12);
    if (k) add('KAMPER', k, 90, { crew: 'grill' }); }   // (by the sand, not on it — a camper dug in the beach never leaves: D1384)
  else if (P.field || P.pond) { const f = P.field && poj2Near(P.field.x, P.field.y, 0.5, 10), r = f && poj2Pair(f, POJ2.trasa.QUAD, 0.4, () => true);
    if (f) add('QUAD', r ? r[0] : f, 0, { route: r, kier: 1 }); const k = P.pond && poj2Near(P.pond.x + 3, P.pond.y + 3, 0.85, 12); if (k) add('KAMPER', k, 90, { crew: 'grill' }); }
  const park = LOTS.filter((l) => l.park && !l.dgPiece && Math.min(l.x1 - l.x0, l.y1 - l.y0) >= 6).sort((a, c) => (c.x1 - c.x0) * (c.y1 - c.y0) - (a.x1 - a.x0) * (a.y1 - a.y0))[0];
  if (park) { const S0 = CITY.places.start || { x: (park.x0 + park.x1) / 2, y: (park.y0 + park.y1) / 2 }, m = POJ2.trasa.GOLF + 1.5,
    ax = (a0, a1, v) => (a1 - a0 > 2 * m ? clamp(v, a0 + m, a1 - m) : (a0 + a1) / 2), cx = ax(park.x0, park.x1, S0.x), cy = ax(park.y0, park.y1, S0.y), inP = (x, y) => x > park.x0 + 0.8 && x < park.x1 - 0.8 && y > park.y0 + 0.8 && y < park.y1 - 0.8;
    const a = poj2Near(cx, cy, 0.45, 12, inP), r = a && poj2Pair(a, POJ2.trasa.GOLF, 0.45, inP);
    if (a) add('GOLF', r ? r[0] : a, r ? Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]) / D2R : 0, { route: r, kier: 1 }); }
  const kom = MAPCAP.jobs && typeof zawPlaces === 'function' ? zawPlaces().komisariat : null;
  if (kom) add('SUKA', poj2Near(kom.bx, kom.by, 0.75, 8), 90);
  const T = poj2Site(), c = T && poj2Near(T.at[0], T.at[1], 1.0, T.max, T.ok);   // (v273e, D1660: on every board — facing its longest clear way out)
  if (c) add('DZWIG', c, T.h ?? poj2Open(c, 1.0, 8), { crane: 1, gdzie: T.gdzie });
  return L; }
function poj2New(W, id, x, y, h, o = {}) {   // a vehicle of row id (scenes and the posts): parked at (x, y) facing h — its own number
  const t = VT[id]; if (!t) return null; const V = { uid: POJ2.uid + (W.poj2Uid = (W.poj2Uid || 0) + 1), id, t, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 },
    dmg: 0, state: 'ok', ...o }; return V; }
// ---- the posts: born asleep, awake by a player, his once taken
const poj2Mine = (W, V) => W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
function poj2Init(W) { const D = W.poj2Dorm = W.poj2Dorm || []; W.poj2 = { n: 0 }; poj2Reg();
  poj2Posts().forEach((S, i) => { const V = poj2New(W, S.id, S.x, S.y, S.h, { poj2: { post: i, kier: S.kier ? 1 : 0, i: 1, wait: 0, wolny: 0 } }); D.push(V); }); }
// v272 (z230_jump_test: the SUKA by the station woke in the frame of a player released there — a jump, never an approach from 28 b off):
// where a player in custody will land (police.js release: in the town at CITYPOLICE.door) counts as a player's place while he waits
const poj2Lands = (W) => (CITYPOLICE && CITYPOLICE.door ? W.players.filter((P) => P.busted > 0).map(() => CITYPOLICE.door) : []);
// v272fd (D1560, players_view_test: the camper woke 5.2 b from a player jumped beside it): a post wakes as traffic is born (traffic_spawn.js) —
// no player nearer than TRAFFIC.spawnMin and out of every player's frame (NEAR.out); in the wake box it waits for that while he comes or goes
const poj2Unseen = (W, x, y) => NEAR.of(W, x, y).d >= TRAFFIC.spawnMin && NEAR.out(W, x, y);
function poj2Dorm(W) {   // every POJ2.every steps: wake a post's vehicle near a player, put an untouched one to sleep when none is near (its crew with it)
  const r = POJ2.wake, ps = playersPos(W).filter(Boolean).concat(poj2Lands(W)), nearAt = (x, y) => ps.some((p) => Math.abs(p.x - x) < r && Math.abs(p.y - y) < r), D = W.poj2Dorm;
  const wake = D.filter((V) => nearAt(V.st.x, V.st.y) && poj2Unseen(W, V.st.x, V.st.y)), rest = W.veh.filter((V) => V.poj2 && !V.poj2.wolny && V.state === 'ok' && !V.fireT && !V.flameT && !V.onFire
    && !V.st.w && V.st.v < 1e-4 && !poj2Mine(W, V) && !vehKept(W, V, 'dorm') && !nearAt(V.st.x, V.st.y));
  if (!wake.length && !rest.length) return; const go = rest.length ? vehRemove(W, rest, 'dorm') : [];
  if (wake.length) { W.veh = W.veh.concat(wake); for (const V of wake) poj2Crew(W, V); }
  for (const V of go) { const C = W.peds.filter((p) => p.poj2 && p.poj2.u === V.uid && p.mode === 'poj2'); if (C.length) { V.poj2.ludzie = C.length; W.peds = W.peds.filter((p) => !C.includes(p)); } }
  W.poj2Dorm = D.filter((V) => !wake.includes(V)).concat(go); }
function poj2Man(W, x, y, h, col, o) {   // a person of these posts (no draw: the crowd's newPed draws the people's stream) — mode 'poj2', stepped by poj2Ped
  const [px, py] = pushOutCircle(x, y, 0.09, W), p = { x: px, y: py, h, spd: 0.03, col, mode: 'poj2', lot: LOTS[0], dir: 1, ci: 0, tx: px, ty: py, timer: 0, cool: 0, poj2: o,
    ownBud: 1 };   // (D1525: the post's own people, not the town's walkers — sim.js cityPeds and evRoom count them out of the budget)
  W.peds.push(p); return p; }
function poj2Crew(W, V) {   // woken: the camper's barbecue man stands at his grill again (a new one if the old one died or left)
  const S = poj2Posts()[V.poj2.post]; if (!S || S.crew !== 'grill' || V.poj2.wolny) return; if (W.peds.some((p) => p.poj2 && p.poj2.u === V.uid && p.mode === 'poj2')) return;
  const h = V.st.heading * D2R, side = (s) => [V.st.x + Math.cos(h) * s * (V.t.W / 2 + 0.75), V.st.y - Math.sin(h) * s * (V.t.W / 2 + 0.75)];
  const s = [1, -1].find((k) => { const [x, y] = side(k), [mx, my] = side(k * 1.4); return poj2Free(x, y, 0.2) && poj2Free(mx, my, 0.12); }); if (!s) return;   // (its dry, free side)
  const [gx, gy] = side(s), [mx, my] = side(s * 1.4); poj2Man(W, mx, my, V.st.heading - 90 * s, 'p2', { k: 'grill', u: V.uid, gx, gy }); }
const POJ2KRZYK = { QUAD: 'ratownik: ODDAWAJ QUADA, TO SPRZĘT RATUNKOWY!', GOLF: 'ogrodnik z Zieleni Miejskiej: mój wózek! Kto mi teraz podleje róże?!',
  DZWIG: 'operator dźwigu: ZŁAŹ Z MOJEJ MASZYNY, ŁOBUZIE!', KAMPER: 'właściciel kampera: TO MÓJ DOM! Leci za tobą z widelcem od grilla!',
  SUKA: 'policjant: oddaj więźniarkę!' };
function poj2Taken(W, V) {   // a player gets in: the driver out (the lifeguard, the keeper, the operator — the camper's man leaves his grill), the vehicle his
  if (V.poj2.wolny) return; V.poj2.wolny = 1; const krz = POJ2KRZYK[V.id]; if (krz) event(W, 'hit', krz);
  if (V.poj2.kier || V.id === 'DZWIG') { V.poj2.kier = 0; const p = driverOut(W, V, V.id === 'GOLF' ? 'flee' : 'chase'); p.col = V.id === 'QUAD' ? 'p5' : V.id === 'GOLF' ? 'p4' : 'vest';
    if (p.mode === 'flee') p.timer = 60; }
  for (const p of W.peds) if (p.poj2 && p.poj2.u === V.uid && p.mode === 'poj2') { p.poj2 = null; p.car = V; p.driver = true; p.timer = HORN.giveUp; request(W, p, 'chase'); } }
function poj2Drive(W, V) {   // a patrol (the lifeguard's quad, the keepers' cart): there and back along its route, a scripted crawl; waits for whatever is ahead
  const S = poj2Posts()[V.poj2.post], R = S && S.route; if (!R || !V.poj2.kier || V.state !== 'ok') return; const st = V.st, J = V.poj2;
  if (J.wait > 0) { J.wait--; return; } const [tx, ty] = R[J.i]; if (Math.hypot(tx - st.x, ty - st.y) < POJ2.reach) { J.i = 1 - J.i; J.wait = POJ2.wait; return; }
  const want = Math.atan2(tx - st.x, ty - st.y) / D2R, dh = wrap(want - st.heading), turn = clamp(dh, -POJ2.turn, POJ2.turn), h = st.heading + turn, a = h * D2R, f = [Math.sin(a), Math.cos(a)];
  const v = (POJ2.jazda[V.id] || 0.03) * (Math.abs(dh) > 35 ? 0.3 : 1), ahead = (x, y, rr) => { const dx = x - st.x, dy = y - st.y, al = dx * f[0] + dy * f[1];
    return al > 0 && al < V.t.L / 2 + POJ2.look && Math.abs(dx * f[1] - dy * f[0]) < V.t.W / 2 + rr; };
  if (W.peds.some((p) => p.mode !== 'dead' && p.mode !== 'gone' && ahead(p.x, p.y, 0.12)) || W.players.some((Q) => Q.foot && ahead(Q.foot.x, Q.foot.y, 0.12))
    || W.veh.some((U) => U !== V && ahead(U.st.x, U.st.y, U.t.W / 2))) return;   // (someone ahead: it waits — it never runs a sunbather over)
  const nx = st.x + f[0] * v, ny = st.y + f[1] * v; if (!poj2Free(nx, ny, V.t.W / 2 - 0.05)) { J.i = 1 - J.i; J.wait = POJ2.wait; return; }
  Object.assign(st, { x: nx, y: ny, heading: h, phi: h, v: 0, delta: clamp(turn / POJ2.turn, -1, 1) * 0.3 }); V.poj2Jedzie = W.cycle; }   // (v 0: the step's physics leaves it be)
// ---- the police van's call: an arrest out of sight, the van, the station
function poj2Kom() { return MAPCAP.jobs && typeof zawPlaces === 'function' ? zawPlaces().komisariat : null; }
function poj2Zatrzymanie(W, me, gen) {   // a patrol on foot holds a man in cuffs 14–40 b from me, out of everyone's sight → the call 'suka' (null: nobody to hold)
  poj2Reg();
  const L = W.peds.filter((p) => p.mode === 'walk' && !p.crew && !p.fare && !p.cev && !p.ven && !p.driver && !p.dog && !p.busk && !p.role && !p.zawSpr && !p.lud && !p.poj2
    && Math.hypot(p.x - me.x, p.y - me.y) >= POJ2Z.r[0] && Math.hypot(p.x - me.x, p.y - me.y) <= POJ2Z.r[1] && NEAR.out(W, p.x, p.y, 2) && !inWater(p.x, p.y))
    .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
  const p = L.length ? L[Math.floor(poj2R(W, W.cycle, me.x, me.y) * Math.min(L.length, 6))] : null; if (!p) return null;
  const c = addCall(W, 'suka', p.x, p.y); if (!c) return null; c.cicho = true; if (gen) c.gen = 1;
  request(W, p, 'poj2'); p.poj2 = { k: 'zatrz', c: c.id }; p.tx = p.x; p.ty = p.y; p.h = 0;
  poj2Man(W, p.x + 0.32, p.y + 0.05, -90, 'cop', { k: 'glina', c: c.id }); event(W, 'door', `policja zatrzymała człowieka — ${jobName(p.x, p.y)}; jedzie „suka”`); return c; }
function poj2ZatrzTu(W, x, y) {   // scenes and tests: an arrest at (x, y) — a man in cuffs (a new one) and his officer, the call 'suka'
  poj2Reg(); const c = addCall(W, 'suka', x, y); if (!c) return null; c.cicho = true; poj2Man(W, x, y, 0, 'p1', { k: 'zatrz', c: c.id });
  poj2Man(W, x + 0.32, y + 0.05, -90, 'cop', { k: 'glina', c: c.id }); return c; }
const poj2Back = (V, out) => { const h = V.st.heading * D2R, b = V.t.L / 2 + out; return [V.st.x - Math.sin(h) * b, V.st.y - Math.cos(h) * b]; };   // behind its back doors
function poj2Ped(W, p) {   // skutki.js PEDMODE.poj2: the barbecue man at his grill, a man in cuffs and his officer — waiting, then into the van's back
  const o = p.poj2; if (!o) { if (request(W, p, 'walk')) reroute(p); return true; }   // (v274m, D1860: as poj2Free2 — onto the nearest ring)
  if (o.k === 'grill') { p.h = Math.atan2(o.gx - p.x, o.gy - p.y) / D2R; return true; }
  const V = W.veh.find((U) => U.t.suka && U.poj2Zab === o.c && U.state !== 'wreck'); if (!V) return true;
  const [bx, by] = poj2Back(V, 0.15), d = Math.hypot(bx - p.x, by - p.y), [wx, wy] = poj2Round(V, p, bx, by); p.h = Math.atan2(wx - p.x, wy - p.y) / D2R;
  if (d < POJ2Z.in) { V.poj2N = (V.poj2N || 0) + (o.k === 'zatrz' ? 1 : 0); p.poj2 = null; p.car = V; request(W, p, 'gone');
    if (o.k === 'zatrz') event(W, 'door', '„suka”: zatrzymany w środku, drzwi zatrzaśnięte', V.poj2By); return true; }
  const dw = Math.hypot(wx - p.x, wy - p.y) || 1, s = Math.min(POJ2Z.lead, dw), nx = p.x + (wx - p.x) / dw * s, ny = p.y + (wy - p.y) / dw * s;
  [p.x, p.y] = pushOutCircle(nx, ny, 0.09, { veh: [] }); return true; }
function poj2Round(V, p, bx, by) {   // D1543: the way to the van's back door round its body — a man by its nose walked into it (the cars' push held him
  // there: z300_crash zatoka seed 3, the officer 0.7 b before its nose 1260 steps): first out to its side, then along it to the back corner, then in
  const h = V.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], r = [Math.cos(h), -Math.sin(h)], dx = p.x - V.st.x, dy = p.y - V.st.y;
  const al = dx * f[0] + dy * f[1], la = dx * r[0] + dy * r[1], hl = V.t.L / 2, side = V.t.W / 2 + 0.2, sg = la < 0 ? -1 : 1;
  if (al < -hl) return [bx, by];   // (behind it: straight in)
  const at = (A, Lx) => [V.st.x + f[0] * A + r[0] * Lx, V.st.y + f[1] * A + r[1] * Lx];
  return Math.abs(la) < side - 0.05 ? at(al, sg * side) : at(-hl - 0.15, sg * side); }
function poj2Vans(W) {   // every step: the town's vans at an arrest (their back doors open: V.poj2Praca) and on to the station
  const kom = poj2Kom();
  for (const V of W.veh) { const S = V.svc; if (!V.t.suka || !S || !S.call || !V.ai) continue; const k = S.call.kind;
    if (k === 'suka' && S.phase === 'work') { V.ai.stopT = 0; V.poj2Praca = W.cycle; if (V.poj2Zab !== S.call.id) { V.poj2Zab = S.call.id; V.poj2Wt = 0; } V.poj2Wt++;
      const L = W.peds.filter((p) => p.poj2 && p.poj2.c === S.call.id && p.mode === 'poj2'), left = L.length > 0;
      if (left) { const [bx, by] = poj2Back(V, 0.15), d = Math.min(...L.map((p) => Math.hypot(bx - p.x, by - p.y)));   // v283 (D2845): nearer to its back door?
        if (V.poj2Wt === 1 || d < V.poj2Bd - POJ2Z.gain) { V.poj2Bd = d; V.poj2Bc = W.cycle; } }
      const stuck = left && W.cycle - V.poj2Bc > POJ2Z.stall;   // (a wall between them and the van — a block's side: nobody nearer by POJ2Z.gain b in POJ2Z.stall steps)
      S.workT = !left || stuck ? Math.min(S.workT, 1) : V.poj2Wt < POJ2Z.work * 3 ? Math.max(S.workT, 2) : S.workT; }   // (it waits till they are in — at most three
    // times its work; v283: not for those who cannot reach it — it leaves, they walk off, D1542; z300_crash seed 14: 1260 steps, the lane behind it stood)
    else if (k === 'suka' && S.phase === 'back' && !S.kom) { S.kom = 1; poj2Free2(W, S.call.id); V.poj2Zab = null;   // (D1542: who did not get in walks off — the officer
      // left frozen in front of the van (poj2Ped: no van of his call) held it on 'ped' for good: z300_crash zatoka seed 3, 2106 c)
      const c = kom && V.poj2N ? addCall(W, 'sukak', kom.x, kom.y) : null; if (!c) continue;
      c.cicho = true; c.unit = V; S.call = c; S.phase = 'out'; S.t0 = W.cycle; V.ai.trip = null; V.ai.yieldT = 0; V.ai.stopT = 0;
      event(W, 'door', `„suka” wiezie ${V.poj2N} zatrzymanych na komisariat`); }
    else if (k === 'sukak' && S.phase === 'out' && V.st.v > 0.03) S.t0 = Math.max(S.t0, W.cycle - SVC2.give + 600);   // (a van on its way, slow in the jams of
    // the bridges, is not lost: services_town.js drops a unit out of sight SVC2.give steps after it set off — only one that stood 600 steps)
    else if (k === 'sukak' && S.phase === 'work') { V.ai.stopT = 0; V.poj2Praca = W.cycle; if (V.poj2N) { event(W, 'door', `„suka” na komisariacie — ${V.poj2N} w areszcie`);
      W.poj2.oddani = (W.poj2.oddani || 0) + V.poj2N; V.poj2N = 0; } } } }
function poj2Calls(W) {   // every POJ2Z.every steps: an arrest near a player with no open one near him (in the whole town at most SVC.units open)
  if (!poj2Kom() || !SVC2.on || W.cycle % POJ2Z.every !== POJ2Z.every - 1) return;
  for (const c of W.calls || []) if (c.kind === 'suka' && !c.done && !c.unit && !c.job && W.cycle - c.t > POJ2Z.every * 2) { c.done = true; poj2Free2(W, c.id); }   // (no van came)
  let n = (W.calls || []).filter((c) => c.kind === 'suka' && !c.done).length;
  for (const P of W.players) { if (n >= SVC.units) break; const me = posOf(W, P); if (!me) continue;
    if ((W.calls || []).some((c) => c.kind === 'suka' && !c.done && Math.hypot(c.x - me.x, c.y - me.y) < POJ2Z.near)) continue; if (poj2Zatrzymanie(W, me)) n++; } }
function poj2Free2(W, id) { for (const p of W.peds) if (p.poj2 && p.poj2.c === id && p.mode === 'poj2') { p.poj2 = null; if (request(W, p, 'walk')) reroute(p); } }   // (a call dropped: they walk off
// — v274m (D1860): onto the nearest lot's ring (sim.js reroute); the officer's lot was LOTS[0], he walked straight over the town to it: z225_diag)
function poj2Step(W) {   // pojazdy.js stepPojazdy (a town board): the posts, the patrols, the vans
  if (!POJ2.on || !MAPCAP.city) return; if (!W.poj2) poj2Init(W); if (W.cycle % POJ2.every === 0) poj2Dorm(W);
  for (const V of W.veh) { if (!V.poj2) continue; if (!V.poj2.wolny && poj2Mine(W, V)) poj2Taken(W, V); else if (!V.poj2.wolny) poj2Drive(W, V); }
  if (W.calls && SVC2.on) { poj2Vans(W); poj2Calls(W); } }
const poj2Reg = () => { if (BRON.on && !PEDMODE.poj2) PEDMODE.poj2 = poj2Ped; };   // (skutki.js's table of modes: its module loads after this one)
function poj2Budz(W, id) {   // scenes and tests: the post's vehicle of row id awake in W.veh (its crew at it) — null: no such post here
  if (!POJ2.on || !MAPCAP.city) return null; if (!W.poj2) poj2Init(W); const D = W.poj2Dorm, V = W.veh.find((U) => U.poj2 && U.id === id) || D.find((U) => U.id === id);
  if (!V) return null; if (D.includes(V)) { W.poj2Dorm = D.filter((U) => U !== V); W.veh.push(V); poj2Crew(W, V); } return V; }
function poj2Mapa() {   // view_mapa_dane.js mapaFixed: the posts as the whole map's places [kind, name, x, y]
  if (!POJ2.on) return []; return poj2Posts().map((S) => ['poj2_' + S.id.toLowerCase(), S.name, S.x, S.y]); }
// ---- K in a police van (D1382): the jobs' table's row (zawody.js runs it — its stages jedz, zabierz, dowiez; the find and the taking-in here)
function poj2Find(W, d, V, o) {   // the nearest arrest no van took within ZAW.far b, else a patrol holds a man out of sight 14–40 b off
  const me = V.st, c = (W.calls || []).filter((q) => q.kind === 'suka' && !q.done && !q.job && Math.hypot(q.x - me.x, q.y - me.y) <= ZAW.far)
    .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.id - b.id)[0]; return c || poj2Zatrzymanie(W, me, 1); }
function poj2Wez(W, o, V) {   // stage zabierz 'zatrzymany': stopped by them, the officers lead them into your van's back → true when all are in
  const c = zawCall(W, o); if (!c) return 'zgubiony'; const L = W.peds.filter((p) => p.poj2 && p.poj2.c === c.id && p.mode === 'poj2');
  if (!L.length) { c.done = true; return V.poj2Zab === c.id && (V.poj2N || 0) > 0 ? true : 'pusto'; }
  if (Math.hypot(V.st.x - c.x, V.st.y - c.y) > ZAW.medR + 2 || Math.abs(V.st.v) > JOBS.stopV) return false; if (V.poj2Zab !== c.id) V.poj2N = 0; V.poj2Zab = c.id; V.poj2By = o.by; V.poj2Praca = W.cycle; return false; }
{ const z0 = ZAWV.zabierz; ZAWV.zabierz = function (W, o, P, V, a, d) { return a.kogo === 'zatrzymany' ? poj2Wez(W, o, V) : z0(W, o, P, V, a, d); }; }
const POJ2JOB = { id: 'suka', name: 'kurs więźniarki', veh: 'SUKA', flag: 'suka', zrodlo: 'suka', gdzie: 'więźniarce', find: poj2Find,
  etapy: [{ jedz: 'cel' }, { zabierz: { kogo: 'zatrzymany' } }, { dowiez: 'komisariat' }], pay: [60, 1], base: 2400, perB: 40, dowod: { zatrzymani: 1 },
  txt: POJT({ title: 'Więźniarka', offer: '„Suka” — przyjmij wezwanie patrolu: K', call: 'patrol trzyma zatrzymanego', gen: 'patrol zakuł człowieka na ulicy',
    take: 'jedź po zatrzymanego', zabierz: 'stań przy patrolu — wprowadzają go do tyłu', dowiez: 'wieź na komisariat', done: 'zatrzymany w areszcie',
    wreck: 'więźniarka rozbita', ring: ['ZATRZYMANY', 'KOMISARIAT'] }),
  why: ZAWWHY({ pusto: 'nikogo już tam nie ma', zgubiony: 'patrol już odjechał' }),
  radio: ['Policja przewiozła zatrzymanego — {place}. W więźniarce, jak mówią, zawsze jest miejsce.', '{Place}: „suka” na sygnale. Zatrzymany twierdzi, że on tylko stał.'],
  gate: () => POJ2.on && ZAW.on && MAPCAP.city && MAPCAP.jobs && ZAWBOARDS.includes(MAPNOW.id) && !!poj2Kom() };
JOBDEFS.push(POJ2JOB);
