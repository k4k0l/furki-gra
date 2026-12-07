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
function addProp(W, kind, x, y, h = 0) { const p = { kind, x, y, vx: 0, vy: 0, h, w: 0, down: false, t: 0, ...PROP[kind] }; W.props.push(p); return p; }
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
  W.splats.push({ x: p.x, y: p.y, r: 0.18, col: 'rgba(150,105,55,0.7)', slats: true });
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
}
function stepProps(W) {
  if (!W.props) return;
  for (const p of W.props) {
    if (p.gone || p.lifted) continue;   // K40: on the forks it goes where the forklift goes
    const sub = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy) / 0.04));   // short steps: a fast ball never jumps a thin fence
    for (let k = 0; k < sub; k++) { p.x += p.vx / sub; p.y += p.vy / sub; for (const F of FIXED) {   /* (any speed: a slow prop pushed by a car crept into a wall, v51) */ if (p.x + p.r < F.x0 || p.x - p.r > F.x1 || p.y + p.r < F.y0 || p.y - p.r > F.y1) continue; const cx = clamp(p.x, F.x0, F.x1), cy = clamp(p.y, F.y0, F.y1), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy); if (d >= p.r) continue;
      const n = d > 1e-6 ? [dx / d, dy / d] : [0, 1]; [p.x, p.y] = pushOutFixed(p.x, p.y, p.r); const vn = p.vx * n[0] + p.vy * n[1]; if (vn < 0) { p.vx -= (1 + p.e) * vn * n[0]; p.vy -= (1 + p.e) * vn * n[1]; } } }
    p.vx *= p.fr; p.vy *= p.fr; p.h += p.w; p.w *= 0.9; if (Math.hypot(p.vx, p.vy) < 1e-4) { p.vx = 0; p.vy = 0; }
    if (p.kind === 'melon' || p.kind === 'ball') { const v = Math.hypot(p.vx, p.vy); if (v > 1e-4) { p.roll = (p.roll || 0) + v / p.r; p.rh = Math.atan2(p.vx, p.vy) / D2R; } }   // Z42: rolling
    if (p.kind === 'bin' && p.trash > 0 && Math.abs(p.w) > 4 && W.cycle % 5 === 0) { p.trash--; const t = addProp(W, 'trash', p.x, p.y);
      t.var = p.trash % 5;   /* Z51: what it is */ t.vx = p.vx * 0.5 + (W.xR() - 0.5) * 0.03; t.vy = p.vy * 0.5 + (W.xR() - 0.5) * 0.03; }   // rubbish strewn
    for (const F of FIXED) { const cx = clamp(p.x, F.x0, F.x1), cy = clamp(p.y, F.y0, F.y1), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);   // walls bounce
      if (d >= p.r) continue; let n; if (d > 1e-6) n = [dx / d, dy / d]; else { const m = [p.x - F.x0, F.x1 - p.x, p.y - F.y0, F.y1 - p.y], k = m.indexOf(Math.min(...m)); n = [[-1, 0], [1, 0], [0, -1], [0, 1]][k]; }
      [p.x, p.y] = pushOutFixed(p.x, p.y, p.r); const vn = p.vx * n[0] + p.vy * n[1]; if (vn < 0) { p.vx -= (1 + p.e) * vn * n[0]; p.vy -= (1 + p.e) * vn * n[1]; } }
    if (inWater(p.x, p.y) || drawWater(W, p.x, p.y)) { p.gone = true; W.splats.push({ x: p.x, y: p.y, r: 0.15, col: 'rgba(200,230,240,0.5)', ripple: W.cycle }); }   // into the river
  }
  for (const V of W.veh) { if (V.sinkT != null || V.air) continue; const o = obb(V), [vx, vy] = velOf(V.st);   // cars shove props
    for (const p of W.props) { if (p.gone || p.lifted || Math.abs(p.x - V.st.x) > V.t.L || Math.abs(p.y - V.st.y) > V.t.L) continue; const c = pedContact(W, V, o, { x: p.x, y: p.y, rad: p.r, vx: p.vx, vy: p.vy }); if (!c) continue;
      p.x += c.n[0] * c.depth; p.y += c.n[1] * c.depth; const rel = (vx - p.vx) * c.n[0] + (vy - p.vy) * c.n[1]; if (rel <= 0) continue;
      hitProp(W, p, c.n[0] * rel * PROP.push, c.n[1] * rel * PROP.push); const k = p.m / (p.m + V.t.m * PROP.carM); setVel(V.st, vx - c.n[0] * rel * k, vy - c.n[1] * rel * k);
      if (SCOOT.wreck && p.kind === 'scooter' && rel > RULE.carryMin) wreckScooter(W, p, 1);   // Z167: run over
      if (V === W.veh[W.drive] && !W.foot && rel > 0.06 && p.kind !== 'trash') W.sfx.push({ type: 'knock' }); } }
  const P = W.props.filter((p) => !p.gone && !p.lifted);   // props against props (equal-ish circles, elastic enough)
  for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { const A = P[a], B = P[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), rr = A.r + B.r; if (d >= rr || d < 1e-6) continue;
    const n = [dx / d, dy / d], ov = rr - d, sm = A.m + B.m; A.x -= n[0] * ov * B.m / sm; A.y -= n[1] * ov * B.m / sm; B.x += n[0] * ov * A.m / sm; B.y += n[1] * ov * A.m / sm;
    const rel = (A.vx - B.vx) * n[0] + (A.vy - B.vy) * n[1]; if (rel <= 0) continue; const j = (1 + Math.min(A.e, B.e)) * rel / sm;
    hitProp(W, B, n[0] * j * A.m, n[1] * j * A.m); A.vx -= n[0] * j * B.m; A.vy -= n[1] * j * B.m; }
  if (W.foot && !W.dead && !W.foot.hop) for (const p of P) {   // (Z91: over it in a jump)
    if (p.kind === 'coin' || p.gone) continue; const dx = p.x - W.foot.x, dy = p.y - W.foot.y, d = Math.hypot(dx, dy);
    if (d >= p.r + 0.1 || d < 1e-6) continue;
    // a ball, a scrap of paper, the busker's case: kicked as you walk
    if (PROP.kicked.includes(p.kind)) { if (W.foot.walking) hitProp(W, p, dx / d * PROP.kick * (0.1 / p.m) ** 0.5, dy / d * PROP.kick * (0.1 / p.m) ** 0.5); continue; }
    // Z82: anything else is pushed — it moves s of the overlap, you are held back by the rest (no impulse: a bin does not tip)
    const s = PROP.footPush[p.kind] ?? 0.3, ov = p.r + 0.1 - d, n = [dx / d, dy / d];
    p.x += n[0] * ov * s; p.y += n[1] * ov * s; [W.foot.x, W.foot.y] = pushOutFixed(W.foot.x - n[0] * ov * (1 - s), W.foot.y - n[1] * ov * (1 - s), 0.1);
    if (p.kind === 'melon' || p.kind === 'cart') { p.vx = n[0] * ov * s * 0.5; p.vy = n[1] * ov * s * 0.5; } }   // it rolls on a little // you kick them as you walk
  for (const p of W.props) if (!p.gone && !p.lifted) [p.x, p.y] = pushOutFixed(p.x, p.y, p.r);   // walls last: a car can shove a prop, never into a wall
  if (W.props.length > 150) W.props = W.props.filter((p) => !p.gone);
}
