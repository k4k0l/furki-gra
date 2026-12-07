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
    id: 'zatoka', name: 'Miasto nad Zatoką', W: 320, H: 320, road: 3, pave: 0.6, X, Y, water: [], shapes, beach, rocks, h, v, lockHold: true, lockPaths: true, isleLook: true,
    diags: D.diags,   // Z5: the streets off the axes (diag.js)
    areas: D.areas, parks: D.parks, market: D.market, sprayNear: D.sprayNear, police: D.police, works: D.works, deptak: D.deptak, courts: D.courts, median: D.median,
    ferry: P.ferry, draw: P.draw, rail: P.rail, ...(P.lights ? { lights: P.lights } : {}),   // Z3: the old town's ferry, drawbridge (ferry.js, bridge.js) and rail (rail.js) by data
    bay: { yards: P.yards, ship: P.ship, marina: P.marina, lighthouse: P.lighthouse },   // Z3 (bay.js): containers, the crane, the ship, the marina, the lighthouse
    places: {
      // (Z5 fix: south, between ulica Portowa and Most Portowy — the rail's pillars stand on the pavements there, its turn up the avenue ahead)
      start: { x: X.nh, y: 115, heading: 0, what: 'ulica Hotelowa Zachodnia w Nadmorzu, na północ — aleja Nadmorska po prawej' },
      regress: { foot: [X.nh + 2.5, Y.hot + 10], car: [X.nh + 2.5, Y.hot + 8], what: 'traffic_regress: chodnik Hotelowej Zachodniej w Nadmorzu, w połowie kwartału' },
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
// which map this page (or headless core) plays: ?map=miasto in the address, FURKI_MAP in a headless core; the classic estate otherwise (Z228:
// here, after every map is registered — maps.js held it while it was the only map file)
const MAPID = (typeof location !== 'undefined' && location.search && new URLSearchParams(location.search).get('map'))
  || (typeof FURKI_MAP !== 'undefined' ? FURKI_MAP : 'osiedle');
const CITY = MAPID !== 'osiedle' && MAPS[MAPID] ? MAPS[MAPID] : null;   // null: the classic estate, built by world.js from its constants
const PORTON = !!(CITY && CITY.port);   // Z117 port: the town with its waterways joined (CITYMAP.port)
