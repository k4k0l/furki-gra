// @furki rank=1072 core
// @furki export=ZAPL,ZAPROW,zapIds,zapGarage,zapAt,zapCena,zapBuy,zapStep,zapMapa,zapView,z514Step
// @furki switch=ZAPL url=zaplecze default=on z=Z514 d=D2630 v=v281 — ZAPL=0: no uncle's backroom in a garage (no menu, nothing to buy for tokens, no hint)
// @furki phase=z514Step | F9 policja i broń | miasto | Z514 (v281m, D2630–D2649): zaplecze z bronią u wujka w garażu, wyścig spod świateł, pogrzeb z karawanem
// furki — Z514 part 3 (Michał 31.12 02:18: „Zgadzam się na twoje mechaniki.” — „zaplecze z bronią w garażu — żetony na broń, wujek ma swoje
// ceny”; v281m, D2630–D2633, OWN). The uncle's backroom: one garage of the board's gardens (FIXED `garage`, world_city.js — the one nearest the
// board's start with a drive before its door: the board's data, no board's name), its drive the counter. Stand on the drive (on foot or in a
// car, still) ZAPL.otworz steps and his price list opens — as Mietek's menu (warsztat.js): ◀ ▶ (the weapon keys) choose, the fire key or the
// horn buys, walking off closes it; while it is open the fire and weapon keys only work the list. A ROW of ZAPROW is a weapon of WEAPON (the
// crates' table, bron.js) with the uncle's own price in TOKENS (KARTY's żetony, karty.js kartyTok / kAdd — no tokens in this game: points,
// ZAPL.pkt a token) and his lines; what you buy is a crate's ammo of it (weapons.js give, the same sum). A player who hit a funeral (pogrzeb.js
// pogPam) pays ZAPL.pogrzeb more and hears why. Findable: the whole map's place „zaplecze wujka” (view_mapa_dane.js, view_z514.js), a sign
// over the garage, the uncle's hint once a player has tokens (or after ZAPL.cynk s), JAK GRAĆ's row, the scene „zaplecze”.
// z514Step (sim.js, one line): this module's, the street race's (wyscig_sw.js) and the funeral's (pogrzeb.js) steps — the host's, in the tick.
// No draw of W.R anywhere; the lines' choice by h32 of the seed and the clock.
const ZAPL = { on: CITYSW('zaplecze', typeof FURKI_ZAPL !== 'undefined' ? FURKI_ZAPL : true), otworz: 6, r: 0.55, pkt: 300, pogrzeb: 1, cynk: 120, cynkZ: 2, cps: 23 };
Object.assign(RND, { ZAPL: 286 });   // (rnd.js: its own stream — the lines; D2783: 286, REZ has 281)
const ZAPROW = {   // z: tokens; the uncle's line when you buy (its own words per weapon)
  pistol: { z: 1, opis: 'klamka, 20 kul', linie: ['Klamka jak nowa. Poprzedni właściciel już jej nie potrzebuje.', 'Pistolet z odzysku. Numer spiłowany, sumienie też.'] },
  mg: { z: 2, opis: 'karabin, pełny bęben', linie: ['Karabin ze wschodu. Strzela szybciej, niż myślisz.', 'Pełny bęben. Na wesele, na pogrzeb, na komunię.'] },
  saw: { z: 2, opis: 'piła, cała łańcuchówka', linie: ['Piła po szwagrze. Tnie drewno, kości i umowy.', 'Łańcuchówka. Naoliwiona, bo wujek dba o narzędzia.'] },
  flame: { z: 3, opis: 'miotacz, pełna butla', linie: ['Miotacz. Grill na kółkach, tylko bez kółek.', 'Butla pełna. Nie pal przy wujku, wujek ma wąsy.'] },
  tesla: { z: 3, opis: 'bomba Tesli, trzy sztuki', linie: ['Trzy bomby Tesli. Kopie jak teściowa po wódce.', 'Tesla. Prąd za darmo, rachunek płaci sąsiad.'] },
  rocket: { z: 4, opis: 'wyrzutnia, 10 rakiet', linie: ['Wyrzutnia z demobilu. Wojsko nawet nie zauważyło.', 'Dziesięć rakiet. Na bloki, na radiowozy, na teściową.'] },
  ray: { z: 4, opis: 'laser, 12 strzałów', linie: ['Laser. Wujek sam nie wie skąd. Nie pytaj.', 'Promień jak z filmu. Popiół zamiast trupa — mniej sprzątania.'] } };
const ZAPLINIE = { nie: ['Za mało żetonów, synek. Wujek nie daje na krechę.', 'Bez żetonów ani rusz. Zarób, wróć, pogadamy.'],
  pelny: ['Masz tego pełno. Wujek nie jest hurtownią.'], witaj: ['„Co dla ciebie, synek?”', '„Wchodź, tylko drzwi zamknij.”'],
  pog: '„Ty od pogrzebu? Dla ciebie drożej — o żeton za trumnę.”' };
const zapIds = () => Object.keys(ZAPROW).filter((t) => typeof WEAPON === 'object' && WEAPON[t]);   // (a row whose weapon this game has: off with BRON — no saw, laser, Tesla)
let ZAPG = null;   // the board's backroom, once per map: { F, x, y, box: the drive [x0, x1, y0, y1], gdzie } or null
function zapGarage() {
  if (ZAPG && ZAPG.city === CITY.id) return ZAPG.g; ZAPG = { city: CITY.id, g: null }; if (!MAPCAP.city || typeof FIXED === 'undefined') return null;
  const S = (CITY.places && CITY.places.start) || { x: 0, y: 0 }, D = (typeof CITYDECOR !== 'undefined' ? CITYDECOR : []).filter((q) => q.k === 'drive');
  const G = FIXED.filter((F) => F.garage).map((F) => [Math.hypot((F.x0 + F.x1) / 2 - S.x, (F.y0 + F.y1) / 2 - S.y), F]).sort((a, b) => a[0] - b[0]);
  for (const [, F] of G) { const q = D.find((d) => d.x0 < F.x1 + 0.12 && d.x1 > F.x0 - 0.12 && d.y0 < F.y1 + 0.12 && d.y1 > F.y0 - 0.12); if (!q) continue;
    const x = (q.x0 + q.x1) / 2, y = (q.y0 + q.y1) / 2; ZAPG.g = { F, x, y, box: [q.x0, q.x1, q.y0, q.y1], gdzie: typeof kronGdzie === 'function' ? kronGdzie(x, y) : '' }; break; }
  return ZAPG.g; }
function zapAt(W, P) {   // P standing (or his car) on the backroom's drive — the garage, or null
  if (!ZAPL.on || !P || P.dead > 0 || P.busted > 0 || P.bot) return null; const G = zapGarage(); if (!G) return null; const q = posOf(W, P); if (!q) return null;
  const m = ZAPL.r, [x0, x1, y0, y1] = G.box; return q.x > x0 - m && q.x < x1 + m && q.y > y0 - m && q.y < y1 + m ? G : null; }
const zapTok = () => typeof KARTY === 'object' && KARTY.on && typeof kartyTok === 'function';   // (tokens in this game, else points)
const zapPog = (W, id) => typeof pogPam === 'function' && !!pogPam(W, id);
function zapCena(W, P, id) { const R = ZAPROW[id]; return R ? R.z + (zapPog(W, P.id) ? ZAPL.pogrzeb : 0) : 0; }   // in tokens (×ZAPL.pkt points with no tokens)
const zapKasa = (W, P) => (zapTok() ? kartyTok(W, P.id) : Math.floor((P.score || 0) / ZAPL.pkt));
const zapZet = (n) => (zapTok() ? (typeof odmLiczba === 'function' ? `${n} ${odmLiczba(n, 'żeton', 'żetony', 'żetonów')}` : `${n} żet.`) : `${n * ZAPL.pkt} pkt`);
const zapLine = (W, L, k) => L[h32(RND.ZAPL, W.seed | 0, W.cycle, k) % L.length];
function zapBuy(W, P, id) {   // buy row id for P at the backroom → the uncle's words (bought) or why not; null: not there
  if (!zapAt(W, P) || !ZAPROW[id] || !zapIds().includes(id)) return null; const w = WEAPON[id], cap = CRATE.cap * w.perCount, cena = zapCena(W, P, id);
  if (!P.inv) P.inv = {};
  const no = (P.inv[id] || 0) >= cap ? zapLine(W, ZAPLINIE.pelny, 1) : zapKasa(W, P) < cena ? `${zapLine(W, ZAPLINIE.nie, 2)} (masz ${zapZet(zapKasa(W, P))}, trzeba ${zapZet(cena)})` : null;
  if (no) { event(W, 'door', `Wujek: ${no}`, P.id); return no; }
  if (zapTok()) kAdd(W, P.id, -cena); else P.score = (P.score || 0) - cena * ZAPL.pkt;
  P.inv[id] = Math.min(cap, (P.inv[id] || 0) + (CRATE.ammo[id] || 1) * w.perCount); P.weapon = id;   // (weapons.js give: a crate's sum)
  W.sfx.push({ type: 'pickup', to: P.id }); W.sfx.push({ type: 'coin', vol: 1, pan: 0, to: P.id }); const say = zapLine(W, ZAPROW[id].linie, 3);
  event(W, 'door', `Wujek: ${say} (${w.name}, −${zapZet(cena)})`, P.id); W.zapLog = (W.zapLog || 0) + 1; return say; }
const zapEdge = (S, k, v) => { const on = !!v, e = on && !S[k]; S[k] = on; return e; };
function zapStep(W, cs) {   // the menus, the purchases, the hint — every human player
  if (!ZAPL.on || !MAPCAP.city || !zapGarage()) return; const ids = zapIds();
  for (const P of W.players) { if (P.bot) continue; const c = cs[P.id] || {}, S = P.zpKey || (P.zpKey = {}), G = zapAt(W, P);
    const still = G && (P.foot ? !P.foot.walking : !!P.car && Math.abs(P.car.st.v) < 0.02);
    if (!G) { if (P.zaplM) P.zaplM = null; P.zpStill = 0; }
    else { P.zpStill = still ? (P.zpStill | 0) + 1 : P.zaplM ? P.zpStill : 0;
      if (!P.zaplM && P.zpStill >= ZAPL.otworz) { P.zaplM = { sel: 0, c0: W.cycle };
        event(W, 'door', `Wujek: ${zapPog(W, P.id) ? ZAPLINIE.pog : zapLine(W, ZAPLINIE.witaj, 4)} — ◀ ▶ wybór, strzał albo klakson kupuje (płacisz ${zapTok() ? 'żetonami' : 'punktami'})`, P.id); } }
    const M = P.zaplM, nx = zapEdge(S, 'n', c.next), pv = zapEdge(S, 'p', c.prev), buy = zapEdge(S, 'f', c.fire) | zapEdge(S, 'h', c.horn);
    if (M) { if (nx) M.sel = (M.sel + 1) % ids.length; if (pv) M.sel = (M.sel + ids.length - 1) % ids.length; if (buy) zapBuy(W, P, ids[M.sel]);
      cs[P.id] = { ...c, fire: 0, next: 0, prev: 0 }; }   // (the list has the keys: no shot, no weapon switch)
    if (!P.zapCynk && (zapKasa(W, P) >= ZAPL.cynkZ || W.cycle >= ZAPL.cynk * ZAPL.cps) && typeof mgOut === 'function' && typeof MG === 'object' && MG.on) {   // the uncle's hint, once
      P.zapCynk = W.cycle + 1; const G0 = zapGarage(); mgOut(W, { at: W.cycle + 1, k: 'moc', lk: 'zap_cynk', i: h32(RND.ZAPL, W.seed | 0, P.id, 7) % 64, dla: P.id, v: { gdzie: G0.gdzie } }); } } }
function zapMapa() { const G = ZAPL.on && MAPCAP.city ? zapGarage() : null; return G ? [['zaplecze', 'zaplecze wujka', G.x, G.y]] : []; }   // view_mapa_dane.js mapaFixed
function zapView(W, P) {   // the view: { sel (−1: shut) } — the host's own, a guest's from the frame
  if (!ZAPL.on || !P) return null; if (W.zpNet !== undefined) return W.zpNet; return { sel: P.zaplM ? P.zaplM.sel : -1 }; }
NETF.add({ key: 'zp', of: (W, id) => { const P = ZAPL.on && W.players ? playerById(W, id) : null; return P && P.zaplM ? [P.zaplM.sel] : null; }, send: (out) => out || [],
  apply: (W, d) => { W.zpNet = Array.isArray(d) && d.length ? { sel: d[0] | 0 } : null; } });
function z514Step(W, cs) {   // sim.js tick (F9, after the shopkeeper, before the weapons): Z514's three — the backroom, the street race, the funeral's memory
  zapStep(W, cs); if (typeof wswStep === 'function') wswStep(W); if (typeof pogStep === 'function') pogStep(W); }
if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
  zap_cynk: ['{nick}, masz żetony? Wujek ma zaplecze w garażu — {gdzie}. Na mapie M: „zaplecze wujka”. Stań na podjeździe.',
    'Synek, broń nie rośnie na drzewach. U wujka w garażu, {gdzie}, za żetony. Mapa M, „zaplecze wujka”.',
    '{nick}, zaplecze otwarte: {gdzie}, garaż z podjazdem. Klamka za żeton, rakiety za cztery. Wujek nie targuje się.'] });
