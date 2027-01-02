// @furki rank=1440 view
// furki sandbox — Z211 (OWN): the third rail's shock in the picture (thirdrail.js). Whoever touched it shakes on the spot for THIRDRAIL.T
// steps: every other pair of frames he is a skeleton (pale bones on a black outline — our own look), between them his body bleached
// blue-white, with jagged arcs of light out of him and a glow at his feet; then a charred body lies on the bed, drawn at the deck's level
// over the rail (view_ground.js leaves the bodies with a level). An officer up on a station is drawn there too, after the rail.
const ZAPV = { bone: '#f4f1e6', out: '#0b0d12', arc: ['#e9f4ff', '#8fd0ff', '#fff6a8'], flash: 'rgba(170,215,255,', char: '#1c130e', ash: '#3a2e26', scorch: 'rgba(10,8,6,0.55)' };
const zapH = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function zapFigure(g, sc, t, cyc, seed) {   // in the body's frame (translated, turned): the shaking, the skeleton in the flashes, the arcs
  const jx = (zapH(cyc, seed) - 0.5) * 0.05 * sc, jy = (zapH(cyc + 7, seed) - 0.5) * 0.05 * sc, bone = ((cyc >> 1) + seed) % 2 === 0;
  g.fillStyle = ZAPV.flash + (0.25 + 0.25 * zapH(cyc, seed + 3)).toFixed(2) + ')'; g.beginPath(); g.arc(0, 0, 0.26 * sc, 0, Math.PI * 2); g.fill();
  g.save(); g.translate(jx, jy); g.lineCap = 'round';
  if (bone) { const w = Math.max(1.5, 0.026 * sc), L = (pts, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (const [x, y] of pts) g.lineTo(x * sc, y * sc); g.stroke(); };
    const parts = [[[0, -0.03], [0, 0.07]], [[-0.07, 0.01], [-0.1, 0.08]], [[0.07, 0.01], [0.1, 0.08]], [[-0.03, 0.07], [-0.05, 0.13]], [[0.03, 0.07], [0.05, 0.13]]];
    for (const p of parts) L(p, ZAPV.out, w * 2.2); for (const y of [0, 0.025, 0.05]) L([[-0.05, y], [0.05, y]], ZAPV.out, w * 2);
    for (const p of parts) L(p, ZAPV.bone, w); for (const y of [0, 0.025, 0.05]) L([[-0.045, y], [0.045, y]], ZAPV.bone, w * 0.8);   // spine, arms, legs, ribs
    g.fillStyle = ZAPV.out; g.beginPath(); g.arc(0, -0.065 * sc, 0.05 * sc, 0, Math.PI * 2); g.fill(); g.fillStyle = ZAPV.bone; g.beginPath(); g.arc(0, -0.065 * sc, 0.04 * sc, 0, Math.PI * 2);
    g.fill(); g.fillStyle = ZAPV.out; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.015 * sc, -0.075 * sc, 0.009 * sc, 0, Math.PI * 2); g.fill(); } }   // the skull, its eyes
  else { g.fillStyle = '#dfeeff'; g.beginPath(); g.ellipse(0, 0, 0.1 * sc, 0.075 * sc, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9fb8d0'; g.beginPath();
    g.arc(0, -0.05 * sc, 0.042 * sc, 0, Math.PI * 2); g.fill(); }
  g.restore();
  for (let k = 0; k < 3; k++) { const a0 = zapH(cyc * 3 + k, seed) * Math.PI * 2; let x = Math.cos(a0) * 0.06 * sc, y = Math.sin(a0) * 0.06 * sc;   // the arcs
    g.strokeStyle = ZAPV.arc[k]; g.lineWidth = Math.max(1, 0.012 * sc); g.beginPath(); g.moveTo(x, y);
    for (let i = 1; i <= 4; i++) { const a = a0 + (zapH(cyc + i, seed + k * 11) - 0.5) * 1.2, r = 0.06 * sc; x += Math.cos(a) * r; y += Math.sin(a) * r; g.lineTo(x, y); } g.stroke(); }
  g.lineCap = 'butt'; }
function charred(g, sc, seed) {   // a charred body: a scorch on the concrete, the body black with ash grey edges
  g.fillStyle = ZAPV.scorch; g.beginPath(); g.ellipse(0, 0, 0.2 * sc, 0.14 * sc, 0.3, 0, Math.PI * 2); g.fill();
  if (typeof drawRag === 'function') drawRag(g, sc, ZAPV.char, 999, seed, ZAPV.ash); else { g.fillStyle = ZAPV.char; g.beginPath(); g.ellipse(0, 0, 0.1 * sc, 0.07 * sc, 0, 0, 7); g.fill(); } }
function drawZapUp(g, Q, px, py, sc, a) {   // view_hud.js drawUp: a player being shocked (→ true: drawn), or his charred body (the body's record draws it)
  if (Q.zap) { g.save(); g.translate(px, py); g.rotate(a); zapFigure(g, sc, Q.zap.t, W.cycle, Q.id || 0); g.restore(); return true; }
  if (Q.charred && Q.dead) return true;
  return !Q.dead && !(Q.foot && Q.foot.down > 0) && typeof ludUpFig === 'function' && ludUpFig(Q, px, py, sc, a, Q === VP() ? '#ffd08a' : '#ffb070'); }   // Z521 (D3040):
  // else the street's figure (view_ludzie.js; the body's look up there — one hook, rama A's list not grown); lying or dead: drawUp's rag doll
function drawUpPeds(g, R) {   // view_actors.js after the rail: the bodies on a station's bed, the officers up on a station (shaking, if shocked)
  const { proj, vis, sc, E } = R;
  for (const b of W.bodies) { if (!b.z || !vis({ x0: b.x - 1, x1: b.x + 1, y0: b.y - 1, y1: b.y + 1 })) continue; const [px, py] = proj(b.x, b.y, b.z), s = sc * persS(E, b.z);
    g.save(); g.translate(px, py); g.rotate(b.h * D2R); if (b.kind === 'charred') charred(g, s, b.x + b.y * 7.1);
    else { g.fillStyle = MAT.blood; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(0, 0, 0.2 * s, 0.13 * s, 0.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      drawRag(g, s, MAT.ped[b.col] || MAT.ped.p1, 999, b.x + b.y * 7.1, MAT.inkDark); }
    g.restore(); }
  W.peds.forEach((p, k) => { if (p.upZ == null || p.mode === 'dead' || !vis({ x0: p.x - 1, x1: p.x + 1, y0: p.y - 1, y1: p.y + 1 })) return;
    const [px, py] = proj(p.x, p.y, p.upZ), s = sc * persS(E, p.upZ); if (!p.zap && typeof ludUpPed === 'function' && ludUpPed(p, k, px, py, s)) return;   // Z521 (D3043)
    g.save(); g.translate(px, py); g.rotate((p.h || 0) * D2R);
    if (p.zap) zapFigure(g, s, p.zap.t, W.cycle, k);
    else { g.fillStyle = MAT.ped[p.col] || MAT.ped.cop; g.beginPath(); g.ellipse(0, 0, 0.09 * s, 0.065 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(0, -0.04 * s, 0.04 * s, 0, Math.PI * 2); g.fill(); }
    g.restore(); }); }
