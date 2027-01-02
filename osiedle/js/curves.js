// @furki rank=220 core
// @furki export=CURVEC,bendOut,bendBox,bendV,BENDIN,bendJoin
// @furki switch=BENDIN url=bendin default=on z=Z225 d=D313 v=v241 — BENDIN=0: a car before a curve is let as fast as v240 let it, from this step's way at its old speed (only with SPAWNBACK)
// furki sandbox — Z225 (Michał 6.12 on the grid preview: „Uskoki są spoko, ale proszę rozważ dobrze, czy nie dałbyś rady dołożyć prawdziwych
// zakrętów i dróg nieco pod kątem?”), the map's revision, slice 3 step B (MAPA-MIASTO.md, OWN): real curves. Where a street turns a corner with
// no other street there (maps.js curves [x, y, r]; world_city.js cityBends) the corner is an arc of radius r at the street's middle line round
// the centre (cx, cy). Traffic drives each lane's own arc round that centre (traffic.js planTurn — the lanes never cross on a curve, so no
// junction lock and no lights there), the cars queue on it (the one ahead on the same curve is in the way), slow to a speed for the radius
// before it and keep it on it; nothing is born on a curve. The lot inside it keeps clear: its walkers' corner moves onto the curve's pavement,
// buildings are cut back off it, trees, hedges, drives and fences on it go. The pavement net goes round it (pavenet.js). Drawn by
// view_median.js (the asphalt arc, its kerbs and marks, the land the corner's square gave up), the minimap too. CITYMAP.curves; CURVES=0 — v204's town
const CURVEC = { pave: 0.6, vk: 0.052, brake: 0.024, walk: 0.3 };   // vk: the speed on a curve k·√R (R 5: 0.12 b/c, R 9: 0.16); walk: a walker off the kerb
const bendV = (R) => CURVEC.vk * Math.sqrt(Math.max(0.5, R));
function bendIn(B, st, d, R) {   // traffic.js targetSpeed: the speed a car at st driving d may have now, to be at its lane's speed (radius R) at the arc's start
  const [dx, dy] = DIRS[d], left = (B.x - st.x) * dx + (B.y - st.y) * dy - B.r - Math.max(0, st.v), v = bendV(R);   // (every lane's arc starts r before the corner;
  // − this step's way: the step that reaches the arc is at its speed already)
  if (BENDIN.on && SPAWNBACK.on) { const l0 = left + Math.max(0, st.v), b = CURVEC.brake; return l0 <= v ? v : Math.sqrt(b * b + v * v + 2 * b * l0) - b; }   // (BENDIN)
  return left <= 0 ? v : Math.sqrt(v * v + 2 * CURVEC.brake * left); }
// BENDIN (D313, OWN; z225_curves_test on miasto, seed 7 c 2549, with SPAWNBACK on): bendIn took off this step's way at the speed the car had,
// but the car moves at the speed it is given — a car 0.123 b before its arc at 0.116 b/c was allowed 0.126, went 0.1256 and met the arc
// 0.0009 over its speed (0.1247). On: the speed u it is given now is the one it moves at: u ≤ its arc's speed v if u reaches the arc this step
// (l0 ≤ u), else u ≤ √(v² + 2·brake·(l0 − u)) — the most is √(brake² + v² + 2·brake·l0) − brake, and v once the arc is within a step at v
const BENDIN = { on: CITYSW('bendin', typeof FURKI_BENDIN !== 'undefined' ? FURKI_BENDIN : true) };
const bendGap = (V, plan, s) => { const k = Math.min(Math.abs(plan.sweep), s / plan.R), ang = plan.a0 + Math.sign(plan.sweep) * k;   // how far bendJoin
  return Math.hypot(plan.C[0] + Math.sin(ang) * plan.R - V.st.x, plan.C[1] + Math.cos(ang) * plan.R - V.st.y); };   // would move the car (traffic.js TURNJOIN)
function bendJoin(V, plan, s) {   // traffic.js railStep: a car already past the start of its curve's arc (born or put back there) — onto it where it is
  const ai = V.ai, st = V.st, sg = Math.sign(plan.sweep), fit = LANEFIT.on && MAPCAP.city;
  // Z482 (LANEFIT, D1481): the arc's point beside the car (not the one its way along the straight reaches — 2.9 b past the start of a
  // curve of R 7.25 that is 0.61 b off: the village bus rejoined there jumped), the car's offset from it kept and faded out along the arc
  const k = fit ? Math.max(0, Math.min(Math.abs(plan.sweep), sg * wrapRad(Math.atan2(st.x - plan.C[0], st.y - plan.C[1]) - plan.a0)))
    : Math.min(Math.abs(plan.sweep), s / plan.R), ang = plan.a0 + sg * k; plan.o = null; ai.arc = plan; ai.ang = ang;
  const px = plan.C[0] + Math.sin(ang) * plan.R, py = plan.C[1] + Math.cos(ang) * plan.R, f0 = 1 - k / Math.abs(plan.sweep);
  if (fit && f0 > 0.05 && Math.hypot(st.x - px, st.y - py) > 0.01) plan.o = [(st.x - px) / f0, (st.y - py) / f0];   // (railStep: o × the share of the arc left)
  else { st.x = px; st.y = py; } st.heading = ang / D2R + (plan.sweep > 0 ? 90 : -90); st.phi = st.heading; }
const wrapRad = (a) => Math.atan2(Math.sin(a), Math.cos(a));   // (−π, π]
// the square a curve gave up (from the corner's outer kerbs to the centre): what in it lies farther than d from the centre is road or land
const bendBox = (B, m = 0) => ({ x0: Math.min(B.x - B.sx * (B.w / 2 + m), B.cx), x1: Math.max(B.x - B.sx * (B.w / 2 + m), B.cx),
  y0: Math.min(B.y - B.sy * (B.w / 2 + m), B.cy), y1: Math.max(B.y - B.sy * (B.w / 2 + m), B.cy) });
function bendOut(B, Q, d) {   // a box Q reaches into the curve's square farther than d from its centre (its corner towards the street corner)
  const S = bendBox(B), x0 = Math.max(Q.x0, S.x0), x1 = Math.min(Q.x1, S.x1), y0 = Math.max(Q.y0, S.y0), y1 = Math.min(Q.y1, S.y1);
  if (x0 >= x1 || y0 >= y1) return false; const px = B.sx > 0 ? x0 : x1, py = B.sy > 0 ? y0 : y1; return Math.hypot(px - B.cx, py - B.cy) > d; }
function bendLots(lots, M) {   // world_city.js cityLots: the lot inside a curve — its walkers' ring corner by the street corner onto the curve's pavement
  // (the ring as world.js ringOf, defined after this runs)
  for (const B of cityBends(M)) { const x = B.x + B.sx * B.w / 2, y = B.y + B.sy * B.w / 2, ci = B.sy > 0 ? (B.sx > 0 ? 3 : 2) : (B.sx > 0 ? 0 : 1);   // (NW NE SE SW)
    for (const l of lots) { const ex = B.sx > 0 ? l.x0 : l.x1, ey = B.sy > 0 ? l.y0 : l.y1; if (Math.abs(ex - x) > 0.05 || Math.abs(ey - y) > 0.05) continue;
      const rg = (l.rg || [[l.x0 + 0.3, l.y1 - 0.3], [l.x1 - 0.3, l.y1 - 0.3], [l.x1 - 0.3, l.y0 + 0.3], [l.x0 + 0.3, l.y0 + 0.3]]).map((p) => p.slice());
      const q = (B.ri - CURVEC.walk) / Math.SQRT2; rg[ci] = [B.cx - B.sx * q, B.cy - B.sy * q]; l.rg = rg; l.bend = B.k; } }
  if (M.shapes) for (let i = lots.length - 1; i >= 0; i--) { const l = lots[i]; if (l.bend && Math.min(l.x1 - l.x0, l.y1 - l.y0) < 2) lots.splice(i, 1); }   // (Z228 Z2:
  // a sliver of quay the water left inside a curve — its far corners on the curve's asphalt — is no lot)
}
function bendClear(out, M) {   // world_city.js: off every curve and its pavement — a building cut back (the side that loses less), anything else gone
  const bends = cityBends(M), keep = (B) => B.ri - CURVEC.pave;
  for (let i = out.length - 1; i >= 0; i--) { const F = out[i]; for (const B of bends) { const d = keep(B); if (!bendOut(B, F, d)) continue;
    if (F.kind !== 'building') { out.splice(i, 1); break; }
    const px = B.sx > 0 ? F.x0 : F.x1, py = B.sy > 0 ? F.y0 : F.y1, dyy = Math.abs(B.cy - py), dxx = Math.abs(B.cx - px);
    const nx = dyy < d ? B.cx - B.sx * Math.sqrt(d * d - dyy * dyy) : B.cx, ny = dxx < d ? B.cy - B.sy * Math.sqrt(d * d - dxx * dxx) : B.cy;
    const lx = Math.abs(nx - px) * (F.y1 - F.y0), ly = Math.abs(ny - py) * (F.x1 - F.x0), G = { ...F };
    if (lx <= ly) { if (B.sx > 0) G.x0 = nx; else G.x1 = nx; } else if (B.sy > 0) G.y0 = ny; else G.y1 = ny;
    if (G.x1 - G.x0 < 1 || G.y1 - G.y0 < 1) { out.splice(i, 1); break; } Object.assign(F, G); F.bendCut = B.k; } }
  if (typeof CITYDECOR !== 'undefined') for (let i = CITYDECOR.length - 1; i >= 0; i--) if (bends.some((B) => bendOut(B, CITYDECOR[i], keep(B)))) CITYDECOR.splice(i, 1);
}
const bendNear = (x, y) => (MAPCAP.city && typeof CITYNET !== 'undefined' && CITYNET ? CITYNET.bends.find((B) => { const Q = bendBox(B, 1);
  return x >= Q.x0 && x <= Q.x1 && y >= Q.y0 && y <= Q.y1; }) || null : null);   // the curve whose square holds a point
function curveCheck(M) {   // maps.js mapCheck: each curve at a corner where two streets alone meet, the next junction on both arms ≥ 4 b beyond the
  // arc's ends (a queue there backs onto the curve, not round it), no water under its arc
  const bad = [], runs = cityRuns(M), e = 0.01, wet = mapWet(M), bends = cityBends(M);
  if (bends.length !== (M.curves || []).length) bad.push(`curves: ${(M.curves || []).length - bends.length} not at a street corner`);
  for (const B of bends) { const name = `curve ${B.x},${B.y}`;
    const at = (R) => (R.hz ? Math.abs(R.c - B.y) < e && R.a <= B.x + e && R.b >= B.x - e : Math.abs(R.c - B.x) < e && R.a <= B.y + e && R.b >= B.y - e);
    const n = runs.filter(at).length; if (n !== 2) bad.push(`${name}: ${n} streets meet there, a curve needs two`);
    for (const R of runs) { if (at(R)) continue; const near = (t, c, s) => (t - c) * s > e && (t - c) * s < B.r + 4;
      if (!R.hz && R.a <= B.y + e && R.b >= B.y - e && near(R.c, B.x, B.sx)) bad.push(`${name}: v ${R.c} meets its arm within r + 4`);
      if (R.hz && R.a <= B.x + e && R.b >= B.x - e && near(R.c, B.y, B.sy)) bad.push(`${name}: h ${R.c} meets its arm within r + 4`); }
    for (let a = 0; a <= 90; a += 10) for (const rr of [B.ri, B.r, B.ro]) { const t = a * D2R, x = B.cx - B.sx * rr * Math.cos(t), y = B.cy - B.sy * rr * Math.sin(t);
      if (wet(x, y)) { bad.push(`${name}: water under its arc at ${x.toFixed(1)},${y.toFixed(1)}`); a = 91; break; } } }
  return bad;
}
