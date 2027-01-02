// @furki rank=868 core
// @furki export=POJZ,POJZROWS,pojZadStep,pojFind,pojSpot
// furki — M8 (zpoj, D663, OWN): the jobs of the new vehicles (pojazdy.js POJROWS `zadanie`) — the town's own and the player's, both as data of tables that
// exist: the town's calls (services.js W.calls, services_town.js: a unit is born out of sight, drives to the call's lane, works SVC.work steps, drives
// off — SVC2.veh names its vehicle) and the jobs' table (jobs.js JOBDEFS, M3 zawody.js: K in the vehicle, the stages' verbs ZAWV). Three kinds of call:
//   cialo — the hearse comes for the dead: a body still lying POJZ.wait steps after its ambulance call (the ambulance busy elsewhere, or late — the
//     „para z karetką”: what the paramedics did not take, the undertakers do); its two men in black carry them on a stretcher (crews.js medicWork, as
//     the ambulance's), the hearse drives off; on K — the nearest body, else an old man dies on a bench out of sight; to the morgue at the hospital.
//   tv — the TV van drives to a blast or a fire (one van for one place: none within POJZ.tvR for POJZ.tvGap steps); parked, its cameraman films
//     (view_pojazdy.js: the camera's lamp, REC); on K — the nearest fire or wreck, else a parked car catches fire out of sight: stand within
//     POJZ.film b of it still for `czas` s — and a blast on camera pays half again; the radio reads your report (radio_news.js, the row's words).
//   kebab — the food truck stands just inside a park, a square, a market or the beach, past its pavement, 15–55 b from a player (parked there out
//     of sight — off the road and off the walkers' way: a truck selling in a lane held the traffic behind it, D664; one within 45 b of him, a new one ~3 min after the last;
//     a unit of the town's services: SVC.units at most in the whole town, asleep ones too — D668) and
//     sells while a player is near: passers-by within reach come to its hatch and buy (the ice-cream van's buyers — icecream.js stepIcePed, mode
//     'ice': its hatch, its queue); its time over and out of everyone's sight it is gone; on K — a busy place, stand there and sell `n` kebabs.
// The patrols never pull over at these calls (c.cicho): the hearse's and the TV van's incident has its own (the ambulance's, the fire's), the kebab is none. Draws: h32 only (the places and the dead man) — never W.R, W.pR, W.xR.
const POJZ = { every: 23, wait: 600, tvR: 30, tvGap: 1800, kebabEvery: 460, kebabR: [15, 55], kebabNear: 45, film: 8, reach: 6, recruit: 30, buyers: 3, far: 90,
  give: 1500, near: 45, kinds: ['cialo', 'tv'], kebabGap: 4600, kebabLife: 3000, kebabSell: 30, kebabIn: 0.85 };   // (give: a call no unit took is dropped; near: only by a player —
// D664; kebabGap: steps between a player's food trucks, ~3 min; kebabLife: how long one stands, kebabSell: b — it sells while a player is that near)
Object.assign(SVC2.veh, { cialo: 'KARAWAN', tv: 'TVVAN' }); Object.assign(SVC.work, { cialo: 260, tv: 520 });
  // (D664: the food truck ~30 s — longer, the lane behind it queued)
for (const k of ['cialo', 'tv']) TOWNBASE[k] = { kind: k, town: true, name: '' };   // (services_town.js: a town unit's „base” — none, it drives off out of sight)
const POJSEEN = new WeakSet();   // (the blasts and fire calls the TV vans have looked at — beside the world, never in it)
const pojR = (W, ...k) => u01(h32(RND.POJ, W.seed | 0, ...k.map((v) => Math.round(v * 16))));
const pojOpen = (W, kind, x, y, r) => (W.calls || []).some((c) => c.kind === kind && (!c.done || W.cycle - (c.tDone ?? c.t) < POJZ.tvGap) && Math.hypot(c.x - x, c.y - y) < r);
function pojSpot(W, me, lo = POJZ.kebabR[0], hi = POJZ.kebabR[1]) {   // a busy place for a food truck lo–hi b from me, out of everyone's sight → [x, y] by a kerb, or null
  const L = LOTS.filter((l) => (l.park || l.plaza || l.market || l.beach) && !l.dgPiece).map((l) => [l, clamp(me.x, l.x0, l.x1), clamp(me.y, l.y0, l.y1)])
    .map(([l, x, y]) => [l, x, y, Math.hypot(x - me.x, y - me.y)]).filter((q) => q[3] >= lo && q[3] <= hi && NEAR.out(W, q[1], q[2], 2)).sort((a, b) => a[3] - b[3]);
  return L.length ? [L[0][1], L[0][2]] : null; }
const pojQuiet = (c) => { if (c) c.cicho = true; return c; };   // (the patrols do not pull over: the incident has its own call — the ambulance's, the fire's)
const pojMany = (W, kind) => W.calls.filter((c) => c.kind === kind && !c.done).length >= SVC.units;   // (as many open as units of a kind)
const pojNear = (W, x, y) => NEAR.of(W, x, y).d <= POJZ.near;   // (near a player: a call far off would only keep a unit's search busy)
function pojTownCalls(W) {   // every POJZ.every steps: the calls of the new kinds
  for (const c of W.calls) if (!c.done && !c.unit && !c.job && POJZ.kinds.includes(c.kind) && W.cycle - c.t > POJZ.give) c.done = true;   // D664: no unit came — dropped
  for (const c of W.calls) {   // the hearse: a body still there long after its ambulance call
    if (c.kind !== 'med' || c.karawan || W.cycle - c.t < POJZ.wait || (c.unit && c.unit.svc && c.unit.svc.phase === 'work')) continue; c.karawan = 1;
    if (!pojMany(W, 'cialo') && pojNear(W, c.x, c.y) && W.bodies.some((b) => !b.part && b.kind !== 'bit' && Math.hypot(b.x - c.x, b.y - c.y) < MEDIC.r)
      && !pojOpen(W, 'cialo', c.x, c.y, 3)) pojQuiet(addCall(W, 'cialo', c.x, c.y)); }
  for (const b of W.blasts) { if (POJSEEN.has(b)) continue; POJSEEN.add(b); if (!pojMany(W, 'tv') && pojNear(W, b.x, b.y) && !pojOpen(W, 'tv', b.x, b.y, POJZ.tvR))
    pojQuiet(addCall(W, 'tv', b.x, b.y)); }   // the TV van: a blast (zpoj fix, the review of 24.12: quiet too — the patrols pulled over at it)
  for (const c of W.calls) { if (c.kind !== 'fire' || c.done || POJSEEN.has(c)) continue; POJSEEN.add(c);
    if (!pojMany(W, 'tv') && pojNear(W, c.x, c.y) && !pojOpen(W, 'tv', c.x, c.y, POJZ.tvR)) pojQuiet(addCall(W, 'tv', c.x, c.y)); }   // …a fire
  if (W.cycle % POJZ.kebabEvery >= POJZ.every) return;   // the food truck: a player with none near him
  const all = W.veh.concat(W.pojDorm || []); let n = all.filter((V) => V.pojKebab).length;   // zpoj fix (D668): a parked food truck is a unit of the town's
  // services — at most SVC.units at a time in the whole town (asleep too), as the ambulance's pair; it was one for each player (8 with 8 players)
  for (const P of W.players) { if (n >= SVC.units) break; const me = posOf(W, P); if (!me || all.some((V) => V.t.kebab && Math.hypot(V.st.x - me.x, V.st.y - me.y) < POJZ.kebabNear)) continue;   // (asleep too)
    if (W.cycle - (P.pojKebT ?? -1e9) < POJZ.kebabGap) continue; const s = pojPark(W, me); if (!s) continue;   // (on the player: a departed page's id is no key — z231)
    const V = pojNowy(W, 'KEBAB', s[0], s[1], s[2]); V.pojKebab = { t: W.cycle, sold: 0 }; P.pojKebT = W.cycle; all.push(V); n++; } }   // (D664: parked on the pavement, not round him all the time)
function pojPark(W, me) {   // a food truck's stand: inside a park, a square, a market or the beach just past its pavement, 15–55 b from me, out of sight → [x, y, heading] or null
  const L = LOTS.filter((l) => (l.park || l.plaza || l.market || l.beach) && !l.dgPiece).map((l) => [l, Math.hypot(clamp(me.x, l.x0, l.x1) - me.x, clamp(me.y, l.y0, l.y1) - me.y)])
    .filter((q) => q[1] >= POJZ.kebabR[0] && q[1] <= POJZ.kebabR[1]).sort((a, b) => a[1] - b[1]);
  for (const [l] of L.slice(0, 6)) { const R = ringOf(l);
    const cx = (l.x0 + l.x1) / 2, cy = (l.y0 + l.y1) / 2;
    for (let k = 0; k < 4; k++) for (const t of [0.5, 0.3, 0.7]) { const [ax, ay] = R[k], [bx, by] = R[(k + 1) % 4], L = Math.hypot(bx - ax, by - ay) || 1;
      let nx = (by - ay) / L, ny = -(bx - ax) / L; if (nx * (cx - ax) + ny * (cy - ay) < 0) { nx = -nx; ny = -ny; }   // (into the lot, past the pavement: the walkers keep
      const x = ax + (bx - ax) * t + nx * POJZ.kebabIn, y = ay + (by - ay) * t + ny * POJZ.kebabIn, r = 0.75;   // their way — z225, city_peds)
      if (x < l.x0 || x > l.x1 || y < l.y0 || y > l.y1) continue; const h = Math.atan2(ax - bx, ay - by) / D2R;   // (its hatch to the right: the pavement's side)
      if (!NEAR.out(W, x, y, 2) || inWater(x, y) || fixedNear(x - r, y - r, x + r, y + r).some((F) => x > F.x0 - r && x < F.x1 + r && y > F.y0 - r && y < F.y1 + r)
        || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 2.2)) continue;
      return [x, y, h]; } }
  return null; }
function pojKebabs(W) {   // every step: the parked food trucks — selling while a player is near; their time over and out of sight, gone
  const go = [];
  for (const V of W.veh) { const K = V.pojKebab; if (!K) continue; if (V.ai || W.players.some((Q) => Q.car === V) || V.state === 'wreck') { V.pojKebab = null; V.tuneT = 0; continue; }
    if (W.cycle - K.t > POJZ.kebabLife) { V.tuneT = 0; if (NEAR.out(W, V.st.x, V.st.y, 2)) go.push(V); continue; }
    if (NEAR.of(W, V.st.x, V.st.y).d <= POJZ.kebabSell) { V.tuneT = 2; pojSell(W, V, K); } else V.tuneT = 0; }
  if (go.length) vehRemove(W, go, 'home'); }
function pojSell(W, V, rec) {   // a food truck selling (its hatch open: V.pojPraca): passers-by within reach to its hatch (icecream.js stepIcePed); → the sales this step
  V.pojPraca = W.cycle; let n = 0;
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (p.van !== V || p.icecream == null || p.kebabC === p.icecream) continue; p.kebabC = p.icecream; p.kebab = p.icecream; n++; }   // (bought)
  if (rec && n) rec.sold = (rec.sold || 0) + n; if (W.cycle % POJZ.recruit) return n; const [wx, wy] = windowOf(V); let q = W.peds.filter((p) => p.mode === 'ice' && p.van === V).length;
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (q >= POJZ.buyers) break; if (p.mode !== 'walk' || p.crew || p.driver || p.role || p.dog || p.zawSpr || p.lud || (p.iceDone || 0) > W.cycle
    || Math.hypot(p.x - wx, p.y - wy) > POJZ.reach) continue; if (pojR(W, p.x, p.y, W.cycle) < 0.5) continue;
    p.prevMode = 'walk'; request(W, p, 'ice'); p.van = V; p.buyT = 0; q++; }
  return n; }
function pojUnits(W) {   // every step: the town's units of the new kinds at work
  for (const V of W.veh) { const S = V.svc; if (!S || !S.call || !V.ai) continue; const k = S.call.kind;
    if (S.phase === 'work' && (k === 'tv' || k === 'cialo')) V.ai.stopT = 0;   // (parked to work on purpose — not a car stuck in a jam: z300)
    if ((k === 'tv' || k === 'cialo') && S.phase === 'work') { V.pojPraca = W.cycle;   // (the camera rolls; the undertakers carry — crews.js medicWork)
      if (S.medic && S.medic.a) for (const p of [S.medic.a, S.medic.b]) if (p && p.col !== 'zalobnik') p.col = 'zalobnik'; } } }   // (in black)
function pojZadStep(W) {   // pojazdy.js stepPojazdy (a town board, POJ.on)
  if (!W.calls || !SVC2.on) return; pojUnits(W); pojKebabs(W); pojDorm(W); if (W.cycle % POJZ.every === 0) pojTownCalls(W); }
// zpoj fix (z231_rooms_test-zatoka, 8 players dispersed: the host's step 5.08 ms against 5): every player gets a food truck parked 15–55 b off
// (D664) — with 8 players 7.7 of them stood in W.veh on average, each in every car's pairs, walls and look ahead (104 vehicles against 95
// with POJAZDY off). As the kit's vehicles (kit_town.js kitDorm, D513): a parked one out of everyone's sight and past its selling reach leaves
// W.veh for W.pojDorm (every 10 steps), back where it stood when a player comes near; its time runs on there (kebabLife over: gone from it).
const pojAwake = (W, V) => !NEAR.out(W, V.st.x, V.st.y, 2) || NEAR.of(W, V.st.x, V.st.y).d <= POJZ.kebabSell + 2;
function pojDorm(W) { if (taktC(W, 'poj') % 10) return; const D = W.pojDorm || (W.pojDorm = []);
  const wake = D.filter((V) => pojAwake(W, V)), old = D.filter((V) => !wake.includes(V) && W.cycle - V.pojKebab.t > POJZ.kebabLife);
  const rest = W.veh.filter((V) => V.pojKebab && !V.ai && V.state === 'ok' && !V.dmg && V.st.v < 1e-4 && !V.fireT && !V.flameT && !V.onFire && !V.st.w
    && !vehKept(W, V, 'dorm') && !pojAwake(W, V));
  if (!wake.length && !rest.length && !old.length) return; const go = rest.length ? vehRemove(W, rest, 'dorm') : [];
  if (wake.length) W.veh = W.veh.concat(wake); W.pojDorm = D.filter((V) => !wake.includes(V) && !old.includes(V)).concat(go); }
// ---- the player's jobs: three rows of the jobs' table (zawody.js runs them; the find and the verbs here)
function pojNearCall(W, kind, me) { return (W.calls || []).filter((c) => c.kind === kind && !c.done && !c.job && Math.hypot(c.x - me.x, c.y - me.y) <= POJZ.far)
  .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y) || a.id - b.id)[0] || null; }
function pojWalker(W, me, k) {   // a passer-by ZAW.near–ZAW.gen b off, out of everyone's sight (as zawody.js zawGen)
  const L = W.peds.filter((p) => p.mode === 'walk' && !p.crew && !p.fare && !p.cev && !p.ven && !p.driver && !p.dog && !p.busk && !p.role && !p.zawSpr && !p.lud
    && Math.hypot(p.x - me.x, p.y - me.y) >= ZAW.near && Math.hypot(p.x - me.x, p.y - me.y) <= ZAW.gen && NEAR.out(W, p.x, p.y, 2))
    .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
  return L.length ? L[Math.floor(pojR(W, W.cycle, k) * Math.min(L.length, ZAW.pick))] : null; }
const pojMedDone = (W, x, y) => { for (const c of W.calls) if (c.kind === 'med' && !c.done && !c.unit && Math.hypot(c.x - x, c.y - y) < 0.6) c.done = true; };   // (no ambulance for it)
const POJFIND = {
  cialo(W, d, V, o) { const me = V.st, c = pojNearCall(W, 'cialo', me); if (c) return c;
    const b = W.bodies.filter((q) => !q.part && q.kind !== 'bit' && Math.hypot(q.x - me.x, q.y - me.y) <= POJZ.far).sort((a, b2) => Math.hypot(a.x - me.x, a.y - me.y)
      - Math.hypot(b2.x - me.x, b2.y - me.y))[0];
    if (b) { const n = addCall(W, 'cialo', b.x, b.y) || pojNearCall(W, 'cialo', me); if (n) return n; }
    const p = pojWalker(W, me, o.id); if (!p) return null; kill(W, p, null, 'starszy pan zmarł na ławce — dzwonią po karawan', null, false); pojMedDone(W, p.x, p.y);
    const n = addCall(W, 'cialo', p.x, p.y); if (n) n.gen = 1; return n; },
  tv(W, d, V, o) { const me = V.st, c = pojNearCall(W, 'tv', me); if (c) return c;
    const f = (W.calls || []).filter((q) => q.kind === 'fire' && !q.done && Math.hypot(q.x - me.x, q.y - me.y) <= POJZ.far)[0];
    if (f) { const n = addCall(W, 'tv', f.x, f.y); if (n) { n.ref = f.ref; return n; } }
    const L = W.veh.filter((U) => zawFree(W, U) && Math.hypot(U.st.x - me.x, U.st.y - me.y) >= ZAW.near && Math.hypot(U.st.x - me.x, U.st.y - me.y) <= ZAW.gen
      && NEAR.out(W, U.st.x, U.st.y, 2)).sort((a, b) => (a.ai ? 1 : 0) - (b.ai ? 1 : 0) || Math.hypot(a.st.x - me.x, a.st.y - me.y) - Math.hypot(b.st.x - me.x, b.st.y - me.y)), U = L[0];
    if (!U) return null;   // (parked first, then the traffic's — as zawody.js zawGen)
    igniteCar(W, U); const n = addCall(W, 'tv', U.st.x, U.st.y); if (n) { n.ref = U; n.gen = 1; } return n; },
  kebab(W, d, V, o) { const me = V.st, s = pojSpot(W, me, ZAW.near, ZAW.gen) || pojSpot(W, me, 4, POJZ.far); if (!s) return null;
    const c = addCall(W, 'kebab', s[0], s[1]) || pojNearCall(W, 'kebab', me); if (c) { c.cicho = true; c.gen = 1; } return c; } };
function pojFind(W, d, V, o) { return POJFIND[d.zrodlo] ? POJFIND[d.zrodlo](W, d, V, o) : null; }   // zawody.js zawFind: a row with `find`
const POJT = (o) => ({ ...o, fail: 'zlecenie nieudane', quit: 'schodzisz ze zmiany — zlecenie wraca do miasta' });
const POJZROWS = [
  { id: 'karawan', name: 'kurs karawanu', veh: 'KARAWAN', flag: 'karawan', zrodlo: 'cialo', gdzie: 'karawanie', find: pojFind,
    etapy: [{ jedz: 'cel' }, { zabierz: { kogo: ['cialo', 'czesc'], nosze: 1, ubior: 'zalobnik' } }, { dowiez: 'szpital' }], pay: [50, 1], za: 30, base: 2400, perB: 40,
    dowod: { zebrane: 1 }, txt: POJT({ title: 'Karawan', offer: 'Karawan — przyjmij zlecenie zakładu pogrzebowego: K', call: 'ciało do zabrania', gen: 'starszy pan zmarł na ławce',
      take: 'jedź po ciało', zabierz: 'stój, karawaniarze niosą nosze', dowiez: 'wieź do kostnicy przy szpitalu', done: 'ciało w kostnicy', wreck: 'karawan rozbity',
      ring: ['CIAŁO', 'KOSTNICA'] }),
    why: ZAWWHY({ pusto: 'nikogo już tam nie ma', zgubiony: 'ciało już zabrane', zgineli: 'karawaniarze zginęli' }),
    radio: ['Zakład pogrzebowy „Ostatni Kurs” zabrał zmarłego — {place}. Kierowca karawanu prosi o niewyprzedzanie.',
      '{Place}: karawan na mieście. Jak mówią w branży — klient się nie skarżył.'] },
  { id: 'tv', name: 'relacja wozu TV', veh: 'TVVAN', flag: 'tv', zrodlo: 'tv', gdzie: 'wozie transmisyjnym', find: pojFind,
    etapy: [{ jedz: 'cel' }, { filmuj: { czas: 10, r: POJZ.film } }], pay: [80, 1], base: 2000, perB: 35, dowod: { nakrecone: 1 },
    txt: POJT({ title: 'Wóz TV', offer: 'Wóz transmisyjny — przyjmij temat od wydawcy: K', call: 'zdarzenie do relacji', gen: 'pali się auto — kamera na miejsce',
      take: 'jedź na miejsce zdarzenia', filmuj: 'stój i filmuj — kamera kręci', done: 'materiał poszedł na antenę', wreck: 'wóz TV rozbity', ring: ['ZDARZENIE', 'ZDARZENIE'] }),
    why: ZAWWHY({ zgubiony: 'po zdarzeniu ani śladu' }),
    radio: ['Na żywo z miejsca zdarzenia, {place}: nasz wóz transmisyjny był pierwszy. Policja jeszcze szuka parkingu.',
      'Relacja z {place}: ekipa telewizji nakręciła wszystko, co płonęło. Materiał dziś wieczorem, bez cenzury.'] },
  { id: 'kebab', name: 'zmiana w food trucku', veh: 'KEBAB', flag: 'kebab', zrodlo: 'kebab', gdzie: 'food trucku', find: pojFind,
    etapy: [{ jedz: 'cel' }, { sprzedaj: { n: 4, czas: 60 } }], pay: [20, 0.5], za: 12, base: 3600, perB: 35, dowod: { sprzedane: 1 },
    txt: POJT({ title: 'Kebab', offer: 'Food truck — jedź tam, gdzie są ludzie: K', call: 'tłum głodnych', gen: 'w parku tłum — będą jeść', take: 'jedź pod park, plac albo plażę',
      sprzedaj: 'stój — ludzie podchodzą do okienka (4 kebaby albo ile zejdzie w minutę)', done: 'kebaby sprzedane', wreck: 'food truck rozbity', ring: ['GŁODNI', 'GŁODNI'] }),
    why: ZAWWHY({ zgubiony: 'głodni się rozeszli', czas: 'nikt nie kupił — za późno' }),
    radio: ['Kebab na kółkach stanął — {place}. Kolejka jak po paliwo w osiemdziesiątym pierwszym.', '{Place}: food truck sprzedał wszystko z ostrym. Z łagodnym zostało.'] }];
Object.assign(ZAWV, {   // the stages' verbs of these rows (zawody.js ZAWV: (W, o, P, V, arg, d) → true done, a string failed, else on)
  filmuj(W, o, P, V, a) { const c = zawCall(W, o); if (!c) return 'zgubiony'; const at = Math.hypot(V.st.x - c.x, V.st.y - c.y) < a.r && Math.abs(V.st.v) < JOBS.stopV;
    if (!at) return false; V.pojPraca = W.cycle; o.film = (o.film || 0) + 1; if (!o.boom && W.blasts.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < a.r)) {
      o.boom = 1; o.pay += Math.round(o.pay / 2); event(W, 'pick', 'wybuch na wizji! (+50%)', o.by); }
    if (o.film < a.czas * CPS) return false; c.done = true; return true; },
  sprzedaj(W, o, P, V, a) { const c = zawCall(W, o); if (!c) return 'zgubiony'; const at = Math.hypot(V.st.x - c.x, V.st.y - c.y) < ZAW.medR + 1 && Math.abs(V.st.v) < JOBS.stopV;
    if (!at) { V.tuneT = 0; return false; } V.tuneT = 2; const n = pojSell(W, V, null); if (n) { o.n = (o.n || 0) + n; event(W, 'pick', `kebab sprzedany (${o.n}/${a.n})`, o.by); }
    o.czas = (o.czas || 0) + 1; if (o.n >= a.n || (o.czas >= a.czas * CPS && o.n > 0)) { V.tuneT = 0; c.done = true; return true; }
    return o.czas >= a.czas * CPS * 1.5 ? 'czas' : false; } });
{ const z0 = ZAWV.zabierz; ZAWV.zabierz = function (W, o, P, V, a, d) { const r = z0(W, o, P, V, a, d);   // the hearse's: its stretcher-bearers in black
  if (a.ubior) for (const p of W.peds) if (p.zaw === o.id && p.col !== a.ubior) { p.col = a.ubior; delete p.ubior; } return r; }; }   // (D1851: the job's clothes beat a district outfit — town.mjs sends ubior first)
for (const d of POJZROWS) { d.gate = () => POJ.on && ZAW.on && MAPCAP.city && MAPCAP.jobs && ZAWBOARDS.includes(MAPNOW.id); JOBDEFS.push(d); }
