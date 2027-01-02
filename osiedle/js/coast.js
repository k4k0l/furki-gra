// @furki rank=200 core
// @furki export=CITYCOAST,CITYBEACH,CITYMARINA,COAST,sandAt,coastLadders,coastShore,isSea,wallParts,stoneRows
// furki — Z190 / Z188 / Z195 (Michał 5.12: „motyw wyspy jako planszy jest bardzo ciekawy”; „Musimy też mieć plażę! (…) Proceduralny piasek + fale
// (pole odległości od brzegu). Na plaży ludziki leżą na ręcznikach, wchodzą do płytkiej wody na trochę. Siedzą w grupach, mają koce piknikowe
// (czerwono-biała krata i inne). (…) Na plaży parasole, które jak śmietniki można »kozłować« przed samochodem. Wzdłuż plaży palmy! Wzdłuż plaży
// deptak (to co innego niż deptak z knajpkami). Od deptaka powinno odchodzić molo w głąb morza!”; „Zróbmy marinę! Po tekowym pomoście można dojść
// do wielu stojących szybkich motorówek lub powolnych jachtów.”), the map's revision, slice 2 (MAPA-MIASTO.md „Rewizja planszy”, OWN):
// the town's map part — the sea's lots and decks, the beach's spots, palms, the pier's railings, the ladders of the jetties and the pier, the beach
// as a way out of the water; the people, the sand under a car and the boats are beach.js, the drawing view_coast.js.
// - coast (CITYMAP.coast, maps.js coast): the sea past the ring on all four sides; the breakwater a bare stone strip (no lot, nobody walks it but a
//   swimmer climbing out); the sea is still water (no current, no fairway buoys);
// - beach (maps.js coast.beach): x 250.5–267 × y 118–251.25 — its walkers on the boardwalk (x 250.5–254, the lot's ring), dry sand to 264.2,
//   wet sand and the shallows to the shore at 267 (land: people wade there, a car drives there); towels and picnic blankets in the sand (seats of
//   the mode 'sit', deptak.js), umbrellas beside some (props, beach.js), palms along the boardwalk's sea side (trees), the pier from the boardwalk
//   into the open sea at y 190.5 with railings, bollards at its root (a walker passes, a car does not), anglers' seats on its head; out of the
//   water anywhere along the shore (an exit every 0.5 b — Z210's ladders' rule, the beach is no wall);
// - marina (maps.js coast.marina): three teak jetties off the port's quay, a ladder at each one's end on both sides.
// Every part is built only with its switch; with all off nothing here runs (the town is v200's).
const COAST = { stone: 0.7, palm: 4.5, palmX: 254.45, root: 263.4, rail: 0.08, post: 0.06, posts: 0.4, exit: 0.5, towel: [0.5, 1.0], blanket: 1.3, row: 2.4,
  sand: [255.6, 262.6], cols: ['#d8433a', '#2f7fc8', '#f2c14a', '#3aa37a', '#e87fb0', '#f08a3a', '#7a5ac8'], pats: ['check', 'check', 'blue', 'stripes', 'green'] };
Object.assign(RND, { BEACH: 26, BEACHMAP: 27, SURF: 28 });   // (rnd.js: each purpose its own stream — the people, the beach's layout, the surf's drawing)
const CITYCOAST = MAPCAP.city && CITY.coast ? CITY.coast : null, CITYBEACH = CITYCOAST && CITYCOAST.beach, CITYMARINA = CITYCOAST && CITYCOAST.marina;
const isSea = (Q) => (Q && !Array.isArray(Q) ? !!Q.sea : !!CITYCOAST && CITYCOAST.sea.some((S) => S[0] === Q[0] && S[1] === Q[1] && S[2] === Q[2] && S[3] === Q[3]));   // (Z228: a shape says it)
const offWorld = (x, y) => !!CITYCOAST && (x < 0 || y < 0 || x > CITY.W || y > CITY.H);   // (drawing: the sea goes on past the world's edge)
function coastShore(hz, e, s, t) {   // a quay edge (water on its +s side) at t along it — on the beach's shore (no wall, no ladder: the sand runs into the sea)
  const B = CITYBEACH; return !!B && !hz && s > 0 && Math.abs(e - B.x1) < 0.01 && t > B.y0 - 0.01 && t < B.y1 + 0.01; }
function pierRects() {   // the pier's deck and its head, the jetties — dry ground over the water (world.js CITYW.decks, kind 'pier')
  const out = [], B = CITYBEACH, M = CITYMARINA;
  if (B) { const P = B.pier, h = P.w / 2; out.push({ x0: COAST.root, x1: P.x1, y0: P.y - h, y1: P.y + h, hz: true, kind: 'pier', pier: true },
    { x0: P.head[0], x1: P.head[1], y0: P.head[2], y1: P.head[3], hz: true, kind: 'pier', pier: true, head: true }); }
  if (M) for (const y of M.at) out.push({ x0: M.x0 - 0.05, x1: M.x1, y0: y - M.w / 2, y1: y + M.w / 2, hz: true, kind: 'pier', jetty: true });
  return out; }
const coastDecks = () => (CITYCOAST ? pierRects() : []);
function wallParts() {   // the breakwater as land: its two arms either side of the gap (Z224)
  const C = CITYCOAST; if (!C) return []; const [x0, x1, y0, y1] = C.wall, [g0, g1] = C.gap || [y1, y1];
  return [{ x0, x1, y0, y1: g0 }, { x0, x1, y0: g1, y1 }].filter((Q) => Q.y1 > Q.y0); }
function stoneRows(a, b) {   // Z224: the breakwater's courses between y a and b — [y, the course's offset], on a grid fixed to the world, whatever the view
  const h = COAST.stone, out = []; for (let k = Math.floor(a / h); k * h < b; k++) out.push([k * h, (k & 1) * 0.375]); return out; }
const coastGone = (q) => !!CITYCOAST && (q.x0 > CITY.X.ringE + 2.9 || CITYCOAST.sea.some((Q) => q.x0 < Q[1] && q.x1 > Q[0] && q.y0 < Q[3] && q.y1 > Q[2]));
function coastClear(out) {   // cityBuildings, cityTrees: nothing stands in the sea nor east of the ring (the beach, the quay); the gardens' trees, fences, drives too
  for (const A of [out, GARDENTREES, CITYDECOR]) for (let i = A.length - 1; i >= 0; i--) if (coastGone(A[i])) A.splice(i, 1); }
function coastLots(lots, M) {   // cityLots (world_city.js), last: the sea cuts the lots it covers — each lot's first piece keeps its object (its place in the list),
  // further pieces come last, a lot with none left goes; the lot east of the ring reaches on to the world's edge. lots.pre: the lots as they were
  // (the cut ones as copies) — cityBuildings and cityTrees draw over them, so every building and tree off the sea is v200's. Then: no lot on the
  // breakwater, then the beach's lot with its ring on the boardwalk and its spots
  const C = M.coast; if (!C) return; const [wx0, wx1, , wy1] = C.wall, pre = [], keep = [], more = [];
  for (const l of lots) { const east = l.x1 > C.W0 - 0.01, hit = east || C.sea.some((Q) => Q[0] < l.x1 && Q[1] > l.x0 && Q[2] < l.y1 && Q[3] > l.y0);
    if (!hit) { pre.push(l); keep.push(l); continue; } pre.push({ ...l });
    let P = [{ x0: l.x0, x1: east ? M.W : l.x1, y0: l.y0, y1: l.y1 }]; for (const Q of C.sea) P = P.flatMap((p) => rectMinus(p, { x0: Q[0], x1: Q[1], y0: Q[2], y1: Q[3] }));
    P = P.filter((p) => p.x1 - p.x0 >= 0.6 && p.y1 - p.y0 >= 0.6); if (!P.length) continue;
    Object.assign(l, P[0]); keep.push(l); for (const p of P.slice(1)) more.push({ ...l, ...p }); }
  lots.length = 0; lots.push(...keep, ...more); lots.pre = pre;
  for (let i = lots.length - 1; i >= 0; i--) { const l = lots[i]; if (l.x0 >= wx0 - 0.01 && l.x1 <= wx1 + 0.01 && l.y1 <= wy1 + 0.01) lots.splice(i, 1); }
  const B = C.beach; if (!B) return; const mx = (B.walk + B.x1) / 2, my = (B.y0 + B.y1) / 2, l = lots.find((q) => q.x0 < mx && q.x1 > mx && q.y0 < my && q.y1 > my);
  if (!l) return; l.beach = true;
  for (const q of lots) { if (q.x0 < B.x0 - 0.01 || q.x1 < B.walk + 1 || q.y1 <= B.y0 || q.y0 >= B.y1) continue; const wx = Math.max(q.x0 + 0.7, B.x0 + 1.2);   // (the beach's
    Object.assign(q, { plaza: true, lawn: false, rg: [[wx, q.y1 - 0.4], [B.walk - 0.6, q.y1 - 0.4], [B.walk - 0.6, q.y0 + 0.4], [wx, q.y0 + 0.4]] }); }   // lots: walkers on the boardwalk)
  if (!CITYCT) CITYCT = { kam: [], dpt: null, yards: [], seats: [], posts: [], trees: [], beds: [] };   // (the seats of deptak.js's mode 'sit')
  const T = CITYCT, S = { lot: l, towels: [], blankets: [], shade: [], anglers: [] }, seat = (x, y, h, k, o) => { (l.seats || (l.seats = [])).push(T.seats.length);
    T.seats.push({ x, y, h, k, lot: l, beach: true, ...o }); };
  const u = (k, j) => u01(h32(RND.BEACHMAP, k, j)), P = B.pier;
  for (let y = B.y0 + 2.2, k = 0; y < B.y1 - 1.6; y += COAST.row, k++) { if (Math.abs(y - P.y) < P.w / 2 + 1.2) continue;   // a group a row, or none
    const r = u(k, 0), x = COAST.sand[0] + u(k, 1) * (COAST.sand[1] - COAST.sand[0]), yy = y + (u(k, 2) - 0.5) * 0.8;
    if (r < 0.28) continue;
    if (r < 0.62) { const n = u(k, 3) < 0.5 ? 1 : 2;   // towels side by side, the people on them lying feet to the sea
      for (let j = 0; j < n; j++) { const ty = yy + j * 0.62, col = COAST.cols[Math.floor(u(k, 4 + j) * COAST.cols.length)];
        S.towels.push({ x, y: ty, h: 90, col }); seat(x, ty, 90, 'towel', { i: S.towels.length - 1 }); } }
    else { const pat = COAST.pats[Math.floor(u(k, 6) * COAST.pats.length)], m = 2 + Math.floor(u(k, 7) * 3), b = COAST.blanket / 2 + 0.05;   // a picnic blanket, 2–4 round it
      S.blankets.push({ x, y: yy, s: COAST.blanket, pat }); const sp = [[0, -b, 0], [0, b, 180], [-b, 0, 90], [b, 0, 270]];
      for (let j = 0; j < m; j++) seat(x + sp[j][0], yy + sp[j][1], sp[j][2], 'blanket', { i: S.blankets.length - 1 }); }
    if (u(k, 8) < 0.55) S.shade.push([x + 0.75, yy + 0.55, COAST.cols[Math.floor(u(k, 9) * COAST.cols.length)]]); }   // an umbrella beside it (beach.js: a prop)
  const H = P.head; for (let y = H[2] + 0.9; y < H[3] - 0.5; y += 1.4) { seat(H[1] - 0.4, y, 90, 'pier'); S.anglers.push(T.seats.length - 1); }   // anglers on the head
  T.beach = S;
}
function cityCoast(out) {   // cityBuildings (world_city.js), last: palms along the boardwalk, the pier's railings and the bollards at its root
  const B = CITYBEACH; if (!B) return; const P = B.pier, h = P.w / 2, r = COAST.rail, H = P.head, rail = (x0, x1, y0, y1) => out.push({ x0, x1, y0, y1, kind: 'rail', pier: true });
  for (let y = B.y0 + 2.5, k = 0; y < B.y1 - 1; y += COAST.palm, k++) { if (Math.abs(y - P.y) < h + 1.0) continue; const x = COAST.palmX;
    out.push({ x0: x - 0.1, x1: x + 0.1, y0: y - 0.1, y1: y + 0.1, kind: 'tree', r: 0.62, cx: x, cy: y, palm: 1 + (k % 3) }); }
  rail(COAST.root, H[0], P.y - h - r, P.y - h); rail(COAST.root, H[0], P.y + h, P.y + h + r);   // the deck from its root, then the head round
  rail(H[0] - r, H[1] + r, H[2] - r, H[2]); rail(H[0] - r, H[1] + r, H[3], H[3] + r); rail(H[1], H[1] + r, H[2] - r, H[3] + r);
  rail(H[0] - r, H[0], H[2] - r, P.y - h); rail(H[0] - r, H[0], P.y + h, H[3] + r);
  for (let k = 0; k < 4; k++) { const y = P.y - h + 0.06 + k * COAST.posts, p = COAST.post;   // bollards: a walker between them, never a car (0.42 b)
    out.push({ x0: COAST.root - p, x1: COAST.root + p, y0: y - p, y1: y + p, kind: 'post', bollard: true }); }
}
function coastLadders(dryFreeAt) {   // water_city.js cityLadders, first: the jetties' and the pier's ladders, the beach's exits (every 0.5 b of its shore)
  const out = [], L = (hz, e, s, t, o) => { const P = (a, b) => (hz ? [a, b] : [b, a]), foot = P(t, e + s * LADDERS.foot), top = P(t, e - s * LADDERS.top), [x, y] = P(t, e);
    if (dryFreeAt(...top)) out.push({ x, y, hz, s, foot, top, ...o }); };
  const C = CITYCOAST; for (const Q of CITY.water) { if (isSea(Q)) continue;   // where a river runs into the sea: one each side of its mouth (the ring's
    if (Q[3] >= CITY.H - 0.01) for (const x of [Q[0] - 1.5, Q[1] + 1.5]) L(true, C.top, 1, x, { mouth: true });   // bridge over it keeps the quay's
    if (Q[2] <= 0.01) for (const x of [Q[0] - 1.5, Q[1] + 1.5]) L(true, C.edge, -1, x, { mouth: true }); }   // own ladders away)
  L(true, C.wall[3], 1, (C.wall[0] + C.wall[1]) / 2, { mouth: true });   // the breakwater's head; on its basin side, midway between its sea side's
  for (let k = 1, d = C.wall[3] / Math.round(C.wall[3] / LADDERS.every); k * d < C.wall[3] - 1; k++) L(false, C.wall[0], -1, k * d, { mouth: true });   // (12 b apart)
  if (C.wall[3] - 1.5 > 0) L(false, C.wall[0], -1, C.wall[3] - 1.5, { mouth: true });
  if (C.gap) for (const y of [C.gap[0] - 1.5, C.gap[1] + 1.5]) { L(false, C.wall[1], 1, y, { mouth: true }); L(false, C.wall[0], -1, y, { mouth: true }); }   // by its gap
  if (CITYBEACH) L(true, C.beachY, -1, C.shore - 1.75, { mouth: true });   // the basin's corner under the beach (by the entrance: no swimmer torn between two ways)
  const M = CITYMARINA; if (M) for (const y of M.at) for (const s of [-1, 1]) L(true, y + s * M.w / 2, s, M.x1 - 0.6, { jetty: true });
  const B = CITYBEACH; if (B) { const P = B.pier, H = P.head, h = P.w / 2;
    for (const s of [-1, 1]) { L(true, s < 0 ? H[2] : H[3], s, (H[0] + H[1]) / 2 + 0.5, { pier: true }); L(true, P.y + s * h, s, B.x1 + 1.8, { pier: true }); }
    for (let y = B.y0 + 0.25; y < B.y1 - 0.2; y += COAST.exit) if (Math.abs(y - P.y) > h + 0.3) L(false, B.x1, 1, y, { beach: true }); }
  return out; }
// Z188 (Michał: „Samochód powinien ślizgać się po piasku — można się zakopać? Przy dużej prędkości chmura pyłu!”): how deep the sand is at a point —
// 0 off it (the boardwalk, the pier's planks, any street), 1 in the loose dry sand, less towards the boardwalk and on the wet sand by the water
function sandBox() {   // framework B (mats.js layer „piasek”): a box round every point sandAt gives sand, [x0, x1, y0, y1], or null
  const P = typeof wpSandBox === 'function' ? wpSandBox() : null; if (P) return P; const B = CITYBEACH; return B ? [B.walk, B.x1, B.y0, B.y1] : null; }
function sandAt(x, y) {
  if (MAPCAP.waterShapes) return wpSand(x, y);   // Z228: the map's beach polygon and the distance to its water (water_poly.js)
  const B = CITYBEACH; if (!B || x < B.walk || x > B.x1 || y < B.y0 || y > B.y1) return 0;
  if (Math.abs(y - B.pier.y) < B.pier.w / 2 && x > B.walk && x < COAST.root + 0.2) return 0;   // (the pier's walk over the sand: planks)
  if (x < B.walk + 0.8) return 0.4 + 0.6 * (x - B.walk) / 0.8; if (x <= B.wet) return 1; return 0.35;
}
