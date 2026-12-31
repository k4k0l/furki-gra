// @furki rank=1992 view
// furki — Z483 KINO: the film itself (the player and the renderer: view_kino.js). Michał's story, 29.12 01:52–01:54: „animacja pokazuje draba
// podchodzacego do stojacego na swiatlach w mieście samochodu, wybija okno w lawinie pikseli, wyciaga przez nie kierowce? sam wsiada i odjezdza
// z piskiem opon ledwo panujac nad samochodem” — „i wtedy wjezdza napis FURKI -> chytsz! troche jak napisy na poczatku filmu i wjazd tytulu!”.
// One world (a street of the estate at night: the road, kerbs, a zebra, sodium lamps, panel blocks with lit windows, a liquor shop, a traffic
// light, a bin), one car (a boxy cherry saloon of the 80s, ours), two people (DRAB in a hooded tracksuit, PAN ZDZISIEK in a grey-blue shirt) whose
// poses were traced from reference sheets drawn for this film (rotoscoping: the joints' angles read off side views of each key pose; the sheets
// stay outside the game); every shot is the same world through its own camera — the continuity of a real film. Frames at 30 a second.
const kc = (h) => [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];   // an albedo
const ke = (h, k = 1) => kc(h).map((v) => v * 255 * k);   // an own light (emissive), 0..255
const KM = { asf: kc('34302c'), asfW: kc('26292c'), pav: kc('6a645c'), kerb: kc('8a847a'), grass: kc('1e2216'), conc: kc('70685e'), concD: kc('4a443e'),
  car: kc('b02a1c'), carD: kc('701810'), trim: kc('1c1c1c'), chrome: kc('a0a0a0'), tyre: kc('161616'), hub: kc('9a9a96'), glass: kc('1a3c48'),
  dres: kc('3a5288'), dresD: kc('1e2a52'), stripe: kc('eceae0'), sneak: kc('e0e0da'), skinT: kc('b0806a'), skinD: kc('d29a74'), shirt: kc('7f8e9c'),
  trous: kc('5c3e28'), shoe: kc('1c1816'), hair: kc('2c241e'), mous: kc('2a1c14'), seat: kc('2a2220'), dash: kc('1e1c1a'), pole: kc('5a5a5c'),
  sig: kc('1a1c1a'), bin: kc('3a4436'), white: kc('e8e4d8'), gold: kc('ffc040') };
const KLAMP = [255 * 4.2, 150 * 4.2, 62 * 4.2];   // a sodium lamp at 1 m (× the reach's falloff)
const KCAR0 = [2.0, 0, 20.0];   // the car at the stop line, facing +z (north); its driver's side (left, −x) to the road's middle
const KSEAT = [-0.38, 0.5, -0.02];   // the driver's pelvis in the car
const KTL = [4.5, 0, 24.6];   // the traffic light's pole (the right pavement, facing the waiting car)
const KBIN0 = [3.72, 0, 34.0];
const KLAMPS = [...[0, 18, 36, 54, 72, 90, 108].map((z) => [-4.6, z, 1]), ...[9, 45, 63, 81, 99].map((z) => [4.6, z, -1])];   // [x, z, the arm's side]
const kLampHead = (L) => [L[0] + L[2] * 1.25, 6.05, L[1]];
// ---- the world (built once)
let KWORLD = null;
function kWorld() {
  if (KWORLD) return KWORLD; const g = kMesh(), d = kMesh(), s = kMesh(), cone = kMesh();   // g: the ground (drawn first), d: its marks, s: the solids
  const tile = (x0, x1, z0, z1, y, col, step) => { for (let x = x0; x < x1 - 1e-6; x += step) for (let z = z0; z < z1 - 1e-6; z += step) {
    const X = Math.min(x1, x + step), Z = Math.min(z1, z + step); kFace(g, [[x, y, z], [X, y, z], [X, y, Z], [x, y, Z]], col, { out: [0, 1, 0] }); } };
  tile(-4, 4, -30, 10, 0, KM.asf, 3); tile(-4, 4, 10, 40, 0, KM.asf, 1.5); tile(-4, 4, 40, 170, 0, KM.asf, 5);
  tile(-30, -4, 28, 36, 0, KM.asf, 4); tile(4, 30, 28, 36, 0, KM.asf, 4);
  for (const sx of [-1, 1]) { for (const [z0, z1] of [[-30, 28], [36, 170]]) { const a = sx < 0 ? -8 : 4.2, b = sx < 0 ? -4.2 : 8;
      tile(a, b, z0, z1, 0.14, KM.pav, z0 > 30 ? 5 : 2); kBox(s, sx < 0 ? -4.2 : 4, sx < 0 ? -4 : 4.2, 0, 0.14, z0, z1, KM.kerb, { skip: '-y' });
      tile(sx < 0 ? -40 : 8, sx < 0 ? -8 : 40, z0, z1, 0.1, KM.grass, 8); } }
  for (let z = -30; z < 170; z += 3) if (z < 24 || z > 36) kFace(d, [[-0.06, 0.006, z], [0.06, 0.006, z], [0.06, 0.006, z + 1.5], [-0.06, 0.006, z + 1.5]], null, { e: ke('b8b0a0', 0.45), out: [0, 1, 0] });
  kFace(d, [[0, 0.006, 24.0], [4, 0.006, 24.0], [4, 0.006, 24.35], [0, 0.006, 24.35]], null, { e: ke('c8c0b0', 0.5), out: [0, 1, 0] });   // the stop line
  for (let x = -3.75; x < 4; x += 1) kFace(d, [[x, 0.006, 24.6], [x + 0.5, 0.006, 24.6], [x + 0.5, 0.006, 27.4], [x, 0.006, 27.4]], null, { e: ke('c8c0b0', 0.42), out: [0, 1, 0] });   // the zebra
  const puddle = (cx, cz, rx, rz) => { const P = []; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; P.push([cx + Math.cos(a) * rx * (0.8 + 0.3 * kH(k, cx * 7)), 0.008, cz + Math.sin(a) * rz]); }
    kFace(d, P, [0.04, 0.05, 0.07], { e: ke('2a2228', 0.6), out: [0, 1, 0] }); };
  puddle(0.2, 19.4, 1.1, 0.8); puddle(-4.0, 20.2, 0.6, 0.42); puddle(-1.6, 27, 0.9, 0.5); puddle(2.6, 31, 1.3, 0.7); puddle(-2.5, 44, 1.2, 0.8);
  // the blocks: [x0, x1, z0, z1, height, the facade's side (+1: faces +x … ), the window step]
  const blocks = [[-24, -12, -10, 60, 30, 1], [14, 26, -20, 2, 33, -1], [12, 24, 40, 110, 30, -1], [-26, -12, 70, 130, 27, 1], [-40, 40, 150, 160, 25, 0]];
  blocks.forEach(([x0, x1, z0, z1, h, side], bi) => { kBox(s, x0, x1, 0, h, z0, z1, bi % 2 ? KM.conc : KM.concD, { skip: '-y' });
    const fl = Math.floor(h / 2.8), alongZ = side !== 0, len = alongZ ? z1 - z0 : x1 - x0, n = Math.floor(len / 3.4), x = side > 0 ? x1 + 0.02 : x0 - 0.02;
    for (let r = 0; r < fl; r++) for (let c = 0; c < n; c++) { const k = bi * 1000 + r * 50 + c, u = kH(k, 11), y0 = 1.2 + r * 2.8, a = (alongZ ? z0 : x0) + 0.9 + c * 3.4;
      const lit = u < 0.24, tv = u > 0.985, e = tv ? ke('4a6ab0', 0.8) : lit ? ke(['ffb855', 'de8428', 'ffd283', 'f09e3a'][(k * 7) % 4], 0.55 + 0.4 * kH(k, 3)) : null;
      const col = lit || tv ? null : kc('16181e'), o = { e, out: alongZ ? [side, 0, 0] : [0, 0, -1], tag: tv ? 'tv' : null };
      if (alongZ) kFace(s, [[x, y0, a], [x, y0 + 1.5, a], [x, y0 + 1.5, a + 1.6], [x, y0, a + 1.6]], col, o);
      else kFace(s, [[a, y0, z0 - 0.02], [a, y0 + 1.5, z0 - 0.02], [a + 1.6, y0 + 1.5, z0 - 0.02], [a + 1.6, y0, z0 - 0.02]], col, o); }
    if (alongZ) for (let r = 1; r < fl; r++) kBox(s, side > 0 ? x1 : x0 - 0.12, side > 0 ? x1 + 0.12 : x0, r * 2.8 + 0.85, r * 2.8 + 0.95, z0, z1, KM.concD); });   // the panel seams
  // the liquor shop (a pawilon): a lit window, a light box sign, the pixel font's letters on it
  kBox(s, 6.8, 12.5, 0.1, 3.6, 4, 16, KM.conc, { skip: '-y', bias: -3 }); kBox(s, 6.7, 6.8, 0.6, 2.4, 5, 14, null, { e: ke('de8428', 0.72), bias: -2 });   // (biased back: a long wall sorts by its middle and would hide what hangs on its far end)
  for (let z = 5.6; z < 14; z += 1.1) kBox(s, 6.66, 6.7, 0.6, 2.4, z, z + 0.12, KM.trim);
  kBox(s, 6.55, 6.8, 2.48, 3.58, 4.6, 15.4, null, { e: ke('34190a', 0.9), skip: '-x' });
  for (let k = 0; k < 16; k++) { const za = 4.6 + k * 0.675, zb = za + 0.675;   // its face in 16 pieces: each sorts near its own letters, never over the far ones
    kFace(s, [[6.55, 2.48, za], [6.55, 3.58, za], [6.55, 3.58, zb], [6.55, 2.48, zb]], null, { e: ke('34190a', 0.9), out: [-1, 0, 0], bias: 0.3 }); }
  { const T = 'MONOPOLOWY', px = 0.14, y0 = 3.52, z0 = 10.45 + (T.length * 6 - 1) * px / 2;   // the letters: each row's run of lit pixels as one quad (no seams to drop at a distance), centred on the box
    [...T].forEach((ch, k) => { const G = ch === 'P' ? { rows: [30, 17, 17, 17, 30, 16, 16] } : typeof PIXF === 'object' && PIXF ? PIXF.glyph(ch) : null; if (!G) return; const zl = z0 - k * 6 * px;   // (the sign's P: a four-row bowl, never an F at a distance)
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) { if (!((G.rows[r] >> (4 - c)) & 1) || (c > 0 && (G.rows[r] >> (5 - c)) & 1)) continue;
        let e = c; while (e < 4 && (G.rows[r] >> (3 - e)) & 1) e++;
        const g = px * 0.14, za = zl - c * px + g, zb = zl - (e + 1) * px - g, y = y0 - r * px;   // (each bar a little fatter: one-pixel strokes survive the raster)
        kFace(s, [[6.53, y - px - g, za], [6.53, y + g, za], [6.53, y + g, zb], [6.53, y - px - g, zb]], null, { e: ke('ffb855', 1.0), out: [-1, 0, 0], bias: 0.9 }); } }); }
  // the lamps
  for (const L of KLAMPS) { const [x, z, sd] = L, H = kLampHead(L); kCyl(s, 'y', [x, 3.1, z], 0.07, 3.1, 6, KM.pole);
    kBox(s, Math.min(x, H[0]), Math.max(x, H[0]), 6.12, 6.2, z - 0.05, z + 0.05, KM.pole);
    kBox(s, H[0] - 0.32, H[0] + 0.32, 6.0, 6.14, z - 0.14, z + 0.14, KM.pole, { skip: '-y' });
    kFace(s, [[H[0] - 0.28, 5.995, z - 0.11], [H[0] + 0.28, 5.995, z - 0.11], [H[0] + 0.28, 5.995, z + 0.11], [H[0] - 0.28, 5.995, z + 0.11]], null, { e: ke('fff2cc', 1), out: [0, -1, 0] });
    const n = 10, R = 2.6, top = [H[0], 5.95, z];   // the light's cone in the rain (additive, both sides: a volume)
    for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI, b = (k + 1) / n * 2 * Math.PI;
      kFace(cone, [top, [H[0] + Math.cos(a) * R, 0.2, z + Math.sin(a) * R], [H[0] + Math.cos(b) * R, 0.2, z + Math.sin(b) * R]], null, { e: [11, 6, 2.5], add: true, two: true }); } }
  // the traffic light's pole, its box and back plate (the lamps: kSignal, per frame)
  kCyl(s, 'y', [KTL[0], 1.08, KTL[2]], 0.065, 1.08, 6, KM.pole);
  kBox(s, KTL[0] - 0.17, KTL[0] + 0.17, 2.15, 3.35, KTL[2] - 0.1, KTL[2] + 0.1, KM.sig);
  kBox(s, KTL[0] - 0.3, KTL[0] + 0.3, 2.05, 3.45, KTL[2] + 0.1, KTL[2] + 0.13, kc('0e0e0e'));
  for (const [y0, y1, x0, x1] of [[3.4, 3.45, -0.3, 0.3], [2.05, 2.1, -0.3, 0.3], [2.05, 3.45, -0.3, -0.25], [2.05, 3.45, 0.25, 0.3]]) kBox(s, KTL[0] + x0, KTL[0] + x1, y0, y1, KTL[2] + 0.095, KTL[2] + 0.1, KM.white);
  for (const y of [3.0, 2.68, 2.36]) { const P = (x, yy, z) => [KTL[0] + x, yy, KTL[2] + z];
    kFace(s, [P(-0.14, y + 0.13, -0.1), P(0.14, y + 0.13, -0.1), P(0.14, y + 0.13, -0.27), P(-0.14, y + 0.13, -0.27)], KM.sig, { two: true });
    for (const sx of [-0.14, 0.14]) kFace(s, [P(sx, y + 0.13, -0.1), P(sx, y - 0.02, -0.1), P(sx, y + 0.13, -0.27)], KM.sig, { two: true }); }
  KWORLD = { g, d, s, cone }; return KWORLD; }
function kSignal(state) {   // the three lamps: 'r' red, 'ra' red + amber (the Polish way before green), 'g' green
  const m = kMesh(), on = { r: state === 'r' || state === 'ra', a: state === 'ra', g: state === 'g' };
  [[3.0, 'r', 'ff3a1a', '3a0806'], [2.68, 'a', 'ffb030', '3a2006'], [2.36, 'g', '46e070', '062a10']].forEach(([y, k, hot, off]) => { const P = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI; P.push([KTL[0] + Math.cos(a) * 0.105, y + Math.sin(a) * 0.105, KTL[2] - 0.102]); }
    kFace(m, P, on[k] ? null : kc(off), { e: on[k] ? ke(hot, 1.25) : ke(off, 0.4), out: [0, 0, -1] }); });
  return m; }
function kSignalAt(f) { return f < 1225 ? 'r' : f < 1252 ? 'ra' : 'g'; }   // red → red + amber → green, in shot K
function kSignalLight(st) { const c = st === 'g' ? [40, 255, 110] : st === 'ra' ? [255, 110, 20] : [255, 30, 14]; return { p: [KTL[0], 2.7, KTL[2] - 0.5], c: c.map((v) => v * 1.5), r: 9 }; }
// ---- the car: a boxy cherry saloon (ours); door: the driver's door's opening in degrees; broken: its window gone; spin: the wheels' turn (rad)
const KCARM = {};
function kCarMesh(broken) {
  const key = broken ? 'b' : 'w'; if (KCARM[key]) return KCARM[key]; const m = kMesh(), door = kMesh(), inner = kMesh();
  const LOW = [[-2.15, 0.3], [-2.2, 0.62], [-2.12, 0.84], [-1.22, 0.88], [1.05, 0.86], [2.08, 0.76], [2.2, 0.6], [2.18, 0.3]];
  const hw = 0.83, CB = [[-1.22, 0.88], [-0.72, 1.37], [0.42, 1.39], [1.05, 0.86]], chw = (y) => 0.8 - (y - 0.87) / 0.52 * 0.13;
  kLoft(m, LOW, () => hw, KM.car, { noSide: true, cols: [KM.carD, KM.car, KM.car, null, KM.car, KM.car, KM.trim, null] });
  kLoft(m, CB, chw, KM.car, { noSide: true, cols: [{ g: 1 }, KM.car, { g: 1 }, null] });
  for (const f of m.f) if (f.c && f.c.g) { f.c = KM.glass; f.a = 0.62; f.e = ke('3c4a50', 0.18); f.two = true; }   // the rear window and the windscreen: glass
  const side = (sx) => {   // a side's panels: the lower body cut at the door's edges (−0.13, 1.0), the glass, the pillars
    const clip = (P, za, zb) => { let Q = P; for (const [z, keep] of [[za, 1], [zb, -1]]) { const R = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length];
      const ia = (a[0] - z) * keep >= 0, ib = (b[0] - z) * keep >= 0; if (ia) R.push(a); if (ia !== ib) { const t = (z - a[0]) / (b[0] - a[0]); R.push([z, a[1] + (b[1] - a[1]) * t]); } } Q = R; }
      return Q; };
    const X = sx * hw, to3 = (P, x) => P.map(([z, y]) => [x, y, z]), out = [sx, 0, 0];
    kFace(m, to3(clip(LOW, -9, -0.13), X), KM.car, { out }); kFace(m, to3(clip(LOW, 1.0, 9), X), KM.car, { out });
    const tgt = sx < 0 ? door : m; kFace(tgt, to3(clip(LOW, -0.13, 1.0), X), KM.car, { out });
    const yr = (z) => 1.37 + (z + 0.72) / 1.14 * 0.02, cx = (y) => sx * chw(y);
    const rearG = [[-1.22, 0.88], [-0.72, 1.37], [-0.18, yr(-0.18)], [-0.18, 0.875]], frontG = [[-0.08, 0.874], [-0.08, yr(-0.08)], [0.42, 1.39], [1.05, 0.86]];
    kFace(m, rearG.map(([z, y]) => [cx(y), y, z]), KM.glass, { out, a: 0.62, e: ke('3c4a50', 0.18), two: true });
    if (!(sx < 0 && broken)) kFace(tgt, frontG.map(([z, y]) => [cx(y), y, z]), KM.glass, { out, a: 0.66, e: ke('5a7480', 0.2), tag: 'win', two: true });   // (a pane you see: the door is shut)
    else { const T = [[-0.08, 0.874], [0.06, 0.95], [0.2, 0.9], [0.32, 0.99], [0.5, 0.91], [0.66, 0.97], [0.86, 0.9], [1.05, 0.86]];   // the teeth left in the frame
      kFace(tgt, T.map(([z, y]) => [cx(y) + sx * 0.002, y, z]), KM.glass, { out, a: 0.8, e: ke('a8d0d0', 0.25) }); }
    if (!(sx < 0 && broken)) for (const [z0, w] of [[0.22, 0.09], [0.5, 0.05]]) kFace(tgt, [[z0, 0.9], [z0 + w, 0.9], [z0 + w - 0.12, 1.3], [z0 - 0.12, 1.3]].map(([z, y]) => [cx(y) + sx * 0.003, y, z]), null, { out, e: ke('ffe2b0', 0.22), add: true, bias: 0.015 });   // two streaks of reflected light: the glass is there, the door shut
    if (!(sx < 0 && broken)) kFace(tgt, [[-0.08, yr(-0.08)], [0.42, 1.39], [0.42, 1.35], [-0.08, yr(-0.08) - 0.04]].map(([z, y]) => [cx(y) + sx * 0.004, y, z]), KM.trim, { out, bias: 0.01 });   // the door's window frame along the roof
    kFace(m, [[-0.18, 0.875], [-0.18, yr(-0.18)], [-0.08, yr(-0.08)], [-0.08, 0.874]].map(([z, y]) => [cx(y) + sx * 0.004, y, z]), KM.trim, { out, bias: 0.01 });
    kFace(m, [[-1.22, 0.88], [-0.72, 1.37], [-0.62, 1.37], [-1.08, 0.88]].map(([z, y]) => [cx(y) + sx * 0.004, y, z]), KM.car, { out, bias: 0.01 });
    kFace(tgt, [[0.42, 1.39], [1.05, 0.86], [0.97, 0.865], [0.37, 1.37]].map(([z, y]) => [cx(y) + sx * 0.004, y, z]), KM.car, { out, bias: 0.01 });
    const sk = (P, col, tg = m, b = 0.02) => kFace(tg, P.map(([z, y]) => [X + sx * 0.006, y, z]), col, { out, bias: b });
    sk([[-2.12, 0.52], [2.18, 0.52], [2.18, 0.56], [-2.12, 0.56]], KM.trim);   // the rubbing strip
    for (const z of [-1.05, 1.0]) sk([[z, 0.34], [z + 0.018, 0.34], [z + 0.018, 0.86], [z, 0.86]], KM.carD);
    sk([[-0.13, 0.34], [-0.112, 0.34], [-0.112, 0.86], [-0.13, 0.86]], KM.carD, tgt);
    sk([[0.05, 0.74], [0.2, 0.74], [0.2, 0.77], [0.05, 0.77]], KM.chrome, tgt, 0.03); sk([[-0.98, 0.74], [-0.84, 0.74], [-0.84, 0.77], [-0.98, 0.77]], KM.chrome, m, 0.03);
    for (const wz of [-1.32, 1.32]) { const P = []; for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8; P.push([wz + Math.cos(a) * 0.42, 0.3 + Math.sin(a) * 0.42]); }
      sk(P, kc('0c0c0c'), m, 0.03); }
    kBox(sx < 0 ? door : m, sx < 0 ? -0.97 : 0.83, sx < 0 ? -0.83 : 0.97, 0.86, 0.97, 0.93, 1.08, KM.car); };   // the mirror
  side(-1); side(1);
  kFace(door, [[-0.79, 0.36, -0.12], [-0.79, 0.36, 0.99], [-0.79, 0.86, 0.99], [-0.79, 0.86, -0.12]], kc('3a2e2a'), { out: [1, 0, 0] });   // the door's inside
  // the nose and the tail
  for (const sx of [-1, 1]) { kBox(m, sx * 0.45, sx * 0.78, 0.6, 0.71, 2.19, 2.215, null, { e: ke('fff2cc', 0.95) });
    kBox(m, sx * 0.79, sx * 0.84, 0.6, 0.68, 2.17, 2.2, null, { e: ke('ffb855', 0.5) });
    kBox(m, sx * 0.5, sx * 0.8, 0.58, 0.74, -2.225, -2.2, null, { e: ke('ff3a1a', 0.85), tag: 'tail' }); kBox(m, sx * 0.36, sx * 0.49, 0.58, 0.74, -2.225, -2.2, null, { e: ke('ffb855', 0.35) }); }
  kBox(m, -0.42, 0.42, 0.58, 0.72, 2.18, 2.205, KM.trim); for (const y of [0.61, 0.645, 0.68]) kBox(m, -0.4, 0.4, y, y + 0.012, 2.2, 2.215, KM.chrome);
  kBox(m, -0.87, 0.87, 0.28, 0.45, 2.14, 2.28, kc('2a2a2a')); kBox(m, -0.87, 0.87, 0.28, 0.45, -2.28, -2.14, kc('2a2a2a'));
  kBox(m, -0.26, 0.26, 0.47, 0.57, -2.24, -2.21, KM.white); for (let k = 0; k < 7; k++) kBox(m, -0.22 + k * 0.064, -0.19 + k * 0.064, 0.49, 0.55, -2.25, -2.24, kc('101010'));
  kCyl(m, 'z', [0.5, 0.27, -2.3], 0.035, 0.06, 6, kc('3a3a3a'));
  kFace(m, [[-0.9, 0.012, -2.35], [0.9, 0.012, -2.35], [0.9, 0.012, 2.35], [-0.9, 0.012, 2.35]], [0, 0, 0], { out: [0, 1, 0], a: 0.7, bias: -900 });   // the shadow under it
  // inside: the seats, the dash with its amber dials, the wheel, the gear stick, the fuzzy dice's string (the dice: per frame)
  for (const sx of [-0.38, 0.38]) { kBox(inner, sx - 0.22, sx + 0.22, 0.36, 0.55, -0.45, 0.1, KM.seat); kTaper(inner, 0.5, 1.12, 0.46, 0.14, 0.42, 0.12, KM.seat, { x: sx, z: -0.42 }); }
  kBox(inner, -0.78, 0.78, 0.68, 0.9, 0.62, 0.98, KM.dash); kFace(inner, [[-0.7, 1.35, -1.0], [0.7, 1.35, -1.0], [0.7, 1.35, 0.5], [-0.7, 1.35, 0.5]], kc('4a443c'), { out: [0, -1, 0] });
  kFace(inner, [[-0.8, 0.34, -1.1], [0.8, 0.34, -1.1], [0.8, 0.34, 1.0], [-0.8, 0.34, 1.0]], kc('1a1614'), { out: [0, 1, 0] });
  for (const dx of [-0.48, -0.28]) { const P = []; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; P.push([dx + Math.cos(a) * 0.06, 0.86 + Math.sin(a) * 0.05, 0.615]); } kFace(inner, P, null, { e: ke('f09e3a', 0.6), out: [0, 0, -1] }); } kBox(inner, -0.6, -0.2, 0.84, 0.86, 0.6, 0.63, null, { e: ke('de8428', 0.55) });
  kCyl(inner, 'z', [-0.38, 0.92, 0.48], 0.19, 0.018, 10, kc('121212'), { two: true });
    const res = { m, door, inner }; KCARM[key] = res; return res; }
let KWHEEL = null;
function kWheelMesh() { if (KWHEEL) return KWHEEL; const w = kMesh(); kCyl(w, 'x', [0, 0, 0], 0.31, 0.1, 10, KM.tyre);
  for (const sx of [-1, 1]) { const P = []; for (let k = 0; k < 8; k++) { const a = k / 8 * 2 * Math.PI; P.push([sx * 0.104, Math.cos(a) * 0.19, Math.sin(a) * 0.19]); }
    kFace(w, P, KM.hub, { out: [sx, 0, 0] }); for (let k = 0; k < 4; k++) { const a = k / 4 * 2 * Math.PI, c = [Math.cos(a) * 0.11, Math.sin(a) * 0.11];
      kFace(w, [[sx * 0.106, c[0] - 0.03, c[1] - 0.03], [sx * 0.106, c[0] + 0.03, c[1] - 0.03], [sx * 0.106, c[0] + 0.03, c[1] + 0.03], [sx * 0.106, c[0] - 0.03, c[1] + 0.03]], kc('3a3a3a'), { out: [sx, 0, 0], bias: 0.005 }); } }
  KWHEEL = w; return w; }
function kCar(S, M, o = {}) {   // the car into the scene at matrix M: o.door (deg), o.broken, o.spin (rad), o.dice (swing, rad), o.lights
  const C = kCarMesh(!!o.broken); kObj(S, C.m, M); kObj(S, C.inner, M);
  kObj(S, C.door, mAll(M, mT(-0.83, 0, 1.0), mRy(-(o.door || 0) * KD), mT(0.83, 0, -1.0)));
  for (const [x, z] of [[-0.74, 1.32], [0.74, 1.32], [-0.74, -1.32], [0.74, -1.32]]) kObj(S, kWheelMesh(), mAll(M, mT(x, 0.31, z), mRx((o.spin || 0) * (z < 0 ? 1 : 0.15))));
  const dice = kMesh(); kBox(dice, -0.035, 0.035, -0.07, 0, -0.035, 0.035, KM.white); kBox(dice, 0.02, 0.09, -0.1, -0.03, -0.035, 0.035, KM.white);
  kObj(S, dice, mAll(M, mT(0, 1.25, 0.72), mRx(o.dice || 0), mT(0, -0.12, 0))); }
const kCarAt = (x, z, yaw = 0, roll = 0, pitch = 0) => mAll(mT(x, 0, z), mRy(yaw), mRz(roll), mRx(pitch));
// ---- the people: a rig of tapered boxes on bones (the person faces +z; R at +x)
function kManRig(L) {   // L: the look — s (scale), skin, top, topD, legs, shoe, stripe, hood, belly, specs, mous, hair, sleeve (short)
  const s = L.s || 1, b = [], T = (y0, y1, w0, d0, w1, d1, col, o = {}) => kTaper(kMesh(), y0 * s, y1 * s, w0 * s, d0 * s, w1 * s, d1 * s, col, { ...o, x: (o.x || 0) * s, z: (o.z || 0) * s });
  const R = (y0, y1, w0, d0, w1, d1, col, o = {}) => kTaperN(kMesh(), y0 * s, y1 * s, w0 / 2 / 0.924 * s, w1 / 2 / 0.924 * s, 8, col, { ...o, sz: (d0 / w0 + d1 / w1) / 2, x: (o.x || 0) * s, z: (o.z || 0) * s });   // the same section with its corners cut (8 sides): less of a box
  const pel = R(-0.12, 0.1, 0.34, 0.21, 0.37, 0.23, L.legs);
  const ch = kMerge(R(0, 0.54, 0.36, 0.22, 0.5, 0.27, L.top), ...(L.belly ? [R(0.02, 0.34, 0.32, 0.14, 0.34, 0.12, L.top, { z: 0.1 })] : []),
    ...(L.stripe ? [T(0.02, 0.5, 0.012, 0.012, 0.012, 0.012, L.stripe, { z: 0.125 })] : []), ...(L.chain ? [T(0.47, 0.5, 0.2, 0.2, 0.2, 0.2, KM.gold, { z: 0.02 })] : []));
  const head = kMesh(); { const H = kMerge(R(0, 0.08, 0.12, 0.12, 0.12, 0.12, L.skin), R(0.07, 0.19, 0.15, 0.19, 0.2, 0.23, L.skin, { z: 0.012 }), R(0.19, 0.34, 0.2, 0.23, 0.17, 0.2, L.skin, { z: 0.005 }),
      T(0.16, 0.23, 0.035, 0.05, 0.035, 0.04, L.skin, { z: 0.135 }), T(0.18, 0.25, 0.03, 0.07, 0.03, 0.07, L.skin, { x: 0.105 }), T(0.18, 0.25, 0.03, 0.07, 0.03, 0.07, L.skin, { x: -0.105 }));
    head.v = H.v; head.f = H.f;
    const fz = 0.122 * s, q = (x0, x1, y0, y1, col, o = {}) => kFace(head, [[x0 * s, y0 * s, fz + (o.dz || 0.002) * s], [x1 * s, y0 * s, fz + (o.dz || 0.002) * s], [x1 * s, y1 * s, fz + (o.dz || 0.002) * s], [x0 * s, y1 * s, fz + (o.dz || 0.002) * s]], col, { out: [0, 0, 1], ...o });
    for (const sx of [-1, 1]) { const cx = sx * 0.052, cy = 0.214, at = (dx, dy, dz = 0.002) => [(cx + dx) * s, (cy + dy) * s, fz + dz * s];
      kFace(head, [at(-0.027, 0), at(-0.012, 0.01), at(0.012, 0.011), at(0.027, 0.002), at(0.012, -0.008), at(-0.012, -0.009)], kc('d8d0c0'), { out: [0, 0, 1], e: ke('d8d0c0', 0.1) });
      kFace(head, [at(-0.008, -0.008, 0.003), at(0.008, -0.008, 0.003), at(0.008, 0.009, 0.003), at(-0.008, 0.009, 0.003)], kc('2a1a10'), { out: [0, 0, 1] });
      kFace(head, [at(0.002, 0.003, 0.004), at(0.006, 0.003, 0.004), at(0.006, 0.007, 0.004), at(0.002, 0.007, 0.004)], null, { out: [0, 0, 1], e: ke('fff2cc', 1) });
      kFace(head, [at(-sx * 0.034, 0.01, 0.008), at(sx * 0.03, 0.024, 0.008), at(sx * 0.03, 0.038, 0.008), at(-sx * 0.034, 0.023, 0.008)], L.brow || kc('3a2a20'), { out: [0, 0, 1] }); }
    q(-0.035, 0.035, 0.12, 0.13, kc('3a1a14'));
    if (L.mous) q(-0.05, 0.05, 0.135, 0.16, L.mous, { dz: 0.01 });
    if (L.specs) for (const sx of [-1, 1]) { q(sx * 0.022, sx * 0.085, 0.198, 0.232, KM.glass, { dz: 0.012, a: 0.5, e: ke('a8d0d0', 0.35) }); q(sx * 0.02, sx * 0.09, 0.229, 0.236, kc('2a2a2a'), { dz: 0.013 }); }
    if (L.hair) { const Hm = T(0.3, 0.345, 0.2, 0.2, 0.15, 0.15, L.hair, { z: -0.01 }); for (const f of Hm.f) head.f.push({ ...f, i: f.i.map((k) => k + head.v.length) }); head.v.push(...Hm.v); }
    if (L.hood) { const hd = kMesh(), hs = 0.155 * s, y0 = 0.02 * s, y1 = 0.42 * s, zb = -0.16 * s, zf = 0.165 * s, C = [0, 0.22 * s, 0];
      kFace(hd, [[-hs, y1, zb], [hs, y1, zb], [hs, y1, zf], [-hs, y1, zf]], L.top, { out: [0, 1, 0] }); kFace(hd, [[-hs, y0, zb], [hs, y0, zb], [hs, y1, zb], [-hs, y1, zb]], L.top, { out: [0, 0, -1] });
      for (const sx of [-1, 1]) kFace(hd, [[sx * hs, y0, zb], [sx * hs, y1, zb], [sx * hs, y1, zf], [sx * hs, y0 + 0.08 * s, zf * 0.6]], L.top, { out: [sx, 0, 0] });
      kFace(hd, [[-hs, 0.34 * s, zf], [hs, 0.34 * s, zf], [hs, y1, zf], [-hs, y1, zf]], L.topD, { out: [0, 0, 1], bias: 0.01 });
      for (const sx of [-1, 1]) kFace(hd, [[sx * 0.11 * s, 0.1 * s, zf * 0.92], [sx * hs, 0.1 * s, zf * 0.7], [sx * hs, 0.36 * s, zf], [sx * 0.11 * s, 0.36 * s, zf]], L.topD, { out: [0, 0, 1], bias: 0.01 });
      kFace(hd, [[-0.1 * s, 0.25 * s, 0.128 * s], [0.1 * s, 0.25 * s, 0.128 * s], [0.1 * s, 0.34 * s, 0.128 * s], [-0.1 * s, 0.34 * s, 0.128 * s]], [0, 0, 0], { out: [0, 0, 1], a: 0.55, bias: 0.012 });
      for (const f of hd.f) head.f.push({ ...f, i: f.i.map((k) => k + head.v.length) }); head.v.push(...hd.v); kFace(head, [[-hs, y0, zb], [-hs, y1, zb], [hs, y1, zb], [hs, y0, zb]], L.top, { out: [0, 0, -1] }); } }
  const sl = L.sleeve ? L.skin : L.arm || L.top, arm = (sx) => [   // (L.arm: sleeves a shade off the body, so an arm in front of the torso still reads)
    { n: 'uarm' + sx, p: 'chest', o: [sx === 'R' ? 0.24 * s : -0.24 * s, 0.48 * s, 0], m: kMerge(R(0, -0.3, 0.13, 0.13, 0.11, 0.11, L.arm || L.top),
      ...(L.stripe ? [T(-0.02, -0.3, 0.012, 0.03, 0.012, 0.03, L.stripe, { x: sx === 'R' ? 0.062 : -0.062 })] : [])) },
    { n: 'farm' + sx, p: 'uarm' + sx, o: [0, -0.3 * s, 0], m: kMerge(R(0, -0.27, 0.105, 0.105, 0.085, 0.085, sl), ...(L.stripe ? [T(0, -0.25, 0.012, 0.028, 0.012, 0.028, L.stripe, { x: sx === 'R' ? 0.052 : -0.052 })] : [])) },
    { n: 'hand' + sx, p: 'farm' + sx, o: [0, -0.27 * s, 0], m: kMerge(T(0, -0.11, 0.085, 0.06, 0.07, 0.07, L.skin), ...(L.ring && sx === 'R' ? [T(-0.04, -0.06, 0.09, 0.075, 0.09, 0.075, KM.gold)] : [])) }];
  const leg = (sx) => { const x = (sx === 'R' ? 0.1 : -0.1) * s, st = sx === 'R' ? 0.085 : -0.085; return [
    { n: 'thigh' + sx, p: 'pelvis', o: [x, -0.06 * s, 0], m: kMerge(R(0, -0.46, 0.17, 0.18, 0.13, 0.14, L.legs), ...(L.stripe ? [T(-0.02, -0.44, 0.012, 0.03, 0.012, 0.03, L.stripe, { x: st })] : [])) },
    { n: 'shin' + sx, p: 'thigh' + sx, o: [0, -0.46 * s, 0], m: kMerge(R(0, -0.44, 0.13, 0.14, 0.11, 0.11, L.legs), ...(L.stripe ? [T(0, -0.42, 0.012, 0.03, 0.012, 0.03, L.stripe, { x: st * 0.82 })] : [])) },
    { n: 'foot' + sx, p: 'shin' + sx, o: [0, -0.44 * s, 0], m: kBox(kMesh(), -0.06 * s, 0.06 * s, -0.09 * s, 0, -0.06 * s, 0.2 * s, L.shoe, L.sole ? { top: L.shoe } : {}) }]; };
  b.push({ n: 'pelvis', p: null, o: [0, 0, 0], m: pel }, { n: 'chest', p: 'pelvis', o: [0, 0.08 * s, 0], m: ch }, { n: 'head', p: 'chest', o: [0, 0.54 * s, 0], m: head },
    ...arm('R'), ...arm('L'), ...leg('R'), ...leg('L'));
  return { bones: b, hip: 0.99 * s }; }
const KDRAB = kManRig({ s: 1.07, skin: KM.skinT, top: KM.dres, topD: KM.dresD, arm: kc('26386a'), legs: KM.dres, shoe: KM.sneak, stripe: KM.stripe, hood: true, chain: true, ring: true,
  brow: kc('2a1c14') });
const KZDZ = kManRig({ s: 0.95, skin: KM.skinD, top: KM.shirt, legs: KM.trous, shoe: KM.shoe, belly: true, specs: true, mous: KM.mous, hair: KM.hair, sleeve: true });
// poses traced from the reference sheets (side views): [rx, ry, rz] a joint, rx > 0 swings a limb forward (the chest and the head: back)
const P_ = (j, o = {}) => ({ j, ...o });
const KPOSE = {
  walkA: P_({ chest: [-8, 0, 0], head: [6, 0, 0], thighR: [26, 0, 0], shinR: [-6, 0, 0], footR: [-8, 0, 0], thighL: [-20, 0, 0], shinL: [-16, 0, 0], footL: [22, 0, 0],
    uarmR: [-16, 0, 6], farmR: [22, 0, 0], uarmL: [18, 0, -6], farmL: [24, 0, 0] }),   // (sheet a: contact)
  walkB: P_({ chest: [-8, 0, 0], head: [6, 0, 0], thighR: [0, 0, 0], shinR: [-3, 0, 0], thighL: [14, 0, 0], shinL: [-62, 0, 0], footL: [10, 0, 0],
    uarmR: [0, 0, 6], farmR: [16, 0, 0], uarmL: [0, 0, -6], farmL: [16, 0, 0] }, { dy: 0.03 }),   // (sheet b: passing — the body at its highest)
  windup: P_({ chest: [-6, -22, 0], head: [8, 18, 0], thighR: [-28, 0, 0], shinR: [-8, 0, 0], footR: [20, 0, 0], thighL: [30, 0, 0], shinL: [-22, 0, 0],
    uarmR: [-62, 0, 38], farmR: [132, 0, 0], handR: [10, 0, 0], uarmL: [26, 0, -10], farmL: [96, 0, 0] }, { dy: -0.05 }),   // (c)
  punch: P_({ chest: [-12, 24, 0], head: [10, -16, 0], thighR: [-32, 0, 0], shinR: [-4, 0, 0], footR: [24, 0, 0], thighL: [36, 0, 0], shinL: [-24, 0, 0],
    uarmR: [90, 0, 4], farmR: [2, 0, 0], uarmL: [12, 0, -8], farmL: [112, 0, 0] }, { dy: -0.06 }),   // (d)
  pull: P_({ chest: [24, 0, 0], head: [-18, 0, 0], thighR: [24, 0, 0], shinR: [-42, 0, 0], footR: [14, 0, 0], thighL: [-34, 0, 0], shinL: [-4, 0, 0], footL: [26, 0, 0],
    uarmR: [64, 0, 8], farmR: [30, 0, 0], uarmL: [64, 0, -8], farmL: [30, 0, 0] }, { dy: -0.1 }),   // (e)
  stepIn: P_({ chest: [-36, 0, 0], head: [24, 0, 0], thighR: [82, 0, 0], shinR: [-88, 0, 0], footR: [8, 0, 0], thighL: [8, 0, 0], shinL: [-26, 0, 0],
    uarmR: [20, 0, 6], farmR: [40, 0, 0], uarmL: [30, 0, -6], farmL: [44, 0, 0] }, { dy: -0.14 }),   // (f)
  stand: P_({ chest: [-4, 0, 0], head: [4, 0, 0], thighR: [2, 0, 0], thighL: [-2, 0, 0], uarmR: [-4, 0, 8], farmR: [14, 0, 0], uarmL: [-4, 0, -8], farmL: [14, 0, 0] }),
  sit: P_({ chest: [-6, 0, 0], head: [6, 0, 0], thighR: [86, 0, 0], shinR: [-80, 0, 0], footR: [-4, 0, 0], thighL: [86, 0, 0], shinL: [-80, 0, 0], footL: [-4, 0, 0],
    uarmR: [44, 0, 4], farmR: [46, 0, 0], uarmL: [44, 0, -4], farmL: [46, 0, 0] }),   // (sheet 2a: behind the wheel)
  yank: P_({ chest: [-30, 0, 0], head: [-10, 0, 0], thighR: [40, 0, 0], shinR: [-50, 0, 0], thighL: [70, 0, 0], shinL: [-70, 0, 0],
    uarmR: [-110, 0, 30], farmR: [30, 0, 0], uarmL: [70, 0, -10], farmL: [20, 0, 0] }),   // (2b)
  fly: P_({ chest: [-6, 0, 0], head: [-30, 0, 0], thighR: [-6, 0, 0], shinR: [-20, 0, 0], thighL: [6, 0, 0], shinL: [-28, 0, 0], footL: [30, 0, 0], footR: [30, 0, 0],
    uarmR: [160, 0, 14], farmR: [10, 0, 0], uarmL: [150, 0, -14], farmL: [10, 0, 0] }),   // (2c)
  flat: P_({ chest: [0, 0, 0], head: [-34, 0, 0], thighR: [0, 0, 4], shinR: [-6, 0, 0], footR: [60, 0, 0], thighL: [0, 0, -4], shinL: [-4, 0, 0], footL: [60, 0, 0],
    uarmR: [20, 0, 20], farmR: [10, 0, 0], uarmL: [20, 0, -20], farmL: [10, 0, 0] }),   // (2d)
  sitDown: P_({ chest: [10, 0, 0], head: [-6, 0, 0], thighR: [88, 0, 4], shinR: [0, 0, 0], footR: [-10, 0, 0], thighL: [88, 0, -4], shinL: [0, 0, 0], footL: [-10, 0, 0],
    uarmR: [-28, 0, 10], farmR: [0, 0, 0], uarmL: [-28, 0, -10], farmL: [0, 0, 0] }),   // (2e)
  shake: P_({ chest: [10, 0, 0], head: [-14, 0, 0], thighR: [88, 0, 4], shinR: [0, 0, 0], footR: [-10, 0, 0], thighL: [88, 0, -4], shinL: [0, 0, 0], footL: [-10, 0, 0],
    uarmR: [150, 0, 20], farmR: [50, 0, 0], uarmL: [-28, 0, -10], farmL: [0, 0, 0] }) };   // (2f)
const kPose = (name, at, yaw, o = {}) => ({ ...KPOSE[name], j: JSON.parse(JSON.stringify(KPOSE[name].j)), at: [at[0], at[1] + (KPOSE[name].dy || 0) + (o.dy || 0), at[2]], yaw, pitch: o.pitch || 0, roll: o.roll || 0 });
function kMix(A, B, u) { return kPoseAt([[0, A], [1, B]], u); }
function kWalk(ph, at, yaw) {   // the walk cycle from the two traced key poses (contact, passing) and their mirror images, held at 15 a second
  const q = ((ph % 1) + 1) % 1, half = q < 0.5 ? 0 : 1, u = (q % 0.5) * 4, mir = (P) => { const j = {};
    for (const [k, v] of Object.entries(P.j)) { const n = k.endsWith('R') ? k.slice(0, -1) + 'L' : k.endsWith('L') ? k.slice(0, -1) + 'R' : k; j[n] = [v[0], -v[1], -v[2]]; } return { ...P, j }; };
  const A = half ? mir(KPOSE.walkA) : KPOSE.walkA, Bp = half ? mir(KPOSE.walkB) : KPOSE.walkB, A2 = half ? KPOSE.walkA : mir(KPOSE.walkA);
  const P = u < 1 ? kMix({ ...A, at, yaw }, { ...Bp, at: [at[0], at[1] + 0.03, at[2]], yaw }, u) : kMix({ ...Bp, at: [at[0], at[1] + 0.03, at[2]], yaw }, { ...A2, at, yaw }, u - 1);
  for (const [k, rz] of [['uarmR', 13], ['uarmL', -13]]) { const v = P.j[k] || [0, 0, 0]; P.j[k] = [v[0], v[1], v[2] + rz]; }   // (arms a little off the body: from behind he is a man, not a slab)
  return P; }
// ---- the characters along the film (global frames): one history, every shot looks at it
const KDR_A = [-7.4, 20.0], KDR_B = [0.4, 20.28], KDR_F0 = 470, KDR_F1 = 770;   // DRAB's walk across the road to the driver's window
function kDrabAt(gf) {
  const f = kHeld(gf), hip = KDRAB.hip;
  if (f < KDR_F1) { const u = Math.max(0, (f - KDR_F0) / (KDR_F1 - KDR_F0)), x = kLerp(KDR_A[0], KDR_B[0], u), z = kLerp(KDR_A[1], KDR_B[1], u);
    return kWalk((x - KDR_A[0]) / 1.42 + 0.25, [x, hip, z], 88); }
  const at = [KDR_B[0], hip, KDR_B[1]], keys = [[770, kPose('stand', at, 90)], [798, kPose('windup', at, 96)], [810, kPose('windup', at, 98)], [816, kPose('punch', at, 84)],
    [860, kPose('punch', at, 84)], [905, kPose('stand', at, 88)], [990, kPose('stand', at, 88)], [1004, kPose('punch', [at[0] + 0.05, hip, at[2]], 66, { dy: 0.04 })],
    [1018, kPose('pull', [at[0] - 0.05, hip, at[2]], 72)], [1040, kPose('pull', [at[0] - 0.45, hip, at[2] - 0.05], 80)], [1060, kPose('stand', [at[0] - 0.4, hip, at[2] - 0.1], 60)],
    [1080, kPose('stand', [at[0] - 0.1, hip, 19.9], 40)], [1098, kPose('stand', [at[0] + 0.1, hip, 20.15], 40)],
    [1118, kPose('stepIn', [at[0] + 0.45, hip, 20.25], 80)], [1140, kPose('stepIn', [at[0] + 0.9, hip, 20.15], 86)]];
  if (f >= 1146) { const st = kCarState(gf), M = kCarAt(st.x, st.z, st.yaw, st.roll), P = kPose('sit', mP(M, [KSEAT[0], KSEAT[1] + 0.02, KSEAT[2]]), st.yaw / KD);
    P.j.uarmR = [60, 0, 8]; P.j.farmR = [30, 0, 0]; P.j.uarmL = [60, 0, -8]; P.j.farmL = [30, 0, 0]; P.j.chest = [-10, 0, 0];
    P.j.head = f > 1166 && f < 1200 ? [4, -55, 0] : [0, 0, 0]; return P; }
  return kPoseAt(keys, f); }
function kZdzAt(gf) {   // PAN ZDZISIEK: in his seat humming, yanked out through the window, face down in the puddle, sitting up, shaking his fist
  const f = kHeld(gf), seat = mP(mT(...KCAR0), KSEAT), sit = kPose('sit', seat, 0);
  if (f < 1004) { const bob = Math.sin(f / 32 * 2 * Math.PI) * 7, P = JSON.parse(JSON.stringify(sit));
    P.j.head = [6 + (f > 816 ? 20 : 0), f > 816 ? 50 : f > 792 ? -48 * Math.min(1, (f - 792) / 8) : 0, f < 792 ? bob : 0]; if (f > 816) P.j.chest = [16, 0, 26];   // (from 792 he turns to the window: the thug's face in it)
    if (f < 816) P.j.handR = [Math.sin(f * 0.9) > 0.4 ? 30 : 0, 0, 0]; return P; }
  const keys = [[1004, kPose('yank', [seat[0] - 0.1, 0.9, seat[2] + 0.05], -90, { pitch: 20 })], [1018, kPose('yank', [1.15, 1.05, 19.95], -90, { pitch: 45 })],
    [1032, kPose('fly', [0.6, 1.1, 19.8], -90, { pitch: 70 })], [1046, kPose('fly', [-0.1, 0.75, 19.55], -90, { pitch: 92 })],
    [1054, kPose('flat', [-0.35, 0.2, 19.45], -90, { pitch: 90 })], [1060, kPose('flat', [-0.38, 0.28, 19.45], -90, { pitch: 88 })], [1066, kPose('flat', [-0.4, 0.17, 19.45], -90, { pitch: 90 })],
    [1300, kPose('flat', [-0.4, 0.17, 19.45], -90, { pitch: 90 })], [1340, kPose('sitDown', [-0.6, 0.12, 19.2], -160)], [1380, kPose('shake', [-0.6, 0.12, 19.2], -175)]];
  if (f >= 1380) { const P = kPose('shake', [-0.6, 0.12, 19.2], -175); P.j.farmR = [50 + 30 * Math.sin(f * 0.8), 0, 0]; P.j.uarmR = [150 + 8 * Math.sin(f * 0.8), 0, 20]; return P; }
  const P = kPoseAt(keys, f); if (f > 1066 && f < 1290) { P.j.thighR = [Math.max(0, Math.sin(f * 0.7)) * 30, 0, 4]; P.j.shinR = [-Math.max(0, Math.sin(f * 0.7)) * 60, 0, 0]; }   // (kicking his feet)
  return P; }
// the getaway, keyframed (seconds from the green light's launch; x, z, yaw rad): the tail out, the over-correction, the bin, the kerb
const KGET = [[0, 2.0, 20.0, 0], [0.7, 2.05, 20.7, -0.08], [1.3, 2.4, 22.6, -0.42], [1.9, 2.95, 26.6, 0.5], [2.45, 3.45, 32.6, 0.34], [3.05, 1.2, 40.0, -0.6],
  [3.7, -2.75, 49.0, -0.3], [4.35, -1.1, 58.0, 0.38], [5.1, 0.9, 69.0, -0.14], [6.0, 1.4, 86.0, 0.06], [7.2, 1.7, 112.0, 0.0], [9.0, 1.8, 150.0, 0]];
const KLAUNCH = 1350;
function kGetAt(T) {   // → { x, z, yaw, roll } along the keyframes (Catmull–Rom)
  const K = KGET; if (T <= 0) return { x: K[0][1], z: K[0][2], yaw: 0, roll: 0 }; let i = 0; while (i < K.length - 2 && K[i + 1][0] < T) i++;
  const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)], u = Math.min(1, (T - p1[0]) / (p2[0] - p1[0]));
  const cr = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  const yaw = cr(p0[3], p1[3], p2[3], p3[3]), y2 = (() => { const v = T + 0.08; let j = 0; while (j < K.length - 2 && K[j + 1][0] < v) j++; return K[j][3] + (K[j + 1][3] - K[j][3]) * Math.min(1, (v - K[j][0]) / (K[j + 1][0] - K[j][0])); })();
  return { x: cr(p0[1], p1[1], p2[1], p3[1]), z: cr(p0[2], p1[2], p2[2], p3[2]), yaw, roll: Math.max(-0.08, Math.min(0.08, (y2 - yaw) * 0.6)) }; }
function kCarState(gf) { if (gf < KLAUNCH) return { x: KCAR0[0], z: KCAR0[2], yaw: 0, roll: 0 }; return kGetAt((gf - KLAUNCH) / 30); }
const KBIN_HIT = KLAUNCH + 2.45 * 30, KKERB = KLAUNCH + 3.7 * 30;
function kBinM(gf) { if (gf < KBIN_HIT) return mT(...KBIN0); const t = (gf - KBIN_HIT) / 30, k = Math.min(t, 1.4);
  const y = Math.max(0, 2.6 * k - 4.9 * k * k) + (t > 0.55 ? 0 : 0), rot = Math.min(t, 1.1) * 3.2;
  return mAll(mT(KBIN0[0] + 2.2 * k, y, KBIN0[2] + 5.5 * k - 1.6 * k * k), mRz(-rot), mRx(rot * 0.4)); }
let KBINM = null;
function kBinMesh() { if (KBINM) return KBINM; const m = kMesh(); kBox(m, -0.32, 0.32, 0.06, 0.98, -0.38, 0.38, KM.bin); kBox(m, -0.35, 0.35, 0.98, 1.05, -0.42, 0.4, kc('2e3a2c'));
  kBox(m, -0.3, 0.3, 0.92, 0.95, 0.38, 0.42, kc('6a6a60')); kCyl(m, 'x', [0, 0.06, -0.3], 0.06, 0.34, 6, KM.tyre); KBINM = m; return m; }
// ---- the scene's common parts: the world, the lights, the sky, the rain, the glows, the wet road's reflections
// the sky: a night panorama of low clouds lit amber from below — generated with FLUX.1-schnell (Apache-2.0, stable-diffusion.cpp on the Nucbox,
// 29.12; prompt and provenance in docs/THIRD-PARTY.md), crushed to 128 × 40 indices of the film's palette (darker toward the top), 180° wide
// (repeated for the other half), from the horizon up to 40°; sampled bilinearly, dithered again by the quantiser
const KSKY_B64 = 'EhISEhISEhISEhISEhISEhISEhISEggICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIEhISEhISExMTExMTExMTExMTExMTEhISEhISEhISEhISEhISEhISEhISEhISEhIICAgICAgICAgICAgICAgICAgICAgICBISEhISCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgSEhISExMTExMTExMTExMTExMTExMSEhISEhISEhISEhISEhISEhISEhISEggICAgICAgICAgICAgICAgICAgICBISEhISEhISEhIICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgSEhISExMTExMTExMTExITExMTExISEhISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICBISEhISEhISEhISEggICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgSCAgICAgICAgICAgICAgICAgSExMTExMTExMTExMICAgSEwgICBIICAgIEhISEhISEhISEhISEhISEhIICAgICAgICAgICAgICAgICBISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBIICAgICAgICAgICAgICAgICAgIEhMICBMTExMTCQgICAgICAgICAgICAgICAgSEhISEhISEhISEhISEhIICAgICAgICAgICAgICBISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBIIEggICAgICAgICAgIEhISEhISEggICAgICAgJCQgICAgICAgICAgICQkICAgICAgICBISEhISEhISEhISEggICAgICAgICAgICBISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBISCAgICAgICAgICBISEhISEhISEhISEggICAgICAgICAgICAgICAgICAgJCQgICAgICAgICBISEhISEhISEhISCAgICAgICAgICAgSEhISEhISEhISEhISEhISEhISEhISEggICAgICAgICAgICAgICAgICAgICAgICAgICBISEhISEggIEggICBISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgJCQgICAgICAgIEhISEhISEhISEhISCAgICAgICAgIEhISEhISEhISEhISEhISEhISEhISEhISEggICAgICAgICAgICAgICAgICAgICAgICBISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICAgICAgICBISEhISEhISEhIICAgICAgICAgSEhISEhISEhISEhISEhISEhISEhISEhISEhIICAgICAgICAgICAgICAgICAgICAgSEhISEhISEhISEhIIEhISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgSEhISEhISCAgICAgICAgICBISEhISEhISEhISEhISEhISEhISEhISEhISEhIICAgICAgICAgICAgICAgICBISEhISEhISEhISEhIICAgIEhISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICAkJCQgICAgIEggICAgICAgICAgICAgICAgIEhISEhISEhISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgSEhISEhISEhISEhIICAgICAgSEhISEhISEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICAgICAgICQkJCQkJCAgICAgICAgICAgICAgICAgICAgICAgSEhISEhISEhISEhISEhISEhISEhISEhISEggICAgICAgICAgSEhISEhISEhISEhISEggJCQkJCAgSEhISEhISEhISEhISEhISEhISEhIICAgICAgICAgICAgICAgICAgICAgICQkJCQkJCQkJCQgICAgICAgICAgICAgICQkJCQkJExMTExMTExMTExMTExMTExMTExMTExISEggICAgICBISEhISEhISEhMTExMTEwkJCQkJCQkJCQgSEhISEhISEhISEhISEhISEhISEggICAgICAgICAgICAgICAgIEhISEhITCQkJCQkJCQkJCQkJCQkJCQgJCQkJCQkJCQkJCQkJExMTExMTExMTExMTExMTExMTExMTExMTExMTEhISEhMTExMTExMJCQkJEwkJCQkJCQkJCQkJCRMTExMSEhISEhISEhISEhISEhISCAgICAgICAgICAgICAgICBISEhISEhMTEwkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTCQkJCQkJCQkJCQkJCQkJCQkJCRMTExMTExMTEhISEhISEhISEhIICAgICAgICAgICAgICAgSEhISEhISExMTEwkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCRMTExMTExMTExMTExMTExMTExMTExMTCRMTExMTExMTExMTEwkJCQkJCQkJCQkJCgoKCQkJCQkJExMTExMTExMTEhISEhISEhISEhIICAgICAgICAgICAgICBISEhISEhMTExMTExMJCQkJCQkJCQkJCQkJCQkKCgoKCgoKCQkJExMTExMTExMTExMTExMTExMTExMTEwkJExMTExMTExMTExMTEwkJCQkJCQoKCgoKCgoKCgoJCQkJExMTExMTExMTExMSEhISEhISEggICAgICAgICAgICAgIEhISExMTExMTExMTExMJCQkJCQkJCQkJCQkKCgoKCgoKCgoKCQkJExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTCQkJCQkKCgoKCgoKCgoKCgoKJycnJxMTExMTExMTExMTExISEhISEggICAgICAgICAgICRITExMTExMTExMTExMTExMJCQkJCQkJCQkJCgoKCgoKCgoKCgoKJycnJycnExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTJycnCgoKCgoKCgoKCgoKCgoKJycnJxMTExMTExMTExMTExMSEhISCAgICAgICAgICAkJExMTExMTExMTExMTExMTEwkJCQkJCQkJCgoKCgoKCgoKCgoKCgonJycnJycnJxMTExMTExMTExMTExMTExMTExMTExMJCQknJycnJycnJwoKCgoKCgoKCgoKCgoKCgonJycnExMTExMTExMTExMTExMTEhISCAgICAgICAgICRMTExMTExMTExMTExMTExMTJycnCgoKCgoKCgoKCgoKCgoKCgoKCgonJycnJycnJycnJycnJycnJycnJycnExMTJycnJycnJycKCicnJycKCgoKCgoKCgoKCgoKCgoKCicnJycTExMTExMTExMTExMTExMTExIICAgICAgICAkJExMTExMTExMTExMTExMTExMnJycnCgoKCgoKCgoKCgoKCgoKCgoKJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnCgoKCgoKCgoKCgoKCgonJycnJxMTExMTExMTExMTExMTExMTExMJCAkJCQkJCRMTExMTExMTExMTExMTExMTEycnJycKCgoKCgoKCgoKCgoKCgoKCicnJycnJycnJycnJycUFBQUJycnJycnJycnJycnJycnJycnJycnJycnJycnJycKCgoKCgoKCgoKCicnJycnJxMTExMTExMTExMTExMTExMTExMTEwkJCQkTExMTExMTExMTExMTExMTExMnJycnJycKCgoKCgoKCgoKCgoKCgonJycnJycnJycnJxQUFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycKCgoKCgonJycnJycnJycTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTJycnJycnJycKCgoKCgoKCgoKCgoKJycnJycnJycnJycUFBQUFRUVFRQUFBQUFBQUFBQnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTJycnJycnJycnJwoKCgoKCgoKCgoKJycnJycnJycnJycUFBQUFBUVFRUVFRUVFRUVFRUVFRQUFBQUFBQUFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnJycnJycnExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTJycnJycnJycnJycnJwoKCgoKCgonJycnJycnJycnJycnFBQUFBUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRQUFBQnJycnJycnJycnJycnJycnJycnJycnJycnExMTExMTExMTExMTExMTExMTExMTExMTExMTExMTJycnJycnJycnJycnJycnJwonJycnJycnJycnJycnJycnFBQUFBUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFBQUJycnJycnJycnJycnJycnJycnJycnJycnJycnJxMTExMTExMTExMTExMTExMTExMTExMTEycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnFBQUFBUVFRUVFRUVFRYWFhYWFhYWFhYWFhYWFhYWFhUVFRUVFRUVFRUVFRQUFCcnJycnJycnJycnJycnJycnJycnJycnJycnJycTExMTExMTExMTExMTExMTExMTFBQUJycnJycnJycnJycnJycnJycnJycnJycnJycnJycnJxQUFBQVFRUVFRUVFRYWFhYWFhYWFhYWFhYWFhYWFhYWFhYWFRUVFRUVFRUVFRUUFBQnJycnJycnJycnJycnJycUFBQUFBQnJycnJycnExMTExMTExMTExMUFBQUFBQUFBQnJycnJycnJycnJycnJycnJycnJycnJycnJycnJycUFBQVFRUVFRUVFRUVFhYWFhYWFhYWFhYWFhYWFhYWFhYWFhYoKCgoKCgoKCgoKCgoFBQUJycnJycnJycnJycUFBQUFBQUFBQUJycnJycnJycTEycnJycnJxQUFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnJycnJycnJycnFBQUKCgoKCgoKCgoKCgoFhYWFhYWFhYWKCgoKBYWFhYWFhYWFhYoKCgoKCgoKCgoKCgoKCgUJycnJycnJxQUFBQUFBQUFRQUFBQUJycnJycnJycnJycnJycUFBQUFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnJycnJycnJxQoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKBYWFigoKCgoKCgoKCgoKCgoKCgoJycnJxQUFBQUFRUVFRUVFRUVFBQUFBQUJycnJycnJycnFBQUFBQUFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnJycnJycoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoJycUFBQUFRUVFRUVFRUVFRUVFRQUFBQUFBQUFBQUFBQUFBUVFRUVFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnJycnKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoCygoJxQUFBUVFRUVFRUVFRUVFRUVFRUVFBQUFBQUFBQUFBQUFRUVFRUVFBQUFBQUFCcnJycnJycnJycnJycnJycnJycnCwsLCwsLKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgLCwsLCwsLCwsoCwsLCwsLCwsLCwsLKCgoKAsLCwsLCwsoKCgoFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRQUFBQVFRUVFRUVFRQUFBQUFCcnJycnJycnJycnJycnJycnCwsLCwsLCwsLKCgoKCgoKCgoKCgoKCgoKCgoKAsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCygoKCgoKCgoFRUVFRUWFhYWFhYWFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRQUFBQUFCcnJycnJycnJycnJycnJwsLCwsLCwsLCwsLCwsLKCgoKCgoKCgoKCgoCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCygoKCgoKCgoKCgoFRYWFhYWFhYWFhYVFRUVFRUVFRUVFRUVFRUVFRUVFRUUFBQUJycnJycnJycnJycLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCgoKCgoKCgoKCgsKCwsLCwsLCwsLCwsLCwsLCwsLCygoKCgoKCgoKCgoFhYWFhYWFhYWFhYWFRUVFRUVFRU=';
let KSKY = null;
function kSkyTex() { if (KSKY) return KSKY; const s = typeof atob === 'function' ? atob(KSKY_B64) : Buffer.from(KSKY_B64, 'base64').toString('binary');
  KSKY = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) KSKY[i] = s.charCodeAt(i); return KSKY; }
function kSky(C) {   // the sky behind everything: per pixel the ray's heading and height → the panorama (below the horizon its lowest row)
  const T = kSkyTex(), TW = 128, TH = 40, c = KINO.fb.c, sh = KINO.fb.shake, fl = C.fl;
  for (let y = 0; y < KINO.H; y++) { const vy = (KINO.H / 2 + sh[1] - y - 0.5) / fl;
    for (let x = 0, i = y * KINO.W * 3; x < KINO.W; x++, i += 3) { const vx = (x + 0.5 - KINO.W / 2 - sh[0]) / fl;
      const dx = C.f[0] + C.r[0] * vx + C.u[0] * vy, dy = C.f[1] + C.r[1] * vx + C.u[1] * vy, dz = C.f[2] + C.r[2] * vx + C.u[2] * vy;
      const el = Math.atan2(dy, Math.hypot(dx, dz)), hd = Math.atan2(dx, dz);
      const u = (((hd / Math.PI) * TW) % TW + TW) % TW, v = Math.max(0, Math.min(TH - 1.001, (1 - el / (40 * KD)) * (TH - 1)));
      const u0 = Math.floor(u), v0 = Math.floor(v), fu = u - u0, fv = v - v0, u1 = (u0 + 1) % TW, v1 = Math.min(TH - 1, v0 + 1);
      const p00 = KPAL[T[v0 * TW + u0]], p10 = KPAL[T[v0 * TW + u1]], p01 = KPAL[T[v1 * TW + u0]], p11 = KPAL[T[v1 * TW + u1]];
      for (let k = 0; k < 3; k++) c[i + k] = (p00[k] * (1 - fu) + p10[k] * fu) * (1 - fv) + (p01[k] * (1 - fu) + p11[k] * fu) * fv; } } }
function kLampsNear(p, n = 4) { return KLAMPS.map((L) => ({ L, d: Math.hypot(L[0] - p[0], L[1] - p[2]) })).sort((a, b) => a.d - b.d).slice(0, n).map((o) => o.L); }
function kStreet(S, C, gf, o = {}) {   // the world into the scene; the near lamps as lights; returns the 2D extras (glows, reflections, rain)
  const Wd = kWorld(), ex = []; kObj(S, Wd.g, mI(), { bias: -1000 }); kObj(S, Wd.d, mI(), { bias: -990 }); kObj(S, Wd.s, mI());
  if (o.cones !== false) kObj(S, Wd.cone, mI(), { bias: -2 });
  const sig = kSignalAt(gf); kObj(S, kSignal(sig), mI(), { bias: 0.02 }); S.L.push(kSignalLight(sig));
  const tgt = o.near || C.p; for (const L of kLampsNear(tgt, o.lamps || 4)) { const H = kLampHead(L); S.L.push({ p: [H[0], H[1] - 0.25, H[2]], c: KLAMP, r: 19 }); }
  for (const L of KLAMPS) { const H = kLampHead(L), g = kGlowAt(C, [H[0], H[1] - 0.06, H[2]], 0.55, [255, 170, 80], 0.9); if (g) ex.push(g);
    ex.push(...kRefl(C, H, [255, 150, 60], 0.55)); }
  const sc = sig === 'g' ? [60, 255, 120] : sig === 'ra' ? [255, 130, 30] : [255, 40, 20], sy = sig === 'g' ? 2.36 : sig === 'ra' ? 2.84 : 3.0;
  const gs = kGlowAt(C, [KTL[0], sy, KTL[2] - 0.12], 0.2, sc, 0.85); if (gs) ex.push(gs); ex.push(...kRefl(C, [KTL[0], sy, KTL[2] - 0.1], sc, 0.5));
  ex.push(...kRefl(C, [6.7, 1.6, 9.5], [222, 132, 40], 0.3, 1.6));
  if (o.rain !== false) ex.push(...kRain(C, gf, o.rainN || 240));
  return ex; }
function kRefl(C, src, col, a, w = 0.3) {   // a light's streak on the wet road, toward the camera (three pieces, fading)
  const dx = C.p[0] - src[0], dz = C.p[2] - src[2], dl = Math.hypot(dx, dz) || 1, d = [dx / dl, dz / dl], p = [-d[1], d[0]], len = Math.min(dl * 0.8, 1.5 + src[1] * 1.4), out = [];
  const y = src[0] > -4.2 && src[0] < 4.2 ? 0.01 : 0.15; let s0 = 0.15;
  for (let k = 0; k < 3; k++) { const s1 = s0 + len / 3, w0 = w * (1 - k * 0.25), w1 = w * (1 - (k + 1) * 0.25), G = (s, ww, sg) => [src[0] + d[0] * s + p[0] * ww * sg, y, src[2] + d[1] * s + p[1] * ww * sg];
    const Q = [G(s0, w0, -1), G(s0, w0, 1), G(s1, w1, 1), G(s1, w1, -1)].map((v) => kToCam(C, v)); s0 = s1;
    const R = kClipNear(Q, C.near); if (R.length < 3) continue; const P = []; for (const q of R) { const s = kProj(C, q); P.push(s[0], s[1]); }
    out.push({ z: 1e6 - 10 + k, P, col, a: a * (0.55 - k * 0.15), mode: 2 }); }   // (drawn right after the ground: z far)
  return out; }
function kRain(C, gf, N) {   // rain: streaks in camera space falling along the world's down, lit amber near a lamp
  const out = [], dn = [-C.r[1], -C.u[1], -C.f[1]], t = gf / 30, lamps = kLampsNear(C.p, 3).map(kLampHead);
  for (let i = 0; i < N; i++) { const z = 0.6 + kH(i, 1) * 13, x = (kH(i, 2) * 2 - 1) * z * 0.75, y0 = (kH(i, 3) * 2 - 1) * z * 0.5, R = z * 1.1 + 1;
    const s = ((kH(i, 4) * R + t * 9) % R) - R / 2, P = [x + dn[0] * s + 0.05 * z * 0.02, y0 + dn[1] * s, z + dn[2] * s], Q = [P[0] + dn[0] * 0.28, P[1] + dn[1] * 0.28, P[2] + dn[2] * 0.28];
    const w = [C.p[0] + C.r[0] * P[0] + C.u[0] * P[1] + C.f[0] * P[2], C.p[1] + C.r[1] * P[0] + C.u[1] * P[1] + C.f[1] * P[2], C.p[2] + C.r[2] * P[0] + C.u[2] * P[1] + C.f[2] * P[2]];
    if (w[1] < 0) continue; let lit = 0; for (const H of lamps) { const dd = Math.hypot(w[0] - H[0], (w[1] - H[1]) * 0.5, w[2] - H[2]); lit += Math.max(0, 1 - dd / 6.5) ** 2; }
    if (P[2] < C.near || Q[2] < C.near) continue; const a = kProj(C, P), b = kProj(C, Q), col = [60 + 255 * lit, 62 + 160 * lit, 78 + 60 * lit];
    out.push({ z: P[2], fn: () => kLine(a[0], a[1], b[0], b[1], col, 0.32 + 0.3 / (1 + z * 0.3), 2) }); }
  return out; }
function kShot(C, S, ex, gf, fill = 1) { if (fill) S.L.push({ p: [C.p[0] + C.u[0] * 0.6, C.p[1] + 0.6, C.p[2] + C.u[2] * 0.6], c: [70 * fill, 56 * fill, 60 * fill], r: 9 });   // (a film set's fill light)
  for (const P of KINO.ppl || []) { const d = vSub(C.p, P.at), dl = Math.hypot(d[0], d[2]); if (dl < 2.2 || !fill) continue;   // each person's own key from the camera's side and a cold rim from behind: a silhouette at a glance
    S.L.push({ p: [P.at[0] + d[0] / dl * 1.3, P.at[1] + 0.7, P.at[2] + d[2] / dl * 1.3], c: [95, 82, 92], r: 2.3 }, { p: [P.at[0] - d[0] / dl * 1.1, P.at[1] + 1.0, P.at[2] - d[2] / dl * 1.1], c: [70, 110, 170], r: 2.0 }); }
  if (KINO.ember) { const g = kGlowAt(C, KINO.ember, 0.03, [255, 110, 30], 0.75 + 0.25 * Math.sin(gf * 0.7)); if (g) ex.push(g); }   // the thug's cigarette
  KINO.ppl = null; KINO.ember = null; kSky(C); return kRender(S, C, ex); }
function kCamShake(amp, gf) { KINO.fb.shake[0] = (kH(gf, 91) * 2 - 1) * amp; KINO.fb.shake[1] = (kH(gf, 92) * 2 - 1) * amp; }
// ---- the shots (n: frames; mark: a skip target)
function kBaseScene(o = {}) { const S = kScene(); S.amb = o.amb || [0.075, 0.062, 0.085]; S.fog = [20, 14, 18]; S.fogK = o.fogK ?? 0.016; return S; }
let KMOUTH = null;
function kPeople(S, gf, o = {}) { KINO.ppl = [];
  if (!o.noDrab && gf >= KDR_F0 - 30) { const P = kDrabAt(gf), BW = kRig(S, KDRAB.bones, P); KINO.ppl.push({ at: P.at });
    if (gf < 1146 && BW.head) KINO.ember = mP(BW.head, [0.035, 0.12 * 1.07, 0.17 * 1.07]); }
  if (!o.noZdz) { const P = kZdzAt(gf), BW = kRig(S, KZDZ.bones, P, { hide: gf > 1046 ? ['footL'] : [] }); KINO.ppl.push({ at: P.at });
    if (gf >= 812 && gf < 1070 && BW.head) { if (!KMOUTH) { KMOUTH = kMesh(); const Q = []; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; Q.push([Math.cos(a) * 0.026, Math.sin(a) * 0.032, 0]); }
      kFace(KMOUTH, Q, kc('2a0c08'), { out: [0, 0, 1] }); }   // his mouth wide open: the shock
      kObj(S, KMOUTH, mAll(BW.head, mT(0, 0.11 * 0.95, 0.128 * 0.95)), { bias: 0.02 }); } } }
function kCarNow(S, gf, o = {}) { const st = kCarState(gf), spin = gf < 1290 ? 0 : gf < KLAUNCH ? (gf - 1290) * 1.1 : (gf - 1290) * 1.4;
  const door = gf < 1085 ? 0 : gf < 1150 ? Math.min(62, (gf - 1085) * 3) : Math.max(0, 62 - (gf - 1150) * 12);
  const Mc = kCarAt(st.x, st.z, st.yaw, st.roll); kCar(S, Mc, { broken: gf >= 816, door, spin, dice: Math.sin(gf * 0.18) * 0.35 + (gf > KLAUNCH ? Math.sin(gf * 0.5) * 0.6 : 0) });
  if (gf < 1004 || gf >= 1146) S.L.push({ p: mP(Mc, [-0.38, 1.02, 0.5]), c: [170, 120, 50], r: 1.5 });   // the dials light the driver's face from below
  return st; }
const KSHOTS = [
  { n: 75, id: 'napis', draw: (l) => { kClear([0, 0, 0]); } },
  { n: 225, id: 'osiedle', draw: (l, gf) => { const u = kE(l / 225), C = kCam(vL([-10, 11, 3], [-6.5, 2.6, 11], u), vL([1, 1, 24], [1.6, 1.1, 21], u), 62);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [0, 0, 18], lamps: 5 }); kCarNow(S, gf); kPeople(S, gf, { noDrab: true }); kShot(C, S, ex, gf); } },
  { n: 80, id: 'czerwone', draw: (l, gf) => { const C = kCam([3.75 + l * 0.002, 2.3, 22.6], [KTL[0], 2.75, KTL[2]], 40, -4);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [3, 0, 24] }); kCarNow(S, gf); kShot(C, S, ex, gf); } },
  { n: 120, id: 'szyba', draw: (l, gf) => { const W0 = mP(mT(...KCAR0), [-0.3, 1.18, 2.75]), C = kCam(vL(W0, [W0[0] + 0.1, W0[1] - 0.02, W0[2] - 0.35], kE(l / 120)), mP(mT(...KCAR0), [-0.36, 1.08, 0.05]), 40);
    const S = kBaseScene({ amb: [0.1, 0.08, 0.1] }), ex = kStreet(S, C, gf, { near: [2, 0, 20], rainN: 120 }); kCarNow(S, gf); kPeople(S, gf, { noDrab: true });
    S.L.push({ p: mP(mT(...KCAR0), [-0.3, 0.95, 0.8]), c: [255 * 0.9, 120 * 0.9, 30 * 0.9], r: 1.6 });   // the dash's amber glow on his face
    const wipe = (k) => { const ph = ((gf + k * 3) % 50) / 50, a = (ph < 0.5 ? ph * 2 : 2 - ph * 2) * 1.6 - 0.1, m = kMesh(); kBox(m, -0.01, 0.01, 0, 0.62, -0.012, 0.012, kc('0c0c0c'));
      kObj(S, m, mAll(mT(...KCAR0), mT(k ? 0.15 : -0.5, 0.9, 1.0), mRx(-0.95), mRz(-a)), { bias: 0.4 }); };
    wipe(0); wipe(1);
    for (let i = 0; i < 70; i++) { const age = ((gf + i * 7) % 50) / 50; if (age < 0.25) continue; const p = mP(mT(...KCAR0), [-0.75 + kH(i, 21) * 1.5, 0.9 + kH(i, 22) * 0.45, 1.02 - kH(i, 22) * 0.55]);
      const s = kSq(C, p, 0.012, [170, 190, 200], 0.6, 2); if (s) { s.z -= 0.5; ex.push(s); } }
    kShot(C, S, ex, gf); } },
  { n: 110, id: 'buty', draw: (l, gf) => { const C = kCam([-2.3 + l * 0.002, 0.62, 19.0], [-4.3, 0.12, 20.25], 50);   // (his left boot lands in the puddle at 588)
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [-3, 0, 19] }); kCarNow(S, gf); kPeople(S, gf);
    const sp = gf - 588; if (sp >= 0 && sp < 30) for (let i = 0; i < 40; i++) { const a = kH(i, 31) * 2 * Math.PI, v = 0.8 + kH(i, 32) * 1.4, t = sp / 30;
      const p = [-4.1 + Math.cos(a) * v * t * 0.5, 0.02 + (2.2 + kH(i, 33) * 1.5) * t - 4.9 * t * t, 20.22 + Math.sin(a) * v * t * 0.5]; if (p[1] < 0) continue;
      const s = kSq(C, p, 0.025, [150, 140, 130], 0.9, 1); if (s) ex.push(s); }
    kShot(C, S, ex, gf); } },
  { n: 80, id: 'oczy', draw: (l, gf) => { const Wb = kRigMatrix(KDRAB.bones, kDrabAt(gf), 'head'), eye = mP(Wb, [0, 0.215 * 1.07, 0.12 * 1.07]), fw = vN(mV(Wb, [0, 0, 1]));
    const d = 1.0 - l * 0.003, C = kCam([eye[0] + fw[0] * d, eye[1] + 0.02, eye[2] + fw[2] * d], [eye[0], eye[1] + 0.045, eye[2]], 26);
    const S = kBaseScene({ amb: [0.06, 0.05, 0.07] }), ex = kStreet(S, C, gf, { near: eye, rainN: 160 }); kCarNow(S, gf); kPeople(S, gf);
    S.L.push({ p: [eye[0] + fw[0] * 1.2 + 0.3, eye[1] - 0.5, eye[2] + 0.8], c: [255 * 0.9, 40 * 0.9, 20 * 0.9], r: 3 });   // the red light's glint on his face
    kShot(C, S, ex, gf, 0.6); } },
  { n: 100, id: 'podejscie', draw: (l, gf) => { const u = kE(l / 100), C = kCam(vL([-6.2, 1.55, 24.2], [-5.0, 1.4, 23.2], u), vL([-1.5, 1.1, 19.8], [0.9, 1.05, 19.9], u), 50);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [0, 0, 19] }); kCarNow(S, gf); kPeople(S, gf); kShot(C, S, ex, gf); } },
  { n: 32, id: 'zamach', draw: (l, gf) => { const u = kE(l / 32), C = kCam(vL([-1.25, 1.6, 22.45], [-0.95, 1.55, 22.15], u), [1.3, 1.12, 20.1], 40);   // over his shoulder: the fist, the glass, the driver's face behind it
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [0, 0, 19] }); kCarNow(S, gf); kPeople(S, gf); kGlass(C, ex, gf); kShot(C, S, ex, gf); } },
  { n: 168, id: 'szyba-pek', draw: (l, gf) => kSmash(l, gf) },
  { n: 150, id: 'wyciaganie', draw: (l, gf) => { const u = kE(l / 150), C = kCam(vL([-4.6, 1.7, 24.0], [-4.0, 1.4, 23.0], u), vL([0.5, 1.1, 20.0], [0.3, 0.85, 19.9], u), 52);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [0, 0, 19] }); kCarNow(S, gf); kPeople(S, gf);
    S.L.push({ p: [-1.2, 1.9, 22.2], c: [60, 90, 150], r: 5 });   // a cold rim from the camera side: the dark tracksuit reads against the shop
    if (gf >= 1046 && gf < 1080) { const t = (gf - 1046) / 30; for (let i = 0; i < 46; i++) { const a = kH(i, 41) * 2 * Math.PI, v = 0.6 + kH(i, 42) * 1.6;
      const p = [-0.4 + Math.cos(a) * v * t * 0.6, 0.02 + (1.6 + kH(i, 43) * 1.8) * t - 4.9 * t * t, 19.45 + Math.sin(a) * v * t * 0.6]; if (p[1] < 0) continue;
      const s = kSq(C, p, 0.03, [140, 130, 120], 0.9, 1); if (s) ex.push(s); } }
    if (gf >= 1030 && gf < 1110) { const t = (gf - 1030) / 30, p = [0.7 - 1.2 * t, Math.max(0.03, 1.1 + 3.2 * t - 4.9 * t * t), 19.8 - 0.4 * t], m = kMesh();   // his shoe, flying
      kBox(m, -0.05, 0.05, 0, 0.08, -0.06, 0.18, KM.shoe); kObj(S, m, mAll(mT(...p), mRx(t * 9), mRz(t * 5))); }
    kShot(C, S, ex, gf); } },
  { n: 60, id: 'za-kierownica', draw: (l, gf) => { const C = kCam([-0.4 + l * 0.003, 1.2, 21.1], [1.55, 1.34, 20.1], 42);   // in his seat, the door slams, he looks at us
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [1, 0, 20], rainN: 160 }); kCarNow(S, gf); kPeople(S, gf);
    if (l >= 4 && l < 9) kCamShake(2.5, gf); kShot(C, S, ex, gf); } },
  { n: 90, id: 'zielone', draw: (l, gf) => { const C = kCam([3.7, 2.0, 22.2 + l * 0.004], [KTL[0], 2.7, KTL[2]], 38, 3);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [3, 0, 24] }); kCarNow(S, gf); kShot(C, S, ex, gf); } },
  { n: 60, id: 'kolo', draw: (l, gf) => { const st = kCarState(gf), Wc = kCarAt(st.x, st.z, st.yaw), C = kCam(mP(Wc, [-2.1, 0.42, -3.7]), mP(Wc, [-0.6, 0.4, -1.1]), 50);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [2, 0, 18] }); kCarNow(S, gf); kPeople(S, gf, { noDrab: true });
    ex.push(...kSmoke(C, gf, 1290, gf)); kCamShake(1.2, gf); kShot(C, S, ex, gf); } },
  { n: 240, id: 'ucieczka', draw: (l, gf) => kGetaway(l, gf) },
  { n: 210, id: 'tytul', mark: 'title', draw: (l, gf) => kTitle(l, gf) },
  { n: 120, id: 'zdzisiek', draw: (l, gf) => { const C = kCam([-3.6 + l * 0.004, 1.35, 15.6], [-0.6, 0.45, 19.2], 36);
    const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [-1, 0, 19] }), P = kPose('sitDown', [-0.6, 0.12, 19.2], -105);
    P.j.head = [-6 + Math.sin(l * 0.05) * 3, l > 50 ? -30 : 0, 0]; const BW = kRig(S, KZDZ.bones, P, { hide: ['footL'] });
    const sock = kMesh(); kBox(sock, -0.055, 0.055, -0.08, 0, -0.055, 0.17, kc('c8c4bc')); kObj(S, sock, BW.shinL ? mAll(BW.shinL, mT(0, -0.42, 0)) : mI());
    kShot(C, S, ex, gf + 600, 0.2); } },
  { n: 960, id: 'napisy', mark: 'roll', draw: (l, gf) => { const u = l / 960, C = kCam([-4.5, 3 + u * 22, 26 - u * 4], [-12, 5 + u * 24, 14], 56);
    const S = kBaseScene({ fogK: 0.008 }), ex = kStreet(S, C, gf, { near: [-6, 0, 20], cones: true, rainN: 200 }); kShot(C, S, ex, gf);
    const c = KINO.fb.c; for (let i = 0; i < c.length; i++) c[i] *= 0.42; } } ];
function kRigMatrix(bones, pose, name) { const BW = {}, base = mAll(mT(...pose.at), mRy((pose.yaw || 0) * KD), mRx((pose.pitch || 0) * KD), mRz((pose.roll || 0) * KD));
  for (const b of bones) { const a = (pose.j && pose.j[b.n]) || [0, 0, 0]; BW[b.n] = mAll(b.p ? BW[b.p] : base, mT(...b.o), mRy(a[1] * KD), mRx(-a[0] * KD), mRz(a[2] * KD)); if (b.n === name) return BW[b.n]; }
  return BW[name]; }
// ---- H: the window bursts in an avalanche of pixels (Michał's words), in slow motion
const KIMPACT = 816;
function kShards() {   // the window's glass as chunks on its plane (car space), each with a velocity, a spin and a size — computed once
  if (KINO.shards) return KINO.shards; const out = [], I = [-0.83, 1.1, 0.2];
  for (let z = -0.06; z < 1.03; z += 0.032) for (let y = 0.885; y < 1.37; y += 0.032) { const k = out.length, zz = z + kH(k, 51) * 0.02, yy = y + kH(k, 52) * 0.02;
    const top = 1.37 + (zz + 0.72) / 1.14 * 0.02 - Math.max(0, (zz - 0.42)) * (0.53 / 0.63); if (yy > top) continue;
    const dz = zz - I[2], dy = yy - I[1], dd = Math.hypot(dz, dy) + 0.05, sp = 0.6 + 1.6 / (1 + dd * 4) + kH(k, 53) * 0.8;
    out.push({ p: [-0.84, yy, zz], v: [(0.5 + kH(k, 54) * 1.6) * sp, dy / dd * sp * 0.9 + 0.5, dz / dd * sp * 1.1], s: 0.012 + kH(k, 55) * 0.03, w: 4 + kH(k, 56) * 14, ph: kH(k, 57) * 6.28 }); }
  KINO.shards = out; return out; }
function kSlow(gf) {   // the slow motion: the film's time since the blow (s) at frame gf — 12 % speed for 3 s, then back to real time
  const t0 = (gf - KIMPACT) / 30; if (t0 <= 0) return t0; const a = 3.0, k = 0.12; return t0 < a ? t0 * k : a * k + (t0 - a) * Math.min(1, k + (t0 - a) * 1.2); }
function kGlass(C, ex, gf) {   // the side window bursting: a white flash and a shake on the blow, cracks just before; then the chunks in slow motion —
  // first a few big ones (the pane breaking up), then all of them, smaller, tumbling and glinting
  const slow = kSlow(gf), Wc = mT(...KCAR0);
  if (slow > 0) { const sh = kShards(), g = -6.5, bp = Math.max(0, 1 - slow / 0.09);
    for (let i = 0; i < sh.length; i++) { const q = sh[i], big = i % 5 === 0; if (!big && kH(i, 58) < bp) continue;
      const t = slow, P = [q.p[0] + q.v[0] * t, q.p[1] + q.v[1] * t + 0.5 * g * t * t, q.p[2] + q.v[2] * t]; if (P[1] < 0.02) continue;
      const spin = Math.cos(q.ph + q.w * t), glint = spin > 0.85, col = glint ? [255, 244, 220] : spin > 0.2 ? [168, 208, 208] : spin > -0.4 ? [106, 154, 160] : [40, 70, 78];
      const s = kSq(C, mP(Wc, P), q.s * (0.55 + 0.45 * Math.abs(spin)) * (big ? 1 + 1.8 * bp : 1), col, 1, 0); if (s) ex.push(s); }
    const fl = Math.max(0, 1 - (gf - KIMPACT) / 4); if (fl > 0) { ex.push({ z: 0, fn: () => kRect(0, 0, KINO.W, KINO.H, [255, 248, 236], 0.85 * fl, 2) }); kCamShake(6 * fl, gf); } }
  else if (gf >= KIMPACT - 2) { const I = mP(Wc, [-0.84, 1.1, 0.2]); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + 0.3, r = 0.18 + kH(k, 61) * 0.2;
    const e = kSeg(C, I, mP(Wc, [-0.845, 1.1 + Math.sin(a) * r, 0.2 + Math.cos(a) * r]), [220, 240, 240], 0.9); if (e) { e.z -= 1; ex.push(e); } } } }
function kSmash(l, gf) {   // inside the car, the pane coming at us: the driver ducking away with his mouth open, the chunks flying past him into the lens
  const slow = kSlow(gf), u = Math.min(1, l / 168), Wc0 = mT(...KCAR0), C = kCam(mP(Wc0, vL([0.5, 1.2, 0.3], [0.4, 1.18, 0.22], kE(u))), mP(Wc0, [-0.8, 1.16, 0.12]), 60);
  const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [0, 0, 19], rainN: 150 }); kCarNow(S, gf);
  S.L.push({ p: mP(Wc0, [-0.55, 1.35, 0.35]), c: [150, 165, 175], r: 1.7 });   // the street's light through the hole: his face
  const hold = gf > KIMPACT + 2 ? KIMPACT + 2 + Math.floor(slow * 30) : gf; kPeople(S, Math.min(gf, hold));   // (the people slowed too)
  kGlass(C, ex, gf); if (l < 3) ex.push({ z: 0, fn: () => kRect(0, 0, KINO.W, KINO.H, [255, 248, 236], 0.45 * (1 - l / 3), 2) });   // (the cut on a flash)
  kShot(C, S, ex, gf); }
// ---- the tyre smoke: puffs left behind the rear wheels since frame f0
function kSmoke(C, gf, f0, now, dense = 1) { const out = [];
  for (let e = f0 - (f0 % 3); e <= now; e += 3) { const T = (e - KLAUNCH) / 30, st = e < KLAUNCH ? kCarState(KLAUNCH - 1) : kGetAt(T), M = kCarAt(st.x, st.z, st.yaw), age = (now - e) / 30;
    if (age > 3.2 || e < f0) continue; const slip = e < KLAUNCH ? 1 : Math.min(1, Math.abs(st.yaw) * 2.2 + (T < 1.4 ? 1 : 0)); if (slip < 0.15) continue;
    for (const sx of [-0.74, 0.74]) { const p = mP(M, [sx, 0.2, -1.35]), dr = [kH(e, sx > 0 ? 71 : 72) - 0.5, 0, kH(e, 73) - 0.5];
      const w = [p[0] + dr[0] * age * 1.5, 0.22 + age * 0.4, p[2] + dr[2] * age * 1.5 - age * 0.3], r = (0.22 + age * 0.55) * dense;
      const a = slip * Math.max(0, 0.13 - age * 0.04), g = 150 + 30 * kH(e, 74), pf = kPuff(C, w, r, [g, g * 0.94, g * 0.9], a); if (pf) out.push(pf); } }
  return out; }
function kGetaway(l, gf) {
  const st = kCarState(gf), lag = kCarState(gf - 14), cz = Math.min(Math.max(14.4, lag.z - 7.5), 44), cx = kLerp(2.4, lag.x * 0.7, Math.min(1, l / 40));
  const C = kCam([cx, 1.5 + Math.max(0, cz - 30) * 0.06, cz], [kLerp(cx, st.x, 0.8), 0.7, st.z + 1.5], 52);
  const S = kBaseScene(), ex = kStreet(S, C, gf, { near: [st.x, 0, st.z], lamps: 5 }); kCarNow(S, gf); kPeople(S, gf, { noDrab: true });
  kObj(S, kBinMesh(), kBinM(gf));
  const Mc = kCarAt(st.x, st.z, st.yaw, st.roll);
  for (const sx of [-0.65, 0.65]) { const g = kGlowAt(C, mP(Mc, [sx, 0.66, -2.24]), 0.32, [255, 40, 20], 0.9); if (g) ex.push(g); ex.push(...kRefl(C, mP(Mc, [sx, 0.66, -2.3]), [255, 40, 20], 0.5, 0.18)); }
  ex.push(...kSmoke(C, gf, KLAUNCH - 30, gf));
  if (gf >= KBIN_HIT && gf < KBIN_HIT + 40) { const t = (gf - KBIN_HIT) / 30; for (let i = 0; i < 30; i++) { const a = kH(i, 81) * 6.28, v = 1 + kH(i, 82) * 3;   // the rubbish
    const p = [KBIN0[0] + Math.cos(a) * v * t + 1.5 * t, 0.6 + (2.5 + kH(i, 83) * 2) * t - 4.9 * t * t, KBIN0[2] + Math.abs(Math.sin(a)) * v * t + 3 * t]; if (p[1] < 0.02) continue;
    const s = kSq(C, p, 0.07, i % 3 ? [220, 214, 190] : [222, 132, 40], 1, 0); if (s) ex.push(s); } }
  if (gf >= KKERB - 4 && gf < KKERB + 22) { const t = (gf - KKERB + 4) / 30; for (let i = 0; i < 36; i++) { const v = 1 + kH(i, 91) * 4, a = kH(i, 92) * 1.2;   // the kerb's sparks
    const st2 = kGetAt((KKERB - KLAUNCH) / 30), p = [st2.x - 0.9 - v * t * Math.sin(a), 0.1 + (1.5 + kH(i, 93) * 2) * t - 4.9 * t * t, st2.z - 1 - v * t * Math.cos(a)];
    if (p[1] < 0) continue; const s = kSq(C, p, 0.03, [255, 220 - i * 2, 120], 1, 2); if (s) ex.push(s); } }
  if (gf >= KBIN_HIT && gf < KBIN_HIT + 8) kCamShake(2.5, gf);
  kShot(C, S, ex, gf); }
// ---- N: the title drives in — FURKI in 3D pixel cubes skidding in from the right, smoke under them, the last one slams
const KTIT = { z: 31, s: 0.3, stag: 7, t0: 20, run: 26 };
let KLET = null;
function kLetters() { if (KLET) return KLET; KLET = [...'FURKI'].map((ch) => kVox(PIXF.glyph(ch).rows, KTIT.s, kc('8a4410'), { e: ke('3a1a06', 0.4), frontE: ke('ffb040', 0.62), front: kc('ffc860'), d: 0.3 })); return KLET; }   // (bright faces, dark sides: each letter's shape reads)
function kTitleLetter(i, l) {   // letter i's place at shot frame l: → { x, yaw, roll, arrived }
  const ta = KTIT.t0 + i * KTIT.stag, u = Math.max(0, Math.min(1, (l - ta) / KTIT.run)), x1 = -4.95 + i * 7 * KTIT.s, x0 = x1 + 16 - i * 0.8;   // (a two-cell gap: the U never touches the R)
  const e = 1 - (1 - u) ** 3, over = u >= 1 ? Math.sin(Math.min(1, (l - ta - KTIT.run) / 10) * Math.PI) * 0.12 * Math.exp(-(l - ta - KTIT.run) / 10) : 0;
  return { x: kLerp(x0, x1, e) - over, yaw: (1 - u) ** 2 * 0.9 * Math.sin(u * 7 + i) - over * 0.5, roll: (1 - u) * 0.18, u, ta }; }
function kTitle(l, gf) {
  const slam = KTIT.t0 + 4 * KTIT.stag + KTIT.run, since = l - slam, C = kCam([0, 1.55, 17.2 + Math.min(0, since) * 0.004], [0, 1.25, KTIT.z], 50);
  const S = kBaseScene({ fogK: 0.01 }), ex = kStreet(S, C, KLAUNCH + 240 + l, { near: [0, 0, 28] });
  S.L.push({ p: [0, 3.2, 20], c: [255 * 2.2, 200 * 2.2, 140 * 2.2], r: 18 });   // a key light on the title's front
  const L = kLetters();
  for (let i = 0; i < 5; i++) { const s = kTitleLetter(i, l); if (s.u <= 0) continue;
    kObj(S, L[i], mAll(mT(s.x + 0.8, 0, KTIT.z), mRy(s.yaw), mRz(s.roll * (s.u < 1 ? 1 : 0)), mT(-0.8, 0, 0)), { tint: since > 0 ? [1.15, 1.1, 1.05] : null });
    for (let e = Math.max(0, s.ta); e < Math.min(l, s.ta + KTIT.run + 8); e += 2) { const se = kTitleLetter(i, e), age = (l - e) / 30;   // its smoke
      for (const dx of [0.1, 1.4]) { const pf = kPuff(C, [se.x + dx + age * 0.6, 0.2 + age * 0.5, KTIT.z + 0.4 + (kH(e * 5 + i, 7) - 0.5) * 0.8], 0.25 + age * 0.6, [150, 142, 136], Math.max(0, 0.24 - age * 0.1) * (1 - se.u * 0.6)); if (pf) ex.push(pf); } } }
  if (since >= 0 && since < 3) ex.push({ z: 0, fn: () => kRect(0, 0, KINO.W, KINO.H, [255, 236, 200], 0.9 - since * 0.3, 2) });
  if (since >= 0 && since < 14) kCamShake(7 * (1 - since / 14), gf);
  if (since >= 0) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28, age = since / 30; if (age > 3) break;   // the dust ring of the slam
    const pf = kPuff(C, [Math.cos(a) * (1 + age * 4), 0.2 + age * 0.3, KTIT.z + Math.sin(a) * (0.6 + age * 2)], 0.3 + age * 0.5, [120, 110, 104], Math.max(0, 0.22 - age * 0.08)); if (pf) ex.push(pf); }
  kShot(C, S, ex, gf); }
// ---- the overlay: the letterbox, the typed opening, the film's credits over the action, the subtitles, the roll
const KCRED = [[100, 200, 'MICHAŁ KĄKOL I CLAUDE'], [205, 290, 'DUMNIE PREZENTUJĄ'], [395, 490, 'PAN ZDZISIEK I JEGO FURKA'], [515, 600, 'ORAZ DRAB']];
const KROLL = [['FURKI', 'big'], [kinoWersja(), 'r'], ['POMYSŁ, REŻYSERIA, TESTY', 'h'], ['MICHAŁ KĄKOL', 'n'], [''], ['KOD, GRAFIKA, DŹWIĘK', 'h'], ['CLAUDE', 'n'], [''],
  ['W ROLACH GŁÓWNYCH', 'h'], ['DRAB', 'n'], ['PAN ZDZISIEK', 'n'], ['FURKA PANA ZDZISKA (DO CZASU)', 'n'], [''],
  ['TESTOWALI NA KANAPIE', 'h'], ['RODZINA — NAJLEPSI TESTERZY ŚWIATA', 'n'], [''],
  ['OBRAZ', 'h'], ['WŁASNY SILNIK 3D: 320 X 200, 64 KOLORY', 'r'], ['DITHER BAYERA, KINESKOP W WEBGL', 'r'], ['POZY ODRYSOWANE Z ARKUSZY REFERENCYJNYCH', 'r'], ['NIEBO: FLUX.1 SCHNELL (APACHE-2.0)', 'r'], [''],
  ['MUZYKA', 'h'], ['„MIASTO GRZECHU” — MICHAŁ KĄKOL (SUNO)', 'r'], [KWYD.song, 'r'], ['ZAPASOWA: SYNTEZATOR W PRZEGLĄDARCE (WEBAUDIO)', 'r'], [''],
  ['CUDZE KLOCKI W GRZE — DZIĘKUJEMY', 'h'], ['ESPEAK NG: GŁOS KOMPUTERKA RADIA', 'r'], ['GPL-3.0, PORT EMSCRIPTEN: ECHOGARDEN', 'r'],
  ['CZCIONKI INTER, SPACE GROTESK, IBM PLEX MONO', 'r'], ['SIL OPEN FONT LICENSE 1.1 (FONTSOURCE)', 'r'], [''], ['LICENCJA', 'h'], [KWYD.lic, 'r'], [''],
  ['HOŁD DLA KINOWYCH INTR GIER Z LAT 90.', 'r'], ['ANI JEDNEJ ICH KLATKI — WSZYSTKO OD ZERA', 'r'], [''],
  ['ŻADEN PAN ZDZISIEK NIE UCIERPIAŁ', 'h'], ['PRZY KRĘCENIU TEGO FILMU', 'h'], ['(POZA DUMĄ)', 'r'], [''], [''], ['KONIEC?', 'big2'], ['NIE. TERAZ TY.', 'n']];
function kOver(gf, A) {
  const id = A && A.s.id, l = A ? A.l : 0, lb = id === 'oczy' ? 46 : id === 'napisy' || id === 'napis' ? 0 : 20;
  if (lb) { kORect(0, 0, KINO.W, lb, 0); kORect(0, KINO.H - lb, KINO.W, lb, 0); }
  if (id === 'napis') { const L1 = '> MIASTO NAD ZATOKĄ', L2 = '> 02:47, SKRZYŻOWANIE PRZY MONOPOLOWYM', n = Math.floor(l * 1.1);
    kTxt(L1.slice(0, n), 24, 84, 1, 27); kTxt(L2.slice(0, Math.max(0, n - L1.length - 4)), 24, 98, 1, 27);
    const cx = n <= L1.length ? 24 + kTxtW(L1.slice(0, n), 1) + 2 : 24 + kTxtW(L2.slice(0, Math.max(0, n - L1.length - 4)), 1) + 2, cy = n <= L1.length + 4 ? 84 : 98;
    if (Math.floor(l / 8) % 2) kORect(cx, cy, 5, 7, 27); }
  for (const [a, b, s] of KCRED) if (gf >= a && gf < b) { const k = gf - a, lv = Math.min(16, k * 1.4, (b - gf) * 1.4);
    kTxtC(s, KINO.H - 40, 2, 29, Math.floor(lv), 0); }
  if (id === 'tytul') { const slam = KTIT.t0 + 4 * KTIT.stag + KTIT.run, since = l - slam; if (since > 24) { const s = 'MIASTO ŚPI. TY NIE.', n = Math.floor((since - 24) * 0.7);
    kTxtC(s.slice(0, n), KINO.H - 38, 1, 28, 16, 0); } }
  if (id === 'zdzisiek' && l > 34) { const s = '— A MIAŁEM JESZCZE DWIE RATY…'; kTxtC(s.slice(0, Math.floor((l - 34) * 0.9)), KINO.H - 34, 1, 61, 16, 0); }
  if (id === 'napisy') { const top = KINO.H + 10 - l * (kRollH() + KINO.H - 168) / A.s.n; let y = top;   // (D1976: kRollH, view_kino.js)
    for (const [s, k] of KROLL) { const px = k === 'big' ? 5 : k === 'big2' ? 3 : 1, idx = k === 'h' ? 26 : k === 'r' ? 24 : k === 'big' || k === 'big2' ? 28 : 61, h = px * 7 + (k === 'h' ? 3 : 5);
      if (s && y > -60 && y < KINO.H + 10) kTxtC(s, Math.round(y), px, idx, 16, 0); y += k ? h + (px > 2 ? 6 : 0) : 8; }
    if (y < KINO.H * 0.55) { /* (the end: the last lines held) */ } }
  if (gf < 60 && KINO.st) kTxtC(kinoHint(), KINO.H - 9, 1, 13, 16, -1); }
// ---- the score: a tracker's few voices, by the film's frame (16ths at 112.5 bpm: 4 frames a step, 64 a bar)
const KCH = { Am: [57, 60, 64], F: [53, 57, 60], G: [55, 59, 62], E: [52, 56, 59], Dm: [50, 53, 57], C: [48, 52, 55] };
function kScore(from, to, emit) {
  for (let f = from; f < to; f++) { const st = f >> 2, on = (f & 3) === 0, s16 = st & 15, bar = st >> 4;
    if (f === 1) emit(f, 'rain', { len: 54, v: 1 });
    if (f < 75 && f % 3 === 0 && f > 4 && f < 70) emit(f, 'type');
    if (on && f >= 75 && f < 790) { const ch = ['Am', 'F', 'Am', 'E'][bar % 4], root = KCH[ch][0] - 24;
      if (s16 === 0 || s16 === 6 || s16 === 8 || s16 === 14) emit(f, 'bass', { n: s16 === 8 ? root + 12 : root, len: 0.22, cut: 300 + (f > 500 ? 200 : 0) });
      if (s16 % 4 === 2) emit(f, 'hat', { v: 0.6 });
      if (s16 === 0) emit(f, 'pad', { ch: KCH[ch], len: 2.0, v: 0.8 });
      if (f >= 500 && (s16 === 0 || s16 === 10)) emit(f, 'kick', { v: 0.7 }); }
    if (f >= 500 && f < 690 && on && [588, 596, 556, 564, 524, 532].includes(f - (f % 4))) emit(f, 'noise', { f: 300, q: 1, len: 0.08, g: 0.2 });   // footsteps
    if (f === 588) emit(f, 'noise', { f: 900, q: 0.7, len: 0.35, g: 0.35 });   // the splash
    if (on && f >= 690 && f < KIMPACT) { if (s16 === 0 || s16 === 3) emit(f, 'kick', { v: 1 }); emit(f, 'bass', { n: 33, len: 0.1, cut: 200 }); }
    if (f === 800) emit(f, 'noise', { f: 400, f2: 2400, q: 2, len: 0.5, g: 0.12, a: 0.4 });
    if (f === KIMPACT) { emit(f, 'boom', { f: 90, len: 1.6 }); emit(f, 'noise', { f: 3500, q: 0.5, len: 1.2, g: 0.6 }); emit(f, 'noise', { f: 6500, q: 1, len: 2.5, g: 0.25 }); }
    if (f > KIMPACT && f < KIMPACT + 150 && kH(f, 5) < 0.18) emit(f, 'tink', { f: 2200 + kH(f, 6) * 4000, len: 0.4, v: 0.8 });
    if (f === 1004) emit(f, 'yelp', { f: 760, f2: 300, len: 0.9 }); if (f === 1054) { emit(f, 'kick', { v: 1 }); emit(f, 'noise', { f: 700, q: 0.6, len: 0.4, g: 0.4 }); }
    if (on && f >= 990 && f < 1200 && s16 % 8 === 0) emit(f, 'bass', { n: 33, len: 0.4, cut: 180 });
    if (f === 1120) emit(f, 'engine', { f: 42, len: 3.0, v: 0.8 });
    if (f === 1154) { emit(f, 'kick', { v: 1.1 }); emit(f, 'noise', { f: 260, q: 1, len: 0.3, g: 0.5 }); }   // the door slams
    if (f === 1225 || f === 1252) emit(f, 'tink', { f: 1200, len: 0.15, v: 2 });
    if (f === 1252) emit(f, 'engine', { f: 48, f2: 170, len: 3.5, v: 1 });
    if (f === 1290) emit(f, 'screech', { f: 2200, len: 2.0, v: 1.1 });
    if (f === KLAUNCH) { emit(f, 'engine', { f: 120, f2: 210, len: 4, v: 1 }); emit(f, 'screech', { f: 2500, len: 1.6, v: 1 }); }
    if (f === KLAUNCH + 55) emit(f, 'screech', { f: 2000, len: 1.2, v: 0.9 });
    if (f === Math.round(KBIN_HIT)) { emit(f, 'noise', { f: 500, q: 0.8, len: 0.5, g: 0.6 }); emit(f, 'tink', { f: 420, len: 0.5, v: 4 }); emit(f, 'tink', { f: 610, len: 0.4, v: 3 }); }
    if (f === Math.round(KKERB)) emit(f, 'noise', { f: 3800, q: 1.5, len: 0.6, g: 0.35 });
    if (f === KLAUNCH + 120) emit(f, 'engine', { f: 160, f2: 90, len: 3, v: 0.6 });
    if (on && f >= 1252 && f < 1590) { const b2 = (st - (1252 >> 2)) >> 4, ch = ['Am', 'F', 'G', 'E'][b2 % 4], root = KCH[ch][0] - 24;
      if (s16 % 4 === 0) emit(f, 'kick'); if (s16 === 4 || s16 === 12) emit(f, 'snare'); emit(f, 'hat', { v: s16 % 2 ? 0.4 : 0.8 });
      emit(f, 'bass', { n: root + (s16 % 4 === 2 ? 12 : 0), len: 0.12, cut: 700 });
      if (f >= 1350) emit(f, 'lead', { n: KCH[ch][[0, 1, 2, 1][s16 % 4]] + 12 + (s16 >= 8 ? 12 : 0), len: 0.1, v: 0.8 }); }
    const T0 = 1590, slam = T0 + KTIT.t0 + 4 * KTIT.stag + KTIT.run;
    for (let i = 0; i < 5; i++) { const a = T0 + KTIT.t0 + i * KTIT.stag; if (f === a) emit(f, 'screech', { f: 1800 + i * 200, len: 0.7, v: 0.7 }); if (f === a + KTIT.run && i < 4) emit(f, 'kick', { v: 0.8 }); }
    if (f === slam) { emit(f, 'boom', { f: 70, len: 2.2 }); emit(f, 'noise', { f: 5000, q: 0.4, len: 2.8, g: 0.35 }); emit(f, 'snare', { v: 1.3 }); emit(f, 'kick', { v: 1.2 }); }
    if (on && f > slam && f < 1800) { const s2 = (f - slam) >> 2, b3 = s2 >> 4, ch = ['Am', 'F', 'G', 'E'][b3 % 4];
      if ((s2 & 15) % 4 === 0) emit(f, 'kick', { v: 0.8 }); if ((s2 & 15) === 4 || (s2 & 15) === 12) emit(f, 'snare', { v: 0.8 });
      emit(f, 'bass', { n: KCH[ch][0] - 24 + ((s2 & 3) === 2 ? 12 : 0), len: 0.12, cut: 800 }); if ((s2 & 15) === 0) emit(f, 'pad', { ch: KCH[ch].map((n) => n + 12), len: 2, v: 0.7 }); }
    if (f === 1800) emit(f, 'rain', { len: 4.2, v: 1 });
    if ([1872, 1890, 1908].includes(f)) emit(f, 'lead', { n: [55, 54, 53][(f - 1872) / 18], len: f === 1908 ? 1.0 : 0.5, v: 1.2 });   // a sad horn: wah, wah, waaah
    if (f >= 1920 && on) { const s3 = (f - 1920) >> 2, b4 = s3 >> 4, ch = ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'E', 'E'][b4 % 8], m = s3 & 15;
      if (m === 0) emit(f, 'pad', { ch: KCH[ch], len: 2.1, v: 0.9 }); if (m === 0 || m === 10) emit(f, 'bass', { n: KCH[ch][0] - 12, len: 0.4, cut: 500 });
      if (m === 4 || m === 12) emit(f, 'hat', { v: 0.5 }); if (m % 4 === 0 && f > 1984) emit(f, 'lead', { n: KCH[ch][(m >> 2) % 3] + 12, len: 0.3, v: 0.55 });
      if (f % 1600 === 1920 % 1600 && f > 1920) emit(f, 'rain', { len: 50, v: 0.6 }); } } }
const KFILM = { shots: KSHOTS, over: kOver, score: kScore };
