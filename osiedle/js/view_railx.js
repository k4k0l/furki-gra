// @furki rank=1437 view
// furki — Z305 K1–K2 (D410, D430, OWN): the village branch in the picture (railx.js; its tunnel: view_railtun.js). Only the branch's own track —
// the loop's deck and stations are view_rail.js's; the village trains are drawn here all the way round. On the ground (under the actors): the ballast, the sleepers and the
// rails, the crossings' rubber panels and their stop lines, a smashed arm's bits, the station's low platform. Over the actors: the deck over the
// ring and the ramps with their pillars, the trains (the loop's look — red cars, lamps at the front, red at the back, a face in a window), the
// crossings' posts with the St Andrew's cross and two red lamps flashing in turn while a train comes, the half-barriers in red and white going
// down; a smashed one a stump. At night the lamps glow. On the whole map (M twice): the line, its crossings, its station, a line of the legend.
const RAILXV = { bal: '#6d655a', balE: '#4f483f', sleeper: '#3b332c', rail: '#cfc8b8', deck: '#7a7064', girder: '#5a5046', post: '#5f5448', postS: '#4a4037',
  car: '#c4523a', carS: '#8a2c1e', roof: '#d8d0be', glass: '#26343c', lit: '#e9d9a0', panel: '#2c2a27', stop: '#e9e2cf', plat: '#a39883', platE: '#e8c03a',
  carG: '#2f6b3a', red: '#ff2a1a', redOff: '#4a1410', arm: '#f1ece2', armR: '#d4261c', cross: '#f4efe6', crossR: '#c8201a', body: [0.08, 0.62] };
const railxT = (R) => W.cycle - 1 + (R.alpha ?? 1);   // the trains between two steps (as view_rail.js railT)
const railxBlink = (X, t) => Math.floor(t / 9) % 2;   // the two lamps in turn, ~1.3 a second
const railxGround = (G) => { if (G.gk) return G.gk; const out = []; let a = -1;   // the stretches of a segment on the ground (a ramp's foot: from where it
  // touches it; never a tunnel's cut nor its cover: view_railtun.js)
  for (let k = 0; k <= G.L + 1e-9; k += 0.25) { const z = railwZ(G.s + k), on = Math.abs(z) <= 0.02; if (on && a < 0) a = k; if (!on && a >= 0) { out.push([a, k - 0.25]); a = -1; } }
  if (a >= 0) out.push([a, G.L]); return (G.gk = out); };
function drawRailxBed(R) {   // the ground's part: ballast, sleepers, rails, the crossings' panels, a smashed arm's bits, the platform
  const { proj, vis, sc } = R, g0 = g, ln = (a, b, col, w) => { g0.strokeStyle = col; g0.lineWidth = w; g0.beginPath(); g0.moveTo(...proj(...a)); g0.lineTo(...proj(...b)); g0.stroke(); };
  const quad = (pts, col) => { g0.fillStyle = col; g0.beginPath(); for (const p of pts) g0.lineTo(...proj(...p)); g0.closePath(); g0.fill(); };
  for (const G of RAILW.segs) for (const g0k of G.ring ? [] : railxGround(G)) {
    const nx = -G.uy, ny = G.ux, a = [G.x + G.ux * (g0k[0] - 0.2), G.y + G.uy * (g0k[0] - 0.2)], b = [G.x + G.ux * (g0k[1] + 0.2), G.y + G.uy * (g0k[1] + 0.2)];
    if (!vis({ x0: Math.min(a[0], b[0]) - 1, x1: Math.max(a[0], b[0]) + 1, y0: Math.min(a[1], b[1]) - 1, y1: Math.max(a[1], b[1]) + 1 })) continue;
    quad([[a[0] + nx * 0.62, a[1] + ny * 0.62, 0], [b[0] + nx * 0.62, b[1] + ny * 0.62, 0], [b[0] - nx * 0.62, b[1] - ny * 0.62, 0], [a[0] - nx * 0.62, a[1] - ny * 0.62, 0]], RAILXV.balE);
    quad([[a[0] + nx * 0.5, a[1] + ny * 0.5, 0], [b[0] + nx * 0.5, b[1] + ny * 0.5, 0], [b[0] - nx * 0.5, b[1] - ny * 0.5, 0], [a[0] - nx * 0.5, a[1] - ny * 0.5, 0]], RAILXV.bal);
    for (let k = Math.max(0.2, g0k[0]); k < Math.min(G.L, g0k[1] + 0.2); k += 0.4) { const x = G.x + G.ux * k, y = G.y + G.uy * k;
      if (Math.abs(railwZ(G.s + k)) > 0.02 || !vis({ x0: x - 0.6, x1: x + 0.6, y0: y - 0.6, y1: y + 0.6 })) continue;
      ln([x - nx * 0.38, y - ny * 0.38, 0], [x + nx * 0.38, y + ny * 0.38, 0], RAILXV.sleeper, Math.max(1, sc * 0.09)); }
    for (const q of [-0.22, 0.22]) ln([a[0] + nx * q, a[1] + ny * q, 0.01], [b[0] + nx * q, b[1] + ny * q, 0.01], RAILXV.rail, Math.max(1, sc * 0.035)); }
  const t = W.cycle;
  for (const X of RAILW.xs) { if (!vis({ x0: X.x - 3, x1: X.x + 3, y0: X.y - 3, y1: X.y + 3 })) continue; const hw = X.w / 2 + 0.2, a = X.hz ? [1, 0] : [0, 1], c = X.hz ? [0, 1] : [1, 0];
    if (X.d) { a[0] = X.d[0]; a[1] = X.d[1]; c[0] = -X.d[1]; c[1] = X.d[0]; }
    const P = (u, q) => [X.x + a[0] * u + c[0] * q, X.y + a[1] * u + c[1] * q, 0.005];   // u along the road, q across it (here: along the track)
    quad([P(-0.75, -hw), P(0.75, -hw), P(0.75, hw), P(-0.75, hw)], RAILXV.panel);   // the rubber panels between and beside the rails
    if (!X.d) for (const q of [-0.22, 0.22]) ln(P(q, -hw), P(q, hw), RAILXV.rail, Math.max(1, sc * 0.035));
    if (!X.dirt) for (const sg of [1, -1]) { const u = sg * (RAILXC.bed + RAILXC.stopQ), side = X.hz ? -sg : sg;   // the stop line across the approach lane
      const p0 = X.hz ? [X.u - u, X.c, 0.006] : [X.c, X.u - u, 0.006], p1 = X.hz ? [X.u - u, X.c + side * X.w / 2, 0.006] : [X.c + side * X.w / 2, X.u - u, 0.006];
      ln(p0, p1, RAILXV.stop, Math.max(1, sc * 0.06)); }
    for (const A of xingArms(X)) { if (!armBroken(W, X, A)) continue; const B = W.railx && W.railx.br.find((q) => q.i === X.i && q.k === A.k), age = B ? t - B.c : 99;
      const dx = B ? B.dx : 1, u0 = X.hz ? [1, 0] : [0, 1], fly = Math.min(1, age / 10);   // the arm's bits thrown the way the car went, then lying
      for (let k = 0; k < 5; k++) { const r = ((X.i * 7 + A.k * 3 + k * 5) % 9) / 9, ex = A.pivot[0] + (A.R.x1 - A.R.x0) * (k / 5 - 0.3) * (X.hz ? 0 : 1) + u0[0] * dx * (0.4 + r * 1.6) * fly;
        const ey = A.pivot[1] + (A.R.y1 - A.R.y0) * (k / 5 - 0.3) * (X.hz ? 1 : 0) + u0[1] * dx * (0.4 + r * 1.6) * fly, l = 0.18 + r * 0.22, an = r * 6.28 + k;
        ln([ex - Math.sin(an) * l, ey - Math.cos(an) * l, 0.02], [ex + Math.sin(an) * l, ey + Math.cos(an) * l, 0.02], k % 2 ? RAILXV.armR : RAILXV.arm, Math.max(1.5, sc * 0.07)); } } }
  for (const S of RAILW.st) { const P = S.plat; if (!S.own || !vis(P)) continue; quad([[P.x0, P.y0, 0.25], [P.x1, P.y0, 0.25], [P.x1, P.y1, 0.25], [P.x0, P.y1, 0.25]], RAILXV.plat);
    const e = S.n[0] ? 'x' : 'y', q = S.n[0] ? (S.n[0] > 0 ? P.x0 + 0.08 : P.x1 - 0.08) : (S.n[1] > 0 ? P.y0 + 0.08 : P.y1 - 0.08);
    ln(e === 'x' ? [q, P.y0, 0.26] : [P.x0, q, 0.26], e === 'x' ? [q, P.y1, 0.26] : [P.x1, q, 0.26], RAILXV.platE, Math.max(1, sc * 0.05));
    if (typeof railwStand === 'function' && RAILRIDE.on) railxDoorMarks(S, ln, sc); } }
function railxDoorMarks(S, ln, sc) {   // K3 (D452): the door marks on a village station's low platform — where the cars' doors stop; lit while they are open
  let open = false; for (let j = 0; j < RAILXC.trains; j++) { const A = railwStand(W.cycle, j); if (A && A.S === S && A.open) open = true; }
  for (let k = 0; k < RAILXC.cars; k++) { const [x, y] = railwAt(S.s + ((RAILXC.cars - 1) / 2 - k) * (RAILXC.carL + RAILXC.gap)), q = RAILRIDE.step - 0.25;
    const a = [x + S.n[0] * q - S.e[0] * 0.25, y + S.n[1] * q - S.e[1] * 0.25, 0.27], b = [x + S.n[0] * q + S.e[0] * 0.25, y + S.n[1] * q + S.e[1] * 0.25, 0.27];
    ln(a, b, open ? '#fff27a' : '#c9a227', Math.max(2, sc * (open ? 0.14 : 0.09))); } }
function drawRailxUp(R) {   // over the actors: the pillars, the deck and the ramps, the trains, the crossings' posts, lamps and arms, the station's sign
  const { proj, vis, sc } = R, ex = R.ex, ey = R.ey, t = railxT(R);
  const quad = (pts, col) => { g.fillStyle = col; g.beginPath(); for (const p of pts) g.lineTo(...proj(...p)); g.closePath(); g.fill(); };
  const ln = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...proj(...a)); g.lineTo(...proj(...b)); g.stroke(); };
  for (const p of RAILW.posts) { if (!vis({ x0: p.x - 1, x1: p.x + 1, y0: p.y - 1, y1: p.y + 3 })) continue;
    const h = RAILXC.post, z = p.z - 0.3, a0 = p.x - h, a1 = p.x + h, b0 = p.y - h, b1 = p.y + h;
    if (ex < a0) quad([[a0, b0, 0], [a0, b1, 0], [a0, b1, z], [a0, b0, z]], RAILXV.post); if (ex > a1) quad([[a1, b0, 0], [a1, b1, 0], [a1, b1, z], [a1, b0, z]], RAILXV.post);
    if (ey < b0) quad([[a0, b0, 0], [a1, b0, 0], [a1, b0, z], [a0, b0, z]], RAILXV.postS); if (ey > b1) quad([[a0, b1, 0], [a1, b1, 0], [a1, b1, z], [a0, b1, z]], RAILXV.postS);
    if (p.beam) { const B = p.beam; quad([[B.x - B.nx * B.q, B.y - B.ny * B.q, z], [B.x + B.nx * B.q, B.y + B.ny * B.q, z], [B.x + B.nx * B.q, B.y + B.ny * B.q, z + 0.3],
      [B.x - B.nx * B.q, B.y - B.ny * B.q, z + 0.3]], RAILXV.girder); } }
  for (const G of RAILW.segs) { if (G.ring || (G.z0 <= 0.02 && G.z1 <= 0.02)) continue; const nx = -G.uy, ny = G.ux, w = 0.55;   // the branch's deck and ramps (the
    // loop's own: view_rail.js), in pieces of 0.5 b
    for (let k = 0; k < G.L; k += 0.5) { const k1 = Math.min(G.L, k + 0.55), za = railwZ(G.s + k), zb = railwZ(G.s + k1); if (za <= 0.01 && zb <= 0.01) continue;
      const ax = G.x + G.ux * k, ay = G.y + G.uy * k, bx = G.x + G.ux * k1, by = G.y + G.uy * k1; if (!vis({ x0: Math.min(ax, bx) - 1, x1: Math.max(ax, bx) + 1, y0: Math.min(ay, by) - 1,
        y1: Math.max(ay, by) + 3 })) continue;
      for (const s of [1, -1]) { const qx = nx * w * s, qy = ny * w * s; if ((ex - ax - qx) * nx * s + (ey - ay - qy) * ny * s <= 0) continue;
        quad([[ax + qx, ay + qy, Math.max(0, za - 0.3)], [bx + qx, by + qy, Math.max(0, zb - 0.3)], [bx + qx, by + qy, zb], [ax + qx, ay + qy, za]], RAILXV.girder); }
      quad([[ax + nx * w, ay + ny * w, za], [bx + nx * w, by + ny * w, zb], [bx - nx * w, by - ny * w, zb], [ax - nx * w, ay - ny * w, za]], RAILXV.deck);
      ln([ax - nx * 0.36, ay - ny * 0.36, za + 0.01], [ax + nx * 0.36, ay + ny * 0.36, za + 0.01], RAILXV.sleeper, Math.max(1, sc * 0.08));
      for (const q of [-0.22, 0.22]) ln([ax + nx * q, ay + ny * q, za + 0.03], [bx + nx * q, by + ny * q, zb + 0.03], RAILXV.rail, Math.max(1, sc * 0.035)); } }
  if (typeof drawRailSw === 'function') drawRailSw(R);   // Z347 (D490): the points at the junctions, under the trains (view_railsw.js)
  const gr = typeof RAILSW !== 'undefined' && RAILSW.length, carS = gr ? RAILXV.carG : RAILXV.carS, stripe = gr ? '#e8c03a' : '#2f6f3a';   // (D490: green)
  for (const T of railwTrains(t)) for (let k = 0; k < RAILXC.cars; k++) { const A = T.cars[k]; if (!vis({ x0: A.x - 1.2, x1: A.x + 1.2, y0: A.y - 1.2, y1: A.y + 3 })) continue;
    const cl = typeof tunClip === 'function' ? tunClip(R, A) : 0; if (cl < 0) continue;   // K2: under the tunnel's cover — gone; at a portal cut off at its mouth
    const f = A.f, r = [f[1], -f[0]], hl = RAILXC.carL / 2, hw = RAILXC.carW / 2, zb = A.z + RAILXV.body[0], zt = A.z + RAILXV.body[1];
    const pt = (a, b) => [A.x + f[0] * a + r[0] * b, A.y + f[1] * a + r[1] * b], P = [pt(hl, hw), pt(hl, -hw), pt(-hl, -hw), pt(-hl, hw)];
    for (let e = 0; e < 4; e++) { const a = P[e], b = P[(e + 1) % 4], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = mx - A.x, ny = my - A.y;
      if (nx * (ex - mx) + ny * (ey - my) <= 0) continue; quad([[...a, zb], [...b, zb], [...b, zt], [...a, zt]], carS);
      if (e % 2 === 0) { const lamp = e === 0 && k === 0 ? RAILXV.lit : e === 2 && k === RAILXC.cars - 1 ? '#e8402c' : null; if (!lamp) continue;
        for (const q of [0.25, 0.75]) { const c = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
          quad([[c[0] - r[0] * 0.06, c[1] - r[1] * 0.06, zb + 0.1], [c[0] + r[0] * 0.06, c[1] + r[1] * 0.06, zb + 0.1], [c[0] + r[0] * 0.06, c[1] + r[1] * 0.06, zb + 0.18],
            [c[0] - r[0] * 0.06, c[1] - r[1] * 0.06, zb + 0.18]], lamp); } continue; }
      for (let i = 0; i < 4; i++) { const q0 = (i + 0.15) / 4, q1 = (i + 0.85) / 4, c0 = [a[0] + (b[0] - a[0]) * q0, a[1] + (b[1] - a[1]) * q0], c1 = [a[0] + (b[0] - a[0]) * q1,
        a[1] + (b[1] - a[1]) * q1]; quad([[...c0, zb + 0.24], [...c1, zb + 0.24], [...c1, zt - 0.08], [...c0, zt - 0.08]], RAILXV.glass);
        if ((T.j * 5 + k * 3 + i + e) % 3 === 0) { const [px, py] = proj((c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, zt - 0.2); g.fillStyle = MAT.ped[['p1', 'p2', 'p3', 'p4'][(T.j + k + i) % 4]];
          g.beginPath(); g.arc(px, py, Math.max(1.5, sc * 0.045), 0, Math.PI * 2); g.fill(); } } }
    quad(P.map((p) => [...p, zt]), RAILXV.roof);
    quad([[...pt(hl - 0.05, 0.12), zt + 0.005], [...pt(hl - 0.05, -0.12), zt + 0.005], [...pt(-hl + 0.05, -0.12), zt + 0.005], [...pt(-hl + 0.05, 0.12), zt + 0.005]], stripe);
    if (k === 0 && typeof railPlate === 'function') railPlate(R, A, railPlateW(T), true);   // Z347: its destination plate (Z348: METRO or WIEŚ)
    if (cl) g.restore(); }
  for (const X of RAILW.xs) { if (!vis({ x0: X.x - 3, x1: X.x + 3, y0: X.y - 3, y1: X.y + 4 })) continue; const S = xingState(X, Math.floor(t)), bl = railxBlink(X, W.cycle);
    for (const sg of [1, -1]) { const side = X.hz ? -sg : sg, u = X.u - sg * (RAILXC.bed + 0.25), cq = X.c + side * (X.w / 2 + 0.35);   // a post right of each approach
      const at = X.d ? [X.x - X.d[1] * sg * (X.w / 2 + 0.4), X.y + X.d[0] * sg * (X.w / 2 + 0.4)] : X.hz ? [u, cq] : [cq, u];
      ln([...at, 0], [...at, 1.05], '#e4ded2', Math.max(1.5, sc * 0.05));
      for (const d of [1, -1]) { const tx = X.hz ? 0.22 : 0.22 * d, ty = X.hz ? 0.22 * d : 0.22;   // the St Andrew's cross: two red-white boards crossed
        ln([at[0] - tx, at[1] - ty, 0.98 - 0.16 * d], [at[0] + tx, at[1] + ty, 0.98 + 0.16 * d], RAILXV.cross, Math.max(2, sc * 0.08));
        ln([at[0] - tx * 0.4, at[1] - ty * 0.4, 0.98 - 0.065 * d], [at[0] + tx * 0.4, at[1] + ty * 0.4, 0.98 + 0.065 * d], RAILXV.crossR, Math.max(2, sc * 0.08)); }
      for (const i of [0, 1]) { const o = (i ? 0.13 : -0.13), [px, py] = proj(at[0] + (X.hz ? 0 : o), at[1] + (X.hz ? o : 0), 0.72), lit = S.on && bl === i;
        g.fillStyle = '#111'; g.beginPath(); g.arc(px, py, Math.max(2.5, sc * 0.085), 0, Math.PI * 2); g.fill();
        g.fillStyle = lit ? RAILXV.red : RAILXV.redOff; g.beginPath(); g.arc(px, py, Math.max(2, sc * 0.065), 0, Math.PI * 2); g.fill(); } }
    for (const A of xingArms(X)) { const br = armBroken(W, X, A), len = X.w / 2 + 0.25, dn = br ? 0 : S.arm, ang = (1 - dn) * Math.PI * 0.45, z0 = 0.85;
      const tip = (X.hz ? A.R.y0 + A.R.y1 : A.R.x0 + A.R.x1) / 2 * 2 - (X.hz ? A.pivot[1] : A.pivot[0]), dir = Math.sign(tip - (X.hz ? A.pivot[1] : A.pivot[0])) || 1;
      const L = br ? 0.35 : len, hx = X.hz ? 0 : dir * L * Math.cos(ang), hy = X.hz ? dir * L * Math.cos(ang) : 0, hz = L * Math.sin(ang);
      ln([A.pivot[0], A.pivot[1], 0], [A.pivot[0], A.pivot[1], z0], '#3a3a3a', Math.max(2, sc * 0.08));
      for (let k = 0; k < 6; k++) { const k0 = k / 6, k1 = (k + 1) / 6; ln([A.pivot[0] + hx * k0, A.pivot[1] + hy * k0, z0 + hz * k0], [A.pivot[0] + hx * k1, A.pivot[1] + hy * k1, z0 + hz * k1],
        k % 2 ? RAILXV.armR : RAILXV.arm, Math.max(2, sc * 0.075)); } } }
  g.textAlign = 'center';
  for (const S of RAILW.st) { if (!S.own || !vis(S.plat)) continue; const [px, py] = proj((S.plat.x0 + S.plat.x1) / 2, (S.plat.y0 + S.plat.y1) / 2, 1.3), f1 = Math.max(10, Math.round(sc * 0.2));
    g.font = `800 ${f1}px Inter, sans-serif`; const tw = g.measureText(S.name).width; g.fillStyle = 'rgba(24,46,78,0.92)'; g.fillRect(px - tw / 2 - 6, py - f1 * 0.95, tw + 12, f1 * 1.3);
    g.fillStyle = '#f2ead8'; g.fillText(S.name, px, py); }
  g.textAlign = 'left'; }
function railxLights(R, s2) {   // at night: the crossings' red lamps while they flash, the trains' headlamps
  const L = (x, y, z, r, col, a) => { const [px, py] = R.proj(x, y, z); glow(px * s2, py * s2, r * R.sc * s2, col, a); };
  for (const X of RAILW.xs) { if (!R.vis({ x0: X.x - 3, x1: X.x + 3, y0: X.y - 3, y1: X.y + 3 })) continue; if (xingState(X, W.cycle).on) L(X.x, X.y, 0.7, 2.4, [255, 40, 20], 0.5); }
  const down = typeof tunViewer === 'function' && !!tunViewer();   // Z478: you down in a rail tunnel — a coming train's headlamps seen in it
  for (const T of railwTrains(railxT(R))) { const A = T.cars[0];
    if ((typeof tunHidden === 'function' && tunHidden(A.x, A.y) && !down) || (typeof railmIn === 'function' && railmIn(A.x, A.y, A.z))) continue;
    if (R.vis({ x0: A.x - 3, x1: A.x + 3, y0: A.y - 3, y1: A.y + 3 })) L(A.x + A.f[0] * 1.4, A.y + A.f[1] * 1.4, A.z + 0.2, 1.8, MAT.head, 0.45); } }
function railxMap(c, v0) {   // the whole map: the line, its crossings (✕ with barriers, × lights only), its station (zmapa: their names and legend rows —
  // view_mapa*.js; with MAPA off: v256's labels and the line under the map)
  const v = v0 || miniView(c.Wd, c.Hd, 'big', 0, 0), pt = (x, y) => miniPt(v, x, y), k = Math.max(1, v.k), mp = typeof MAPA === 'object' && MAPA.on; g.save();
  const own = RAILW.segs.filter((G) => !G.ring), covs = typeof TUNS !== 'undefined' ? TUNS : [];   // the branches (the loop is drawn as ever), the tunnels apart
  g.strokeStyle = 'rgba(14,10,8,0.85)'; g.lineWidth = Math.max(3, k * 1.2); g.beginPath(); for (const G of own) { g.moveTo(...pt(G.x, G.y)); g.lineTo(...pt(G.x + G.ux * G.L, G.y + G.uy * G.L)); }
  g.stroke(); g.strokeStyle = '#f0c24a'; g.lineWidth = Math.max(1.5, k * 0.55); g.setLineDash([Math.max(3, k * 1.5), Math.max(2, k)]); g.stroke(); g.setLineDash([]);
  for (const cov of covs) { const a = pt(...cov.P(0, 0)), b = pt(...cov.P(cov.L, 0)); g.strokeStyle = 'rgba(14,10,8,0.95)'; g.lineWidth = Math.max(4, k * 1.6); g.beginPath(); g.moveTo(...a);
    g.lineTo(...b); g.stroke(); g.strokeStyle = '#8a7a5a'; g.lineWidth = Math.max(1.5, k * 0.5); g.setLineDash([Math.max(2, k * 0.6), Math.max(2, k * 0.9)]); g.stroke(); g.setLineDash([]); }
  const fs = Math.max(11, Math.round(v.w / 48)); g.font = `800 ${Math.round(fs * 0.9)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3;
  for (const X of RAILW.xs) { const [px, py] = pt(X.x, X.y); g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = X.big ? '#ff5a3a' : '#ffd0a0';
    g.strokeText(X.big ? '✕' : '×', px, py + fs * 0.3); g.fillText(X.big ? '✕' : '×', px, py + fs * 0.3); }
  for (const S of RAILW.st) { if (!S.own) continue; const [px, py] = pt(S.x, S.y); g.fillStyle = '#f0c24a'; g.fillRect(px - 3, py - 3, 6, 6); if (mp) continue;
    g.strokeText('stacja ' + S.name, px - fs * 3, py); g.fillStyle = '#ffe9a8'; g.fillText('stacja ' + S.name, px - fs * 3, py); }
  if (mp || v0) { g.restore(); return; }   // (zmapa: a broken barrier — the crossing's row says a crew mends it; the legend: view_mapa*.js)
  const y = miniLegNext();   // (zwyp2: the legend's next line, view_minimap.js)
  for (const X of RAILW.xs) if (W.railx && (W.railx.bm >> (X.i * 2)) & 3) { const [px, py] = pt(X.x, X.y); g.fillStyle = '#ff9a2a'; g.strokeText('złamana rogatka — jedzie ekipa',
    px + fs * 5.5, py - fs * 0.6); g.fillText('złamana rogatka — jedzie ekipa', px + fs * 5.5, py - fs * 0.6); }   // K3 (D437): until the crew mends it (railfix.js)
  const txt = (RAILW.metro ? '┅ zielona linia: metro przez bloki i Wieś Kościelna (▬ tunele z trzecią szyną)'
    : '┅ kolejka wiejska (zielone pociągi; odgałęzienie pętli przez Wieś Kościelną, ▬ tunel z trzecią szyną)') + (typeof RAILSW !== 'undefined' && RAILSW.length
    ? ' · ⑂ zwrotnica' : '') + ' · ✕ przejazd z rogatkami · × przejazd ze światłami · ■ stacja'
    + (typeof RAILRIDE !== 'undefined' && RAILRIDE.on ? ' — wsiadasz klawiszem E przy żółtym znaku drzwi (też na peronach pętli)' : '');
  g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#f0c24a'; g.strokeText(txt, c.Wd / 2, y, c.Wd - 8); g.fillText(txt, c.Wd / 2, y, c.Wd - 8);
  g.restore(); }
function layer_1170_railxBed(R) { if (RAILW) drawRailxBed(R); }   // Z305 K1: the village line's ground — track, crossings' panels, smashed arms' bits
function layer_2470_railxUp(R) { if (RAILW) drawRailxUp(R); }   // Z305 K1: its deck, ramps, trains, the crossings' lamps and barriers
function layer_5270_railxLights(R) { if (RAILW) railxLights(R, R.s2); }   // Z305 K1: the crossings' red lamps and the trains' headlamps at night
function mapa_2370_railxMap(M) { if (RAILW) railxMap(null, M.v); }   // Z305 K1: the line on the whole map (zmapa: only while it is drawn — U-17)
