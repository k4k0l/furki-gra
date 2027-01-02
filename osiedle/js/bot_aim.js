// @furki rank=1250 core
// furki bots — AI-B4 (MANIFEST-AI §5.6): aiming by turning the body, as you do on foot. The brain's side: functions of the Percept, the
// map and the bot's own JSON state — no world. 1) the point to aim at: none / linear lead (where the target will be when the shot gets there) /
// along its path (no AAS yet: linear, D88); 2) an aim error ∝ (1 − accuracy), drawn anew every 10 steps and worse for a while after the
// target turned; 3) an "over-reaction" filter — the wanted heading swings past and settles like a hand on a mouse; 4) only the game's keys:
// steer −1/0/1, held then tapped (4° → 8° → 12° → 16° a step, a tap 4°), a dead zone; 5) a fire gate: reaction time, the heading within
// atan(0.15/d) + slack of the aim, a clear line, a ready gun (walking or standing, as you fire).
const BOT_D2R = Math.PI / 180;
const botWrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;
const botBear = (dx, dy) => Math.atan2(dx, dy) / BOT_D2R;   // the game's heading of a vector (0 north +y, 90 east +x)
function botRnd(S) {   // the bot's own random numbers: lowbias32 of its seed and a counter kept in its JSON state (never the world's streams)
  S.rn = (S.rn + 1) >>> 0; let x = (S.rs ^ Math.imul(S.rn, 0x9e3779b1)) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
function botDraw(S, k) {   // a draw tied to a moment (a sighting, a rocket): the same number whenever asked, the bot's stream untouched — so what it does
  // before reacting never depends on whether there was anything to react to (lowbias32 of its seed and k)
  let x = (S.rs ^ Math.imul((k | 0) + 0x632be5ab, 0x85ebca6b)) >>> 0; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16;
  return (x >>> 0) / 4294967296; }
function botGauss(S) { const u = Math.max(1e-9, botRnd(S)), v = botRnd(S); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function botLeadAt(me, f, w, kind, lag = 0, k = 1, M = null) {   // where to aim at foe memory f for weapon w (speed, start s0): none, linear, path
  // Z125 (zboty2, D1494): + lag steps (its keys a step late, the body's turn behind a moving bearing); k — how well it judges his speed (1: exactly)
  // v285b (D2925): path — along his street (bot_ulica.js botUlicaWalk, M: the map): to its crossing and round its corner, not through the wall
  if (kind === 'none' || !w || !w.speed) return [f.x, f.y]; let t = 0; const vx = f.vx * k, vy = f.vy * k;
  const st = kind === 'path' && M && typeof botUlicaWalk === 'function' && BOTULICA.on, at = (T) => (st ? botUlicaWalk(M, f.x, f.y, vx, vy, T) : [f.x + vx * T, f.y + vy * T]);
  for (let i = 0; i < 4; i++) { const [px, py] = at(t + lag); t = Math.min(30, Math.max(0, Math.hypot(px - me.x, py - me.y) - w.s0) / w.speed); }
  const [x, y] = at(t + lag); return [x, y]; }
function botTurnBy(R, turnT, s) { return s ? Math.min(R.turn, R.tap * (turnT + 1)) * s : 0; }   // the heading change a key gives this step (walkStep)
function botSteerTo(R, h, turnT, want, dz = 2) {   // the key that brings heading h to want without overshooting by more than it corrects
  const e = botWrap(want - h); if (Math.abs(e) < dz) return 0; const m = Math.min(R.turn, R.tap * (turnT + 1));
  if (Math.abs(e) >= m / 2) return Math.sign(e); return turnT === 0 && Math.abs(e) >= R.tap / 2 ? Math.sign(e) : 0; }
function botFilter(S, want, ch) {   // the over-reaction filter: the wanted heading a chases the aim with speed w, damped by the level's turnF
  const A = S.af, kp = 0.22 + 0.35 * ch.turnF, kd = 0.25 + 0.6 * ch.turnF, e = botWrap(want - A.a);
  A.w = Math.max(-30, Math.min(30, A.w + kp * e - kd * A.w)); A.a = botWrap(A.a + A.w); return A.a; }
function botFixedAt(M, x, y) {   // a building at (x, y)? (the map's rectangles by 2 b squares)
  const L = M.buckets[Math.floor(y / M.bk) * M.bx + Math.floor(x / M.bk)]; if (!L) return false;
  for (const k of L) { const r = M.rects[k]; if (x > r[0] && x < r[2] && y > r[1] && y < r[3]) return true; } return false; }
function botClearFixed(M, x0, y0, x1, y1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.1));   // no building between
  for (let k = 1; k < n; k++) if (botFixedAt(M, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)) return false; return true; }
function botInCar(q, x, y, m) { const a = q.h * BOT_D2R, dx = x - q.x, dy = y - q.y, f = dx * Math.sin(a) + dy * Math.cos(a), r = dx * Math.cos(a) - dy * Math.sin(a);
  return Math.abs(f) < q.L / 2 + m && Math.abs(r) < q.W / 2 + m; }
function botClear(P, x0, y0, x1, y1, tid, ci) {   // a shot from (x0, y0) reaches (x1, y1): no building, car, passer-by, prop or closed crate (but ci) on the way
  const M = P.map, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.1));
  for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (botFixedAt(M, x, y)) return false;
    for (const q of P.cars) if (!q.mine && !q.wreck && (tid == null || q.pl !== tid) && botInCar(q, x, y, 0.13)) return false;   // (his own car is the target;
    // a shot stops 0.09 b from a car's box — collide.js pedContact)
    for (const q of P.peds) if (Math.abs(q.x - x) < 0.2 && Math.abs(q.y - y) < 0.2 && Math.hypot(q.x - x, q.y - y) < 0.2) return false;
    for (const q of P.props || []) if (Math.hypot(q.x - x, q.y - y) < q.r + 0.04) return false;
    for (const q of P.crates) if (q.st === 'crate' && q.i !== ci) { const c = M.crates[q.i], t = ci != null && M.crates[ci];
      if (t && Math.hypot(c[0] - t[0], c[1] - t[1]) < 2 * M.rules.crateR) continue;   // zboty2: one lying on the target is the target (it opens first)
      if (Math.hypot(c[0] - x, c[1] - y) < M.rules.crateR + 0.04) return false; }
    for (const q of P.foes) if (q.id !== tid && !q.dead && k < n - 1 && Math.hypot(q.x - x, q.y - y) < 0.16) return false; }
  return true; }
function botWalkSim(R, me, keys, T) {   // its own walk, T steps ahead (heading ramp, sprint on stamina): the positions it would be at
  let x = me.x, y = me.y, h = me.h, tt = me.turnT, st = me.stam, spr = me.sprinting; const out = [];
  for (let k = 0; k < T; k++) { tt = keys.steer ? tt + 1 : 0; h += keys.steer * Math.min(R.turn, R.tap * tt);
    spr = !!keys.sprint && !!keys.throttle && st > (spr ? 0 : R.sprintMin); st = Math.max(0, Math.min(R.stamMax, st + (spr ? -1 : 0.4)));
    const v = keys.jump && k < R.hopT ? Math.max(R.hopV, keys.throttle ? R.walk * (spr ? R.sprintK : 1) : 0) : keys.throttle ? R.walk * (spr ? R.sprintK : 1) : keys.back ? -R.back : 0;
    x += v * Math.sin(h * BOT_D2R); y += v * Math.cos(h * BOT_D2R); out.push([x, y]); }
  return out; }
function botAimNoise(S, P, f, id, ch, wk) {   // the bot's current aim error in degrees (σ = level noise × weapon factor; ×1/0.7 just after the target turned)
  const N = S.nz, fresh = N.w !== wk || N.id !== id, spr = BOT_SPRAY[wk] || 0; if (fresh) { N.w = wk; N.id = id; N.c = P.c; }
  if (P.c >= N.c) { const worse = P.c - (f.turnC ?? -1e9) < 20 ? 1 / 0.7 : 1; N.t = botGauss(S) * (ch.noise * (BOT_AIMW[wk] || 1) * worse + spr); N.c = P.c + (spr ? 5 : 10);
    if (fresh || !spr) N.e = N.t; }
  if (spr) N.e += (N.t - N.e) * 0.35;   // a held trigger walks the gun round smoothly (a jump every few steps swung the body to and fro)
  return N.e; }
