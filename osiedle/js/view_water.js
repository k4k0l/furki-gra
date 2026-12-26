// @furki rank=1370 view
// furki sandbox — the view of things on the water (view layer, not in the simulation core). Called from render.js's draw().
// Z40/Z65: the motorboat read as a white car going to and fro on the river — now a hull with a pointed bow, a cabin and a wake.
// Z44: a swimmer (you or a pedestrian) leaves rings on the water like the sinking melons do. Z64: bubbles over a sinking car.
function drawWake(g, V, x, y, hd, sc, X, Y, cycle) {   // two foam lines opening out behind the stern, longer the faster it goes
  const v = Math.abs(V.st.v || 0); if (v < 0.01) return; const a = hd * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)];
  const sx = x - f[0] * V.t.L / 2, sy = y - f[1] * V.t.L / 2, len = 1.7 * Math.min(1, v / 0.06);
  g.lineCap = 'round';
  for (const s of [-1, 1]) { const ex = sx - f[0] * len + r[0] * s * len * 0.32, ey = sy - f[1] * len + r[1] * s * len * 0.32;
    const gr = g.createLinearGradient(X(sx), Y(sy), X(ex), Y(ey)); gr.addColorStop(0, 'rgba(235,245,250,0.75)'); gr.addColorStop(1, 'rgba(235,245,250,0)');
    g.strokeStyle = gr; g.lineWidth = Math.max(2.5, 0.1 * sc); g.beginPath(); g.moveTo(X(sx + r[0] * s * 0.1), Y(sy + r[1] * s * 0.1)); g.lineTo(X(ex), Y(ey)); g.stroke(); }
  g.fillStyle = 'rgba(240,248,252,0.55)';   // churned water right behind the stern
  for (let k = 0; k < 7; k++) { const d = ((cycle * 0.15 + k / 7) % 1) * len * 0.6, w = ((k * 3.7) % 1 - 0.5) * 0.25 * (1 + d);
    g.beginPath(); g.arc(X(sx - f[0] * d + r[0] * w), Y(sy - f[1] * d + r[1] * w), Math.max(1.5, 0.035 * sc), 0, Math.PI * 2); g.fill(); }
}
function drawBoat(g, V, sc) {   // in the car's local frame (translated and rotated by the caller): pointed bow forward (−y on screen)
  const L = V.t.L * sc, Wd = V.t.W * sc;
  g.fillStyle = 'rgba(8,5,3,0.35)'; g.beginPath(); g.ellipse(0.04 * sc, 0.05 * sc, Wd * 0.55, L * 0.52, 0, 0, Math.PI * 2); g.fill();   // its shadow on the water
  const cop = !!V.t.copboat;   // Z215: the police boat — a blue hull band and cabin, a light bar flashing red and blue while it chases
  g.fillStyle = V.state === 'wreck' ? '#3a332c' : cop ? '#e3e7ec' : '#eef0ec'; g.beginPath(); g.moveTo(0, -L / 2); g.quadraticCurveTo(Wd / 2, -L * 0.18, Wd / 2, L * 0.38);
  g.lineTo(Wd * 0.42, L / 2); g.lineTo(-Wd * 0.42, L / 2); g.lineTo(-Wd / 2, L * 0.38); g.quadraticCurveTo(-Wd / 2, -L * 0.18, 0, -L / 2); g.closePath(); g.fill();
  g.strokeStyle = cop ? '#1f3f8f' : V.t.fast ? '#c8302a' : V.t.yacht ? '#1d2f52' : '#2f6f8f'; g.lineWidth = Math.max(1.5, (cop || V.t.fast ? 0.07 : 0.035) * sc); g.stroke();   // a blue
  // stripe along the gunwale (Z195: the fast motorboat's red, the yacht's navy)
  if (V.t.yacht) { drawYacht(g, V, L, Wd, sc); return; }   // Z195: a yacht — teak deck, cabin, the mast and the furled sail on its boom
  g.fillStyle = '#c9b48a'; g.fillRect(-Wd * 0.3, -L * 0.02, Wd * 0.6, L * 0.36);   // the deck aft
  g.fillStyle = '#2a3a44'; g.beginPath(); g.moveTo(-Wd * 0.32, -L * 0.04); g.lineTo(Wd * 0.32, -L * 0.04); g.lineTo(Wd * 0.24, -L * 0.2); g.lineTo(-Wd * 0.24, -L * 0.2); g.closePath(); g.fill();   // windscreen
  g.fillStyle = '#5a4a3a'; g.fillRect(-Wd * 0.12, L * 0.42, Wd * 0.24, L * 0.1);   // the outboard
  if (!cop || V.state === 'wreck') return; const on = copBoatChasing(V), k = Math.floor((W.cycle || 0) / 4) % 2;
  g.fillStyle = '#1f3f8f'; g.fillRect(-Wd * 0.26, L * 0.02, Wd * 0.52, L * 0.22);   // the blue cabin roof
  g.fillStyle = on && k ? '#ff463c' : '#8a2a26'; g.fillRect(-Wd * 0.3, L * 0.08, Wd * 0.3, L * 0.07);   // the light bar: red half
  g.fillStyle = on && !k ? '#5082ff' : '#26407a'; g.fillRect(0, L * 0.08, Wd * 0.3, L * 0.07);   // and blue half
}
function drawYacht(g, V, L, Wd, sc) {   // Z195 (drawBoat): the marina's slow yacht, seen from above
  g.fillStyle = '#b98c58'; g.beginPath(); g.ellipse(0, L * 0.05, Wd * 0.36, L * 0.38, 0, 0, Math.PI * 2); g.fill();   // the teak deck
  g.fillStyle = '#f2efe6'; g.fillRect(-Wd * 0.24, -L * 0.12, Wd * 0.48, L * 0.3); g.fillStyle = '#2a3a44'; g.fillRect(-Wd * 0.2, -L * 0.13, Wd * 0.4, L * 0.04);   // the cabin
  g.strokeStyle = '#d8d0c0'; g.lineWidth = Math.max(1.5, 0.05 * sc); g.beginPath(); g.moveTo(0, -L * 0.2); g.lineTo(0, L * 0.38); g.stroke();   // the boom
  g.strokeStyle = '#e9e2cf'; g.lineWidth = Math.max(2, 0.09 * sc); g.beginPath(); g.moveTo(0, -L * 0.16); g.lineTo(0, L * 0.32); g.stroke();   // the sail on it
  g.fillStyle = '#7d7a72'; g.beginPath(); g.arc(0, -L * 0.2, Math.max(1.5, 0.06 * sc), 0, Math.PI * 2); g.fill();   // the mast's foot
}
function drawSwimRings(g, x, y, sc, X, Y, cycle, seed) {   // two rings spreading round a swimmer
  for (const k of [0, 0.5]) { const t = ((cycle + seed * 7) / 30 + k) % 1; g.strokeStyle = `rgba(225,240,248,${(0.55 * (1 - t)).toFixed(2)})`; g.lineWidth = Math.max(1, 0.025 * sc);
    g.beginPath(); g.ellipse(X(x), Y(y), (0.14 + t * 0.32) * sc, (0.1 + t * 0.24) * sc, 0, 0, Math.PI * 2); g.stroke(); }
}
function drawBubbles(g, x, y, sc, X, Y, t, L) {   // Z64: air coming up from a sinking car — rising, growing, popping
  g.strokeStyle = 'rgba(225,240,248,0.8)'; g.lineWidth = Math.max(1, 0.02 * sc);
  for (let k = 0; k < 7; k++) { const ph = ((t * 0.07 + k * 0.143) % 1), a = k * 2.4, d = (0.1 + ((k * 0.37) % 1) * L * 0.4) * (1 - ph * 0.3);
    g.beginPath(); g.arc(X(x + Math.cos(a) * d), Y(y + Math.sin(a) * d), (0.025 + 0.05 * ph) * sc, 0, Math.PI * 2); g.stroke(); }
}
function drawQuayWalls(g, proj, cx, cy, vx0, vx1, sc) {   // Z46: a quay wall face from the street (0) down to the water (−0.4), where the eye sees it
  const D = LEVEL.water, x0 = Math.max(0, vx0), x1 = Math.min(WW, vx1);
  for (const [y, faces] of [[RIVER.y0, cy > RIVER.y0], [RIVER.y1, cy < RIVER.y1]]) { if (!faces) continue; const s = y === RIVER.y0 ? 1 : -1;
    const sh = g.createLinearGradient(...proj(cx, y, D), ...proj(cx, y + s * 0.45, D)); sh.addColorStop(0, 'rgba(4,10,12,0.55)'); sh.addColorStop(1, 'rgba(4,10,12,0)');
    g.fillStyle = sh; g.beginPath(); for (const [px, py] of [proj(x0, y, D), proj(x1, y, D), proj(x1, y + s * 0.45, D), proj(x0, y + s * 0.45, D)]) g.lineTo(px, py); g.fill();   // its shadow
    g.fillStyle = '#5c5246'; g.beginPath(); for (const [px, py] of [proj(x0, y, 0), proj(x1, y, 0), proj(x1, y, D), proj(x0, y, D)]) g.lineTo(px, py); g.fill();   // the wall face
    g.strokeStyle = 'rgba(30,26,22,0.6)'; g.lineWidth = Math.max(1, sc * 0.015);
    for (let x = Math.ceil(x0 / 0.6) * 0.6; x < x1; x += 0.6) { const a = proj(x, y, 0), b = proj(x, y, D); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }   // stone joints
}
// Z210 (Michał 5.12, the scene „nabrzeże”: „schodki wyglądają jak zniekształcone, mają nieudaną głębię. Zastąp je drabinką”): a steel ladder in
// the quay wall, in the wall's own perspective — two rails and rungs from the water (a level down) up the wall's face to the street, where its
// grab hoop stands 0.3 b over the kerb; from the land side the wall's face is hidden and only the hoop shows. (x, y) on the quay's line; hz:
// the line runs west–east; s: the water on its +s side. Both maps: the estate's steps (view_actors.js), the town's ladders (view_city.js).
function drawQuayLadder(g, proj, x, y, hz, s, ex, ey, sc) {
  const P = (u, d, z) => proj(hz ? x + u : x + s * d, hz ? y + s * d : y + u, z), D = LEVEL.water, face = ((hz ? ey - y : ex - x) * s) > 0;
  const line = (a, b) => { g.moveTo(...a); g.lineTo(...b); }, steel = (w, draw) => { for (const [col, k] of [['#24211d', 1.9], ['#b4afa4', 1]]) {
    g.strokeStyle = col; g.lineWidth = Math.max(k, sc * w * k); g.beginPath(); draw(); g.stroke(); } };   // (galvanised steel, a dark edge: it reads on stone and slabs)
  g.lineCap = 'round';
  if (face) { g.strokeStyle = 'rgba(8,10,12,0.35)'; g.lineWidth = Math.max(2, sc * 0.09); g.beginPath(); line(P(-0.08, 0.01, D), P(-0.08, 0.01, 0)); line(P(0.08, 0.01, D), P(0.08, 0.01, 0));
    g.stroke();   // its shadow on the wall
    steel(0.016, () => { for (let z = D + 0.12; z < -0.02; z += 0.16) line(P(-0.14, 0.04, z), P(0.14, 0.04, z)); });   // the rungs
    steel(0.022, () => { for (const u of [-0.15, 0.15]) line(P(u, 0.04, D - 0.05), P(u, 0.04, 0)); }); }   // the rails
  steel(0.022, () => { for (const u of [-0.15, 0.15]) { g.moveTo(...P(u, 0.04, 0)); g.quadraticCurveTo(...P(u, 0.02, 0.38), ...P(u, -0.2, 0.3)); g.lineTo(...P(u, -0.22, 0)); } });
  g.lineCap = 'butt'; }   // the grab hoops over the kerb, both sides
