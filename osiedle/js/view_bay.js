// @furki rank=1480 view
// furki — Z228 slice Z3 (OWN), view only: what bay.js stands by the water of „Miasto nad Zatoką”. Among the buildings (view_build.js, depth
// sorted): the container stacks — each container a box in its colour with its ribs, the moved ones where the crane's timetable has put them
// (bayStackH: a pure function of the step), the crane's rails, the lighthouse (a striped tower, its lantern), the ship in the dock (hull from
// the water up to the deck, the deck's planks and hatches, the white bridge-house with its windows, the funnel, the gangway up from the quay).
// Over the buildings (render.js): the gantry crane — two legs on the rails, the girder across, the trolley, the cables and the container it
// carries with its shadow on the ground. On the ground (view_city.js, after the water): the beach's towels and blankets. At night (render.js):
// the lighthouse's turning beam and lantern, the crane's and the ship's lamps.
const BAYV = { girder: '#d8a32c', girderDk: '#8d6a1c', leg: 0.45, rib: 'rgba(0,0,0,0.22)', hull: '#26303a', hullRed: '#8e2f25', deck: '#9a7a52', house: '#e9e4d8',
  beam: 0.022, beamW: 0.09, beamL: 46 };
const bayShade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
function bayPrismPoly(R, pts, z0, z1, side, top) {   // a vertical prism over a convex polygon (anticlockwise): its walls facing the eye, then its top
  const { proj, ex: cx, ey: cy } = R, B = pts.map(([x, y]) => proj(x, y, z0)), T = pts.map(([x, y]) => proj(x, y, z1)), n = pts.length;
  for (let e = 0; e < n; e++) { const a0 = pts[e], a1 = pts[(e + 1) % n], nx = a1[1] - a0[1], ny = a0[0] - a1[0], mx = (a0[0] + a1[0]) / 2 - cx, my = (a0[1] + a1[1]) / 2 - cy;
    if (nx * mx + ny * my >= 0) continue; g.fillStyle = side; g.beginPath(); g.moveTo(...B[e]); g.lineTo(...B[(e + 1) % n]); g.lineTo(...T[(e + 1) % n]); g.lineTo(...T[e]);
    g.closePath(); g.fill(); }
  if (top) { g.fillStyle = top; g.beginPath(); T.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); } }
const bayRect = (q) => [[q.x0, q.y0], [q.x1, q.y0], [q.x1, q.y1], [q.x0, q.y1]];
function bayExtraCol(j) { return BAYC.cols[(j * 3 + 2) % BAYC.cols.length]; }
const BAYF = { t: NaN, H: null, ex: null };   // v211 review: the stacks' heights and the extras once per step, not once per group drawn
function bayFrame(t) { if (BAYF.t !== t) { BAYF.t = t; BAYF.H = bayStackH(t); BAYF.ex = bayExtrasOn(t); } return BAYF; }
function bayExtrasOn(t) {   // which extra rests on which stack, bottom first: Map stack → [j, …]
  const C = bayCrane(t), m = new Map(); if (!C) return m; const k = Math.floor(Math.max(0, t) / BAYC.move);
  for (let q = 0; q < BAYC.extras; q++) { let s; if (q === C.j) { if (C.up) continue; s = C.landed ? C.to : C.from; } else s = bayCraneSlot(q, bayDone(q, k));
    if (!m.has(s)) m.set(s, []); m.get(s).push(q); }
  return m; }
function drawContainer(R, q, z0, col) {   // one container: the box, ribs on its long sides, its doors' end darker
  const H = BAYC.cH * 0.96, side = bayShade(col, 0.62), top = bayShade(col, 1.0); bayPrismPoly(R, bayRect(q), z0, z0 + H, side, top);
  const { proj, sc } = R, along = q.x1 - q.x0 > q.y1 - q.y0; g.strokeStyle = BAYV.rib; g.lineWidth = Math.max(1, sc * 0.012); g.beginPath();
  for (let k = 1; k < 8; k++) { const u = k / 8; const [ax, ay] = along ? [q.x0 + (q.x1 - q.x0) * u, q.y0] : [q.x0, q.y0 + (q.y1 - q.y0) * u];
    const [bx, by] = along ? [ax, q.y1] : [q.x1, ay]; g.moveTo(...proj(ax, ay, z0 + H)); g.lineTo(...proj(bx, by, z0 + H)); }
  g.stroke(); }
function drawBay(R, F) {   // view_build.js: one of bay.js's things in the depth-sorted list
  const { proj, sc } = R, t = (W.cycle || 0);
  if (F.kind === 'crail') { bayPrismPoly(R, bayRect(F), 0, F.h, '#3b3a37', '#8b8a84'); return; }
  if (F.kind === 'cont') { const S = bayStacks().S, { H, ex } = bayFrame(t);
    const ix = F.ix.slice().sort((a, b) => Math.hypot(S[b].x - R.ex, S[b].y - R.ey) - Math.hypot(S[a].x - R.ex, S[a].y - R.ey));   // the far stacks first
    for (const i of ix) { const s = S[i], q = bayBox(s), on = ex.get(i) || []; for (let k = 0; k < H[i]; k++) drawContainer(R, q, k * BAYC.cH, k < s.h0 ? (k % 2 ? bayShade(s.col, 0.85) : s.col)
      : bayExtraCol(on[k - s.h0] ?? 0)); }
    return; }
  if (F.kind === 'lhouse') { const n = 16; for (let k = 0; k <= n; k++) { const z = F.h * 0.86 * k / n, r = F.r * (1 - 0.3 * k / n), [px, py] = proj(F.cx, F.cy, z), s = persS(PERSP.E, z);
      g.fillStyle = Math.floor(k / 3) % 2 ? '#b8352c' : '#efe9de'; g.beginPath(); g.ellipse(px, py, r * sc * s, r * sc * s, 0, 0, Math.PI * 2); g.fill(); }
    const z1 = F.h * 0.86, [lx, ly] = proj(F.cx, F.cy, z1 + 0.5), s1 = persS(PERSP.E, z1 + 0.5), rl = F.r * 0.6 * sc * s1;
    g.fillStyle = '#2c3a40'; g.beginPath(); g.ellipse(lx, ly, rl, rl, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,226,140,0.85)'; g.beginPath(); g.ellipse(lx, ly, rl * 0.6, rl * 0.6, 0, 0, Math.PI * 2); g.fill();
    const [cx2, cy2] = proj(F.cx, F.cy, F.h), s2 = persS(PERSP.E, F.h); g.fillStyle = '#7a2a22'; g.beginPath();
    g.ellipse(cx2, cy2, F.r * 0.68 * sc * s2, F.r * 0.68 * sc * s2, 0, 0, Math.PI * 2); g.fill();
    return; }
  if (F.kind === 'ship') drawShip(R, F); }
function drawShip(R, F) {   // the hull from the water to the deck (red below the waterline, dark above), the deck, the bridge-house, the funnel, the gangway
  const { proj, sc } = R, Sh = BAY.ship, z = Sh.deck, D = LEVEL.water, mx = (F.x0 + F.x1) / 2, bow = F.y0 + 2.2;
  const hull = [[F.x0, bow], [mx - 0.5, F.y0 + 0.4], [mx, F.y0], [mx + 0.5, F.y0 + 0.4], [F.x1, bow], [F.x1, F.y1 - 0.5], [F.x1 - 0.6, F.y1], [F.x0 + 0.6, F.y1], [F.x0, F.y1 - 0.5]];
  const area = hull.reduce((a, [x, y], i) => { const [x2, y2] = hull[(i + 1) % hull.length]; return a + x * y2 - x2 * y; }, 0);   // Z354 (D548): the
  // outline's turn, measured: anticlockwise (y north) as bayPrismPoly wants it — the reversed outline drew the far walls and left out the near ones,
  // so the dock's water showed through the hull's side facing the eye („Statek prześwituje”)
  const ccw = area > 0 ? hull : hull.slice().reverse();
  bayPrismPoly(R, ccw, D, -0.2, BAYV.hullRed, null); bayPrismPoly(R, ccw, -0.2, z, BAYV.hull, BAYV.deck);
  g.strokeStyle = 'rgba(40,26,14,0.35)'; g.lineWidth = Math.max(1, sc * 0.012); g.beginPath();   // the deck's planks along the ship
  for (let x = F.x0 + 0.35; x < F.x1; x += 0.35) { g.moveTo(...proj(x, bow + 0.2, z)); g.lineTo(...proj(x, Sh.house[0], z)); } g.stroke();
  for (const [y0, y1] of [[73.2, 75.6], [77.8, 80.6]]) bayPrismPoly(R, bayRect({ x0: mx - 1.4, x1: mx + 1.4, y0, y1 }), z, z + 0.25, '#5d6468', '#7e868a');   // two hatches
  g.strokeStyle = '#d9d2c2'; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath();   // the railing round the deck's edge
  hull.forEach(([x, y], i) => { const p = proj(x, y, z + 0.35); if (i) g.lineTo(...p); else g.moveTo(...p); }); g.closePath(); g.stroke();
  g.beginPath(); hull.forEach(([x, y], i) => { const [x2, y2] = hull[(i + 1) % hull.length], n = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / 1.2));   // its posts
    for (let k = 0; k < n; k++) { const u = k / n, px = x + (x2 - x) * u, py = y + (y2 - y) * u; g.moveTo(...proj(px, py, z)); g.lineTo(...proj(px, py, z + 0.35)); } }); g.stroke();
  const Hq = { x0: F.x0 + 0.35, x1: F.x1 - 0.35, y0: Sh.house[0], y1: Sh.house[1] };
  bayPrismPoly(R, bayRect(Hq), z, Sh.houseH - 0.6, '#c9c3b6', BAYV.house);
    bayPrismPoly(R, bayRect({ ...Hq, y0: Hq.y0 + 0.5, x0: Hq.x0 + 0.5, x1: Hq.x1 - 0.5 }), Sh.houseH - 0.6, Sh.houseH, '#bdb6a8', BAYV.house);
  g.fillStyle = '#2a3640'; for (let x = Hq.x0 + 0.3; x < Hq.x1 - 0.3; x += 0.55) { const a = proj(x, Hq.y0, Sh.houseH - 1.1), b = proj(x + 0.35, Hq.y0, Sh.houseH - 0.8);
    g.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); }
  bayPrismPoly(R, bayRect({ x0: mx - 0.5, x1: mx + 0.5, y0: Hq.y1 - 2.2, y1: Hq.y1 - 1.0 }), Sh.houseH, Sh.houseH + 1.6, '#2b2b2b', '#1c1c1c');   // the funnel
  bayPrismPoly(R, bayRect({ x0: mx - 0.52, x1: mx + 0.52, y0: Hq.y1 - 2.22, y1: Hq.y1 - 0.98 }), Sh.houseH + 0.9, Sh.houseH + 1.2, '#b8352c', '#b8352c');
  const gw = Sh.gang, a = proj(gw.x0 + 0.7, gw.y - 0.3, 0), b = proj(F.x0, gw.y - 0.3, z), c = proj(F.x0, gw.y + 0.3, z), d = proj(gw.x0 + 0.7, gw.y + 0.3, 0);
  g.fillStyle = '#8a8378'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();   // the gangway: a ramp with a rail each side
  g.strokeStyle = '#e8e2d4'; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath();
  for (const s of [-0.3, 0.3]) { g.moveTo(...proj(gw.x0 + 0.7, gw.y + s, 0.6)); g.lineTo(...proj(F.x0, gw.y + s, z + 0.6)); } g.stroke();
  g.fillStyle = '#f2ede2'; g.font = `bold ${Math.max(8, Math.round(sc * 0.32))}px sans-serif`; g.textAlign = 'center';
  const [nx, ny] = proj(F.x0 - 0.02, (bow + Sh.house[0]) / 2, z * 0.55); g.save(); g.translate(nx, ny); g.rotate(-Math.PI / 2); g.fillText(Sh.name.toUpperCase(), 0, 0); g.restore(); }
function drawBayHigh(R) {   // render.js, after the buildings: the gantry crane over its yard (and what it carries)
  if (!BAY) return; const Y = BAY.yards.find((q) => q.crane); if (!Y) return; const C = bayCrane((W.cycle || 0)), { proj, sc, vis } = R; if (!C) return;
  const [y0, y1] = Y.rails, H = BAYC.craneH; if (!vis({ x0: C.x - 3, x1: C.x + 3, y0: y0 - 1, y1: y1 + 1 })) return;
  if (C.carry) { const q = bayBox({ ...bayStacks().S[C.from], x: C.x, y: C.y }); g.fillStyle = 'rgba(20,16,10,0.28)';   // its shadow on the ground, then the box in the air
    g.fillRect(R.X(q.x0 + 0.3), R.Y(q.y1 - 0.25), (q.x1 - q.x0) * sc, (q.y1 - q.y0) * sc); }
  const leg = (y) => { for (const dx of [-0.75, 0.75]) bayPrismPoly(R, bayRect({ x0: C.x + dx - 0.14, x1: C.x + dx + 0.14, y0: y - 0.14, y1: y + 0.14 }), 0, H, BAYV.girderDk, BAYV.girder); };
  leg(y0); leg(y1);
  bayPrismPoly(R, bayRect({ x0: C.x - 0.95, x1: C.x + 0.95, y0: y0 - 0.25, y1: y0 + 0.25 }), 0.15, 0.45, '#3a3a3a', '#55524a');   // the bogies on the rails
  bayPrismPoly(R, bayRect({ x0: C.x - 0.95, x1: C.x + 0.95, y0: y1 - 0.25, y1: y1 + 0.25 }), 0.15, 0.45, '#3a3a3a', '#55524a');
  if (C.carry) drawContainer(R, bayBox({ ...bayStacks().S[C.from], x: C.x, y: C.y }), C.z - BAYC.cH, bayExtraCol(C.carry.j));
  g.strokeStyle = '#2a2a2a'; g.lineWidth = Math.max(1, sc * 0.02); g.beginPath();   // the cables from the trolley down to the spreader
  for (const dx of [-0.5, 0.5]) { g.moveTo(...proj(C.x + dx, C.y, H)); g.lineTo(...proj(C.x + dx, C.y, C.z + 0.05)); } g.stroke();
  bayPrismPoly(R, bayRect({ x0: C.x - 1.25, x1: C.x + 1.25, y0: C.y - 0.42, y1: C.y + 0.42 }), C.z, C.z + 0.12, '#6b5a2a', '#a98a3a');   // the spreader
  bayPrismPoly(R, bayRect({ x0: C.x - 0.95, x1: C.x + 0.95, y0: y0 - 0.2, y1: y1 + 0.2 }), H, H + 0.45, BAYV.girderDk, BAYV.girder);   // the girder across
  bayPrismPoly(R, bayRect({ x0: C.x - 0.7, x1: C.x + 0.7, y0: C.y - 0.5, y1: C.y + 0.5 }), H + 0.45, H + 0.85, '#7a6420', '#c9a03a');   // the trolley
  bayPrismPoly(R, bayRect({ x0: C.x + 0.95, x1: C.x + 1.6, y0: y1 - 1.1, y1: y1 - 0.1 }), H - 0.9, H - 0.1, '#5a6a72', '#7d8f98'); }   // the cabin
function drawBayGround(R) {   // view_city.js, after the water: the beach's towels (along the person's heading, feet to the sea) and picnic blankets
  const T = CITYCT && CITYCT.beach; if (!T || !T.bay) return; const { X, Y, sc, vis } = R, rect = (q) => g.fillRect(X(q.x0), Y(q.y1), (q.x1 - q.x0) * sc, (q.y1 - q.y0) * sc);
  for (const q of T.blankets) { const s = q.s / 2; if (!vis({ x0: q.x - s, x1: q.x + s, y0: q.y - s, y1: q.y + s })) continue; const [c0, c1] = COASTV.pats[q.pat] || COASTV.pats.check;
    g.fillStyle = 'rgba(60,44,24,0.25)'; rect({ x0: q.x - s + 0.05, x1: q.x + s + 0.05, y0: q.y - s - 0.05, y1: q.y + s - 0.05 }); g.fillStyle = c1;
    rect({ x0: q.x - s, x1: q.x + s, y0: q.y - s, y1: q.y + s });
    g.fillStyle = c0; const n = 5, e = q.s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const on = q.pat === 'check' || q.pat === 'blue' ? (i + j) % 2 === 0 : q.pat === 'stripes' ? i % 2 === 0 : (i % 2 === 0 || j % 2 === 0);
      if (on) rect({ x0: q.x - s + i * e, x1: q.x - s + (i + 1) * e, y0: q.y - s + j * e, y1: q.y - s + (j + 1) * e }); } }
  const a = COAST.towel[1] / 2, b = COAST.towel[0] / 2;
  for (const q of T.towels) { if (!vis({ x0: q.x - 1, x1: q.x + 1, y0: q.y - 1, y1: q.y + 1 })) continue; g.save(); g.translate(X(q.x), Y(q.y)); g.rotate((q.h - 90) * D2R);
    g.fillStyle = q.col; g.fillRect(-a * sc, -b * sc, 2 * a * sc, 2 * b * sc); g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect((-a + 0.12) * sc, -b * sc, 0.08 * sc, 2 * b * sc); g.fillRect((a - 0.2) * sc, -b * sc, 0.08 * sc, 2 * b * sc); g.restore(); } }
function bayLights(R, s2) {   // render.js at night: the lighthouse's beam turning over the sea and its lantern, lamps on the crane and the ship
  if (!BAY) return; const { proj, sc } = R, L = BAY.lighthouse, t = W.cycle || 0, [px, py] = proj(L.x, L.y, L.h * 0.86 + 0.5), a = t * BAYV.beam;
  for (const k of [0, Math.PI]) { const u = a + k, len = BAYV.beamL * sc * s2, w = BAYV.beamW, x0 = px * s2, y0 = py * s2;
    const gr = lg.createLinearGradient(x0, y0, x0 + Math.cos(u) * len, y0 - Math.sin(u) * len); gr.addColorStop(0, rgba([255, 236, 170], 0.6)); gr.addColorStop(1, rgba([255, 236, 170], 0));
    lg.fillStyle = gr; lg.beginPath(); lg.moveTo(x0, y0); lg.lineTo(x0 + Math.cos(u - w) * len, y0 - Math.sin(u - w) * len); lg.lineTo(x0 + Math.cos(u + w) * len, y0 - Math.sin(u + w) * len);
    lg.closePath(); lg.fill(); }
  glow(px * s2, py * s2, 2.2 * sc * s2, [255, 230, 150], 0.8);
  const C = bayCrane(t), Y = BAY.yards.find((q) => q.crane); if (C && Y) for (const y of Y.rails) { const [qx, qy] = proj(C.x, y, BAYC.craneH + 0.5);
    glow(qx * s2, qy * s2, 1.6 * sc * s2, [255, 190, 110], 0.5); }
  const Sh = BAY.ship, mx = (Sh.hull[0] + Sh.hull[1]) / 2; for (const [x, y, z, col] of [[mx, Sh.hull[2] + 0.4, Sh.deck + 1.2, [255, 255, 240]], [mx, Sh.house[1], Sh.houseH + 0.3, [255, 220, 160]],
    [Sh.hull[0] + 0.3, Sh.house[0], Sh.houseH - 0.4, [255, 70, 60]], [Sh.hull[1] - 0.3, Sh.house[0], Sh.houseH - 0.4, [80, 230, 110]]]) {
    const [qx, qy] = proj(x, y, z); glow(qx * s2, qy * s2, 1.1 * sc * s2, col, 0.6); } }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_3300_bayHigh(R) { if (BAY) drawBayHigh(R); }   // Z3 (zatoka): the gantry crane over its yard
function layer_5300_bayLights(R) { if (BAY) bayLights(R, R.s2); }   // Z3 (zatoka): the lighthouse's beam, the crane's and the ship's lamps
