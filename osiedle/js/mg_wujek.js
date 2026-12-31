// @furki rank=882 core
// @furki export=PERSONY
// furki — Z313 (D290, D292; docs/AGENTOWE-FURKI.md v2 §5): the game master's personas AS DATA — the code (mg.js, mg_auto.js) reads them and
// never holds a line of its own. Michał 19.12 00:58: „taki dobry wujek »nie używaj takich brzydkich słów gówniarzu, bo powiem matce!«”.
// A persona: its name; its voice for the reader (glos — the hook for Z312's Komputerek, view_czat.js voiceSay); its lines by kind, each a
// template with {nick} (a player's name, cleaned); the swear ladder (drabina: one step per offence in the window, the step's lines and the
// punishment it MARKS for later — MG5 does the punishing, MG1 only words); the joke timing (dowcipy: reading speed, the pause before the
// punchline, the quiet before he starts on his own); the swear stems (rdzenie, matched after mg_auto.js mgNorm) and whole words (slowa).
// Grube jak na weselu — not a kids' game (Michał 19.12; D251): no names of real people outside the table, nothing else held back.
const PERSONY = {
  wujek: { id: 'wujek', imie: 'Wujek Zdzisiek', glos: { silnik: 'komputerek', wysokosc: 0.8, tempo: 0.92, efekt: 'wesele' },
    kultura: 'gada',   // (D253: pilnuje / gada / bez — „gada”: the ladder's words and its marks, no punishment; MG5 adds the punishing)
    linie: {
      witaj: ['No siema, {nick}! Wujek Zdzisiek jestem, pilnuję tu porządku. Jak coś, piszcie na czacie, T. A jak kto bluźni — powiem matce.',
        'O, {nick} przyszedł! Siadaj, siadaj. Wujek Zdzisiek, z wesela was znam. Napisz „wujek, dowcip”, to coś opowiem.',
        'Dzień dobry, {nick}. Zdzisiek, brat matki. Jeździj ostrożnie, ludzi rozjeżdżaj kulturalnie, a na czacie — bez bluzgów.'],
      gosc: ['O, {nick} dojechał! Patrzcie go, jaki wystrojony. Siadaj, zaraz będą suchary.', 'Witamy {nick}! Tylko bez przekleństw mi tu, bo powiem matce.',
        '{nick}, chodź tu do wujka! Dobrze, że jesteś, bo ci tutaj nie mają poczucia humoru.'],
      odp: ['Co mówisz, {nick}? Wujek słucha, ale nie rozumie. Polej, to pogadamy.', 'No, {nick}, ładnie piszesz. Matka by była dumna. Prawie.',
        'Ja w twoim wieku, {nick}, to już miałem malucha i dwie teściowe.', 'Uhm. Uhm. A dowcip chcesz? Napisz „wujek, dowcip”.',
        '{nick}, ty mi tu nie filozofuj, tylko jedź. Ludzie sami się nie rozjadą.', 'Dobrze gada! Dajcie mu wódki. Znaczy — kompotu.',
        'A wiesz, {nick}, że twój ojciec na weselu tak samo gadał? Potem spał w szatni.', 'Hehe. No. Tak. Nie wiem, o co chodzi, ale się zgadzam.'],
      czekaj: ['Czekaj, {nick}, jeszcze nie skończyłem! Nie przerywa się wujkowi w pół dowcipu.', 'Spokojnie, spokojnie, puenta zaraz będzie!'],
      koniec: ['Skończyły mi się, {nick}. Wszystkie już słyszeliście. Przyjdźcie jutro, coś wymyślę.',
        'Nie mam więcej, {nick}. Wujek wypstrykany jak kapsel.'],
      zapowiedz: ['Cisza jakaś… To ja wam coś opowiem.', 'Nudno się zrobiło. Słuchajcie, taka historyjka.', 'Uwaga, uwaga, wujek ma dowcip!',
        'A znacie ten? Nie znacie. To słuchajcie.'],
      prosba: ['Dowcip? Proszę bardzo, {nick}.', 'Dla ciebie, {nick}, zawsze. Słuchaj.', 'No to słuchajcie, specjalnie dla {nick}.'],
      // Z335 (D346): the bridge blocked by your abandoned bus or truck — {most} the bridge (nominative), {auta} „3 auta”, {czas} „od 40 sekund”
      korek_autobus: ['No pięknie, {nick}. Autobus zastawił {most}, a za nim w kolejce {auta}. Pierwszy raz widzę, żeby komunikacja miejska kogoś zatrzymała.',
        '{most} stoi {czas}, bo ktoś porzucił autobus. {nick}, rozkład jazdy i tak był fikcją, ale ty go dobiłeś.',
        'Kierowca autobusu dał nogę, a na moście w kolejce {auta}. Teraz wszyscy jadą na gapę, {nick}. Nigdzie.'],
      korek_ciezarowka: ['Ciężarówka na środku mostu, {most} zastawiony, w kolejce {auta}. {nick}, w transporcie to się nazywa dostawa pod same drzwi.',
        '{most} stoi {czas}, bo ktoś porzucił ciężarówkę. Ciekawe kto, {nick}. Ciekawe kto.',
        'Ciężarówka bez kierowcy, za nią {auta} i ani jednego cierpliwego. Pięknie ci wyszło, {nick}. Matka by się wstydziła.'],
      korek_betoniarka: ['Ratusz obiecał trwałe rozwiązanie problemu przejazdu przez most. Beton już wiąże.',
        '{most} zablokowany betoniarką {czas}, w kolejce {auta}. {nick}, jak to zastygnie, to będziemy mieli nowy pomnik.'],
      // v273e (D1661): his first taunt, ~20 s into the game (mg_auto.js mgZaczep) — so a new player feels him before the first poll; v273g (D1688): {nick}
      // only as a vocative (solo with no name it is „kolego”, mg.js mgNickTy); v273h (D1701): the point first — said briefly it keeps it (z341_mowa_test)
      zaczep: ['{nick}, wujek patrzy. Dwadzieścia sekund i jeszcze nikogo nie przejechałeś? Za moich czasów to już była stypa.',
        'Ej, {nick}! Myślisz, że wujek śpi? Wujek nigdy nie śpi. Wujek pije i patrzy.',
        'No i co tak stoisz, {nick}? Miasto samo się nie rozpieprzy. Ruszże się, matka dzwoniła.',
        '{nick}, w wojewódzkim mają dziś wolne łóżka. Szkoda, żeby się zmarnowały.',
        'Proboszcz pytał, czy w niedzielę będzie z kogo zbierać na tacę. Powiedziałem, że to zależy od ciebie, {nick}.',
        'Jedziesz, {nick}, jedziesz… A grabarz już ostrzy łopatę. Nie zawiedź człowieka, ma dzieci na utrzymaniu.',
        'Wujek pilnuje porządku, {nick}. Ale jak nikt nie patrzy, możesz trochę porozjeżdżać. Wujek nic nie widział.',
        '{nick}, ubezpieczyciel dzwonił. Pytał, czy ty to na serio. Powiedziałem, że dopiero się rozgrzewasz.'],
      jek: ['He, he, he! No dobre, nie? Brawa!', '(publiczność jęczy) No co? Dobry był!', 'Hehehe… Ja się zawsze z tego śmieję.',
        'Ba-dum-tss! Oklaski, proszę!', 'Hłe, hłe! Nikt? Nic? No trudno.', 'Ech, młodzież. Nie zrozumieli.'] },
    drabina: [   // (one step per swear in the window — the 4th and later stay on the last step)
      { kara: null, linie: ['Ej, {nick}, gówniarzu! Nie używaj takich brzydkich słów, bo powiem matce!',
        '{nick}! Co to za język? Matka cię tego uczyła? Bo powiem jej!', 'Ty, {nick}, gówniarzu, buzię to ci mydłem umyję! Bo powiem matce!'] },
      { kara: 'rozowe', linie: ['Drugi raz, {nick}? Dzwonię do matki. Już wybieram numer. Na razie będziesz jeździł różowym, zapamiętaj.',
        '{nick}, ja ostrzegałem. Matka już wie. Różowe auto ci się należy.'] },
      { kara: 'wozek', linie: ['Trzeci raz, {nick}! Matka kazała cię posadzić na wózek. Ja tylko wykonuję.',
        'No i masz, {nick}. Za takie słowa to na wózek, jak dziadek Zenek po weselu.'] },
      { kara: 'zombie', linie: ['{nick}, ja już nie mam siły. Ksiądz proboszcz też nie. Zombie z ciebie będzie, gówniarzu.',
        'Dosyć tego, {nick}! Z takim pyskiem to tylko między umarlaków. Matka płacze.'] }],
    spadek: 5 * 60,   // (s of game time: the ladder drops one step every 5 min without a swear — D253)
    dowcipy: { czyt: 14, min: 2.5, max: 14, pauza: 1.6, krotka: 0.8, puentaMin: 2.5, puentaMax: 6, jek: 1.2, krotkie: [18, 83, 124, 145, 147, 175, 193, 194],
      start: 60, cisza: 120, odstep: 240, odp: 6, zaczep: 20, zaczepGap: 8 },   // (s: reading 14 chars/s; quiet 2 min, a joke of his own at most every 4 min;
    // a reply at most every 6 s; v273e, D1661: his first taunt 20 s in, 8 s after his last act — mg_auto.js mgZaczep)
    rdzenie: ['kurw', 'chuj', 'huj', 'pierdol', 'pierdal', 'jeb', 'pizd', 'skurw', 'spierd', 'zajeb', 'wyjeb', 'dziwk', 'fuck', 'cwel'],
    slowa: ['korwa', 'korwo', 'korwy', 'suka', 'suko', 'suki', 'cipa', 'cipo', 'cipe', 'cipy', 'kutas', 'kutasie', 'fiut', 'fiucie', 'dupek', 'chuja', 'shit'],
    prosby: ['dowcip', 'dowcipa', 'kawal', 'kawala', 'suchar', 'suchara', 'zart', 'zarcik', 'opowiedz', 'smieszn'] } };
