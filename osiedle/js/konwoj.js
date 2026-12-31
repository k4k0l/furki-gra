// @furki rank=876 core
// @furki export=KONWOJ,KONROW,konwojPlaces,konwojArm,konwojStart,stepKonwoj,konwojSlow,konwojCur,konwojVan,konwojEsc,konwojFrame,konwojApply,konwojStop
// @furki export=konwojDoors,konwojHeld
// @furki switch=KONWOJ url=konwoj default=on z=Z414 d=D1340 v=v271 — KONWOJ=0: no cash convoy — the page arms nothing, no van, no bags (the town as v270)
// @furki phase=stepKonwoj | F7 piesi | miasto | Z414 (zkonwoj, D1340–D1344): bez W.konwoj nic; konwój z kasą — furgonetka, eskorta, worki, dziupla, wypłata
// furki — Z414 „skok na konwój z kasą” (P5 of docs/plan-2212.md, accepted by Michał 22.12: „Przyjmuję też wszystkie twoje pomysły!”; M3 zawody +
// M6 tryby, docs/plan-mechaniki.md §3: „etapy zatrzymaj → zabierz łup → dowieź (eskortuj dla eskorty). Współpraca albo zdrada to część M6”;
// zkonwoj, D1340–D1344, OWN). A TIMED EVENT of the town, one row of data (KONROW: its places from the board's data, its stages, its words, its
// pay) run by the town's own machinery: an armoured cash van (VT.KASA — heavy, KONWOJ.armour of every hit or crash counts) drives from the
// bank (the board's KANTOR / BANK front farthest from the depot) to the depot (the MPO depot's kerb, zawody.js zawPlaces) as a service unit
// on its leg (services.js svcTrip / svcAtSpot: the shared net, the lights, the queues — as the wedding's convoy, events_wed.js), two escort
// cars behind it on the same leg (the police's radiowóz; in the network game with the police off — Z471 — the private guards' VT.OCHRONA).
// The stages (KONROW.etapy): zatrzymaj — ram it, shoot it (KONWOJ.stopDmg), shoot its tyres (opony.js oponyBad — branch zopony; none: no
// tyres) or block it (it stands KONWOJ.blockT steps with a player within KONWOJ.blockR b): its driver flees, it stands; the first of these
// is an attack — the escort leaves its leg and goes for the attacker with the police's own AI (police.js V.cop chase: copControl, its crew
// out on foot; the police raise the attacker's wanted level by KONWOJ.wanted — none with the police off: the guards come all the same);
// wysadz — the rear doors: a blast by it (a rocket, a grenade, a car blowing up), the van shot to KONWOJ.doorDmg standing, or its wreck;
// zabierz — KONWOJ.bags cash bags spill out behind it: physical, on the ground, picked up on foot by walking over one (anyone's), carried
// (each one slows the walk by KONWOJ.slow — konwojSlow, sim.js walkStep — and rides along in a car), dropped where their holder dies or is
// knocked down (a punch, a car — so one player can take them off another), taken back when he is arrested; dowiez — to the hideout
// („dziupla”, the board's kerb farthest from both — data): each bag delivered pays KONWOJ.zl, split equally between the living players
// within KONWOJ.crewR b of the hideout (the crew: share it — or kill your partner first and keep it all); points as money (P.score, the
// score table: view_bots.js). The van at the depot with its doors shut, every bag delivered or taken back, or KONWOJ.max steps: the end.
// When: only in a world the page or the room ARMED (konwojArm: ui.js, town.mjs opts.konwoj) — KONWOJ.first steps after the start, then
// KONWOJ.every after each end; a bare newWorld has no W.konwoj, so the golden traces, the scenes and every headless test step as before
// (nothing here runs, sim.js tick: `if (W.konwoj)`). konwojStart(W, force): the scenes and the tests (force: born in view too).
// The network: NETF 'kj' (the bags, the stage, the payouts) — the guest's copy draws them and predicts his own slower walk (konwojSlow).
const KONWOJ = { on: CITYSW('konwoj', typeof FURKI_KONWOJ !== 'undefined' ? FURKI_KONWOJ : true), first: 2760, every: 11040, retry: 25, max: 13800, keep: 6900,
  cruise: 0.1, catchUp: 1.5, wait: 5, lag: 9, waitV: 0.35, gap: 2, escort: 2, armour: 0.35, stopDmg: 0.3, doorDmg: 0.7, blastR: 2.6, blockT: 115, blockR: 2.6, attackR: 12,
  bags: 4, zl: 1000, hideFar: 170, pickR: 0.55, slow: 0.14, slowMin: 0.5, hideR: 2.6, crewR: 5, wanted: 2, work: 400, uid: 3e6 };
const KONROW = { id: 'konwoj', name: 'skok na konwój z kasą', veh: 'KASA', eskorta: { policja: 'POLICE', ochrona: 'OCHRONA' },
  miejsca: { bank: ['BANK', 'KANTOR', 'KASYNO'], zajezdnia: 'zlom', dziupla: 'najdalej' },
  etapy: [{ zatrzymaj: ['taran', 'strzal', 'opony', 'blokada'] }, { wysadz: ['wybuch', 'zniszczenie'] }, { zabierz: 'worki' }, { dowiez: 'dziupla' }],
  txt: { start: 'KONWÓJ Z KASĄ wyjeżdża spod {bank} ({ulica}) do zajezdni — zatrzymaj go, wysadź tylne drzwi, worki do dziupli ({dziupla}); mapa M',
    atak: 'napad na konwój! {eskorta} rusza na ciebie', stop: 'konwój stoi — kierowca ucieka. Teraz tylne drzwi: rakieta, granat albo ołów',
    drzwi: 'tylne drzwi wyrwane — {n} {worki} z kasą na ulicy! Bierz i do dziupli ({dziupla})', bierz: 'masz worek z kasą ({n}) — ciężki, idziesz wolniej',
    upusc: 'upuściłeś worki z kasą', zabrane: 'worki z kasą zabrane przy aresztowaniu', wpada: 'worek w dziupli: +{zl} zł{dla}',
    koniec: { skok: 'skok udany — w dziupli {zl} zł', dowieziony: 'konwój dojechał do zajezdni — kasa bezpieczna, tym razem', odzyskane: 'worki odzyskane — skok nieudany',
      czas: 'konwój zniknął z radaru — po skoku' } },
  wanted: 'napad na konwój z kasą', plansze: ['zatoka'] };   // (the places from any board's data; the rows' boards: the default one, zatoka)
Object.assign(VT, { KASA: { name: 'konwój z kasą', p: 'C', L: 1.3, W: 0.56, col: 'kasa', m: 3.6, kasa: true, drive: 'rwd' },
  OCHRONA: { name: 'ochrona konwoju', p: 'B', L: 0.95, W: 0.45, col: 'ochrona', m: 1.2, ochrona: true, drive: 'rwd' } });
SVC.work.konwoj = KONWOJ.work;   // (its stand at the depot: svcRun counts it down, then it drives off as traffic)
const KONBASE = { kind: 'konwoj', town: true, name: '' }, KONST = ['jedzie', 'stoi', 'otwarty', 'koniec'], KONWHY = ['', 'skok', 'dowieziony', 'odzyskane', 'czas'];
const konTxt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? String(o[k]) : m));
const konwojCur = (W) => (W && W.konwoj && W.konwoj.cur) || null;
const konwojVan = (W, K = konwojCur(W)) => (K ? W.veh.find((V) => V.uid === K.van) || null : null);
const konwojEsc = (W, K = konwojCur(W)) => (K ? W.veh.filter((V) => K.esc.includes(V.uid)) : []);
const konwojHeld = (W, id, K = konwojCur(W)) => (K ? K.bags.filter((b) => !b.done && b.h === id).length : 0);
const konMine = (W, V) => W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
const konFlat = (V) => typeof oponyBad === 'function' && oponyBad(V);   // zopony (Z477): a shot tyre stops it (no tyres in this core: never)
let KONPL = null;   // the board's three places, once per map: { bank, zajezdnia, dziupla } — kerb spots (jobs.js jobSpot) with names — or null
function konwojPlaces() { if (KONPL && KONPL.city === MAPNOW.id) return KONPL.pl;
  KONPL = { city: MAPNOW.id, pl: null }; if (!MAPCAP.city || !KONROW.plansze.includes(MAPNOW.id) || typeof zawPlaces !== 'function' || typeof jobSpot !== 'function') return null;
  const Z = zawPlaces(), dep = Z && Z.zlom; if (!dep) return null;
  const front = (F) => { const f = F.front, mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2;
    return f.side === 'N' ? [mx, F.y1] : f.side === 'S' ? [mx, F.y0] : f.side === 'E' ? [F.x1, my] : [F.x0, my]; };
  let bank = null;
  for (const nm of KONROW.miejsca.bank) { const L = FIXED.filter((F) => F.kind === 'building' && F.front && F.front.name === nm)
    .map((F) => [F, Math.hypot((F.x0 + F.x1) / 2 - dep.x, (F.y0 + F.y1) / 2 - dep.y)]).sort((a, b) => b[1] - a[1]);
    for (const [F] of L) { const [x, y] = front(F), s = jobSpot(x, y); if (s) { bank = { ...s, short: nm }; break; } } if (bank) break; }
  if (!bank) return null; let best = null;   // the hideout: the kerb of a lot farthest from the bank and the depot both, neither farther than KONWOJ.hideFar b,
  // by a plain street (no bridge, no ring road) — data only, the same on every page
  for (const l of LOTS) { if (l.park || l.market) continue; const x = (l.x0 + l.x1) / 2, y = (l.y0 + l.y1) / 2, dB = Math.hypot(x - bank.x, y - bank.y), dD = Math.hypot(x - dep.x, y - dep.y);
    const d = Math.min(dB, dD); if ((best && d <= best[0]) || Math.max(dB, dD) > KONWOJ.hideFar) continue; const s = jobSpot(x, l.y1);
    if (s && !/most|obwodnica|wiadukt/i.test(s.name)) best = [d, s]; }
  if (!best) return null;
  KONPL.pl = { bank, zajezdnia: { ...dep, short: 'ZAJEZDNIA' }, dziupla: { ...best[1], short: 'DZIUPLA' } }; return KONPL.pl; }
function konwojArm(W, first = KONWOJ.first) {   // the page (ui.js) and the room (town.mjs opts.konwoj): the town's cash convoy on its clock — W.konwoj, or none
  if (!W || !KONWOJ.on || !konwojPlaces()) return null; W.konwoj = W.konwoj || { arm: true, next: W.cycle + first, n: 0, cur: null }; return W.konwoj; }
function konSpots(W, A, force) {   // three places in one lane near the bank, one behind another, out of everyone's view (force: anywhere) — or null
  for (const [x0, y0, dd] of townSpots(W, { x: A.x, y: A.y, edges: A.e })) { const [dx, dy] = DIRS[dd], P = [];
    for (let k = 0; k <= KONWOJ.escort; k++) { const bx = x0 - dx * k * KONWOJ.gap, by = y0 - dy * k * KONWOJ.gap, [ox, oy] = cityLaneOff(dd, bx, by, 0), x = bx + ox, y = by + oy;
      const J = force ? junctionAhead(x, y, dd) : townSpotOK(W, x, y, dd); if (!J || J.dead || typeof J.i !== 'number' || (P.length && (J.i !== P[0][2].i || J.j !== P[0][2].j))) break;
      if (force && (wetRaw(x, y) || flyAt(x, y) || Math.hypot(J.x - x, J.y - y) < 3)) break;
      if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 1.8)) break; P.push([x, y, J]); }
    if (P.length === KONWOJ.escort + 1) return { P, d: dd }; }
  return null; }
function konwojStart(W, force = false) {   // the convoy now: the van and its escort on their leg to the depot (force: the scenes, the tests) → the instance or null
  if (!KONWOJ.on) return null; const PL = konwojPlaces(); if (!PL || !SVC2.on) return null; const S = konSpots(W, PL.bank, force); if (!S) return null;
  const K0 = W.konwoj || (W.konwoj = { arm: false, next: Infinity, n: 0, cur: null }); if (K0.cur) return K0.cur; const n = ++K0.n, E0 = PL.zajezdnia.e[0], h = DIRS[S.d][2];
  const off = W.police === 'off', esc = off ? KONROW.eskorta.ochrona : KONROW.eskorta.policja, K = { id: n, st: 'jedzie', why: '', t0: W.cycle, c1: null, van: 0, esc: [],
    bags: [], paid: {}, by: null, dmg: 0, blockT: 0, off };
  const out = [];
  for (const [k, [x, y, J]] of S.P.entries()) { const edge = k ? wedEdge(E0, k) : E0, vt = k ? esc : KONROW.veh;
    const V = { id: vt, t: VT[vt], st: { v: KONWOJ.cruise * 0.5, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok',
      ai: { lane: 0, d: S.d, turn: null, arc: null, wait: 0, hit: 0, cruise: KONWOJ.cruise }, konK: k, uid: KONWOJ.uid + n * 8 + k,
      svc: { call: { id: 'kj' + n, kind: 'konwoj', x: PL.zajezdnia.x, y: PL.zajezdnia.y, edges: [edge], edge, ref: null }, base: KONBASE, phase: 'out', t0: W.cycle, ev: 'kj' + n } };
    V.ai.taste = cityTaste(W, V); if (!svcTrip(W, V, J.i, J.j, S.d)) return null; out.push(V); }
  W.veh.push(...out); K.van = out[0].uid; K.esc = out.slice(1).map((V) => V.uid); K0.cur = K;
  event(W, 'pick', konTxt(KONROW.txt.start, { bank: PL.bank.short, ulica: PL.bank.name, dziupla: PL.dziupla.name })); W.sfx.push({ type: 'siren', w: 'svc' }); return K; }
function konAttacker(W, V) {   // the player who did it: the nearest living one within KONWOJ.attackR b of the van (its driver's view — no blame in the hit itself)
  let best = null, bd = KONWOJ.attackR; for (const Q of W.players) { if (Q.dead > 0 || Q.busted > 0) continue; const q = posOf(W, Q), d = Math.hypot(q.x - V.st.x, q.y - V.st.y);
    if (d < bd) { bd = d; best = Q; } } return best; }
function konAlarm(W, K, P, why) {   // an attack: the escort goes for P (the police's AI — police.js V.cop chase); the police raise his level
  if (K.by != null || !P) return; K.by = P.id; if (!K.off && !polOf(W).off) raiseWanted(W, KONWOJ.wanted, KONROW.wanted, P);
  for (const V of konwojEsc(W, K)) { if (V.state === 'wreck' || konMine(W, V)) continue; lockDrop(W, V); V.ai = null; V.svc = null;
    V.cop = { mode: 'chase', crew: POLICE.crew, stuckT: 0, revT: 0, target: P.id, ...(POLICE.cap && typeof copUnitNew === 'function' ? { u: copUnitNew(W) } : {}) }; }
  event(W, 'wanted', konTxt(KONROW.txt.atak, { eskorta: K.off ? 'ochrona' : 'eskorta policji' }) + ` (${why})`, P.id); }
function konwojStop(W, K, why, P) {   // zatrzymaj: the van stands, its driver runs (the escort: konAlarm)
  const V = konwojVan(W, K); if (!V || K.st !== 'jedzie') return; K.st = 'stoi'; K.stopWhy = why; konAlarm(W, K, P, why);
  if (V.ai && !konMine(W, V)) { const p = driverOut(W, V, 'walk'); reroute(p); if (request(W, p, 'panic')) { p.from = [V.st.x, V.st.y]; p.timer = REACT2.panicT; p.walking = true; } }
  V.svc = null; event(W, 'door', KONROW.txt.stop); }
function konwojDoors(W, K) {   // wysadz: the rear doors off — the bags out behind it, on free ground
  const V = konwojVan(W, K); if (!V || K.st === 'otwarty' || K.st === 'koniec') return; if (K.st === 'jedzie') konwojStop(W, K, 'wybuch', konAttacker(W, V));
  K.st = 'otwarty'; K.c1 = W.cycle; const a = V.st.heading * D2R, back = V.t.L / 2 + 0.45, PL = konwojPlaces();
  for (let i = 0; i < KONWOJ.bags; i++) { const side = (i - (KONWOJ.bags - 1) / 2) * 0.32, far = back + (i % 2) * 0.25;
    const [x, y] = pushOutCircle(V.st.x - Math.sin(a) * far + Math.cos(a) * side, V.st.y - Math.cos(a) * far - Math.sin(a) * side, 0.12, { veh: [] });
    K.bags.push({ k: i, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, h: null, done: false }); }
  W.sfx.push({ type: 'knock', x: V.st.x, y: V.st.y }); event(W, 'pick', konTxt(KONROW.txt.drzwi, { n: KONWOJ.bags, worki: odmLiczba(KONWOJ.bags, 'worek', 'worki', 'worków'), dziupla: PL.dziupla.name })); }
function konArmour(W, K, V) {   // VT.KASA: only KONWOJ.armour of each crash's and bullet's damage stays — and the attack it is
  const d0 = K.dmg || 0, h0 = K.hits || 0, d1 = V.dmg || 0, h1 = V.hits || 0;
  if (d1 > d0) V.dmg = d0 + (d1 - d0) * KONWOJ.armour; if (h1 > h0) V.hits = h0 + (h1 - h0) * KONWOJ.armour;
  const hit = d1 > d0 + 1e-9 || h1 > h0; K.dmg = V.dmg || 0; K.hits = V.hits || 0; return hit; }
function konEnd(W, K, why) {   // the end: the escort home (with the police off its guards called off the attacker), the cars gone unseen later
  if (K.st === 'koniec') return; K.st = 'koniec'; K.why = why; K.c2 = W.cycle; const PL = konwojPlaces();
  for (const V of [konwojVan(W, K), ...konwojEsc(W, K)]) { if (!V) continue; if (V.svc && V.ai) { V.svc.phase = 'back'; V.svc.call.done = true; V.ai.trip = null; V.ai.yieldT = 0; V.ai.stopT = 0; }
    if (V.cop && (K.off || polOf(W).off) && !konMine(W, V)) copGo(V); }
  if ((K.off || polOf(W).off) && K.by != null) { const P = playerById(W, K.by); if (P && P.id === K.by) callOff(W, posOf(W, P), P); }
  const zl = Object.values(K.paid).reduce((s, v) => s + v, 0); event(W, 'pick', konTxt(KONROW.txt.koniec[why] || KONROW.txt.koniec.czas, { zl, dziupla: PL ? PL.dziupla.name : '' })); }
function konBags(W, K) {   // zabierz, dowiez: the bags follow their holders, fall where one dies or is knocked down, are taken back at an arrest, are delivered
  const PL = konwojPlaces(), D = PL.dziupla;
  for (const b of K.bags) { if (b.done || b.h == null) continue; const Q = playerById(W, b.h), ok = Q && Q.id === b.h;
    if (ok && Q.busted > 0) { b.done = true; b.lost = true; event(W, 'wanted', KONROW.txt.zabrane, Q.id); continue; }
    if (!ok || Q.dead > 0 || (Q.foot && Q.foot.down > 0)) { const q = ok ? posOf(W, Q) : { x: b.x, y: b.y }, s = (b.k - 1.5) * 0.3;
      const [x, y] = pushOutCircle(q.x + s, q.y + 0.2 * (b.k % 2 ? 1 : -1), 0.12, { veh: [] }); Object.assign(b, { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, h: null });
      if (ok && !b.said) { b.said = 1; event(W, 'door', KONROW.txt.upusc, Q.id); } continue; }
    const q = posOf(W, Q); b.x = Math.round(q.x * 1000) / 1000; b.y = Math.round(q.y * 1000) / 1000; b.said = 0;
    const slow = Q.foot || (Q.car && Math.abs(Q.car.st.v) < 0.06); if (!slow || Math.hypot(q.x - D.x, q.y - D.y) > KONWOJ.hideR) continue;
    b.done = true; const crew = W.players.filter((R) => !(R.dead > 0) && !(R.busted > 0) && (R === Q || Math.hypot(posOf(W, R).x - D.x, posOf(W, R).y - D.y) <= KONWOJ.crewR));
    const share = Math.floor(KONWOJ.zl / crew.length), rest = KONWOJ.zl - share * crew.length;
    for (const R of crew) { const z = share + (R === Q ? rest : 0); R.money = (R.money || 0) + z; R.score = (R.score || 0) + z; K.paid[R.id] = (K.paid[R.id] || 0) + z;
      W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: R.id }); }
    event(W, 'pick', konTxt(KONROW.txt.wpada, { zl: KONWOJ.zl, dla: crew.length > 1 ? ` — po ${share} zł na ${crew.length}` : '' })); }
  for (const b of K.bags) { if (b.done || b.h != null) continue;   // on foot over a bag lying: it is yours (the players in their order — one bag one player)
    for (const Q of W.players) { if (!Q.foot || Q.dead > 0 || Q.busted > 0 || Q.foot.down > 0 || Q.foot.roof) continue;
      if (Math.hypot(Q.foot.x - b.x, Q.foot.y - b.y) > KONWOJ.pickR) continue; b.h = Q.id; W.sfx.push({ type: 'pickup', to: Q.id });
      event(W, 'door', konTxt(KONROW.txt.bierz, { n: konwojHeld(W, Q.id, K) }), Q.id); break; } }
  if (K.bags.length && K.bags.every((b) => b.done)) konEnd(W, K, Object.keys(K.paid).length ? 'skok' : 'odzyskane'); }
function stepKonwoj(W) {   // sim.js tick, only in a world with W.konwoj (armed by the page or the room, or started by a scene): the clock, the van, the bags, the end
  const S = W.konwoj; if (!KONWOJ.on) return; const K = S.cur;
  if (!K) { if (S.arm && W.cycle >= S.next && W.players.length && (W.cycle - S.next) % KONWOJ.retry === 0) konwojStart(W, false); return; }
  if (K.st === 'koniec') { const L = [konwojVan(W, K), ...konwojEsc(W, K)].filter(Boolean);
    const gone = L.filter((V) => !konMine(W, V) && !V.cop && NEAR.out(W, V.st.x, V.st.y) && NEAR.of(W, V.st.x, V.st.y).d > CITYTRAF.ring); if (gone.length) vehRemove(W, gone, 'home');
    if (L.length === gone.length || W.cycle - K.c2 > KONWOJ.keep) { S.cur = null; S.next = W.cycle + KONWOJ.every; } return; }
  const V = konwojVan(W, K);
  if (!V) { konEnd(W, K, K.bags.some((b) => !b.done) ? 'czas' : 'odzyskane'); return; }
  const hit = konArmour(W, K, V);
  for (const U of [V, ...konwojEsc(W, K)]) if (U.svc && U.svc.phase === 'out') U.svc.t0 = W.cycle;   // (services_town.js: never „lost on its way” — SVC2.give — it crosses the board)
  if (K.st === 'jedzie') {
    if (V.svc && V.svc.phase === 'work') { konEnd(W, K, 'dowieziony'); return; }
    const P = hit || konFlat(V) || V.state !== 'ok' ? konAttacker(W, V) : null; if (hit && P) konAlarm(W, K, P, 'ostrzał albo taran');
    const near = W.players.find((Q) => { const q = posOf(W, Q); return !(Q.dead > 0) && Math.hypot(q.x - V.st.x, q.y - V.st.y) < V.t.L / 2 + KONWOJ.blockR; });
    K.blockT = Math.abs(V.st.v) < 0.01 && near ? K.blockT + 1 : 0;
    if (konFlat(V)) konwojStop(W, K, 'opony', P); else if (damageOf(V) >= KONWOJ.stopDmg || V.state !== 'ok') konwojStop(W, K, 'taran', P);
    else if (K.blockT >= KONWOJ.blockT) konwojStop(W, K, 'blokada', near);
    else { let lag = 0; for (const U of konwojEsc(W, K)) { if (!U.svc || !U.ai || U.svc.phase !== 'out') continue; const d = Math.hypot(U.st.x - V.st.x, U.st.y - V.st.y);
        lag = Math.max(lag, d - U.konK * KONWOJ.gap); U.ai.cruise = d > KONWOJ.wait + U.konK * KONWOJ.gap ? KONWOJ.cruise * KONWOJ.catchUp : KONWOJ.cruise; }
      if (V.ai) V.ai.cruise = lag > KONWOJ.lag ? KONWOJ.cruise * KONWOJ.waitV : KONWOJ.cruise; } }   // (the escort keeps up with the van, as the wedding's
  // guests with its first car; a light split them — the van crawls till they close up)
  if (K.st === 'stoi' || K.st === 'jedzie') {
    const a = V.st.heading * D2R, rx = V.st.x - Math.sin(a) * V.t.L / 2, ry = V.st.y - Math.cos(a) * V.t.L / 2;
    const blast = W.blasts.some((b) => b.t <= 2 && Math.hypot(b.x - rx, b.y - ry) < KONWOJ.blastR);
    if (V.state === 'wreck' || blast || (K.st === 'stoi' && damageOf(V) >= KONWOJ.doorDmg)) konwojDoors(W, K); }
  if (K.st === 'otwarty') { konBags(W, K); if (K.st === 'otwarty' && W.cycle - K.c1 > KONWOJ.keep) konEnd(W, K, Object.keys(K.paid).length ? 'skok' : 'czas'); }
  if (K.st !== 'koniec' && W.cycle - K.t0 > KONWOJ.max) konEnd(W, K, 'czas'); }
function konwojSlow(W, P) {   // sim.js walkStep (the host and the guest's prediction alike): each bag carried slows the walk
  const n = P ? konwojHeld(W, P.id) : 0; return n ? Math.max(KONWOJ.slowMin, 1 - KONWOJ.slow * n) : 1; }
// ---- the network: NETF 'kj' — [id, stage, why, by, bags (x·1000, y·1000, holder or -1, done), paid ([id, zł] …)] while a convoy is on; 0 once it is
// gone (the guest's copy forgets it). The van and the escort are cars of the frame (their types VT.KASA, VT.OCHRONA). Never read by the host's step.
function konwojFrame(W) { const K = konwojCur(W); if (!K) return null; const b = [];
  for (const q of K.bags) b.push(Math.round(q.x * 1000), Math.round(q.y * 1000), q.h == null ? -1 : q.h, q.done ? 1 : 0);
  return [K.id, KONST.indexOf(K.st), KONWHY.indexOf(K.why), K.by == null ? -1 : K.by, b, Object.entries(K.paid).map(([id, z]) => [+id, z])]; }
function konwojApply(W, d) {   // the guest (replicate.mjs): his copy's W.konwoj.cur from the frame (0: none)
  if (!Array.isArray(d)) { if (W.konwoj) W.konwoj.cur = null; return; } const [id, st, why, by, b, paid] = d, S = W.konwoj || (W.konwoj = { arm: false, next: Infinity, n: 0, cur: null });
  const bags = []; for (let i = 0; i + 3 < (b || []).length; i += 4) bags.push({ k: i / 4, x: b[i] / 1000, y: b[i + 1] / 1000, h: b[i + 2] < 0 ? null : b[i + 2], done: !!b[i + 3] });
  S.n = Math.max(S.n, id | 0); S.cur = { id, st: KONST[st] || 'jedzie', why: KONWHY[why] || '', by: by < 0 ? null : by, bags, paid: Object.fromEntries((paid || []).map(([k, z]) => [k, z])),
    van: 0, esc: [], net: true }; }
NETF.add({ key: 'kj', name: 'konwoj', on: (W) => !!W.konwoj, of: (W) => konwojFrame(W), send: (out) => out || 0, apply: (W, d) => konwojApply(W, d) });
