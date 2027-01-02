// @furki rank=1010 core
// @furki export=ROOF,ROOFNET,onRoofAt,stairAt,roofH,ladderDoor,gangCatch
// furki sandbox — Z20 + Z17 (OWN): the vertical layer, first piece. Two fire-escape ladders and the footbridge over the west street (Z17,
// until now only a picture) join two roofs: the cement works building and the furniture shop. On foot, the door key at the foot of a
// ladder takes you up (a short climb), at its top takes you down. On the roofs you walk the roofs and the footbridge and never fall
// off; no car can reach you; police officers wait below at the ladder; your shots fly over the buildings. Joins the people-only
// places (K2): a way out of a chase on foot.
const ROOF = { climb: 30, reach: 0.45, edge: 0.12, over: 20, fallT: 18, downT: 70, deadly: 4 };   // Z59 (OWN): 20 c against the parapet → over; fall 18 c; ≥ 4 storeys kills
const ROOFNET = MAPCAP.city ? (MAPCAP.bay ? { rects: [...(RAIL ? RAIL.plats : []), ...bayRoofs().rects], ladders: [...(RAIL ? RAIL.stairs : []), ...bayRoofs().ladders] }   // (Z3: the ship)
  : { rects: RAIL ? RAIL.plats : [], ladders: RAIL ? RAIL.stairs : [] }) : (() => {   // the walkable rectangles (drawn at their height), the ladders
  // (v64: a data map has no roofs to walk; v118: the town's rail platforms and their stairs are walked as roofs and ladders, rail.js)
  const B = BRIDGES[0], A = footAt(B.x0 - 0.2, (B.y0 + B.y1) / 2), S = footAt(B.x1 + 0.2, (B.y0 + B.y1) / 2), shop = S && S.shop ? { x0: S.x0, x1: S.x1, y0: Math.min(...FIXED.filter((F) => F.shop).map((F) => F.y0)), y1: Math.max(...FIXED.filter((F) => F.shop).map((F) => F.y1)), h: S.h } : S;
  const rects = [{ x0: A.x0, x1: A.x1, y0: A.y0, y1: A.y1, h: A.h, name: 'dach cementowni' }, { x0: B.x0 - 0.3, x1: B.x1 + 0.3, y0: B.y0, y1: B.y1, h: B.h, name: 'kładka' }, { ...shop, name: 'dach sklepu' }];
  const ladders = [{ base: { x: A.x0 - 0.3, y: A.y0 + 1.4 }, top: { x: A.x0 + 0.3, y: A.y0 + 1.4 }, wall: { x: A.x0, y: A.y0 + 1.4, h: A.h } },
    { base: { x: shop.x1 + 0.3, y: shop.y1 - 0.5 }, top: { x: shop.x1 - 0.3, y: shop.y1 - 0.5 }, wall: { x: shop.x1, y: shop.y1 - 0.5, h: shop.h } }];
  for (const L of ladders) { const w = L.wall, out = Math.sign(L.base.x - w.x), x = w.x + out * 0.22, n = Math.max(1, Math.round(w.h));   // Z104: the
    // flights the view draws, walked: from the pavement in to the foot, up the zigzag (node k at height h·k/n), over the parapet onto the roof
    const nodes = Array.from({ length: n + 1 }, (_, k) => ({ x, y: w.y + (k % 2 ? 0.28 : -0.28), z: w.h * k / n }));
    L.base = { x: x + out * 0.12, y: nodes[0].y }; L.top = { x: w.x - out * 0.3, y: nodes[n].y };
    L.path = [{ ...L.base, z: 0 }, ...nodes, { ...L.top, z: w.h }]; L.len = 0;
    for (let k = 1; k < L.path.length; k++) L.len += Math.hypot(L.path[k].x - L.path[k - 1].x, L.path[k].y - L.path[k - 1].y); }
  return { rects, ladders };
})();
function stairAt(L, s) {   // Z104: the point s along the stairs: x, y, height z, and the way up there (ux, uy)
  let left = clamp(s, 0, L.len); for (let k = 1; k < L.path.length; k++) { const a = L.path[k - 1], b = L.path[k], d = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= d || k === L.path.length - 1) { const q = Math.min(1, left / d); return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, z: a.z + (b.z - a.z) * q, ux: (b.x - a.x) / d,
      uy: (b.y - a.y) / d }; }
    left -= d; } }
function stepStairs(W, f, c) {   // Z104 (OWN): on the fire escape the arrows walk the flights, up or down the way you came on;
  // at each landing you turn with the stairs; turn round (face back) or hold back to go the other way; off at the bottom onto the
  // pavement, off at the top onto the roof. No door key, no jump to the top
  const S = f.stair, L = S.L, p = stairAt(L, S.s), hx = Math.sin(f.heading * D2R), hy = Math.cos(f.heading * D2R);
  if (!c.throttle && (hx * p.ux + hy * p.uy) * S.dir < -0.3) S.dir = -S.dir;   // standing, you turned round
  const v = c.throttle ? S.dir * WALK * 0.8 : c.back ? -S.dir * WALK_BACK : 0; S.s += v; f.walking = v !== 0;
  if (S.s <= 0) { f.stair = null; f.roof = null; f.z = 0; f.x = L.base.x; f.y = L.base.y; evDla(W, 'door', L.downMsg || 'zeszłeś z dachu', W.players.find((Q) => Q.foot === f)); return; }   // (v118: a platform)
  if (S.s >= L.len) { f.stair = null; f.z = 0; f.x = L.top.x; f.y = L.top.y; f.roof = ROOFNET; W.roofUps = (W.roofUps || 0) + 1;
    evDla(W, 'door', L.upMsg || 'jesteś na dachu — kładką przejdziesz na drugi', W.players.find((Q) => Q.foot === f)); return; }
  const q = stairAt(L, S.s); f.x = q.x; f.y = q.y; f.z = q.z; if (c.throttle) f.heading = Math.atan2(q.ux * S.dir, q.uy * S.dir) / D2R;
  f.roof = q.z >= L.wall.h - 1e-6 && onRoofAt(f.x, f.y, 0) ? ROOFNET : null; }   // stepping over the parapet you are already up at roof level, not in the wall

const onRoofAt = (x, y, m = ROOF.edge) => ROOFNET.rects.find((R) => x > R.x0 + m && x < R.x1 - m && y > R.y0 + m && y < R.y1 - m) || (MAPCAP.city ? railBedAt(x, y, m) : undefined);
// (Z211: the rail's track bed at a station, thirdrail.js — none with THIRDRAIL off)
const roofH = (x, y) => Math.max(0, ...ROOFNET.rects.filter((R) => x > R.x0 && x < R.x1 && y > R.y0 && y < R.y1).map((R) => R.h), MAPCAP.city && railBedAt(x, y) ? RAIL.lv : 0);
function roofStep(f, nx, ny, W) {   // the parapet: slide along it; Z69: never onto a surface at another level; Z59: push on and you go over
  const R0 = onRoofAt(f.x, f.y, 0), on = (x, y) => { const R = onRoofAt(x, y); return R && (!R0 || Math.abs(R.h - R0.h) <= 0.3); };
  const bump = (x, y) => !!W && typeof dachRzBlok === 'function' && dachRzBlok(W, x, y, f.x, f.y);   // Z519 (v281q, D2712): a stack, an AC unit on the roof
  if (bump(nx, ny)) { if (on(nx, f.y) && !bump(nx, f.y)) f.x = nx; else if (on(f.x, ny) && !bump(f.x, ny)) f.y = ny; return; }   // (slide along it; never over the parapet)
  if (on(nx, ny)) { f.x = nx; f.y = ny; f.edgeT = 0; return; }
  f.edgeT = (f.edgeT || 0) + 1; if (f.edgeT > ROOF.over && R0 && !R0.noFall && startFall(f, nx - f.x, ny - f.y, R0.h)) return;   // (v118: a platform's edge holds;
  // v272fg D1581: so does one with a neighbour's wall beyond it — startFall found no ground outside the buildings)
  if (on(nx, f.y)) f.x = nx; else if (on(f.x, ny)) f.y = ny; }
function autoLadder(W, f, dx, dy) {   // Z104: walk into the foot of the stairs (along the first flight or at the wall), or on the roof out over
  // the top of them at the wall, and you are on them
  for (const L of ROOFNET.ladders) { const g = L.catch && !f.swim ? gangCatch(f, L, dx, dy) : -1;   // Z354 (D550): a gangway — across its whole width
    if (g >= 0) { f.stair = { L, s: g, dir: f.roof ? -1 : 1 }; f.z = stairAt(L, g).z; f.roof = f.roof ? ROOFNET : null; f.climb = null; W.sfx.push({ type: 'carry' }); return true; }
    const up = !f.roof, p = up ? L.base : L.top, q = stairAt(L, up ? 0 : L.len), d = Math.hypot(dx, dy) || 1;
    const wall = [L.wall.x - p.x, 0], wl = Math.abs(wall[0]) || 1, along = up ? (dx * q.ux + dy * q.uy) / d : -1;
    const at = L.dn ? (up ? along : (dx * L.dn[0] + dy * L.dn[1]) / d) : (dx * wall[0]) / wl / d;   // (v118: a platform's stairs — from its end out along them)
    const side = L.rail && up ? Math.abs((f.x - p.x) * q.uy - (f.y - p.y) * q.ux) : 0;   // (v118: a platform's stairs only from in front of their first
    // step, within their width — a walker passing beside them along the pavement stays on it)
    const go = L.dach && up ? at > 0.9 : along > 0.5 || at > 0.7;   // D2779: dachy.js's fire escapes only straight into the wall at their foot
    // (±25°) — never along the pavement past it nor slanting by (znav_turn's walker on a straight line went up at 45°)
    if (Math.hypot(f.x - p.x, f.y - p.y) < ROOF.reach && side < (L.rail ? RAILC.foot : 1) && go) {
      f.stair = { L, s: up ? 0.01 : L.len - 0.01, dir: up ? 1 : -1 }; f.z = stairAt(L, f.stair.s).z; f.roof = up ? null : ROOFNET; f.climb = null;   // (from the roof: still up there this cycle)
      W.sfx.push({ type: 'carry' }); return true; } }
  return false;
}
function gangCatch(f, L, dx, dy) {   // Z354 (D550, Michał: „Nie da się na niego wejść”): the ship's gangway caught only a walker within 0.45 b of its
  // foot's one point coming straight along it — from the quay beside it, or 0.5 b off its middle, you walked past it into the dock, and on the deck
  // only its top's point took you down. Now: anywhere within catch.w of its line — on the quay up to its edge (catch.foot b from the foot), going up
  // it (within 60°); on the deck past the hull's side, going down it. → s along it (stairAt), or -1
  const C = L.catch, n = Math.hypot(L.top.x - L.base.x, L.top.y - L.base.y) || 1, ex = (L.top.x - L.base.x) / n, ey = (L.top.y - L.base.y) / n, d = Math.hypot(dx, dy) || 1;
  const rx = f.x - L.base.x, ry = f.y - L.base.y, u = rx * ex + ry * ey, go = (dx * ex + dy * ey) / d; if (Math.abs(rx * ey - ry * ex) > C.w) return -1;
  if (!f.roof) return go > 0.5 && u > -ROOF.reach && u < C.foot ? Math.max(0.01, u) : -1;
  return go < -0.5 && u > C.deck && u < L.len + ROOF.reach ? Math.min(L.len - 0.01, u) : -1; }
function startFall(f, dx, dy, h) {   // over the parapet: the landing spot is just beyond the wall, outside any building
  // v272fg (D1581, chaos zatoka seed 7: „spadłeś z dachu” at (169.08, 270.23), in a building for 76 c): a fire escape's roof is its block's
  // whole footprint (decor.js ppozBuild), and in a terraced row the next block's wall stands right beyond its parapet — the 3 b walk out
  // ended inside the neighbour (1.75 b wide), the landing pushed into the one past it, the body lay there until the respawn. Now with no
  // ground outside every building within those 3 b there is no fall (false): the parapet holds against the neighbour's wall, as on a platform
  const d = Math.hypot(dx, dy) || 1, inB = (x, y) => FIXED.some((F) => x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1);
  let lx = f.x + dx / d * 0.5, ly = f.y + dy / d * 0.5, k = 0; for (; k < 30 && inB(lx, ly); k++) { lx += dx / d * 0.1; ly += dy / d * 0.1; }
  if (inB(lx, ly)) return false;
  f.fall = { t: 0, T: ROOF.fallT, h, ux: dx / d, uy: dy / d };   // (Z519: ux, uy — the way out, dachy.js's puppet)
  f.x = clamp(lx, 0.2, WW - 0.2); f.y = clamp(ly, 0.2, WH - 0.2); f.roof = null; f.edgeT = 0; return true; }   // down the wall outside: never over the building
function stepFall(W, P = W.players[0]) {   // the tumble down; on landing: knocked down for a while (from 4 storeys or more: dead)
  const f = P.foot; if (!f || !f.fall) return; const F = f.fall; if (F.t === 0 && typeof dachFall === 'function') dachFall(W, P, F);   // Z519: its length, the puppet (dachy.js)
  F.t++; f.heading += 31;
  if (F.t >= F.T) { f.fall = null; [f.x, f.y] = pushOutCircle(f.x, f.y, 0.1, W); const me = !MPSYM.on || P === W.players[0];   // zmpgracz (D970): the one who fell —
    if (me) W.shake = Math.max(W.shake || 0, 8); wstrzas(W, 8, P); W.sfx.push({ type: 'knock', ...(me ? {} : { to: P.id }) });   // a guest's fall killed the host (playerDies' first player)
    if (typeof dachLand === 'function' && dachLand(W, P, F)) return;   // Z519 (D2694): by the height — a stagger, hurt, dead (dachy.js)
    if (F.h >= ROOF.deadly) playerDies(W, `spadłeś z dachu (wysokość ${F.h})`, MPSYM.on ? P : undefined);
    else { f.down = ROOF.downT; event(W, 'hit', 'spadasz z dachu — leżysz chwilę', MPSYM.on ? P.id : undefined); } } }
function ladderDoor(W, P = W.players[0]) {   // Z104: the door key no longer climbs (it worked like a car door); up there it still does nothing else
  if (MAPCAP.city) { const r = railDoor(W, P); if (r) return r; }   // v118: on a platform or in a train (rail.js)
  const f = P.foot; return !f ? null : f.stair ? 'Idziesz po schodach.' : f.roof ? (onRoofAt(f.x, f.y, 0) || {}).ship ? 'Na pokładzie — trapem zejdziesz na nabrzeże.'   // (Z3: the ship)
    : 'Z dachu zejdziesz po schodach przeciwpożarowych.' : null; }
function stepRoofs(W, P = W.players[0]) {   // the climb itself (the player is on the ladder: nothing else moves him); Z59: a fall
  if (MAPCAP.city) railRide(W, P);   // v118: riding the rail (rail.js)
  stepFall(W, P); const f = P.foot; if (!f || !f.climb) return; if (--f.climb.t > 0) return;
  const { L, up } = f.climb; f.climb = null; const p = up ? L.top : L.base; f.x = p.x; f.y = p.y; f.roof = up ? ROOFNET : null; W.roofUps = (W.roofUps || 0) + (up ? 1 : 0);
  event(W, 'door', up ? 'jesteś na dachu — kładką przejdziesz na drugi' : 'zeszłeś z dachu', MPSYM.on ? P.id : undefined);   // (D970: to the climber)
}
