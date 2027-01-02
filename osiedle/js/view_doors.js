// @furki rank=1810 view
// furki sandbox — Z205 (Michał 5.12, the scene „wieza-okna”: „Budynki bez wejść są trochę dziwne… Potrzeba drzwi to tu to tam — a czasem
// portali jak główne wejście. Biurowce na dolnym parterze też przecież mogą mieć sklepy, budki itp.”, OWN): entrances on the ground floor of
// the walls that face a street. A block of flats (large panels, balconies) has a door per stairwell — DOORS.stair apart from its seed, one at
// the wall's middle — under a small concrete canopy with the stairwell's number plate over it; a brick tenement a wooden gate with a transom
// and a plate beside it; a house one door with a step and a lamp; a hall or a base a steel door. A tower or an office block (glass, window
// grid) gets a main entrance on its longest street wall — a portal: glazed double doors under a wide canopy on two posts, three steps — and
// on its ground floor shopfronts (a shop's two windows, its glazed door and the fascia with its name) and kiosks' hatches under a sign.
// A wall is a street's where from the door the way out reaches a road or a square before a building, a fence, a wall or water. Never where
// another building, a booth or a post stands at the door, nor by a base's roller door (Z157), a station's or a fire escape's stairs (Z209),
// the estate's shop, car wash or respray bay, nor under a shop's awning (Z161): there the shop's own glazed door — at the wall's middle when
// the awning covers it, the spot Z204's pavement wear counts as the shop's door. Laid out once per building (h32 of its place: the same
// every frame and machine) as quads in the world; a frame puts their corners through the walls' own projection (they lean with the walls),
// only on the walls that face the eye, after the walls and before the roof (view_build.js), batched by colour: a few fills a building.
// Drawn when the windows are (STYLE.win). View only. on: false — v196's walls without doors.
const DOORS = { on: true, seed: 0xd005, reach: 9, wet: 3, road: 0.4, step: 0.1, stair: [3.4, 4.6], hall: 5.5, bay: 1.9, spot: 0.8, edge: 0.2, fills: 0 };
const DOORSOF = new WeakMap();
const DOORDIM = { stair: [0.38, 0.2], brama: [0.36, 0.14], house: [0.26, 0.16], steel: [0.27, 0.1], shopdoor: [0.24, 0.1], glassdoor: [0.24, 0.1], portal: [0.97, 0.56],
  shop: [0.84, 0.1], kiosk: [0.44, 0.14] };   // [half its width along the wall, how far it reaches out] in b
const DOORSHOP = [['APTEKA', '#2e7d4f'], ['KANTOR', '#1f4b8f'], ['PIEKARNIA', '#9a5b23'], ['KWIACIARNIA', '#a33a5a'], ['OPTYK', '#2f5f6f'], ['FRYZJER', '#6b3a7a'],
  ['KSIĘGARNIA', '#7a3a2a'], ['BANK', '#24486e'], ['SPOŻYWCZY', '#3f6b2a'], ['KAWIARNIA', '#6a4228'], ['ZEGARMISTRZ', '#4a4a4a'], ['RTV AGD', '#a8321e']];
const DOORKIOSK = [['RUCH', '#b8322a'], ['LOTTO', '#1f5aa6'], ['KEBAB', '#c46a1e'], ['KLUCZE', '#5a5a5a'], ['GAZETY', '#2f6f4f'], ['LODY', '#c0507a']];
const DOORLEAF = ['#8d9396', '#6b4a32', '#4f6650', '#7a2f2a'], DOORWIN = ['#5a7682', '#6f7d68', '#7d6c5a', '#58687a'];
const doorWall = (F, e) => (e % 2 ? [F.y0, F.y1] : [F.x0, F.x1]);   // e: 0 S, 1 E, 2 N, 3 W (view_build.js's walls); u runs along x (S, N) or y (E, W)
const doorPt = (F, e, u, d) => (e === 0 ? [u, F.y0 - d] : e === 1 ? [F.x1 + d, u] : e === 2 ? [u, F.y1 + d] : [F.x0 - d, u]);   // d out from the wall
const inBox = (Q, x, y) => x > Q.x0 && x < Q.x1 && y > Q.y0 && y < Q.y1;
const RAYSTOP = ['building', 'wall', 'fence', 'rail', 'baywall', 'glass', 'gate'];   // what ends the way out (a lamp post, a booth or a tree do not)
function doorClass(F) {   // which entrances a building gets (none: a garage, a silo, the estate's shop)
  if (F.kind !== 'building' || F.silo || F.shop || F.stop) return null; const fac = facadeOf(F);   // (Z268: a bus shelter — none)
  if (fac === 'garage' || fac === 'barn' || fac === 'church') return null; if (fac === 'house' || fac === 'chalupa') return 'house';   // (Z268: the village's)
  if (fac === 'hall' || fac === 'brickhall' || (typeof gatesOf === 'function' && gatesOf(F).length)) return 'steel';
  if (fac === 'glass' || fac === 'grid') return 'office'; if (!MAPCAP.city && (F.h || 1) <= 2) return 'steel';
  return fac === 'brick' && MAPCAP.city ? 'brama' : 'stair'; }   // (a brick block of flats on the estate: stairwells; a tenement in the town: a gate)
function doorNear(F) {   // what stands near F: the other solids, the lots, the boxes no door may reach into
  const r = DOORS.reach + 1, near = (Q) => Q.x1 > F.x0 - r && Q.x0 < F.x1 + r && Q.y1 > F.y0 - r && Q.y0 < F.y1 + r, keep = [];
  const grow = (Q, m) => Q && keep.push({ x0: Q.x0 - m, x1: Q.x1 + m, y0: Q.y0 - m, y1: Q.y1 + m });
  if (typeof W === 'object' && W && W.bases) for (const B of Object.values(W.bases)) if (B.door && B.bay) keep.push({ x0: B.bay.x0 - 0.35, x1: B.bay.x1 + 0.35,
    y0: Math.min(B.bay.y0, B.gy) - 0.6, y1: Math.max(B.bay.y1, B.gy) + 0.6 });   // Z157: a base's roller door and its bay
  for (const Q of [typeof WASH === 'object' && WASH, typeof SPRAY === 'object' && SPRAY]) grow(Q, 0.3);   // the car wash, the respray bay
  if (typeof SHOP === 'object' && SHOP) for (const Q of [SHOP.hall, SHOP.glass, SHOP.gate]) grow(Q, 0.4);   // K7: the estate's shop, its window and gate
  const lads = (typeof ROOFNET === 'object' && ROOFNET ? ROOFNET.ladders : []).concat(typeof RAIL === 'object' && RAIL ? RAIL.stairs : []);
  for (const L of lads) { const pts = (L.path || []).concat(L.wall ? [L.wall] : []);   // Z209: a station's stairs, a fire escape — along their whole way up
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
      grow({ x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) }, 0.5); } }
  return { solid: FIXED.filter((Q) => Q !== F && Q.kind !== 'tree' && near(Q)), lots: LOTS.filter(near), keep: keep.filter(near) }; }
function doorStreet(F, N, e, u) {   // the way out from the door: a road (0.4 b of it at least, not a seam between two lots) or a square, before
  let street = false, open = 0;   // a building, a fence, a wall or water — and no water within DOORS.wet of the wall (a quay's edge is no street)
  for (let d = 0.05; d <= Math.max(DOORS.reach, DOORS.wet) && !(street && d > DOORS.wet); d += DOORS.step) { const [x, y] = doorPt(F, e, u, d);
    if (inWater(x, y) || (!street && N.solid.some((Q) => RAYSTOP.includes(Q.kind) && inBox(Q, x, y)))) return false;
    const l = N.lots.find((q) => inBox(q, x, y)); open = !l && x > 0 && y > 0 && x < WW && y < WH ? open + DOORS.step : 0;
    if ((l && l.plaza) || open >= DOORS.road - 1e-9 || doorPark(x, y)) street = true; }
  return street; }
const doorPark = (x, y) => typeof MIEJSCA !== 'undefined' && MIEJSCA.some((M) => x > M.parking[0] && x < M.parking[1] && y > M.parking[2] && y < M.parking[3]);
// (v257, Z366: a big place's car park is a square before its building — miejsce.js; the mall's front faces it, its doors with it)
function doorFree(F, N, e, u, kind) {   // a door of this kind at u on wall e: on the wall, nothing at it, nothing it must keep off, a street before it
  const [hw, dd] = DOORDIM[kind], [u0, u1] = doorWall(F, e); if (u - hw < u0 + DOORS.edge || u + hw > u1 - DOORS.edge) return false;
  for (const t of [u - hw, u, u + hw]) for (const d of [0.06, dd / 2 + 0.03, dd + 0.06]) { const [x, y] = doorPt(F, e, t, d);
    if (inWater(x, y) || N.solid.some((Q) => inBox(Q, x, y)) || N.keep.some((Q) => inBox(Q, x, y))) return false; }
  return doorStreet(F, N, e, u); }
function awningSpan(F) {   // Z161: the stretch of the front's wall under its awning (view_style.js styleFront)
  const hz = F.front.side === 'S' || F.front.side === 'N', a0 = (hz ? F.x0 : F.y0) + 0.25; return [a0, Math.min((hz ? F.x1 : F.y1) - 0.25, a0 + 4)]; }
let DOORGRP = null;
function doorGroup(F) {   // Z225: a building cut in steps off the diagonal avenue (diag.js: each piece's dgOf the building it was cut from) is one
  // building for its entrances — the one it was cut from first, then its pieces in FIXED's order; any other building alone
  if (!DOORGRP) { DOORGRP = new Map(); for (const Q of FIXED) if (Q.dgOf) { if (!DOORGRP.has(Q.dgOf)) DOORGRP.set(Q.dgOf, [Q.dgOf]); DOORGRP.get(Q.dgOf).push(Q); } }
  return DOORGRP.get(F.dgOf || F) || [F]; }
function doorCtx(F) {   // a building's layout begun: its entrances' list (in DOORSOF), what stands near it, its seeds, the shop's own door
  const out = { items: [], quads: [], texts: [], sides: [false, false, false, false] }, cls = doorClass(F); DOORSOF.set(F, out); if (!cls) return { out, cls };
  const N = doorNear(F), hx = (k) => u01(h32(DOORS.seed, Math.round(F.x0 * 10), Math.round(F.y0 * 10), k)), pick = (L, k) => L[Math.floor(hx(k) * L.length) % L.length];
  const fe = F.front ? 'SENW'.indexOf(F.front.side) : -1, aw = F.front ? awningSpan(F) : null, mid = (e) => (doorWall(F, e)[0] + doorWall(F, e)[1]) / 2;
  const clear = (e, u, kind) => { const hw = DOORDIM[kind][0]; return !(kind !== 'shopdoor' && e === fe && u + hw > aw[0] - 0.1 && u - hw < aw[1] + 0.1)
    && !out.items.some((q) => q.e === e && Math.abs(q.u - u) < q.hw + hw + 0.15); };
  const add = (e, u, kind, o = {}) => { if (!clear(e, u, kind) || !doorFree(F, N, e, u, kind)) return false;
    out.items.push({ e, side: 'SENW'[e], u, kind, hw: DOORDIM[kind][0], dd: DOORDIM[kind][1], ...o }); return true; };
  const along = (e, sp, f) => { const [u0, u1] = doorWall(F, e), m = mid(e); for (let k = -Math.ceil((u1 - u0) / sp); k <= Math.ceil((u1 - u0) / sp); k++) f(m + k * sp, k); };
  if (F.front) { const m = mid(fe), c = m > aw[0] - 0.5 && m < aw[1] + 0.5 ? Math.min(Math.max(m, aw[0] + 0.3), aw[1] - 0.3) : (aw[0] + aw[1]) / 2;
    if (!add(fe, c, 'shopdoor') && MAPCAP.city && CITY.shapes) for (const d of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5]) if (add(fe, c + d, 'shopdoor')) break; }
  // (above: the shop's own door, under its awning — by the wall's middle when it can; Z228 Z6, the new board (CITY.shapes): where that spot is
  // taken — a station's stairs landing at a front in Stare Miasto — the nearest free spot under the awning; the old town's fronts all have theirs there)
  return { out, cls, hx, pick, fe, mid, add, along }; }
function doorPortal(c, e) {   // a main entrance on wall e, as near its middle as it fits
  const [u0, u1] = doorWall(c.F, e); for (let s = 0; s * 0.5 < (u1 - u0) / 3; s++) for (const o of s ? [s * 0.5, -s * 0.5] : [0]) if (c.add(e, c.mid(e) + o, 'portal')) return true;
  return false; }
function doorsOf(F) {   // the building's entrances, laid out once: { items: [{ e, side, u, kind, hw, … }], quads, texts, sides }
  if (DOORSOF.has(F)) return DOORSOF.get(F);
  const G = doorGroup(F), cs = G.map((P) => ({ ...doorCtx(P), F: P }));
  if (cs.some((c) => c.cls === 'office')) {   // the main entrance: on the longest street wall (of all its pieces, one for them all)
    const by = []; cs.forEach((c, i) => { if (c.cls === 'office') for (let e = 0; e < 4; e++) by.push({ c, i, e, len: doorWall(c.F, e)[1] - doorWall(c.F, e)[0], r: c.hx(4 + e) }); });
    by.sort((a, b) => b.len - a.len || a.i - b.i || a.r - b.r); for (const { c, e } of by) if (doorPortal(c, e)) break; }
  for (const c of cs) if (c.cls) doorRest(c.F, c);
  return DOORSOF.get(F); }
function doorRest(F, c) {   // the rest of its layout: by its class, then the shop front's spot, the stairwells' numbers, the shapes
  const { out, cls, hx, pick, fe, mid, add, along } = c;
  if (cls === 'stair' || cls === 'brama') { const sp = DOORS.stair[0] + (DOORS.stair[1] - DOORS.stair[0]) * hx(1); for (let e = 0; e < 4; e++) along(e, sp, (u) => add(e, u, cls)); }
  if (cls === 'house') for (let i = 0; i < 4; i++) { const e = (i + Math.floor(hx(2) * 4)) % 4, [u0, u1] = doorWall(F, e);   // one door, on the first street wall from its seed
    if (add(e, mid(e) + (hx(3) - 0.5) * 0.3 * (u1 - u0), 'house') || add(e, mid(e), 'house')) break; }
  if (cls === 'steel') { for (let e = 0; e < 4; e++) along(e, DOORS.hall, (u, k) => { if (hx(10 + e * 7 + k + 40) < 0.6) add(e, u, 'steel'); });
    for (let e = 0; e < 4 && !out.items.some((q) => q.kind === 'steel'); e++) add(e, mid(e), 'steel'); }   // (a hall has one at least)
  if (cls === 'office') for (let e = 0; e < 4; e++) along(e, DOORS.bay, (u, k) => { const r = hx(20 + e * 31 + k + 64), front = e === fe && k === 0;   // the shopfronts, one a bay
    if (front || r < 0.55) add(e, u, 'shop', { shop: pick(DOORSHOP, 90 + e * 13 + k + 32), win: pick(DOORWIN, 140 + e * 11 + k + 32) });
    else if (r < 0.8) add(e, u, 'kiosk', { shop: pick(DOORKIOSK, 190 + e * 17 + k + 32) }); });
  if (F.front && !out.items.some((q) => q.e === fe && Math.abs(q.u - mid(fe)) < DOORS.spot)) {   // Z204: its wear's spot (the front wall's middle) gets a door
    for (const o of [0, 0.3, -0.3, 0.6, -0.6]) if (add(fe, mid(fe) + o, 'glassdoor')) break; }
  const stairs = out.items.filter((q) => q.kind === 'stair' || q.kind === 'brama').sort((a, b) => a.e - b.e || a.u - b.u);
  stairs.forEach((q, i) => { q.n = String(i + 1); }); out.items.forEach((q, i) => { q.leaf = pick(DOORLEAF, 300 + i); doorShape(F, q, out); out.sides[q.e] = true; }); }
function doorShape(F, q, out) {   // a door's quads in the world: { e, o (the order: lower first), col, p: four [x, y, z] }; its texts
  const { e, u: c } = q, P = (a, d, z) => [...doorPt(F, e, c + a, d), z];
  const up = (o, col, a, b, za, zb, d = 0) => out.quads.push({ e, o, col, p: [P(a, d, za), P(b, d, za), P(b, d, zb), P(a, d, zb)] });   // upright, d out
  const flat = (o, col, a, b, z, da, db) => out.quads.push({ e, o, col, p: [P(a, da, z), P(b, da, z), P(b, db, z), P(a, db, z)] });   // level at height z
  const step = (o, a, b, z, d, top, face) => { up(o, face, a, b, Math.max(0, z - 0.04), z, d); flat(o + 1, top, a, b, z, 0, d); };
  const text = (kind, txt, col, a, z) => out.texts.push({ e, kind, txt, col, at: P(a, 0, z) });   // a board upright on the screen, its middle at (a, z)
  const k = q.kind;
  if (k === 'stair') { up(0, '#4b4640', -0.28, 0.28, 0, 0.76); up(1, q.leaf, -0.23, 0.23, 0.02, 0.72); up(2, '#33464f', -0.19, -0.02, 0.34, 0.66);
    up(2, '#33464f', 0.02, 0.19, 0.34, 0.66); up(4, '#1f4b8f', -0.1, 0.1, 0.88, 0.99); text('plate', q.n, '#1f4b8f', 0, 0.935);
    step(6, -0.32, 0.32, 0.05, 0.14, '#aaa397', '#7f786e'); up(13, '#857f74', -0.36, 0.36, 0.79, 0.84, 0.16); flat(14, '#b8b1a5', -0.36, 0.36, 0.84, 0, 0.16); }
  else if (k === 'brama') { up(0, '#d8cfbf', -0.34, 0.34, 0, 0.84); up(1, '#5a3820', -0.28, 0.28, 0, 0.64); up(2, '#2d3a46', -0.28, 0.28, 0.67, 0.8);
    up(3, '#3a2414', -0.012, 0.012, 0, 0.64); up(4, '#1f4b8f', 0.4, 0.56, 0.58, 0.68); text('plate', q.n, '#1f4b8f', 0.48, 0.63);
    step(6, -0.34, 0.34, 0.04, 0.12, '#b1a998', '#8a8276'); }
  else if (k === 'house') { up(0, '#e6dccb', -0.21, 0.21, 0, 0.66); up(1, '#7a4a2a', -0.17, 0.17, 0, 0.62); up(2, '#3a4a52', -0.08, 0.08, 0.4, 0.55);
    up(3, '#f2d18a', 0.25, 0.3, 0.5, 0.57); step(6, -0.24, 0.24, 0.04, 0.14, '#b4ad9f', '#8f897d'); }
  else if (k === 'steel') { up(0, '#3c4044', -0.25, 0.25, 0, 0.7); up(1, '#6d7479', -0.22, 0.22, 0, 0.67); up(3, '#4a5054', -0.22, 0.22, 0.32, 0.35);
    up(3, '#e0c27a', -0.05, 0.05, 0.75, 0.81); }
  else if (k === 'shopdoor' || k === 'glassdoor') { up(0, '#2a2e31', -0.24, 0.24, 0, 0.66); up(1, '#46646f', -0.2, 0.2, 0.02, 0.62); up(3, '#c8ced0', -0.012, 0.012, 0.02, 0.62);
    up(3, '#c8ced0', -0.17, 0.17, 0.33, 0.35); }
  else if (k === 'portal') { up(0, '#2b2f33', -0.72, 0.72, 0, 0.88); up(1, '#5d8796', -0.66, 0.66, 0.12, 0.82);
    for (const a of [-0.66, -0.33, 0, 0.33, 0.66]) up(3, '#d5dadb', a - 0.0125, a + 0.0125, 0.12, 0.82);   // the glazing's frames and the transom
    up(3, '#d5dadb', -0.66, 0.66, 0.66, 0.68); up(3, '#d5dadb', -0.07, -0.05, 0.35, 0.55); up(3, '#d5dadb', 0.05, 0.07, 0.35, 0.55);
    for (let s = 0; s < 3; s++) step(6 + 2 * s, -0.95, 0.95, 0.03 * (s + 1), 0.18 - 0.06 * s, '#c2baab', '#8c8579');   // three low steps, the lowest first (shallow:
    // the town's walkers pass 0.2–0.3 b from the walls, and a step is drawn over whoever stands on it)
    for (const a of [-0.9, 0.9]) up(12, '#3a3f44', a - 0.03, a + 0.03, 0, 0.93, 0.5);   // two posts under the canopy's front corners
    up(13, '#3a3f44', -0.97, 0.97, 0.93, 0.99, 0.52); flat(14, 'rgba(196,222,232,0.38)', -0.97, 0.97, 0.99, 0, 0.52);   // a glass canopy: the doors show through
    for (const a of [-0.97, -0.32, 0.32, 0.97]) flat(15, '#3a3f44', a - 0.02, a + 0.02, 0.99, 0, 0.52); }
  else if (k === 'shop') { const [name, col] = q.shop; up(0, '#2a2e31', -0.84, 0.84, 0, 0.68);
    for (const s of [-1, 1]) { up(1, q.win, s > 0 ? 0.25 : -0.8, s > 0 ? 0.8 : -0.25, 0.1, 0.64); up(2, '#b9b2a4', s > 0 ? 0.25 : -0.8, s > 0 ? 0.8 : -0.25, 0.06, 0.1);
      up(3, '#2a2e31', s * 0.53 - 0.01, s * 0.53 + 0.01, 0.1, 0.64); }
    up(1, '#46646f', -0.21, 0.21, 0.02, 0.64); up(3, '#c8ced0', -0.012, 0.012, 0.02, 0.64); up(4, col, -0.84, 0.84, 0.7, 0.86); text('sign', name, col, 0, 0.78); }
  else if (k === 'kiosk') { const [name, col] = q.shop; up(0, col, -0.42, 0.42, 0, 0.76); up(1, '#3a4c55', -0.32, 0.32, 0.3, 0.6); up(4, '#f1e6c8', -0.42, 0.42, 0.62, 0.74);
    text('sign', name, col, 0, 0.68); step(6, -0.36, 0.36, 0.3, 0.06, '#b3ab9d', '#8f877a'); }
}
function drawDoors(R, F) {   // F's entrances on its walls that face the eye — after the walls, before the roof (view_build.js); returns the fills made
  if (!DOORS.on || F.kind !== 'building' || !(R.sc > STYLE.win)) return 0;
  const D = doorsOf(F), { proj, ex, ey, Wd, Hd } = R, seen = [ey < F.y0, ex > F.x1, ey > F.y1, ex < F.x0]; if (!D.sides.some((s, e) => s && seen[e])) return 0;
  const off = (P) => P.every((p) => p[0] < 0) || P.every((p) => p[0] > Wd) || P.every((p) => p[1] < 0) || P.every((p) => p[1] > Hd), B = new Map();
  for (const q of D.quads) { if (!seen[q.e]) continue; const P = q.p.map(([x, y, z]) => proj(x, y, z)); if (off(P)) continue;
    const key = q.o + q.col; if (!B.has(key)) B.set(key, { o: q.o, col: q.col, list: [] }); B.get(key).list.push(P); }
  let n = 0; for (const { col, list } of [...B.values()].sort((a, b) => a.o - b.o)) { g.fillStyle = col; g.beginPath();
    for (const P of list) { g.moveTo(...P[0]); for (let i = 1; i < 4; i++) g.lineTo(...P[i]); } g.fill(); n++; }   // (Z396, D783: fill closes each one)
  for (const t of D.texts) { if (!seen[t.e]) continue; const [bx, by] = proj(...t.at), plate = t.kind === 'plate';   // Z139's boards, small: a stairwell's
    // number white on blue, a shop's name light on dark edged in its colour
    const fs = Math.round(Math.max(plate ? 8 : 9, Math.min(plate ? 12 : 15, R.sc * (plate ? 0.07 : 0.085)))); g.font = `800 ${fs}px Inter, sans-serif`;
    const pw = g.measureText(t.txt).width + fs * (plate ? 0.6 : 0.9), ph = fs * (plate ? 1.25 : 1.4); if (bx + pw / 2 < 0 || bx - pw / 2 > Wd || by + ph / 2 < 0 || by - ph / 2 > Hd) continue;
    g.fillStyle = plate ? t.col : 'rgba(24,18,14,0.92)'; g.fillRect(bx - pw / 2, by - ph / 2, pw, ph); g.strokeStyle = plate ? '#f4f4f0' : t.col;
    g.lineWidth = plate ? 1 : Math.max(1.5, fs * 0.12); g.strokeRect(bx - pw / 2, by - ph / 2, pw, ph); g.fillStyle = plate ? '#f4f4f0' : '#ffe9b8';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.txt, bx, by + fs * 0.04); n++; }
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; DOORS.fills += n; return n; }
