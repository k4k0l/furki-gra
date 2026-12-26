// @furki rank=1290 core
// @furki export=botRoadPath
// furki bots — MANIFEST-AI AI-B5 (§5.7; D94, OWN): driving with your keys. The way: on the estate along the streets' middle lines from
// junction to junction (its streets cross the whole map: the shortest way over their crossings); in the town the walk grid's path until
// AI-B3's lanes. Followed by
// pure pursuit — a point on it ahead by 1–3 b (more the faster), the wheel as pulses of −1/0/1 (sigma-delta of the error / 20°: never
// bang-bang). The speed: the car's own v_max(r) (AI-B5a's probe, ai_vmax_probe.js) at the radius the turn ahead asks, times the level's
// share (the gas pressed in that share of the steps too: a beginner eases on), and no faster than it can stop for the end of the way. The brain's side:
// no world here, only the Percept and the map; its state plain JSON.
const BOT_VMAX = { r: [1.5, 2, 3, 5, 8], A: [0, 0.24, 0.26, 0.26, 0.26], B: [0.13, 0.18, 0.2, 0.2, 0.2], C: [0.11, 0.11, 0.11, 0.11, 0.11] };   // b/step
const BOT_DRV = { gain: 25, damp: 8, skill: 1, turn: 1, lane: 0.75 };   // the wheel: error / gain, less damp × the turn of the last step; skill: a level's share
// of the car's speed (1 − skill × (1 − drive): level 5 0.98, 4 0.94, 1 0.85), the same in a turn; the gas pressed in that share of the steps
const BOT_TOP = { A: 0.53, B: 0.35, C: 0.24 };   // the straight's speed it allows itself: 85% of each car's top (0.62, 0.41, 0.28), b/step
function botVmaxAt(cls, r) { const R = BOT_VMAX.r, T = BOT_VMAX[cls] || BOT_VMAX.B; if (r >= 12) return BOT_TOP[cls] || BOT_TOP.B; if (r <= R[0]) return T[0] || 0.06;
  for (let k = 1; k < R.length; k++) if (r <= R[k]) return T[k - 1] + (T[k] - T[k - 1]) * (r - R[k - 1]) / (R[k] - R[k - 1]);
  const top = BOT_TOP[cls] || BOT_TOP.B; return T[T.length - 1] + (top - T[T.length - 1]) * (r - 8) / 4; }   // (8–12 b: towards the straight's)
function botAhead(path, me, L) {   // pure pursuit: the point L b along the path past its point nearest the car (the path's end when shorter)
  if (path.length < 2) return path[0] || [me.x, me.y]; let bi = 0, bt = 0, bd = Infinity;
  for (let i = 0; i + 1 < path.length; i++) { const [ax, ay] = path[i], [bx, by] = path[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((me.x - ax) * dx + (me.y - ay) * dy) / l2)), d = Math.hypot(ax + dx * t - me.x, ay + dy * t - me.y); if (d < bd) { bd = d; bi = i; bt = t; } }
  let [px, py] = [path[bi][0] + (path[bi + 1][0] - path[bi][0]) * bt, path[bi][1] + (path[bi + 1][1] - path[bi][1]) * bt], left = L;
  for (let i = bi + 1; i < path.length; i++) { const [x, y] = path[i], d = Math.hypot(x - px, y - py); if (d >= left) return [px + (x - px) * left / d, py + (y - py) * left / d];
    left -= d; px = x; py = y; } return [px, py]; }
function botDriveTo(P, S, path, out) {   // keys that drive the bot's car along path (points [x, y]) — from bot_brain.js botDrive
  const me = P.me, v = me.car ? me.car.v : 0, cls = (me.car && me.car.cls) || 'B', ch = S.ch, L = Math.max(1, Math.min(3, 0.8 + 5 * v));
  const [tx, ty] = botAhead(path, me, L), want = botBear(tx - me.x, ty - me.y), dir = me.car && v > 0.02 ? me.car.phi : me.h, e = botWrap(want - dir);
  const D = S.drv || (S.drv = { sd: 0, h: me.h }), dh = botWrap(me.h - D.h); D.h = me.h;   // (its own turn last step damps the wheel: no weaving)
  D.sd += Math.max(-1, Math.min(1, (e - BOT_DRV.damp * dh) / BOT_DRV.gain)); const st = D.sd > 0.5 ? 1 : D.sd < -0.5 ? -1 : 0; D.sd -= st;   // (pulses)
  const a = Math.abs(e) * BOT_D2R, r = a > 0.01 ? L / (2 * Math.sin(Math.min(a, 1.5))) : 99, turn = r < 12;
  let left = 0, px = me.x, py = me.y; for (const [x, y] of path) { left += Math.hypot(x - px, y - py); px = x; py = y; }
  const f = 1 - BOT_DRV.skill * (1 - ch.drive), vt = Math.min(botVmaxAt(cls, r) * (turn ? f ** BOT_DRV.turn : f), 0.03 + 0.06 * left);   // (the level's share)
  D.gas = (D.gas || 0) + (v < vt - 0.005 ? f : 0); const gas = D.gas >= 0.5 ? 1 : 0; D.gas -= gas;   // (a beginner eases on: the gas as pulses, f of the steps)
  out.steer = st; out.throttle = gas; out.brake = v > vt + 0.03 ? 1 : 0; out.back = 0; return out; }
function botRoadWet(M, a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25);   // a stretch of street with water on its middle line
  for (let i = 0; i <= n; i++) { const [ci, cj] = botCell(M, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); if (botCode(M, ci, cj) === 50) return true; } return false; }
function botRoadPath(M, sx, sy, gx, gy) {   // the estate: the shortest way along the streets' middle lines, as points (null in the town)
  if (M.city || !M.roads) return null; const V = M.roads.v, H = M.roads.h, snap = (x, y) => { const v = V.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
    const h = H.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a)); return Math.abs(v - x) <= Math.abs(h - y) ? [v, y, 'v'] : [x, h, 'h']; };
  const s = snap(sx, sy), g = snap(gx, gy), pts = [s, g], via = M.roads.via;   // (AI-B3: no turn on the viaduct's square, as the traffic's nbrs)
  for (const x of V) for (const y of H) if (!via || Math.hypot(x - via[0], y - via[1]) > 0.5) pts.push([x, y, 'x']);
  const on = (p, line, c) => (line === 'v' ? Math.abs(p[0] - c) < 1e-6 : Math.abs(p[1] - c) < 1e-6), nb = pts.map(() => []);
  for (const [line, cs] of [['v', V], ['h', H]]) for (const c of cs) { const L = pts.map((p, k) => [p, k]).filter(([p]) => on(p, line, c))
      .sort((a, b) => (line === 'v' ? a[0][1] - b[0][1] : a[0][0] - b[0][0]));
    for (let k = 1; k < L.length; k++) { const a = L[k - 1][1], b = L[k][1], d = Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
      if (botRoadWet(M, pts[a], pts[b])) continue; nb[a].push([b, d]); nb[b].push([a, d]); } }   // (no street over water but a bridge)
  const dist = pts.map(() => Infinity), from = pts.map(() => -1), done = pts.map(() => false); dist[0] = 0;
  for (;;) { let k = -1; for (let i = 0; i < pts.length; i++) if (!done[i] && (k < 0 || dist[i] < dist[k])) k = i; if (k < 0 || !isFinite(dist[k]) || k === 1) break;
    done[k] = true; for (const [m, d] of nb[k]) if (dist[k] + d < dist[m]) { dist[m] = dist[k] + d; from[m] = k; } }
  if (!isFinite(dist[1])) return null; const C = []; for (let k = 1; k >= 0; k = from[k]) C.unshift([pts[k][0], pts[k][1]]);
  return botKeepRight(C).concat([[gx, gy]]); }
function botKeepRight(C) {   // the middle line's points moved into the right-hand lane (0.75 b right of the way; a corner where the two lanes cross)
  const n = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l * BOT_DRV.lane, -dx / l * BOT_DRV.lane]; };
  if (C.length < 2) return C; const out = [[C[0][0] + n(C[0], C[1])[0], C[0][1] + n(C[0], C[1])[1]]];
  for (let i = 1; i + 1 < C.length; i++) { const p = n(C[i - 1], C[i]), q = n(C[i], C[i + 1]); out.push([C[i][0] + p[0] + q[0] - (p[0] * q[0] + p[1] * q[1]) / BOT_DRV.lane * p[0] / BOT_DRV.lane,
    C[i][1] + p[1] + q[1] - (p[0] * q[0] + p[1] * q[1]) / BOT_DRV.lane * p[1] / BOT_DRV.lane]); }   // (straight on: the one shift; a right angle: both)
  const m = C.length - 1, l = n(C[m - 1], C[m]); out.push([C[m][0] + l[0], C[m][1] + l[1]]); return out; }
