// @furki rank=120 core
// furki — Z277 (Michał 18.12 21:13: „Chcę jeszcze na planszy (niech będzie większa) starego lotniska! Może gdzieś za polami? Nie lotniskow
// międzynardowoe ale takie... trochę wiejke ze starymi hangarami - poza bazą wojskową. Może dałoby się wykorzystać pas lotniska do wyścigów na
// proste???”; D219, OWN): the old rural airfield on „Miasto nad Zatoką” — new land north of the village, the board 320 × 460 b (the origin in the
// south-west corner: no coordinate of the town nor of the village moves). The way there reads: ulica Szkolna → droga leśna → straight on, a gravel
// track through Las Północny → the airfield's broken fence and its open gate → the apron. One long concrete runway (east–west, cracked, its
// numbers and threshold bars faded, weeds in the joints), a taxiway, the apron, three arched corrugated hangars (one open: the crop-duster
// biplane inside, one a ruin), the aeroclub's hut with its little tower, a fuel tank, a windsock. Beside it to the west two fish ponds in the
// trees; round it the forest. No guards, no wall: it is nobody's now (the military base is in the town, Z193). Everything here is data; the
// engine reads it by MAPCAP.airfield (map_registry.js): airfield.js (the buildings, the crop-duster's day, the drag races), view_airfield.js.
// Loaded before maps.js (as map_zatoka_w.js); map_zatoka.js calls it after the village. Fiction, no real place.
// Axes as maps.js: x east, y north, the origin in the south-west corner; units b.
function zatokaAirfield(Z) {
  const H0 = Z.H, H = 460; Z.H = H;   // (the village made it 400; town0 — the board before the village — stays as it was)
  const pn = Z.h.find((r) => r[3] && r[3].name === 'droga leśna')[0];   // (the village's forest road, y 384)
  // the water: the cove's sea and the river go on past the new north edge (off the board: the open sea, the river from the north)
  const sea = Z.shapes.find((S) => S.sea), R0 = Z.shapes.find((S) => S.river), far = H + 80;
  const poly = sea.poly.map((p) => (p[1] === H0 + 60 ? [p[0], far] : p)), river = { ...R0, river: [[R0.river[0][0], H + 10], ...R0.river.slice(1)] };
  // two fish ponds west of the airfield, a dyke between them (MAPA-ZATOKA §4: water 30–35 % of the board — the new land alone would bring it to
  // 28.4 %); still water, soft banks (their corners cut twice, as the village's lake)
  const soft = (P, n = 2) => (n ? soft(P.flatMap((p, i) => { const q = P[(i + 1) % P.length], m = (a, b, t) => +(a + (b - a) * t).toFixed(3);
    return [[m(p[0], q[0], 0.25), m(p[1], q[1], 0.25)], [m(p[0], q[0], 0.75), m(p[1], q[1], 0.75)]]; }), n - 1) : P);
  const pond = (x0, x1, y0, y1, name) => ({ poly: soft([[x0, y0], [x1, y0 + 1.5], [x1, y1], [x0 + 2, y1 - 1]]), name, still: true });
  Z.shapes = [...Z.shapes.map((S) => (S === sea ? { ...S, poly } : S === R0 ? river : S)), pond(47.8, 78.4, H0 + 2.2, H - 3.8, 'staw rybny Górny'),
    pond(80.8, 110.6, H0 + 2.2, H - 3.8, 'staw rybny Dolny')]; Z.river = river;
  Z.banks = Z.banks.map((B) => B.map(([x, y]) => [x, y > H0 ? far : y]));   // (the natural banks: the cove's shore up to the new edge too)
  Z.rural = { ...Z.rural, rect: [Z.rural.rect[0], Z.rural.rect[1], Z.rural.rect[2], far] };   // (the countryside: the airfield is in it)
  // the districts: the two forests go on north (their lots now run to the new edge — one cell between droga leśna and the edge, its kind the
  // forest's, so no lot of the village changes but the north forest's own); the airfield an area of its own name (its label on the map)
  const A = { x0: 112, x1: 290, y0: H0, y1: H };
  Z.areas = Z.areas.flatMap((Q) => (Q.rural && Q.kind === 'las' && Q.y1 === H0 ? (Q.x0 > 40 ? [{ name: 'Stare lotnisko', kind: 'las', rural: true, airfield: true, ...A },
    { ...Q, y1: H }] : [{ ...Q, y1: H }]) : [Q]));
  // the trees: the river's forest on north, a row along the new edge (the forest past it drawn by view_build.js), none on the airfield
  Z.woods = [...Z.woods.map((Q) => (Q.rect[0] < 1 ? { ...Q, rect: [Q.rect[0], Q.rect[1], Q.rect[2], H - 0.5] } : Q)), { rect: [46, 289, H - 3.2, H - 0.5], s: 2.6 },
    { rect: [46, 111.5, H0 + 0.8, H - 3.2], s: 3 }];   // (round the ponds and on their dyke — none in the water: wies.js)
  // the airfield's grass: mown, dusty when dry, soft when wet (wies.js groundAt: a meadow; the paved parts are no field — airfield.js airHard)
  Z.fields = [...Z.fields, { name: 'trawa lotniska', crop: 'laka', rect: [113, 286.5, H0 + 1, H - 3.8], air: true }];
  // the way there: a gravel track from the end of ulica Szkolna (the T with droga leśna) straight north through the forest to the apron, a hollow
  // in it (rain: a puddle) — a dirt road of the data (grip.js: grunt, mud when wet), no street of the town's net (no traffic drives to the airfield)
  Z.dirt = [...Z.dirt, { name: 'żwirówka na lotnisko', w: 2.2, gravel: true, pts: [[Z.X.stE, pn + 1.3], [Z.X.stE, 408.7]] }];
  Z.hollows = [...Z.hollows, [Z.X.stE, 393.5, 0.7]];
  // the airfield (airfield.js, view_airfield.js): runway [x0, x1, y0, y1] with its two ends' numbers; the taxiway; the apron; the hangars (doors
  // north, onto the apron; open — the crop-duster's, ruin — panels gone); the aeroclub's hut, its little tower, the fuel tank, the windsock; the
  // fence (a broken one: its gaps, the gate on the track)
  Z.airfield = { name: 'Stare lotnisko', area: [A.x0, A.x1, A.y0, A.y1], runway: [128, 272, 429, 435], ends: ['09', '27'], taxi: [178, 182, 415.6, 429.2],
    apron: [148, 205, 408.5, 415.8], hangars: [{ rect: [150, 158, 401.6, 408.2] }, { rect: [161, 170.5, 401.6, 408.5], open: true }, { rect: [173.5, 181, 401.6, 408.2], ruin: true }],
    hut: [188.6, 193.6, 402, 406.6], tower: [194.2, 196.8, 402.2, 404.8], tank: [198.6, 203, 402.6, 404.2], sock: [146, 427.2],
    fence: { rect: [112.6, 287.4, H0 + 0.6, H - 2.6], gate: [Z.X.stE - 1.6, Z.X.stE + 1.6],
      gaps: [[126, 129.5], [214, 219], [252, 254], [118, 124.5], [446.5, 450], [415, 418.5], [437, 441], [405, 408.5]] },   // (gaps: along the south
    // side x, the north side x, the west side y, the east side y — two each, in that order: the sheets fallen, the posts down)
    // the crop-duster (airfield.js DUSTER): parked in the open hangar's mouth, nose north; a flight every `every` steps from `first`, between the
    // hours, not in the rain — the passes over these fields, `pass` b apart
    duster: { park: [165.75, 408.2], every: 7200, first: 1200, everyH: 3, firstH: 1.2, hours: [7, 19], fields: ['pszenica nad zatoką', 'rzepak'], pass: 6 },
    // Z278 (D220): the drag strip on the runway's west end — the lanes' lines, the start line (x), the distance (b: 80 — a quarter mile in the
    // game's scale, B ~9.6 s), the light tree between the lanes, the board of best times by the hut; the evening's meet: the cars' bays along the
    // apron's north edge, the crowd's spot
    drag: { lanes: [430.8, 433.2], start: 140, dist: 80, tree: [139.3, 432], board: [186.6, 417.2],
      meet: { cars: [[184.6, 414.3, 0], [187.6, 414.3, 0], [190.6, 414.3, 0], [193.6, 414.3, 0], [196.6, 414.3, 0], [199.6, 414.3, 0]], crowd: [189.4, 411.6], hours: [19, 24] } } };
  Object.assign(Z.places, {
    airfield: { x: Z.X.stE, y: 412, heading: 0, what: 'Z277: płyta starego lotniska przy żwirówce, na północ — pas startowy przed Tobą' },
    runway: { x: 200, y: 432, heading: 90, what: 'Z277: pas startowy, środek, na wschód' },
    track: { x: Z.X.stE, y: pn + 2.6, heading: 0, what: 'Z277: żwirówka na lotnisko u wylotu ulicy Szkolnej, na północ przez las' },
    dragLane: { x: 139.2, y: 430.8, heading: 90, what: 'Z278: tor wyścigu na prostą (lewy), przed linią startu, na wschód' } });
}
