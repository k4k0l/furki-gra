// @furki rank=1103 core
// @furki export=LIMO,LIMOROW,LIMOKRZYK,LIMOSZOFER,limoOf,limoNoc,limoNocne,limoPas,limoJack,limoBorn
// @furki switch=LIMO url=limuzyna default=on z=Z336 d=D1770 v=v273 — LIMO=0: no limousine in the districts' traffic nor by the club and the hotels at night
// @furki switch=LIMO — (the row stays in VT: a scene or the uncle can still put one down); the traces are v273's
// furki — Z336 limousines (v274d, D1770–D1774, OWN; Michał 29.12 14:07: „Limuzyny, JASNE!” — zzycie's D1465 held them back for the vehicles'
// table test, now approved). A row of the vehicles' table (model.js VT, as pojazdy2.js's: a body recipe in view_limuzyna.js, drivable by E as any
// car): a long black stretch car with its chauffeur and, now and then, a passenger in a suit or a fur on the back seat.
//   Where: a share of the ordinary cars (B, C, D) the traffic is born with in the business and rich districts — zycie.js ZYCIEROWS gets the key
//     LIMO in its rows (Śródmieście, Starówka, Nadmorze; by day and in the evening, fewer at night) — and at night (and less in the evening) more of
//     them by the club and the hotels (limoNocne: LMBOARD's klub, the seaside's fronts HOTEL…, PENSJONAT, KASYNO, KLUB …; zycie.js zyAuto asks
//     limoNoc for a car its row left plain). A hash of the world's seed and the car's number — never a draw (RND.LIMO).
//   How it drives: its own profile (PARAMS.LIMO from car B: less pull, more drag — slow; m 2.6 — heavy), the automatic's slow pedal ramp, the
//     widest circle of the cars (JAZDA.RADIUS 1.9 — it turns badly), rear drive (znaped, D1228: the tail steps out on the gas); in the traffic the
//     chauffeur drives it stately (limoBorn: its cruise × LIMO.cruise).
//   Stolen (traffic.js carjackDriver → limoJack): the chauffeur in black steps out (LIMOSZOFER on the feed), the passenger, if there is one
//     (limoPas), is thrown out of the back door on the other side and shouts something rude at the thief (LIMOKRZYK: over his head and on
//     the thief's feed) as he walks off. No draw of a world stream here (h32 only).
const LIMO = { on: CITYSW('limuzyna', typeof FURKI_LIMO !== 'undefined' ? FURKI_LIMO : true), cruise: 0.8, pas: 0.6, krzyk: 140, near: 26,
  noc: { noc: 0.3, wieczor: 0.12 },   // (near: b from a club or a hotel; noc: the share of a plain car born there at that hour that is a limousine)
  rows: { srodmiescie: { dzien: 0.03, wieczor: 0.04, noc: 0.02 }, stare: { dzien: 0.02, wieczor: 0.03, noc: 0.02 }, nadmorze: { dzien: 0.02, wieczor: 0.04, noc: 0.03 } } };
Object.assign(RND, { LIMO: 140, LIMOP: 141 });   // (rnd.js: the night's swap, the passenger and his line)
const LIMOROW = { name: 'limuzyna', p: 'LIMO', L: 1.55, W: 0.52, col: 'limo', m: 2.6, limo: true, drive: 'rwd', deco: 'limo', siedzenia: 6,
  moc: { od: 'B', a: 0.78, k: 1.08 }, rampa: 1.4, skret: 1.9, miejsce: 'Śródmieście, Starówka, Nadmorze; nocą pod klubem i hotelami', dowod: { jedzie: true } };
{ const b = PARAMS[LIMOROW.moc.od]; PARAMS.LIMO = { ...b, a: b.a * LIMOROW.moc.a, k: b.k * LIMOROW.moc.k, kt: (b.kt || 0) * LIMOROW.moc.k }; }   // (its steer the profile's:
VT.LIMO = LIMOROW; AUTO.RAMP.LIMO = LIMOROW.rampa; JAZDA.RADIUS.LIMO = LIMOROW.skret;   // the gearbox and the turn read the profile it is made from — as pojazdy2.js's GOLF)
if (LIMO.on && typeof ZYCIEROWS === 'object') for (const [d, S] of Object.entries(LIMO.rows)) { const R = ZYCIEROWS[d]; if (!R) continue; R.auta = R.auta || {};
  for (const [pora, w] of Object.entries(S)) R.auta[pora] = { ...(R.auta[pora] || {}), LIMO: w }; }   // (the last key of the mix: the other kinds keep their hash's slices)
const limoOf = (V) => (V && V.t && V.t.limo ? V.t : null);
let LIMONOC = null;   // the board's club and hotels (fixed data: asked once a board)
function limoNocne() {   // → [[x, y, name], …] — where the night's limousines wait: the club (LMBOARD) and the seaside's hotels, the casino, a club's front
  const b = (MAPNOW && MAPNOW.id) || 'osiedle'; if (LIMONOC && LIMONOC.b === b) return LIMONOC.L; const L = []; LIMONOC = { b, L };
  if (typeof LMBOARD !== 'undefined' && LMBOARD) for (const P of LMBOARD) if (P.k === 'klub') L.push([P.x, P.y, P.nazwa || 'klub']);
  for (const F of FIXED) if (F.front && /^(HOTEL|PENSJONAT|KASYNO|KLUB)/.test(F.front.name)) L.push([(F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2, F.front.name]);
  return L; }
function limoNoc(W, R, pora, uid, x, y) {   // zycie.js zyAuto: a plain car its row left as it was — a limousine by the club or a hotel at night (a hash, no draw)
  if (!LIMO.on || !R || !R.auta || !R.auta[pora] || !R.auta[pora].LIMO) return false; const k = LIMO.noc[pora]; if (!k) return false;   // (only where the row has them)
  if (!limoNocne().some(([px, py]) => Math.hypot(px - x, py - y) < LIMO.near)) return false;
  return u01(h32(RND.LIMO, W.seed | 0, uid | 0)) < k; }
function limoBorn(W, V) {   // traffic_spawn.js: a limousine of the traffic — its chauffeur drives it stately
  if (V && V.ai && V.t.limo) V.ai.cruise = (V.ai.cruise || 0.151) * LIMO.cruise; }
function limoPas(W, V) {   // its passenger, by the car's number: null (only the chauffeur) or { ubior, krzyk } — never a draw
  if (!V || !V.t.limo) return null; const u = u01(h32(RND.LIMOP, W.seed | 0, V.uid | 0, 1)); if (u >= LIMO.pas) return null;
  const futro = u01(h32(RND.LIMOP, W.seed | 0, V.uid | 0, 2)) < 0.4, L = futro ? LIMOKRZYK.futro : LIMOKRZYK.garnitur;
  return { ubior: futro ? 'futro' : 'garnitur', futro, krzyk: Math.floor(u01(h32(RND.LIMOP, W.seed | 0, V.uid | 0, 3)) * L.length) }; }
// the passenger's shout: [over his head (short), on the thief's feed (whole)] — grube jak na weselu (D251: not a kids' game)
const LIMOKRZYK = {
  garnitur: [['wiesz, kim ja jestem?!', 'pasażer limuzyny: „Wiesz, kim ja jestem?! Mój adwokat zje cię na śniadanie, gnoju!”'],
    ['mam zarząd o piętnastej!', 'pasażer limuzyny: „Ja mam zarząd o piętnastej, a ty mi limuzynę zajumałeś, pajacu jeden!”'],
    ['szampan, kurwa!', 'pasażer limuzyny: „Zostaw szampana, cholero! Jest droższy niż cała twoja klatka schodowa!”'],
    ['pozdrów prokuratora!', 'pasażer limuzyny: „Szofer zwolniony! A ty, złodzieju, pozdrów ode mnie prokuratora — gramy w squasha!”'],
    ['to leasing, debilu!', 'pasażer limuzyny: „Ty idioto, ona jest w leasingu! Ukradłeś bankowi, nie mnie!”']],
  futro: [['moje norki!', 'pasażerka limuzyny: „Moje futro! Z norek! Ty wiesz, ile to kosztowało, łachmyto?!”'],
    ['w szpilkach, kurwa?!', 'pasażerka limuzyny: „Wywalić damę w szpilkach na asfalt? Twoja matka by się spaliła ze wstydu, chamie!”'],
    ['mąż cię znajdzie!', 'pasażerka limuzyny: „Mój mąż ma trzy hurtownie i czterech kolegów z siłowni. Znajdą cię, gówniarzu!”'],
    ['torebka!', 'pasażerka limuzyny: „Oddaj chociaż torebkę! Tam jest pies, kretynie!”']] };
const LIMOSZOFER = 'szofer wysiada z limuzyny z rękami w górze: „Ja tylko wożę, proszę pana! Mam kredyt we frankach!”';
function limoJack(W, V, P) {   // traffic.js carjackDriver: the limousine taken — the chauffeur in black, the passenger out of the back door, his shout
  if (!LIMO.on || !V || !V.t.limo || V.limoWziety) return; V.limoWziety = 1; const d = W.peds[W.peds.length - 1]; if (d && d.car === V && d.driver) d.col = 'szofer';
  event(W, 'door', LIMOSZOFER, P && MPSYM.on ? P.id : undefined); const o = limoPas(W, V); if (!o) return;
  const a = V.st.heading * D2R, s = -1, back = -V.t.L * 0.18, dry = (x, y) => x > 0.1 && y > 0.1 && x < WW - 0.1 && y < WH - 0.1 && !inWater(x, y);   // (the far side: the kerb's)
  let at = null; for (const k of [0.3, 0.6, 0.9]) { const q = pushOutFixed(V.st.x + s * Math.cos(a) * (V.t.W / 2 + k) + Math.sin(a) * back,
    V.st.y - s * Math.sin(a) * (V.t.W / 2 + k) + Math.cos(a) * back, 0.09); if (dry(q[0], q[1])) { at = q; break; } }
  if (!at) at = [V.st.x, V.st.y]; const [line, feed] = (o.futro ? LIMOKRZYK.futro : LIMOKRZYK.garnitur)[o.krzyk];
  const p = { x: at[0], y: at[1], h: V.st.heading - 90, spd: 0.056, col: o.futro ? 'p6' : 'p3', ubior: o.ubior, paceK: 'brisk', lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0,
    mode: 'walk', timer: 0, cool: 0, limoPas: V.uid, ownBud: 1 };   // (ownBud: not the town's budget of walkers — as pojazdy2.js's people)
  reroute(p); p.limoKrzyk = { c: W.cycle, t: LIMO.krzyk, napis: line }; W.peds.push(p);   // (off to the kerb and his ring, shouting: view_limuzyna.js over his head)
  event(W, 'hit', feed, P && MPSYM.on ? P.id : undefined); }
