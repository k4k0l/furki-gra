// @furki rank=250 core
// @furki export=BAY,BAYC,bayStacks,bayBox,bayCrane,bayStackH,bayCraneSlot,bayRoofs,bayDecks,bayHull
// furki — Z228 slice Z3 (MAPA-ZATOKA.md §3; Z194, Z200; OWN): what stands and moves by the water of „Miasto nad Zatoką” (map_zatoka_p.js →
// CITY.bay). Loaded before world.js: cityBuildings (world_city.js) calls bayBuild, world.js bayClear, roofs.js bayRoofs, newCityWorld bayWorld.
// - containers (Z200): stacks 1–4 high in the yards' rows (2.4 × 0.8 b each, 0.85 storey a container), a group of bays one obstacle (its height
//   the tallest stack's); the Zakłady quay's yard has a gantry crane on two rails (each rail a low wall: the yard is entered from its ends) that
//   takes the top container of one stack to another, one move every BAYC.move steps — a pure function of the step (bayCrane, bayStackH): every
//   player of a match sees the same crane and the same stacks; only the moved containers change place (each stays on a stack ≥ 1 high: the
//   obstacles never change);
// - the ship in the dry dock (Z194): its hull an obstacle in the dock's water, its deck two storeys up walked like the rail's platforms (roofs.js
//   ROOFNET: the deck its roof, the gangway its stairs — up from the quay with the arrows, never a car), the bridge-house at the stern;
// - the lighthouse on the headland (a round tower; its beam turns at night: view_bay.js), the marina's jetties (decks over the cove, a ladder at
//   each end) with motorboats and yachts to take (beach.js VT.SPEED / VT.YACHT), the beach's towels, blankets, umbrellas and palms along the
//   crescent (the seats of deptak.js's mode 'sit', the people beach.js's: they lie in the sun, wade at the waterline and get up for a car).
// Draws: h32 only (no W.R, no Math.random): the same bay for everyone, the town's other draws as they were.
const BAY = typeof CITY !== 'undefined' && CITY && CITY.bay ? CITY.bay : null;
const BAYC = { cL: 2.4, cW: 0.8, cH: 0.85, seed: 7741, rail: 0.18, move: 1100, extras: 2, craneH: 4.6, travel: 0.3, palm: 4.2, row: 2.4, sea: 0.45,
  cols: ['#b8432f', '#2f6e9e', '#d29a2a', '#3d7a4a', '#8a8f94', '#6a3f7a', '#c8c2b4', '#1f4f6e', '#c4622d'] };
let BAYBEACH = null;   // the beach's box and its walkers' lot (beach.js: its people)
const bayU = (...k) => u01(h32(BAYC.seed, ...k));
function bayStacks() {   // every stack: { x, y, along, h0 (its own containers), col, yard, crane }; the yards' obstacles: groups of bays
  if (bayStacks.c) return bayStacks.c; const S = [], G = [];
  BAY.yards.forEach((Y, yi) => { const ax = Y.along === 'x', lines = ax ? Y.rows : Y.cols, a0 = ax ? Y.x0 : Y.y0, a1 = ax ? Y.x1 : Y.y1, n = Math.floor((a1 - a0) / Y.bay);
    const bands = []; for (const q of lines) { const b = bands[bands.length - 1]; if (b && q - b[b.length - 1] < BAYC.cW + 0.35) b.push(q); else bands.push([q]); }
    for (let k = 0; k < n; k++) { if (k % (Y.group + 1) === Y.group) continue;   // an aisle after each group of bays
      const t = a0 + (k + 0.5) * Y.bay, grp = Math.floor(k / (Y.group + 1));
      bands.forEach((band, bi) => { let g = G.find((q) => q.yi === yi && q.grp === grp && q.bi === bi); if (!g) G.push((g = { yi, grp, bi, ix: [] }));
        for (const q of band) { const i = S.length, u = bayU(yi, k, Math.round(q * 10)), h0 = 1 + Math.floor(u * (Y.crane ? 2 : 4));
          S.push({ x: ax ? t : q, y: ax ? q : t, along: Y.along, h0, col: BAYC.cols[Math.floor(bayU(yi, k, Math.round(q * 10), 1) * BAYC.cols.length)], yard: yi, crane: !!Y.crane });
          g.ix.push(i); } }); } });
  return (bayStacks.c = { S, G }); }
const bayBox = (s) => (s.along === 'x' ? { x0: s.x - BAYC.cL / 2, x1: s.x + BAYC.cL / 2, y0: s.y - BAYC.cW / 2, y1: s.y + BAYC.cW / 2 }
  : { x0: s.x - BAYC.cW / 2, x1: s.x + BAYC.cW / 2, y0: s.y - BAYC.cL / 2, y1: s.y + BAYC.cL / 2 });
// ---- the gantry crane: move k takes extra container k % E from the stack it rests on to the next of its own list of stacks (bayCraneSlot)
const craneSlots = () => bayStacks().S.map((s, i) => i).filter((i) => bayStacks().S[i].crane);
function bayCraneSlot(j, m) {   // where extra j rests after m moves of its own
  const L = craneSlots(); if (!L.length) return -1; let i = Math.floor(bayU(77, j, m) * L.length);
  if (m > 0 && L[i] === bayCraneSlot(j, m - 1)) i = (i + 1) % L.length; return L[i]; }
const bayDone = (j, k) => (k > j ? Math.floor((k - 1 - j) / BAYC.extras) + 1 : 0);   // extra j's moves finished before move k
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
function bayCrane(t) {   // the crane at step t: { x (the gantry along its rails), y (the trolley), z (the hook's height), carry: { j, col } | null,
  // from, to (stack indices), up (the extra lifted off its stack: in the air)
  const L = craneSlots(); if (!L.length) return null; const S = bayStacks().S, T = BAYC.move, k = Math.floor(Math.max(0, t) / T), u = (Math.max(0, t) % T) / T;
  const j = k % BAYC.extras, c = bayDone(j, k), from = bayCraneSlot(j, c), to = bayCraneSlot(j, c + 1);
  const pj = (k + BAYC.extras - 1) % BAYC.extras, prev = k ? bayCraneSlot(pj, bayDone(pj, k - 1) + 1) : L[0];   // where the last move left the gantry
  const A = S[prev], B = S[from], Cc = S[to], top = (s, extra) => (S[s].h0 + extra) * BAYC.cH;   // a stack's top (extra: the extras on it)
  const on = (s) => { let n = 0; for (let q = 0; q < BAYC.extras; q++) { if (q === j) continue; const cq = bayDone(q, k); if (bayCraneSlot(q, cq) === s) n++; } return n; };
  const lerp = (P, Q, w) => [P.x + (Q.x - P.x) * w, P.y + (Q.y - P.y) * w], H = BAYC.craneH - 0.35, ph = [0.3, 0.38, 0.42, 0.5, 0.78, 0.86, 0.9];
  let x, y, z, up = false;
  if (u < ph[0]) { [x, y] = lerp(A, B, ease(u / ph[0])); z = H; }
  else if (u < ph[1]) { [x, y] = [B.x, B.y]; z = H + (top(from, on(from) + 1) - H) * ease((u - ph[0]) / (ph[1] - ph[0])); }
  else if (u < ph[2]) { [x, y] = [B.x, B.y]; z = top(from, on(from) + 1); up = u >= (ph[1] + ph[2]) / 2; }
  else if (u < ph[3]) { [x, y] = [B.x, B.y]; z = top(from, on(from) + 1) + (H - top(from, on(from) + 1)) * ease((u - ph[2]) / (ph[3] - ph[2])); up = true; }
  else if (u < ph[4]) { [x, y] = lerp(B, Cc, ease((u - ph[3]) / (ph[4] - ph[3]))); z = H; up = true; }
  else if (u < ph[5]) { [x, y] = [Cc.x, Cc.y]; z = H + (top(to, on(to) + 1) - H) * ease((u - ph[4]) / (ph[5] - ph[4])); up = true; }
  else if (u < ph[6]) { [x, y] = [Cc.x, Cc.y]; z = top(to, on(to) + 1); up = u < (ph[5] + ph[6]) / 2; }
  else { [x, y] = [Cc.x, Cc.y]; z = top(to, on(to) + 1) + (H - top(to, on(to) + 1)) * ease((u - ph[6]) / (1 - ph[6])); }
  return { x, y, z, from, to, up, j, landed: u >= (ph[5] + ph[6]) / 2, carry: up ? { j, col: BAYC.cols[(j * 3 + 2) % BAYC.cols.length] } : null };
}
function bayStackH(t) {   // every stack's height at step t (in containers): its own and the extras resting on it (not the one in the air)
  const S = bayStacks().S, H = S.map((s) => s.h0), C = bayCrane(t); if (!C) return H; const k = Math.floor(Math.max(0, t) / BAYC.move);
  for (let q = 0; q < BAYC.extras; q++) { if (q === C.j) { if (C.up) continue; H[C.landed ? C.to : C.from]++; continue; } H[bayCraneSlot(q, bayDone(q, k))]++; }
  return H; }
// ---- the static parts: obstacles, the ship, the lighthouse, palms; the beach's spots
function bayBuild(out, M) {   // cityBuildings (world_city.js), last: nothing of the town's stands where the bay's things do; then theirs
  const B = M.bay, Sh = B.ship, [hx0, hx1, hy0, hy1] = Sh.hull, keep = [];
  const S = bayStacks(), boxes = S.G.map((g) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, h = 0;
    for (const i of g.ix) { const q = bayBox(S.S[i]); x0 = Math.min(x0, q.x0); x1 = Math.max(x1, q.x1); y0 = Math.min(y0, q.y0); y1 = Math.max(y1, q.y1); h = Math.max(h, S.S[i].h0); }
    return { x0, x1, y0, y1, kind: 'cont', ix: g.ix, bh: (h + (S.S[g.ix[0]].crane ? BAYC.extras : 0)) * BAYC.cH }; });
  const Yc = B.yards.find((Y) => Y.crane), rails = Yc ? Yc.rails.map((y) => ({ x0: Yc.x0 - 1, x1: Yc.x1 + 1, y0: y - BAYC.rail / 2, y1: y + BAYC.rail / 2, kind: 'crail', bh: 0.12 })) : [];
  const L = B.lighthouse, tower = { x0: L.x - L.r, x1: L.x + L.r, y0: L.y - L.r, y1: L.y + L.r, kind: 'lhouse', cx: L.x, cy: L.y, r: L.r, bh: L.h };
  const ship = { x0: hx0, x1: hx1, y0: hy0, y1: hy1, kind: 'ship', bh: Sh.houseH, deck: Sh.deck, name: Sh.name };
  const clear = [...boxes, ...rails, tower, ship, { x0: Sh.gang.x0 - 0.6, x1: hx0, y0: Sh.gang.y - 1.2, y1: Sh.gang.y + 1.2 },
    ...(Yc ? [{ x0: Yc.x0 - 1, x1: Yc.x1 + 1, y0: Yc.rails[0], y1: Yc.rails[1] }] : [])];
  bayClearOf(out, clear); bayOffSand(out); bayFronts(out); out.push(...boxes, ...rails, tower, ship, ...bayPalms(out)); bayBeachSpots();
  BAY.clear = clear; }
function bayClearOf(A, clear) {   // takes out of A what stands on any of the rectangles (buildings, trees, posts — never the bay's own)
  for (let i = A.length - 1; i >= 0; i--) { const F = A[i]; if (F.bh != null || F.kind === 'rail') continue;
    if (clear.some((q) => F.x0 < q.x1 + 0.2 && F.x1 > q.x0 - 0.2 && F.y0 < q.y1 + 0.2 && F.y1 > q.y0 - 0.2)) A.splice(i, 1); } }
function bayFronts(A) {   // a shop front whose wall a curve or the sand stepped back off every street (4.5 b, as cityBuildings chose it) goes
  for (const F of A) { if (!F.front) continue; const e = { S: F.y0, N: F.y1, W: F.x0, E: F.x1 }[F.front.side], hz = F.front.side === 'S' || F.front.side === 'N';
    if (!CITYRUNS.some((R) => R.hz === hz && Math.abs(R.c - e) < 4.5 + (R.o.med || 0) / 2)) delete F.front; } }
function bayOffSand(A) {   // a building reaching onto the beach's sand steps back to 0.6 b short of it (the headland's halls by the crescent)
  const P = CITY.beach; if (!P) return; const bx0 = Math.min(...P.map((p) => p[0])), by0 = Math.min(...P.map((p) => p[1])), by1 = Math.max(...P.map((p) => p[1]));
  for (const F of A) { if (F.kind !== 'building' || F.bh != null || F.x1 <= bx0 || F.y1 <= by0 || F.y0 >= by1) continue; let x1 = F.x1;   // (the beach's box first)
    for (let y = F.y0; y <= F.y1; y += 0.5) for (let x = Math.max(F.x0, bx0); x < x1; x += 0.25) if (wpInPoly(P, x, y)) { x1 = Math.min(x1, x - 0.6); break; }
    if (x1 < F.x1 && x1 - F.x0 >= 2) { F.x1 = x1; if (F.front && F.front.side === 'E') delete F.front; } } }   // (its front stepped back off its street)
const bayClear = (A) => { if (BAY && BAY.clear) bayClearOf(A, BAY.clear); };   // world.js: the trees placed after the buildings too
function bayPalms(out) {   // palms along the beach's inland edge (1.4 b into the sand), every BAYC.palm b, none in a building or on a street's band
  const P = CITY.beach, res = []; if (!P) return res; const half = Math.floor(P.length / 2), edge = P.slice(half);   // (its second half: the inland edge)
  let acc = 0; for (let i = 0; i + 1 < edge.length; i++) { const [ax, ay] = edge[i], [bx, by] = edge[i + 1], d = Math.hypot(bx - ax, by - ay); if (!d) continue;
    for (let s = (BAYC.palm - acc) % BAYC.palm; s < d; s += BAYC.palm) { const nx = -(by - ay) / d, ny = (bx - ax) / d, x = ax + (bx - ax) * s / d + nx * 1.4, y = ay + (by - ay) * s / d + ny * 1.4;
      if (!(wpSand(x, y) > 0.3) || out.some((F) => x > F.x0 - 0.5 && x < F.x1 + 0.5 && y > F.y0 - 0.5 && y < F.y1 + 0.5) || CITYRUNS.some((R) => Math.abs((R.hz ? y : x) - R.c) < R.w / 2 + 1
        && (R.hz ? x : y) > R.a - 2 && (R.hz ? x : y) < R.b + 2)) continue;
      res.push({ x0: x - 0.1, x1: x + 0.1, y0: y - 0.1, y1: y + 0.1, kind: 'tree', r: 0.62, cx: x, cy: y, palm: 1 + (res.length % 3) }); }
    acc = (acc + d) % BAYC.palm; }
  return res; }
function bayWater(x, y, nx, ny) {   // from a point on the sand along (nx, ny) to the waterline: the last dry point (null: none within 12 b)
  for (let d = 0; d < 12; d += 0.1) if (wpWet(x + nx * d, y + ny * d)) return d > 0 ? [x + nx * (d - 0.1), y + ny * (d - 0.1)] : null; return null; }
function bayBeachSpots() {   // towels, picnic blankets with 2–4 round them, umbrellas beside some — along the crescent's waterline, 2–5 b up the sand
  const P = CITY.beach; if (!P || typeof CITYCT === 'undefined') return; if (!CITYCT) CITYCT = { kam: [], dpt: null, yards: [], seats: [], posts: [], trees: [], beds: [] };
  const half = Math.floor(P.length / 2), sea = P.slice(0, half), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const rg = [[246, 80], [251, 118], [262, 147], [251.3, 118.4]], lot = { i: -1, j: -1, x0: 245.5, x1: 262.5, y0: 79.5, y1: 147.5, kind: 'nadmorze', beach: true, plaza: true, seats: [], rg };
  BAYBEACH = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), lot };
  const T = CITYCT, S = { lot, towels: [], blankets: [], shade: [], anglers: [], bay: true }, seat = (x, y, h, k, o) => { lot.seats.push(T.seats.length);
    T.seats.push({ x, y, h, k, lot, beach: true, ...o }); };
  let acc = 0, k = 0;
  for (let i = 0; i + 1 < sea.length; i++) { const [ax, ay] = sea[i], [bx, by] = sea[i + 1], d = Math.hypot(bx - ax, by - ay); if (!d) continue;
    const tx = (bx - ax) / d, ty = (by - ay) / d, nx = ty, ny = -tx;   // (nx, ny): out to sea (the polygon runs north along its sea side, land on its left)
    for (let s = (BAYC.row - acc) % BAYC.row; s < d; s += BAYC.row, k++) { const px = ax + tx * s, py = ay + ty * s, w = bayWater(px - nx * 6, py - ny * 6, nx, ny); if (!w) continue;
      const r = bayU(5, k, 0); if (r < 0.28) continue; const dep = 2 + bayU(5, k, 1) * 3, x = w[0] - nx * dep, y = w[1] - ny * dep, h = Math.atan2(nx, ny) / D2R;
      if (wpSand(x, y) < 1 || wpSand(x - nx * 1.2, y - ny * 1.2) < 0.4) continue; const wade = [w[0] - nx * BAYC.sea, w[1] - ny * BAYC.sea];
      if (r < 0.62) { const n = bayU(5, k, 3) < 0.5 ? 1 : 2;
        for (let j = 0; j < n; j++) { const qx = x + tx * j * 0.62, qy = y + ty * j * 0.62, col = COAST.cols[Math.floor(bayU(5, k, 4 + j) * COAST.cols.length)];
          S.towels.push({ x: qx, y: qy, h, col }); seat(qx, qy, h, 'towel', { i: S.towels.length - 1, sea: [wade[0] + tx * j * 0.62, wade[1] + ty * j * 0.62] }); } }
      else { const pat = COAST.pats[Math.floor(bayU(5, k, 6) * COAST.pats.length)], m = 2 + Math.floor(bayU(5, k, 7) * 3), b = COAST.blanket / 2 + 0.05;
        S.blankets.push({ x, y, s: COAST.blanket, pat }); const sp = [[0, -b, 0], [0, b, 180], [-b, 0, 90], [b, 0, 270]];
        for (let j = 0; j < m; j++) seat(x + sp[j][0], y + sp[j][1], sp[j][2], 'blanket', { i: S.blankets.length - 1, sea: wade }); }
      if (bayU(5, k, 8) < 0.55) S.shade.push([x + tx * 0.8 - nx * 0.5, y + ty * 0.8 - ny * 0.5, COAST.cols[Math.floor(bayU(5, k, 9) * COAST.cols.length)]]); }
    acc = (acc + d) % BAYC.row; }
  T.beach = S; }
const bayWading = (x, y) => !!BAYBEACH && !wpWet(x, y) && wpSand(x, y) > 0 && wpSand(x, y) < 0.5;   // (drawing: at the waterline, feet in the surf)
// ---- the ship's deck and gangway (roofs.js ROOFNET), the marina (world.js CITYW.decks, water_city.js ladders), the world's boats and umbrellas
function bayRoofs() {
  if (!BAY) return { rects: [], ladders: [] }; const Sh = BAY.ship, [hx0, hx1, hy0] = Sh.hull, g = Sh.gang, z = Sh.deck;
  const deck = { x0: hx0 + 0.12, x1: hx1 - 0.12, y0: hy0 + 0.9, y1: Sh.house[0], h: z, name: `pokład ${Sh.name}`, noFall: true, ship: true };
  const path = [{ x: g.x0, y: g.y, z: 0 }, { x: g.x0 + 0.7, y: g.y, z: 0 }, { x: hx0, y: g.y, z }, { x: g.x1, y: g.y, z }]; let len = 0;
  for (let i = 1; i < path.length; i++) len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  const L = { base: { x: g.x0, y: g.y }, top: { x: g.x1, y: g.y }, wall: { x: hx0, y: g.y, h: z }, path, len, dn: [-1, 0], gang: true,
    catch: { w: 0.6, foot: 1.1, deck: hx0 - g.x0 },   // Z354 (D550, roofs.js gangCatch): its half-width, the quay's edge (the dock from x 155), the hull's side
    upMsg: `jesteś na pokładzie ${Sh.name} — trapem zejdziesz na nabrzeże`, downMsg: 'zszedłeś z trapu na nabrzeże doku' };
  return { rects: [deck], ladders: [L] }; }
const bayHull = (x, y) => !!BAY && x > BAY.ship.hull[0] && x < BAY.ship.hull[1] && y > BAY.ship.hull[2] && y < BAY.ship.hull[3];   // Z354 (D551): no swimming through it
const bayDecks = () => (BAY ? BAY.marina.at.map((y) => ({ x0: BAY.marina.x0, x1: BAY.marina.x1, y0: y - BAY.marina.w / 2, y1: y + BAY.marina.w / 2, hz: true, kind: 'pier',
  jetty: true })) : []);
function bayLadders(dryFreeAt) {   // water_city.js cityLadders: a ladder at each jetty's end on both sides
  const out = [], M = BAY && BAY.marina; if (!M) return out;
  for (const y of M.at) for (const s of [-1, 1]) { const e = y + s * M.w / 2, t = M.x1 - 0.6, foot = [t, e + s * LADDERS.foot], top = [t, e - s * LADDERS.top];
    if (dryFreeAt(...top)) out.push({ x: t, y: e, hz: true, s, foot, top, jetty: true }); }
  return out; }
function bayWorld(W, mk) {   // newCityWorld: the marina's boats at their moorings, the beach's umbrellas
  const M = BAY.marina; M.at.forEach((y, j) => { for (const [id, x, s0] of M.moor) { const s = j % 2 ? -s0 : s0, T = VT[id], yy = y + s * (M.w / 2 + 0.12 + T.W / 2);
    W.veh.push({ ...mk(id, x, yy, 90), t: T, moor: [x, yy] }); } });
  if (CITYCT && CITYCT.beach && CITYCT.beach.bay) for (const [x, y, col] of CITYCT.beach.shade) addProp(W, 'umbrella', x, y).col = col; }
