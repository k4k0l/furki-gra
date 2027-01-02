// @furki rank=125 core
// @furki export=ZPORT
// @furki switch=ZPORT url=zport default=on z=Z379 d=D512 v=v249 — ZPORT=0: „Miasto nad Zatoką” without the estate's kit in its data (no car wash, ice-cream van,
// @furki switch=ZPORT — busker, melon van, forklift, scrapyard magnet, tow trucks, roller, mixer, ramps, extra stops and booth): the zatoka as v248
// furki — Z379 (Michał 22.12 01:34: „przenieść ze starej planszy (osiedle) na zatokę wszystko, co interaktywne, a zgubione … jako dane planszy
// przez istniejące ramy, nie kopiować kodu”), Z386 (01:44: skoki, rampy na planszy przy porcie i na budowie, laweta z opuszczoną platformą jako
// rampa), Z387 (01:46: pojazdy ze starego miasta — pikap z arbuzami, betoniarka, wózek widłowy, walec, lodziarz, laweta…); D512, OWN: the estate's
// own features (map_registry.js ESTATEKIT) as DATA of „Miasto nad Zatoką” — where each stands, which street its van drives, what is cleared for
// it. map_registry.js mapCaps reads every ESTATEKIT key off this section (a board without it, or ZPORT off: false, as before), the features'
// own modules read their places from it (KIT, map_registry.js) — the estate keeps its constants, its trace untouched. What the town has of its
// own already is not repeated here: the services on call (services_town.js), the depot's rounds (gates.js), the road crews (crews.js), the
// pitch (squares.js), the sewers (sewer.js), the PKS stop (crowd.js — here two more stops of the same kind, busStops). Axes as maps.js: x east,
// y north, units b; heading 0 north, 90 east. Loaded before maps.js and map_zatoka.js, which calls zatokaKit as it does the
// village and the airfield. Places (OWN, measured off the board's lots and streets, docs/fragmenty/zport): the wash in the lot east of your start
// (Nadmorze, ulica Hotelowa Zachodnia), the ice-cream van between the Blokowisko pitch and Ogrody, the fresh asphalt in Blokowisko, the busker on
// the Starówka market square, the melon van from the wholesaler in Zakłady to that market, the scrapyard in the MPO depot's yard
// (Zakłady), the tow truck with its platform down and the ramp in the terminal's aisle, the mixer and the ramp in the cement works' yard (a
// building site). Each in its own district, apart (D513: a feature costs the step only round a player near it — kit_town.js kitDorm).
const ZPORT = { v: undefined, get on() { if (this.v === undefined) this.v = CITYSW('zport', typeof FURKI_ZPORT !== 'undefined' ? FURKI_ZPORT : true); return this.v; } };   // (read when
// map_zatoka.js calls zatokaKit: this file loads before maps.js — its CITYSW — so the page loads map_zatoka.js right after maps.js, zatoka_map_test)
function zatokaKit(Z) {   // map_zatoka.js: the kit's section of the board's data (none with ZPORT off)
  if (!ZPORT.on) return;
  Z.kit = {
    // K21 car wash: the tunnel east from the kerb of ulica Hotelowa Zachodnia (x 198) at y 125 — your start car stands beside its mouth;
    // the hall (two buildings either side of the tunnel, where the lot's building stood: its pavement as wide) 1.9 b deep, past the brushes the
    // open forecourt to aleja Nadmorska (as the estate's)
    wash: { lot: [199.5, 206, 119, 130.5], x0: 200.7, x1: 205.4, y0: 124.3, y1: 125.7, lineY: 125, road: -9, brush: [201.05, 202.15], hallX1: 202.6, rx: 199.5 },
    // K18 ice-cream van: its two spots (the lane by the kerb: [x, the street's line, the way it faces]) — ulica Graniczna by the Blokowisko
    // pitch (y 193, the pitch south of it) and ulica Ogrodowa in Ogrody (x 52, the gardens east of it); it starts 4 b before the second
    // (a spot's lane starts at a junction of plain streets: off aleja Zakładowa's median junctions its trips went round them — measured)
    icecream: { spots: [[63, 193, 'E'], [52, 205, 'N']], start: [52, 201, 'N'] },
    busker: { at: [154, 217.65] },   // K16: the market square's south pavement (Starówka, rynek — the melon van unloads at its corner)
    // K20 / K40: the melon van shuttles the wholesaler's junction (ulica Hutnicza × Fabryczna, Zakłady) ↔ the market's (Floriańska × rynek);
    // born on Fabryczna westbound; the wholesaler's factory cut back to y 105.2, its loading yard on Fabryczna with the forklift and three crates
    cargo: { ends: [[107, 100], [160, 216]], van: [112, 100, 'W'], fork: [114, 103.4, 270], hall: [109, 124.5, 105.2, 121], lot: [108.5, 125, 101.5, 121.5] },
    // K26 / Z62: the scrapyard in the open yard of the MPO depot (Zakłady, ulica Fabryczna; in through the fence's gap — the depot's doors are on its
    // building's front, outside it; the container terminal's stacks stay the gantry crane's, bay.js Z200), the operator's cabin in its corner
    // (magnet.js), four wrecks on its pile
    magnet: { yard: [79.2, 90.4, 102.5, 114.5], junk: [[86, 112, 20], [88.5, 111.5, -15], [86.5, 108.5, 35], [89, 108, -40]] },
    // K29 / K30 / Z221: two parked tow trucks of the container terminal — one in its aisle with the platform down (the improvised ramp: a run up
    // the aisle from the terminal's west end, over the truck), one on the terminal's north edge with a classic car on its platform (H: it rolls off, yours)
    tow: { parked: [{ at: [96.2, 66.9, 90], ramp: true }, { at: [84, 72.4, 90], rare: true }] },
    // K33 fresh asphalt: the eastbound lane of ulica Międzyblokowa (y 141, Blokowisko) between pętla Zachodnia (x 60) and aleja Zakładowa (x 74),
    // its roller going up and down it (the loops north and south of it: the detour)
    surface: { street: 141, x0: 62.7, x1: 68.8, dir: 'E', node: [60, 141] },
    // K31 / K36 / K35: the cement works' yard (works.yards cement): the mixer parked (H: the chute), its refill by the silos; heavy wheels crack
    // the town's pavements (the town's road crews mend a cracked stretch — crews.js ROADJOB)
    cement: { mixer: [66.5, 112.3, 180], base: [64, 109] },
    // K27 in the town (D542): the MPO depot's garbage truck (gates.js) goes round the bins within reach b of each junction it is at, on its kerb's
    // pavement up to kerb b past the kerb (kit_town.js kitGarbTrip) — the estate's truck from the dump, here the town's own
    garbRound: { reach: 40, kerb: 2.6 },
    phones: { every: 900, near: 28 },   // K3: a booth within 28 b of a player rings now and then (a tip of a crate; while the courier game runs, of the bag too)
    // K1 (zkurier, D1150): the courier game — the courier with the money runs the pavements of Nadmorze and Stary Port round your start (area:
    // x0, x1, y0, y1 of the pavement net he keeps to — three of the board's booths in it ring with a tip of the bag), hides among the trees of the
    // two squares on Portowa (hide), and the booth by your start is the courier's: the door key by it starts the game (courier.js courierDoor)
    courier: { area: [186, 232, 92, 150], hide: [[193.4, 103.2], [217.75, 106]], booth: [196.2, 128.5] },
    booths: [{ name: 'Nadmorze, Hotelowa Zachodnia', at: [196.2, 128.5] }],   // one more booth by your start (street_props.js reads props.booths)
    // K13's queues at two more stops, both on the north kerb (the westbound lane) mid-block: ulica Bloków (y 123) 12 b past its junction at x 107,
    // Planty (y 193) 10 b past the one at x 160 (was 158: 2 b, in the junction's mouth); the town's buses come by them (kit_town.js kitBusTrip, D538)
    busStops: [{ at: [95, 124.6], name: 'Blokowisko, Bloków' }, { at: [150, 194.6], name: 'Starówka, Planty' }],
    // v285a (Z124 AI-P4, D2900; OFERTA in oferta.js): two more stops of the same kind where you are — Hotelowa on the west kerb of the street of your
    // start (x 198), 2 b south of you, and Aleja Nadmorska on the avenue's east kerb (x 210) by the stadium (no kiosk by them: the pavements there are
    // 1.2 b, a kiosk's box would close them — the kiosk's offer is the market's, oferta.js). Taken in by zatokaKit below only with OFERTA and PRZYST on (?przystanki=1; D2906)
    przystanki: [{ at: [195.4, 122.6], name: 'Nadmorze, Hotelowa' }, { at: [214.6, 146], name: 'Nadmorze, Aleja' }],
    // Z386 dedicated ramps (jump.js): [x, y] of the ramp's middle, h the way it faces, len along, w across, lift the take-off's steepness; the
    // building site's faces west from the yard's east part (D541: in by the gate in the south fence, x 62–65, round to the east fence, a run of
    // 5.5 b — at 0.4 b/c, lift 0.4, a hop of 1.1 b down 13 b on, inside the yard before its west fence at x 47; facing east from x 50 nothing ran up to it)
    ramps: [{ at: [109.4, 66.9], h: 90, len: 1.4, w: 1.3, lift: 0.55, name: 'skocznia w terminalu portowym' },
      { at: [63, 107.5], h: 270, len: 1.4, w: 1.3, lift: 0.4, name: 'skocznia na budowie przy cementowni' }],
    // Z366 (zreag, D600): the big places (miejsce.js) — the mall „Galeria Zatoka” on Blokowisko's strip by the river (where two slab blocks stood,
    // 94 b from your start): its building on the lot's east part, its doors west to the car park, which falls west to ulica (x 88) — 1.2 thousandths
    // of a b/c² (a trolley let go at the corral rolls down it, a quarter of a car's crawl at the bottom); the corral and a hot-dog stand on the
    // flat strip by the doors; 12 cars parked
    miejsca: [{ id: 'galeria', rodzaj: 'centrum', nazwa: 'Galeria Zatoka', lot: [89.5, 138.5, 161.5, 174.8], budynek: [116.4, 137.6, 163.0, 173.6], wejscie: 'W',
      parking: [90.7, 113.6, 162.6, 173.8], spad: [-1, 0, 0.0012], zagroda: [114.2, 166.4, 171.6], auta: 12, stoiska: [[115.5, 163.9, 270]],
      luzem: [[101.3, 165.0], [107.9, 169.1]] },
      // Z368 (zedyt, D726): the editor's three big places on the board (latka_miejsca.js: their rows; at — the plot's middle, h — its turn):
      // the stadium on Nadmorze's lot east of your start (where a 6-storey block stood, 35 b away; its gate in the west stand, to the street
      // at x 224), the funfair on the beach's north end by the Most Portowy (its palms there go; the wheel faces you), the club on
      // Śródmieście's empty lot by the park (its door south, to the street at y 201)
      // Z516 (v281i, D2566: „Stadion jest za mały… zastąpmy go boiskiem jak z pierwszego osiedla!”): on its lot the estate's pitch — dawniej: the
      // stadium that stood there till v280 (latka_miejsca.js LMB.boisko off: ?boisko=0)
      { id: 'boisko', rodzaj: 'boisko', nazwa: 'Boisko nad Zatoką', at: [233.75, 124.75], h: 0, dawniej: { id: 'stadion', rodzaj: 'stadion', nazwa: 'Stadion nad Zatoką' } },
      { id: 'wesole', rodzaj: 'wesole_miasteczko', nazwa: 'Wesołe miasteczko na plaży', at: [243, 104], h: 0 },
      { id: 'klub', rodzaj: 'klub', nazwa: 'Klub Syrena', at: [224, 204.5], h: 0 },
      // Z385 (zsz2, D820): the aquapark's slide on the beach's sand south of the funfair, its chute out over the bay (latka_miejsca.js aquapark, zjezdzalnia.js)
      { id: 'aquapark', rodzaj: 'aquapark', nazwa: 'aquapark nad zatoką', at: [254.8, 121.2], h: 0 }],
    clear: [[199.5, 206, 119, 130.5, 'building'], [108.5, 125, 101.5, 105.2, 'building'], [200, 206, 123.8, 126.2, 'tree'], [108.5, 125, 101.5, 105.2, 'tree']],   // what the kit's places take off the board's built things (world.js kitFixed)
  };
  Z.props.booths = [...Z.props.booths, ...Z.kit.booths];
  if (CITYSW('oferta', typeof FURKI_OFERTA !== 'undefined' ? FURKI_OFERTA : true) && CITYSW('przystanki', typeof FURKI_PRZYST !== 'undefined' ? FURKI_PRZYST : false)) {   // v285a (D2900,
    Z.kit.busStops = [...Z.kit.busStops, ...Z.kit.przystanki]; }   // D2906): OFERTA's stops — off by default (PRZYST, oferta.js)
}
function kitFixed(F, K) {   // world.js, a town board with a kit: its places cleared, the wash's hall and the wholesaler's warehouse put up
  for (const [x0, x1, y0, y1, kind] of K.clear) for (let i = F.length - 1; i >= 0; i--) { const B = F[i];
    if (B.kind === kind && B.x1 > x0 && B.x0 < x1 && B.y1 > y0 && B.y0 < y1) F.splice(i, 1); }
  if (K.wash) { const S = K.wash, [, , ly0, ly1] = S.lot;
    F.push({ x0: S.x0, x1: S.hallX1, y0: ly0 + 1.2, y1: S.y0, kind: 'building', hFix: 2 }, { x0: S.x0, x1: S.hallX1, y0: S.y1, y1: ly1 - 1.2, kind: 'building', hFix: 2 }); }
  if (K.cargo) { const [x0, x1, y0, y1] = K.cargo.hall; F.push({ x0, x1, y0, y1, kind: 'building', hFix: 2 }); }
  if (K.miejsca && typeof miejsceFixed === 'function') miejsceFixed(F, K);   // Z366 (zreag, D600): the big places' lots and buildings (miejsce.js)
}
