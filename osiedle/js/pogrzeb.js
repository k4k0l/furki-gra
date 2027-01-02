// @furki rank=1074 core
// @furki export=POGRZEB,VTZALOB,pogPam,pogMark,pogStep,pogCars,pogForce
// @furki switch=POGRZEB url=pogrzeb default=on z=Z514 d=D2640 v=v281 — POGRZEB=0: no funeral in the town's calendar (no hearse's convoy, no mourners, the uncle remembers nothing)
// furki — Z514 part 6 (Michał 31.12 02:18: „Zgadzam się na twoje mechaniki.” — „pogrzeb z karawanem — kondukt przez miasto, rozjechanie go
// wujek pamięta do końca gry”; 02:18 „stojąc w miejscu ma się mieć wrażenie żyjącego miasta — niech rzeczy dzieją się same”; v281m,
// D2640–D2645, OWN). Two ROWS of the town's calendar (events_town.js EVDEFS), no new frame: POGRZEB — kind 'jedzie' as the wedding's convoy
// (events_wed.js: the house, the church from the board's data — VENUE.places('kosciol') —, the cars as the town's traffic through the lights,
// the budget, the end when wrecked or taken), its row naming its own cars (vts: the hearse KARAWAN of pojazdy.js first, three mourners' cars
// VT.ZALOB with their lights on — view_z514.js), its pace (cruise: a walking convoy, slower than a wedding), its silence (cicho: no horn) and
// its births ON THE WAY (mid: a player the convoy passes by the clock sees it born out of sight there and driving on to the church — a town
// that lives while you stand still); ZALOBNICY — kind 'idzie' as the brass band, never planned by the calendar (p 0): when the convoy's first
// car reaches the church its mourners walk off from the church's kerb, the priest first, eight in black behind him.
// Hit it — a player's car bumping a convoy's car (its damage rose with his car touching it), a convoy's car wrecked or taken, a mourner killed
// near him — and the uncle REMEMBERS it to the end of the game: W.pogPam[id] (the world's state: the host's, saved with the game), his line at
// once and again every POGRZEB.przyp s, the backroom's price (zaplecze.js) and the street race's lines (wyscig_sw.js) say it too.
// No draw of W.R: the calendar's own draws (h32 of the seed and the window), the lines' by h32.
const POGRZEB = { on: CITYSW('pogrzeb', typeof FURKI_POGRZEB !== 'undefined' ? FURKI_POGRZEB : true), przyp: 150, cps: 23, blisko: 8, dotyk: 0.35, zal: 6 };
Object.assign(RND, { POGRZEB: 288 });   // (rnd.js: its own stream — the lines; D2783: 288, PASY has 283)
const VTZALOB = VT.ZALOB = { name: 'auto żałobników', p: 'B', L: 0.95, W: 0.45, col: 'zalob', m: 1, zalob: true, drive: 'fwd' };   // dark, the lights on (view_z514.js)
if (typeof MAT === 'object' && MAT.car && !MAT.car.zalob) MAT.car.zalob = '#1c1b20';
if (TOWNEV.kinds) Object.assign(TOWNEV.kinds, { pogrzeb: POGRZEB.on, zalobnicy: POGRZEB.on });   // (events_town.js evOn: off — never planned, never born)
EVDEFS.push(...POGRZEBDEF);   // (D2825: the two definitions in pogrzeb_def.js — registered before tryb.js's)
function pogRing(x, y) {   // the nearest point of any lot's walking ring (the village's too — townLots() has only the town's) → [x, y, d]
  let best = null; for (const l of LOTS) { const Rg = ringOf(l); for (let k = 0; k < Rg.length; k++) { const [ax, ay] = Rg[k], [bx, by] = Rg[(k + 1) % Rg.length], L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2)), px = ax + (bx - ax) * t, py = ay + (by - ay) * t, d = Math.hypot(px - x, py - y);
    if (!best || d < best[2]) best = [px, py, d]; } } return best; }
function pogDoor(d) {   // where the hearse stops: the kerb by the church's door (events_wed.js wedMake: cityCallEdge of the venue) → { x, y } | null
  const Vn = VENUE.places(d.area.from)[0], to = Vn && cityCallEdge(Vn.x, Vn.y, 'wesele'); return to ? { x: to[0].ax, y: to[0].ay } : Vn || null; }
function pogRoute(W, R, d, P) {   // the mourners' way: from the church's kerb along the pavements to a lot len b off (as events_town.js evRoute, every lot)
  const S = pogRing(P.x, P.y); if (!S) return null; const L0 = LOTS.filter((l) => { const dd = Math.hypot((l.x0 + l.x1) / 2 - S[0], (l.y0 + l.y1) / 2 - S[1]); return dd >= d.len[0] && dd <= d.len[1]; });
  for (let t = 0; t < 12 && L0.length; t++) { const l = L0[Math.floor(R() * L0.length)], T = pogRing((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2);
    const p0 = T && pavePath(S[0], S[1], T[0], T[1], { noFerry: true, raised: true }); if (!p0 || p0.length < 2) continue;
    const back = Math.hypot(p0[1][0] - S[0], p0[1][1] - S[1]) < Math.hypot(p0[1][0] - p0[0][0], p0[1][1] - p0[0][1]);   // (its first node behind the door: skipped)
    const pts = Math.hypot(p0[0][0] - S[0], p0[0][1] - S[1]) > 0.3 ? [[S[0], S[1]], ...p0.slice(back ? 1 : 0)] : p0;   // (pavePath starts at its graph's node: from the door)
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (L >= d.len[0] && L <= d.len[1] * 1.8) return { pts: pts.flatMap(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]), L }; }
  return null; }
VENUE.rule('zaloba', { spots: evMarchSpots, make: (W, R, d, P, e, c0) => { const r = pogRoute(W, R, d, pogDoor(d) || P); if (!r) return false; e.pts = r.pts; e.x = r.pts[0]; e.y = r.pts[1];
  e.end = c0 + Math.ceil(r.L / d.v); return true; } });   // (a march as the band's — events_town.js evMarchSpots, stepEvPed — on its own way,
// from the funeral's church whatever house it was born of)
const pogCars = (W, e) => W.veh.filter((V) => V.svc && V.svc.ev === e.id);
const pogPam = (W, id) => (W.pogPam && W.pogPam[id]) || null;   // the uncle's memory of player id: { c, co, n, nx } or null
function pogNear(W, x, y, r) { let best = null, bd = r; for (const P of W.players) { if (P.dead) continue; const q = posOf(W, P); if (!q) continue;
  const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = P; } } return best; }
function pogMark(W, P, co) {   // player P hit the funeral (co: 'taran' | 'rozbity' | 'porwany' | 'zalobnik') — remembered for the rest of the game
  if (!P || P.bot) return null; const M = W.pogPam || (W.pogPam = {}), old = M[P.id];
  if (old) { old.n++; old.co = co; return old; }
  M[P.id] = { c: W.cycle, co, n: 1, nx: W.cycle + POGRZEB.przyp * POGRZEB.cps };
  event(W, 'door', co === 'zalobnik' ? 'Żałobnik pod kołami. Wujek to zapamięta do końca gry.' : 'Wjechałeś w kondukt żałobny. Wujek to zapamięta do końca gry.', P.id);
  pogSay(W, P.id, 'pog_pamiec', co); return M[P.id]; }
const POGCO = { taran: 'taranował kondukt', rozbity: 'rozbił karawan', porwany: 'ukradł auto z konduktu', zalobnik: 'rozjechał żałobnika' };
function pogSay(W, id, lk, co) { if (typeof mgOut !== 'function' || typeof MG !== 'object' || !MG.on) return;
  mgOut(W, { at: W.cycle + 1, k: 'moc', lk, i: h32(RND.POGRZEB, W.seed | 0, W.cycle, id) % 64, dla: id, v: { co: POGCO[co] || POGCO.taran } }); }
function pogConvoy(W, e) {   // a live, born convoy: who bumps it, wrecks it, takes it
  for (const V of pogCars(W, e)) { const d0 = V.pgD == null ? V.dmg || 0 : V.pgD; V.pgD = V.dmg || 0;
    const Q = W.players.find((P) => P.car === V || (P.entering && P.entering.V === V)); if (Q) { if (!V.pgT) { V.pgT = 1; pogMark(W, Q, 'porwany'); } continue; }
    if (V.state === 'wreck') { if (!V.pgW) { V.pgW = 1; pogMark(W, pogNear(W, V.st.x, V.st.y, POGRZEB.blisko), 'rozbity'); } continue; }
    if ((V.dmg || 0) <= d0) continue;   // (its damage rose this step: whose car touches it?)
    for (const P of W.players) { const U = P.car; if (P.foot || !U || U === V || !U.st) continue;
      if (Math.hypot(U.st.x - V.st.x, U.st.y - V.st.y) < (U.t.L + V.t.L) / 2 + POGRZEB.dotyk) { pogMark(W, P, 'taran'); break; } } } }
function pogMourners(W, e) {   // the mourners' march: one of them dead — the nearest player did it
  for (const p of W.peds) { if (p.cev !== e.id || p.pgK || !(p.mode === 'dead' || p.mode === 'burning' || p.mode === 'carried')) continue; p.pgK = 1;
    pogMark(W, pogNear(W, p.x, p.y, POGRZEB.zal), 'zalobnik'); } }
function pogStep(W) {   // zaplecze.js z514Step: the town's funerals and their mourners, the uncle's memory
  if (!POGRZEB.on || !W.cityEvents) return;
  for (const e of W.cityEvents.list) { if (e.st === 'done') continue;
    if (e.def === 'pogrzeb') { if (e.mat) pogConvoy(W, e); }
    else if (e.def === 'zalobnicy' && e.mat) pogMourners(W, e); }
  if (!W.pogPam) return; const c = W.cycle;
  for (const id of Object.keys(W.pogPam)) { const M = W.pogPam[id]; if (c < M.nx) continue; M.nx = c + POGRZEB.przyp * POGRZEB.cps;   // (again and again, to the end)
    if (W.players.some((P) => String(P.id) === id && !P.bot)) pogSay(W, +id, 'pog_wraca', M.co); } }
function pogForce(W, at) {   // the dev scenes: a funeral now, its convoy born round `at` ({x, y}: a house's kerb) and driving to the church
  return typeof forceEvent === 'function' ? forceEvent(W, 'pogrzeb', 7, at) : null; }
if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
  pog_pamiec: ['{nick} {co}. Wujek to zapamięta do końca gry. I nieboszczyk też.', 'Pogrzeb, {nick}! Trumna spadła z karawanu, babcia z wózka. Wujek nie zapomni.',
    '{nick}, w kondukt? Ksiądz przeklął po łacinie, wujek po polsku. Do końca gry.', 'Zapisane, {nick}: {co}. Wujek pamięta jak słoń, mści się jak teściowa.'],
  pog_wraca: ['{nick}, wujek dalej pamięta, jak {co}. Wdowa też.', 'Pamiętasz pogrzeb, {nick}? Bo wujek pamięta. Codziennie.',
    'Wujek zapalił znicz. Za nieboszczyka i za twoje sumienie, {nick}.', '{nick}, nieboszczyk się w grobie przewraca. Przez ciebie, bo {co}.',
    'Jak umrzesz, {nick}, wujek przyjdzie na twój pogrzeb. Autem.', 'Rodzina z pogrzebu pyta o ciebie, {nick}. Wujek dał adres.'] });
