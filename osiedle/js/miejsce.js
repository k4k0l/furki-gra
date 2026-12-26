// @furki rank=355 core
// @furki export=MIEJSCE,MIEJSCA?[],miejsceFixed,miejsceWorld,miejsceSpad,miejsceAt,miejsceBays
// @furki switch=MIEJSCE url=miejsce default=on z=Z366 d=D600 v=v257 — MIEJSCE=0: no big place from a board's data — the mall's lot keeps its two blocks
// @furki switch=MIEJSCE — and its lawn, no car park, no parked cars, no trolleys; the board as v256
// furki — Z366 (Michał 22.12, docs/plan-2212.md: „centrum handlowe z dużym parkingiem i wózkami sklepowymi”), M4's big place moved to M5
// (docs/plan-mechaniki.md §3 M4 „Duże MIEJSCE”, D590: „przechodzi do v257 razem z Z366”; D600, D601, OWN). A big place is DATA: a kind here
// (MIEJSCE.rodzaje — what it is: the building's look, the car park's rows, the things it holds) and a row of the board's data (the kit's
// section, map_zatoka_k.js `miejsca`: its lot, its building's box, its car park's box, the way the car park slopes, its trolleys' corral, how
// many cars stand there). The frame does the rest the same way for every place:
//   miejsceFixed(F, K) — world.js kitFixed, while the board's built things are made: what stood on its lot goes (the lot's blocks and
//     trees), its building goes up (one box of FIXED, a shop front with its name — view_build.js draws it as every front), the lot stops being
//     a lawn (no grass grip, no dumpsters nor benches of the lawns: fill.js, props2.js) and is marked `miejsce`;
//   miejsceBays — the car park's bays in rows (both sides of each aisle), off the lot's walking ring;
//   miejsceWorld(W) — kit_town.js kitWorld: cars of the traffic's kinds parked in some of the bays (the kit's own: asleep while nobody is
//     near — kit_town.js kitDorm, D513 — so the step does not pay for them; their numbers past the traffic's, kitUid);
//   miejsceSpad(x, y) — the car park's slope: [ax, ay] (b/c²) where it falls, null elsewhere — what rolls (a trolley, reakcja.js) speeds
//     up downhill; the corral strip by the building is flat.
// The things it holds (trolleys in the corral, a hot-dog stand by the doors) are rows of the reacting things' table (reakcja.js REAG) placed
// at the place's spots (gdzie 'miejsce'). Nothing here draws a random number of the world's streams: which bays hold a car is h32(RND.MIEJSCE).
const MIEJSCE = { on: CITYSW('miejsce', typeof FURKI_MIEJSCE !== 'undefined' ? FURKI_MIEJSCE : true), bay: 0.62, depth: 1.1, aisle: 1.8,
  rodzaje: {
    centrum: { nazwa: 'centrum handlowe', hFix: 2, col: '#a9b1b5', facade: 'glass', aw: ['#2f4f8e', '#f0e6d2'], auta: ['A', 'B', 'C', 'D', 'B', 'C'],
      mapa: 'CENTRUM', rzeczy: ['wozek_sklepowy', 'budka_hotdog'], zg: 'Z366' } } };
Object.assign(RND, { MIEJSCE: 78 });   // (rnd.js: each purpose its own stream — which bays hold a car)
function miejsceBays(M) {   // the car park's bays: [x, y, h] — rows across the slope's fall, a row each side of an aisle, the first and last on its edges
  const [x0, x1, y0, y1] = M.parking, B = MIEJSCE, hz = Math.abs(M.spad[0]) >= Math.abs(M.spad[1]), out = [];   // (hz: it falls along x — rows run along x)
  const a0 = hz ? y0 : x0, a1 = hz ? y1 : x1, b0 = hz ? x0 : y0, b1 = hz ? x1 : y1, rows = [];
  let a = a0 + B.depth; rows.push([a0 + B.depth / 2, 180]);   // (nose in from the aisle: a row on the edge, then aisle, a pair back to back, aisle …)
  while (a + B.aisle + B.depth <= a1 + 1e-9) { a += B.aisle; rows.push([a + B.depth / 2, 0]); a += B.depth; if (a + B.depth > a1 + 1e-9) break;
    rows.push([a + B.depth / 2, 180]); a += B.depth; }
  const n = Math.floor((b1 - b0) / B.bay);
  for (const [a, h] of rows) for (let k = 0; k < n; k++) { const b = b0 + (k + 0.5) * B.bay; out.push(hz ? [b, a, h] : [a, b, h + 90]); }
  return out; }
const MIEJSCA = !MIEJSCE.on || !KIT || !KIT.miejsca ? [] : KIT.miejsca.filter((D) => D.parking).map((D, i) => {   // (D726: rows with a car park)
  const T = MIEJSCE.rodzaje[D.rodzaj];
  const M = { ...D, i, T, mid: [(D.budynek[0] + D.budynek[1]) / 2, (D.budynek[2] + D.budynek[3]) / 2] }; M.bays = miejsceBays(M);
  const [cx0, cy0, cy1] = D.zagroda, n = Math.max(1, Math.floor((cy1 - cy0) / 0.42));
  M.spots = { wozek_sklepowy: [], budka_hotdog: (D.stoiska || []).map(([x, y, h]) => [x, y, h]) };   // (the corral: two rows of trolleys facing the doors)
  for (let k = 0; k < n; k++) for (const dx of [0, 0.42]) M.spots.wozek_sklepowy.push([cx0 + dx, cy0 + 0.21 + k * 0.42, D.wejscie === 'W' ? 270 : 90]);
  for (const [x, y] of D.luzem || []) M.spots.wozek_sklepowy.push([x, y, 200]);   // (a few left on the car park)
  return M; });
const miejsceAt = (x, y) => MIEJSCA.find((M) => x > M.lot[0] && x < M.lot[1] && y > M.lot[2] && y < M.lot[3]) || null;
function miejsceSpad(x, y) {   // the slope's pull at (x, y) — [ax, ay] b/c², or null (flat, or no place here)
  for (const M of MIEJSCA) { const [x0, x1, y0, y1] = M.parking; if (x > x0 && x < x1 && y > y0 && y < y1) return [M.spad[0] * M.spad[2], M.spad[1] * M.spad[2]]; }
  return null; }
function miejsceFixed(F, K) {   // world.js kitFixed (map_zatoka_k.js): each place's lot cleared, its building up, the lot no lawn any more
  for (const M of MIEJSCA) { const [x0, x1, y0, y1] = M.lot, T = M.T;
    for (let i = F.length - 1; i >= 0; i--) { const B = F[i]; if ((B.kind === 'building' || B.kind === 'tree') && B.x1 > x0 && B.x0 < x1 && B.y1 > y0 && B.y0 < y1) F.splice(i, 1); }
    const [bx0, bx1, by0, by1] = M.budynek, l = LOTS.find((q) => q.x0 < M.mid[0] && q.x1 > M.mid[0] && q.y0 < M.mid[1] && q.y1 > M.mid[1]);
    F.push({ x0: bx0, x1: bx1, y0: by0, y1: by1, kind: 'building', hFix: T.hFix, col: T.col, facade: T.facade, district: l ? l.kind : 'osiedle', miejsce: M.id,
      front: { side: M.wejscie, name: M.nazwa.toUpperCase(), aw: T.aw } });
    if (l) { delete l.lawn; l.miejsce = M.id; } }
  if (typeof lmFixed === 'function') lmFixed(F);   // Z368 (zedyt, D726): the stadium, the funfair, the club on their plots (latka_miejsca.js)
  return K; }
function miejsceWorld(W) {   // kit_town.js kitWorld: the parked cars (kit vehicles: asleep while nobody is near)
  for (const M of MIEJSCA) { const T = M.T, seed = (W.seed ?? 7) | 0, B = M.bays.map((b, k) => [u01(h32(RND.MIEJSCE, seed, M.i, k)), b]).sort((a, b) => a[0] - b[0]);
    let n = 0; for (const [, [x, y, h]] of B) { if (n >= M.auta) break;
      if (typeof DECO2 !== 'undefined' && DECO2 && DECO2.some((q) => Math.abs(q.x - x) < 0.8 && Math.abs(q.y - y) < 0.8)) continue;   // (a lawn's dumpster left in a bay)
      const id = T.auta[n % T.auta.length]; W.veh.push({ uid: kitUid(W), id, t: VT[id], st: kitSt(x, y, h), dmg: 0, state: 'ok', kit: true, miejsce: M.id }); n++; } } }
