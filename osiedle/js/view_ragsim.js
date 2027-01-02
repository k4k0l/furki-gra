// @furki rank=1413 view
// furki — Z303 (D400–D403, OWN): the puppets of the dead drawn from their points (ragsim.js on the host, ragnet.js rg on the guest — the same
// picture): the torso a thick stroke in the clothes' colour, the arms too, the legs dark, the head a ball of hair; a link torn — a red stump on
// both ends and a little blood under a loose part; a point up in the air casts its shadow off it and the body grows nearer the eye (Z425: from above). The body's pool stays where it
// fell (view_ground.js draws the pool, not the figure, of a body that is a puppet: pupDrawn). A wheel rolling over a puppet rocks the car on
// its springs a little (view_susp.js → pupBump: a mini speed bump, for traffic and the guest's copies too). RAGDOLL=0: none of it.
const PUPV = { list: [], zs: 1.3, zmax: 1.5, legCol: FIGW.leg, bump: 0.4, ww: 0.045, pr: 0.07, torso: FIGW.torso, limb: FIGW.limb, head: FIGW.head };   // (Z425: FIGW)
function pupsOf(W) {   // the puppets to draw: { x[7], y[7], z[7], mask, gone, col, px?, py? }
  if (W.netPup) return [...W.netPup.values()];
  return (W.rags || []).filter((R) => R.p && typeof RAGSIM === 'object' && RAGSIM.on); }
function pupDrawn(W, b) {   // view_ground.js: this entry's figure is a puppet's piece (drawn here, not as a body)
  if (b.pup) return typeof RAGSIM === 'object' && RAGSIM.on && !!b.pup.p; return b.nid != null && !!W.netPupE && W.netPupE.has(b.nid); }
function pupBump(s0, st, t) {   // view_susp.js: a wheel of this drawn vehicle rolled over a puppet's torso since its last drawn step → { u, pitch } or null
  if (!PUPV.list.length || typeof wheelsAt !== 'function') return null; let P0 = null, P1 = null;
  for (const Q of PUPV.list) for (const i of [0, 1]) { if (Q.gone >> i & 1 || Math.abs(Q.x[i] - st.x) > 1.5 || Math.abs(Q.y[i] - st.y) > 1.5) continue;
    if (!P0) { P0 = wheelsAt(s0, t); P1 = wheelsAt(st, t); }
    for (let w = 0; w < 4; w++) { const ax = P0[w][0], ay = P0[w][1], dx = P1[w][0] - ax, dy = P1[w][1] - ay, L2 = dx * dx + dy * dy; if (L2 < 1e-8) continue;
      const k = Math.max(0, Math.min(1, ((Q.x[i] - ax) * dx + (Q.y[i] - ay) * dy) / L2)); if (k <= 0 || k >= 1) continue;
      if (Math.hypot(ax + dx * k - Q.x[i], ay + dy * k - Q.y[i]) < PUPV.ww + PUPV.pr) return { u: Math.sqrt(L2), pitch: w < 2 ? -1 : 1 }; } }
  return null; }
function drawPups(R, live) {   // the layer: every puppet in view (live: Z384's flung living only, over the water — layer_2010; else the rest)
  const { X, Y, sc, vx0, vx1, vy0, vy1, alpha } = R, all = live ? PUPV.list : (PUPV.list = pupsOf(W)), L = all.filter((Q) => !!Q.live === !!live), host = !W.netPup;
  for (const Q of L) { const there = (i) => !(Q.gone >> i & 1); if (![0, 1, 2, 3, 4, 5, 6].some(there)) continue;
    let inV = false; for (let i = 0; i < 7; i++) if (there(i) && Q.x[i] > vx0 - 1 && Q.x[i] < vx1 + 1 && Q.y[i] > vy0 - 1 && Q.y[i] < vy1 + 1) inV = true; if (!inV) continue;
    const al = host ? alpha : 1, px = (i) => (host ? Q.px[i] + (Q.x[i] - Q.px[i]) * al : Q.x[i]), py = (i) => (host ? Q.py[i] + (Q.y[i] - Q.py[i]) * al : Q.y[i]);
    // Z425 (D860): from above as the living — a point up in the air no longer drawn up the screen (v242: 0.8 of its height, a second camera); its
    // shadow falls off it the sun's way, the further the higher, and the body flung up grows as it nears the eye (PUPV.zs per b of height, at most
    // PUPV.zmax — as your hop, view_ludzie.js LUDV.hop, and a car in the air, jump.js): spread from its middle on the ground, its strokes thicker
    let mx = 0, my = 0, nz = 0, zz = 0; for (let i = 0; i < 7; i++) if (there(i)) { mx += X(px(i)); my += Y(py(i)); zz += Math.max(0, Q.z[i]); nz++; } mx /= nz; my /= nz;
    const kz = (i) => Math.min(PUPV.zmax, 1 + PUPV.zs * Math.max(0, Q.z[i])), K = Math.min(PUPV.zmax, 1 + PUPV.zs * zz / nz), s2 = sc * K;
    const SX = (i) => mx + (X(px(i)) - mx) * kz(i), SY = (i) => my + (Y(py(i)) - my) * kz(i), col = MAT.ped[Q.col] || Q.col || '#888';
    const kit = typeof strojOf === 'function' ? strojOf(Q.col) : null;   // Z507 (D2560): the dead man's outfit — the vest and its straps, the helmet, the hat (view_stroje.js)
    g.fillStyle = 'rgba(14,10,6,0.25)'; for (let i = 0; i < 7; i++) if (there(i) && Q.z[i] > 0.02) { g.beginPath(); g.arc(X(px(i)) + Q.z[i] * 0.5 * sc, Y(py(i)) + Q.z[i] * 0.6 * sc,
      0.03 * sc, 0, Math.PI * 2); g.fill(); }
    g.lineCap = 'round';
    for (let l = 0; l < 6; l++) { const [a, b] = RAGLINK[l]; if (!there(a) || !there(b)) continue;
      if (!(Q.mask >> l & 1)) { g.fillStyle = '#a81a16'; for (const i of [a, b]) { g.beginPath(); g.arc(SX(i), SY(i), 0.028 * s2, 0, Math.PI * 2); g.fill(); } continue; }   // (stumps)
      g.strokeStyle = l >= 4 ? PUPV.legCol : kit ? (l === 0 ? kit.torso : kit.arms) : col; g.lineWidth = Math.max(1.5, (l === 0 ? PUPV.torso : PUPV.limb) * s2);
      g.beginPath(); g.moveTo(SX(a), SY(a)); g.lineTo(SX(b), SY(b)); g.stroke(); }
    if (kit && there(0) && there(1) && Q.mask & 1) strojPupPasy(g, kit, SX(0), SY(0), SX(1), SY(1), s2);   // (Z507: the straps over the torso)
    const lone = (i) => RAGLINK.every(([a, b], l) => (a !== i && b !== i) || !(Q.mask >> l & 1));
    for (let i = 3; i < 7; i++) if (there(i) && lone(i)) { g.fillStyle = 'rgba(150,18,16,0.7)'; g.beginPath(); g.ellipse(X(px(i)), Y(py(i)), 0.06 * sc, 0.04 * sc, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = i >= 5 ? PUPV.legCol : kit ? kit.arms : col; g.lineWidth = Math.max(1.5, PUPV.limb * s2); g.beginPath(); g.moveTo(SX(i) - 0.05 * s2, SY(i)); g.lineTo(SX(i) + 0.05 * s2, SY(i)); g.stroke(); }
    if (there(2)) { if (lone(2)) { g.fillStyle = 'rgba(150,18,16,0.7)'; g.beginPath(); g.ellipse(X(px(2)), Y(py(2)), 0.07 * sc, 0.05 * sc, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(SX(2), SY(2), PUPV.head * s2, 0, Math.PI * 2); g.fill();
      if (kit && strojPupGlowa(g, kit, SX(2), SY(2), SX(1), SY(1), s2)) { g.lineCap = 'butt'; continue; }   // (Z507: the helmet or kerchief over the hair;
      // a hat knocked off beside the head — then the hair as ever)
      g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(SX(2) + (SX(2) - SX(1)) * 0.25, SY(2) + (SY(2) - SY(1)) * 0.25, PUPV.head * 0.8 * s2, 0, Math.PI * 2); g.fill(); }   // (the hair: the
      // back of the head, away from the neck — from above, Z425)
    g.lineCap = 'butt'; } }
function layer_1850_ragsim(R) { if (typeof RAGSIM === 'object' && RAGSIM.on) drawPups(R); else PUPV.list = []; }
function drawHosePups(R) { if (typeof RAGSIM === 'object' && RAGSIM.on && PUPV.list.some((Q) => Q.live)) drawPups(R, true); }   // Z384 (D525): after the actors' water
function layer_2010_hosePups(R) { drawHosePups(R); }   // Z384 (D525): the living flung by the water, over the jet   // Z303: the puppets of the dead, over the ground's pools
