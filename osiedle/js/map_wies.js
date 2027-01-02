// @furki rank=100 core
// furki — Z233 fixture „wieś” (Michał 17.12: „w dalszym ciągu nie ma wsi, pól, traktorów”; GitHub #3 comment 7462995529: „mały fixture/mapa
// »wieś«: kilka dróg (w tym ukośna/łuk), las, pola, gospodarstwo, przystanek, staw”; PR #5 §3, Z240; MAPA-WIES.md, D174, OWN): a small board,
// 128 × 96 b, made of data only — the town engine builds its streets, lots, houses, traffic and people as on the other boards; what is new
// here is read off the data by its capabilities (map_registry.js mapCaps: fields, dirt, farm) and built by wies.js (the farm's buildings,
// the church, the shop, the bus stop, the forest's trees, the tractors) and grip.js (the field's, the dirt road's and the mud's grip).
// Loaded before maps.js, as map_zatoka_d.js (the page's order of maps.js, map_zatoka.js, water_poly.js, map_registry.js stays): wiesBoard() gives
// the data, maps.js registers it as MAPS.wies. Fiction, no real place.
// Axes as maps.js: x east, y north, the origin in the south-west corner; units b.
function wiesBoard() { // 128 × 96
  const X = { las: 16, wies: 52, szk: 84, wsch: 112 }, Y = { pd: 16, ko: 48, pn: 80 };
  // the paved roads: a loop round the village (droga powiatowa south, droga do stawu east, droga leśna north, droga przez pola west), its four
  // corners real curves (curves.js); ulica Wiejska through the middle, ulica Kościelna and ulica Szkolna off it — six junctions, all T
  const h = [[Y.pd, X.las, X.wsch, { name: 'droga powiatowa' }], [Y.ko, X.wies, X.wsch, { name: 'ulica Kościelna' }], [Y.pn, X.las, X.wsch, { name: 'droga leśna' }]];
  const v = [[X.las, Y.pd, Y.pn, { name: 'droga przez pola' }], [X.wies, Y.pd, Y.pn, { name: 'ulica Wiejska' }], [X.szk, Y.ko, Y.pn, { name: 'ulica Szkolna' }],
    [X.wsch, Y.pd, Y.pn, { name: 'droga do stawu' }]];
  // the districts: the forest north and west, fields south, west and in the south-east, a meadow east, the farm, the village's houses, the
  // church square. Kinds without a building of the town's own (open): the fields, the farm (its buildings by `farm`), the square (`centre`)
  const areas = [{ name: 'Las Północny', kind: 'las', x0: 0, x1: 128, y0: 80, y1: 96 }, { name: 'Las Zachodni', kind: 'las', x0: 0, x1: 16, y0: 0, y1: 80 },
    { name: 'Pola Dolne', kind: 'pole', x0: 16, x1: 128, y0: 0, y1: 16 }, { name: 'Łąki', kind: 'pole', x0: 112, x1: 128, y0: 16, y1: 80 },
    { name: 'Pola Zachodnie', kind: 'pole', x0: 16, x1: 52, y0: 16, y1: 80 }, { name: 'Gospodarstwo', kind: 'gospodarstwo', x0: 52, x1: 84, y0: 16, y1: 48 },
    { name: 'Pole za Kościołem', kind: 'pole', x0: 84, x1: 112, y0: 16, y1: 48 }, { name: 'Wieś', kind: 'ogrody', x0: 52, x1: 84, y0: 48, y1: 80 },
    { name: 'Plac Kościelny', kind: 'centrum', x0: 84, x1: 112, y0: 48, y1: 80 }];
  // the fields: a crop each (its colour and rows, view_wies.js; its ground, grip.js GRIP.pole) — rectangles [x0, x1, y0, y1], 1 b in from a lot's edge
  const fields = [{ name: 'pszenica przy drodze', crop: 'pszenica', rect: [18.6, 49.4, 18.6, 31] }, { name: 'rzepak', crop: 'rzepak', rect: [18.6, 49.4, 33, 61] },
    { name: 'kukurydza pod lasem', crop: 'kukurydza', rect: [18.6, 49.4, 63, 77.4] }, { name: 'ziemniaki', crop: 'ziemniaki', rect: [85, 97, 18.6, 29] },
    { name: 'buraki', crop: 'buraki', rect: [99, 109.4, 18.6, 29] }, { name: 'ściernisko', crop: 'sciernisko', rect: [85, 109.4, 31, 45.4] },
    { name: 'jęczmień', crop: 'jeczmien', rect: [17, 66.8, 8.2, 13.6] }, { name: 'ziemniaki dolne', crop: 'ziemniaki', rect: [69.2, 127, 8.2, 13.6] },
    { name: 'pszenica dolna', crop: 'pszenica', rect: [17, 127, 0.6, 5.8] }, { name: 'łąka', crop: 'laka', rect: [113.6, 127.4, 18.6, 77.4] }];
  // the dirt roads (w b wide): from the farm's yard to the fields, across them, one at an angle through the rapeseed; the hollows on them
  // [x, y, r] — where the rain stands first (a puddle, deeper while the ground is wet: grip.js, view_wies.js)
  const dirt = [{ name: 'droga do Pól Dolnych', w: 2, pts: [[68, 22], [68, 17.4]] }, { name: 'droga do Pól Dolnych za szosą', w: 2, pts: [[68, 14.6], [68, 7]] },
    { name: 'miedza dolna', w: 2, pts: [[17.4, 7], [127, 7]] },
    { name: 'polna przez Pola Zachodnie', w: 2, pts: [[17.6, 32], [50.4, 32]] }, { name: 'polna pod lasem', w: 2, pts: [[17.6, 62], [50.4, 62]] },
    { name: 'skrót przez rzepak', w: 1.8, pts: [[19, 33], [49.6, 61]] }, { name: 'droga na Pole za Kościołem', w: 2, pts: [[73, 30], [110.4, 30]] },
    { name: 'polna wschodnia', w: 2, pts: [[98, 17.6], [98, 46.4]] }];
  const hollows = [[30, 32, 0.9], [44, 32, 0.7], [40, 62, 0.8], [26, 62, 0.6], [34.3, 47, 0.8], [68, 11, 0.9], [44, 7, 0.8], [96, 7, 0.9], [90, 30, 0.8], [104, 30, 0.7],
    [98, 40, 0.9], [98, 22, 0.6]];
  // the farm (gospodarstwo, inside its lot 53.5–82.5 × 17.5–46.5): a barn, a cowshed, the farmhouse, a silo, the yard between; the tractors —
  // one parked for the player, three at work and a combine, each by its route (wies.js farmControl: there and back along the points, slowly)
  const farm = { yard: [60, 74, 20, 37],
    barn: [55, 63.5, 33, 45.4], cowshed: [69, 81.4, 38.5, 45.4], house: [74.5, 81, 19, 25.5], silo: [57.6, 21.6, 1.3],
    parked: [['TRACTOR', 66.5, 33, 0], ['C', 62, 25.5, 90]],   // [type, x, y, heading]: a tractor for the player, the farm's old car
    tractors: [{ name: 'orka na Polach Dolnych', route: [[68, 28], [68, 7], [20, 7]] },
      { name: 'na Polu za Kościołem', route: [[72, 30], [98, 30], [98, 45], [98, 19]] },
      { name: 'w pszenicy', route: [[21, 20], [47, 20], [47, 23.5], [21, 23.5], [21, 27], [47, 27], [47, 30.4]] },
      { name: 'żniwa w pszenicy dolnej', type: 'COMBINE', route: [[22, 3.2], [124, 3.2]] }] };   // (the combine: along the strip and back)
  // the church on the square (its nave east–west, its tower west), the shop on ulica Kościelna, the bus stop's shelter by it, the pond
  const centre = { church: [87, 96, 64, 70.5], tower: [87, 90.4, 70.5, 74], shop: [100, 108, 50.4, 55], stop: { at: [93.5, 50.3], name: 'Wieś Kościelna' } };
  const shapes = [{ poly: [[99, 62], [103, 60.5], [107.5, 61.5], [109.5, 65], [108.5, 70], [105, 73.5], [100.5, 73], [98, 69.5], [99.5, 66.5], [98, 64.5]], name: 'staw', still: true }];
  return { schema: 1, src: 'map_wies.js',   // Z233: the data's schema version and its file (map_registry.js, z233_maps_test)
    menu: { stare: true, pick: { t: 'wieś', ord: 4 } },   // v285h (Z233, D2972): no line of its own in the start menu (Z268: the village is in MIASTO), the network page's select
    id: 'wies', name: 'Wieś', W: 128, H: 96, road: 3, pave: 0.6, X, Y, water: [], shapes, h, v, areas, parks: [], market: { x: 104, y: 77 },
    gardenRows: 10, open: ['pole', 'gospodarstwo', 'centrum'],   // the kinds whose lots get no building of the town's own (world_city.js cityBuildings)
    fields, dirt, hollows, farm, centre,
    // v276d (D2122) / D2167: the village's traffic by data (traffic_spawn.js trafData, MAPCAP.vehicles) — the town's own mix as in v275 (TRAFFIC.models:
    // small cars, saloons, the PKS bus, a patrol; the mix's hearse, food truck, motorbike — mix not false), so the village drives as before; a board
    // changes its traffic here ([type, sprite]: the body it is drawn with, view_cars.js CARBODY; mix false: none of the mix's)
    vehicles: { models: ['B', 'C', 'D', 'B', 'C', 'BUS', 'POLICE'] },
    woods: [{ rect: [0.5, 15, 0.5, 79.5] }, { rect: [0.5, 127.5, 81.5, 95.5] }],   // the forest's trees (wies.js: a jittered grid, 2.2 b apart)
    curves: [[X.las, Y.pd, 8], [X.wsch, Y.pd, 8], [X.wsch, Y.pn, 8], [X.las, Y.pn, 8]],   // Z225: the loop's corners
    places: {
      start: { x: X.wies, y: 38, heading: 0, what: 'ulica Wiejska przy gospodarstwie, na północ — wieś przed tobą' },
      regress: { foot: [X.wies + 2.5, 40], car: [X.wies + 2.5, 41], what: 'traffic_regress: chodnik ulicy Wiejskiej przy gospodarstwie' },
      traffic: { x: X.wies - 2, y: 60, heading: 0, what: 'city_traffic: chodnik ulicy Wiejskiej przy rzepaku' },
      peds: { x: X.wies + 2, y: 64, heading: 0, what: 'city_peds: chodnik ulicy Wiejskiej we wsi' },
      peds2: { x: X.wsch - 2, y: 30, what: 'city_peds: drugi gracz daleko — skraj Pola za Kościołem przy drodze do stawu' },
      netStraights: [['droga powiatowa east', X.las + 10, Y.pd - 0.75, 90], ['ulica Wiejska north', X.wies + 0.75, Y.pd + 3.5, 0],
        ['droga do stawu north', X.wsch + 0.75, Y.pd + 10, 0]],   // z117_net: full throttle down three straights
      z148: { you: [X.wsch + 2.2, 64], what: 'z148: ty przy łące za drogą do stawu; reszta graczy na starcie' },
      field: { x: 22, y: 70, heading: 90, what: 'kukurydza pod lasem, na wschód (z240_field_test: z dala od traktorów)' },
      mud: { x: 28.5, y: 62, heading: 90, what: 'droga polna pod lasem, na wschód — błoto, gdy mokro (z240_field_test)' },
      puddle: { x: 30, y: 32, what: 'zagłębienie na drodze polnej przez Pola Zachodnie' }, pond: { x: 104, y: 67, what: 'staw na Placu Kościelnym' },
      farm: { x: 67, y: 30, what: 'podwórze gospodarstwa: traktor do wzięcia' }, church: { x: 91.5, y: 67, what: 'kościół' },
      stop: { x: 93.5, y: 50.3, what: 'przystanek PKS przy ulicy Kościelnej' }, forest: { x: 60, y: 88, what: 'skraj lasu przy drodze leśnej' },
      popin: { north: { x: X.wies + 0.8, y: Y.pd + 4, h: 0, to: Y.pn - 4 }, east: { x: X.las + 9, y: Y.pd - 0.8, h: 90, to: X.wsch - 9 },   // D285
        west: { x: X.wsch - 9, y: Y.pn + 0.8, h: 270, to: X.las + 9 }, what: 'z162: na północ ulicą Wiejską, na wschód drogą powiatową, na zachód drogą leśną' } } };
}
