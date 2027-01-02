// @furki rank=1750 view
// furki — Z299 (D241, OWN): the farm animals drawn (animals.js: where they are and what they do), top-down from primitives, original art:
// the pens' gates (a brace over their rail) and water troughs, the kennels with their dogs on chains, cows (white with black patches, a red-brown
// one, a pied brown one), sheep (fleece as a cloud of curls, a black one now and then), horses (chestnut, bay, grey, black), hens (white, brown,
// speckled; the farm's rooster with his tail), dogs, ducks (the drake's green head, the duck's brown) with their V-wakes; the ducks in the air
// by the clock (duckAir: the run over the water, the climb out, the way back down) and the sky's flock as ducks (view_sky.js flockAt → duckFlock).
// Drawing only: nothing here is read by the simulation. The network guest draws its copy (replicate.mjs zooApply; a.hid — out of his view).
const ZLOOK = {
  cow: [['#f1ede4', '#2a2521', '#e0a9a2'], ['#8c4a2b', '#f2ebdf', '#d79a92'], ['#efe7db', '#6b3f24', '#e2aaa2'], ['#3a312b', '#f1ece4', '#c98f8a']],
  sheep: [['#ece6d6', '#2e2824'], ['#e4dccb', '#3a322c'], ['#efe9dc', '#4a3d33'], ['#3b3430', '#1f1a17']],
  horse: [['#8a4b2a', '#3a2216'], ['#5c3520', '#1d140f'], ['#bdb6aa', '#6c665e'], ['#2c2420', '#121010']],
  hen: [['#f5f1e8', '#d8cfbf'], ['#b4652f', '#7a3f1c'], ['#d9b27c', '#a77c48'], ['#3c3632', '#7d7068']],
  dog: [['#c99a5c', '#3c2818'], ['#2e2620', '#a07850'], ['#e2d5bd', '#6a5038'], ['#7a5232', '#2a1a10']],
  duck: [['#8a6a45', '#5f4a30'], ['#bdb7ab', '#2f6b3a'], ['#8f7050', '#5f4a30'], ['#c2bcb0', '#2f6b3a']] };
function drawZoo(R) {   // render.js, before the actors (cars and people drawn over them)
  if (typeof ANIM === 'undefined' || !ZOOMAP || !W) return; const { X, Y, sc, proj, vis } = R, Z = ZOOMAP;
  for (const q of CITYDECOR) if (q.gate && vis(q)) zooGate(g, proj, sc, q);
  for (const p of Z.pens) { const t = troughOf(p); if (vis(t)) zooTrough(g, proj, sc, t); }
  const zoo = W.zoo; if (zoo) for (const a of zoo.list) if (a.k === 'dog') { const H = zoo.homes[a.home]; if (a.hid || !vis({ x0: H.K.x - 2, x1: H.K.x + 2, y0: H.K.y - 2, y1: H.K.y + 2 })) continue;
    zooChain(g, X, Y, sc, H.K, lerp(a.px, a.x, R.alpha), lerp(a.py, a.y, R.alpha), ZOOMAP.chain); }
  for (const K of Z.kennels) if (vis({ x0: K.x - 0.5, x1: K.x + 0.5, y0: K.y - 0.5, y1: K.y + 0.5 })) zooKennel(g, proj, sc, K);
  if (typeof drawWallows === 'function') drawWallows(R);   // Z307: the pigs' mud (view_animals_gore.js)
  if (!zoo) return; const c = W.cycle + R.alpha; if (typeof drawZooDead === 'function') drawZooDead(R, zoo);   // Z304: the corpses, under the living
  for (const a of zoo.list) { if (a.hid || a.st === 'air' || a.st === 'dead') continue; const x = lerp(a.px ?? a.x, a.x, R.alpha), y = lerp(a.py ?? a.y, a.y, R.alpha);
    if (x < R.vx0 - 1 || x > R.vx1 + 1 || y < R.vy0 - 1 || y > R.vy1 + 1) continue; const mv = Math.hypot(a.x - (a.px ?? a.x), a.y - (a.py ?? a.y));
    const s = sc * (ZBIG[a.k] || 1); g.fillStyle = 'rgba(14,10,6,0.28)'; g.beginPath();   // (the small ones drawn bigger than life: ZBIG)
    g.ellipse(X(x) + 0.035 * s, Y(y) + 0.035 * s, ZK[a.k].r * 0.8 * s, ZK[a.k].r * 0.55 * s, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(X(x), Y(y)); g.rotate(a.h * D2R); ZDRAW[a.k](g, s, a, c, mv); if (a.st === 'burn') zooFlames(g, s, a, c); g.restore(); } }
const ZBIG = { hen: 1.6, duck: 1.6, dog: 1.15 };   // (a hen 0.1 b long is 9 px at the game's zoom — drawn 1.6 times its size to be seen)
const troughOf = (p) => { const [s, at] = p.gate || ['S', (p.x0 + p.x1) / 2], hz = s === 'N' || s === 'S', o = s === 'N' || s === 'E' ? -0.7 : 0.7;   // (inside, by the gate)
  const cx = hz ? at + 1.6 : (s === 'W' ? p.x0 : p.x1) + o, cy = hz ? (s === 'S' ? p.y0 : p.y1) + o : at + 1.6;
  return hz ? { x0: cx - 0.45, x1: cx + 0.45, y0: cy - 0.12, y1: cy + 0.12 } : { x0: cx - 0.12, x1: cx + 0.12, y0: cy - 0.45, y1: cy + 0.45 }; };
function zooTrough(g, proj, sc, t) {   // a wooden water trough on the grass
  const P = (z, m) => [[t.x0 + m, t.y0 + m], [t.x1 - m, t.y0 + m], [t.x1 - m, t.y1 - m], [t.x0 + m, t.y1 - m]].map(([x, y]) => proj(x, y, z));
  const poly = (Q, col) => { g.fillStyle = col; g.beginPath(); for (const p of Q) g.lineTo(...p); g.closePath(); g.fill(); };
  poly(P(0.12, 0), '#7a5a3a'); poly(P(0.13, 0.05), '#4f7f98'); g.fillStyle = 'rgba(220,240,250,0.35)'; const [a, b] = proj(t.x0 + 0.1, t.y0 + 0.08, 0.13);
  g.fillRect(a, b - Math.max(1, sc * 0.02), Math.max(1, sc * 0.12), Math.max(1, sc * 0.02)); }
function zooGate(g, proj, sc, q) {   // a pen's gate: a frame of light planks across the opening, a diagonal brace, two thick posts (down with the rail: nothing)
  if (typeof fenceState === 'function') { const F = fenceState(q); if (F && F.down) return; }
  const hz = q.y1 - q.y0 < q.x1 - q.x0, t = 0.05, P = (u, v, z) => proj(hz ? u : q.x0 + v, hz ? q.y0 + v : u, z), a = hz ? q.x0 : q.y0, b = hz ? q.x1 : q.y1;
  g.fillStyle = '#b8935f'; g.beginPath(); for (const [u, v] of [[a, -t], [b, -t], [b, t], [a, t]]) g.lineTo(...P(u, v, 0.4)); g.closePath(); g.fill();
  g.strokeStyle = '#7a5a36'; g.lineWidth = Math.max(1, sc * 0.016); g.beginPath();
  for (let k = 1; k < 4; k++) { const u = a + (b - a) * k / 4; g.moveTo(...P(u, -t, 0.4)); g.lineTo(...P(u, t, 0.4)); }
  g.moveTo(...P(a, -t, 0.4)); g.lineTo(...P(b, t, 0.4)); g.stroke(); g.fillStyle = '#5a4028';
  for (const u of [a, b]) { const [x, y] = P(u, 0, 0.56), r = Math.max(2, sc * 0.05); g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
function zooKennel(g, proj, sc, K) {   // a kennel: plank walls, a pitched roof with its ridge across the door, the dark door looking at the yard
  const a = K.h * D2R, f = [Math.sin(a), Math.cos(a)], s = [f[1], -f[0]], hw = 0.17, hd = 0.2, pt = (u, v, z) => proj(K.x + s[0] * u + f[0] * v, K.y + s[1] * u + f[1] * v, z);
  const poly = (Q, col) => { g.fillStyle = col; g.beginPath(); for (const p of Q) g.lineTo(...p); g.closePath(); g.fill(); };
  poly([pt(-hw, hd, 0.3), pt(hw, hd, 0.3), pt(hw, -hd, 0.3), pt(-hw, -hd, 0.3)], '#7b5634');
  poly([pt(-hw - 0.03, hd + 0.03, 0.3), pt(0, hd + 0.03, 0.42), pt(0, -hd - 0.03, 0.42), pt(-hw - 0.03, -hd - 0.03, 0.3)], '#5c3f27');
  poly([pt(hw + 0.03, hd + 0.03, 0.3), pt(0, hd + 0.03, 0.42), pt(0, -hd - 0.03, 0.42), pt(hw + 0.03, -hd - 0.03, 0.3)], '#6d4a2e');
  const [dx, dy] = pt(0, hd + 0.005, 0.12); g.fillStyle = '#1b130c'; g.beginPath(); g.arc(dx, dy, Math.max(1.5, sc * 0.065), 0, Math.PI * 2); g.fill();
  g.fillStyle = '#9b9690'; g.beginPath(); const [bx, by] = pt(0.34, hd - 0.05, 0); g.ellipse(bx, by, sc * 0.06, sc * 0.045, 0, 0, Math.PI * 2); g.fill(); }   // (its bowl)
function zooChain(g, X, Y, sc, K, x, y, L) {   // the chain from the kennel's ring to the collar: taut — straight, slack — sagging; its links as dots
  const a = K.h * D2R, rx = K.x + Math.sin(a) * 0.12, ry = K.y + Math.cos(a) * 0.12, d = Math.hypot(x - rx, y - ry), sag = Math.max(0, L - d) * 0.4;
  const mx = (x + rx) / 2, my = (y + ry) / 2 - sag; g.strokeStyle = '#4a4742'; g.lineWidth = Math.max(1, sc * 0.014); g.setLineDash([Math.max(1, sc * 0.02), Math.max(1, sc * 0.012)]);
  g.beginPath(); g.moveTo(X(rx), Y(ry)); g.quadraticCurveTo(X(mx), Y(my), X(x), Y(y)); g.stroke(); g.setLineDash([]); }
const zLook = (a) => ZLOOK[a.k][a.v % 4];
const zBlob = (g, x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); };
function zLegs(g, s, a, c, w, l, col, mv, k = 0.9) {   // four legs flicking out under a body on the move (nothing when it stands)
  if (mv < 0.004) return; const p = Math.sin(c * k + a.id) * 0.04 * Math.min(1, mv * 25); g.fillStyle = col;
  for (const [u, v, q] of [[-w, -l, 1], [w, -l, -1], [-w, l, -1], [w, l, 1]]) g.fillRect((u - 0.015) * s, (v + p * q - 0.03) * s, 0.03 * s, 0.06 * s); }
const ZDRAW = {
  cow(g, s, a, c, mv) { const [b, p, m] = zLook(a), lie = a.st === 'lie', down = a.st === 'graze' || lie;
    zLegs(g, s, a, c, 0.085, 0.14, '#3a302a', mv, 0.7);
    zBlob(g, 0, 0, (lie ? 0.135 : 0.11) * s, (lie ? 0.2 : 0.22) * s, b); g.save(); g.beginPath(); g.ellipse(0, 0, (lie ? 0.135 : 0.11) * s, (lie ? 0.2 : 0.22) * s, 0, 0, Math.PI * 2); g.clip();
    for (let i = 0; i < 3; i++) { const u = Math.sin(a.id * 7.1 + i * 2.3), v = Math.cos(a.id * 3.7 + i * 1.9); zBlob(g, u * 0.07 * s, v * 0.13 * s, 0.05 * s, 0.07 * s, p); } g.restore();
    const hy = down ? -0.25 : -0.27, sw = Math.sin(c * 0.07 + a.id) * 0.03; zBlob(g, 0, hy * s, 0.055 * s, 0.07 * s, b); zBlob(g, 0, (hy - 0.05) * s, 0.04 * s, 0.03 * s, m);
    g.strokeStyle = '#e8dcc0'; g.lineWidth = Math.max(1, 0.016 * s); g.beginPath(); g.moveTo(-0.05 * s, (hy + 0.03) * s); g.lineTo(-0.08 * s, (hy + 0.01) * s);
    g.moveTo(0.05 * s, (hy + 0.03) * s); g.lineTo(0.08 * s, (hy + 0.01) * s); g.stroke();
    g.strokeStyle = p; g.lineWidth = Math.max(1, 0.014 * s); g.beginPath(); g.moveTo(0, 0.21 * s); g.lineTo((0.02 + sw) * s, 0.31 * s); g.stroke(); },
  sheep(g, s, a, c, mv) { const [w, h] = zLook(a), lie = a.st === 'lie';
    zLegs(g, s, a, c, 0.05, 0.08, '#2b2622', mv, 1);
    for (let i = 0; i < 7; i++) { const t = i / 7 * Math.PI * 2; zBlob(g, Math.sin(t) * 0.055 * s * (lie ? 1.15 : 1), Math.cos(t) * 0.085 * s, 0.05 * s, 0.05 * s, w); }
    zBlob(g, 0, 0, 0.065 * s, 0.1 * s, w); g.fillStyle = 'rgba(0,0,0,0.08)'; g.beginPath(); g.arc(0.02 * s, 0.02 * s, 0.04 * s, 0, Math.PI * 2); g.fill();
    zBlob(g, 0, (a.st === 'graze' ? -0.13 : -0.15) * s, 0.032 * s, 0.045 * s, h); },
  horse(g, s, a, c, mv) { const [b, d] = zLook(a), run = a.st === 'gallop' || a.st === 'flee', k = run ? 1.2 : 0.8;
    zLegs(g, s, a, c, 0.07, 0.17, d, mv, k); if (run) zLegs(g, s, { id: a.id + 1 }, c + 2, 0.07, 0.19, d, mv, k);
    zBlob(g, 0, 0, 0.085 * s, 0.22 * s, b); const nod = run ? Math.sin(c * k + a.id) * 0.015 : 0, hy = a.st === 'graze' ? -0.31 : -0.29 + nod;
    zBlob(g, 0, -0.2 * s, 0.05 * s, 0.08 * s, b); zBlob(g, 0, hy * s, 0.04 * s, 0.075 * s, b); zBlob(g, 0, (hy - 0.06) * s, 0.03 * s, 0.025 * s, d);
    g.strokeStyle = d; g.lineWidth = Math.max(1, 0.022 * s); g.beginPath(); g.moveTo(0, -0.27 * s); g.lineTo(0, -0.13 * s); g.stroke();
    const sw = Math.sin(c * 0.1 + a.id) * 0.02 + (run ? 0.03 : 0); g.lineWidth = Math.max(1.5, 0.035 * s); g.beginPath(); g.moveTo(0, 0.2 * s);
    g.quadraticCurveTo(sw * s, 0.28 * s, (sw * 1.6) * s, (run ? 0.36 : 0.33) * s); g.stroke(); },
  hen(g, s, a, c, mv) { const [b, d] = zLook(a), peck = a.st === 'peck' ? Math.max(0, Math.sin(c * 0.5 + a.id * 1.7)) * 0.025 : 0, big = a.cock ? 1.3 : 1;
    if (a.cock) { g.fillStyle = '#2f5a34'; g.beginPath(); g.moveTo(-0.025 * s, 0.03 * s); g.quadraticCurveTo(0, 0.1 * s, 0.03 * s, 0.035 * s); g.fill();
      g.fillStyle = '#8a2a1a'; g.beginPath(); g.moveTo(-0.01 * s, 0.03 * s); g.quadraticCurveTo(0.02 * s, 0.09 * s, 0.025 * s, 0.03 * s); g.fill(); }
    zBlob(g, 0, 0, 0.03 * s * big, 0.045 * s * big, b); zBlob(g, 0, 0.01 * s, 0.02 * s * big, 0.025 * s * big, d);
    const hy = (-0.045 - peck) * big; zBlob(g, 0, hy * s, 0.018 * s * big, 0.018 * s * big, b); g.fillStyle = '#d23a2a'; g.fillRect(-0.006 * s, (hy - 0.012) * s, 0.012 * s, 0.014 * s);
    g.fillStyle = '#e0a63a'; g.beginPath(); g.moveTo(-0.007 * s, (hy - 0.015) * s); g.lineTo(0.007 * s, (hy - 0.015) * s); g.lineTo(0, (hy - 0.03) * s); g.fill();
    if (a.st === 'flee' && mv > 0.02) { g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-0.03 * s, 0.06 * s); g.lineTo(-0.05 * s, 0.1 * s);
      g.moveTo(0.03 * s, 0.06 * s); g.lineTo(0.05 * s, 0.1 * s); g.stroke(); } },
  dog(g, s, a, c, mv) { const [b, d] = zLook(a);
    if (a.st === 'sleep') { zBlob(g, 0, 0, 0.075 * s, 0.075 * s, b); zBlob(g, 0.02 * s, -0.04 * s, 0.035 * s, 0.035 * s, b); zBlob(g, 0.04 * s, -0.06 * s, 0.015 * s, 0.015 * s, d); return; }
    const run = mv > 0.01 ? Math.sin(c * 0.9) * 0.012 : 0; zBlob(g, 0, 0, 0.055 * s, (0.11 + run) * s, b); zBlob(g, 0, -0.1 * s, 0.045 * s, 0.045 * s, b);
    g.fillStyle = d; g.beginPath(); g.arc(-0.03 * s, -0.11 * s, 0.018 * s, 0, Math.PI * 2); g.arc(0.03 * s, -0.11 * s, 0.018 * s, 0, Math.PI * 2); g.fill();
    const wag = Math.sin(c * (a.st === 'bark' ? 0.9 : 0.3)) * 0.04; g.strokeStyle = b; g.lineWidth = Math.max(1, 0.02 * s); g.beginPath(); g.moveTo(0, 0.1 * s);
    g.lineTo(wag * s, 0.17 * s); g.stroke();
    if (a.st === 'bark' && Math.floor(c / 4) % 4 < 2) { g.strokeStyle = 'rgba(255,214,150,0.9)'; g.lineWidth = 2; for (const r of [0.2, 0.3]) { g.beginPath();
      g.arc(0, 0, r * s, -Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6); g.stroke(); } } },
  duck(g, s, a, c, mv) { const [b, h] = zLook(a);
    if (mv > 0.003) { const k = Math.min(1, mv * 60); g.strokeStyle = `rgba(225,238,240,${(0.42 * k).toFixed(2)})`; g.lineWidth = Math.max(1, 0.01 * s); g.beginPath();   // (the V-wake)
      g.moveTo(-0.03 * s, -0.01 * s); g.quadraticCurveTo(-0.05 * s, 0.07 * s, -0.085 * s, 0.15 * s); g.moveTo(0.03 * s, -0.01 * s); g.quadraticCurveTo(0.05 * s, 0.07 * s, 0.085 * s, 0.15 * s);
      g.stroke(); }
    zBlob(g, 0, 0, 0.032 * s, 0.06 * s, b); g.fillStyle = 'rgba(30,24,18,0.35)'; g.fillRect(-0.012 * s, 0.035 * s, 0.024 * s, 0.025 * s);
    zBlob(g, 0, -0.055 * s, 0.022 * s, 0.024 * s, h); if (a.v % 2) { g.fillStyle = '#f2f0ea'; g.fillRect(-0.02 * s, -0.036 * s, 0.04 * s, Math.max(1, 0.006 * s)); }
    g.fillStyle = '#e8b030'; g.fillRect(-0.008 * s, -0.09 * s, 0.016 * s, 0.018 * s); } };
function drawFlyingDuck(g, x, y, s, ang, flap, v) {   // a duck in the air over the screen at (x, y), s px per b, heading ang (screen radians), wings beating
  g.save(); g.translate(x, y); g.rotate(ang + Math.PI / 2); const w = 0.13 * s, up = Math.sin(flap) * 0.5;
  g.fillStyle = v % 2 ? '#a9a398' : '#7d6040'; g.beginPath(); g.moveTo(0, -0.01 * s); g.quadraticCurveTo(-w, (0.01 - up * 0.05) * s, -w * 1.05, (0.05 + up * 0.04) * s);
  g.lineTo(0, 0.03 * s); g.lineTo(w * 1.05, (0.05 + up * 0.04) * s); g.quadraticCurveTo(w, (0.01 - up * 0.05) * s, 0, -0.01 * s); g.fill();
  zBlob(g, 0, 0, 0.025 * s, 0.06 * s, v % 2 ? '#bdb7ab' : '#8a6a45'); zBlob(g, 0, -0.065 * s, 0.018 * s, 0.022 * s, v % 2 ? '#2f6b3a' : '#5f4a30');
  g.fillStyle = '#e8b030'; g.fillRect(-0.006 * s, -0.097 * s, 0.012 * s, 0.016 * s); g.restore(); }
function drawDuckAir(R, layer) {   // view_sky.js drawSky: the flock running over the pond, climbing away, coming back down — by the clock (duckAir)
  if (typeof duckFlight !== 'function' || !ZOOMAP || !ZOOMAP.pond || !W) return; const c = (W.cycle || 0) + (R.alpha || 0), F = duckFlight(Math.floor(c));
  if (!F || (F.phase !== 'out' && F.phase !== 'back')) return; const Fc = { ...F, t: F.t + (c - Math.floor(c)) }, { proj, sc } = R;
  for (let i = 0; i < F.n; i++) { const d = duckAir(Fc, i); if (!d || d.x < R.vx0 - 4 || d.x > R.vx1 + 4 || d.y < R.vy0 - 4 || d.y > R.vy1 + 4) continue;
    if (layer === 'shadow') { if (R.dk > 0.5 || d.z < 0.05) continue; const [x, y] = proj(d.x + 0.35 * d.z / 6, d.y - 0.25 * d.z / 6, 0); g.fillStyle = 'rgba(22,14,8,0.16)';
      g.beginPath(); g.ellipse(x, y, 0.08 * sc, 0.04 * sc, -d.h * D2R + Math.PI / 2, 0, Math.PI * 2); g.fill(); continue; }
    const [x, y] = proj(d.x, d.y, d.z), [hx, hy] = proj(d.x + Math.sin(d.h * D2R) * 0.05, d.y + Math.cos(d.h * D2R) * 0.05, d.z), u = Math.min(1, d.z / DUCK.z);
    const s = sc * (ZBIG.duck + (SKY.duck - ZBIG.duck) * u);   // (smaller the higher, as far off: up there the sky's flock's size)
    if (d.z < 0.05) { g.strokeStyle = 'rgba(230,240,245,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 0.1 * s, 0, Math.PI * 2); g.stroke(); }   // (splashing on the water)
    drawFlyingDuck(g, x, y, s, Math.atan2(hy - y, hx - x), d.flap ? c * 0.55 + i * 0.9 : 0, i); } }
function duckFlock(c, A) {   // view_sky.js flockAt on a board with a duck pond: the pond's flock while it is away, a V crossing over the view (as the old flock)
  const F = duckFlight(Math.floor(c)); if (!F || F.phase !== 'away') return null; const T = SKY.T, u = (F.t + c - Math.floor(c) - DUCK.out - (DUCK.away - T) / 2) / T;
  if (u < 0 || u > 1) return null; const th = u01(h32(RND.DUCK, F.k, 25)) * 2 * Math.PI, f = [Math.sin(th), Math.cos(th)], s = [f[1], -f[0]];
  const off = (u01(h32(RND.DUCK, F.k, 26)) - 0.5), m = (u - 0.5) * 2 * SKY.span, lx = A[0] + f[0] * m + s[0] * off, ly = A[1] + f[1] * m + s[1] * off, birds = [];
  for (let i = 0; i < F.n; i++) { const rank = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
    birds.push({ x: lx - f[0] * rank * SKY.back + s[0] * side * rank * SKY.side, y: ly - f[1] * rank * SKY.back + s[1] * side * rank * SKY.side, ph: c * SKY.flap + i * 0.9 }); }
  return { k: F.k, u, f, n: F.n, birds, duck: true }; }
// ---- the animals' voices (sound.js SND.play: e.type in ZOOSND), procedural WebAudio: a moo, a baa, a neigh, a cluck, a quack — quieter far
// off and to the side they come from (animals.js zooSfx: vol, pan); the dogs' bark is the walkers' dog's own (sound.js 'bark')
const ZOOSND = ['moo', 'baa', 'neigh', 'cluck', 'quack'];
function zooPlay(S, e) {
  const C = S.ctx; if (!C || !document.getElementById('opt-snd').checked) return; const v = e.vol ?? 1, t = C.currentTime;
  if (e.type === 'cluck') { for (let k = 0; k < 3; k++) setTimeout(() => S.burst(0.12 * v, 0.05, 1300 + k * 150, 3), k * 110); return; }
  const pn = C.createStereoPanner ? C.createStereoPanner() : null; if (pn) { pn.pan.value = e.pan || 0; pn.connect(S.out); }
  const o = C.createOscillator(), f = C.createBiquadFilter(), gn = C.createGain(), lfo = C.createOscillator(), lg2 = C.createGain();
  const P = { moo: [125, 92, 0.95, 'lowpass', 520, 4, 6, 0.09], baa: [330, 300, 0.55, 'bandpass', 950, 7, 28, 0.06], neigh: [760, 480, 0.85, 'bandpass', 1500, 13, 60, 0.05],
    quack: [270, 230, 0.13, 'bandpass', 1150, 30, 20, 0.08], quack2: [250, 215, 0.12, 'bandpass', 1100, 30, 20, 0.07],
    // (Z307: the pig's grunt, twice; Z304: a dying animal's squeal)
    oink: [150, 105, 0.22, 'lowpass', 650, 24, 30, 0.11], oink2: [135, 95, 0.18, 'lowpass', 600, 24, 30, 0.09],
    squeal: [950, 1500, 0.6, 'bandpass', 1700, 9, 110, 0.07] }[e.type];   // [from Hz, to Hz, s, filter, its Hz, vibrato Hz, its depth, gain]
  const [f0, f1, d, ft, ff, lr, ld, g0] = P; o.type = e.type.startsWith('quack') ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(f0, t);
  if (e.type === 'neigh') { o.frequency.linearRampToValueAtTime(1080, t + d * 0.3); o.frequency.linearRampToValueAtTime(f1, t + d); } else o.frequency.linearRampToValueAtTime(f1, t + d);
  f.type = ft; f.frequency.value = ff; f.Q.value = e.type.startsWith('quack') ? 4 : 1.2; lfo.frequency.value = lr; lg2.gain.value = ld; lfo.connect(lg2).connect(o.frequency);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(g0 * v + 0.0002, t + Math.min(0.12, d * 0.3)); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(f).connect(gn).connect(pn || S.out); o.start(t); lfo.start(t); o.stop(t + d + 0.02); lfo.stop(t + d + 0.02);
  if (e.type === 'quack') setTimeout(() => zooPlay(S, { ...e, type: 'quack2' }), 170); if (e.type === 'oink') setTimeout(() => zooPlay(S, { ...e, type: 'oink2' }), 200); }   // (kwa-kwa)
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1900_animals(R) { if (MAPCAP.animals) drawZoo(R); }   // Z299: the farm animals, kennels, chains, gates, under the actors
