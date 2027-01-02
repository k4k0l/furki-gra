// @furki rank=1210 core
// @furki export=WH,botMapOf
// furki bots — AI-B2 (MANIFEST-AI §5.3, mapapi): what a bot may know of the map before it plays, as a human does — the buildings (FIXED),
// the lots, the streets, the water, the crate spots, the viaduct, the fire escapes and the game's rules (speeds, turning, weapons). Built once
// per map from the world's own tables and deep-frozen; the brain reads it from the Percept and never touches the world. D83 (OWN, until
// AI-B3's furki-AAS): a 0.5 b walk grid in one string — '1' a cell a building touches (with the walker's 0.1 b), the map's edge, the foot of
// a fire escape (walk into it and you are on the stairs) or the car wash's brushes (they spin you, K21); '2' water; '5' ground within 0.35 b of water (a walker keeps off the quay's edge);
// '3' a viaduct ramp (up there you are on level 1); '4' the deck's square (level 1 on it, 0 under it); '6' the same with a pillar below.
// AI-B3 (D100): the carriageways (bands; per cell bv/bh — the street a cell is on, across and along) and the passages the grid shuts (portals).
const BOTMAP = { cell: 0.5, margin: 0.1, bucket: 2, quay: 0.35, ladder: 0.6 };
let botMapCache = null;
function botFreeze(o) { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const k of Object.keys(o)) botFreeze(o[k]); } return o; }
function botSpans() {   // the viaducts' raised bands [x0, y0, x1, y1] (the estate's one, the town's flyovers) and the town's pillars under them
  if (!MAPCAP.city) return { bands: [[VIA.x - ROAD / 2, VIA.y - ROAD / 2 - LEVEL.ramp, VIA.x + ROAD / 2, VIA.y + ROAD / 2 + LEVEL.ramp]], posts: [] };
  const bands = [], posts = []; for (const S of FLY) { bands.push(S.hz ? [S.f0, S.c - S.w / 2, S.f1, S.c + S.w / 2] : [S.c - S.w / 2, S.f0, S.c + S.w / 2, S.f1]);
    for (const p of S.pillars || []) { const F = flyPost(S, p); posts.push([F.x0, F.y0, F.x1, F.y1]); } }
  return { bands, posts }; }
function botMapOf(W) {   // the frozen static map for this world's map (cached: the same for every bot and every step)
  const nc = (W.crates || []).length, C = botMapCache;   // (FIXED changes only when a window or the gate breaks or is put back: its length or its last one)
  if (C && C.n === FIXED.length && C.last === FIXED[FIXED.length - 1] && C.nc === nc && C.id === MAPID) return C.M;
  const key = MAPID + ':' + WW + 'x' + WH + ':' + FIXED.length + ':' + nc;
  const cs = BOTMAP.cell, nx = Math.ceil(WW / cs), ny = Math.ceil(WH / cs), g = new Uint8Array(nx * ny), m = BOTMAP.margin;
  const mark = (x0, y0, x1, y1, v, keep) => { const i0 = Math.max(0, Math.floor(x0 / cs)), i1 = Math.min(nx - 1, Math.floor(x1 / cs));
    const j0 = Math.max(0, Math.floor(y0 / cs)), j1 = Math.min(ny - 1, Math.floor(y1 / cs));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!keep || !g[j * nx + i]) g[j * nx + i] = v; };
  for (const F of FIXED) mark(F.x0 - m, F.y0 - m, F.x1 + m, F.y1 + m, 1);   // every cell the rectangle (and the walker's margin) touches
  if (MAPCAP.city && typeof ppList === 'function') for (const U of ppList()) for (const [s0, s1] of [[U.sA - 0.4, U.cum[2]], [U.cum[3], U.sB + 0.4]])   // Z125 (zboty,
    for (let t = s0; t <= s1; t += 0.2) { const q = ppAt(U, t), r = PRZEJ.hw + m; mark(q.x - r, q.y - r, q.x + r, q.y + r, 1); }   // D1413): an underpass's stairs —
  // walked into, they take you down (przejscie.js ppEnter); a bot walks round them (in one by chance it walks on and out: bot_brain.js)
  const wet = MAPCAP.city ? (MAPCAP.waterShapes ? WPOLY.boxes : CITYW.water) : [{ x0: 0, x1: WW, y0: RIVER.y0, y1: RIVER.y1 }], q = BOTMAP.quay;   // where water can be (then the exact test)
  for (const Q of wet) for (let j = Math.max(0, Math.floor((Q.y0 - 1) / cs)); j <= Math.min(ny - 1, Math.floor((Q.y1 + 1) / cs)); j++)
    for (let i = Math.max(0, Math.floor((Q.x0 - 1) / cs)); i <= Math.min(nx - 1, Math.floor((Q.x1 + 1) / cs)); i++) { const k = j * nx + i, x = (i + 0.5) * cs, y = (j + 0.5) * cs;
      if (g[k] === 1) continue; if (inWater(x, y)) g[k] = 2; else if (inWater(x + q, y) || inWater(x - q, y) || inWater(x, y + q) || inWater(x, y - q)) g[k] = 5; }
  const SP = botSpans();   // the viaducts: the code of each cell of a raised band by its centre (walls and buildings stay '1')
  for (const [x0, y0, x1, y1] of SP.bands) for (let j = Math.max(0, Math.floor(y0 / cs)); j <= Math.min(ny - 1, Math.floor(y1 / cs)); j++)
    for (let i = Math.max(0, Math.floor(x0 / cs)); i <= Math.min(nx - 1, Math.floor(x1 / cs)); i++) { const k = j * nx + i, x = (i + 0.5) * cs, y = (j + 0.5) * cs;
      if (g[k] === 1 || !onVia(x, y)) continue; g[k] = inViaSquare(x, y) ? 4 : 3; }
  for (const [x0, y0, x1, y1] of SP.posts) for (let j = Math.max(0, Math.floor((y0 - m) / cs)); j <= Math.min(ny - 1, Math.floor((y1 + m) / cs)); j++)
    for (let i = Math.max(0, Math.floor((x0 - m) / cs)); i <= Math.min(nx - 1, Math.floor((x1 + m) / cs)); i++) if (g[j * nx + i] === 4) g[j * nx + i] = 6;
  const ladders = ROOFNET.ladders.map((L) => ({ path: L.path.map((p) => [p.x, p.y, p.z]), base: [L.base.x, L.base.y], top: [L.top.x, L.top.y],
    out: Math.sign(L.base.x - L.wall.x) || 1 }));
  for (const L of ladders) { const r = BOTMAP.ladder; for (let j = Math.floor((L.base[1] - r) / cs); j <= Math.floor((L.base[1] + r) / cs); j++)
    for (let i = Math.floor((L.base[0] - r) / cs); i <= Math.floor((L.base[0] + r) / cs); i++)
      if (i >= 0 && j >= 0 && i < nx && j < ny && Math.hypot((i + 0.5) * cs - L.base[0], (j + 0.5) * cs - L.base[1]) < r) g[j * nx + i] = 1; }   // (the stairs' foot)
  const wash = MAPCAP.city ? null : [WASH.brush[0] - 0.12, WASH.y0, WASH.brush[1] + 0.12, WASH.y1];   // K21: the car wash's brushes spin a walker round (Z39)
  if (wash) mark(wash[0], wash[1], wash[2], wash[3], 1);
  for (let i = 0; i < nx; i++) { g[i] = g[i] || 1; g[(ny - 1) * nx + i] = g[(ny - 1) * nx + i] || 1; }   // the map's edge
  for (let j = 0; j < ny; j++) { g[j * nx] = g[j * nx] || 1; g[j * nx + nx - 1] = g[j * nx + nx - 1] || 1; }
  let grid = ''; for (let k = 0; k < g.length; k += 4096) grid += String.fromCharCode(...g.subarray(k, k + 4096).map((v) => v + 48));
  const rects = FIXED.map((F) => [F.x0, F.y0, F.x1, F.y1]), bk = BOTMAP.bucket, bx = Math.ceil(WW / bk), buckets = {};   // FIXED by 2 b squares
  rects.forEach((r, k) => { for (let j = Math.floor(r[1] / bk); j <= Math.floor(r[3] / bk); j++) for (let i = Math.floor(r[0] / bk); i <= Math.floor(r[2] / bk); i++)
    (buckets[j * bx + i] = buckets[j * bx + i] || []).push(k); });
  const wpn = {}; for (const t of CRATE.types) { const w = WEAPON[t]; wpn[t] = { every: w.every, speed: w.speed, range: w.range, per: w.perCount, kind: w.kind,
    splash: w.splash || 0, s0: w.start ?? SHOT0 }; }
  const landings = MAPCAP.city ? (LADDERS.on ? cityLadders().map((l) => [l.x, l.y, 0, l.foot[0], l.foot[1]]) : [])   // Z210: the town's ladders (their feet)
    : SWIM.xs.flatMap((x) => [[x, RIVER.y0, -1], [x, RIVER.y1, 1]]);   // K6: the steps in the quay (the only way out of the river)
  const draw = MAPCAP.city ? null : [bridgeX(RIVER.draw) - ROAD / 2, RIVER.y0, bridgeX(RIVER.draw) + ROAD / 2, RIVER.y1];   // M3: the drawbridge (water while it is up)
  const bands = MAPCAP.city ? CITYRUNS.map((R) => { const w = roadCls(R.o).w / 2; return R.hz ? [R.a, R.c - w, R.b, R.c + w, 1] : [R.c - w, R.a, R.c + w, R.b, 0]; })
    : VROADS.map((x) => [x - ROAD / 2, 0, x + ROAD / 2, WH, 0]).concat(HROADS.map((y) => [0, y - ROAD / 2, WW, y + ROAD / 2, 1]));   // AI-B3: the carriageways
  const bv = new Uint16Array(nx * ny), bh = new Uint16Array(nx * ny);   // each cell's street (its index + 1) across and along: a junction is in two
  bands.forEach((B, k) => { const G = B[4] ? bh : bv; for (let j = Math.max(0, Math.floor(B[1] / cs)); j <= Math.min(ny - 1, Math.floor(B[3] / cs)); j++)
    for (let i = Math.max(0, Math.floor(B[0] / cs)); i <= Math.min(nx - 1, Math.floor(B[2] / cs)); i++) { const x = (i + 0.5) * cs, y = (j + 0.5) * cs;
      if (x >= B[0] && x <= B[2] && y >= B[1] && y <= B[3]) G[j * nx + i] = k + 1; } });
  const portals = []; if (!MAPCAP.city) { const N = courierGraph(), cell = (x, y) => g[Math.floor(y / cs) * nx + Math.floor(x / cs)];   // AI-B3: the people-only passages
    N.forEach((a, ia) => { for (const [ib] of a.n) { const b = N[ib]; if (ib <= ia || cell(a.x, a.y) === 1 || cell(b.x, b.y) === 1) continue;   // the grid shuts (K2's bollards,
      const k = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.1); let shut = false;   // the yard's gates): the courier's own edges there, walked exactly
      for (let s = 1; s < k && !shut; s++) shut = cell(a.x + (b.x - a.x) * s / k, a.y + (b.y - a.y) * s / k) === 1;
      if (shut && clearLine(a.x, a.y, b.x, b.y)) portals.push([a.x, a.y, b.x, b.y]); } }); }
  const str16 = (a) => { let o = ''; for (let k = 0; k < a.length; k += 4096) o += String.fromCharCode(...a.subarray(k, k + 4096)); return o; };
  const M = { key, w: WW, h: WH, city: !!MAPCAP.city, cell: cs, nx, ny, grid, rects, bk, bx, buckets, ladders, landings, draw, wash, bands: bands.map((B) => B.slice(0, 4)),
    bv: str16(bv), bh: str16(bh), portals,
    roofs: ROOFNET.rects.map((R) => [R.x0, R.y0, R.x1, R.y1, R.h]),
    hz: FIXED.map((F) => (F.kind === 'wall' || F.kind === 'fence' || F.kind === 'glass' || F.kind === 'tree' ? 0 : F.kind === 'gate' || F.kind === 'rail' ? F.h || 0
      : F.house && F.roofCol ? (F.h || 1) + 0.75 : F.h || 1)),   // v276c (D2110): each rectangle's drawn height — what hides a walker on a screen (bot_sight.js
    pers: [PERSP.E, VIEWF.on ? VIEWF.top : 1e9],   // botOccl; trees' crowns left out), and the camera's eye (model.js persS) — the rocket's guess (bot_rakieta.js)
    lots: LOTS.map((l) => [l.x0, l.y0, l.x1, l.y1]), crates: (W.crates || []).map((c) => [c.x, c.y, groundZ(c.x, c.y)]),
    roads: { v: VROADS.slice(), h: HROADS.slice(), via: MAPCAP.city ? null : [VIA.x, VIA.y] },   // (AI-B3: the viaduct's square is no junction — one street over the other)
    rules: { walk: WALK, back: WALK_BACK, turn: TURN, tap: 4, sprintK: SPRINT.k, sprintMin: SPRINT.min, stamMax: SPRINT.max, hopV: HOP.v, hopT: HOP.T,
      frame: [BOT_FRAME.w, BOT_FRAME.h], crateR: CRATE.r, respawn: CRATE.respawn, punch: CRATE.punchReach, fist: FIST.jab, kick: FIST.kick,
      types: CRATE.types.slice(), weapons: wpn, hitR: 0.15, rocketKill: 0.6, rocketKnock: 1.6, door: 0.7, swim: SWIM.spd, swimMax: SWIM.max } };
  botMapCache = { key, n: FIXED.length, last: FIXED[FIXED.length - 1], nc, id: MAPID, M: botFreeze(M) }; return botMapCache.M;
}
