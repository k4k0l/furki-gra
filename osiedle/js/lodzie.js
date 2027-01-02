// @furki rank=923 core
// @furki export=LODZ,LODZK,lodzRoutes,lodzAt,lodzAll,stepLodzie
// @furki phase=stepLodzie | F5 zderzenia, rzeczy, woda | miasto | Z503 (v281g, D2530–D2531): po wodzie — łodzie floty (czysta funkcja zegara) odpychają od burty łódź gracza, płynące łodzie i pływaka (W.lodzHit: ostatni stuk)
// @furki switch=LODZIE url=lodzie default=on z=Z503 d=D2530,D2531 v=v281 — LODZIE=0: no boats sail the bay (the water as v280: only the moored ones, the
// @furki switch=LODZIE — police boat and the ferry)
// furki — Z503 (Michał 31.12 01:49–02:11: „Po wodach dookoła wyspy powinny pływać motorówki najszybsze, większe łodzie wolniejsze i nowe żaglówki
// najwolniejsze.”; v281g, D2530–D2531, OWN). Boats sailing a board's routes (its data `lodzie`: map_zatoka_l.js — round the islet Mewia, round it
// wide and down the bay, along the old port's coast): each row of its fleet [class, route, phase 0–1, ±1] sails its route's closed, smoothed
// loop at its class's speed (LODZK, the mechanism's own: motorboats 0.30 b/c, the bigger boats — fishing cutters — 0.13, the new sailboats
// 0.06, the slowest), a pure function of the clock (lodzAt): every player, the network guest too, sees the same boat at the same place, nothing
// sent, nothing drawn at random. In the world they are hulls of the water (stepLodzie, after the water's step): a boat you steer into one, or
// you swimming, is shoved off it and slowed, with a knock (they are heavier and keep their course; D2531). Nobody gets in: they are the bay's
// life, not vehicles (the marina's boats are those). A route is only sailed if every sample of it is water ≥ 2 b off land and the board's
// edge (v281g_lodzie_test holds the data to that). Cost: the poses of the fleet once a step (a binary search on each loop) only while a player
// is in a boat or swims, a pair test per boat in the water near them.
const LODZ = { on: !!MAPCAP.lodzie && CITYSW('lodzie', typeof FURKI_LODZIE !== 'undefined' ? FURKI_LODZIE : true), seg: 12, look: 0.8, push: 0.65, near: 3, knock: 40 };
const LODZK = { motorowka: { v: 0.3, L: 1.2, W: 0.46, name: 'motorówka' }, lodz: { v: 0.13, L: 2.2, W: 0.72, name: 'kuter' }, zaglowka: { v: 0.06, L: 1.5, W: 0.5, name: 'żaglówka' } };
let LODZR = null;
function lodzRoutes() {   // once: each route a closed Catmull-Rom loop of points with its cumulative lengths { P, L, len }
  if (LODZR) return LODZR; LODZR = {}; if (!LODZ.on) return LODZR;
  for (const [name, Q] of Object.entries(CITY.lodzie.trasy)) { const P = [], n = Q.length;
    for (let i = 0; i < n; i++) { const p0 = Q[(i - 1 + n) % n], p1 = Q[i], p2 = Q[(i + 1) % n], p3 = Q[(i + 2) % n];
      for (let k = 0; k < LODZ.seg; k++) { const t = k / LODZ.seg, t2 = t * t, t3 = t2 * t;
        P.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3))); } }
    P.push(P[0]); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    LODZR[name] = { P, L, len: L[L.length - 1] }; }
  return LODZR; }
function lodzPt(R, s) {   // the point s b along a loop (wrapping)
  s = ((s % R.len) + R.len) % R.len; let lo = 1, hi = R.L.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (R.L[m] < s) lo = m + 1; else hi = m; }
  const a = R.P[lo - 1], b = R.P[lo], u = (s - R.L[lo - 1]) / (R.L[lo] - R.L[lo - 1] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
function lodzAt(i, c) {   // boat i of the fleet at step c: { i, k (class), x, y, h (its heading, deg), v, L, W }
  const [k, route, ph, dir] = CITY.lodzie.flota[i], K = LODZK[k], R = lodzRoutes()[route], d = dir < 0 ? -1 : 1, s = ph * R.len + d * K.v * c;
  const [x, y] = lodzPt(R, s), a = lodzPt(R, s - d * LODZ.look), b = lodzPt(R, s + d * LODZ.look);
  return { i, k, x, y, h: (Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R + 360) % 360, v: K.v, L: K.L, W: K.W }; }
const lodzAll = (c) => (LODZ.on ? CITY.lodzie.flota.map((_, i) => lodzAt(i, c)) : []);
function lodzPush(B, x, y, r) {   // a circle (x, y, r) against boat B's hull (a capsule along its axis): the push out of it, or null
  const a = B.h * D2R, f = [Math.sin(a), Math.cos(a)], hl = Math.max(0, B.L - B.W) / 2, R = B.W / 2 + r, t = clamp((x - B.x) * f[0] + (y - B.y) * f[1], -hl, hl);
  const px = B.x + f[0] * t, py = B.y + f[1] * t, dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d >= R) return null;
  return d > 1e-6 ? [dx / d * (R - d), dy / d * (R - d)] : [f[1] * R, -f[0] * R]; }
function stepLodzie(W) {   // sim.js tick, after the water: a boat in the water or a swimmer touching a sailing boat is shoved off it, slowed, a knock
  if (!LODZ.on) return; const who = [];
  for (const P of W.players) { if (P.dead) continue; if (P.foot && P.foot.swim) who.push({ o: P.foot, r: 0.15, P }); else if (!P.foot && P.car && P.car.t.boat) who.push({ V: P.car, P }); }
  if (!who.length) return; for (const V of W.veh) if (V.t.boat && V.st.v > 0.01 && !who.some((q) => q.V === V)) who.push({ V });
  const B = lodzAll(W.cycle), m = LODZ.near + 1.2, H = W.lodzHit || (W.lodzHit = {});
  for (const q of who) { const o = q.V ? q.V.st : q.o, r = q.V ? Math.min(q.V.t.L, q.V.t.W * 2) * 0.45 : q.r;
    for (const b of B) { if (Math.abs(b.x - o.x) > m || Math.abs(b.y - o.y) > m) continue; const p = lodzPush(b, o.x, o.y, r); if (!p) continue;
      o.x += p[0]; o.y += p[1]; if (q.V) { q.V.st.v *= LODZ.push; if (q.V.sinkT == null && !cityWet(o.x, o.y)) { o.x -= p[0]; o.y -= p[1]; } }   // (never onto a quay)
      if (q.P && W.cycle - (H[b.i] ?? -1e9) > LODZ.knock) { H[b.i] = W.cycle; W.sfx.push({ type: 'knock', to: q.P.id });
        event(W, 'hit', `${LODZK[b.k].name} płynie swoim kursem — odbijasz się od burty`, q.P.id); } } }
}
