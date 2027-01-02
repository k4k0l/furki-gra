// @furki rank=2021 view
// furki — Z315, Z314 (zd, D383–D387; PLAN-RAMY §3 pt 7: a feature's own scenes file): the catalog's scenarios and the game master's poll, each
// from the tape as the GM plays them (here the host plays the command at once — logged in W.tape, Menu → Taśma). Rank 2021: before scenes2.js
// (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me }) => {
  const L = [], tapeNow = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); return (W.tape || []).find((e) => e.seq === (m && m.seq)); };
  const live = (W, id) => (W.venues ? W.venues.list.filter((I) => I.st === 'on' && I.def === id).length : 0), here = (W) => !!me(W);
  const scen = (id, map, title, check) => L.push({ id: 'scen-' + id, map, zg: ['Z315', 'Z310'], night: false, title, check,
    setup: (W) => { if (typeof czatOn === 'function') czatOn(); tapeNow(W, 'scen.start', { id, pod: 0 }); }, ok: (W) => here(W) && live(W, id) === 1 });
  scen('zniwa', 'wies', 'Scenariusz MG „Żniwa u Kowalskiego”: 100 chłopa w rzędach na polu',
    'Mistrz gry puścił scenariusz z katalogu (scen.start na Taśmie): kartofel pulsuje na mapie (M), strzałka GPS prowadzi na pole, gdzie 100 ludzi kopie '
      + 'w rzędach — rozjeżdżaj hurtowo (nikt nie rodzi się w kadrze). Po 3 min wujek liczy ofiary, a wszyscy, trupy też, znikają poza kadrem.');
  scen('parada', 'zatoka', 'Scenariusz MG „Parada wózków im. św. Zdzisława”',
    'Koło na mapie (M) i strzałka GPS: 16 ludzi na wózkach jedzie kolumną chodnikiem, 8 klaszcze przy starcie. '
      + 'Po 4 min parada znika poza kadrem razem z porzuconymi wózkami.');
  scen('wyscig', 'zatoka', 'Scenariusz MG „Wyścig o Złotą Felgę”: start, meta, 500 pkt',
    'Flaga na mapie i strzałka GPS prowadzą na start (4 sportowe auta, kibice na krawężnikach); w aucie strzałka przeskakuje na metę (szachownica). '
      + 'Pierwszy na mecie dostaje +500 pkt i wujek to ogłasza, po 150 s auta i kibice znikają poza kadrem.');
  scen('awantura', 'zatoka', 'Scenariusz MG „Awantura na targu u Grażyny”',
    'Pięść na mapie (M) przy rynku: trzy skrzynki arbuzów, dwóch handlarzy i ośmiu klientów — podejdź pieszo, a cały targ rzuci się na Ciebie z pięściami. '
      + 'Po 2 min stragany i ludzie znikają poza kadrem.');
  L.push({ id: 'ankieta-mg', map: 'zatoka', zg: ['Z314', 'Z310'], night: false, title: 'Ankieta mistrza gry: 1–4, klik albo numer na czacie, pieczątka',
    check: 'U góry ankieta MG (4 opcje, 20 s; wujek ogłasza ją w czacie): naciśnij 1–4, kliknij albo wpisz numer na czacie (T) — drugi głos się nie liczy, '
      + 'po Twoim głosie pieczątka PRZYJĘTO, a 2 s później scenariusz rusza ze znacznikiem na mapie (4 „NIE” — ODRZUCONO). Własna ankieta: na czacie '
      + '„/ankieta” albo „/ankieta żniwa wyścig”; po „wyślijmy ludzi na kartofle” MG sam ją zaproponuje.',
    setup: (W) => { if (typeof czatOn === 'function') czatOn(); tapeNow(W, 'poll.open', { id: 1, o1: 'zniwa', o2: 'wyscig', o3: 'awantura', o4: 'nie', sek: 20 }); },
    ok: (W) => here(W) && !!W.poll && W.poll.st === 'open' && W.poll.o.length === 4 });
  return L;
})(SCENY.kit));
