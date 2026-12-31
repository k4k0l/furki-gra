// @furki rank=1445 view
// furki — M2 „Broń i skutki” in the picture (skutki.js, bron.js; D563–D567, OWN; drawing only — reads W, never writes it). A wounded one
// (Z358) lies face down in a pool and crawls away: his arms reach ahead in turn, the legs drag, a red wound on his back, his smear behind (the
// world's W.smears). A shocked one (Z361) shakes in flashes as on the third rail (view_zap.js zapFigure: the skeleton every other pair of
// frames), the bomb's blue ring flashes out to its radius and jagged arcs run from it to each one shaking; then he lies charred. The ray gun's
// beam (Z360): a green-white line to the first wall or car, fading in 12 steps; whoever it touched crumbles into pixels — his figure's cells
// (clothes, skin, hair) come loose from the outside in, fall and turn grey, and settle into a little heap of ash with embers glowing in it a
// while — a body of kind 'ash', drawn when view_ground.js asks drawBronBody. Sharp pixels, as Z279 wants the effects. BRONSND: the chainsaw's rasp and
// the ray's whine (sound.js asks it for a sound it has no branch of). On the guest the same from the frame: the modes, the bodies, NETF bx.
const BRONV = { cell: 0.024, ash: ['#4a443e', '#6b645c', '#8a837a', '#a59d93', '#c2bab0'], ember: ['#ff7a1e', '#ffc04a'], beam: ['rgba(120,255,140,', '#eaffd8'],
  ring: 'rgba(150,210,255,', arc: ['#e9f4ff', '#8fd0ff', '#fff6a8'], skin: '#e2b48c', blood: '#8e1512', pool: 'rgba(120,14,12,0.75)', coil: ['#b8732e', '#e0a050'] };
const bronH = (a, b) => { let h = (a * 2654435761 + b * 40503 + 97) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
function bronSkip(p) { return p.mode === 'czolga' || p.mode === 'porazony'; }   // view_actors.js drawPed: these two are drawn here
function drawCrawler(g, sc, p, cyc, k) {   // in his frame (turned: ahead is −y): face down, the arms reaching in turn, the legs dragging
  // Z425 (D860): the puppet's body (ludzie.js LEN: chest 0.06 ahead of the middle, pelvis 0.06 behind, the head 0.075 past the chest, legs 0.155,
  // arms 0.118) and its strokes (view_ragdoll.js FIGW) — was 0.31 b long, a 0.13 b wide oval: smaller and fatter than the same man killed
  const col = MAT.ped[p.col] || MAT.ped.p1, ph = ((cyc + k * 5) % 14) / 14, r = (s) => Math.max(1.2, s * sc), reach = (i) => 0.06 + 0.055 * Math.abs(Math.sin((ph + i * 0.5) * Math.PI));
  g.fillStyle = BRONV.pool; g.beginPath(); g.ellipse(0, 0.03 * sc, 0.13 * sc, 0.2 * sc, 0, 0, Math.PI * 2); g.fill();
  g.lineCap = 'round'; g.strokeStyle = FIGW.leg; g.lineWidth = r(FIGW.limb);
  for (const s of [-1, 1]) { const w = Math.sin((ph + (s > 0 ? 0 : 0.5)) * Math.PI * 2) * 0.015; g.beginPath(); g.moveTo(s * FIGW.hip * sc, 0.06 * sc);
    g.lineTo((s * (FIGW.hip + 0.008) + w) * sc, 0.213 * sc); g.stroke(); }   // (the legs, dragged)
  g.strokeStyle = col; g.lineWidth = r(FIGW.limb);
  for (const s of [-1, 1]) { const i = s > 0 ? 0 : 1; g.beginPath(); g.moveTo(s * FIGW.sh * sc, -0.06 * sc); g.lineTo(s * 0.06 * sc, (-0.06 - reach(i)) * sc); g.stroke();
    g.fillStyle = BRONV.skin; g.beginPath(); g.arc(s * 0.06 * sc, (-0.06 - reach(i)) * sc, r(0.016), 0, Math.PI * 2); g.fill(); }   // (the arms, a hand clawing ahead)
  g.strokeStyle = col; g.lineWidth = r(FIGW.torso); g.beginPath(); g.moveTo(0, -0.06 * sc); g.lineTo(0, 0.06 * sc); g.stroke();   // (the torso: the puppet's stroke)
  g.fillStyle = BRONV.blood; g.beginPath(); g.ellipse(0.015 * sc, 0.01 * sc, 0.03 * sc, 0.022 * sc, 0.6, 0, Math.PI * 2); g.fill();   // (the wound on his back)
  g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(0, -0.135 * sc, FIGW.head * sc, 0, Math.PI * 2); g.fill(); g.lineCap = 'butt'; }
function drawBronPeds(R) {   // the layer: the crawling and the shocked in view, at their level
  const { at, sc0 = R.sc, vx0, vx1, vy0, vy1, alpha } = R;
  W.peds.forEach((p, k) => { if (!bronSkip(p)) return; const pp = p.pv || [p.x, p.y], px = lerp(pp[0], p.x, alpha), py = lerp(pp[1], p.y, alpha);
    if (px < vx0 - 1 || px > vx1 + 1 || py < vy0 - 1 || py > vy1 + 1) return; const [X, Y, sc] = at(typeof thingZ === 'function' ? thingZ(px, py, {}) : 0);
    g.save(); g.translate(X(px), Y(py)); g.rotate((p.h || 0) * D2R);
    if (p.mode === 'czolga') drawCrawler(g, sc || sc0, p, W.cycle, k); else if (typeof zapFigure === 'function') zapFigure(g, sc || sc0, 0, W.cycle, k);
    g.restore(); }); }
function ashCells(b) {   // the figure's cells (seeded by its place): [x, y, colour, seed] in the body's frame, b
  const out = [], col = MAT.ped[b.col] || MAT.ped.p1, s = Math.round(b.x * 131 + b.y * 71) | 0;
  for (let j = -6; j <= 7; j++) for (let i = -4; i <= 4; i++) { const x = i * 0.021, y = j * 0.021, head = Math.hypot(x, y + 0.085) < 0.045, body = (x / 0.09) ** 2 + (y / 0.07) ** 2 < 1;
    const arm = Math.abs(y + 0.01) < 0.03 && Math.abs(x) < 0.11, leg = y > 0.04 && y < 0.15 && Math.abs(Math.abs(x) - 0.035) < 0.02;
    if (!head && !body && !arm && !leg) continue; const c = head ? (y < -0.09 ? MAT.inkDark : BRONV.skin) : leg ? '#2e2a26' : col; out.push([x, y, c, bronH(s, out.length)]); }
  return out; }
function beastCells(r, col, dark, x0, y0) {   // an animal's cells (Z360, D571): its body along −y (head ahead), r its radius; seeded by its place
  const out = [], q = 0.021 * Math.max(1, r / 0.1), s = Math.round(x0 * 131 + y0 * 71) | 0, n = Math.ceil(r * 1.5 / q);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const x = i * q, y = j * q, body = (x / (r * 0.62)) ** 2 + (y / r) ** 2 < 1, head = Math.hypot(x, y + r * 1.05) < r * 0.4;
    const leg = Math.abs(Math.abs(x) - r * 0.4) < q * 0.6 && Math.abs(Math.abs(y) - r * 0.55) < r * 0.22;
    if (!body && !head && !leg) continue; out.push([x, y, leg || (head && y < -r * 1.25) ? dark : col, bronH(s, out.length)]); }
  return out; }
const ASHC = { on: true, max: 96, map: new Map(), made: 0 };   // the settled heaps, each drawn once on its own little canvas: key → [canvas, half size px] (the oldest
// dropped); on false — every cell every frame, as before D571 (bron_ash_probe.mjs measures the two)
function ashCanvas(w) { if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return null;
  const c = document.createElement('canvas'); if (!c || !c.getContext) return null; c.width = c.height = w; const x = c.getContext('2d'); return x ? [c, x] : null; }
function ashAt(C, n, R, age, T) {   // a cell's place and look at age: [x, y, settled colour?] — from the figure (a hop off) down into the heap (low, round, radius R)
  const [x, y, , r] = C[n], ext = R / 0.1, d0 = (1 - Math.min(1, Math.hypot(x, y) / (0.15 * ext))) * 0.55 * T + r * 0.3 * T, u = Math.max(0, Math.min(1, (age - d0) / (0.45 * T)));
  const a = r * Math.PI * 2, hr = Math.sqrt(bronH(n, 3)) * R, tx = Math.cos(a) * hr, ty = 0.04 * ext + Math.sin(a) * hr * 0.6 - (R - hr) * 0.35;
  const lift = Math.sin(u * Math.PI) * 0.03 * ext; return [x + (tx - x) * u, y + (ty - y) * u * u - lift, age < d0 || (u < 0.5 && bronH(n, 4) < 0.5)]; }
function drawAshOf(g, key, cells, R, sc, age, seed, cyc) {   // Z360: in the body's frame — the cells fall from the figure into a heap, turning to ash; embers glow a while.
  // Once every cell lies (1.3 T steps) the heap is a picture: drawn once on its own canvas (ASHC), then one drawImage a frame (D571: was ~70 fillRects a body a frame)
  const T = (typeof SKUTEK === 'object' && SKUTEK.popiol.opad) || 30, cs = Math.max(1, Math.round(BRONV.cell * sc * Math.max(1, R / 0.1))), ext = R / 0.1;
  const paintAt = (x, ox, oy, s, c) => { x.fillStyle = 'rgba(16,12,10,0.3)'; x.beginPath(); x.ellipse(ox, oy + 0.03 * ext * s, 0.14 * ext * s, 0.1 * ext * s, 0, 0, Math.PI * 2); x.fill();
    for (let n = 0; n < cells.length; n++) { const [px, py] = ashAt(cells, n, R, 1e9, T); x.fillStyle = BRONV.ash[Math.floor(bronH(n, 9) * BRONV.ash.length)];
      x.fillRect(Math.round(ox + px * s - c / 2), Math.round(oy + py * s - c / 2), c, c); } };   // (a settled heap at scale s, cells c px: its canvas)
  const paint = (x, ox, oy, settled) => { x.fillStyle = 'rgba(16,12,10,0.3)'; x.beginPath(); x.ellipse(ox, oy + 0.03 * ext * sc, 0.14 * ext * sc, 0.1 * ext * sc, 0, 0, Math.PI * 2); x.fill();
    for (let n = 0; n < cells.length; n++) { const [px, py, live] = ashAt(cells, n, R, settled ? 1e9 : age, T);
      x.fillStyle = !settled && live ? cells[n][2] : BRONV.ash[Math.floor(bronH(n, 9) * BRONV.ash.length)];
      x.fillRect(Math.round(ox + px * sc - cs / 2), Math.round(oy + py * sc - cs / 2), cs, cs); } };
  if (age < 1.3 * T + 1 || !ASHC.on) paint(g, 0, 0, !(age < 1.3 * T + 1));
  else { const q = 2 ** (Math.round(Math.log2(sc) * 16) / 16), k = `${key}|${q}`; let e = ASHC.map.get(k);   // (the scale in steps of 4.4 %: a zooming
    // camera reuses the picture, drawn at most 2.2 % off its size — not a new canvas every frame)
    if (!e) { const csq = Math.max(1, Math.round(BRONV.cell * q * Math.max(1, ext))), h = Math.ceil(0.2 * ext * q + csq * 2), cv = ashCanvas(h * 2); e = cv ? [cv[0], h, q] : [null, 0, q];
      if (cv) paintAt(cv[1], h, h, q, csq); ASHC.made++; ASHC.map.set(k, e); if (ASHC.map.size > ASHC.max) ASHC.map.delete(ASHC.map.keys().next().value); }
    if (e[0]) { const f = sc / e[2], sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(e[0], -e[1] * f, -e[1] * f, e[1] * 2 * f, e[1] * 2 * f);
      g.imageSmoothingEnabled = sm; } else paint(g, 0, 0, true); }
  if (age < 400) { const k = 1 - age / 400; for (let i = 0; i < 6; i++) { const a = bronH(i, seed) * Math.PI * 2, hr = 0.6 * R * bronH(i, 2), on = bronH(i, Math.floor(cyc / 6)) < 0.7 * k + 0.1;
    if (!on) continue; g.fillStyle = BRONV.ember[i % 2]; g.globalAlpha = 0.5 + 0.5 * k;
    g.fillRect(Math.round(Math.cos(a) * hr * sc - cs / 2), Math.round((0.04 * ext + Math.sin(a) * hr * 0.6) * sc - cs / 2), cs, cs); } }
  g.globalAlpha = 1; }
const ASHF = { map: new Map(), max: 160 };   // the figures' cells, built once a body (key → cells; was every frame)
function ashFig(key, make) { let c = ASHF.map.get(key); if (!c) { c = make(); ASHF.map.set(key, c); if (ASHF.map.size > ASHF.max) ASHF.map.delete(ASHF.map.keys().next().value); } return c; }
function drawAsh(g, b, sc, cyc) {   // a person's heap (a body of kind 'ash')
  const key = `p${b.x},${b.y},${b.t0},${b.col}`; drawAshOf(g, key, ASHC.on ? ashFig(key, () => ashCells(b)) : ashCells(b), 0.1, sc, b.t0 == null ? 999 : cyc - b.t0, b.t0 || 1, cyc); }
function drawBeastAsh(g, x, y, r, col, dark, t0, sc, cyc) {   // D571: an animal turned to ash by the ray (a dog, a farm animal) — in its frame (head ahead, −y)
  const key = `a${x},${y},${t0},${col}`; drawAshOf(g, key, ashFig(key, () => beastCells(r, col, dark, x, y)), r * 0.9, sc, t0 == null ? 999 : cyc - t0, t0 || 1, cyc); }
function bronWalker(g, Q, x, y, sc, a) {   // view_actors.js drawWalker (D571): a player or a bot turned to ash or charred lies as his body's record draws it (no pool,
  // no rag doll over it); shocked by a Tesla bomb on the ground he shakes in flashes as on the third rail → true: drawn here
  if (typeof BRON !== 'object' || !BRON.on) return false; if (Q.dead && (Q.ash || Q.charred)) return true; if (!Q.zap || Q.dead || typeof zapFigure !== 'function') return false;
  g.save(); g.translate(x, y); g.rotate(a); zapFigure(g, sc, Q.zap.t || 0, W.cycle, Q.id || 0); g.restore(); return true; }
function drawBronBody(g, b, X, Y, sc) {   // view_ground.js: a body of kind 'ash' or a charred one on the ground → true: drawn here
  if (b.kind !== 'ash' && b.kind !== 'charred') return false; g.save(); g.translate(X(b.x), Y(b.y)); g.rotate((b.h || 0) * D2R);
  if (b.kind === 'ash') drawAsh(g, b, sc, W.cycle); else if (typeof charred === 'function') charred(g, sc, b.x + b.y * 7.1);
  else { g.fillStyle = '#1c130e'; g.beginPath(); g.ellipse(0, 0, 0.1 * sc, 0.07 * sc, 0, 0, Math.PI * 2); g.fill(); }
  g.restore(); return true; }
function jag(g, x0, y0, x1, y1, n, seed, amp) {   // a jagged arc from (x0, y0) to (x1, y1) in n pieces
  g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < n; i++) { const t = i / n, o = (bronH(seed, i) - 0.5) * amp;
    g.lineTo(x0 + (x1 - x0) * t - (y1 - y0) / n * o, y0 + (y1 - y0) * t + (x1 - x0) / n * o); }
  g.lineTo(x1, y1); g.stroke(); }
function drawBronFx(R) {   // the layer: the ray's beams, the Tesla bombs flying, their rings and arcs
  const { at, alpha } = R, cyc = W.cycle;
  for (const b of W.beams || []) { const a = cyc - b.t0; if (a < 0 || a >= 12) continue; const [X, Y, sc] = at(b.z || 0), k = 1 - a / 12, x0 = X(b.x0), y0 = Y(b.y0), x1 = X(b.x1), y1 = Y(b.y1);
    g.lineCap = 'round'; g.strokeStyle = BRONV.beam[0] + (0.35 * k).toFixed(3) + ')'; g.lineWidth = Math.max(3, 0.16 * sc * k); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = BRONV.beam[1]; g.globalAlpha = k; g.lineWidth = Math.max(1, 0.035 * sc * k); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    const cs = Math.max(1, Math.round(0.02 * sc)), L = Math.hypot(x1 - x0, y1 - y0) / cs; g.fillStyle = BRONV.beam[1];   // (pixels sputtering off it)
    for (let i = 0; i < Math.min(60, L / 3); i++) { const t = bronH(i, b.t0 + a), o = (bronH(i, b.t0 + 7) - 0.5) * 0.12 * sc * (1 + a / 4);
      g.fillRect(Math.round(x0 + (x1 - x0) * t - (y1 - y0) / (L * cs) * o), Math.round(y0 + (y1 - y0) * t + (x1 - x0) / (L * cs) * o), cs, cs); }
    g.globalAlpha = 1; g.lineCap = 'butt'; }
  for (const s of W.shots || []) { if (!WEAPON[s.w] || WEAPON[s.w].kind !== 'tesla') continue; const [X, Y, sc] = at(s.z || 0), up = Math.sin(Math.min(1, s.t / 20) * Math.PI) * 0.18 * sc;
    const x = X(s.x), y = Y(s.y) - up; g.fillStyle = 'rgba(10,8,6,0.3)'; g.beginPath(); g.arc(X(s.x), Y(s.y), 0.05 * sc, 0, Math.PI * 2); g.fill();
    g.fillStyle = BRONV.coil[0]; g.fillRect(Math.round(x - 0.045 * sc), Math.round(y - 0.04 * sc), Math.round(0.09 * sc), Math.round(0.08 * sc));
    g.fillStyle = BRONV.coil[1];
    for (let i = 0; i < 3; i++) g.fillRect(Math.round(x - 0.045 * sc), Math.round(y - 0.03 * sc + i * 0.025 * sc), Math.round(0.09 * sc), Math.max(1, Math.round(0.01 * sc)));
    g.strokeStyle = BRONV.arc[cyc % 3]; g.lineWidth = Math.max(1, 0.01 * sc); jag(g, x, y - 0.04 * sc, x + (bronH(cyc, 1) - 0.5) * 0.15 * sc, y - 0.12 * sc, 3, cyc, 2); }
  for (const T of W.teslas || []) { const a = cyc - T.t0; if (a < 0) continue; const [X, Y, sc] = at(T.z || 0), cx = X(T.x), cy = Y(T.y);
    if (a < 10) { const k = a / 10; g.strokeStyle = BRONV.ring + (0.8 * (1 - k)).toFixed(3) + ')'; g.lineWidth = Math.max(2, 0.06 * sc); g.beginPath();
      g.arc(cx, cy, T.r * sc * (0.3 + 0.7 * k), 0, Math.PI * 2); g.stroke(); }
    g.lineWidth = Math.max(1, 0.014 * sc); let n = 0;
    for (const p of W.peds) { if (p.mode !== 'porazony' || Math.hypot(p.x - T.x, p.y - T.y) > T.r + 0.3) continue; if (((cyc >> 1) + n) % 3 === 2) { n++; continue; }
      g.strokeStyle = BRONV.arc[(cyc + n) % 3]; jag(g, cx, cy, X(p.x), Y(p.y), 6, cyc * 7 + n, 1.6); n++; }
    for (const Q of W.players) { const f = Q.foot; if (!f || !Q.zap || !Q.zap.tesla || Math.hypot(f.x - T.x, f.y - T.y) > T.r + 0.3) continue;
      g.strokeStyle = BRONV.arc[cyc % 3]; jag(g, cx, cy, X(f.x), Y(f.y), 6, cyc * 11, 1.6); }
    if (a < 40 && cyc % 2 === 0) { g.fillStyle = BRONV.ring + '0.9)'; g.beginPath(); g.arc(cx, cy, 0.05 * sc, 0, Math.PI * 2); g.fill(); } } }
function layer_2005_bronPeds(R) { drawBronPeds(R); }   // M2 (D563, D564): the crawling, the shocked — over the ground, among the actors
function layer_2480_bronFx(R) { drawBronFx(R); }   // M2 (D564): the ray's beams, the Tesla bombs and their arcs — over the people, under the buildings
const BRONSND = {   // sound.js: the new weapons' sounds (its own synth — no file)
  saw: (S, e) => { const A = S.at && S.at('shot'); S.burst(0.16, 0.11, 150 + Math.random() * 40, 4, A); S.burst(0.05, 0.08, 2400, 1.5, A); },
  ray: (S) => { S.burst(0.32, 0.3, 5200, 0.3); S.burst(0.18, 0.4, 900, 6); } };
