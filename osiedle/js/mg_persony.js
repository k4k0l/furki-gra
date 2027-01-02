// @furki rank=2106 core
// @furki export=PERSONA,mgSync,personaAuto,personaWant
// @furki switch=PERSONY url=persony default=on z=Z310 d=D3011 v=v285g — PERSONY=0: the uncle alone as v281 (no Sołtys, no Redaktor, no Kuzyn, ?persona= ignored);
// @furki switch=PERSONY — his sharper lines (mg_wujek.js, D3010) stay
// furki — v285g (Z310 review D2887: „brakuje trzech z czterech person … i persony zmiennej co mecz”; docs/AGENTOWE-FURKI.md v2 §5.1, §8.3;
// D3011, OWN — to Michał's veto). Three more game masters as DATA beside Wujek Zdzisiek (mg_wujek.js), each with its own voice and lines:
//   soltys  — Sołtys Kazimierz: announcements through the megaphone („Uwaga, uwaga!”), the council, community work, the parish's sausage;
//   zbyszek — Redaktor Zbyszek of Radio Zatoka: the carnage as a live sports broadcast (his temperament: mg_tempo.js — talks more than acts);
//   kuzyn   — Kuzyn Losowy: chaos for its own sake (mg_tempo.js temperament: often, at random).
// A persona is built here from the uncle's lines (every kind any module gave him — the scenarios', the cards', the powers'…) with its own over
// them: the greetings, replies, taunts, the swear ladder's words (the same punishments as his — the world never depends on who talks), the
// scenarios' and the facts' lines; its jokes' timing IS the uncle's (mg.js mgJokeTimes runs at the step). Who talks is the world's: W.mg.persona,
// set ONLY by the tape command `mg.persona {p}` (the host's automat at its first look — a replay or a guest says the same; none: the uncle, the
// golden traces). The host's choice: ?persona=wujek|soltys|zbyszek|kuzyn|losowy or the game master's panel (view_mgmodel.js row „persona”);
// solo by default the uncle; „losowy” — one of the four per match from its seed (h32(RND.MG, seed, …)), so every new match may be another.
// mgSync(W): the module-wide MG.persona (read by every line's module) follows the world it is asked about (mg.js mgState / mgText / mgDue).
const PERSONA = { on: CITYSW('persony', typeof FURKI_PERSONY !== 'undefined' ? FURKI_PERSONY : true), base: 'wujek', ids: ['wujek', 'soltys', 'zbyszek', 'kuzyn'],
  want: 'wujek', all: ['wujek', 'soltys', 'zbyszek', 'kuzyn', 'losowy'], salt: 0x5e7a };
{ const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('persona') : null;   // (the host's page: the room's setting)
  if (q && PERSONA.all.includes(q)) PERSONA.want = q; else if (typeof FURKI_PERSONA === 'string' && PERSONA.all.includes(FURKI_PERSONA)) PERSONA.want = FURKI_PERSONA; }
function mgSync(W) {   // MG.persona (and the pace's temperament) ← the world's persona
  const p = (W && W.mg && W.mg.persona) || PERSONA.base; if (MG.persona === p || !PERSONY[p]) return;
  MG.persona = p; if (typeof TEMPO === 'object') TEMPO.persona = PERSONY[p].temperament || 'wujek'; }
const personaWant = (W) => (PERSONA.want === 'losowy' ? PERSONA.ids[h32(RND.MG, W.seed | 0, PERSONA.salt) % PERSONA.ids.length] : PERSONA.want);
function personaAuto(W, A, play) {   // mg_auto.js (the host's automat, its every look): the chosen persona not the world's — the command, once per wish
  if (!PERSONA.on) return; const want = personaWant(W), cur = (W.mg && W.mg.persona) || PERSONA.base; if (!PERSONY[want] || want === cur || A.per === want) return;
  A.per = want; play('mg.persona', { p: want }); }
const PERS3 = {   // the three new personas: their own words over the uncle's ({nick}: only as the one spoken to or the subject — zksywa_test)
  soltys: { imie: 'Sołtys Kazimierz', temperament: 'soltys', glos: { silnik: 'komputerek', wysokosc: 0.7, tempo: 1, efekt: 'megafon' },
    prompt: 'Jesteś Sołtysem Kazimierzem, mistrzem gry w Furkach — gadasz komunikatami przez megafon („Uwaga, uwaga!”), jak na zebraniu wiejskim',
    linie: {
      witaj: ['Uwaga, uwaga! Sołtys Kazimierz przez megafon. {nick}, witamy w sołectwie. Prośby na czacie (T): sołtysie, zrób… Kto bluźni, ten kopie rowy.',
        'Dzień dobry, {nick}. Sołtys Kazimierz, władza tutejsza. Napisz „sołtysie, dowcip”, to coś opowiem z zebrania wiejskiego.',
        'Komunikat sołectwa: przyjechał {nick}. Prosimy nie karmić, nie głaskać i nie dawać mu prawa jazdy.'],
      gosc: ['Uwaga! Do sołectwa wjechał {nick}. Mieszkańcy proszeni są o schowanie dzieci, kur i portfeli.', 'Witamy, {nick}! Sołtys przypomina: podatek od głupoty płaci się z góry.',
        '{nick}, zgłoś się do sołtysa po kamizelkę odblaskową. I tak cię rozjadą.'],
      odp: ['Sołtys przyjął twoje pismo, {nick}. Rozpatrzy je po żniwach. Za pięć lat.', '{nick}, na zebraniu wiejskim za takie gadanie dostaje się widłami.',
        'Uwaga, uwaga! {nick} coś pierdoli na czacie. Sołtys prosi o ciszę i o wódkę.', 'Megafon słyszy, sołtys nie rozumie. Mów wyraźniej, {nick}, albo spierdalaj na pole.',
        'Jak chcesz dowcip, to napisz „sołtysie, dowcip”. Jak chcesz łaski, to złóż podanie.', '{nick}, gmina nie ma na to środków. Gmina ma tylko kiełbasę, i to przeterminowaną.',
        'Sołtys się zgadza. Sołtys się zawsze zgadza, a potem robi po swojemu.', '{nick}, wpisuję cię do czynu społecznego. Kopanie rowów od świtu, chuj z twoimi planami.'],
      czekaj: ['Spokój! Sołtys jeszcze nie skończył komunikatu, {nick}!', 'Czekaj, kurwa, megafon się grzeje. Puenta za chwilę.'],
      koniec: ['Koniec komunikatów, {nick}. Sołtys poszedł do sklepu po piwo.', 'Nie mam więcej, {nick}. Resztę dowcipów zjadła koza.'],
      zapowiedz: ['Uwaga, uwaga! Komunikat sołectwa: dowcip.', 'Sołtys przez megafon, bo cisza jak na cmentarzu. Słuchajcie.',
        'Zebranie wiejskie uważam za otwarte. Pierwszy punkt: dowcip.', 'Ogłoszenie parafialne, wersja sołtysa. Uszy do góry.'],
      prosba: ['Dowcip na wniosek, {nick}. Wniosek rozpatrzony pozytywnie.', 'Proszę bardzo, {nick}. Za darmo, bo z funduszu sołeckiego.', 'Na życzenie, {nick}. Słuchaj, bo drugi raz nie powtórzę.'],
      zaczep: ['{nick}, sołtys widzi przez lornetkę. Stoisz jak strach na wróble. Nawet wrony się z ciebie śmieją.', 'Uwaga, uwaga! {nick}, jeszcze nikogo nie przejechałeś. Sołectwo jest rozczarowane.',
        '{nick}, gmina dopłaca do każdego rozjechanego. Zarób coś wreszcie, darmozjadzie.', 'Komunikat dla ciebie, {nick}: jeździsz jak traktor z gnojem. Tylko wolniej i bardziej śmierdzi.',
        'Rowy same się nie wykopią, a ludzie sami się nie rozjadą. {nick}, do roboty!', '{nick}, na cmentarzu jest jeszcze sporo miejsca. Sołtys liczy na ciebie.',
        'Grabarz z sąsiedniej wsi pyta, czy u nas będzie jakaś robota. {nick}, nie zawiedź gminy.', '{nick}, ruszaj się, bo cię zgłoszę do czynu społecznego. Dożywotnio.'],
      jek: ['He, he! Na zebraniu by się śmiali!', 'Brawa dla sołtysa! Brawa, kurwa, bo wyłączę wodę!', 'Nikt się nie śmieje? To jutro bez prądu.', 'Ha! Ten był z protokołu.',
        'Oklaski! Kto nie klaszcze, ten kopie rowy.'],
      persona: ['Uwaga, uwaga! Mikrofon przejmuje Sołtys Kazimierz. Wujek poszedł spać do stodoły.', 'Sołtys Kazimierz przez megafon: od dziś tu rządzi sołectwo. Kto podskoczy, ten kopie.'],
      scen_start: ['Uwaga, uwaga! Sołtys ogłasza: {co} — {gdzie}. Znacznik na mapie (M). Kto nie przyjdzie, ten kopie rowy!',
        'Komunikat sołectwa: {co}, {gdzie}. Strzałka prowadzi. Obecność obowiązkowa, przeżycie nie.'],
      scen_koniec: ['Koniec: {co}. Poległo {k}. Sołectwo dziękuje za udział i za ofiary.', 'Zamykam: {co}. {k} sztuk do protokołu. Rozejść się do domów!'],
      scen_stop: ['Sołtys odwołał: {co}, bo się rozmyślił.'],
      scen_czyn_koniec: ['Czyn społeczny zakończony! {k} z {n} poległo za gminę. Pomnik postawimy, jak będą pieniądze.'],
      fakt_poscig: ['{nick}, poziom {poziom}! Policja z powiatu już jedzie. Sołtys nic nie wie.', 'Uwaga, uwaga! Poziom {poziom}, a {nick} dalej ucieka. Proszę nie pomagać policji.',
        'Poziom {poziom}, {nick}. Gmina umywa ręce, tak samo jak po powodzi.'],
      fakt_rzez: ['{nick}: {n} ludzi w {s} sekund. Sołectwo traci wyborców!', 'Komunikat: {n} trupów w {s} sekund. {nick}, grabarz prosi o chwilę przerwy.',
        '{n} w {s} sekund, {nick}. Cmentarz parafialny ogłasza brak miejsc.'],
      fakt_cisza: ['Uwaga, uwaga! Od {s} sekund nic się nie dzieje. Sołtys idzie spać.', 'Cisza od {s} sekund. Nawet krowy patrzą z politowaniem.'],
      fakt_korek: ['Komunikat: most zablokowany, w kolejce {auta} aut. Objazd przez pole Kowalskiego.'] },
    drabina: [['{nick}! Przez megafon nie bluzgamy! Kurwa, ile razy mam powtarzać!', '{nick}, za takie słowa na zebraniu dostaje się gnojem w ryj!'],
      ['Drugi raz, {nick}? Sołectwo maluje ci auto na różowo. Z funduszu sołeckiego.', '{nick}, upomnienie numer dwa. Różowy samochód i wpis do protokołu.'],
      ['Trzeci raz, {nick}! Uchwałą zebrania wiejskiego — na wózek.', 'Gmina przyznaje ci wózek, {nick}. Za zasługi dla języka polskiego.'],
      ['{nick}, sołectwo wyklucza cię z grona żywych. Zombie, i to bez odwołania.', 'Dosyć, {nick}! Na cmentarz z tobą, ale chodzić dalej będziesz.']] },
  zbyszek: { imie: 'Redaktor Zbyszek', temperament: 'zbyszek', glos: { silnik: 'komputerek', wysokosc: 1, tempo: 1.1, efekt: 'radio' },
    prompt: 'Jesteś Redaktorem Zbyszkiem z Radia Zatoka, mistrzem gry w Furkach — komentujesz rzeź jak relację sportową na żywo',
    linie: {
      witaj: ['Dobry wieczór, tu Radio Zatoka, przy mikrofonie Redaktor Zbyszek. {nick} na starcie. Prośby na czacie (T): redaktorze, zrób…',
        'Państwo słuchają Radia Zatoka! {nick} wchodzi do gry. Napisz „redaktorze, dowcip”, a puszczę coś z archiwum.',
        'Redaktor Zbyszek, transmisja na żywo i na trupach. {nick}, pokaż słuchaczom, co potrafisz.'],
      gosc: ['Mamy nowego zawodnika! {nick} wjeżdża na boisko. Bukmacherzy dają mu dwie minuty życia.', 'Witamy na antenie, {nick}! Proszę nie machać do kamery, to radio.',
        'Zmiana w składzie: wchodzi {nick}. Trener nie wie po co, ja też nie.'],
      odp: ['Dzięki za telefon, {nick}, nic nie zrozumieliśmy, ale brzmiało groźnie.', '{nick} zabiera głos. Słuchacze właśnie przełączają na konkurencję.',
        'Ciekawa teza, {nick}. Puścimy ją w nocnym paśmie, między reklamą trumien a horoskopem.', 'Redakcja odpowiada: chuj wie, {nick}. Wracamy do relacji.',
        'Chcesz dowcip? Napisz „redaktorze, dowcip”. Chcesz sławy? Rozjedź kogoś na żywo.', '{nick}, mówisz jak komentator trzeciej ligi po trzech piwach. Witamy w zawodzie.',
        'Wiadomość z ostatniej chwili: {nick} coś napisał. Szczegóły po przerwie. Albo nigdy.', 'Uwaga, {nick} na antenie! Proszę ściszyć dzieci i podgłośnić syreny.'],
      czekaj: ['Spokojnie, {nick}, jesteśmy na żywo! Puenta po reklamach.', 'Nie przerywaj, kurwa, transmisji! Zaraz puenta.'],
      koniec: ['Archiwum puste, {nick}. Wszystkie taśmy poszły na wesele.', 'Koniec audycji z dowcipami, {nick}. Zapraszamy jutro, o ile przeżyjesz.'],
      zapowiedz: ['Radio Zatoka, chwila humoru, bo w eterze cisza jak w prosektorium.', 'Przerywamy relację dla dowcipu z archiwum.', 'A teraz kącik satyryczny Redaktora Zbyszka!',
        'Nudno na boisku. Puszczam coś z taśmy.'],
      prosba: ['Na życzenie słuchacza, {nick}, proszę bardzo.', 'Dedykacja, {nick}. Z archiwum Radia Zatoka.', 'Specjalnie na prośbę, {nick}. Słuchamy.'],
      zaczep: ['{nick}, wciąż bez zdobyczy! Kibice gwiżdżą, bukmacherzy płaczą ze śmiechu.', 'Na liczniku zero, {nick}. Tak słabego występu nie było od czasów, gdy grał mój szwagier.',
        'Relacja na żywo: {nick}, ty stoisz. Stoisz dalej. Proszę państwa, to jest dramat sportowy.', '{nick}, słuchacze pytają, czy w ogóle masz kierownicę. Odpowiedz im na ulicy.',
        'Statystyki nie kłamią, {nick}: zero trupów, sto procent obciachu.', 'Uwaga, rekord świata w nudzie, {nick}! Gratulujemy, choć wolelibyśmy krew.',
        '{nick}, nasza ekipa reporterska czeka przy kostnicy. Daj im materiał, do kurwy nędzy!', 'Komentator zasypia. {nick}, obudź mnie jakimś karambolem.'],
      jek: ['I to był dowcip, proszę państwa! Oklaski z taśmy!', 'Słuchacze piszą, że słabe. Słuchacze mogą mnie pocałować.', 'Ha! Nagroda dziennikarska w drodze.',
        'Cisza w studiu. Technik chyba umarł. Albo nie zrozumiał.', 'Taki humor tylko w Radiu Zatoka!'],
      persona: ['Radio Zatoka, Redaktor Zbyszek przejmuje antenę. Wujka wyłączyliśmy z kontaktu.',
        'Dobry wieczór państwu! Od teraz relacja na żywo z każdej mielonki. Przy mikrofonie Redaktor Zbyszek.'],
      scen_start: ['Radio Zatoka, z ostatniej chwili: {co} — {gdzie}. Znacznik na mapie (M). Nasz reporter już tam leży.',
        'Transmisja na żywo: {co} ({gdzie}). Strzałka prowadzi. Kto pierwszy, ten trafi do serwisu.'],
      scen_koniec: ['Koniec relacji: {co}. Bilans: {k} ofiar. Oddaję głos do studia, studio też nie żyje.', '{co} — po ostatnim gwizdku. {k} trupów, frekwencja dopisała.'],
      scen_stop: ['Przerywamy transmisję: {co} odwołane. Słuchacze wściekli, redakcja ma to w dupie.'],
      scen_procesja_koniec: ['Relacja z procesji: {k} pielgrzymów rozjechanych na żywo. Tego nie pokaże żadna telewizja.'],
      fakt_poscig: ['Pościg na żywo! {nick} ucieka z poziomem {poziom}. Radiowozy wiszą mu na zderzaku.', 'Poziom {poziom}, proszę państwa! {nick} robi z policji kabaret.',
        '{nick}, poziom {poziom}. Nasz helikopter by to nagrał, ale go sprzedaliśmy na wódkę.'],
      fakt_rzez: ['Niesamowite! {nick}: {n} trupów w {s} sekund! Rekord sezonu w kategorii mielonka!', '{n} w {s} sekund, proszę państwa! {nick} to maszyna, czerwona i lepka.',
        'Na tablicy wyników: {n} ofiar w {s} sekund. {nick} prowadzi, zderzak dwanaście do zera.'],
      fakt_cisza: ['Radio Zatoka: od {s} sekund cisza. Puszczamy szum, bo nawet on ciekawszy.', 'Od {s} sekund nic. Słuchalność spada jak trup z mostu.'],
      fakt_korek: ['Komunikat drogowy: most zablokowany, w kolejce {auta} aut. Kierowcy już się tłuką, my relacjonujemy.'] },
    drabina: [['{nick}, jesteśmy na antenie! Takich słów nie puszczamy, kurwa, przed dwudziestą trzecią!', '{nick}, wypikałem cię. Następnym razem wypikam ci zęby.'],
      ['Drugi raz, {nick}? Kara redakcyjna: różowe auto i wzmianka w porannym serwisie.', '{nick}, słuchacze zagłosowali: różowo ci będzie do twarzy.'],
      ['Trzeci raz, {nick}! Wózek inwalidzki i transmisja na żywo z rehabilitacji.', 'Za język, {nick}, na wózek. Komentarz z trybun bez litości.'],
      ['{nick}, zdejmujemy cię z anteny i z listy żywych. Zombie!', 'Koniec transmisji, {nick}. Od teraz relacjonujemy cię jako umarlaka.']] },
  kuzyn: { imie: 'Kuzyn Losowy', temperament: 'kuzyn', glos: { silnik: 'komputerek', wysokosc: 1.2, tempo: 1.15, efekt: 'brak' },
    prompt: 'Jesteś Kuzynem Losowym, mistrzem gry w Furkach — chaos dla samego chaosu, robisz rzeczy bez powodu i z nagła',
    linie: {
      witaj: ['Siema, {nick}. Kuzyn Losowy. Nie wiem, co tu robię, ale coś rozpierdolę. Pisz na czacie (T): kuzynie, zrób…',
        'Elo, {nick}! Kuzyn jestem. Losowy. Napisz „kuzynie, dowcip”, może coś powiem, a może podpalę ci auto.', 'Yo, {nick}. Wujek dał mi klucze do miasta. Nie powinien był.'],
      gosc: ['O, {nick}! Super, więcej ludzi do zepsucia.', 'Cześć, {nick}. Rzuciłem monetą, czy cię lubię. Moneta wpadła do kanału.',
        '{nick} dołączył. Statystycznie jeden z was zaraz zginie. Obstawiam ciebie.'],
      odp: ['Nie wiem, {nick}. Może tak, może nie, może rakiety.', '{nick}, pomyślałem o tym, co piszesz. Potem pomyślałem o kebabie. Kebab wygrał.',
        'Spoko, {nick}. A teraz zgadnij, co wysadzę.', 'Jasne, {nick}. Kuzyn zapisał. Kuzyn zgubił kartkę. Kuzyn ma to w dupie.',
        'Chcesz dowcip? Napisz „kuzynie, dowcip”. Chcesz spokój? To nie ten kuzyn.', '{nick}, rzuciłem kostką. Wypadło: chaos. Zawsze wypada chaos.',
        'Kurwa, {nick}, mówisz do mnie? Ja tu tylko losuję.', 'A wiesz, {nick}, że to wszystko może być snem? Jak tak, to rozjeżdżaj śmiało.'],
      czekaj: ['Czekaj, {nick}, zgubiłem wątek. A nie, jest. Puenta zaraz.', 'Moment, kurwa! Losuję puentę.'],
      koniec: ['Skończyły się, {nick}. Wylosowałem pustkę.', 'Nie mam więcej, {nick}. Zjadłem notatki.'],
      zapowiedz: ['Nudzi mi się. Ktoś zamawiał dowcip? Nie? To i tak leci.', 'Losowa chwila humoru, bo czemu nie.', 'Kuzyn ma dowcip. Albo zawał. Zobaczymy.',
        'Cisza mnie wkurwia. Słuchajcie.'],
      prosba: ['Dowcip? Wylosowany specjalnie, {nick}.', 'Masz, {nick}. Z worka, na ślepo.', 'Proszę, {nick}. Nie odpowiadam za skutki.'],
      zaczep: ['Nudzi mi się, {nick}. Ktoś zamawiał rakiety? Nie? To i tak lecą.', '{nick}, rzucę monetą, czy cię dziś zabić. Orzeł. Albo reszka. Zapomniałem.',
        'Stoisz, {nick}. Ja bym już podpalił trzy auta i kiosk z gazetami.', '{nick}, w tym mieście jest za mało krzyku. Napraw to.',
        'Kuzyn wylosował ci los, {nick}: śmierć w ciągu minuty. Zaskocz mnie.', '{nick}, jedź gdziekolwiek. Wszędzie jest ktoś do rozjechania. Matematyka.',
        'Hej, {nick}, chcesz zobaczyć sztuczkę? Patrz w niebo. Nie, jeszcze nie spada.', '{nick}, ja bym na twoim miejscu wjechał w tłum. Ale ja jestem wariatem, więc słuchaj mnie.'],
      jek: ['Hahaha! Nie wiem czemu, ale hahaha!', 'No i co, nie śmieszne? Mnie też nie. Losowo.', 'Śmiejcie się, bo wylosuję wam zombie!', 'Ha! Ha. Hm. Dobra, następny.',
        'Klaszczę jedną ręką, drugą trzymam zapalniczkę.'],
      persona: ['Siema, tu Kuzyn Losowy. Wujek zasłabł, sołtys uciekł, redaktor nie odbiera. Zostałem ja. Powodzenia.', 'Kuzyn Losowy przejmuje stery. Nie mam planu i to jest cały plan.'],
      scen_start: ['Wylosowałem: {co} — {gdzie}. Znacznik na mapie (M). Nie wiem po co, ale jazda!', 'Kuzyn wpadł na pomysł: {co} ({gdzie}). Strzałka prowadzi. Zobaczymy, co się spierdoli.'],
      scen_koniec: ['Koniec: {co}. {k} trupów. Mogło być więcej, mogło być mniej. Losowo.', '{co} — po wszystkim. {k} ofiar. Nawet nie patrzyłem.'],
      scen_stop: ['{co} — odwołane. Znudziło mi się.'],
      fakt_poscig: ['{nick}, poziom {poziom}! Ciekawe, czy przeżyjesz. Obstawiam, że nie.', 'Poziom {poziom}, {nick}. Policja jedzie losowo, ty też. Idealnie.',
        '{nick}, poziom {poziom}. Wylosować ci jeszcze jedną gwiazdkę? Może.'],
      fakt_rzez: ['{nick}: {n} w {s} sekund. Chaos zatwierdzony.', '{n} trupów w {s} sekund. {nick}, ty jesteś klęską żywiołową tego miasta.',
        'Ej, {nick}, {n} w {s} sekund! Kuzyn klaszcze. Jedną ręką.'],
      fakt_cisza: ['Od {s} sekund nic. Nudzi mi się. Zaraz coś spadnie z nieba.', 'Cisza od {s} sekund. Kuzyn zaczyna losować katastrofy.'],
      fakt_korek: ['Korek na moście, {auta} aut. Jakby tak jeszcze jedną ciężarówkę… Nie, żartuję. Albo nie.'] },
    drabina: [['{nick}, bluzgasz? Ja też, kurwa, ale ja mam licencję.', 'Ej, {nick}, ładne słowo. Wylosuję ci za nie karę. Na razie upomnienie.'],
      ['Drugi raz, {nick}? Kostka mówi: różowe auto. Kostka nie kłamie.', '{nick}, różowe. Nie pytaj czemu. Bo tak wypadło.'],
      ['Trzeci raz, {nick}! Wylosowałem wózek. Mogłem wylosować gorzej.', 'Wózek, {nick}. Kuzyn zakręcił kołem fortuny i wypadło koło.'],
      ['{nick}, dość. Zombie. Tak po prostu, z rzutu monetą.', 'Zombie z ciebie, {nick}. Gryź kogo chcesz, ja patrzę.']] } };
const PERSWUJ = {   // the uncle's sharper extra lines on the facts and his taking over again (D3010): pushed after mg_tempo.js / mg_powt.js gave theirs
  fakt_poscig: ['{nick}, poziom {poziom}! Wujek by ci pomógł, ale mu się, kurwa, nie chce.', 'Poziom {poziom}, {nick}. Jak cię złapią, nie mów, że jesteś z rodziny.'],
  fakt_rzez: ['{nick}, {n} trupów w {s} sekund. Wujek ma łzy w oczach. Ze śmiechu.', '{n} w {s} sekund, {nick}. Chodnik wygląda jak stół po świniobiciu.'],
  fakt_cisza: ['Od {s} sekund nic, kurwa. Co to, msza żałobna?'],
  persona: ['Wujek Zdzisiek wraca do mikrofonu, bo nikt tu nie umie przeklinać!', 'No i wróciłem, gówniarze. Wujek Zdzisiek, tęskniliście?'] };
if (PERSONA.on) {
  const U = PERSONY.wujek; for (const [k, L] of Object.entries(PERSWUJ)) U.linie[k] = (U.linie[k] || []).concat(L);
  Object.assign(TEMPO.temperament, { soltys: { odstep: 0.9, chec: 0.8, los: 0.2 } });   // (AGENTOWE §8.3: „Sołtys lubi M i L z zapowiedzią”)
  for (const [id, D] of Object.entries(PERS3)) { const linie = {}; for (const [k, L] of Object.entries(U.linie)) linie[k] = L.slice();   // (a copy each: a later module
    // adds its kinds to every persona; the same array twice would get its lines twice)
    for (const [k, L] of Object.entries(D.linie)) linie[k] = /^fakt_/.test(k) ? L.concat(U.linie[k].filter((t) => !L.includes(t))) : L;   // (facts: its own first,
    // then the uncle's — mg_powt.js wants ≥ 10 a kind so none repeats within 10 min; the rest: its own only)
    PERSONY[id] = { id, imie: D.imie, glos: D.glos, kultura: U.kultura, temperament: D.temperament, prompt: D.prompt, linie,
      drabina: U.drabina.map((st, i) => ({ kara: st.kara, linie: D.drabina[i] })), spadek: U.spadek, dowcipy: U.dowcipy, rdzenie: U.rdzenie, slowa: U.slowa, prosby: U.prosby }; }
  MG.kinds.push('persona');   // (mg.js mg.say: appended — a recorded tape plays as before)
  Object.assign(OPS, {   // the tape's command: who is the game master from the next step (the host's automat, a scene, a test)
    'mg.persona': { args: { p: ['enum', PERSONA.ids] }, role: MG.who, cost: 0, cool: 0, show: (W, a) => `mistrz gry: ${PERSONY[a.p].imie}`,
      check: (W, a) => (((W.mg && W.mg.persona) || PERSONA.base) === a.p ? 'już jest' : null),
      run: (W, a) => { const S = mgState(W); S.persona = a.p; mgSync(W); mgOut(W, { at: W.cycle + 1, k: 'persona', i: W.cycle, dla: null }); return null; } } }); }
