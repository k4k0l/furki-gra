// @furki rank=913 core
// @furki export=TRYBROWS
// furki — M6 (ztryb, D626, OWN): the modes' rows — each one a mode of the frame (tryb.js TRYB.def), nothing but data. Their order is the network's
// index (append only: a new mode goes at the end). The game master's lines are each row's own (`wujek`: start, koniec and the verbs' moments;
// {co}, {gdzie}, {kto}, {pkt}, {lowca}, {s} filled in); names fictional, the humour dark (Michał 19.12: „To nie jest gra dla małych dzieci”).
//   ziemniak   — P1 „gorący ziemniak”: in cars on a city block shut to traffic, a bomb passed on by a ram; it goes off at its holder (−1)
//   krol_mostu — P1 „król mostu”: in cars on the board's nearest fixed bridge, its middle held alone (+1 a second)
//   oblawa     — Z389 „Obława na kwartale”: on foot in a city block, pączki along its pavements, four hunters, the kebab, the canal's shortcut
//   kurier     — „Kurier na czas”: a NEW delivery mode — parcels from a base by the board's start across the town against the clock. It is not
//                K1, the courier of courier.js (the fleeing courier with the bag and his rival): that one is still not ported (D519 pt 1).
// sklad (zboty2, D1490): the full line-up a start with pelne fills with bots (tryb_boty.js) — the modes against opponents; the rest have none.
// remis: the tie-breaks (tryb.js TRYB.remisy) — ziemniak: longer without a blast; krol_mostu, kurier: who got to the score first; oblawa: caught
// fewer times, then first; still equal — they win together (D624).
const TRYBROWS = [
  { id: 'ziemniak', nazwa: 'Gorący ziemniak', opis: 'bomba przechodzi przy zderzeniu, wybucha po czasie — kto ją wtedy ma, traci punkt',
    plansze: { ma: ['townTraffic', 'jobs'] }, gracze: { min: 2, max: 8, boty: 3, sklad: 4 }, miejsce: { from: 'kwartaly', nr: 1 }, pojazd: 'auto', czas: 150,
    reguly: [{ v: 'blokada', ruch: true, pacholki: 12 }, { v: 'przekaz', co: 'bomba', co_b: 'bombę', cool: 1.5 }, { v: 'wybuch', co: 'bomba', nowa: 'nowa bomba', s: [18, 30], pkt: -1, pauza: 3 }],
    wynik: 'najwiecej', remis: ['bez_wybuchu'], hud: ['czas', 'bomba', 'tabela'], odznaka: { znak: 'bomba', kol: '#ff8a2a' },
    wujek: { start: ['Gorący ziemniak, {gdzie}! Bomba tyka, kto ją ma — niech wjedzie w kolegę. Ulice zamknięte, pogotowie uprzedzone.',
      'Uwaga, gra w gorącego ziemniaka: {gdzie}. Bomba przechodzi przy stłuczce. Kto ją trzyma przy wybuchu — frajer.'],
    koniec: ['Koniec ziemniaka. Wygrywa {kto} ({pkt} pkt) — reszta do blacharza.', 'Po ziemniaku: {kto} najmniej osmalony ({pkt}). Lakiernicy dziękują.'],
    wybuch: ['BUM! {kto} trzymał bombę. Ubezpieczyciel płacze.', 'Wybuchło u: {kto}. Mówiłem — oddaj szybciej.'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { wybuchy: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] },
  { id: 'krol_mostu', nazwa: 'Król mostu', opis: 'kto na moście najbliżej środka przęsła, ten król — sekunda to punkt; zepchnij go stamtąd',
    plansze: { ma: ['townTraffic', 'jobs'] }, gracze: { min: 2, max: 8, boty: 3, sklad: 4 }, miejsce: { from: 'mosty' }, pojazd: 'auto', czas: 120,
    reguly: [{ v: 'blokada', ruch: true, pacholki: 6 }, { v: 'strefa', dl: 8, pkt: 1, co: 1, nazwa: 'król mostu', pusto: 'most pusty — wjedź na środek przęsła', walka: 'walka o most' }],
    wynik: 'najwiecej', remis: ['pierwszy'], hud: ['czas', 'strefa', 'tabela'], odznaka: { znak: 'korona', kol: '#ffd24a' },
    wujek: { start: ['Król mostu, {gdzie}! Środek przęsła należy do tego, kto się na nim utrzyma. Ruch wstrzymany, wędkarze przeniesieni.'],
      koniec: ['Koniec bitwy o most. Królem zostaje {kto} — {pkt} sekund na tronie.'], krol: ['{kto} jest królem mostu. Na jak długo?', 'Most w rękach: {kto}. Spychajcie go!'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { krol: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] },
  { id: 'oblawa', nazwa: 'Obława na kwartale', opis: 'pieszo po chodnikach kwartału: zbierz pączki, uciekaj przed obławą; kebab z ostrym odwraca role na 10 s',
    plansze: { ma: ['townTraffic', 'jobs'] }, gracze: { min: 1, max: 4, boty: 2 }, miejsce: { from: 'kwartaly', nr: 0 }, pojazd: 'pieszo', czas: 240,
    reguly: [{ v: 'blokada', ruch: true, pacholki: 12 }, { v: 'zbierz', co: 'pączek', co_m: 'pączki', odstep: 3.2, pkt: 1, pieszo: true, koniec: 'wszystkie' },
      { v: 'odwroc', co: 'kebab z ostrym', n: 2, s: 10 }, { v: 'lowcy', kto: ['radiowoz', 'straz', 'dziadek', 'ochroniarz'], kara: 3, lezy: 2, ochrona: 5, za: 5, wraca: 8 },
      { v: 'skrot', co: 'kanał' }],
    wynik: 'najwiecej', remis: ['mniej_zlapan', 'pierwszy'], hud: ['czas', 'paczki', 'lowcy', 'tabela'], odznaka: { znak: 'paczek', kol: '#e8a0c8' },
    wujek: { start: ['Obława na kwartale ({gdzie})! Pączki leżą na chodnikach, a za wami radiowóz, straż miejska, dziadek na wózku i ochroniarz. Zbierajcie!'],
      koniec: ['Koniec obławy. Najwięcej pączków ma {kto} ({pkt}). Dietetyk już jedzie.'],
      kebab: ['{kto} zjadł kebab z ostrym! Teraz to obława ucieka — {s} sekund!'], zlapany: ['{lowca} dopadł: {kto}. Pączki przepadają.'],
      taran: ['{kto} staranował: {lowca}. Odwołują się do rzecznika.'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { paczki: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie', 'gracz_lowca_szef'] },
  { id: 'kurier', nazwa: 'Kurier na czas', opis: 'paczki z bazy na adresy po całym mieście, na czas; seria doręczeń na czas mnoży punkty (×3)',
    plansze: { ma: ['townTraffic', 'jobs'] }, gracze: { min: 1, max: 8, boty: 2 }, miejsce: { from: 'baza' }, pojazd: 'auto', czas: 240,
    reguly: [{ v: 'dostawa', min: 35, max: 110, r: 2.4, tempo: 0.13, zapas: 15 }, { v: 'mnoznik', max: 3, za: 'seria' }],
    wynik: 'najwiecej', remis: ['pierwszy'], hud: ['czas', 'paczka', 'tabela'], odznaka: { znak: 'paczka', kol: '#c9a26a' },
    wujek: { start: ['Kurierzy, do aut! {gdzie}: paczki na adresy po całym mieście. Spóźnienie — zero, seria na czas — razy trzy.'],
      koniec: ['Koniec zmiany. Kurier dnia: {kto} — {pkt} pkt. Reszta pisze reklamacje.'] },
    start: { menu: true, konsola: true, znacznik: true }, dowod: { doreczenia: 1, zwyciezca: true }, siec: ['kazdy_dla_siebie'] }];
for (const row of TRYBROWS) TRYB.def(row);   // (registered with TRYBY=0 too: the network index the same; the switch refuses the start)
