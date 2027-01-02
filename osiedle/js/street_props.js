// @furki rank=260 core
// @furki export=CITYPROPS,ZPROP,zpSpots,zpOK
// furki — Z246 (Michał 8.12: „W zatoce nie ma śmietników, arbuzów...”, OWN): the street props of a board from its own data (CITY.props).
// The classic estate has them on its few lots (props.js placeProps: bins that tumble and strew rubbish, melon crates that burst into melons,
// shopping carts; fields.js: hydrants a car or a shot breaks, a jet of water; world.js: phone booths and a kiosk); a data board places them by
// its districts and its places by name (MAPA-ZATOKA §2: no board's special case in the engine):
// - every: one bin (one hydrant) on so many b of a lot's kerb in a district of that kind — on the pavement by the kerb (0.18 / 0.2 b in),
//   ≥ 2.5 b off the lot's corners (the crossings), its kerb facing a street (not the water, not another lot);
// - beach: bins along the beach's inland edge (CITY.beach's second half, as bay.js's palms), in the sand;
// - groups: by name, a row of n things of one kind from a point (the market's melon stalls, the shops' carts, the promenade's bins);
// - booths, kiosks: phone booths and kiosks as the estate's boxes (world.js), by name — fixed boxes, into FIXED while the world is built.
// Every spot is checked (zpOK: in a lot or on the sand, dry, clear of the walls, trees and posts, of a diagonal street, a seat, a garden's drive or
// path, a base's gate and the rail's pillars) and a spot that fails slides along its side or is left out — the test counts what stands.
// A placed prop sleeps (p.sleep) until something moves it: stepProps (props.js) skips its walls' scan, which a resting prop clear of every wall
// would not change — ~150 of them cost the step what the 17 umbrellas did.
const ZPROP = { bin: 0.18, hydrant: 0.2, corner: 2.5, slide: [0, 1, -1, 2, -2, 3, -3], gap: 0.1, seat: 0.45, deco: 0.6, gate: 3, rail: 0.7,
  apart: 1.0, row: 0.08, find: [1.5, 0.1, 16], sand: 0.3, booth: [0.55, 3], hydMax: 31 };   // find: how far, in what steps and at how many angles a
// group's point looks for room; booth: a booth's or kiosk's middle ≥ 0.55 b off the kerb plus its half (off the walkers' line 0.3 b in), looked for ≤ 3 b
// round its point; hydMax: the network frame sends the broken hydrants as one 32-bit mask (multiplayer/town.mjs hyd) — no more than 31 on a board
const CITYPROPS = MAPCAP.city && MAPCAP.props ? CITY.props : null;
const ZPREST = !!CITYPROPS;   // a board with street props: its props fall asleep at rest and scan their walls through the grid (props.js stepProps)
const zpWalls = (p) => { const m = p.r + 1, ax = p.x + p.vx, ay = p.y + p.vy;   // the boxes a prop may meet this step: round its way, 1 b over (as pushOutFixed)
  return fixedNear(Math.min(p.x, ax) - m, Math.min(p.y, ay) - m, Math.max(p.x, ax) + m, Math.max(p.y, ay) + m); };
function zpRest(p, x, y) {   // props.js, walls last: a prop still and clear of every wall falls asleep there (a spinning bin first stops: |w| < 0.01)
  if (p.sleep || x !== p.x || y !== p.y || p.vx !== 0 || p.vy !== 0 || Math.abs(p.w) >= 0.01 || p.kind === 'ball') return;
  p.w = 0; p.sleep = true; p.sx = x; p.sy = y; }
let ZPSPOTS = null;   // the spots, once (the same for every world of the page)
const zpLot = (x, y) => LOTS.find((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1);
const zpRoad = (x, y) => x > 0 && y > 0 && x < WW && y < WH && !zpLot(x, y) && !inWater(x, y);   // past the kerb: a street
const zpBox = (x, y, q) => Math.hypot(Math.min(Math.max(x, q.x0), q.x1) - x, Math.min(Math.max(y, q.y0), q.y1) - y);   // from a point to a box
function zpOK(x, y, r, o = {}) {   // room for a thing of radius r at (x, y); o.sand: on the beach's sand (no lot); o.W: the world (its gates, the rail);
  // o.near: [x, y, reach] of what is placed already
  const l = zpLot(x, y);
  if (o.inset && l && Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < o.inset) return false;   // (off the kerb: a booth, a kiosk)
  if (o.sand ? l || !(wpSand(x, y) > ZPROP.sand) || CITYRUNS.some((R) => Math.abs((R.hz ? y : x) - R.c) < R.w / 2 + 1 && (R.hz ? x : y) > R.a - 2 && (R.hz ? x : y) < R.b + 2) : !l) return false;
  for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (inWater(x + dx, y + dy)) return false;
  const g = r + ZPROP.gap; for (const F of fixedNear(x - g, y - g, x + g, y + g)) if (zpBox(x, y, F) < g) return false;
  if (diagIn(x, y, 0.3)) return false;   // (diag.js: no prop on a diagonal street or its pavements)
  if (CITYCT && CITYCT.seats.some((s) => Math.hypot(s.x - x, s.y - y) < ZPROP.seat + r)) return false;
  if (CITYDECOR.some((q) => (q.k === 'drive' || q.k === 'path') && zpBox(x, y, q) < ZPROP.deco)) return false;   // (not in front of a garden's gate)
  if (o.W && Object.values(o.W.bases || {}).some((B) => B.gx != null && Math.hypot(B.gx - x, B.gy - y) < ZPROP.gate)) return false;
  if (o.W && RAIL && railPostsNear(x, y).some((p) => Math.hypot(p.x - x, p.y - y) < ZPROP.rail + r)) return false;
  return !(o.near && o.near.some(([px, py, pr]) => Math.hypot(px - x, py - y) < pr + r));
}
function zpPerim(l, s, inset) {   // the point s b round lot l's kerb (from its south-west corner, anticlockwise), inset b in; and one 1 b past the kerb
  const w = l.x1 - l.x0, h = l.y1 - l.y0, per = 2 * (w + h); s = ((s % per) + per) % per;
  const side = s < w ? 0 : s < w + h ? 1 : s < 2 * w + h ? 2 : 3, t = side === 0 ? s : side === 1 ? s - w : side === 2 ? s - w - h : s - 2 * w - h, len = side % 2 ? h : w;
  if (t < ZPROP.corner || t > len - ZPROP.corner) return null;   // (the corners: the crossings)
  if (side === 0) return [l.x0 + t, l.y0 + inset, l.x0 + t, l.y0 - 1];
  if (side === 1) return [l.x1 - inset, l.y0 + t, l.x1 + 1, l.y0 + t];
  if (side === 2) return [l.x1 - t, l.y1 - inset, l.x1 - t, l.y1 + 1];
  return [l.x0 + inset, l.y1 - t, l.x0 - 1, l.y1 - t];
}
function zpEvery(every, kind, inset, phase, near, W) {   // one thing of a kind on `every[district]` b of kerb round each lot of that district
  const out = [], r = kind === 'hydrant' ? JET.r : PROP[kind].r, reach = kind === 'hydrant' ? ZPROP.apart : 0.3;
  for (const l of LOTS) { const e = every && every[l.kind]; if (!e) continue;
    const per = 2 * (l.x1 - l.x0 + l.y1 - l.y0), u = u01(h32(246, Math.round(l.x0 * 10), Math.round(l.y0 * 10), Math.round(phase * 10))), n = Math.floor(per / e + u);
    for (let k = 0; k < n; k++) for (const d of ZPROP.slide) { const p = zpPerim(l, (k + phase + u * 0.5) / n * per + d, inset); if (!p || !zpRoad(p[2], p[3])) continue;
      if (!zpOK(p[0], p[1], r, { W, near })) continue; out.push([p[0], p[1]]); near.push([p[0], p[1], r + reach]); break; } }
  return out;
}
function zpBeach(B, near, W) {   // bins along the beach's inland edge, B.in b into the sand, every B.bin b (half a step off the palms)
  const P = CITY.beach, out = []; if (!P || !B) return out; const edge = P.slice(Math.floor(P.length / 2)), r = PROP.bin.r; let acc = B.bin / 2;
  for (let i = 0; i + 1 < edge.length; i++) { const [ax, ay] = edge[i], [bx, by] = edge[i + 1], d = Math.hypot(bx - ax, by - ay); if (!d) continue;
    const nx = -(by - ay) / d, ny = (bx - ax) / d;
    for (let s = (B.bin - acc) % B.bin; s < d; s += B.bin) { const x = ax + (bx - ax) * s / d + nx * B.in, y = ay + (by - ay) * s / d + ny * B.in;
      if (zpOK(x, y, r, { W, near, sand: true })) { out.push([x, y]); near.push([x, y, r + 0.3]); } }
    acc = (acc + d) % B.bin; }
  return out;
}
function zpFind(x0, y0, r, o) {   // the nearest room to a point (rings round it, o.far b at most), or null
  const [far0, step, n] = ZPROP.find, far = o.far || far0;
  for (let d = 0; d <= far + 1e-9; d += step) for (let k = 0; k < (d ? n : 1); k++) { const a = k / n * Math.PI * 2, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
    if (zpOK(x, y, r, o)) return [x, y]; }
  return null;
}
function zpGroup(G, near, W) {   // a row of G.n things of kind G.kind from each of its points, along G.axis (one that does not fit ends its row)
  const r = PROP[G.kind].r, pts = [], dx = G.axis === 'y' ? 0 : 1, dy = 1 - dx, o = { W, near, sand: !!G.sand };
  for (const [x, y] of G.at) { const s = zpFind(x, y, r, o); if (!s) continue;
    for (let k = 0; k < G.n; k++) { const px = s[0] + dx * k * (2 * r + ZPROP.row), py = s[1] + dy * k * (2 * r + ZPROP.row); if (k && !zpOK(px, py, r, o)) break;
      pts.push([px, py]); near.push([px, py, r + 0.02]); } }
  return { name: G.name, kind: G.kind, h: G.axis === 'y' ? 0 : 90, pts };
}
function zpSpots(W) {   // every spot of the board's props (W: the first world — its bases' gates, the rail; the same for every world)
  if (ZPSPOTS) return ZPSPOTS; const P = CITYPROPS, near = [];
  const groups = (P.groups || []).map((G) => zpGroup(G, near, W));   // (the named ones first: their places are chosen)
  const beach = zpBeach(P.beach, near, W), bins = zpEvery(P.every && P.every.bin, 'bin', ZPROP.bin, 0, near, W);
  const hydrants = zpEvery(P.every && P.every.hydrant, 'hydrant', ZPROP.hydrant, 0.5, near, W).slice(0, ZPROP.hydMax);
  return (ZPSPOTS = { groups, beach, bins, hydrants });
}
function cityProps(W) {   // world_city.js newCityWorld: the board's props into a new world, asleep where they stand; its hydrants
  const S = zpSpots(W), put = (kind, x, y, h) => { const p = addProp(W, kind, x, y, h); p.sleep = true; p.sx = x; p.sy = y; };
  for (const G of S.groups) for (const [x, y] of G.pts) put(G.kind, x, y, G.h);
  for (const [x, y] of [...S.beach, ...S.bins]) put('bin', x, y, 0);
  W.hydrants = S.hydrants.map(([x, y]) => ({ x, y, broken: false })); W.jets = [];
}
function cityBooths() {   // world.js, while FIXED is built: the board's phone booths and kiosks (the estate's boxes: 0.28 b and 1.2 b square)
  const out = [], near = [];
  for (const [list, kind, hw] of [[CITYPROPS.booths, 'booth', 0.14], [CITYPROPS.kiosks, 'kiosk', 0.6]]) for (const B of list || []) {
    const s = zpFind(B.at[0], B.at[1], hw * Math.SQRT2, { near, sand: !!B.sand, inset: ZPROP.booth[0] + hw, far: ZPROP.booth[1] }); if (!s) continue;
    out.push({ x0: s[0] - hw, y0: s[1] - hw, x1: s[0] + hw, y1: s[1] + hw, kind, place: B.name }); near.push([s[0], s[1], hw * Math.SQRT2 + 0.3]); }
  return out;
}
