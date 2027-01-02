// @furki rank=90 core
// furki — Z228 slice Z3 (MAPA-ZATOKA.md §3–4; Z194, Z200; OWN): the water with a job on „Miasto nad Zatoką” — the data, called by map_zatoka.js
// while it builds MAPS.zatoka (loaded before maps.js: it only defines this function). The shipyard's island: its dry dock cut in from the
// south between the loop's two sides, its gate the island's south street (a fixed bridge), a big ship in it (Z194: Michał 6.12 „Jeśli mamy
// stocznię, to powinniśmy mieć statki stojące w dokach! Duży statek, na którego pokład można wejść!” — a gangway from the quay up to a deck
// two storeys up, walked as the rail's platforms are: bay.js); the ferry across the east arm on the line of that street, the drawbridge on
// the island's north street's line, the ferry's quay street in Stary Port (the line of ulica Hotelowa Zachodnia, on south to the slip);
// the port flyover (estakada portowa) over Most Portowy, ulica Bursztynowa and ulica Plażowa; the container yards (Z200: Michał 6.12 „W terenach
// portowych i przemysłowych można wprowadzić stawiane na sobie kontenery morskie! Zaś w porcie takie kontenery żurawie na suwnicach mogłyby
// przestawiać je z miejsca na miejsce!”) — the Zakłady quay under a gantry crane on rails, the Port's mole between its basins, the shipyard's
// south quay; the marina's jetties in the cove behind its breakwater; the lighthouse on the headland's tip; the elevated rail's loop with
// eight stations (v118's rules: maps.js railCheck). Places by name (MAPA-ZATOKA §2) for the tests moved over. Z117 (zplan, D1160; PROJEKT-PLANSZY
// „Stocznia”: „Gracz ze Stoczni może też wsiąść do motorówki przy osobnym pomoście poza pasem kursowania promu”, „Woda”: „Boje flankują wejścia do
// basenów”, „Kolej”: Osiedle the first of its stops): the Stocznia jetty with a motorboat on the island's east quay, 9 b north of the ferry's line;
// two buoys just inside each mouth — both Port basins and the dry dock (water_city.js stepBuoys: shoved by a boat, back on their chains); the
// station Blokowisko on the west ring between ulica Bloków and ulica Osiedlowa, its platform on the estate's side
function zatokaPort(X, Y, H, V, br) {
  const dock = [155, 165, 57, 89];   // the dry dock: x 155–165, open to the sea at the island's south shore (y 58), 31 b deep
  H(Y.isS, X.isE, 176, { slip: 'Stocznia' }); H(Y.isS, 190, X.nh, { slip: 'Stary Port' });   // the ferry's two slips (the east arm x 176–190)
  H(Y.isN, X.isE, X.nh, { bridge: 'draw', name: 'most zwodzony' });   // the drawbridge over the east arm
  V(X.nh, Y.isS, Y.wk, { name: 'Nabrzeże Promowe' });   // the quay street from the ferry's slip past the drawbridge to ulica Portowa
  // the port flyover: ulica Kurortowa Wschodnia a fast road up over the ring (Most Portowy), Bursztynowa and Plażowa — the deck y 112.5–142.5
  // two levels up, ramps 4.5 b long (to y 108 and 147: ≥ 2.5 b clear of Portowa's and Muszlowa's bands)
  V(X.nc, Y.wk, Y.os, { name: 'estakada portowa', cls: 'fast', fly: [[112.5, 142.5]], ramp: 4.5, lv: 2 });   // (Bursztynowa on under it to the ring: _d)
  // the rail: one track at level 2 round the town — Fabryczna, the ring by the river's mouth, the west bridge, the island's west street, over
  // the dock's gate and the east arm along the ferry's line, up the ferry's quay street, along Portowa, (Z5, Michał on Z226: „Kolejka mogłaby
  // jeździć na torowisku między nimi”) up aleja Nadmorska over its green median through Nadmorze and Śródmieście to ulica Śródmiejska (its
  // pillars in the median; Z5: Śródmieście's palms on aleja Palmowa's median — z226), along Śródmiejska, up ulica Staromiejska Wschodnia, west along
  // the north ring, south down the west ring; [name, x, y, the platform's side]
  const rail = { lv: 2, path: [[X.ringW, Y.wk], [X.ringP, Y.wk], [X.ringP, Y.west], [X.isW, Y.west], [X.isW, Y.isS], [X.nh, Y.isS], [X.nh, Y.wk], [X.nad, Y.wk],
    [X.nad, Y.sr], [X.stE, Y.sr], [X.stE, Y.ringN], [X.ringW, Y.ringN]],   // (Z5: up aleja Nadmorska's median to ulica Śródmiejska — its palms moved to aleja Palmowa)
  // (Śródmieście at y 238.5, not 237.5: its north stairs' foot then stood on the avenue's pavement tree at y 232.3 — rail_test)
  stations: [['Zakłady', 90, Y.wk, 'N'], ['Stocznia', X.isW, 77, 'E'], ['Stary Port', X.nh, 80, 'W'], ['Nadmorze', X.nad, 190, 'E'], ['Śródmieście', X.nad, 238.5, 'W'],
    ['Starówka', 155, Y.ringN, 'S'], ['Ogrody', X.ringW, 252, 'E'], ['Blokowisko', X.ringW, 146, 'E']],   // (zplan: Blokowisko last — the loop runs
  // south down the west ring from Ogrody, then east along Fabryczna to Zakłady)
    along: 1.9 };   // Z6: on a platform the camera centres on the station along its axis too, at this height (rail.js railCam; 5 of 7 run south–north)
  // the container yards: stacks of containers (each 2.4 × 0.8 b, along x or y) in rows, 1–4 high; groups of bays are one obstacle each (no gap
  // between two stacks of a group to squeeze through); the Zakłady quay's yard under the gantry crane on its two rails
  const yards = [{ name: 'terminal Zakłady', x0: 64, x1: 124, rows: [63.1, 64.1, 65.1, 68.7, 69.7, 70.7], along: 'x', bay: 2.9, group: 4, rails: [61.7, 71.95], crane: true },
    { name: 'molo Portu', x0: 212, x1: 217, y0: 63, y1: 88, cols: [213.1, 214.1, 215.9], along: 'y', bay: 2.9, group: 3 },
    { name: 'nabrzeże Stoczni', x0: 145, x1: 153.5, y0: 59.4, y1: 65.2, rows: [60.3, 61.3], along: 'x', bay: 2.85, group: 3 },
    { name: 'nabrzeże Stoczni', x0: 166.5, x1: 175.2, y0: 59.4, y1: 65.2, rows: [60.3, 61.3], along: 'x', bay: 2.85, group: 3 }];
  // Z194: the ship in the dock — its hull (x0, x1, y0, y1), the deck two storeys over the street, the bridge-house at its stern (north), the
  // gangway from the dock's west quay up onto the deck (base on the quay, top on the deck)
  const ship = { name: 'm/s Zatoka', hull: [157.2, 162.8, 70.5, 87.6], deck: 2, house: [82.6, 87.2], houseH: 5, gang: { y: 76.5, x0: 153.9, x1: 157.65 },
    zaloga: { n: 7, off: 0.45, krok: 2.4, gang: 2 } };   // Z510 (v281i, D2563): the ship's crew in white on the quay (marynarze.js)
  // the marina: three teak jetties off the cove's west quay (the ring's pavement), boats moored on both sides; the breakwater's arm across
  // the cove's mouth from the north cape's foot (a strip of rocks: out of the sea anywhere on it). Z6 (z195): 10.3 b long (were 8.8; the quay can't
  // move west — the ring's pavement), the row 1 b north so a boat off the south jetty clears its end on the way out (zatoka_bay's cruise)
  const marina = { x0: 281.7, x1: 292, w: 1.2, at: [209, 214, 219], moor: [['SPEED', 284.3, -1], ['YACHT', 287.6, -1], ['SPEED', 285.2, 1], ['SPEED', 288.6, 1]] };
  const breakwater = [[296.5, 199.5], [299.5, 201], [300.5, 205.5], [299, 211], [297.5, 210.5], [298.5, 205.5], [297.5, 202]];
  const places = {
    ship: { x: 160, y: 77, gang: [153.6, ship.gang.y], what: 'Z194: statek w suchym doku Stoczni — trap z nabrzeża na pokład' },
    dock: { x: 160, y: 60, what: 'suchy dok Stoczni, wejście od morza' },
    slipIsland: { x: 176, y: Y.isS }, slipPort: { x: 190, y: Y.isS }, draw: { x: 183, y: Y.isN, what: 'most zwodzony przez ramię wschodnie' },
    station: { x: X.isW, y: 77, what: 'Stacja Stocznia — peron po wschodniej stronie ulicy, przy doku' },
    crane: { x: 94, y: 66.9, what: 'Z200: suwnica kontenerowa na szynach nad terminalem Zakładów' },
    containers: { x: 214.5, y: 75, what: 'Z200: kontenery na molo Portu między basenami' },
    fly: { x: X.nc, y: 127.5, what: 'estakada portowa nad Mostem Portowym, Bursztynową i Plażową' },
    race: { isE: X.isE, quay: X.nh, what: 'city_race: ze wschodniej ulicy wyspy Stoczni na nabrzeże Portu — prom kontra most zwodzony' },
    jetty: { x: 286, y: 214, what: 'marina: środkowy pomost' },
    portJetty: { x: 176, y: 77, what: 'zplan: pomost z motorówką Stoczni na wschodnim nabrzeżu wyspy, 9 b na północ od linii promu' },
    blokowisko: { x: X.ringW, y: 146, what: 'zplan: stacja kolejki Blokowisko na obwodnicy zachodniej, między ulicą Bloków a Osiedlową' },
    copHome: { x: 156, y: 185, h: 120, what: 'z215: przystań łodzi policyjnej na rzece najbliżej komisariatu (podana: strona jej nie szuka przy wczytaniu)' },
    thirdrail: 'Śródmieście',   // z211: the station whose track bed the test walks (by the police station: officers come)
    copboat: { swim: [160, 150], park: [X.nh + 2, 150], boat: [160, 140], what: 'z215: pływak i motorówka gracza na rzece poniżej zakola' },
    route: { start: [X.ringP + 1.05, Y.west - 8], pts: [[X.ringP + 1.05, Y.west - 0.75], [X.isW - 0.75, Y.west - 0.75], [X.isW - 0.75, Y.isS + 2], [X.isW + 3, Y.isS - 0.75]],
      arm: 'ramię zachodnie', off: [X.nh + 0.75, Y.isS + 3], what: 'city_route: obwodnica → most zachodni → wyspa → brama doku → prom → nabrzeże Portu' },
    // Z6: the rest of the old town's tests moved over
    z148: { you: [X.isW + 2.2, 80], what: 'z148: ty na wyspie Stoczni przy stacji; reszta graczy na starcie, za wschodnim ramieniem' },
    popin: { north: { x: X.nad + 0.8, y: 105.5, h: 0, to: 292.5 }, east: { x: 21.5, y: Y.ringN - 0.8, h: 90, to: 270.5 },
      west: { x: 270.5, y: Y.ringN + 0.8, h: 270, to: 21.5 }, what: 'z162: na północ aleją Nadmorską, na wschód i zachód obwodnicą północną' },
    rail: { order: ['Zakłady', 'Stocznia', 'Stary Port', 'Nadmorze', 'Śródmieście', 'Starówka', 'Ogrody', 'Blokowisko'], over: ['Stocznia', 'Stary Port'], overY: Y.isS,
      st1: { x0: X.isW - 2, x1: X.isW + 2, y0: Y.isS, y1: Y.isN }, row: { y: Y.wk, x: X.og - 0.5, lo: X.og - 1, hi: X.zak - 4.5, end: X.zak - 5 },
      what: 'rail_test: stacje w kolejności planszy, odcinek nad wodą wzdłuż linii promu, Stocznia nad zachodnią ulicą wyspy, filary wzdłuż Fabrycznej' },
    bank: { x0: 150, x1: 163, y: 150, what: 'z117_net_view: od wschodniego brzegu zachodniej ulicy na wschód do rzeki poniżej zakola' },
    westBridge: { x: X.ringP + 3.5, y: Y.west - 0.75, what: 'z117_net_predict: auto na moście zachodnim, na wschód' },
    netStraights: [['north ring east', X.ringW + 3.5, Y.ringN - 0.75, 90], ['aleja Nadmorska north', X.nad + 0.75, Y.wk + 3.5, 0],
      ['west ring north', X.ringW + 0.75, Y.ringS + 3.5, 0]],   // z117_net: full throttle down three straights (the old town's: the south ring, aleja zachodnia, the west ring)
    marinaOut: { run: [10, 8, 90], from: [288, 210.5], to: [312, 217], mouth: 296, east: 293, pts: [[294, 215], [312, 217]], sea: 306,
      what: 'z195: prosty przebieg po otwartym morzu na południu; z mariny przez wejście do zatoczki (na północ od falochronu) na otwarte morze' },
  };
  // the port's jetty (water_city.js cityPortJetty: the pier off the quay at x, the boat beside it, h its bow — north, up the arm, away from the
  // ferry's slip) and the buoys' anchors [x, y] in pairs, 0.7 b in from each mouth's sides: basin 1, basin 2 (mouths y 60), the dry dock (y 58)
  const jetty = { name: 'Stocznia', x: 176, y: 77, h: 0 };
  const gates = [[201.7, 61.5], [210.3, 61.5], [218.7, 61.5], [227.3, 61.5], [dock[0] + 0.7, 59.5], [dock[1] - 0.7, 59.5]];
  return { dock, rail, yards, ship, marina, breakwater, places, jetty, gates, ferry: { at: Y.isS, q0: 176, q1: 190, v: 0.16, dock: 160 },   // (v: the arm 14 b, the bridge 24 b off — at 0.1 the bridge always won: city_race;
    // dock: 8 s at the slip, not 15 — Michał 28.12 „2 b+c”, D1190: the ferry a real bet against the open bridge, zplan_race_test)
    draw: { at: Y.isN, q0: 176, q1: 190 },
    lights: { green: 84, amber: 36, red: 156, flash: 36 },   // (traffic.js TRAFFIC.light: a 312-step cycle, the old town's 352 — traffic_regress 1–30: 53% → 55% moving)
    lighthouse: { x: 240.5, y: 19.5, r: 1.3, h: 5.6 } };   // (h under the camera's eye, 7.4 levels — a taller one blew up in perspective)
}
