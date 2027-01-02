// @furki rank=1592 view
// furki — Z491, Z498 (v281e, D2482–D2485): the crossers' picture (przebiegi.js W.przeb — the host's, or the guest's copy from NETF 'pb'). A cat:
// a small body seen from above, its head, ears and tail, its legs going while it runs (stopped midway it sits and turns its head at you) —
// ginger, grey, tabby or black and white by its hash; the BLACK cat black with two yellow eyes. The alligator: a long green body with its
// tail swinging, four splayed legs paddling, its snout; the manhole it comes out of with the lid pushed aside (it rises out of the hole) and
// the one it makes for, open as it gets near. The dead: a flat cat in its pool; the alligator in two halves (its bits and smear: W.gibs,
// W.smears — the gore the walkers have). View layer, not in the core: reads W, never writes it.
const PRZV = { cat: ['#d8892e', '#8a8a86', '#b0753a', '#f2efe8'], catB: '#16130f', ali: '#4f6b2c', aliB: '#2f4419', belly: '#9aa760' };
function przLid(R, x, y, open) {   // a manhole with its lid pushed aside (open 0…1)
  const { X, Y, sc } = R, r = 0.16 * sc; g.fillStyle = '#050403'; g.beginPath(); g.arc(X(x), Y(y), r, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4a4540'; g.beginPath(); g.ellipse(X(x) + r * 1.6 * open, Y(y) - r * 0.4 * open, r * 0.95, r * 0.75, 0.4, 0, Math.PI * 2); g.fill(); }
function przCat(R, Z, x, y, h, run, c) {   // a cat from above, its nose along h
  const { X, Y, sc } = R, s = sc * 0.13, a = h * D2R, cx = X(x), cy = Y(y), col = Z.czarny ? PRZV.catB : PRZV.cat[Z.look % PRZV.cat.length];
  g.save(); g.translate(cx, cy); g.rotate(a); const ph = run ? Math.sin(c * 0.9) : 0;
  g.strokeStyle = col; g.lineWidth = Math.max(1, s * 0.28); g.lineCap = 'round';
  for (const [lx, ly, k] of [[-0.32, -0.45, 1], [0.32, -0.45, -1], [-0.3, 0.5, -1], [0.3, 0.5, 1]]) {
    g.beginPath(); g.moveTo(lx * s, ly * s); g.lineTo(lx * s * 1.5, (ly + ph * k * 0.35) * s * 1.35); g.stroke(); }
  g.beginPath(); g.moveTo(0, 0.7 * s); g.quadraticCurveTo(0.6 * s * (run ? Math.sin(c * 0.4) : 1), 1.3 * s, 0.25 * s, 1.7 * s); g.stroke();   // the tail
  g.fillStyle = col; g.beginPath(); g.ellipse(0, 0.05 * s, 0.42 * s, 0.82 * s, 0, 0, Math.PI * 2); g.fill();
  if (Z.look === 3 && !Z.czarny) { g.fillStyle = '#2a2622'; g.beginPath(); g.ellipse(0.12 * s, 0.25 * s, 0.22 * s, 0.32 * s, 0.3, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = col; g.beginPath(); g.arc(0, -0.85 * s, 0.36 * s, 0, Math.PI * 2); g.fill();   // the head, its ears
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 0.12 * s, -1.1 * s); g.lineTo(k * 0.34 * s, -1.32 * s); g.lineTo(k * 0.34 * s, -0.95 * s); g.fill(); }
  if (Z.czarny) { g.fillStyle = '#ffe23a'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 0.15 * s, -0.95 * s, Math.max(1.6, 0.11 * s), 0, Math.PI * 2); g.fill(); } }
  g.restore(); }
function przAli(R, Z, x, y, h, c, rise) {   // an alligator from above, its snout along h (rise 0…1: out of the manhole)
  const { X, Y, sc } = R, s = sc * 0.1 * (0.55 + 0.45 * rise), a = h * D2R, w = Math.sin(c * 0.5);
  g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.globalAlpha = 0.35 + 0.65 * rise;
  g.strokeStyle = PRZV.aliB; g.lineWidth = Math.max(1.5, s * 0.5); g.lineCap = 'round';
  for (const [lx, ly, k] of [[-0.9, -1.4, 1], [0.9, -1.4, -1], [-0.9, 1.6, -1], [0.9, 1.6, 1]]) {
    g.beginPath(); g.moveTo(lx * 0.4 * s, ly * s); g.lineTo(lx * 1.6 * s, (ly + w * k * 0.7) * s); g.stroke(); }
  g.fillStyle = PRZV.ali; g.beginPath(); g.moveTo(0, -4.4 * s);   // the snout, the body, the tail swinging
  g.quadraticCurveTo(0.55 * s, -3 * s, 0.9 * s, -1.6 * s); g.quadraticCurveTo(1.1 * s, 0.6 * s, 0.6 * s, 2.4 * s); g.quadraticCurveTo(0.6 * w * s + 0.3 * s, 4.5 * s, w * 1.6 * s, 6.4 * s);
  g.quadraticCurveTo(0.6 * w * s - 0.3 * s, 4.5 * s, -0.6 * s, 2.4 * s); g.quadraticCurveTo(-1.1 * s, 0.6 * s, -0.9 * s, -1.6 * s); g.quadraticCurveTo(-0.55 * s, -3 * s, 0, -4.4 * s); g.fill();
  g.fillStyle = PRZV.aliB; for (let k = -1; k < 5; k++) { g.beginPath(); g.arc(0, k * 0.8 * s, 0.18 * s, 0, Math.PI * 2); g.fill(); }   // its back's ridge
  g.fillStyle = '#e8d84a'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 0.35 * s, -2.7 * s, Math.max(1, 0.14 * s), 0, Math.PI * 2); g.fill(); }
  g.restore(); }
function przDead(R, Z, c) {   // the dead: a flat cat in its pool, the alligator in two halves
  const { X, Y, sc } = R, a = (Z.dh || 0) * D2R, s = sc * 0.1;
  g.save(); g.translate(X(Z.dx), Y(Z.dy)); g.rotate(a);
  if (Z.k === 'aligator') { for (const k of [-1, 1]) { g.save(); g.translate(0, k * 2.6 * s); g.rotate(k * 0.5);
      g.fillStyle = PRZV.ali; g.beginPath(); g.ellipse(0, 0, 1.1 * s, 2.2 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#9c1a14'; g.beginPath(); g.ellipse(0, -k * 1.9 * s, 0.9 * s, 0.45 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = PRZV.belly; g.beginPath(); g.ellipse(0.3 * s, 0, 0.35 * s, 1.2 * s, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
  else { const col = Z.czarny ? PRZV.catB : PRZV.cat[Z.look % PRZV.cat.length]; g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, (Z.split ? 0.75 : 0.5) * s, 1.05 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(150,18,16,0.85)'; g.beginPath(); g.ellipse(0.1 * s, 0.2 * s, 0.35 * s, 0.6 * s, 0.4, 0, Math.PI * 2); g.fill(); }
  g.restore(); }
function drawPrzeb(R) {   // render.js, the actors' band: every crosser in the view, its manholes, the dead
  if (typeof PRZEB === 'undefined' || !PRZEB.on || !W.przeb || !W.przeb.list.length) return; const { vx0, vx1, vy0, vy1 } = R, c = W.cycle;
  const inV = (x, y, m = 1) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m;
  for (const Z of W.przeb.list) { if (Z.st === 'dead') { if (inV(Z.dx, Z.dy)) przDead(R, Z, c); continue; }
    const ali = Z.k === 'aligator', [x, y, q, run] = przPos(Z, c), h = Math.atan2(Z.x1 - Z.x0, Z.y1 - Z.y0) / D2R;
    if (ali) { const L = PRZK.aligator.lid, e = Math.min(1, (c - (Z.c0 - L)) / L);
      if (inV(Z.x0, Z.y0) && c < Z.c0 + 40) przLid(R, Z.x0, Z.y0, e);
      if (inV(Z.x1, Z.y1) && (q > 0.6 || Z.st === 'gone')) przLid(R, Z.x1, Z.y1, Z.st === 'gone' ? Math.max(0, 1 - (c - Z.gc) / 12) : Math.min(1, (q - 0.6) / 0.3)); }
    if (Z.st !== 'run' || !inV(x, y)) continue;
    if (ali) przAli(R, Z, x, y, h, c, Math.min(1, (c - (Z.c0 - PRZK.aligator.lid)) / PRZK.aligator.lid)); else przCat(R, Z, x, y, run ? h : h + 30 * Math.sin(c / 7) + 60, run, c); } }
function layer_2028_przebiegi(R) { drawPrzeb(R); }   // Z491 / Z498: the cats, the alligator, their dead
