// @furki rank=80 core
// furki — Z228 slice Z2 (MAPA-ZATOKA.md §3–4, OWN): the districts of „Miasto nad Zatoką” — their streets along the axes with arcs (Z225 curves),
// called by map_zatoka.js while it builds MAPS.zatoka (so loaded before maps.js: it only defines this function). Osiedle: superblocks with a
// loop road inside each (four curves), slabs and yards; Stare Miasto in the river's loop: Planty as a rounded rectangle of arcs round the old
// town, the market between a one-way pair, kamienice round courtyards; Ogrody: houses with gardens, dead-end lanes with turning circles (cul),
// corners that curve; Zakłady: big lots on the straight works street, the cement works and the depot behind gates; Śródmieście: a grid with
// the avenue with its green median (Z226), the promenade (deptak, Z190) over a one-way pair, the police station; Nadmorze: hotels; the
// Port's warehouses on its street over the basins. Places by name (CITY.places, MAPA-ZATOKA §2): tests read them, never numbers of their own.
// Lines are global (maps.js mapCheck: lines ≥ 3 b apart, more for wide streets), so the districts share them: x 30/45/60 run through Osiedle
// and Ogrody, y 216/230/260 through Ogrody, Stare Miasto and Śródmieście.
function zatokaTown(X, Y, H, V, br) {
  const ave = (name) => ({ cls: 'ave', med: 3, name }), one = (dir, name) => ({ cls: 'one', dir, name }), cul = (end, name) => ({ cul: end, name });
  // ---- Zakłady (x 16–128, y 76–123): the straight works street y 100 from the ring to the ring, big lots both sides, two streets across
  H(Y.wk, X.ringW, X.ringP, { name: 'ulica Fabryczna' });
  V(X.og, Y.ringS, Y.os, { name: 'ulica Ogrodowa', trees: true }); V(X.og2, Y.os, Y.stare, { name: 'ulica Ogrodowa' });   // (a jog at y 160)
  V(X.osM, Y.ringS, Y.os, { name: 'ulica Hutnicza', trees: true });
  V(X.zak, Y.ringS, Y.og, ave('aleja Zakładowa'));   // the avenue with its median (Z226): a hedge in Zakłady, trees in Osiedle
  // ---- Osiedle (x 16–140, y 123–193): two superblocks between Fabryczna's north street and Osiedlowa, a loop road in each (curves r 5)
  H(Y.osS, X.ringW, X.srod, { name: 'ulica Bloków' }); H(Y.os, X.ringW, X.srod, { name: 'ulica Osiedlowa' });
  for (const [a, b, nm] of [[X.a, X.c, 'pętla Zachodnia'], [X.osE, X.pl, 'pętla Wschodnia']]) {
    H(Y.l1, a, b, { name: nm }); H(Y.l2, a, b, { name: nm }); V(a, Y.l1, Y.l2, { name: nm }); V(b, Y.l1, Y.l2, { name: nm }); }
  H(Y.nh1, X.c, X.osE, { name: 'ulica Międzyblokowa' }); H(Y.n1, X.og2, X.osE, {});   // across the avenue between the superblocks
  V(X.osE, Y.os, Y.og, { name: 'ulica Nadrzeczna' }); H(Y.og, X.ringW, X.osE, { name: 'ulica Graniczna' });   // its corner a curve (r 5)
  // ---- Ogrody (x 16–101, y 193–302): small streets, a jog, dead-end lanes with turning circles, corners that curve, the oxbow's park
  V(X.a, Y.og, Y.mk, {}); V(X.b, Y.mk, Y.sw, {}); V(X.a, Y.sw, Y.sr, {}); H(Y.mk, X.ringW, 58, cul('E', 'ślepa ulica Różana'));   // x 30 jogs to 37 and back
  H(Y.stare, X.ringW, X.pl, br('Most Staromiejski')); V(X.c, Y.stare, Y.sr, {}); H(Y.sr, X.ringW, X.c, {});   // the corner (60, 260) a curve
  H(Y.mk2, X.c, X.osE, { name: 'ulica Wiśniowa' });
  H(Y.sw, X.ringW, X.osE, { name: 'ulica Sadowa' }); V(X.osE, Y.stare, 252, cul('N', 'ślepa ulica Wierzbowa'));   // the lane to the bend's park
  V(X.zak, Y.stare, Y.ringN, { ...ave('aleja Ogrodowa'), bridge: 'fixed', name: 'most w Ogrodach' });
  H(Y.ogN, 58, X.nc, cul('W', 'ulica Zakole'));   // north of the river: from the bend's inner bank (a turning circle) to x 224 (Z5: the ring's angled link past it)
  // ---- Stare Miasto (x 115–186, y 188–302): Planty round it (Z5: two corners the radial streets' ends, curves at the other two), the market between a one-way pair, two streets through
  H(Y.og, X.pl, X.plE, { name: 'Planty' }); H(Y.sr, X.pl, X.plE, { name: 'Planty' }); V(X.pl, Y.og, Y.sr, { name: 'Planty' }); V(X.plE, Y.og, Y.sr, { name: 'Planty' });
  V(X.srod, Y.port, Y.sr, { ...br('Most Śródmiejski'), name: 'ulica Grodzka, Most Śródmiejski' }); V(X.sm, Y.og, Y.sr, { name: 'ulica Floriańska' });
  V(X.srod2, Y.sr, Y.ringN, { name: 'ulica Grodzka' }); V(X.sm2, Y.sr, Y.ringN, { name: 'ulica Floriańska' });   // both jog at the Planty's north side
  H(Y.mk, X.pl, X.plE, one('E', 'rynek, strona południowa')); H(Y.mk2, X.pl, X.plE, one('W', 'rynek, strona północna'));
  // ---- Śródmieście (x 180–278, y 200–302) and Nadmorze (x 186–244, y 116–200): the grid round the avenue
  V(X.stE, Y.port, Y.ringN, { name: 'ulica Staromiejska Wschodnia' }); V(X.nh, Y.wk, Y.sr, { name: 'ulica Hotelowa Zachodnia' }); V(X.nh2, Y.sr, Y.ringN, { name: 'ulica Hotelowa Zachodnia' });
  V(X.nad, Y.wk, Y.ringN, ave('aleja Nadmorska'));
  V(X.pt, Y.os, Y.mk, {});   // (Z3: x 224 south of y 160 the port flyover)
  V(X.nc, Y.mk, Y.ringN, ave('aleja Palmowa'));   // two jogs (Z5: an avenue with palms down its median — the rail took aleja Nadmorska's in Śródmieście)
  // (not built: a street along X.se from the ring to the north ring — after v209 the bay's shore runs there; kept off, merge note)
  H(Y.l1, X.nh, X.ringB, { name: 'ulica Bursztynowa' }); H(Y.l2, X.nh, X.nc, { name: 'ulica Muszlowa' });   // Nadmorze: across the avenue
  H(Y.nh1, X.stE, X.ringB, { name: 'ulica Plażowa' }); H(Y.os, X.stE, X.pt, { name: 'ulica Hotelowa' });   // (Z5: to x 232 — the coastal road runs where its end was)
  H(Y.hot, X.stE, X.nad, { name: 'ulica Kurortowa' });   // (Z3: a T at the avenue — across it cars stood > 600 c, traffic_regress)
  H(Y.ringB, X.stE, X.pt, {}); H(Y.mk, X.stE, X.ringE, {});
  H(Y.stare, X.plE, X.ringE, one('E', 'ulica Królewska')); H(Y.sw, X.stE, X.ringE, one('W', 'ulica Królowej'));   // the pair over the promenade
  H(Y.sr, X.stE, X.ringE, { name: 'ulica Śródmiejska' });
  // ---- Stary Port (x 186–244, y 60–116): its street over the basins' heads
  H(Y.wk, X.nh, X.pt, { name: 'ulica Portowa', trees: true }); V(X.pt, Y.wk, Y.port, { name: 'ulica Basenowa', trees: true });
  // places by name for the town's tests moved over (MAPA-ZATOKA §2): what each stands for in its own words
  const places = {
    traffic: { x: X.nh - 2, y: Y.hot - 10, heading: 0, what: 'city_traffic: chodnik Hotelowej Zachodniej w Nadmorzu' },
    peds: { x: X.nh - 2, y: Y.hot - 15, heading: 0, what: 'city_peds: chodnik Hotelowej Zachodniej w Nadmorzu (Z3: 5 b dalej od skrzyżowania — tam pusty róg: 10 osób zamiast 12)' },
    peds2: { x: X.sm + 10, y: Y.stare - 3, what: 'city_peds: drugi gracz w Starym Mieście, na dziedzińcu kamienicy przy rynku' },
    avenue: { x: X.nad - 3.35, y: Y.stare + 6, heading: 180, what: 'z127: aleja Nadmorska przy parze jednokierunkowych' },
    market: { x: 150, y: 227, between: [Y.mk, Y.mk2], what: 'rynek Starego Miasta między jednokierunkowymi' },
    curves: { ring: 5, spots: [[7, 33, 147], [11, 116, 147], [23, 126, 199], [7, 192, 104]], what: 'z225: przy pętlach Osiedla, Plantach i rogu Portowej' },
      // (D145, Z5: the ring's curves 8 → 5 — the design changed on purpose: its north-east corner the angled link, the two by the marina the coastal road)
    median: { spots: [[7, 70.1, 150], [11, 206.1, 190], [23, 206.1, 108]], palm: ['srodmiescie'], tree: ['osiedle'], hedge: ['ogrody', 'zaklady'],
      what: 'z226: aleje Zakładowa, Nadmorska (pod kolejką) i Palmowa (palmy Śródmieścia)' },
    grid: { t3: 75, what: 'z190_grid: T-junctions on this board (the old town: 110 on 256 × 256 with no sea inside)' },
    works: { car: [50, 58, 80, 88], foot: [50, 58, 88], yard: [50, 88], what: 'z117_works: przed płotem obu placów na Fabrycznej' },
  };
  // ---- Z5 (MAPA-ZATOKA §3, OWN; diag.js): streets off the axes — polylines from junction to junction, a joint between two pieces off the grid.
  // two avenues north of the Planty, each across one quarter (a junction crossed straight on held the traffic: diag_net.js), both to the
  // six-arm junction Zakole × Floriańska — Jagiellońska from Śródmieście's corner (186, 260), Piastowska from the Planty (145, 260); ending at
  // aleja Nadmorska their junctions backed the avenue up (z127's inner lanes 4%, traffic_regress 7–12 episodes there); Stare Miasto: a radial street from
  // the market's north-west corner through the one quarter round the market without a courtyard (Z197) to the Planty (its corners stay curves:
  // Z2); the ring's north-east corner: an angled link from the north ring to the east one (Zakole stops short of it); Ogrody: two winding lanes
  // of three pieces each, both to the junction x 60 × Sadowa (a six-arm one)
  const diags = [{ pts: [[X.sm2, Y.ogN], [X.stE, Y.sr]], cls: 'ave', name: 'aleja Jagiellońska' },
    { pts: [[X.srod2, Y.sr], [X.sm2, Y.ogN]], cls: 'ave', name: 'aleja Piastowska' },
    { pts: [[X.srod, Y.mk2], [X.sm, Y.sr]], cls: 'two', name: 'ulica Mariacka' },
    { pts: [[X.srod, Y.mk2], [X.pl, Y.sr]], cls: 'two', name: 'ulica Szewska' }, { pts: [[X.sm, Y.mk], [X.plE, Y.og]], cls: 'two', name: 'ulica Sienna' },
    // Z5: two more radial streets from the market's corners to the Planty's corners through their corner quarters (no courtyard there: Z197);
    // not to the north-east corner — (180, 260) is 4.8 b off aleja Jagiellońska's end (diagCheck: no junction by a new piece's pavements) — nor
    // to the south-west one: its quarter is the park by the river's bend (z128: a park cut by a street had 7 trees and the other piece's houses)
    { pts: [[X.nc, Y.ringN], [X.ringE, Y.sr]], cls: 'ring', name: 'obwodnica, łącznik ukośny' },
    { pts: [[X.ringB, Y.nh1], [250, 156], [263.6, 170], [271, 182.5], [275.2, 196.5], [X.ringE, Y.mk]], cls: 'ring', name: 'droga nadmorska' },   // the coastal road (its
    // joints turning 22/14/14/9°: an arc of R ≈ 50–60 b along the beach's crescent 1.8 b off its sand, then north past the marina's quay)
    { pts: [[X.b, Y.stare], [44, 238], [X.og2, 240], [X.c, Y.sw]], cls: 'two', name: 'ulica Kręta' },
    { pts: [[X.a, Y.sr], [38, 254], [47, 253], [X.c, Y.sw]], cls: 'two', name: 'ulica Wąska' }];
  places.five = { x: 160, y: 286.2, foot: [160, 286.2], car: [3, 3], at: [X.sm2, Y.ogN], what: 'Z5: chodnik Zakola przy skrzyżowaniu sześciu ramion Zakole × Floriańska × aleje' };
  places.diags = { avenues: ['aleja Jagiellońska', 'aleja Piastowska'], radial: ['ulica Mariacka', 'ulica Szewska', 'ulica Sienna'],
    ring: ['obwodnica, łącznik ukośny'], coast: ['droga nadmorska'], lanes: ['ulica Kręta', 'ulica Wąska'],
    market: [[X.srod, Y.mk2], [X.sm, Y.mk2], [X.srod, Y.mk], [X.sm, Y.mk]],
    what: 'Z5: ulice pod kątem (diag.js) — po nazwie; rogi rynku' };
  return {
    places, diags,
    areas: [{ name: 'Las Miejski', kind: 'las', x0: 0, x1: 13, y0: 74, y1: 320 }, { name: 'Las Miejski', kind: 'las', x0: 0, x1: 320, y0: 305, y1: 320 },
      { name: 'Stocznia', kind: 'stocznia', x0: 144, x1: 176, y0: 58, y1: 98 }, { name: 'Ogrody', kind: 'ogrody', x0: 13, x1: 101, y0: 196, y1: 305 },
      { name: 'Starówka', kind: 'stare', x0: 101, x1: 183, y0: 188, y1: 305 }, { name: 'Śródmieście', kind: 'srodmiescie', x0: 183, x1: 320, y0: 200, y1: 305 },
      { name: 'Nadmorze', kind: 'nadmorze', x0: 183, x1: 320, y0: 116, y1: 200 }, { name: 'Zakłady', kind: 'zaklady', x0: 0, x1: 131, y0: 0, y1: 123 },
      { name: 'Blokowisko', kind: 'osiedle', x0: 13, x1: 183, y0: 116, y1: 196 }, { name: 'Stary Port', kind: 'port', x0: 131, x1: 320, y0: 0, y1: 116 }],
    // parks: the oxbow's (Starorzecze), the bends' inner banks, the Planty's corners, a square in Zakłady and in the Port
    parks: [['ogrody', 96, 211], ['ogrody', 62, 296], ['ogrody', 92, 250], ['stare', 124, 198], ['stare', 176, 256], ['osiedle', 146, 170],
      ['osiedle', 150, 140], ['zaklady', 118, 88], ['port', 241, 74], ['port', 193, 86], ['port', 218, 107], ['srodmiescie', 255, 207], ['nadmorze', 234, 190]],
    market: { x: 150, y: 227 },   // Z128: the market square between the one-way pair, inside Planty
    // Z246 (Michał 8.12: „W zatoce nie ma śmietników, arbuzów...”; street_props.js): the street props — a bin (a hydrant) on so many b of a lot's
    // kerb by district, bins along the beach's inland edge, melon stalls on the market, by the start and on the beach, shopping carts by a shop
    // on the Osiedle and one by the market, bins on the promenade, phone booths and a kiosk by name (each point: where its row starts looking)
    props: { every: { bin: { srodmiescie: 55, stare: 50, nadmorze: 60, osiedle: 80, port: 110, zaklady: 140, ogrody: 140 },
      hydrant: { srodmiescie: 220, stare: 200, nadmorze: 220, osiedle: 260, port: 350, zaklady: 350, ogrody: 400 } },
      beach: { bin: 14, in: 0.9 },
      groups: [{ name: 'rynek: stragany z arbuzami', kind: 'crate', n: 3, axis: 'x', at: [[145, 219], [152.5, 219], [145, 235], [152.5, 235]] },
        { name: 'warzywniak przy Hotelowej Zachodniej (start)', kind: 'crate', n: 2, axis: 'y', at: [[X.nh + 2.3, 121]] },
        { name: 'plaża: arbuzy', kind: 'crate', n: 2, axis: 'y', sand: true, at: [[249.5, 121], [262, 150]] },
        { name: 'sklep na Osiedlu: wózki', kind: 'cart', n: 4, axis: 'x', at: [[65, Y.osS + 1.82]] },
        { name: 'sklep przy rynku: wózki', kind: 'cart', n: 3, axis: 'y', at: [[X.sm + 1.9, 224]] },
        { name: 'deptak: kosze', kind: 'bin', n: 1, at: [[X.nc + 16.3, 224], [X.nc + 16.3, 237.5], [X.nc + 16.3, 252]] }],
      booths: [{ name: 'rynek', at: [142.3, 222] }, { name: 'rynek', at: [142.3, 223] }, { name: 'Nadmorze, Bursztynowa', at: [X.nad + 6, Y.l1 + 2.3] },
        { name: 'Osiedle, Bloków', at: [100, Y.osS + 2.3] }, { name: 'Stary Port, Portowa', at: [215, Y.wk + 2.3] }],
      kiosks: [{ name: 'rynek', at: [150, 227] }] },
    // Z306 / Z190 (zwyp, D476–D477; fill.js): the board filled — Michał 19.12 „świat dalej jest nieco pusty … wypełnić sprzętami … śmietniki
    // ale takie kwadratowe … bele siana … ławki”, 5.12 „knajpki, przed nimi stoliki, ludziki piją kawę”. Café gardens on the market square
    // either side of the kiosk (between the melon stalls' rows); per district: square dumpsters at a lawn's corner, laundry posts on the
    // Blokowisko's lawns; dumpsters in the kamienice's courtyards; bales in the farmyard; benches along the village's dirt roads and round its church square;
    // bushes along the lawns' and parks' edges (view_fill.js fillTufts)
    fill: { cafes: [{ name: 'rynek: ogródek „Pod Arkadami”', x0: 143.2, x1: 147.6, y0: 221.6, y1: 232.4 },
      { name: 'rynek: ogródek „Sukiennice”', x0: 152.4, x1: 156.8, y0: 221.6, y1: 232.4 }],
      lawns: { dump: { osiedle: 3, port: 2, zaklady: 2, stocznia: 2 }, dryer: { osiedle: 2 } },
      courts: { dump: 2 }, farm: { bale: 10, sbale: 9 }, roadBench: 14, openBench: { kinds: ['centrum'], every: 4 }, deptak: true,   // deptak: Z350 —
      // its cafés' tables knockable, its planters shoved by a lorry and broken by a blast (fill.js fillDeptak, donice.js)
      bushes: ['osiedle', 'srodmiescie', 'nadmorze', 'stare', 'port', 'zaklady'] },
    sprayNear: [90, 88],   // Z117 slice 6: the respray bay in the Zakłady hall nearest this point (on the ring's south street)
    police: [192, 237],   // the police station in Śródmieście, its door on the one-way ulica Królewska (east)
    works: { street: Y.wk, yards: [{ kind: 'cement', at: [58, 110], gate: [62, 65] }, { kind: 'depot', at: [92, 110], gate: [82, 85] }] },
    deptak: { x: (X.nc + X.se) / 2, w: 5, y0: Y.mk, y1: Y.sr },   // Z190: over the one-way pair ulica Królewska / Królowej
    courts: { kam: [{ at: [130, 227] }, { at: [170, 227] }, { at: [150, 204], car: true }],   // Z197: kamienice inside Planty round the market
      yards: [[37.5, 141.5], [52.5, 141.5], [97.5, 141.5], [113.5, 141.5]] },   // the Osiedle's yards inside its loops
    median: { w: 3, end: 0.5, green: [[X.zak, Y.ringS, Y.osS, 'hedge'], [X.zak, Y.osS, Y.og, 'tree'], [X.zak, Y.stare, Y.ringN, 'hedge'], [X.nad, Y.wk, Y.ringB, 'hedge'],
      [X.nad, Y.ringB, Y.ringN, 'palm'], [X.nc, Y.mk, Y.ringN, 'palm']] },
    curves: [[X.a, Y.l1, 5], [X.c, Y.l1, 5], [X.a, Y.l2, 5], [X.c, Y.l2, 5], [X.osE, Y.l1, 5], [X.pl, Y.l1, 5], [X.osE, Y.l2, 5], [X.pl, Y.l2, 5],
      [X.pl, Y.og, 6], [X.plE, Y.sr, 6], [X.osE, Y.og, 5], [X.c, Y.sr, 5]],   // (Z3: not the corner x 198 × y 100 — the ferry's quay street meets it there)
    // (Z5: of the Planty's corners the south-west and north-east ones — the radial streets end at the other two)
  };
}
