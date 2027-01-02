// @furki rank=891 core
// @furki export=ZDARZ,GLOS,ODZNAKA,PAMIEC,OFIARA,POWOD
// furki — M9 „Kronika miasta” (docs/plan-mechaniki.md §3 M9; Z283, Z296, P7, P8; zkron, D680–D686, OWN): the chronicle's TABLES, data only —
// kronika.js reads them and holds no line of its own. Michał (plan-2212 P7, P8): „Pogromca emerytów”, „Kierowca autobusu z piekła”; „zlecenia
// i plotki przychodzą jak SMS … wujek komentuje Twoje wyczyny”; not a kids' game (D251): grube jak na weselu, nothing held back but real names.
//   ZDARZ[id]   — an event of the town the chronicle notices (the observer kronika.js sees it in the world, never makes it): co — its link in the
//                 chronicle („stłuczka → auto wybuchło → …”), radio — its clause in the radio's sentence (null: not told), z — where the observer
//                 finds it, przyczyna — what may be its cause (its parent: the rows named, the newest that fits), przyklad — values for the test.
//   GLOS        — the voices: radio (the sentence of a chain and its tails), sms (the uncle's texts per event row: pri — which one wins when two
//                 come together), odznaka (the uncle's line on a badge), wieczor (the evening chronicle's page), wpis (a chain told to guests).
//   ODZNAKA[id] — a badge: licz — what counts (an event row and its values, or a chain's length), prog — the count that earns it (exactly
//                 then, once a session), napis, opis — its words (P7).
//   PAMIEC[id]  — what the chronicle remembers and for how long (trwa: seconds of the game, 'dzien' — till the day ends, 'sesja' — the world).
// Templates: {nick} a player's name (mg.js mgNick), {kto} the cause's name, {Gdzie}/{gdzie} a street or district (the capital: first), other
// {x} the event's values. A new row is a line here (5–15 min): an event the observer already finds, a badge, a text, a memory.
const OFIARA = { senior: 'emeryt', kid: 'dzieciak', plain: 'przechodzień', brisk: 'biznesmen', sporty: 'sportowiec', cop: 'policjant',
  doker: 'doker', turysta: 'turysta', student: 'student', pijany: 'pijaczek', impreza: 'imprezowicz' };   // (Z336, zycie.js ZYKIND: the districts' kinds)   // (peds_pace.js
// paceK; an officer: p.cop) — the victim's word, the nominative
const ZDARZ = {
  stluczka: { co: 'stłuczka', radio: 'zderzyły się auta', z: 'auto gracza i inne auto, uszkodzenie +0,1 w zetknięciu', przyczyna: ['poscig'],
    przyklad: { pojazd: 'taksówka' } },
  wybuch: { co: 'auto wybuchło', radio: 'auto wyleciało w powietrze', z: 'auto staje się wrakiem (collide.js explode)', przyczyna: ['stluczka', 'poscig'],
    przyklad: { pojazd: 'sedan' } },
  pozar: { co: 'pożar, wezwana straż', radio: 'wybuchł pożar i wezwano straż', z: 'zgłoszenie straży do auta (W.calls fire)', przyczyna: ['wybuch', 'stluczka'],
    przyklad: {} },
  straz: { co: 'straż ugasiła', radio: 'strażacy ugasili ogień', z: 'zgłoszenie straży zamknięte z wozem na miejscu', przyczyna: ['pozar'], przyklad: {} },
  laweta: { co: 'wezwana laweta', radio: 'wezwano lawetę', z: 'zgłoszenie lawety do auta (W.calls tow)', przyczyna: ['straz', 'pozar', 'wybuch', 'stluczka'],
    przyklad: {} },
  laweta_zabrala: { co: 'laweta zabrała wrak', radio: 'laweta zabrała wrak', z: 'zgłoszenie lawety zamknięte z lawetą na miejscu', przyczyna: ['laweta'],
    przyklad: {} },
  zabity: { co: 'zginął {ofiara}{jak}', radio: 'zginął {ofiara}{jak}', z: 'pieszy umiera, licznik zabitych gracza rośnie (collide.js kill)',
    przyczyna: ['poscig', 'wybuch'], przyklad: { ofiara: 'emeryt', jak: ' pod kołami' } },
  karetka: { co: 'wezwana karetka', radio: 'wezwano karetkę', z: 'zgłoszenie pogotowia przy zabitym (W.calls med)', przyczyna: ['zabity'], przyklad: {} },
  karetka_byla: { co: 'sanitariusze zabrali ciało', radio: 'sanitariusze zabrali ciało', z: 'zgłoszenie pogotowia zamknięte z karetką', przyczyna: ['karetka'],
    przyklad: {} },
  poscig: { co: 'pościg policji (poziom {poziom})', radio: 'ruszył pościg policji', z: 'poszukiwanie gracza ≥ 2 (fakty.js poscig)',
    przyczyna: ['zabity', 'wybuch', 'stluczka', 'korek', 'festyn', 'rzez'], przyklad: { poziom: 2 } },
  ucieczka: { co: 'sprawca zgubił policję', radio: 'sprawca zgubił policję', z: 'poszukiwanie spada do zera, gracz nie zatrzymany', przyczyna: ['poscig'],
    przyklad: {} },
  zatrzymany: { co: 'sprawca zatrzymany', radio: 'policja zatrzymała sprawcę', z: 'gracz aresztowany w trakcie pościgu (police.js busted)', przyczyna: ['poscig'],
    przyklad: {} },
  korek: { co: 'korek na moście ({pojazd})', radio: 'stanął most, bo ktoś porzucił {pojazdb}', z: 'korek.js: porzucony autobus albo ciężarówka na moście',
    przyczyna: ['poscig'], przyklad: { pojazd: 'autobus' } },
  festyn: { co: 'koniec imprezy: {impreza}', radio: 'skończyła się impreza — {impreza}', z: 'zdarzenie miasta kończy się rozbite, z rannym albo porwane',
    przyczyna: ['zabity', 'stluczka', 'wybuch', 'poscig'], przyklad: { impreza: 'orszak weselny' } },
  rzez: { co: 'rzeź: {n} ofiar w {s} s', radio: 'w {s} sekund zginęło {n} osób', z: 'fakty.js rzez: ≥ 5 zabitych w 20 s', przyczyna: ['zabity'],
    przyklad: { n: 5, s: 20 } },
  radio: { co: 'podało Radio Zatoka', radio: null, z: 'radio w aucie gracza przeczytało ten łańcuch (radio_news.js)', przyczyna: ['*'], przyklad: {} } };
const GLOS = {
  radio: { // a chain told: „{Gdzie}: najpierw A, potem B, a na koniec C. ogon”; two links: „{Gdzie}: A, a potem B. ogon”
    ogon: ['Przyczyna: {kto}. Wujek Zdzisiek już dzwoni do matki.', 'Według świadków wszystko zaczął {kto}. Świadkowie proszą o anonimowość.',
      'Sprawca: {kto}. Redakcja nie ma więcej pytań, ma za to ubezpieczenie.', 'Zaczęło się od niego: {kto}. Policja prosi o kontakt, matka też.',
      'Winny: {kto}. Proboszcz już szykuje kazanie na niedzielę.', 'Świadkowie wskazują na: {kto}. Reszta świadków jeszcze się nie obudziła.',
      'Wszystko przez: {kto}. Ubezpieczyciel płacze w słuchawkę.', 'Za sznurki pociągał: {kto}. Pozdrawiamy matkę, wiemy, że słucha.'],   // (v275n, D1984: 8 — the
    // tails no longer repeat chain after chain, kronika.js kronOgonPick)
    nikt: ['Przyczyna nieznana — miasto zrobiło to samo sobie.', 'Sprawcy brak. Podejrzewamy gołębie.', 'Nikt się nie przyznaje. Jak zwykle u nas.',
      'Sprawca nieznany. Policja przesłuchuje latarnię.'],
    razy: ['', '', 'dwa razy', 'trzy razy', 'cztery razy', 'pięć razy', 'sześć razy', 'siedem razy', 'osiem razy', 'dziewięć razy', 'dziesięć razy'],   // (a link
    // that came again — said in words, „, i to pięć razy”: never „(×5)” into the reader's voice; past ten „{k} razy”)
    przyklad: { kto: 'Zdzichu' } },
  ty: { radio: 'kierowca, który właśnie tego słucha', czyta: 'kierowca, który właśnie to czyta', strona: 'Ty', wolacz: 'kolego' },   // (solo with no name
  // set — not „gracz 0”: the radio's and the page's sentence in the nominative, the page's line, the uncle's texts and badges in the vocative)
  sms: {   // the uncle's texts (P8) — short, on the phone; {n}: how many of these the player did today, {s}: seconds; pri: the more the better
    zabity: { pri: 3, linie: ['Widziałem z balkonu, {nick}. Jeden przechodzień mniej. Matka pyta, czy będziesz na obiedzie.',
      '{nick}, chodnik to nie pas startowy. Ale celność masz po wujku.', 'Pani Krysia z parteru już dzwoni na policję. Ja nic nie widziałem. Na razie.',
      'Licznik na dziś: {n}, {nick}. Kowalski z zakładu pogrzebowego pyta, czy nie chcesz etatu.'], przyklad: { n: 2 } },
    zabity_senior: { pri: 4, linie: ['EMERYT, {nick}?! On miał jeszcze dwie raty za meblościankę. Licznik na dziś: {n}.',
      'ZUS przyśle ci kwiaty, {nick}. Jeden emeryt mniej, budżet się domyka. Licznik: {n}.', '{nick}, kółko różańcowe się za ciebie modli. Żebyś się wywrócił.',
      'To mógł być mój kumpel z sanatorium, {nick}. Dobrze, że nie był. Chyba.'], przyklad: { n: 3 } },
    wybuch: { pri: 5, linie: ['Widzę dym nad dzielnicą. Twoja robota, {nick}? Kiełbasę przynieść?', 'Auto się tankuje, a nie podpala, {nick}. Ale ładnie poszło.',
      '{nick}, ubezpieczyciel właśnie zemdlał. Mam to na wideo.'], przyklad: {} },
    stluczka: { pri: 1, linie: ['Blacharz z Sosnowej już zaciera ręce. Przez ciebie, {nick}.', '{nick}, kierunkowskaz to ta dźwigienka po lewej. Tak tylko mówię.',
      'Stłuczka? {nick}, w moich czasach to się nazywało parkowanie.'], przyklad: {} },
    poscig: { pri: 6, linie: ['Policja jedzie, {nick}. Nie odbieraj od nich, tylko ode mnie.', '{nick}, gliny cię gonią. Matka już szuka adwokata. Tego z reklamy.',
      'Słyszę syreny, {nick}. Gazu, nie hamuj, ja w 89 tak uciekłem maluchem.'], przyklad: {} },
    ucieczka: { pri: 6, linie: ['Zgubiłeś ich, {nick}! Po wujku to masz.', 'Czysto. Policja wraca na pączki. Ty nie wracaj do domu, matka czeka z kapciem.'],
      przyklad: {} },
    zatrzymany: { pri: 6, linie: ['Złapali cię, {nick}? Dzwonię po kuzyna, on zna kogoś w komendzie. Znaczy znał.',
      'Dołek, {nick}. Nic nie podpisuj. I nie mów, że jesteś ode mnie.'], przyklad: {} },
    korek: { pri: 5, linie: ['{nick}, przez ciebie stoi cały most. Burmistrz chce ci dać medal. Albo w mordę.',
      'Most zablokowany, a ty pieszo? {nick}, komunikacja miejska w końcu ma powód do spóźnień.'], przyklad: {} },
    festyn: { pri: 6, linie: ['Zepsułeś ludziom imprezę, {nick}. Na weselu u Zbyszka też tak zacząłeś.',
      '{nick}, orkiestra już nie gra. Przez ciebie. Wujek był umówiony na polkę.'], przyklad: {} },
    rzez: { pri: 7, linie: ['{nick}, {n} ludzi w {s} sekund. Zakład pogrzebowy przysłał ci kosz owoców.',
      'Rzeźnia, {nick}. Nawet ja na weselu tyle nie wypiłem, ile ty dziś skosiłeś.'], przyklad: { n: 5, s: 20 } } },
  odznaka: { linie: ['{Nick}, odznaka dla ciebie: „{odznaka}” — {opis}.', '{Nick}, zdobywasz odznakę „{odznaka}” ({opis}). Matka nie będzie dumna.',
    'Wujek wręcza odznakę: „{odznaka}”, {nick}. {Opis}. Powieszę ją na meblościance.'], przyklad: { nick: 'Zdzichu', odznaka: 'Pogromca emerytów',
    opis: 'pięciu emerytów w jednej sesji' } },
  wieczor: { tytul: 'KURIER ZATOKI — KRONIKA WIECZORU', tytulDzien: 'KURIER ZATOKI — KRONIKA DNIA', przyklad: { d: 1, l: 3, z: 4, w: 1, m: 2 },
    naglowek: ['Dzień {d}. Łańcuchy zdarzeń: {l}, zabici: {z}, wybuchy: {w}. Redakcja prosi o spokój.',
      'Dzień {d} w mieście — łańcuchy: {l}, zabici: {z}, wybuchy: {w}. Ubezpieczyciele piją od rana.'],
    spokoj: ['Dzień {d}. Spokojny dzień w mieście. Podejrzanie spokojny.', 'Dzień {d}. Nic się nie stało. Redakcja poszła na piwo.'],
    udzial: 'Twój udział: {m} z {l}.', brak: 'Twój udział: żaden. Wujek jest rozczarowany.' },
  wpis: { linie: ['Kurier Zatoki: {zdanie}'], przyklad: { zdanie: 'Ulica Portowa: auto wybuchło, a potem wybuchł pożar.' } } };
const ODZNAKA = {   // P7 — a badge per player, once a session, exactly at prog; saved by the page in the browser (view_kronika.js, localStorage)
  pogromca_emerytow: { licz: { z: 'zabity', ofiara: 'senior' }, prog: 5, napis: 'Pogromca emerytów', opis: 'pięciu emerytów w jednej sesji, ZUS dziękuje' },
  autobus_z_piekla: { licz: { z: 'zabity', pojazd: 'BUS' }, prog: 3, napis: 'Kierowca autobusu z piekła', opis: 'trzech ludzi pod autobusem, rozkład jazdy zachowany' },
  grillmistrz: { licz: { z: 'wybuch' }, prog: 3, napis: 'Grillmistrz osiedla', opis: 'trzy auta wyleciały w powietrze' },
  klient_lawety: { licz: { z: 'laweta' }, prog: 3, napis: 'Ulubiony klient lawety', opis: 'trzy razy wezwana laweta po twoje dzieło' },
  sponsor_pogotowia: { licz: { z: 'karetka' }, prog: 5, napis: 'Sponsor pogotowia', opis: 'pięć karetek wezwanych przez ciebie' },
  blacharz: { licz: { z: 'stluczka' }, prog: 10, napis: 'Blacharz-samouk', opis: 'dziesięć stłuczek, lakiernik kupił nowe auto' },
  drogowiec: { licz: { z: 'korek' }, prog: 1, napis: 'Drogowiec roku', opis: 'zakorkowany most' },
  wodzirej: { licz: { z: 'festyn' }, prog: 1, napis: 'Wodzirej z piekła', opis: 'impreza miasta skończona przez ciebie' },
  nieuchwytny: { licz: { z: 'ucieczka' }, prog: 1, napis: 'Nieuchwytny', opis: 'policja zgubiona' },
  bywalec: { licz: { z: 'zatrzymany' }, prog: 2, napis: 'Stały bywalec dołka', opis: 'dwa razy zatrzymany' },
  kosiarz: { licz: { z: 'rzez' }, prog: 1, napis: 'Kosiarz', opis: 'pięciu ludzi w dwadzieścia sekund' },
  efekt_motyla: { licz: { ogniwa: 4 }, prog: 1, napis: 'Efekt motyla', opis: 'łańcuch czterech zdarzeń zaczęty przez ciebie' } };
const POWOD = [   // the chase's REAL cause (Z283 parentId): the reason raiseWanted writes into W.events ('wanted': „poszukiwanie a → b: why”, police.js) as it
  // crosses 2 → the rows its parent may be (his newest such event within KRONIKA.poscig s); [] — none of the chronicle's (a stolen police car):
  // the chase begins its own chain; a reason not here (a scene's, a test's) — the newest of his events that fits ZDARZ.poscig.przyczyna
  { re: /zabójstw|zabity pieszy|zabity policjant/, z: ['zabity', 'rzez'] }, { re: /potrąc|przejechany/, z: ['zabity'] },
  { re: /wysadzony radiowóz/, z: ['wybuch'] }, { re: /uderz\S* w radiowóz/, z: ['stluczka'] },
  { re: /ukradłeś radiowóz|strzał w radiowóz|pobity policjant|napaść|zombie|nalot/, z: [] }];
const PAMIEC = {   // what is remembered and how long (kronika.js kronPamiec — the test asks it)
  dzien: { co: 'zdarzenia dnia: kronika, radio, łańcuchy', trwa: 'dzien' },
  sms: { co: 'o czym Wujek już pisał danemu graczowi', trwa: 90 },
  wpis: { co: 'łańcuchy już wpisane do kroniki gości', trwa: 'dzien' },
  odznaki: { co: 'liczniki i zdobyte odznaki gracza', trwa: 'sesja' } };
