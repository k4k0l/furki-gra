// @furki rank=1593 view
// furki — Z496 (v281e, D2486–D2487): the flying saucer's picture (ufo.js W.ufo — the host's, or the guest's copy from NETF 'uf'), after the
// light (it glows by night as by day): its shadow on the ground under it, the saucer over it — the higher, the bigger and the further up the
// screen (ufo.js ufoAlt) — a metal disc with a glass dome and a ring of lights going round; hunting, a green beam down to the ground, and a
// passer-by it took floating up the beam, turning and getting smaller, into its belly. View layer only: reads W, never writes it.
function drawUfo(R) {   // render.js after the light
  if (typeof UFO === 'undefined' || !UFO.on || !W.ufo || !W.ufo.list.length) return; const { X, Y, sc } = R, c = W.cycle;
  for (const U of W.ufo.list) { const al = ufoAlt(U, c), up = al * 0.32 * sc, rr = sc * (0.5 + al * 0.05), gx = X(U.x), gy = Y(U.y), ux = gx, uy = gy - up;
    g.save(); g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(gx, gy, sc * 0.55, sc * 0.4, 0, 0, Math.PI * 2); g.fill();
    if (U.ph === 'hunt') { const gr = g.createLinearGradient(ux, uy, gx, gy); gr.addColorStop(0, 'rgba(150,255,170,0.55)'); gr.addColorStop(1, 'rgba(120,255,150,0.18)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(ux - rr * 0.35, uy); g.lineTo(ux + rr * 0.35, uy);
      g.lineTo(gx + sc * UFO.grab * 1.6, gy); g.lineTo(gx - sc * UFO.grab * 1.6, gy); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(170,255,190,0.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(gx, gy, sc * UFO.grab * 1.6, sc * UFO.grab * 1.1, 0, 0, Math.PI * 2); g.stroke(); }
    for (const L of U.lifts || []) { const q = Math.min(1, (c - L.c0) / UFO.liftT), x = X(L.x) + (ux - X(L.x)) * q, y = Y(L.y) + (uy - Y(L.y)) * q, s = sc * 0.09 * (1 - 0.6 * q);
      g.save(); g.translate(x, y); g.rotate(q * 7); g.fillStyle = (typeof MAT === 'object' && MAT.ped && MAT.ped[L.col]) || '#c84'; g.fillRect(-s * 0.6, -s, s * 1.2, s * 2);
      g.fillStyle = '#e9c39b'; g.beginPath(); g.arc(0, -s * 1.3, s * 0.55, 0, Math.PI * 2); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, s * 0.4);
      g.beginPath(); g.moveTo(-s * 0.6, -s * 0.6); g.lineTo(-s * 1.4, -s * 1.5); g.moveTo(s * 0.6, -s * 0.6); g.lineTo(s * 1.4, -s * 1.5); g.stroke(); g.restore(); }   // (arms up)
    const disc = g.createLinearGradient(ux, uy - rr * 0.4, ux, uy + rr * 0.4); disc.addColorStop(0, '#d9dee4'); disc.addColorStop(0.5, '#8d959e'); disc.addColorStop(1, '#4a5058');
    g.fillStyle = disc; g.beginPath(); g.ellipse(ux, uy, rr, rr * 0.38, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2c3036'; g.lineWidth = Math.max(1, rr * 0.04); g.stroke();
    g.fillStyle = 'rgba(150,230,255,0.85)'; g.beginPath(); g.ellipse(ux, uy - rr * 0.18, rr * 0.38, rr * 0.3, 0, Math.PI, 0); g.fill();   // the dome
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + c * 0.15, lx = ux + Math.cos(a) * rr * 0.78, ly = uy + Math.sin(a) * rr * 0.26, on = (k + Math.floor(c / 4)) % 3 === 0;
      g.fillStyle = on ? '#fff36a' : k % 2 ? '#ff5a4a' : '#6af0ff'; g.beginPath(); g.arc(lx, ly, Math.max(1.5, rr * (on ? 0.09 : 0.06)), 0, Math.PI * 2); g.fill(); }
    g.restore(); } }
function layer_7040_ufo(R) { drawUfo(R); }   // Z496: the saucer over the town (after the light: it glows)
