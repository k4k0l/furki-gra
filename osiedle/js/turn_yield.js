// @furki rank=425 core
// @furki export=TURNYIELD,turnPath,turnWalker,turnWait,turnHold,turnStand
// @furki switch=TURNYIELD url=turnyield default=on z=Z323 d=D336 v=v242 — TURNYIELD=0: a town car turning into a street drives over its crossing
// @furki switch=TURNYIELD — while a walker is on it, stopping only for one right at its nose (traffic.js arc probe), and walkers step in front of a turner standing at its line (v241)
// furki — Z323 (D336, OWN; the sceptic of v236, an old error of Z124 „nikt nie jest przejechany”): „skręcające auto nie ustępuje pieszemu,
// który już idzie po przejściu, w które auto skręca”. The case re-found on v241 (zatoka, seed 3 of z300's scene, c 3590; the row's seed 7 is gone): a car waiting at red to turn right,
// a walker already on the crossing of the street it turns into; at green the car drove its arc into his way and braked only with him 0.6 b
// from its path (the arc probe sees no further), passing 0.7 b behind him. The rule now, in the town (traffic.js targetSpeed):
// (1) at its stop line, before the junction's box, a turning car (left or right, not a U-turn nor the diagonal avenue's) looks along its way —
// to its arc, round it, 3 b down its exit lane — for crossings it crosses (a walker's: from where he stepped off, p.back, to his far kerb)
// with a walker who has not cleared its way: past the crossing point by less than the car's half-width + 0.6 b and short of it by at most
// TURNYIELD.wait b; it waits there, as at a red light (the lock given back), until he is past — so it does not stand in the box;
// (2) committed already (the lock or the arc: he stepped off after it went — a walker looks before he steps, sim.js kerbLook), it stops
// short of the crossing if it still can (its nose not over the crossing's line), for a walker short of the point by at most TURNYIELD.go b.
// A walker at the edge of a median's island (where median.js isleWait holds him) outside the car's body is not in it (D3121: was its band); one walking over it is.
const TURNYIELD = { on: !!MAPCAP.townTraffic && CITYSW('turnyield', typeof FURKI_TURNYIELD !== 'undefined' ? FURKI_TURNYIELD : true),
  near: 9, wait: 3.5, go: 2.5, slow: 0.05, clear: 0.6, margin: 0.35, exit: 3, assert: 90, walk: 0.045, mis: 1.25 };   // mis: the mistakes' odds × (spawn_back.js, D336)
function turnPath(V, J) {   // the rest of a turning car's way, a point every 0.1 b: to its arc's start, round the arc, TURNYIELD.exit b down its exit lane
  const ai = V.ai, st = V.st, out = []; let A = ai.arc, ang;
  if (!A) { if (!J) return out; A = planTurn(J, ai.d, ai.turn, !!V.t.bus, ai.lane); const [dx, dy] = DIRS[ai.d], toS = Math.min((A.S[0] - st.x) * dx + (A.S[1] - st.y) * dy, 6);
    for (let s = 0; s < toS; s += 0.1) out.push([st.x + dx * s, st.y + dy * s, s]); ang = A.a0; } else ang = ai.ang;
  const s0 = out.length ? out[out.length - 1][2] + 0.1 : 0, sg = Math.sign(A.sweep), arc = Math.max(0, Math.abs(A.sweep) - Math.abs(ang - A.a0)) * A.R;
  for (let s = 0; s < arc; s += 0.1) { const a = ang + sg * s / A.R; out.push([A.C[0] + Math.sin(a) * A.R, A.C[1] + Math.cos(a) * A.R, s0 + s]); }
  const [ex, ey] = DIRS[ai.turn], s1 = s0 + arc; for (let s = 0; s <= TURNYIELD.exit; s += 0.1) out.push([A.E[0] + ex * s, A.E[1] + ey * s, s1 + s]);
  return out; }
function turnWalker(W, V, J, back, vi) {   // (vi: V's index in tick()'s car loop, skan.js)   // the nearest walker in the way of a turning car's crossing: { p, s: way to the crossing point } or null (back: b, or (p, d) → b)
  const ai = V.ai; if (!ai || !ai.turn || !DIRS[ai.d] || (ai.turn !== LEFT_OF[ai.d] && ai.turn !== RIGHT_OF[ai.d]) || (!ai.arc && !J)) return null;
  const ws = [], PL = W.peds, C = SKAN.on ? skanCarPeds(W, V, typeof back === 'function' ? 'th' : 'tw', vi) : null, cn = C ? C.n : 0, vx = V.st.x, vy = V.st.y;   // zwyd: the
  const r = TURNYIELD.near, cm = r + SKAN.m;   // people's copy as a sieve (skan.js; one within near b is within near on an axis), then the same tests in the same order
  for (let i = 0; i < PL.length; i++) { const p = PL[i]; if (i < cn && C.o[i] === p && (Math.abs(C.x[i] - vx) > cm || Math.abs(C.y[i] - vy) > cm)) { if (SKAN.check) skanChk(p, vx, vy, r); continue; }
    if (p.mode === 'cross' && p.back && Math.hypot(p.x - vx, p.y - vy) < r) ws.push(p); }
  if (!ws.length) return null;
  const path = turnPath(V, J), band = V.t.W / 2 + TURNYIELD.clear; let best = null;
  for (const p of ws) { const sx = p.back[2], sy = p.back[3], L = Math.hypot(p.tx - sx, p.ty - sy); if (L < 0.5) continue;
    const ux = (p.tx - sx) / L, uy = (p.ty - sy) / L, side = (q) => (q[0] - sx) * uy - (q[1] - sy) * ux;   // which side of his crossing's line a point is
    for (let k = 1; k < path.length; k++) { const a = side(path[k - 1]), b = side(path[k]); if ((a > 0) === (b > 0) && a !== 0) continue;
      const f = a === b ? 0 : a / (a - b), X = [path[k - 1][0] + (path[k][0] - path[k - 1][0]) * f, path[k - 1][1] + (path[k][1] - path[k - 1][1]) * f];
      const t = (X[0] - sx) * ux + (X[1] - sy) * uy; if (t < -0.3 || t > L + 0.3) continue;   // the way crosses his line beyond his crossing
      const s = (p.x - X[0]) * ux + (p.y - X[1]) * uy;   // + : past the point along his way
      const d = path[k - 1][2] + 0.1 * f, bk = typeof back === 'function' ? back(p, d) : back;
      if (s < band && s > -bk && !(s < -V.t.W / 2 - 0.1 && isleEdge(p, ux, uy))) { if (!best || d < best.s) best = { p, s: d }; }   // v283fixC (D3121): one waiting
      // at the island's edge short of its body — he waits there for it (isleWait: kerbLook, turnStand), it for him within its band: zlimo zatoka seed 11, a green lost
      break; } }
  return best; }
const isleEdge = (p, ux, uy) => ISLE.on && isleAt(p.x, p.y) && !isleAt(p.x + ux * ISLE.edge, p.y + uy * ISLE.edge);   // at an island's edge, where he waits (median.js
// isleWait) — one walking over the island is on his way
function turnWait(W, V, J, vi) { const w = turnWalker(W, V, J, TURNYIELD.wait, vi); if (w) V.ai.pedT = (V.ai.pedT || 0) + 1; return w; }   // (1), its wait counted
function turnHold(W, V, J, vi) {   // committed (the lock or its arc): stop short of the crossing for a walker who stepped on after it went — while it can
  const ai = V.ai; if (!ai.arc && !ai.lock) return false; if (ai.arc) ai.pedT = 0;
  const reach = (p, d) => Math.min(TURNYIELD.near, TURNYIELD.go + (p.spd || TURNYIELD.walk) * d / Math.max(Math.abs(V.st.v), TURNYIELD.slow));   // v259: and one who
  const w = turnWalker(W, V, J, reach, vi); if (!w) return false;   // walks into its way by the time it gets there (zatoka seed 16 c 2352: on an 8.6 b crossing, 3.8 b short at its arc's start)
  const nose = w.s - V.t.L / 2, v = V.st.v; return nose > -0.1 && nose - TURNYIELD.margin < v * v / (2 * TRAFFIC.decel) + v + 0.05; }
// (3) the other side (z300 on zatoka, 64 seeds, seed 25 c 2760–3601: a car turning right from the south stood 858 c — at each green new
// walkers stepped on its exit crossing, a standing car being no car to them, sim.js kerbLook): a walker about to step on a crossing waits
// (walks on round his lot, as for a car coming) for a turning car standing first at its line (ai.first: whatever holds it — the light, a walker, an oncoming car), its light
// green or turning green before he could be over (the crossing's length at TURNYIELD.walk b a step, at least LOOKSTAND.soon steps — z274 on
// the village, seed 7 c 1446–2008: walkers who stepped on at red were on it at green, the convoy's turner lost its green, 679 c), whose way
// crosses his — so once those on the crossing are over, it goes. (z300 on zatoka, seed 10 c 3400–4009: walkers
// who stepped on at red were still on it at each green, 646 c) — once it has waited TURNYIELD.assert steps for walkers at its line, whatever
// its light: those over, nobody new steps in its way before it has turned. (4) Z423 (zsz1, D750; miasto seed 14 c 4979 of z323): a car stopped on its
// arc of the turn (it held for a walker on its exit's crossing, turnHold) is such a car too, whatever its light: the walker, over at the far
// kerb, turned straight back onto the same crossing as it pulled off — and it, off its arc and straight by then, drove onto the crossing.
function turnStand(W, V, x0, y0, x1, y1) { const ai = V.ai;
  if (!ai || !ai.turn || !DIRS[ai.d] || (ai.turn !== LEFT_OF[ai.d] && ai.turn !== RIGHT_OF[ai.d])) return false;
  if (Math.hypot((x0 + x1) / 2 - V.st.x, (y0 + y1) / 2 - V.st.y) > TURNYIELD.near) return false;
  const J = ai.arc ? null : junctionAhead(V.st.x, V.st.y, ai.d); if (!ai.arc && (!ai.first || !J || J.dead || J.bend)) return false;   // (Z423: one stopped on its
  // arc — it stood for a walker on its exit's crossing — goes the moment he is over: one at the far kerb never steps back in front of it)
  if (J && !J.nolight && !(ai.pedT > TURNYIELD.assert)) { const L = TRAFFIC.light, P = L.green + L.amber + L.red + L.flash, ph = lightPhase(W, J.i, J.j);
    const ns = ai.d === 'N' || ai.d === 'S', m = ns ? ph.ns : ph.ew, t = ns ? ph.nsT : ph.ewT;
    if (!(m === 'g' || ((m === 'r' || m === 'f') && P - t < Math.max(LOOKSTAND.soon, Math.hypot(x1 - x0, y1 - y0) / TURNYIELD.walk)))) return false; }
  const path = turnPath(V, J), ux = x1 - x0, uy = y1 - y0, cr = (ax, ay, bx, by) => ax * by - ay * bx;
  for (let k = 1; k < path.length; k++) { const [px, py] = path[k - 1], rx = path[k][0] - px, ry = path[k][1] - py, den = cr(rx, ry, ux, uy); if (Math.abs(den) < 1e-12) continue;
    const t = cr(x0 - px, y0 - py, ux, uy) / den, u = cr(x0 - px, y0 - py, rx, ry) / den; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true; }
  return false; }
