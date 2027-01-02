// @furki rank=1071 core
// @furki export=SKLEP,SKLEPTOWAR,sklepy,sklepDrzwi,sklepPamieta,stepSklep,sklepPub
// @furki switch=SKLEP url=sklep default=on z=Z418 d=D1396 v=v271 — SKLEP=0: the shops as v270 — nobody sells at a door, nobody robs one, no
// @furki switch=SKLEP — shopkeeper remembers you (a world that never stood at a shop door has no W.sklepy: the traces as without it)
// @furki phase=stepSklep | F8 policja | miasto | P9 (zpamiec, D1396): sklepikarz — zakupy pieszo w drzwiach, napad z bronią, auto w witrynie; pamięta i nie sprzeda (W.sklepy)
// furki — P9 „Miasto pamięta: sklepikarz Cię poznaje i nie sprzeda” (docs/plan-2212.md, Michał 22.12 01:17 „Przyjmuję też wszystkie twoje
// pomysły!”; zpamiec, D1396, OWN). Not a game for small children (Michał 19.12): you rob the kebab with a gun and the kebab man remembers.
// The shops: every building of the board whose shop front's sign is a row of SKLEPTOWAR (world_city.js CITYLOOK.shops — not the police, the
// hotels, the casino). Its door: the middle of its front. On foot at a door (SKLEP.r), all decided by the host in the step, no draw:
//   — standing still SKLEP.kup steps: the shopkeeper sells you his ware (SKLEPTOWAR: what, the price, the health it gives) — only with the money
//     for it and less than full health; no money: he says so, once a visit;
//   — the fire key held SKLEP.napad steps with a loaded gun out: a robbery — his till is yours (SKLEP.kasa, a hash of the seed, the shop and you;
//     the exchange office and the pawnshop ×3), wanted +SKLEP.gw; he remembers you;
//   — in a car, your bumper into his front at ≥ SKLEP.witryna.v: the shop window smashed (glass, his words) — he remembers you;
//   — remembered (the memory table W.sklepy.m[shop][player]: why, when — for the session): he knows you at the door, sells nothing and calls the
//     police (wanted +SKLEP.dzwoni), once per SKLEP.odstep for that shop.
// The chronicle (M9, pamiec_zpamiec.js) tells 'sklep' and 'sklepikarz' (W.sklepy.log), the uncle texts you, badges count them. A guest's copy:
// nothing to draw — the host's lines come in the feed (event to the player).
const SKLEP = { on: CITYSW('sklep', typeof FURKI_SKLEP !== 'undefined' ? FURKI_SKLEP : true), r: 0.8, kup: 23, napad: 23, kasa: [60, 240], gw: 2, dzwoni: 1,
  odstep: 30 * 23, witryna: { v: 0.1, d: 0.45, raz: 10 * 23 }, hp: 100, log: 24 };   // (kup, napad, odstep, raz: steps; r, d: b; v: b a step; kasa: zł)
Object.assign(RND, { SKLEP: 115 });   // (rnd.js: each purpose its own stream)
const SKLEPTOWAR = {   // a shop front's sign → [what he sells you (the accusative), its price in zł, the health it gives]; no row: not a shop (the police, a hotel)
  SKLEP: ['bułkę z oranżadą', 6, 20], KEBAB: ['kebaba na grubym z czosnkowym', 14, 45], PIEKARNIA: ['drożdżówkę z serem', 4, 15], 'MIĘSO': ['pęto kiełbasy', 12, 35],
  BAR: ['setkę ze śledzikiem', 10, 30], 'SMAŻALNIA': ['flądrę z frytkami', 18, 50], PIZZA: ['kawałek pizzy', 8, 25], APTEKA: ['bandaż i coś na nerwy', 25, 60],
  KWIATY: ['bukiet dla matki na przeprosiny', 15, 5], ZOO: ['karmę dla chomika — zjadasz ją sam', 7, 10], FRYZJER: ['strzyżenie na czeskiego piłkarza', 20, 5],
  OPTYK: ['okulary, żebyś widział, kogo rozjeżdżasz', 30, 5], RTV: ['baterie do pilota', 9, 3], KANTOR: ['dolary po kursie z bazaru', 50, 0],
  LOMBARD: ['złoty łańcuch po dziadku', 40, 0] };
const SKLEPX3 = ['KANTOR', 'LOMBARD'];   // (a robbery there: three times the till)
let SKLEPY = null;
function sklepy() {   // the board's shops (once): [{ i, F, nazwa, x, y, side }] — the door the middle of the front, the same on every machine
  if (SKLEPY && SKLEPY.city === CITY.id) return SKLEPY.L; const L = [];
  if (MAPCAP.city) for (const F of FIXED) { if (F.kind !== 'building' || !F.front || !SKLEPTOWAR[F.front.name]) continue; const s = F.front.side, mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2;
    const [x, y] = s === 'N' ? [mx, F.y1] : s === 'S' ? [mx, F.y0] : s === 'E' ? [F.x1, my] : [F.x0, my]; L.push({ i: L.length, F, nazwa: F.front.name, x, y, side: s }); }
  SKLEPY = { city: CITY.id, L }; return L; }
const sklepDrzwi = (x, y) => { let best = null, bd = SKLEP.r; for (const S of sklepy()) { const d = Math.hypot(S.x - x, S.y - y); if (d < bd) { bd = d; best = S; } } return best; };
const sklepSt = (W) => W.sklepy || (W.sklepy = { m: {}, at: {}, log: [], n: 0 });
const sklepPamieta = (W, i, pid) => (W.sklepy && W.sklepy.m[i] && W.sklepy.m[i][pid]) || null;   // the memory table: { why, c, n } or null
function sklepLog(W, k, S, P, v) { const T = sklepSt(W); T.n++; T.log.push({ n: T.n, k, i: S.i, kto: P.id, c: W.cycle, x: S.x, y: S.y, sklep: S.nazwa, ...(v || {}) });
  if (T.log.length > SKLEP.log) T.log.shift(); }
function sklepZapamietaj(W, S, P, why) { const T = sklepSt(W), m = T.m[S.i] || (T.m[S.i] = {}), r = m[P.id];
  m[P.id] = { why: r && r.why === 'napad' ? 'napad' : why, c: W.cycle, n: (r ? r.n : 0) + 1 }; }
function sklepNapad(W, S, P) {   // the till is his: cash by a hash, wanted, the memory
  const [a, b] = SKLEP.kasa, h = h32(RND.SKLEP, W.seed | 0, S.i, P.id, (sklepPamieta(W, S.i, P.id) || { n: 0 }).n), kasa = (a + (h % (b - a + 1))) * (SKLEPX3.includes(S.nazwa) ? 3 : 1);
  P.money = (P.money || 0) + kasa; sklepZapamietaj(W, S, P, 'napad'); raiseWanted(W, SKLEP.gw, `napad na sklep ${S.nazwa}`, P);
  W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id }); sklepLog(W, 'napad', S, P, { kasa });
  event(W, 'kill', `NAPAD: sklepikarz z ${S.nazwa} trzęsącymi rękami oddaje kasę — ${kasa} zł. „Zapamiętam cię, bandyto!”`, P.id); }
function sklepWitryna(W, P, V) {   // a player's car into a shop's front at speed: the window smashed, he remembers (once per SKLEP.witryna.raz)
  const a = V.st.heading * D2R, s = Math.sign(signedV(V.st)) || 1, bx = V.st.x + Math.sin(a) * s * V.t.L / 2, by = V.st.y + Math.cos(a) * s * V.t.L / 2;
  for (const S of sklepy()) { const F = S.F, hz = S.side === 'N' || S.side === 'S', u = hz ? bx : by, lo = hz ? F.x0 : F.y0, hi = hz ? F.x1 : F.y1;
    if (u < lo || u > hi || Math.abs((hz ? by : bx) - (hz ? S.y : S.x)) > SKLEP.witryna.d) continue;
    const r = sklepPamieta(W, S.i, P.id); if (r && r.why === 'witryna' && W.cycle - r.c < SKLEP.witryna.raz) return;
    sklepZapamietaj(W, S, P, 'witryna'); sklepLog(W, 'witryna', S, P); W.sfx.push({ type: 'glass', u: 0.3 }); W.shake = Math.max(W.shake || 0, 3); wstrzas(W, 3, P);
    event(W, 'hit', `Wjechałeś w witrynę: ${S.nazwa} — sklepikarz wybiegł z kijem i zapamiętał Twoją gębę`, P.id); return; } }
function sklepDrzwiStep(W, P, ctl, S) {   // on foot at shop S's door: refused (remembered), robbed, or sold to
  const T = sklepSt(W), A = T.at[P.id] && T.at[P.id].i === S.i ? T.at[P.id] : (T.at[P.id] = { i: S.i, t: 0, f: 0, said: 0 }), r = sklepPamieta(W, S.i, P.id);
  const w = P.weapon, gun = !!w && w !== 'fist' && ((P.inv && P.inv[w]) | 0) > 0;
  if (r && !A.said) { A.said = 1; const ost = T.m[S.i][P.id].tel ?? -1e9;
    event(W, 'hit', `${S.nazwa}: sklepikarz Cię poznał — „To ten, co ${r.why === 'napad' ? 'mnie obrobił' : 'mi rozwalił witrynę'}! Nic ci nie sprzedam! Halo, policja?!”`, P.id);
    if (W.cycle - ost >= SKLEP.odstep) { T.m[S.i][P.id].tel = W.cycle; raiseWanted(W, SKLEP.dzwoni, `sklepikarz z ${S.nazwa} Cię poznał`, P); sklepLog(W, 'poznal', S, P, { why: r.why }); } }
  if (ctl && ctl.fire && gun) { A.f++; A.t = 0; if (A.f === SKLEP.napad) { sklepNapad(W, S, P); A.said = 1; } return; } A.f = 0;   // (robbed now: he knows you the next visit)
  if (r || P.foot.walking) { A.t = 0; return; } if (++A.t !== SKLEP.kup) return;
  const [co, cena, hp] = SKLEPTOWAR[S.nazwa];
  if ((P.hp | 0) >= SKLEP.hp) { event(W, 'door', `${S.nazwa}: „Coś podać? A, najedzony jesteś. To nie zawracaj głowy.”`, P.id); return; }
  if ((P.money | 0) < cena) { event(W, 'door', `${S.nazwa}: ${co} kosztuje ${cena} zł — „Na krechę nie daję, wróć z kasą”`, P.id); return; }
  P.money -= cena; P.hp = Math.min(SKLEP.hp, (P.hp | 0) + hp); W.sfx.push({ type: 'coin', vol: 0.6, pan: 0, to: P.id }); sklepLog(W, 'kupil', S, P, { cena });
  event(W, 'pick', `${S.nazwa}: kupujesz ${co} za ${cena} zł${hp ? ` — zdrowie +${hp}` : ''}`, P.id); }
function stepSklep(W, cs) {   // sim.js tick, after the police: each human at a shop's door on foot, or a car into a shop's front
  if (!SKLEP.on || !MAPCAP.city) return;
  for (const P of W.players) { if (P.bot || P.dead > 0 || P.busted > 0) continue;
    if (P.foot && !P.foot.roof && !P.foot.sewer) { const S = sklepDrzwi(P.foot.x, P.foot.y);
      if (S) sklepDrzwiStep(W, P, cs && cs[P.id], S); else if (W.sklepy && W.sklepy.at[P.id]) delete W.sklepy.at[P.id]; continue; }
    const V = !P.foot && P.car; if (V && V.state !== 'wreck' && Math.abs(V.st.v) >= SKLEP.witryna.v) sklepWitryna(W, P, V); } }
const sklepPub = (W) => (W.sklepy ? W.sklepy.log.map((o) => [o.n, o.k, o.i, o.kto, o.c, o.sklep]) : null);   // (a test's look; the guest gets the feed's lines)
onPlayerGone((W, id) => { if (!W.sklepy) return; delete W.sklepy.at[id]; for (const k of Object.keys(W.sklepy.m)) delete W.sklepy.m[k][id]; });   // (Z231: no departed id kept)
