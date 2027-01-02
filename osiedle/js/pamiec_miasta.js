// @furki rank=1096 core
// @furki export=kronMiastoPamieta,PAMIECM
// furki — the chronicle (M9, kronika.js) of zsz1's rows (D741, D743, D744; OWN): the posters with a face (P9, plakat.js), the wanted list and its
// reward (P3, list_gonczy.js), the bottles on the roofs (P6, flaszki.js) as events WITH THEIR CAUSE, told by the radio in a chain, texted by the
// uncle, counted for badges. OBSERVER ONLY, as kronika.js: kronLook calls kronMiastoPamieta between steps; its memory beside the world (O.mp).
//   plakat      — a batch of posters (cause: his massacre, his chase, a kill): „plakaty z twarzą sprawcy na murach”;
//   list_gonczy — the list posted (cause: his chase, his posters): „list gończy: nagroda N zł”;
//   nagroda     — its end (cause: the list): who took the reward („łowcy nagród”, a player), the premium for lasting, the police's;
//   flaszka     — a bottle off a roof (no cause): its chain is its own (the radio never reads one link).
// Badges (P7's table, kronika_dane.js ODZNAKA): „Twarz z plakatu”, „Wróg publiczny numer jeden” (he lasted the list), „Łowca nagród” (a player took
// a reward), „Dachowiec” (FLASZ.odznaka bottles). The ops' enums (mg.sms, kron.odznaka) take the new keys at their end (append only: a replay's
// numbers stay).
const PAMIECM = { lgJak: { zabity: 'gracz', zatrzymany: 'policja', przetrwal: 'przetrwal', wyszedl: 'odwolany', odwolany: 'odwolany' },
  lgKto: { policja: 'policja wystawiła', wujek: 'wujek wyznaczył za lidera', karta: 'ktoś z graczy wystawił', mg: 'mistrz gry wystawił' },   // (who posted it, said)
  // v273c (D1640): the list's end on the radio and in the Kurier Zatoki — from how it ended and the sum only (a packed chain carries no names;
  // the sentence's tail names the wanted one); the page's line keeps the names (koniec)
  lgKon: { gracz: 'jeden z graczy odebrał {nag} zł nagrody', lowcy: 'łowcy nagród odebrali {nag} zł', policja: 'policja zgarnęła poszukiwanego, nagroda przepadła',
    przetrwal: 'poszukiwany przetrwał list gończy i zgarnął premię', nikt: 'poszukiwany nie żyje, nagrody nikt nie odebrał', odwolany: 'list gończy odwołano' } };
Object.assign(ZDARZ, {
  plakat: { co: 'plakaty z twarzą sprawcy na murach', radio: 'na murach dzielnicy zawisły plakaty z twarzą sprawcy', z: 'plakat.js: rzeź albo pięć gwiazdek — plakaty w okolicy',
    przyczyna: ['rzez', 'poscig', 'zabity'], przyklad: {} },
  list_gonczy: { co: 'list gończy: nagroda {nag} zł', radio: '{wystawil} list gończy z nagrodą {nag} złotych', z: 'list_gonczy.js: wanted ≥ 4 przez 8 s, wujek na lidera, karta albo MG',
    przyczyna: ['poscig', 'plakat'], przyklad: { nag: 2000, wystawil: 'policja wystawiła' } },
  nagroda: { co: '{koniec}', radio: '{koniecr}', z: 'list_gonczy.js: koniec listu — zabity, zatrzymany, przetrwał, odwołany', przyczyna: ['list_gonczy'],
    przyklad: { koniec: 'łowcy nagród odebrali 2000 zł', koniecr: 'łowcy nagród odebrali 2000 zł', jak: 'lowcy', nag: 2000 } },
  flaszka: { co: 'flaszka z dachu ({ile} z {z})', radio: null, z: 'flaszki.js: gracz pieszo na dachu bierze flaszkę', przyczyna: [], przyklad: { ile: 3, z: 12 } } });
for (const k of ['plakat', 'list_gonczy', 'nagroda', 'flaszka']) if (!KRONZ.includes(k)) KRONZ.push(k);   // (a packed chain's row numbers: appended)
{ const kto = Object.keys(PAMIECM.lgKto), jak = Object.keys(PAMIECM.lgKon), sto = (v) => Math.max(0, Math.min(81, Math.round((v.nag | 0) / 100)));   // D1640: the
  // packed chain's values (kronika.js KRONKOD) — who posted the list, the sum in hundreds (≤ 8100 zł), how it ended
  KRONKOD.list_gonczy = { kod: (v) => Math.max(0, Object.values(PAMIECM.lgKto).indexOf(v.wystawil)) + 4 * sto(v),
    dekod: (k) => ({ wystawil: PAMIECM.lgKto[kto[k & 3]], nag: (k >> 2) * 100 }) };
  KRONKOD.nagroda = { kod: (v) => Math.max(0, jak.indexOf(v.jak)) + 8 * sto(v),
    dekod: (k) => { const j = jak[k & 7] || 'odwolany'; return { jak: j, nag: (k >> 3) * 100, koniecr: lgKoniecR(j, (k >> 3) * 100) }; } }; }
function lgKoniecR(jak, nag) { return kronFill(PAMIECM.lgKon[jak] || PAMIECM.lgKon.odwolany, { nag }); }   // (the radio's words of the list's end)
Object.assign(ODZNAKA, {
  twarz_z_plakatu: { licz: { z: 'plakat' }, prog: 1, napis: 'Twarz z plakatu', opis: 'twoja gęba na murach dzielnicy — mama by się wstydziła, ale fotogeniczny' },
  wrog_publiczny: { licz: { z: 'nagroda', jak: 'przetrwal' }, prog: 1, napis: 'Wróg publiczny numer jeden', opis: 'przetrwałeś list gończy z łowcami nagród na karku' },
  lowca_nagrod: { licz: { z: 'nagroda', jak: 'gracz' }, prog: 1, napis: 'Łowca nagród', opis: 'odebrałeś nagrodę za kolegę z listu gończego' },
  dachowiec: { licz: { z: 'flaszka' }, prog: FLASZ.odznaka, napis: 'Dachowiec', opis: `${FLASZ.odznaka} flaszek z dachów — wątroba pod ochroną konserwatora` } });
Object.assign(GLOS.sms, {
  plakat: { pri: 7, linie: ['{nick}, widziałem twoją mordę na słupie przy kiosku. Nawet ładnie wyszedłeś. Kiosk lepiej omijaj.',
    'Plakaty z tobą wiszą na całej dzielnicy, {nick}. Ciotka Halina już dzwoni, czy to ten sam co na komunii.'], przyklad: {} },
  list_gonczy: { pri: 8, linie: ['{nick}, za twoją głowę wyznaczyli nagrodę. Ja bym dał więcej, ale nie mam.', 'List gończy, {nick}. Łowcy nagród już jadą. Nie otwieraj nikomu, nawet mnie.'],
    przyklad: {} } });   // (zlanC: no {nag} — mg.sms carries only dla, z, i, n: kronika.js kronSmsText fills nick, n and s; the sum showed as „{nag} zł”)
{ const e1 = OPS['mg.sms'] && OPS['mg.sms'].args.z[1], e2 = OPS['kron.odznaka'] && OPS['kron.odznaka'].args.b[1];   // (their enums: the keys appended)
  for (const k of Object.keys(GLOS.sms)) if (e1 && !e1.includes(k)) e1.push(k); for (const k of Object.keys(ODZNAKA)) if (e2 && !e2.includes(k)) e2.push(k); }
function kronMiastoPamieta(W, O, base) {   // kronLook: the posters' batches, the list's start and end, the bottles taken since the last look
  const M = O.mp || (O.mp = { pl: 0, lg: 0, lgE: 0, fl: new Set(), e: {} }), c = W.cycle;
  const at = typeof plakNowe === 'function' ? plakNowe(W) : null;
  if (at && at.k > M.pl) { M.pl = at.k; if (!base) { const par = kronOst(O, (q) => q.kto === at.kto && ['rzez', 'poscig', 'zabity'].includes(q.z) && c - q.c <= 60 * KRONIKA.cps);
    const e = kronAdd(W, O, 'plakat', at.kto, par, at.x, at.y, { lg: at.lg }); M.e['pl' + at.kto] = e; } }
  const L = W.lg && !W.lg.guest ? W.lg : null;
  if (L && L.n > M.lg) { M.lg = L.n; if (!base) { const par = M.e['pl' + L.kto] && M.e['pl' + L.kto].c >= L.c0 - 23 ? M.e['pl' + L.kto] : kronChase(O, L.kto);
    M.e.lg = kronAdd(W, O, 'list_gonczy', L.kto, par, L.x, L.y, { nag: L.nag, wystawil: PAMIECM.lgKto[L.by] || PAMIECM.lgKto.mg }); } }
  if (L && L.st === 'koniec' && L.n > M.lgE) { M.lgE = L.n; if (!base) { const P = playerById(W, L.kto), q = P ? posOf(W, P) : { x: L.x, y: L.y };
    const K = L.kto2 != null ? playerById(W, L.kto2) : null, jak = L.why === 'zabity' ? (!K ? 'nikt' : !K.bot ? 'gracz' : 'lowcy')
      : PAMIECM.lgJak[L.why] || 'odwolany';   // (nikt: dead by nobody's hand)
    const nk = (id) => kronNick(W, id, 'strona') || 'ktoś', kto = jak === 'gracz' ? K.id : L.kto;
    const koniec = jak === 'gracz' ? `${nk(K.id)} odebrał ${L.nag} zł za ${nk(L.kto)}` : jak === 'lowcy' ? `łowcy nagród odebrali ${L.nag} zł` : jak === 'policja'
      ? 'policja zgarnęła poszukiwanego, nagroda przepadła' : jak === 'przetrwal' ? `${nk(L.kto)} przetrwał list gończy i zgarnął premię` : jak === 'nikt'
      ? `${nk(L.kto)} nie żyje, nagrody nikt nie odebrał` : 'list gończy odwołano';
    kronAdd(W, O, 'nagroda', kto, M.e.lg || null, q.x, q.y, { jak, koniec, nag: L.nag, koniecr: lgKoniecR(jak, L.nag) }); } }
  if (W.flaszki && W.flaszki.got) for (const [i, pid] of Object.entries(W.flaszki.got)) { if (M.fl.has(i)) continue; M.fl.add(i); if (base) continue;
    const q = typeof flaszSloty === 'function' ? flaszSloty()[+i] : null, n = [...M.fl].filter((j) => W.flaszki.got[j] === pid).length;
    kronAdd(W, O, 'flaszka', pid, null, q ? q.x : 0, q ? q.y : 0, { ile: n, z: typeof flaszIle === 'function' ? flaszIle() : 0 }); } }
