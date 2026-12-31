// @furki rank=1640 view
// furki sandbox — Z122: the tank drawn on its body's place (view_actors.js, in the body's frame: across x, forward −y): the tracks
// with their treads running as it moves, the hull's deck, and the turret turned by its own angle with the long barrel.
function drawTank(g, V, Wv, L, sc) {
  const tw = 0.2, run = ((V.odo || 0) * 6) % 1; V.odo = (V.odo || 0) + Math.abs(signedV(V.st));
  for (const s of [-1, 1]) { const x = s * (Wv / 2 - tw / 2) * sc; g.fillStyle = '#2c2a24'; g.fillRect(x - tw / 2 * sc, -L / 2 * sc, tw * sc, L * sc);
    g.fillStyle = '#4a463c'; for (let k = 0; k < 9; k++) { const y = (-L / 2 + ((k + run) / 9) * L) * sc; g.fillRect(x - tw / 2 * sc, y, tw * sc, 0.03 * sc); } }
  g.fillStyle = V.state === 'wreck' ? '#3a3a34' : '#5f6d3e'; g.fillRect(-(Wv / 2 - tw) * sc, -(L / 2 - 0.05) * sc, (Wv - 2 * tw) * sc, (L - 0.1) * sc);
  g.save(); g.rotate((V.turret || 0) * D2R); g.fillStyle = '#4e5c32'; g.fillRect(-0.05 * sc, -(0.25 + 0.95) * sc, 0.1 * sc, 0.95 * sc);
  g.fillStyle = V.state === 'wreck' ? '#3a3a34' : '#6b7a46'; g.beginPath(); g.arc(0, 0, 0.3 * sc, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(20,24,12,0.6)'; g.lineWidth = Math.max(1, 0.02 * sc); g.stroke(); g.restore();
}
