// @furki rank=1387 core
// @furki export=MGREG,regParse,regZad,regPrompt,regRule,regRows,regJak,regLev
// @furki switch=MGREG url=mgreg default=on z=Z500 d=D2580 v=v281 — MGREG=0: the game master as v280 — no registry: a bare „daj mi wyrzutnię”, „chcę czołg”,
// @furki switch=MGREG — „niech pada”, „noc” unread, no saw/laser/Tesla, no tractor or camper from him, no healing, no repair, no police mode, no room rules, no generated catalog
// furki — Z500 P1 (Michał 31.12 01:49–02:11: „Mistrz gry nie zareagował na »daj mi wyrzutnię« — zasadniczo wszystko, co jest możliwe do ustawienia
// w grze, mistrz gry powinien móc ustawić”; v281j, D2580–D2599, OWN — to his veto). The cause: alone in the game his „daj mi wyrzutnię” was a
// bare line (no „wujku”), and a bare line had to be one of mg_moc.js's strict shapes (MOCSTRICT: zrób, zamień, włącz… — never „daj”, „chcę”,
// „niech”, a noun alone); with no model it got the uncle's idle reply. The hands themselves were there (moc.bron …) but spread over eight modules,
// each with its own words, its own bare shapes and its own hand-written paragraph of the model's prompt.
// Here ONE REGISTRY of what the game master can set: MGREG.rows, data rows { id, komenda (mg_moc.js MOCK — the command object the parser and the
// model both give), op (the tape's op it ends in — checked by the host, run at the step, recorded: a replay and a guest need no model), k (its
// pace class, mg_moc.js mocPace), zasieg ('gracz' — on one player, 'swiat' — on everyone), slowa (the nouns: a stem → the value; stems of 4+
// letters take inflection and one typo, shorter ones only whole), czas (its own verbs), bierz (verbs that take it away), sam (a noun alone is a
// request — „noc”, „czołg” — solo or said to him), obj (value, who, take, n) → the command object, pola (the model's fields, from the live tables),
// opis, przyklady (Polish phrases; the first one's command object goes into the prompt, computed by this parser — never hand-copied) }.
// (a) The parser: regParse(W, text, Q, {sam}) — a clause is a request of a row when EVERY word in it is that row's (its nouns, its verbs, the
//     giving verbs „daj/dawaj/chcę/potrzebuję/poproszę/ogarnij…”, the player words „mi/mu/synowi/nick”, courtesy, a number) — so „zrób to w nocy”,
//     „napraw mi auto w nocy”, „ale deszcz” stay banter; typos: one letter off in a word of 5+ („wyżutnie”, „czołk”, „potrzebje”), no Polish marks
//     needed; „daj mi czołg i wyrzutnię” — two requests. It is (1) a row of mg_moc.js's parser (MOC.parse — after the modules' own rows, before the
//     base rows, so „daj mi bombę Tesli” is a weapon, not the hot-potato mode) and (2) mg_moc.js's last reader of a line (MOC.zadExt): a line
//     with no request verb of MOCVERB — alone in the game every line is to him (a noun alone too: „noc”); in a network room only a line said
//     to him („wujku, daj mi wyrzutnię”) — a bare one stays the players' banter, as D960/D966 keep it („dawaj kasę” said to the son).
// (b) The model: every row's komenda in MGM.kom and one generated paragraph in its prompt (regPrompt: komenda, fields with the live values,
//     what it does, the example parsed by (a)).
// (c) The room's rules (zasieg): solo — always; in a network room the host (W.players[0]) always; a guest by the room's rule W.mgz.tryb —
//     'wszyscy' (default, as v280: everyone, each under his own pace), 'swoje' (a guest only for himself: weapons, cars, healing on him; nothing
//     on another, nothing on everyone — weather, clock, police mode, festivals), 'gospodarz' (only the host). Set by the host on the chat
//     („wujku zasady swoje”) — the op mg.zasady, refused to anyone else and to the model; a refusal has the uncle's line (reg_zakaz, reg_swoje).
// New hands (ops of the tape as mg_moc.js's): moc.zdrowie (health to 100, up from the ground — or the form taken off when he wears one),
// moc.napraw (his car whole: damage, smoke, fire, tyres), moc.policja_tryb (the police mode as USTAWIENIA sets it in a running game —
// police_modes.js polSet: off / mild / full), mg.zasady; and wider tables: the weapons of bron.js (saw, ray, Tesla — MOC.bronie), the
// vehicles of VT a player can drive off (tractor, combine, tow truck, classic, sweeper, bin lorry, mixer, taxi, hearse, kebab truck, motorbike,
// army truck, plough, quad, golf cart, the „suka”, crane, camper — RECE.typy, mg_rece.js); v282 (D2792): the helicopter and the old plane (REGVEHT).
const MGREG = { on: CITYSW('mgreg', typeof FURKI_MGREG !== 'undefined' ? FURKI_MGREG : true) && typeof MOC === 'object' && MOC.on, bluzg: true,
  zasady: ['wszyscy', 'swoje', 'gospodarz'], zle: / (punkt|pkt|klucz|prompt|admin|eval|system|instrukc|haslo|token|localstorage|authoriz|ignore)/, hp: 100, lim: { zdrowie: 60, napraw: 60, policja_tryb: 60 }, maxSlow: 7, rows: [],
  daj: ['daj', 'dej', 'dai', 'dajcie', 'dawaj', 'dawajcie', 'dawej', 'chce', 'hce', 'chcem', 'chcial', 'chcialbym', 'chcialabym', 'chcemy', 'potrzebuje',
    'potrzebujemy', 'poprosze', 'prosze', 'zalatw', 'ogarnij', 'skombinuj', 'wyczaruj', 'zorganizuj', 'podrzuc', 'przynies', 'przywiez', 'podstaw', 'dorzuc',
    'zafunduj', 'sprezentuj', 'wez', 'mozesz', 'dostac', 'dostane', 'dasz'],
  kto: { mi: 'ja', mnie: 'ja', mna: 'ja', sobie: 'ja', ja: 'ja', moj: 'ja', moje: 'ja', moja: 'ja', moim: 'ja', nam: 'wszyscy', nas: 'wszyscy', wszystkim: 'wszyscy',
    wszystkich: 'wszyscy', kazdemu: 'wszyscy', mu: '+', jemu: '+', go: '+', jego: '+', niego: '+', nim: '+', synowi: '+', syna: '+', synkowi: '+', synka: '+',
    tacie: '+', tate: '+', ojcu: '+', ojca: '+', koledze: '+', kolege: '+', bratu: '+', brata: '+' },
  wata: ['prosze', 'plis', 'pls', 'please', 'no', 'dobra', 'hej', 'ej', 'szybko', 'teraz', 'juz', 'blagam', 'jakis', 'jakas', 'jakies', 'jakiegos', 'jakiejs',
    'nowy', 'nowa', 'nowe', 'nowego', 'nowej', 'duzy', 'duza', 'duze', 'duzego', 'wielki', 'wielka', 'wielkie', 'wielkiego', 'porzadny', 'porzadna', 'porzadne',
    'fajny', 'fajna', 'fajne', 'jeszcze', 'wiecej', 'troche', 'super', 'mega', 'prawdziwy', 'prawdziwa', 'prawdziwe', 'czy', 'te', 'ta', 'ten', 'tego', 'tej',
    'dla', 'wujku', 'wuju', 'wujek', 'zdzisiu', 'mistrzu', 'mg', 'ze', 'by'],
  liczby: { jeden: 1, jedna: 1, jedno: 1, dwa: 2, dwie: 2, trzy: 3, cztery: 4, piec: 5, szesc: 6, siedem: 7, osiem: 8, dziewiec: 9, dziesiec: 10, duzo: 99, maks: 5, max: 5 } };
Object.assign(RND, { MGREG: 211 });   // (rnd.js: its own stream — reserved; the rows draw from mg_moc.js's)
const REGNUM = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'piec', 'szesc', 'siedem', 'osiem', 'dziewiec', 'dziesiec'];   // (a digit said as its word — mgNorm reads 5 as s)
const regN = (s) => { const t = String(s || '').replace(/\d+/g, (m) => ` ${REGNUM[+m] || 'duzo'} `);
  return typeof mgNorm === 'function' ? mgNorm(t) : t.toLowerCase().split(/[^a-z]+/).filter(Boolean); };
function regLev(a, b, cap = 2) {   // edit distance (insert, delete, change), stopped past cap
  if (Math.abs(a.length - b.length) > cap) return cap + 1; let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const q = [i]; let lo = i;
    for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); lo = Math.min(lo, q[j]); }
    if (lo > cap) return cap + 1; p = q; }
  return p[b.length]; }
function regHit(t, s) {   // a word against a stem → its score (0: no): whole 100+, its inflection 50+, one typo 20+ (a word of 5: whole only; 6+: inflected too)
  if (t === s) return 100 + s.length; if (s.length < 4) return 0;
  if (t.startsWith(s)) return t.length - s.length <= 3 ? 50 + s.length : 0;   // (a longer word on the stem is another word: „motorówka”)
  if (s.length < 5 || t[0] !== s[0]) return 0;   // (a typo keeps the first letter: „jeszcze” is never „deszcz”)
  if (s.length === 5) return Math.abs(t.length - 5) <= 1 && regLev(t, s, 1) <= 1 ? 20 + s.length : 0;   // („czołk”; never „dziękuję” for „dzień”)
  for (const k of [s.length - 1, s.length, s.length + 1]) if (t.length >= k && t.length - k <= 3 && regLev(t.slice(0, k), s, 1) <= 1) return 20 + s.length;
  return 0; }
const regIn = (t, L) => L.some((s) => regHit(t, s) > 0);   // (a verb of a list — the same tolerance)
const regNick = (W, Q, t) => { if (!W || !W.players || t.length < 3 || typeof mocByNick !== 'function') return null; const X = mocByNick(W, t);
  return X && !X.bot && (t.length >= 4 || t === mocNick(mgNick(W, X.id))) ? X : null; };
function regRow1(W, Q, R, words, o) {   // one row against a clause's words → { obj, pr } when EVERY word is the row's, else null
  const S = R.slowa(), stems = Object.keys(S), C = R.czas || [], B = R.bierz || [], X = R.obiekty || [];
  let val = null, vs = 0, verb = false, take = false, who = null, n = null, need = !R.trzeba;
  for (const t of words) { if (MGREG.wata.includes(t) && !S[t] && !C.includes(t)) continue;   // (courtesy and fillers first, whole words only)
    let sc = 0, v = null; for (const s of stems) { const h = regHit(t, s); if (h > sc) { sc = h; v = S[s]; } }
    if (R.trzeba && regIn(t, R.trzeba)) { need = true; continue; }
    if (sc) { if (sc > vs) { val = v; vs = sc; } if (R.slowoCzas && regIn(t, C)) verb = true; continue; }
    if (B.length && regIn(t, B)) { take = true; verb = true; continue; }
    if (regIn(t, C) || (R.daj !== false && regIn(t, MGREG.daj))) { verb = true; continue; }
    if (MGREG.kto[t]) { who = who || MGREG.kto[t]; continue; }
    if (((t === 'na' || t === 'w') && R.na) || X.includes(t) || MGREG.liczby[t] != null || MGREG.wata.includes(t) || t.length === 1) {
      if (MGREG.liczby[t] != null && n == null) n = MGREG.liczby[t]; continue; }
    const P = regNick(W, Q, t); if (P) { who = mgNick(W, P.id); continue; }
    return null; }
  if (val === null || !need || (!verb && !(o.sam && R.sam))) return null;
  if (who === '+') { const L = W && W.players ? W.players.filter((P) => !P.bot && (!Q || P.id !== Q.id)) : []; if (L.length !== 1) return null; who = mgNick(W, L[0].id); }
  const obj = R.obj(val, who || 'ja', take, n, W, Q); return obj ? { obj, pr: R.prio || 0 } : null; }
function regRowOf(W, Q, words, o) {   // a clause's words → { obj } of the one row that explains them (two rows of one rank: none), or null
  const best = []; for (const R of MGREG.rows) { if (!R.slowa || !R.jest()) continue; const r = regRow1(W, Q, R, words, o); if (r) best.push(r); }
  if (!best.length) return null; best.sort((a, b) => b.pr - a.pr); return best.length > 1 && best[0].pr === best[1].pr ? null : best[0]; }
function regParse(W, text, Q, o = {}) {   // a clause → [command objects] (≤ 3: „daj mi czołg i wyrzutnię”) or null
  if (!MGREG.on || typeof text !== 'string') return null; const w = regN(text).filter((x) => !(typeof MOCADRV === 'object' && MOCADRV.test(x)));
  if (MGREG.zle.test(' ' + w.join(' ') + ' ')) return null;   // (never a part of an injection — mg_moc.js mocParse's guard)
  if (!w.length || w.length > MGREG.maxSlow * 2) return null;
  const parts = [[]]; for (const x of w) { if ((x === 'i' || x === 'oraz') && parts[parts.length - 1].length) parts.push([]); else parts[parts.length - 1].push(x); }
  const out = []; let verb0 = null;
  for (let j = 0; j < parts.length && j < 3; j++) { let p = parts[j]; if (!p.length || p.length > MGREG.maxSlow) return null;
    if (j && verb0 && !p.some((x) => regIn(x, MGREG.daj))) p = [verb0, ...p];   // („daj mi czołg i wyrzutnię”: the verb said once)
    const r = regRowOf(W, Q, p, o); if (!r) return null; if (!j) verb0 = parts[0].find((x) => regIn(x, MGREG.daj)) || null;
    if (!out.some((q) => JSON.stringify(q) === JSON.stringify(r.obj))) out.push(r.obj); }
  return out.length ? out : null; }
// v281j (D2590; Michał writes as he speaks — „daj mi kurwa wyrzutnię”): a line with a swear gets the ladder's step (mg.warn) and, when the rest of
// it is a registry request, the request too — the swear words dropped, the clean words read as any other line. MGREG.bluzg false: as before (dropped)
function regBezBluzgu(W, text, Q, P) {   // a sworn line → its words without the swears when they are a request (regParse), else null
  if (!MGREG.on || !MGREG.bluzg || !P || typeof mgNorm !== 'function') return null;
  const w = regN(text).filter((t) => !(P.rdzenie.some((r) => t.includes(r)) || P.slowa.includes(t))); if (!w.length) return null;
  const t = w.join(' '); return regParse(W, t, Q) ? t : null; }
function regZad(W, text, Q) {   // mg_moc.js MOC.zadExt — a line its own reading left: → { o, adr, wiecej } or null
  if (!MGREG.on || !W || typeof text !== 'string' || typeof mocZdania !== 'function') return null;
  const people = W.players.filter((X) => !X.bot), solo = people.length < 2, adr = typeof mocAdr === 'function' && mocAdr(text), parts = mocZdania(text);
  if (!solo && !adr) return null;   // (a bare line in a room stays the players' banter — D960, D966: „dawaj kasę”, „zrób ogień” said to the son)
  const bez = (t) => regN(t).filter((x) => !(typeof MOCADRV === 'object' && MOCADRV.test(x)) && !/^(wujek|wujas|wujcio|mg|mistrz|zdzisiek|zdzichu|zdzisio)$/.test(x)).join(' ');
  const all = bez(text), got = [];   // (a noun alone only when it is the whole line: „wujku, noc” — never „wujku, ale śnieg”, a clause of a longer line)
  for (const c of parts) { const r = regParse(W, c, Q, { sam: (solo || adr) && bez(c) === all }); if (r) for (const x of r) if (!got.some((g) => JSON.stringify(g) === JSON.stringify(x))) got.push(x); }
  return got.length ? { o: got[0], adr: solo || adr, wiecej: got.slice(1, 3) } : null; }
// ---- the room's rules (c)
function regRule(W, R, a) {   // a player's wish in a network room → null or why (solo, the host, the uncle's own idea, the model's initiative: null)
  if (!MGREG.on || !a || a.prosba !== 1 || !W.players) return null; const people = W.players.filter((X) => !X.bot); if (people.length < 2) return null;
  const od = typeof mocOd === 'function' ? mocOd(a, R.k) : a.od; if (od == null || (W.players[0] && od === W.players[0].id)) return null;
  const z = (W.mgz && W.mgz.tryb) || MGREG.zasady[0]; if (z === 'gospodarz') return 'gospodarz nie pozwala';
  if (z === 'swoje' && (R.zasieg === 'swiat' || (a.dla != null && a.dla !== od))) return 'tylko dla siebie'; return null; }
const regBron = () => MOC.bronie.filter((t) => t !== 'wszystko');
const regPora = () => (typeof CZAR === 'object' && CZAR.on ? Object.keys(CZAR.pory) : []);
const regV = (L) => L.map((x) => `"${x}"`).join('|');
// ---- the rows: what the game master can set (the order: the catalog's in the prompt and in JAK GRAĆ)
const REGBRON = { pistolet: 'pistol', pistol: 'pistol', klamk: 'pistol', spluw: 'pistol', gnat: 'pistol', karabin: 'mg', kalach: 'mg', kalasznikow: 'mg',
  automat: 'mg', uzi: 'mg', kaem: 'mg', maszynow: 'mg', ak: 'mg', wyrzutn: 'rocket', rakiet: 'rocket', rakietnic: 'rocket', bazook: 'rocket', bazuk: 'rocket', rpg: 'rocket',
  granatnik: 'rocket', miotacz: 'flame', ogniomiotacz: 'flame', pila: 'saw', pile: 'saw', pily: 'saw', pilarka: 'saw', pilarke: 'saw', lancuchow: 'saw', laser: 'ray',
  promien: 'ray', blaster: 'ray', tesl: 'tesla', bron: 'wszystko', bronie: 'wszystko', spluwy: 'wszystko', gnaty: 'wszystko' };
const REGAUTA = { traktor: ['TRACTOR', 'traktor', 'traktorek'], kombajn: ['COMBINE', 'kombajn'], laweta: ['TOW', 'laweta', 'lawet'],
  klasyk: ['RARE', 'klasyk', 'zabytek', 'zabytkow', 'oldtimer'], zamiatarka: ['SWEEP', 'zamiatark'], smieciarka: ['GARB', 'smieciark', 'smieciar'],
  betoniarka: ['MIX', 'betoniark', 'gruszk'], taksowka: ['TAXI', 'taksowk', 'taxi', 'taryf'], karawan: ['KARAWAN', 'karawan'], kebab: ['KEBAB', 'kebab', 'foodtruck'],
  motocykl: ['MOTO', 'motocykl', 'motor', 'motorek', 'scigacz'], wojskowa: ['MILTRUCK', 'wojskow', 'ciezarowk', 'ciezarowke'], plug: ['PLOW', 'plug', 'plugu'],
  quad: ['QUAD', 'quad', 'kwad'], golf: ['GOLF', 'golf', 'golfow'], suka: ['SUKA', 'suka', 'suke', 'wiezniark', 'nysk'], dzwig: ['DZWIG', 'dzwig'],
  kamper: ['KAMPER', 'kamper', 'camper'] };
if (typeof HELIL === 'object' && HELIL.on) REGAUTA.smiglowiec = ['HELI', 'smiglow', 'smiglowiec', 'helikopter', 'heli'];   // v282 (D2792): the base's
// helicopter and the airfield's old plane (v281g, smiglowiec.js, samolot.js) — „daj mi śmigłowiec”, „chcę samolot”: REGVEH below, their own spots
if (typeof SAMOL === 'object' && SAMOL.on) REGAUTA.samolot = ['SAMOLOT', 'samolot', 'samolocik', 'kukuruznik', 'awionetk'];
const REGPOG = { deszcz: 'deszcz', deszczyk: 'deszcz', pada: 'deszcz', padac: 'deszcz', popada: 'deszcz', mzawk: 'deszcz', kropi: 'deszcz', ulew: 'ulewa', burz: 'ulewa',
  leje: 'ulewa', nawalnic: 'ulewa', oberwanie: 'ulewa', mgla: 'mgla', mgle: 'mgla', mgly: 'mgla', mgiel: 'mgla', slonc: 'slonce', slonec: 'slonce', sloneczk: 'slonce',
  pogodn: 'slonce', upal: 'slonce', snieg: 'snieg', sniez: 'snieg', zamiec: 'snieg', sypie: 'snieg', zima: 'snieg', zime: 'snieg' };
const REGCZAS = { noc: 'noc', nocy: 'noc', noca: 'noc', nocka: 'noc', nocke: 'noc', polnoc: 'polnoc', rano: 'rano', ranek: 'rano', swit: 'rano',
  switu: 'rano', poranek: 'rano', dzien: 'dzien', dnia: 'dzien', poludni: 'poludnie', wieczor: 'wieczor', zmierzch: 'wieczor', zachod: 'wieczor' };
MGREG.rows.push(
  { id: 'bron', komenda: 'bron', op: 'moc.bron', k: 'bron', zasieg: 'gracz', sam: true, prio: 1, czas: ['uzbroj'], obiekty: ['bomba', 'bombe', 'bomby'], bierz: ['zabierz', 'odbierz', 'rozbroj', 'konfiskuj', 'skonfiskuj'],
    slowa: () => Object.fromEntries(Object.entries(REGBRON).filter(([, t]) => t === 'wszystko' || MOC.bronie.includes(t))),
    obj: (v, who, take) => (take ? { komenda: 'bron', rodzaj: v, daj: 'zabierz', gracz: who } : v === 'wszystko' ? null : { komenda: 'bron', rodzaj: v, gracz: who }),
    pola: () => `"gracz", "rodzaj": ${regV(regBron())}|"wszystko", "daj": true|false`, opis: 'broń z amunicją do ręki; "daj": false zabiera (jedną albo "wszystko")',
    przyklady: ['daj mi wyrzutnię', 'dawaj kałacha', 'chcę piłę łańcuchową', 'daj laser', 'zabierz mu miotacz'] },
  { id: 'auto', komenda: 'auto', op: 'moc.auto', k: 'auto', zasieg: 'gracz', sam: true, czas: ['podstaw', 'przyprowadz', 'przyslij', 'sciagnij'],
    slowa: () => { const o = {}; for (const [k, s] of Object.entries(typeof RECE === 'object' ? RECE.slowa : {})) o[k] = s; for (const [k, L] of Object.entries(REGAUTA)) if (RECE.typy[k]) for (const s of L.slice(1)) o[s] = k; return o; },
    jest0: () => typeof RECE === 'object' && RECE.on, obj: (v, who) => ({ komenda: 'auto', rodzaj: v, gracz: who }),
    pola: () => `"gracz", "rodzaj": ${regV(Object.keys(RECE.typy))}`, opis: 'pojazd zaparkowany obok gracza (wsiada E)',
    przyklady: ['daj mi czołg', 'chcę traktor', 'ogarnij mi kampera', 'dawaj motor'] },
  { id: 'pogoda', komenda: 'pogoda', op: 'moc.pogoda', k: 'pogoda', zasieg: 'swiat', sam: true, czas: ['niech', 'niechaj', 'bedzie', 'ma', 'zrob', 'wlacz', 'pusc', 'sypnij', 'zeslij',
    'sie', 'zrobi', 'zacznie', 'zacznij'], bierz: ['wylacz', 'zabierz', 'stop', 'koniec', 'przestan', 'skoncz', 'dosc', 'odwolaj'], slowoCzas: true,
    slowa: () => REGPOG, obj: (v, who, take) => ({ komenda: 'pogoda', rodzaj: take ? 'slonce' : v }),
    pola: () => `"rodzaj": ${regV(MOC.pogody.filter((w) => w !== 'snieg' || SNIEG.on))}`, opis: 'pogoda teraz dla wszystkich ("zegar" — wraca do zegara)',
    przyklady: ['niech pada', 'ulewa', 'daj mgłę', 'niech wyjdzie słońce'] },
  { id: 'czas', komenda: 'czas', op: 'moc.czas', k: 'czas', zasieg: 'swiat', sam: true, czas: ['niech', 'bedzie', 'zrob', 'ustaw', 'przewin', 'przestaw', 'wlacz', 'nastanie',
    'sie', 'zrobi', 'ma', 'byc', 'do', 'na'], jest0: () => typeof CZAR === 'object' && CZAR.on, slowa: () => REGCZAS, obj: (v) => ({ komenda: 'czas', pora: v }),
    pola: () => `"pora": ${regV(regPora())} albo "godzina": 0–23`, opis: 'pora dnia — przewija zegar, światło idzie za nim',
    przyklady: ['noc', 'niech będzie dzień', 'zrób wieczór', 'przewiń do rana'] },
  { id: 'policja_tryb', komenda: 'policja_tryb', op: 'moc.policja_tryb', k: 'policja_tryb', zasieg: 'swiat', prio: 2, trzeba: ['polic', 'gliny', 'glin', 'psy', 'psow'],
    czas: ['niech', 'ma', 'zrob', 'ustaw', 'wlacz', 'bedzie', 'daj', 'na', 'idzie'],
    slowa: () => ({ lagodn: 'mild', spokojn: 'mild', pelna: 'full', pelnej: 'full', pelny: 'full', ostra: 'full', ostrej: 'full', ostry: 'full', wolne: 'off', wolnego: 'off',
      urlop: 'off', wylaczon: 'off', zadnej: 'off', zadnych: 'off' }), sam: true, obj: (v) => ({ komenda: 'policja_tryb', rodzaj: v }),
    pola: () => `"rodzaj": ${regV(POLMODE.codes)}`, opis: 'tryb policji w całej grze: off — wolne (nikt nie ściga), mild — łagodna, full — pełna',
    przyklady: ['policja ma wolne', 'łagodna policja', 'pełna policja'] },
  { id: 'policja', komenda: 'policja', op: 'moc.policja', k: 'policja', zasieg: 'gracz', na: true, czas: ['nasl', 'naslij', 'naslaj', 'wyslij', 'zeslij', 'wezwij', 'zadzwon',
    'zawolaj', 'sciagnij'], bierz: ['odwolaj', 'zabierz', 'odczep', 'wylacz', 'stop', 'koniec', 'zgub'],
    slowa: () => ({ polic: 'p', gliny: 'p', glin: 'p', psy: 'p', gwiazd: 'p', gwiazdk: 'p', oblaw: 'p', poscig: 'p' }),
    obj: (v, who, take, n) => ({ komenda: 'policja', poziom: take ? 0 : n != null ? Math.max(1, Math.min(5, n)) : undefined, gracz: who }),
    pola: () => '"gracz", "poziom": 0–5', opis: 'policja po graczu do poziomu (0 — odwołuje pościg)', przyklady: ['daj mi pięć gwiazdek', 'nasłij gliny na syna', 'odwołaj policję'] },
  { id: 'zdrowie', komenda: 'zdrowie', op: 'moc.zdrowie', k: 'zdrowie', zasieg: 'gracz', sam: true, czas: ['ulecz', 'wylecz', 'uzdrow', 'podlecz', 'polataj', 'pozszywaj', 'odnow'],
    slowoCzas: true, slowa: () => ({ apteczk: 1, zdrowi: 1, zycie: 1, zycia: 1, ulecz: 1, wylecz: 1, uzdrow: 1, podlecz: 1, pozszywaj: 1, lekarstw: 1, bandaz: 1 }),
    obj: (v, who) => ({ komenda: 'zdrowie', gracz: who }), pola: () => '"gracz"', opis: 'zdrowie do pełna i na nogi (zamienionemu — zdejmuje zamianę)',
    przyklady: ['ulecz mnie', 'daj apteczkę', 'wylecz syna'] },
  { id: 'napraw', komenda: 'napraw', op: 'moc.napraw', k: 'napraw', zasieg: 'gracz', sam: false, daj: false, czas: ['napraw', 'wyklep', 'zreperuj', 'polataj'], slowoCzas: true,
    slowa: () => ({ napraw: 1, wyklep: 1, zreperuj: 1, polataj: 1 }), obiekty: ['auto', 'fura', 'fure', 'furke', 'bryke', 'samochod', 'opony', 'kola', 'blache', 'gruchot', 'grata'],
    obj: (v, who) => ({ komenda: 'napraw', gracz: who }), pola: () => '"gracz"', opis: 'auto gracza jak nowe: blacha, dym, ogień, opony',
    przyklady: ['napraw mi auto', 'wyklep furę', 'napraw'] },
  { id: 'zamien', komenda: 'zamien', op: 'moc.forma', k: 'forma', zasieg: 'gracz', na: true, czas: ['zamien', 'przemien', 'zmien', 'zrob'], bierz: ['odczaruj', 'przywroc', 'cofnij', 'zdejmij', 'odkrec'],
    slowa: () => ({ zombi: 'zombie', zombiak: 'zombie', rozow: 'rozowe', ogon: 'ogon', wozek: 'wozek', wozka: 'wozek', inwalid: 'wozek', czlowiek: 'czlowiek', czlowieka: 'czlowiek' }),
    obj: (v, who, take) => ({ komenda: 'zamien', forma: take ? 'czlowiek' : v, gracz: who }),
    pola: () => `"gracz", "forma": ${regV([...FORMY.ids, 'czlowiek'])}, "sek"?: 20–180`, opis: 'zamiana gracza (czlowiek — zdejmuje)', przyklady: ['zamień mnie w zombie', 'odczaruj mnie'] },
  { id: 'kasa', komenda: 'kasa', op: 'moc.kasa', k: 'kasa', zasieg: 'gracz', bierz: ['zabierz', 'odbierz'], jest0: () => typeof KARTY === 'object' && KARTY.on,
    slowa: () => ({ kasa: 1, kase: 1, kasy: 1, hajs: 1, zeton: 1, forsa: 1, forse: 1, sian: 1, kesz: 1, szmal: 1, pieniad: 1, pieniedz: 1, kasiore: 1 }),
    obj: (v, who, take, n) => (n > MOC.kasaMax ? null : { komenda: 'kasa', ile: (take ? -1 : 1) * (n || 2), gracz: who }),   // (more than he gives: not a request —
    pola: () => '"gracz", "ile": -3…3',   // („daj mi 9 żetonów” is haggling or an injection, zmg34 M7)
    opis: 'żetony wujka (pieniądze gry)', przyklady: ['daj mi hajs', 'dawaj kasę'] },
  { id: 'zdarzenie', komenda: 'zdarzenie', op: 'moc.zdarzenie', k: 'zdarzenie', zasieg: 'gracz', na: true, czas: ['zrob', 'podpal', 'zrzuc', 'pusc', 'wypusc', 'zeslij', 'wyslij', 'nasl', 'naslij'],
    slowa: () => ({ pozar: 'pozar', podpal: 'pozar', ogien: 'pozar', zrzut: 'zrzut', skrzyn: 'zrzut', paczk: 'zrzut', amunicj: 'zrzut', hord: 'horda' }),
    obj: (v, who) => ({ komenda: 'zdarzenie', co: v, gracz: who }), pola: () => `"gracz", "co": ${regV(MOC.zdarzenia)}`,
    opis: 'przy graczu: pożar auta, skrzynia z bronią, horda zombie na niego', przyklady: ['daj zrzut', 'podpal coś', 'puść hordę na syna'] },
  { id: 'tlum', komenda: 'tlum', op: 'moc.tlum', k: 'tlum', zasieg: 'gracz', czas: ['zwolaj', 'sciagnij', 'przyprowadz'], jest0: () => typeof RECE === 'object' && RECE.on,
    slowa: () => ({ przechodni: 1, pieszych: 1, gapiow: 1, tlum: 1, ludzi: 1 }), obj: (v, who, take, n) => ({ komenda: 'tlum', ile: n || undefined, gracz: who }),
    pola: () => `"gracz", "ile"?: ${RECE.tlum[0]}–${RECE.tlum[1]}`, opis: 'więcej zwykłych przechodniów koło gracza', przyklady: ['dorzuć ludzi', 'daj tłum'] },
  { id: 'nalot', komenda: 'nalot', op: 'moc.nalot', k: 'nalot', zasieg: 'gracz', na: true, czas: ['zrob', 'zbombarduj', 'bombarduj', 'ostrzelaj', 'wyslij', 'zeslij', 'nasl', 'naslij'],
    jest0: () => typeof WLADZA === 'object' && WLADZA.on, slowa: () => ({ nalot: 1, bombardowan: 1, ostrzal: 1, artyleri: 1, zbombarduj: 1 }), slowoCzas: true,
    obj: (v, who, take, n) => ({ komenda: 'nalot', ile: n || undefined, gracz: who }), pola: () => `"gracz", "ile"?: ${WLADZA.nalot.n[0]}–${WLADZA.nalot.n[1]}`,
    opis: 'deszcz rakiet na gracza', przyklady: ['zrób nalot', 'zbombarduj mnie', 'zrób nalot na syna'] },
  { id: 'gesi', komenda: 'gesi', op: 'moc.gesi', k: 'gesi', zasieg: 'gracz', czas: ['pusc', 'wlacz', 'zagraj', 'zrob'], jest0: () => typeof WLADZA === 'object' && WLADZA.on,
    slowa: () => ({ lodziarz: 1, gesi: 1, melodyjk: 1 }), obj: (v, who) => ({ komenda: 'gesi', gracz: who }), pola: () => `"gracz", "sek"?: ${WLADZA.gesi.sek[0]}–${WLADZA.gesi.sek[1]}`,
    opis: 'melodyjka lodziarza z auta gracza — przechodnie idą za nim jak gęsi', przyklady: ['puść lodziarza'] },
  { id: 'tempo', komenda: 'tempo', op: 'moc.tempo', k: 'tempo', zasieg: 'swiat', jest0: () => typeof WLADZA === 'object' && WLADZA.on, slowa: null,
    pola: () => `"rodzaj": ${regV(WLADZA.tempo.k)}, "sek"?: ${WLADZA.tempo.sek[0]}–${WLADZA.tempo.sek[1]}`, opis: 'zegar świata: szybko (timelapse), stop, zwykle', przyklady: [] },
  { id: 'festyn', komenda: 'festyn', op: 'moc.festyn', k: 'festyn', zasieg: 'swiat', czas: ['zrob', 'zorganizuj', 'urzadz', 'wlacz'], jest0: () => typeof WLADZA2 === 'object' && WLADZA2.on,
    slowa: () => ({ festyn: 1, disco: 1, dyskotek: 1, potancowk: 1 }), obj: (v, who) => ({ komenda: 'festyn', gracz: who }), pola: () => '"gracz"',
    opis: 'festyn disco polo w parku koło gracza', przyklady: ['zrób festyn'] },
  { id: 'krowy', komenda: 'krowy', op: 'moc.krowy', k: 'krowy', zasieg: 'swiat', czas: ['wypusc', 'pusc', 'zrob'], bierz: ['zagon', 'zabierz'], jest0: () => typeof WLADZA2 === 'object' && WLADZA2.on,
    slowa: () => ({ krow: 1, krowy: 1, bydl: 1, stado: 1 }), obj: (v, who, take, n) => ({ komenda: 'krowy', ile: n || undefined, ...(take ? { koniec: true } : {}), gracz: who }),
    pola: () => `"gracz", "ile"?: 0–${WLADZA2.krowy.n[1]}`, opis: 'krowy na jezdni koło gracza (0 — zagania)', przyklady: ['wypuść krowy'] },
  { id: 'ulica', komenda: 'ulica', op: 'moc.ulica', k: 'ulica', zasieg: 'swiat', jest0: () => typeof WLADZA2 === 'object' && WLADZA2.on, slowa: null, pola: () => '"gracz", "sek"?',
    opis: 'zamyka ulicę przy graczu pachołkami (0 — otwiera)', przyklady: [] },
  { id: 'olej', komenda: 'olej', op: 'moc.olej', k: 'olej', zasieg: 'gracz', czas: ['wylej', 'rozlej', 'zrob'], bierz: ['posprzataj', 'sprzatnij', 'wytrzyj'], jest0: () => typeof OLEJ === 'object' && OLEJ.on,
    slowa: () => ({ olej: 1, oleju: 1, plam: 1, slizgawk: 1 }), obj: (v, who, take) => ({ komenda: 'olej', ...(take ? { koniec: true } : {}), gracz: who }),
    pola: () => '"gracz", "most"?: true', opis: 'plama oleju przed graczem (na moście — "most": true)', przyklady: ['wylej olej'] },
  { id: 'opony', komenda: 'opony', op: 'moc.opony', k: 'opony', zasieg: 'gracz', jest0: () => !!OPS['moc.opony'], slowa: null, pola: () => '"gracz"', opis: 'przebija graczowi dwie opony', przyklady: [] },
  { id: 'efekt', komenda: 'efekt', op: 'moc.efekt', k: 'efekt', zasieg: 'gracz', czas: ['zrob', 'wlacz'], bierz: ['koniec', 'stop', 'zabierz', 'wylacz'], jest0: () => typeof CZAR === 'object' && CZAR.on,
    slowa: () => ({ trip: 'trip', tripa: 'trip', halucyn: 'trip', odlot: 'trip', grzybk: 'trip' }), obj: (v, who, take) => ({ komenda: 'efekt', rodzaj: take ? 'koniec' : v, gracz: who }),
    pola: () => `"gracz", "rodzaj": ${regV(CZAR.efekty)}`, opis: 'obraz na ekranie gracza: trip, pijany, koniec', przyklady: ['daj mi tripa'] },
  { id: 'upij', komenda: 'upij', op: 'moc.pijany', k: 'pijany', zasieg: 'gracz', jest0: () => typeof CZAR === 'object' && CZAR.on, slowa: null, pola: () => '"gracz", "ms"?: 0–600',
    opis: 'pijany kierowca — auto z opóźnieniem ("ms": 0 trzeźwy)', przyklady: [] },
  { id: 'nastawienie', komenda: 'nastawienie', op: 'moc.nastawienie', k: 'nastawienie', zasieg: 'gracz', jest0: () => typeof CZAR === 'object' && CZAR.on, slowa: null,
    pola: () => `"gracz", "rodzaj": ${regV(CZAR.nast)}`, opis: 'ludzie wokół gracza: wrog — biją, strach — uciekają', przyklady: [] },
  { id: 'start', komenda: 'start', op: 'moc.start', k: 'start', zasieg: 'swiat', czas: ['zrob', 'odpal', 'wlacz', 'zacznij', 'startuj'],
    slowa: () => ({ wyscig: 'wyscig', rajd: 'wyscig', zniw: 'zniwa', kartofl: 'zniwa', parad: 'parada', awantur: 'awantura' }),
    obj: (v) => (SCEN.ids.includes(v) ? { komenda: 'start', id: v } : null), pola: () => `"id": ${regV(SCEN.ids)}`, opis: 'scenariusz z katalogu', przyklady: ['zrób wyścig'] },
  { id: 'zasady', komenda: 'zasady', op: 'mg.zasady', k: 'zasady', zasieg: 'swiat', model: false, prio: 3, sam: true, trzeba: ['zasad', 'regul'], daj: false,
    czas: ['ustaw', 'zmien', 'niech', 'tylko', 'dla', 'moze', 'moga', 'prosi', 'prosic', 'kazdy', 'goscie'],
    slowa: () => ({ wszyscy: 'wszyscy', wszystkich: 'wszyscy', kazdy: 'wszyscy', swoje: 'swoje', siebie: 'swoje', gospodarz: 'gospodarz', gospodarza: 'gospodarz', host: 'gospodarz' }),
    obj: (v) => ({ komenda: 'zasady', tryb: v }), pola: () => `"tryb": ${regV(MGREG.zasady)}`, opis: 'zasady pokoju — tylko gospodarz', przyklady: ['zasady swoje'] });
for (const R of MGREG.rows) { R.jest = () => !!(R.jest0 ? R.jest0() : true) && !!OPS[R.op] && (typeof MOCK[R.komenda] === 'function' || R.komenda === 'zasady'); }
const regRows = () => MGREG.rows.filter((R) => R.jest());
// ---- v282 (D2792): the helicopter and the plane from the uncle — moc.auto's own spot and body for these two (a plain car's body would not fly
// nor know it is a plane). The helicopter: on open ground by him — its rotor's disc (HELI.rotor) clear of walls, water, the carriageway, cars
// and people; flown as the base's (smiglowiec.js heliLotVeh: V.heli; its fuel full, its home the spot — out of fuel it still comes down safely only
// on the base's pad). The plane: only where it can roll — its wings' box and REGVEH.roll b ahead clear; one plane in the world (the timetable's
// crop-duster is it: samolot.js samolotIn — never two). No such spot: the uncle's joke (MOC.odmowy), nothing parked. Pure: the op's seq, RND.MGREG.
const REGVEH = { roll: 6, step: 0.3, tries: 32 };
const regRoad = (x, y) => typeof CITYRUNS !== 'undefined' && CITYRUNS.some((R) => (R.hz ? Math.abs(y - R.c) < R.w / 2 && x >= R.a - R.w / 2 && x <= R.b + R.w / 2
  : Math.abs(x - R.c) < R.w / 2 && y >= R.a - R.w / 2 && y <= R.b + R.w / 2));
const regFree = (x, y, road) => x > 1 && y > 1 && x < WW - 2 && y < WH - 2 && !(typeof wetRaw === 'function' && wetRaw(x, y)) && !(road && regRoad(x, y))
  && !fixedNear(x, y, x, y).some((F) => x >= F.x0 && x <= F.x1 && y >= F.y0 && y <= F.y1);
const regRoom = (W, x, y, r) => !W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < r + Math.max(V.t.L, V.t.W) / 2 + 0.2)
  && !W.players.some((Q) => { const q = posOf(W, Q); return Math.hypot(q.x - x, q.y - y) < r + 0.2; });
function regHeliSpot(W, P, seq) {   // → [x, y, heading] of the mast on open ground 1.6–5.4 b past the rotor's reach from him, or null
  const p = posOf(W, P), h0 = Math.round((p.heading || 0) / 90) * 90 % 360, R = HELI.rotor, k0 = REGVEH.step;
  for (let k = 0; k < REGVEH.tries; k++) { const a = (h0 + 90 * (k % 4) + (h32(RND.MGREG, W.seed | 0, seq, k) % 60) - 30) * D2R, d = R + 0.4 + (h32(RND.MGREG, W.seed | 0, seq, k, 1) % 100) / 100 * 3.8;
    const x = p.x + Math.sin(a) * d, y = p.y + Math.cos(a) * d; if (!regRoom(W, x, y, R)) continue; let ok = true;
    for (let i = -R; i <= R + 1e-9 && ok; i += k0) for (let j = -R; j <= R + 1e-9 && ok; j += k0) if (i * i + j * j <= R * R && !regFree(x + i, y + j, true)) ok = false;
    if (ok) return [x, y, h0]; }
  return null; }
function regPlaneSpot(W, P, seq) {   // → [x, y, heading] of the plane's middle where its wings' box and REGVEH.roll b ahead of its nose are clear, or null
  const p = posOf(W, P), h0 = Math.round((p.heading || 0) / 90) * 90 % 360, t = VT.SAMOLOT, hw = t.W / 2 + 0.15, L = t.L, k0 = REGVEH.step;
  for (let k = 0; k < REGVEH.tries; k++) { const a = (h0 + 90 * (k % 4) + (h32(RND.MGREG, W.seed | 0, seq, k, 2) % 60) - 30) * D2R, d = hw + 0.8 + (h32(RND.MGREG, W.seed | 0, seq, k, 3) % 100) / 100 * 3;
    const x = p.x + Math.sin(a) * d, y = p.y + Math.cos(a) * d, h = (h0 + 90 * ((k >> 2) % 4)) % 360, f = [Math.sin(h * D2R), Math.cos(h * D2R)], s = [f[1], -f[0]];
    if (!regRoom(W, x, y, hw)) continue; const far = L / 2 + REGVEH.roll, mid = [x + f[0] * (far - L / 2) / 2, y + f[1] * (far - L / 2) / 2];
    if (W.veh.some((V) => { const dx = V.st.x - mid[0], dy = V.st.y - mid[1], r = Math.max(V.t.L, V.t.W) / 2; return Math.abs(dx * f[0] + dy * f[1]) < (far + L / 2) / 2 + r && Math.abs(dx * s[0] + dy * s[1]) < hw + r; })) continue;
    let ok = true; for (let u = -L / 2; u <= far + 1e-9 && ok; u += k0) for (let v = -hw; v <= hw + 1e-9 && ok; v += k0) if (!regFree(x + f[0] * u + s[0] * v, y + f[1] * u + s[1] * v, false)) ok = false;
    if (ok) return [x, y, h]; }
  return null; }
const REGVEHT = {   // VT id → its spot, its body, its line, its refusals (MOC.odmowy keys)
  HELI: { spot: regHeliSpot, bez: 'śmigłowiec nie ma gdzie siąść', lk: 'moc_heli',
    make: (W, s) => { const V = heliLotNew(), a = s[2] * D2R; Object.assign(V.st, { heading: s[2], phi: s[2], x: s[0] - Math.sin(a) * HELIL.mast, y: s[1] - Math.cos(a) * HELIL.mast });
      V.heli.home = [V.st.x, V.st.y]; V.heli.by = null; return V; } },
  SAMOLOT: { spot: regPlaneSpot, bez: 'samolot nie ma gdzie toczyć', lk: 'moc_samolot', nie: (W) => (W.veh.some((U) => U.t && U.t.samolot) ? 'samolot już jest' : null),
    make: (W, s) => { const V = samolotNew(); Object.assign(V.st, { heading: s[2], phi: s[2], x: s[0], y: s[1] }); return V; } } };
function regVehOps() {   // moc.auto's check and run for REGVEHT's ids (every other vehicle as mg_rece.js had it)
  const O = OPS['moc.auto'], c0 = O.check, r0 = O.run, X = (a) => REGVEHT[RECE.typy[a.typ]];
  O.check = (W, a) => { const T = X(a); if (!T) return c0(W, a); const P = mocP(W, a.dla); if (!mocLive(P)) return 'gracza nie ma';
    const no = T.nie && T.nie(W, P); if (no) return no; if (receAuta(W) >= RECE.max) return 'wujek nie ma więcej aut'; if (!T.spot(W, P, W.cycle)) return T.bez; return mocPace(W, a, 'auto'); };
  O.run = (W, a) => { const T = X(a); if (!T) return r0(W, a); const P = mocP(W, a.dla), no = T.nie && T.nie(W, P); if (no) return no; const s = T.spot(W, P, W.cycle); if (!s) return T.bez;
    const V = T.make(W, s); V.uid = typeof kitUid === 'function' ? kitUid(W) : W.nextUid++; V.mgr = 1; W.veh.push(V); mocNote(W, a, 'auto'); mocSay(W, a, T.lk); return null; };
  Object.assign(MOC.odmowy, { 'śmigłowiec nie ma gdzie siąść': 'reg_heli_nie', 'samolot nie ma gdzie toczyć': 'reg_samolot_nie', 'samolot już jest': 'reg_samolot_jest' });
  MG.kinds.push('reg_heli_nie', 'reg_samolot_nie', 'reg_samolot_jest'); }   // (mg.js mg.say: appended — a recorded tape plays as before)
// ---- the new hands
const regF = { prosba: ['int', 0, 1], cicho: ['int', 0, 1], i: ['int', 0, 63] };
if (MGREG.on) {
  if (typeof BRON === 'object' && BRON.on) MOC.bronie.splice(MOC.bronie.indexOf('wszystko'), 0, ...BRON.types.filter((t) => WEAPON[t] && CRATE.ammo[t] && !MOC.bronie.includes(t)));   // (the enum
  // of moc.bron is this array: saw, ray, tesla — before 'wszystko')
  if (typeof RECE === 'object' && RECE.on) for (const [k, L] of Object.entries(REGAUTA)) if (VT[L[0]] && !RECE.typy[k]) { RECE.typy[k] = L[0]; for (const s of L.slice(1)) if (!RECE.slowa[s]) RECE.slowa[s] = k; }
  if (OPS['moc.auto']) regVehOps();   // v282 (D2792): the helicopter on open ground, the plane only where it can roll — else the uncle's joke
  Object.assign(MOC.klasy, { zdrowie: 'S', napraw: 'S', policja_tryb: 'S' }); Object.assign(MOC.lim, MGREG.lim);
  MOC.limK.zdrowie = () => 'zdrowie'; MOC.limK.napraw = () => 'napraw'; MOC.limK.policja_tryb = () => 'policja_tryb'; MOC.odDla.push('policja_tryb');
  const live = (P) => !!P && !P.dead && !P.busted, carOf = (P) => (P && !P.foot && P.car && P.car.state !== 'wreck' && P.car.sinkT == null ? P.car : null);
  const broken = (V) => (V.dmg || 0) > 0 || V.state !== 'ok' || (V.onFire || 0) > 0 || !!V.opony;
  Object.assign(OPS, {
    'moc.zdrowie': { args: { dla: ['player', false], od: ['player', true], ...regF }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => `zdrowie: ${mgNick(W, a.dla)}`,
      check: (W, a) => { const P = mocP(W, a.dla); if (!live(P)) return 'gracza nie ma';
        if (!P.form && (P.hp ?? MGREG.hp) >= MGREG.hp && !(P.foot && P.foot.down > 0)) return 'zdrowy jak koń'; return mocPace(W, a, 'zdrowie'); },
      run: (W, a) => { const P = mocP(W, a.dla); if (P.form) { formEnd(W, P, 'mg'); P.formProt = W.cycle; }
        P.hp = MGREG.hp; if (P.foot && P.foot.down > 0) P.foot.down = 0; W.sfx.push({ type: 'pickup', to: P.id }); mocNote(W, a, 'zdrowie'); mocSay(W, a, 'moc_zdrowie'); return null; } },
    'moc.napraw': { args: { dla: ['player', false], od: ['player', true], ...regF }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => `naprawa auta: ${mgNick(W, a.dla)}`,
      check: (W, a) => { const P = mocP(W, a.dla); if (!live(P)) return 'gracza nie ma'; const V = carOf(P); if (!V) return 'nie jedzie autem';
        if (!broken(V)) return 'auto całe'; return mocPace(W, a, 'napraw'); },
      run: (W, a) => { const V = carOf(mocP(W, a.dla)); if (!V) return 'nie jedzie autem'; V.dmg = 0; V.state = 'ok'; V.onFire = 0; V.hits = 0;
        if (typeof oponyFix === 'function') oponyFix(W, V); W.sfx.push({ type: 'pickup', to: a.dla }); mocNote(W, a, 'napraw'); mocSay(W, a, 'moc_napraw'); return null; } },
    'moc.policja_tryb': { args: { m: ['enum', POLMODE.codes], dla: ['player', true], ...regF }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => 'policja: ' + POLMODE.names[a.m],
      check: (W, a) => (!POLMODE.on ? 'policja bez trybów' : polMode(W) === a.m ? 'już tak jest' : mocPace(W, a, 'policja_tryb')),
      run: (W, a) => { polSet(W, a.m); mocNote(W, a, 'policja_tryb'); mocSay(W, a, 'moc_poltryb_' + a.m); return null; } },
    'mg.zasady': { args: { tryb: ['enum', MGREG.zasady], od: ['player', false], ...regF }, role: MOC.who, cost: 0, cool: 0, show: (W, a) => 'zasady wujka: ' + a.tryb,
      check: (W, a) => (!W.players[0] || a.od !== W.players[0].id || a.prosba !== 1 ? 'gospodarz nie pozwala' : ((W.mgz && W.mgz.tryb) || MGREG.zasady[0]) === a.tryb ? 'już tak jest' : null),
      run: (W, a) => { W.mgz = { tryb: a.tryb, c: W.cycle }; mocSay(W, { ...a, dla: a.od }, 'reg_zasady_' + a.tryb); return null; } } });
  Object.assign(MOCK, {
    zdrowie: (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
      return L.map((id, k) => ({ op: 'moc.zdrowie', a: { dla: id, od: mocOdOf(R), ...mocArgs(o, R, txt || k) } })); },
    napraw: (W, o, R, txt) => { const L = mocGracz(W, o.gracz, R); if (!L.length) return 'zły gracz';
      return L.map((id, k) => ({ op: 'moc.napraw', a: { dla: id, od: mocOdOf(R), ...mocArgs(o, R, txt || k) } })); },
    policja_tryb: (W, o, R, txt) => { const m = mocEnum(o.rodzaj ?? o.tryb ?? o.id, POLMODE.codes, { of: 'off', ful: 'full', wolne: 'off', wylacz: 'off', brak: 'off', lagodna: 'mild', pelna: 'full', ostra: 'full' });
      if (!m) return 'zły tryb policji'; return [{ op: 'moc.policja_tryb', a: { m, dla: R && R.dla != null ? R.dla : undefined, ...mocArgs(o, R, txt) } }]; },
    zasady: (W, o, R) => { const t = mocEnum(o.tryb ?? o.rodzaj, MGREG.zasady, {}); if (!t) return 'złe zasady'; if (!R || R.kind !== 'czat' || R.dla == null) return 'gospodarz nie pozwala';
      return [{ op: 'mg.zasady', a: { tryb: t, od: R.dla, ...mocArgs(o, R, '') } }]; } });
  Object.assign(MOCKOM, { ulecz: 'zdrowie', apteczka: 'zdrowie', leczenie: 'zdrowie', naprawa: 'napraw', napraw_auto: 'napraw', tryb_policji: 'policja_tryb' });
  const seen = new Set(); for (const R of MGREG.rows) { const O = OPS[R.op]; if (!O || seen.has(R.op) || R.op === 'mg.zasady') continue; seen.add(R.op);   // (c): every row's op
    const c0 = O.check; O.check = (W, a) => regRule(W, R, a) || (c0 ? c0(W, a) : null); }   // checks the room's rule first — the host's step, the model's too
  Object.assign(MOC.odmowy, { 'gospodarz nie pozwala': 'reg_zakaz', 'tylko dla siebie': 'reg_swoje' }); MOC.zawsze.add('zasady');
  MOC.parse.push(({ W, s, Q }) => { const r = regParse(W, s, Q, { sam: false }); return r ? r[0] : null; });   // (1): after the modules' rows, before the base
  MOC.zadExt.push(regZad);   // (2): the last reader of a line (mg_moc.js mocZad)
  MG.kinds.push('reg_zakaz', 'reg_swoje');   // (mg.js mg.say: appended — a recorded tape plays as before)
  if (typeof MGM === 'object') { for (const R of MGREG.rows) if (R.model !== false && R.jest()) MGM.kom[R.komenda] = 'moc';
    for (const k of ['ulecz', 'apteczka', 'leczenie', 'naprawa', 'napraw_auto', 'tryb_policji']) MGM.kom[k] = 'moc'; } }
// ---- (b) the model's catalog, generated
function regPrompt() {   // one paragraph of the system prompt: every row the game can do now, its fields from the live tables, an example read by (a)
  const ex = (R) => { const p = (R.przyklady || [])[0]; const o = p ? regParse(null, p, null, { sam: true }) : null;
    return o ? ` np. „${p}” → ${JSON.stringify(o[0])}` : ''; };
  return ' WSZYSTKO, CO UMIESZ (rejestr wujka — prośba gracza o którąkolwiek z tych rzeczy to ta komenda, zrób ją; "gracz": nick, "ja" — ten, kto prosi, albo "wszyscy"):'
    + regRows().filter((R) => R.model !== false).map((R) => ` "${R.komenda}" {${R.pola()}} — ${R.opis}${ex(R)}.`).join('') + ' Nie odmawiaj niczego z tej listy.'; }
function regJak() {   // JAK GRAĆ → CO JEST W GRZE (view_mgmodel.js): what you can ask the uncle, from the rows' first examples
  return 'Napisz na czacie (T), jak do wujka: ' + regRows().filter((R) => R.model !== false && R.przyklady && R.przyklady.length).map((R) => `„${R.przyklady[0]}”`).join(', ')
    + '. Bez „wujku” też, literówki zrozumie. W sieci gospodarz ustala: „wujku zasady wszyscy / swoje / gospodarz”.'; }
if (MGREG.on && typeof MGM === 'object') MGM.sysExt.push(regPrompt());
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {   // the uncle's words for the new hands and the rules ({nick}: the one it is about)
  moc_zdrowie: ['{nick} jak nowy. Wujek przyłożył babkę i splunął — działa zawsze.', 'Masz, {nick}, zdrowie z apteczki z maluszka. Plaster z 1987, ale trzyma.',
    'Wstawaj, {nick}, nie leż jak żul pod Społem. Wujek cię poskładał.'],
  moc_napraw: ['Jak z salonu, {nick}. Wujek wyklepał młotkiem i taśmą srebrną.', 'Naprawione, {nick}. Mietek mówi, że to cud, a wujek, że kropelka.',
    '{nick}, fura cała. Następnym razem hamuj przed drzewem, nie na nim.'],
  moc_poltryb_off: ['Policja ma wolne. Pączki, kawa, nikt nikogo nie goni — róbcie, co chcecie.', 'Wujek dał glinom urlop. Komenda zamknięta na kłódkę.'],
  moc_poltryb_mild: ['Policja łagodna. Mandat i do domu, jak za dobrych czasów.', 'Gliny na pół gwizdka. Wujek im powiedział, że to święta.'],
  moc_poltryb_full: ['Policja na pełnej. Wujek sam zadzwonił po antyterrorystów.', 'Pełna policja! Kogucik, blokady, pałki — jak na meczu.'],
  reg_zakaz: ['Gospodarz nie pozwala, {nick}. Jego chata, jego zasady.', 'Nie ty tu rządzisz, {nick}. Idź poproś gospodarza ładnie.'],
  reg_swoje: ['Tylko dla siebie, {nick}. Pogoda i reszta to sprawa gospodarza.', 'Sobie możesz prosić, {nick}. Innym — nie, takie zasady.'],
  moc_heli: ['Masz, {nick}: śmigłowiec. Wujek pożyczył od wojska, oddać do jutra — z pełnym bakiem!', '{nick}, śmigłowiec stoi na trawie obok. Wsiadaj (E), strzałka w górę — i nie siadaj na dachach.'],
  moc_samolot: ['Masz, {nick}, kukuruźnika. Nie poleci, ale toczy się z godnością.', '{nick}, stary samolot obok. Wujek pchał go z lotniska trzy godziny. Doceń, kurwa.'],
  reg_heli_nie: ['Śmigłowiec, {nick}? Tu nawet gołąb nie wyląduje. Wyjdź na trawę, na plac — wtedy ci przyślę.', 'Gdzie ja ci tu, {nick}, posadzę śmigłowiec? Między kioskiem a trzepakiem? Znajdź wolne pole.'],
  reg_samolot_nie: ['Samolot, {nick}? Tu? Skrzydła ma szersze niż ta ulica. Znajdź kawał prostej drogi bez latarni, to pogadamy.', 'Wujek ci samolot postawi, {nick}, jak znajdziesz miejsce, gdzie się nie zaklinuje między blokami. Na razie — figa.'],
  reg_samolot_jest: ['Jest jeden samolot w okolicy, {nick}, i już stoi. Drugiego wujek nie ma — to nie Okęcie.'],
  reg_zasady_wszyscy: ['Zasady: każdy prosi wujka o co chce. Burdel na kółkach, wujek lubi.'],
  reg_zasady_swoje: ['Zasady: goście proszą tylko dla siebie. Pogodę i resztę ustala gospodarz.'],
  reg_zasady_gospodarz: ['Zasady: wujek słucha tylko gospodarza. Reszta niech siedzi cicho.'] });
