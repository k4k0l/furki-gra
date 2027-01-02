// @furki rank=1884 view
// furki — Z460 / Z431 (zmapa, D920–D925; Michał 27.12: „Karta Mapy pełnoekranowej jest kompletnie skopana... podpisów jest tyle, że mapa się
// skurczyła i literki legendy są w ogóle nieczytelne! Przemyśl to jeszcze raz!”, 26.12: „potrzebne też jest jakieś miejsce na opis, bo nie mam
// pojęcia co znaczą te literki”; audyt docs/audyt-ui-2612/AUDYT-UI.md §4.2): THE ONE LIST of what the whole map (M) shows. A row per kind of
// mark — its name, what it is (co), what to do there (jak), its icon (the same drawing the map uses), whether its place gets a label on the
// map and whether Tab stops at it; and the places of this board, each of a kind, gathered from the modules that own them (the board's data,
// the jobs, the kit, the events, the modes, the spawn points…). The map, the side panel and the legend are drawn from these rows only
// (view_mapa.js, view_mapa_rys.js), so they cannot disagree; mapa_test.js fails when a mark on the map has no row. Drawing only.
const MAPAIK = {   // the icons: (c, x, y, s) on a 2D context, centred, s its radius — the map's own marks
  disc: (col, ring = MINICOL.bg) => (c, x, y, s) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, s * 0.75, 0, Math.PI * 2); c.fill(); c.strokeStyle = ring;
    c.lineWidth = Math.max(1, s * 0.2); c.stroke(); },
  box: (col, edge = '#f2ead8') => (c, x, y, s) => { c.fillStyle = col; c.fillRect(x - s * 0.8, y - s * 0.6, s * 1.6, s * 1.2); c.strokeStyle = edge; c.lineWidth = Math.max(1, s * 0.12);
    c.strokeRect(x - s * 0.8, y - s * 0.6, s * 1.6, s * 1.2); },
  ev: (k) => (c, x, y, s) => (typeof miniEvIcon === 'function' ? miniEvIcon(c, k, x, y, s * 0.85) : MAPAIK.disc('#ffffff')(c, x, y, s)),
  job: (k) => (c, x, y, s) => (typeof miniJobIcon === 'function' ? miniJobIcon(c, k, x, y, s * 0.6) : 0),
  zaw: (k) => (c, x, y, s) => (typeof zawIcon === 'function' ? zawIcon(c, k, x, y, s * 0.6) : 0),
  me: (c, x, y, s) => { c.fillStyle = MINICOL.me; c.strokeStyle = MINICOL.bg; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.65, y + s * 0.7);
    c.lineTo(x, y + s * 0.3); c.lineTo(x - s * 0.65, y + s * 0.7); c.closePath(); c.stroke(); c.fill(); },
  cone: (c, x, y, s) => { c.fillStyle = 'rgba(150,190,255,0.5)'; c.beginPath(); c.moveTo(x - s * 0.7, y + s * 0.6); c.arc(x - s * 0.7, y + s * 0.6, s * 1.5, -1.2, -0.3);
    c.closePath(); c.fill(); c.fillStyle = CONEDOT.cold; c.beginPath(); c.arc(x - s * 0.7, y + s * 0.6, s * 0.3, 0, Math.PI * 2); c.fill(); },
  ringE: (c, x, y, s) => { c.strokeStyle = MINICOL.bg; c.lineWidth = Math.max(2, s * 0.5); c.beginPath(); c.arc(x, y, s * 0.6, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = MINICOP.empty; c.lineWidth = Math.max(1, s * 0.22); c.stroke(); },
  dashRing: (col) => (c, x, y, s) => { c.strokeStyle = col; c.lineWidth = 2; c.setLineDash([3, 3]); c.beginPath(); c.arc(x, y, s * 0.75, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); },
  sq: (col, k = 0.5) => (c, x, y, s) => { c.fillStyle = col; c.fillRect(x - s * k, y - s * k, s * 2 * k, s * 2 * k); },
  diamond: (col, edge = 'rgba(10,14,20,0.9)') => (c, x, y, s) => { c.fillStyle = col; c.strokeStyle = edge; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - s * 0.75);
    c.lineTo(x + s * 0.75, y); c.lineTo(x, y + s * 0.75); c.lineTo(x - s * 0.75, y); c.closePath(); c.fill(); c.stroke(); },
  line: (col, dash, edge = 'rgba(14,10,8,0.9)') => (c, x, y, s) => { c.lineCap = 'butt'; c.strokeStyle = edge; c.lineWidth = Math.max(3, s * 0.55); c.beginPath(); c.moveTo(x - s, y);
    c.lineTo(x + s, y); c.stroke(); c.strokeStyle = col; c.lineWidth = Math.max(1.5, s * 0.25); if (dash) c.setLineDash([s * 0.45, s * 0.3]); c.stroke(); c.setLineDash([]); },
  glyph: (ch, col) => (c, x, y, s) => { c.font = `800 ${Math.max(12, Math.round(s * 1.5))}px Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3;
    c.strokeStyle = 'rgba(14,10,8,0.9)'; c.fillStyle = col; c.strokeText(ch, x, y); c.fillText(ch, x, y); c.textBaseline = 'alphabetic'; },
  fork: (c, x, y, s) => { c.lineCap = 'round'; for (const [w, col] of [[Math.max(3.5, s * 0.5), 'rgba(14,10,8,0.95)'], [Math.max(1.6, s * 0.22), '#fff0b0']]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x - s * 0.9, y + s * 0.5); c.lineTo(x + s * 0.9, y + s * 0.5); c.moveTo(x - s * 0.2, y + s * 0.5);
    c.lineTo(x + s * 0.8, y - s * 0.6); c.stroke(); } },   // (the map's fork, view_railsw.js — drawn, not a font's ⑂: Chrome on Windows has none)
  wlaz: (c, x, y, s) => { c.fillStyle = '#0a0806'; c.beginPath(); c.arc(x, y, s * 0.6, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#ffd890'; c.lineWidth = Math.max(1.5, s * 0.25);
    c.stroke(); },   // (Z239: an open manhole — a dark hole, the light ring of its shaft)
  wlazPsy: (c, x, y, s) => { c.fillStyle = '#0a0806'; c.beginPath(); c.arc(x, y, s * 0.6, 0, Math.PI * 2); c.fill(); c.lineWidth = Math.max(2, s * 0.3);
    c.strokeStyle = '#ff5a5a'; c.beginPath(); c.arc(x, y, s * 0.75, Math.PI / 2, Math.PI * 1.5); c.stroke(); c.strokeStyle = '#5a8cff'; c.beginPath();
    c.arc(x, y, s * 0.75, -Math.PI / 2, Math.PI / 2); c.stroke(); },   // (Z285: one a police car watches — its ring half red, half blue)
  castle: (c, x, y, s) => { c.fillStyle = '#e03a3a'; c.fillRect(x - s * 0.6, y - s * 0.3, s * 1.2, s * 0.9); c.fillStyle = '#f0c030'; c.fillRect(x - s * 0.3, y - s * 0.8, s * 0.6, s * 0.45); } };
const mapaMini = (k, d) => (typeof MIEJSCEV === 'object' && MIEJSCEV.mini[k]) || d;   // (view_miejsce.js: the plots' colours on the map)
// The rows. nazwa: the legend's word; co / jak: the panel's two sentences (a string, or a function of the place); et: the place's short name is a
// label on the map (by priority pr — lower first); tab: Tab and a click stop at it. Kinds of the moving marks (you, the police…) only explain.
const mapaWarsz = () => typeof WARSZ === 'object' && WARSZ.on && MAPCAP.city;   // Z413 (zcombo, D1333): the bay is Mietek's workshop too (warsztat.js)
const MAPAKIND = {
  ty: { nazwa: 'ty', ik: MAPAIK.me, co: 'Strzałka to Ty — wskazuje, w którą stronę jedziesz albo idziesz.', jak: 'Pulsujący krąg wokół niej pomaga się znaleźć na dużej mapie.' },
  gracz: { nazwa: 'inny gracz', ik: MAPAIK.disc('#ffb070'), co: 'Kropka w kolorze gracza: drugi gracz albo bot (czerwony).', jak: 'Daleki gracz trzyma się brzegu mapki w rogu — jedź w tę stronę.' },
  policja: { nazwa: 'policja', ik: MAPAIK.disc(MINICOP.patrol, MINICOP.rim), co: 'Radiowóz z załogą; miga na czerwono i niebiesko, gdy Cię ściga. Jasnoniebieska kropka to policjant pieszo.',
    jak: 'Gwiazdki znikają, gdy zgubisz pościg albo przemalujesz auto w lakierni.' },
  radiowoz: { nazwa: 'pusty radiowóz', ik: MAPAIK.ringE, co: 'Szary pierścień: radiowóz bez załogi, zaparkowany.',
    jak: 'Możesz go ukraść (E przy drzwiach) — wtedy masz syrenę i zlecenia K: pościg za skradzionym autem z bandytami (taranuj, aż stanie, i zakuj ich pieszo).' },
  stozek: { nazwa: 'wzrok policji', ik: MAPAIK.cone, co: 'Klin to pole widzenia policjanta albo radiowozu (tylko w pościgu); czerwony — właśnie Cię widzi.',
    jak: 'Schowaj się poza kliny, a policja straci Twój ślad.' },
  torba: { nazwa: 'torba', ik: MAPAIK.sq('#e9b43a', 0.55), co: 'Torba w grze o torbę — złoty kwadrat.', jak: 'Podnieś ją i dowieź; gdy ją niesiesz, Twoja strzałka jest torbą.' },
  cel: { nazwa: 'cel zlecenia', ik: MAPAIK.dashRing('#ffb347'), co: 'Pomarańczowy krąg i nitka po ulicach: dokąd prowadzi Twoje zlecenie.',
    jak: 'Jedź po nitce; strzałka przy Tobie mówi, ile zostało.' },
  wskazowka: { nazwa: 'wskazówka', ik: MAPAIK.dashRing('#9fe0a0'), co: 'Przerywany krąg: ostatnia podpowiedź (gdzie kogoś widziano).', jak: 'Podjedź tam i rozejrzyj się.' },
  pociag: { nazwa: 'pociąg', ik: MAPAIK.line(MINICOL.ink, false), co: 'Jasna kreska na torze to jadący pociąg kolejki.', jak: 'Wsiadasz na peronie klawiszem E przy żółtym znaku drzwi.' },
  skrzynka: { nazwa: 'skrzynka', ik: MAPAIK.sq('#c98a2e', 0.4), co: 'Mały pomarańczowy kwadrat: skrzynka z bronią albo amunicją.', jak: 'Najedź albo podejdź — zawartość bierzesz od razu.' },
  kadr: { nazwa: 'Twój kadr', ik: (c, x, y, s) => { c.strokeStyle = 'rgba(255,241,220,0.8)'; c.lineWidth = 1; c.strokeRect(x - s, y - s * 0.65, s * 2, s * 1.3); },
    co: 'Jasna ramka: to, co teraz widać na ekranie.', jak: 'Oddalasz i przybliżasz kamerę klawiszami − i =.' },
  oko: { nazwa: 'kamera Oka', ik: MAPAIK.glyph('+', '#ffb347'), co: 'Krzyżyk: środek wolnej kamery (Oko, F2).',
    jak: 'W Oku kliknij w mapę — kamera przeskoczy w to miejsce; Spacja wraca nad Ciebie.' },
  stacja: { nazwa: 'stacja kolejki', ik: MAPAIK.disc(MINICOL.station), et: true, pr: 6, tab: true, co: 'Peron kolejki nad ulicami.',
    jak: 'Wejdź po schodach na peron i wsiądź klawiszem E przy żółtym znaku drzwi; kolejka objeżdża miasto.' },
  lakiernia: { nazwa: 'lakiernia', ik: MAPAIK.disc(MINICOL.spray), et: true, pr: 3, tab: true, co: mapaWarsz() ? 'Lakiernia i warsztat u Mietka: nowy kolor, nitro, pancerz, bomba w aucie.' : 'Lakiernia: tu auto dostaje nowy kolor.',
    jak: 'W pościgu wjedź do środka i postój chwilę — gwiazdki znikają, a auto ma nowy lakier.'
      + (mapaWarsz() ? ' Stań w środku — Mietek pokaże, co ma (◀ ▶, strzał kupuje).' : '') },
  komisariat: { nazwa: 'komisariat', ik: MAPAIK.disc(MINICOL.police), et: true, pr: 3, tab: true, co: 'Komisariat policji (niebieski budynek) — stąd wyjeżdżają radiowozy.',
    jak: 'W pościgu trzymaj się od niego z daleka; przed nim stoją puste radiowozy do wzięcia.' },
  jednostka: { nazwa: 'jednostka wojskowa', ik: MAPAIK.disc('#8fa05a'), et: true, pr: 3, tab: true, co: () => `Jednostka wojskowa za murem z drutem: koszary, hangar, plac apelowy, czołg${typeof HELIL === 'object' && HELIL.on ? ', śmigłowiec na lądowisku' : ''}.`,
    jak: () => 'Brama jest od ulicy — wejście na teren podnosi alarm i żołnierzy.' + (typeof HELIL === 'object' && HELIL.on ? ' Śmigłowcem (E) polecisz nad miasto: ↑ start, '
      + 'spacja w dół; paliwa na ok. minutę lotu — skończy się nad jego lądowiskiem, to wyląduje, gdzie indziej — wybuchnie (Z490).' : '') },   // (v281g: the helicopter)
  baza: { nazwa: 'baza służb', ik: MAPAIK.disc('#b0a080'), et: true, pr: 3, tab: true, co: (p) => `${p.name}: stąd wyjeżdżają wozy służb.`,
    jak: (p) => (/MPO/.test(p.name || '') && typeof ZAWMPO === 'object' && ZAWMPO.on   // Z370 (zp1, D1125): the depot's own jobs
      ? 'Z bazy MPO wyjeżdżają śmieciarka i zamiatarka: wyciągnij kierowcę, wsiądź i wciśnij K — kurs po kubłach albo sprzątanie ulicy.'
      : 'Radiowozy, wozy strażackie i karetki ruszają stąd do zgłoszeń.') },
  deptak: { nazwa: 'deptak', ik: MAPAIK.disc('#e8c27a'), et: true, pr: 4, tab: true, co: 'Deptak — ulica tylko dla pieszych, z ławkami i kawiarniami.',
    jak: 'Na wjazdach stoją ciężkie donice: zwykłe auto się odbije, przesunie je ciężarówka, a granat albo rakieta rozbije w gruz (scenka „deptak-donice”).' },
  ogrodki: { nazwa: 'ogródki kawiarni', ik: MAPAIK.disc('#e8c27a'), et: true, pr: 5, tab: true, co: 'Ogródki kawiarni: stoliki, ludzie przy nich, parasole.',
    jak: 'Parasole odfruwają, gdy coś w nie uderzy; trampoliny w ogródkach wyrzucają w górę.' },
  plaza: { nazwa: 'plaża', ik: MAPAIK.disc(MINICOL.sand), et: true, pr: 4, tab: true, co: 'Plaża z promenadą i molo.',
    jak: 'Ludzie leżą na kocach i siedzą na ławkach; autem w piasku łatwo ugrzęznąć.' },
  marina: { nazwa: 'marina', ik: MAPAIK.disc(MINICOL.teak), et: true, pr: 4, tab: true, co: 'Marina: pomosty nad zatoką.', jak: 'Pomosty prowadzą nad wodę — autem ostrożnie, z pomostu łatwo wpaść.' },
  pomost: { nazwa: 'pomost z motorówką', ik: MAPAIK.disc(MINICOL.teak, '#2f86c8'), et: true, pr: 5, tab: true,   // Z117 (zplan, D1160): the port's jetty (water_city.js)
    co: (p) => `${p.full || 'Pomost'}: przy nim cumuje motorówka, poza pasem promu.`, jak: 'Stań na nabrzeżu przy pomoście i wciśnij E — wsiadasz do motorówki; E na wodzie przy pomoście — wysiadasz na nabrzeże.' },
  prom: { nazwa: 'terminal promu', ik: MAPAIK.box('#1a140e', '#ffb347'), et: true, pr: 5, tab: true,   // zprom (D1191): the ferry's slips and their departures boards (view_prom.js)
    co: (p) => `${p.full || 'Terminal promu'}: prom na drugi brzeg; przy rampie tablica odjazdów — bursztynowe cyfry liczą sekundy do odpływu.`,
    jak: 'Wjedź na pokład, póki rampa jest opuszczona. Tablica pokazuje „ODPŁYWA ZA … s” albo „NASTĘPNY ZA … s” — jeśli nie zdążysz, jedź przez most.' },
  boje: { nazwa: 'boje', ik: MAPAIK.disc('#c8382a', '#2f8a4e'), tab: true, co: 'Para boi (czerwona i zielona) przy wejściu do basenu portu albo suchego doku.',
    jak: 'Wpłyń motorówką między nimi; uderzona boja przechyla się, odpływa na łańcuchu i wraca na miejsce.' },
  taxi: { nazwa: 'postój taxi', ik: MAPAIK.job('taxi'), tab: true, co: 'Postój taksówek (żółty kwadrat z T).', jak: 'Wsiądź do taksówki (E) i wciśnij K: zlecenie — zawieź pasażera tam, gdzie chce.' },
  pizza: { nazwa: 'pizzeria', ik: MAPAIK.job('pizza'), tab: true, co: 'Pizzeria (kawałek pizzy przy jej drzwiach).', jak: 'Wsiądź do auta pizzy i wciśnij K: zlecenie — rozwieź pizzę na czas.' },
  szpital: { nazwa: 'szpital', ik: MAPAIK.zaw('szpital'), et: true, pr: 3, tab: true, co: 'Szpital (biały kwadrat z czerwonym krzyżem) — tu karetka wiezie rannych.',
    jak: () => 'W karetce, wozie strażackim, lawecie albo radiowozie wciśnij K: zgłoszenie od dyspozytora.'
      + (typeof ZAWMPO === 'object' && ZAWMPO.on ? ' Też w śmieciarce, zamiatarce, walcu i autobusie.' : '') + mapaHow() },
  zlom: { nazwa: 'złomowisko', ik: MAPAIK.zaw('zlom'), et: true, pr: 3, tab: true, co: 'Złomowisko — tu laweta zwozi wraki.',
    jak: () => 'W lawecie wciśnij K: zgłoszenie — zabierz wrak i przywieź go tutaj.' + mapaHow() },
  centrum: { nazwa: 'centrum handlowe', ik: MAPAIK.box('#7fa8c8'), et: true, pr: 2, tab: true, co: (p) => `Centrum handlowe ${p.full || ''} z parkingiem na spadzie.`.replace('  ', ' '),
    jak: 'Puszczony wózek z parkingu zjeżdża po spadzie; przed wejściem budki z hot-dogami (kiełbaski!).' },
  stadion: { nazwa: 'stadion', ik: MAPAIK.box(mapaMini('stadion', '#4f8a46')), et: true, pr: 2, tab: true, co: 'Stadion: trybuny dookoła zielonego boiska, brama w trybunie zachodniej.',
    jak: 'Kibice robią falę, nocą świecą jupitery; przy bramie budka z hot-dogami.' },
  boisko: { nazwa: 'boisko', ik: MAPAIK.box(mapaMini('boisko', '#4f8a46')), et: true, pr: 2, tab: true, co: 'Boisko jak na pierwszym osiedlu: murawa, bramki, siatka z dziurą od południa.',
    jak: 'Sześciu chłopaków gra w piłę — kopnij ją, wjedź zderzakiem albo wbij gola; wybitą piłkę jeden przynosi przez dziurę w siatce.' },   // Z516 (v281i, D2566)
  wesole_miasteczko: { nazwa: 'wesołe miasteczko', ik: MAPAIK.box(mapaMini('wesole_miasteczko', '#c89a5a')), et: true, pr: 2, tab: true,
    co: 'Wesołe miasteczko: diabelski młyn i karuzela się kręcą.', jak: 'W środku dmuchany zamek i trampolina — wyrzucają w górę; obok budka z hot-dogami.' },
  klub: { nazwa: 'klub', ik: MAPAIK.box(mapaMini('klub', '#5a2a5a')), et: true, pr: 2, tab: true, co: 'Klub z szyldem nad drzwiami.',
    jak: 'Nocą (20–4) kolejka wzdłuż ściany; bramkarz co kilka sekund wpuszcza jednego.' },
  aquapark: { nazwa: 'zjeżdżalnia aquaparku', ik: MAPAIK.box(mapaMini('aquapark', '#2f86c8')), et: true, pr: 2, tab: true,   // Z385 (zsz2, D820)
    co: 'Zjeżdżalnia aquaparku: biało-niebieska wieża na plaży, żółta rynna nad zatokę.',
    jak: 'Wejdź schodami od lądu, na górze idź na wschód do rynny — zjazd i plusk do wody; dzieciaki też zjeżdżają (scenka „aquapark-zjazd”).' },
  miejsce: { nazwa: 'miejsce z edytora', ik: MAPAIK.box('#c8a8e8'), et: true, pr: 4, tab: true, co: (p) => `${p.full || p.name}: miejsce dodane w edytorze planszy.`,
    jak: 'Edytor jest w Oku (F2) — tam je przesuniesz albo usuniesz.' },
  bazar: { nazwa: 'bazar', ik: MAPAIK.box('#c8322a'), tab: true, co: 'Bazar na rynku: szczęki z towarem i kioski, w każdej sprzedawca.',
    jak: 'Przewróć budę autem albo pięściami — kasa i towar lecą na bruk (zbierasz, przechodnie też); sprzedawca bije albo dzwoni na policję.' },
  budowa: { nazwa: 'plac budowy', ik: MAPAIK.box('#e8b828', '#5a4a10'), tab: true, co: 'Budowa przy cementowni: rusztowanie nad chodnikiem i dźwig z ładunkiem cegieł.',
    jak: 'Uderz autem w rusztowanie — wali się na ludzi i jezdnię; strzel w maszt dźwigu — ładunek spada (czasem lina pęka sama).' },
  stacja_paliw: { nazwa: 'stacja benzynowa', ik: MAPAIK.box('#d8322a', '#ffd84a'), tab: true, co: 'Stacja benzynowa przy myjni: dwa dystrybutory i pracownik (napis PALIWO).',
    jak: 'Strzel albo wjedź w dystrybutor — kula ognia, auto przy nim wylatuje, plama płonącej benzyny; drugi wybucha zaraz po nim.' },
  protest: { nazwa: 'protesty', ik: MAPAIK.box('#3a8a4a', '#f2ead8'), tab: true, co: 'Ulica przy rynku, na której co jakiś czas protestują: ostatnie pokolenie albo manifestacja.',
    jak: 'Ruch staje, kierowcy wysiadają się kłócić; wejdź w przyklejonego, a oderwiesz go od asfaltu (albo poczekaj, aż się rozejdą).' },
  zamek: { nazwa: 'dmuchany zamek', ik: MAPAIK.castle, tab: true, co: 'Dmuchany zamek w parku.', jak: 'Wejdź albo wjedź — odbija w górę; za mocno, a pęknie.' },
  wlaz: { nazwa: 'otwarta studzienka', ik: MAPAIK.wlaz, co: 'Czarna kropka w jasnym pierścieniu: studzienka, którą ekipa właśnie otworzyła (zmieniają się z pracą ekip).',
    jak: 'Pieszo przy niej E — schodzisz do kanału; wychodzisz tylko inną otwartą studzienką.' },
  wlazpsy: { nazwa: 'studzienka pod okiem policji', ik: MAPAIK.wlazPsy, co: 'Pierścień pół czerwony, pół niebieski: przy tej otwartej studzience stoi radiowóz, bo widzieli, jak schodzisz do kanału.',
    jak: 'Wyjdź inną — policja pilnuje najwyżej trzech najbliższych, nie wie, gdzie jesteś pod ziemią, i po minucie odpuszcza.' },
  odrodzenie: { nazwa: 'punkt odrodzenia', ik: MAPAIK.diamond('#f4f4f4'), co: 'Biały romb: tu rodzi się gracz w grze przez sieć.',
    jak: 'Gość i każdy po śmierci rodzi się na punkcie, którego inni nie widzą, i przez 3 s nic mu nie zrobią (miga).' },
  przejscie: { nazwa: 'przejście podziemne', ik: MAPAIK.line('#f0e0a0', false), tab: true, co: 'Przejście podziemne pod jezdnią (żółta kreska, niebieskie znaki przy zejściach).',
    jak: 'Zejdź po schodach z chodnika — pod jezdnią nie dosięgnie Cię auto; w ulewie je zalewa, a piesi idą wtedy górą.' },
  niecka: { nazwa: 'zalewany przejazd', ik: MAPAIK.sq('#3f8fe0', 0.55), co: 'Przejazd pod estakadą, który zalewa ulewa (niebieski, gdy stoi w nim woda).',
    jak: typeof SNIEG === 'object' && !SNIEG.on ? 'Pogodę zmienisz w USTAWIENIA → POGODA; po ulewie woda powoli opada i przejazd znów jest otwarty.'   // (D2190)
      : 'Pogodę zmienisz w USTAWIENIA → POGODA; w śniegu pług odśnieża (wsiądź do pługu, K).' },
  linia: { nazwa: 'kolejka wiejska / metro', ik: MAPAIK.line('#f0c24a', true), co: 'Przerywana żółta linia: odgałęzienie kolejki przez Wieś Kościelną i tunele.',
    jak: 'Wsiadasz klawiszem E przy żółtym znaku drzwi na peronie.' },
  tunel: { nazwa: 'tunel', ik: MAPAIK.line('#8a7a5a', true), tab: true, co: 'Szara przerywana kreska: tunel kolejki pod ulicami i domami — przejdziesz nim i przejedziesz autem.',
    jak: 'Wjazd wykopem wzdłuż torów; w wykopie nie stawaj na trzeciej szynie (żółta osłona), w tunelu uciekaj przed pociągiem.' },
  przejazd: { nazwa: 'przejazd z rogatkami', ik: MAPAIK.glyph('✕', '#ff5a3a'), co: 'Przejazd kolejowy z rogatkami (✕).', jak: 'Gdy migają światła, rogatki opadają; złamaną naprawia ekipa.' },
  przejazd2: { nazwa: 'przejazd ze światłami', ik: MAPAIK.glyph('×', '#ffd0a0'), co: 'Przejazd kolejowy tylko ze światłami (×).', jak: 'Gdy migają na czerwono, pociąg jest blisko — stań.' },
  tryb: { nazwa: 'start trybu', ik: (c, x, y, s) => { const k = Object.keys(MINIEV.kinds).find((q) => /^trm_/.test(q)); if (k) MAPAIK.ev(k)(c, x, y, s); },
    co: 'Znak w kółku: tu zaczyna się tryb dla graczy (derby, wyścig taksówkarzy, obława…) — nazwę i zasady pokazuje Tab.',
      jak: 'Wjedź w znak albo wybierz tryb w menu TRYBY; uruchamia go gospodarz.' },
  zwrotnica: { nazwa: 'zwrotnica', ik: MAPAIK.fork, co: 'Zwrotnica: tu kolejka zjeżdża z pętli na odgałęzienie.',
    jak: 'Pociąg z tablicą METRO albo WIEŚ skręca tu w swoją stronę.' } };
// the kit's places (Z379, view_zport.js ZPV: the letters on the map) and the town's live events (view_events.js MINIEV) — their sentences
const MAPAKIT = {
  zp_wash: ['Myjnia: tunel ze szczotkami (napis MYJNIA).', 'Wjedź powoli — szczotki kręcą autem i wypychają je czyste; przechodnia przewracają.'],
  zp_ice: ['Furgonetka z lodami — jeździ po mieście z melodyjką.', 'Wsiądź (E): H gra melodyjkę, a ludzie idą za autem jak gęsi.'],
  zp_busk: ['Grajek na rynku: przechodnie słuchają i wrzucają monety do futerału.', 'Kopnij albo potrąć futerał — monety się sypią, a ludzie rzucają się je zbierać.'],
  zp_melon: ['Pikap z arbuzami na pace.', 'Ruszaj ostro i uderz w coś — skrzynie wypadają i arbuzy pękają.'],
  zp_yard: ['Złomowisko z elektromagnesem w bazie MPO.', 'Wejdź do budki operatora (E) i steruj magnesem — przenosi wraki.'],
  zp_ramp: ['Skocznia: betonowy klin z żółtymi strzałkami.', 'Rozpędź się i wjedź od niskiej strony — auto leci łukiem, lądowanie trzęsie obrazem.'],
  zp_tow: ['Laweta z opuszczoną platformą.', 'Wjedź na nią z rozpędem od tyłu — przelecisz nad nią jak ze skoczni; w lawecie H podnosi platformę.'],
  zp_roll: ['Świeży asfalt i walec; pachołki zamykają pas.', 'Wsiądź do walca — bębny wygładzają koleiny; zwykłe auto w miękkim asfalcie zostawia ślady.'],
  zp_mix: ['Betoniarka w cementowni.', 'W betoniarce H otwiera zsyp: świeży beton lepi koła i zbiera ślady butów.'],
  zp_stop: ['Przystanek autobusowy z kolejką czekających.', 'Autobus zjeżdża do zatoczki, wysiadają i wsiadają pasażerowie.'],
  zp_kurier: ['Budka kuriera przy starcie (napis KURIER): gra w kuriera z kasą ze starego osiedla.',   // Z379 (zkurier, D1153)
    'Podejdź pieszo do budki i wciśnij E: kurier wybiega z torbą kasy po Nadmorzu i Starym Porcie. Powal go, zabierz torbę i dowieź na metę przed rywalem; '
    + 'budki dzwonią z cynkiem, gdzie widziano torbę. E przy budce znowu kończy grę.'] };
const MAPAEV = {
  kiermasz: ['Kiermasz arbuzów: stragany na placu.', 'Podjedź i zobacz; radio mówi, co się dzieje w mieście.'],
  orkiestra: ['Orkiestra dęta idzie ulicą (znak: czoło pochodu).', 'Wyjedź jej na spotkanie albo idź za nią — gra na żywo.'],
  festyn: ['Festyn ze sceną.', 'Podjedź — tłum, scena, muzyka.'], wesele: ['Orszak weselny jedzie do kościoła.', 'Znak pokazuje pierwsze auto orszaku albo kościół.'],
  bieg: ['Bieg uliczny: biegacze na trasie.', 'Uważaj autem na trasie biegu.'], meta: ['Meta wyścigu (szachownica).', 'Pierwszy gracz, który wjedzie autem na metę, wygrywa nagrodę.'] };
function mapaHow() { const h = typeof zawHow === 'function' ? zawHow() : null; return h ? ' Skąd wziąć wóz: ' + h.replace(/^wóz służb: /, '') + '.' : ''; }
function mapaKind(id) {   // → the row of kind id: { nazwa, co, jak, ik, et, pr, tab } — the rows above, else the badges' kinds (kit, events, venues, modes)
  const R = MAPAKIND[id]; if (R) return R; const E = typeof MINIEV === 'object' && MINIEV.kinds[id]; if (!E) return null;
  const T = /^trm?_/.test(id) && typeof TRYB === 'object' ? TRYB.defs[id.replace(/^trm?_/, '')] : null, V = typeof VENUE === 'object' && VENUE.defs ? VENUE.defs[id] : null;
  const K = MAPAKIT[id] || MAPAEV[id] || (T ? [`Tryb „${T.nazwa}”: ${T.opis || 'zabawa dla graczy'}.`, 'Wjedź w znak, żeby go zacząć (albo menu TRYBY); tryb uruchamia gospodarz.']
    : V ? [`${E[1]} — wydarzenie mistrza gry, trwa teraz.`, 'Podjedź tam; wujek mówi przez radio, co się dzieje.'] : [`${E[1]} — wydarzenie w mieście, trwa teraz.`, 'Podjedź i zobacz.']);
  return (MAPAKIND[id] = { nazwa: E[1], ik: MAPAIK.ev(id), tab: true, co: K[0], jak: K[1] }); }
const mapaTxt = (v, p) => (typeof v === 'function' ? v(p || {}) : v || '');
const mapaArea = (x, y) => { if (typeof MAPCAP !== 'object' || !MAPCAP.city) return ''; const c = typeof miniCoastArea === 'function' ? miniCoastArea(x, y) : null; if (c) return c.name;
  const A = (CITY.areas || []).find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1); return A ? A.name : ''; };
function mapaFixed(S) {   // the board's own places, once a page (MINI.st and the modules' data are fixed): [{ id, kind, name, short, full, x, y }]
  const out = [], add = (kind, name, x, y, o = {}) => { if (Number.isFinite(x) && Number.isFinite(y)) out.push({ id: `${kind}:${name}:${Math.round(x)}:${Math.round(y)}`, kind, name,
    short: o.short || name.toUpperCase(),
    full: o.full || name, x, y, ...o }); };
  for (const T of S.st) add('stacja', 'stacja ' + T.name, T.x, T.y, { short: T.name.toUpperCase() });
  for (const p of S.places) { const k = p.name === 'LAKIERNIA' ? 'lakiernia' : p.name === 'POLICJA' ? 'komisariat' : /^JEDNOSTKA/.test(p.name) ? 'jednostka' : p.name === 'DEPTAK' ? 'deptak'
    : p.name === 'OGRÓDKI' ? 'ogrodki' : 'baza'; add(k, k === 'baza' ? p.name : MAPAKIND[k].nazwa, p.x, p.y, { short: p.name, full: p.name }); }
  if (typeof RAILW !== 'undefined' && RAILW) for (const T of RAILW.st) if (T.own) add('stacja', 'stacja ' + T.name, T.x, T.y, { short: T.name.toUpperCase() });
  if (typeof PORTON !== 'undefined' && PORTON && typeof cityPortJetty === 'function') { const J = cityPortJetty(), G = CITY.port.gates || [];   // Z117 (zplan, D1160)
    if (J) add('pomost', 'pomost z motorówką', J.x, J.y, { short: 'MOTORÓWKA', full: `Pomost ${J.name}` });
    for (let i = 0; i + 1 < G.length; i += 2) add('boje', 'boje' + (i ? ' ' + (i / 2 + 1) : ''), (G[i][0] + G[i + 1][0]) / 2, (G[i][1] + G[i + 1][1]) / 2); }
  if (typeof promSpots === 'function' && MAPCAP.ferry) for (const P of promSpots()) { const B = ferryBoard({ side: 0, phase: 'dock', t: 0, y: 0 }, P.s);   // zprom (D1191)
    add('prom', 'terminal promu' + (P.s > 0 ? ' 2' : ''), P.x, P.y, { short: 'PROM', full: B.from ? `Terminal promu ${B.from}` : 'Terminal promu' }); }
  if (S.coast) for (const [t, cx, cy] of S.coast.names) add(t === 'PLAŻA' ? 'plaza' : 'marina', t === 'PLAŻA' ? 'plaża' : 'marina', cx, cy, { short: t });
  if (typeof miniJobPlaces === 'function' && MINIJOB.on) miniJobPlaces().forEach((q, i) => add(q.kind, (q.kind === 'taxi' ? 'postój taxi ' : 'pizzeria ') + (i + 1), q.x, q.y));
  if (typeof zawPlaces === 'function' && MAPCAP.jobs && typeof ZAW === 'object' && ZAW.on && MAPCAP.city) { const P = zawPlaces();
    if (P.szpital) add('szpital', 'szpital', P.szpital.bx, P.szpital.by); if (P.zlom) add('zlom', 'złomowisko', P.zlom.bx, P.zlom.by); }
  if (typeof MIEJSCA !== 'undefined') for (const M of MIEJSCA) add('centrum', M.nazwa, (M.budynek[0] + M.budynek[1]) / 2, (M.budynek[2] + M.budynek[3]) / 2, { short: M.nazwa.toUpperCase(),
    full: M.nazwa });
  if (typeof LMBOARD !== 'undefined') for (const P of LMBOARD) { const r = P.rect, k = MAPAKIND[P.k] ? P.k : 'miejsce';
    add(k, P.nazwa, (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, { short: P.T.mapa, full: P.nazwa.charAt(0).toUpperCase() + P.nazwa.slice(1) }); }
  if (typeof reagFix === 'function' && typeof REAG === 'object' && REAG.on) reagFix().filter((q) => q.k === 'zamek_dmuchany').forEach((q, i) => add('zamek',
    'dmuchany zamek' + (i ? ' ' + (i + 1) : ''), q.x, q.y));
  if (typeof duzeMapa === 'function') for (const [k, name, x, y] of duzeMapa()) add(k, name, x, y);   // Z374–Z376 (zreag v271, D1314): reag_duze.js
  if (typeof protestSpot === 'function' && protestSpot()) { const [x, y] = protAt(protestSpot(), 0, 0); add('protest', 'protesty', x, y); }   // Z369 (zreag v271, D1317): protest.js
  if (typeof ppList === 'function' && typeof PRZEJ === 'object' && PRZEJ.on) ppList().forEach((U, i) => { const a = U.path[1], b = U.path[4];
    add('przejscie', 'przejście podziemne' + (i ? ' ' + (i + 1) : ''), (a.x + b.x) / 2, (a.y + b.y) / 2); });
  if (typeof TUNS !== 'undefined') TUNS.forEach((U) => add('tunel', U.name, U.mid[0], U.mid[1]));   // Z478 (ztunel): each rail tunnel — a way through on foot and by car
  if (typeof pogNiecki === 'function') pogNiecki().forEach((N) => add('niecka', N.row.nazwa, (N.x0 + N.x1) / 2, (N.y0 + N.y1) / 2));   // Z478: the drives under the flyover
  if (typeof poj2Mapa === 'function') for (const [k, name, x, y] of poj2Mapa()) add(k, name, x, y);   // Z388 (zpojazdy, D1380): the five vehicles' places (pojazdy2.js)
  if (typeof zapMapa === 'function') for (const [k, name, x, y] of zapMapa()) add(k, name, x, y);   // Z514 (v281m, D2634): the uncle's backroom (zaplecze.js)
  return out; }
function mapaLive() {   // the places that move or come and go: the events, the kit's vans, the modes' starts (each frame)
  const out = [], L = [...(typeof miniEvPlaces === 'function' ? miniEvPlaces() : []), ...(typeof kitMarks === 'function' ? kitMarks() : []),
    ...(typeof trybMarks === 'function' ? trybMarks() : [])], seen = {};
  for (const q of L) { const R = mapaKind(q.kind); if (!R) continue; const n = (seen[q.kind] = (seen[q.kind] || 0) + 1);
    out.push({ id: `${q.kind}:${n}`, kind: q.kind, name: R.nazwa + (n > 1 ? ' ' + n : ''), short: R.nazwa.toUpperCase(), full: R.nazwa, x: q.x, y: q.y, live: true }); }
  return out; }
function mapaMarks(W, P) {   // the kinds of the moving marks on this board now (the legend's rows: only what the map shows)
  const k = ['ty']; if (!W) return k; const guest = !!W.byNid;
  if (W.players.some((Q) => Q !== P && !Q.dead)) k.push('gracz');
  if (W.veh.some((V) => V.t && (V.t.police || V.t.copboat) && V.state !== 'wreck')) k.push('policja');
  if (W.veh.some((V) => V.t && V.t.police && miniEmpty(V))) k.push('radiowoz');
  if (P && P.wanted > 0 && typeof COPEYE === 'object' && COPEYE.on) k.push('stozek');
  if (W.bag) k.push('torba'); if (typeof RAIL !== 'undefined' && RAIL) k.push('pociag');
  if (guest || (W.crates || []).some((q) => q.st === 'crate')) k.push('skrzynka');
  if ((W.game && W.game.drop) || (typeof navTarget === 'function' && navTarget(W, P))) k.push('cel');
  if (typeof myTips === 'function' && P && myTips(W, P.id).length) k.push('wskazowka');
  if (typeof odrPoints === 'function' && typeof ODR === 'object' && ODR.on && odrPoints().length) k.push('odrodzenie');
  if (typeof pogNiecki === 'function' && typeof POG === 'object' && POG.on && pogNiecki().length) k.push('niecka');
  if (typeof SEWER === 'object' && SEWER.on && MAPCAP.sewers && W.sewer && W.sewer.open.length) { const wt = typeof sewWatched === 'function' ? sewWatched(W) : [];   // Z239, Z285
    if (W.sewer.open.some((m) => !wt.includes(m))) k.push('wlaz'); if (W.sewer.open.some((m) => wt.includes(m))) k.push('wlazpsy'); }
  if (typeof RAILW !== 'undefined' && RAILW) { k.push('linia'); if (typeof TUNS !== 'undefined' && TUNS.length) k.push('tunel');
    if (RAILW.xs.some((X) => X.big)) k.push('przejazd'); if (RAILW.xs.some((X) => !X.big)) k.push('przejazd2'); }
  if (typeof RAILSW !== 'undefined' && RAILSW.length) k.push('zwrotnica');
  if (typeof OKOV === 'object' && OKOV.on) k.push('oko'); k.push('kadr'); return k; }
