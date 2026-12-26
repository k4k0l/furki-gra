// @furki rank=869 core
// @furki export=STREFY,STREFYN,strefyHit,strefyCar,strefyWall,strefyCap,strefyCode,strefyUncode,strefyOf
// @furki switch=STREFY url=strefy default=on z=Z373 d=D661 v=v260 — STREFY=0: as v258 — only the dents' dark patches (collide.js dent: 0.05 + 0.6·u, at most 0.22,
// @furki switch=STREFY — twelve), the car's shape never changes, a wall leaves no mark
// furki — Z373 (Michał 22.12 00:23–01:09, docs/plan-2212.md: „system zniszczeń: deformacja uderzonej strefy proporcjonalna do siły”; plan-mechaniki §3 M8 and
// the critic's note: dent() already exists — new is that the struck zone's OUTLINE gives way, cumulative per zone, the force from mass × speed, walls
// and posts too, no 0.22 ceiling; D661, OWN). Every vehicle has four zones, made from its L × W (none to write in its row): 0 the front, 1 the rear,
// 2 the right side, 3 the left. A blow adds to its zone's depth (b, the body pushed in):
//   d += STREFY.k · J / m — J the blow's impulse: a car on a car u · mA·mB / (mA + mB) (u the closing speed, b/c), a wall or a post (it does not move)
//   u · m; so a car hitting a bus gives way most, the bus little, and a wall the same for every car at the same speed;
// up to the zone's cap (STREFY.cap: the front and rear 0.34 of L, the sides 0.4 of W — the body never folds past its own middle; zpoj fix: a share of
// what is left, below) — repeated blows go
// deeper, a stronger one deeper at once. Where along the zone it went in (c, −1 … 1 across it) is the depth-weighted mean of the blows' points.
// What it changes: the drawing only (view_pojazdy.js bends the body's outline and everything painted on it towards the middle — the bonnet gets
// shorter, a side caves in; inside the old outline always). The collision box, the handling and the damage stay (dent() and DMG as before): the
// traces of a world with no player change nothing (golden hashes: positions, speeds, states). Draws: none (the blows' points are the car's own).
// zpoj fix (the review of 24.12): the depth was d += k·J/m up to the cap — the side cap (0.4·W, 0.18 b for a B) was reached by one crash at 0.3 b/c,
// so 0.3, 0.45, 0.6 and 0.8 bent it the same and later blows added nothing; and the zones showed faintly. Now a blow takes its share of what is
// left: d += (cap − d)·(1 − e^(−k·J/(m·cap))) — at a small J the same k·J/m as before, a harder one deeper, never all of it, every blow adds (the
// caps as they were: deeper ones bent the TV van's mast out of its own outline — mech_pojazdy_test §7).
const STREFY = { on: !!MAPCAP.city && CITYSW('strefy', typeof FURKI_STREFY !== 'undefined' ? FURKI_STREFY : true), k: 0.9, u0: 0.02, cap: [0.34, 0.34, 0.4, 0.4], q: 15, wall: 1 };
const STREFYN = ['przod', 'tyl', 'prawy', 'lewy'];   // (the zones' names, in their order)
const strefyCap = (V, i) => STREFY.cap[i] * (i < 2 ? V.t.L : V.t.W);   // b
function strefyOf(V) { return V.strefy || (V.strefy = { d: [0, 0, 0, 0], c: [0, 0, 0, 0], n: 0 }); }
function strefyHit(V, lf, lr, J) {   // a blow of impulse J (mass × speed) at the point (lf ahead, lr to the right of V's middle, b) → the zone hit, or −1
  if (!STREFY.on || !V || !V.t || V.state === 'wreck' || V.t.boat || !(J > 0)) return -1;
  const hl = V.t.L / 2, hw = V.t.W / 2, ef = Math.abs(lf) / hl, er = Math.abs(lr) / hw, i = ef >= er ? (lf >= 0 ? 0 : 1) : (lr >= 0 ? 2 : 3);
  const c = i < 2 ? clamp(lr / hw, -1, 1) : clamp(lf / hl, -1, 1), Z = strefyOf(V), cap = strefyCap(V, i), dd = (cap - Z.d[i]) * (1 - Math.exp(-STREFY.k * J / ((V.t.m || 1) * cap)));
  if (!(dd > 1e-5)) return i; Z.c[i] = (Z.c[i] * Z.d[i] + c * dd) / (Z.d[i] + dd); Z.d[i] += dd; Z.n++; return i; }
function strefyCar(W, V, U, u) {   // collide.js dent: V struck by U at closing speed u — its zone towards U
  if (!STREFY.on || !W || u < STREFY.u0 || !U || !U.st) return -1; const a = V.st.heading * D2R, dx = U.st.x - V.st.x, dy = U.st.y - V.st.y;
  const lf = dx * Math.sin(a) + dy * Math.cos(a), lr = dx * Math.cos(a) - dy * Math.sin(a), mA = V.t.m || 1, mB = U.t.m || 1;
  return strefyHit(V, lf, lr, u * mA * mB / (mA + mB)); }
function strefyWall(W, V, n, u) {   // collide.js hitFixed: V into a wall, a post, a tree (n from the thing into V) at u — the zone facing it, the corner that met it
  if (!STREFY.on || !W || u < STREFY.u0) return -1; const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)];
  const df = -(n[0] * f[0] + n[1] * f[1]), dr = -(n[0] * r[0] + n[1] * r[1]), hl = V.t.L / 2, hw = V.t.W / 2;   // (−n: from V towards the thing)
  const fr = Math.abs(df) >= Math.abs(dr);   // (the face the thing's way points at most; its corner by the other component)
  const lf = fr ? Math.sign(df) * hl : clamp(df / (Math.abs(dr) || 1e-6), -1, 1) * hl * 0.8, lr = fr ? clamp(dr / (Math.abs(df) || 1e-6), -1, 1) * hw * 0.8 : Math.sign(dr) * hw;
  return strefyHit(V, lf, lr, u * (V.t.m || 1) * STREFY.wall); }
function strefyCode(V) {   // the zones for a network frame: 4 × (depth in STREFY.q steps of its cap: 4 bits, where along it: 3 bits) → an integer (0: none)
  const Z = V.strefy; if (!Z || !Z.n) return 0; let s = 0;
  for (let i = 0; i < 4; i++) { const q = Math.min(STREFY.q, Math.round(Z.d[i] / strefyCap(V, i) * STREFY.q)), c = Math.round((Z.c[i] + 1) * 3.5); s += (q * 8 + c) * 128 ** i; }
  return s; }
function strefyUncode(V, s) {   // a guest's copy from the host's code
  if (!s) { if (V.strefy) V.strefy = null; return; } const Z = strefyOf(V); Z.n = 1;
  for (let i = 0; i < 4; i++) { const v = Math.floor(s / 128 ** i) % 128; Z.d[i] = Math.floor(v / 8) / STREFY.q * strefyCap(V, i); Z.c[i] = (v % 8) / 3.5 - 1; } }
