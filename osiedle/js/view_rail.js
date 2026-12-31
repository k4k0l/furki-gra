// @furki rank=1430 view
// furki sandbox — v118 (Z117 slice 5, D53, OWN): the elevated rail in the picture (rail.js). Its shadow and the trains' shadows lie on the
// ground with the buildings' (drawRailShadow, view_ground.js); after everything at street level and on the flyover (view_actors.js) come
// the pillars, the deck with its sleepers and rails, the stairs, the platforms with their names and the marks where the doors stop, the
// trains (doors open at a station, people in the windows); whoever is up there — you too — is drawn over the buildings (view_hud.js), as on
// a roof. Where the rail hides you below it, the stretch of it over you is see-through. At a station: arrows on the platform the way the
// trains go, a sign with the station's name and the next one, the door marks light up while a train stands there with its doors open; a
// block whose picture leans over the stairs or the platform near you is see-through (railSeen, view_build.js). At night the cars' windows,
// the platforms' lamps and the open doors light up.
const RAILV = { deck: '#7a7064', girder: '#5a5046', sleeper: '#3b332c', rail: '#cfc8b8', post: '#7d7062', postS: '#685c50', plat: '#b3a791', platS: '#6e6254',
  line: '#e8c03a', lineOn: '#fff27a', spill: 'rgba(255,236,140,0.55)', paint: '#e9e2cf',
  car: '#c4523a', carS: '#8a2c1e', roof: '#d8d0be', glass: '#26343c', lit: '#e9d9a0', step: '#8d8272', body: [0.08, 0.62],
  see: 0.6, sign: '#1d4e9e', signInk: '#f2ead8', pole: '#2a2f36' };   // Z143: a station over you at 0.6 (the deck 0.45: cops and players under it still show)
// Z199 (Michał 5.12: „Perspektywa płata figle — co widać dla pylonów kolejki”, OWN): a support read as a band painted on the street — its
// beam's top was the pavement's own colour and see-through (0.45) under the deck, its legs the same grey as the slabs and casting no shadow,
// so the beam's shadow lay alone in the road. Now the legs are dark and cast their shadows from their feet to the beam's, the beam's top is
// lit concrete with a dark edge, drawn at least `see` solid. on: false — v192's supports.
const PYLON = { on: true, see: 0.85, leg: '#5f5448', legS: '#4a4037', top: '#b5a78f', edge: '#2e2721' };
const railT = (R) => W.cycle - 1 + (R.alpha ?? 1);   // the trains between two steps (W.cycle is the step just made)
function footUpZ(f) {   // the level a player is drawn at up there — a train, a platform or a roof, a stair, or (a guest) the level his frame says; null: below
  if (!f || f.fall || (f.ride && typeof railwHid === 'function' && railwHid(f))) return null;   // (Z305 K3: in a village train under the tunnel's cover — not drawn)
  if (f.ride || f.zjazd || (f.stair && f.z > 0.05)) return f.z; if (f.roof) return roofH(f.x, f.y); if (f.stair) return null;   // (the estate's order)
  if (RAIL && f.lay == null && f.nz > 0.05 && f.nz < 1.5 && RAIL.stairs.some((L) => { const [, a, b] = L.path, ux = b.x - a.x, uy = b.y - a.y, u = ux * ux + uy * uy || 1,
    k = clamp(((f.x - a.x) * ux + (f.y - a.y) * uy) / u, 0, 1); return Math.hypot(a.x + ux * k - f.x, a.y + uy * k - f.y) < RAILC.foot + 0.1; })) return f.nz;   // (a guest:
  // someone on a station's stairs — the frame carries no stair, only the level; v164 review)
  return f.nz >= 1.5 && f.lay == null ? f.nz : null; }
function drawRailShadow(g, R) {   // view_ground.js: the deck, the platforms and the cars cast on the ground toward +x/−y (0.33 b a storey)
  const { X, Y, vis } = R, w = RAILC.edge, sh = (z) => 0.33 * z, poly = (pts, d) => { pts.forEach(([x, y], k) => (k ? g.lineTo(X(x + d), Y(y - d))
    : g.moveTo(X(x + d), Y(y - d)))); g.closePath(); }, d = sh(RAIL.lv);
  g.fillStyle = MAT.shadow; g.beginPath();
  for (const G of RAIL.segs) { const ax = G.x - G.ux * 0.25, ay = G.y - G.uy * 0.25, bx = G.x + G.ux * (G.L + 0.25), by = G.y + G.uy * (G.L + 0.25), nx = -G.uy * w, ny = G.ux * w;
    if (vis({ x0: Math.min(ax, bx) - 2, x1: Math.max(ax, bx) + 2, y0: Math.min(ay, by) - 2, y1: Math.max(ay, by) + 2 }))
      poly([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], d); }
  for (const B of RAIL.bents) if (vis({ x0: B.x - B.q - 2, x1: B.x + B.q + 2, y0: B.y - B.q - 2, y1: B.y + B.q + 2 })) { const ux = B.ny * 0.15, uy = -B.nx * 0.15,   // the beams
    qx = B.nx * B.q, qy = B.ny * B.q; poly([[B.x - qx - ux, B.y - qy - uy], [B.x + qx - ux, B.y + qy - uy], [B.x + qx + ux, B.y + qy + uy], [B.x - qx + ux, B.y - qy + uy]], d);
    if (PYLON.on) for (const k of [-1, 1]) { const h = RAILC.post, px = B.x + B.nx * B.q * k, py = B.y + B.ny * B.q * k, a0 = px - h, a1 = px + h, b0 = py - h, b1 = py + h;   // Z199:
      // each leg's shadow, from its foot to the beam's (as a building's, view_ground.js)
      poly([[a0, b1], [a1, b1], [a1 + d, b1 - d], [a1 + d, b0 - d], [a0 + d, b0 - d], [a0, b0]], 0); } }
  g.fill(); g.beginPath(); for (const S of RAIL.st) { const P = S.plat; if (vis(P)) poly([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], d); } g.fill();
  g.beginPath(); for (const T of railTrains(railT(R))) for (const A of T.cars) { if (!vis({ x0: A.x - 3, x1: A.x + 3, y0: A.y - 3, y1: A.y + 3 })) continue;
    const r = [A.f[1], -A.f[0]], hl = RAILC.carL / 2, hw = RAILC.carW / 2;
    poly([[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]].map(([a, b]) => [A.x + A.f[0] * a + r[0] * b, A.y + A.f[1] * a + r[1] * b]), sh(RAIL.lv + RAILV.body[1])); }
  g.fill(); }
function drawRail(g, R, me) {   // view_actors.js, last: the rail and what is on it
  const { proj, vis, sc } = R, lv = RAIL.lv, C = RAILC, ex = R.ex, ey = R.ey, t = railT(R), E = R.E;
  const quad = (pts) => { g.beginPath(); for (const [x, y, z] of pts) g.lineTo(...proj(x, y, z)); g.closePath(); g.fill(); };
  const line = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...proj(...a)); g.lineTo(...proj(...b)); g.stroke(); };
  const segD = (G, x, y) => { const k = clamp((x - G.x) * G.ux + (y - G.y) * G.uy, 0, G.L); return Math.hypot(G.x + G.ux * k - x, G.y + G.uy * k - y); };
  let near = null;   // you below it, where its picture lies over you (the low eye, PERSP): see-through within 3 b of you (a deck: its stretch)
  if (me && me.st && footUpZ(VP().foot) == null) { const s = persS(E, lv), wx = ex + (me.st.x - ex) / s, wy = ey + (me.st.y - ey) / s;
    if (RAIL.segs.some((G) => segD(G, wx, wy) < C.edge + 0.3) || RAIL.plats.some((P) => wx > P.x0 - 0.3 && wx < P.x1 + 0.3 && wy > P.y0 - 0.3 && wy < P.y1 + 0.3)) near = [wx, wy]; }
  const fade = (x, y, G, a = 0.45) => { g.globalAlpha = near && (G ? segD(G, ...near) : Math.hypot(x - near[0], y - near[1])) < 3 ? a : 1; };
  const solid = (f) => { const ga = g.globalAlpha; g.globalAlpha = 1; f(); g.globalAlpha = ga; };   // Z143: a station's floor and stairs at RAILV.see, its edges and line solid
  g.save();
  for (const B of RAIL.bents) { if (!vis({ x0: B.x - B.q - 1, x1: B.x + B.q + 1, y0: B.y - B.q - 1, y1: B.y + B.q + 3 })) continue; fade(B.x, B.y);   // a support: its two
    // pillars (the faces the eye sees), the beam across the street under the deck
    const h = C.post, z = lv - 0.3, ux = B.ny, uy = -B.nx, s = (ex - B.x) * ux + (ey - B.y) * uy > 0 ? 1 : -1, PY = PYLON.on;
    if (PY) g.globalAlpha = Math.max(g.globalAlpha, PYLON.see);   // Z199: thin — it hides little of whoever is under it
    for (const k of [-1, 1]) { const px = B.x + B.nx * B.q * k, py = B.y + B.ny * B.q * k, a0 = px - h, a1 = px + h, b0 = py - h, b1 = py + h;
      g.fillStyle = PY ? PYLON.leg : RAILV.post;
      if (ex < a0) quad([[a0, b0, 0], [a0, b1, 0], [a0, b1, z], [a0, b0, z]]); if (ex > a1) quad([[a1, b0, 0], [a1, b1, 0], [a1, b1, z], [a1, b0, z]]);
      g.fillStyle = PY ? PYLON.legS : RAILV.postS; if (ey < b0) quad([[a0, b0, 0], [a1, b0, 0], [a1, b0, z], [a0, b0, z]]); if (ey > b1) quad([[a0, b1, 0], [a1, b1, 0], [a1, b1, z], [a0, b1, z]]); }
    const P = (k, w, zz) => [B.x + B.nx * (B.q + h) * k + ux * w, B.y + B.ny * (B.q + h) * k + uy * w, zz]; g.fillStyle = RAILV.girder;
    quad([P(-1, 0.15 * s, z - 0.05), P(1, 0.15 * s, z - 0.05), P(1, 0.15 * s, lv), P(-1, 0.15 * s, lv)]);
    const top = [P(-1, -0.15, lv), P(1, -0.15, lv), P(1, 0.15, lv), P(-1, 0.15, lv)]; g.fillStyle = PY ? PYLON.top : RAILV.post; quad(top);
    if (PY) { g.strokeStyle = PYLON.edge; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath(); for (const q of top) g.lineTo(...proj(...q)); g.closePath(); g.stroke(); } }
  const seen = [];   // the decks first, then the sleepers and rails over all of them (a stretch's deck, 0.25 b longer, hid the next one's rails at a corner)
  for (const G of RAIL.segs) { const ax = G.x - G.ux * 0.25, ay = G.y - G.uy * 0.25, bx = G.x + G.ux * (G.L + 0.25), by = G.y + G.uy * (G.L + 0.25), nx = -G.uy, ny = G.ux, w = C.edge;
    if (!vis({ x0: Math.min(ax, bx) - 1, x1: Math.max(ax, bx) + 1, y0: Math.min(ay, by) - 1, y1: Math.max(ay, by) + 3 })) continue; fade(0, 0, G); seen.push(G);
    for (const s of [1, -1]) { const qx = nx * w * s, qy = ny * w * s; if ((ex - (ax + bx) / 2 - qx) * nx * s + (ey - (ay + by) / 2 - qy) * ny * s <= 0) continue;
      g.fillStyle = RAILV.girder; quad([[ax + qx, ay + qy, lv - 0.3], [bx + qx, by + qy, lv - 0.3], [bx + qx, by + qy, lv], [ax + qx, ay + qy, lv]]); }   // the girder's side
    g.fillStyle = RAILV.deck; quad([[ax + nx * w, ay + ny * w, lv], [bx + nx * w, by + ny * w, lv], [bx - nx * w, by - ny * w, lv], [ax - nx * w, ay - ny * w, lv]]); }
  for (const G of seen) { const nx = -G.uy, ny = G.ux; fade(0, 0, G);
    for (let k = 0.2; k < G.L; k += 0.4) { const x = G.x + G.ux * k, y = G.y + G.uy * k; if (!vis({ x0: x - 0.5, x1: x + 0.5, y0: y - 0.5, y1: y + 2 })) continue;
      line([x - nx * 0.36, y - ny * 0.36, lv + 0.01], [x + nx * 0.36, y + ny * 0.36, lv + 0.01], RAILV.sleeper, Math.max(1, sc * 0.09)); }   // the sleepers
    const i = RAIL.segs.indexOf(G), n = RAIL.segs.length, t0 = railMiter(RAIL.segs[(i + n - 1) % n], G), t1 = railMiter(G, RAIL.segs[(i + 1) % n]);   // the rails
    for (const q of [-0.22, 0.22]) { const a = q * t0, b = G.L - q * t1;   // meet the next stretch's at a corner (the outer one longer, the inner shorter)
      line([G.x + G.ux * a + nx * q, G.y + G.uy * a + ny * q, lv + 0.03], [G.x + G.ux * b + nx * q, G.y + G.uy * b + ny * q, lv + 0.03], RAILV.rail, Math.max(1, sc * 0.035)); } }
  for (const L of RAIL.stairs) { const [, a, b] = L.path, n = L.n, w = C.foot; if (!vis({ x0: Math.min(a.x, b.x) - 1, x1: Math.max(a.x, b.x) + 1, y0: Math.min(a.y, b.y) - 1,
    y1: Math.max(a.y, b.y) + 3 })) continue; fade((a.x + b.x) / 2, (a.y + b.y) / 2, null, RAILV.see);   // a stair: its side, the flight and its treads, the handrail
    const P = (p, s, z) => [p.x + n[0] * w * s, p.y + n[1] * w * s, z], s0 = (ex - a.x) * n[0] + (ey - a.y) * n[1] > 0 ? 1 : -1;
    g.fillStyle = RAILV.platS; quad([P(a, s0, 0), P(b, s0, lv), P(b, s0, 0)]); g.fillStyle = RAILV.step; quad([P(a, -1, 0), P(a, 1, 0), P(b, 1, lv), P(b, -1, lv)]);
    for (let k = 1; k < 12; k++) { const q = { x: a.x + (b.x - a.x) * k / 12, y: a.y + (b.y - a.y) * k / 12 }; line(P(q, -1, lv * k / 12), P(q, 1, lv * k / 12), RAILV.platS, 1); }
    line(P(a, 1, 0.35), P(b, 1, lv + 0.35), '#c9b48a', Math.max(1, sc * 0.025)); }
  for (const S of RAIL.st) { const P = S.plat; if (!vis({ x0: P.x0 - 1, x1: P.x1 + 1, y0: P.y0 - 1, y1: P.y1 + 3 })) continue; fade((P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2, null, RAILV.see);
    const at = (u, q, z) => [S.x + S.e[0] * u + S.n[0] * q, S.y + S.e[1] * u + S.n[1] * q, z], h = C.plat / 2, q1 = S.hw + 0.35;
    const cs = [[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], cx = (P.x0 + P.x1) / 2, cy = (P.y0 + P.y1) / 2; g.fillStyle = RAILV.platS;
    for (let e = 0; e < 4; e++) { const a = cs[e], b = cs[(e + 1) % 4], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;   // its edges the eye sees, its floor
      if ((mx - cx) * (ex - mx) + (my - cy) * (ey - my) > 0) solid(() => quad([[...a, lv - 0.2], [...b, lv - 0.2], [...b, lv], [...a, lv]])); }
    g.fillStyle = RAILV.plat; quad(cs.map(([x, y]) => [x, y, lv])); g.fillStyle = RAILV.line;
    solid(() => quad([at(-h, C.edge + 0.08, lv + 0.01), at(h, C.edge + 0.08, lv + 0.01), at(h, C.edge + 0.16, lv + 0.01), at(-h, C.edge + 0.16, lv + 0.01)]));   // the yellow line
    const Tn = railTrains(t).find((T) => T.k === S.k && T.open), on = Tn ? 0.75 + 0.25 * Math.sin(W.cycle * 0.35) : 0, d = railDir(S), dd = d[0] * S.e[0] + d[1] * S.e[1];
    for (let k = 0; k < C.cars; k++) { const u = ((C.cars - 1) / 2 - k) * (C.carL + C.gap);   // where the doors stop — lit while a train stands there with them open:
      // the light from its door across the edge, an arrow into it
      if (on) { g.fillStyle = RAILV.spill; quad([at(u - 0.2, C.edge, lv + 0.01), at(u + 0.2, C.edge, lv + 0.01), at(u + 0.22, C.edge + 0.2, lv + 0.01), at(u - 0.22, C.edge + 0.2, lv + 0.01)]); }
      const ga = g.globalAlpha; g.fillStyle = on ? RAILV.lineOn : RAILV.line; g.globalAlpha = on || 1;   // (Z143: solid, as the yellow line)
      quad([at(u - 0.22, C.edge + 0.2, lv + 0.01), at(u + 0.22, C.edge + 0.2, lv + 0.01), at(u + 0.22, C.edge + 0.42, lv + 0.01), at(u - 0.22, C.edge + 0.42, lv + 0.01)]);
      g.globalAlpha = ga; if (on) { g.fillStyle = '#2a2016'; quad([at(u, C.edge + 0.24, lv + 0.02), at(u + 0.12, C.edge + 0.38, lv + 0.02), at(u - 0.12, C.edge + 0.38, lv + 0.02)]); } }
    g.fillStyle = RAILV.paint; const qa = (C.edge + 0.42 + q1) / 2;   // arrows painted on the platform: the way the trains go from here
    for (const u0 of [-1.45, 1.45]) quad([at(u0 + 0.22 * dd, qa, lv + 0.01), at(u0 - 0.12 * dd, qa + 0.17, lv + 0.01), at(u0 - 0.04 * dd, qa, lv + 0.01),
      at(u0 - 0.12 * dd, qa - 0.17, lv + 0.01)]);
    for (const [a, b] of [[at(-h, q1 - 0.05, lv + 0.3), at(h, q1 - 0.05, lv + 0.3)], [at(-h, C.edge + 0.2, lv + 0.3), at(-h, S.hw, lv + 0.3)],
      [at(h, C.edge + 0.2, lv + 0.3), at(h, S.hw, lv + 0.3)]]) line(a, b, '#c9b48a', Math.max(1, sc * 0.03)); }   // the railings (open to the stairs)
  for (const T of railTrains(t)) for (let k = 0; k < C.cars; k++) { const A = T.cars[k]; if (!vis({ x0: A.x - 1, x1: A.x + 1, y0: A.y - 1, y1: A.y + 3 })) continue;
    fade(A.x, A.y); const f = A.f, r = [f[1], -f[0]], hl = C.carL / 2, hw = C.carW / 2, zb = lv + RAILV.body[0], zt = lv + RAILV.body[1];
    const pt = (a, b) => [A.x + f[0] * a + r[0] * b, A.y + f[1] * a + r[1] * b], P = [pt(hl, hw), pt(hl, -hw), pt(-hl, -hw), pt(-hl, hw)];
    const door = T.open ? RAIL.st[T.k].n : null;
    for (let e = 0; e < 4; e++) { const a = P[e], b = P[(e + 1) % 4], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = mx - A.x, ny = my - A.y;   // a side the eye sees
      if (nx * (ex - mx) + ny * (ey - my) <= 0) continue; g.fillStyle = RAILV.carS; quad([[...a, zb], [...b, zb], [...b, zt], [...a, zt]]);
      if (e % 2 === 0) { if (e === 0 && k === 0) { g.fillStyle = RAILV.lit; for (const q of [0.25, 0.75]) { const c = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
        quad([[c[0] - r[0] * 0.06, c[1] - r[1] * 0.06, zb + 0.1], [c[0] + r[0] * 0.06, c[1] + r[1] * 0.06, zb + 0.1], [c[0] + r[0] * 0.06, c[1] + r[1] * 0.06, zb + 0.18],
          [c[0] - r[0] * 0.06, c[1] - r[1] * 0.06, zb + 0.18]]); } }   // the front lamps; the red ones at the back
        if (e === 2 && k === C.cars - 1) { g.fillStyle = '#e8402c'; for (const q of [0.2, 0.8]) { const c = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
          quad([[c[0] - r[0] * 0.05, c[1] - r[1] * 0.05, zb + 0.1], [c[0] + r[0] * 0.05, c[1] + r[1] * 0.05, zb + 0.1], [c[0] + r[0] * 0.05, c[1] + r[1] * 0.05, zb + 0.16],
            [c[0] - r[0] * 0.05, c[1] - r[1] * 0.05, zb + 0.16]]); } } continue; }
      const open = door && nx * door[0] + ny * door[1] > 0.9 * hw;   // (the platform's side)
      for (let i = 0; i < 5; i++) { const q0 = (i + 0.15) / 5, q1 = (i + 0.85) / 5, c0 = [a[0] + (b[0] - a[0]) * q0, a[1] + (b[1] - a[1]) * q0], c1 = [a[0] + (b[0] - a[0]) * q1,
        a[1] + (b[1] - a[1]) * q1], mid = i === 2;   // five panes; the middle one the door — open: a dark gap framed in yellow
        g.fillStyle = mid && open ? '#120c08' : RAILV.glass; quad([[...c0, mid ? zb + 0.02 : zb + 0.24], [...c1, mid ? zb + 0.02 : zb + 0.24], [...c1, zt - 0.08], [...c0, zt - 0.08]]);
        if (mid && open) { line([...c0, zb + 0.02], [...c0, zt - 0.08], RAILV.line, Math.max(1, sc * 0.025)); line([...c1, zb + 0.02], [...c1, zt - 0.08], RAILV.line, Math.max(1, sc * 0.025)); }
        else if ((T.j * 5 + k * 3 + i + e) % 3 === 0) { const [px, py] = proj((c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, zt - 0.2); g.fillStyle = MAT.ped[['p1', 'p2', 'p3', 'p4', 'p5',
          'p6'][(T.j + k + i) % 6]]; g.beginPath(); g.arc(px, py, Math.max(1.5, sc * 0.045), 0, Math.PI * 2); g.fill(); } } }   // somebody at the window
    g.fillStyle = RAILV.roof; quad(P.map((p) => [...p, zt])); g.fillStyle = RAILV.car;
    quad([[...pt(hl - 0.05, 0.12), zt + 0.005], [...pt(hl - 0.05, -0.12), zt + 0.005], [...pt(-hl + 0.05, -0.12), zt + 0.005], [...pt(-hl + 0.05, 0.12), zt + 0.005]]);   // its stripe
    if (k === 0 && typeof railPlate === 'function') railPlate(R, A, 'PĘTLA', false); }   // Z347 (D490): its destination plate (view_railsw.js)
  g.restore(); g.globalAlpha = 1;
  g.textAlign = 'center';   // the stations' signs over the platforms: the name, under it the next station (the way the arrows point)
  for (const S of RAIL.st) { const P = S.plat; if (!vis(P)) continue; const [px, py] = proj((P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2, lv + 0.5), f1 = Math.max(10, Math.round(sc * 0.2)),
    nx = '→ ' + RAIL.st[(S.k + 1) % RAIL.st.length].name, f2 = Math.max(9, Math.round(f1 * 0.62));
    g.font = `800 ${f1}px Inter, sans-serif`; const tw = g.measureText(S.name).width; g.font = `600 ${f2}px Inter, sans-serif`; const w = Math.max(tw, g.measureText(nx).width);
    g.fillStyle = 'rgba(24,46,78,0.92)'; g.fillRect(px - w / 2 - 6, py - f1 * 0.95, w + 12, f1 * 1.35 + f2 * 1.1); g.fillStyle = '#f2ead8'; g.fillText(nx, px, py + f2 * 1.25);
    g.font = `800 ${f1}px Inter, sans-serif`; g.fillText(S.name, px, py);
    const gr = typeof RAILSW !== 'undefined' && RAILSW.length && RAILW.st.some((Q) => Q.ring === S.k);   // (Z348: a station the green trains stop at)
    if (gr) { const t2 = RAILW.metro ? 'zielony → metro, Wieś Kościelna' : 'zielony → Wieś Kościelna', y2 = py + f1 * 0.4 + f2 * 2.0; g.font = `700 ${f2}px Inter, sans-serif`;   // Z347:
      const w2 = g.measureText(t2).width; g.fillStyle = 'rgba(28,70,40,0.94)'; g.fillRect(px - w2 / 2 - 6, y2 - f2 * 0.95, w2 + 12, f2 * 1.3);   // the village
      g.fillStyle = '#e8f5d8'; g.fillText(t2, px, y2); } }   // trains stop here too
  g.textAlign = 'left';
}
function railLights(R, s2) {   // render.js at night: the platforms' lamps and each car's lit windows, where they are drawn
  const L = (x, y, z, r, col, a) => { const [px, py] = R.proj(x, y, z); glow(px * s2, py * s2, r * R.sc * s2, col, a); };
  for (const S of RAIL.st) if (R.vis(S.plat)) for (const u of [-1.2, 1.2]) L(S.x + S.e[0] * u + S.n[0] * 1.1, S.y + S.e[1] * u + S.n[1] * 1.1, RAIL.lv + 0.6, 2.2, MAT.lamp, 0.55);
  for (const L0 of RAIL.stairs) { const b = L0.base; if (R.vis({ x0: b.x - 2, x1: b.x + 2, y0: b.y - 2, y1: b.y + 2 })) L(b.x + L0.dn[0] * 0.3, b.y + L0.dn[1] * 0.3, 0.8, 0.9, [120, 170, 255], 0.5); }
  for (const T of railTrains(railT(R))) for (const A of T.cars) { if (!R.vis({ x0: A.x - 2, x1: A.x + 2, y0: A.y - 2, y1: A.y + 2 })) continue; L(A.x, A.y, RAIL.lv + 0.4, 1.3, MAT.head, 0.4);
    if (T.open) { const n = RAIL.st[T.k].n; L(A.x + n[0] * 0.75, A.y + n[1] * 0.75, RAIL.lv + 0.05, 0.7, [255, 236, 140], 0.6); } }   // (an open door: its mark lit)
}
function drawRailMarks(g, R) {   // Z143 (v161): by each stair's foot a post with the station's name at street level — 0.75 up, drawn 1.11× out, on screen
  // long before the platform (the deck's level is pushed E/(E−lv) out); the stations are findable from a car, at night lit (railLights)
  const { proj, vis, sc } = R; g.textAlign = 'center';
  for (const S of RAIL.st) for (const L of S.stairs) { const b = L.base, x = b.x + L.dn[0] * 0.3 + L.n[0] * 0.2, y = b.y + L.dn[1] * 0.3 + L.n[1] * 0.2;   // (the pavement)
    if (!vis({ x0: x - 2, x1: x + 2, y0: y - 2, y1: y + 2 })) continue;
    const [px0, py0] = proj(x, y, 0), [px, py] = proj(x, y, 0.75), f = Math.max(10, Math.round(sc * 0.15));
    g.strokeStyle = RAILV.pole; g.lineWidth = Math.max(1.5, sc * 0.04); g.beginPath(); g.moveTo(px0, py0); g.lineTo(px, py); g.stroke();
    g.font = `800 ${f}px Inter, sans-serif`; const t = 'STACJA ' + S.name.toUpperCase(), w = g.measureText(t).width + f;
    g.fillStyle = RAILV.sign; g.fillRect(px - w / 2, py - f * 0.85, w, f * 1.3); g.strokeStyle = RAILV.signInk; g.lineWidth = 1; g.strokeRect(px - w / 2, py - f * 0.85, w, f * 1.3);
    g.fillStyle = RAILV.signInk; g.fillText(t, px, py + f * 0.25); }
  g.textAlign = 'left'; }
const railMiter = (a, b) => (a.ux * b.uy - a.uy * b.ux) / (1 + a.ux * b.ux + a.uy * b.uy);   // a corner's turn: tan of its half angle, + to the left
const railDir = (S) => { const a = railAt(S.s - 0.3), b = railAt(S.s + 0.3), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };   // the trains' way
function railSeen(R) {   // view_build.js: the points of the stations near you that must not hide behind a block (whose picture leans north over them) —
  // each stair's flight (foot, middle, top) and the platform's far edge; a block over one of them is drawn see-through
  const me = R.me0, out = []; for (const S of RAIL.st) { if (Math.hypot(S.x - me.x, S.y - me.y) > 10 || !R.vis(S.plat)) continue;
    for (const L of S.stairs) { const [, a, b] = L.path; for (const k of [0, 0.5, 1]) out.push(R.proj(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, b.z * k)); }
    const q = S.hw + 0.3; for (const u of [-1.6, 0, 1.6]) out.push(R.proj(S.x + S.e[0] * u + S.n[0] * q, S.y + S.e[1] * u + S.n[1] * q, RAIL.lv)); }
  return out; }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_5200_railLights(R) { if (CITY && RAIL) railLights(R, R.s2); }   // v118: the rail's platforms and trains
