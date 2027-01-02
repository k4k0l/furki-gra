// @furki rank=140 core
// @furki export=PORTON,CITY
// furki — Z228 / D142 (Michał 6.12: „Rozważ zwiększenie planszy np. 300×300 albo 350×350 i spraw, by było jeszcze trochę więcej wody”; MAPA-ZATOKA.md,
// OWN): the new board „Miasto nad Zatoką” (?map=zatoka), beside the old town (?map=miasto stays as it is, its golden trace pinned). Loaded right
// after maps.js; the engine and the drawing are shared. Slice Z0: the map's place in the registry (netmap, the start screen, build_core MAP=zatoka,
// regress CITYT2, golden -zatoka). Slice Z1: the land and the water of MAPA-ZATOKA §4 as shapes (water_poly.js) — the coast with the beach in its
// crescent (sand only: its people and props come in Z3), the rocky headland with the lighthouse's spot, the marina's cove, the islet Mewia, the
// river with four bends into the delta round the shipyard's island, the oxbow in Ogrody, the town forest on the west and north edges; the ring
// (along the axes, curves at its corners) and a few main streets over six bridges — an empty town to drive round. The districts' streets: Z2.
// Convention (MAPA-ZATOKA §2): tests read the board's places by name (CITY.places.*, the runs' names), never by numbers of their own.
// Axes as maps.js: x east, y north, the origin in the south-west corner; units b.
{ // 320 × 320
  const X = { ringW: 16, a: 30, b: 37, og: 45, og2: 52, c: 60, zak: 74, osE: 88, osM: 107, pl: 120, ringP: 128, srod: 140, srod2: 145, isW: 150, sm: 160,
    sm2: 165, isE: 170, plE: 180, stE: 186, nh2: 191, nh: 198, nad: 210, nc: 224, pt: 232, ringB: 244, se: 261, ringE: 278 };   // Z2: the districts' lines (map_zatoka_d.js)
  // (Z5: pt 231 → 232 — room for aleja Palmowa's width on x 224, mapCheck)
  const Y = { isS: 68, ringS: 76, west: 86, isN: 92, wk: 100, port: 116, osS: 123, l1: 132, nh1: 141, l2: 151, os: 160, n1: 172, hot: 180, og: 193, ringB: 200, mk: 216,
    stare: 230, mk2: 238, sw: 245, sr: 260, ogN: 288, ringN: 302 };
  // the coast: land north and west of it; the sea's ring goes on past the world's edge (the open sea off the board). Z229 (Michał on v207: „Plaża
  // nienaturalnie wchodzi w morze”): the bay a crescent between two horns — the headland's rocky shoulder east of the lighthouse (to 268, 43) and the
  // north cape (306, 180) — its shore curving into the land (deepest x 250 at y 80–90), no straight strip along the headland
  const SEA = [[-60, 72], [0, 72], [36, 67], [60, 60], [128, 60], [128, 58], [192, 58], [192, 60], [232, 60], [230, 40], [236, 24], [237, 19], [241, 17], [245, 20],
    [250, 25], [255, 31], [260, 36], [265, 40], [268, 43], [266, 46], [263, 48.5], [259, 52], [256.5, 55.5], [254.5, 59], [253, 63], [251.5, 68], [250.5, 74], [250, 80],
    [250, 85], [250.5, 90], [251, 95], [252, 100], [253, 105], [254.5, 110], [256.5, 115], [258.5, 120], [260.5, 125], [262.5, 130], [264.5, 135], [267, 140],
    [269.5, 145], [272, 149.5], [275, 154], [278, 158.5], [281.5, 162.5], [285, 166.5], [289, 170], [293, 173.5], [297, 176], [301, 178], [304, 179.5], [306, 180],
    [303, 188], [298, 193], [290, 196], [282, 204], [282, 222], [296, 226], [312, 234], [316, 260], [314, 290], [316, 320], [316, 380], [380, 380], [380, -60], [-60, -60]];
  // the river: from the north edge down x 38, four bends (fillets R 16, 16, 16, 14) to the flood basin over the shipyard's island; 14 b wide,
  // 16 b in its lower course; the basin and the two arms round the island to the sea (rectangles, 1 b over the sea and the basin where they join)
  const RIVER = { river: [[38, 330], [38, 274], [108, 274], [108, 182], [160, 182], [160, 104]], r: [16, 16, 16, 14], w: [14, 14, 14, 14, 16], name: 'rzeka' };
  const shapes = [{ poly: SEA, sea: true, name: 'zatoka' },
    { rect: [132, 190, 98, 110], name: 'rozlewisko', flow: [0, -0.4] }, { rect: [132, 144, 57, 111], name: 'ramię zachodnie', flow: [0, -1] },
    { rect: [176, 190, 57, 111], name: 'ramię wschodnie', flow: [0, -1] },
    { rect: [201, 211, 59, 90], name: 'basen 1', still: true }, { rect: [218, 228, 59, 90], name: 'basen 2', still: true },   // Stary Port's basins off its quay (y 60;
    // Z3: basin 1 3 b east and both 2 b shorter — the ferry's quay street on x 198 and the drawbridge's street y 92 run past them)
    RIVER,
    { poly: [[64, 210], [68, 202], [78, 200], [88, 203], [92, 211], [89, 220], [81, 224], [76, 217], [70, 222], [65, 218]], name: 'starorzecze', still: true },   // the oxbow, a kidney
    { poly: [[310.5, 97], [310, 101], [305.5, 103.5], [301, 106.5], [295, 106], [291, 103.5], [286, 101], [284.5, 97], [287, 93], [291, 90.5], [295, 88], [300.5, 88.5],
      [306.5, 89.5], [308.5, 93.5]], dry: true, name: 'Mewia', trees: [[292, 98, 0.6], [297, 101.5, 0.7], [302, 96, 0.6], [297.5, 93.5, 0.5], [305.5, 99, 0.5]] }];
  // (the islet: land in the sea, rocks all round, a few trees — Z229: 344 b², 2.3× v207's)
  // the beach (sand, land; the shapes' sea runs over its sea side): 10–14 b along the crescent's shore from the headland's shoulder to the north
  // cape, its inside edge clear of the ring (x ≥ 247.5 north of the Most Portowy) — Z229: the shore offset 2 b out and 13 b in
  const beach = [[263, 50.5], [256.5, 60], [253.5, 68.5], [252, 80], [252.5, 90], [254, 99.5], [256.5, 109.5], [260.5, 119], [264.5, 129], [269, 139], [273.5, 148.5],
    [279.5, 157.5], [286.5, 165], [294, 172], [285.5, 184], [276, 175.5], [267.5, 166.5], [261, 156], [255.5, 145.5], [250.5, 135], [248, 125], [247.5, 113], [243.5, 107],
    [239.5, 101], [237.5, 91.5], [237, 79.5], [239, 65.5], [242.5, 53.5], [247, 47]];
  // rocks: the headland (the lighthouse's spot on its tip) with its shoulder, the north cape, the islet — out of the open sea anywhere on them (D142)
  const rocks = [[[230, 60], [228, 40], [234, 23.5], [235.5, 18], [241, 15], [246.5, 18.5], [251.5, 23.5], [256.5, 29.5], [261.5, 34.5], [266.5, 38.5], [270, 42.5],
    [267.5, 47.5], [264.5, 50], [261.5, 53], [257, 50], [260, 44], [256, 38.5], [251, 33.5], [246, 27.5], [241, 22.5], [237, 27], [235, 40.5], [237, 59.5]],
    [[289.5, 167.5], [294, 172], [298, 174.5], [302, 176], [304.5, 177.5], [308, 180], [304.5, 189], [299, 194.5], [291, 197.5], [287.5, 201.5], [282.5, 196.5],
      [287.5, 191.5], [295, 188], [299, 183], [293, 179], [286, 173]],
    [[312.5, 97], [312, 102], [306.5, 105], [301.5, 108.5], [294.5, 108], [290, 105], [284, 102], [282.5, 97], [285.5, 92], [290, 89], [294.5, 86], [301, 87], [308, 88], [310, 93]]];
  const PB = zatokaPort;   // Z3 (map_zatoka_p.js): the dock, the ferry, the drawbridge, the flyover, the yards, the ship, the marina, the rail
  const h = [], v = [], br = (name) => ({ bridge: 'fixed', name }), H = (y, a, b, o) => h.push(o ? [y, a, b, o] : [y, a, b]), V = (x, a, b, o) => v.push(o ? [x, a, b, o] : [x, a, b]);
  // the ring (MAPA-ZATOKA §4): a loop round the town, 2 + 2 lanes. Z5 (MAPA-ZATOKA §4 „odcinek (278,200)–(244,116) zamienia się w drogę
  // nadmorską po łuku plaży, a NE róg w ukos”): north of ulica Plażowa its seaside side the coastal road along the beach's crescent (a street
  // of five angled pieces, map_zatoka_d.js diags), its north-east corner the angled link (the north ring ends at x 224, the east one at y 260)
  H(Y.ringN, X.ringW, X.nc, { ...br('obwodnica północna, most na rzece'), cls: 'ring' }); V(X.ringW, Y.ringS, Y.ringN, { cls: 'ring', name: 'obwodnica zachodnia' });
  V(X.ringE, Y.mk, Y.sr, { cls: 'ring', name: 'obwodnica wschodnia' });
  V(X.ringB, Y.port, Y.nh1, { cls: 'ring', name: 'obwodnica nadmorska' }); H(Y.port, X.ringP, X.ringB, { ...br('Most Portowy'), cls: 'ring', trees: true });   // (Z2: a row of trees by the Port)
  V(X.ringP, Y.ringS, Y.port, { cls: 'ring', name: 'obwodnica przy ujściu' }); H(Y.ringS, X.ringW, X.ringP, { cls: 'ring', name: 'obwodnica południowa' });
  // the west bridge onto the shipyard's island and the island's loop; the districts' streets (Z2: map_zatoka_d.js)
  H(Y.west, X.ringP, X.isW, br('most zachodni'));
  const D = zatokaTown(X, Y, H, V, br), P = PB(X, Y, H, V, br);
  H(Y.isS, X.isW, X.isE, br('brama suchego doku')); H(Y.isN, X.isW, X.isE); V(X.isW, Y.isS, Y.isN); V(X.isE, Y.isS, Y.isN);   // (Z3: the south street over the dock's gate)
  shapes.splice(6, 0, { rect: P.dock, name: 'suchy dok', still: true, dock: true },   // Z3: the dry dock (before the river: its own still water)
    { poly: P.breakwater, dry: true, name: 'falochron' });   // the marina's breakwater (land; rocks: out of the sea anywhere on it)
  rocks.push(P.breakwater);
  MAPS.zatoka = {
    schema: 1, src: 'map_zatoka.js',   // Z233: the data's schema version and its file (map_registry.js, z233_maps_test)
    menu: { title: { t: 'MIASTO', d: 'miasto nad zatoką: port, plaża, prom, a za miastem wieś i pola', ord: 1 }, net: { t: 'W MIEŚCIE', d: 'miasto nad zatoką: rzeka, mosty, prom, kolejka', ord: 1 }, pick: { t: 'miasto', ord: 2 } },   // v285h (Z233, D2972): its lines in the menus
    id: 'zatoka', name: 'Miasto nad Zatoką', W: 320, H: 320, road: 3, pave: 0.6, X, Y, water: [], shapes, beach, rocks, h, v, lockHold: true, lockPaths: true, isleLook: true,
    diags: D.diags,   // Z5: the streets off the axes (diag.js)
    bumps: { kinds: ['ogrody', 'osiedle', 'centrum'], gap: 12 },   // Z302 (D267): speed bumps on the small streets of these districts (bumps.js)
    port: { gates: P.gates, jetty: P.jetty },   // Z6 (zatoka_port_test; MAPA-ZATOKA §3 Z3 „z117_port” moved over): the port's waterway rules on (world.js
    // PORTON) — a boat and a swimmer under a fixed bridge at the water's level, the drawbridge waiting for a boat in its span; no canal here (the
    // basins open on the sea). Z117 (zplan, D1160): the Stocznia jetty with its motorboat and the buoys at the mouths (map_zatoka_p.js)
    gardenRows: 10,   // Z6 (z136): an Ogrody lot ≥ 10 b deep holds two rows of houses back to back, each to its own street (world_city.js); a garden lot
    // the water cuts keeps its further dry pieces ≥ 4 × 4 b too (water_poly.js wpPieces) — Ogrody between the river's bends had 63 houses, 23 garages
    props: D.props,   // Z246: the street props by the districts and by name (street_props.js)
    fill: D.fill,   // Z306/Z190 (zwyp, D476): café gardens, dumpsters, laundry posts, farmyard bales, benches by the dirt roads (fill.js)
    areas: D.areas, parks: D.parks, market: D.market, sprayNear: D.sprayNear, police: D.police, works: D.works, deptak: D.deptak, courts: D.courts, median: D.median,
    ferry: P.ferry, draw: P.draw, rail: P.rail, ...(P.lights ? { lights: P.lights } : {}),   // Z3: the old town's ferry, drawbridge (ferry.js, bridge.js) and rail (rail.js) by data
    // Z238 taxi (D194, OWN): the taxi ranks by rail stations — the station square under Zakłady, the avenue's pavements under Nadmorze and Śródmieście
    ranks: [{ name: 'Zakłady', at: [90, Y.wk - 2], h: 90, n: 2 }, { name: 'Nadmorze', at: [X.nad - 4.5, 190], h: 0, n: 2 }, { name: 'Śródmieście', at: [X.nad + 4.5, 238.5], h: 180, n: 2 }],
    bay: { yards: P.yards, ship: P.ship, marina: P.marina, lighthouse: P.lighthouse },   // Z3 (bay.js): containers, the crane, the ship, the marina, the lighthouse
    places: {
      // (Z5 fix: south, by ulica Portowa and Most Portowy — the rail's pillars stand on the pavements there, its turn up the avenue ahead.
      // Z250 v222: y 125, between Most Portowy and ulica Bursztynowa, out of every junction's box — v216's y 115 stood in the box of Most
      // Portowy, the car left parked there blocked the bridge's lane (zatoka_map_test). Bursztynowa 7 b ahead: the level-5 roadblock goes past it,
      // on the next block — with ≥ 8.06 b to the first junction (y 117–123.9) it fell on your own block, where AI-B6b's last-way-out check
      // never puts one (city_police_test (5), v222 note in Z250)
      start: { x: X.nh, y: 125, heading: 0, what: 'ulica Hotelowa Zachodnia w Nadmorzu, na północ — aleja Nadmorska po prawej' },
      regress: { foot: [X.nh + 2.5, Y.hot + 10], car: [X.nh + 2.5, Y.hot + 8], what: 'traffic_regress: chodnik Hotelowej Zachodniej w Nadmorzu, w połowie kwartału' },
      plain: { x: 232, y: 160, what: 'ai_t1/ai_t3: prosta ulica bez skrzyżowań na 40 b (x 232, y 160–200), na północ' },   // Z6: the old town's x 118.5
      lighthouse: { x: 240, y: 20, what: 'cypel skalisty, miejsce latarni (Z3)' }, islet: { x: 297, y: 96, what: 'wysepka Mewia' },
      beach: { x: 252, y: 120, what: 'plaża w łuku zatoki, środek' }, marina: { x: 290, y: 212, what: 'zatoczka mariny (Z3: pomosty, falochron)' },
      oxbow: { x: 79, y: 212, what: 'starorzecze w Ogrodach' }, mouth: { x: 138, y: 60, what: 'ujście zachodniego ramienia rzeki przy wyspie Stoczni' },
      bends: [[54, 290], [92, 258], [124, 198], [146, 168]],   // the river's four bends, the centres of their arcs
      cove: { x: 289, y: 212 }, cape: { x: 243.5, y: 21, what: 'cypel — na skałach przy miejscu latarni' },
      ...D.places, ...P.places,   // Z2: the districts' places (map_zatoka_d.js); Z3: the water's (map_zatoka_p.js)
    },
    river: RIVER,
    curves: [[X.ringW, Y.ringS, 10], [X.ringW, Y.ringN, 10], [X.ringB, Y.port, 8],
      [X.ringP, Y.port, 6], [X.ringP, Y.ringS, 6], ...D.curves],   // Z225: the ring's corners (r 6 by the river's mouth: a junction 10 b on); Z2: the districts'
    // (Z5: not the north-east corner — the angled link is it now — nor the two by the marina: the coastal road took that side)
  };
}
// Z6 (MAPA-ZATOKA Z2: „place z punktów w danych”; PROJEKT-PLANSZY „Osiedle”: „wspólne podwórka, boisko. Piesze przejście skraca drogę przez
// kwartał”, „Stocznia”: „plac pod stacją … terminal promu”, OWN): the board's squares, each by a point in its lot (squares.js, as the old town's
// maps.js squares) — court: the Osiedle quarter between ulica Ogrodowa and aleja Zakładowa north of ulica 172, its two slabs out to its streets, the
// estate's pitch with its footballers and ball between them; pass: the quarter east of pętla Wschodnia, cut along y 141 by a passage for people
// from the loop to ulica Grodzka; station: under the elevated rail's station Zakłady on ulica Fabryczna — the lot south of it (the respray
// bay's halls) keeps its halls back 10 b from the street, a square on the street's side, 0.6 b in from the side pavements' trees; wait: the
// strip outside the island's loop north of the ferry's slip Stocznia, its first 10 b a square (as the old town's). The island has no residential
// quarter here (no `north`). With ?zsquares=0 (build_core ZSQUARES=0) none of them: the board as v221
{ const Z = MAPS.zatoka, X = Z.X, Y = Z.Y;
  if (CITYMAP.zsquares) Z.squares = { court: { at: [(X.og2 + X.zak) / 2, (Y.n1 + Y.og) / 2] }, pass: { at: [(X.pl + X.srod) / 2, 141] },
    station: { at: [90, (Y.ringS + Y.wk) / 2], len: 10, side: 'N', inset: Z.pave }, wait: { at: [(X.isE + 176) / 2, Y.isS + 3], len: 10 } };
  Z.places.squares = { station: { rail: 'Zakłady', street: Y.wk, side: 'S', kind: 'zaklady', plan: [90, Y.wk - 2.5] },   // (plan: under the platform past the pavement)
    wait: { slip: 'Stocznia', loop: X.isE, plan: [Z.places.slipIsland.x, Z.places.slipIsland.y] },   // (the terminal: the slip's end at the quay)
    what: 'z117_squares: plac pod stacją Zakłady przy Fabrycznej, plac oczekiwania przy pochylni promu Stocznia (wyspa bez kwartału bloków)' }; }
// Z193 (Michał 5.12, reminded 17.12: „W mieście powinna być baza wojskowa z zielonymi ludzikami z bronią automatyczną i czołgiem! Wojskowe ciężarówki
// z białą gwiazdą w kółeczku. Łopocząca flaga na placu apelowym…”; D180, OWN): a military base in the Zakłady lot at the ring's south-west corner
// (ulica Fabryczna north, Ogrodowa east, the ring's curve south-west) — the hall gives way to it (base.js milBuild). fence: the wall's outer line, inside
// the lot's walking ring; gate: its one gap, onto Fabryczna (street), the hangar's roller door straight behind it (the trucks' way, gates.js); the
// barracks, the parade ground with its flagpole, a watchtower, the sentry box, sandbags; the tank's park and its patrol loop (r: its corners),
// the patrols' beats along the wall, the sentries' posts [x, y, heading], the drill's march loop and its line-up before the flag; the trucks.
{ const Z = MAPS.zatoka, X = Z.X, Y = Z.Y;
  Z.base = { name: 'Jednostka wojskowa', district: 'zaklady', fence: [21.6, 42.9, 81.6, 97.9], gate: { side: 'N', x: 33, w: 2.4, street: Y.wk },
    hangar: [30.3, 35.7, 82, 87.6], barracks: [[22.4, 29.6, 82.3, 85.6], [37.4, 40.8, 86.2, 94.8]], parade: [22.8, 30, 86.4, 94.8], flag: [26.4, 94.2],
    tower: [22, 23.2, 96.3, 97.5], box: [30.5, 31.4, 96.6, 97.5], bags: [[34.5, 35.8, 96.95, 97.3], [34.5, 34.85, 95.6, 96.95]],
    tank: { park: [39.1, 84.6, 270], loop: [36.6, 41.6, 84.6, 96.4], r: 0.9 },
    patrols: [[[22.25, 86], [22.25, 95.9], [23.6, 95.9], [23.6, 97.35], [30, 97.35]], [[36.2, 97.4], [42.4, 97.4], [42.4, 82.3], [36.3, 82.3]]],
    sentries: [[31.6, 97.1, 0], [35.2, 96.6, 0]], drill: { n: 8, files: 2, march: [23.6, 29.2, 87.2, 93], line: [26.4, 91] }, trucks: { n: 2 },
    lot: [X.ringW + 15, (Y.ringS + Y.wk) / 2] };   // (lot: a point in its lot — the walking ring round it stays the town's)
  Z.places.base = { gate: [33, 98.2], tank: [39.1, 86], what: 'Z193: jednostka wojskowa — brama od Fabrycznej (chodnik), czołg przy hangarze' }; }
// Z276 (Michał 18.12: „Zapomniałeś o bazie wojskowej!! (…) czołg, rzędy zielonych ciężarówek, plac apelowy, maszt z powiewającą flagą, biegające
// plutony rekrutów w kolumnie z kapralem na czele, na terenie bazy lądowiska śmigłowców Huey”; D218, OWN): the compound as he pictured it — the
// helipad with two utility helicopters where the second barracks stood (heli: the pads [x, y, heading], the one that flies a circuit by the clock
// and its way round the base and the town's edge), the motor pool's two rows of trucks either side of the drive (pool: [x, y of the first, heading,
// how many, the step along y]), a cinder running track round the parade ground for two platoons of recruits with their corporals (run: its loop,
// r its corners), the drill's march loop a little smaller inside it, the west patrol along the north wall (the track took the west wall's strip),
// signs „JEDNOSTKA WOJSKOWA” on Fabryczna's pavements pointing to the gate (signs: [x, y, the arrow's way]). The tank's loop now rounds the
// helipad.
{ const Z = MAPS.zatoka, D = Z.base;
  Object.assign(D, { barracks: [D.barracks[0]], parade: [23.2, 29.2, 86.8, 95], drill: { ...D.drill, march: [24, 28.4, 87.6, 93] },
    patrols: [[[23.6, 97.35], [30, 97.35]], D.patrols[1]], run: { loop: [22.45, 29.75, 86.25, 95.55], r: 1.1, platoons: 2, size: 8, files: 2 },
    heli: { pads: [[39.6, 93.4, 0], [39.6, 88.4, 0]], fly: 0, first: 600, every: 3600,
      route: [[45, 101], [41, 113], [24, 117], [9, 105], [6, 86], [14, 69], [32, 61], [51, 69], [55, 84], [47, 95.5]] },
    pool: [[30.95, 89.2, 90, 6, 1], [35.15, 89.2, 270, 6, 1]],
    signs: [[44.2, 98.35, 'W'], [21.4, 98.35, 'E'], [58.5, 101.7, 'W'], [76.5, 101.7, 'W'], [92.5, 101.7, 'W']] });
  Object.assign(Z.places.base, { heli: [39.6, 95.6], pool: [33, 91], run: [26, 96.1], wall: [38, 98.2] }); }
// Z268 (Michał 18.12: „»wieś« miała być częścią NOWEGO MIASTA!!!!!”; D209, OWN): the village on new land north of the town — the board
// 320 × 400 b, the country roads, the fields, the farm, the church square, the forests, a cove and a lake (map_zatoka_w.js).
if (typeof zatokaVillage === 'function') zatokaVillage(MAPS.zatoka);
// Z277 (Michał 18.12: „Chcę jeszcze na planszy (niech będzie większa) starego lotniska! Może gdzieś za polami?”; D219, OWN): the old airfield
// beyond the village's fields and the north forest — the board 320 × 460 b (map_zatoka_a.js). Only with the village (its land is the way there).
if (typeof zatokaAirfield === 'function') zatokaAirfield(MAPS.zatoka);
if (typeof zatokaKit === 'function') zatokaKit(MAPS.zatoka);   // Z379 (zport, D512): the estate's kit as the board's data (map_zatoka_k.js)
if (typeof zatokaL === 'function') zatokaL(MAPS.zatoka);   // v281g (D2520–D2539) rows; v282 (D2852): applied here, map_zatoka_l.js before maps.js
// which map this page (or headless core) plays: ?map=miasto in the address, FURKI_MAP in a headless core; the classic estate otherwise (Z228:
// here, after every map is registered — maps.js held it while it was the only map file)
const MAPID = (typeof location !== 'undefined' && location.search && new URLSearchParams(location.search).get('map'))
  || (typeof FURKI_MAP !== 'undefined' ? FURKI_MAP : 'osiedle');
const CITY = MAPID !== 'osiedle' && MAPS[MAPID] ? MAPS[MAPID] : null;   // null: the classic estate, built by world.js from its constants
const PORTON = !!(CITY && CITY.port);   // Z117 port: the town with its waterways joined (CITYMAP.port)
