// @furki rank=1073 core
// @furki export=WSW,wswStep,wswPara,wswStart,wswCur,wswMeta,wswCars
// @furki switch=WSW url=wyscigsw default=off z=Z514 d=D2636,D2851 v=v282 — WSW=1: a street race at the lights (a rival burning rubber beside you, two town cars
// @furki switch=WSW — racing on their own); off by default after v282's second round, on in its scenes (D2851: zpoj_nitro_net_test red with it on — the
// @furki switch=WSW — guest's random drive wrecked his car at 0.85 b/step after a challenge changed its path; no nitro or frame fault, 0 mismatched);
// @furki switch=WSW — ?wyscigsw=1 turns it on
// furki — Z514 part 5 (Michał 31.12 02:18: „Zgadzam się na twoje mechaniki.” — „wyścig uliczny na światłach — auto obok pali gumę i wyzywa”;
// 02:18 „stojąc w miejscu ma się mieć wrażenie żyjącego miasta — niech rzeczy dzieją się same”; v281m, D2636–D2639, OWN). Two cars side by side at
// a red light (the town's traffic waiting for its light — traffic.js ai.waitOn 'light' —, the same way, one lane apart, nose to nose) RACE:
//   gracz — your car stands still beside one of the town's cars at a red light: its driver burns rubber (smoke from its wheels, the squeal), honks
//           and shouts his challenge (the strip); the finish is the junction straight ahead WSW.meta b away (a chequered flag there, the GPS and
//           the map show it); on the green he goes with WSW.cruise. You first within WSW.r b of the finish: tokens (KARTY.za.wyscig, karty.js; no
//           tokens in this game: WSW.pkt points) and the uncle's line; he first, or you on foot, your car wrecked, the time out: his taunt;
//   npc   — now and then (a draw of h32 of the seed and the window, WSW.p each WSW.every steps past WSW.first, WSW.cool apart) two of the town's
//           cars side by side at a red light near a player (within WSW.near b — city life for one who stands still): both burn rubber, both go
//           on the green with WSW.cruise to the finish ahead; the strip tells those within WSW.hear b.
// The rival drives the town's way (traffic.js: the lights, the queues, the junctions' speed), only faster and straight on to the finish (its
// trip: the straight run of the net, trips.js routeTurn) — then back to its own pace and way. The host's state W.wsw (plain data, the cars by
// uid). No draw of W.R; the smoke's own value by the clock (as model.js burnStep's).
const WSWSCENA = typeof location !== 'undefined' && /[?&]scena=wyscig-/.test(location.search || '');   // D2851: ?scena=wyscig-… (scenes_v281m.js) on
const WSW = { on: CITYSW('wyscigsw', typeof FURKI_WSW !== 'undefined' ? FURKI_WSW : WSWSCENA), every: 23, first: 1380, cool: 2760, p: 0.35, near: 26, hear: 22,
  lat: [0.3, 1.9], lon: 1.3, cruise: 0.27, meta: [30, 75], min: 16, r: 2.2, czas: 1150, gaz: 300, coolP: 920, pkt: 500, chk: 6, cps: 23, m: 300 / (23 * 3.6) };   // (steps; b; b/step; m: metres a block — view_msgs.js ODL)
Object.assign(RND, { WSW: 287 });   // (rnd.js: its own stream — the pairs' draw, the lines; D2783: 287, STL has 282)
const wswState = (W) => W.wsw || (W.wsw = { n: 0, list: [], lastN: -1e9, lastP: {} });
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { if (W.wsw) delete W.wsw.lastP[id]; });   // Z231 (v282 D2822): his cooldown goes with him
const wswCur = (W, pid) => (W.wsw ? W.wsw.list.find((R) => R.k === 'gracz' && R.p === pid) : null) || null;
const wswByUid = (W, u) => (u == null ? null : W.veh.find((V) => V.uid === u) || null);
const wswCars = (W, R) => [wswByUid(W, R.a), wswByUid(W, R.b)].filter(Boolean);
const wswMine = (W, V) => W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
function wswOK(W, V) {   // one of the town's cars waiting at a red light, free to race
  return !!V.ai && V.state === 'ok' && !V.svc && !V.cop && !V.t.bus && !V.t.boat && !V.t.police && !V.wsw && V.ai.waitOn === 'light' && Math.abs(V.st.v) < 0.012
    && !V.ai.arc && !V.ai.exit && V.uid != null && !wswMine(W, V); }
function wswBeside(A, B, dir) {   // B beside A: [along, across] in A's way, or null (not the same way, not one lane apart, not nose to nose)
  if (Math.abs(wrap(A.st.heading - B.st.heading)) > 30) return null; const [dx, dy] = DIRS[dir], ux = B.st.x - A.st.x, uy = B.st.y - A.st.y;
  const lon = ux * dx + uy * dy, lat = Math.abs(ux * dy - uy * dx); return lat >= WSW.lat[0] && lat <= WSW.lat[1] && Math.abs(lon) <= WSW.lon ? [lon, lat] : null; }
function wswMeta(V) {   // the finish: the junction straight ahead past WSW.meta[0] b (at most WSW.meta[1]) — { i, j, x, y, len, path } or null
  const d = V.ai.d, J = junctionAhead(V.st.x, V.st.y, d); if (!J || J.dead || typeof J.j !== 'number' || !exitOK(J, d)) return null;
  let i = J.i, j = J.j, len = Math.hypot(J.x - V.st.x, J.y - V.st.y); const path = [];
  for (let k = 0; k < 12 && len < WSW.meta[0]; k++) { const nb = nbrs(i, j).find((q) => q[2] === d); if (!nb || len + nb[3] > WSW.meta[1]) break;
    path.push({ i, j, dir: d }); len += nb[3]; i = nb[0]; j = nb[1]; }
  if (!path.length || len < WSW.min) return null; const N = CITYNET.nodes.get(CITYNET.key(i, j)); if (!N) return null;
  return { i, j, x: N.x, y: N.y, len, path, J }; }
function wswRival(W, V, M) {   // V races: straight on to the finish, its pace kept to give back
  V.wsw = 1; V.ai.wswCr = V.ai.cruise; V.ai.trip = { to: [M.i, M.j], path: M.path.map((s) => ({ ...s })), t0: W.cycle, from: [M.J.i, M.J.j], via: [], svc: true };
  V.ai.decided = null; V.ai.turn = V.ai.d; }   // (svc: no trip of the town's balance, trips.js finishTrip; its turn at this junction: straight on)
function wswFree(W, V) { if (!V) return; V.wsw = 0; if (V.ai) { if (V.ai.wswCr != null) V.ai.cruise = V.ai.wswCr; V.ai.wswCr = null; } }
function wswStart(W, k, A, B, P, M) {   // a race: k 'gracz' (A the rival, P the player) or 'npc' (A and B) to the finish M
  const S = wswState(W), R = { id: ++S.n, k, a: A.uid, b: B ? B.uid : null, p: P ? P.id : null, st: 'gaz', c0: W.cycle, c1: 0, fx: M.x, fy: M.y, len: Math.round(M.len),
    gdzie: typeof kronGdzie === 'function' ? kronGdzie(M.x, M.y) : '' };
  wswRival(W, A, M); if (B) { const M2 = wswMeta(B); if (M2 && M2.i === M.i && M2.j === M.j) wswRival(W, B, M2); else { B.wsw = 1; B.ai.wswCr = B.ai.cruise; } }
  S.list.push(R); W.sfx.push({ type: 'horn', x: A.st.x, y: A.st.y, npc: true });
  if (P) { S.lastP[P.id] = W.cycle; const t = WSWLINIE.wyzwanie[h32(RND.WSW, W.seed | 0, W.cycle, 1) % WSWLINIE.wyzwanie.length];
    event(W, 'door', `Kierowca obok pali gumę: „${t}” — wyścig do skrzyżowania ${Math.round(R.len * WSW.m / 10) * 10} m prosto (${R.gdzie}). Ruszaj na zielonym!`, P.id); }
  else { S.lastN = W.cycle; for (const Q of W.players) { const q = posOf(W, Q); if (q && Math.hypot(q.x - A.st.x, q.y - A.st.y) < WSW.hear) event(W, 'door', 'Dwa auta palą gumę spod świateł — wyścig uliczny!', Q.id); } }
  return R; }
function wswSmoke(W, V, big) {   // rubber from the driven wheels (model.js burnStep's puffs)
  const a = V.st.heading * D2R, bk = -0.38 * V.t.L; for (const sd of [-1, 1]) W.smoke.push({ x: V.st.x + Math.sin(a) * bk + sd * 0.2 * Math.cos(a),
    y: V.st.y + Math.cos(a) * bk - sd * 0.2 * Math.sin(a), t: 0, fire: false, big: !!big, s: (W.cycle % 7) / 7 }); }
function wswPara(W) {   // the town's cars: a pair side by side at a red light near a player → [A, B] or null
  const L = W.veh.filter((V) => wswOK(W, V) && W.players.some((Q) => { const q = posOf(W, Q); return q && Math.hypot(q.x - V.st.x, q.y - V.st.y) < WSW.near; }));
  for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (L[a].ai.d === L[b].ai.d && wswBeside(L[a], L[b], L[a].ai.d)) return [L[a], L[b]];
  return null; }
function wswZaczep(W, P) {   // P's car still beside a town car at its red light → [rival, finish] or null
  const U = P.car; if (P.foot || !U || !U.st || U.state === 'wreck' || Math.abs(U.st.v) > 0.02 || P.dead > 0 || P.busted > 0 || (P.wanted || 0) >= 2) return null;
  for (const V of W.veh) { if (V === U || !wswOK(W, V) || Math.hypot(V.st.x - U.st.x, V.st.y - U.st.y) > 2.2 || !wswBeside(V, U, V.ai.d)) continue;
    const M = wswMeta(V); if (M) return [V, M]; }
  return null; }
function wswEnd(W, R, why, P) {   // the end: why 'wygral' | 'przegral' | 'czas' | 'meta' (the pair's) — the rivals back to their own pace
  R.st = 'koniec'; R.why = why; for (const V of wswCars(W, R)) wswFree(W, V); if (!P) return;
  const pog = typeof pogPam === 'function' && !!pogPam(W, P.id), say = (lk, v) => { if (typeof mgOut === 'function' && typeof MG === 'object' && MG.on)
    mgOut(W, { at: W.cycle + 1, k: 'moc', lk, i: h32(RND.WSW, W.seed | 0, R.id, 2) % 64, dla: P.id, v }); };
  if (why === 'wygral') { const tok = typeof KARTY === 'object' && KARTY.on && typeof kAdd === 'function', n = tok ? KARTY.za.wyscig || 2 : WSW.pkt;
    if (tok) kAdd(W, P.id, n); else P.score = (P.score || 0) + n; W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id });
    const z = tok ? `${n} ${typeof odmLiczba === 'function' ? odmLiczba(n, 'żeton', 'żetony', 'żetonów') : 'żet.'}` : `${n} pkt`;
    event(W, 'pick', `Wygrany wyścig spod świateł! +${z}`, P.id); say(pog ? 'wsw_wygral_pog' : 'wsw_wygral', { n: z }); }
  else { const t = WSWLINIE.drwi[h32(RND.WSW, W.seed | 0, R.id, 3) % WSWLINIE.drwi.length]; event(W, 'door', `Kierowca z wyścigu: „${t}”`, P.id);
    say(pog ? 'wsw_przegral_pog' : 'wsw_przegral', {}); } }
function wswRace(W, R) {   // one race, every step
  const A = wswByUid(W, R.a), P = R.p != null ? playerById(W, R.p) : null, c = W.cycle;
  if (!A || !A.ai || A.state === 'wreck') { wswEnd(W, R, P ? (A && A.state === 'wreck' ? 'wygral' : 'przegral') : 'meta', P); return; }   // (the rival wrecked: yours; gone
  // out of the town's ring unseen — he left you far behind: his)
  if (P && (!W.players.includes(P) || P.dead > 0 || P.busted > 0 || P.foot || !P.car || P.car.state === 'wreck')) { wswEnd(W, R, 'przegral', P); return; }
  const cars = wswCars(W, R);
  if (R.st === 'gaz') {   // burning rubber at the red light; the green (the rival rolls) starts it
    if (c % 3 === 0) for (const V of cars) wswSmoke(W, V, false); if (c % 12 === 0) W.sfx.push({ type: 'skid', x: A.st.x, y: A.st.y });
    if (A.st.v > 0.02 || (A.ai.waitOn !== 'light' && c - R.c0 > 30)) { R.st = 'jazda'; R.c1 = c; for (const V of cars) if (V.ai) V.ai.cruise = WSW.cruise; }
    else if (c - R.c0 > WSW.gaz) wswEnd(W, R, 'czas', null); return; }
  if (c - R.c1 < 20 && c % 2 === 0) for (const V of cars) wswSmoke(W, V, true);
  const at = (q) => q && Math.hypot(q.x - R.fx, q.y - R.fy) < WSW.r;
  if (P && at(P.car.st)) { wswEnd(W, R, 'wygral', P); return; }
  if (cars.some((V) => at(V.st))) { wswEnd(W, R, P ? 'przegral' : 'meta', P); return; }
  if (c - R.c1 > WSW.czas) wswEnd(W, R, P ? 'przegral' : 'czas', P); }
function wswStep(W) {   // zaplecze.js z514Step: the races on, a challenge beside a player, now and then a pair of the town's own
  if (!WSW.on || !MAPCAP.city || !CITYNET) return; const S = wswState(W), c = W.cycle;
  for (const R of S.list) if (R.st !== 'koniec') wswRace(W, R);
  if (S.list.length > 8) S.list = S.list.filter((R) => R.st !== 'koniec' || c - R.c0 < 600);
  if (c % WSW.chk === 0) for (const P of W.players) { if (P.bot || wswCur(W, P.id) && wswCur(W, P.id).st !== 'koniec') continue;
    if (S.lastP[P.id] != null && c - S.lastP[P.id] < WSW.coolP) continue; const z = wswZaczep(W, P); if (z) wswStart(W, 'gracz', z[0], null, P, z[1]); }
  if (c < WSW.first || c % WSW.every || c - S.lastN < WSW.cool || S.list.some((R) => R.k === 'npc' && R.st !== 'koniec')) return;
  if (u01(h32(RND.WSW, W.seed | 0, Math.floor(c / WSW.every))) >= WSW.p) return;
  const pr = wswPara(W); if (!pr) return; const M = wswMeta(pr[0]); if (M) wswStart(W, 'npc', pr[0], pr[1], null, M); }
const WSWLINIE = { wyzwanie: ['Co, dziadek, ścigamy się?', 'Twoja stara jeździ szybciej!', 'Na zielonym zobaczymy, kto tu ma jaja!', 'Do skrzyżowania, przegrany stawia flaszkę!',
  'Ta puszka w ogóle jedzie?', 'Gaz do dechy, cieniasie!'], drwi: ['Ha! Wracaj na rower!', 'Kupił prawko na bazarze!', 'Pozdrów mamę, frajerze!', 'Następnym razem weź traktor!'] };
if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
  wsw_wygral: ['{nick} wygrał wyścig spod świateł! {n} od wujka. Tamten płacze w zderzak.', 'Brawo, {nick}! Spalona guma, {n} w kieszeni, mandat na poczcie.',
    'Wujek widział: {nick} pierwszy. {n}. Tamten niech kupi rower.'],
  wsw_przegral: ['{nick}, przegrałeś spod świateł. Wujek się wstydzi przy sąsiadach.', 'Ha! {nick} dostał baty na prostej. Może autobus, synek?',
    'Przegrana, {nick}. Tamten już opowiada na osiedlu, a wujek nie ma co powiedzieć.'],
  wsw_wygral_pog: ['Wygrałeś, {nick}, {n}. Ale wujek dalej pamięta pogrzeb. Nie myśl, że zapomniał.'],
  wsw_przegral_pog: ['Przegrałeś, {nick}. Karawan jeździ szybciej niż ty — a wiesz, skąd wujek to wie.'] });
