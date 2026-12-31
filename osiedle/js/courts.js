// @furki rank=190 core
// @furki export=CITYCT?,KAM,DPT,YARD,courtWay,courtIn
// furki — Z190 / Z197 (Michał 5.12: „Mapa wymaga rewizji — jest tylko »okej«, nie jest jeszcze fajna. Miasto zbyt mało zróżnicowane. Za mało
// terenów zielonych, brakuje deptaków dla pieszych! Alejka szeroka jak droga, tylko dla pieszych; knajpki, przed nimi stoliki, ludziki piją kawę”;
// „niektóre bloki powinny mieć wewnątrz dziedzińce lub podwórka”), the map's revision, slice 1 (MAPA-MIASTO.md „Rewizja planszy”, OWN):
// the town's map part of the slice — lots, buildings, seats, gates; the people on them are deptak.js.
// - the deptak (CITYMAP.deptak, maps.js deptak): each Śródmieście lot on its line is cut into three — the west half, the promenade 5 b wide (a
//   paved lot, no building, its walkers on a ring 1.5 b in from its long sides: the middle of the walk, past the café tables), the east half;
//   the lot's tower becomes two, each 1.4 b back from the promenade; at every mouth on a street a row of wooden planters from tower to tower
//   (kind 'post': a car stops, a walker passes on his line, as K2's posts); a café in each tower with its tables on the promenade, trees and
//   lawn beds down its middle, benches between them; walkers step over between the promenade and the halves' pavements at the mouths;
// - kamienice (CITYMAP.courts, maps.js courts.kam): a lot's tower gives way to a perimeter block 0.6 b from the kerb, 2 b deep, round a
//   courtyard; a gate in the middle of its south and north wings — 1.2 b with bollards (people only) or a carriage gate 2 b wide (cars
//   through); the lot is cut along the gates' line into two lots whose walking rings run through both gates, so the town's walkers cross the
//   courtyard (as the Osiedle's passage, squares.js); people stop there to stand about (lot.gather) and sit on its benches;
// - yards (maps.js courts.yards): an Osiedle lot's two slabs move out to its streets, a yard between them — a trzepak, a sandbox, benches, a tree.
// Every building keeps its draws and its place in the list (its first part in the old slot), new parts come last; nothing changes with all off.
const KAM = { inset: 0.6, deep: 2.0, gate: 1.2, cart: 2.0, posts: [-0.5, -0.1, 0.1, 0.5], postR: 0.06, h: [4, 5, 4, 4, 5],
  col: ['#d9b48a', '#e2c9a0', '#c99a78', '#d7a98f', '#cbb79a', '#bfa58a'] };
const DPT = { back: 1.4, walk: 1.5, plant: 0.3, gap: 0.17, table: 0.8, tstep: 1.9, chair: 0.32, tree: 3.4, names: ['KAWIARNIA', 'CAFE', 'KAWA', 'CUKIERNIA', 'BISTRO', 'LODY'],
  aw: [['#7a2f3a', '#f0e6d2'], ['#2f6e4e', '#f0e6d2'], ['#3a3f6e', '#efe2c4'], ['#b0553a', '#f4ead6']] };
const YARD = { deep: 3.2, bench: 0.35, seat: 0.3 };
let CITYCT = null;
function courtLots(lots, M) {   // cityLots (world_city.js), last: the deptak's three lots in place of each on its line, a kamienica's two halves, the yards
  CITYCT = { kam: [], dpt: null, yards: [], seats: [], posts: [], trees: [], beds: [] };
  const free = (l) => !l.park && !l.plaza && !l.sq && !l.fore && !l.market && !l.passB && !l.whole;
  const at = ([x, y]) => lots.find((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1 && free(l));
  const D = M.deptak;
  if (D) { const xa = D.x - D.w / 2, xb = D.x + D.w / 2, segs = [];
    for (const l of lots.slice()) { if (l.kind !== 'srodmiescie' || !free(l) || l.x0 > xa - 4 || l.x1 < xb + 4 || l.y0 < D.y0 || l.y1 > D.y1) continue;
      const A = { ...l, x1: xa, whole: { ...l }, sq: 'dpt' }, P = { ...l, x0: xa, x1: xb, plaza: true, dpt: true }, B = { ...l, x0: xb, passB: true };
      const ex = DPT.walk, ey = 0.3; P.rg = [[xa + ex, l.y1 - ey], [xb - ex, l.y1 - ey], [xb - ex, l.y0 + ey], [xa + ex, l.y0 + ey]];   // (world.js ringOf)
      lots.splice(lots.indexOf(l), 1, A, P, B); segs.push({ L: l, A, D: P, B }); }
    segs.sort((a, b) => a.L.y0 - b.L.y0); if (segs.length) CITYCT.dpt = { x: D.x, w: D.w, xa, xb, segs, y0: segs[0].L.y0, y1: segs[segs.length - 1].L.y1, cafes: [], planters: [] }; }
  const C = M.courts; if (!C) return;
  for (const K of C.kam) { const l = at(K.at); if (!l || (l.kind !== 'srodmiescie' && l.kind !== 'stare')) continue; const g = (l.x0 + l.x1) / 2, e = KAM.inset, d = KAM.deep;
    const O = { x0: l.x0 + e, x1: l.x1 - e, y0: l.y0 + e, y1: l.y1 - e }, I = { x0: O.x0 + d, x1: O.x1 - d, y0: O.y0 + d, y1: O.y1 - d };
    if (I.x1 - I.x0 < 3 || I.y1 - I.y0 < 2.5) continue;
    const A = { ...l, x1: g, whole: { ...l }, sq: 'kam', gather: I }, B = { ...l, x0: g, passB: true, gather: I };
    lots.splice(lots.indexOf(l), 1, A, B);
    const gate = (side, car) => { const w = car ? KAM.cart : KAM.gate, y0 = side === 'S' ? O.y0 : I.y1, y1 = side === 'S' ? I.y0 : O.y1, s = side === 'S' ? -1 : 1;
      const wx = car ? g : g - 0.3;   // (the way through: the middle of a carriage gate, the walking line's gap between the bollards)
      return { side, x: g, w, y0, y1, car: !!car, out: [wx, (s < 0 ? y0 : y1) + s * 0.35], in: [wx, (s < 0 ? y1 : y0) - s * 0.35] }; };
    CITYCT.kam.push({ L: l, A, B, g, O, I, car: !!K.car, gates: [gate('S', K.car), gate('N', false)] }); }
  for (const p of C.yards) { const l = at(p); if (l && l.kind === 'osiedle') { l.sq = 'yard'; CITYCT.yards.push({ L: l }); } }
}
function cityCourts(out, M) {   // cityBuildings (world_city.js), before the squares of slice 11: the buildings of the lots above, the planters, posts, trees
  const T = CITYCT, of = (L) => out.filter((F) => F.sqLot === L), extra = [], seat = (x, y, h, k, lot) => { (lot.seats || (lot.seats = [])).push(T.seats.length);
    T.seats.push({ x, y, h, k, lot }); }, post = (x0, x1, y0, y1, o) => T.posts.push({ x0, x1, y0, y1, kind: 'post', ...o });
  const tree = (x, y, r) => T.trees.push({ x0: x - 0.1, x1: x + 0.1, y0: y - 0.1, y1: y + 0.1, kind: 'tree', r, cx: x, cy: y });
  const P = T.dpt;
  if (P) P.segs.forEach((S, k) => { const [F] = of(S.A); if (!F) return; const x1 = F.x1, E = { ...F, x0: S.D.x1 + DPT.back, x1, front: undefined };   // the tower in two
    F.x1 = S.D.x0 - DPT.back; delete E.front; E.col = CITYLOOK.tower[(k * 3 + 1) % CITYLOOK.tower.length]; E.facade = k % 2 ? 'brick' : 'grid'; extra.push(E);
    for (const [B, side, xt] of [[F, 'E', S.D.x0 + DPT.table], [E, 'W', S.D.x1 - DPT.table]]) {   // a café in each, its tables on the promenade
      const n = 2 * k + (side === 'E' ? 0 : 1), Q = { F: B, side, x: xt, t: [] }; B.cafe = { side, name: DPT.names[n % DPT.names.length], aw: DPT.aw[n % DPT.aw.length] };
      P.cafes.push(Q); for (let y = B.y0 + 1.0; y <= B.y1 - 0.9; y += DPT.tstep) { Q.t.push([xt, y]); seat(xt, y - DPT.chair, 0, 'cafe', S.D); seat(xt, y + DPT.chair, 180, 'cafe', S.D); } }
    const cx = (S.D.x0 + S.D.x1) / 2, ys = [];   // trees, lawn beds and benches down the middle
    for (let y = F.y0 + 1.0; y <= F.y1 - 0.8; y += DPT.tree) { tree(cx, y, 0.42 + ((k + ys.length) % 3) * 0.06); ys.push(y); }
    for (let i = 0; i + 1 < ys.length; i++) { const m = (ys[i] + ys[i + 1]) / 2; T.beds.push({ x0: cx - 0.3, x1: cx + 0.3, y0: ys[i] + 0.35, y1: ys[i + 1] - 0.35 });
      seat(cx - 0.42, m - 0.3, 270, 'bench', S.D); seat(cx - 0.42, m + 0.3, 270, 'bench', S.D); seat(cx + 0.42, m - 0.3, 90, 'bench', S.D); seat(cx + 0.42, m + 0.3, 90, 'bench', S.D); }
    const lines = [S.D.x0 - 0.3, S.D.x0 + DPT.walk, S.D.x1 - DPT.walk, S.D.x1 + 0.3];   // the planters at both mouths: tower to tower, gaps on the walking lines
    for (const [y0, y1] of [[F.y0 - DPT.plant, F.y0], [F.y1, F.y1 + DPT.plant]]) { let a = F.x1;
      for (const q of lines.concat([E.x0 + DPT.gap])) { const b = q - DPT.gap; if (b - a > 0.05) { post(a, b, y0, y1, { planter: true }); P.planters.push(T.posts.at(-1)); }
        a = q + DPT.gap; } } });
  for (const K of T.kam) { const [F] = of(K.A); if (!F) continue; const { O, I, g } = K, sg = K.gates[0].w / 2, ng = K.gates[1].w / 2;   // the perimeter block round its courtyard
    const look = (k) => ({ col: KAM.col[(Math.round(O.x0 * 3 + O.y0) + k) % KAM.col.length], hFix: KAM.h[(Math.round(O.x0 + O.y0 * 7) + k) % KAM.h.length],
      facade: (Math.round(O.x0 + O.y0) + k) % 3 ? 'brick' : 'balcony', kam: true });
    const wings = [[O.x0, g - sg, O.y0, I.y0], [g + sg, O.x1, O.y0, I.y0], [O.x0, g - ng, I.y1, O.y1], [g + ng, O.x1, I.y1, O.y1], [O.x0, I.x0, I.y0, I.y1], [I.x1, O.x1, I.y0, I.y1]];
    const base = { kind: 'building', district: 'srodmiescie' }, fr = F.front;
    wings.forEach(([x0, x1, y0, y1], k) => { const Wg = { ...base, x0, x1, y0, y1, ...look(k) };   // (the first wing in the tower's slot, the same object)
      if (k) { extra.push(Wg); return; } for (const q of Object.keys(F)) if (q !== 'sqLot') delete F[q]; Object.assign(F, Wg); if (fr) F.front = { ...fr, side: 'S' }; });   // (its shop:
    // on the first wing's street side)
    for (const G of K.gates) { if (G.car) continue; const py = G.side === 'S' ? G.y0 + 0.12 : G.y1 - 0.12;   // bollards at the outer mouth of a people's gate
      for (const q of KAM.posts) post(g + q - KAM.postR, g + q + KAM.postR, py - KAM.postR, py + KAM.postR, { kamPost: true }); }
    const n = K.L.y1 - K.L.y0 > 10 ? 1 : 0;   // benches along the courtyard's long walls, a trzepak in a big one
    seat(I.x0 + 0.9, I.y0 + YARD.bench, 0, 'bench', K.A); seat(I.x0 + 1.5, I.y0 + YARD.bench, 0, 'bench', K.A);
    seat(I.x1 - 1.5, I.y1 - YARD.bench, 180, 'bench', K.B); seat(I.x1 - 0.9, I.y1 - YARD.bench, 180, 'bench', K.B);
    if (n && !K.car) { const ty = I.y1 - 1.3, tx = I.x1 - 1.6; post(tx - 0.76, tx - 0.64, ty - 0.06, ty + 0.06, { trzepak: true }); post(tx + 0.64, tx + 0.76, ty - 0.06, ty + 0.06, { trzepak: true });
      K.trzepak = { x: tx, y: ty, w: 0.7 }; } }
  for (const Y of T.yards) { const B = of(Y.L).sort((a, b) => a.y0 - b.y0); if (B.length !== 2) continue; const [a, b] = B;   // the Osiedle's yards
    a.y1 = Math.min(a.y1, a.y0 + YARD.deep); b.y0 = Math.max(b.y0, b.y1 - YARD.deep); const R = { x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: a.y1, y1: b.y0 };
    const cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2; Y.R = R; Y.L.gather = { x0: R.x0, x1: R.x1, y0: R.y0 + 0.3, y1: R.y1 - 0.3 };
    Y.sand = { x0: R.x0 + 1.4, x1: R.x0 + 2.6, y0: cy - 0.6, y1: cy + 0.6 }; const tx = R.x1 - 2.0, ty = cy + 1.6; Y.trzepak = { x: tx, y: ty, w: 0.7 };
    post(tx - 0.76, tx - 0.64, ty - 0.06, ty + 0.06, { trzepak: true }); post(tx + 0.64, tx + 0.76, ty - 0.06, ty + 0.06, { trzepak: true });
    seat(cx - 0.3, R.y0 + YARD.bench, 0, 'bench', Y.L); seat(cx + 0.3, R.y0 + YARD.bench, 0, 'bench', Y.L);
    seat(cx + 1.2, R.y1 - YARD.bench, 180, 'bench', Y.L); seat(cx + 1.8, R.y1 - YARD.bench, 180, 'bench', Y.L); tree(R.x1 - 1.4, R.y0 + 1.1, 0.5); }
  for (const F of out) if (F.sqLot && F.sqLot.sq && ['dpt', 'kam', 'yard'].includes(F.sqLot.sq)) delete F.sqLot;
  out.push(...extra, ...T.posts, ...T.trees);
}
function courtCross(X) {   // world.js, after CITYCROSS: at the promenade's mouths a walker steps over between its ring and the halves' pavements
  const P = CITYCT && CITYCT.dpt; if (!P) return;
  for (const S of P.segs) { const d = ringOf(S.D), a = ringOf(S.A), b = ringOf(S.B), link = (L, i, Q, j, q) => X.get(L)[i].push({ l: Q, ci: j, tx: q[0], ty: q[1] });
    for (const [i, j, k, m] of [[3, 2, 2, 3], [0, 1, 1, 0]]) { link(S.D, i, S.A, j, a[j]); link(S.A, j, S.D, i, d[i]); link(S.D, k, S.B, m, b[m]); link(S.B, m, S.D, k, d[k]); } }
}
function courtIn(K, x, y) {   // in a kamienica's courtyard or one of its gates
  if (x > K.I.x0 && x < K.I.x1 && y > K.I.y0 && y < K.I.y1) return true;
  return K.gates.some((G) => Math.abs(x - G.x) < G.w / 2 && y > G.y0 - 0.05 && y < G.y1 + 0.05); }
function courtWay(p, gx, gy) {   // an officer on foot or a brawler going for you: into a courtyard (or out of it) through its nearest gate
  if (!CITYCT) return [gx, gy];
  for (const K of CITYCT.kam) { const a = courtIn(K, p.x, p.y), b = courtIn(K, gx, gy); if (a === b) continue;
    let G = K.gates[0], best = 1e9; for (const Q of K.gates) { const d = Math.hypot(Q.out[0] - p.x, Q.out[1] - p.y); if (d < best) { best = d; G = Q; } }
    const [from, to] = a ? [G.in, G.out] : [G.out, G.in], inGate = Math.abs(p.x - G.x) < G.w / 2 - 0.08 && p.y > G.y0 - 0.4 && p.y < G.y1 + 0.4;
    return inGate || Math.hypot(from[0] - p.x, from[1] - p.y) < 0.25 ? to : from; }   // (to its mouth on his side, then through to the other)
  return [gx, gy]; }
function courtsWorld(W) { W.courts = true; W.squares = true; }   // newCityWorld: the seats and the promenade's people (deptak.js); gathering on the courtyards
