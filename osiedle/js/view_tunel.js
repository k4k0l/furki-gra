// @furki rank=2007 view
// furki — Z478 (Michał 28.12 23:00: „tunele powinny być przechodnie i przejezdne przez samochody i gracza”; ztunel, D1265–D1268, OWN), drawing
// only (railtun.js holds the tunnel's layer): whoever is under a rail tunnel's cover (lay −1 past its mouth) is down there, a level under the
// street and the yards — not drawn for one up on the street (as the trains under it, view_railtun.js); while YOU are down there (on foot or in a
// car) the tube is drawn as an x-ray band over the street at its floor's level (its walls, its lamps — lit in the light pass at night), the
// buildings over it are see-through (view_build.js hidesMe), the trains in it drawn (view_railtun.js tunClip), and so is everyone with you in
// it. Nothing here writes the world.
const TUNVX = { band: 'rgba(14,13,12,0.62)', wall: 'rgba(196,186,168,0.7)', rail: 'rgba(207,200,184,0.75)', lamp: [255, 206, 140], lampGap: 2.2, near: 9 };
const tunUnderCover = (x, y) => { if (typeof tunAt !== 'function') return false; const a = tunAt(x, y); return !!a && a.cover && Math.abs(a.q) < RAILTUN.wall; };
function tunViewer() {   // where the viewer is if he is under a tunnel's cover: { x, y, U } or null
  const Q = typeof VP === 'function' ? VP() : null; if (!Q || typeof tunAt !== 'function') return null;
  const o = Q.foot ? Q.foot : Q.car ? Q.car.st : null, lay = Q.foot ? Q.foot.lay : Q.car ? Q.car.lay : 0; if (!o || lay !== -1) return null;
  const a = tunAt(o.x, o.y); return a && (a.cover || a.cut) ? { x: o.x, y: o.y, U: a.U, k: a.k } : null; }
const tunHideFor = (x, y) => tunUnderCover(x, y) && !tunViewer();   // view_actors.js: one in the tube, the viewer up on the street — not drawn
function tunSees(F) {   // view_build.js hidesMe: a building over the tube near the viewer down in it — see-through
  const v = tunViewer(); if (!v) return false; const U = v.U, m = TUNVX.near;
  for (let k = Math.max(0, v.k - m); k <= Math.min(U.L, v.k + m); k += 0.5) for (const q of [-RAILTUN.mouth, 0, RAILTUN.mouth]) {
    const [x, y] = U.P(k, q); if (x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) return true; }
  return false; }
function drawTunXray(R) {   // the viewer in a tube: its floor, walls, rails and lamps at −deep over the street (x-ray)
  const v = tunViewer(); if (!v) return; const U = v.U, { proj, sc } = R, C = RAILTUN, z = -U.deep;
  const Q = (k, q) => proj(...U.P(k, q), z), quad = (pts, col) => { g.fillStyle = col; g.beginPath(); for (const p of pts) g.lineTo(...p); g.closePath(); g.fill(); };
  for (let k = 0; k < U.L - 1e-9; k += 1) { const m = Math.min(U.L, k + 1.02); quad([Q(k, -C.mouth), Q(m, -C.mouth), Q(m, C.mouth), Q(k, C.mouth)], TUNVX.band); }
  const ln = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  for (const q of [-C.mouth, C.mouth]) ln(Q(0, q), Q(U.L, q), TUNVX.wall, Math.max(1.5, sc * 0.05));
  for (const q of [-0.22, 0.22]) ln(Q(0, q), Q(U.L, q), TUNVX.rail, Math.max(1, sc * 0.03));
  ln(Q(0, U.q3), Q(U.L, U.q3), 'rgba(217,184,74,0.8)', Math.max(1, sc * 0.04));   // the third rail runs on in the tube (it shocks only in the cuts, D433)
  g.fillStyle = 'rgba(255,214,150,0.8)'; for (let k = TUNVX.lampGap / 2; k < U.L; k += TUNVX.lampGap) for (const q of [-C.mouth + 0.06, C.mouth - 0.06]) {
    const [x, y] = Q(k, q); g.fillRect(x - sc * 0.04, y - sc * 0.04, sc * 0.08, sc * 0.08); } }
function drawTunLampy(R) {   // the light pass: the tube's lamps glow while you are in it (always dark down there)
  const v = tunViewer(); if (!v || typeof glow !== 'function') return; const U = v.U, { proj, sc, s2 } = R;
  for (let k = TUNVX.lampGap / 2; k < U.L; k += TUNVX.lampGap) { if (Math.abs(k - v.k) > 14) continue; const [x, y] = proj(...U.P(k, 0), -U.deep);
    glow(x * s2, y * s2, 0.8 * sc * s2, TUNVX.lamp, 0.5); } }
// A1-lite: this module's draw layers (render.js finds them by rank)
function layer_1532_tunelXray(R) { if (typeof TUNW !== 'undefined' && TUNW) drawTunXray(R); }   // Z478: you in a rail tunnel — its tube over the street
function layer_5532_tunelLampy(R) { if (typeof TUNW !== 'undefined' && TUNW) drawTunLampy(R); }   // Z478: its lamps in the light pass
