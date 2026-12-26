// @furki rank=1380 view
// furki sandbox — how small props look (view layer, not in the simulation core). Called from render.js's draw(), in the prop's frame.
// Z42: a melon's stripes roll the way it moves (q.roll, the rolling phase from props.js). Z61: the melon crate is a slatted box with
// the same melons in it as the ones that fall out. Z51: rubbish from a bin in colour.
function drawMelon(g, r, roll) {   // stripes are meridians seen from above: chords across the way it rolls, moving with the phase
  g.fillStyle = '#2f6a26'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a6dd7a'; g.lineWidth = Math.max(1, r * 0.22);
  for (let k = 0; k < 4; k++) { const ph = (((roll + k * Math.PI / 4) % Math.PI) + Math.PI) % Math.PI, y = -r * Math.cos(ph), hw = r * Math.sin(ph);   // (≥ 0: a negative phase gave a negative radius and the canvas threw — the game froze, v52)
    g.beginPath(); g.ellipse(0, y, hw, r * 0.18 * Math.sin(ph), 0, 0, Math.PI); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(-r * 0.35, -r * 0.35, r * 0.3, 0, Math.PI * 2); g.fill();   // a highlight
}
function drawMelonCrate(g, r) {   // planks, a dark inside, five melons
  g.fillStyle = '#7a5428'; g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = '#2a1d10'; g.fillRect(-r * 0.86, -r * 0.86, r * 1.72, r * 1.72);
  for (const [a, b] of [[-0.42, -0.42], [0.42, -0.42], [0, 0.05], [-0.42, 0.48], [0.42, 0.48]]) { g.save(); g.translate(a * r, b * r); drawMelon(g, r * 0.4, a * 3 + b * 5); g.restore(); }
  g.fillStyle = '#b07a3e'; for (const y of [-1, 1]) g.fillRect(-r, y * r - (y > 0 ? r * 0.16 : 0), r * 2, r * 0.16);   // two slats across the top and bottom edges
  g.strokeStyle = '#5a3c1c'; g.lineWidth = 1; g.strokeRect(-r, -r, r * 2, r * 2);
}
function drawTrash(g, v, r) {   // Z51 (view): rubbish from a knocked-over bin, in colour — in the prop's frame, r in pixels
  if (v === 0) { g.strokeStyle = '#f2d23a'; g.lineWidth = Math.max(1.5, r * 0.55); g.beginPath(); g.arc(0, r * 0.3, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (v === 1) { g.fillStyle = '#d8332a'; g.beginPath(); g.arc(0, 0, r * 0.7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4f9a3a'; g.fillRect(-r * 0.15, -r * 0.8, r * 0.3, r * 0.25); }
  else if (v === 2) { g.fillStyle = '#2a5fd0'; g.fillRect(-r * 0.8, -r * 0.45, r * 1.6, r * 0.9); g.fillStyle = '#c9d1d9'; g.fillRect(r * 0.6, -r * 0.45, r * 0.25, r * 0.9); }
  else if (v === 3) { g.fillStyle = '#ece6d8'; g.beginPath(); g.moveTo(-r * 0.7, -r * 0.4); g.lineTo(r * 0.5, -r * 0.6); g.lineTo(r * 0.7, r * 0.3); g.lineTo(-r * 0.3, r * 0.6); g.closePath(); g.fill(); }
  else { g.fillStyle = '#3f8f4a'; g.fillRect(-r * 0.75, -r * 0.3, r * 1.2, r * 0.6); g.fillRect(r * 0.45, -r * 0.15, r * 0.4, r * 0.3); }
}
function drawBall(g, r, col, roll) {   // Z86: five patches on a sphere turned by the rolling phase about the axis across its way (as the melon's
  // stripes, Z42); a patch on the far side is not drawn, one near the edge is foreshortened
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a2420';
  for (let k = 0; k < 6; k++) { const th = k === 5 ? 0 : (k % 2 ? 0.55 : -0.55), ph = k === 5 ? Math.PI / 2 : k * 2 * Math.PI / 5;
    const x = Math.sin(th), y = Math.cos(th) * Math.sin(ph), z = Math.cos(th) * Math.cos(ph), y2 = y * Math.cos(roll) - z * Math.sin(roll), z2 = y * Math.sin(roll) + z * Math.cos(roll);
    if (z2 <= 0.05) continue; g.beginPath(); g.ellipse(x * r * 0.8, -y2 * r * 0.8, r * 0.24 * (0.4 + 0.6 * z2), r * 0.24 * z2 ** 0.5, 0, 0, Math.PI * 2); g.fill(); }
}
// Z167 (OWN): a scooter on the ground, in its frame (r: its radius on screen) — lying on its side (the wheels flat, the stem and the bar along the
// ground), standing where a ride ended (with SCOOT.wreck: its deck, the bar across, a long shadow), bent (the deck kinked, the stem folded, the
// front wheel off) or burnt (charred on a sooty patch, in flames for a while). The same shape for a guest (replicate.mjs brings the state).
function drawScooter(g, q, r, cyc) {
  if (!SCOOT.wreck) { g.fillStyle = q.col; g.fillRect(-r * 1.5, -r * 0.3, r * 3, r * 0.6); g.strokeStyle = '#d8f5ee'; g.lineWidth = Math.max(1.5, r * 0.2); g.beginPath();
    g.moveTo(r * 1.5, -r * 0.8); g.lineTo(r * 1.5, r * 0.8); g.stroke(); return; }   // (the switch off: drawn exactly as v171)
  const k = q.wreck || 0, up = q.parked && k !== 1, deck = k === 2 ? '#2b2622' : k === 1 ? '#23806e' : q.col, metal = k === 2 ? '#4a423b' : '#cfd8d4';
  const tyre = k === 2 ? '#0d0b0a' : '#1c1a18', lw = Math.max(1.5, r * 0.2), line = (pts) => { g.beginPath(); g.moveTo(pts[0] * r, pts[1] * r);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i] * r, pts[i + 1] * r); g.stroke(); };
  if (k === 2) { g.fillStyle = 'rgba(18,13,9,0.5)'; g.beginPath(); g.ellipse(0, r * 0.3, r * 2.5, r * 1.8, 0, 0, Math.PI * 2); g.fill(); }   // soot on the ground
  g.strokeStyle = metal; g.lineWidth = lw;
  if (up) {   // standing: the stem's shadow, the deck, the wheels edge-on, the bar across with its grips
    g.save(); g.strokeStyle = 'rgba(8,5,3,0.35)'; line([1.4, 0, 2.7, 1.7]); g.restore();
    g.fillStyle = deck; g.fillRect(-r * 1.5, -r * 0.22, r * 2.9, r * 0.44); g.fillStyle = tyre; g.fillRect(-r * 1.8, -r * 0.1, r * 0.55, r * 0.2); g.fillRect(r * 1.2, -r * 0.1, r * 0.55, r * 0.2);
    line([1.4, -0.95, 1.4, 0.95]); g.fillStyle = tyre; g.fillRect(r * 1.28, -r * 1.1, r * 0.24, r * 0.32); g.fillRect(r * 1.28, r * 0.78, r * 0.24, r * 0.32); }
  else if (k === 1) {   // bent: the front half of the deck kinked, the stem folded, the bar askew, the front wheel off beside it, bits
    g.fillStyle = tyre; g.beginPath(); g.arc(-r * 1.45, 0, r * 0.36, 0, Math.PI * 2); g.moveTo(-r * 0.25, -r * 1.55); g.ellipse(-r * 0.6, -r * 1.55, r * 0.36, r * 0.24, 0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = deck; g.fillRect(-r * 1.45, -r * 0.24, r * 1.35, r * 0.48); g.save(); g.translate(-r * 0.1, 0); g.rotate(0.5); g.fillRect(0, -r * 0.24, r * 1.25, r * 0.48); g.restore();
    line([1.0, 0.6, 1.3, 1.45, 2.15, 1.75]); line([1.75, 1.2, 2.55, 2.3]);
    g.strokeStyle = 'rgba(235,245,240,0.7)'; g.lineWidth = 1; line([-1.2, -0.1, -0.6, 0.12, -0.9, 0.18]);   // scratches
    g.fillStyle = '#3a3633'; for (const [x, y] of [[0.4, -0.9], [-1.0, 0.95], [1.9, 0.4]]) g.fillRect(x * r, y * r, r * 0.18, r * 0.14); }
  else {   // lying on its side (a burnt one too, charred): the wheels as discs, the deck, the stem along the ground, the bar at its end
    g.fillStyle = tyre; g.beginPath(); for (const x of [-1.45, 1.35]) { g.moveTo((x + 0.36) * r, 0); g.ellipse(x * r, 0, r * (k ? 0.44 : 0.36), r * (k ? 0.3 : 0.36), 0, 0, Math.PI * 2); }
    g.fill(); g.fillStyle = deck; g.fillRect(-r * 1.45, -r * 0.24, r * 2.65, r * 0.48); line([1.35, 0, 1.35, 2.3]); line([0.75, 2.3, 1.95, 2.3]);
    g.fillStyle = tyre; g.fillRect(r * 0.6, r * 2.18, r * 0.3, r * 0.24); g.fillRect(r * 1.8, r * 2.18, r * 0.3, r * 0.24); }   // (the grips)
  if (q.fireT > 0) { const f = Math.min(1, q.fireT / 30);   // flames while it burns, smaller as they die
    for (let i = 0; i < 3; i++) { const s = (0.45 + 0.25 * Math.sin(cyc * 1.3 + i * 2.1)) * r * (0.5 + 0.5 * f), x = (i - 1) * r * 0.9, y = Math.sin(cyc * 0.7 + i * 2) * r * 0.3;
      g.fillStyle = `rgba(255,${120 + i * 40},50,0.8)`; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,230,140,0.85)'; g.beginPath();
      g.arc(x, y, s * 0.45, 0, Math.PI * 2); g.fill(); } }
}
