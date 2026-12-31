// @furki rank=330 core
// @furki export=ANIM,ZK,ZST,ZOOMAP,stepAnimals,zooWorld,zooFrame,zooApply,duckFlight,duckAir,duckLand,duckUp,onPond,DUCK
// furki — Z299 (Michał 18.12 22:42: „Na terenach wiejskich powinny być krowy i owce na pastwisku, na wybiegu konie, po podwórkach gospodarstw
// chodzą kurczaki a do budy przywiązane są psy! Po stawie pływają kaczki! (TO ONE LATAJĄ CZASEM PO NIEBIE W GRZE!).”; D241, OWN): farm animals,
// read off a board's data by its capability (map_registry.js MAPCAP.animals; map_zatoka_w.js `animals`) — no board is named here:
// - their homes, once at the board's build (wies.js wiesBuildings → zooMap): the pens — wooden rails round a rectangle with a gate (CITYDECOR
//   'fence', so a car knocks them down and walkers are held by them as by the farmsteads' fences, breakable.js); the hens' yards (the farm's and
//   a share of the farmsteads' — wies.js WIESDECO); the kennels (the farm's by data, a share of the farmsteads' where their yard has the most room
//   for the chain); the pond (its shape by name);
// - the animals (W.zoo, built at the first step from the homes and the world's seed): cows and sheep graze, wander slowly, now and then lie down;
//   horses graze, trot and now and then gallop a lap of their paddock; hens peck and scurry; a dog sleeps in its kennel or sits by it and barks and
//   lunges to the end of its chain at anyone passing; ducks swim on the pond as one flock. Each keeps to its home — a pen's or a yard's rectangle,
//   the chain's circle, the pond;
// - fear: a car, someone on foot (for hens also a walker) near sends them off at a run, away from it, inside their home; a car that reaches one
//   knocks it aside out of its box — kid-friendly (OWN, D241): nobody is hurt, the animal runs off, the car feels nothing;
// - the ducks' flight is the clock's alone (duckFlight — the same on every machine and page): they gather mid-pond, run over the water, climb away,
//   are the flock crossing the sky over you (view_sky.js), come back down and land on the pond.
// Life round the players only (ANIM.wake b of a home; the rest stand, no step's cost). Draws: h32 (RND.ANIM, RND.ANIMMAP, RND.DUCK) — never W.R / W.pR.
// Nothing here moves a car, a walker or a player: the sim's traces are a board's without them. The network guest gets the animals in his view as
// the host has them (zooFrame / zooApply: town.mjs, replicate.mjs). Drawn: view_animals.js. Always on (its switch ANIMALS went in D363).
const ANIM = { wake: LIFE.P.zwierzeta.ring[0], hear: 14, say: 230, gate: 1.8, inset: 0.3 };
Object.assign(RND, { ANIM: 50, ANIMMAP: 51, DUCK: 52 });   // (rnd.js: each purpose its own stream — the animals' choices, their homes and looks, the ducks' flights)
const ZK = {   // per kind: r — the body's radius (a car's push); walk / run b a step; fear [car, on foot, walker] b; decide [min, max] steps; snd, sndP a step
  cow: { r: 0.22, walk: 0.006, run: 0.034, fear: [3.2, 1.5, 0], decide: [90, 260], lie: 0.08, lieT: [400, 1000], snd: 'moo', sndP: 0.0012 },
  sheep: { r: 0.13, walk: 0.008, run: 0.05, fear: [4, 2.2, 0], decide: [60, 200], lie: 0.07, lieT: [300, 900], snd: 'baa', sndP: 0.0018 },
  horse: { r: 0.24, walk: 0.008, run: 0.07, trot: 0.034, fear: [4, 1.8, 0], decide: [80, 240], lap: 0.22, gallop: 0.3, snd: 'neigh', sndP: 0.0004 },
  hen: { r: 0.05, walk: 0.012, run: 0.075, fear: [2.6, 1.4, 1.1], decide: [20, 90], snd: 'cluck', sndP: 0.0012 },
  dog: { r: 0.09, walk: 0.02, run: 0.1, fear: [5, 4.5, 3.5], decide: [100, 400], snd: 'bark' },
  duck: { r: 0.06, walk: 0.009, run: 0.032, fear: [4, 2.4, 0], decide: [120, 360], snd: 'quack', sndP: 0.0015 } };
const ZST = ['graze', 'walk', 'lie', 'flee', 'trot', 'gallop', 'peck', 'sleep', 'sit', 'bark', 'swim', 'air'];   // a state's number in a frame (zooFrame)
const ZSAY = { cow: 'krowa uskoczyła spod auta — nic jej nie jest, ucieka', sheep: 'owce rozbiegły się na boki', horse: 'koń odskoczył i pogalopował',
  hen: 'kury w nogi! pióra fruwają', dog: 'pies odskoczył i ujada', duck: 'kaczki uciekają z kwakaniem' };
let ZOOMAP = null;   // the board's homes (zooMap): { pens, yards, kennels, pond, chain } — static, the same on every machine (h32 only)
const zooR = (...k) => u01(h32(RND.ANIMMAP, ...k));
function zooMap(M, out) {   // wies.js wiesBuildings, after the farmsteads (out: the board's buildings and trees so far; WIESDECO: their yards)
  if (!M.animals) return; const A = M.animals, Z = (ZOOMAP = { pens: [], yards: [], kennels: [], pond: null, chain: A.chain });
  const solid = out.filter((F) => F.kind === 'building'), hit = (x, y, m) => solid.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  for (const p of A.pens) { const [x0, x1, y0, y1] = p.rect; Z.pens.push({ kind: p.kind, name: p.name, n: p.n, x0, x1, y0, y1, gate: p.gate }); penFence(p); }
  const box = (r) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3] }), farm = M.farm ? box(M.farm.yard) : null;
  if (farm && A.hens.farm) Z.yards.push({ ...farm, hens: A.hens.farm, farm: true });
  for (const [x, y] of A.kennels || []) Z.kennels.push(kennelOf(x, y, farm && x > farm.x0 && x < farm.x1 && y > farm.y0 && y < farm.y1 ? farm : null));
  for (const q of WIESDECO) { if (q.k !== 'yard') continue; const k = Math.round(q.x0 * 10), j = Math.round(q.y0 * 10), Y = box([q.x0, q.x1, q.y0, q.y1]);
    if (zooR(k, j, 1) < A.hens.share) Z.yards.push({ ...Y, hens: A.hens.n[0] + Math.floor(zooR(k, j, 2) * (A.hens.n[1] - A.hens.n[0] + 1)) });
    if (zooR(k, j, 3) < A.dogShare) { const s = kennelSpot(Y, A.chain, hit); if (s) Z.kennels.push(kennelOf(s[0], s[1], Y)); } }
  if (typeof pigMap === 'function') pigMap(M, Z, hit);   // Z307 (D269): the pigs' wallows (pigs.js)
  const S = (M.shapes || []).find((s) => s.name === A.pond.name && s.poly);
  if (S) { const P = S.poly, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    Z.pond = { poly: P, n: A.pond.n, x: xs.reduce((a, b) => a + b, 0) / P.length, y: ys.reduce((a, b) => a + b, 0) / P.length,
      x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; } }
function penFence(p) {   // the pen's rails round its rectangle; the gate a section of its own (q.gate: drawn as a gate, view_animals.js)
  const [x0, x1, y0, y1] = p.rect, [side, at] = p.gate || ['', 0], g = ANIM.gate / 2;
  const F = (a, b, c, d, o) => CITYDECOR.push({ k: 'fence', wood: true, pen: true, x0: a, x1: b, y0: c, y1: d, ...o });
  const run = (hz, c, a, b, s) => { const P = (u, v) => (hz ? [u, v, c, c] : [c, c, u, v]); if (side !== s) { F(...P(a, b)); return; }
    F(...P(a, at - g)); F(...P(at - g, at + g), { gate: true }); F(...P(at + g, b)); };
  run(true, y0, x0, x1, 'S'); run(true, y1, x0, x1, 'N'); run(false, x0, y0, y1, 'W'); run(false, x1, y0, y1, 'E'); }
function kennelOf(x, y, Y) {   // a kennel: where, its door's heading (to its yard's middle), the box its dog keeps to
  const cx = Y ? (Y.x0 + Y.x1) / 2 : x, cy = Y ? (Y.y0 + Y.y1) / 2 : y - 1;
  return { x, y, h: Math.atan2(cx - x, cy - y) / D2R, box: Y ? { x0: Y.x0 - 0.2, x1: Y.x1 + 0.2, y0: Y.y0 - 0.2, y1: Y.y1 + 0.2 } : null }; }
function kennelSpot(Y, L, hit) {   // the yard's spot with the most room for the chain's circle: its corners and its sides' middles, 0.4 b in
  const m = 0.4, xs = [Y.x0 + m, (Y.x0 + Y.x1) / 2, Y.x1 - m], ys = [Y.y0 + m, (Y.y0 + Y.y1) / 2, Y.y1 - m]; let best = null, bv = -1;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = xs[i], y = ys[j]; if ((i === 1 && j === 1) || hit(x, y, 0.3)) continue; let v = 0;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, px = x + Math.sin(a) * L, py = y + Math.cos(a) * L;
      if (!hit(px, py, 0.1) && px > Y.x0 - 0.2 && px < Y.x1 + 0.2 && py > Y.y0 - 0.2 && py < Y.y1 + 0.2) v++; }
    if (v > bv) { bv = v; best = [x, y]; } }
  return bv >= 6 ? best : null; }
// ---- the animals of a world: each { id, k, home, i (its place in the flock), x, y, h, st, t, v (its look) }; the homes' state with them
function zooWorld(W) {
  const Z = ZOOMAP, L = [], H = [], s = W.seed | 0, add = (k, home, x, y, o) => L.push({ id: L.length, k, home, x, y, px: x, py: y,
    h: Math.floor(zooR(s, L.length, 9) * 360), st: k === 'dog' ? 'sleep' : k === 'duck' ? 'swim' : k === 'hen' ? 'peck' : 'graze', t: 0, v: Math.floor(zooR(s, L.length, 8) * 4), ...o });
  for (const p of Z.pens) { const n = H.length, I = ANIM.inset + ZK[p.kind].r, b = { x0: p.x0 + I, x1: p.x1 - I, y0: p.y0 + I, y1: p.y1 - I };
    H.push({ kind: 'pen', a: p.kind, ...b, x: (p.x0 + p.x1) / 2, y: (p.y0 + p.y1) / 2, rad: Math.hypot(p.x1 - p.x0, p.y1 - p.y0) / 2 });
    const fx = p.kind === 'sheep' ? zooR(s, n, 1) : 0.5, fy = p.kind === 'sheep' ? zooR(s, n, 2) : 0.5;   // (the sheep in a loose flock)
    for (let i = 0; i < p.n; i++) { const u = zooR(s, n, 3, i), w = zooR(s, n, 4, i), sp = p.kind === 'sheep' ? 0.35 : 1;
      add(p.kind, n, b.x0 + clamp(fx + (u - 0.5) * sp, 0, 1) * (b.x1 - b.x0), b.y0 + clamp(fy + (w - 0.5) * sp, 0, 1) * (b.y1 - b.y0), { i }); } }
  for (const Y of Z.yards) { const n = H.length, b = { x0: Y.x0 + 0.1, x1: Y.x1 - 0.1, y0: Y.y0 + 0.1, y1: Y.y1 - 0.1 };
    H.push({ kind: 'yard', a: 'hen', ...b, x: (Y.x0 + Y.x1) / 2, y: (Y.y0 + Y.y1) / 2, rad: Math.hypot(Y.x1 - Y.x0, Y.y1 - Y.y0) / 2 });
    const fx = 0.2 + 0.6 * zooR(s, n, 1), fy = 0.2 + 0.6 * zooR(s, n, 2), sp = Math.min(1, 4 / Math.max(1, b.x1 - b.x0, b.y1 - b.y0));   // (a bunch, 4 b across)
    for (let i = 0; i < Y.hens; i++) add('hen', n, b.x0 + clamp(fx + (zooR(s, n, 5, i) - 0.5) * sp, 0, 1) * (b.x1 - b.x0),
      b.y0 + clamp(fy + (zooR(s, n, 6, i) - 0.5) * sp, 0, 1) * (b.y1 - b.y0), { i, cock: !!Y.farm && i === 0 }); }
  for (const K of Z.kennels) { const n = H.length, a = K.h * D2R;
    H.push({ kind: 'kennel', a: 'dog', x: K.x, y: K.y, K, rad: Z.chain, x0: K.x - Z.chain, x1: K.x + Z.chain, y0: K.y - Z.chain, y1: K.y + Z.chain });
    add('dog', n, K.x + Math.sin(a) * 0.2, K.y + Math.cos(a) * 0.2, { h: K.h }); }
  if (Z.pond) { const P = Z.pond, n = H.length; H.push({ kind: 'pond', a: 'duck', x: P.x, y: P.y, rad: Math.max(P.x1 - P.x0, P.y1 - P.y0) / 2 + 2,
    x0: P.x0, x1: P.x1, y0: P.y0, y1: P.y1, s: { x: P.x, y: P.y, h: 0, tx: P.x, ty: P.y, t: 0, fear: 0 } });
    for (let i = 0; i < P.n; i++) { const [x, y] = duckSlot(P.x, P.y, 0, i, 1); add('duck', n, x, y, { i, h: 0 }); } }
  if (typeof pigWorld === 'function') pigWorld(W, Z, H, add);   // Z307: the pigs, after every animal of v236 (theirs keep their numbers)
  for (const a of L) if (a.k === 'hen') { [a.x, a.y] = pushOutFixed(a.x, a.y, ZK.hen.r); a.px = a.x; a.py = a.y; }   // (off the yard's buildings)
  return { list: L, homes: H }; }
const zrr = (W, a, j) => u01(h32(RND.ANIM, W.seed | 0, a.id, W.cycle, j));   // an animal's choice this step
function stepAnimals(W) {   // sim.js tick, after the dogs: the farm's life round the players (nothing else in the world moves for it)
  if (!ZOOMAP) return; const Z = W.zoo || (W.zoo = zooWorld(W)), F = ZOOMAP.pond ? duckFlight(W.cycle) : null;
  for (const H of Z.homes) { H.awake = lifeEyes(W).some((P) => { const p = posOf(W, P); return Math.hypot(p.x - H.x, p.y - H.y) < ANIM.wake + H.rad; });
    H.thr = H.awake ? zooThreats(W, H) : null; if (H.awake && H.kind === 'pond') pondLead(W, H, F); }
  for (const a of Z.list) { a.px = a.x; a.py = a.y; const H = Z.homes[a.home]; if (a.st === 'dead') continue;   // Z304: a corpse lies (animals_gore.js)
    if (a.burn > 0) { if (H.awake) zooBurn(W, a, H); continue; } if (a.k === 'duck' && duckAway(a, F, H)) continue; if (!H.awake) continue;
    ZOOSTEP[a.k](W, a, H, F); if (a.k !== 'duck') zooBump(W, a, H); } }
function zooThreats(W, H) {   // what moves near a home — each with its place, its kind k (0 a vehicle, 1 someone on foot, 2 a walker) and its speed v
  const m = 6, near = (x, y) => x > H.x0 - m && x < H.x1 + m && y > H.y0 - m && y < H.y1 + m, out = [];
  for (const V of W.veh) if (near(V.st.x, V.st.y) && !V.t.boat) out.push({ x: V.st.x, y: V.st.y, k: 0, V, v: Math.abs(V.st.v) });   // (zwyd: the place first — both pure)
  for (const P of W.players) { const f = P.foot; if (f && !P.dead && !f.roof && !f.sewer && near(f.x, f.y)) out.push({ x: f.x, y: f.y, k: 1, v: 0.05, P }); }
  if (H.scare && H.scare.until > W.cycle) out.push({ x: H.scare.x, y: H.scare.y, k: 3, v: 1, r: 99 });   // Z304: a death, a blast, a shot near — they bolt
  if (H.a === 'hen' || H.a === 'dog') for (const p of W.peds) if (near(p.x, p.y) && !['dead', 'gone', 'carried', 'down'].includes(p.mode)) out.push({ x: p.x, y: p.y, k: 2, v: 0.03 });
  return out; }
function zooFear(a, H, K) {   // the nearest thing it fears now, or null (a standing car frightens nobody — a parked one would keep a dog barking)
  let best = null, bd = Infinity;
  for (const q of H.thr) { const r = q.r || K.fear[q.k]; if (!r || (q.k === 0 && q.v < 0.012)) continue; const d = Math.hypot(q.x - a.x, q.y - a.y);
    if (d < r && d < bd) { bd = d; best = q; } }
  return best; }
function zooMove(a, v, H) {   // on along its heading, kept in its home's box; a rail in the way turns it back in
  const h = a.h * D2R; let x = a.x + Math.sin(h) * v, y = a.y + Math.cos(h) * v; const cx = clamp(x, H.x0, H.x1), cy = clamp(y, H.y0, H.y1);
  if (cx !== x) a.h = wrap(-a.h); if (cy !== y) a.h = wrap(180 - a.h); a.x = cx; a.y = cy; }
const zooTurn = (a, to, k) => { a.h = wrap(a.h + clamp(wrap(to - a.h), -k, k)); };
const zooAway = (a, q) => Math.atan2(a.x - q.x, a.y - q.y) / D2R;
function zooFlee(W, a, H, K, q) { if (a.st !== 'flee') zooSfx(W, a, K.snd); a.st = 'flee'; a.t = 22 + Math.floor(zrr(W, a, 1) * 22);
  zooTurn(a, zooAway(a, q) + (zrr(W, a, 2) - 0.5) * 50, 40); a.tx = null; }
function zooPick(W, a, H, j) { const u = zrr(W, a, j), w = zrr(W, a, j + 1); return [H.x0 + u * (H.x1 - H.x0), H.y0 + w * (H.y1 - H.y0)]; }
function stepGraze(W, a, H) {   // cows and sheep: grazing (head down), a slow walk to a new patch, lying down a while; off at a run from a fright
  const K = ZK[a.k], q = zooFear(a, H, K);
  if (q && a.st === 'lie' && Math.hypot(q.x - a.x, q.y - a.y) > K.fear[q.k] * 0.6) { a.t--; return; }   // (lying: up only when it comes closer)
  if (q) zooFlee(W, a, H, K, q); if (a.st === 'flee') { if (q) zooTurn(a, zooAway(a, q), 12); zooMove(a, K.run, H); if (--a.t <= 0) { a.st = 'graze'; a.t = 60; } return; }
  if (--a.t <= 0) { const u = zrr(W, a, 3), [d0, d1] = K.decide; a.t = d0 + Math.floor(zrr(W, a, 4) * (d1 - d0));
    if (a.st !== 'lie' && u < K.lie) { a.st = 'lie'; a.t = K.lieT[0] + Math.floor(zrr(W, a, 5) * (K.lieT[1] - K.lieT[0])); }
    else if (u < 0.55) { a.st = 'walk'; [a.tx, a.ty] = a.k === 'sheep' ? flockPick(W, a, H) : zooPick(W, a, H, 6); } else a.st = 'graze'; }
  if (a.st === 'walk' && a.tx != null) { zooTurn(a, Math.atan2(a.tx - a.x, a.ty - a.y) / D2R, 4); zooMove(a, K.walk, H);
    if (Math.hypot(a.tx - a.x, a.ty - a.y) < 0.2) { a.st = 'graze'; a.t = 80; } }
  else if (a.st === 'graze' && zrr(W, a, 8) < 0.02) zooTurn(a, a.h + (zrr(W, a, 9) - 0.5) * 60, 30);
  if (zrr(W, a, 10) < K.sndP) zooSfx(W, a, K.snd); }
function flockPick(W, a, H, r = 1.5) {   // a sheep's (a hen's) next patch: near its flock's middle (they keep together), inside its home
  let sx = 0, sy = 0, n = 0; for (const b of W.zoo.list) if (b.home === a.home && b.st !== 'dead') { sx += b.x; sy += b.y; n++; }
  const u = zrr(W, a, 6) - 0.5, w = zrr(W, a, 7) - 0.5; return [clamp(sx / n + u * 2 * r, H.x0, H.x1), clamp(sy / n + w * 2 * r, H.y0, H.y1)]; }
function stepHorse(W, a, H) {   // horses: grazing, a walk; trotting a lap of the paddock now and then, sometimes a gallop round it
  const K = ZK.horse, q = zooFear(a, H, K);
  if (q) { if (a.st !== 'flee') zooSfx(W, a, 'neigh'); a.st = 'flee'; a.t = 40; zooTurn(a, zooAway(a, q), 14); }
  if (a.st === 'flee') { zooMove(a, K.run, H); if (--a.t <= 0) { a.st = 'trot'; a.t = 120; a.ci = lapCorner(a, H); } return; }
  if (--a.t <= 0) { const u = zrr(W, a, 3), [d0, d1] = K.decide; a.t = d0 + Math.floor(zrr(W, a, 4) * (d1 - d0));
    if (u < K.lap) { a.st = zrr(W, a, 5) < K.gallop ? 'gallop' : 'trot'; a.t = 300 + Math.floor(zrr(W, a, 6) * 300); a.ci = lapCorner(a, H);
      if (a.st === 'gallop') zooSfx(W, a, 'neigh'); }
    else if (u < 0.55) { a.st = 'walk'; [a.tx, a.ty] = zooPick(W, a, H, 7); } else a.st = 'graze'; }
  if (a.st === 'trot' || a.st === 'gallop') { const c = lapPts(H)[a.ci]; zooTurn(a, Math.atan2(c[0] - a.x, c[1] - a.y) / D2R, a.st === 'gallop' ? 9 : 7);
    zooMove(a, a.st === 'gallop' ? K.run : K.trot, H); if (Math.hypot(c[0] - a.x, c[1] - a.y) < 0.6) a.ci = (a.ci + 1) % 4; }
  else if (a.st === 'walk' && a.tx != null) { zooTurn(a, Math.atan2(a.tx - a.x, a.ty - a.y) / D2R, 5); zooMove(a, K.walk, H);
    if (Math.hypot(a.tx - a.x, a.ty - a.y) < 0.25) { a.st = 'graze'; a.t = 90; } }
  if (zrr(W, a, 10) < K.sndP) zooSfx(W, a, 'neigh'); }
const lapPts = (H) => { const m = 0.7; return [[H.x0 + m, H.y0 + m], [H.x1 - m, H.y0 + m], [H.x1 - m, H.y1 - m], [H.x0 + m, H.y1 - m]]; };   // (round the paddock anticlockwise)
const lapCorner = (a, H) => { const P = lapPts(H); let b = 0; P.forEach((p, i) => { if (Math.hypot(p[0] - a.x, p[1] - a.y) < Math.hypot(P[b][0] - a.x, P[b][1] - a.y)) b = i; });
  return (b + 1) % 4; };
function stepHen(W, a, H) {   // hens: pecking (the head bobs), a scurry to a new spot; scattering from a car, a man, a walker
  const K = ZK.hen, q = zooFear(a, H, K);
  if (q) zooFlee(W, a, H, K, q);
  if (a.st === 'flee') { if (q) zooTurn(a, zooAway(a, q) + (a.i % 2 ? 30 : -30), 25); zooMove(a, K.run, H); henOut(a); if (--a.t <= 0) { a.st = 'peck'; a.t = 40; } return; }
  if (--a.t <= 0) { const [d0, d1] = K.decide; a.t = d0 + Math.floor(zrr(W, a, 4) * (d1 - d0));
    if (zrr(W, a, 3) < 0.4) { a.st = 'walk'; [a.tx, a.ty] = flockPick(W, a, H, 1.4); } else a.st = 'peck'; }   // (they keep together, as sheep)
  if (a.st === 'walk' && a.tx != null) { zooTurn(a, Math.atan2(a.tx - a.x, a.ty - a.y) / D2R, 30); zooMove(a, K.walk * 2, H); henOut(a);
    if (Math.hypot(a.tx - a.x, a.ty - a.y) < 0.08) { a.st = 'peck'; a.t = 30; } }
  if (zrr(W, a, 10) < K.sndP) zooSfx(W, a, 'cluck'); }
function henOut(a) { [a.x, a.y] = pushOutFixed(a.x, a.y, ZK.hen.r); }   // (a yard has a house, a barn, a cowshed on it)
function stepDog(W, a, H) {   // a dog on a chain: asleep in its kennel or sitting by it; at anyone passing it barks and lunges to the chain's end
  const K = ZK.dog, Kn = H.K, L = ZOOMAP.chain, q = zooFear(a, H, K);
  if (q) { if (a.st !== 'bark') { a.st = 'bark'; a.t = 0; a.jerk = 0; } a.t++;
    if (a.t % 16 === 1) zooSfx(W, a, 'bark');
    const d = Math.hypot(q.x - Kn.x, q.y - Kn.y) || 1, tx = Kn.x + (q.x - Kn.x) / d * L, ty = Kn.y + (q.y - Kn.y) / d * L;
    a.h = Math.atan2(q.x - a.x, q.y - a.y) / D2R;
    if (a.jerk > 0) { a.jerk--; const r = Math.hypot(a.x - Kn.x, a.y - Kn.y) || 1; a.x -= (a.x - Kn.x) / r * 0.03; a.y -= (a.y - Kn.y) / r * 0.03; }   // (yanked back)
    else { const dx = tx - a.x, dy = ty - a.y, e = Math.hypot(dx, dy); if (e < 0.06) a.jerk = 6; else { const s = Math.min(K.run, e); a.x += dx / e * s; a.y += dy / e * s; } }
    dogChain(a, Kn, L); return; }
  if (a.st === 'bark') { a.st = 'sit'; a.t = 200; }
  if (--a.t <= 0) { const u = zrr(W, a, 3), [d0, d1] = K.decide; a.t = d0 + Math.floor(zrr(W, a, 4) * (d1 - d0));
    if (u < 0.45) { a.st = 'sleep'; } else if (u < 0.75) { a.st = 'sit'; } else { a.st = 'walk'; const r = zrr(W, a, 5) * L * 0.9, b = zrr(W, a, 6) * 2 * Math.PI;
      a.tx = Kn.x + Math.sin(b) * r; a.ty = Kn.y + Math.cos(b) * r; } }
  const door = [Kn.x + Math.sin(Kn.h * D2R) * 0.2, Kn.y + Math.cos(Kn.h * D2R) * 0.2], [tx, ty] = a.st === 'sleep' ? door : a.st === 'walk' ? [a.tx, a.ty] : [a.x, a.y];
  const dx = tx - a.x, dy = ty - a.y, e = Math.hypot(dx, dy); if (e > 0.03) { a.h = Math.atan2(dx, dy) / D2R; const s = Math.min(K.walk, e); a.x += dx / e * s; a.y += dy / e * s; }
  else if (a.st === 'walk') { a.st = 'sit'; a.t = 120; } else if (a.st === 'sleep') a.h = Kn.h + 180;
  dogChain(a, Kn, L); }
function dogChain(a, K, L) {   // never past the chain, never past its yard
  const d = Math.hypot(a.x - K.x, a.y - K.y); if (d > L) { a.x = K.x + (a.x - K.x) / d * L; a.y = K.y + (a.y - K.y) / d * L; }
  if (K.box) { a.x = clamp(a.x, K.box.x0, K.box.x1); a.y = clamp(a.y, K.box.y0, K.box.y1); } }
// ---- the ducks: one flock led by a point on the pond (the home's s), each in its place of a loose V behind it; away while the clock flies them
function duckSlot(x, y, h, i, sp) { const a = h * D2R, f = [Math.sin(a), Math.cos(a)], s = [f[1], -f[0]], k = Math.ceil(i / 2), d = i % 2 ? 1 : -1;
  return [x - f[0] * k * 0.3 * sp + s[0] * d * k * 0.22 * sp, y - f[1] * k * 0.3 * sp + s[1] * d * k * 0.22 * sp]; }
const onPond = (x, y, m = 0) => { const P = ZOOMAP && ZOOMAP.pond; if (!P || !wpInPoly(P.poly, x, y)) return false;
  return !m || [[m, 0], [-m, 0], [0, m], [0, -m]].every(([dx, dy]) => wpInPoly(P.poly, x + dx, y + dy)); };
function pondLead(W, H, F) {   // the flock's leader: to a new spot now and then, away from a fright, mid-pond before a flight
  const S = H.s, P = ZOOMAP.pond, K = ZK.duck; let q = null, bd = Infinity;
  for (const t of H.thr) { const r = t.r || K.fear[t.k]; if (!r || (t.k === 0 && t.v < 0.012)) continue; const d = Math.hypot(t.x - S.x, t.y - S.y); if (d < r + 1 && d < bd) { bd = d; q = t; } }
  const pick = (j) => { const v = P.poly[Math.floor(u01(h32(RND.ANIM, W.seed | 0, 9000, W.cycle, j)) * P.poly.length)], f = 0.2 + 0.4 * u01(h32(RND.ANIM, W.seed | 0, 9001, W.cycle, j));
    return [P.x + (v[0] - P.x) * f, P.y + (v[1] - P.y) * f]; };
  if (F && F.phase === 'gather') { const [x, y] = duckUp(F, 0); S.tx = x; S.ty = y; S.fear = 0; }
  else if (q) { let b = null, bv = -1; for (const v of P.poly) { const d = Math.hypot(v[0] - q.x, v[1] - q.y); if (d > bv) { bv = d; b = v; } }
    if (!S.fear) zooSfx(W, { x: S.x, y: S.y }, 'quack'); S.fear = 60; S.tx = P.x + (b[0] - P.x) * 0.65; S.ty = P.y + (b[1] - P.y) * 0.65; }
  else if (S.fear > 0) S.fear--;
  else if (--S.t <= 0 || Math.hypot(S.tx - S.x, S.ty - S.y) < 0.2) { [S.tx, S.ty] = pick(1); S.t = 200 + Math.floor(u01(h32(RND.ANIM, W.seed | 0, 9002, W.cycle)) * 300); }
  const dx = S.tx - S.x, dy = S.ty - S.y, e = Math.hypot(dx, dy), v = S.fear > 0 || (F && F.phase === 'gather') ? K.run : K.walk;
  if (e > 0.05) { S.h = wrap(S.h + clamp(wrap(Math.atan2(dx, dy) / D2R - S.h), -6, 6)); const nx = S.x + Math.sin(S.h * D2R) * Math.min(v, e), ny = S.y + Math.cos(S.h * D2R) * Math.min(v, e);
    if (onPond(nx, ny, 0.3)) { S.x = nx; S.y = ny; } else S.h = wrap(Math.atan2(P.x - S.x, P.y - S.y) / D2R); } }
function stepDuck(W, a, H, F) {   // a duck: to its place behind the leader (a wake while it swims), never out of the water
  const S = H.s, [sx, sy] = F && F.phase === 'gather' ? duckUp(F, a.i) : duckSlot(S.x, S.y, S.h, a.i, 1 + 0.15 * Math.sin(W.cycle * 0.01 + a.i));
  const dx = sx - a.x, dy = sy - a.y, e = Math.hypot(dx, dy), v = Math.min(e, (S.fear > 0 || F ? ZK.duck.run : ZK.duck.walk) * 1.25);
  a.st = 'swim'; if (e > 0.02) { zooTurn(a, Math.atan2(dx, dy) / D2R, 10); const nx = a.x + dx / e * v, ny = a.y + dy / e * v; if (onPond(nx, ny, 0.1)) { a.x = nx; a.y = ny; } }
  else zooTurn(a, S.h, 3);
  if (zrr(W, a, 10) < ZK.duck.sndP) zooSfx(W, a, 'quack'); }
function duckAway(a, F, H) {   // in the air by the clock (not on the water: true); back on the pond at its landing spot when the flight is over
  if (F && F.phase !== 'gather') { if (a.st !== 'air') { a.st = 'air'; a.fk = F.k; } a.x = a.px = ZOOMAP.pond.x; a.y = a.py = ZOOMAP.pond.y; return true; }
  if (a.st !== 'air') return false; const [x, y] = duckLand(a.fk, a.i), h = duckTh(a.fk)[1] / D2R; a.x = a.px = x; a.y = a.py = y; a.h = h; a.st = 'swim';
  if (H.s) { const [lx, ly] = duckLand(a.fk, 0); Object.assign(H.s, { x: lx, y: ly, h, tx: lx, ty: ly, t: 120, fear: 0 }); } return false; }   // (the leader where they landed)
// ---- the ducks' flight — the clock's alone (no world: the same for the host, its guests, the page): in a window of DUCK.every steps, with
// DUCK.p, the flock gathers mid-pond (gather), runs over the water and climbs away (out), is away (away: the sky's flock over you, view_sky.js),
// comes back down and lands on the pond at its landing spots (back)
const DUCK = { every: 4600, p: 0.6, gather: 260, out: 360, away: 900, back: 420, z: 6.3, run: 13, b: 0.32, s: 0.24 };
function duckFlight(c) {
  const P = ZOOMAP && ZOOMAP.pond; if (!P) return null; const E = DUCK.every, D = DUCK.out + DUCK.away + DUCK.back, k = Math.floor(c / E);
  if (u01(h32(RND.DUCK, k, 21)) >= DUCK.p) return null; const t0 = k * E + DUCK.gather + Math.floor(u01(h32(RND.DUCK, k, 22)) * (E - D - DUCK.gather)), t = c - t0;
  if (t < -DUCK.gather || t >= D) return null;
  return { k, t0, t, n: P.n, phase: t < 0 ? 'gather' : t < DUCK.out ? 'out' : t < DUCK.out + DUCK.away ? 'away' : 'back' }; }
const duckTh = (k) => { const a = u01(h32(RND.DUCK, k, 23)) * 2 * Math.PI; return [a, a + Math.PI + (u01(h32(RND.DUCK, k, 24)) - 0.5) * 1.4]; };   // out, back (radians)
function duckUp(F, i) { const P = ZOOMAP.pond, a = duckTh(F.k)[0], f = [Math.sin(a), Math.cos(a)];   // its take-off spot: a V behind the middle
  return duckSlot(P.x - f[0] * 0.9, P.y - f[1] * 0.9, a / D2R, i, 1); }
function duckLand(k, i) { const P = ZOOMAP.pond, a = duckTh(k)[1], f = [Math.sin(a), Math.cos(a)];   // its landing spot: a V past the middle
  return duckSlot(P.x + f[0] * 0.6, P.y + f[1] * 0.6, a / D2R, i, 1); }
const duckEase = (u) => { const t = clamp(u, 0, 1); return t * t * (3 - 2 * t); };
function duckAir(F, i) {   // a duck going out or coming back: { x, y, z, h (degrees), flap } — null while it is away or on the water
  if (!F || F.phase === 'gather' || F.phase === 'away') return null; const [a0, a1] = duckTh(F.k);
  if (F.phase === 'out') { const u = F.t / DUCK.out, f = [Math.sin(a0), Math.cos(a0)], [x, y] = duckUp(F, i), sp = 1 + 0.6 * u, d = DUCK.run * u * u;
    const [ox, oy] = duckSlot(0, 0, a0 / D2R, i, sp); const [bx, by] = duckSlot(0, 0, a0 / D2R, i, 1);
    return { x: x - bx + ox + f[0] * d, y: y - by + oy + f[1] * d, z: DUCK.z * duckEase((u - 0.12) / 0.88), h: a0 / D2R, flap: u > 0.04 }; }
  const v = 1 - (F.t - DUCK.out - DUCK.away) / DUCK.back, f = [Math.sin(a1), Math.cos(a1)], [x, y] = duckLand(F.k, i), d = DUCK.run * v * v;
  return { x: x - f[0] * d, y: y - f[1] * d, z: DUCK.z * duckEase((v - 0.1) / 0.9), h: a1 / D2R, flap: v > 0.05 }; }
// ---- a car reaching one: knocked aside out of its box, off at a run (the car feels nothing); the driver hears it and reads a word, now and then
function zooBump(W, a, H) {
  const K = ZK[a.k];
  for (const q of H.thr) { if (q.k !== 0) continue; const V = q.V, hl = V.t.L / 2 + K.r, hw = V.t.W / 2 + K.r, dx = a.x - V.st.x, dy = a.y - V.st.y;
    if (Math.abs(dx) > hl + hw || Math.abs(dy) > hl + hw) continue; const h = V.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], s = [f[1], -f[0]];
    const al = dx * f[0] + dy * f[1], si = dx * s[0] + dy * s[1]; if (Math.abs(al) >= hl || Math.abs(si) >= hw) continue;
    const side = hw - Math.abs(si) < hl - Math.abs(al), sg = Math.sign(side ? si : al) || (a.id % 2 ? 1 : -1), push = (side ? hw - Math.abs(si) : hl - Math.abs(al)) + 0.04;
    if (zooCarHit(W, a, H, V, [(side ? s[0] : f[0]) * sg, (side ? s[1] : f[1]) * sg])) return;   // Z304: fast enough — it dies (animals_gore.js)
    a.x += (side ? s[0] : f[0]) * sg * push; a.y += (side ? s[1] : f[1]) * sg * push; a.bumpC = W.cycle;
    if (a.k === 'dog') dogChain(a, H.K, ZOOMAP.chain); else if (a.k === 'pig') pigKeep(a, H); else if (a.k !== 'duck') { a.x = clamp(a.x, H.x0, H.x1); a.y = clamp(a.y, H.y0, H.y1); }
    if (q.v > 0.01) { if (a.k !== 'dog' && a.k !== 'duck') zooFlee(W, a, H, K, q); zooSay(W, V, a); } } }
function zooSay(W, V, a) { const P = W.players.find((Q) => !Q.foot && Q.car === V); if (!P || W.cycle - (P.zooSaid ?? -1e9) < ANIM.say) return;
  P.zooSaid = W.cycle; event(W, 'hit', ZSAY[a.k], P.id); }
function zooSfx(W, a, type) {   // a sound from where the animal is, to each player near enough to hear it (quieter far off, to its side)
  if (!type) return; for (const P of W.players) { const p = posOf(W, P), d = Math.hypot(a.x - p.x, a.y - p.y); if (d > ANIM.hear) continue;
    W.sfx.push({ type, vol: (1 - d / ANIM.hear) ** 2, pan: clamp((a.x - p.x) / 10, -1, 1), to: P.id }); } }
const ZOOSTEP = { cow: stepGraze, sheep: stepGraze, horse: stepHorse, hen: stepHen, dog: stepDog, duck: stepDuck };
// ---- the network game: the animals in a player's view as the host has them (town.mjs view); the guest's copy keeps the rest where it last saw them
function zooFrame(W, near) { if (!W.zoo) return null; const out = [], r2 = (v) => Math.round(v * 100) / 100;
  for (const a of W.zoo.list) if (a.st !== 'air' && near(a.x, a.y)) out.push([a.id, r2(a.x), r2(a.y), Math.round(a.h), ZST.indexOf(a.st), ...zooGoreRow(a, W.cycle)]);   // (Z304)
  return out.length ? out : null; }
function zooHerd(Z, id) {   // the guest: cows past the board's own animals — the uncle's herd on a street (mg_wladza2.js: the zoo's tail, cows only)
  if (Z.herdH == null) { Z.herdH = Z.homes.length; Z.homes.push({ kind: 'pen', a: 'cow', x0: -9, y0: -9, x1: -8, y1: -8, x: -9, y: -9, rad: 0 }); }   // (a home far off the map)
  while (Z.list.length <= id) { const n = Z.list.length; Z.list.push({ id: n, k: 'cow', home: Z.herdH, x: 0, y: 0, h: 0, st: 'graze', t: 0, v: n % 4, hid: true }); } }
function zooApply(W, rows, c) {   // replicate.mjs applyView: the guest builds the same animals from the seed, then puts those in view where the host has them
  if (!ZOOMAP) return; const Z = W.zoo || (W.zoo = zooWorld(W)), seen = new Set();
  for (const r of rows || []) { if (!Z.list[r[0]] && r[0] >= Z.list.length && r[0] < Z.list.length + 16) zooHerd(Z, r[0]);   // (v275r D2012: the uncle's cows)
    const a = Z.list[r[0]]; if (!a) continue; seen.add(a);
    const on = a.seenC != null && c - a.seenC < 6; a.px = on ? a.x : r[1]; a.py = on ? a.y : r[2];   // (just seen: smooth from where it was)
    Object.assign(a, { x: r[1], y: r[2], h: r[3], st: ZST[r[4]] || 'graze', seenC: c }); zooGoreApply(a, r, c); }   // (Z304: a corpse's style, its age)
  const F = duckFlight(c - 1), up = F && F.phase !== 'gather';   // (the frame's step: its count already past it)
  for (const a of Z.list) { a.hid = !seen.has(a); if (a.k === 'duck' && up && a.st !== 'dead') { a.st = 'air'; a.hid = true; } } }
