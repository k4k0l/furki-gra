// @furki rank=110 core
// furki — Z268 (Michał 18.12: „Ty, kolego... ale »wieś« miała być częścią NOWEGO MIASTA!!!!!”; 17.12: „w dalszym ciągu nie ma wsi, pól,
// traktorów”; ChatGPT Z240, PR #5 §3; MAPA-ZATOKA.md §4 „Stan Z268”, D209, OWN): the village on „Miasto nad Zatoką” itself — new land north of
// the town, the board 320 × 400 b (the origin in the south-west corner: no coordinate of the town moves). The way out of town reads in order:
// the north ring (y 302) → the town forest's strip (y 305–320) → fields → the village street with the church → fields → the north forest.
// Two country roads go on north from streets of the town (x 74, the bridge in Ogrody; x 210, aleja Nadmorska) across the ring; the village's
// lanes on lines the town already has (x 145, 186), so no junction of the town is renumbered. Everything here is data of the schema the
// fixture „wieś” (map_wies.js) proved: fields, dirt roads with their hollows, the farm with its tractors and combine, the church square with
// the shop and the PKS stop, a pond — the engine reads it by its capabilities (map_registry.js mapCaps; wies.js, grip.js, view_wies.js).
// Loaded before maps.js (as map_zatoka_d.js); map_zatoka.js calls it with the board's data. Fiction, no real place.
// Axes as maps.js: x east, y north, the origin in the south-west corner; units b.
function zatokaVillage(Z) {
  const X = Z.X, W = (o) => ({ cls: 'wiejska', ...o }), H0 = Z.H;
  // the board as it was (cityLots draws the town's buildings and trees from its lots, then the village's: world_city.js, wies.js villageLots)
  Z.town0 = { H: H0, h: Z.h.slice(), v: Z.v.slice(), areas: Z.areas, shapes: Z.shapes, curves: Z.curves };
  Z.H = 400; const Y = { ringN: Z.Y.ringN, las: 320, wies: 352, pn: 384 };
  // the country roads (ROADCLS.wiejska: 2.6 b, one lane each way, no kerb; no lights where every arm is one — maps.js wiesOnly), appended last
  Z.v.push([X.zak, Y.ringN, Y.pn, W({ name: 'szosa do Wsi Kościelnej' })], [X.nad, Y.ringN, Y.pn, W({ name: 'szosa nad zatoką' })],
    [X.srod2, Y.las, Y.pn, W({ name: 'ulica Kościelna' })], [X.stE, Y.las, Y.pn, W({ name: 'ulica Szkolna' })]);
  Z.h.push([Y.las, X.zak, X.nad, W({ name: 'droga pod lasem' })], [Y.wies, X.zak, X.nad, W({ name: 'ulica Wiejska' })], [Y.pn, X.zak, X.nad, W({ name: 'droga leśna' })]);
  Z.curves = [...Z.curves, [X.zak, Y.pn, 8], [X.nad, Y.pn, 8]];
  // the water: the sea's north-east shore pulls inland into a cove; a still lake in the forest west of the river; the river from past the
  // north edge straight down x 38 (MAPA-ZATOKA: 30–35 % water — the new land would bring it to 28 %)
  const sea = Z.shapes.find((S) => S.sea), k = sea.poly.findIndex((p) => p[0] === 316 && p[1] === 380);
  const poly = sea.poly.slice(); poly.splice(k, 2, [313, 324], [303, 330], [293, 338], [287, 348], [285, 360], [286, 372], [289, 386], [292, 400], [292, 460], [380, 460]);
  // (Z268 review: the lake and the pond with soft banks — their corners cut twice, Chaikin; banks: the shore past y 321 is a natural bank, no quay
  // wall and no ladder — water_poly.js wpShore: out of the water anywhere along it, as off the rocks)
  const soft = (P, n = 2) => (n ? soft(P.flatMap((p, i) => { const q = P[(i + 1) % P.length], m = (a, b, t) => +(a + (b - a) * t).toFixed(3);
    return [[m(p[0], q[0], 0.25), m(p[1], q[1], 0.25)], [m(p[0], q[0], 0.75), m(p[1], q[1], 0.75)]]; }), n - 1) : P);
  Z.banks = [[[-80, 321], [400, 321], [400, 480], [-80, 480]]];
  const R0 = Z.shapes.find((S) => S.river), river = { ...R0, river: [[R0.river[0][0], 410], ...R0.river.slice(1)] };
  Z.river = river;
  Z.shapes = [...Z.shapes.map((S) => (S === sea ? { ...S, poly } : S === R0 ? river : S)),
    { poly: soft([[5, 328], [14, 322.5], [24, 324.5], [28.5, 334], [28.5, 352], [27, 368], [22, 382], [13, 389], [5, 384], [2, 358]]), name: 'jezioro leśne', still: true },
    { poly: soft([[176, 369], [179.5, 367.5], [182.6, 369], [183.2, 373.5], [182.4, 378.5], [179, 380.6], [175.6, 379.4], [174.6, 375], [175.4, 372]]), name: 'staw', still: true }];
  // the districts (rural: their lots never merge with the town's and come after them — world_city.js cityLots; the town's strip of forest too)
  const R = (name, kind, x0, x1, y0, y1, o) => ({ name, kind, x0, x1, y0, y1, rural: true, ...o });
  Z.areas = [...Z.areas.map((A) => (A.kind === 'las' && A.y0 === 305 ? { ...A, rural: true } : A)),
    R('Las nad Rzeką', 'las', 0, 45, Y.las, 400), R('Łęgi', 'pole', 45, X.zak, Y.las, 386, { label: false }),
    R('Wieś Kościelna', 'ogrody', X.zak, X.srod2, Y.las, 386), R('Gospodarstwo', 'gospodarstwo', X.srod2, X.stE, Y.las, Y.wies, { label: false }),
    R('Plac Kościelny', 'centrum', X.srod2, X.stE, Y.wies, 386, { label: false }), R('Pole przy Szkolnej', 'pole', X.stE, X.nad, Y.las, Y.wies, { label: false }),
    R('Wieś Wschodnia', 'ogrody', X.stE, X.nad, Y.wies, 386, { label: false }), R('Pola nad Zatoką', 'pole', X.nad, 320, Y.las, 386),
    R('Las Północny', 'las', 45, 320, 386, 400)];
  // the forests' trees (wies.js wiesBuildings: a jittered grid s b apart, none in the water nor on a road): west of the river round the lake,
  // the north forest behind droga leśna — a forest lot's park keeps its few trees of the town's own draws besides (OWN, D209)
  Z.woods = [{ rect: [0.8, 44.5, 321, 399.5], s: 2.6 }, { rect: [46, 300, 387.5, 399.5], s: 2.6 }, { rect: [16.5, 315, 305.4, 319.6], s: 2.6 }];   // (the third:
  // the town forest's strip between the ring and the fields, cut by the country roads into four — a forest, not its old 14 trees; Z268 review:
  // denser, the west one up to the fields past the river — none in the water, wies.js)
  // the avenues of old limes along the country roads out of town (wies.js wiesAlleys): [x of the road, y0, y1, s b apart] — both verges, off
  // the junctions, the dirt roads' mouths and the water (Z268 review: „no lime or poplar avenue along the roads”)
  Z.alleys = [[X.zak, 322, 350.5, 3.3], [X.nad, 322, 350.5, 3.3], [X.nad, 353.5, 383, 3.3], [X.stE, 322, 350.5, 3.6], [X.srod2, 356, 383, 3.4]];   // (the last:
  // the churchyard's limes along ulica Kościelna)
  // the farmsteads on the village's house lots (wies.js wiesZagrody; Z268 review: „Ogrody rows … no barns, sheds, orchards or wooden fences”):
  // street — the line they face, depth b from it, plot [min, max] b along it, empty — the share of plots left a meadow with a few trees
  Z.zagrody = { street: Y.wies, depth: 15, plot: [8.5, 12.5], empty: 0.16 };
  // the village's few street lamps on wooden poles along ulica Wiejska (view_wies.js; the town's lamps go off every village lot): [y, x0, x1, s]
  Z.vlamps = [[Y.wies, X.zak + 4, X.nad - 2, 12]];
  Z.open = ['pole', 'gospodarstwo', 'centrum'];   // the kinds whose lots get no building of the town's own (world_city.js cityBuildings)
  // the fields: a crop each (view_wies.js; grip.js GRIP.pole) — [x0, x1, y0, y1], about 1 b in from a lot's edge; none past x 284 (the cove)
  Z.fields = [{ name: 'łąka nad rzeką', crop: 'laka', rect: [46.6, 58.5, 321.6, 382.4] }, { name: 'jęczmień nad rzeką', crop: 'jeczmien', rect: [60.5, 72.1, 321.6, 334.6] },
    { name: 'ziemniaki nad rzeką', crop: 'ziemniaki', rect: [60.5, 72.1, 337.4, 382.4] }, { name: 'ziemniaki przy Szkolnej', crop: 'ziemniaki', rect: [188.6, 207.4, 322.6, 349.4] },
    { name: 'kukurydza', crop: 'kukurydza', rect: [212.6, 248.5, 321.6, 350.4] }, { name: 'buraki', crop: 'buraki', rect: [251.5, 268, 321.6, 350.4] },
    { name: 'ściernisko', crop: 'sciernisko', rect: [270, 284, 321.6, 346] }, { name: 'pszenica nad zatoką', crop: 'pszenica', rect: [212.6, 248.5, 353.6, 383] },
    { name: 'rzepak', crop: 'rzepak', rect: [251.5, 283, 353.6, 383] }];
  // behind the farmsteads each one's strip of field down to the next road — the old village's patchwork (Z268 review: „more town blocks with
  // green fill”): crops in turn, a balk 0.5 b between strips (OWN); Z340 (D483): the north strips end 0.3 b off droga leśna's kerb (were over its half)
  const crops = ['ziemniaki', 'pszenica', 'buraki', 'laka', 'jeczmien', 'rzepak', 'ziemniaki', 'sciernisko', 'kukurydza'], widths = [4.2, 3.1, 5.4, 3.6, 4.8, 2.8, 6.1, 3.9];
  for (const [y0, y1, k0] of [[321.9, 334.8, 0], [369.2, 382.4, 4]]) for (let x = 75.9, k = 0; x < 142.5; k++) { const w = Math.min(widths[(k + k0) % widths.length], 143.1 - x);
    if (w > 1.5) Z.fields.push({ name: `zagon ${Z.fields.length - 8} za stodołą`, crop: crops[(k + k0) % crops.length], rect: [+x.toFixed(2), +(x + w).toFixed(2), y0, y1] }); x += w + 0.5; }
  // the dirt roads (w b wide) and their hollows [x, y, r] — where the rain stands first (grip.js, view_wies.js)
  Z.dirt = [{ name: 'polna za wsią', w: 2, pts: [[211.6, Y.wies], [284, Y.wies]] }, { name: 'droga do brzegu', w: 2, pts: [[250, 320.6], [250, 383.6]] },
    { name: 'droga nad rzekę', w: 2, pts: [[72.4, 336], [59.5, 336]] }, { name: 'skrót przez kukurydzę', w: 1.8, pts: [[214, 323], [247, 349.5]] },
    { name: 'wjazd na podwórze', w: 2, pts: [[146.6, 333], [154, 333]] },
    { name: 'droga przez łąkę nad rzekę', w: 1.8, pts: [[72.4, 366], [69.5, 367.2], [66.2, 366.4], [63, 364.2], [59.8, 363.6], [56.4, 365.4], [53.2, 368.2], [49.6, 369.4],
      [46.6, 368.4]] }];   // (Z268 review: a bending road — a cart track winding down to the river's bank, x 45)
  Z.hollows = [[63, 364.4, 0.7], [53.4, 368.1, 0.6], [226, 352, 0.9], [240, 352, 0.7], [275, 352, 0.8], [250, 331, 0.8], [250, 368, 0.9], [66, 336, 0.7], [230, 335.85, 0.8], [150.5, 333, 0.6]];
  // the farm (its lot 146.3–184.7 × 321.3–350.7, the church across ulica Wiejska): barn, cowshed, farmhouse, silo, the yard; a tractor parked
  // for the player and the farm's old car; three tractors and a combine at work, each on its field (across a road only at right angles — D176)
  Z.farm = { yard: [154, 168, 324, 341], barn: [149, 157.5, 337, 349.4], cowshed: [163, 175.4, 342.5, 349.4], house: [168.5, 175, 323, 329.5], silo: [151.6, 325.6, 1.3],
    parked: [['TRACTOR', 160.5, 337, 0], ['C', 156, 329.5, 90]],
    tractors: [{ name: 'w burakach', route: [[254, 324], [254, 348], [258, 348], [258, 324], [262, 324], [262, 348]] },
      { name: 'na łące nad rzeką', route: [[49.5, 324], [49.5, 380]] },
      { name: 'w ziemniakach przy Szkolnej', route: [[190, 325], [190, 347], [194, 347], [194, 325]] },
      { name: 'żniwa w pszenicy', type: 'COMBINE', route: [[215, 380], [246, 380]] }],
    wake: 60 };   // (wies.js farmAwake: no player within 60 b — the farm's working vehicles stand, no step's cost)
  // the church square (its lot 146.5–184.5 × 353.5–382.5): the church with its tower, the shop and the PKS stop on ulica Wiejska, the pond
  Z.centre = { church: [149, 158, 368, 374.5], tower: [149, 152.4, 374.5, 378], shop: [162, 170, 354.4, 359], stop: { at: [155.5, 354.3], name: 'Wieś Kościelna' } };
  // the countryside (wies.js ruralAt): past the north ring, deeper than 12 b in — 40 % of the town's cars round you (18 → 7), a quarter of its walkers
  // (32 → 8), born by the village's houses and on its square only; the traffic there country cars and the PKS bus (three at most, K13), stopping
  // at the shelter (Z267); no fares to its buildings (jobs.js). [x0, x1, y0, y1] — past the board's east and north edges: those are no edge of it
  Z.rural = { rect: [45, 340, Y.las, 480], blend: 12, cars: 0.4, peds: 0.25, models: ['C', 'B', 'D', 'C', 'BUS'], mix: false,   // (mix: D2122 — no hearse nor food truck there)
    pedKinds: ['ogrody', 'centrum'] };
  // v285e (D2984, Z293 / Z288 „dziwaczny trójkołowy pojazd dostawczy”): the board's own vehicle type, by its data (pojazdy_planszy.js defineVehType:
  // fields and ranges checked there; sprite — optional, the board's own small WebP beside the page, else its drawn body) — wies: 1 slot in the village's traffic
  Z.vehTypes = { TROJKA: { nazwa: 'trójkołowiec dostawczy', profil: 'C', L: 0.82, W: 0.38, masa: 0.7, przysp: 0.8, vmax: 0.6, kolor: '#c8a032', nadwozie: 'pickup',
    sprite: 'img/plansza/trojka.webp', wies: 1, rodzaj: 'm' } };
  // Z299 (D241): the animals (animals.js, by its capability MAPCAP.animals): pens fenced with wooden rails and a gate ([side, along]) — the cows on the
  // meadow by the river east of the mowing tractor's line, the sheep behind Wieś Wschodnia's orchards, the horses in a paddock beside the farmhouse;
  // hens on the farm's yard and on a share of the farmsteads' yards, dogs on chains at kennels (the farm's by its house, a share of the farmsteads'),
  // ducks on the pond (the shape by name) — the flock the sky's birds are on this board (view_sky.js)
  Z.animals = { pens: [{ name: 'pastwisko nad rzeką', kind: 'cow', rect: [51.3, 58, 322.6, 361.4], n: 6, gate: ['N', 55] },
    { name: 'pastwisko za Wsią Wschodnią', kind: 'sheep', rect: [188.6, 203.6, 369.8, 380], n: 10, gate: ['S', 196] },
    { name: 'wybieg dla koni', kind: 'horse', rect: [176.6, 183.6, 323.6, 341], n: 3, gate: ['W', 335.5] }],
    hens: { farm: 9, share: 0.55, n: [3, 5] }, kennels: [[167.3, 331.4]], dogShare: 0.4, chain: 1.15, pond: { name: 'staw', n: 7 },
    pigs: { farm: [162.6, 327.2, 1.15, 4], share: 0.45, n: [2, 4], r: 0.95 } };   // Z307 (D269): the pigs' wallows — the farm's [x, y, r, pigs], a share of the farmsteads' (pigs.js)
  // Z305 K2 (D430, OWN; K1 D410 was a track of its own in the field by ulica Szkolna): the village line is the loop's own branch — a share of
  // its trains turns off the north ring's deck (railx.js: the corners `detour` spliced into the loop's edge that holds its two ends), comes down
  // a ramp over the town forest, runs through Wieś Kościelna on the ground (its station by ulica Wiejska, the level crossings wherever it meets
  // a road: `big` — lights and half-barriers, the rest lights only), round a loop behind the farmsteads and back under the village street in a
  // short tunnel (railtun.js: covered from y0 to y1, an open cut `cut` b long at each end, the third rail in it), up the other ramp onto the
  // loop again, the loop's way. ramps: [x, y top, x, y foot] (level 2 to 0); low: [x0, x1, y0, y1] — where the branch is on the ground
  Z.railw = { name: 'kolejka wiejska', lv: 2, ring: true, detour: [[134.5, Y.ringN], [134.5, 378], [94, 378], [94, Y.ringN]],
    ramps: [[134.5, 304.6, 134.5, 316.6], [94, 304.6, 94, 316.6]], low: [88, 141, 316.6, 392],
    tunnel: { at: [94, 337, 94, 368.5], cut: 6, deep: 1, side: 1, name: 'tunel pod Wiejską' },
    stations: [['Wieś Kościelna', 134.5, 360, 'E'], ['Leśna', 114, 378, 'N']], plat: 4, big: ['ulica Wiejska'] };   // K3 (D438): Leśna at the far end of the
  // village loop, by droga leśna (the timetable's pad shared by the two: a stop of 292 steps each)
  // Z348/Z349 (D491, OWN; Michał 21.12: „Tunel na wsi może zostać, ale powinien być także w mieście! … metro przejeżdżające na
  // estakadach także »przez budynki« … Może trzeba puścić linię metra »właśnie przez nie«?”): the green trains' second branch, the city's metro
  // (railm.js; RAILM=0: none). Off aleja Nadmorska past Śródmieście east on the deck through the big blocks' north row (the block by aleja
  // Palmowa and both halves of the big one), south through the big one's three rows over ulica Królowej, Królewska and the street by the park,
  // down a ramp in the Śródmieście park (its station Park Śródmiejski on the ground), into an open cut and west in a tunnel under the
  // Nadmorze slabs, aleja Nadmorska, Hotelowa Zachodnia and ulica Staromiejska Wschodnia; out in a cut in the riverside park, up a ramp, over
  // the park and north over ulica Staromiejska Wschodnia onto the loop where it turns north (the loop's way). Same shape as the village's data.
  Z.railw.metro = { name: 'metro', detour: [[X.nad, 251], [250, 251], [250, 168], [176, 168], [176, 184], [X.stE, 184], [X.stE, 264]],
    ramps: [[250, 212, 250, 200], [176, 182, 176, 170]], low: [[247, 253, 165, 201], [173, 179, 165, 171]],
    tunnel: { at: [183.5, 168, 242, 168], cut: 6, deep: 1, side: -1, name: 'tunel pod Nadmorzem' }, stations: [['Park Śródmiejski', 250, 186, 'W']] };
  // the village by name (tests and scenes read these: z240_field_test, scenes.js)
  Object.assign(Z.places, {
    field: { x: 216, y: 344, heading: 90, what: 'kukurydza nad zatoką, na wschód — 24 b pola przed skrótem (z240_field_test)' },
    mud: { x: 229, y: Y.wies, heading: 90, what: 'droga polna za wsią, na wschód — błoto, gdy mokro (z240_field_test)' },
    puddle: { x: 250, y: 368, what: 'zagłębienie na drodze do brzegu' }, pond: { x: 179, y: 374, what: 'staw na Placu Kościelnym' },
    farm: { x: 160.5, y: 334, what: 'podwórze gospodarstwa: traktor do wzięcia' }, church: { x: 153.5, y: 371, what: 'kościół we Wsi Kościelnej' },
    stop: { x: 155.5, y: 354.3, what: 'przystanek PKS przy ulicy Wiejskiej' }, forest: { x: 150, y: 392, what: 'Las Północny za drogą leśną' },
    village: { x: 110, y: Y.wies, heading: 90, what: 'ulica Wiejska we Wsi Kościelnej, na wschód' },
    cows: { x: 59.2, y: 342, heading: 270, what: 'za płotem pastwiska nad rzeką: krowy (Z299)' },
    sheep: { x: 196, y: 368.6, heading: 0, what: 'przed bramą pastwiska owiec za Wsią Wschodnią (Z299)' },
    horses: { x: 174.8, y: 334.5, heading: 90, what: 'przed bramą wybiegu dla koni przy gospodarstwie (Z299)' },
    xing: { x: 130.4, y: 351.35, heading: 90, what: 'przed przejazdem kolejowym z rogatkami na ulicy Wiejskiej, na wschód (Z305 K2)' },
    tunnel: { x: 91.6, y: 327, heading: 0, what: 'przy wylocie tunelu pod Wiejską, na północ — wykop z trzecią szyną (Z305 K2)' } });
}
