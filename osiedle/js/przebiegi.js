// @furki rank=1045 core
// @furki export=PRZEB,PRZK,PECH,stepPrzeb,przState,przPos,przSpots,przDoors,przAdd,przForce,przFrame,przApply,pechOf,przKinds
// @furki switch=PRZEB url=przebiegi default=on z=Z491,Z498 d=D2482,D2483,D2484,D2485 v=v281 — PRZEB=0: no cat crossing a street, no black cat's bad
// @furki switch=PRZEB — luck, no alligator out of a manhole (the town as v280, no field written)
// @furki phase=stepPrzeb | F7 piesi | miasto | Z491/Z498 (v281e, D2482–D2485): koty z drzwi do drzwi, czarny kot (pech: taran na skrzyżowaniu), aligator ze studzienki
// furki — Z491, Z498 (Michał 31.12 01:49–02:11: „Dodajmy koty okazjonalnie przechodzące przez ulicę jakoś na skos z jednych drzwi, by zniknąć
// w kolejnych. Da się je przejechać, a jak to jest czarny kot (rzadko), to na kolejnym skrzyżowaniu wbija się w nas najbliższy wóz, powodując
// wypadek.” · „Rzadko między studzienkami powinien wychodzić aligator i przebiegać przez ulicę do kolejnej studzienki… Aligator jest
// rozjeżdżalny.”; branch v281e, D2482–D2485, OWN, to his veto). ONE mechanism, its cases as data — a CROSSER (PRZK): something comes out of a
// spot of the town, runs over the carriageway in a straight line to another spot and is gone there:
//   kot      — out of a door (oslona.js oslDoors: a block's stairwell door, a tenement's gate) diagonally over the street into a door facing it
//              (PRZK.kot.len across, side along), stops once midway and looks at you, runs on; 1 in 6 is BLACK (PRZK.kot.black);
//   aligator — out of a manhole (sewer.js sewNet: its lid pushed aside) over the street to the next manhole, and down it.
// RARITY AS DATA (D2482): `every` — the minutes between two of a kind round one player on average; the planner (the host, in the step) draws
// every PRZEB.win steps one window k for each kind: h32(RND.PRZEB, W.seed, k, kind) < win / (every · 60 · cps) — the seed and the clock only,
// never a player's move, never W.R; the window's player, the spot and the colour from the same hash. It comes out round a player on the
// street (PRZEB.ring b: in his 5.9 × 4.4 b view or at its edge — Michał is to SEE it); none in the first PRZEB.first steps.
// v282 (D2790): where no door faces a door (no manhole by a manhole) round him — most of the town — przPave: from a street's kerb over its
// carriageway to the kerb opposite, diagonally; so the rarity is the data's wherever he stands (v281e's cats ran at a quarter of it).
// RUN OVER (D2483): a car whose box covers it at kind.kill b/c or more kills it — the cat flat in its blood, the alligator torn in two halves, a
// long smear, its bits flying (W.gibs → bits on the road), a big pool, the shake, +pts to the driver as for an animal (animals_gore.js
// zooBlame), a corpse the walkers gawk at (stim.js 'corpse'); slower, it waits for the car to pass. The bodies lie PRZEB.deadT steps (then go
// when nobody is near).
// THE BLACK CAT (D2484, deterministic per seed and cheap): which cat is black is h32(RND.PRZEB, seed, k, kind, 7) — the same cats black on
// every page of a seed. It crossing within PRZEB.see b of a player on the street (or run over by him) puts PECH on him: at the NEXT junction
// he enters (CITYNET, three ways and more; not the one he stands in when cursed) the nearest town car PECH.R b off is taken off its rails
// (VCTL 'pech', rank 6 — mg_czar.js's way: lockDrop, rejoinPlan for after) and drives flat out at him for PECH.ramT steps — the crash is the
// physics' own; then it drives back to its lane. No car there: the next junction. The curse runs out after PECH.t. One look per PECH.every
// steps over the junctions while someone is cursed (none otherwise: no cost).
// The uncle comments (mg.js ring: the black cat, the ram, the alligator out, an alligator run over; a cat run over now and then).
// Draws: h32(RND.PRZEB) only — never W.R / W.pR / W.xR. The guest: NETF 'pb' (each crosser in his view: its line, its age, its state; the
// motion is przPos of the age — the same function). Drawn: view_przebiegi.js. Scenes: scenes_v281e.js (kot-ulica, czarny-kot, aligator).
const PRZEB = { on: !!MAPCAP.city && CITYSW('przebiegi', typeof FURKI_PRZEB !== 'undefined' ? FURKI_PRZEB : true), cps: 23, win: 230, first: 23 * 40,
  ring: [1, 6.5], see: 5, owe: 6, keep: 6, deadT: 23 * 90, near: 8, clr: 0.25,
  pave: 0.35, paveU: [0, -2, 2, -4, 4], paveS: [1.5, -1.5, 3, -3] };   // (v282, D2790: przPave — off the kerb b, the starts along the street, the diagonal's shift)
const PRZK = {   // every — minutes (see above); v — b a step; r — the body's radius (a car's box); kill — b/c to kill; len, side — the line's spread
  kot: { od: 'drzwi', every: 1.5, v: 0.05, r: 0.07, kill: 0.02, len: [1.6, 7], side: [0.8, 5], pause: [0.35, 0.6], pauseT: [12, 34], black: 1 / 6, pts: 10,
    pool: 0.12, smear: 0.6, gibs: 0, name: 'kot' },
  aligator: { od: 'wlaz', every: 6, v: 0.042, r: 0.24, kill: 0.025, len: [2.2, 14], side: [0, 14], pause: null, pts: 150, pool: 0.55, smear: 1.6, gibs: 9,
    name: 'aligator', lid: 18 } };
const PECH = { t: 23 * 150, ramT: 23 * 7, R: [2.5, 15], jR: 1.5, every: 3, v: 0.3, hit: 0.05, lead: 10 };
Object.assign(RND, { PRZEB: 2482 });   // (rnd.js: its own stream — the windows, the spots, the colours, the bits' flight)
const przKinds = () => Object.keys(PRZK);
Object.assign(PERSONY.wujek.linie, {
  pech_kot: ['{nick}, czarny kot ci przeleciał przez drogę! Na najbliższym skrzyżowaniu uważaj, wujek ci mówi — pech to pech.',
    'O żesz… czarny kot, {nick}. Splunij przez lewe ramię i jedź ostrożnie.'],
  pech_taran: ['No i proszę, {nick}! Mówiłem — czarny kot. Teraz płać za blacharza.', 'Czarny kot, {nick}, czarny kot! Wujek nigdy się nie myli. Prawie nigdy.'],
  aligator_jest: ['{nick}, co to kurwa jest?! Aligator ze studzienki! Mówiłem, że z tych kanałów kiedyś coś wylezie.',
    'Krokodyl na ulicy, {nick}! To pewnie ten, co go sąsiad spuścił w kiblu w dziewięćdziesiątym ósmym.'],
  aligator_trup: ['Rozjechałeś krokodyla, {nick}! Z tej skóry będą buty dla całej rodziny.', 'Ale jucha, {nick}! Gadzina w dwóch kawałkach. Ciocia zrobi z tego galaretę.'],
  kot_trup: ['{nick}, kota?! Ty bandyto, ja miałem takiego Mruczka…', 'Miau i po kocie, {nick}. Dziewięć żyć, a ty mu wszystkie naraz.'] });
const przR = (...k) => u01(h32(RND.PRZEB, ...k));
const przState = (W) => W.przeb || (W.przeb = { n: 1, list: [], pech: {}, rams: [], log: { out: 0, gone: 0, dead: 0, black: 0, rams: 0 } });
const przStreet = (W) => W.players.filter((P) => !P.dead && !(P.foot && P.foot.sewer) && (P.foot || P.car));
function przPos(Z, c) {   // where a crosser is at step c: [x, y, s (the share of its line done), moving] — a pure function of its line and age
  const K = PRZK[Z.k], len = Z.len, t = Math.max(0, c - Z.c0), run = t * K.v, a = Z.pa * len; let s;
  if (run < a) s = run; else if (t < a / K.v + Z.pt) s = a; else s = Math.min(len, (t - Z.pt) * K.v);
  const q = len > 0 ? s / len : 1; return [Z.x0 + (Z.x1 - Z.x0) * q, Z.y0 + (Z.y1 - Z.y0) * q, q, s !== a || t < a / K.v]; }
function przCross(x0, y0, x1, y1) {   // the line crosses a street's middle line (one carriageway from side to side), within the street's run
  for (const R of CITYRUNS) { const [a0, a1, b0, b1] = R.hz ? [y0, y1, x0, x1] : [x0, x1, y0, y1]; if ((a0 - R.c) * (a1 - R.c) >= 0) continue;
    const t = (R.c - a0) / (a1 - a0), u = b0 + (b1 - b0) * t; if (u >= R.a && u <= R.b) return true; }
  return false; }
function przClear(x0, y0, x1, y1) {   // the straight line between two spots: no wall, fence, building nor water on it; over a carriageway, side to side
  if (!przCross(x0, y0, x1, y1)) return false; const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / PRZEB.clr));
  for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (inWater(x, y)) return false;
    if (fixedNear(x, y, x, y).some((F) => F.kind !== 'tree' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return false; }
  return true; }
const PRZDOORS = new WeakMap();   // building → its doors for a cat (static: the same on every machine)
function przBDoors(F) {   // a building's doors: its gates and stairwell doors (oslona.js oslDoors), else the middle of each wall that faces a street
  if (PRZDOORS.has(F)) return PRZDOORS.get(F); let out = oslDoors(F).slice();   // (a house's, a shop's, an office's door: view_doors.js draws one there)
  if (!out.length) for (let e = 0; e < 4; e++) { const nx = e === 1 ? 1 : e === 3 ? -1 : 0, ny = e === 0 ? -1 : e === 2 ? 1 : 0, d = OSL.door;
    const [x, y] = e === 0 ? [(F.x0 + F.x1) / 2, F.y0 - d] : e === 1 ? [F.x1 + d, (F.y0 + F.y1) / 2] : e === 2 ? [(F.x0 + F.x1) / 2, F.y1 + d] : [F.x0 - d, (F.y0 + F.y1) / 2];
    if ((e % 2 ? F.y1 - F.y0 : F.x1 - F.x0) < 0.9 || inWater(x, y) || fixedNear(x, y, x, y).some((Q) => Q !== F && Q.kind !== 'tree' && x > Q.x0 && x < Q.x1 && y > Q.y0 && y < Q.y1)) continue;
    if (oslStreet(x, y, nx, ny)) out.push({ x, y, nx, ny }); }
  PRZDOORS.set(F, out); return out; }
function przDoors(x, y, R) {   // the doors of the buildings round (x, y) within R b
  const out = []; for (const F of fixedNear(x - R, y - R, x + R, y + R)) if (F.kind === 'building') for (const D of przBDoors(F)) if (Math.hypot(D.x - x, D.y - y) < R) out.push(D);
  return out; }
function przSpots(k, x, y, ring = PRZEB.ring) {   // the lines a crosser of kind k can run round (x, y): [[x0, y0, x1, y1] …] — its start ring[0]–ring[1] b off
  const K = PRZK[k], out = [], inR = (q) => { const d = Math.hypot(q.x - x, q.y - y); return d >= ring[0] && d <= ring[1]; };
  if (K.od === 'drzwi') { const B = przDoors(x, y, ring[1] + K.len[1] + K.side[1]);
    for (const a of B) { if (!inR(a)) continue;
      for (const b of B) { if (a.nx * b.nx + a.ny * b.ny > -0.9) continue; const dx = b.x - a.x, dy = b.y - a.y, ac = dx * a.nx + dy * a.ny, sd = Math.abs(dx * a.ny - dy * a.nx);
        if (ac < K.len[0] || ac > K.len[1] || sd < K.side[0] || sd > K.side[1] || !przClear(a.x, a.y, b.x, b.y)) continue;
        out.push([a.x, a.y, b.x, b.y]); } } }
  else if (K.od === 'wlaz' && typeof SEWER !== 'undefined' && SEWER.on && MAPCAP.sewers) { const G = sewNet();
    for (const a of G.mh) { if (!inR(a)) continue;
      for (const b of G.mh) { const d = Math.hypot(b.x - a.x, b.y - a.y); if (b === a || d < K.len[0] || d > K.len[1] || !przClear(a.x, a.y, b.x, b.y)) continue;
        out.push([a.x, a.y, b.x, b.y]); } } }
  return out.sort((p, q) => Math.hypot(p[2] - p[0], p[3] - p[1]) - Math.hypot(q[2] - q[0], q[3] - q[1])); }   // (the shortest first: over the street, not along it)
const przOnRoad = (x, y) => CITYRUNS.some((R) => (R.hz ? Math.abs(y - R.c) < R.w / 2 && x >= R.a - R.w / 2 && x <= R.b + R.w / 2
  : Math.abs(x - R.c) < R.w / 2 && y >= R.a - R.w / 2 && y <= R.b + R.w / 2));
const przFree = (x, y) => !inWater(x, y) && !przOnRoad(x, y) && !fixedNear(x, y, x, y).some((F) => F.kind !== 'tree' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1);
function przPave(k, x, y, ring = PRZEB.ring) {   // v282 (D2790): where przSpots finds no door facing a door (no manhole by a manhole) round (x, y) — most of
  // the town: the doors face each other only here and there — the crosser runs from the pavement of a street near him over its carriageway to
  // the pavement opposite, diagonally (the cat out of a gap by a wall, the alligator out of a gully at the kerb); the same lines on every machine
  const K = PRZK[k], out = [], off = PRZEB.pave, gr = PRZEB.paveU, sh = PRZEB.paveS;
  for (const R of CITYRUNS) { const dc = Math.abs((R.hz ? y : x) - R.c), u = R.hz ? x : y; if (dc > ring[1] + R.w / 2 + off || u < R.a - ring[1] || u > R.b + ring[1]) continue;
    const half = R.w / 2 + off, ac = 2 * half; if (ac < K.len[0] || ac > K.len[1]) continue;
    for (const du of gr) { const u0 = Math.round(u) + du; if (u0 < R.a + 1 || u0 > R.b - 1) continue;
      for (const s of [1, -1]) for (const d of sh) { const u1 = u0 + d; if (u1 < R.a + 1 || u1 > R.b - 1 || Math.abs(d) < K.side[0] || Math.abs(d) > K.side[1]) continue;
        const [x0, y0, x1, y1] = R.hz ? [u0, R.c + s * half, u1, R.c - s * half] : [R.c + s * half, u0, R.c - s * half, u1], d0 = Math.hypot(x0 - x, y0 - y);
        if (d0 < ring[0] || d0 > ring[1] || !przFree(x0, y0) || !przFree(x1, y1) || !przClear(x0, y0, x1, y1)) continue; out.push([x0, y0, x1, y1]); } } }
  return out.sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y) || p[0] - q[0] || p[1] - q[1] || p[2] - q[2] || p[3] - q[3]); }   // (the nearest start first)
function przAdd(W, k, L, P, o = {}) {   // a crosser of kind k on the line L = [x0, y0, x1, y1] from now (P: the window's player; o.czarny, o.seed — its hash)
  const S = przState(W), K = PRZK[k], id = S.n++, h = o.seed ?? id, len = Math.hypot(L[2] - L[0], L[3] - L[1]);
  const pa = K.pause ? K.pause[0] + (K.pause[1] - K.pause[0]) * przR(W.seed | 0, h, 11) : 1, pt = K.pause ? Math.round(K.pauseT[0] + (K.pauseT[1] - K.pauseT[0]) * przR(W.seed | 0, h, 12)) : 0;
  const Z = { id, k, x0: L[0], y0: L[1], x1: L[2], y1: L[3], len, c0: W.cycle + (K.lid || 0), pa, pt, czarny: !!o.czarny,
    look: h32(RND.PRZEB, W.seed | 0, h, 13) % 4, st: 'run', pid: P ? P.id : null };
  S.list.push(Z); S.log.out++; if (Z.czarny) S.log.black++;
  if (k === 'aligator') { przSay(W, 'aligator_jest', P); event(W, 'hit', 'z kanału wyłazi ALIGATOR i sunie przez jezdnię do następnej studzienki — rozjedź go!', P ? P.id : undefined); }
  else if (Z.czarny) event(W, 'door', 'czarny kot wyszedł z bramy — oby nie przez twoją drogę…', P ? P.id : undefined);
  return Z; }
function przForce(W, k, P, o = {}) {   // the scenes and the tests: a crosser of kind k round player P now (o.czarny: a black cat; o.line: its own line)
  const at = posOf(W, P), C0 = o.line ? [o.line] : przSpots(k, at.x, at.y, o.ring), C = C0.length || o.line ? C0 : przPave(k, at.x, at.y, o.ring); if (!C.length) return null;
  return przAdd(W, k, C[o.pick ? o.pick % C.length : 0], P, o); }
const przSay = (W, lk, P) => { if (P && typeof MG !== 'undefined' && MG.on && typeof mgOut === 'function') mgOut(W, { at: W.cycle + 1, k: 'zwierz', lk, i: W.cycle, dla: P.id }); };
function przPlan(W, c) {   // the host's planner: a window every PRZEB.win steps — one draw a kind, the seed and the clock only; a window drawn with
  // no line round its player owes its crosser to the next PRZEB.owe windows (so the rarity stays the data's)
  if (c < PRZEB.first || (c - PRZEB.first) % PRZEB.win) return; const k = (c - PRZEB.first) / PRZEB.win, sd = W.seed | 0, ks = przKinds();
  for (let i = 0; i < ks.length; i++) { const K = PRZK[ks[i]], ow = W.przeb && W.przeb.owe && W.przeb.owe[i], owed = ow && ow.until >= k ? ow : null;
    if (!owed && przR(sd, k, i, 0) >= PRZEB.win / (K.every * 60 * PRZEB.cps)) continue;
    const S = przState(W); if (S.list.filter((Z) => Z.st === 'run').length >= PRZEB.keep) return; const owe = S.owe || (S.owe = {});
    const on = przStreet(W), P = on.length ? on[h32(RND.PRZEB, sd, k, i, 1) % on.length] : null, at = P && posOf(W, P);
    const C0 = P ? przSpots(ks[i], at.x, at.y) : [], C = C0.length || !P ? C0 : przPave(ks[i], at.x, at.y);   // (v282: no door by a door here — over the street's kerbs)
    if (!C.length) { if (!owed) owe[i] = { k, until: k + PRZEB.owe }; continue; }
    const k0 = owed ? owed.k : k; delete owe[i];
    przAdd(W, ks[i], C[h32(RND.PRZEB, sd, k, i, 2) % Math.min(3, C.length)], P, { seed: k0 * 16 + i, czarny: K.black ? przR(sd, k0, i, 7) < K.black : false }); } }
function przHit(W, Z, x, y) {   // the fastest car whose box covers the crosser at (x, y) now, or null
  const r = PRZK[Z.k].r; let best = null;
  for (const V of W.veh) { const st = V.st; if (V.t.boat || V.sinkT != null || Math.abs(st.x - x) > 2.2 || Math.abs(st.y - y) > 2.2) continue;
    const h = st.heading * D2R, fx = Math.sin(h), fy = Math.cos(h), dx = x - st.x, dy = y - st.y;
    if (Math.abs(dx * fx + dy * fy) > V.t.L / 2 + r || Math.abs(dx * fy - dy * fx) > V.t.W / 2 + r || (MAPCAP.city && apartAt(V, x, y, 0))) continue;
    if (!best || Math.abs(st.v) > Math.abs(best.st.v)) best = V; }
  return best; }
function przDie(W, Z, V, x, y) {   // run over: the body, the blood, the bits, the score, the cry
  const S = przState(W), K = PRZK[Z.k], u = Math.abs(V.st.v), P = typeof zooBlame === 'function' ? zooBlame(W, V) : W.players.find((Q) => Q.car === V) || null;
  const h = V.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], sd = W.seed | 0;
  Object.assign(Z, { st: 'dead', dx: x, dy: y, dh: Math.round(V.st.heading), dc: W.cycle, split: u >= GORE.split || Z.k === 'aligator', by: P ? P.id : null }); S.log.dead++;
  W.splats.push({ x, y, r: K.pool, col: 'rgba(140,14,12,0.9)' }); while (W.splats.length > 60) W.splats.shift();
  const L = Math.min(K.smear, 0.2 + u * GORE.smearK * (K.smear / GORE.smearMax)); W.smears.push({ x0: x, y0: y, x1: x + f[0] * L, y1: y + f[1] * L, w: K.r * 0.8 + u * 0.1 });
  if (W.smears.length > GORE.smears) W.smears.shift(); V.blood = 1;
  for (let j = 0; j < K.gibs; j++) { const a = h + (przR(sd, Z.id, j, 21) - 0.5) * 2.6, s = 0.06 + przR(sd, Z.id, j, 22) * 0.1;
    W.gibs.push({ x, y, vx: Math.sin(a) * s, vy: Math.cos(a) * s, t: 0, col: 'red' }); }
  W.sfx.push({ type: 'kill' }); if (Z.k === 'aligator') W.sfx.push({ type: 'crush' }); W.flashes.push({ x, y, r: 0.25 + K.pool, a: 0.5, t: 6 });
  if (P) { P.score += K.pts; P.kills++; W.popups.push({ x, y, txt: '+' + K.pts, t: 34 }); if (Z.k === 'aligator' && P.car === V) { W.shake = Math.max(W.shake, 6); wstrzas(W, 6, V); } }
  { const sq = stimEmit(W, 'corpse', x, y, null); if (sq) NIEPZW.add(sq); }   // v283 (D3113): an animal's body (niepokoj.js NIEP.zw)
  event(W, 'kill', Z.k === 'aligator' ? 'aligator rozjechany na krwawą miazgę — pół gada tu, pół tam, ale jucha!'
    : Z.czarny ? 'czarny kot rozjechany — pech murowany, uważaj na następnym skrzyżowaniu' : 'kot rozjechany — miauknął ostatni raz', P ? P.id : undefined);
  if (Z.k === 'aligator') przSay(W, 'aligator_trup', P); else if (P && !Z.czarny && przR(sd, Z.id, 23) < 0.5) przSay(W, 'kot_trup', P);
  if (Z.czarny && P) pechOn(W, P, Z); }
// ---- the black cat's bad luck
const pechOf = (W, id) => (W.przeb && W.przeb.pech[id]) || null;
function przJunction(x, y) {   // the town's junction (three ways or more) whose box (x, y) is in — its key, or null
  for (const J of CITYNET.junctions) if (J.n >= 3 && Math.abs(J.x - x) < PECH.jR && Math.abs(J.y - y) < PECH.jR) return J.i + ',' + J.j; return null; }
function pechOn(W, P, Z) {   // the curse on P (the black cat crossed by him or run over by him): the junction he is in now does not count
  const S = przState(W); if (S.pech[P.id]) return; const at = posOf(W, P); S.pech[P.id] = { c0: W.cycle, done: przJunction(at.x, at.y), cat: Z.id };   // (done: the junction he is in — not this one)
  event(W, 'hit', 'czarny kot przebiegł ci drogę — na następnym skrzyżowaniu uważaj!', P.id); przSay(W, 'pech_kot', P); }
const pechCarOk = (W, V) => (typeof czarCarOk === 'function' ? czarCarOk(W, V) : V.ai && V.state === 'ok' && !V.cop && !W.players.some((Q) => Q.car === V))
  && !(V.czar && V.czar.end > W.cycle) && !(V.pech && V.pech.end > W.cycle) && !V.ai.exit;
function pechStep(W, S) {   // every PECH.every steps: a cursed player in a new junction — the nearest town car rams him
  for (const id of Object.keys(S.pech)) { const C = S.pech[id], P = W.players.find((Q) => Q.id === +id);
    if (!P || W.cycle - C.c0 > PECH.t) { delete S.pech[id]; if (P) event(W, 'door', 'pech minął — czarny kot ci odpuścił', P.id); continue; }
    if (P.dead || (P.foot && P.foot.sewer) || (W.cycle - C.c0) % PECH.every) continue; const at = posOf(W, P), j = przJunction(at.x, at.y);
    if (!j || C.done === j) continue; C.done = j;   // (one try a junction)
    const dd = (V) => Math.hypot(V.st.x - at.x, V.st.y - at.y), V = W.veh.filter((U) => pechCarOk(W, U) && dd(U) >= PECH.R[0] && dd(U) <= PECH.R[1])
      .sort((a, b) => dd(a) - dd(b) || a.uid - b.uid)[0];
    if (!V) continue;   // (no car here: the next junction)
    if (V.ai.lock) lockDrop(W, V); if (!V.ai.rejoin) V.ai.rejoin = rejoinPlan(V); V.pech = { pid: P.id, end: W.cycle + PECH.ramT, c0: W.cycle };
    S.rams.push(V.uid); S.log.rams++; delete S.pech[id];
    event(W, 'hit', `czarny kot się mści — ${V.t.name} rusza prosto na ciebie!`, P.id); przSay(W, 'pech_taran', P); } }
function pechDrive(W, V) {   // VCTL 'pech': flat out at the cursed player, aimed a little ahead of his car
  const P = W.players.find((Q) => Q.id === V.pech.pid); if (!P || P.dead || V.pech.end <= W.cycle) return { throttle: 0, brake: 1, steer: 0, back: 0 };
  const at = posOf(W, P), q = !P.foot && P.car ? velOf(P.car.st) : [0, 0], d0 = Math.hypot(at.x - V.st.x, at.y - V.st.y), ld = Math.min(PECH.lead, d0 / PECH.v);
  const want = Math.atan2(at.x + q[0] * ld - V.st.x, at.y + q[1] * ld - V.st.y) / D2R, d = wrap(want - V.st.heading);
  return { throttle: V.st.v < PECH.v ? 1 : 0, brake: 0, steer: Math.abs(d) < 5 ? 0 : d > 0 ? 1 : -1, back: 0 }; }
VCTL.def('pech', { rank: 6, is: (W, V) => !!(V.pech && V.ai && V.pech.end > W.cycle), control: pechDrive });   // (after the uncle's 'czar', before 'rejoin')
function pechRams(W, S) {   // the rammers: one that reached its player (his car's box, him on foot) lets go after a moment; gone ones forgotten
  S.rams = S.rams.filter((uid) => { const V = W.veh.find((U) => U.uid === uid); if (!V || !V.pech || V.pech.end <= W.cycle) return false;
    const P = W.players.find((Q) => Q.id === V.pech.pid); if (!P) { V.pech.end = W.cycle; return false; }
    const hit = P.foot ? Math.hypot(P.foot.x - V.st.x, P.foot.y - V.st.y) < V.t.L / 2 + 0.2 : ramGap(V, P.car) < PECH.hit;
    if (hit && !V.pech.hit) { V.pech.hit = W.cycle; V.pech.end = Math.min(V.pech.end, W.cycle + 8); } return true; }); }
// ---- the step
function przObst(W, L) {   // v283 (D3107): omijanie.js omijCiala — a cat running over the carriageway now, for the traffic's drivers an obstacle alive as one
  // lying in the road, but one that runs: they slow and wait short of it till it is past (never round it, never over it); you can still run one over, and the alligator stays the traffic's as before
  const S = W.przeb; if (!S) return; const c = W.cycle;
  for (const Z of S.list) { if (Z.st !== 'run' || Z.k !== 'kot' || c < Z.c0) continue; const [x, y] = przPos(Z, c); if (krawezNa(x, y)) L.push([x, y, PRZK.kot.r, true, 1]); } }
function stepPrzeb(W) {   // sim.js tick, after the walkers: the planner, every crosser on its line, the cars over them, the curse
  if (!PRZEB.on) return; const c = W.cycle; przPlan(W, c); const S = W.przeb; if (!S) return;
  for (const Z of S.list) { if (Z.st !== 'run') continue; const [x, y, q] = przPos(Z, c);
    if (q >= 1) { Z.st = 'gone'; Z.gc = c; S.log.gone++; continue; }
    if (c < Z.c0) continue;   // (the alligator still pushing the manhole's lid aside: under it)
    const V = przHit(W, Z, x, y), u = V ? Math.abs(V.st.v) : 0;
    if (V && u >= PRZK[Z.k].kill) { przDie(W, Z, V, x, y); continue; } if (u > 0.005) Z.c0++;   // (a slow car: it waits for it to pass; under a parked one it goes on)
    if (Z.czarny && !Z.cursed && q >= 0.5) { Z.cursed = true;
      for (const P of przStreet(W)) { const at = posOf(W, P); if (Math.hypot(at.x - x, at.y - y) < PRZEB.see) pechOn(W, P, Z); } } }
  S.list = S.list.filter((Z) => (Z.st === 'gone' ? c - Z.gc < 12 : Z.st !== 'dead' || c - Z.dc < PRZEB.deadT
    || (c - Z.dc < 4 * PRZEB.deadT && przStreet(W).some((P) => { const at = posOf(W, P); return Math.hypot(at.x - Z.dx, at.y - Z.dy) < PRZEB.near; }))));
  if (Object.keys(S.pech).length) pechStep(W, S); if (S.rams.length) pechRams(W, S); }
// ---- the network (NETF 'pb'): each crosser in the guest's view — [id, kind, black, x0, y0, x1, y1, age, pause share ×1000, pause steps, look, state, x, y, h, dead age, split]
const PRZST = ['run', 'dead', 'gone'], przR3 = (v) => Math.round(v * 1000) / 1000;
function przFrame(W, near) {
  if (!W.przeb || !W.przeb.list.length) return null; const c = W.cycle, out = [];
  for (const Z of W.przeb.list) { const [x, y] = Z.st === 'dead' ? [Z.dx, Z.dy] : przPos(Z, c); if (near && !near(x, y)) continue;
    const r = [Z.id, przKinds().indexOf(Z.k), Z.czarny ? 1 : 0, przR3(Z.x0), przR3(Z.y0), przR3(Z.x1), przR3(Z.y1),
      Math.min(99999, c - Z.c0), Math.round(Z.pa * 1000), Z.pt, Z.look, PRZST.indexOf(Z.st)];
    if (Z.st === 'dead') r.push(przR3(Z.dx), przR3(Z.dy), Z.dh, Math.min(99999, c - Z.dc), Z.split ? 1 : 0); out.push(r); }
  return out.length ? out : null; }
function przApply(W, rows, c) {   // the guest: the crossers in his view where the host has them (a crosser's motion from its age: przPos)
  const S = przState(W); S.list = (rows || []).filter((r) => Array.isArray(r) && r.length >= 12 && przKinds()[r[1]]).map((r) => {
    const Z = { id: r[0], k: przKinds()[r[1]], czarny: !!r[2], x0: r[3], y0: r[4], x1: r[5], y1: r[6], c0: c - r[7], pa: r[8] / 1000, pt: r[9], look: r[10], st: PRZST[r[11]] || 'run' };
    Z.len = Math.hypot(Z.x1 - Z.x0, Z.y1 - Z.y0); if (Z.st === 'gone') Z.gc = c;
    if (Z.st === 'dead' && r.length >= 17) Object.assign(Z, { dx: r[12], dy: r[13], dh: r[14], dc: c - r[15], split: !!r[16] }); return Z; }); }
NETF.add({ key: 'pb', at: 'shared', on: (W) => !!W.przeb, of: (W, id, c) => przFrame(W, c && c.near),
  sig: (out) => (out ? JSON.stringify(out.map((r) => [r[0], r[11], r[2]])) : ''), send: (out) => out || [], apply: (W, d) => przApply(W, d, W.cycle) });
