// @furki rank=350 core
// @furki export=PIGS,pigMud
// furki — Z307 (Michał 19.12: „W gospodarstwach w kałużach błota taplają się świnki i trzymają się błota.”; D269, OWN): pigs in mud wallows,
// read off the board's data by its capability (map_zatoka_w.js `animals.pigs`; animals.js MAPCAP.animals) — no board is named here:
// - the wallows (pigMap, once at the board's build from animals.js zooMap): the farm's by data ([x, y, r, pigs]), and on a share of the
//   farmsteads' yards (wies.js WIESDECO) one where the yard has room for it — off the houses, the haystacks and woodpiles, out of the dogs' reach;
//   each a round puddle of mud, wet whatever the weather (wies.js groundAt: 'bloto' — a car slides in it as in the village's mud, grip.js GRIP);
// - the pigs (pigWorld: appended after every animal of v236, so theirs keep their numbers and choices): each wallows (lies and rolls in the mud),
//   roots with its snout, potters across the puddle, grunts (zooSfx 'oink'); frightened (a car, someone on foot) it bolts — inside the mud;
//   it never leaves its wallow (pigKeep: a car's knock too); killable as every animal (animals_gore.js, a squeal, much blood: a pig is big).
// Draws: h32 (RND.ANIM, RND.ANIMMAP) as animals.js. Always on (its switch PIGS went in D363). Drawn: view_animals_gore.js.
const PIGS = { keep: 0.6 };
Object.assign(ZK, { pig: { r: 0.14, walk: 0.005, run: 0.04, fear: [3, 1.6, 0], decide: [60, 240], snd: 'oink', sndP: 0.0022, wallow: 0.35 } });
ZST.push('wallow', 'root'); ZSAY.pig = 'świnia z kwikiem uskoczyła w błoto';
function pigMap(M, Z, hit) {   // animals.js zooMap: the wallows — the farm's, a share of the farmsteads'
  if (!M.animals || !M.animals.pigs) return; const A = M.animals.pigs; Z.wallows = [];
  if (A.farm && M.farm) { const [x, y, r, n] = A.farm; Z.wallows.push({ x, y, r, n, farm: true }); }
  for (const q of WIESDECO) { if (q.k !== 'yard') continue; const k = Math.round(q.x0 * 10), j = Math.round(q.y0 * 10);
    if (zooR(k, j, 5) >= A.share) continue; const s = wallowSpot(q, A.r, hit, Z, k, j);
    if (s) Z.wallows.push({ x: s[0], y: s[1], r: A.r, n: A.n[0] + Math.floor(zooR(k, j, 6) * (A.n[1] - A.n[0] + 1)) }); } }
function wallowSpot(Y, r, hit, Z, k, j) {   // a spot in the yard for a puddle of radius r: inside it, off buildings and what lies on the yard, out of a chain's reach
  const m = r + 0.25, xs = [Y.x0 + m, (Y.x0 + Y.x1) / 2, Y.x1 - m], ys = [Y.y0 + m, (Y.y0 + Y.y1) / 2, Y.y1 - m], C = [];
  for (const x of xs) for (const y of ys) C.push([x, y, zooR(k, j, 7, Math.round(x * 10), Math.round(y * 10))]);
  C.sort((a, b) => a[2] - b[2]);
  for (const [x, y] of C) { if (x - r < Y.x0 || x + r > Y.x1 || y - r < Y.y0 || y + r > Y.y1 || hit(x, y, r + 0.15)) continue;
    if (WIESDECO.some((q) => q.k !== 'yard' && q.k !== 'drive' && x + r + 0.1 > q.x0 && x - r - 0.1 < q.x1 && y + r + 0.1 > q.y0 && y - r - 0.1 < q.y1)) continue;
    if (Z.kennels.some((K) => Math.hypot(K.x - x, K.y - y) < Z.chain + r + 0.5)) continue;
    return [x, y]; }
  return null; }
function pigWorld(W, Z, H, add) {   // animals.js zooWorld, after the ducks: a wallow's home, its pigs in the mud
  if (!Z.wallows) return; const s = W.seed | 0;
  for (const w of Z.wallows) { const n = H.length; H.push({ kind: 'wallow', a: 'pig', x: w.x, y: w.y, r: w.r, x0: w.x - w.r, x1: w.x + w.r, y0: w.y - w.r, y1: w.y + w.r, rad: w.r });
    for (let i = 0; i < w.n; i++) { const t = (i / w.n + zooR(s, n, 7)) * 2 * Math.PI, d = (0.3 + 0.4 * zooR(s, n, 8, i)) * (w.r - ZK.pig.r);
      add('pig', n, w.x + Math.sin(t) * d, w.y + Math.cos(t) * d, { i, st: zooR(s, n, 9, i) < 0.5 ? 'wallow' : 'root', t: 20 + Math.floor(zooR(s, n, 10, i) * 200) }); } } }
function pigKeep(a, H) {   // never out of the mud: back to the puddle's edge (a pig's middle at most PIGS.keep of its body past it)
  const dx = a.x - H.x, dy = a.y - H.y, d = Math.hypot(dx, dy), R = H.r - ZK.pig.r * PIGS.keep; if (d <= R) return false;
  a.x = H.x + dx / d * R; a.y = H.y + dy / d * R; return true; }
function pigMove(a, v, H) {   // on along its heading; at the mud's edge it turns back in
  const h = a.h * D2R; a.x += Math.sin(h) * v; a.y += Math.cos(h) * v;
  if (pigKeep(a, H)) a.h = wrap(Math.atan2(H.x - a.x, H.y - a.y) / D2R + ((a.id % 2) ? 35 : -35)); }
function stepPig(W, a, H) {   // a pig: wallowing, rooting, pottering over the puddle; it bolts from a fright — inside the mud
  const K = ZK.pig, q = zooFear(a, H, K); pigKeep(a, H);
  if (q) zooFlee(W, a, H, K, q);
  if (a.st === 'flee') { if (q) zooTurn(a, zooAway(a, q), 14); pigMove(a, K.run, H); if (--a.t <= 0) { a.st = 'root'; a.t = 60; } return; }
  if (--a.t <= 0) { const u = zrr(W, a, 3), [d0, d1] = K.decide; a.t = d0 + Math.floor(zrr(W, a, 4) * (d1 - d0));
    if (u < K.wallow) a.st = 'wallow'; else if (u < 0.75) a.st = 'root';
    else { a.st = 'walk'; const t = zrr(W, a, 5) * 2 * Math.PI, d = zrr(W, a, 6) * (H.r - K.r); a.tx = H.x + Math.sin(t) * d; a.ty = H.y + Math.cos(t) * d; } }
  if (a.st === 'walk' && a.tx != null) { zooTurn(a, Math.atan2(a.tx - a.x, a.ty - a.y) / D2R, 6); pigMove(a, K.walk, H);
    if (Math.hypot(a.tx - a.x, a.ty - a.y) < 0.12) { a.st = 'root'; a.t = 80; } }
  else if (a.st === 'root' && zrr(W, a, 8) < 0.04) { zooTurn(a, a.h + (zrr(W, a, 9) - 0.5) * 80, 40); pigMove(a, 0.01, H); }
  if (zrr(W, a, 10) < K.sndP * (a.st === 'wallow' ? 1.6 : 1)) zooSfx(W, a, 'oink'); }
ZOOSTEP.pig = stepPig;
function pigMud(x, y) {   // wies.js groundAt: a wallow's mud under (x, y) — wet in any weather
  const Z = typeof ZOOMAP !== 'undefined' && ZOOMAP; if (!Z || !Z.wallows) return null;
  for (const w of Z.wallows) if (Math.abs(x - w.x) < w.r && Math.abs(y - w.y) < w.r && Math.hypot(x - w.x, y - w.y) < w.r) return { k: 'bloto', d: 1 };
  return null; }
