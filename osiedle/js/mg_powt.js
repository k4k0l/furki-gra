// @furki rank=1106 core
// @furki export=POWT,powtPick,powtSaid,powtSms,powtFakt,powtGlos,powtGlosSaid
// @furki switch=POWT url=powt default=on z=Z313 d=D1840 v=v274k — POWT=0: the uncle's texts of the chronicle and his lines on facts picked with repeats,
// @furki switch=POWT — as v274i (a hash of the event, the initiative's stream; the lines added here stay, only the memory is gone)
// furki — v274k (D1840–D1843, OWN — to Michał's veto; v274i's audit D1823: at the fastest pace „fakt_poscig” said 18 of its 21 lines again within
// 10 min, the chase's SMS 11 of 14, a killed walker's 9 of 14, the two-line texts 12 of 14). The same memory as mg_reakcje.js reakPick: a line of
// a kind is not said again within POWT.okno s of the game, else the one said longest ago. Deterministic: the free lines picked by the caller's own
// number (kronika.js: the event's hash; mg_tempo.js: the initiative's stream, drawn as before — so nothing after it moves), never Math.random.
// The memory sits beside the world (A.powt, the automat's — mgAutoOf: the host's alone; a guest gets the index on the tape, so the same text).
// Keys: 'sms:<topic>:<player>' (an SMS is on one phone only — kronika.js kronAuto, view_kronika.js) and 'fakt:<type>' (the line in everyone's chat).
// Below: the lines the often-fired kinds lacked (rep20 v274i: each kind at least 7 — 7 SMS of a topic fit in 10 min at its 90 s; the facts and the
// chase, the killed walker 10), appended — a tape's index keeps its old line only while i < the old count (D1841: the v274 traces re-pinned).
const POWT = { on: CITYSW('powt', typeof FURKI_POWT !== 'undefined' ? FURKI_POWT : true), cps: 23, okno: 600 };
const powtMem = (A) => A.powt || (A.powt = {});
function powtPick(A, key, n, h, c) {   // the index of key's n lines to say at cycle c: none said within POWT.okno s (the free ones by h), else the longest ago
  if (!POWT.on || !A || !(n > 0)) return (h >>> 0) % 64; const U = powtMem(A)[key] || {}, at = (j) => U[j] ?? -1e12, all = Array.from({ length: n }, (_, j) => j);
  const free = all.filter((j) => c - at(j) >= POWT.okno * POWT.cps); return free.length ? free[(h >>> 0) % free.length] : all.sort((a, b) => at(a) - at(b))[0]; }
function powtSaid(A, key, j, c) { if (POWT.on && A) (powtMem(A)[key] || (powtMem(A)[key] = {}))[j] = c; }   // (only once the host took the op)
const powtSmsN = (k) => (GLOS.sms[k] ? GLOS.sms[k].linie.length : 0);
function powtSms(A, k, dla, h, c, play) {   // kronika.js kronAuto: the topic's SMS to one player, its line picked and remembered → play's answer
  const key = `sms:${k}:${dla}`, i = powtPick(A, key, powtSmsN(k), h, c), m = play(i); if (m && m.seq) powtSaid(A, key, i, c); return m; }
const powtFaktN = (ft) => { const P = typeof mgP === 'function' ? mgP() : PERSONY[MG.persona], L = P && P.linie['fakt_' + ft]; return L ? L.length : 0; };
function powtFakt(A, ft, h, c, play) {   // mg_tempo.js tempoDecide: the persona's line on a fact, picked and remembered → play's answer
  const key = 'fakt:' + ft, i = powtPick(A, key, powtFaktN(ft), h, c), r = play(i); if (r) powtSaid(A, key, i, c); return r; }
// v275n (D1983; D1843's leftover: „the model's lines on a fact — the memory does not count them”): the host's model speaks of a fact in its own
// words (mg_model.js mgmDrain: 'mg.glos', its words' hash h) — remembered by the fact's kind; the same words again within POWT.okno s are not said,
// the persona's line on that fact goes instead (powtFakt — the same memory as the automat's: no line of a kind twice), or nothing when the fact is gone
function powtGlos(W, A, c, play) {   // mg_model.js mgmDrain, before it plays a command c = { op, a } → true: a repeat, handled here (not played)
  if (!POWT.on || !A || !c || c.op !== 'mg.glos' || !c.a || c.a.ft === 'brak') return false;
  const t = (powtMem(A)['glos:' + c.a.ft] || {})[c.a.h]; if (t == null || W.cycle - t >= POWT.okno * POWT.cps) return false;
  const f = (typeof faktyLook === 'function' ? faktyLook(W) : []).find((x) => x.ft === c.a.ft && x.a === c.a.fa && x.b === c.a.fb);
  if (f && powtFaktN(f.ft)) powtFakt(A, f.ft, c.a.h, W.cycle, (i) => { const m = play('mg.fakt', { ft: f.ft, fa: f.a, fb: f.b, n: tempoN(f), i }, 'auto'); return m && m.seq ? m : null; });
  return true; }
function powtGlosSaid(W, A, c) { if (POWT.on && A && c && c.op === 'mg.glos' && c.a && c.a.ft !== 'brak') powtSaid(A, 'glos:' + c.a.ft, c.a.h, W.cycle); }   // (played)
if (typeof GLOS === 'object') { const add = (k, L) => { if (GLOS.sms[k]) GLOS.sms[k].linie.push(...L); };   // the uncle's texts ({nick} to him; {n} the day's count)
  add('zabity', ['{nick}, sąsiadka już wiesza kir na klatce. Ja tylko pytam, czy był ubezpieczony.',
    'Kolejny pod kołami, {nick}. Proboszcz mówi, że przez ciebie ma więcej roboty niż w Zaduszki.',
    '{nick}, ten człowiek szedł po bułki. Bułki dojdą bez niego.', 'Policzyłem z balkonu: {n} na dziś, {nick}. Wujek w twoim wieku przejechał najwyżej psa sołtysa.',
    'Grabarz z cmentarza dziękuje, {nick}. Pyta, czy jutro też jeździsz po chodniku.',
    '{nick}, umyj opony, zanim matka zobaczy. Krew z bieżnika schodzi gorzej niż z dywanu.']);
  add('zabity_senior', ['{nick}, dziadek przeżył wojnę, komunę i trzy reformy emerytalne. Ciebie nie przeżył.',
    'Emeryt pod kołami, {nick}. Kolejka do przychodni właśnie się skróciła. Licznik: {n}.', 'Laska i beret zostały na pasach, {nick}. Reszta pojechała z tobą na zderzaku.']);
  add('wybuch', ['{nick}, w całym bloku wyleciały szyby. Szklarz z Portowej stawia ci flaszkę.', 'Bum, aż mi sztuczna szczęka wypadła, {nick}. Szukam jej pod wersalką.',
    '{nick}, ogień widać z Helu. Strażacy grają w karty, kto ma jechać.', 'Auto w powietrzu, {nick}. Kawałek zderzaka spadł Kowalskiej do pomidorów.']);
  add('stluczka', ['{nick}, to nie autodrom w wesołym miasteczku. Chociaż efekt podobny.', 'Lakiernik dzwonił, {nick}. Pyta, czy możesz rozbijać tylko srebrne, bo czerwonego mu brakło.',
    'Znowu blacha, {nick}? Ubezpieczyciel zna już twoje numery na pamięć.', '{nick}, wujek też tak parkował. Dlatego wujek ma teraz rower.']);
  add('poscig', ['{nick}, radiowozy idą za tobą jak kaczki za matką. Nie stawaj, bo zadziobią.', 'Gliny na ogonie, {nick}. Wjedź w bazar, oni nie lubią brudnych butów.',
    '{nick}, słyszę ich na skanerze. Mówią o tobie brzydko, prawie jak matka.', 'Pościg, {nick}! Skręcaj w bramy, radiowóz się nie zmieści. Chyba że to polonez.',
    'Za tobą jedzie pół komendy, {nick}. Druga połowa kończy kebaba i zaraz dołączy.', 'Nie prowadź ich pod nasz blok, {nick}. Sąsiad z trzeciego pędzi bimber w łazience.',
    'Uciekaj, {nick}! Jak cię złapią, matka powie, że to po ojcu.']);
  add('ucieczka', ['Zgubili cię, {nick}. Komendant znowu powie w telewizji, że sprawa jest rozwojowa.', '{nick}, gliny stoją na skrzyżowaniu i drapią się po głowie. Wujek płacze ze śmiechu.',
    'Uciekłeś, {nick}. Teraz zmień kurtkę i udawaj emeryta na spacerze.', 'Ani śladu po tobie, {nick}. Jak po alimentach od twojego ojca.',
    '{nick}, radiowozy wracają do bazy. Pączki stygną, a ty żyjesz. Wszyscy wygrali.']);
  add('zatrzymany', ['{nick}, w dołku nie bierz pryczy przy kiblu. Wujek tak spał tydzień w osiemdziesiątym trzecim.', 'Zawinęli cię, {nick}. Matka już piecze ciasto z pilnikiem w środku.',
    '{nick}, na przesłuchaniu mów, że byłeś u cioci na imieninach. Ciocia potwierdzi, ona wszystko potwierdzi.',
    'Kajdanki, {nick}? Wujek miał takie na kawalerskim. Też nie było do śmiechu.', 'Siedzisz, {nick}. Adwokat z reklamy nie odbiera, ale kuzyn zna strażnika.']);
  add('korek', ['{nick}, przez ciebie autobus spóźnia się bardziej niż zwykle. Rekord dzielnicy.', 'Most stoi, {nick}. Kierowcy wysiedli i grają w karty na masce.',
    '{nick}, ludzie w korku piszą już testamenty. Jeden pyta, czy coś ci zapisać.', 'Korek aż do portu, {nick}. Pizza do wujka przyjedzie zimna. Wybaczę, ale nie dziś.',
    'Drogowcy przyjechali, popatrzyli i pojechali na obiad, {nick}. Dobra robota.']);
  add('festyn', ['{nick}, panna młoda płacze, a teściowa się cieszy. Pierwsze zgodne wesele od lat.', 'Festyn rozgoniony, {nick}. Kiełbaski zostały na grillu, wujek już po nie idzie.',
    '{nick}, DJ Zbychu stracił przez ciebie aparaturę i resztki słuchu.', 'Impreza skończona, {nick}. Ksiądz mówi, że to kara boska. Ja mówię, że to ty.',
    '{nick}, z orszaku zostały balony i jedna ciocia w rowie. Ciocia cała, tylko wściekła.']);
  add('rzez', ['{nick}, zakład pogrzebowy zamówił drugi karawan. Na raty, z myślą o tobie.', 'Ulica jak rzeźnia u Zdziśka w piątek, {nick}. Tylko kiełbasy z tego nie będzie.',
    '{nick}, w kostnicy brakuje szuflad. Dzwonią do mnie, bo podobno jesteśmy rodziną.', 'Masakra, {nick}. W Kurierze zabraknie miejsca na nekrologi.',
    'Kosisz jak kombajn na żniwach, {nick}. Wujek z tobą na pole nie pójdzie.']);
  add('plakat', ['{nick}, twoja gęba wisi obok ogłoszenia o zaginionym kocie. Kot ma większe szanse, że się znajdzie.',
    'Plakat z tobą, {nick}. Ktoś już dorysował ci wąsy i rogi. Pasuje.', '{nick}, sąsiadka zerwała twój plakat i powiesiła w kiblu. Mówi, że od razu lżej.',
    'Całe osiedle zna już twoją mordę, {nick}. Wujek pożyczy ci kominiarkę po wujku Heniu.', '{nick}, na plakacie wyglądasz grubiej. Matka mówi, że to od jej pierogów.']);
  add('list_gonczy', ['{nick}, łowcy nagród pytali o ciebie w monopolowym. Pani Basia nic nie powiedziała, bo nie zapłacili.',
    'Jesteś na liście gończym, {nick}. Pierwszy raz ktoś coś daje za kogoś z tej rodziny.',
    '{nick}, za twoją głowę płacą więcej, niż dają za mieszkanie po babci. Nie myśl, że się nie zastanawiam.',
    'Nagroda za ciebie, {nick}. Nie śpij dwa razy w tym samym miejscu i nie ufaj kuzynowi.', '{nick}, łowca nagród ma twoje zdjęcie i mój adres. Ktoś wypaplał. Pewnie matka.']);
  add('sklep', ['{nick}, sklepikarz zakłada kraty pod prądem. Przez ciebie.', 'Napad na sklep, {nick}? Wujek w twoim wieku kradł najwyżej oranżadę.',
    '{nick}, na drzwiach sklepu kartka: „Remanent po złodzieju”. Sławny jesteś.',
    'Cała kolejka po chleb widziała twoją twarz, {nick}. Emerytki pamiętają wszystko oprócz własnych tabletek.']);
  add('sklepikarz', ['{nick}, sklepikarz cię poznał. Piwo kupujesz teraz na stacji, jak każdy uczciwy pijak.',
    'Twoje zdjęcie wisi przy kasie, {nick}. Obok zeszytu dłużników, w którym jest wujek.', '{nick}, pani zza lady wrzeszczała na całe osiedle. Głos ma lepszy niż syrena.',
    'Poznali cię, {nick}. Trzeba było wysłać mnie, mnie nikt nie zauważa od czterdziestu lat.',
    '{nick}, sklepikarz trzyma pod ladą kij bejsbolowy. Twoje imię wyrył na nim scyzorykiem.']);
  add('gang', ['{nick}, dresy z bloku ostrzą łańcuchy. Mówią, że masz u nich dług. Masz?', 'Chłopaki z dzielnicy jadą po ciebie, {nick}. Trzech na jednym skuterze, ale z kijami.',
    '{nick}, na murku pod blokiem napisali twoje imię. I coś o twojej matce. Nieładnie.', 'Uciekaj z dzielnicy, {nick}. Ci z bloku nie umieją czytać, ale bić umieją.',
    '{nick}, gang z osiedla cię szuka. Wujek ich zna, ich ojcowie też mnie kiedyś szukali.']);
  add('rewanz', ['{nick}, sprawa z blokiem zamknięta. Kto miał dostać, ten dostał, reszta milczy.', 'Po rewanżu, {nick}. Karetka zabrała kogoś z dzielnicy. Wujek nie pyta kogo.',
    '{nick}, z chłopakami z bloku po sprawie. Na razie, bo oni mają młodszych braci.', 'Koniec rozróby, {nick}. Każdy liże rany po swojej stronie ulicy.',
    '{nick}, ich szef dzwonił do mnie po wszystkim. Mówił niewyraźnie, chyba przez szczękę.']);
  add('zlecenie', ['{nick}, paczka na miejscu. Nie potrząsałeś nią po drodze? To dobrze. Lepiej nie wiedzieć.',
    'Kuzyn odebrał towar, {nick}. Mówi, że jesteś szybszy od poczty. I mniej kradniesz.', '{nick}, dowiezione. Należy ci się prowizja i dozgonne milczenie.',
    'To już {n} na dziś, {nick}. Jeszcze trochę i założymy firmę kurierską, bez faktur.', '{nick}, klient płaci gotówką. Gdyby ktoś pytał, woziłeś skarpety.']);
  add('zlecenie_zle', ['{nick}, kuzyn dzwonił. Pytał, czy masz jeszcze obie nerki. Na razie masz.', 'Paczki nie ma, {nick}. Wujek musi teraz sprzedać działkę i kanarka.',
    '{nick}, towar przepadł. Lepiej, żeby to była policja, a nie twoje lepkie łapy.', 'Zawaliłeś, {nick}. Klient czeka na rogu z łomem, a ja mam alibi.',
    '{nick}, nie wracaj dziś do domu. Kuzyn siedzi u matki w kuchni i je jej pierogi.']); }
if (typeof PERSONY === 'object') for (const P of Object.values(PERSONY)) { const add = (k, L) => { if (P.linie[k]) P.linie[k].push(...L); };   // the facts' lines (mg_tempo.js)
  add('fakt_poscig', ['{nick}, poziom {poziom}! Radiowozy zjeżdżają się jak muchy do kompotu.', 'Poziom {poziom}, {nick}. Komendant odwołał grilla, żeby cię złapać osobiście.',
    '{nick}, przy poziomie {poziom} nie dzwonią już do matki, tylko po antyterrorystów.', 'Policja podnosi alarm do poziomu {poziom}, {nick}. Wujek podnosi kieliszek.',
    '{nick}, poziom {poziom} to już nie mandat. To kawał życia za kratkami, ale jaki piękny.', 'Poziom {poziom}, {nick}! Helikopter by cię gonił, ale paliwo przepili we wtorek.',
    'Gwiazdki na liczniku: {poziom}. Wujek zaraz da ci order, {nick}.']);
  add('fakt_rzez', ['{nick}, {n} trupów w {s} sekund. Księdzu zabraknie święconej wody.', '{n} ludzi w {s} sekund, {nick}. Nawet grad w osiemdziesiątym szóstym tak nie kosił.',
    '{nick}, {n} w {s} sekund? Szpital zamyka izbę przyjęć i idzie do domu.', 'W {s} sekund {n} ludzi, {nick}. Wujek liczył na palcach, ale dwa zostawił w tartaku.',
    '{nick}, {n} ludzi w {s} sekund. Tak się kosi trawę, nie przechodniów, ale niech ci będzie.', 'Rzeź na ulicy: {n} w {s} sekund. Kwiaciarnia przy cmentarzu dziękuje za utarg, {nick}.',
    '{nick}, {n} w {s} sekund. Wujek zgłasza cię do księgi rekordów, dział nekrologi.']);
  add('fakt_cisza', ['Od {s} sekund nic. Nawet gołębie zasnęły z nudów.', 'Cisza od {s} sekund. Wujek zaczyna się bać, że was zamknęli.',
    'Nic się nie dzieje od {s} sekund. Emeryci znowu włażą na pasy, bezczelni.', '{s} sekund spokoju. Matka myśli, że się poprawiliście. Nie róbcie jej tego.',
    'Od {s} sekund nikt nikogo nie rozjechał. Grabarz dzwoni, czy wszystko w porządku.', 'Spokój od {s} sekund. Wujkowi śniło się, że jesteście grzeczni. Koszmar.',
    'Cisza jak na stypie u skąpca. Od {s} sekund ani jednego wypadku.', 'Od {s} sekund nuda. Policja gra w warcaby, a wy co, różaniec?']);
  add('fakt_korek', ['Most stoi, w kolejce {auta} aut. Kierowcy wysiadają i zaczynają się bić.', 'Korek na moście, {auta} aut. Ktoś w trzecim już sika do butelki.',
    'Na moście {auta} aut i ani metra do przodu. Dobre miejsce na zasadzkę.', 'Zakorkowany most, {auta} aut. Burmistrz obiecuje obwodnicę od dwudziestu lat.',
    'Most zapchany jak kibel w akademiku, {auta} aut w kolejce.', 'Na moście stoi {auta} aut. Sprzedawca obwarzanków jest dziś najbogatszy w mieście.',
    'Most zablokowany, {auta} aut w kolejce. Trąbią, jakby to coś dało.', 'Kolejka na moście, {auta} aut. Kto nie zdąży na cudzy pogrzeb, pojedzie na swój.',
    'Na moście stoi {auta} aut. Wujek proponuje skrót przez wodę, kto pierwszy.']);
  add('fakt_zdarz', ['{nick}, widziałem wszystko z okna. Matka też, ale udaje, że nie.', 'Ładnie, {nick}. Jutro w Kurierze, na pierwszej stronie, obok nekrologów.',
    '{nick}, sąsiedzi już nagrywają telefonami. Będziesz sławny na całym osiedlu.', 'Wujek to widział, {nick}. Nikomu nie powie, chyba że za flaszkę.',
    '{nick}, nawet pies spod sklepu odwrócił głowę. A on widział już wszystko.', 'No to narobiłeś, {nick}. Policja przyjedzie, spisze i pójdzie na kawę.',
    '{nick}, ludzie na przystanku mają temat do końca tygodnia.', 'Brawo, {nick}. Ubezpieczyciel właśnie dopisał cię do listy wrogów.']); }
