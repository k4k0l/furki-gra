// @furki rank=470 core
// furki sandbox — Z228 slice Z5 (DLK, OWN): the junction lock by the ways through it, at a junction where a new diagonal piece ends (on the maps
// that ask for it: CITY.lockPaths — zatoka). The six-arm junction Zakole × Floriańska × the two avenues jammed (traffic_regress … five, seeds
// 7/11/23: the longest stop 834/901/572 c, 3/4/0 episodes): its box is big (the stop lines up to 6.5 b off its middle, before the avenues'
// mouths), a turning car took it alone, so a straight car or a right-turner waited behind a turner whose way never came near its own, and a
// stream of left-turners starved Floriańska's northbound cars (whoever came first took the box, again and again). Here a car's way through
// the box (from its stop line along its lane, its arc, on to the box's far edge) is a polyline: two cars share the box when the rest of the
// holder's way (from its rear on — the way behind it is free again) keeps off the newcomer's by their half widths and DLK.m, whoever is
// turning; one behind another on the same way from the same lane follows it (traffic.js: on the arc too it sees the car ahead — dlkSameArc).
// A car does not take the box over a conflicting car that has stood longer at its stop line (also over a red) and may go now (its green or
// its arc's start in the box, room in its exit) — the oldest first. A holder keeps the box until its rear is past the box's far edge (the
// M1 radius dropped a lock taken 6.5 b out the next step: the car drove the box unannounced). A diagonal's car there goes on either street's
// green (diag_traffic.js dgEndGo: on one axis's green the two avenues, Floriańska both ways and their turners shared 84 c). Elsewhere, and on
// the old town, traffic.js lockOK / diag_traffic.js dgLockOK as before (DLK.on false: not a step of theirs changes).
const DLK = { on: !!(MAPCAP.city && CITY.lockPaths), m: 0.3, keep: 60, step: 0.25, at: new Map(), path: new Map(), gap: new Map(), cap: { path: 300, gap: 800 } };
// Z231 (D425): a memo of a pure function of the town's fixed geometry, bounded — the least recently used out past cap (M.miss: computed);
// DLK's and JX's ways were kept for the whole game: a long one filled them junction by junction (soak 8 seats, 60 game min: 6–8 MB, growing).
function memoCap(M, k, cap, make) { let v = M.get(k); if (v !== undefined) { M.delete(k); M.set(k, v); return v; }
  M.miss = (M.miss || 0) + 1; v = make(); M.set(k, v); if (M.size > cap) M.delete(M.keys().next().value); return v; }
if (DLK.on && CITYNET) for (const N of CITYNET.junctions) if (N.dgs ? N.dgs.some((r) => r.seg.id) : N.dg && N.dg.seg && N.dg.seg.id) DLK.at.set(N.i + ',' + N.j, N);
const dlkRev = (e) => (DGDIR[e] ? (DGDIR[e].g > 0 ? DGDIR[e].S.H : DGDIR[e].S.G) : BACK[e]);
const dlkStop = (N, d) => (DGDIR[d] ? N.dg.dstop[d] || 0 : stopBox(N, d));   // a way's stop line off the junction's middle
const dlkEdge = (N, e) => dlkStop(N, dlkRev(e));   // the box's far edge on the way out: the stop line of the way coming in there
function dlkMove(N, V) {   // a car's way through the junction: [from, to, lane, bus]
  const ai = V.ai, dg = !!DGDIR[ai.d], e = dg ? ai.dgOut : ai.turn || ai.d; if (!e) return null;
  return [ai.d, e, ai.lane || 0, !!V.t.bus]; }
function dlkPath(N, mv) {   // the way's middle line from its stop line to the box's far edge, points DLK.step apart
  return memoCap(DLK.path, N.i + ',' + N.j + ':' + mv.join(','), DLK.cap.path, () => dlkPath0(N, mv)); }
function dlkPath0(N, mv) { const P = [];
  const [d, e, lane, bus] = mv, a = DIRS[d], b = DIRS[e], s0 = dlkStop(N, d), s1 = dlkEdge(N, e), h = DLK.step;
  if (d === e) { const [ox, oy] = cityLaneOff(d, N.x - a[0] * 3, N.y - a[1] * 3, lane);
    for (let t = -s0; t <= s1 + 1e-6; t += h) P.push([N.x + ox + a[0] * t, N.y + oy + a[1] * t]); }
  else { const A = planTurn(N, d, e, bus, lane), back = (N.x - A.S[0]) * a[0] + (N.y - A.S[1]) * a[1];   // (back: the arc's start before the middle)
    for (let t = s0 - back; t > 0; t -= h) P.push([A.S[0] - a[0] * t, A.S[1] - a[1] * t]);
    const n = Math.max(2, Math.ceil(Math.abs(A.sweep) * A.R / h)); for (let j = 0; j <= n; j++) { const g = A.a0 + A.sweep * j / n;
      P.push([A.C[0] + Math.sin(g) * A.R, A.C[1] + Math.cos(g) * A.R]); }
    for (let t = h; (A.E[0] + b[0] * t - N.x) * b[0] + (A.E[1] + b[1] * t - N.y) * b[1] <= s1 + 1e-6; t += h) P.push([A.E[0] + b[0] * t, A.E[1] + b[1] * t]); }
  return P; }
function dlkGap(N, ma, mb) {   // the least distance from the rest of way mb (from its point i on) to way ma, for every i (Infinity: one follows the
  // other on the same way from the same lane — the car behind sees it, on the arc too: dlkSameArc)
  return memoCap(DLK.gap, N.i + ',' + N.j + ':' + ma.join(',') + '|' + mb.join(','), DLK.cap.gap, () => dlkGap0(N, ma, mb)); }
function dlkGap0(N, ma, mb) { const A = dlkPath(N, ma), B = dlkPath(N, mb), g = B.map(() => Infinity);
  if (!(ma[0] === mb[0] && ma[1] === mb[1] && A.length && B.length && Math.hypot(A[0][0] - B[0][0], A[0][1] - B[0][1]) < 0.1)) {
    for (let i = B.length - 1; i >= 0; i--) { let m = i + 1 < B.length ? g[i + 1] : Infinity; for (const p of A) m = Math.min(m, Math.hypot(p[0] - B[i][0], p[1] - B[i][1])); g[i] = m; } }
  return g; }
function dlkFrom(N, mb, U) {   // where a car holding the box is on its way: the point by its rear (its way behind it is free again); 0 off its way
  const B = dlkPath(N, mb); let k = 0, d = Infinity; B.forEach((p, i) => { const e = Math.hypot(p[0] - U.st.x, p[1] - U.st.y); if (e < d) { d = e; k = i; } });
  return d > 1 ? 0 : Math.max(0, k - Math.ceil((U.t.L / 2 + 0.2) / DLK.step)); }
const dlkFits = (N, ma, mb, V, U, i0 = 0) => { if (!ma || !mb) return true; const g = dlkGap(N, ma, mb); return (g.length ? g[Math.min(i0, g.length - 1)] : Infinity)
  >= (V.t.W + U.t.W) / 2 + DLK.m; };
function dlkOK(W, J, V) {   // traffic.js lockOK / diag_traffic.js dgLockOK at such a junction (their ghosts gone)
  const key = J.i + ',' + J.j, N = DLK.at.get(key), L = (W.locks || {})[key], mv = dlkMove(N, V);
  if (L && L.holders.has(V)) return true;
  const Q = (W.dlkQ || (W.dlkQ = {}))[key] || (W.dlkQ[key] = new Map()), me = Q.get(V), since = me && W.cycle - me.c <= DLK.keep ? me.t : W.cycle;
  if (mv) Q.set(V, { t: since, c: W.cycle, mv });   // (at its stop line since then: the queue's order, also over a red)
  if (L) for (const H of [...L.holders]) { const hm = H.ai.lock.mv || dlkMove(N, H); if (dlkPast(N, H, hm)) { lockDrop(W, H); continue; }
    if (!dlkFits(N, mv, hm, V, H, dlkFrom(N, hm, H))) return false; }   // (the rest of its way only)
  for (const [U, q] of Q) { if (U === V) continue; if (W.cycle - q.c > DLK.keep || !W.veh.includes(U) || !U.ai) { Q.delete(U); continue; }
    if ((q.t < since || (q.t === since && (U.uid || 0) < (V.uid || 0))) && !dlkFits(N, mv, q.mv, V, U) && dlkGo(W, N, U, q.mv)) return false; }
  return true; }   // (v220 fix: a queued car that lost its driver — taken by a player, a wreck — leaves the queue; z230_ahead on zatoka threw on U.ai.d)
const dlkSameArc = (A, B) => !!A && !!B && !!A.C && !!B.C && Math.abs(A.C[0] - B.C[0]) + Math.abs(A.C[1] - B.C[1]) < 0.01 && Math.abs(A.R - B.R) < 0.01 && A.sweep === B.sweep;
// (traffic.js: on an arc a car sees the car ahead on the same arc — two cars on one turn shared a junction here, the one behind ran into the other)
const dlkPast = (N, H, hm) => !!hm && H.ai.d === hm[1] && !H.ai.arc && (H.st.x - N.x) * DIRS[hm[1]][0] + (H.st.y - N.y) * DIRS[hm[1]][1] > dlkEdge(N, hm[1]) + H.t.L / 2 + 0.1;
// (a holder out on its way past the box's far edge: the box no longer its — its lock goes)
function dlkGo(W, N, U, mv) {   // a car waiting longer may go now: at its stop line still, its exit has room, and it stands in the box (at its arc's
  // start) or its light lets it
  const dj = Math.hypot(N.x - U.st.x, N.y - U.st.y), s0 = dlkStop(N, U.ai.d) + U.t.L / 2;
  if (U.ai.lock || dj > s0 + 1 || exitBlocker(W, U, N, mv[1])) return false; if (dj < s0 - 0.15) return true;
  if (DGDIR[U.ai.d]) return dgEndGo(W, N, U); const ph = lightPhase(W, N.i, N.j), ns = U.ai.d === 'N' || U.ai.d === 'S', m = ns ? ph.ns : ph.ew, L = TRAFFIC.light;
  return m === 'g' || (m === 'f' && (ns ? ph.nsT : ph.ewT) >= L.green + L.amber + L.red + L.flash - 5); }
function dlkTake(J, V) {   // traffic.js lockTake / diag_traffic.js dgLockTake: the way it takes, the box held until its rear is past the far edge
  const N = DLK.on && DLK.at.get(J.i + ',' + J.j); if (!N || !V.ai.lock) return; const mv = dlkMove(N, V); if (!mv) return; V.ai.lock.mv = mv;
  const base = Math.min(TRAFFIC.box + V.t.L / 2 + 0.2, ROAD / 2 + V.t.L / 2 + 0.3), need = Math.max(dlkStop(N, mv[0]), dlkEdge(N, mv[1])) + V.t.L / 2 + 0.25;
  V.ai.lock.m = Math.max(V.ai.lock.m || 0, need - base); }
