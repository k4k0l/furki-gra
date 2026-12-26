// @furki rank=1760 view
// furki — Z304 / Z307 (D268, D269, OWN): the farm animals' deaths and the pigs drawn, top-down from primitives, original art. All of it is drawn
// from each animal's own state (animals_gore.js: st 'dead' with a.gore — its style and the step it died on; st 'burn'), so the network guest,
// who gets that state in the frame (animals.js zooFrame / zooApply), draws the same pool, parts and feathers as the host:
// - a corpse's pool of blood (the walkers' colour, MAT.blood) spreading for a few seconds — a cow's and a horse's three times a walker's;
// - by its style: lying on its side, legs stiff (a car, the bullets: their wounds); run over fast — a bloody mash with its smear ahead of the
//   corpse, as long as a walker's (GORE.smearK, longer for the big ones), the body squashed, its insides out; a blast — the parts fly out radially
//   (as the walkers' gibs, GORE: 14 steps, slowing) and lie; burnt — a charred carcass, embers dying;
// - hens and ducks: a puff of feathers drifting down round the body (their own colours; burnt — grey);
// - an animal on fire: flames over it while it dashes about;
// - the pigs (pink, spotted, a dark one, a muddy one): wallowing on their side and rolling, rooting with the snout, curly tails; their wallows —
//   round puddles of wet mud, dark and glossy in any weather (the village's mud colour at its wettest, view_wies.js).
// Drawing only: nothing here is read by the simulation. Sounds: the pig's grunt and the death squeal (view_animals.js zooPlay).
const GOREV = { seed: 5304, fly: 14, puff: 40 };
const zgH = (a, k, j) => u01(h32(GOREV.seed, a.id, k, j));
Object.assign(ZLOOK, { pig: [['#f0b8a8', '#d98f86'], ['#eaa898', '#6a4636'], ['#b98d74', '#3e2c22'], ['#e8b3a3', '#7a5a3e']] });
Object.assign(ZBIG, { pig: 1.1 });
ZOOSND.push('oink', 'squeal');
ZDRAW.pig = function (g, s, a, c, mv) {   // a pig: a pink barrel, ears, a snout with two nostrils, a curly tail; mud on it; on its side in the wallow
  const [b, d] = zLook(a), w = a.st === 'wallow', mud = 'rgba(86,62,38,0.55)';
  if (w) { g.rotate(Math.sin(c * 0.045 + a.id * 1.3) * 0.35); zBlob(g, 0, 0, 0.12 * s, 0.17 * s, b);
    g.strokeStyle = d; g.lineWidth = Math.max(1, 0.025 * s); g.beginPath();
    for (const v of [-0.09, 0.08]) { g.moveTo(0.1 * s, v * s); g.lineTo(0.17 * s, (v + 0.02) * s); } g.stroke(); }   // (legs out to the side)
  else { zLegs(g, s, a, c, 0.06, 0.1, d, mv, 1); zBlob(g, 0, 0, 0.095 * s, 0.165 * s, b); }
  if (a.v === 1 || a.v === 2) for (let i = 0; i < 3; i++) zBlob(g, (zgH(a, 1, i) - 0.5) * 0.12 * s, (zgH(a, 2, i) - 0.5) * 0.22 * s, 0.03 * s, 0.04 * s, d);
  zBlob(g, 0, 0.07 * s, 0.085 * s, 0.07 * s, mud); if (w || a.v === 3) zBlob(g, 0.02 * s, -0.03 * s, 0.07 * s, 0.09 * s, mud);   // (mud on its back end; a wallower all over)
  const root = a.st === 'root' ? Math.max(0, Math.sin(c * 0.3 + a.id)) * 0.015 : 0, hy = -0.17 - root;
  zBlob(g, 0, hy * s, 0.07 * s, 0.06 * s, b); g.fillStyle = d;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 0.03 * s, (hy + 0.01) * s); g.lineTo(k * 0.08 * s, (hy + 0.04) * s); g.lineTo(k * 0.06 * s, (hy - 0.03) * s); g.fill(); }
  zBlob(g, 0, (hy - 0.055) * s, 0.032 * s, 0.024 * s, '#e79a8c'); g.fillStyle = '#7a3a34';
  for (const k of [-1, 1]) g.fillRect((k * 0.011 - 0.004) * s, (hy - 0.06) * s, Math.max(1, 0.008 * s), Math.max(1, 0.01 * s));
  g.strokeStyle = b; g.lineWidth = Math.max(1, 0.014 * s); g.beginPath(); g.arc(0.012 * s, 0.185 * s, 0.018 * s, Math.PI, Math.PI * 2.7); g.stroke(); };
function drawWallows(R) {   // view_animals.js drawZoo, under the animals: each wallow a glossy puddle of mud, a ragged rim, clods and a sheen
  const Z = ZOOMAP; if (!Z || !Z.wallows) return; const { X, Y, sc } = R;
  for (const w of Z.wallows) { if (w.x + w.r < R.vx0 || w.x - w.r > R.vx1 || w.y + w.r < R.vy0 || w.y - w.r > R.vy1) continue; const cx = X(w.x), cy = Y(w.y);
    g.fillStyle = 'rgba(104,80,52,0.9)'; g.beginPath();
    for (let k = 0; k < 14; k++) { const t = k / 14 * Math.PI * 2, r = w.r * (1.06 + 0.1 * Math.sin(k * 2.3 + w.x)); g.lineTo(cx + Math.sin(t) * r * sc, cy + Math.cos(t) * r * 0.9 * sc); }
    g.closePath(); g.fill(); zBlob(g, cx, cy, w.r * 0.9 * sc, w.r * 0.8 * sc, 'rgba(66,48,30,0.95)');
    zBlob(g, cx - w.r * 0.3 * sc, cy - w.r * 0.25 * sc, w.r * 0.35 * sc, w.r * 0.14 * sc, 'rgba(214,196,160,0.16)');
    for (let k = 0; k < 6; k++) { const t = u01(h32(GOREV.seed, Math.round(w.x * 10), k)) * Math.PI * 2, r = w.r * (0.98 + 0.12 * u01(h32(GOREV.seed, Math.round(w.y * 10), k)));
      zBlob(g, cx + Math.sin(t) * r * sc, cy + Math.cos(t) * r * 0.9 * sc, 0.05 * sc, 0.035 * sc, 'rgba(84,62,40,0.9)'); } } }
function zooFlames(g, s, a, c) {   // over a burning animal (in its own frame): flickering tongues of fire, bigger on a big one
  const k = (AGORE.K[a.k] && AGORE.K[a.k].m >= 2 ? 1.6 : 1) * (ZK[a.k].r / 0.13);
  for (let i = 0; i < 4; i++) { const f = Math.sin(c * 0.9 + i * 1.7) * 0.5 + 0.5, x = (i - 1.5) * 0.05 * k, y = (i % 2 ? -0.04 : 0.05) * k;
    zBlob(g, x * s, y * s, (0.045 + 0.02 * f) * k * s, (0.07 + 0.03 * f) * k * s, i % 2 ? 'rgba(255,140,30,0.8)' : 'rgba(255,214,90,0.75)'); } }
function drawZooDead(R, zoo) {   // view_animals.js drawZoo, before the living: each corpse in view — its pool, its smear, its parts, its feathers
  const { X, Y, sc } = R, c = W.cycle + R.alpha;
  for (const a of zoo.list) { if (a.hid || a.st !== 'dead' || !a.gore) continue; if (a.x < R.vx0 - 2 || a.x > R.vx1 + 2 || a.y < R.vy0 - 2 || a.y > R.vy1 + 2) continue;
    const G = AGORE.K[a.k], st = GSTY[a.gore.s] || 'body', age = Math.max(0, c - a.gore.c), s = sc * (ZBIG[a.k] || 1), h = a.h * D2R;
    if (st === 'ash' && typeof drawBeastAsh === 'function') { const [b, d] = zLook(a); g.save(); g.translate(X(a.x), Y(a.y)); g.rotate(h);   // Z360 (D571): the ray — ash, no pool
      drawBeastAsh(g, a.px ?? a.x, a.py ?? a.y, ZK[a.k].r * (ZBIG[a.k] || 1), b, d || '#2e2a26', a.gore.c, sc, c); g.restore(); continue; }
    const grow = Math.min(1, 0.25 + age / (G.m >= 2 ? 160 : 90)), pr = G.pool * grow * (st === 'burnt' ? 0.4 : st === 'run' || st === 'burst' ? 1.25 : 1);
    g.save(); g.translate(X(a.x), Y(a.y)); g.rotate(h);
    g.fillStyle = MAT.blood; g.globalAlpha = 0.82; g.beginPath(); g.ellipse(0, 0, pr * 0.8 * sc, pr * (st === 'run' ? 1.5 : 1.05) * sc, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.5; zBlob(g, pr * 0.1 * sc, -pr * 0.1 * sc, pr * 0.45 * sc, pr * 0.55 * sc, '#5e0c0a'); g.globalAlpha = 1;
    if (st === 'run') zooSmear(g, sc, G, a);
    if (st === 'burst') zooParts(g, sc, G, a, age); else if (st === 'run') zooMash(g, s, G, a); else if (st === 'burnt') zooCharred(g, s, a, age); else zooLying(g, s, a, st);
    if (G.feathers) zooFeathers(g, sc, G, a, age, st);
    g.restore(); } }
function zooSmear(g, sc, G, a) {   // run over fast: the smear ahead of the corpse, along the car's way (as the walkers' smear, longer for the big ones)
  const L = Math.min(GORE.smearMax * (G.m >= 2 ? 1.8 : G.m ? 1.3 : 0.6), 0.4 + G.pool * GORE.smearK * 0.7), wd = 0.08 + G.pool * 0.45; g.lineCap = 'round';
  g.strokeStyle = '#a81a16'; g.globalAlpha = 0.75; g.lineWidth = wd * sc; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * sc); g.stroke();
  g.lineWidth = wd * 0.45 * sc; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(0, -L * sc); g.lineTo(0, -L * 1.35 * sc); g.stroke(); g.globalAlpha = 1;
  for (let k = 0; k < 4; k++) zBlob(g, (zgH(a, 3, k) - 0.5) * wd * 1.6 * sc, -zgH(a, 4, k) * L * sc, 0.025 * sc, 0.03 * sc, '#b02020'); }
function zooMash(g, s, G, a) {   // the bloody mash: the body flattened and split, its insides out
  const [b] = zLook(a), r = ZK[a.k].r; g.save(); g.scale(1.45, 0.75); zBlob(g, 0, 0.05 * s, r * 0.75 * s, r * 0.9 * s, b); g.restore();
  zBlob(g, 0, -r * 0.5 * s, r * 0.6 * s, r * 0.5 * s, b);
  for (let k = 0; k < 6; k++) zBlob(g, (zgH(a, 5, k) - 0.5) * r * 2.2 * s, (zgH(a, 6, k) - 0.5) * r * 2.4 * s, (0.2 + 0.25 * zgH(a, 7, k)) * r * s, (0.15 + 0.2 * zgH(a, 8, k)) * r * s,
    k % 3 ? '#8a1010' : '#c86a6a');
  g.strokeStyle = '#c86a6a'; g.lineWidth = Math.max(1, r * 0.12 * s); g.beginPath(); g.moveTo(-r * 0.6 * s, 0);
  g.bezierCurveTo(-r * 0.2 * s, r * 0.5 * s, r * 0.3 * s, -r * 0.5 * s, r * 0.8 * s, r * 0.2 * s); g.stroke(); }
function zooParts(g, sc, G, a, age) {   // a blast: the parts flew out (fast, slowing — 14 steps as the walkers' gibs) and lie; a charred middle
  const [b] = zLook(a), r = ZK[a.k].r, u = Math.min(1, age / GOREV.fly), e = 1 - Math.pow(0.82, GOREV.fly * u), far = (G.m >= 2 ? 1.7 : G.m ? 1.2 : 0.7) / (1 - Math.pow(0.82, GOREV.fly));
  zBlob(g, 0, 0, r * 0.6 * sc, r * 0.7 * sc, '#2a1a12'); zBlob(g, r * 0.15 * sc, 0, r * 0.35 * sc, r * 0.4 * sc, '#8a1010');
  for (let k = 0; k < G.bits; k++) { const t = (zgH(a, 9, k) - 0.5) * 1.6 + (k % 2 ? Math.PI : 0), d = e * far * (0.35 + 0.65 * zgH(a, 10, k)), z = (0.25 + 0.3 * zgH(a, 11, k)) * r;
    const x = Math.sin(t) * d * sc, y = -Math.cos(t) * d * sc;
    zBlob(g, x * 1.1, y * 1.1, z * 1.3 * sc, z * 1.1 * sc, 'rgba(150,20,16,0.7)'); zBlob(g, x, y, z * sc, z * 0.75 * sc, k % 3 ? b : '#b02020'); } }
function zooCharred(g, s, a, age) {   // burnt: a black carcass, its outline still the animal's, embers dying out
  const r = ZK[a.k].r, L = r * (a.k === 'hen' || a.k === 'duck' ? 1.2 : 1.5); zBlob(g, 0, 0, r * 0.7 * s, L * s, '#231a14'); zBlob(g, 0, -L * 0.95 * s, r * 0.4 * s, r * 0.45 * s, '#2c2018');
  g.strokeStyle = '#3d2c20'; g.lineWidth = Math.max(1, r * 0.1 * s); g.beginPath(); for (const v of [-0.4, 0, 0.4]) { g.moveTo(-r * 0.5 * s, v * L * s); g.lineTo(r * 0.5 * s, (v + 0.1) * L * s); }
  g.stroke(); const ember = Math.max(0, 1 - age / 240); if (ember > 0) for (let k = 0; k < 4; k++) zBlob(g, (zgH(a, 12, k) - 0.5) * r * s, (zgH(a, 13, k) - 0.5) * L * 1.6 * s,
    0.02 * s, 0.02 * s, `rgba(255,${Math.round(120 + 60 * Math.sin(age * 0.3 + k))},40,${(ember * 0.9).toFixed(2)})`); }
function zooLying(g, s, a, st) {   // a car, the bullets: on its side, legs stiff out; the wounds
  const r = ZK[a.k].r, [b, d] = zLook(a), leg = a.k === 'hen' || a.k === 'duck' ? '#e0a63a' : a.k === 'horse' || a.k === 'cow' ? '#3a302a' : d;
  g.strokeStyle = leg; g.lineWidth = Math.max(1, r * (a.k === 'hen' || a.k === 'duck' ? 0.12 : 0.22) * s); g.beginPath();
  for (const v of [-0.55, -0.35, 0.4, 0.6]) { g.moveTo(r * 0.3 * s, v * r * 1.3 * s); g.lineTo(r * 1.1 * s, (v * 1.3 + 0.15) * r * 1.3 * s); } g.stroke();
  g.save(); g.rotate(0.12); ZDRAW[a.k](g, s, { ...a, st: a.k === 'dog' ? 'sleep' : a.k === 'pig' ? 'wallow' : 'lie' }, 0, 0); g.restore();
  for (let k = 0; k < (st === 'shot' ? AGORE.K[a.k].hp : 1); k++) zBlob(g, (zgH(a, 14, k) - 0.5) * r * s, (zgH(a, 15, k) - 0.5) * r * 1.6 * s, r * 0.18 * s, r * 0.16 * s, '#8a1010'); }
function zooFeathers(g, sc, G, a, age, st) {   // a hen's, a duck's: a puff of feathers that drifts out and settles round it
  const [b, d] = zLook(a), u = Math.min(1, age / GOREV.puff), e = 1 - (1 - u) * (1 - u), far = st === 'burst' ? 0.9 : st === 'run' ? 0.55 : 0.32;
  for (let k = 0; k < G.feathers; k++) { const t = zgH(a, 16, k) * Math.PI * 2, dd = e * far * (0.3 + 0.7 * zgH(a, 17, k)), sw = (1 - u) * Math.sin(age * 0.25 + k) * 0.04;
    g.save(); g.translate((Math.sin(t) * dd + sw) * sc, -Math.cos(t) * dd * sc); g.rotate(t + age * 0.05 * (1 - u));
    g.fillStyle = st === 'burnt' ? '#5a5550' : k % 3 ? b : d; g.fillRect(-0.012 * sc, -0.026 * sc, Math.max(1, 0.024 * sc), Math.max(1, 0.052 * sc)); g.restore(); } }
