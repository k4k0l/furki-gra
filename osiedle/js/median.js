// @furki rank=210 core
// @furki export=MEDIANS,MEDC,medianAt,medAcross,cityMedians
// furki sandbox — Z226 (Michał 6.12 on the grid preview: „Drogi dwujezdniowe powinny być rozdzielane jakoś szerzej. Co powiesz na pas zieleni
// między jezdniami? Przy plaży z palmami, gdzie indziej z drzewami albo żywopłotem. Kolejka mogłaby jeździć na torowisku między nimi.”), the
// map's revision, slice 3 step B (MAPA-MIASTO.md, OWN): the avenues' green median. An avenue with o.med (maps.js) is that much wider, its lanes
// moved out by half of it (maps.js medCls); between them a strip of grass with kerbs, broken at every cross street (its band and MEDC.gap
// more: a paved island the people's crossing runs through, zebras over both carriageways). What grows on it by stretch (maps.js median.green):
// palms (Śródmieście, the beach's side), trees (Osiedle) — both stand like the town's trees —, a hedge (Ogrody, the Port) a car tears through
// (breakable.js HEDGE, Z227). Under the elevated rail (its legs along the avenues) the strip is grass and the rail's pillars stand in it, one
// under the track (rail.js) — the train runs over the median as over a track bed, its stations and the third rail (Z143, Z211) as they were.
// Drawn by view_median.js, the minimap too. CITYMAP.median; MEDIAN=0 — v204's town
const MEDC = { gap: 1.0, palm: 4.5, tree: 4.0, hedge: 0.6, end: 0.7, cross: 0.3, zebra: 0.28 };   // cross: the people's crossing off the cross street's kerb
function cityMedians(M) {   // { strips: [{ hz, c, a, b, w, kind }], isles: [{ hz, c, a, b, w }], zebras: [{ hz, c, t, w, med }] } — hz: the avenue along x
  const runs = cityRuns(M), e = 0.01, wet = M.shapes ? mapWet(M) : (x, y) => M.water.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1), out = { strips: [], isles: [], zebras: [] };
  const P = (M.rail && M.rail.path) || [], legs = P.map((p, i) => [p, P[(i + 1) % P.length]]);
  for (const R of runs) { if (!R.o.med) continue; const w = R.o.med, cuts = [];
    for (const S of runs) { if (S.hz === R.hz || S.a > R.c + e || S.b < R.c - e || S.c < R.a - e || S.c > R.b + e) continue; const h = S.w / 2;
      cuts.push([S.c - h - MEDC.gap, S.c + h + MEDC.gap]);
      for (const s of [-1, 1]) { const t = S.c + s * (h + MEDC.cross); if (t > R.a + R.w / 2 && t < R.b - R.w / 2) out.zebras.push({ hz: R.hz, c: R.c, t, w: R.w, med: w });
        const a = s < 0 ? S.c - h - MEDC.gap : S.c + h, b = s < 0 ? S.c - h : S.c + h + MEDC.gap; if (a > R.a && b < R.b) out.isles.push({ hz: R.hz, c: R.c, a, b, w }); } }
    if (M.diags) cuts.push(...medDiagCuts(M, R, w));   // Z228 Z5: none across a diagonal's band (diag.js)
    let pieces = [[R.a, R.b]];
    for (const [u, v] of cuts) pieces = pieces.flatMap(([a, b]) => (v <= a || u >= b ? [[a, b]] : [[a, u], [v, b]].filter(([p, q]) => q - p > 0.01)));
    const dry = []; for (const [a, b] of pieces) { let s = null;   // over water (a bridge) no grass
      for (let t = a; t <= b + 0.25; t += 0.25) { const q = Math.min(t, b), d = t <= b && !wet(R.hz ? q : R.c, R.hz ? R.c : q);
        if (d && s == null) s = q; if (!d && s != null) { dry.push([s, q]); s = null; } } }
    const rail = legs.filter(([p, q]) => (R.hz ? p[1] === q[1] && Math.abs(p[1] - R.c) < e : p[0] === q[0] && Math.abs(p[0] - R.c) < e))
      .map(([p, q]) => (R.hz ? [Math.min(p[0], q[0]), Math.max(p[0], q[0])] : [Math.min(p[1], q[1]), Math.max(p[1], q[1])]));
    const green = ((M.median && M.median.green) || []).filter((g) => !R.hz && Math.abs(g[0] - R.c) < e);
    const marks = [...new Set([...rail.flat(), ...green.flatMap((g) => [g[1], g[2]])])];
    for (const [a, b] of dry) { const ts = [a, ...marks.filter((m) => m > a + 0.01 && m < b - 0.01).sort((p, q) => p - q), b];
      for (let k = 0; k + 1 < ts.length; k++) { const u = ts[k], v = ts[k + 1], m = (u + v) / 2; if (v - u < 1.5) continue;
        const g = green.find((G) => m > G[1] && m < G[2]), kind = rail.some(([p, q]) => m > p && m < q) ? 'rail' : g ? g[3] : 'grass';
        out.strips.push({ hz: R.hz, c: R.c, a: u, b: v, w, kind }); } } }
  return out;
}
function medDiagCuts(M, R, w) {   // Z228 Z5: the stretches of an avenue's median within a diagonal's band and its pavements
  const out = [], segs = M.diags.flatMap((Q) => Q.pts.slice(1).map((p, k) => [Q.pts[k], p, roadCls({ cls: Q.cls }).w / 2 + 0.6 + MEDC.cross]));   // (its kerb:
  // no people's island there — 0.3 b off its pavement, across the strip's whole width)
  const dist = (x, y, [ax, ay], [bx, by]) => { const L2 = (bx - ax) ** 2 + (by - ay) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L2));
    return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
  const near = (t, a, b, h) => [-w / 2, 0, w / 2].some((o) => dist(R.hz ? t : R.c + o, R.hz ? R.c + o : t, a, b) < h);
  let s = null; for (let t = R.a; t <= R.b + 0.25; t += 0.25) { const hit = t <= R.b && segs.some(([a, b, h]) => near(t, a, b, h));
    if (hit && s == null) s = t - 0.25; if (!hit && s != null) { out.push([s, t]); s = null; } }
  return out; }
const MEDIANS = CITY && CITY.median ? cityMedians(CITY) : null;
function medianTrees(M) {   // world_city.js cityTrees: palms and trees down the medians (no draws: the town's other trees as before), the hedges (CITYDECOR)
  const D = M === CITY ? MEDIANS : cityMedians(M), out = []; if (!D) return out;
  for (const S of D.strips) { const at = (t) => (S.hz ? [t, S.c] : [S.c, t]);
    if (S.kind === 'palm' || S.kind === 'tree') { const step = S.kind === 'palm' ? MEDC.palm : MEDC.tree, n = Math.max(1, Math.floor((S.b - S.a - 2 * MEDC.end) / step) + 1);
      const t0 = (S.a + S.b) / 2 - (n - 1) * step / 2;
      for (let k = 0; k < n; k++) { const [x, y] = at(t0 + k * step), h = Math.round(x * 3 + y * 7) % 3;
        out.push(S.kind === 'palm' ? { x0: x - 0.1, x1: x + 0.1, y0: y - 0.1, y1: y + 0.1, kind: 'tree', r: 0.62, cx: x, cy: y, palm: 1 + h, median: true }
          : { x0: x - 0.1, x1: x + 0.1, y0: y - 0.1, y1: y + 0.1, kind: 'tree', r: 0.42 + 0.06 * h, cx: x, cy: y, median: true }); } }
    if (S.kind === 'hedge' && typeof CITYDECOR !== 'undefined') { const e = (M.median && M.median.end) || MEDC.end, a = S.a + e, b = S.b - e, q = MEDC.hedge / 2;   // (v211, D143: a board's own)
      if (b - a > 0.5) CITYDECOR.push(S.hz ? { k: 'hedge', x0: a, x1: b, y0: S.c - q, y1: S.c + q, median: true } : { k: 'hedge', x0: S.c - q, x1: S.c + q, y0: a, y1: b, median: true }); } }
  return out;
}
function medAcross(x, y, qx, qy) {   // world.js CITYCROSS: a crossing between two lots' corners straight over an avenue with its median
  if (!MEDIANS) return false; const d = Math.hypot(qx - x, qy - y), mx = (x + qx) / 2, my = (y + qy) / 2, hz = Math.abs(qx - x) < 0.05;   // (hz: over a street along x)
  return d < 9.2 && MEDIANS.zebras.some((Z) => Z.hz === hz && Math.abs((hz ? my : mx) - Z.c) < 0.05 && Math.abs((hz ? mx : my) - Z.t) < 0.1);
}
// Z5 (ISLE, OWN; zatoka: CITY.isleLook): a walker crossing an avenue looks again on its median before he steps off it into the far carriageway
// (he looked only at the kerb: on zatoka seed 7 a bus came down aleja Nadmorska while he crossed its near half, city_peds — hit by traffic 1)
const ISLE = { on: !!(CITY && CITY.isleLook), edge: 0.15 };   // (edge: he stops that far before its kerb)
const isleAt = (x, y) => !!MEDIANS && [MEDIANS.strips, MEDIANS.isles].some((L) => L.some((S) => (S.hz ? Math.abs(y - S.c) < S.w / 2 && x > S.a && x < S.b
  : Math.abs(x - S.c) < S.w / 2 && y > S.a && y < S.b)));
function isleWait(W, p, ux, uy) {   // sim.js, a crossing walker's step: true — he stands on the island (and is not stuck: his way back stays shut)
  if (!ISLE.on || !isleAt(p.x, p.y) || isleAt(p.x + ux * ISLE.edge, p.y + uy * ISLE.edge) || !kerbLook(W, p.x, p.y, p.tx, p.ty)) return false;
  p.lastD = null; return true; }
const medianAt = (x, y) => !!MEDIANS && MEDIANS.strips.some((S) => (S.hz ? Math.abs(y - S.c) < S.w / 2 && x > S.a && x < S.b : Math.abs(x - S.c) < S.w / 2 && y > S.a && y < S.b));
// the town's draws as before the median (world_city.js cityBuildings, cityTrees): a lot by an avenue builds as wide as it was, then what stands on
// the wider carriageway or its pavement is cut back (a building to its district's set-back, the rest out of the way — or gone)
function medWide(l, M) {   // the lot as it was before the median: its side at an avenue's kerb out by half the median
  if (!M.median) return l; let o = null;
  for (const R of cityRuns(M)) { if (!R.o.med) continue; const k = R.w / 2, m = R.o.med / 2, u0 = R.hz ? l.x0 : l.y0, u1 = R.hz ? l.x1 : l.y1;
    if (u1 <= R.a || u0 >= R.b) continue; const lo = R.hz ? l.y0 : l.x0, hi = R.hz ? l.y1 : l.x1;
    if (Math.abs(hi - (R.c - k)) < 0.01) { o = o || { ...l }; if (R.hz) o.y1 += m; else o.x1 += m; }
    if (Math.abs(lo - (R.c + k)) < 0.01) { o = o || { ...l }; if (R.hz) o.y0 -= m; else o.x0 -= m; } }
  return o || l; }
function medClear(out, M) {   // world_city.js: off the avenues' carriageways — a building back to its district's set-back from the new kerb (gone under
  // 1 b; a garden's house, garage or wing to the gardens' kerb), anything else on the carriageway or 0.2 b by it gone (the avenue's own trees stand
  // 0.32 b in on the pavement; a garden's tree within its kerb)
  const runs = cityRuns(M).filter((R) => R.o.med);
  const clear = (F, build, off = 0.2) => { for (const R of runs) { const D = R.w / 2 + (build ? (F.district ? (CITYSTYLE[F.district] || CITYSTYLE.osiedle).inset : GARDEN.kerb) : off);
    const q0 = R.hz ? F.y0 : F.x0, q1 = R.hz ? F.y1 : F.x1, u0 = R.hz ? F.x0 : F.y0, u1 = R.hz ? F.x1 : F.y1;
    if (u1 <= R.a - D || u0 >= R.b + D || q1 <= R.c - D || q0 >= R.c + D) continue; if (!build || (q0 < R.c && q1 > R.c)) return false;
    if (q0 >= R.c) { if (R.hz) F.y0 = R.c + D; else F.x0 = R.c + D; } else if (R.hz) F.y1 = R.c - D; else F.x1 = R.c - D;
    if ((R.hz ? F.y1 - F.y0 : F.x1 - F.x0) < 1) return false; } return true; };
  for (let i = out.length - 1; i >= 0; i--) if (!clear(out[i], out[i].kind === 'building')) out.splice(i, 1);
  if (typeof CITYDECOR !== 'undefined') for (let i = CITYDECOR.length - 1; i >= 0; i--) if (!CITYDECOR[i].median && !clear(CITYDECOR[i], false)) CITYDECOR.splice(i, 1);
  if (typeof GARDENTREES !== 'undefined') for (let i = GARDENTREES.length - 1; i >= 0; i--) if (!clear(GARDENTREES[i], false, GARDEN.kerb)) GARDENTREES.splice(i, 1);
}
function medMin(d, x, y) {   // traffic.js railStep: half the median of the avenue a car drives along at (x, y), or 0 — never onto it (passing, rejoining)
  const hz = d === 'E' || d === 'W', at = hz ? x : y, c = hz ? y : x; let R = null;
  for (const Q of CITYRUNS) if (Q.hz === hz && at >= Q.a - 1 && at <= Q.b + 1 && (!R || Math.abs(Q.c - c) < Math.abs(R.c - c))) R = Q;
  return R && R.o.med ? R.o.med / 2 : 0; }
