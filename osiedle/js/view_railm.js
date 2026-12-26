// @furki rank=1441 view
// furki — Z349 (D493, OWN): the metro through the buildings in the picture (railm.js RAILW.thru). The deck and the green trains are drawn before
// the buildings (layer 2470): inside one they are under its walls and roof — a train goes into a building and is gone under
// its roof. Over the buildings (layer 3050), on each wall the line crosses that the camera sees: the opening — a dark mouth in the
// facade with a concrete frame over the deck — the deck's stub from the wall out (a wall leaning toward you would cover the deck's end before
// the opening), and the part of a green train between the wall and 2.5 b out of it (cut at the wall's plane).
const RAILMV = { mouth: '#090a0c', frame: '#cfc6b4', frameS: '#8f8676', deck: '#7a7064', rail: '#cfc8b8', stub: 1.8, near: 2.6 };
function drawRailmOpen(R) {   // layer 3050: the openings, the deck's stubs, the trains' ends at the walls (view_railx.js: the rest)
  const { proj, vis, sc } = R, ex = R.ex, ey = R.ey, lv = RAILW.lv, C = RAILM, t = railxT(R), trains = railwTrains(t);
  const quad = (pts, col) => { g.fillStyle = col; g.beginPath(); for (const p of pts) g.lineTo(...proj(...p)); g.closePath(); g.fill(); };
  const ln = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...proj(...a)); g.lineTo(...proj(...b)); g.stroke(); };
  for (const T of RAILW.thru) for (const o of T.ops) { if (!vis({ x0: o.x - 3, x1: o.x + 3, y0: o.y - 3, y1: o.y + 4 })) continue;
    if ((ex - o.x) * o.n[0] + (ey - o.y) * o.n[1] <= 0) continue;   // (a wall facing away: not drawn, nor its opening)
    if (railmHidden(R, T.F, o)) continue;   // (a nearer building over that wall in the picture: drawn after this one, it hides the opening too)
    const tg = [-o.n[1], o.n[0]], d = o.u[0] * o.n[0] + o.u[1] * o.n[1] > 0 ? o.u : [-o.u[0], -o.u[1]], P = (a, q, z) => [o.x + d[0] * a + tg[0] * q, o.y + d[1] * a + tg[1] * q, z];
    const w = C.open, nx = -d[1], ny = d[0], s = RAILMV.stub;   // the stub along the line, out of the wall
    quad([[o.x + nx * 0.55, o.y + ny * 0.55, lv], [o.x + d[0] * s + nx * 0.55, o.y + d[1] * s + ny * 0.55, lv], [o.x + d[0] * s - nx * 0.55, o.y + d[1] * s - ny * 0.55, lv],
      [o.x - nx * 0.55, o.y - ny * 0.55, lv]], RAILMV.deck);
    for (const q of [-0.22, 0.22]) ln([o.x + nx * q, o.y + ny * q, lv + 0.03], [o.x + d[0] * s + nx * q, o.y + d[1] * s + ny * q, lv + 0.03], RAILMV.rail, Math.max(1, sc * 0.035));
    quad([P(0, -w - 0.12, lv - 0.12), P(0, w + 0.12, lv - 0.12), P(0, w + 0.12, lv + C.top + 0.12), P(0, -w - 0.12, lv + C.top + 0.12)], RAILMV.frameS);   // the frame
    quad([P(0, -w, lv - 0.02), P(0, w, lv - 0.02), P(0, w, lv + C.top), P(0, -w, lv + C.top)], RAILMV.mouth);   // the mouth
    ln(P(0, -w - 0.12, lv + C.top + 0.12), P(0, w + 0.12, lv + C.top + 0.12), RAILMV.frame, Math.max(1.5, sc * 0.05));
    for (const Tr of trains) for (const A of Tr.cars) { const u = (A.x - o.x) * d[0] + (A.y - o.y) * d[1], v = (A.x - o.x) * nx + (A.y - o.y) * ny;
      if (u < -RAILXC.carL / 2 || u > RAILMV.near || Math.abs(v) > 0.6 || A.z < lv - 0.3) continue;
      const zc = A.z + 0.35, clip = [P(0, -4, zc), P(0, 4, zc), P(6, 4, zc), P(6, -4, zc)].map((p) => proj(...p));
      g.save(); g.beginPath(); for (const p of clip) g.lineTo(...p); g.closePath(); g.clip(); railmCar(R, A, Tr, quad); g.restore(); } } }
function railmHidden(R, F0, o) {   // the opening's middle under the picture of a building nearer the eye than F0 (its roof or a wall it shows)
  const { proj, ex, ey } = R, m = proj(o.x, o.y, RAILW.lv + RAILM.top / 2), d0 = Math.hypot(o.x - ex, o.y - ey);
  const inPoly = (q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > m[1]) !== (q[j][1] > m[1])
    && m[0] < (q[j][0] - q[i][0]) * (m[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
  for (const F of FIXED) { if (F === F0 || F.kind !== 'building' || !(F.h > 0.5)) continue; const cx = clamp(ex, F.x0, F.x1), cy = clamp(ey, F.y0, F.y1);
    if (Math.hypot(cx - ex, cy - ey) >= d0 || Math.abs((F.x0 + F.x1) / 2 - o.x) > 30 || Math.abs((F.y0 + F.y1) / 2 - o.y) > 30) continue;
    const b = [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]], t = b.map(([x, y]) => proj(x, y, F.h)), s0 = b.map(([x, y]) => proj(x, y, 0));
    if (inPoly(t) || [0, 1, 2, 3].some((e) => inPoly([s0[e], s0[(e + 1) % 4], t[(e + 1) % 4], t[e]]))) return true; }
  return false; }
function railmCar(R, A, T, quad) {   // a green car (as view_railx.js draws it, plainer): its sides the camera sees, its roof and stripe
  const f = A.f, r = [f[1], -f[0]], hl = RAILXC.carL / 2, hw = RAILXC.carW / 2, zb = A.z + RAILXV.body[0], zt = A.z + RAILXV.body[1], ex = R.ex, ey = R.ey;
  const pt = (a, b) => [A.x + f[0] * a + r[0] * b, A.y + f[1] * a + r[1] * b], P = [pt(hl, hw), pt(hl, -hw), pt(-hl, -hw), pt(-hl, hw)];
  for (let e = 0; e < 4; e++) { const a = P[e], b = P[(e + 1) % 4], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    if ((mx - A.x) * (ex - mx) + (my - A.y) * (ey - my) <= 0) continue; quad([[...a, zb], [...b, zb], [...b, zt], [...a, zt]], RAILXV.carG); }
  quad(P.map((p) => [...p, zt]), RAILXV.roof);
  quad([[...pt(hl - 0.05, 0.12), zt + 0.005], [...pt(hl - 0.05, -0.12), zt + 0.005], [...pt(-hl + 0.05, -0.12), zt + 0.005], [...pt(-hl + 0.05, 0.12), zt + 0.005]], '#e8c03a'); }
function layer_3050_railmOpen(R) { if (typeof RAILW !== 'undefined' && RAILW && RAILW.thru && RAILW.thru.length) drawRailmOpen(R); }   // Z349: the metro's openings in the walls
