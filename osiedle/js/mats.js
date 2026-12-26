// @furki rank=565 core
// @furki export=MATS,matDef,matGrid,matGround,matAt,matGrip
// furki — framework B, materials (PLAN-RAMY.md §3 B, D305): one answer to „what is here and what follows from it”, the ground's and the things'.
// A row: MATS.def(name, { grip, fx, track, sfx }) — grip: how a driven car's tyres hold on it (grip.js surfGrip, wies.js fieldStep, wheels.js
// dynStep; the numbers of v239's GRIP table, unchanged), fx: what a car throws up from it (drawing only: view_surfx.js, the one emitter), track and
// sfx: none yet (a row gets a field only with a customer). The simulation reads only grip, in the core, deterministically; the view reads fx and
// draws its dice from the view's own hash (never W.R nor W.pR). GRIP (grip.js) is MATS.grip: name → the same grip object.
// matAt(W, x, y, w): the material at a point — the static layers (MATL, below: the board's data, a grid of 4 b cells built once with the world,
// each cell listing the shapes that touch it in the layers' order) and the dynamic overlays: the wetness w (0–1; the host's from the rain's
// clock, grip.js wetOf; a network guest's from the host's frame, V.wet — town.mjs own[18]) fills the hollows' puddles (kaluza) and makes a bare
// road mokry. → { k (the row's name), d (depth 0–1), crop?, yard?, field? (a board's ground: wies.js fieldStep's own centre rules), wet } or null
// (dry asphalt, a pavement, a yard's paving). matGround(x, y, w): the layers alone (what wheels.js wheelGround and wies.js fieldStep read; the
// order and the predicates of v239's groundAt → sandAt → lawnAt, to the last digit: mats_test.js compares them point by point).
// inWater stays its own fast predicate (world.js: 100 callers); ruralAt (the countryside's share of the town's traffic and walkers) and the fresh
// concrete (concrete.js wetAt: every vehicle, its own rule) are not materials with a customer here (D306).
const MATS = { rows: {}, grip: {}, cell: 4, G: null };
function matDef(name, row) {   // a row; its grip object is shared with MATS.grip (GRIP) — the same numbers, the same object
  if (MATS.rows[name]) throw new Error('MATS.def: ' + name + ' twice');
  MATS.rows[name] = row; if (row.grip) MATS.grip[name] = row.grip; return row; }
MATS.def = matDef;
const FXPUFF = { kind: 'puff', n: 2, sp: 0.25, jit: 0.02 };   // fx „puff”: a dust cloud — n puffs a step at v, sp of the speed thrown back, jit across
// Z240 (grip.js, D150): „piasek” the beach's loose sand (Z188's numbers), „mokry” any ground but the sand while it is wet.
matDef('piasek', { grip: { slide: 0.55, drag: 0.026, brake: 1 }, fx: { roll: { ...FXPUFF, pal: 'sand', col: ['#f6ecd4', '#eadcb8', '#d8c8a0'], v: 0.2, life: 34,
  r0: 0.14, grow: 0.022, a: 0.62, spin: 0.045 } } });   // (Z188, Z257, Z260: the dust cloud over dustV, a plume dug in)
matDef('mokry', { grip: { slide: 0.2, drag: 0, brake: 0.7 }, fx: { roll: { kind: 'mist', pal: 'spray', col: ['#d6e2f4', '#c4d4ec', '#eef4fc'], v: 0.25, rain: 0.3, n: 2,
  life: 10 } } });   // (Z218: a fine spray behind a fast car in the rain)
// Z240 steps 2–3 (D175): a board's fields and dirt roads; wet: [the row it goes to as the ground gets wet, how far at w = 1]
const FXSOIL = { roll: { ...FXPUFF, pal: 'soil', col: ['#a07a4e', '#967046', '#86643e'], v: 0.16, life: 30, r0: 0.12, grow: 0.02, a: 0.5, spin: 0.06 } };   // (Z240: brown dust)
matDef('pole', { grip: { slide: 0.42, drag: 0.022, brake: 0.75, spin: 0.35 }, wet: ['bloto', 0.6], fx: FXSOIL });
matDef('grunt', { grip: { slide: 0.12, drag: 0.006, brake: 0.9, spin: 0.85 }, wet: ['bloto', 1], fx: FXSOIL });
matDef('bloto', { grip: { slide: 0.62, drag: 0.034, brake: 0.55, spin: 0.16 }, fx: { roll: { kind: 'dots', pal: 'mud', col: ['#5a3e24', '#6e4c2c', '#4a3220', '#7a5a38'],
  p: 0.3, pv: 2, n: 5, nv: 40, life: 30 } } });   // (Z309: „Jazda po błocie pierdzi brązowymi kropkami”)
matDef('kaluza', { grip: { slide: 0.5, drag: 0.07, brake: 0.6, spin: 0.25 }, fx: { roll: { kind: 'needles', pal: 'water', col: ['#9fd0f0', '#6fb0e0', '#d8f0ff', '#4a90c8'],
  first: 30, most: 10, nv: 60, life: 24 } } });   // (Z309: „Najechanie na kałużę lawinę niebieskich igiełek”)
matDef('trawa', { grip: { slide: 0.15, drag: 0.012, brake: 0.8 } });   // Z301 (D266, wheels.js): a lawn — less grip than asphalt, more than sand
// the things a car goes into (Z309, D307): no grip of theirs — only what flies off them (view_surfx.js)
const FXLEAF = ['#3f7a2e', '#5f9a3a', '#2e5a22', '#86b04a', '#a8c45a'];
matDef('zywoplot', { fx: { hit: { kind: 'burst', pal: 'leaf', col: FXLEAF, n: 46, life: 34 }, push: { kind: 'burst', pal: 'leaf', col: FXLEAF, n: 4, life: 26 } } });   // (a hedge
// torn through: „deszcz zielonych listków”; pushed: a trickle)
matDef('siano', { fx: { hit: { kind: 'burst', pal: 'straw', col: ['#e8c860', '#d8b040', '#f2dc8a', '#c09a3a'], n: 70, again: 8, life: 40 } } });   // (a haystack, a bale:
// „deszcz żółtych igiełek”)
function matGrip(g, w) {   // the grip of the ground g at wetness w: a dirt road goes to mud, a field 60 % of the way (v239's wies.js groundMat)
  const R = MATS.rows[g.k], A = R.grip; if (!R.wet) return A; const B = MATS.grip[R.wet[0]], t = R.wet[1] * w;
  return { slide: A.slide + (B.slide - A.slide) * t, drag: A.drag + (B.drag - A.drag) * t, brake: A.brake + (B.brake - A.brake) * t, spin: A.spin + (B.spin - A.spin) * t }; }
// ---- the static layers, in their order (the first hit wins): each { k, on() — the board and its switches, now; shapes() — once with the
// world, each with its box x0 x1 y0 y1; at(x, y, w, s) → a hit or null }. The ground of a board with fields or dirt roads (wies.js) first —
// a pigs' wallow, a puddle in a hollow (only while wet), a dirt road or the yard, a field (none on the airfield's paved parts) — then the beach's
// sand, then the grass (lawns, parks off their paths, a village's lots, the pitch: wheels.js lawnRects).
const MATSTOP = { k: 'asfalt' };   // Z340: a street — no field ground (the layers marked soil) under it; the sand and the grass as before
const matBox = (x0, x1, y0, y1, o) => ({ x0, x1, y0, y1, o });
const matFields = () => !!WGROUND && WIES.grip;
const MATL = [
  { k: 'bloto', on: () => matFields() && typeof PIGS !== 'undefined',   // Z307: a wallow — mud in any weather (pigs.js pigMud)
    shapes: () => (typeof ZOOMAP !== 'undefined' && ZOOMAP && ZOOMAP.wallows ? ZOOMAP.wallows.map((q) => matBox(q.x - q.r, q.x + q.r, q.y - q.r, q.y + q.r, q)) : []),
    at: (x, y, w, s) => { const q = s.o; return Math.abs(x - q.x) < q.r && Math.abs(y - q.y) < q.r && Math.hypot(x - q.x, y - q.y) < q.r ? { k: 'bloto', d: 1, field: true } : null; } },
  { k: 'asfalt', on: matFields,   // Z340 (D483): a street's carriageway — asphalt over any field ground (wies.js asphaltAt; no dust, no field grip)
    shapes: () => (WGROUND ? CITYRUNS.map((R) => { const r = R.w / 2; return R.hz ? matBox(R.a - r, R.b + r, R.c - r, R.c + r, R) : matBox(R.c - r, R.c + r, R.a - r, R.b + r, R); }) : []),
    at: (x, y, w, s) => (x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1 ? MATSTOP : null) },
  { k: 'kaluza', on: matFields, soil: true,   // a hollow while the ground is wet: wider and deeper the wetter, deeper towards its middle
    shapes: () => (WGROUND ? WGROUND.hollows.map((h) => matBox(h[0] - h[2], h[0] + h[2], h[1] - h[2], h[1] + h[2], h)) : []),
    at: (x, y, w, s) => { if (!(w > 0)) return null; const [hx, hy, r] = s.o, R = r * (WIES.puddle[0] + (WIES.puddle[1] - WIES.puddle[0]) * w), d = Math.hypot(x - hx, y - hy);
      return d < R ? { k: 'kaluza', d: w * Math.min(1, 1.6 * (1 - d / R)), field: true } : null; } },
  { k: 'grunt', on: matFields, soil: true,   // a dirt road, the farm's yard (Z277: not on the airfield's paved parts)
    shapes: () => (WGROUND ? [...WGROUND.segs.map((q) => { const xs = [q.a[0], q.b[0]], ys = [q.a[1], q.b[1]];
      return matBox(Math.min(...xs) - q.hw, Math.max(...xs) + q.hw, Math.min(...ys) - q.hw, Math.max(...ys) + q.hw, q); }),
    ...(WGROUND.yard ? [matBox(...WGROUND.yard, 'yard')] : [])] : []),
    at: (x, y, w, s) => { if (MAPCAP.airfield && airHard(x, y)) return null;
      if (s.o === 'yard') return inR(x, y, WGROUND.yard) ? { k: 'grunt', d: 1, yard: true, field: true } : null;
      return segD(x, y, s.o.a, s.o.b) < s.o.hw ? { k: 'grunt', d: 1, field: true } : null; } },
  { k: 'pole', on: matFields, soil: true,   // a field: a meadow half as deep
    shapes: () => (WGROUND ? WGROUND.fields.map((F) => matBox(...F.rect, F)) : []),
    at: (x, y, w, s) => { if (MAPCAP.airfield && airHard(x, y)) return null; const F = s.o;
      return inR(x, y, F.rect) ? { k: 'pole', d: F.crop === 'laka' ? 0.5 : 1, crop: F.crop, field: true } : null; } },
  { k: 'piasek', on: () => MAPCAP.beach && SAND.on,   // Z188, Z228: the beach's sand (coast.js sandAt: its depth)
    shapes: () => { const b = sandBox(); return b ? [matBox(...b, null)] : []; },
    at: (x, y) => { const d = sandAt(x, y); return d > 0 ? { k: 'piasek', d } : null; } },
  { k: 'trawa', on: () => true,   // Z301: grass (wheels.js lawnRects; a park's cross of paths is no grass)
    shapes: () => lawnRects().map((q) => matBox(q.x0, q.x1, q.y0, q.y1, q)),
    at: (x, y, w, s) => { const q = s.o; return x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 && !(q.path && (Math.abs(x - q.path[0]) < 0.3 || Math.abs(y - q.path[1]) < 0.3))
      ? { k: 'trawa', d: 1 } : null; } }];
function matGrid() {   // the static layers' grid, built once with the world (again only if the world's lots or the animals' map were built anew)
  const G0 = MATS.G, zm = typeof ZOOMAP !== 'undefined' ? ZOOMAP : null;   // (the sand's box: coast.js sandBox)
  if (G0 && G0.n0 === LOTS.length && G0.zm === zm && G0.wall === (zm && zm.wallows)) return G0;
  const C = MATS.cell, E = []; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  MATL.forEach((L, li) => { for (const s of L.shapes()) { E.push([li, s]); x0 = Math.min(x0, s.x0); x1 = Math.max(x1, s.x1); y0 = Math.min(y0, s.y0); y1 = Math.max(y1, s.y1); } });
  const nx = E.length ? Math.floor((x1 - x0) / C) + 1 : 0, ny = E.length ? Math.floor((y1 - y0) / C) + 1 : 0, cells = Array.from({ length: nx * ny }, () => []);
  for (const e of E) { const s = e[1];   // (the layers' order, then the shapes' — each cell's list is in it)
    for (let j = Math.floor((s.y0 - y0) / C); j <= Math.floor((s.y1 - y0) / C); j++) for (let i = Math.floor((s.x0 - x0) / C); i <= Math.floor((s.x1 - x0) / C); i++) cells[j * nx + i].push(e); }
  return (MATS.G = { n0: LOTS.length, zm, wall: zm && zm.wallows, x0, y0, nx, ny, cells, n: E.length }); }
function matGround(x, y, w = 0) {   // the static layers at (x, y): the first hit, or null
  const G = matGrid(), i = Math.floor((x - G.x0) / MATS.cell), j = Math.floor((y - G.y0) / MATS.cell);
  if (!(i >= 0 && j >= 0 && i < G.nx && j < G.ny)) return null; let off = -1, paved = false;
  for (const [li, s] of G.cells[j * G.nx + i]) { if (li === off || (paved && MATL[li].soil)) continue; const L = MATL[li]; if (!L.on()) { off = li; continue; }
    const h = L.at(x, y, w, s); if (h === MATSTOP) paved = true; else if (h) return h; }
  return null; }
function matAt(W, x, y, w) {   // the material at (x, y): the layers, then the wet road's overlay (w: the wetness; none given — the host's, grip.js wetOf)
  const wet = w != null ? w : W && typeof wetOf === 'function' ? wetOf(W) : 0, g = matGround(x, y, wet);
  const o = W && typeof POG === 'object' && POG.on && !(g && g.field) ? pogAt(W, x, y) : null; if (o) { o.wet = wet; return o; }   // M10 (D701): snow, a flooded underpass
  if (g) { g.wet = wet; return g; } return wet > 0 ? { k: 'mokry', d: wet, wet } : null; }
