// @furki rank=130 core
// @furki export=CITYMAP,MAPS,mapCheck,ROADCLS,roadCls
// @furki switch=PORT url=port default=on z=Z117 v=v172 — PORT=0 MAP=miasto sh build_core.sh OUT.js — switched off (maps.js CITYMAP, FURKI_PORT);
// @furki switch=WORKS url=works default=on z=Z117 v=v185 — WORKS=0 MAP=miasto: the town without the works' yards, the depot and the police station's door (maps.js CITYMAP.works)
// @furki switch=SQUARES url=squares default=on z=Z117 v=v186 — SQUARES=0 MAP=miasto: the town without the Osiedle's courtyard pitch and passage and the island's squares (maps.js CITYMAP.squares)
// @furki switch=PLAZAS url=plazas default=on z=Z117 v=v187 — PLAZAS=0 MAP=miasto: the town without Śródmieście's squares in front of the towers on the avenue (maps.js CITYMAP.plazas)
// @furki switch=COURTS url=courts default=on z=Z190,Z197 v=v200 — COURTS=0: no kamienice's courtyards nor Osiedle yards
// @furki switch=GRID url=grid default=on z=Z190 v=v204 — GRID=0 MAP=miasto: the town's grid as v201 (no T-junctions, jogs, the new squares and rows of trees; maps.js CITYMAP.grid)
// @furki switch=DEPTAK url=deptak default=on z=Z190,Z197 v=v200 — DEPTAK=0: no promenade
// @furki switch=COUPLES url=couples default=on z=Z190,Z197 v=v200 — COUPLES=0: no pairs on it (maps.js CITYMAP.courts / .deptak / .couples)
// @furki switch=COAST url=coast default=on z=Z190,Z188,Z195 v=v202 — COAST=0: no sea round the town (and so no beach, no marina; the world 256 b wide again)
// @furki switch=BEACH url=beach default=on z=Z190,Z188,Z195 v=v202 — BEACH=0: no beach;
// @furki switch=MARINA url=marina default=on z=Z190,Z188,Z195 v=v202 — MARINA=0: no marina (maps.js CITYMAP.coast / .beach / .marina)
// @furki switch=ZSQUARES url=zsquares default=on z=Z228 v=v221 — ZSQUARES=0 MAP=zatoka: the board without its squares (the Osiedle's pitch and passage, the station Zakłady's square, the ferry's
// @furki switch=ZSQUARES — waiting square; maps.js CITYMAP.zsquares)
// @furki switch=MEDIAN url=median default=on z=Z226,Z225 v=v205 — MEDIAN=0: the avenues without their green median (5 b again)
// @furki switch=DIAG url=diag default=on z=Z225 v=v208 — DIAG=0: no diagonal avenue (maps.js CITYMAP.diag; the town as v205)
// @furki switch=CURVES url=curves default=on z=Z226,Z225 v=v205 — CURVES=0: the corners square again (maps.js CITYMAP.median / .curves; both off: the town as v204)
// furki sandbox — maps as data (PROJEKT-PLANSZY.md, MAPA-MIASTO.md). The classic estate (`osiedle`) is still built by world.js from
// its constants; `miasto` is the big town of the project (ChatGPT + Michał, 29.11), laid out here in game units (b): north up, y grows
// north, x east, streets 3 b wide like the estate. Streets are runs along a line: h = [y, x0, x1, opts], v = [x, y0, y1, opts];
// junctions are where runs cross, a run's free end is a dead end (a quay, a ferry slip). Water is rectangles [x0, x1, y0, y1];
// a run over water needs opts.bridge ('fixed' | 'draw' | 'rail-free') or it is an error (mapCheck). Areas name the districts.
// OWN layout (the project gives the order of districts and the island plan in relative units; sizes set here, to be tuned by drives).
const MAPS = {};
// Z117 (PROJEKT-PLANSZY „Przepłynąć motorówką wokół wyspy”, „Pod stałymi mostami zostawić prześwit i szerokość dla motorówek”, OWN): the
// port's waterways — a canal from the east arm through both Stary Port basins under two fixed bridges, a jetty with a motorboat at Stocznia,
// buoys at the basins' mouths. On by default (Michał sees it from the start screen); a switch for the trace check: ?port=0 on the page,
// FURKI_PORT = false in a headless core (build_core.sh PORT=0) — off, the town is v164's to the last building (its golden traces as pinned then)
const CITYMAP = { port: (() => { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('port') : null;
  return q != null ? q !== '0' : typeof FURKI_PORT !== 'undefined' ? !!FURKI_PORT : true; })(),
  // Z117 slice 10 (PROJEKT-PLANSZY „Zakłady”, OWN): the works' fenced yards on the straight street zak1 — gates into them, the cement works
  // with its silos, the municipal depot whose units drive out through roller doors — and the town police station's door (gates.js). On by
  // default; ?works=0 on the page, FURKI_WORKS = false in a headless core (build_core.sh WORKS=0) — off, the town is v182's to the last byte
  works: (() => { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('works') : null;
    return q != null ? q !== '0' : typeof FURKI_WORKS !== 'undefined' ? !!FURKI_WORKS : true; })(),
  // Z117 slice 11 (PROJEKT-PLANSZY „Osiedle”, „Stocznia”, OWN): the Osiedle's shared courtyard with a pitch and a passage for people through a
  // quarter; on the island the square under the station, the residential quarter in the north, the ferry's waiting square (squares.js). On by
  // default; ?squares=0 on the page, FURKI_SQUARES = false in a headless core (build_core.sh SQUARES=0) — off, the town is v185's to the last byte
  squares: (() => { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('squares') : null;
    return q != null ? q !== '0' : typeof FURKI_SQUARES !== 'undefined' ? !!FURKI_SQUARES : true; })(),
  // Z117 slice 12 (PROJEKT-PLANSZY „Śródmieście”: „odsunięte od jezdni place”, OWN): paved squares in front of towers by the avenue, set back
  // from the carriageway behind the pavement (squares.js). On by default; ?plazas=0 on the page, FURKI_PLAZAS = false in a headless core
  // (build_core.sh PLAZAS=0) — off, the town is v186's to the last byte
  plazas: (() => { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('plazas') : null;
    return q != null ? q !== '0' : typeof FURKI_PLAZAS !== 'undefined' ? !!FURKI_PLAZAS : true; })(),
  // Z190/Z197 (Michał 5.12, the map's revision, slice 1 — MAPA-MIASTO.md „Rewizja planszy”, OWN; courts.js, deptak.js): courts — kamienice round a
  // courtyard with gates through them and yards with a trzepak, benches and a sandbox between the Osiedle's blocks; deptak — the promenade in
  // Śródmieście with cafés; couples — pairs hand in hand on it. On by default; ?courts=0 / ?deptak=0 / ?couples=0 on the page, FURKI_COURTS /
  // FURKI_DEPTAK / FURKI_COUPLES = false in a headless core (build_core.sh COURTS=0 DEPTAK=0 COUPLES=0) — all off, the town is v199's to the last byte
  courts: CITYSW('courts', typeof FURKI_COURTS !== 'undefined' ? FURKI_COURTS : true), deptak: CITYSW('deptak', typeof FURKI_DEPTAK !== 'undefined' ? FURKI_DEPTAK : true),
  couples: CITYSW('couples', typeof FURKI_COUPLES !== 'undefined' ? FURKI_COUPLES : true),
  // Z190/Z188/Z195 (Michał 5.12: „motyw wyspy jako planszy jest bardzo ciekawy”, „Musimy też mieć plażę!”, „Zróbmy marinę!”), the map's revision,
  // slice 2 (MAPA-MIASTO.md „Rewizja planszy”, OWN; coast.js, beach.js, view_coast.js): coast — the town an island, the sea past the ring on all four
  // sides (the world 22 b wider in the east: a breakwater, the open sea); beach — sand, a boardwalk, palms, a pier, people on towels and blankets,
  // umbrellas; marina — teak jetties with motorboats and yachts behind the breakwater. On by default; ?coast=0 / ?beach=0 / ?marina=0 on the page,
  // FURKI_COAST / FURKI_BEACH / FURKI_MARINA = false in a headless core (build_core.sh COAST=0 BEACH=0 MARINA=0) — all off, the town is v200's to the last byte
  coast: CITYSW('coast', typeof FURKI_COAST !== 'undefined' ? FURKI_COAST : true),
  // Z190 slice 3 (Michał: „taksówkowa siatka ulic jest monotonna”, MAPA-MIASTO.md „Rewizja planszy”, OWN): the grid broken inside the districts —
  // cross-streets moved half a quarter (T-junctions, jogs), streets that end at a park, squares in Zakłady and the Port, rows of trees (gridBreak).
  // On by default; ?grid=0 on the page, FURKI_GRID = false in a headless core (build_core.sh GRID=0) — off, the town is v202's to the last byte
  grid: CITYSW('grid', typeof FURKI_GRID !== 'undefined' ? FURKI_GRID : true),
  // Z226 (Michał 6.12: „Drogi dwujezdniowe powinny być rozdzielane jakoś szerzej … pas zieleni między jezdniami? Przy plaży z palmami, gdzie indziej
  // z drzewami albo żywopłotem”, OWN; median.js, view_median.js): both avenues get a green median 3 b wide between their carriageways — palms in
  // Śródmieście (the beach's side), trees in Osiedle, a hedge in Ogrody and the Port, under the elevated rail grass with the rail's pillars; paved
  // gaps with zebras where people cross. Z225 (Michał 6.12: „rozważ … prawdziwych zakrętów”, OWN; curves.js): where a street turns with no other
  // street there (three of the ring's corners, one of the island's loop, three of the river's quays, the L in Ogrody — `curves` below) the corner is a
  // real curve — cars drive the arc, the lots and buildings keep clear of it. On by default; ?median=0 / ?curves=0 on the page, FURKI_MEDIAN /
  // FURKI_CURVES = false in a headless core (build_core.sh MEDIAN=0 CURVES=0) — both off, the town is v204's to the last byte
  median: CITYSW('median', typeof FURKI_MEDIAN !== 'undefined' ? FURKI_MEDIAN : true), curves: CITYSW('curves', typeof FURKI_CURVES !== 'undefined' ? FURKI_CURVES : true) };
// Z225 slice 1 of the diagonal avenue (MAPA-MIASTO.md „ukośna aleja”, OWN; diag.js, diag_traffic.js, view_diag.js): an avenue at an angle from the
// market's north-west corner to the ring by the north bridge. On by default; ?diag=0 on the page, FURKI_DIAG = false in a headless core (build_core.sh
// DIAG=0) — off, the town is v205's to the last byte
CITYMAP.diag = CITYMAP.grid && CITYSW('diag', typeof FURKI_DIAG !== 'undefined' ? FURKI_DIAG : true);
CITYMAP.beach = CITYMAP.coast && CITYSW('beach', typeof FURKI_BEACH !== 'undefined' ? FURKI_BEACH : true);   // (no sea, no beach nor marina)
CITYMAP.marina = CITYMAP.coast && CITYSW('marina', typeof FURKI_MARINA !== 'undefined' ? FURKI_MARINA : true);
// Z246 (Michał 8.12: „W zatoce nie ma śmietników, arbuzów...”, OWN; street_props.js): a board's street props from its data (CITY.props) — bins,
// melon stalls, carts, hydrants, phone booths, kiosks (a board without props data, the old town, never had any). Its switch ZPROPS went in D363.
// Z6 (MAPA-ZATOKA Z2 „place z punktów w danych”, OWN): the squares of „Miasto nad Zatoką” (map_zatoka.js, squares.js). On by default; ?zsquares=0 on
// the page, FURKI_ZSQUARES = false in a headless core (build_core.sh ZSQUARES=0) — off, the board is v221's to the last byte (?squares=0 too)
CITYMAP.zsquares = CITYMAP.squares && CITYSW('zsquares', typeof FURKI_ZSQUARES !== 'undefined' ? FURKI_ZSQUARES : true);
function CITYSW(k, dflt, kind) { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get(k) : null, v = q != null ? q !== '0' : !!dflt;
  (CITYSW.seen || (CITYSW.seen = {}))[k] = { v, d: !!dflt, kind: kind || 'sim' }; return v; }   // A2 (D356): what the page read, for the network game's welcome
// (multiplayer/netsw.mjs); kind — 'view' (a view_*.js module's: the page's look, each player's own), 'net' (what the host sends: netgore.js), else the simulation's
// Z127 (Michał 2.12: „BRAKUJE ULIC O RÓŻNYCH SZEROKOŚCIACH W PLANACH MAP — jednokierunkowe, dwukierunkowe, wielopasmowe, autostrady,
// obwodnice”, OWN): a street's class sets its width and its lanes (the centre of each lane from the street's line, on the right-hand side).
const ROADCLS = { one: { w: 2.2, lanes: [0] }, two: { w: 3, lanes: [0.75] }, ave: { w: 5, lanes: [0.85, 1.85] }, ring: { w: 6, lanes: [1.05, 2.1] },
  fast: { w: 5, lanes: [0.85, 1.85] } };   // v116 (D48): the fast road — 2 + 2 lanes behind a barrier (ready; not on the map yet)
ROADCLS.wiejska = { w: 2.6, lanes: [0.65] };   // Z268 (D209, OWN): a country road — one narrow lane each way, no kerb, no lights where every arm is one
const wiesOnly = (runs, x, y, e = 0.01) => runs.filter((R) => (R.hz ? Math.abs(R.c - y) < e && x >= R.a - e && x <= R.b + e
  : Math.abs(R.c - x) < e && y >= R.a - e && y <= R.b + e)).every((R) => R.o.cls === 'wiejska');   // (world_city.js cityNet: such a junction has no lights)
const roadCls = (o) => (o && o.med ? medCls(o) : ROADCLS[(o && o.cls) || 'two'] || ROADCLS.two);
const MEDCLS = new Map();   // Z226: an avenue with a median o.med b wide — its lanes moved out by half of it, the street that much wider
function medCls(o) { const B = ROADCLS[o.cls] || ROADCLS.ave; let C = MEDCLS.get(o.med);
  if (!C) MEDCLS.set(o.med, (C = { w: B.w + o.med, lanes: B.lanes.map((k) => k + o.med / 2), med: o.med })); return C; }
{ // the town: x 0..256, y 0..256 (Z117, D15/D26: not smaller than the original's 256 × 256 — v103; v64–v102 had 140 × 96)
  // One set of street lines for the whole town (mapCheck: lines ≥ 3 b apart), each district takes its own subset; the island 54 × 100,
  // two arms of the river round it, the river on north and south, four bridges, the ferry, the dry docks, the port's basins.
  const X = { ringW: 8.5, og1: 22.5, os1: 36.5, os2: 50.5, mainW: 64.5, os3: 78.5, quayW: 92.5, isW: 118.5, qW: 124.5, isM: 139.5, qE: 152.5, isE: 160.5,
    quayE: 186.5, cb1: 200.5, aven: 214.5, cb2: 230.5, ringE: 247.5 };
  const Y = { ringS: 8.5, zak1: 24.5, zak2: 36.5, zak3: 48.5, isS: 72.5, ferry: 88.5, os0: 96.5, west: 110.5, os2: 124.5, os3: 138.5, draw: 150.5, isN: 156.5,
    os4: 166.5, og0: 184.5, og1: 196.5, og2: 208.5, og3: 222.5, og4: 234.5, ringN: 247.5 };
  const water = [
    [130, 146, 168, 256], [130, 146, 0, 56],   // the river north and south of the island, to the map edge
    [98, 112, 56, 168], [166, 180, 56, 168],   // the west and the east arm round Wyspa Stoczniowa (the island: x 112..166, y 62..162)
    [98, 180, 162, 168], [98, 180, 56, 62],   // water round both ends of the island
    [124, 130, 62, 70], [148, 154, 62, 70],   // Stocznia: two dry docks open to the south
    [194, 204, 40, 66], [218, 228, 40, 66],   // Stary Port: two basins between the warehouses
  ];
  // Z117 port (CITYMAP.port, OWN): the canal from the east arm (x 180) through basin 1 into basin 2, 6 b wide (a motorboat turns in 4.5 b at
  // its steering speed), 1 b into the water at both ends (no seam where two rectangles meet); the two port streets over it (x 186.5, the
  // avenue x 214.5) are fixed bridges at street level — a level of clearance over the water, as the estate's low bridge
  const PORTW = { canal: [179, 219, 57, 63] };
  // Z190 coast (OWN): the sea from the ring's outer pavement to the world's edge (a strip 4.75 b wide west, south and north — the ring stays the
  // town's edge road), in the east the world goes on to x 278: the marina's basin off the port's quay (x 251.5), a stone breakwater (x 267–268.5,
  // y 0–104) with the open sea behind it, the beach north of y 118 to the open sea at x 267. Every water ≤ 12 b from a way out (Z210: a ladder, the beach)
  const SEA = CITYMAP.coast ? { W: 278, edge: 4.75, quay: 251.5, shore: 267, wall: [267, 268.5, 0, 104], gap: [40, 50], top: 251.25, beachY: 118 } : null;   // (on the 0.25 b
  // grid: water_city.js and view_city.js walk a quay's side in 0.25 b steps)
  const SEAR = SEA ? [[0, SEA.edge, 0, 256], [0, SEA.shore, 0, SEA.edge], [0, SEA.W, SEA.top, 256], [SEA.wall[1], SEA.W, 0, SEA.wall[3] + 1],
    [SEA.shore, SEA.W, SEA.wall[3], 256], [SEA.quay, SEA.shore, SEA.edge - 1, CITYMAP.beach ? SEA.beachY : SEA.top],   // (after the canal: the last of the water)
    [SEA.shore - 1, SEA.shore + 1, SEA.wall[3], CITYMAP.beach ? SEA.beachY : SEA.top], [SEA.shore - 1, SEA.wall[1] + 1, ...SEA.gap]] : [];   // Z224 (Michał 6.12: „Nie da
  // się wypłynąć za falochron”): waters overlap 1 b where they join (as the canal — on a shared side neither was water), the basin's mouth north of
  // the breakwater's head and a gap through it (y 40–50) to the open sea
  if (CITYMAP.port) water.push(PORTW.canal);
  water.push(...SEAR);   // Z190 coast
  const fx = (o) => Object.assign({ bridge: 'fixed' }, o || {}), h = [], v = [];
  const H = (y, a, b, o) => h.push(o ? [y, a, b, o] : [y, a, b]), V = (x, a, b, o) => v.push(o ? [x, a, b, o] : [x, a, b]);
  // the ring: the outer loop over the north and the south bridge
  H(Y.ringS, X.ringW, X.ringE, fx({ name: 'obwodnica południowa, most południowy', cls: 'ring' }));
  H(Y.ringN, X.ringW, X.ringE, fx({ name: 'obwodnica północna, most północny', cls: 'ring' }));
  V(X.ringW, Y.ringS, Y.ringN, { cls: 'ring' }); V(X.ringE, Y.ringS, Y.ringN, { cls: 'ring' });   // Z127: the ring 2 + 2 lanes with a barrier
  // the west bank: Zakłady (long straights, big blocks), Osiedle (blocks), Ogrody (small plots)
  for (const y of [Y.zak1, Y.zak3]) H(y, X.ringW, X.qW);   // south of the island's water: right to the river's west quay
  H(Y.zak2, X.ringW, X.mainW); H(Y.isS, X.ringW, X.quayW); H(Y.os0, X.ringW, X.quayW);
  for (const y of [Y.os2, Y.os3, Y.isN, Y.os4]) H(y, X.ringW, X.quayW);
  for (const y of [Y.og0, Y.og1, Y.og2, Y.og3, Y.og4]) H(y, X.ringW, X.qW);
  H(Y.west, X.ringW, X.isE, fx({ name: 'most zachodni' }));   // Osiedle → over the west arm → the island, under the station square
  const MED = CITYMAP.median ? { med: 3 } : {};   // Z226: the avenues' green median
  V(X.os1, Y.ringS, Y.ringN); V(X.mainW, Y.ringS, Y.ringN, { name: 'aleja zachodnia', cls: 'ave', ...MED }); V(X.quayW, Y.ringS, Y.ringN);
  V(X.og1, Y.os0, Y.ringN, { cls: 'one', dir: 'N' }); V(X.os2, Y.os0, Y.ringN); V(X.os3, Y.os0, Y.ringN, { cls: 'one', dir: 'S' });   // Z127: a one-way pair
  V(X.qW, Y.ringS, Y.zak3); V(X.qW, Y.og0, Y.ringN);   // the river's west quay, south and north of the island's water
  // Wyspa Stoczniowa: the loop, the middle street to the station square, the ferry's slip
  H(Y.isS, X.isW, X.isE); H(Y.isN, X.isW, X.isE); V(X.isW, Y.isS, Y.isN); V(X.isE, Y.isS, Y.isN); V(X.isM, Y.isS, Y.isN);
  H(Y.os3, X.isW, X.isE);   // the island's north: a living quarter round the loop (PROJEKT-PLANSZY: „kwartał mieszkalny na północy”)
  H(Y.ferry, X.isE, 166, { slip: 'Stocznia' }); H(Y.ferry, 180, X.quayE, { slip: 'Stary Port' });   // the ferry crosses between the two slips
  H(Y.draw, X.isW, X.ringE, { bridge: 'draw', name: 'most zwodzony' });
  // the east bank: Stary Port (south), Śródmieście (north)
  V(X.qE, Y.ringS, Y.zak3); V(X.qE, Y.og0, Y.ringN);   // the river's east quay, south and north
  V(X.isE, Y.og0, Y.ringN); V(X.quayE, Y.ringS, Y.ringN, CITYMAP.port ? fx({ name: 'ulica portowa, most nad kanałem' }) : undefined); V(X.cb1, Y.isS, Y.ringN);
  V(X.aven, Y.ringS, Y.ringN, { name: 'aleja', cls: 'ave', ...(CITYMAP.port ? { bridge: 'fixed' } : {}), ...MED });   // Z117 port: both over the canal
  // v116 (Z117, D48, OWN — PROJEKT-PLANSZY „Estakady”): the east side's street rises over the two port streets on a flyover — fly: the deck
  // from y 18 to 41 (zak1 and zak2 run under it, no junction), ramps 4 b long down to y 14 and 45; the nearest junctions beyond them (the
  // ring to the south bridge, the island's south street) are the ways on and off. Still one run of its old class: the fast class (5 b) widens
  // the whole line and reshapes the lots beside it, a split run reshuffles where every traffic car is born — either swung a town test (D48)
  // v123 (Z137, D51 — Michał 3.12: „D51 chcę pełną estakadę”, „Estakady powinny być wyższe”): the whole run is the fast road (2 + 2), its
  // deck two levels up (y 21 to 39, still over zak1 and zak2), ramps 7 b long down to y 14 and 46 — the junctions beyond them stay clear
  V(X.cb2, Y.ringS, Y.ringN, { name: 'estakada portowa', cls: 'fast', fly: [[21, 39]], ramp: 7, lv: 2 });
  H(Y.zak1, X.qE, X.ringE); H(Y.zak2, X.qE, X.ringE); H(Y.zak3, X.qE, X.quayE); H(Y.isS, X.quayE, X.ringE); H(Y.ferry, X.quayE, X.ringE);
  for (const y of [Y.west, Y.os2, Y.os3, Y.os4]) H(y, X.quayE, X.ringE);
  for (const y of [Y.og0, Y.og3, Y.og4]) H(y, X.qE, X.ringE);
  H(Y.og1, X.qE, X.ringE, { cls: 'one', dir: 'E', name: 'rynek, strona południowa' }); H(Y.og2, X.qE, X.ringE, { cls: 'one', dir: 'W', name: 'rynek, strona północna' });   // Z127
  // (PROJEKT-PLANSZY: „przy niższej zabudowie rynek, po obu jego stronach przeciwne kierunki ruchu”)
  // Z190 slice 3: T-junctions, jogs, streets ending at a park, rows of trees (gridBreak). Every run first gets its options object, shared by the
  // pieces a cut leaves and the stretch a jog moves: one street; grid0 — the streets before, for the town's draws (world_city.js spawnDraws, cityTrip)
  if (CITYMAP.grid) for (const L of [h, v]) for (const r of L) if (!r[3]) r[3] = {};
  const grid0 = CITYMAP.grid ? { h: h.map((r) => r.slice()), v: v.map((r) => r.slice()) } : null;
  if (CITYMAP.grid) gridBreak(h, v, X, Y);
  // Z225 (OWN): the diagonal avenue from the market's north-west corner (cb1 × og2) to the ring at isE, by the north bridge — 56 b at 45.7°, through
  // the junction quayE × og3; og4 between isE and quayE gives way to it (the avenue crosses that quarter; h0: the streets before, for the lots' draws)
  const DG = CITYMAP.diag ? { a: [X.cb1, Y.og2], b: [X.isE, Y.ringN], cls: 'ave', name: 'aleja ukośna', h0: h.map((r) => r.slice()) } : null;
  if (DG) for (let k = h.length - 1; k >= 0; k--) { const [q, s0, e0, o] = h[k]; if (q !== Y.og4 || Math.min(s0, e0) >= X.quayE || Math.max(s0, e0) <= X.isE) continue;
    h.splice(k, 1, ...[[Math.min(s0, e0), X.isE], [X.quayE, Math.max(s0, e0)]].filter(([u, w]) => w - u > 0.01).map(([u, w]) => [q, u, w, o])); }
  // v118 (Z117 slice 5, D53, OWN — PROJEKT-PLANSZY „Kolej”): the elevated rail, one track at level 2 (v125–v160: 3; D108) over the middle
  // line of streets and over the water, a closed loop in the driving order; its corners stand over junctions (path). It crosses the west
  // bridge and the ring's south bridge a level above the road („osobny poziom”), the east arm along the ferry's line between its two slips (no
  // pier in the water); from the Port it returns over the river south of the island (the ring's bridge). Stations in the project's order:
  // [name, x, y, the side of the platform] — beside the track over the street, two stairs down to the pavement from its two ends
  const rail = { lv: 2, path: [[X.mainW, Y.west], [X.isE, Y.west], [X.isE, Y.ferry], [X.quayE, Y.ferry], [X.quayE, Y.os4], [X.cb1, Y.os4], [X.cb1, Y.isS],
    [X.aven, Y.isS], [X.aven, Y.ringS], [X.mainW, Y.ringS]],
  stations: [['Blokowisko', 85.3, Y.west, 'S'], ['Stocznia', 147.5, Y.west, 'S'], ['Śródmieście', X.quayE, 158.5, 'E'], ['Stary Port', X.cb1, 99.5, 'W'],
    ['Zakłady', 79, Y.ringS, 'S']] };
  MAPS.miasto = {
    schema: 1, src: 'maps.js',   // Z233: the data's schema version and its file (map_registry.js, z233_maps_test)
    menu: { stare: true, title: { t: 'STARE MIASTO', d: 'poprzednia plansza: wyspa, mosty, prom', ord: 3 }, net: { t: 'W STARYM MIEŚCIE', d: 'poprzednia plansza: wyspa, mosty, prom, kanał', ord: 2 }, pick: { t: 'stare miasto', ord: 3 } },   // v285h (Z233, D2972): its lines in the menus (map_registry.js MAPREG.menu)
    id: 'miasto', name: 'Miasto z Wyspą Stoczniową', W: SEA ? SEA.W : 256, H: 256, road: 3, pave: 0.6, X, Y, water, h, v, ...(CITYMAP.grid ? { grid: grid0 } : {}),
    areas: [
      { name: 'Stocznia', kind: 'stocznia', x0: 112, x1: 166, y0: 62, y1: 162 },   // first: the island lies inside the west bank's rectangles
      { name: 'Ogrody', kind: 'ogrody', x0: 0, x1: 130, y0: 176, y1: 256 },
      { name: 'Blokowisko', kind: 'osiedle', x0: 0, x1: 130, y0: 96, y1: 176 },
      { name: 'Zakłady', kind: 'zaklady', x0: 0, x1: 130, y0: 0, y1: 96 },
      { name: 'Śródmieście', kind: 'srodmiescie', x0: 146, x1: 256, y0: 130, y1: 256 },
      { name: 'Stary Port', kind: 'port', x0: 146, x1: 256, y0: 0, y1: 130 },
      ...(SEA ? [{ name: 'Wybrzeże', kind: 'coast', x0: 256, x1: SEA.W, y0: 0, y1: 256 }] : []),   // Z190 coast: last — the strip by the ring stays its district's
    ],
    parks: [['osiedle', 43, 131], ['srodmiescie', 237, 229], ['ogrody', 58, 214], ...(CITYMAP.grid ? gridParks() : [])], market: { x: 207.5, y: 202.5 },   // Z128
    places: {
      start: { x: X.quayW, y: Y.west - 4, heading: 0, what: 'zachodni brzeg, przed wjazdem na most zachodni' },
      station: { x: X.isM, y: Y.west, what: 'Stacja Stocznia — plac pod torem (peron na wschód od skrzyżowania, v118)' },
      slipIsland: { x: 166, y: Y.ferry }, slipPort: { x: 180, y: Y.ferry },
      // Z6: what z117_squares checks the squares (squares.js, CITYMAP.squares) against — by name, read on both boards: the station whose street
      // the square lies by (side: of the street), the plan's point in it; the ferry's slip and the loop's street the waiting square lies outside of
      squares: { station: { rail: 'Stocznia', street: Y.west, side: 'N', kind: 'stocznia', plan: [112 + 54 * 0.54, 162 - 43] },   // (the plan's 100 × 100
        wait: { slip: 'Stocznia', loop: X.isE, plan: [112 + 94 * 0.54, 162 - 73] }, north: true,   // island grid on the island 54 × 100 b: PROJEKT-PLANSZY)
        what: 'z117_squares: plac pod stacją Stocznia, plac oczekiwania przy pochylni promu, kwartał bloków na północy wyspy' },
      plain: { x: 118.5, y: 72.5, what: 'ai_t1/ai_t3: prosta ulica bez skrzyżowań (x 118,5 od y 72,5), na północ' },   // Z6: tests read it by name
    },
    ferry: { at: Y.ferry, q0: 166, q1: 180, v: 0.1 },   // across the east arm, along x; v: D25 (OWN) — at 0.06 the ferry always lost to the open bridge
    draw: { at: Y.draw, q0: 166, q1: 180 },   // v66: the drawbridge over the east arm (along x), the estate's cycle (bridge.js)
    rail,   // v118
    // Z238 taxi (D194, OWN): the taxi ranks — each by a rail station (its name), the middle of its row of cars on the pavement by the station's
    // street (the kerb's side away from the carriageway), their heading, how many cars (taxi.js taxiWorld; z233_maps_test checks them)
    ranks: [{ name: 'Stocznia', at: [147.5, Y.west + 2], h: 90, n: 2 }, { name: 'Śródmieście', at: [X.quayE - 2, 158.5], h: 180, n: 2 }],
    // Z117 port (OWN): the canal; the Stocznia jetty on the island's east quay (x 166), 8.5 b south of the ferry's line (the ferry holds for a
    // boat within 2 b of it — ferry.js), the boat on its east side bow south; two buoys flanking each mouth — both Port basins (where the canal
    // enters them) and both dry docks — 0.7 b in from the mouth's edges, anchors of buoys that lean when hit and drift back (water_city.js)
    ...(CITYMAP.port ? { port: { canal: PORTW.canal, jetty: { name: 'Stocznia', x: 166, y: 80, h: 180 },
      gates: [[194.8, 57.7], [194.8, 62.3], [CITYMAP.median ? 219.6 : 218.8, 57.7], [CITYMAP.median ? 219.6 : 218.8, 62.3],   // (Z226: off the wider deck)
        [124.7, 62.7], [129.3, 62.7], [148.7, 62.7], [153.3, 62.7]] } } : {}),
    // Z117 slice 10 (OWN): two merged quarters of Zakłady (each two street cells: zak2 ends at the west avenue) north of zak1 — the straight
    // street along their fence, 56 b from the avenue to the river's quay; each yard by a point in its lot, its gateway on zak1 [x0, x1]
    ...(CITYMAP.works ? { works: { street: Y.zak1, yards: [{ kind: 'cement', at: [79, Y.zak2], gate: [76.5, 79.5] },
      { kind: 'depot', at: [108.5, Y.zak2], gate: [99, 102] }] } } : {}),
    // Z117 slice 11 (OWN): each place by a point in its lot (squares.js). court: the Osiedle quarter between os1/os2 and os3/isN (by the park)
    // — its two slabs stand along its north and south streets, the pitch in the yard between; pass: the quarter west of it, cut along y by a
    // passage for people; station: the quarter north of the station's street east of the middle one — a square, no building; north: the
    // island's residential quarter (the lots inside); wait: the strip outside the loop north of the ferry's slip, its first `len` b a square
    ...(CITYMAP.squares ? { squares: { court: { at: [(X.os1 + X.os2) / 2, (Y.os3 + Y.isN) / 2] }, pass: { at: [(X.og1 + X.os1) / 2, (Y.os3 + Y.isN) / 2] },
      station: { at: [(X.isM + X.isE) / 2, (Y.west + Y.os3) / 2] }, north: { x0: X.isW, x1: X.isE, y0: Y.os3, y1: 162 },
      wait: { at: [163.5, Y.ferry + 3], len: 10 } } } : {}),
    // Z117 slice 12 (OWN): Śródmieście's squares in front of towers on the avenue — each by a point in its lot (a pair facing each other across
    // the avenue between os4 and og0, one more south of them); the side towards the avenue (line ave) becomes the square, the tower steps back
    ...(CITYMAP.plazas ? { plazas: { ave: X.aven, at: [[(X.cb1 + X.aven) / 2, (Y.os4 + Y.og0) / 2], [(X.aven + X.cb2) / 2, (Y.os4 + Y.og0) / 2],
      [(X.aven + X.cb2) / 2, (Y.draw + Y.os4) / 2]] } } : {}),
    // Z190 slice 3 (OWN): the police station by a point in its building (world_city.js cityPlaces) — the grid's new lots shift the town's draws, so the
    // nearest plain tower to the centre would move into a kamienica's wing; pinned where it stood (the market's south street, its door on the one-way east)
    ...(CITYMAP.grid ? { police: [193.5, 202.5] } : {}),
    // Z226 (OWN): what grows in each avenue's median, by stretch [line x, from y, to y, kind] — palms nearest the beach (Śródmieście), trees
    // in Osiedle, a hedge (Z227's: a car tears through it) in Ogrody and the Port; under the rail (its own stretches) grass and the pillars
    ...(DG ? { diag: DG } : {}),   // Z225 (diag.js)
    ...(CITYMAP.median ? { median: { w: 3, green: [[X.aven, Y.isS, 130, 'hedge'], [X.aven, 130, Y.ringN, 'palm'], [X.mainW, Y.west, 176, 'tree'],
      [X.mainW, 176, Y.ringN, 'hedge']] } } : {}),
    // Z225 (OWN): the curves — a corner where a street turns with no other street there [x, y, the curve's radius at the street's middle line]
    ...(CITYMAP.curves ? { curves: [[X.ringE, Y.ringS, 8], [X.ringW, Y.ringN, 8], [X.ringE, Y.ringN, 8],
      [X.isW, Y.isS, 5], [X.qE, Y.zak3, 5], [X.qW, Y.og0, 5], [X.qE, Y.og0, 4],   // (not: the ring's south-west corner — unmetered by a junction it fed
      // the ring's west side faster than its junctions with zak1 and zak2 take it: a right-turn stream out of zak2 starved the outer lane going straight
      // on (traffic_regress, seeds 1–30: 7 stoppage episodes there, 1 without it; v204: 2); the island's north corners — the drawbridge's street 6 b from
      // them, no room for an arc; the west quay's south end — the depot's fenced yard fills that corner; the island's south-east corner — its
      // traffic changed so that a police car stood on the ferry's slip and the city_race autopilot rode the ferry to and fro for good)
      ...(CITYMAP.grid ? [[108.5, Y.og1, 5]] : [])] } : {}),
    // Z190 (OWN): the promenade (deptak) on the line midway between isE and quayE, from og0 to og3 — through three Śródmieście lots and over the
    // two one-way streets of the market between them; as wide as an avenue (5 b), cafés with tables on both sides (courts.js)
    ...(CITYMAP.deptak ? { deptak: { x: (X.isE + X.quayE) / 2, w: 5, y0: Y.og0, y1: Y.og3 } } : {}),
    // Z197 (OWN): kamienice round a courtyard — each by a point in its lot, its gates in the middle of its south and north wings (car: the south
    // gate a carriage gate, cars through; else bollards, people only); yards between the Osiedle's two slabs (each by a point in its lot)
    // Z190/Z188/Z195 (OWN): the sea's rectangles (the last ones of water), the beach (the boardwalk to x 254, dry sand to 264.2, wet sand and the shallows
    // to the shore at 267; the pier from the boardwalk at y 190.5 into the open sea, a T head), the marina's three jetties off the quay (coast.js)
    ...(SEA ? { coast: { ...SEA, W0: 256, sea: SEAR,
      beach: CITYMAP.beach ? { x0: 250.5, x1: SEA.shore, y0: SEA.beachY, y1: SEA.top, walk: 254, wet: 264.2, pier: { y: 190.5, w: 1.6, x1: 275.5, head: [270.5, 275.5, 187.5, 193.5] } } : null,
      marina: CITYMAP.marina ? { x0: SEA.quay, x1: 263.4, w: 1.2, at: [34, 54, 74] } : null } } : {}),
    // (Z225: with the diagonal avenue the two kamienice in its way stand between the port flyover x 230.5 and the ring, the carriage gate's north of the other)
    ...(CITYMAP.courts ? { courts: { kam: [{ at: DG ? [(X.cb2 + X.ringE) / 2, (Y.og1 + Y.og2) / 2] : [(X.quayE + X.cb1) / 2, (Y.og2 + Y.og3) / 2] },
      { at: [(X.quayE + X.cb1) / 2, (Y.og3 + Y.og4) / 2] }, { at: DG ? [(X.cb2 + X.ringE) / 2, (Y.og2 + Y.og3) / 2] : [(X.isE + X.quayE) / 2, (Y.og3 + Y.og4) / 2], car: true }],
      yards: [[(X.og1 + X.os1) / 2, (Y.os4 + Y.og0) / 2], [(X.os1 + X.os2) / 2, (Y.os4 + Y.og0) / 2], [(X.os2 + X.mainW) / 2, (Y.os3 + Y.isN) / 2],
        [(X.mainW + X.os3) / 2, (Y.os4 + Y.og0) / 2]] } } : {}),
  };
}
// Z190 slice 3 (OWN; PROJEKT-PLANSZY: „skrzyżowania T i przesunięcia ulic o kwartał”, Ogrody „ulice lokalne tworzą krótkie obiegi”): the town's
// grid broken inside the districts, the ring, the avenues, the rail's streets and the coast left as they were. cut: a stretch of a street
// between two of its junctions taken out (both ends stay T-junctions); add: a street half a quarter off the old line between the same two
// cross-streets (a jog: north on os1 you turn, go half a quarter, turn back). Where a cut leaves a lot by a park, the park takes the merged lot.
function gridParks() { return [['zaklady', 50.5, 60.5], ['port', 222.5, 106.5]]; }   // a square in Zakłady between os1 and the avenue, one in the Port where `west` ends
function gridBreak(h, v, X, Y) {
  const cut = (L, c, a, b) => { for (let k = L.length - 1; k >= 0; k--) { const [q, s, e, o] = L[k], lo = Math.min(s, e), hi = Math.max(s, e);
    if (Math.abs(q - c) > 0.01 || hi <= a + 0.01 || lo >= b - 0.01) continue;
    L.splice(k, 1, ...[[lo, a], [b, hi]].filter(([u, w]) => w - u > 0.01).map(([u, w]) => [q, u, w, o])); } };
  const jog = (L, c, a, b, c2) => { const r = L.find((q) => Math.abs(q[0] - c) < 0.01 && Math.min(q[1], q[2]) < b && Math.max(q[1], q[2]) > a);   // c's stretch a..b
    cut(L, c, a, b); L.push([c2, a, b, r ? r[3] : {}]); };   // moved to the line c2
  const mid = (a, b) => (a + b) / 2, T = (L, c, a, b) => L.forEach((r) => {   // a row of trees along the runs on line c between a and b
    if (Math.abs(r[0] - c) < 0.01 && Math.min(r[1], r[2]) < b && Math.max(r[1], r[2]) > a) r[3].trees = true; });
  // Ogrody, bricks: between og1 and og2 one street midway between os1 and os2; os1 jogs west between og3 and og4; os2 ends at the park from
  // both sides; quayW gives way to a street 16 b east of it between og0 and og1 and between og2 and og3 (short loops, PROJEKT-PLANSZY)
  cut(v, X.os2, Y.og1, Y.og2); jog(v, X.os1, Y.og1, Y.og2, mid(X.os1, X.os2)); cut(v, X.os2, Y.og2, Y.og3); jog(v, X.os1, Y.og3, Y.og4, mid(X.og1, X.os1));
  for (const [a, b] of [[Y.og0, Y.og1], [Y.og2, Y.og3]]) jog(v, X.quayW, a, b, X.quayW + 16);
  // Osiedle: os2 ends at the park from both sides; south of the station's street os1 and os2 jog west half a quarter, north of it os1 jogs
  // east (bricks), and again between isN and os4
  cut(v, X.os2, Y.os2, Y.os3); jog(v, X.os1, Y.os0, Y.west, mid(X.og1, X.os1)); jog(v, X.os2, Y.os0, Y.west, CITYMAP.median ? X.os2 + 6 : mid(X.os2, X.mainW));
  jog(v, X.os1, Y.west, Y.os2, mid(X.os1, X.os2)); jog(v, X.os1, Y.isN, Y.os4, mid(X.os1, X.os2));
  // streets along x that stop: os4 at os2 (a quarter of slabs to the avenue), og1 where the street 16 b east of quayW comes up (an L). No street
  // ends on a one-way one: its band would reach 0.4 b past the narrower kerb into the lot beyond
  cut(h, Y.os4, X.os2, X.mainW); cut(h, Y.og1, X.quayW + 16, X.qW);
  // (Z226: with the avenue's median the jog of os2 is 6 b, not 7 — a car pulled over at the avenue's outer kerb stays nearest the avenue's line)
  // Zakłady: no jog — one of os1 between zak3 and isS sent the cars leaving the town's south-west corner up the ring instead, and the ring's
  // junction with zak1 jammed more often (traffic_regress: 16 stoppage episodes on seeds 1–30, 7 without it, v201 12); the square takes a whole lot
  // the Port: `west` ends at the avenue and at the flyover, a square between; Śródmieście: two short streets between the avenue and the flyover
  cut(h, Y.west, X.aven, X.cb2); v.push([mid(X.aven, X.cb2), Y.os2, Y.os3, {}]); v.push([mid(X.aven, X.cb2), Y.og3, Y.og4, {}]);
  cut(h, Y.og4, X.cb1, X.aven);   // og4 stops at cb1 and at the avenue: a long quarter behind the kamienice
  // rows of trees along three streets: zak3 in Zakłady, os2 in the Port, og2 in Ogrody (by the park)
  T(h, Y.zak3, X.ringW, X.qW); T(h, Y.os2, X.quayE, X.ringE); T(h, Y.og2, X.ringW, X.qW);
}
// mapCheck: the data is consistent — every run over water is a bridge, no run starts in water, every run end is a junction, a slip or
// the end of another run (a street never ends in the open: PROJEKT-PLANSZY.md, "the streets lead back"). Returns a list of problems.
function mapCheck(M) {
  const bad = [], r = M.road / 2;
  const wet = mapWet(M);   // Z228: by the raster where the map's water is shapes (water_poly.js), else its rectangles
  const runs = [...M.h.map(([y, a, b, o]) => ({ hz: true, c: y, a: Math.min(a, b), b: Math.max(a, b), o: o || {} })),
    ...M.v.map(([x, a, b, o]) => ({ hz: false, c: x, a: Math.min(a, b), b: Math.max(a, b), o: o || {} }))];
  const pt = (R, t) => (R.hz ? [t, R.c] : [R.c, t]);
  for (const R of runs) { const name = `${R.hz ? 'h' : 'v'} ${R.c} ${R.a}..${R.b}`;
    let overWater = false; for (let t = R.a; t <= R.b; t += 0.25) { const [x, y] = pt(R, t); if (wet(x, y)) overWater = true; }
    if (overWater && !R.o.bridge && !R.o.slip) bad.push(`${name}: crosses water without a bridge`);
    for (const end of [R.a, R.b]) { const [x, y] = pt(R, end);
      const meets = runs.some((S) => S !== R && S.hz !== R.hz && Math.abs(S.c - end) < 0.01 && R.c >= S.a - 0.01 && R.c <= S.b + 0.01)
        || runs.some((S) => S !== R && S.hz === R.hz && Math.abs(S.c - R.c) < 0.01 && (Math.abs(S.a - end) < 0.01 || Math.abs(S.b - end) < 0.01));
      const quay = R.o.slip && (wet(x + (R.hz ? 0.5 : 0), y + (R.hz ? 0 : 0.5)) || wet(x - (R.hz ? 0.5 : 0), y - (R.hz ? 0 : 0.5)));
      if (!meets && !quay && !R.o.cul) bad.push(`${name}: ends at ${x},${y} with nowhere to go`); } }   // (Z228 Z2: a dead-end lane's turning circle)
  bad.push(...flyCheck(M, runs, wet), ...railCheck(M, runs, wet), ...portCheck(M, runs, wet));   // v116: the flyovers' levels; v118: the rail's track
  if (M.curves && typeof curveCheck === 'function') bad.push(...curveCheck(M));   // Z225 (curves.js)
  if ((M.diag || M.diags) && typeof diagCheck === 'function') bad.push(...diagCheck(M));   // Z225: the diagonal avenue (diag.js)
  for (const [hz, L] of [[true, M.h], [false, M.v]]) { const cs = [...new Set(L.map((r) => r[0]))].sort((a, b) => a - b);   // v65: lines ≥ 3 b apart —
    // traffic keeps its lane by the nearest line (a car on the island's south street, 1 b from the port street, drove off into the water)
    const wOf = (c) => Math.max(...L.filter((r) => r[0] === c).map((r) => roadCls(r[3]).w));   // Z127: room for both widths and a lane between
    for (let k = 1; k < cs.length; k++) if (cs[k] - cs[k - 1] < Math.max(3, (wOf(cs[k]) + wOf(cs[k - 1])) / 2 + 2))
      bad.push(`${hz ? 'h' : 'v'} lines ${cs[k - 1]} and ${cs[k]} are too close for their widths`); }
  return bad;
}
// v116 (D48, PROJEKT-PLANSZY „Skrzyżowania w rzucie nie łączą poziomów. Połączenie powstaje na rampie”): a raised part of a run (opts.fly
// [[t0, t1]] along its line, ramps opts.ramp long beyond both ends) — inside the run, its feet ≥ 2.5 b from any junction's band; a street
// crossing it runs under the deck with its whole band (never across a ramp); no run ends on it, no run on its line overlaps it; no two
// raised parts cross (one level per crossing); no water under a ramp (over water a bridge, not a flyover)
function flyCheck(M, runs, wet) {
  const bad = [], wOf = (R) => roadCls(R.o).w, ups = runs.flatMap((R) => (R.o.fly || []).map(([t0, t1]) => { const rp = R.o.ramp ?? 2.2;
    return { R, t0, t1, f0: t0 - rp, f1: t1 + rp }; }));
  for (const U of ups) { const R = U.R, name = `${R.hz ? 'h' : 'v'} ${R.c} raised ${U.f0}..${U.f1}`;
    if (!(U.t0 < U.t1) || U.f0 < R.a || U.f1 > R.b) bad.push(`${name}: outside its run ${R.a}..${R.b}`);
    for (const S of runs) { if (S === R) continue; const hw = wOf(S) / 2;
      if (S.hz === R.hz) { if (Math.abs(S.c - R.c) < 0.01 && S.a < U.f1 && S.b > U.f0) bad.push(`${name}: another run on its line overlaps it`); continue; }
      const covers = R.c > S.a - 0.01 && R.c < S.b + 0.01, ends = Math.abs(S.a - R.c) < 0.01 || Math.abs(S.b - R.c) < 0.01;
      if (!covers || S.c + hw <= U.f0 - 2.5 || S.c - hw >= U.f1 + 2.5) continue;   // (not near it)
      if (ends && S.c + hw > U.f0 && S.c - hw < U.f1) { bad.push(`${name}: ${S.hz ? 'h' : 'v'} ${S.c} ends under it`); continue; }
      if (S.c - hw >= U.t0 && S.c + hw <= U.t1) continue;   // under the deck, its whole band
      bad.push(`${name}: ${S.hz ? 'h' : 'v'} ${S.c} ${S.c + hw > U.f0 && S.c - hw < U.f1 ? 'crosses a ramp' : 'meets the street within 2.5 b of a ramp foot'}`); }
    for (const V of ups) if (V !== U && V.R.hz !== R.hz && V.R.c > U.f0 - wOf(V.R) / 2 && V.R.c < U.f1 + wOf(V.R) / 2 && R.c > V.f0 - wOf(R) / 2 && R.c < V.f1 + wOf(R) / 2)
      bad.push(`${name}: crosses another raised part`);
    for (const [a, b] of [[U.f0, U.t0], [U.t1, U.f1]]) for (let t = a; t <= b; t += 0.25) for (const q of [-wOf(R) / 2, 0, wOf(R) / 2]) {
      const [x, y] = R.hz ? [t, R.c + q] : [R.c + q, t]; if (wet(x, y)) { bad.push(`${name}: water under a ramp at ${x},${y}`); t = b + 1; break; } } }
  return bad;
}
// v118 (D53): the rail's data — a closed loop of legs along the axes, each over street bands or water the whole way (never over a lot, so
// never through a building), at least four corners; every station on a leg, ≥ 8 b from its corners (platform, stairs, the corner's cut), with
// the platform's side across the leg
function railCheck(M, runs, wet) {
  const D = M.rail, bad = []; if (!D) return bad; const P = D.path, n = P.length;
  const band = (x, y) => runs.some((R) => { const hw = roadCls(R.o).w / 2, u = R.hz ? x : y, q = R.hz ? y : x, e = R.o.slip ? 0 : hw;
    return Math.abs(q - R.c) <= hw + 0.01 && u >= R.a - e - 0.01 && u <= R.b + e + 0.01; });
  if (n < 4) bad.push(`rail: ${n} corners, a loop needs 4 or more`);
  for (let i = 0; i < n; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % n], L = Math.hypot(bx - ax, by - ay);
    if ((ax !== bx && ay !== by) || !L) { bad.push(`rail: leg ${ax},${ay} → ${bx},${by} is not along an axis`); continue; }
    for (let t = 0; t <= L; t += 0.25) { const x = ax + (bx - ax) * t / L, y = ay + (by - ay) * t / L;
      if (!band(x, y) && !wet(x, y)) { bad.push(`rail: leg ${ax},${ay} → ${bx},${by} leaves the streets at ${x},${y}`); break; } } }
  for (const [name, x, y, side] of D.stations) { const i = P.findIndex(([ax, ay], k) => { const [bx, by] = P[(k + 1) % n];
    return (ax === bx && Math.abs(x - ax) < 0.01 && y >= Math.min(ay, by) + 8 && y <= Math.max(ay, by) - 8)
      || (ay === by && Math.abs(y - ay) < 0.01 && x >= Math.min(ax, bx) + 8 && x <= Math.max(ax, bx) - 8); });
    if (i < 0) { bad.push(`rail: station ${name} at ${x},${y} is not on a leg ≥ 8 b from its corners`); continue; }
    if ((P[i][0] === P[(i + 1) % n][0]) !== 'EW'.includes(side) || !'NSEW'.includes(side)) bad.push(`rail: station ${name} has its platform on side ${side}`); }
  return bad;
}
// Z117 port (OWN): the waterways' data — the canal at least 4 b wide joins the east arm (the ferry's water) and both Port basins; every street
// over it is a fixed bridge (a boat passes under, never under a drawbridge); the jetty on a quay with the water beside it, ≥ 4 b off the ferry's
// line; every buoy's anchor in open water (no deck over it, 0.5 b clear of the quay) and ≥ 3 b off the ferry's line within its crossing
function portCheck(M, runs, wet) {
  const D = M.port, bad = []; if (!D) return bad; const F = M.ferry;
  if (D.canal) canalCheck(M, runs, D, bad);   // (Z6: no canal — zatoka; zplan: its jetty and buoys are checked below as the old town's)
  const J = D.jetty; if ((D.canal || J) && (!J || !wet(J.x + 0.75, J.y) || wet(J.x - 0.35, J.y) || (F && Math.abs(J.y - F.at) < 4))) bad.push('port: the jetty is not on a quay off the ferry\'s line');
  const deck = (x, y) => runs.some((R) => R.o.bridge && Math.abs((R.hz ? y : x) - R.c) < roadCls(R.o).w / 2 + 0.5 && (R.hz ? x : y) > R.a - 0.5 && (R.hz ? x : y) < R.b + 0.5);
  for (const [x, y] of D.gates || []) if (![[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].every(([a, b]) => wet(x + a, y + b)) || deck(x, y)
    || (F && Math.abs(y - F.at) < 3 && x > F.q0 - 3 && x < F.q1 + 3)) bad.push(`port: the buoy at ${x},${y} is not in open water off the ferry's lane`);
  return bad;
}
function canalCheck(M, runs, D, bad) {   // the old town's canal: ≥ 4 b wide, joining the east arm and both Port basins, fixed bridges over it
  const [x0, x1, y0, y1] = D.canal, F = M.ferry, A = M.areas.find((a) => a.kind === 'port');
  if (Math.min(x1 - x0, y1 - y0) < 4) bad.push(`port: the canal ${x1 - x0} × ${y1 - y0} b is under 4 b wide`);
  const meets = (Q) => Q !== D.canal && Q[0] < x1 && Q[1] > x0 && Q[2] < y1 && Q[3] > y0;
  const arm = M.water.find((Q) => F && F.q1 - 0.5 > Q[0] && F.q1 - 0.5 < Q[1] && F.at > Q[2] && F.at < Q[3]);
  const basins = M.water.filter((Q) => Q !== D.canal && Q[1] - Q[0] <= 12 && Q[3] - Q[2] >= 20 && A && Q[0] >= A.x0 && Q[1] <= A.x1 && Q[2] >= A.y0 && Q[3] <= A.y1);
  if (!arm || !meets(arm)) bad.push('port: the canal does not join the east arm');
  if (basins.length < 2 || !basins.every(meets)) bad.push(`port: the canal joins ${basins.filter(meets).length} of ${basins.length} Port basins`);
  for (const R of runs) { const hw = roadCls(R.o).w / 2, over = R.hz ? R.c + hw > y0 && R.c - hw < y1 && R.a < x1 && R.b > x0 : R.c + hw > x0 && R.c - hw < x1 && R.a < y1 && R.b > y0;
    if (over && R.o.bridge !== 'fixed') bad.push(`port: ${R.hz ? 'h' : 'v'} ${R.c} crosses the canal without a fixed bridge`); }
}
// Z233 fixture „wieś” (MAPA-WIES.md, D174): the small village board, its data in map_wies.js (loaded before this file, as map_zatoka_d.js)
if (typeof wiesBoard === 'function') MAPS.wies = wiesBoard();
