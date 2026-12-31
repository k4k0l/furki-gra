// @furki rank=1099 core
// @furki export=kronZpamiec,ZPAMIEC
// furki — the chronicle (M9, kronika.js) of zpamiec's rows (D1395–D1397; OWN): the shopkeeper (P9, sklepikarz.js), the district's revenge (P9,
// gang.js), the uncle's job by phone (P8, telefon.js) as events WITH THEIR CAUSE, told by the radio in a chain, texted by the uncle („wujek
// komentuje Twoje wyczyny”), counted for badges. OBSERVER ONLY, as kronika.js: kronLook calls kronZpamiec between steps; its memory beside the
// world (O.zp). Rows (KRONZ appended — a packed chain's numbers stay):
//   sklep       — a robbery at a shop's door or a car into its window (W.sklepy.log 'napad' / 'witryna'; cause: his chase);
//   sklepikarz  — the shopkeeper knew him at the door and called the police (cause: his robbery or window of that shop);
//   gang        — a district's boys come for him (W.gang.log 'rewanz'; cause: his newest killing of one of theirs);
//   rewanz      — its end (cause: the gang's coming): paid back, beaten, busted, given up;
//   zlecenie, zlecenie_zle — the uncle's parcel delivered or lost (W.jobs: an order of row 'wujek' ended).
const ZPAMIEC = { czyn: { napad: ['napad z bronią', 'ktoś z bronią w ręku obrobił sklep'], witryna: ['auto w witrynie', 'ktoś wjechał autem w witrynę sklepu'] },
  koniec: { wyrownane: 'chłopaki z dzielnicy {d} wyrównali rachunki', pokonani: '{kto} rozjechał całą ekipę z dzielnicy {d}', zatrzymany: 'policja zgarnęła go przed chłopakami z dzielnicy {d}',
    odpuscili: 'chłopaki z dzielnicy {d} odpuścili', wyszedl: 'sprawca uciekł z gry przed chłopakami z dzielnicy {d}' },
  why: { karton: 'wypadła po drodze', czas: 'za późno', wrak: 'auto rozbite', nikt: 'nikt nie odebrał', gracz: 'kurier zniknął', 'wysiadł': 'kurier wysiadł', rezygnacja: 'kurier zrezygnował' } };
Object.assign(ZDARZ, {
  sklep: { co: '{czyn}: {sklep}', radio: '{czynr} {sklep}', z: 'sklepikarz.js: napad z bronią w drzwiach albo auto gracza w witrynie', przyczyna: ['poscig'],
    przyklad: { czyn: 'napad z bronią', czynr: 'ktoś z bronią w ręku obrobił sklep', sklep: 'KEBAB', jak: 'napad' } },
  sklepikarz: { co: 'sklepikarz z {sklep} poznał sprawcę i dzwoni na policję', radio: 'sklepikarz z {sklep} rozpoznał sprawcę i wezwał policję',
    z: 'sklepikarz.js: zapamiętany gracz w drzwiach tego sklepu', przyczyna: ['sklep'], przyklad: { sklep: 'KEBAB' } },
  gang: { co: 'chłopaki z dzielnicy {d} przyjechali się rozliczyć', radio: 'chłopaki z dzielnicy {d} przyjechali wyrównać rachunki',
    z: 'gang.js: zabici dresiarze dzielnicy, potem rewanż (op gang.rewanz)', przyczyna: ['zabity', 'rzez'], przyklad: { d: 'Blokowisko' } },
  rewanz: { co: '{koniec}', radio: '{koniecr}', z: 'gang.js: koniec rewanżu — wyrównane, pokonani, zatrzymany, odpuścili', przyczyna: ['gang'],
    przyklad: { koniec: 'chłopaki z dzielnicy Blokowisko wyrównali rachunki', koniecr: 'chłopaki z dzielnicy Blokowisko wyrównali rachunki', jak: 'wyrownane',
      d: 'Blokowisko' } },
  zlecenie: { co: 'paczka od wujka dowieziona ({zl} zł)', radio: 'ktoś dowiózł tajemniczą paczkę od wujka', z: 'jobs.js: zlecenie wiersza wujek zakończone dowozem',
    przyczyna: [], przyklad: { zl: 120 } },
  zlecenie_zle: { co: 'paczka od wujka przepadła ({why})', radio: 'tajemnicza paczka od wujka przepadła', z: 'jobs.js: zlecenie wiersza wujek nieudane',
    przyczyna: ['stluczka', 'wybuch', 'poscig'], przyklad: { why: 'wypadła po drodze' } } });
for (const k of ['sklep', 'sklepikarz', 'gang', 'rewanz', 'zlecenie', 'zlecenie_zle']) if (!KRONZ.includes(k)) KRONZ.push(k);   // (append only: ≤ 32 — kronika.js packs 5 bits)
// v273c (D1640): the packed chain's values of these rows (kronika.js KRONKOD) — the shop by its sign (SKLEPTOWAR's order), the robbery or the
// window, the district by its place on the board (CITY.areas), how the revenge ended; the radio's end of a revenge says „sprawca” for his name
// (the sentence's tail names him), the page's line keeps it (koniec)
const zpSklepy = () => Object.keys(typeof SKLEPTOWAR !== 'undefined' ? SKLEPTOWAR : {}), zpDz = () => (MAPCAP.city && CITY.areas ? CITY.areas.map((A) => A.name) : []);
const zpJak = Object.keys(ZPAMIEC.koniec), zpI = (L, x) => Math.max(0, L.indexOf(x)), zpOf = (L, k, x) => L[k] || x;
const zpKoniecR = (jak, d) => kronFill(ZPAMIEC.koniec[jak] || ZPAMIEC.koniec.odpuscili, { d, kto: 'sprawca' });
Object.assign(KRONKOD, {
  sklep: { kod: (v) => (v.jak === 'witryna' ? 1 : 0) + 2 * zpI(zpSklepy(), v.sklep),
    dekod: (k) => { const C = ZPAMIEC.czyn[k & 1 ? 'witryna' : 'napad']; return { czyn: C[0], czynr: C[1], sklep: zpOf(zpSklepy(), k >> 1, 'SKLEP'), jak: k & 1 ? 'witryna' : 'napad' }; } },
  sklepikarz: { kod: (v) => zpI(zpSklepy(), v.sklep), dekod: (k) => ({ sklep: zpOf(zpSklepy(), k, 'SKLEP') }) },
  gang: { kod: (v) => zpI(zpDz(), v.d), dekod: (k) => ({ d: zpOf(zpDz(), k, 'obok') }) },
  rewanz: { kod: (v) => zpI(zpJak, v.jak) + 8 * zpI(zpDz(), v.d),
    dekod: (k) => { const jak = zpJak[k & 7] || 'odpuscili', d = zpOf(zpDz(), k >> 3, 'obok'); return { jak, d, koniecr: zpKoniecR(jak, d) }; } } });
Object.assign(ODZNAKA, {
  postrach_sklepikow: { licz: { z: 'sklep', jak: 'napad' }, prog: 3, napis: 'Postrach osiedlowych sklepików', opis: 'trzy napady w jednej sesji — kasy fiskalne drżą' },
  zakaz_wstepu: { licz: { z: 'sklepikarz' }, prog: 2, napis: 'Zakaz wstępu', opis: 'dwa razy poznany w drzwiach — twoje zdjęcie wisi przy ladzie' },
  wrog_dzielnicy: { licz: { z: 'rewanz', jak: 'pokonani' }, prog: 1, napis: 'Wróg dzielnicy', opis: 'przyjechali się rozliczyć, a wrócili na lawecie' },
  kurier_wujka: { licz: { z: 'zlecenie' }, prog: 3, napis: 'Kurier wujka Zdziśka', opis: 'trzy paczki dowiezione, nikt nie pytał, co w nich było' } });
Object.assign(GLOS.sms, {
  sklep: { pri: 6, linie: ['{nick}, sklepikarz z naszej ulicy już opowiada wszystkim, jaki z ciebie bandyta. Ja nic nie wiem.',
    'Cała dzielnica gada o sklepie, {nick}. Do tego to ja cię nie namawiałem. Chyba.', '{nick}, w tym sklepie matka kupuje chleb. Teraz będzie jeździć do Biedry.'], przyklad: {} },
  sklepikarz: { pri: 5, linie: ['Poznali cię w sklepie, {nick}? Mówiłem: czapka, okulary, wąsy. Nikt mnie nie słucha.',
    '{nick}, sklepikarz dzwonił na policję. I do matki. Nie wiem, co gorsze.'], przyklad: {} },
  gang: { pri: 8, linie: ['{nick}, chłopaki z dzielnicy o ciebie pytali. Mieli kije i dużo wolnego czasu. Uciekaj.',
    'Uważaj, {nick}. Za tych dresiarzy z bloku ktoś chce się z tobą rozliczyć. Ja cię nie znam.'], przyklad: {} },
  rewanz: { pri: 6, linie: ['{nick}, chłopaki z dzielnicy wrócili do domu. Nie wszyscy w jednym kawałku.', 'Rozliczone, {nick}. Teraz omijaj ich blok szerokim łukiem.'],
    przyklad: {} },
  zlecenie: { pri: 4, linie: ['Paczka doszła, {nick}. Kuzyn zadowolony. Nie pytaj, co w niej było, to nie twój interes.',
    'Dobra robota, {nick}. To już {n} paczek dziś. Jeszcze trochę i zrobię cię wspólnikiem.'], przyklad: { n: 2 } },
  zlecenie_zle: { pri: 5, linie: ['{nick}, gdzie jest paczka? Kuzyn czeka, a ja muszę mu coś powiedzieć. Coś innego niż prawdę.',
    'Paczka przepadła, {nick}. Wujek ma przez ciebie problem. A jak wujek ma problem, to ty masz dwa.'], przyklad: {} } });
{ const e1 = OPS['mg.sms'] && OPS['mg.sms'].args.z[1], e2 = OPS['kron.odznaka'] && OPS['kron.odznaka'].args.b[1];   // (their enums: the keys appended)
  for (const k of Object.keys(GLOS.sms)) if (e1 && !e1.includes(k)) e1.push(k); for (const k of Object.keys(ODZNAKA)) if (e2 && !e2.includes(k)) e2.push(k); }
function kronZpamiec(W, O, base) {   // kronLook: the shops', the gangs' and the uncle's jobs' new entries since the last look (base: only remembered, none told)
  const M = O.zp || (O.zp = { sk: 0, gg: new Set(), tel: new Set(), e: {} }), c = W.cycle;
  for (const o of W.sklepy && !W.sklepy.guest ? W.sklepy.log : []) { if (o.n <= M.sk) continue; M.sk = o.n; if (base || o.k === 'kupil') continue;
    if (o.k === 'poznal') { const par = M.e[`sk${o.i}:${o.kto}`] || null; kronAdd(W, O, 'sklepikarz', o.kto, par, o.x, o.y, { sklep: o.sklep }); continue; }
    const C = ZPAMIEC.czyn[o.k]; if (!C) continue; M.e[`sk${o.i}:${o.kto}`] = kronAdd(W, O, 'sklep', o.kto, kronChase(O, o.kto), o.x, o.y, { czyn: C[0], czynr: C[1], sklep: o.sklep, jak: o.k }); }
  for (const o of W.gang && !W.gang.guest ? W.gang.log : []) { const k = `${o.k}:${o.d}:${o.kto}:${o.c}`; if (M.gg.has(k)) continue; M.gg.add(k); if (base) continue;
    if (o.k === 'rewanz') { const par = kronOst(O, (q) => q.kto === o.kto && (q.z === 'zabity' || q.z === 'rzez') && c - q.c <= 600 * KRONIKA.cps);
      M.e['gg' + o.kto] = kronAdd(W, O, 'gang', o.kto, par, o.x, o.y, { d: o.d }); }
    else if (o.k === 'koniec') { const t = ZPAMIEC.koniec[o.jak] || ZPAMIEC.koniec.odpuscili, P = playerById(W, o.kto), q = P ? posOf(W, P) : { x: 0, y: 0 };
      kronAdd(W, O, 'rewanz', o.kto, M.e['gg' + o.kto] || null, q.x, q.y, { jak: o.jak, d: o.d, koniec: kronFill(t, { d: o.d, kto: kronNick(W, o.kto, 'strona') || 'ktoś' }),
        koniecr: zpKoniecR(ZPAMIEC.koniec[o.jak] ? o.jak : 'odpuscili', o.d) }); } }
  for (const o of W.jobs && !W.jobs.guest ? W.jobs.list : []) { if (!o.tel || (o.st !== 'done' && o.st !== 'failed') || M.tel.has(o.id)) continue; M.tel.add(o.id);
    if (base || typeof o.by !== 'number') continue; const P = playerById(W, o.by), q = P ? posOf(W, P) : o.to;
    if (o.st === 'done') kronAdd(W, O, 'zlecenie', o.by, null, q.x, q.y, { zl: o.pay });
    else kronAdd(W, O, 'zlecenie_zle', o.by, kronOst(O, (e) => e.kto === o.by && ['stluczka', 'wybuch', 'poscig'].includes(e.z) && c - e.c <= 30 * KRONIKA.cps), q.x, q.y,
      { why: ZPAMIEC.why[o.why] || 'przepadła' }); } }
