// @furki rank=1036 core
// @furki export=DONICE,dnList,dnSync,stepDonice,doniceBlast,dnHeavy
// @furki switch=DONICE url=donice default=on z=Z350 d=D480,D481 v=v249 — DONICE=0: the promenade's planters stone-still walls as v247 (no lorry
// @furki switch=DONICE — shoves them, no blast breaks them), its café tables drawn only (donice.js DONICE; fill.js fillDeptak)
// @furki phase=stepDonice | F4 po ruchu pojazdów | miasto | Z350 (zwyp, D480): po ruchu aut, przed ścianami — ciężarówka spycha donice deptaku, w które wjechała; reszta aut odbija się od nich (wallStep)
// furki — Z350 (Michał 21.12: „Na deptak powinno dać się wjechać! Ale donice powinny być ciężkie i tylko samochód ciężarowy może je przesunąć
// a wybuch granatu lub rakietnicy rozkruszyć by zrobić wjazd...”; D480, OWN). The promenade's mouths are rows of wooden planters (courts.js
// cityCourts, kind 'post', CITYCT.dpt.planters — boxes of FIXED, so every wall test sees them). Now:
// - a heavy vehicle (VT m ≥ DONICE.heavy: the lorries — śmieciarka, betoniarka, wóz strażacki, laweta, ciężarówka wojskowa, furgonetka pancerna,
//   the bus, the roller, the tank) shoves a planter its box meets on this step out of its way along the contact (the box moves in FIXED, grid.js
//   fixedMoved), losing speed to its weight (heavier: less); a planter that would go into a wall, a tree, another planter or the water stays and
//   the lorry stops at it like a wall;
// - an ordinary car bounces off it as off a wall (sim.js wallStep, hitFixed — as before; the driver is told once: only a lorry moves it);
// - a grenade (the drone's, the RC car's bomb) or a rocket (weapons.js blast) within its reach breaks it into rubble: out of FIXED (a gap,
//   driven and walked through), the pieces drawn where it stood (view_donice.js);
// - the state is per world (W.dn: each planter's shift and broken flag) and FIXED follows the world that steps (dnSync: a page has one; tests
//   and the network's two worlds in one process take turns); the guest is told the planters off their place in his view (NETF 'dn', rows:
//   only the ones that moved since his last frame, all once a second).
const DONICE = { on: !!MAPCAP.city && CITYSW('donice', typeof FURKI_DONICE !== 'undefined' ? FURKI_DONICE : true), heavy: 2.5, m: 1.5, give: 0.5, vmin: 0.004,
  gap: 0.002, say: 70, owner: null, rev: -1, L: null, anchor: null };   // m: a planter's weight against a VT's m (a car 1, the bin lorry 3.2); give: of it, lost a step
const dnHeavy = (V) => !!V && !!V.t && (V.t.m || 1) >= DONICE.heavy && !V.t.boat;
function dnList() {   // the promenade's planters (CITYCT.dpt.planters, boxes of FIXED), each with its place as built — once per page
  if (DONICE.L) return DONICE.L; const on = DONICE.on && MAPCAP.fill && !!CITY.fill.deptak && typeof FILL !== 'undefined' && FILL.on;   // (the board's data
  // says so — the bay; FILL=0: as v247)
  const P = on && typeof CITYCT !== 'undefined' && CITYCT && CITYCT.dpt; DONICE.L = P ? P.planters.filter((F) => FIXED.includes(F)) : [];
  DONICE.L.forEach((F, i) => { F.dnI = i; F.dnB = { x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1 }; });   // (courts.js: the planters one run in FIXED)
  const k0 = DONICE.L.length ? FIXED.indexOf(DONICE.L[0]) : -1; DONICE.anchor = k0 > 0 ? FIXED[k0 - 1] : null; return DONICE.L; }
function dnState(W) { const L = dnList(); return W.dn || (W.dn = { d: L.map(() => [0, 0]), br: L.map(() => 0), rev: 1, said: {} }); }
function dnPlace(F) {   // a broken planter back into FIXED where it was in its order (a new world over an old one's FIXED): before the next planter
  // there, else after the last one before it, else after the box before the run, else last
  const L = DONICE.L, nx = L.slice(F.dnI + 1).find((q) => FIXED.includes(q)), pv = L.slice(0, F.dnI).reverse().find((q) => FIXED.includes(q));
  const at = nx ? FIXED.indexOf(nx) : pv ? FIXED.indexOf(pv) + 1 : DONICE.anchor && FIXED.includes(DONICE.anchor) ? FIXED.indexOf(DONICE.anchor) + 1 : FIXED.length;
  FIXED.splice(at, 0, F); }
function dnSync(W) {   // FIXED as this world has its planters (nothing to do while the same world steps on)
  const L = dnList(); if (!L.length) return; const S = dnState(W); if (DONICE.owner === W && DONICE.rev === S.rev) return; let grid = false;
  L.forEach((F, i) => { const B = F.dnB, [dx, dy] = S.d[i], x0 = B.x0 + dx, y0 = B.y0 + dy;
    if (F.x0 !== x0 || F.y0 !== y0) { Object.assign(F, { x0, x1: B.x1 + dx, y0, y1: B.y1 + dy }); grid = true; }
    const k = FIXED.indexOf(F); if (S.br[i] && k >= 0) { FIXED.splice(k, 1); grid = true; } else if (!S.br[i] && k < 0) { dnPlace(F); grid = true; } });
  if (grid) fixedChanged(); DONICE.owner = W; DONICE.rev = S.rev; }
const dnOver = (A, B) => Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0) > 1e-6 && Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0) > 1e-6;
function dnBlock(F, N) {   // what stops planter F at box N: a box of FIXED (a wall, a tree, another planter), true for the water, null — nothing
  const G = fixedNear(N.x0, N.y0, N.x1, N.y1).find((B) => B !== F && dnOver(N, B)); if (G) return G;
  return [[N.x0, N.y0], [N.x1, N.y0], [N.x1, N.y1], [N.x0, N.y1]].some(([x, y]) => inWater(x, y)) || null; }
function dnMove(W, i, dx, dy) {   // planter i shoved by (dx, dy); stopped by a box of FIXED square on — it slides along that box sideways (by the same
  // step, along its own length, away from the box's middle: the middle one of a mouth off the promenade's first tree); false — it stays
  const F = dnList()[i], S = W.dn, at = (a, b) => ({ x0: F.x0 + a, x1: F.x1 + a, y0: F.y0 + b, y1: F.y1 + b }); let N = at(dx, dy); const G = dnBlock(F, N);
  if (G) { if (G === true) return false; const hz = F.x1 - F.x0 >= F.y1 - F.y0, s = Math.hypot(dx, dy), c = hz ? (F.x0 + F.x1 - G.x0 - G.x1) : (F.y0 + F.y1 - G.y0 - G.y1);
    const sg = Math.sign(c) || (dnU0(i) < 0.5 ? -1 : 1); N = hz ? at(sg * s, 0) : at(0, sg * s); if (dnBlock(F, N)) return false; }
  const o = { x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1 }; Object.assign(F, N); S.d[i] = [F.x0 - F.dnB.x0, F.y0 - F.dnB.y0]; S.rev++; DONICE.rev = S.rev;
  fixedMoved(FIXED.indexOf(F), o, F); return true; }
const dnU0 = (i) => ((Math.imul(i + 1, 2654435761) >>> 0) % 1000) / 1000;   // (a planter's own side when square on: from its number)
function dnTell(W, V, key, text) {   // the driver of V told once in DONICE.say steps
  const P = W.players.find((Q) => !Q.foot && Q.car === V && !Q.dead); if (!P) return; const S = W.dn.said, k = key + P.id;
  if (W.cycle - (S[k] ?? -1e9) < DONICE.say) return; S[k] = W.cycle; event(W, 'hit', text, P.id); }
onPlayerGone((W, id) => { if (W.dn && W.dn.said) for (const c of ['p', 'h']) delete W.dn.said[c + id]; });   // D1871 (Z231: a departed page's id is nobody's key)
function stepDonice(W) {   // tick, after the cars moved and before the walls (collideWorld): a heavy vehicle shoves out of its box the planters it drove into
  const L = dnList(); if (!L.length) return; dnSync(W); const S = W.dn;
  for (const V of W.veh) { if (V.sinkT != null || V.air || V.t.boat || V.state === 'wreck') continue; const [vx, vy] = velOf(V.st);
    if (Math.hypot(vx, vy) < DONICE.vmin) continue; const ox = V.st.x, oy = V.st.y, m = Math.max(V.t.L, V.t.W) / 2 + 0.2; let o = null, ax = null;   // (zwyd: its
    let moved = 0, held = 0;   // box at the first planter near — the car does not move here before it)
    for (const F of fixedNear(ox - m, oy - m, ox + m, oy + m)) { if (F.dnI == null || S.br[F.dnI]) continue; if (!o) { o = obb(V); ax = [[1, 0], [0, 1], o.f, o.r]; }
      const c = sat(o.poly, rectPoly(F), ax); if (!c) continue;
      if (!dnHeavy(V)) { held++; continue; } const s = c.depth + DONICE.gap;   // (c.n points from the planter into the box: it goes the other way)
      if (dnMove(W, F.dnI, -c.n[0] * s, -c.n[1] * s)) moved++; else held++; }
    if (moved) { V.st.v *= 1 - DONICE.give * DONICE.m / (DONICE.m + V.t.m); if (W.cycle % 3 === 0) W.sfx.push({ type: 'scrape' });
      dnTell(W, V, 'p', `spychasz donicę (${V.t.name.split(' ')[0]}) — wjazd na deptak się otwiera`); }
    else if (held && !dnHeavy(V) && Math.hypot(vx, vy) >= 0.03) dnTell(W, V, 'h', 'donica ani drgnie — przesunie ją tylko ciężarówka, rozbije granat albo rakieta'); }
}
function doniceBlast(W, x, y, r, P, z) {   // weapons.js blast: the planters within its reach (r, to the nearest point of the box) break into rubble
  const L = dnList(); if (!L.length) return; dnSync(W); const S = W.dn; let n = 0;
  if (z != null && typeof sameZ === 'function' && !sameZ(z, groundZ(x, y))) return;   // (a rocket bursting on a roof: not the street's planters)
  L.forEach((F, i) => { if (S.br[i] || Math.hypot(clamp(x, F.x0, F.x1) - x, clamp(y, F.y0, F.y1) - y) >= r) return; S.br[i] = 1; n++;
    const k = FIXED.indexOf(F); if (k >= 0) FIXED.splice(k, 1);
    const cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2; for (let j = 0; j < 4; j++) W.smoke.push({ x: cx + (j - 1.5) * 0.25, y: cy, t: 0, fire: false, big: j % 2 === 0, s: j / 4 }); });
  if (!n) return; S.rev++; DONICE.rev = S.rev; DONICE.owner = W; fixedChanged(); W.sfx.push({ type: 'wall', u: 0.4, x, y }); W.shake = Math.max(W.shake || 0, 8); wstrzas(W, 8, { x, y });
  if (P && P.id != null) event(W, 'hit', n > 1 ? `${n} donice w gruzie — wjazd na deptak otwarty` : 'donica w gruzie — wjazd na deptak otwarty', P.id); }
// Z350: [i, dx, dy, broken] of each planter off its place (or broken) in the guest's view — a row when it changed since his last frame, all of them once a
// second (lost frames); a planter he was never told of stands where it was built (his copy starts so)
const dnR = (v) => Math.round(v * 1000) / 1000;
NETF.add({ key: 'dn', name: 'donice', on: (W) => !!W.dn && dnList().length > 0,
  rows: (W, id, c) => { const out = [], S = W.dn; dnList().forEach((F, i) => { const [dx, dy] = S.d[i]; if (!dx && !dy && !S.br[i]) return;
    if (!c.near((F.dnB.x0 + F.dnB.x1) / 2, (F.dnB.y0 + F.dnB.y1) / 2)) return; const row = [i, dnR(dx), dnR(dy), S.br[i]]; out.push([i, row.join(), row]); }); return out; },
  apply: (W, dn) => { const L = dnList(); if (!L.length || !Array.isArray(dn)) return; const S = dnState(W);
    for (const [i, dx, dy, br] of dn) { if (!Number.isSafeInteger(i) || i < 0 || i >= L.length || !Number.isFinite(dx) || !Number.isFinite(dy)) continue;
      S.d[i] = [dx, dy]; S.br[i] = br ? 1 : 0; } S.rev++; dnSync(W); } });
