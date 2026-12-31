// @furki rank=1386 core
// @furki export=REZ,REZROWS,REZNAPIS,stepRez,rezStart,rezStill,rezAkt
// @furki switch=REZ url=rez default=off z=Z515 d=D2778 v=v281 — REZ=1: a player standing still sees things staged in his frame (meetings,
// @furki switch=REZ — quarrels, phone shouts, dog walkers, late runners, beggars, drivers leaning out, breakdowns); off by default after v281's full
// @furki switch=REZ — regression (D2778: 12 reds with it on; fixed in v281rez, for v282); the page's own rez-* scenes turn it on
// @furki phase=stepRez | F7 piesi | miasto | Z515 (v281n, D2650–D2655): reżyser życia — gdy gracz stoi, co kilkanaście sekund coś się dzieje w jego kadrze
// furki — Z515 (Michał 31.12 02:18: „Pamiętaj, że stojąc w miejscu ma się mieć wrażenie żyjącego miasta — niech rzeczy dzieją się same.”; v281n,
// D2650–D2655, OWN). The life director: while a player stands still (on foot or in a car that does not move: under REZ.move b in a second, for
// REZ.idle steps), it watches his drawn frame (life_call.js lifeFrame) once a second, and when nothing has started there for his gap (REZ.gap:
// 10–17 s, a hash of the world) it puts ONE happening into the frame — a row of REZROWS, each made of a mechanism that was already there:
//   gadka     — two walkers of one block meet: one walks up to the other, they stop and talk (peds_react.js 'chat', its „…”);
//   klotnia   — the same meeting turns into a quarrel: a line over each (zycie.js's words, ZYZACH/view_zycie.js, NETF 'zy'), sometimes a shove (down);
//   telefon   — a walker stops and shouts into his phone (a word over him, as the district's behaviours);
//   pies      — a dog walker comes into the frame round his block (dogs.js: the dog on its leash sniffs, barks, defends);
//   spoznienie — someone runs into the frame along the pavement and stops: the bus has gone (his run: peds_pace.js runV; a word);
//   zebrak    — a beggar comes up to you (to your car's window) and asks for a coin;
//   kierowca  — a standing car's driver in the frame leans out of his window, shakes his fist and shouts (wychyl.js V.wychyl), a honk;
//   awaria    — a car in the frame breaks down in its lane (pas_blok.js pasAwaria: hazards, steam, a cone, the tow later) — rare (REZ.awariaCd).
// What already happens in the frame counts too: a walker who starts something (any mode of REZ.busy, a word over him, a dog walker coming in)
// puts his gap off — the director only fills the silence. Newcomers are born out of everyone's sight on a pavement whose ring walk brings them
// into the frame (as life_call.js's called walkers: ringEntry); the rest are the town's own walkers and cars already in the frame. A player who
// moves, a bot, one dead, on a roof or in the sewer: nothing. Draws: h32(RND.REZ, seed, step, the player's place in NEAR.eyes, a count) only —
// no stream of the world moves; the same on every machine (MP: the host steps it; the people, dogs and words go to guests as the town's do).
// State: W.rez (made the first time a player stands long enough — none: no field, the golden traces). Its actors: a handful at a time, each
// stepped here (rezAkt). Cost: one look at the people and cars in a standing player's frame a second.
const REZSCENA = typeof location !== 'undefined' && /[?&]scena=rez-/.test(location.search || '');   // D2778: ?scena=rez-… (scenes_v281n.js) — on for them
const REZ = { on: !!MAPCAP.city && typeof BRON === 'object' && BRON.on && CITYSW('rez', typeof FURKI_REZ !== 'undefined' ? FURKI_REZ : REZSCENA),
  every: 23, move: 0.3, idle: 69, gap: [230, 391], retry: 46, first: 115, max: 8, timeout: 460, inner: 1.2, pairD: [0.9, 4], meet: 0.5,
  pid0: 7.7e6, logN: 48, dogs: 2, awariaCd: 23 * 300, talk: [150, 260], row: [110, 170], shove: 0.3,
  busy: new Set(['chat', 'gawk', 'brawl', 'panic', 'rage', 'chase', 'flee', 'dodge', 'cower', 'down', 'klotnia', 'wyklocanie', 'demo', 'klej', 'lezy',
    'busk', 'listen', 'tip', 'fest', 'grab', 'burning', 'czolga', 'porazony', 'uciek', 'rezIdz']) };   // (a walker in one of these is „something happening”)
Object.assign(RND, { REZ: 281 });   // (rnd.js: each purpose its own stream — a hash, never drawn)
const REZNAPIS = {   // the words over people (drawn by view_zycie.js as the district's behaviours; ZYZACH rows nobody picks by himself)
  rez_k1: 'Co się gapisz, kurwa?!', rez_k2: 'A co, nie wolno?!', rez_k3: 'Oddawaj moje dwie dychy!', rez_k4: 'Jakie dwie dychy, człowieku?!',
  rez_k5: 'Zaparkowałeś mi na miejscu!', rez_k6: 'Twoje? Wykupiłeś je?!',
  rez_t1: 'HALO?! NIE SŁYSZĘ!', rez_t2: 'Mamo, już idę, no!', rez_t3: 'Jak to sprzedałeś mój rower?!', rez_t4: 'Kotku, to nie tak, jak myślisz…',
  rez_t5: 'Zbyszek, oddaj kasę, bo przyjdę!',
  rez_s1: 'Kurwa, uciekł mi!', rez_s2: 'No i po autobusie…', rez_s3: 'Szef mnie zabije…',
  rez_z1: 'Szefie, złotóweczka?', rez_z2: 'Poratujesz na bułkę?', rez_z3: 'Masz szluga, brat?' };
const REZROWS = {   // a happening: co — its weight; cd — not again for the same player within cd steps; kto — what it needs (para: two walkers of one block in the frame, jeden: one walker, przyjscie: a
  // newcomer from out of sight, auto: a car in the frame); napis — its words; zg — the report it answers (all Z515)
  gadka: { co: 3, kto: 'para', opis: 'dwoje znajomych spotyka się na chodniku i gada' },
  klotnia: { co: 2, kto: 'para', napis: [['rez_k1', 'rez_k2'], ['rez_k3', 'rez_k4'], ['rez_k5', 'rez_k6']], opis: 'dwóch przechodniów się kłóci, czasem jeden popchnie drugiego' },
  telefon: { co: 1.5, kto: 'jeden', cd: 23 * 30, napis: ['rez_t1', 'rez_t2', 'rez_t3', 'rez_t4', 'rez_t5'], opis: 'ktoś staje i drze się do telefonu' },
  pies: { co: 2, kto: 'przyjscie', cd: 23 * 60, opis: 'ktoś wyprowadza psa — pies obwąchuje, szczeka' },
  spoznienie: { co: 1.5, kto: 'przyjscie', cd: 23 * 45, napis: ['rez_s1', 'rez_s2', 'rez_s3'], opis: 'ktoś biegnie chodnikiem i staje — autobus uciekł' },
  zebrak: { co: 1, kto: 'przyjscie', cd: 23 * 120, napis: ['rez_z1', 'rez_z2', 'rez_z3'], opis: 'ktoś podchodzi do ciebie (do szyby auta) i prosi o drobne' },
  kierowca: { co: 2, kto: 'auto', cd: 23 * 30, opis: 'kierowca stojącego auta wychyla się przez okno, wygraża pięścią i trąbi' },
  awaria: { co: 0.5, kto: 'auto', opis: 'auto psuje się na pasie: awaryjne, para spod maski, pachołek, potem laweta' } };
if (REZ.on && typeof ZYZACH === 'object') for (const k of Object.keys(REZNAPIS)) if (!ZYZACH[k]) { ZYZACH[k] = { kto: [], co: 0, czas: 120, napis: REZNAPIS[k] }; ZYZK.push(k); }
// (the words as rows of the district's behaviours — kto empty: never picked by zyStep; appended to ZYZK, so the host and the guest index them alike)
if (REZ.on) Object.assign(MODECLASS, { rezIdz: 1, rezStoi: 1 });
PEDMODE.rezStoi = (W, p) => { p.walking = false; if (--p.timer <= 0) request(W, p, 'walk'); return true; };   // (stands — waits for the one coming, says his word;
// no draw from the world's stream, unlike sim.js 'idle' — so the town's other choices stay where they were)
const rezR = (W, ...k) => u01(h32(RND.REZ, (W.seed ?? 7) | 0, ...k.map((v) => Math.round(v * 16))));
function rezStill(W, P, E) {   // the player's standing record this look — { still, last, next, x, y } — moved over REZ.move b since the last look: still 0
  const S = W.rez.p[P.id] || (W.rez.p[P.id] = { still: 0, last: W.cycle, next: W.cycle + REZ.first, x: E.x, y: E.y });
  const moved = Math.hypot(E.x - S.x, E.y - S.y) > REZ.move || (!P.foot && P.car && Math.abs(P.car.st.v) > 0.01);
  S.x = E.x; S.y = E.y; S.still = moved ? 0 : S.still + REZ.every; return S; }
const rezIn = (F, x, y, m = 0) => Math.abs(x - F[0]) < F[2] - m && Math.abs(y - F[1]) < F[3] - m;
const rezFree = (p) => p.mode === 'walk' && !p.role && !p.cop && !p.dog && !p.scoot && !p.lud && !p.mate && !p.rz && !p.prot && !p.zyL && !p.crew && !p.van;
const rezZy = (W, p) => !!p.zy && (p.mode === 'idle' || p.mode === 'sit' || p.mode === 'rezStoi') && W.cycle - p.zy.c <= p.zy.t;
const rezBusy = (W, p) => REZ.busy.has(p.mode) || rezZy(W, p) || !!p.dog;
const REZSEEN = new WeakMap();   // W → { player id → the WeakSet of the busy people in his frame at the last look } (beside the world, never in it)
function rezNatural(W, P, F) {   // true: somebody in his frame started something since the last look (a new busy one, a word, a dog walker in)
  const M = REZSEEN.get(W) || (REZSEEN.set(W, {}), REZSEEN.get(W)), old = M[P.id], now = new WeakSet(); let fresh = false;
  for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'gone' || !rezIn(F, p.x, p.y) || !rezBusy(W, p)) continue; now.add(p); if (old && !old.has(p)) fresh = true; }
  M[P.id] = now; return fresh; }
function stepRez(W) {   // sim.js tick, before the people walk: the actors every step; the standing players' frames once a second
  if (!REZ.on || !W.players.length) return; if (W.rez && W.rez.act.length) rezAkt(W);
  if (W.cycle % REZ.every) return;
  NEAR.eyes(W).forEach((E, k) => { const P = E.P; if (!P || P.bot || P.dead || P.busted || !W.players.includes(P)) return;
    if (P.foot && (P.foot.roof || P.foot.sewer || P.foot.ride || P.foot.climb)) return;
    if (!W.rez) W.rez = { p: {}, act: [], log: [], n: 0, awC: -1e9 };
    const S = rezStill(W, P, E), F = lifeFrame(P, posOf(W, P));
    if (rezNatural(W, P, F)) { S.last = W.cycle; S.next = Math.max(S.next, W.cycle + rezGap(W, k, 1)); }
    if (S.still < REZ.idle || W.cycle < S.next || W.rez.act.filter((p) => !(p.rz && p.rz.k === 'pies')).length >= REZ.max) return;
    const kind = rezStart(W, P, null, k, F); S.next = W.cycle + (kind ? rezGap(W, k, 2) : REZ.retry); if (kind) S.last = W.cycle; }); }
const rezGap = (W, k, j) => REZ.gap[0] + Math.floor(rezR(W, W.cycle, k, j, 7) * (REZ.gap[1] - REZ.gap[0]));
function rezStart(W, P, kind, k = 0, F = null) {   // a happening for player P now: the row `kind`, or one drawn by the weights (those that cannot happen
  // here skipped) → the row's name | null. The scenes call it with a kind.
  if (!REZ.on) return null; if (!W.rez) W.rez = { p: {}, act: [], log: [], n: 0, awC: -1e9 }; const q = posOf(W, P); F = F || lifeFrame(P, q);
  const S = W.rez.p[P.id], cd = S && (S.cd || (S.cd = {})), ks = kind ? [kind] : Object.keys(REZROWS).filter((r) => !cd || !REZROWS[r].cd || W.cycle - (cd[r] ?? -1e9) >= REZROWS[r].cd), tried = new Set();
  for (let t = 0; t < ks.length; t++) { let tot = 0; for (const id of ks) if (!tried.has(id)) tot += REZROWS[id].co; if (tot <= 0) break;
    let u = rezR(W, W.cycle, k, t, 11) * tot, id = null; for (const r of ks) { if (tried.has(r)) continue; u -= REZROWS[r].co; if (u <= 0) { id = r; break; } }
    id = id || ks.find((r) => !tried.has(r)); tried.add(id);
    const at = REZDO[id](W, P, q, F, k);
    if (at) { if (cd) cd[id] = W.cycle; W.rez.log.push({ c: W.cycle, k: id, x: +at[0].toFixed(2), y: +at[1].toFixed(2), id: P.id }); if (W.rez.log.length > REZ.logN) W.rez.log.shift(); return id; } }
  return null; }
function rezPair(W, F, k) {   // two free walkers of one block in the frame, apart REZ.pairD b — [a, b] | null (a hash picks the first of the frame's walkers)
  const L = W.peds.filter((p) => rezFree(p) && rezIn(F, p.x, p.y, 0.6)); if (L.length < 2) return null; const s = Math.floor(rezR(W, W.cycle, k, 21) * L.length);
  for (let i = 0; i < L.length; i++) { const a = L[(s + i) % L.length];
    for (const b of L) { if (b === a || b.lot !== a.lot) continue; const d = Math.hypot(b.x - a.x, b.y - a.y); if (d >= REZ.pairD[0] && d <= REZ.pairD[1]) return [a, b]; } }
  return null; }
function rezMeet(W, P, q, F, k) {   // no two in the frame: a free walker in it stops, and a newcomer (rezSpot) comes up to him — [a, b] | null
  const L = W.peds.filter((p) => rezFree(p) && rezIn(F, p.x, p.y, 0.8)); if (!L.length) return null; const b = L[Math.floor(rezR(W, W.cycle, k, 23) * L.length)];
  const a = rezSpot(W, P, q, F, k + 400, [b.x, b.y]); return a ? [a, b] : null; }
function rezActor(W, p, o) { p.rz = o; W.rez.act.push(p); return p; }
function rezSay(W, p, key, T) { if (!request(W, p, 'rezStoi')) return false; p.timer = T; p.walking = false; p.zy = { k: key, c: W.cycle, t: T }; return true; }
function rezTarget(W, q, F, k) {   // a pavement point inside the frame (REZ.inner b in), off the player (≥ 1.5 b): where a newcomer heads — [x, y] | null
  // (every 0.5 b of the rings of the blocks in the frame; a hash picks one)
  const C = []; for (const l of LOTS) { if (!(l.x1 > F[0] - F[2] && l.x0 < F[0] + F[2] && l.y1 > F[1] - F[3] && l.y0 < F[1] + F[3]) || !pedLot(l)) continue; const rg = ringOf(l);
    for (let i = 0; i < 4; i++) { const a = rg[i], b = rg[(i + 1) % 4], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
      for (let j = 0; j < n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n;
        if (rezIn(F, x, y, REZ.inner) && Math.hypot(x - q.x, y - q.y) >= 1.5 && !wetRaw(x, y)) C.push([x, y]); } } }
  return C.length ? C[Math.floor(rezR(W, W.cycle, k, 33) * C.length)] : null; }
function rezSpot(W, P, q, F, k, T) {   // a newcomer born on a pavement out of everyone's sight, 6–14 b from T ([x, y] — where he heads), nothing built between
  // (stim.js stimClear) — of 16 draws the nearest the frame's edge → the born walker | null
  let c = 0; const R = () => rezR(W, W.cycle, k, 31, c++), lo = 6, hi = 14;
  const lots = LOTS.filter((l) => Math.hypot(Math.max(l.x0 - T[0], 0, T[0] - l.x1), Math.max(l.y0 - T[1], 0, T[1] - l.y1)) < hi && pedLot(l)); if (!lots.length) return null;
  let best = null;
  for (let t = 0; t < 16; t++) { const l = lots[Math.floor(R() * lots.length)], rg = ringOf(l), ci = Math.floor(R() * 4), a = rg[ci], b = rg[(ci + 1) % 4], f = R();
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = Math.hypot(x - T[0], y - T[1]);
    if (d < lo || d > hi || wetRaw(x, y) || !NEAR.out(W, x, y) || !stimClear(x, y, T[0], T[1])) continue;
    const e = Math.hypot(Math.max(0, Math.abs(x - F[0]) - F[2]), Math.max(0, Math.abs(y - F[1]) - F[3]));
    if (!best || e < best.e) best = { l, ci, x, y, e }; }
  if (!best) return null; const { l, x, y } = best, rg = ringOf(l), pid = REZ.pid0 + (W.rez.n = (W.rez.n || 0) + 1);
  const p = paceBorn(W, { x, y, h: Math.atan2(T[0] - x, T[1] - y) / D2R, spd: 0.06, col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][Math.floor(R() * 6)], lot: l, dir: 1,
    ci: (best.ci + 1) % 4, tx: rg[(best.ci + 1) % 4][0], ty: rg[(best.ci + 1) % 4][1], mode: 'rezIdz', timer: 0, cool: 0, pid }); W.peds.push(p); return p; }
const REZDO = {   // the rows' work: (W, P, his place, his frame, his place in NEAR.eyes) → where it happens [x, y] | null
  gadka: (W, P, q, F, k) => { const AB = rezPair(W, F, k) || rezMeet(W, P, q, F, k); if (!AB) return null; const [a, b] = AB;
    rezActor(W, a, { k: 'gadka', to: b, c0: W.cycle }); request(W, a, 'rezIdz'); request(W, b, 'rezStoi'); b.timer = REZ.timeout; b.rzWait = a; return [b.x, b.y]; },
  klotnia: (W, P, q, F, k) => { const AB = rezPair(W, F, k + 100) || rezMeet(W, P, q, F, k + 100); if (!AB) return null; const [a, b] = AB, R = REZROWS.klotnia.napis, w = R[Math.floor(rezR(W, W.cycle, k, 41) * R.length)];
    rezActor(W, a, { k: 'klotnia', to: b, c0: W.cycle, w }); request(W, a, 'rezIdz'); request(W, b, 'rezStoi'); b.timer = REZ.timeout; b.rzWait = a; return [b.x, b.y]; },
  telefon: (W, P, q, F, k) => { const L = W.peds.filter((p) => rezFree(p) && rezIn(F, p.x, p.y, 0.6)); if (!L.length) return null;
    const p = L[Math.floor(rezR(W, W.cycle, k, 51) * L.length)], N = REZROWS.telefon.napis; if (!rezSay(W, p, N[Math.floor(rezR(W, W.cycle, k, 52) * N.length)], 140)) return null;
    return [p.x, p.y]; },
  pies: (W, P, q, F, k) => { if (W.rez.act.filter((p) => p.rz && p.rz.k === 'pies').length >= REZ.dogs) return null; const T = rezTarget(W, q, F, k);
    const p = T && rezSpot(W, P, q, F, k, T); if (!p) return null; W.dogs = W.dogs || [];
    const free = ([dx, dy]) => { const a = p.x + dx, b = p.y + dy; return !inWater(a, b) && !FIXED.some((G) => a > G.x0 - 0.06 && a < G.x1 + 0.06 && b > G.y0 - 0.06 && b < G.y1 + 0.06); };
    const [dx, dy] = [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].find(free) || [0, 0];   // (as dogs.js newDogWalker: the first free side of its owner)
    p.dog = { x: p.x + dx, y: p.y + dy, h: 0, state: 'heel', t: 0, sniffed: [], owner: p, bark: 0 }; W.dogs.push(p.dog);
    rezActor(W, p, { k: 'pies', c0: W.cycle, dog: p.dog, pt: T, v: p.pace || 0.055, r: 0.2 }); return T; },
  spoznienie: (W, P, q, F, k) => { const T = rezTarget(W, q, F, k + 200), p = T && rezSpot(W, P, q, F, k + 200, T); if (!p) return null; const N = REZROWS.spoznienie.napis;
    rezActor(W, p, { k: 'spoznienie', c0: W.cycle, w: N[Math.floor(rezR(W, W.cycle, k, 61) * N.length)], pt: T, v: p.runV || 0.11, r: 0.2 }); return T; },
  zebrak: (W, P, q, F, k) => { const p = rezSpot(W, P, q, F, k + 300, [q.x, q.y]); if (!p) return null; const N = REZROWS.zebrak.napis;
    p.col = 'p5'; rezActor(W, p, { k: 'zebrak', c0: W.cycle, w: N[Math.floor(rezR(W, W.cycle, k, 71) * N.length)], P: P.id, v: Math.min(p.pace || 0.05, 0.05),
      r: P.foot ? 0.42 : (P.car ? P.car.t.W / 2 + 0.3 : 0.5) }); return [q.x, q.y]; },
  kierowca: (W, P, q, F, k) => { if (typeof WYCHYL !== 'object') return null;
    const mine = (V) => { const w = V.ai.waitOn; return w === 'player' || (!!w && !!w.st && W.players.some((Q) => Q.car === w)); };   // (one waiting on a player: wychyl.js's own)
    const L = W.veh.filter((V) => V.ai && V.ai.drv && !V.svc && !V.cop && !V.t.police && !V.t.moto && !V.t.boat && V.state !== 'wreck' && V !== P.car
      && Math.abs(V.st.v) < 0.03 && rezIn(F, V.st.x, V.st.y, 0.8) && !mine(V) && W.cycle - (V.rezC ?? -1e9) >= WYCHYL.T * 4); if (!L.length) return null;
    const V = L[Math.floor(rezR(W, W.cycle, k, 81) * L.length)]; V.rezC = W.cycle;   // (the choice the same with WYCHYL off — only the lean is its)
    if (WYCHYL.on) V.wychyl = { c: W.cycle, n: h32(RND.REZ, W.seed | 0, V.uid | 0, W.cycle) >>> 0, ty: null };
    W.sfx.push({ type: 'horn', x: V.st.x, y: V.st.y }); return [V.st.x, V.st.y]; },
  awaria: (W, P, q, F, k) => { if (typeof PASZAMK !== 'object' || !PASZAMK.on || W.cycle - W.rez.awC < REZ.awariaCd) return null; let c = 0;
    const S = pasPick(W, () => rezR(W, W.cycle, k, 91, c++), false, (Q) => rezIn(F, Q.x, Q.y, 1) && Math.hypot(Q.x - q.x, Q.y - q.y) > 2.5); if (!S || !pasAwaria(W, S)) return null;
    W.rez.awC = W.cycle; return [S.x, S.y]; } };
PEDMODE.rezIdz = (W, p) => {   // Z515: up to the one he meets, the player he begs from, the spot he runs to — then the row's end
  const o = p.rz; if (!o) { reroute(p); return true; } const P = o.P != null ? W.players.find((Q) => Q.id === o.P && !Q.dead) : null, Q = P && posOf(W, P);
  const b = o.to && W.peds.includes(o.to) && o.to.mode !== 'dead' && o.to.mode !== 'gone' ? o.to : null, T = b ? [b.x, b.y] : Q ? [Q.x, Q.y] : o.pt;
  if (!T || (o.to && !b) || W.cycle - o.c0 > REZ.timeout) { rezDone(W, p); return true; } const d = Math.hypot(T[0] - p.x, T[1] - p.y), r = o.r ?? REZ.meet;
  if (d > r) { p.walking = true; runTo(p, T[0], T[1], o.v || p.pace || 0.055); [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09); return true; }
  p.walking = false; p.h = Math.atan2(T[0] - p.x, T[1] - p.y) / D2R; if (!b) { rezArrive(W, p, o); return true; }
  b.h = p.h + 180; b.rzWait = null;
  if (o.k === 'gadka') { const T2 = REZ.talk[0] + Math.floor(rezR(W, W.cycle, b.pid || 0, 101) * (REZ.talk[1] - REZ.talk[0]));
    request(W, p, 'chat'); request(W, b, 'chat'); p.mate = b; b.mate = p; p.timer = b.timer = T2; p.rz = null; return true; }
  const T2 = REZ.row[0] + Math.floor(rezR(W, W.cycle, b.pid || 0, 102) * (REZ.row[1] - REZ.row[0]));
  const h = Math.round(T2 / 2); rezSay(W, p, o.w[0], T2); p.zy.t = h; if (request(W, b, 'rezStoi')) { b.timer = T2; b.walking = false; }   // (he first, the other answers —
  o.end = W.cycle + T2; o.mid = W.cycle + h; o.b = b; o.to = null; W.sfx.push({ type: 'scream', x: p.x, y: p.y }); return true; };   // their words one after the other, never on top)
function rezArrive(W, p, o) {   // a newcomer there: the runner's and the beggar's word; the dog walker walks on round his block
  if (o.k === 'pies') { o.pt = null; o.arr = 1; reroute(p); return; }
  rezSay(W, p, o.w, o.k === 'zebrak' ? 140 : 110); p.rz = null; }
function rezDone(W, p) { const o = p.rz; p.rz = null; if (o && o.to && o.to.rzWait === p) { o.to.rzWait = null; if (o.to.mode === 'rezStoi') o.to.timer = 1; }
  if (p.mode === 'rezIdz') reroute(p); if (o && o.k === 'pies') p.rz = { ...o, pt: null, arr: 1 }; }   // (a dog walker stays one: his dog with him)
function rezAkt(W) {   // the actors, every step: the quarrel's end (a shove now and then), the runner's and the beggar's arrival, a dog walker gone
  W.rez.act = W.rez.act.filter((p) => { const o = p.rz;
    if (o && o.k === 'pies') { if (W.peds.includes(p) && p.mode !== 'gone') return true;   // (a dog walker: kept while he walks it; gone — his dog
      if (!W.dogs || !W.dogs.includes(o.dog)) return false; if (NEAR.out(W, o.dog.x, o.dog.y)) { W.dogs = W.dogs.filter((D) => D !== o.dog); return false; } return true; }   // goes too, unseen)
    if (!o || !W.peds.includes(p) || p.mode === 'dead' || p.mode === 'gone') return false;
    if (o.k === 'klotnia' && o.end != null) { const b = o.b;
      if (o.mid != null && W.cycle >= o.mid) { o.mid = null; if (b && W.peds.includes(b) && b.mode === 'rezStoi') b.zy = { k: o.w[1], c: W.cycle, t: o.end - W.cycle }; }
      if (W.cycle < o.end) return true; p.rz = null;
      if (b && W.peds.includes(b) && b.mode === 'rezStoi' && rezR(W, W.cycle, b.pid || 0, 111) < REZ.shove) { request(W, b, 'down'); b.timer = 35;
        W.sfx.push({ type: 'knock', x: b.x, y: b.y }); }   // (he shoves him over and walks off; the other gets up — sim.js 'down')
      return false; }
    if (p.mode === 'rezIdz' || p.mode === 'rezStoi') return true; p.rz = null; return false; }); }   // (on his way, or waiting for the one coming to him; else done)
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { if (W.rez) delete W.rez.p[id]; });   // Z231 (D2774): his stillness and cooldowns go with him
