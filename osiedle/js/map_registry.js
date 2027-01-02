// @furki rank=160 core
// @furki export=MAPSCHEMA,MAPREG,MAPNOW,MAPCAP,mapCaps,ESTATEKIT,SHOPKINDS,KIT
// furki — Z233 (Michał through ChatGPT, GitHub #3 comment 7462995529: „Furki jako silnik wielu światów, a nie zbiór wyjątków dla konkretnej
// planszy”; D164, OWN): the boards' registry. One entry per board — its id, display name, schema version, data source and capabilities.
// A town board's capabilities are read off its data (mapCaps: what the data holds, nothing kept by hand), so a new board registered in MAPS
// gets them by its data alone. The classic estate (`osiedle`) is legacy: world.js builds it from its constants, its entry is declared here
// (D164: a declared legacy entry, no adapter yet). Loaded right after the maps' data (maps.js, map_zatoka.js) and water_poly.js; nothing here
// runs in the step and nothing draws a random number — the registry changes no trace. Checked by experiments/z233_maps_test.js (the schema
// of every board's data, its references by name, a broken copy caught); experiments/z233_coupling_test.mjs counts the code that still
// branches on one board (docs/map-coupling.md) — new code asks MAPCAP, not the map's id nor a field only one board has.
const MAPSCHEMA = 1;   // the town boards' data schema (z233_maps_test: required fields, types, references between sections)
// Z233 step 2 (D172): the estate's own features — built by world.js and its modules from the estate's constants (the car wash, the bus stops,
// the ice-cream van, the estate's services on their bases and its tow truck, the sweeper, the garbage round, the cement works and its mixer, the
// busker, the cargo and its forklifts, the fresh asphalt, the courier's bag, the phone booths, the scrapyard magnet). No town board's data
// describes any of them, so mapCaps reads each as false; a board whose data gets one gains it here (then that feature reads the board's data).
const ESTATEKIT = ['wash', 'stops', 'icecream', 'services', 'tow', 'sweeper', 'garbage', 'cement', 'busker', 'cargo', 'surface', 'courier', 'phones', 'magnet'];
const SHOPKINDS = ['osiedle', 'srodmiescie', 'stare'];   // the districts whose buildings by a main street take shop fronts with the shops' signs
// (world_city.js cityBuildings: CITYLOOK.shops, PIZZA among them — the jobs' shop sign, jobs.js JOBDEFS)
function mapCaps(M) {   // a town board's capabilities from its data
  const runs = [...M.h, ...M.v].map((r) => r[3] || {}), S = M.shapes || [];
  return { city: true, legacy: false, waterShapes: S.length > 0, waterRects: M.water.length > 0, sea: !!M.coast || S.some((s) => s.sea),
    bay: !!M.bay, ferry: !!M.ferry, drawbridge: !!M.draw, rail: !!M.rail, flyover: runs.some((o) => o.fly), diagonals: !!M.diag || !!(M.diags && M.diags.length),
    beach: !!M.beach || !!(M.coast && M.coast.beach), marina: !!(M.bay && M.bay.marina) || !!(M.coast && M.coast.marina),
    port: !!M.port, canal: !!(M.port && M.port.canal), curves: !!(M.curves && M.curves.length), median: !!M.median, courts: !!M.courts,
    deptak: !!M.deptak, works: !!M.works, squares: !!M.squares, props: !!M.props, lockHold: !!M.lockHold,
    fill: !!M.fill,   // (Z306/Z190/Z350, zwyp: the board's fill — café gardens, dumpsters, bales; its promenade's planters and café tables: fill.js, donice.js)
    base: !!M.base,   // (Z193: a military base — its compound, soldiers, tank and trucks: base.js, base_army.js)
    townTraffic: M.h.length > 0 && M.v.length > 0,   // (Z233 step 2: the junction net CITYNET from its streets both ways — the town's traffic rules)
    sewers: runs.some((o) => (o.cls || 'two') !== 'one'),   // (a street wider than a one-way lane: the sewer graph runs under those, sewer.js sewBuild)
    jobs: !M.bare && M.areas.some((A) => SHOPKINDS.includes(A.kind)),   // (buildings with shop fronts, the job's PIZZA among their signs)
    taxi: !M.bare && M.areas.some((A) => SHOPKINDS.includes(A.kind)) && !!(M.ranks && M.ranks.length),   // (Z238 taxi, D194: the orders and taxi ranks by data — taxi.js)
    fields: !!(M.fields && M.fields.length), dirt: !!(M.dirt && M.dirt.length), farm: !!(M.farm && M.farm.tractors),   // Z233 fixture „wieś”, Z240 (D174, D175):
    // fields — the ground's crops (wies.js groundAt: grip.js GRIP.pole, the brown dust); dirt — dirt roads and their hollows (grunt, mud, puddles);
    // farm — its buildings, the tractors parked and at work (wies.js farmWorld, farmControl)
    busStop: !!(M.centre && M.centre.stop),   // Z267 (D208): a bus stop in its data — the town's buses pull in there (crowd.js townStops, PKSSTOP)
    rural: !!M.rural,   // Z268 (D209): a countryside on a town board — fewer cars and walkers there, its own traffic, no fares (wies.js ruralAt)
    airfield: !!M.airfield,   // Z277 (D219): an old airfield — its hangars, the crop-duster's day, the drag strip on its runway (airfield.js)
    animals: !!M.animals,   // Z299 (D241): farm animals by data — pens, hens' yards, dogs at kennels, the pond's ducks (animals.js)
    vehicles: !!M.vehicles,   // v276d (D2122; D2167: asked here, not of the data): the board's traffic types by data (traffic_spawn.js trafData)
    vehTypes: !!M.vehTypes,   // v285e (D2984): vehicle types of the board's own by data — size, speed, paint, body, a sprite (pojazdy_planszy.js)
    bumps: !!M.bumps,   // Z302 (D267): speed bumps on its small streets, by the districts its data names (bumps.js)
    railx: !!M.railw,   // Z305 K1 (D410): the village line — down from the ring's deck, round the fields, its level crossings (railx.js)
    ramps: !!(M.kit && M.kit.ramps),   // Z386 (zport, D530): dedicated jump ramps by data (jump.js)
    miejsca: !!(M.kit && M.kit.miejsca && M.kit.miejsca.length),   // Z366 (zreag, D600): big places by data — the mall and its car park (miejsce.js)
    lodzie: !!(M.lodzie && M.lodzie.flota && M.lodzie.flota.length),   // Z503 (v281g, D2530): boats sailing the board's water on their lanes (lodzie.js)
    zycieWody: !!M.zycieWody,   // Z504 (v281g, D2535): shoals and dolphins now and then under its water (ryby.js)
    ...Object.fromEntries(ESTATEKIT.map((k) => [k, !!(M.kit && M.kit[k])])) };   // Z379 (zport, D512): the estate's kit by a board's data (map_zatoka_k.js)
}
// A1-lite (v238, PLAN-RAMY §3 pt 5): a capability the estate does not name below is false for it — a new key of mapCaps needs no second
// edit here (the keys of the first data board's caps; the estate's literal as before, every key it names keeps its value; v245: in the town boards’ key order)
const legacyCaps = (C) => { const B = Object.keys(MAPS)[0], K = B ? Object.keys(mapCaps(MAPS[B])) : Object.keys(C);   // v245: in the town boards' key order
  return Object.fromEntries([...K.map((k) => [k, k in C ? C[k] : false]), ...Object.keys(C).filter((k) => !K.includes(k)).map((k) => [k, C[k]])]); };
const MAPREG = { osiedle: { id: 'osiedle', name: 'Osiedle', schema: 0, src: 'world.js', legacy: true,
  menu: { stare: true, title: { t: 'OSIEDLE', d: 'piaskownica: wszystkie mechaniki', ord: 2 }, net: { t: 'NA OSIEDLU', d: 'osiedle: wszystkie mechaniki, mecz kuriera', ord: 3 }, pick: { t: 'osiedle', ord: 1 } },   // v285h (D2972): its menus' lines
  caps: legacyCaps({ city: false, legacy: true, waterShapes: false, waterRects: true, sea: false, bay: false, ferry: true, drawbridge: true, rail: false, flyover: true,
    diagonals: false, beach: false, marina: false, port: false, canal: false, curves: false, median: false, courts: false, deptak: false, works: false,
    squares: false, props: false, lockHold: false, base: false, townTraffic: false, sewers: false, jobs: false, taxi: false, fields: false, dirt: false, farm: false,
    busStop: false, rural: false, airfield: false,
    animals: false, bumps: false,
    ...Object.fromEntries(ESTATEKIT.map((k) => [k, true])) }) } };   // (the estate's river, its drawbridge and ferry, the viaduct VIA; its grid's own
// traffic, no sewers nor orders — those are the town's — and every feature of its own kit)
for (const id of Object.keys(MAPS)) { const M = MAPS[id];
  MAPREG[id] = { id, name: M.name, schema: M.schema, src: M.src, legacy: false, menu: M.menu || {}, caps: mapCaps(M) }; }   // v285h (Z233, D2972): menu — the board's lines in
// the start menu (title), its network game (net), the network page's select (pick), each with its order (ord); stare — an old board, shown only with ?stare=1
const MAPNOW = MAPREG[CITY ? CITY.id : 'osiedle'], MAPCAP = MAPNOW.caps;   // this page's (this core's) board and what it has
const KIT = CITY && MAPNOW.caps.city ? CITY.kit || null : null;   // Z379 (zport, D512): this board's kit section — where the estate's features stand on it (none: null)
// Z236 C2 (D197): the board's public places (mapVenues, MAPVENUES) — since zd (D382) a source of places of the frame of places, venue.js
