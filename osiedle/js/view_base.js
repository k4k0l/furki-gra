// @furki rank=1650 view
// furki — Z193 (D180–D184, OWN): the military base drawn (base.js: its layout, base_army.js: its life). The ground: trodden earth inside the wall,
// the parade ground's concrete with its white lines, the asphalt from the hangar's door to the gate, the tank's ruts round its loop
// (render.js, after the ground). In the buildings' order (view_build.js, F.mil): the concrete wall with barbed wire on top, the watchtower on its
// four legs with a lookout under its roof, the sentry box in olive and white stripes with the barrier across the gate (up for the base's own,
// smashed when rammed), sandbags, the flagpole with the white-and-red flag waving by the clock (milFlag). The people and the trucks
// (view_actors.js): a soldier's helmet and rifle; the truck's cab, its canvas with ribs and the white star in a circle on its roof.
Object.assign(MAT.ped, { mil: '#55663a', milS: '#4a5a32' }); Object.assign(MAT.car, { olive: '#5b6a3c' });   // (the uniforms, the trucks' paint)
const MILLOOK = { ground: '#6e6650', speck: 'rgba(40,34,24,0.18)', parade: '#8d8778', line: 'rgba(240,236,224,0.8)', drive: '#4a4843', rut: 'rgba(40,36,28,0.35)',
  wall: ['#8b8676', '#a7a190'], wallH: 0.55, wire: 'rgba(60,62,60,0.9)', bags: ['#9c8a62', '#b5a37a'], bagH: 0.32, olive: ['#56633a', '#6c7a48'],
  box: 1.05, stripe: '#e8e2d2', bar: ['#e8e2d2', '#c8402e'], barH: 0.42, pole: 2.6, cloth: [0.95, 0.56], white: '#f0ece4', red: '#cf2f3a',
  tower: [1.5, 1.62, 2.15], lookout: '#55663a', helmet: '#3d4a26', rifle: '#1d1f1a', star: '#f2efe6' };
function drawBaseGround(R) {   // render.js after the ground: the compound's own ground
  if (!MILBASE || !W || !W.base) return; const B = MILBASE, D = B.D, { X, Y, sc, vis } = R; if (!vis(B.O)) return;
  const fill = (r, col) => { g.fillStyle = col; g.fillRect(X(r[0]), Y(r[3]), (r[1] - r[0]) * sc, (r[3] - r[2]) * sc); }, I = B.I;
  fill([I.x0, I.x1, I.y0, I.y1], MILLOOK.ground); g.fillStyle = MILLOOK.speck;
  for (let k = 0; k < 260; k++) { const x = I.x0 + ((k * 7.31) % 1) * (I.x1 - I.x0), y = I.y0 + ((k * 3.77) % 1) * (I.y1 - I.y0); g.fillRect(X(x), Y(y), 0.06 * sc, 0.05 * sc); }
  const Q = B.loop.P; g.strokeStyle = MILLOOK.rut; g.lineWidth = Math.max(2, 0.18 * sc);   // the tank's ruts round its loop, a track's width apart
  for (const o of [-0.32, 0.32]) { g.beginPath(); Q.forEach(([x, y], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1, px = X(x + dy / d * o), py = Y(y - dx / d * o); if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.stroke(); }
  const G = B.gate, H = B.hangar, n = G.side === 'N'; fill([G.x - 1.1, G.x + 1.1, n ? H.y1 : G.y, n ? G.y : H.y0], MILLOOK.drive);   // the asphalt to the hangar's door
  fill(D.parade, MILLOOK.parade); const [px0, px1, py0, py1] = D.parade; g.strokeStyle = MILLOOK.line; g.lineWidth = Math.max(1, 0.05 * sc);
  g.strokeRect(X(px0 + 0.2), Y(py1 - 0.2), (px1 - px0 - 0.4) * sc, (py1 - py0 - 0.4) * sc);
  const [lx, ly] = D.drill.line; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = lx + (c - 1.5) * BASE.drill.row, y = ly - r * BASE.drill.rowGap;
    g.fillStyle = MILLOOK.line; g.fillRect(X(x - 0.08), Y(y - 0.12), 0.16 * sc, 0.04 * sc); }   // the line-up's marks
  g.strokeStyle = 'rgba(240,236,224,0.45)'; g.setLineDash([0.3 * sc, 0.25 * sc]); g.beginPath(); B.drill.P.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.stroke(); g.setLineDash([]);
}
function drawMilFixed(R, F, prism) {   // view_build.js: a part of the compound in the buildings' order
  const { proj, sc } = R, L = MILLOOK, line = (a, b, w, col) => { g.strokeStyle = col; g.lineWidth = Math.max(1, w * sc); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  if (F.mil === 'wall') { prism(F, 0, L.wallH, L.wall[0], L.wall[1]); const hz = F.x1 - F.x0 >= F.y1 - F.y0, a0 = hz ? F.x0 : F.y0, a1 = hz ? F.x1 : F.y1;
    const c = hz ? (F.y0 + F.y1) / 2 : (F.x0 + F.x1) / 2;
    g.strokeStyle = L.wire; g.lineWidth = Math.max(1, 0.012 * sc); g.beginPath();   // the barbed wire: a coil along the top
    for (let t = a0, k = 0; t <= a1 + 1e-9; t += 0.12, k++) { const p = proj(hz ? t : c, hz ? c : t, L.wallH + (k % 2 ? 0.13 : 0.03)); if (k) g.lineTo(...p); else g.moveTo(...p); }
    g.stroke(); return; }
  if (F.mil === 'bags') { prism(F, 0, L.bagH, L.bags[0], L.bags[1]); const hz = F.x1 - F.x0 >= F.y1 - F.y0, a0 = hz ? F.x0 : F.y0, a1 = hz ? F.x1 : F.y1;
    for (let t = a0 + 0.3; t < a1 - 0.05; t += 0.3) line(proj(hz ? t : F.x0, hz ? F.y0 : t, L.bagH), proj(hz ? t : F.x1, hz ? F.y1 : t, L.bagH), 0.015, 'rgba(70,56,36,0.6)');
    return; }
  if (F.mil === 'tower') { const [ph, pt, rf] = L.tower, cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2;
    for (const [x, y] of [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]]) line(proj(x, y, 0), proj(x, y, ph), 0.06, '#4a4236');
    prism({ x0: F.x0 - 0.1, x1: F.x1 + 0.1, y0: F.y0 - 0.1, y1: F.y1 + 0.1 }, ph, pt, '#5b5040', '#7a6a52');
    const [sx, sy] = proj(cx, cy, pt + 0.05), s = sc * persS(R.E, pt); g.fillStyle = L.lookout; g.beginPath(); g.ellipse(sx, sy, 0.09 * s, 0.065 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = L.helmet; g.beginPath(); g.arc(sx, sy - 0.03 * s, 0.05 * s, 0, Math.PI * 2); g.fill();
    for (const [x, y] of [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]]) line(proj(x, y, pt), proj(x, y, rf - 0.05), 0.03, '#4a4236');
    prism({ x0: F.x0 - 0.18, x1: F.x1 + 0.18, y0: F.y0 - 0.18, y1: F.y1 + 0.18 }, rf - 0.05, rf, '#4f4a3a', '#6b6450'); return; }
  if (F.mil === 'box') { prism(F, 0, L.box, L.olive[0], L.olive[1]);   // the sentry box: olive, white stripes, a roof; then the barrier
    for (let k = 1; k < 4; k++) { const z = k * L.box / 4; line(proj(F.x0, F.y0, z), proj(F.x1, F.y0, z), 0.04, L.stripe); }
    prism({ x0: F.x0 - 0.08, x1: F.x1 + 0.08, y0: F.y0 - 0.08, y1: F.y1 + 0.08 }, L.box, L.box + 0.08, '#3f4a2a', '#4e5a34'); drawMilBar(R); return; }
  if (F.mil === 'flag') { const x = (F.x0 + F.x1) / 2, y = (F.y0 + F.y1) / 2, top = L.pole; line(proj(x, y, 0), proj(x, y, top), 0.035, '#c8c4bc');
    const [fl, fh] = L.cloth, pts = milFlag(W ? W.cycle : 0), half = (z0, z1, col) => { g.fillStyle = col; g.beginPath();
      pts.forEach(([u, w], i) => (i ? g.lineTo(...proj(x + u * fl, y + w, z0 - u * 0.04)) : g.moveTo(...proj(x + u * fl, y + w, z0))));
      for (let i = pts.length - 1; i >= 0; i--) { const [u, w] = pts[i]; g.lineTo(...proj(x + u * fl, y + w, z1 - u * 0.04)); } g.closePath(); g.fill(); };
    half(top - 0.02, top - 0.02 - fh / 2, L.white); half(top - 0.02 - fh / 2, top - 0.02 - fh, L.red);
    const [kx, ky] = proj(x, y, top); g.fillStyle = '#d8b34a'; g.beginPath(); g.arc(kx, ky, Math.max(1.5, 0.04 * sc), 0, Math.PI * 2); g.fill(); return; }
  prism(F, 0, F.h || 0.3, L.wall[0], L.wall[1]);
}
function drawMilBar(R) {   // the barrier across the gate: from its post at the gate's far side, up for the base's own, smashed (lying, broken) when rammed
  const G = MILBASE.gate, S = W && W.base, { proj, sc } = R, L = MILLOOK, n = G.side === 'N', y = G.y + (n ? -0.07 : 0.07), px = G.x1 + 0.1, len = G.x1 - G.x0 + 0.05;
  const post = proj(px, y, 0), top = proj(px, y, L.barH + 0.05); g.strokeStyle = '#3a3a34'; g.lineWidth = Math.max(2, 0.06 * sc); g.beginPath(); g.moveTo(...post); g.lineTo(...top); g.stroke();
  const smashed = S && W.cycle - S.smashT < ARMY.smash, a = (S ? S.bar : 0) * 80 * D2R;
  const ends = smashed ? [[px, y, L.barH, px - len * 0.45, y + 0.25, 0.05], [px - len * 0.5, y + 0.35, 0.03, px - len, y + 0.6, 0.03]]
    : [[px, y, L.barH, px - Math.cos(a) * len, y, L.barH + Math.sin(a) * len]];
  for (const [x0, y0, z0, x1, y1, z1] of ends) for (let k = 0; k < 6; k++) { const u0 = k / 6, u1 = (k + 1) / 6, at = (u) => proj(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u);
    g.strokeStyle = L.bar[k % 2]; g.lineWidth = Math.max(2, 0.07 * sc); g.beginPath(); g.moveTo(...at(u0)); g.lineTo(...at(u1)); g.stroke(); }
}
function drawSoldierKit(g, sc, p, held) {   // view_actors.js, in the person's frame (forward −y): the rifle ahead (on the shoulder in the drill), the helmet;
  // held — the figure holds the rifle in its hands (view_ludzie.js, Z434): only the helmet here
  if (typeof drawRecruitKit === 'function' && drawRecruitKit(g, sc, p)) return;   // Z276: a recruit, a corporal (view_base2.js)
  const drill = p.mil && (p.mil.role === 'drill') && p.mode === 'mil'; g.fillStyle = MILLOOK.rifle;
  if (held) return soldierHelmet(g, sc);   // Z434: the rifle in the figure's hands — only the helmet here
  if (drill) { g.save(); g.rotate(-0.5); g.fillRect(0.05 * sc, -0.16 * sc, 0.024 * sc, 0.2 * sc); g.restore(); } else g.fillRect(0.035 * sc, -0.22 * sc, 0.026 * sc, 0.19 * sc);
  soldierHelmet(g, sc);
}
function soldierHelmet(g, sc) {   // a soldier's helmet over his head (drawSoldierKit)
  g.fillStyle = MILLOOK.helmet; g.beginPath(); g.arc(0, -0.04 * sc, 0.052 * sc, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(20,24,12,0.7)'; g.lineWidth = Math.max(1, 0.012 * sc); g.stroke();
}
function drawMilTruck(g, V, Wv, L, sc) {   // view_actors.js, in the body's frame (forward −y): the cab, the canvas with its ribs, the white star in a circle on it
  const wreck = V.state === 'wreck', cab = 0.3 * L, x0 = -Wv / 2 + 0.03, w = Wv - 0.06;
  g.fillStyle = wreck ? '#33332c' : '#4c5832'; g.fillRect(x0 * sc, -L / 2 * sc, w * sc, cab * sc);
  g.fillStyle = 'rgba(20,28,40,0.75)'; g.fillRect((x0 + 0.04) * sc, (-L / 2 + 0.05) * sc, (w - 0.08) * sc, 0.09 * sc);
  g.fillStyle = wreck ? '#3a3a34' : '#6c7a4a'; g.fillRect(x0 * sc, (-L / 2 + cab + 0.03) * sc, w * sc, (L - cab - 0.06) * sc);
  g.strokeStyle = 'rgba(30,36,20,0.55)'; g.lineWidth = Math.max(1, 0.015 * sc);
  for (let k = 1; k < 5; k++) { const y = -L / 2 + cab + 0.03 + k * (L - cab - 0.06) / 5; g.beginPath(); g.moveTo(x0 * sc, y * sc); g.lineTo((x0 + w) * sc, y * sc); g.stroke(); }
  if (wreck) return; const cy = (cab + 0.03 + (L - cab - 0.06) / 2 - L / 2) * sc, r = Math.min(w * 0.36, 0.2) * sc;
  g.strokeStyle = MILLOOK.star; g.lineWidth = Math.max(1, r * 0.16); g.beginPath(); g.arc(0, cy, r, 0, Math.PI * 2); g.stroke();
  g.fillStyle = MILLOOK.star; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = (k % 2 ? 0.38 : 0.92) * r * 0.95;
    g.lineTo(Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.fillStyle = '#6c7a4a';   // (view_actors.js fills a car's rear window after this: on a truck it is the canvas)
}
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1100_baseGround(R) { drawBaseGround(R); }   // Z193: the military base's ground
