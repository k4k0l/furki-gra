// @furki rank=867 core
// @furki export=POJ,POJROWS,POJIDS,pojMix,pojMotoHit,pojThrowTo,pojMotoRider,stepPojazdy,pojNowy,pojRow
// @furki switch=POJAZDY url=pojazdy default=on z=Z388,Z381 d=D660 v=v260 — POJAZDY=0: no hearse, TV van, food truck nor motorcyclists in the town's traffic
// @furki switch=POJAZDY — nor on its calls (the rows stay in VT: a scene can still put one down); a motorbike hit is a car hit; the traces are v258's
// @furki phase=stepPojazdy | F6 ruch uliczny i służby | miasto | M8 (zpoj, D660–D663): motocykl po upadku (leży, wstaje pod graczem), wezwania karawanu, wozu TV i food trucka (pojazdy_zad.js)
// furki — M8 „Pojazdy jako dane” (docs/plan-mechaniki.md §3 M8, v260; Michał 22.12, docs/plan-2212.md: Z388 „zaproponuj kolejne pojazdy i je zaimplementuj”
// — karawan (zabiera ciała, para z karetką), wóz transmisyjny TV (przyjeżdża na rozróbę), food truck z kebabem; Z381 „motocykliści — nieliczni”; D660, OWN).
// A vehicle is a ROW of VT (model.js and the eleven `Object.assign(VT, …)`), here with the fields M8 adds:
//   klasa — what it drives like (p: a profile of model.js PARAMS; moc: its own power curve made from one — `od` the profile, `a` its thrust, `k` its
//     drag — both × 1.35 for the motorbike: the sports car's top speed, reached sooner; the gearbox of automat.js reads it as any profile), m (mass, a car ≈ 1), L × W (b);
//   deco — its drawing's recipe (view_pojazdy.js POJDECO: a body profile as view_cars.js CARBODY and a list of painted parts — new rows only; the
//     old vehicles keep their code in view_actors.js); siedzenia — seats (the driver first); zadanie — its job's row (pojazdy_zad.js: the town's
//     calls it answers and the player's K); ruch — { waga, plansze }: its share of the ordinary cars the town's traffic is born with, per board;
//   rampa, skret — the automatic's pedal ramp (s, automat.js AUTO.RAMP) and its smallest circle's share (jazda.js JAZDA.RADIUS); dowod — what the
//     table test proves of it (mech_pojazdy_test.js).
// The mix (pojMix): a car of the traffic is born as before — the same draw of W.R() picks B, C or D — and then, by a hash of its uid and the
// world's seed (never a draw), a row of this table may take its place with its waga: the town's draws stay where they were (the test counts them).
// A motorbike (Z381): a light row in the traffic, rideable (E as any car); hit by a car or into a wall over MOTO.fall, its rider flies off — a
// puppet of the traffic's (reakcja.js reagFling, the bike's way and speed), a player thrown ahead and knocked down — and the bike lies on its
// side until someone picks it up (E). The rider sits upright on it (view_pojazdy.js: M7's figure in the pose 'siedzi' when zlud's ludzie.js is
// there, else the old figure from above).
// zpoj fix (the review of 24.12, D667 → a cause): a vehicle M8 puts down (the food truck parked for a player — pojazdy_zad.js; a scene's) took
// W.nextUid, so every car of the traffic born after it had a number one higher — another driver (traits.js drvOf), other mistakes (jx_zones.js),
// other turns: the whole town reshuffled by a food truck 70 b away (no bus reached „Blokowisko, Bloków” in seed 7, zport_test) — kit_town.js's v251
// lesson. Its own numbers past the traffic's: POJ.uid (5e6; jobs 1e6, the wedding 2e6, the venues 3e6, the modes 3.6e6, the kit 4e6).
const POJ = { on: CITYSW('pojazdy', typeof FURKI_POJAZDY !== 'undefined' ? FURKI_POJAZDY : true), from: ['B', 'C', 'D'], uid: 5e6,
  moto: { fall: 0.05, wall: 0.06, ruch: 0.25, lift: 0.05, ahead: 0.5, per: 6, down: 70, hurt: 12, lie: 46 } };   // (fall/wall/ruch — traffic on traffic: b/c;
  // lie: steps until it rests)
Object.assign(RND, { POJ: 104, POJM: 105 });   // (rnd.js: the mix's own stream, the falls')
const POJB = { sklepy: Object.values(MAPREG).filter((m) => m.caps.city && m.caps.jobs).map((m) => m.id),   // the boards, asked of the registry (map_registry.js; z233):
  ruch: Object.values(MAPREG).filter((m) => m.caps.townTraffic).map((m) => m.id) };   // a town with shop fronts and jobs — every town's traffic (the village's too)
const POJROWS = {
  KARAWAN: { name: 'karawan', p: 'C', L: 1.12, W: 0.46, col: 'karawan', m: 1.9, karawan: true, drive: 'rwd', deco: 'karawan', siedzenia: 2, zadanie: 'karawan',
    ruch: { waga: 0.025, plansze: POJB.sklepy }, rampa: 1.2, skret: 1.4, dowod: { jedzie: true, zadanie: 'karawan' } },
  TVVAN: { name: 'wóz transmisyjny TV', p: 'C', L: 1.22, W: 0.5, col: 'tv', m: 2.2, tv: true, drive: 'rwd', deco: 'tv', siedzenia: 3, zadanie: 'tv',
    ruch: { waga: 0.02, plansze: POJB.sklepy }, rampa: 1.2, skret: 1.45, dowod: { jedzie: true, zadanie: 'tv' } },
  KEBAB: { name: 'food truck z kebabem', p: 'C', L: 1.3, W: 0.52, col: 'kebab', m: 2.4, kebab: true, drive: 'rwd', deco: 'kebab', siedzenia: 2, zadanie: 'kebab',
    ruch: { waga: 0.02, plansze: POJB.ruch }, rampa: 1.2, skret: 1.5, dowod: { jedzie: true, zadanie: 'kebab' } },
  MOTO: { name: 'motocykl', p: 'MOTO', L: 0.46, W: 0.18, col: 'moto', m: 0.25, moto: true, drive: 'rwd', deco: 'moto', siedzenia: 1, moc: { od: 'A', a: 1.35, k: 1.35 }, nitro: 2,
    ruch: { waga: 0.04, plansze: POJB.ruch }, rampa: 0.6, skret: 0.7, dowod: { jedzie: true, upadek: true } } };
const POJIDS = Object.keys(POJROWS);
for (const id of POJIDS) { const r = POJROWS[id];
  if (r.moc && PARAMS[r.moc.od]) { const b = PARAMS[r.moc.od]; PARAMS[id] = { ...b, a: b.a * r.moc.a, k: b.k * r.moc.k, kt: (b.kt || 0) * r.moc.k }; }   // (its steer object stays the profile's: the
  // gearbox and the turn read the profile it is made from — jazda.js JAZDA.bySteer)
  VT[id] = r; if (r.rampa) AUTO.RAMP[id] = r.rampa; if (r.skret) JAZDA.RADIUS[id] = r.skret; }
const pojRow = (V) => (V && V.t && (POJROWS[V.id] === V.t || (V.t.base && POJROWS[V.id] === V.t.base)) ? V.t : null);   // a vehicle of this table (its row), else null
const pojBoard = () => (MAPNOW && MAPNOW.id) || 'osiedle';
function pojMix(W, m, uid) {   // traffic_spawn.js spawnTraffic: the model the traffic's draw picked → it, or a row of this table (no draw: a hash of the uid)
  if (!POJ.on || !MAPCAP.city || !POJ.from.includes(m)) return m; const u = u01(h32(RND.POJ, W.seed | 0, uid | 0)), b = pojBoard(); let a = 0;
  for (const id of POJIDS) { const r = POJROWS[id].ruch; if (!r || !r.waga || !r.plansze.includes(b)) continue; a += r.waga; if (u < a) return id; }
  return m; }
function pojNowy(W, id, x, y, h, o = {}) {   // scenes and tests: a vehicle of row id at (x, y) facing h — parked (o.ai: the traffic's driver on a lane d)
  const t = VT[id]; if (!t) return null;
  const V = { uid: POJ.uid + (W.pojUid = (W.pojUid || 0) + 1), id, t, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', ...(o.ai ? { ai: { lane: 0, d: o.ai,
    turn: null, arc: null, wait: 0, hit: 0, cruise: o.cruise || 0.12 } } : {}) };
  W.veh.push(V); return V; }
// ---- the motorbike (Z381)
const motoDriver = (W, V) => W.players.find((Q) => Q.car === V && !Q.foot) || null;
function pojMotoRider(W, V) {   // who sits on bike V: 'gracz', 'ruch' (the traffic's rider), or null (parked, lying, nobody)
  if (!V || !V.t.moto || V.lezy || V.state === 'wreck') return null; if (motoDriver(W, V)) return 'gracz';
  return V.ai || V.jezdziec ? 'ruch' : null; }   // (V.jezdziec: a guest's copy — the host's frame, pojazdy NETF)
function pojThrowTo(x, y, ux, uy, far, r) {   // zpoj fix (review 24.12): where a thrown rider lands — from the bike along (ux, uy) up to far, in steps of
  // ≤ 0.08 b, stopping at the last point clear of every fixed box (r: his radius); before, the far point was pushed out of a building by its nearest
  // face, so a rider thrown into a wall landed on its far side (20 of 25 buildings)
  const n = Math.max(1, Math.ceil(far / 0.08)), hit = (px, py) => fixedNear(px - r, py - r, px + r, py + r).some((F) => px > F.x0 - r && px < F.x1 + r && py > F.y0 - r
    && py < F.y1 + r); let bx = x, by = y;
  for (let k = 1; k <= n; k++) { const px = x + ux * far * k / n, py = y + uy * far * k / n; if (hit(px, py)) break; bx = px; by = py; }
  return [bx, by]; }
function pojMotoHit(W, V, u, dx, dy) {   // collide.js: bike V took a blow u (b/c) along (dx, dy) — over the threshold its rider flies off, the bike falls
  if (!POJ.on || !W || !V || !V.t.moto || V.lezy || V.state === 'wreck' || !(u >= POJ.moto.fall)) return false;   // (zpoj fix: a touch under fall — a bump, no fall)
  const P = motoDriver(W, V), ruch = !P && V.ai && !V.svc && !V.cop; if (!P && !ruch) return false;
  const vx = Math.sin(V.st.phi * D2R) * V.st.v + dx * u, vy = Math.cos(V.st.phi * D2R) * V.st.v + dy * u, sp = Math.hypot(vx, vy) || 1e-6;
  const M = POJ.moto, far = M.ahead + sp * M.per, ux = vx / sp, uy = vy / sp;
  if (P) { const [x, y] = pushOutCircle(...pojThrowTo(V.st.x, V.st.y, ux, uy, far, 0.1), 0.1, W);   // (cast from the bike: he stops at the first wall)
    P.foot = { x, y, heading: Math.atan2(ux, uy) / D2R, walking: false, down: M.down }; P.entering = null; P.hp = Math.max(1, (P.hp ?? 100) - Math.round(M.hurt * Math.min(3, u / 0.06)));
    W.sfx.push({ type: 'knock', to: P.id }); event(W, 'hit', 'spadasz z motocykla!', P.id); }
  else { const p = driverOut(W, V, 'walk'); V.pojRider = p;   // (born at the bike's side — z162: no one appears from nothing; the puppet carries him off)
    V.driverDead = W.cycle;   // (veh_left.js: nobody comes back for it — gone out of sight in time)
    const k = 0.8 + 0.4 * u01(h32(RND.POJM, W.seed | 0, V.uid | 0, W.cycle)); reagFling(W, p, M.lift + u * 0.6, vx * k, vy * k); }
  V.lezy = Math.max(1, W.cycle); V.lezyH = u01(h32(RND.POJM, V.uid | 0, W.cycle)) < 0.5 ? -1 : 1; V.st.w = clamp((V.st.w || 0) + V.lezyH * 2, -3, 3);
  event(W, 'veh', `motocykl się przewraca — ${P ? 'jeździec' : 'motocyklista'} leci jak kukiełka`); return true; }
function stepPojazdy(W) {   // sim.js tick, after the town's services: a lying bike slides to rest and stands up under whoever gets on it; the rows' calls
  for (const V of W.veh) { if (!V.lezy || !V.t.moto) continue;
    if (motoDriver(W, V) || V.ai) { V.lezy = 0; V.lezyH = 0; V.pojRider = null; delete V.driverDead; continue; }   // (E on a lying bike: you pick it up and ride; its rider
    // back on it — drivers.js retake: he rides back into his lane)
    if (W.cycle - V.lezy < POJ.moto.lie) V.st.v *= 0.85; else V.st.v = 0;
    const p = V.pojRider; if (!p) continue; if (!W.peds.includes(p) || p.mode === 'dead' || p.mode === 'gone' || p.car !== V) { V.pojRider = null; continue; }
    if (W.cycle - V.lezy > POJ.moto.lie && !p.hoseR && ['walk', 'idle', 'panic', 'flee'].includes(p.mode)) request(W, p, 'back'); }   // D660: up again, he walks
    // back to his bike, picks it up and rides on (a fallen bike in a lane held the queue behind it for good — z335_most_test)
  if (POJ.on && MAPCAP.city && typeof pojZadStep === 'function') pojZadStep(W);   // (pojazdy_zad.js: the hearse's, the TV van's, the food truck's calls)
  if (NITRO.on && MAPCAP.city) nitroCans(W);   // (nitro.js: the canisters by the kerbs)
  if (typeof poj2Step === 'function') poj2Step(W); }   // Z388 (zpojazdy, D1380): the quad, the golf cart, the police van, the crane, the camper (pojazdy2.js)
// ---- the network: what a guest's copy lacks — per vehicle in his view [net id, zones' code (strefy.js), flags: 1 nitro burning, 2 a bike lying
// (4 its side), 8 a bike with a traffic rider, 16·n its nitro charges]; sent when it changed, all once a second (NETF rows; one never told and all 0: none); never read by the step
const pojSig = (V) => { const z = typeof strefyCode === 'function' ? strefyCode(V) : 0, f = (V.nitro && V.nitro.t > 0 ? 1 : 0) | (V.lezy ? 2 : 0)
  | (V.lezyH > 0 ? 4 : 0) | (V.t.moto && V.ai && !V.lezy ? 8 : 0) | (V.nitro ? Math.min(7, V.nitro.n) << 4 : 0); return [z, f]; };
const POJNZ = new WeakSet();   // (the vehicles that ever had something to tell: the rest never in the frame, not even once a second)
// zpoj fix (the review of 24.12, z231 — the host's cost per step 5.02 ms against 5 on the zatoka with 8 players): every guest's frame went over
// all of W.veh and coded each vehicle's zones again. Now once a step (W.cycle) the vehicles with something to tell and their signatures are
// listed (pojNetList), and a guest's frame looks only at those in his view — the same rows, in the same order.
const POJNET = new WeakMap();   // (per world: the step's list — not in W, nothing of it saved or sent)
function pojNetList(W) { const VL = W.veh || [], L = POJNET.get(W); if (L && L.c === W.cycle && L.n === VL.length) return L.v; const v = [];   // (W.veh: none in a
  // test's bare world — z227_hedges_test, railx_test ask every NETF entry of one)
  for (const V of VL) { if (!V.st) continue; const [z, f] = pojSig(V); if (z || f) POJNZ.add(V); else if (!POJNZ.has(V)) continue; v.push([V, z, f, `${z}|${f}`]); }
  v.by = new Map(v.map((e) => [e[0], e])); POJNET.set(W, { c: W.cycle, n: VL.length, v }); return v; }   // (zwyd: by — its entries by car)
NETF.add({ key: 'pj', name: 'pojazdy', rows: (W, id, c) => { const out = [], L = pojNetList(W);   // zwyd: the cars in his view (town.mjs c.vehN, the list's
  if (c.vehN && L.by && L.by.size === L.length) { for (const V of c.vehN) { const e = L.by.get(V); if (!e || !c.near(V.st.x, V.st.y)) continue;   // order) looked up
    const n = c.nid(V); out.push([n, e[3], [n, e[1], e[2]]]); } return out; }   // in the step's list — the same rows in the same order
  for (const [V, z, f, sig] of L) { if (!c.near(V.st.x, V.st.y)) continue; const n = c.nid(V); out.push([n, sig, [n, z, f]]); } return out; },
  quiet: (k, sig) => sig === '0|0',
  apply: (W, d) => { const by = W.byNid || new Map(); for (const r of Array.isArray(d) ? d : []) { const V = by.get(r[0]); if (!V || !V.st || !V.t) continue;
    if (typeof strefyUncode === 'function') strefyUncode(V, r[1] | 0); const f = r[2] | 0; if (f & 1 || f >> 4) { V.nitro = V.nitro || { n: 0, t: 0 }; V.nitro.t = f & 1; V.nitro.n = (f >> 4) & 7; }
    else if (V.nitro) { V.nitro.t = 0; V.nitro.n = 0; } V.lezy = f & 2 ? V.lezy || 1 : 0; V.lezyH = f & 4 ? 1 : -1; V.jezdziec = !!(f & 8); } } });
