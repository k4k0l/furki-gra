// @furki rank=1800 view
// furki sandbox — Z157: a base's roller door drawn in its wall (gates.js): a frame round the doorway, the slatted panel rolled up by its
// frame (0 shut … 6 up), the dark opening under it with the unit inside seen through it in the bay's shade, the roller's box above, an
// amber lamp blinking while the door moves; the base's name on a board on the roof's edge over the door, readable from every side.
const GATESIGN = { med: '#e8e8e8', fire: '#ff8a70', police: '#9fc0ff', cement: '#d8962e', depot: '#f0c419' };
function gateInside(W, V) {   // not drawn: behind a shut door, or wholly inside its bay (it would show through a see-through building, Z118) —
  // what of it is seen through the opening the door draws itself
  if (gateHid(W, V)) return true; if (!W.bases || (W.players && W.players.some((Q) => Q.car === V))) return false;   // (never your own car)
  for (const B of Object.values(W.bases)) if (B.door && V.st.x > B.bay.x0 && V.st.x < B.bay.x1
    && obb(V).poly.every(([, y]) => (y - B.gy) * B.sy < 0 && (y - B.gy) * B.sy > -B.depth - 0.1)) return true;
  return false;
}
function gatesOf(F) {   // the doors in building F (Z117 slice 10: the town's depot has three in one wall)
  if (!GATES.on || !W.bases) return []; const out = []; for (const B of Object.values(W.bases)) if (B.F === F && B.door) out.push(B); return out; }
function gateDoor(R, F) { for (const B of gatesOf(F)) gateDoorOf(R, F, B); }   // after the building's walls (view_build.js), before its roof
function gateDoorOf(R, F, B) {   // one door — only when its wall faces the eye
  if ((R.ey - B.gy) * B.sy <= 0) return;
  const { proj, X, Y, sc, alpha } = R, x0 = B.bay.x0, x1 = B.bay.x1, y = B.gy, H = Math.min(GATES.high, (F.h || 1) - 0.15), up = H * gateFrame(B) / GATES.frames;
  const P = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const quad = (a, b, h0, h1, yy = y) => [proj(a, yy, h0), proj(b, yy, h0), proj(b, yy, h1), proj(a, yy, h1)];
  if (up > 0) { const q = quad(x0, x1, 0, up); g.fillStyle = '#17120e'; P(q); g.fill(); g.save(); P(q); g.clip();   // the opening: what is inside shows
    for (const V of W.veh) { if (V.st.x < x0 - 1.6 || V.st.x > x1 + 1.6 || Math.abs(V.st.y - y) > B.depth + 1) continue; const b = V.pv || { x: V.st.x, y: V.st.y, h: V.st.heading };
      const o = obb({ t: V.t, st: { heading: lerp(b.h, V.st.heading, alpha) } }, lerp(b.x, V.st.x, alpha), lerp(b.y, V.st.y, alpha));
      g.fillStyle = V.state === 'wreck' ? '#2a2420' : (typeof V.paint === 'string' && V.paint) || MAT.car[V.t.col]; P(o.poly.map(([wx, wy]) => [X(wx), Y(wy)])); g.fill(); }
    g.fillStyle = 'rgba(14,10,8,0.5)'; P(q); g.fill(); g.restore(); }   // (the bay's shade over it)
  if (up < H) { g.fillStyle = '#6f757a'; P(quad(x0, x1, up, H)); g.fill(); g.strokeStyle = 'rgba(30,28,26,0.75)'; g.lineWidth = Math.max(1, sc * 0.015);   // the slats
    for (let k = 1; k < GATES.frames; k++) { const hk = H * k / GATES.frames; if (hk <= up) continue; const a = proj(x0, y, hk), b = proj(x1, y, hk);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    const e0 = proj(x0, y, up), e1 = proj(x1, y, up); g.strokeStyle = '#2b2622'; g.lineWidth = Math.max(1.5, sc * 0.03); g.beginPath(); g.moveTo(e0[0], e0[1]);
    g.lineTo(e1[0], e1[1]); g.stroke(); }   // its bottom edge
  g.strokeStyle = '#cdbf9f'; g.lineWidth = Math.max(2, sc * 0.045); g.beginPath();   // the frame: two jambs and the lintel
  for (const [k, p] of [proj(x0, y, 0), proj(x0, y, H), proj(x1, y, H), proj(x1, y, 0)].entries()) (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.stroke(); const yo = y + B.sy * 0.06, bx0 = x0 - 0.06, bx1 = x1 + 0.06;   // the roller's box, 0.06 b proud of the wall
  g.fillStyle = '#565c61'; P(quad(bx0, bx1, H, H + 0.12, yo)); g.fill(); g.fillStyle = '#7d848a';
  P([proj(bx0, y, H + 0.12), proj(bx1, y, H + 0.12), proj(bx1, yo, H + 0.12), proj(bx0, yo, H + 0.12)]); g.fill();
  const moving = B.door.k > 0 && B.door.k < GATES.open, [lx, ly] = proj(x1 + 0.16, y + B.sy * 0.03, H + 0.06);   // the amber lamp
  g.fillStyle = moving ? (Math.floor(W.cycle / 8) % 2 ? '#ffb238' : '#6a4512') : '#4a3a24'; g.beginPath(); g.arc(lx, ly, Math.max(2, sc * 0.05), 0, Math.PI * 2); g.fill();
}
function gateSign(R, F) {   // the base's name over its door, on the roof's edge (was a label on the street, view_hud.js)
  for (const B of gatesOf(F)) { if (!B.name) continue; const [px, py] = R.proj(B.gx, B.gy - B.sy * 0.35, F.h || 1);
    signBoard(g, px, py, B.name, R.sc, GATESIGN[B.kind] || '#d8962e'); }   // (Z117 slice 10: a door with no name — the town's station has its board)
}
function gateLights(proj, ey, s2, sc) {   // at night the lamp of a moving door glows (render.js) — lit with the lamp's disc, up where the lamp is, on a wall
  // that faces the eye (s2: the light layer's scale)
  if (!GATES.on || !W.bases || !(Math.floor(W.cycle / 8) % 2)) return;
  for (const B of Object.values(W.bases)) { if (!B.door || !(B.door.k > 0 && B.door.k < GATES.open) || (ey - B.gy) * B.sy <= 0) continue;
    const [px, py] = proj(B.bay.x1 + 0.16, B.gy + B.sy * 0.03, Math.min(GATES.high, (B.F.h || 1) - 0.15) + 0.06); glow(px * s2, py * s2, 0.7 * sc * s2, [255, 170, 60], 0.5); }
}
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_6100_gatesLights(R) { gateLights(R.proj, R.ey, R.s2, R.sc); }   // Z157: a moving door's lamp
