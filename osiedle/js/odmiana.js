// @furki rank=165 core
// @furki export=ODM,ODMRZ,odmLiczba,odmLiczby,odmFraza,odmMiejsca,odmNazwy,odmTekst,odmBiernik
// furki — v274a (D1740, D1741; the newcomer's probe D1714: „rusza spod kantor”, „paczkę na dzielnica Stocznia”, „5 żetony”; OWN, to veto):
// Polish words that follow a number or a preposition. Pure, nothing here runs in the step, nothing draws a random number.
// (1) odmLiczba — the one plural helper, its forms for 1, 2–4 and 5+ (1 żeton, 2–4 żetony, 5 żetonów, 12–14 żetonów, 22–24 żetony; a fraction: the 2–4 form,
// „2,5 sekundy”); odmLiczby(s) puts it on „N noun” in a drawn line for the nouns of ODMLICZ (after a preposition that governs the genitive —
// „od 2 sekund” — it keeps the words, they are right).
// (2) a board's place names (its streets, districts, shop signs — read from its data: odmNazwy) in the case the word before them governs:
// odmFraza(name, case) declines the head noun from ODMRZ (data rows: genitive, accusative, locative, instrumental — only those used) and the
// adjectives agreeing with it by their endings (ulica Hotelowa Zachodnia → ulicy Hotelowej Zachodniej); a noun after the head („dzielnica
// Stocznia”, „ulica Zakole”, „ulica Bloków”) stays. odmMiejsca(s) finds the names in a line and the case from the word before (ODMPRZ; „na”,
// „w”, „pod”, „za” after a verb of motion: the accusative — „Zawieź na ulicę Królewską” —, else „na ulicy”, „pod mostem”). Only the DRAWN text
// (view_napisy.js napis, view_msgs.js): the core's lines, events and traces keep what the templates wrote.
const ODM = { on: true };   // false: every line as written (v273)
function odmLiczba(n, f1, f2, f5) {   // pure: the noun's form after the number n
  const x = Math.abs(+n); if (!Number.isInteger(x)) return f2; if (x === 1) return f1; const j = x % 10, d = x % 100; return j >= 2 && j <= 4 && (d < 12 || d > 14) ? f2 : f5; }
const ODMLICZ = [['żeton', 'żetony', 'żetonów'], ['worek', 'worki', 'worków'], ['sekunda', 'sekundy', 'sekund', 'sekundę'], ['minuta', 'minuty', 'minut', 'minutę'],
  ['trup', 'trupy', 'trupów'], ['ofiara', 'ofiary', 'ofiar', 'ofiarę'], ['osoba', 'osoby', 'osób', 'osobę'], ['gwiazdka', 'gwiazdki', 'gwiazdek', 'gwiazdkę'],
  ['raz', 'razy', 'razy'], ['auto', 'auta', 'aut'], ['karta', 'karty', 'kart', 'kartę'], ['paczka', 'paczki', 'paczek', 'paczkę'], ['skrzynka', 'skrzynki', 'skrzynek', 'skrzynkę'],
  ['flaszka', 'flaszki', 'flaszek', 'flaszkę'], ['godzina', 'godziny', 'godzin', 'godzinę'], ['kratka', 'kratki', 'kratek', 'kratkę'], ['zombie', 'zombie', 'zombie'],
  ['okno', 'okna', 'okien'], ['rakieta', 'rakiety', 'rakiet', 'rakietę'], ['krowa', 'krowy', 'krów', 'krowę'], ['frag', 'fragi', 'fragów'], ['ładunek', 'ładunki', 'ładunków'],
  ['krok', 'kroki', 'kroków'], ['część', 'części', 'części'], ['zatrzymanego', 'zatrzymanych', 'zatrzymanych']];   // (v277a, D2170: the nouns the sweep found after a number)
const ODMLGEN = ['od', 'do', 'z', 'ze', 'ponad', 'około', 'koło', 'bez', 'dla', 'spośród', 'u', 'zamiast', 'sprzed'];   // (the genitive after them: „od 2 sekund” is right)
const ODMLACC = ['w', 'we', 'na', 'przez', 'za', 'po', 'co'];   // (the accusative: „w 1 sekundę”, „na 1 minutę”)
const ODMLRE = new RegExp(`(^|[^\\p{L}\\d.,])(\\d+(?:[.,]\\d+)?)(\\s+)(${[...new Set(ODMLICZ.flat())].sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}])`, 'gu');
function odmLiczby(s) {   // pure: „5 żetony” → „5 żetonów”, „1 razy” → „1 raz”, „2 sekund” → „2 sekundy” (the nouns of ODMLICZ)
  if (!ODM.on || s == null) return s;
  return String(s).replace(ODMLRE, (m, pre, num, sp, w, at, all) => { const R = ODMLICZ.find((L) => L.includes(w)), n = +num.replace(',', '.');
    const prev = ((/([\p{L}]+)\s*$/u.exec(all.slice(0, at) + pre) || [])[1] || '').toLowerCase(); if (ODMLGEN.includes(prev)) return m;
    const f = n === 1 && R[3] && ODMLACC.includes(prev) ? R[3] : odmLiczba(n, R[0], R[1], R[2]); return pre + num + sp + f; })
    .replace(ODMCZRE, (m, head, w, sp, v) => { const n = +head.replace(/\s+\p{L}+$/u, '').replace(',', '.'), V = ODMCZAS.find((P) => P.includes(v));
      return head + sp + (Number.isInteger(n) && n !== 1 && odmLiczba(n, 0, 1, 0) ? V[1] : V[0]); }); }   // (D2171: the verb after the counted noun)
// v277a (D2171; the grammar sweep 30.12: „lawina szkła: 3 okien wylatuje”, „3 aut stoi”): a present verb right after „N noun” agrees with the number —
// the singular after 1 and 5+ („5 okien wylatuje”), the plural after 2–4 („3 okna wylatują”). Only these verbs (data rows): no guess
const ODMCZAS = [['wylatuje', 'wylatują'], ['stoi', 'stoją'], ['czeka', 'czekają'], ['płonie', 'płoną']];
const ODMCZRE = new RegExp(`(\\d+(?:[.,]\\d+)?\\s+(${[...new Set(ODMLICZ.flat())].sort((a, b) => b.length - a.length).join('|')}))(\\s+)(${ODMCZAS.flat().join('|')})(?![\\p{L}])`, 'gu');
// ---- (2) places. A head noun's row: gender (f m n p — p: a plural of things), „+” when a noun after it stands as it is (an apposition: „dzielnica
// Stocznia”), then its genitive, accusative, locative, instrumental. A shop sign is the shop's noun („z KEBABU”, „sklepikarz z PIEKARNI”).
const ODMRZ = { ulica: 'f ulicy ulicę ulicy ulicą', dzielnica: 'f+ dzielnicy dzielnicę dzielnicy dzielnicą', aleja: 'f alei aleję alei aleją',
  'pętla': 'f pętli pętlę pętli pętlą', obwodnica: 'f obwodnicy obwodnicę obwodnicy obwodnicą', most: 'm mostu most moście mostem', rynek: 'm rynku rynek rynku rynkiem',
  planty: 'p Plant Planty Plantach Plantami', droga: 'f drogi drogę drodze drogą', brama: 'f bramy bramę bramie bramą', estakada: 'f estakady estakadę estakadzie estakadą',
  szosa: 'f szosy szosę szosie szosą', 'nabrzeże': 'n nabrzeża nabrzeże nabrzeżu nabrzeżem', osiedle: 'n osiedla osiedle osiedlu osiedlem',
  centrum: 'n centrum centrum centrum centrum', przystanek: 'm+ przystanku przystanek przystanku przystankiem', stacja: 'f+ stacji stację stacji stacją',
  las: 'm lasu las lesie lasem', stocznia: 'f stoczni stocznię stoczni stocznią', ogrody: 'p ogrodów ogrody ogrodach ogrodami', 'starówka': 'f starówki starówkę starówce starówką',
  'śródmieście': 'n śródmieścia śródmieście śródmieściu śródmieściem', nadmorze: 'n nadmorza nadmorze nadmorzu nadmorzem', 'zakłady': 'p zakładów zakłady zakładach zakładami',
  blokowisko: 'n blokowiska blokowisko blokowisku blokowiskiem', port: 'm portu port porcie portem', 'łęgi': 'p łęgów łęgi łęgach łęgami', 'wieś': 'f wsi wieś wsi wsią',
  gospodarstwo: 'n gospodarstwa gospodarstwo gospodarstwie gospodarstwem', plac: 'm placu plac placu placem', pole: 'n pola pole polu polem', pola: 'p pól pola polach polami',
  lotnisko: 'n lotniska lotnisko lotnisku lotniskiem', 'wybrzeże': 'n wybrzeża wybrzeże wybrzeżu wybrzeżem', 'łąki': 'p łąk łąki łąkach łąkami',
  kantor: 'm kantoru kantor kantorze kantorem', bank: 'm banku bank banku bankiem', kasyno: 'n kasyna kasyno kasynie kasynem', sklep: 'm sklepu sklep sklepie sklepem',
  kebab: 'm kebabu kebab kebabie kebabem', piekarnia: 'f piekarni piekarnię piekarni piekarnią', 'mięso': 'n mięsnego mięsny mięsnym mięsnym', bar: 'm baru bar barze barem',
  'smażalnia': 'f smażalni smażalnię smażalni smażalnią', pizza: 'f pizzerii pizzerię pizzerii pizzerią', apteka: 'f apteki aptekę aptece apteką',
  kwiaty: 'f kwiaciarni kwiaciarnię kwiaciarni kwiaciarnią', zoo: 'n zoologicznego zoologiczny zoologicznym zoologicznym', fryzjer: 'm fryzjera fryzjera fryzjerze fryzjerem',
  optyk: 'm optyka optyka optyku optykiem', rtv: 'n RTV RTV RTV RTV', lombard: 'm lombardu lombard lombardzie lombardem' };
const ODMK = { d: 1, b: 2, ms: 3, n: 4 };   // (a row's column of each case)
const odmUp = (w, like) => (like === like.toUpperCase() && like.length > 1 && like !== like.toLowerCase() ? w.toUpperCase() : /^\p{Lu}/u.test(like) ? w[0].toUpperCase() + w.slice(1) : w);
function odmPrzym(w, g, c) {   // pure: an adjective agreeing with a head of gender g, in case c — or null when w has no such ending
  if (!/^\p{L}{3,}$/u.test(w) || ODMRZ[w.toLowerCase()]) return null; const s = w.slice(0, -1), e = w.slice(-1).toLowerCase(), soft = /[kgi]$/i.test(s);
  if (g === 'f') return e !== 'a' ? null : c === 'b' || c === 'n' ? s + 'ą' : s + (/[kg]$/i.test(s) ? 'iej' : 'ej');
  if (g === 'm') return e !== 'y' && e !== 'i' ? null : c === 'b' ? w : e === 'i' ? s + (c === 'd' ? 'iego' : 'im') : s + (c === 'd' ? 'ego' : 'ym');
  if (g === 'n') return e !== 'e' ? null : c === 'b' ? w : c === 'd' ? s + 'ego' : s + (soft ? 'm' : 'ym');
  if (g === 'p') return e !== 'e' ? null : c === 'b' ? w : c === 'n' ? s + (soft ? 'mi' : 'ymi') : s + (soft ? 'ch' : 'ych');
  return null; }
function odmFraza(name, c) {   // pure: a place's name in case c (d b ms n; else as it is) — or null when its head noun has no row
  if (!ODMK[c]) return name; const m = /^([^,(]*?)(\s*[,(].*)?$/su.exec(name), T = m[1].split(' '), tail = m[2] || '';
  const h = T.findIndex((w) => ODMRZ[w.toLowerCase()]); if (h < 0) return null; const R = ODMRZ[T[h].toLowerCase()].split(' '), g = R[0][0], ap = R[0][1] === '+';
  const out = T.slice(); out[h] = odmUp(R[ODMK[c]], T[h]);
  for (let i = 0; i < h; i++) { const a = odmPrzym(T[i], g, c); if (a == null) return null; out[i] = a; }   // (before the head: its adjectives only — „ślepa ulica”, „Stary Port”)
  if (!ap) for (let i = h + 1; i < T.length; i++) { const a = odmPrzym(T[i], g, c); if (a == null) break; out[i] = a; }   // (after it: those agreeing, up to a word that does not)
  return out.join(' ') + tail; }
const ODMPRZ = { d: ['do', 'z', 'ze', 'od', 'spod', 'sprzed', 'zza', 'znad', 'koło', 'obok', 'u', 'dla', 'bez', 'wokół', 'dookoła', 'naprzeciw', 'wzdłuż', 'pobliżu',
  'okolicy', 'okolicach', 'niedaleko', 'spośród', 'zamiast', 'środka', 'końca'],
  ms: ['przy', 'o', 'po'], n: ['przed', 'nad', 'między', 'pomiędzy'],
  b: ['przez', 'kupił', 'kupiła', 'wykupił', 'wykupiła', 'przejął', 'zajął', 'sprzedał', 'stracił', 'odbił', 'zalała', 'zalał', 'zablokował', 'zablokowali', 'blokuje',
    'minął', 'mija', 'opuścił', 'opuszcza', 'odwiedź', 'objechał', 'zamknęli', 'zamknęła'] };
const ODMAMB = { na: 'ms', w: 'ms', we: 'ms', pod: 'n', za: 'n' };   // (a place after them: after a verb of motion the accusative, else this)
const ODMRUCH = /^(?:zawie|zawio|zawo|wie[zź]|wioz|jed|jad|pojed|pojecha|przyjed|przyjecha|przyjeżdż|wjed|wjecha|wjeżdż|dojed|dojecha|dojeżdż|zjed|zjecha|zjeżdż|wyjed|wyjecha|wyjeżdż|le[cć]|pęd|rusz|id[zą]|idź|pój|wr[aóo]c|wróć|dowie|dowo|dowió|przewie|przewo|przewió|zabierz|zabiera|wpad|ucie|kurs|kieru|zmierz|wysł|wyśl|ściąg|dostarcz|odstaw|podrzu|biegn|skręć|skręca|zawróć|gna|przenie|wjazd|dojazd|przejazd)/iu;
function odmPrzyp(before) {   // pure: the case the words before a place's name govern → d b ms n, or 'm' (as it is)
  const t = before.replace(/\s+$/, ''); const w = (/([\p{L}]+)$/u.exec(t) || [])[1]; if (!w) return 'm';
  const k = w.toLowerCase(); for (const [c, L] of Object.entries(ODMPRZ)) if (L.includes(k)) return c;
  if (!ODMAMB[k]) return 'm'; const back = t.slice(0, t.length - w.length).split(/[.,!?;:—–()]/).pop().trim().split(/\s+/).slice(-4);   // (up to 4 words back, this clause)
  return back.some((x) => ODMRUCH.test(x)) || /→\s*$/.test(t.slice(0, t.length - w.length)) ? 'b' : ODMAMB[k]; }
let ODMNAZWY = null;
function odmNazwy() {   // the board's place names: its streets, its districts (bare and „dzielnica …”), the shops' signs, the fallback words — read off its data
  const C = typeof CITY !== 'undefined' ? CITY || null : null, runs = typeof CITYRUNS !== 'undefined' && CITYRUNS ? CITYRUNS : [], key = `${C ? C.id : ''}:${runs.length}`;
  if (ODMNAZWY && ODMNAZWY.key === key) return ODMNAZWY.L;
  const A = C && C.areas ? C.areas.map((Q) => Q.name).filter(Boolean) : [], S = Object.keys(typeof SKLEPTOWAR !== 'undefined' ? SKLEPTOWAR : {});
  const L = [...new Set(['osiedle', 'centrum miasta', 'centrum', ...runs.filter((R) => R.o && R.o.name).map((R) => R.o.name), ...A, ...A.map((a) => 'dzielnica ' + a),
    ...S, 'BANK', 'KANTOR', 'KASYNO', 'kantor', 'bank', 'kasyno'])].filter((n) => odmFraza(n, 'd') != null);
  ODMNAZWY = { key, L }; return L; }
const odmEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ODMRE = new Map();
function odmMiejsca(s, names) {   // pure given names (default: the board's): every place's name in the case the word before it governs
  if (!ODM.on || s == null) return s; const N = names || odmNazwy(); if (!N.length) return String(s);
  const key = N.join('\u0001'); let re = ODMRE.get(key);
  if (!re) { if (ODMRE.size > 8) ODMRE.clear(); re = new RegExp(`(?<=^|[\\s(„"])(${N.slice().sort((a, b) => b.length - a.length).map(odmEsc).join('|')})(?![\\p{L}\\d])`, 'gu'); ODMRE.set(key, re); }
  return String(s).replace(re, (m, nm, at, all) => { const c = odmPrzyp(all.slice(0, at)); if (c === 'm') return m; const f = odmFraza(nm, c); return f == null ? m : f; }); }
// v276g (D2151; the newcomer's audit 30.12 item 9: „sanitariusze zebrali wszystkie 2 części”, „autobus wpadło do rzeki”, „C wpadło do rzeki”): the core's
// lines keep their words (the traces); the DRAWN line agrees — „obie części”, the verb by the vehicle's gender, a class letter (A–D) is „auto”.
// ODMZGODA.on false: as v275
const ODMZGODA = { on: true };
function odmWpadl(w) {   // pure: „<vehicle> wpadło do rzeki” with the verb agreeing (a class letter: „auto”)
  if (/^\p{Lu}$/u.test(w)) return 'auto wpadło do rzeki'; const L = w.toLowerCase();
  const v = /(a|ść|łódź)$/u.test(L) ? 'wpadła' : /(o|e|um)$/u.test(L) ? 'wpadło' : 'wpadł'; return `${w} ${v} do rzeki`; }
function odmZgoda(s) {   // pure: the agreements above in a drawn line
  if (!ODMZGODA.on || s == null) return s; return String(s).replace(/(^|[^\p{L}])wszystkie 2 części(?![\p{L}])/gu, '$1obie części')
    .replace(/(^|[^\p{L}])wszystkie 1 części(?![\p{L}])/gu, '$1jedyną część')
    .replace(/(^|[^\p{L}])(\p{L}+) wpadło do rzeki/gu, (m, pre, w) => pre + odmWpadl(w))
    .replace(/(^|[^\p{L}])(został|zostały|zostało)\s+(\d+)(?=\s*(?:[,.!?;:)—–]|$))/gu, (m, pre, v, k) => `${pre}${odmLiczba(+k, 'został', 'zostały', 'zostało')} ${k}`)
    .replace(/(^|[^\p{L}])(pół \p{L}+) (\p{L}+?)([nt])a(?![\p{L}])/gu, '$1$2 $3$4e')
    .replace(ODMBRE, (m, pre, p, w, at, all) => (odmPrzyp(all.slice(0, at) + pre + p) === 'b' ? `${pre}${p} ${ODMBIER[w]}` : m)); }
// v277a (D2172; the grammar sweep 30.12: „granat leci — zostały 1”, „pół trupa urwana”, „wracasz na punkcie odrodzenia”): „został/zostały/zostało N” with
// no noun after agrees with N (1 został, 2–4 zostały, 5+ zostało); „pół X” is neuter („pół trupa urwane”); after a verb of motion „na/w” + a
// common noun's locative from ODMBIER → its accusative („wracasz na punkt odrodzenia”; „stoisz na punkcie” stays). Data rows, ODMZGODA.on false: as v276
const ODMBIER = { punkcie: 'punkt' };
const ODMBRE = new RegExp(`(^|[^\\p{L}])(na|w) (${Object.keys(ODMBIER).join('|')})(?![\\p{L}])`, 'gu');
const odmTekst = (s, names) => odmMiejsca(odmLiczby(odmZgoda(s)), names);   // pure: a drawn line's numbers' nouns and places' names
// ---- (3) v275n (D1985; the tutorial's last step read „Znajdź gracza Kierowca!”): a player's nickname as the object of „znajdź” — the accusative
// of one Polish-looking word by its ending only where it is sure: -a → -ę (Kierowca → Kierowcę, Kuba → Kubę, Ola → Olę), -ek → -ka (Zenek → Zenka),
// a hard consonant → +a (Kot → Kota, Bartosz → Bartosza); anything else (an -e before the last consonant, a digit, two words, -o -e -i -y -u,
// capitals only) → null — the caller says it as a label („Znajdź: Bobo!”). Pure.
function odmBiernik(n) {
  const s = String(n == null ? '' : n).trim(); if (!ODM.on || !/^\p{Lu}?[\p{Ll}]+$/u.test(s) || s.length < 2 || (s === s.toUpperCase() && s.length > 1 && s !== s.toLowerCase())) return null;
  if (/a$/u.test(s)) return s.slice(0, -1) + 'ę'; if (/[^aeiouyąęó]ek$/u.test(s)) return s.slice(0, -2) + 'ka'; if (/e[^aeiouyąęó]$/u.test(s)) return null;   // (a fleeting
  // e — Maciek → Maćka, Paweł → Pawła, Kowalec → Kowalca: not by rule)
  return /[bcćdfghjklłmnńprsśtwzźż]$/u.test(s) ? s + 'a' : null; }
