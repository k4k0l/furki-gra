// @furki rank=1260 core
// @furki export=botPath,botBadSet,botLineL
// furki bots — walking somewhere (D83 OWN; since AI-B3 the search is furki-AAS's A* by cost, bot_aas.js): on the map's 0.5 b walk grid in a
// window of ±20 b round the bot (a goal further away: the reached cell nearest to it), the path pulled straight where the grid lets one walk
// through, replanned every 30 steps or when the goal moves. Levels (Z107, v116): a search state is a cell and a level — up a ramp you are on
// level 1, on the deck's square you keep your level, the railings hold you on the deck, from under the deck a ramp is the abutment (the
// game's viaStep, as a walker meets it). Stuck (30 steps of trying with < 0.2 b moved, or 240 steps with no progress along the path): the cells
// it pushes into are marked bad for 400 steps, a short step back, a new plan round them; four of those with no progress: no way (the caller
// gives up). Out of a building's margin only along a line that crosses no building (a thin wall stays a wall). The brain's side: no world.
const BOTNAV = { win: 40, whole: 15000, every: 30, near: 0.35, stuckC: 30, stuckD: 0.2, noProg: 240, bad: 400, badMax: 12, back: 6, give: 4, burst: 60 };
let BOT_NQ = null, BOT_NP = null, BOT_NS = null, botNStamp = 0;   // the search's scratch (not state: the result never depends on it)
const botCell = (M, x, y) => [Math.floor(x / M.cell), Math.floor(y / M.cell)];
let BOT_GB = null, BOT_GBK = null;   // the map's grid as bytes (scratch, rebuilt for a new map; never state)
function botBytes(M) { if (BOT_GBK !== M.key) { BOT_GB = new Uint8Array(M.grid.length); for (let k = 0; k < M.grid.length; k++) BOT_GB[k] = M.grid.charCodeAt(k); BOT_GBK = M.key; }
  return BOT_GB; }
const botCode = (M, i, j) => (i < 0 || j < 0 || i >= M.nx || j >= M.ny ? 49 : botBytes(M)[j * M.nx + i]);
const botSq = (c) => c === 52 || c === 54;   // the deck's square (level 1 on it, 0 under it)
function botStepL(cb, ca, La, wet) {   // the level after a step from a cell of code ca at level La into one of code cb; −1: no step there
  if (cb === 49) return -1; if (cb === 50 || cb === 53) return wet ? 0 : -1;   // a building; water and the quay's edge (a swimmer only)
  if (cb === 51) return botSq(ca) && !La ? -1 : 1;   // a ramp: up (from under the deck: the abutment)
  if (botSq(cb)) { if (ca === 51) return 1; if (botSq(ca)) return cb === 54 && !La ? -1 : La; return cb === 54 ? -1 : 0; }   // the square: the level you came in on
  return botSq(ca) && La ? -1 : 0; }   // off the deck's side: the railing
function botFree(M, i, j, wet) { const c = botCode(M, i, j); return c === 48 || c === 51 || botSq(c) && c !== 54 || (wet && (c === 50 || c === 53)); }   // free on some level
function botLayerAt(M, me) { const [i, j] = botCell(M, me.x, me.y), c = botCode(M, i, j); return c === 51 ? 1 : botSq(c) ? (me.lay ? 1 : 0) : 0; }
function botGoalL(M, x, y, z) { if (z == null) return null; const [i, j] = botCell(M, x, y), c = botCode(M, i, j); return c === 51 ? 1 : botSq(c) ? (z > 0.5 ? 1 : 0) : 0; }
function botSegClear(M, x0, y0, x1, y1) {   // the segment crosses no building (each rectangle grown by 0.04 b): the way out of a margin cell
  const m = 0.04, L = new Set(); for (const [x, y] of [[x0, y0], [x1, y1], [(x0 + x1) / 2, (y0 + y1) / 2]]) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
    for (const k of M.buckets[(Math.floor(y / M.bk) + b) * M.bx + Math.floor(x / M.bk) + a] || []) L.add(k);
  for (const k of L) { const r = M.rects[k]; let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;   // Liang–Barsky
    for (const [p, q] of [[-dx, x0 - (r[0] - m)], [dx, r[2] + m - x0], [-dy, y0 - (r[1] - m)], [dy, r[3] + m - y0]]) {
      if (p === 0) { if (q < 0) { t0 = 2; break; } continue; } const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
    if (t0 <= t1) return false; }
  return true; }
function botLineL(M, x0, y0, L0, x1, y1, wet, bad) {   // walking straight from (x0, y0) at level L0 to (x1, y1): the level it ends on, −1 if it cannot
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.2)); let [ci, cj] = botCell(M, x0, y0), ca = botCode(M, ci, cj), L = L0;
  for (let k = 1; k <= n; k++) { const [i, j] = botCell(M, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); if (i === ci && j === cj) continue;
    if (bad && bad.has(j * M.nx + i)) return -1;
    if (i !== ci && j !== cj && (botStepL(botCode(M, i, cj), ca, L, wet) < 0 || botStepL(botCode(M, ci, j), ca, L, wet) < 0)) return -1;   // (no corner cut)
    const cb = botCode(M, i, j), nL = botStepL(cb, ca, L, wet); if (nL < 0) return -1; L = nL; ca = cb; ci = i; cj = j; }
  return L; }
function botSeeWalk(M, x0, y0, x1, y1, wet) { return botLineL(M, x0, y0, 0, x1, y1, wet, null) >= 0; }   // (level 0: hiding spots, cover)
function botPath(M, sx, sy, sL, gx, gy, gL, wet, bad) {   // waypoints [x, y, level] from (sx, sy) towards (gx, gy): [] when there is no way at all
  const whole = M.nx * M.ny <= BOTNAV.whole, W2 = BOTNAV.win, [si, sj] = botCell(M, sx, sy), [gi, gj] = botCell(M, gx, gy);
  const n = whole ? Math.max(M.nx, M.ny) : 2 * W2 + 1, i0 = whole ? 0 : si - W2, j0 = whole ? 0 : sj - W2, size = n * n;
  if (!BOT_NS || BOT_NS.length < 2 * size) { BOT_NQ = new Int32Array(2 * size); BOT_NP = new Int32Array(2 * size); BOT_NS = new Int32Array(2 * size); botNStamp = 0; }
  botNStamp = (botNStamp + 1) | 0; if (botNStamp === 0) { BOT_NS.fill(0); botNStamp = 1; }
  const cs0 = botCode(M, si, sj), L0 = cs0 === 51 ? 1 : botSq(cs0) ? sL : 0, gc = botCode(M, gi, gj), gspan = gc === 51 || botSq(gc);
  let h = 0, t = 0, best = -1, bestD = Infinity; const s0 = L0 * size + (sj - j0) * n + (si - i0); BOT_NQ[t++] = s0; BOT_NS[s0] = botNStamp; BOT_NP[s0] = -1;
  const G = botBytes(M), nx = M.nx, ny = M.ny, code = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? 49 : G[j * nx + i]);
  while (h < t) { const k = BOT_NQ[h++], L = k >= size ? 1 : 0, kk = k - L * size, ci = i0 + (kk % n), cj = j0 + ((kk / n) | 0), ca = code(ci, cj), deck = L && botSq(ca);
    const dd = (ci - gi) * (ci - gi) + (cj - gj) * (cj - gj) + (gL != null && gspan && L !== gL ? 16 : 0);
    if (dd < bestD) { bestD = dd; best = k; if (dd === 0) break; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const ni = ci + a, nj = cj + b, li = ni - i0, lj = nj - j0;
      if (li < 0 || lj < 0 || li >= n || lj >= n) continue; const cb = code(ni, nj);
      if (cb === 48 && !deck) { const q = lj * n + li; if (BOT_NS[q] === botNStamp) continue;   // (the common step: ground to ground)
        if (bad && !(ni === gi && nj === gj) && bad.has(nj * nx + ni)) continue;
        if (a && b && (botStepL(code(ci + a, cj), ca, L, wet) < 0 || botStepL(code(ci, cj + b), ca, L, wet) < 0)) continue;
        BOT_NS[q] = botNStamp; BOT_NP[q] = k; BOT_NQ[t++] = q; continue; }
      const goal = ni === gi && nj === gj; if (bad && !goal && bad.has(nj * nx + ni)) continue;
      let nL = botStepL(cb, ca, L, wet), esc = false;
      if (nL < 0 && (cb === 49 || cb === 53) && !L && (goal || (Math.abs(ni - si) <= 2 && Math.abs(nj - sj) <= 2))) { const px = k === s0 ? sx : (ci + 0.5) * M.cell,
        py = k === s0 ? sy : (cj + 0.5) * M.cell; if (botSegClear(M, px, py, goal ? gx : (ni + 0.5) * M.cell, goal ? gy : (nj + 0.5) * M.cell)) { nL = 0; esc = true; } }
      // (out of a building's margin round where it stands, or into the goal's cell — along a line that crosses no building: a thin wall stays a wall)
      if (nL < 0) continue;
      const q = nL * size + lj * n + li; if (BOT_NS[q] === botNStamp) continue;
      if (a && b && !esc && (botStepL(code(ci + a, cj), ca, L, wet) < 0 || botStepL(code(ci, cj + b), ca, L, wet) < 0)) continue;
      BOT_NS[q] = botNStamp; BOT_NP[q] = k; BOT_NQ[t++] = q; } }
  botPath.reached = bestD <= 2; if (best < 0) return []; const cells = []; for (let k = best; k >= 0 && k !== s0; k = BOT_NP[k]) cells.push(k); cells.reverse();
  const pts = cells.map((k) => { const L = k >= size ? 1 : 0, kk = k - L * size; return [(i0 + (kk % n) + 0.5) * M.cell, (j0 + Math.floor(kk / n) + 0.5) * M.cell, L]; });
  if (bestD === 0 && pts.length) { pts[pts.length - 1][0] = gx; pts[pts.length - 1][1] = gy; }
  const out = []; let cx = sx, cy = sy, cL = L0, k = 0;   // pulled straight: from where it stands, the furthest point it can walk to in a line
  while (k < pts.length && out.length < 8) { let far = k; for (let m = Math.min(pts.length - 1, k + 24); m > k; m--)   // (at most 24 cells ahead: replanned anyway)
    if (botLineL(M, cx, cy, cL, pts[m][0], pts[m][1], wet, bad) === pts[m][2]) { far = m; break; }
    out.push(pts[far]); [cx, cy, cL] = pts[far]; k = far + 1; }
  return out; }
function botBadSet(P, S) {   // the cells it keeps off: marked bad when it got stuck, and the drawbridge while it was last seen up (M3)
  const N = S.nav, M = P.map; if (!N.bad.length && !(M.draw && P.c - S.mem.drawC < 300)) return null; const B = new Set(N.bad.map((b) => b[0]));
  if (M.draw && P.c - S.mem.drawC < 300) { const [x0, y0, x1, y1] = M.draw; for (let y = y0 - 0.5; y <= y1 + 0.5; y += M.cell) for (let x = x0; x <= x1; x += M.cell) {
    const [i, j] = botCell(M, x, y); B.add(j * M.nx + i); } }
  return B; }
function botMarkBad(P, S) {   // stuck: the cell it pushes into and the waypoint's cell are bad for a while (never the one it stands in)
  const me = P.me, M = P.map, N = S.nav, a = me.h * BOT_D2R, [mi, mj] = botCell(M, me.x, me.y), add = (x, y) => { const [i, j] = botCell(M, x, y);
    if ((i !== mi || j !== mj) && i >= 0 && j >= 0 && i < M.nx && j < M.ny) N.bad.push([j * M.nx + i, P.c + BOTNAV.bad]); };
  add(me.x + Math.sin(a) * 0.45, me.y + Math.cos(a) * 0.45); if (N.path.length && Math.hypot(N.path[0][0] - me.x, N.path[0][1] - me.y) < 1.2) add(N.path[0][0], N.path[0][1]);
  if (N.bad.length > BOTNAV.badMax) N.bad.splice(0, N.bad.length - BOTNAV.badMax); }
function botNavTo(P, S, gx, gy, out, run, gz) {   // keys that walk the bot towards (gx, gy) (at level gz, when given); true once it is there or there is no way
  const me = P.me, M = P.map, R = M.rules, N = S.nav, d = Math.hypot(gx - me.x, gy - me.y); if (d < 0.12) return true;
  if (N.bad.length && N.bad[0][1] <= P.c) N.bad = N.bad.filter((b) => b[1] > P.c);
  const prog = (rem) => { N.best = rem; N.bestC = P.c; N.bx = me.x; N.by = me.y; N.bgx = gx; N.bgy = gy; };   // (progress: nearer along the way, or a goal
  // that moves with it — fleeing — left 1.5 b behind)
  const same = P.c - N.lastC <= BOTNAV.burst && Math.hypot(gx - (N.fx ?? 1e9), gy - (N.fy ?? 1e9)) <= 0.8;   // D77: bursts to one goal are one walk
  if (P.c - N.lastC > 5 && !same) { prog(1e9); N.sc = P.c; N.sx = me.x; N.sy = me.y; N.tc = 0; } N.lastC = P.c; N.fx = gx; N.fy = gy;   // (a fresh walk)
  if (Math.hypot(gx - N.gx, gy - N.gy) > 0.8) { prog(1e9); N.stk = 0; }   // a new goal: its progress counted afresh
  N.tc++; if (P.c - N.sc >= BOTNAV.stuckC) { if (N.tc >= BOTNAV.stuckC * 0.6 && Math.hypot(me.x - N.sx, me.y - N.sy) < BOTNAV.stuckD) {
      botMarkBad(P, S); N.c = -1e9; N.backT = P.c + BOTNAV.back; N.stk++; }
    N.sx = me.x; N.sy = me.y; N.sc = P.c; N.tc = 0; }
  if (P.c - N.bestC > BOTNAV.noProg) { botMarkBad(P, S); N.stk += 2; N.bestC = P.c; N.c = -1e9; }   // walking, but no nearer along the way
  if (N.stk >= BOTNAV.give) { N.stk = 0; N.no = true; N.path = []; N.best = 1e9; N.bestC = P.c; out.throttle = 0; out.sprint = 0; return true; }   // no way
  if (P.c < N.backT) { out.back = 1; out.throttle = 0; out.steer = 0; out.sprint = 0; return false; }   // a short step back from what it ran into
  const L = botLayerAt(M, me), gL = botGoalL(M, gx, gy, gz), bad = botBadSet(P, S), line = botLineL(M, me.x, me.y, L, gx, gy, me.swim, bad);
  let tx = gx, ty = gy, rem = d; if (line < 0 || (gL != null && line !== gL)) {
    if (Math.hypot(gx - N.gx, gy - N.gy) > 0.8 || P.c - N.c > BOTNAV.every || !N.path.length) { N.path = botAasPath(M, me.x, me.y, L, gx, gy, gL, me.swim, bad, botLanePen(P, S)); N.c = P.c;
      N.gx = gx; N.gy = gy; N.no = !botAasPath.reached; }   // AI-B3: furki-AAS (bot_aas.js)
    if (N.no && N.path.length <= 1) { N.path = []; out.throttle = 0; out.sprint = 0; return true; }   // no way there: it stops short (the caller gives up)
    while (N.path.length > 1 && Math.hypot(N.path[0][0] - me.x, N.path[0][1] - me.y) < (N.path[0][3] ? 0.1 : BOTNAV.near)) N.path.shift();   // (a passage's end: close)
    if (N.path.length) { [tx, ty] = N.path[0]; rem = Math.hypot(tx - me.x, ty - me.y); for (let k = 1; k < N.path.length; k++) rem += Math.hypot(N.path[k][0] - N.path[k - 1][0],
      N.path[k][1] - N.path[k - 1][1]); } }
  else { N.gx = gx; N.gy = gy; N.path = []; }
  const Q = line < 0 && N.path.length && N.path[0].length > 4 ? N.path[0] : null; let tight = false;   // AI-B3: through a passage (its far end carries its start):
  if (Q) { const ax = Q[4], ay = Q[5], dx = Q[0] - ax, dy = Q[1] - ay, l = Math.hypot(dx, dy) || 1, u = ((me.x - ax) * dx + (me.y - ay) * dy) / l;   // along its line,
    if (u > -0.15) { const a = Math.min(l, Math.max(0, u) + 0.3) / l; tx = ax + dx * a; ty = ay + dy * a; tight = true; } }   // 0.3 b ahead of where it is on it, walking
  if (rem < N.best - 0.5 || (Math.hypot(gx - N.bgx, gy - N.bgy) > 1.5 && Math.hypot(me.x - N.bx, me.y - N.by) > 1.5)) { prog(rem); N.stk = 0; }
  const want = botBear(tx - me.x, ty - me.y), e = botWrap(want - me.h); out.steer = botSteerTo(R, me.h, me.turnT, want, tight ? 1 : 3);
  out.throttle = Math.abs(e) < (tight ? 12 : 55) ? 1 : 0; out.back = 0;   // (a passage: the bollards leave 0.28 b — straight and at a walk)
  out.sprint = run && out.throttle && d > 1.5 && !tight && !me.swim && me.stam > (me.sprinting ? 12 : 45) ? 1 : 0; return false; }
