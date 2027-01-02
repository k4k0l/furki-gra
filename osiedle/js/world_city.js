// @furki rank=170 core
// @furki export=FLY?[],flyAt,flyDeckAt,CITYDECOR,CITYSPRAY,CITYPOLICE,CITYCULS?[],cityTaste,cityLots,CITYNET,cityNbrs,CITYRUNS,CITYTRAF?,cityTrafficNeed?,CITYSPAWN?,citySpawnSpot,CITYWORKS?
// @furki export=cityBends,cityLaneOff,cityRunAt,LANEEND,LANEFIT,rectMinus,LANDFILL?,cityFill?,bridgeWalks?
// @furki switch=LANEFIT url=lanefit default=on z=Z482 d=D1480 v=v271 — LANEFIT=0: town cars as v270 — a rejoin ends on the estate's offset keeping its old lane, a U-turn runs a 0.75 b circle on any street, a car put on a curve's arc snaps onto it, one past a street's end takes a far street's lane (world_city.js, traffic.js, curves.js)
// @furki switch=SPAWNLINE url=spawnline default=on z=Z228 v=v221 — SPAWNLINE=0: new town cars 3 b off a junction again, whatever its stop line (world_city.js; the town as v220)
// @furki switch=FLOORFILL url=floorfill default=on z=Z255 d=D167 v=v226 — FLOORFILL=0: below the town's floor of 11 cars round a player the spawner waits for its 9-step window again
// @furki switch=FLOORFILL — (world_city.js FLOORFILL; the town as v225)
// furki sandbox — the big town from its data (maps.js, MAPA-MIASTO.md): land lots between the streets, buildings by district, the
// water, bridges and their railings. Pure functions of the map: the same town for every player of a match (PROJEKT-PLANSZY.md step 1).
// Used by world.js only when the address asks for a data map (?map=miasto); the classic estate is still built from its constants.
function cityRuns(M) {   // the streets as runs: hz (along x) or not, the line c, from a to b, options (bridge, slip, name)
  return [...M.h.map(([y, a, b, o]) => ({ hz: true, c: y, a: Math.min(a, b), b: Math.max(a, b), o: o || {}, w: roadCls(o).w })),   // Z127: its width
    ...M.v.map(([x, a, b, o]) => ({ hz: false, c: x, a: Math.min(a, b), b: Math.max(a, b), o: o || {}, w: roadCls(o).w }))];
}
// v116 (Z117, D48, OWN): the flyovers — each raised part of a run (maps.js opts.fly) is a span along the run's line: ramps from its feet f0/f1
// up to the deck t0..t1 at level lv; u runs along the span, q across it (the estate's single viaduct, world.js VIA, stays as it was)
function cityFly(M) {   // pillars: under the deck's middle line, off the bands of the streets below (0.9 b clear), ≤ 4 b apart, none at the abutments
  const runs = cityRuns(M);
  return runs.flatMap((R) => (R.o.fly || []).map(([t0, t1]) => { const ramp = R.o.ramp ?? 2.2, pillars = [];   // (2.2 = LEVEL.ramp, the estate's ramp)
    const below = runs.filter((Q) => Q.hz !== R.hz && R.c > Q.a - 0.01 && R.c < Q.b + 0.01 && Q.c + Q.w / 2 > t0 && Q.c - Q.w / 2 < t1).map((Q) => [Q.c - Q.w / 2 - 0.9, Q.c + Q.w / 2 + 0.9]);
    const cuts = [[-1e9, t0 + 1], ...below.sort((a, b) => a[0] - b[0]), [t1 - 1, 1e9]];
    for (let k = 0; k + 1 < cuts.length; k++) { const a = cuts[k][1], b = cuts[k + 1][0]; if (b - a < 0.5) continue; const n = Math.max(1, Math.round((b - a) / 4));
      for (let j = 0; j < n; j++) pillars.push(a + (b - a) * (j + 0.5) / n); }
    return { hz: R.hz, c: R.c, w: R.w, f0: t0 - ramp, t0, t1, f1: t1 + ramp, ramp, lv: R.o.lv || 1, cls: R.o.cls || 'two', name: R.o.name, pillars }; }));   // v123: lv
}
const FLY = MAPCAP.city ? cityFly(CITY) : [];
function flyAt(x, y) {   // the span whose raised part (ramps and deck, the whole band) holds the point, or null
  for (const S of FLY) { const u = S.hz ? x : y, q = S.hz ? y : x; if (Math.abs(q - S.c) < S.w / 2 && u > S.f0 && u < S.f1) return S; }
  return null; }
function flyDeckAt(x, y) { const S = flyAt(x, y), u = S && (S.hz ? x : y); return S && u >= S.t0 && u <= S.t1 ? S : null; }   // under or on the deck
function flyGround(x, y) {   // the height of a ramp's surface at a point (0 off the ramps; under the deck the layer decides — world.js levelOf)
  const S = flyAt(x, y); if (!S) return 0; const u = S.hz ? x : y; if (u >= S.t0 && u <= S.t1) return 0;
  return S.lv * Math.min(1, Math.max(0, u < S.t0 ? (u - S.f0) / S.ramp : (S.f1 - u) / S.ramp)); }
function rectMinus(R, Q) {   // the parts of rectangle R outside rectangle Q (up to four)
  if (Q.x0 >= R.x1 || Q.x1 <= R.x0 || Q.y0 >= R.y1 || Q.y1 <= R.y0) return [R];
  const out = [];
  if (Q.x0 > R.x0) out.push({ ...R, x1: Q.x0 }); if (Q.x1 < R.x1) out.push({ ...R, x0: Q.x1 });
  const mx0 = Math.max(R.x0, Q.x0), mx1 = Math.min(R.x1, Q.x1);
  if (Q.y0 > R.y0) out.push({ ...R, x0: mx0, x1: mx1, y1: Q.y0 }); if (Q.y1 < R.y1) out.push({ ...R, x0: mx0, x1: mx1, y0: Q.y1 });
  return out.filter((P) => P.x1 - P.x0 > 0.05 && P.y1 - P.y0 > 0.05);
}
function cityLots(M) {   // land between the street lines: each cell between neighbouring lines, cut back by a half street where a street runs
  // along that side, minus the water; the district comes from the areas (the first one containing the lot's centre). Z268 (D209): a board grown
  if (M.town0 && !M.t0) return villageLots(M);   // by a village — the town's lots as before, then the village's (wies.js)
  if (M.diag && !M.dg0) { const P = cityLots({ ...M, h: M.diag.h0, dg0: true }), L = cityLots({ ...M, dg0: true }), base = L.pre || L;   // Z225: the lots as before
    // the avenue for the draws (pre — each the same object as now where it is the same lot), then cut along it (diag.js)
    const same = (a, b) => a.kind === b.kind && Math.abs(a.x0 - b.x0) + Math.abs(a.x1 - b.x1) + Math.abs(a.y0 - b.y0) + Math.abs(a.y1 - b.y1) < 1e-9;
    L.pre = (P.pre || P).map((q) => base.find((l) => same(l, q)) || q); if (typeof diagLots === 'function') diagLots(L); return L; }
  if (M.diags && !M.dg0) { const L = cityLots({ ...M, dg0: true }); if (typeof diagLots === 'function') diagLots(L); return L; }   // Z228 Z5: cut along the diagonals
  const runs = cityRuns(M), r = M.road / 2, wet = M.water.filter((Q) => !isSea(Q)).map(([x0, x1, y0, y1]) => ({ x0, x1, y0, y1 }));   // (Z190: the sea
  const xs = [...new Set([0, M.coast ? M.coast.W0 : M.W, ...runs.filter((R) => !R.hz).map((R) => R.c)])].sort((a, b) => a - b);   // cuts them last: coast.js)
  const ys = [...new Set([0, M.H, ...runs.filter((R) => R.hz).map((R) => R.c)])].sort((a, b) => a - b);
  const road = (hz, c, a, b) => { const R = runs.find((Q) => Q.hz === hz && Math.abs(Q.c - c) < 0.01 && Q.a <= a + 0.01 && Q.b >= b - 0.01); return R ? R.w / 2 : 0; };   // half width
  const area = (x, y) => M.areas.find((Q) => x >= Q.x0 && x < Q.x1 && y >= Q.y0 && y < Q.y1), kindAt = (x, y) => (area(x, y) || { kind: 'osiedle' }).kind;
  // Z190 slice 3: a cell's district from the middle of the cell it was part of before the grid broke (maps.js grid) — a new line splits its
  // column all over the town, and the halves' own middles fell in other districts: lots far from any change changed (a strip on the island)
  const R0 = M.grid && cityRuns({ ...M, h: M.grid.h, v: M.grid.v }), W0 = M.coast ? M.coast.W0 : M.W;   // (W0: the lots' edge as xs above — Z190 coast)
  const L0 = (hz) => [...new Set([0, hz ? M.H : W0, ...R0.filter((R) => R.hz === hz).map((R) => R.c)])];
  const mid0 = (L, a, b) => { const m = (a + b) / 2; if (!L) return m; let lo = -1e9, hi = 1e9; for (const q of L) { if (q <= m && q > lo) lo = q; if (q > m && q < hi) hi = q; }
    return (lo + hi) / 2; }, xs0 = R0 && L0(false), ys0 = R0 && L0(true);
  const cell = (i, j) => { const xa = xs[i], xb = xs[i + 1], ya = ys[j], yb = ys[j + 1], A = area(mid0(xs0, xa, xb), mid0(ys0, ya, yb));
    return { i0: i, i1: i, x0: xa + road(false, xa, ya, yb), x1: xb - road(false, xb, ya, yb), y0: ya + road(true, ya, xa, xb),
      y1: yb - road(true, yb, xa, xb), kind: (A || { kind: 'osiedle' }).kind, rural: !!(A && A.rural) }; };   // (Z268: a rural cell never joins a town one)
  // one block per stretch with no street between: up a column first, then strips of the same height side by side (still rectangles)
  const strips = [];
  for (let i = 0; i + 1 < xs.length; i++) { let S = null;
    for (let j = 0; j + 1 < ys.length; j++) { const C = cell(i, j);
      if (S && S.kind === C.kind && S.rural === C.rural && !road(true, ys[j], xs[i], xs[i + 1])) { S.y1 = C.y1; S.x0 = Math.max(S.x0, C.x0); S.x1 = Math.min(S.x1, C.x1); S.j1 = j; }
      else { S = { ...C, j0: j, j1: j }; strips.push(S); } } }
  const blocks = [], like = (B, S) => B.kind === S.kind && B.rural === S.rural;
  for (const S of strips) { const L = blocks.find((B) => B.i1 === S.i0 - 1 && B.j0 === S.j0 && B.j1 === S.j1 && like(B, S) && !road(false, xs[S.i0], ys[S.j0], ys[S.j1 + 1]));
    if (L) { L.x1 = S.x1; L.i1 = S.i0; L.y0 = Math.max(L.y0, S.y0); L.y1 = Math.min(L.y1, S.y1); } else blocks.push({ ...S }); }
  const lots = [];
  const bands = runs.map((R) => { const q = R.w / 2, e = R.o.med ? q - R.o.med / 2 : q;   // (Z226: an avenue's end no further past the ring than before)
    return R.hz ? { x0: R.a - (R.o.slip ? 0 : e), x1: R.b + (R.o.slip ? 0 : e), y0: R.c - q, y1: R.c + q }
      : { x0: R.c - q, x1: R.c + q, y0: R.a - e, y1: R.b + e }; });   // every street's band, stubs and slips too (a short slip had a building on it)
  if (M.h.concat(M.v).some((r) => r[3] && r[3].cul)) bands.push(...cityCuls(M).map((Q) => ({ x0: Q.x - Q.r, x1: Q.x + Q.r, y0: Q.y - Q.r, y1: Q.y + Q.r })));   // Z228 Z2
  for (const B of blocks) { let pieces = [{ x0: B.x0, x1: B.x1, y0: B.y0, y1: B.y1 }];
    for (const Q of [...wet, ...bands]) pieces = pieces.flatMap((P) => rectMinus(P, Q));
    for (const P of pieces) { if (P.x1 - P.x0 < 0.6 || P.y1 - P.y0 < 0.6) continue;
      lots.push({ i: -1, j: -1, x0: P.x0, x1: P.x1, y0: P.y0, y1: P.y1, kind: kindAt((P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2), city: true, ...(B.rural ? { rural: true } : {}) }); } }
  // Z128 (Michał 2.12: „za mało zieleni … parki?”, OWN): a park in Osiedle, Śródmieście and Ogrody (the big lot of the district nearest the map's
  // spot), the market square between the one-way pair (PROJEKT-PLANSZY: „rynek”), lawns round the houses and the blocks
  const mid = (l) => [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2], d2 = (l, x, y) => Math.hypot(mid(l)[0] - x, mid(l)[1] - y);
  for (const [k, x, y] of M.parks || []) { const l = lots.filter((q) => q.kind === k && q.x1 - q.x0 > 6 && q.y1 - q.y0 > 6).sort((a, b) => d2(a, x, y) - d2(b, x, y))[0];
    if (l) l.park = true; }
  if (M.market) { const l = lots.find((q) => q.x0 < M.market.x && q.x1 > M.market.x && q.y0 < M.market.y && q.y1 > M.market.y); if (l) { l.plaza = true; l.market = true; } }
  for (const l of lots) if (!l.park && !l.plaza && (l.kind === 'ogrody' || l.kind === 'osiedle')) l.lawn = true;
  if (M.squares) sqLots(lots, M);   // Z117 slice 11: the courtyard, the passage, the island's squares (squares.js)
  if (M.plazas) foreLots(lots, M);   // Z117 slice 12: Śródmieście's squares in front of towers on the avenue (squares.js)
  if (M.deptak || M.courts) courtLots(lots, M);   // Z190/Z197: the promenade, the kamienice's courtyards, the Osiedle's yards (courts.js)
  if (M.shapes) wpLots(lots, M);   // Z228: the shapes' water cuts the lots (water_poly.js)
  for (const l of lots) if (l.kind === 'las') l.park = true; else if (M.bare && !l.park) l.lawn = true;   // Z228: the town forest; a board without its districts' buildings
  if (M.coast) coastLots(lots, M);   // Z190/Z188 (slice 2): the sea cuts the lots (lots.pre: as they were, for the buildings' draws); the beach (coast.js)
  if (M.curves && typeof bendLots === 'function') bendLots(lots, M);   // Z225: the lots by a curve — their walkers' corner on its pavement (curves.js)
  return lots;
}
// Z228 Z2 (MAPA-ZATOKA: „ślepe uliczki w Ogrodach … rysunek placyku do zawracania”, OWN): a dead-end lane (opts.cul: the end, 'E' 'W' 'N' 'S')
// ends in a turning circle — the lots keep off its square, view_median.js draws the circle; traffic turns round there as at a slip's end
const CULR = 2.7;
function cityCuls(M) { return cityRuns(M).filter((R) => R.o.cul).map((R) => { const hi = R.o.cul === 'E' || R.o.cul === 'N', t = hi ? R.b : R.a;
  return { x: R.hz ? t : R.c, y: R.hz ? R.c : t, r: CULR, R }; }); }
const CITYSTYLE = {   // per district (OWN, PROJEKT-PLANSZY.md "trzy skale zabudowy"): inset from the kerb, storeys, plots along the lot;
  // Z132: the towers 4–6 storeys, under the original's eye (model.js PERSP, 7.4); the demo's tallest blocks are 5
  ogrody: { inset: 0.9, h: [1, 1, 2], plot: 4.2, house: 2.0 }, osiedle: { inset: 0.6, h: [3, 4, 4, 5] }, srodmiescie: { inset: 1.4, h: [4, 5, 5, 6] },
  zaklady: { inset: 0.5, h: [2, 2, 3] }, stocznia: { inset: 0.5, h: [2, 3] }, port: { inset: 0.6, h: [2, 2, 3] },
  stare: { inset: 0.6, h: [3, 4, 4, 5] }, nadmorze: { inset: 1.2, h: [4, 5, 5, 6] } };   // Z228 Z2: the old town's tenements, the seaside hotels
// Z128 (Michał 2.12: „zabudowa jest monotonna … domki … spadziste dachy. Bloki miewają różne barwy, a biurowce różne elewacje! W [oryginale]
// stosowano markizy nad szyldami albo pionowe szyldy z napisami”, OWN): colours, façades, pitched roofs and shop fronts by district
const CITYLOOK = { house: ['#e3d2b4', '#d8c09a', '#cfb49a', '#e6dcc6', '#c9b08a'], houseRoof: ['#a3402e', '#8c4a32', '#6e5a50', '#b0553a', '#5f5a58'],
  block: ['#c9a27a', '#b88a6a', '#d6b98a', '#a8b48c', '#c4927e', '#9fa9b0'], tower: ['#7d8a94', '#8f8678', '#6f7c86', '#a39380', '#5f6e7a'],
  hall: ['#8a7d6a', '#7d7466', '#94866e'], awning: [['#c8402e', '#f0e6d2'], ['#2f6e4e', '#f0e6d2'], ['#2f4f8e', '#f0e6d2'], ['#d8962e', '#5a3a1e']],
  shops: ['SKLEP', 'APTEKA', 'KEBAB', 'PIEKARNIA', 'KWIATY', 'BAR', 'FRYZJER', 'MIĘSO', 'RTV', 'LOMBARD', 'KANTOR', 'PIZZA', 'OPTYK', 'ZOO'],
  hotels: ['HOTEL', 'HOTEL BAŁTYK', 'PENSJONAT', 'HOTEL MEWA', 'KASYNO', 'LODY', 'SMAŻALNIA'] };   // Z228 Z2: Nadmorze
function cityBuildings(M, lots, R) {   // buildings on the lots: a block per lot; houses on plots in Ogrody; towers set back in Śródmieście
  const out = [], pick = (a) => a[Math.floor(R() * a.length)], main = cityRuns(M).filter((Q) => Q.o.cls === 'ave' || Q.o.cls === 'one' || Q.o.cls === 'ring');
  const Q = rng(4150);   // Z136: the variety draws its own numbers, so the town's other buildings come out as before
  const street = (F) => { let best = null;   // the side of a building facing the nearest wide or one-way street, for its shop front
    for (const Q of main) for (const [side, e, along] of [['S', F.y0, Q.hz], ['N', F.y1, Q.hz], ['W', F.x0, !Q.hz], ['E', F.x1, !Q.hz]]) { if (!along) continue;
      const d = Math.abs(Q.c - e), over = Q.hz ? F.x1 > Q.a && F.x0 < Q.b : F.y1 > Q.a && F.y0 < Q.b; if (over && d < 4.5 && (!best || d < best[1])) best = [side, d]; }
    return best && best[0]; };
  for (const L of lots.pre || lots) { if (L.park || (L.plaza && !L.sqDraw) || L.passB || M.bare || L.dgPiece) continue;
    if ((M.open && M.open.includes(L.kind)) || (L.rural && M.zagrody)) continue;   // Z233 (D174): a field's, the farm's, the square's lot — none of the town's (Z268: farmsteads, wies.js)
    const l = medWide(L.whole || L, M);   // Z117 slice 11: a split lot builds
    // as a whole; Z226: a lot by an avenue as wide as before its median (the town's draws as before — median.js medClear cuts back what is on it)
    // (Z5: a diagonal's lot piece, dgPiece, none of its own — its lot builds whole and diagClear steps that back; built twice they overlapped)
    const S = CITYSTYLE[l.kind] || CITYSTYLE.osiedle, w = l.x1 - l.x0, h = l.y1 - l.y0;
    if (w < 2 * S.inset + 1.2 || h < 2 * S.inset + 1.2) continue;   // a quay strip, a pavement between streets: no building
    if (l.kind === 'ogrody') { const along = w >= h, n = Math.max(1, Math.floor((along ? w : h) / S.plot)), step = (along ? w : h) / n;
      for (let k = 0; k < n; k++) { const a0 = (along ? l.x0 : l.y0) + k * step, near = R() < 0.5, hFix = pick(S.h), col = pick(CITYLOOK.house);
        const roofCol = pick(CITYLOOK.houseRoof); R();   // v105's draws in their order (the ridge now follows the house's shape)
        const D = along ? h : w, two = M.gardenRows && D >= M.gardenRows, half = (nr) => (!two ? l : along   // Z228 Z6: a deep lot, two rows back to back
          ? { ...l, [nr ? 'y1' : 'y0']: (l.y0 + l.y1) / 2 } : { ...l, [nr ? 'x1' : 'x0']: (l.x0 + l.x1) / 2 });
        out.push(...gardenPlot(half(near), along, a0, step, two ? D / 2 : D, near, hFix, col, roofCol, Q, k, two));   // Z136
        if (two) { const qp = (a) => a[Math.floor(Q() * a.length)];   // the back row's own draws (Q: the town's R as before)
          out.push(...gardenPlot(half(!near), along, a0, step, D / 2, !near, qp(S.h), qp(CITYLOOK.house), qp(CITYLOOK.houseRoof), Q, k, true)); } }
      continue; }
    const F = { x0: l.x0 + S.inset, x1: l.x1 - S.inset, y0: l.y0 + S.inset, y1: l.y1 - S.inset, kind: 'building', hFix: pick(S.h), district: l.kind };
    if (l.kind === 'osiedle') Object.assign(F, { col: pick(CITYLOOK.block), facade: 'balcony' });   // Z128
    else if (l.kind === 'srodmiescie') Object.assign(F, { col: pick(CITYLOOK.tower), facade: ((r) => (r < 0.34 ? 'grid' : r < 0.67 ? 'glass' : 'brick'))(R()) });   // Z139
    else if (l.kind === 'stare') Object.assign(F, { col: pick(CITYLOOK.block), facade: 'brick' });   // Z228 Z2: Stare Miasto's tenements
    else if (l.kind === 'nadmorze') Object.assign(F, { col: pick(CITYLOOK.tower), facade: R() < 0.5 ? 'glass' : 'grid' });   // Z228 Z2: the seaside hotels
    else Object.assign(F, { col: pick(CITYLOOK.hall), facade: Math.round(l.x0 * 7 + l.y0 * 13) % 5 < 2 ? 'brickhall' : 'hall' });   // Z139: brick works (no draw)
    const sd = (SHOPKINDS.includes(l.kind) || l.kind === 'nadmorze') && street(F);   // (Z233 step 2: the shops' districts — map_registry.js SHOPKINDS, MAPCAP.jobs)   // (Z228 Z2: the old town, hotels)
    if (sd && R() < 0.75) F.front = { side: sd, name: l.kind === 'nadmorze' ? pick(CITYLOOK.hotels) : pick(CITYLOOK.shops), aw: pick(CITYLOOK.awning) };
    const B = l.kind === 'osiedle' ? splitBlock(F, Q) : [F]; if (L.sq) for (const b of B) b.sqLot = L; out.push(...B); }   // (Z117 slice 11: squares.js)
  if (M.median) medClear(out, M);   // Z226: off the avenues' wider carriageways (median.js)
  cityPlaces(out, M);   // Z117 slice 6: the respray bay in Zakłady and the police station in Śródmieście
  cityWorks(out, M);   // Z117 slice 10: the works' yards (CITYMAP.works)
  if (M.farm || M.centre || M.woods) out.push(...wiesBuildings(M, lots));   // Z233 „wieś” (D174): the farm, the church square, the forest by data (wies.js)
  if (typeof MAPCAP !== 'undefined' && MAPCAP.base) milBuild(out, M);   // Z193: the military base — the lot's hall gives way to its compound (base.js)
  if (M.plazas) cityFore(out);   // Z117 slice 12: the towers step back behind their squares (squares.js)
  if (M.deptak || M.courts) cityCourts(out, M);   // Z190/Z197: their buildings, planters, bollards, trees (courts.js)
  if (M.coast) { coastClear(out); cityCoast(out); }   // Z190/Z188 (slice 2): nothing in the sea; palms, the pier's railings, bollards (coast.js)
  if (M.squares) citySquares(out, M, lots);   // Z117 slice 11: the courtyard's pitch, the passage's bollards, the island's quarter (squares.js)
  if (M.curves && typeof bendClear === 'function') bendClear(out, M);   // Z225: nothing stands on a curve or its pavement (curves.js)
  if ((M.diag || M.diags) && typeof diagClear === 'function') diagClear(out);   // Z225: buildings stepped back off the diagonal avenue (diag.js)
  if (M.bay && typeof bayBuild === 'function') bayBuild(out, M);   // Z3 (zatoka): containers, the ship, the lighthouse, palms, the beach's spots (bay.js)
  for (let i = GARDENTREES.length - 1; i >= 0; i--) { const t = GARDENTREES[i];   // a garden's tree never stands in a house (lots can share a corner)
    if (out.some((b) => t.cx > b.x0 - 0.15 && t.cx < b.x1 + 0.15 && t.cy > b.y0 - 0.15 && t.cy < b.y1 + 0.15)) GARDENTREES.splice(i, 1); }
  return out;
}
// Z136 (Michał 3.12: „Dzielnice są brzydkie i monotonne. Dzielnica domków wygląda jakby była ułożona z klocków przez 3-latka”, OWN):
// a plot of Ogrody holds a house of its own size and set-back — a gabled house, a „kostka” (the square two-storey house of the 70s
// under a hipped roof) or an L with a wing — often a garage with its drive, a fence along the street with a gate and a path to the door,
// a hedge between plots and a clump of trees behind the house. Fences, hedges, drives and paths are drawn only (they stop nobody); the
// houses, garages and trees stand. A long lot of the blocks' district holds two slabs with a lawn between them.
const GARDEN = { kostka: 0.25, L: 0.2, garage: 0.5, fence: 0.85, back: [0.9, 1.6], kerb: 0.9 }, CITYDECOR = [], GARDENTREES = [];   // kerb: off the pavement
function gardenPlot(l, along, a0, step, depth, near, hFix, col, roofCol, Q, k, two) {
  const t = Q(), type = t < GARDEN.kostka ? 'kostka' : t < GARDEN.kostka + GARDEN.L ? 'L' : 'dom', out = [], deco = (q) => CITYDECOR.push(q);
  const lo = Math.max(a0 + 0.3, (along ? l.x0 : l.y0) + GARDEN.kerb), hi = Math.min(a0 + step - 0.3, (along ? l.x1 : l.y1) - GARDEN.kerb), K = GARDEN.kerb;   // the plot's usable run
  const back = GARDEN.back[0] + Q() * (GARDEN.back[1] - GARDEN.back[0]), wl = Math.min(hi - lo, type === 'kostka' ? 1.6 + Q() * 0.4 : 1.6 + Q() * 1.0);
  const wd = Math.min(depth - back - K, type === 'kostka' ? wl : 1.4 + Q() * 0.8), garage = Q() < GARDEN.garage && hi - lo - wl >= 1.35 && depth - back - K >= 1.5;
  const u0 = lo + Q() * Math.max(0, hi - lo - wl - (garage ? 1.35 : 0)), e = along ? (near ? l.y0 : l.y1) : (near ? l.x0 : l.x1), s = near ? 1 : -1;
  const rect = (u1, u2, v1, v2) => { const p = e + s * v1, q = e + s * v2;   // u along the street, v in from the kerb
    return along ? { x0: u1, x1: u2, y0: Math.min(p, q), y1: Math.max(p, q) } : { x0: Math.min(p, q), x1: Math.max(p, q), y0: u1, y1: u2 }; };
  const ridge = (B) => (B.x1 - B.x0 >= B.y1 - B.y0 ? 'x' : 'y'), Hm = rect(u0, u0 + wl, back, back + wd);
  out.push({ ...Hm, kind: 'building', hFix: type === 'kostka' ? 2 : hFix, house: true, col, roofCol, ridge: ridge(Hm), roof: [], roofType: type === 'kostka' ? 'hip' : 'gable',
    chimney: 0.25 + Q() * 0.5 });
  let rear = back + wd;
  const wp0 = 1.0 + Q() * 0.5, wp = Math.min(wp0, depth - K - back - wd);
  if (type === 'L' && wp >= 0.6) { const ww = 0.9 + Q() * 0.35, wu = Q() < 0.5 ? u0 + wl - ww : u0, Wg = rect(wu, wu + ww, back + wd - 0.02, back + wd + wp);
    out.push({ ...Wg, kind: 'building', hFix: 1, house: true, col, roofCol, ridge: ridge(Wg), roofType: 'gable', wing: true }); rear += wp; }
  const door = u0 + wl / 2, gaps = [[door - 0.28, door + 0.28]];
  if (garage) { const g0 = u0 + wl + 0.3; out.push({ ...rect(g0, g0 + 1.05, back + 0.1, back + 1.5), kind: 'building', hFix: 1, facade: 'garage', col: '#cbc4b6',
    garage: true }); deco({ k: 'drive', ...rect(g0 + 0.05, g0 + 1.0, 0.62, back + 0.1) }); gaps.push([g0, g0 + 1.05]); }
  deco({ k: 'path', ...rect(door - 0.16, door + 0.16, 0.62, back) });
  let p = a0 + 0.08; for (const [g0, g1] of gaps.sort((a, b) => a[0] - b[0])) { if (g0 > p + 0.05) deco({ k: 'fence', ...rect(p, g0, GARDEN.fence, GARDEN.fence) }); p = g1; }
  if (a0 + step - 0.08 > p + 0.05) deco({ k: 'fence', ...rect(p, a0 + step - 0.08, GARDEN.fence, GARDEN.fence) });
  if (k > 0) deco({ k: 'hedge', ...rect(a0 - 0.13, a0 + 0.13, GARDEN.fence + 0.15, Math.min(depth - 1.0, rear + 1.5)) });
  const v0 = rear + 0.8, v1 = depth - (two ? 0.3 : 1.1);   // a clump of trees behind the house (two rows: up to the back gardens' shared edge)
  if (v1 > v0) { const uc = a0 + 0.8 + Q() * (step - 1.6), vc = v0 + Q() * (v1 - v0), m = 1 + Math.floor(Q() * 3);
    for (let j = 0; j < m; j++) { const tu = Math.min(hi - 0.2, Math.max(lo + 0.2, uc + (Q() - 0.5) * 1.4)), tv = Math.min(v1, Math.max(v0, vc + (Q() - 0.5) * 1.2)), T = rect(tu, tu, tv, tv);
      GARDENTREES.push({ x0: T.x0 - 0.1, x1: T.x0 + 0.1, y0: T.y0 - 0.1, y1: T.y0 + 0.1, kind: 'tree', r: 0.4 + Q() * 0.3, cx: T.x0, cy: T.y0 }); } }
  return out;
}
// Z117, slice 6 (PROJEKT-PLANSZY: „lakiernia i komisariat w mieście”, OWN): the town's respray bay is a drive-in notch cut into the
// street side of a Zakłady hall (its walls are the hall's own parts; police.js SPRAY takes it), and the police station is a town-centre
// building by a street with a POLICJA board; after an arrest in the town you are let out at its door (police.js release)
let CITYSPRAY = null, CITYPOLICE = null;
const PLACES = { bayW: 1.5, bayD: 1.6, near: [92.5, 106.5], centre: [190, 200] };
function cityPlaces(out, M) {
  const d2 = (F, [x, y]) => ((F.x0 + F.x1) / 2 - x) ** 2 + ((F.y0 + F.y1) / 2 - y) ** 2, runs = cityRuns(M);
  const faces = (F, side, tol = 1.0) => runs.some((R) => R.hz === (side === 'S' || side === 'N') && Math.abs(R.c - (side === 'S' ? F.y0 : side === 'N' ? F.y1 : side === 'W' ? F.x0 : F.x1))
    < R.w / 2 + tol && (R.hz ? F.x0 < R.b && F.x1 > R.a : F.y0 < R.b && F.y1 > R.a));   // (tol: the district's set-back from the kerb)
  const near = M.sprayNear || PLACES.near;   // (Z228: the map's own point)
  const hall = out.filter((F) => F.district === 'zaklady' && F.x1 - F.x0 >= 8 && F.y1 - F.y0 >= 6 && faces(F, 'S')).sort((a, b) => d2(a, near) - d2(b, near))[0];
  if (hall) { const i = out.indexOf(hall), bx0 = (hall.x0 + hall.x1) / 2 - PLACES.bayW / 2, bx1 = bx0 + PLACES.bayW, by1 = hall.y0 + PLACES.bayD;
    out.splice(i, 1, { ...hall, x1: bx0 }, { ...hall, x0: bx1 }, { ...hall, x0: bx0, x1: bx1, y0: by1, front: undefined });
    CITYSPRAY = { x0: bx0 + 0.05, x1: bx1 - 0.05, y0: hall.y0 - 0.1, y1: by1 - 0.05 }; }
  const [px, py] = M.police || [], pin = M.police && out.find((F) => F.kind === 'building' && F.district === 'srodmiescie' && px > F.x0 && px < F.x1 && py > F.y0 && py < F.y1);
  const st = pin || out.filter((F) => F.district === 'srodmiescie' && !F.front && ['S', 'N', 'W', 'E'].some((sd) => faces(F, sd, 2.1)))
    .sort((a, b) => d2(a, PLACES.centre) - d2(b, PLACES.centre))[0];   // (pin: Z190 slice 3, maps.js police)
  if (st) { const sd = ['S', 'N', 'W', 'E'].find((q) => faces(st, q, 2.1)), mx = (st.x0 + st.x1) / 2, my = (st.y0 + st.y1) / 2;
    st.front = { side: sd, name: 'POLICJA', aw: ['#2f4f8e', '#f0f2f6'] }; st.police = true; if (pin) st.facade = 'brick';   // (pin: in brick, as it stood)
    const door = sd === 'S' ? [Math.min(st.x1 - 0.5, st.x0 + 2.25), st.y0 - 0.45] : sd === 'N' ? [Math.min(st.x1 - 0.5, st.x0 + 2.25), st.y1 + 0.45]
      : sd === 'W' ? [st.x0 - 0.45, Math.min(st.y1 - 0.5, st.y0 + 2.25)] : [st.x1 + 0.45, Math.min(st.y1 - 0.5, st.y0 + 2.25)];
    CITYPOLICE = { F: st, side: sd, door: { x: door[0], y: door[1] }, mid: [mx, my] }; }
}
// Z117 slice 10 (PROJEKT-PLANSZY „Zakłady”: „Kilka scalonych kwartałów, hale, prosty odcinek wzdłuż ogrodzenia, bramy do placów. Miejsce
// na cementownię i zaplecze miejskich pojazdów”, OWN): each works yard (maps.js works) is its lot's hall cut into a yard — a concrete fence
// round it on the hall's old wall line (0.5 b in from the kerb, off the pavement's walking line 0.3 b in), a gateway in it on the straight
// street, halls along the yard's back. The cement works: its hall (CEMENTOWNIA) and three silos; the depot: a garage hall on the street with
// three roller doors (its units: gates.js cityBases) and a workshop. The fence is a wall for cars and people (FIXED, as the estate's pitch
// fence); the gateway is open. The first part keeps the old hall's place in the list, the rest come last (the other buildings as before).
const WORKS = { fence: 0.1, hall: [14, 7], silo: [1.0, 1.6, 2.3, 2.2, 5], depot: [14, 7], shop: [12, 6] };
let CITYWORKS = null;
function cityWorks(out, M) {
  const D = M.works; if (!D) return; CITYWORKS = { yards: [], fence: [] }; const [sr, se, sd, sn, sh] = WORKS.silo;
  for (const Y of D.yards) { const i = out.findIndex((F) => F.district === 'zaklady' && Y.at[0] > F.x0 && Y.at[0] < F.x1 && Y.at[1] > F.y0 && Y.at[1] < F.y1); if (i < 0) continue;
    const F = out[i], I = { x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1 }, base = { kind: 'building', district: 'zaklady', col: F.col, works: Y.kind };
    const parts = Y.kind === 'cement' ? [{ ...base, x0: I.x0, x1: I.x0 + WORKS.hall[0], y0: I.y1 - WORKS.hall[1], y1: I.y1, hFix: 3, facade: 'hall', sign: 'CEMENTOWNIA' },
      ...[0, 1, 2].map((k) => { const cx = I.x1 - se - k * sd, cy = I.y1 - sn; return { ...base, x0: cx - sr, x1: cx + sr, y0: cy - sr, y1: cy + sr, hFix: sh, silo: true, col: '#bdb7ab' }; })]
      : [{ ...base, x0: I.x1 - WORKS.depot[0], x1: I.x1, y0: I.y0, y1: I.y0 + WORKS.depot[1], hFix: 2, facade: 'hall', depot: true },
        { ...base, x0: I.x0, x1: I.x0 + WORKS.shop[0], y0: I.y1 - WORKS.shop[1], y1: I.y1, hFix: 2, facade: 'brickhall' }];
    out.splice(i, 1, parts[0]); out.push(...parts.slice(1));
    for (const [side, e, hz] of [['S', I.y0, true], ['N', I.y1, true], ['W', I.x0, false], ['E', I.x1, false]]) {   // the fence, side by side: where no part stands on it
      const on = (P) => (side === 'S' ? P.y0 <= e + 0.01 : side === 'N' ? P.y1 >= e - 0.01 : side === 'W' ? P.x0 <= e + 0.01 : P.x1 >= e - 0.01);
      const gaps = parts.filter(on).map((P) => (hz ? [P.x0, P.x1] : [P.y0, P.y1])).concat(side === 'S' ? [Y.gate] : []).sort((a, b) => a[0] - b[0]);
      let a = hz ? I.x0 : I.y0; const b = hz ? I.x1 : I.y1, q = side === 'S' || side === 'W' ? [e, e + WORKS.fence] : [e - WORKS.fence, e];
      const run = (u0, u1) => { if (u1 > u0 + 0.05) CITYWORKS.fence.push(hz ? { x0: u0, x1: u1, y0: q[0], y1: q[1] } : { x0: q[0], x1: q[1], y0: u0, y1: u1 }); };
      for (const [g0, g1] of gaps) { run(a, g0); a = Math.max(a, g1); } run(a, b); }
    CITYWORKS.yards.push({ kind: Y.kind, in: I, gate: Y.gate, parts }); }
  out.push(...CITYWORKS.fence.map((Q) => ({ ...Q, kind: 'fence', works: true })));
}
function splitBlock(F, Q) {   // a long lot of the blocks' district: two slabs with a lawn between (the first keeps its draws and its shop)
  const along = F.x1 - F.x0 >= F.y1 - F.y0, L = along ? F.x1 - F.x0 : F.y1 - F.y0; if (L < 11) return [F];
  const gap = 2.4, a = (L - gap) * (0.42 + Q() * 0.16), c0 = along ? F.x0 : F.y0, one = { ...F }, two = { ...F, front: undefined, hFix: [3, 4, 4, 5][Math.floor(Q() * 4)],
    col: CITYLOOK.block[Math.floor(Q() * CITYLOOK.block.length)] };
  if (along) { one.x1 = c0 + a; two.x0 = c0 + a + gap; } else { one.y1 = c0 + a; two.y0 = c0 + a + gap; }
  if (F.front && F.front.side === (along ? 'E' : 'N')) { two.front = F.front; one.front = undefined; }
  if (!two.front) delete two.front; if (!one.front) delete one.front; return [one, two];
}
function cityTrees(M, lots, R) {   // Z128 (OWN): trees in the parks (off the two paths), along the avenues' pavements, in the gardens of Ogrody
  const out = [], tree = (x, y, r) => out.push({ x0: x - 0.1, y0: y - 0.1, x1: x + 0.1, y1: y + 0.1, kind: 'tree', r, cx: x, cy: y });
  const ave = cityRuns(M).filter((Q) => Q.o.cls === 'ave' || Q.o.trees);   // Z190 slice 3: a street's row of trees (maps.js gridBreak)
  for (const l of lots.pre || lots) { const g = l.park ? medWide(l, M) : l, mx = (g.x0 + g.x1) / 2, my = (g.y0 + g.y1) / 2;   // (Z190: the lots as before the sea cut
    // them — the same draws; Z226: a park by an avenue as wide as before its median, median.js medClear takes what stands on it)
    if (l.park) for (let k = 0, n = 0; k < 80 && n < 14; k++) { const x = g.x0 + 1 + R() * (g.x1 - g.x0 - 2), y = g.y0 + 1 + R() * (g.y1 - g.y0 - 2);
      if (Math.abs(x - mx) < 0.7 || Math.abs(y - my) < 0.7 || out.some((t) => Math.hypot(t.cx - x, t.cy - y) < 1.3)) continue; tree(x, y, 0.4 + R() * 0.3); n++; }
    for (const Q of ave) for (const e of Q.hz ? [l.y0, l.y1] : [l.x0, l.x1]) { if (Math.abs(Math.abs(e - Q.c) - Q.w / 2) > 0.05) continue;   // a lot edge at the avenue's kerb
      if (M.shapes && (Q.hz ? l.x1 <= Q.a || l.x0 >= Q.b : l.y1 <= Q.a || l.y0 >= Q.b)) continue;   // (Z228 Z2: along that street, not another on its line)
      const a0 = Q.hz ? l.x0 : l.y0, a1 = Q.hz ? l.x1 : l.y1, s = e > Q.c ? 1 : -1; for (let t = a0 + 1.2; t < a1 - 1; t += 4.5) tree(Q.hz ? t : e + s * 0.32, Q.hz ? e + s * 0.32 : t, 0.34); }
    if (l.kind === 'ogrody' && !l.park && R() < 0.7) { R(); R(); R(); } }   // Z136: the lot's one tree gave way to the gardens' clumps (its draws stay)
  if (M.coast) coastClear(out);   // (Z190: none in the sea)
  if (M.median) medClear(out, M);   // Z226: none on the avenues' wider carriageways
  if (M.median && typeof medianTrees === 'function') out.push(...medianTrees(M));   // Z226: palms and trees down the avenues' medians, their hedges (median.js)
  for (const S of M.shapes || []) for (const [x, y, r] of S.trees || []) tree(x, y, r);   // Z229: an islet's few trees (map_zatoka.js Mewia)
  const all = out.concat(GARDENTREES); if (M.curves && typeof bendClear === 'function') bendClear(all, M); if (M.town0) villageClear(all, M);   // Z225; Z268 (wies.js)
  if ((M.diag || M.diags) && typeof diagClear === 'function') diagClear(all);   // Z225: none on the diagonal avenue (diag.js)
  return all;
}
function cityRails(M) {   // railings along both sides of every bridge, where it crosses water
  const runs = cityRuns(M), r = M.road / 2, out = [], wet = mapWet(M);   // (Z228: the shapes' raster or the rectangles)
  for (const R of runs) { if (!R.o.bridge) continue; let s = null;
    for (let t = R.a; t <= R.b + 0.25; t += 0.25) { const [x, y] = R.hz ? [t, R.c] : [R.c, t], w = t <= R.b && wet(x, y);
      if (w && s == null) s = t; if (!w && s != null) { for (const side of [-1, 1]) { const e = R.c + side * R.w / 2;
        out.push(R.hz ? { x0: s - 0.05, x1: t + 0.05, y0: side < 0 ? e - 0.08 : e, y1: side < 0 ? e : e + 0.08, kind: 'rail', city: true, draw: R.o.bridge === 'draw' }
          : { x0: side < 0 ? e - 0.08 : e, x1: side < 0 ? e : e + 0.08, y0: s - 0.05, y1: t + 0.05, kind: 'rail', city: true, draw: R.o.bridge === 'draw' }); } s = null; } } }
  return out;
}
function cityDecks(M) {   // the bridge decks (dry ground over water), as rectangles
  return cityRuns(M).filter((R) => R.o.bridge).map((R) => { const r = R.w / 2; return R.hz ? { x0: R.a - r, x1: R.b + r, y0: R.c - r, y1: R.c + r, hz: true, kind: R.o.bridge }
    : { x0: R.c - r, x1: R.c + r, y0: R.a - r, y1: R.b + r, hz: false, kind: R.o.bridge }; });
}
function newCityWorld(seed = 7) {   // v64: the town for the player alone — your car at the start (MAPA-MIASTO.md stage 2–3; traffic and people: v65)
  const R = rng(seed), P = CITY.places.start;
  const mk = (id, x, y, h) => ({ id, t: VT[id], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0 });
  const W = { veh: [mk('A', P.x + 0.75, P.y, P.heading)], peds: [], bodies: [], popups: [], skids: [], sparks: [], smears: [], gibs: [], washLog: [], tripLog: [],
    tripStats: { spawned: 0, removed: 0, finished: 0, detours: 0, uturns: 0 }, nextUid: 1, events: [], respawn: [], sfx: [], flashes: [], blasts: [], scorch: [],
    smoke: [], shake: 0, dead: 0, drive: 0, foot: null, hp: 100, cam: { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }, cycle: 0, score: 0, kills: 0, lastKill: -999,
    chain: 0, R, pR: rng(seed * 7 + 101), cR: rng(seed * 13 + 202), xR: rng(seed * 17 + 303), city: CITY.id, seed,
    crates: [], props: [], dogs: [], stops: townStops(), splats: [], tips: [], cracks: [], patches: [], ruts: [], shards: [], locks: {}, floaters: [], shots: [],
    inv: { pistol: 0, mg: 0, rocket: 0, flame: 0 }, weapon: null };
  cityCrates(W);   // Z117: weapons (police_city.js)
  if (CITY.ferry) placeFerry(W);
  if (CITY.draw) drawInit(W);   // v66
  const J = cityJetty(); if (J) { W.jetties = [J]; W.landings = []; W.veh.push({ ...mk('BOAT', J.x, J.y, 0), t: VT.BOAT }); }   // Z117 slice 7 (water_city.js)
  const T = cityTank(); if (T) W.veh.push({ ...mk('TANK', T.x, T.y, T.h), turret: 0 });   // Z122: the monument in the park (tank.js)
  if (PORTON) cityPortWorld(W, mk);   // Z117 port: the Stocznia jetty's boat, the mouths' buoys (water_city.js)
  if (typeof copBoatWorld === 'function') copBoatWorld(W, mk);   // Z215: the police boat at its mooring (police_boat.js)
  if (CITYCOAST) coastWorld(W, mk);   // Z188/Z195: the marina's boats, the beach's umbrellas (beach.js)
  if (MAPCAP.bay && typeof bayWorld === 'function') bayWorld(W, mk);   // Z3 (zatoka): the marina's boats, the beach's umbrellas (bay.js)
  if (CITY.works) cityBases(W);   // Z117 slice 10: the police station's door, the depot's doors (gates.js)
  if (MAPCAP.base) baseWorld(W, mk);   // Z193: the base's soldiers, its tank and its trucks' door (base_army.js)
  if (SVC2.on) { W.calls = []; W.nextCall = 1; W.jets = []; }   // Z244: the town's calls from the first step, the fire engines' jets (services_town.js)
  if (CITYSQ) squaresWorld(W);   // Z117 slice 11: the footballers and their ball in the Osiedle's courtyard (squares.js)
  if (CITYFORE) W.squares = true;   // Z117 slice 12: people stand about on Śródmieście's squares too (squares.js stepSquares)
  if (CITYCT) courtsWorld(W);   // Z190/Z197: who sits on the seats, the promenade's people and couples (courts.js, deptak.js)
  if (CITYPROPS) cityProps(W);   // Z246: the board's bins, melon stalls, carts and hydrants by its data (street_props.js)
  if (PROPS2.on) deco2World(W);   // Z306: the household things, benches, bales asleep at home, clear of the street props (props2.js)
  if (typeof LUDZ === 'object' && LUDZ.on) ludKoce();   // M7 (zlud, D644): the parks' blankets, once, before the first step (ludzie.js; a guest's world too)
  if (MAPCAP.farm) farmWorld(W, mk);   // Z233 „wieś” (D176): the tractors, parked and at work (wies.js)
  if (KIT) kitWorld(W);   // Z379 (zport, D513): the estate's kit by the board's data (kit_town.js)
  if (MAPCAP.taxi) taxiWorld(W);   // Z238 taxi (D194): the taxis at the board's ranks (taxi.js; none with TAXI off)
  if (typeof latkaWorld === 'function') latkaWorld(W);   // Z368 (zedyt, D721): the editor's patch — street things, parked cars — only while one is loaded (latka_apply.js)
  if (typeof cityPrewarm === 'function') cityPrewarm();   // Z231 (D156): the water's tables now, not at the first swimmer (water_city.js PREWARM)
  W.ai2 = true; const A = adoptPlayer(W); if (COURIER.on && MAPCAP.courier) startCourier(A);   // Z379 (zkurier, D1150): the courier's test hook, as the estate's
  return A;   // MP1 S1; AI-F3b (D101): in the town a blast breaks into every queue and crowd (modes.js)
}
// v65: the town's road net for traffic on rails — street lines (VROADS/HROADS of the estate), junction nodes (i, j) where a street
// along x meets one along y, dead ends (a street's free end: a slip at the water; id 'd' + n), and for each node the way out each side
function cityNet(M) {
  const runs = cityRuns(M).map((R) => ({ ...R })), e = 0.01;
  const xs = [...new Set(runs.filter((R) => !R.hz).map((R) => R.c))].sort((a, b) => a - b), ys = [...new Set(runs.filter((R) => R.hz).map((R) => R.c))].sort((a, b) => a - b);
  const along = (hz, c, t0, t1) => runs.some((R) => R.hz === hz && Math.abs(R.c - c) < e && R.a <= Math.min(t0, t1) + e && R.b >= Math.max(t0, t1) - e);
  const way = (hz, c, t0, t1, d) => runs.some((R) => R.hz === hz && Math.abs(R.c - c) < e && R.a <= Math.min(t0, t1) + e && R.b >= Math.max(t0, t1) - e
    && (R.o.cls !== 'one' || R.o.dir === d));   // Z127: a one-way street only its way
  const exitsAt = (x, y) => ({ E: way(true, y, x, x + 0.5, 'E'), W: way(true, y, x - 0.5, x, 'W'), N: way(false, x, y, y + 0.5, 'N'), S: way(false, x, y - 0.5, y, 'S') });
  const nodes = new Map(), lines = new Map(), key = (i, j) => i + ',' + j, add = (ln, n) => { if (!lines.has(ln)) lines.set(ln, []); lines.get(ln).push(n); };
  const ups = cityFly(M), over = (x, y) => ups.some((S) => (S.hz ? Math.abs(S.c - y) < e && x > S.f0 && x < S.f1 : Math.abs(S.c - x) < e && y > S.f0 && y < S.f1));   // v116: a
  // street under a flyover (or the flyover over it) — no junction, no lights: each level drives straight on
  xs.forEach((x, i) => ys.forEach((y, j) => { if (!(along(true, y, x, x) && along(false, x, y, y)) || over(x, y)) return; const ex = exitsAt(x, y), n = Object.values(ex).filter(Boolean).length;
    const wi = wiesOnly(runs, x, y), N = { x, y, i, j, ex, n, nolight: n < 3 || wi, ...(wi ? { wies: true } : {}) }; nodes.set(key(i, j), N); add('h' + y, N); add('v' + x, N); }));
  const bends = M.curves ? cityBends(M) : []; for (const B of bends) for (const N of nodes.values()) if (Math.abs(N.x - B.x) < e && Math.abs(N.y - B.y) < e && N.n === 2) N.bend = B;   // Z225
  let k = 0;
  for (const R of runs) for (const t of [R.a, R.b]) { const [x, y] = R.hz ? [t, R.c] : [R.c, t];
    if ((R.hz ? along(false, x, y, y) && xs.some((q) => Math.abs(q - x) < e) : along(true, y, x, x) && ys.some((q) => Math.abs(q - y) < e)) && !over(x, y)) continue;   // a junction
    if (R.hz ? along(true, y, t === R.a ? x - 0.5 : x, t === R.a ? x : x + 0.5) : along(false, x, t === R.a ? y - 0.5 : y, t === R.a ? y : y + 0.5)) continue;   // the street goes on
    const back = R.hz ? (t === R.a ? 'E' : 'W') : (t === R.a ? 'N' : 'S'), N = { x, y, i: 'd' + k, j: 'd' + k, dead: true, back, ex: { [back]: true }, n: 1 }; k++;
    nodes.set(key(N.i, N.j), N); add(R.hz ? 'h' + y : 'v' + x, N); }
  for (const L of lines.values()) L.sort((a, b) => a.x - b.x || a.y - b.y);
  const next = (N, d) => { const hz = d === 'E' || d === 'W', L = lines.get(hz ? 'h' + N.y : 'v' + N.x) || [], s = d === 'E' || d === 'N' ? 1 : -1, at = hz ? N.x : N.y;
    let best = null; for (const Q of L) { const q = hz ? Q.x : Q.y; if ((q - at) * s > e && (!best || Math.abs(q - at) < Math.abs((hz ? best.x : best.y) - at))) best = Q; } return best; };
  return { xs, ys, nodes, lines, key, next, junctions: [...nodes.values()].filter((N) => !N.dead), bends: bends.filter((B) => [...nodes.values()].some((N) => N.bend === B)) };
}
// Z225 (OWN; maps.js curves, curves.js): a corner with no other street there as an arc of radius r at the streets' middle line round the centre
// (cx, cy) — sx, sy: the sides its two arms run off to; w the wider arm's width; ri, ro its kerbs' radii; k a key of its own
function cityBends(M) {
  const runs = cityRuns(M), e = 0.01, on = (hz, c, t0, t1) => runs.find((R) => R.hz === hz && Math.abs(R.c - c) < e && R.a <= Math.min(t0, t1) + e && R.b >= Math.max(t0, t1) - e);
  return (M.curves || []).map(([x, y, r]) => { const sx = on(true, y, x, x + 0.5) ? 1 : -1, sy = on(false, x, y, y + 0.5) ? 1 : -1;
    const H = on(true, y, x, x + sx * 0.5), V = on(false, x, y, y + sy * 0.5); if (!H || !V) return null; const w = Math.max(H.w, V.w);
    return { x, y, r, sx, sy, cx: x + sx * r, cy: y + sy * r, w, ri: r - w / 2, ro: r + w / 2, cls: H.o.cls || 'two', k: 'b' + x + ',' + y }; }).filter(Boolean);
}
const CITYNET = MAPCAP.city ? cityNet(CITY) : null;
const CITYCULS = MAPCAP.city ? cityCuls(CITY) : [];   // Z228 Z2: the dead-end lanes' turning circles (view_median.js)
// Z482 (D1480, zskok, chaos on the town boards: 12 „jumps” on zatoka, a police car 1.00 b sideways in one step): a rejoin in the town ended on
// the estate's fixed offset (0.75 b; a median avenue's inner lane) while the car kept its old lane index — the rails then snapped it to that
// lane's line (a one-way's centre 0.75 b off, an avenue's outer lane 1.00 b off) and LANEPICK measured a move from a line it was not on.
// LANEFIT: in the town it rejoins the street's own lane nearest to it and takes that lane (its half-done lane change dropped). A U-turn's half
// circle ran 0.75 b round the road's axis on every street (D1483): on an avenue (lanes 2.35 b off it) the wedding's car went 1.6 b in a step onto the
// circle and 1.6 b off it at the end (miasto); now its radius is the lane's own distance from the axis (0.75 b on the estate: as before). Off: as v270
const LANEFIT = { on: CITYSW('lanefit', typeof FURKI_LANEFIT !== 'undefined' ? FURKI_LANEFIT : true) };   // (here: cityLaneOff, curves.js and traffic.js read it)
function cityLaneOff(d, x, y, lane = 0) {   // Z127: the centre of a car's lane on the street it drives along at (x, y), by the street's class
  if (DGDIR[d]) return diagLaneOff(d, lane);   // Z225: on the diagonal avenue (diag_traffic.js)
  const hz = d === 'E' || d === 'W', at = hz ? x : y, c = hz ? y : x, RS = cityRunsHz(); let R = cityRunAt(hz, at, c);
  if (LANEFIT.on && (!R || Math.abs(R.c - c) > R.w / 2 + 0.5)) {   // Z482 (D1482): no street of this way here — past a street's end the one
    // nearest (along and across), not one 56 b off (a ring road's car 1.3 b past its end got aleja Palmowa's outer lane: 1.26 b sideways, zatoka)
    const gap = (Q) => Math.abs(Q.c - c) + Math.max(0, Q.a - at, at - Q.b); for (const Q of RS[hz ? 1 : 0]) if (!R || gap(Q) < gap(R)) R = Q;
    const k2 = R && laneGapK(RS[hz ? 1 : 0], R, at, lane); if (k2 != null) return hz ? [0, d === 'W' ? k2 : -k2] : [d === 'N' ? k2 : -k2, 0]; }
  const L = roadCls(R && R.o).lanes, k = L[Math.min(lane || 0, L.length - 1)];   // right-hand traffic: N → +x, S → −x, E → −y, W → +y
  return hz ? [0, d === 'W' ? k : -k] : [d === 'N' ? k : -k, 0];
}
// v272fd (D1564, chaos zatoka seed 11, step 12388: a bus 0.75 b sideways in one step at 183, 216 — the market's one-way, lane on its line, ends
// at 180, the two-way, lane 0.75 b off, starts at 186, and no piece between: the nearest of the two switched at the gap's middle): between two
// pieces of one line the lane goes over little by little between them (180–186: over 181.5–184.5, 0.04 b a step at a car's speed)
function laneGapK(RS, R, at, lane) {   // → the lane's distance between R and the piece of its line on the other side of `at`, or null (none there)
  const lk = (Q) => { const L = roadCls(Q.o).lanes; return L[Math.min(lane || 0, L.length - 1)]; }, west = at > R.b + 1;   // (R before `at` along)
  let Q2 = null; for (const Q of RS) if (Q !== R && Math.abs(Q.c - R.c) < 0.01 && (west ? Q.a - 1 > at : Q.b + 1 < at)
    && (!Q2 || (west ? Q.a < Q2.a : Q.b > Q2.b))) Q2 = Q;
  if (!Q2) return null; const e0 = (west ? R.b : Q2.b) + LANEGAP.hold, e1 = (west ? Q2.a : R.a) - LANEGAP.hold, k0 = lk(west ? R : Q2), k1 = lk(west ? Q2 : R);
  if (e1 - e0 < LANEGAP.min || e1 - e0 > LANEGAP.max) return null; return k0 + (k1 - k0) * clamp((at - e0) / (e1 - e0), 0, 1); }
// v273c (D1641, zatoka: a left turn from the ring road onto szosa do Wsi Kościelnej (74, 302) and onto szosa nad zatoką (210, 302) — the arc
// ends 0.45 b past the junction, where most w Ogrodach / aleja Nadmorska (8 b wide, lane 2.35 b) still counts (its end + 1 b) and was the
// first of the two pieces of that line: the rails read 2.35 b, not the road's 0.65 b, and threw the car 1.7 b sideways off its arc's end, then
// 1.7 b back at 303): LANEEND — of two pieces of one line within their ends' 1 b, the one the point is on (or the nearer past its end) gives the
// lane; the arc's end is then on the exit lane's centre. LANEFIT=0: as v270 (the first piece in the list)
const LANEEND = { eq: 1e-6 };
const lnPast = (Q, at) => Math.max(0, Q.a - at, at - Q.b);   // (how far past the piece's ends the point is, along)
const cityRunsHz = () => CITYRUNSHZ || (CITYRUNSHZ = [CITYRUNS.filter((Q) => Q.hz === false), CITYRUNS.filter((Q) => Q.hz === true)]);   // (zwyd: the runs of each way, in their order)
// v276f (D2140, OWN): the runs of each way by a 4 b bucket of `at` (each run in every bucket its ends' 1 b reach) — cityRunAt reads only its bucket, in
// the runs' order: every run it skips fails `at` within its ends' 1 b anyway (floor keeps the order), so the same street to the bit as the pass over all
const CRB = { k: 4, B: null };
function cityRunBucket(hz, at) { const B = CRB.B || (CRB.B = cityRunsHz().map((L) => { let lo = Infinity; for (const Q of L) lo = Math.min(lo, Q.a - 1);
    const m = new Map(); for (const Q of L) { const a = Math.floor((Q.a - 1 - lo) / CRB.k), b = Math.floor((Q.b + 1 - lo) / CRB.k);
      for (let i = a; i <= b; i++) (m.get(i) || m.set(i, []).get(i)).push(Q); } return { lo, m }; })), E = B[hz ? 1 : 0];
  return E.m.get(Math.floor((at - E.lo) / CRB.k)) || []; }
function cityRunAt(hz, at, c) {   // the street of this way a car at `at` along, `c` across drives on: the nearest across within its ends' 1 b (cityLaneOff, median.js medMin)
  let R = null; for (const Q of cityRunBucket(hz, at)) if (at >= Q.a - 1 && at <= Q.b + 1 && (!R || (LANEFIT.on && Math.abs(Math.abs(Q.c - c) - Math.abs(R.c - c)) <= LANEEND.eq
    ? lnPast(Q, at) < lnPast(R, at) : Math.abs(Q.c - c) < Math.abs(R.c - c)))) R = Q;   // (LANEEND, D1641: of one line, the piece it is on)
  return R; }
const LANEGAP = { hold: 1.5, min: 0.5, max: 12 };   // (each piece's lane holds 1.5 b past its end; a gap of 0.5–12 b between them, else the nearest as D1482)
const CITYRUNS = MAPCAP.city ? cityRuns(CITY) : [];   // the streets as runs, once (traffic spots, the dashes in view_city.js)
let CITYRUNSHZ = null;   // zwyd: CITYRUNS split by its way (hz false, true), each in CITYRUNS's order — cityLaneOff (the runs never change after the build)
// Z190 slice 3 (maps.js gridBreak): the town's random draws as before the grid broke — traffic is born by a draw among the streets as they were
// (on the piece of the drawn street at the drawn spot now, a jog's moved stretch too; none: no car that try) and a trip's goal by a draw among
// the junctions as they were (the junction there now, or the nearest one). More pieces and junctions in the draws thinned the traffic round you
// and moved every car of the town; so the draws keep their count and order, and the town away from the changes drives as before
const CITY0 = MAPCAP.city && CITY.grid ? { ...CITY, h: CITY.grid.h, v: CITY.grid.v } : null, CITYRUNS0 = CITY0 ? cityRuns(CITY0) : null, CITYNET0 = CITY0 ? cityNet(CITY0) : null;
const CITYJ0 = CITY0 ? CITYNET0.junctions.map((B) => CITYNET.junctions.reduce((a, b) => (Math.hypot(b.x - B.x, b.y - B.y) < Math.hypot(a.x - B.x, a.y - B.y) ? b : a))) : null;
// the lights' phases by the lines as they were (traffic.js lightPhase offsets each junction by its lines' numbers; a new line renumbered the rest)
const CITYL0 = CITY0 ? [CITYNET.xs, CITYNET.ys].map((L, k) => L.map((c, i) => { const q = (k ? CITYNET0.ys : CITYNET0.xs).indexOf(c); return q >= 0 ? q : 1000 + i; })) : null;
// Z6 (ai_t2 on zatoka, seed 23: a retiree born 3.7 b off a junction of aleja Nadmorska, past its stop line, drove through the amber): new cars
// keep the stop line's distance + 0.9 b (the old 3 b = the narrow street's 2.1 + 0.9). SPAWNLINE=0 (build_core.sh, ?spawnline=0): 3 b as v220
const SPAWNLINE = CITYSW('spawnline', typeof FURKI_SPAWNLINE !== 'undefined' ? FURKI_SPAWNLINE : true);
function cityJunctionAhead(x, y, d) {   // the next node along the street the car drives, ahead of it (traffic.js junctionAhead)
  if (DGDIR[d]) return diagAhead(x, y, d); const J = cityJunctionAhead0(x, y, d); if (J && DGON) { const N = CITYNET.nodes.get(CITYNET.key(J.i, J.j));
    if (N && N.dg) J.dg = N.dg; if (N && N.dgs) J.dgs = N.dgs; }   // (Z5: a junction with several diagonals at it — each one's record)
  return J; }   // (Z225: the diagonal avenue's — diag_traffic.js; a junction on it carries its distances)
// z231 (v251, the town's step with 4 players): the street's line nearest by halving the sorted lines (cityNet's xs / ys: sorted, no repeats), not a
// pass over all of them — the same line as the old reduce (its first nearest: on a tie the lower one), a coordinate not a number as before (the first)
function nearSorted(A, v) { if (!Number.isFinite(v)) return A.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  let lo = 0, hi = A.length; while (lo < hi) { const m = (lo + hi) >> 1; if (A[m] < v) lo = m + 1; else hi = m; }
  return lo === 0 ? A[0] : lo === A.length ? A[lo - 1] : Math.abs(A[lo] - v) < Math.abs(A[lo - 1] - v) ? A[lo] : A[lo - 1]; }
function cityJunctionAhead0(x, y, d) {
  const hz = d === 'E' || d === 'W', s = d === 'E' || d === 'N' ? 1 : -1, c = hz ? nearSorted(CITYNET.ys, y) : nearSorted(CITYNET.xs, x), at = hz ? x : y;
  const L = CITYNET.lines.get((hz ? 'h' : 'v') + c) || [];
  let best = null; for (const N of L) { const q = hz ? N.x : N.y; if ((q - at) * s > -0.01 && (!best || Math.abs(q - at) < Math.abs((hz ? best.x : best.y) - at))) best = N; }
  if (!best) return null; return best.dead ? { x: best.x, y: best.y, i: best.i, j: best.j, dead: true, back: best.back }
    : best.bend ? { x: best.x, y: best.y, i: best.i, j: best.j, nolight: true, bend: best.bend } : { x: best.x, y: best.y, i: best.i, j: best.j, nolight: best.nolight };   // (Z225)
}
function cityNbrs(i, j) {   // [i2, j2, dir, length]: the streets out of junction (i, j), not into a dead end (trips.js nbrs)
  const N = CITYNET.nodes.get(CITYNET.key(i, j)); if (!N || N.dead) return [];
  const out = []; for (const d of ['E', 'W', 'N', 'S']) { if (!N.ex[d]) continue; const Q = CITYNET.next(N, d); if (!Q || Q.dead) continue; out.push([Q.i, Q.j, d, Math.hypot(Q.x - N.x, Q.y - N.y)]); }
  return out;
}
const cityExitOK = (J, nd) => { if (J.dead) return nd === J.back; const N = CITYNET.nodes.get(CITYNET.key(J.i, J.j)); return !!(N && N.ex[nd]); };
const cityIntoStub = (J, nd) => { if (J.dead) return false; const N = CITYNET.nodes.get(CITYNET.key(J.i, J.j)), Q = N && N.ex[nd] && CITYNET.next(N, nd); return !!(Q && Q.dead); };
const DIRN = { E: 0, W: 1, N: 2, S: 3 };   // AI-F0 (MANIFEST-AI §4.10, D70): the town's drivers like streets as the estate's (trips.js), from h32
const cityTaste = (W, V) => { const s = W.seed | 0, u = V.uid || 0, L = typeof CITYL0 !== 'undefined' && CITYL0;   // (L: Z190 slice 3 — the lines as numbered before)
  return (a, b, dir) => 1 + TRIPS.noise * (u01(h32(s, u, RND.TASTE, L && typeof a === 'number' ? L[0][a] : a, L && typeof b === 'number' ? L[1][b] : b, DIRN[dir] ?? 4)) - 0.5); };
function cityTrip(W, V, i, j, inDir) {   // v65: a junction of the town at least TRIPS.minLen away (as the crow flies), routed over the net
  const A = CITYNET.nodes.get(CITYNET.key(i, j)); if (!A) { V.ai.trip = null; return false; }
  if (!V.ai.taste) V.ai.taste = cityTaste(W, V);   // AI-F0 (D70): each driver's own liking of each street — no W.R drawn
  for (let k = 0; k < 20; k++) { const J = CITYJ0 || townJ(W), B = J[Math.floor(W.R() * J.length)];   // (CITYJ0: Z190 slice 3; Z268 townJ: wies.js)
    if (Math.hypot(B.x - A.x, B.y - A.y) < TRIPS.minLen) continue;
    if (k < 16 && W.players.length && NEAR.of(W, B.x, B.y).d > CITYTRAF.ring - 4) continue;   // v103: a goal where traffic lives — on 256 × 256 it vanished on the way
    if (W.tryb && closedAt(W, B.x, B.y, 0.5)) continue;   // M6 (ztryb): no goal in a mode's shut block — the closure's cost made its route search the whole town (30–50 ms)
    const path = planRoute(i, j, inDir, B.i, B.j, V.ai.taste); if (!path || !path.length) continue;
    V.ai.trip = { to: [B.i, B.j], path, t0: W.cycle, from: [i, j], via: [] }; return true; }
  V.ai.trip = null; return false;
}
const CITYTRAF = { ring: LIFE.P.auta.ring[1], spawnMax: LIFE.P.auta.born[1], count: LIFE.P.auta.budget.count, bot: 8, cap: LIFE.P.auta.budget.cap, lost: 300 };   // v65 (OWN): life.js 'auta'
// (D368): in the town the traffic lives round you — born out of sight within 26 b, gone past 30 b. Z148 (v162, D109, OWN): count is per player's ring
// (a bot's: bot), cap for the whole town; a car that gave up rejoining its lane goes out of sight after `lost` steps even within 12 b of somebody (2245 steps)
function cityTrafficNeed(W, live, skip) {   // Z148: { P, gap } — the player whose own ring lacks the most cars, or null (none lacks, or the town is at its cap)
  if (live >= CITYTRAF.cap) return null; let best = null, gap = 0;   // (zfix241, D354: skip — a player whose window bore no car, spawn_pass.js)
  for (const P of lifeEyes(W)) { if (P === skip) continue; const q = posOf(W, P), want = Math.round((P.bot ? CITYTRAF.bot : CITYTRAF.count) * lifeK('cars', q, W)); let own = 0;   // (Z268;
    // Z356, D552: the free camera's eye last — oko.js)
    for (const V of W.veh) if (V.ai && V.state !== 'wreck' && !notTraf(V) && Math.hypot(V.st.x - q.x, V.st.y - q.y) <= CITYTRAF.ring) own++;
    if (want - own > gap) { gap = want - own; best = P; } }   // (a tie: the first player — no draw, a lone player's trace as before)
  return best && { P: best, gap }; }
// Z255 (FLOORFILL, D167, OWN, 17.12, found with Z253: city_traffic seed 11 — 9 cars round you for 8 steps): the town promises a floor of 11 cars
// round a parked player (CITYSPAWN, v182: „wokół zaparkowanego gracza nie robi się pusto”), but the spawner gives one try a 9-step window
// whatever the deficit, and at or above the floor a window's 30 draws among the whole town mostly find no spot — the ring idled at 11–12 and
// three trips ending within 7 steps took it to 9 for 8 steps (20–30 steps below 11). FLOORFILL: round a player standing still (moved < 0.02 b
// in the step — a parked car, on foot not walking) whose ring has once held the floor, while it holds fewer than the floor (a bot: its own count
// if lower) the steps between the windows try a car too — spawnTraffic's own spot and checks (out of everybody's sight, 11–26 b off, never on a
// junction, a curve, the drawbridge). Not the first fill of a ring (as before), not a driving player (SPAWNAHEAD's), not after a jump
// before the floor is reached again by JUMPFILL or the windows. ?floorfill=0, FURKI_FLOORFILL = false (build_core.sh FLOORFILL=0): as before
const FLOORFILL = { on: MAPCAP.townTraffic && CITYSW('floorfill', typeof FURKI_FLOORFILL !== 'undefined' ? FURKI_FLOORFILL : true) };
function cityFloorNeed(W, live) {   // FLOORFILL: the still player whose ring has held the floor and is now furthest below it, or null
  let best = null, gap = 0;
  for (const P of W.players) { const q = posOf(W, P), at = P.ffAt, moved = at ? Math.hypot(q.x - at[0], q.y - at[1]) : 1e9; P.ffAt = [q.x, q.y];
    if (moved > 2) P.ffUp = false;   // (a jump — released at the station, a respawn, a test's setup: a new ring fills as a first one)
    const want = Math.round((P.bot ? Math.min(CITYTRAF.bot, CITYSPAWN.floor) : CITYSPAWN.floor) * lifeK('cars', q, W)); let own = 0;   // (Z268: wies.js)
    for (const V of W.veh) if (V.ai && V.state !== 'wreck' && !notTraf(V) && Math.hypot(V.st.x - q.x, V.st.y - q.y) <= CITYTRAF.ring) own++;
    if (own >= want) { P.ffUp = true; continue; } if (!P.ffUp || moved >= 0.02) continue;
    if (want - own > gap) { gap = want - own; best = P; } }
  return best && live < CITYTRAF.cap ? { P: best, gap } : null; }
// Z169 fixes (OWN): CITYSPAWN — the spot was 30 draws among all the town's streets, kept only 9–26 b from you and out of sight: in a
// 256 b town most rounds found none, so the traffic round you thinned by the luck of the draw (city_traffic: 7–9 cars on 6 of 16 seeds;
// any change of the trace moved it). Now, when those draws find nothing and fewer than 11 cars are round you, 30 more among the streets'
// stretches within 26 b of you — a floor, not a fuller town (filled to its 18, the empty town of city_race and the autopilot's route of
// city_route were full of cars again).
const CITYSPAWN = { on: true, floor: 11 };
function citySpawnSpot(W, near, P) {   // a lane on a street (not a slip, not over water) out of sight, 11–26 b from you: [x, y, d] or null
  const all = townRuns(W).filter((R) => !R.o.slip && R.b - R.a > 4), A = fwdBand(P), fw = A && fwdSpot(W, near, A, all);   // Z230 S1: P moving —
  if (fw) return fw;   // ahead of him first (spawn_ahead.js SPAWNAHEAD)
  const lane = A ? fwdLane(near, A) : null, got = spawnDraws(W, near, all, null, 30, lane); if (got || !CITYSPAWN.on) return got;
  const own = W.veh.filter((V) => V.ai && V.state !== 'wreck' && !notTraf(V) && Math.hypot(V.st.x - near.x, V.st.y - near.y) <= CITYTRAF.ring).length;
  if (own >= CITYSPAWN.floor && !A) return null;   // (SPAWNAHEAD: a moving owner's ring is tried all round whatever it holds)
  const span = (R) => { const u = R.hz ? near.x : near.y, c = R.hz ? near.y : near.x, e = Math.sqrt(Math.max(0, CITYTRAF.spawnMax ** 2 - (R.c - c) ** 2));
    return [Math.max(R.a + 2, u - e), Math.min(R.b - 2, u + e)]; };   // the part of a run within 26 b of you
  const runs = all.filter((R) => { const [t0, t1] = span(R); return t1 > t0; }); return runs.length ? spawnDraws(W, near, runs, span, 30, lane) : null; }
function spawnDraws(W, near, runs, span, n = 30, ok = null) {   // n draws among runs (span: only that part of each run; ok: a spot's own test)
  const g0 = !span && CITYRUNS0; if (g0) runs = CITYRUNS0.filter((R) => !R.o.slip && R.b - R.a > 4);   // Z190 slice 3: the streets before the grid broke
  for (let tries = 0; tries < n; tries++) { const R0 = runs[Math.floor(W.R() * runs.length)], r = W.R(), one = R0.o.cls === 'one';
    const s = one ? (R0.o.dir === 'E' || R0.o.dir === 'N' ? 1 : -1) : r < 0.5 ? 1 : -1, d = R0.hz ? (s > 0 ? 'E' : 'W') : (s > 0 ? 'N' : 'S');   // Z127
    const [t0, t1] = span ? span(R0) : [0, 0], t = span ? t0 + W.R() * (t1 - t0) : R0.a + 2 + W.R() * (R0.b - R0.a - 4);
    const lane = roadCls(R0.o).lanes.length > 1 && W.R() < 0.5 ? 1 : 0;   // (g0: the same draws; the spot on the piece of that street there now, if any)
    const R = g0 ? CITYRUNS.find((P) => P.o === R0.o && P.hz === R0.hz && t >= P.a + 2 && t <= P.b - 2) : R0; if (!R) continue;
    const [ox, oy] = cityLaneOff(d, R.hz ? t : R.c, R.hz ? R.c : t, lane), [x, y] = backOut(R.hz ? t : R.c + ox, R.hz ? R.c + oy : t, d);   // (Z324a)
    if (spotOK(W, near, x, y, d, R, ok)) return [x, y, d, lane, (x2, y2, h) => spotOK(W, near, x2, y2, d, R, ok, h)]; }   // (the last: the same
  return null;   // checks for a longer body there or moved on — traffic_spawn.js, spawn_back.js bodyOut)
}
function spotOK(W, near, x, y, d, R, ok, h) {   // spawnDraws' checks of a spot [x, y] heading d on run R (ok: a spot's own test; h: the body's half length)
  const dist = Math.hypot(x - near.x, y - near.y);
  if (dist < TRAFFIC.spawnMin || dist > CITYTRAF.spawnMax || wetRaw(x, y) || !NEAR.out(W, x, y)) return false;
  if (NEAR.of(W, x, y).d < TRAFFIC.spawnMin) return false;   // MP1 S5.2: far from every player
  if (ok && !ok(x, y, d, R)) return false;   // (SPAWNAHEAD: not into a moving owner's own lane — spawn_ahead.js)
  if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 2.2)) return false;
  if (W.closed && W.closed.length && closedOn(W, x, y, d)) return false;   // v272fe (D1570): nor in a closed street (closures.js) — spawnTraffic refuses it
  // anyway, 30 times over the same spot: a window whose draws ahead found only the flooded underpass (pogoda.js) bore no car while the street behind had room
  if (CITY.draw && Math.abs((R.hz ? y : x) - CITY.draw.at) < 2 && R.hz && x > CITY.draw.q0 - 3 && x < CITY.draw.q1 + 3) return false;   // v66: never on the drawbridge stretch
  if (flyAt(x, y)) return false;   // v116: nor on a flyover's ramps or deck, nor under it (its layer comes from the way it drove in)
  if (typeof xingNear === 'function' && xingNear(x, y, 4)) return false;   // Z305 (D412): nor on a level crossing of the village line (railx.js)
  const J = junctionAhead(x, y, d), lim = SPAWNLINE ? (J ? Math.max(3, stopBox(J, d) + 0.9) : 3) : 3;   // SPAWNLINE; SPAWNFRONT — along its lane, from its front
  if (!J || J.dead || (SPAWNFRONT.on ? frontIn(J, x, y, d, h, lim) : Math.hypot(J.x - x, J.y - y) < lim)) return false;   // (spawn_back.js) — SPAWNLINE:
  // before the stop line, not only 3 b off the middle (a wide avenue's line stands 4.3 b off: a car born past it ran the amber — ai_t2 on zatoka)
  if (CITYNET.bends.length && CITYNET.bends.some((B) => Math.hypot(B.x - x, B.y - y) < B.r + 2)) return false;   // Z225: never on a curve (curves.js)
  return !(DGON && diagIn(x, y, 1.5));   // Z225: nor in the diagonal avenue's mouths (diag.js)
}
function cityIsDrawEdge(i, j, dir) {   // v66: the street from junction (i, j) that way crosses the drawbridge's span
  const D = CITY.draw, N = D && CITYNET.nodes.get(CITYNET.key(i, j)), Q = N && N.ex[dir] && CITYNET.next(N, dir); if (!Q) return false;
  const m = (D.q0 + D.q1) / 2; return Math.abs(N.y - D.at) < 0.01 && Math.abs(Q.y - D.at) < 0.01 && Math.min(N.x, Q.x) < m && Math.max(N.x, Q.x) > m;
}
// Z249 (v22x; Michał 8.12: „Upewnij się, że wszystkie elementy miasta są w porządku”, OWN): land no lot and no street claims was left as the
// ground's asphalt — streets to nowhere with no marks: a merged block cut back along a whole line its street runs only part of (cityLots takes
// the narrowest of the cells it merges: the stretch of the east ring the diagonal link replaced, the coast road's old line, the canal quays),
// a lot a diagonal cut to nothing (diag.js dgGone: Stare Miasto's two triangles by ulica Mariacka). cityFill: that land as rectangles (a raster
// of 0.25 b, rows merged, then off the streets' bands exactly), painted as pavement under everything drawn after the lots (view_ground.js).
// Drawing only (lazy; nothing in the step reads it). LANDFILL.on = false or ?landfill=0: the ground as v221.
const LANDFILL = { on: CITYSW('landfill', true), cell: 0.25, hair: 0.15, rects: null };
function cityFill() {
  if (!MAPCAP.city || !LANDFILL.on) return []; if (LANDFILL.rects) return LANDFILL.rects;
  const c = LANDFILL.cell, nx = Math.ceil(CITY.W / c), ny = Math.ceil(CITY.H / c), G = new Uint8Array(nx * ny);
  const mark = (Q) => { for (let j = Math.max(0, Math.ceil(Q.y0 / c - 0.5)); j < ny && (j + 0.5) * c <= Q.y1; j++)
    for (let i = Math.max(0, Math.ceil(Q.x0 / c - 0.5)); i < nx && (i + 0.5) * c <= Q.x1; i++) G[j * nx + i] = 1; };
  const bands = CITYRUNS.map((R) => { const q = R.w / 2, e = R.o.slip ? 0 : R.o.med ? q - R.o.med / 2 : q;   // (as cityLots cut the lots)
    return R.hz ? { x0: R.a - e, x1: R.b + e, y0: R.c - q, y1: R.c + q } : { x0: R.c - q, x1: R.c + q, y0: R.a - e, y1: R.b + e }; });
  for (const l of LOTS) if (!l.dgPiece) mark(l);   // (a diagonal's lot piece is not drawn — its lot is)
  for (const l of (WPOLY && WPOLY.under) || []) mark(l); for (const Q of bands) mark(Q); for (const B of CITYNET.bends) mark(bendBox(B));
  for (const Q of CITYCULS) mark({ x0: Q.x - Q.r, x1: Q.x + Q.r, y0: Q.y - Q.r, y1: Q.y + Q.r });
  const P = CITY.beach, xs = P ? P.map((p) => p[0]) : [], ys = P ? P.map((p) => p[1]) : [];
  const sand = (x, y) => !!P && x >= Math.min(...xs) && x <= Math.max(...xs) && y >= Math.min(...ys) && y <= Math.max(...ys) && wpInPoly(P, x, y);
  const onDg = (x, y) => DIAGS.some((D) => { const [s, q] = dgSQ(x, y, D); return s >= -D.e0 && s <= D.L + D.e1 && Math.abs(q) <= D.hw + DIAGC.pave; });
  const out = [], last = new Map();   // rows of free cells along x, a row on the one below it with the same ends merged into it
  for (let j = 0; j < ny; j++) { let r = null; const y = (j + 0.5) * c;
    for (let i = 0; i <= nx; i++) { const x = (i + 0.5) * c, free = i < nx && !G[j * nx + i] && !wetRaw(x, y) && !onDg(x, y) && !sand(x, y);
      if (free) { if (r) r.x1 = (i + 1) * c; else r = { x0: i * c, x1: (i + 1) * c, y0: j * c, y1: (j + 1) * c }; continue; } if (!r) continue;
      const k = r.x0 + ',' + r.x1, u = last.get(k); if (u && u.y1 === r.y0) u.y1 = r.y1; else { out.push(r); last.set(k, r); } r = null; } }
  const h = LANDFILL.hair; let F = out.map((r) => ({ x0: r.x0 - h, x1: r.x1 + h, y0: r.y0 - h, y1: r.y1 + h }));   // (a hair over the lots and the water: no seam)
  for (const Q of bands) F = F.flatMap((r) => rectMinus(r, Q));   // (the streets' asphalt exactly as it was)
  return (LANDFILL.rects = F); }
// Z249 (v22x): a bridge had no pavement — its deck (cityDecks) is the carriageway only, the lots' pavements stopped at the quays and the walkers'
// way along it (pavenet.js, 0.3 b off the kerb) lay on the water. bridgeWalks: a strip PAVE wide along each side of each deck where that side's
// walk line is over water (and 0.3 b onto each quay), drawn as pavement with a parapet (view_city.js); a drawbridge's strips go up with its span.
function bridgeWalks() {
  if (!MAPCAP.city || !LANDFILL.on) return []; if (LANDFILL.walks) return LANDFILL.walks; const out = [];
  for (const Q of CITYW.decks) { if (Q.kind === 'pier') continue; const a0 = Q.hz ? Q.x0 : Q.y0, a1 = Q.hz ? Q.x1 : Q.y1;
    for (const sg of [-1, 1]) { const e = sg < 0 ? (Q.hz ? Q.y0 : Q.x0) : (Q.hz ? Q.y1 : Q.x1), w = e + sg * 0.3; let s = null;
      for (let t = a0; t <= a1 + 0.125; t += 0.25) { const wet = t <= a1 && (Q.hz ? wetRaw(t, w) : wetRaw(w, t)); if (wet && s == null) s = t; if (wet || s == null) continue;
        const lo = Math.max(a0, s - 0.3), hi = Math.min(a1, t + 0.05), q0 = Math.min(e, e + sg * PAVE), q1 = Math.max(e, e + sg * PAVE);
        out.push(Q.hz ? { x0: lo, x1: hi, y0: q0, y1: q1, hz: true, sg, kind: Q.kind } : { x0: q0, x1: q1, y0: lo, y1: hi, hz: false, sg, kind: Q.kind }); s = null; } } }
  return (LANDFILL.walks = out); }
