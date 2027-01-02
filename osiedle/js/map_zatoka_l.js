// @furki rank=127 core
// furki — v281g (Michał 31.12 01:49–02:11; Z490, Z503, Z504, Z512; D2520–D2539, OWN): „Miasto nad Zatoką”'s rows for four mechanisms — data only,
// read by capability (each mechanism looks for its own key, never for the board's name). map_zatoka.js applies it (zatokaL; v282 D2852 — loaded before maps.js, as map_zatoka_k.js):
// - base.heli.lot (Z490, smiglowiec.js): the base's helicopter that is not the clock's (pads[pad]) is a vehicle you get in and fly; its fuel in
//   steps of full flight;
// - airfield.duster.drive (Z512, samolot.js): the old crop-duster parked in its open hangar is a vehicle while it stands there — a very slow car;
// - lodzie (Z503, lodzie.js): boats sailing the water round the islet Mewia and the coast — the routes (closed loops of points, smoothed; every
//   sample ≥ 2 b off land and the board's edge: v281g_lodzie_test) and the fleet [class, route, phase 0–1 along it, its own direction ±1];
//   the classes' speeds are the mechanism's own (lodzie.js LODZK): motorboats fastest, the bigger boats slower, the sailboats slowest;
// - zycieWody (Z504, ryby.js): shoals of fish and pods of dolphins under the surface now and then — the cell of the schedule and which water has
//   dolphins (the sea's shape only; fish in every water, the fish ponds too).
// Fiction, no real place. Axes as maps.js: x east, y north, units b.
function zatokaL(Z) {   // map_zatoka.js, its board's data built: these rows onto it (as zatokaKit, map_zatoka_k.js)
  if (Z && Z.base && Z.base.heli) Z.base.heli.lot = { pad: 1, fuel: 1600 };   // (pad 0 flies its circuit by the clock — base_heli.js; pad 1 stood still)
  if (Z && Z.airfield && Z.airfield.duster) Z.airfield.duster.drive = { vcap: 0.085 };   // (a car of class C tops 0.42 b/c, the tank 0.2)
  if (Z) Z.lodzie = {
    trasy: {
      mewia: [[297.5, 112.5], [310, 109], [315, 97.5], [310, 86], [297.5, 82.5], [285, 86], [280, 97.5], [285, 109]],   // round Mewia, close in
      wokol: [[292, 132], [310, 124], [317.6, 108], [317.6, 84], [314, 62], [310, 40], [302, 18], [290, 10], [284, 22], [290, 44], [279, 64], [268, 86],
        [266, 108], [276, 124]],   // round Mewia wide and down the bay to the headland's tip (east of the sailboats' ring)
      port: [[120, 47], [160, 48], [198, 48], [220, 40], [226, 22], [212, 10], [180, 8], [140, 10], [110, 16], [104, 34]] },   // the old port's coast
    flota: [['zaglowka', 'mewia', 0, 1], ['zaglowka', 'mewia', 0.36, 1], ['zaglowka', 'mewia', 0.7, 1], ['motorowka', 'wokol', 0.1, -1],
      ['motorowka', 'wokol', 0.45, -1], ['motorowka', 'wokol', 0.78, -1], ['lodz', 'port', 0, 1], ['lodz', 'port', 0.34, 1], ['lodz', 'port', 0.67, 1]] };   // (one
  // route, one direction: no two boats meet head on)
  if (Z) Z.zycieWody = { cell: 24, delfiny: 'sea' };
}
