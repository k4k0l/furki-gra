// @furki rank=1016 core
// @furki export=ZJEZD,ZJ?[],zjPath,zjAt,zjStart,stepZjezd,zjFrame,zjStats
// @furki switch=ZJEZD url=zjezd default=on z=Z385 d=D820 v=v270 — ZJEZD=0: no aquapark on the beach (zatoka: map_zatoka_k.js miejsca, latka_miejsca.js aquapark) —
// @furki switch=ZJEZD — no tower, no chute, nobody slides; the board as v266
// @furki phase=stepZjezd | F5 zderzenia, rzeczy, woda | oba | Z385 (zsz2, D820): zjeżdżalnia — gracze i dzieciaki w rynnie, lot z jej końca, plusk do wody; dzieciaki idą do wieży, wchodzą po schodach
// furki — Z385 (Michał 22.12 01:44, przyjęte pomysły: „zjeżdżalnia aquaparku nad zatoką”; docs/plan-mechaniki.md §6: „tor zjazdu i wpadnięcie do
// wody (częściowo ROOFNET + wyrzut)”; gałąź zsz2, D820–D823, OWN). The slide is a big place's row (latka_miejsca.js LMIEJSCA.aquapark, MIEJSCE's
// table): a tower (a box of FIXED, `wieza` storeys) on the beach with stairs on its land side and a chute (`rynna`, points in the place's frame) in
// an arc out over the bay. Built here from the board's row: the tower's top is a roof (ROOFNET, it holds you — no falling off) and its stairs are
// the fire escapes' (decor.js ppozLadder: the arrows walk them, roofs.js). On the top walk east into the chute's mouth and you slide: gravity
// along its slope (ZJEZD.g × the drop a b), a little drag, so fast at the bottom (≈ 0.3 b a step) and round its bend; off its lip you fly a few
// steps and splash into the water (a ring of spray, W.zjPlusk; the sound) — then you swim, out on the beach (its whole edge a way out). The
// people use it now and then: one near the tower (a kid five times as often) walks to the stairs, climbs them, crosses the top, slides and splashes,
// then swims to the beach and walks on (PEDMODE zjazd; up there his level is p.upZ — the network's ped rows carry it). A network guest: the host
// leads him on the stairs, in the chute and in the air (town.mjs, predict.mjs: busy), his level in his frame (footZ), the splashes his own key
// (NETF zj). The draws are h32(RND.ZJEZD) only — never W.R / W.pR / W.xR.
const ZJEZD = { on: typeof lmZjezd === 'function' ? lmZjezd() : true, g: 0.016, drag: 0.012, v0: 0.04, vmax: 0.36, lip: 0.5, flyT: 9, mouth: 0.45, kidEvery: 23,
  kidR: 9, kidP: 0.3, otherP: 0.06, kidMax: 2, walk: 0.05, climb: 0.045, plusk: 46, near: 40 };
Object.assign(RND, { ZJEZD: 107 });   // (rnd.js: each purpose its own stream)
const zjR = (W, ...k) => u01(h32(RND.ZJEZD, W.seed | 0, ...k));
const ZJ = (typeof LMBOARD !== 'undefined' && ZJEZD.on ? LMBOARD : []).filter((P) => P.k === 'aquapark').map((P) => zjBuild(P)).filter(Boolean);
function zjClear(P) {   // the beach's loose things off the place's plot, as the other places' (latka_apply.js lkBoardT): its umbrellas, towels, blankets and their seats
  const B = typeof CITYCT !== 'undefined' && CITYCT && CITYCT.beach, r = P.rect; if (!B) return; const inP = (x, y, m) => x > r[0] - m && x < r[1] + m && y > r[2] - m && y < r[3] + m;
  B.shade = B.shade.filter(([x, y]) => !inP(x, y, 0.3)); const gone = new Set();   // (a towel or blanket stays in its list, off the board: the seats keep their indices)
  for (const [k, L] of [['towel', B.towels], ['blanket', B.blankets]]) L.forEach((q, i) => { if (inP(q.x, q.y, (q.s || 0.6) / 2 + 0.3)) { gone.add(`${k}${i}`); q.x = q.y = 1e6; } });
  for (const q of CITYCT.seats) if (q.beach && (gone.has(`${q.k}${q.i}`) || inP(q.x, q.y, 0.3))) Object.assign(q, { x: 1e6, y: 1e6 }); }
for (const Z of ZJ) zjClear(Z.P);
const ZJN = { slides: 0, kids: 0, splash: 0 };
function zjBuild(P) {   // a board's aquapark row → { P, F (the tower), R (its top), L (its stairs), path [{x, y, z}], len, mouth [x, y], end }
  const F = FIXED.find((B) => B.miejsceL === P.id && B.look === 'wieza'); if (!F || typeof ROOFNET === 'undefined') return null; const H = F.h || P.T.wieza;
  const path = P.T.rynna.map(([u, w, z]) => { const [x, y] = lvRot(P, u, w); return { x, y, z }; }); let len = 0;
  for (let k = 1; k < path.length; k++) { path[k].s = len += Math.hypot(path[k].x - path[k - 1].x, path[k].y - path[k - 1].y, path[k].z - path[k - 1].z); } path[0].s = 0;
  const mid = (F.y0 + F.y1) / 2, L = typeof ppozLadder === 'function' ? ppozLadder(F, 3, mid) : null; if (!L) return null;   // (the stairs on its west wall — the land side)
  L.zj = true; delete L.ppoz; L.upMsg = 'jesteś na wieży zjeżdżalni — idź do rynny (na wschód) i zjeżdżaj'; L.downMsg = 'zeszłeś z wieży zjeżdżalni';
  const R = { x0: F.x0, x1: F.x1, y0: F.y0, y1: F.y1, h: H, name: 'wieża zjeżdżalni', noFall: true, zj: true };
  ROOFNET.rects = ROOFNET.rects.concat([R]); ROOFNET.ladders = ROOFNET.ladders.concat([L]);   // (new arrays: never into the rail's own lists)
  return { P, F, R, L, H, path, len, mouth: [path[0].x, path[0].y] }; }
function lvRot(P, u, w) { const [dx, dy] = lmRot(P.h, u, w); return [P.x + dx, P.y + dy]; }   // the place's frame → the board (latka_miejsca.js lmRot)
function zjPath(Z, s) {   // the point s along the chute: x, y, z, the way down there (ux, uy, uz — per b of the path), its slope (drop a b)
  const A = Z.path; let k = 1; while (k < A.length - 1 && A[k].s < s) k++; const a = A[k - 1], b = A[k], d = b.s - a.s || 1, q = Math.max(0, Math.min(1, (s - a.s) / d));
  return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, z: a.z + (b.z - a.z) * q, ux: (b.x - a.x) / d, uy: (b.y - a.y) / d, uz: (b.z - a.z) / d }; }
const zjAt = (x, y) => ZJ.find((Z) => x > Z.R.x0 - 0.05 && x < Z.R.x1 + 0.05 && y > Z.R.y0 - 0.05 && y < Z.R.y1 + 0.05) || null;   // the tower whose top is here
function zjRide(Z, o) {   // one step in the chute (o.s, o.v): gravity down its slope, drag; → the point, or null when past its lip
  const q = zjPath(Z, o.s); o.v = Math.min(ZJEZD.vmax, Math.max(ZJEZD.v0, o.v + ZJEZD.g * Math.max(0, -q.uz) - ZJEZD.drag * o.v)); o.s += o.v;
  return o.s >= Z.len ? null : zjPath(Z, o.s); }
function zjFly(Z, o) {   // off the lip: on along its last way, falling to the water in ZJEZD.flyT steps → { x, y, z, done }
  const e = zjPath(Z, Z.len), t = ++o.t, k = t / ZJEZD.flyT, h = Math.hypot(e.ux, e.uy) || 1, run = o.v * t;
  return { x: e.x + e.ux / h * run, y: e.y + e.uy / h * run, z: Math.max(0, e.z * (1 - k * k)), done: t >= ZJEZD.flyT }; }
function zjSplash(W, x, y, who) {   // into the water: a ring of spray (the view's, the guest's key zj), the sound
  (W.zjPlusk || (W.zjPlusk = [])).push([Math.round(x * 1e3) / 1e3, Math.round(y * 1e3) / 1e3, W.cycle]); while (W.zjPlusk.length > 6) W.zjPlusk.shift();
  W.sfx.push({ type: 'splash', x, y }); ZJN.splash++; if (who != null) event(W, 'hit', 'PLUSK! — płyń do brzegu (plaża jest wyjściem)', who); }
function zjStart(W, Z, P) {   // a player at the chute's mouth on the top: into the chute
  const f = P.foot; f.roof = null; f.stair = null; f.edgeT = 0; f.zjazd = { Z: ZJ.indexOf(Z), s: 0.02, v: ZJEZD.v0, t: 0, fly: false }; const q = zjPath(Z, 0.02);
  f.x = q.x; f.y = q.y; f.z = q.z; W.sfx.push({ type: 'carry' }); ZJN.slides++; event(W, 'door', 'zjeżdżasz!', P.id); }
function zjPlayer(W, P) {   // a player on the top (to the mouth: start), in the chute, in the air
  const f = P.foot; if (!f || P.dead) { if (f) f.zjazd = null; return; }
  if (!f.zjazd) { if (!f.roof || !f.walking) return; const Z = zjAt(f.x, f.y); if (!Z) return; const [mx, my] = Z.mouth, d = Math.hypot(f.x - mx, f.y - my);
    const q = zjPath(Z, 0), hx = Math.sin(f.heading * D2R), hy = Math.cos(f.heading * D2R); if (d < ZJEZD.mouth && hx * q.ux + hy * q.uy > 0.4) zjStart(W, Z, P); return; }
  const o = f.zjazd, Z = ZJ[o.Z]; if (!Z) { f.zjazd = null; return; } f.walking = false; f.down = 0;
  if (!o.fly) { const q = zjRide(Z, o); if (q) { f.x = q.x; f.y = q.y; f.z = q.z; f.heading = Math.atan2(q.ux, q.uy) / D2R; return; } o.fly = true; o.t = 0; }
  const q = zjFly(Z, o); f.x = q.x; f.y = q.y; f.z = q.z; if (!q.done) return;
  f.zjazd = null; f.z = 0; if (inWater(f.x, f.y)) { f.swim = { t: 0 }; zjSplash(W, f.x, f.y, P.id); } else { f.down = 20; event(W, 'hit', 'twarde lądowanie', P.id); } }
function zjKid(W, p) {   // PEDMODE zjazd: to the stairs, up them, over the top, the chute, the flight, the splash — then a swimmer (water_city.js)
  const o = p.zj, Z = o && ZJ[o.Z]; if (!Z) { p.zj = null; delete p.upZ; modeEnd(W, p, 'walk'); return true; } p.walking = true;
  if (o.f === 'idz') { const F = Z.F, by = p.x > F.x0 - 0.25 && p.y > F.y0 - 0.45 && p.y < F.y1 + 0.45;   // (east of its west wall, beside it: round its corner first)
    const b = by ? { x: F.x0 - 0.5, y: p.y < (F.y0 + F.y1) / 2 ? F.y0 - 0.5 : F.y1 + 0.5 } : Z.L.base, d = Math.hypot(b.x - p.x, b.y - p.y); p.h = Math.atan2(b.x - p.x, b.y - p.y) / D2R;
    if (d > ZJEZD.walk) { p.x += (b.x - p.x) / d * ZJEZD.walk; p.y += (b.y - p.y) / d * ZJEZD.walk; if (++o.t > 400) { p.zj = null; modeEnd(W, p, 'walk'); } return true; }
    if (by) { p.x = b.x; p.y = b.y; return true; } o.f = 'schody'; o.s = 0.01; }
  if (o.f === 'schody') { o.s += ZJEZD.climb; const q = stairAt(Z.L, o.s); p.x = q.x; p.y = q.y; p.upZ = q.z; p.h = Math.atan2(q.ux, q.uy) / D2R;
    if (o.s >= Z.L.len) { o.f = 'dach'; } return true; }
  if (o.f === 'dach') { const [mx, my] = Z.mouth, d = Math.hypot(mx - p.x, my - p.y); p.upZ = Z.H; p.h = Math.atan2(mx - p.x, my - p.y) / D2R;
    if (d > ZJEZD.walk) { p.x += (mx - p.x) / d * ZJEZD.walk; p.y += (my - p.y) / d * ZJEZD.walk; return true; } o.f = 'jazda'; o.s = 0.02; o.v = ZJEZD.v0; }
  if (o.f === 'jazda') { const q = zjRide(Z, o); if (q) { p.x = q.x; p.y = q.y; p.upZ = q.z; p.h = Math.atan2(q.ux, q.uy) / D2R; return true; } o.f = 'lot'; o.t = 0; }
  const q = zjFly(Z, o); p.x = q.x; p.y = q.y; p.upZ = q.z; if (!q.done) return true;
  delete p.upZ; p.zj = null; if (inWater(p.x, p.y)) { modeEnd(W, p, 'swim'); p.swimT = 0; zjSplash(W, p.x, p.y, null); } else { modeEnd(W, p, 'walk'); reroute(p); } return true; }
function zjKids(W) {   // now and then one near a tower (a kid more often) goes for a slide — never more than kidMax on it at once
  for (const Z of ZJ) { const b = Z.L.base, on = W.peds.filter((p) => p.zj && p.zj.Z === ZJ.indexOf(Z)).length; if (on >= ZJEZD.kidMax) continue;
    if (!W.players.some((Q) => { const q = posOf(W, Q); return Math.hypot(q.x - b.x, q.y - b.y) < ZJEZD.near; })) continue;   // (only where someone can see it)
    for (const p of W.peds) { if (p.mode !== 'walk' && p.mode !== 'idle' || p.cop || p.role || p.crew || p.mil || p.picked || p.zj || Math.hypot(p.x - b.x, p.y - b.y) > ZJEZD.kidR
        || inWater(p.x, p.y)) continue;
      if (zjR(W, W.cycle, p.pid ?? 0) >= (p.paceK === 'kid' ? ZJEZD.kidP : ZJEZD.otherP)) continue;
      if (!request(W, p, 'zjazd')) continue; p.zj = { Z: ZJ.indexOf(Z), f: 'idz', s: 0, v: 0, t: 0 }; p.after = null; p.stack = null; ZJN.kids++; break; } } }
function stepZjezd(W) {   // sim.js tick: the players at the mouth, in the chute, in the air; the people's slides; the splashes fade
  if (!ZJ.length) return; if (BRON.on && !PEDMODE.zjazd) PEDMODE.zjazd = zjKid;   // (skutki.js loads after this module: PEDMODE here, once; without M2 no kid slides)
  for (const P of W.players) zjPlayer(W, P);
  for (const p of W.peds) if (p.zj && p.mode !== 'zjazd') { p.zj = null; if (p.upZ != null && !p.cop) delete p.upZ; }   // (taken out of it — a blast, a fist: on the ground)
  if (BRON.on && W.cycle % ZJEZD.kidEvery === 0) zjKids(W);
  if (W.zjPlusk && W.zjPlusk.length && W.cycle - W.zjPlusk[0][2] > ZJEZD.plusk) W.zjPlusk = W.zjPlusk.filter((q) => W.cycle - q[2] <= ZJEZD.plusk); }
function zjFrame(W, near) { return (W.zjPlusk || []).filter((q) => near(q[0], q[1])); }   // the splashes a guest sees (NETF zj)
function zjStats() { return { ...ZJN, towers: ZJ.length }; }
if (ZJ.length) MODECLASS.zjazd = 4;   // (modes.js: the body's class — a fright does not take it)
if (ZJ.length && typeof NETF === 'object') NETF.add({ key: 'zj', on: (W) => !!(W.zjPlusk && W.zjPlusk.length), of: (W, id, c) => zjFrame(W, c.near),
  apply: (G, d) => { G.zjPlusk = d; } });   // Z385: the splashes in his view (the sliders: their own rows — the players' level, the people's upZ)
