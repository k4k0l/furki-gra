// @furki rank=396 core
// @furki export=RAILM,railmData,railmIn,railmThruAt
// @furki switch=METRO url=metro default=on z=Z348 d=D491 v=v249 — METRO=0: no city metro on zatoka (the green trains go only to the village, no
// @furki switch=METRO — tunnel under Nadmorze, nothing through the big blocks of Śródmieście): the line as v248
// furki — Z348, Z349 (Michał 21.12: „Tunel na wsi może zostać, ale powinien być także w mieście! Po co ktoś budowałby tunel pod polem??? …
// metro przejeżdżające na estakadach także »przez budynki«. Mamy sporo kwartałów, gdzie zabudowa jest ogromna - bardzo duże budynki.
// Może trzeba puścić linię metra »właśnie przez nie«? :)”; docs/design/metro-przez-budynki.md; D491–D494, OWN): the city's metro is the green
// trains' second branch off the loop (railx.js: a second detour of the same route — its two junctions get points of their own, railsw.js). The
// board's data `railw.metro` names its corners, ramps, ground stretches, tunnel and station; railmData splices them into the route's data
// before railx.js builds it. On the deck it runs THROUGH the buildings it meets (the block by aleja Palmowa, the big block's halves and rows;
// railmThru: the openings in their walls, view_railm.js) — nothing is taken off its way up there, no pillar stands inside a building, the
// train and whoever rides it are under the building's walls and roof (drawn after the rail: hidden there). Below, the tunnel under Nadmorze
// (railtun.js: the second tunnel — portals, open cuts with the third rail, the cover). Nothing here draws a number.
const RAILM = { on: CITYSW('metro', typeof FURKI_METRO !== 'undefined' ? FURKI_METRO : true), trains: 3, win: 300, hMin: 3, open: 0.55, top: 0.95 };
// trains: the green trains with the metro (two without: the village's K3); win: how far (steps) the green may run off half a quarter behind a
// loop train after the metro's branch (D492: the shortest stop at its station that keeps it ≥ 400 steps from either loop train); hMin: the
// lowest building the deck goes through (lower ones it passes over: none on its way); open: the opening's half width in a wall; top: its
// height over the deck
function railmData(D) {   // railx.js railwBuild: the route's data with the metro's branch spliced in (the same data without it: METRO=0, no `metro`)
  const M = D && D.metro; if (!M || !RAILM.on) return D;
  return { ...D, detours: [D.detour, M.detour], mdet: M.detour, mname: M.name, ramps: [...D.ramps, ...M.ramps], lows: [D.low, ...M.low],
    tunnels: [D.tunnel, M.tunnel].filter(Boolean), stations: [...D.stations, ...M.stations], mst: M.stations.map((S) => S[0]) }; }
function railmThru(R) {   // railx.js, the route built: the buildings its metro deck goes through — each with the stretch inside it and its two
  // openings (where the line crosses a wall: the point, the wall's outward normal, along which wall); none with the switch off
  R.thru = []; if (!R.metro) return;
  for (const G of R.segs) { if (!G.m || G.ring || G.cut) continue;
    for (const F of FIXED) { if (F.kind !== 'building' || !(F.h >= RAILM.hMin)) continue; const ks = [];
      for (const [k, n, wall] of [[(F.x0 - G.x) / G.ux, [-1, 0], 'x0'], [(F.x1 - G.x) / G.ux, [1, 0], 'x1'], [(F.y0 - G.y) / G.uy, [0, -1], 'y0'], [(F.y1 - G.y) / G.uy, [0, 1], 'y1']]) {
        if (!Number.isFinite(k) || k < -0.01 || k > G.L + 0.01) continue; const x = G.x + G.ux * k, y = G.y + G.uy * k;
        if (x < F.x0 - 0.01 || x > F.x1 + 0.01 || y < F.y0 - 0.01 || y > F.y1 + 0.01) continue; ks.push({ k, x, y, n, wall }); }
      const mid = (a, b) => [G.x + G.ux * (a + b) / 2, G.y + G.uy * (a + b) / 2], inF = ([x, y]) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1;
      if (!ks.length && !inF(mid(0, G.L))) continue; ks.sort((a, b) => a.k - b.k);
      if (ks.some((o) => (R.zs[Math.round((G.s + o.k) / 0.25)] ?? 0) < R.lv - 0.05)) continue;   // (over the tunnel's cover: the buildings stand on it, the train is under them)
      const k0 = ks.length && !inF([G.x, G.y]) ? ks[0].k : 0, k1 = ks.length && !inF([G.x + G.ux * G.L, G.y + G.uy * G.L]) ? ks[ks.length - 1].k : G.L;
      const ops = ks.filter((o) => o.k > 0.01 && o.k < G.L - 0.01);   // (a wall at a segment's end: the next segment's)
      let T = R.thru.find((Q) => Q.F === F); if (!T) { T = { F, ops: [], parts: [] }; R.thru.push(T); }
      T.parts.push({ s0: G.s + k0, s1: G.s + k1 }); T.ops.push(...ops.map((o) => ({ ...o, u: [G.ux, G.uy] }))); } }
  for (const T of R.thru) T.F.thru = true; }   // (railx.js railwClear leaves them standing)
function railmIn(x, y, z) {   // a point at level z inside a building the metro goes through (under its roof): a rider there is hidden (railride.js railwHid)
  if (!RAILW || !RAILW.thru || !RAILW.thru.length) return false;
  return RAILW.thru.some((T) => { const F = T.F; return x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1 && z < F.h; }); }
const railmThruAt = (s) => !!RAILW && !!RAILW.thru && RAILW.thru.some((T) => T.parts.some((p) => s >= p.s0 && s <= p.s1));   // tests: the route at s inside one
