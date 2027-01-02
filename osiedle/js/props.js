// @furki rank=510 core
// @furki export=PROP,addProp,hitProp,stepProps,WALLGRID,PROPCELL,propSteps,propBounce
// @furki switch=WALLGRID url=wallgrid default=on z=Z231 d=D156 v=v223 — WALLGRID=0: the props' walls and the crowd's nudges scan all of FIXED again (props.js WALLGRID; the same step either way);
// @furki switch=PROPCELL url=propcell default=on z=Z231 d=D498 v=v248 — PROPCELL=0: every car asks every prop again (props.js PROPCELL; the same step either way)
// furki sandbox — K19 / F3 (OWN): loose things you can knock about. Circles with friction and bounce; cars shove them, they shove each
// other, walls bounce them, the river swallows them. Shopping carts scatter, a melon crate bursts and the melons roll like balls (and
// splat when run over fast), cones fall over and slide, a bin tumbles and strews rubbish.
const PROP = {
  cart: { r: 0.15, m: 0.25, fr: 0.94, e: 0.45, col: '#c9d2d8' }, melon: { r: 0.09, m: 0.08, fr: 0.988, e: 0.55, col: '#3f7d2c' },
  cone: { r: 0.08, m: 0.04, fr: 0.9, e: 0.3, col: '#ff7a1a' }, bin: { r: 0.14, m: 0.2, fr: 0.93, e: 0.35, col: '#2f5a3a' },
  crate: { r: 0.2, m: 0.6, fr: 0.85, e: 0.2, col: '#a8743a' }, trash: { r: 0.04, m: 0.01, fr: 0.85, e: 0.2, col: '#b9ad8f' }, ball: { r: 0.1, m: 0.05, fr: 0.988, e: 0.7, col: '#f2efe6' },
  carM: 1.0, push: 1.25, splat: 0.25, burst: 0.12, fall: 0.03, kick: 0.06,
  // Z82 (OWN): walking you push as hard as it is heavy; a punch hits
  footPush: { crate: 0.12, sofa: 0.1, bin: 0.3, melon: 0.45, scooter: 0.6, cone: 0.7, cart: 0.8 }, kicked: ['ball', 'trash', 'case'], punch: 0.05,
  // Z96 (OWN): a bullet and a blast are impulses — the change of speed is impulse / mass; what a hit breaks depends on the thing
  shotJ: 0.006, blastJ: 0.02, crateHp: 3,
};
// Z231 (D156, GitHub #3 §2 — 8 players on the town): WALLGRID — the props' walls through the boxes' grid (grid.js fixedNear) on every map, not
// only on a board with street props (ZPREST): on the old town each of its ~24 props went through all 1108 boxes twice a step — 17.7 % of the
// host's step with 8 players dispersed (z231_rooms_test --prof). The list holds every box that may touch the rectangle round the prop's way
// (1 b over), in FIXED's order; a prop that a push carries out of that rectangle is put back and the same scan done over all of FIXED — the
// step identical to the last bit (z231_wallgrid_test). crowd.js separatePeds' nudges ask the grid too. WALLGRID.on false (build_core.sh
// WALLGRID=0, the page ?wallgrid=0): both scan the whole of FIXED again.
const WALLGRID = { on: CITYSW('wallgrid', typeof FURKI_WALLGRID !== 'undefined' ? FURKI_WALLGRID : true), m: 1, back: 0 };   // back: scans done again over FIXED (tests)
// zperf (v248, D498): the cars' shove asked every prop of the board for every car (70 cars × the props: the most of stepProps). PROPCELL: the
// props' indices by a cell of PROPCELL.c b, made once a step before the cars; a car asks the cells round it (one cell more each way), the props a
// car already moved this step and the ones added since — a superset of the props its old test lets through, asked in index order, the test
// itself unchanged: the step identical to the last bit (props_cell_test). A prop at a place that is not a number is asked by every car (as before).
const PROPCELL = { on: CITYSW('propcell', typeof FURKI_PROPCELL !== 'undefined' ? FURKI_PROPCELL : true), c: 4, hit: 0 };   // hit: a car's shoves (tests)
const propKey = (cx, cy) => (cx + 32768) * 65536 + (cy + 32768);
function propCells(L) {   // { m: key → indices ascending, odd: the indices with no finite place }
  const m = new Map(), odd = [], c = PROPCELL.c;
  for (let i = 0; i < L.length; i++) { const p = L[i]; if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { odd.push(i); continue; }
    const k = propKey(Math.floor(p.x / c), Math.floor(p.y / c)), a = m.get(k); if (a) a.push(i); else m.set(k, [i]); }
  return { m, odd }; }
function propNear(G, V, n1, n0, mv) {   // the indices below n0 car V asks, ascending; null: all (a car at no finite place)
  const x = V.st.x, y = V.st.y, L = V.t.L, c = PROPCELL.c; if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(L)) return null;
  const Q = PROPNEAR, out = [];   // v276f (D2142): the same set without a Set — a stamp per index, sorted as numbers (indices: whole, ≥ 0)
  let top = n0; for (const i of mv) if (i >= top) top = i + 1; for (const i of G.odd) if (i >= top) top = i + 1;
  if (Q.seen.length < top) Q.seen = new Int32Array(Math.max(top, 2 * Q.seen.length)); if (++Q.s > 2e9) { Q.seen.fill(0); Q.s = 1; } const s = Q.s, seen = Q.seen;
  for (const i of G.odd) if (seen[i] !== s) { seen[i] = s; out.push(i); } for (const i of mv) if (seen[i] !== s) { seen[i] = s; out.push(i); }
  for (let i = n1; i < n0; i++) if (seen[i] !== s) { seen[i] = s; out.push(i); }
  const c0 = Math.floor((x - L) / c) - 1, c1 = Math.floor((x + L) / c) + 1, r0 = Math.floor((y - L) / c) - 1, r1 = Math.floor((y + L) / c) + 1;
  for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const a = G.m.get(propKey(cx, cy)); if (a) for (const i of a) if (seen[i] !== s) { seen[i] = s; out.push(i); } }
  return out.sort((a, b) => a - b); }
const PROPNEAR = { seen: new Int32Array(256), s: 0 };
const propBox = (p) => { const m = p.r + WALLGRID.m, ax = p.x + p.vx, ay = p.y + p.vy;   // the rectangle round the prop's way this step
  return [Math.min(p.x, ax) - m, Math.min(p.y, ay) - m, Math.max(p.x, ax) + m, Math.max(p.y, ay) + m]; };
const propOut = (p, B) => p.x - p.r < B[0] || p.y - p.r < B[1] || p.x + p.r > B[2] || p.y + p.r > B[3];   // a box outside B may touch it now
function propSteps(p, sub, FX, B) {   // the short steps against the walls FX; B (WALLGRID): the rectangle FX covers — false, p as it was, once p left it
  const x0 = p.x, y0 = p.y, vx0 = p.vx, vy0 = p.vy, back = () => { p.x = x0; p.y = y0; p.vx = vx0; p.vy = vy0; return false; };
  for (let k = 0; k < sub; k++) { p.x += p.vx / sub; p.y += p.vy / sub; if (B && propOut(p, B)) return back();
    for (const F of FX) {   // (any speed: a slow prop pushed by a car crept into a wall, v51)
      if (p.x + p.r < F.x0 || p.x - p.r > F.x1 || p.y + p.r < F.y0 || p.y - p.r > F.y1) continue; const cx = clamp(p.x, F.x0, F.x1), cy = clamp(p.y, F.y0, F.y1), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy); if (d >= p.r) continue;
      const n = d > 1e-6 ? [dx / d, dy / d] : [0, 1]; [p.x, p.y] = pushOutFixed(p.x, p.y, p.r); const vn = p.vx * n[0] + p.vy * n[1]; if (vn < 0) { p.vx -= (1 + p.e) * vn * n[0]; p.vy -= (1 + p.e) * vn * n[1]; }
      if (B && propOut(p, B)) return back(); } }
  return true; }
function propBounce(p, FX, B) {   // walls bounce (as propSteps: false, p as it was, once a push carried it out of B)
  const x0 = p.x, y0 = p.y, vx0 = p.vx, vy0 = p.vy; if (B && propOut(p, B)) return false;
  for (const F of FX) { const cx = clamp(p.x, F.x0, F.x1), cy = clamp(p.y, F.y0, F.y1), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
    if (d >= p.r) continue; let n; if (d > 1e-6) n = [dx / d, dy / d]; else { const m = [p.x - F.x0, F.x1 - p.x, p.y - F.y0, F.y1 - p.y], k = m.indexOf(Math.min(...m)); n = [[-1, 0], [1, 0], [0, -1], [0, 1]][k]; }
    [p.x, p.y] = pushOutFixed(p.x, p.y, p.r); const vn = p.vx * n[0] + p.vy * n[1]; if (vn < 0) { p.vx -= (1 + p.e) * vn * n[0]; p.vy -= (1 + p.e) * vn * n[1]; }
    if (B && propOut(p, B)) { p.x = x0; p.y = y0; p.vx = vx0; p.vy = vy0; return false; } }
  return true; }
// Z379 (zport, D518, measured: a cone of the works with `block` and the busker's case with `coins` were two more shapes of a prop object — the
// town's step +12 % with 4 such cones and a case, every loop over the props reading polymorphic ones): every prop is born with both, as false / 0
function addProp(W, kind, x, y, h = 0) { const p = { kind, x, y, vx: 0, vy: 0, h, w: 0, down: false, t: 0, ...PROP[kind], block: false, coins: 0 }; W.props.push(p); return p; }
function placeProps(W) {   // our own layout: carts by the shop on lot (1,0), a melon stall on the plaza, cones by the kerb, bins on the pavements
  W.props = []; W.splats = [];
  const shop = lotAt(1, 0); for (let k = 0; k < 4; k++) addProp(W, 'cart', shop.x0 + 0.6 + k * 0.32, shop.y0 + 0.35, 0);   // away from the quay (things by the river end in it)
  const pz = lotAt(1, 1); addProp(W, 'crate', pz.x0 + 1.0, pz.y1 - 0.5); addProp(W, 'crate', pz.x0 + 1.45, pz.y1 - 0.5);   // the west side of the plaza (the respray bay is on the east)
  for (let k = 0; k < 5; k++) addProp(W, 'cone', ROAD + 2 * PX - 0.15, ROAD + 2 * PY + 1 + k * 0.5);   // by the kerb, out of the lane
  for (const [i, j] of [[0, 0], [2, 0], [3, 1], [2, 2], [0, 3 - 1], [3, 2]]) { const l = lotAt(i, j); if (l) addProp(W, 'bin', l.x0 + 1.3, l.j === RIVER.row ? l.y1 - 0.18 : l.y0 + 0.18); }
}
function burstCrate(W, p) {   // the crate breaks: six melons and a few slats
  p.gone = true; W.sfx.push({ type: 'knock' }); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + W.xR(), q = addProp(W, 'melon', p.x + Math.sin(a) * 0.08, p.y + Math.cos(a) * 0.08);
    q.vx = p.vx * 0.7 + Math.sin(a) * 0.04; q.vy = p.vy * 0.7 + Math.cos(a) * 0.04; }
  W.splats.push({ x: p.x, y: p.y, r: 0.18, col: 'rgba(150,105,55,0.7)', slats: true }); while (W.splats.length > 60) W.splats.shift();   // Z231: the last 60, as smash
}
// a melon run over fast or shot; Z81: pink pulp with seeds (view_crane.js), k from the position (no draw from W.xR())
function smash(W, p) { p.gone = true; W.sfx.push({ type: 'kill' }); W.splats.push({ x: p.x, y: p.y, r: 0.24, col: '#ee6f86', melon: true, k: ((p.x * 7.31 + p.y * 3.17) % 1 + 1) % 1 });
  if (W.splats.length > 60) W.splats.shift(); }
function hitProp(W, p, ix, iy, how) {   // a change of speed (b/c) on a prop: what it does depends on what it is; how: 'shot' | 'blast' | undefined
  const u = Math.hypot(ix, iy); p.vx += ix; p.vy += iy;
  if (p.kind === 'crate' && (u > PROP.burst || how === 'blast' || (how === 'shot' && (p.hp = (p.hp ?? PROP.crateHp) - 1) <= 0))) burstCrate(W, p);   // Z96: 3 bullets break it
  else if (p.kind === 'melon' && u > PROP.splat) smash(W, p);
  else if (p.kind === 'cone' && (u > PROP.fall || how) && !p.down) { p.down = true; p.fr = 0.93; }
  else if (p.kind === 'bin' && (u > PROP.fall || how)) { p.w = (W.xR() < 0.5 ? -1 : 1) * Math.min(40, u * 400); p.trash = (p.trash ?? 6); }
  else if (p.kind === 'cart') p.w += (W.xR() - 0.5) * u * 300;
  else if (p.kind === 'umbrella' && (u > PROP.fall || how)) { p.down = true; p.fr = 0.92; p.w = (ix * 3 + iy >= 0 ? 1 : -1) * Math.min(40, u * 400); }   // Z188: it falls, tumbles
  else if (p.kind === 'case' && (u > BUSK.spill || how)) spillCase(W, p, ix, iy);   // K16: the busker's case spills its coins
  else if (p.kind === 'scooter' && SCOOT.wreck) { if (u > PROP.fall || how) p.parked = false;   // Z167: knocked over; four bullets bend it (scooters.js)
    if (how === 'shot' && (p.hp = (p.hp ?? SWRECK.hp) - 1) <= 0) wreckScooter(W, p, 1); }
  else if (p.rg) reagHit(W, p, ix, iy, u, how);   // M5 (zreag, D602): a reacting thing's row — its effects by the blow (reakcja.js)
  else if (p.d2 != null) d2Hit(W, p, ix, iy, u, how);   // Z306: a household thing goes over, head over heels (props2.js)
}
function footProp(W, Y, p) {   // a player's foot against prop p (Z82, Z91): true — he touched it (kicked or pushed)
  if (p.kind === 'coin' || p.gone) return false; const dx = p.x - Y.foot.x, dy = p.y - Y.foot.y, d = Math.hypot(dx, dy);
  if (d >= p.r + 0.1 || d < 1e-6) return false;
  // a ball, a scrap of paper, the busker's case: kicked as you walk
  if (PROP.kicked.includes(p.kind)) { if (Y.foot.walking) hitProp(W, p, dx / d * PROP.kick * (0.1 / p.m) ** 0.5, dy / d * PROP.kick * (0.1 / p.m) ** 0.5); return true; }
  // Z82: anything else is pushed — it moves s of the overlap, you are held back by the rest (no impulse: a bin does not tip)
  const s = PROP.footPush[p.kind] ?? 0.3, ov = p.r + 0.1 - d, n = [dx / d, dy / d];
  p.x += n[0] * ov * s; p.y += n[1] * ov * s; if (p.zz) p.zz = false; [Y.foot.x, Y.foot.y] = pushOutFixed(Y.foot.x - n[0] * ov * (1 - s), Y.foot.y - n[1] * ov * (1 - s), 0.1);
  if (p.kind === 'melon' || p.kind === 'cart') { p.vx = n[0] * ov * s * 0.5; p.vy = n[1] * ov * s * 0.5; }   // it rolls on a little
  return true; }
// zmpgracz fix (D976): with every player kicking (D970) the feet asked every prop once per player — 8 players, 8 × the props a step (z303_rag_budget
// seed 7 over its +5 %). footCells: P's indices by PROPCELL's cells, made once a step when several players walk; a foot asks the cells its reach
// (the widest prop's r + 0.1, 1 b more) touches, the props with no finite place or reach and the ones an earlier foot touched this step — a superset
// of the props its test lets through, asked in index order, the test unchanged; once his pushes carry him 1 b off, every prop after is asked as
// before: the step identical to the last bit (zmpgracz_sym_test S11). PROPCELL.on false: every foot asks every prop again.
function footCells(P) {
  const G = propCells(P); let rr = 0.1; G.mv = new Set();
  for (let i = 0; i < P.length; i++) { const q = P[i].r + 0.1; if (!Number.isFinite(q)) G.odd.push(i); else if (q > rr) rr = q; }
  G.rr = rr; return G; }
function footNear(G, x, y) {   // the indices a foot at x, y asks, ascending; null: every one (a foot at no finite place)
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null; const c = PROPCELL.c, R = G.rr + 1, S = new Set(G.odd); for (const i of G.mv) S.add(i);
  const c1 = Math.floor((x + R) / c), r0 = Math.floor((y - R) / c), r1 = Math.floor((y + R) / c);
  for (let cx = Math.floor((x - R) / c); cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const a = G.m.get(propKey(cx, cy)); if (a) for (const i of a) S.add(i); }
  return [...S].sort((a, b) => a - b); }
// D1957 (v275i): a prop's shove never puts a car over its own top speed (PARAMS vcap: the tank, the bus, the tractor, the combine) — a crash's
// bits flying at the tank put it 1e-9 over its cap (z122_tank_test); model.js caps it in the step, this caps the shove after it
function propSlow(V, vx, vy) { setVel(V.st, vx, vy); const cap = (PARAMS[V.t.p] || PARAMS.B).vcap; if (cap && V.st.v > cap) V.st.v = cap; }
function stepProps(W, Yk) {   // Z232: Yk — the player who kicks and pushes them (null: nobody); none — every player (zmpgracz, D970; MPSYM off: the first)
  if (!W.props) return; const YS = eachP(W, Yk), Y = YS[0] || null;   // (Y: d2WakeAll's own — it wakes for every player itself)
  if (PROPS2.on) d2WakeAll(W, Y);   // Z306: the sleeping household things a car or a player touches join the props (props2.js)
  for (const p of W.props) {
    if (p.gone || p.lifted) continue;   // K40: on the forks it goes where the forklift goes
    if (p.sleep) { if (p.vx === 0 && p.vy === 0 && p.w === 0 && p.x === p.sx && p.y === p.sy && !drawWater(W, p.x, p.y)) { p.zz = true; continue; }
      p.sleep = false; p.zz = false; }   // Z246 (ZPREST, street_props.js): a prop at rest where it fell asleep, clear of every wall — the scans below would leave it
    const sub = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy) / 0.04));   // short steps: a fast ball never jumps a thin fence
    const B = !ZPREST && WALLGRID.on ? propBox(p) : null;   // (Z231: WALLGRID — the boxes near its way, FIXED whole once it leaves them)
    const FX = ZPREST ? zpWalls(p) : B ? fixedNear(...B) : FIXED;   // (Z246: on a board with street props its walls through the boxes' grid, in FIXED's order)
    if (!propSteps(p, sub, FX, B)) { WALLGRID.back++; propSteps(p, sub, FIXED, null); }
    p.vx *= p.fr; p.vy *= p.fr; p.h += p.w; p.w *= 0.9; if (Math.hypot(p.vx, p.vy) < 1e-4) { p.vx = 0; p.vy = 0; }
    if (p.d2 != null) d2Step(W, p);   // Z306: its tumble, its roll, a bin's rubbish (props2.js)
    if (p.kind === 'melon' || p.kind === 'ball') { const v = Math.hypot(p.vx, p.vy); if (v > 1e-4) { p.roll = (p.roll || 0) + v / p.r; p.rh = Math.atan2(p.vx, p.vy) / D2R; } }   // Z42: rolling
    if (p.kind === 'bin' && p.trash > 0 && Math.abs(p.w) > 4 && W.cycle % 5 === 0) { p.trash--; const t = addProp(W, 'trash', p.x, p.y);
      t.var = p.trash % 5;   /* Z51: what it is */ t.vx = p.vx * 0.5 + (W.xR() - 0.5) * 0.03; t.vy = p.vy * 0.5 + (W.xR() - 0.5) * 0.03; }   // rubbish strewn
    if (!propBounce(p, FX, B)) { WALLGRID.back++; propBounce(p, FIXED, null); }   // walls bounce
    if (inWater(p.x, p.y) || drawWater(W, p.x, p.y)) { p.gone = true; W.splats.push({ x: p.x, y: p.y, r: 0.15, col: 'rgba(200,230,240,0.5)', ripple: W.cycle }); while (W.splats.length > 60) W.splats.shift(); }   // into the river (Z231: the last 60)
  }
  const G = PROPCELL.on && W.veh.length ? propCells(W.props) : null, n1 = W.props.length, mv = G ? new Set() : null;   // (PROPCELL, D498)
  for (const V of W.veh) { if (V.sinkT != null || V.air || V.lay === -1) continue; let o = null, vx = 0, vy = 0;   // cars shove props (Z478: none in a rail tunnel; zwyd: its box and velocity
    // made at its first prop near — before any shove of this car changes its velocity: the same numbers as before the loop)
    // Z244: in the town a car driven by nobody rolls over loose trash (it shoved it whole streets along, out of the sweeper's way — services_town.js)
    // (n0 minus trash = the old filter copy only while this loop appends props and never removes one or changes a kind — D406)
    const over = MAPCAP.city && SVC2.on && V.ai && !W.players.some((Q) => Q.car === V), n0 = W.props.length;   // zperf (D406): no copy a car — the same props
    const ask = (i) => { const p = W.props[i]; if (over && p.kind === 'trash') return;
      if (p.gone || p.lifted || Math.abs(p.x - V.st.x) > V.t.L || Math.abs(p.y - V.st.y) > V.t.L) return;
      if (!o) { o = obb(V); [vx, vy] = velOf(V.st); }
      const c = pedContact(W, V, o, { x: p.x, y: p.y, rad: p.r, vx: p.vx, vy: p.vy }); if (!c) return; PROPCELL.hit++; if (mv) mv.add(i);   // (PROPCELL: moved — every later car asks it)
      p.x += c.n[0] * c.depth; p.y += c.n[1] * c.depth; if (p.zz) p.zz = false; const rel = (vx - p.vx) * c.n[0] + (vy - p.vy) * c.n[1]; if (rel <= 0) return;
      hitProp(W, p, c.n[0] * rel * PROP.push, c.n[1] * rel * PROP.push); const k = p.m / (p.m + V.t.m * PROP.carM); propSlow(V, vx - c.n[0] * rel * k, vy - c.n[1] * rel * k);
      if (SCOOT.wreck && p.kind === 'scooter' && rel > RULE.carryMin) wreckScooter(W, p, 1);   // Z167: run over
      if (rel > 0.06 && p.kind !== 'trash') { const D = YS.find((Q) => !Q.foot && V === Q.car); if (D) W.sfx.push({ type: 'knock', ...(MPSYM.on ? { to: D.id } : {}) }); } };   // (D970: its driver)
    const I = G ? propNear(G, V, n1, n0, mv) : null;   // (PROPCELL: the props near it below n0, then every one this car's shoves add — as the old loop's end)
    if (I) { for (const i of I) ask(i); if (!over) for (let i = n0; i < W.props.length; i++) ask(i); }
    else for (let i = 0; i < (over ? n0 : W.props.length); i++) ask(i); }
  const P = W.props.filter((p) => !p.gone && !p.lifted);   // props against props (equal-ish circles, elastic enough)
  // zcost (v252, measured: 177 props, one of them awake — 15 600 pairs a step, nearly all two asleep, ~24 µs): the pairs in the same order, but
  // an asleep one is paired only with the awake ones after it (two asleep are passed — Z246) until a touch wakes it; AW: the awake ones, ascending
  // (a touch wakes only its two — hitProp never wakes another — so the list kept here is the flags as the old loop read them, pair by pair)
  const AW = []; for (let i = 0; i < P.length; i++) if (!P[i].zz) AW.push(i);
  const woke = (i) => { let lo = 0, hi = AW.length; while (lo < hi) { const m = (lo + hi) >> 1; if (AW[m] < i) lo = m + 1; else hi = m; } if (AW[lo] !== i) AW.splice(lo, 0, i); };
  const pair = (a, b) => { if (P[a].zz && P[b].zz) return;   // (Z246: two asleep, placed apart)
    const A = P[a], B = P[b], dx = B.x - A.x, dy = B.y - A.y, rr = A.r + B.r; if (Math.abs(dx) >= rr || Math.abs(dy) >= rr) return;   // zperf (D406)
    const d = Math.hypot(dx, dy); if (d >= rr || d < 1e-6) return;
    if (A.zz) { A.zz = false; woke(a); } if (B.zz) { B.zz = false; woke(b); }
    const n = [dx / d, dy / d], ov = rr - d, sm = A.m + B.m; A.x -= n[0] * ov * B.m / sm; A.y -= n[1] * ov * B.m / sm; B.x += n[0] * ov * A.m / sm; B.y += n[1] * ov * A.m / sm;
    const rel = (A.vx - B.vx) * n[0] + (A.vy - B.vy) * n[1]; if (rel <= 0) return; const j = (1 + Math.min(A.e, B.e)) * rel / sm;
    hitProp(W, B, n[0] * j * A.m, n[1] * j * A.m); A.vx -= n[0] * j * B.m; A.vy -= n[1] * j * B.m; };
  for (let a = 0; a < P.length; a++) {
    if (!P[a].zz) { for (let b = a + 1; b < P.length; b++) pair(a, b); continue; }
    let k = 0, hi = AW.length; while (k < hi) { const m = (k + hi) >> 1; if (AW[m] <= a) k = m + 1; else hi = m; }   // the first awake one after a
    for (; k < AW.length; k++) { const b = AW[k]; pair(a, b); if (!P[a].zz) { for (let c = b + 1; c < P.length; c++) pair(a, c); break; } } }   // (woken: every one after)
  const FG = PROPCELL.on && YS.length > 1 ? footCells(P) : null;   // (D976: several players — each asks the cells round his feet, not every prop)
  for (const Y of YS) if (Y.foot && !Y.dead && !Y.foot.hop) {   // (Z91: over it in a jump; D970: every player kicks — was the first only)
    if (!FG) { for (const p of P) footProp(W, Y, p); continue; }
    const x0 = Y.foot.x, y0 = Y.foot.y, I = footNear(FG, x0, y0), held = () => Math.abs(Y.foot.x - x0) <= 1 && Math.abs(Y.foot.y - y0) <= 1;
    let k = -1; if (I) for (const i of I) { k = i; if (footProp(W, Y, P[i])) FG.mv.add(i); if (!held()) break; }   // (his pushes carried him 1 b off:
    if (!I || !held()) for (let i = k + 1; i < P.length; i++) if (footProp(W, Y, P[i])) FG.mv.add(i); }   // every prop after as before)
  for (const p of W.props) if (!p.gone && !p.lifted && !p.zz) { const [x, y] = pushOutFixed(p.x, p.y, p.r); if (ZPREST) zpRest(p, x, y); p.x = x; p.y = y; }   // walls last: a car can shove a prop, never into a wall
  if (PROPS2.on) d2Rest(W);   // Z306: a household thing still again sleeps where it lies (props2.js)
  if (W.props.length > 150) W.props = W.props.filter((p) => !p.gone);
}
