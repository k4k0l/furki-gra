// @furki rank=1890 view
// furki sandbox — Z298 (Michał 18.12 22:42: „Misje nie mają jasnych strzałek na ekranie wskazujących w którym kierunku jechać samochodem - nie
// wiem też czy ich kropki pojawiają się na mapie. Najfajnie byłoby gdyby w trakcie misji na minimapie pojawiała się "najkrótsza" (…) trasa
// zaznaczona jak na GPS jako nitka po ulicach do celu.”; D240, OWN): the way to a mission's target, for every player of the picture.
// (1) An arrow round your car (or you on foot) pointing at the target (D1720: at the thread's next turn; D1895: on foot with the line clear,
// at it) — an order's pickup, then its drop; the courier match's bag, then its
// finish — with its distance, in the target's colour on a dark edge (drawn over the night's light: it reads by day and by night); a split
// screen's half shows its own player's. (2) The target's dot on the corner map (held at its edge while off it) and on the whole board.
// (3) The GPS thread on both maps: the shortest way along the streets from you to the target — A* over the town's junction net in a car
// (CITYNET: a one-way street only its way; the diagonals' pieces both ways), the pavement net on foot (pavenet.js pavePath), the estate's
// grid (trips.js nbrs). Planned again only when the target changes or moves off the thread's end, you get in or out, or you leave the
// thread by NAV.off b — at most once in NAV.gap steps. View layer: nothing here is read by the step (a network guest plans from his copy of
// his own order — the host's numbers, the same thread). NAVSRC: one function per kind of mission giving its target (a new mission adds its own).
// No switches: ?navarrow=0 and ?gps=0 went in D363 (Z298 confirmed).
const NAV = { off: 3, offFoot: 2, gap: 12, near: 2.5, uturn: 8, G: null, byP: new Map(), turn: false, wprost: true, adv: 2.5, advFoot: 0.6, bend: 8, see: 0.25,
  line: '#ff7ae0', edge: '#1a0c14', tick: '#fff4fb', stats: { plans: 0, ms: 0, pops: 0, last: 0 }, dol: true };   // (dol: v275h D1952 — the label off the bottom bar)
const NAVSRC = [
  (W, P) => {   // the town's orders (jobs.js, taxi.js): yours — its pickup while taken, its drop in transit (a guest: his copy, jobs.js jobApply)
    if (typeof jobDef !== 'function' || !W.jobs || !W.jobs.list) return null;
    const o = W.jobs.list.find((q) => q.by === P.id && (q.st === 'taken' || q.st === 'transit')); if (!o) return null;
    const pick = o.st === 'taken', L = pick ? o.from : o.to, R = jobDef(o).txt.ring;
    return { x: L.x, y: L.y, col: pick ? '#ffb347' : '#9fe0a0', lab: (pick ? R[0] : R[1]).toLowerCase(), key: `job${o.id}:${o.st}` }; },
  (W, P) => {   // the courier match (courier.js): the bag while it lies or another has it; your finish while you carry it in a delivery
    const G = W.game, b = W.bag; if (!G || !b) return null; const mine = typeof ptok === 'function' && b.holder === ptok(P);
    if (mine) return G.mode === 'deliver' && G.drop ? { x: G.drop.x, y: G.drop.y, col: '#ffb347', lab: 'meta', key: 'meta' } : null;
    return { x: b.x, y: b.y, col: '#e9b43a', lab: 'torba', key: 'torba' }; }];
function navTarget(W, P) { if (!W || !P || P.dead || P.busted) return null; for (const f of NAVSRC) { const T = f(W, P); if (T) return T; } return null; }
// ---- the street net, once per page: nodes { x, y, out: [[node, length]] }, pieces { a, b, ab, ba, L } (ab: a car may drive from a to b)
function navGraph() {
  if (NAV.G) return NAV.G; const nodes = [], ids = new Map(), segs = [], pairs = new Map();
  const id = (N, k) => { if (!ids.has(k)) { ids.set(k, nodes.length); nodes.push({ x: N.x, y: N.y, out: [] }); } return ids.get(k); };
  const way = (A, ka, B, kb, ab) => { const a = id(A, ka), b = id(B, kb); if (a === b) return; const k = a < b ? a + ',' + b : b + ',' + a;   // (one piece per pair)
    let s = pairs.get(k); if (!s) { s = { a: Math.min(a, b), b: Math.max(a, b), ab: false, ba: false, L: Math.hypot(B.x - A.x, B.y - A.y) }; pairs.set(k, s); segs.push(s); }
    if (a === s.a) s.ab = s.ab || ab; else s.ba = s.ba || ab; };
  if (typeof CITYNET !== 'undefined' && CITYNET) {
    for (const N of CITYNET.nodes.values()) for (const d of ['E', 'N']) { const Q = CITYNET.next(N, d); if (!Q) continue;
      if (N.ex[d]) way(N, N, Q, Q, true); if (Q.ex[BACK[d]]) way(Q, Q, N, N, true); }
    if (typeof DIAGS !== 'undefined') for (const D of DIAGS) for (let k = 1; k < D.nodes.length; k++) {   // (Z5: the streets off the axes, both ways)
      way(D.nodes[k - 1], D.nodes[k - 1], D.nodes[k], D.nodes[k], true); way(D.nodes[k], D.nodes[k], D.nodes[k - 1], D.nodes[k - 1], true); } }
  else if (typeof nbrs === 'function' && typeof NODE_J !== 'undefined') {   // the estate: its grid's junctions (over the river by its bridges)
    const at = (i, j) => ({ x: VROADS[i], y: HROADS[j] });
    for (let i = 0; i <= NX; i++) for (const j of NODE_J) for (const [i2, j2] of nbrs(i, j)) way(at(i, j), i + ',' + j, at(i2, j2), i2 + ',' + j2, true); }
  for (const s of segs) { if (s.L < 1e-6) continue; if (s.ab) nodes[s.a].out.push([s.b, s.L]); if (s.ba) nodes[s.b].out.push([s.a, s.L]); }
  return (NAV.G = { nodes, segs }); }
function navSnap(G, x, y) {   // the nearest piece of street to (x, y): { s, t (0 at its a, 1 at its b), x, y, d } — the first of equals
  let best = null; for (const s of G.segs) { if (s.L < 1e-6) continue; const A = G.nodes[s.a], B = G.nodes[s.b], dx = B.x - A.x, dy = B.y - A.y;
    const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / (s.L * s.L))), px = A.x + dx * t, py = A.y + dy * t, d = Math.hypot(x - px, y - py);
    if (!best || d < best.d - 1e-9) best = { s, t, x: px, y: py, d }; }
  return best; }
function navHeap() {   // a binary heap of [f, node] (small: a few hundred nodes)
  const f = [], k = [], up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (f[p] <= f[i]) break; [f[p], f[i]] = [f[i], f[p]]; [k[p], k[i]] = [k[i], k[p]]; i = p; } };
  return { get n() { return f.length; }, top: () => f[0], push(a, b) { f.push(a); k.push(b); up(f.length - 1); },
    pop() { const r = k[0], lf = f.pop(), lk = k.pop(); if (f.length) { f[0] = lf; k[0] = lk; let i = 0;
      for (;;) { const l = 2 * i + 1, rr = l + 1; let m = i; if (l < f.length && f[l] < f[m]) m = l; if (rr < f.length && f[rr] < f[m]) m = rr; if (m === i) break;
        [f[m], f[i]] = [f[i], f[m]]; [k[m], k[i]] = [k[i], k[m]]; i = m; } } return r; } }; }
function navWay(G, me, h, T, any) {   // the shortest way along the net from me (heading h°) to T — A*; any: both ways of every street (on foot on the
  // estate). In a car: on along your street first (back the other way costs NAV.uturn b more), a one-way street only its way. → [[x, y], …] or null
  const S = navSnap(G, me.x, me.y), E = navSnap(G, T.x, T.y); if (!S || !E) return null;
  const fx = Math.sin(h * D2R), fy = Math.cos(h * D2R), turn = (A, B) => (h == null || (B.x - A.x) * fx + (B.y - A.y) * fy >= 0 ? 0 : NAV.uturn);
  const ok = (s, fwd) => any || (fwd ? s.ab : s.ba), N = G.nodes, n = N.length, g = new Float64Array(n).fill(Infinity), from = new Int32Array(n).fill(-2), H = navHeap();
  const est = (k) => Math.hypot(N[k].x - E.x, N[k].y - E.y), sa = N[S.s.a], sb = N[S.s.b], ea = N[E.s.a], eb = N[E.s.b];
  const seed = (k, c) => { if (c < g[k]) { g[k] = c; from[k] = -1; H.push(c + est(k), k); } };
  if (ok(S.s, true)) seed(S.s.b, (1 - S.t) * S.s.L + turn(sa, sb)); if (ok(S.s, false)) seed(S.s.a, S.t * S.s.L + turn(sb, sa));
  let best = Infinity, end = -2;   // end −1: straight along your own street to it
  if (S.s === E.s && ((E.t >= S.t && ok(S.s, true)) || (E.t <= S.t && ok(S.s, false)))) {
    best = Math.abs(E.t - S.t) * S.s.L + (E.t >= S.t ? turn(sa, sb) : turn(sb, sa)); end = -1; }
  let pops = 0;
  while (H.n && H.top() < best) { const k = H.pop(); pops++;
    if (k === E.s.a && ok(E.s, true) && g[k] + E.t * E.s.L < best) { best = g[k] + E.t * E.s.L; end = k; }
    if (k === E.s.b && ok(E.s, false) && g[k] + (1 - E.t) * E.s.L < best) { best = g[k] + (1 - E.t) * E.s.L; end = k; }
    for (const [m, L] of N[k].out) { const c = g[k] + L; if (c < g[m]) { g[m] = c; from[m] = k; H.push(c + est(m), m); } }
    if (any) for (const s of N[k].back || []) { const m = s[0], c = g[k] + s[1]; if (c < g[m]) { g[m] = c; from[m] = k; H.push(c + est(m), m); } } }
  NAV.stats.pops += pops; if (end === -2) return null;
  const mid = []; for (let k = end; k >= 0; k = from[k]) mid.unshift([N[k].x, N[k].y]);
  return navClean([[me.x, me.y], [S.x, S.y], ...mid, [E.x, E.y], [T.x, T.y]]); }
function navBack(G) { if (G.backed) return; G.backed = true; for (const s of G.segs) if (s.L >= 1e-6) {   // (any: the other way of a one-way street, on foot)
  if (!s.ba) (G.nodes[s.b].back = G.nodes[s.b].back || []).push([s.a, s.L]); if (!s.ab) (G.nodes[s.a].back = G.nodes[s.a].back || []).push([s.b, s.L]); } }
const navClean = (pts) => pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.01);
function navPlan(W, P, T, foot) {   // a new thread for P to T: on foot the pavements (a board without them: every street both ways), in a car the net
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0, me = posOf(W, P), G = navGraph(); let pts = null;
  if (foot && typeof CITYNET !== 'undefined' && CITYNET && typeof pavePath === 'function') {
    if (NAV.wprost && typeof paveFree === 'function' && paveFree(me.x, me.y, T.x, T.y, true)) pts = [[me.x, me.y], [T.x, T.y]];   // D1895: the line clear — the
    else { const q = pavePath(me.x, me.y, T.x, T.y); if (q && q.length) pts = navClean([[me.x, me.y], ...q, [T.x, T.y]]); } }   // thread straight too (map = arrow)
  if (!pts && foot) { navBack(G); pts = navWay(G, me, null, T, true); }
  if (!pts && !foot) pts = navWay(G, me, P.car && P.car.st ? P.car.st.heading : null, T, false);
  if (!pts) pts = [[me.x, me.y], [T.x, T.y]];   // (no way at all: straight at it, as the arrow)
  const dt = (typeof performance !== 'undefined' ? performance.now() : 0) - t0; NAV.stats.plans++; NAV.stats.ms += dt; NAV.stats.last = dt;
  return { pts, key: T.key, tx: T.x, ty: T.y, foot, t: W.cycle, W, k: 0 }; }
function navOn(R, x, y) {   // the nearest point of the thread: { d, k (its piece), x, y }
  let best = null; for (let k = 0; k + 1 < R.pts.length; k++) { const [ax, ay] = R.pts[k], [bx, by] = R.pts[k + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0, px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py);
    if (!best || d < best.d - 1e-9) best = { d, k, x: px, y: py }; }
  return best || { d: Math.hypot(x - R.pts[0][0], y - R.pts[0][1]), k: 0, x: R.pts[0][0], y: R.pts[0][1] }; }
function navRoute(W, P) {   // P's thread now — the old one unless it has to be planned again (→ { pts, on, T, … } or null: no mission)
  const T = navTarget(W, P); if (!T) { NAV.byP.delete(P.id); return null; }
  const me = posOf(W, P), foot = !!P.foot, R0 = NAV.byP.get(P.id), on = R0 && navOn(R0, me.x, me.y);
  const fresh = !R0 || R0.W !== W || W.cycle < R0.t || R0.key !== T.key || R0.foot !== foot;
  const off = on && (on.d > (foot ? NAV.offFoot : NAV.off) || Math.hypot(R0.tx - T.x, R0.ty - T.y) > NAV.off) && W.cycle - R0.t >= NAV.gap;
  const R = fresh || off ? navPlan(W, P, T, foot) : R0; NAV.byP.set(P.id, R); R.on = R === R0 ? on : navOn(R, me.x, me.y); R.T = T; return R; }
// ---- the arrow round you
// D1720 (v273j; D1690 point 2, the newcomer's probe 29.12: the arrow pointed straight at the target through the buildings, the way only on the
// map): the arrow points at the thread's next turn — the first point of the thread ahead of you (past NAV.adv b in a car, NAV.advFoot on foot)
// where it bends by over NAV.bend°, the target once no bend is left — and its label says the way left along the thread. It goes on to the next
// turn as you pass one (navOn: your piece of the thread); on foot a turn hidden behind a building's corner waits till you can walk to it straight.
// The thread is the map's own (navRoute: planned on a change only, never per frame).
// v281k (D2600, Z513; Michał 31.12: „strzałka obok gracza powinna zawsze wskazywać kierunek do celu bezwzględnie … kiedyś było lepiej”): NAV.turn
// is false by default again — the arrow points straight at the target and its label says the straight distance; the way along the streets stays
// on the corner map and the full map (the GPS line). NAV.turn = true: the arrow at the thread's next turn as D1720/D1895.
// No thread (no way at all): straight at the target. NAV.turn = false: straight at the target, as v273 (view only: no switch, D363)
function navAim(R, x, y, foot) {   // → { x, y, left } — the point the arrow points at and the way left along the thread from (x, y)
  const P = R.pts, on = R.on || navOn(R, x, y), adv = foot ? NAV.advFoot : NAV.adv, n = P.length, dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  let left = Math.hypot(on.x - x, on.y - y) + (on.k + 1 < n ? Math.hypot(P[on.k + 1][0] - on.x, P[on.k + 1][1] - on.y) : 0);
  for (let j = on.k + 1; j + 1 < n; j++) left += Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]);
  let k = Math.min(on.k + 1, n - 1); while (k < n - 1 && Math.hypot(P[k][0] - x, P[k][1] - y) < adv) k++;   // (passed: the next one)
  while (k < n - 1 && Math.abs(((dir(P[k], P[k + 1]) - dir(P[k - 1], P[k])) * 180 / Math.PI + 540) % 360 - 180) <= NAV.bend) k++;   // (straight on: not a turn)
  if (!foot || typeof paveFree !== 'function' || typeof CITYNET === 'undefined' || !CITYNET) return { x: P[k][0], y: P[k][1], left };
  // on foot in the town (the thread along the pavements hugs the walls: a turn past a building's corner is behind it): the turn if a straight walk
  // to it crosses no building, else the thread's next point, else back onto the thread (navOn; on it: the turn) — checked again after NAV.see b
  const S = R.seen; if (S && S.k === k && S.on === on.k && Math.hypot(S.x - x, S.y - y) < NAV.see) return { x: S.ax, y: S.ay, left };
  const nx = P[Math.min(on.k + 1, n - 1)], free = (q) => paveFree(x, y, q[0], q[1], true);
  const a = free(P[k]) ? P[k] : nx !== P[k] && free(nx) ? nx : Math.hypot(on.x - x, on.y - y) > 0.1 ? [on.x, on.y] : P[k];
  R.seen = { k, on: on.k, x, y, ax: a[0], ay: a[1] }; return { x: a[0], y: a[1], left }; }
// v275b (D1895; D1720's own proposal, question 14 for Michał): on foot in the town the pavement thread has no crossings mid-block and runs 2–4× the
// straight line — when the straight walk to the target crosses no building, wall or water (paveFree, D1720's own look round a corner) the arrow
// points at the target and its label says the straight distance; behind a building it follows the thread as D1720. In a car: the thread always.
// Looked at again after NAV.see b of your moving or the target's. NAV.wprost = false: the arrow as v273j (view only: no switch, D363)
function navClear(R, me, T) {   // → true: on foot, a straight walk from me to T is free (cached on the thread R)
  if (!NAV.wprost || typeof paveFree !== 'function' || typeof CITYNET === 'undefined' || !CITYNET) return false; const C = R.clr;
  if (C && Math.hypot(C.x - me.x, C.y - me.y) < NAV.see && Math.hypot(C.tx - T.x, C.ty - T.y) < NAV.see) return C.v;
  const v = paveFree(me.x, me.y, T.x, T.y, true); R.clr = { x: me.x, y: me.y, tx: T.x, ty: T.y, v }; return v; }
const gpsOdl = (d) => (typeof odlTxt === 'function' ? odlTxt(d) : Math.round(d) + ' bl');   // v275h (D1953): a distance in the player's words (view_msgs.js)
function navArrow(c, P) {   // where the arrow round you sits and where it points (screen px; an: radians from +x, the screen's y down) — null: none
  const T = navTarget(W, P); if (!T) return null; const me = posOf(W, P), d = Math.hypot(T.x - me.x, T.y - me.y);
  if (d < NAV.near) return null; const at = c.ax != null && Math.hypot(c.ax - me.x, c.ay - me.y) < 1.5 ? [c.ax, c.ay] : [me.x, me.y];   // (the picture's
  // own place of you between two steps; a drone's camera: you)
  const R = NAV.turn ? navRoute(W, P) : null, A = R && R.pts.length > 2 && !(P.foot && navClear(R, me, T)) ? navAim(R, me.x, me.y, !!P.foot) : { x: T.x, y: T.y, left: d };
  const mx = c.X(at[0]), my = c.Y(at[1]), an = Math.atan2(c.Y(A.y) - my, c.X(A.x) - mx), Rr = Math.max(44, Math.min(1.35 * c.sc, Math.min(c.Wd, c.Hd) * 0.22));
  return { mx, my, x: mx + Math.cos(an) * Rr, y: my + Math.sin(an) * Rr, an, R: Rr, col: T.col, lab: `${T.lab} ${gpsOdl(A.left)}`, d, aim: [A.x, A.y], left: A.left }; }
function drawNav(c) {   // view_hud.js drawOverlays, after the order's ring: the arrow round you with its distance (→ the arrow drawn, or null)
  const P = VP(), A = navArrow(c, P); if (!A) return null; const s = Math.max(20, Math.min(36, c.sc * 0.55)), pulse = 1 + 0.08 * Math.sin(W.cycle / 4);
  g.save(); g.translate(A.x, A.y); g.rotate(A.an); g.scale(pulse, pulse); g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * 0.7, -s * 0.78); g.lineTo(-s * 0.28, 0);
  g.lineTo(-s * 0.7, s * 0.78); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(14,10,8,0.92)'; g.lineWidth = Math.max(4, s * 0.32); g.stroke();
  g.fillStyle = A.col; g.fill(); g.lineWidth = Math.max(1, s * 0.08); g.strokeStyle = '#fff6e6'; g.stroke(); g.restore();
  const fs = (typeof ukladPx === 'function' ? ukladPx : Number)(Math.max(13, Math.round(Math.min(c.Wd, c.Hd) / 38)));
  g.save(); g.font = `800 ${fs}px Inter, sans-serif`; const tw = g.measureText(A.lab).width;
  const far = A.R + s * 1.1 + 8 + Math.abs(Math.cos(A.an)) * tw / 2 + Math.abs(Math.sin(A.an)) * fs * 0.7;   // (the label past the arrow's tip, clear of it)
  const lx0 = Math.max(tw / 2 + 4, Math.min(c.Wd - tw / 2 - 4, A.mx + Math.cos(A.an) * far)), ly0 = Math.max(fs + 4, Math.min(c.Hd - 6, A.my + Math.sin(A.an) * far + fs * 0.35));
  const [lx, ly] = navLabelY(c, A, s, lx0, ly0, tw, fs); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, fs * 0.28);
  g.strokeStyle = 'rgba(14,10,8,0.9)'; g.strokeText(A.lab, lx, ly); g.fillStyle = A.col; g.fillText(A.lab, lx, ly); g.restore();
  if (typeof ukladKom === 'function') { ukladKom('gps', A.x - s * 1.15, A.y - s * 1.15, s * 2.3, s * 2.3); ukladKom('gpsNapis', lx - tw / 2 - 3, ly - fs, tw + 6, fs * 1.3); }
  return A; }
function navLabelY(c, A, s, lx, ly0, tw, fs) {   // v273i (D1711): the label's place clear of the messages' slots (view_uklad.js) — the strip, the order's bar, the
  // tutorial's line, the badge's card, the easy mode's question, the pad's card and line — of the wanted heads and the corner map, and of its
  // own arrow (D1690 run2/14: „lakiernia 82 bl” on „Policja Cię szuka…”): the free place nearest past the tip; nowhere free: past the tip → [x, y]
  if (typeof ukladWolne !== 'function') return [lx, ly0]; const box = ([x, y]) => ({ x: x - tw / 2 - 3, y: y - fs, w: tw + 6, h: fs * 1.3, p: [x, y] });
  const shouts = (typeof UKLAD === 'object' && UKLAD.frame && UKLAD.frame.okrzyki) || [];   // v274f (D1790): and of this frame's officers' shouts (view_hud.js)
  const dol = NAV.dol && typeof dolBox === 'function' ? dolBox(c, 'bar') : null;   // v275h (D1952; D1920 item 10, kb3/26): and of the bottom bar
  const more = [{ x: A.x - s * 1.15, y: A.y - s * 1.15, w: s * 2.3, h: s * 2.3 }, ...(typeof hudAvoid === 'function' ? hudAvoid(c) : []), ...shouts, ...(dol ? [dol] : [])], P = [];
  for (let k = 0; k <= 12; k++) for (const sy of k ? [-1, 1] : [1]) for (const dx of [0, -1, 1]) P.push([lx + dx * (tw * 0.5 + s * 1.4), ly0 + sy * k * fs * 1.3]);
  const ok = P.filter(([x, y]) => x - tw / 2 >= 4 && x + tw / 2 <= c.Wd - 4 && y - fs >= 4 && y <= c.Hd - 6)   // (in the picture; the nearest first)
    .sort((a, b) => Math.hypot(a[0] - lx, a[1] - ly0) - Math.hypot(b[0] - lx, b[1] - ly0));
  const q = ukladWolne(ok.map(box), ['komunikaty', 'zlecenie', 'cel', 'karta', 'tryb', 'latwe', 'padKarta', 'padPasek'], more); return q ? q.p : [lx, ly0]; }
// ---- the maps (view_minimap.js drawMinimap)
function miniNavLine(P, pt, r) {   // the GPS thread from where you are on it to the target: a dark edge, the bright line, light ticks along it (→ its points drawn)
  const R = navRoute(W, P); if (!R) return 0;
  const S = [[R.on.x, R.on.y], ...R.pts.slice(R.on.k + 1)].map(([x, y]) => pt(x, y)); if (S.length < 2) return 0;
  const path = () => { g.beginPath(); S.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; path(); g.strokeStyle = NAV.edge; g.lineWidth = Math.max(4, r * 1.5); g.stroke();
  path(); g.strokeStyle = NAV.line; g.lineWidth = Math.max(2, r * 0.8); g.stroke();
  const step = Math.max(14, r * 6), a = Math.max(2, r * 0.6); let left = step * 0.5; g.strokeStyle = NAV.tick; g.lineWidth = Math.max(1, r * 0.3); g.beginPath();
  for (let i = 0; i + 1 < S.length; i++) { const [x0, y0] = S[i], [x1, y1] = S[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
    const ux = (x1 - x0) / L, uy = (y1 - y0) / L; let t = left;   // (a chevron › along the way, every `step` px)
    for (; t <= L; t += step) { const cx = x0 + ux * t, cy = y0 + uy * t; g.moveTo(cx - ux * a - uy * a, cy - uy * a + ux * a); g.lineTo(cx, cy);
      g.lineTo(cx - ux * a + uy * a, cy - uy * a - ux * a); }
    left = t - L; }
  g.stroke(); g.restore(); return S.length; }
function miniNavDot(P, pt, r, hold) {   // the target's dot: its colour, a dark rim, blinking a light ring (hold: kept at the corner map's edge) → [x, y] or null
  const T = navTarget(W, P); if (!T) return null; let p = pt(T.x, T.y); if (hold) p = hold(p, r * 1.9);
  g.save(); g.fillStyle = T.col; g.strokeStyle = NAV.edge; g.lineWidth = Math.max(1.5, r * 0.45); g.beginPath(); g.arc(p[0], p[1], r * 1.25, 0, Math.PI * 2); g.fill(); g.stroke();
  if (Math.floor(W.cycle / 8) % 2) { g.strokeStyle = '#fff6e6'; g.lineWidth = Math.max(1, r * 0.3); g.beginPath(); g.arc(p[0], p[1], r * 1.85, 0, Math.PI * 2); g.stroke(); }
  g.restore(); return p; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_0600_gpsNav(c) { if (!(typeof MENU === 'object' && MENU && MENU.open)) drawNav(c); }   // Z298: the arrow round you to your mission's target, its
// distance — v273h (D1700): not over the open menu (PAUZA / WRÓĆ DO GRY)
