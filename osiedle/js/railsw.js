// @furki rank=402 core
// @furki export=RAILSW?[],railswState,railswAhead,railswNext
// @furki switch=RAILSW url=railsw default=on z=Z347 d=D490 v=v248 — RAILSW=0: no points at the village branch's two junctions with the loop (the
// @furki switch=RAILSW — tracks just touch, as v247), no line of which train goes where on the loop's platforms
// furki — Z347 (Michał 21.12: „Linia kolejowa została przedłużona do wsi, gdzie jest tunel, ale... to dodatkowe tory, istnieją rozjazdy ale bez
// zwrotnicy i ta ścieżka dla pociągu jest ślepa - jechałem i pociąg podążył starą ścieżką.”; D490, OWN): the points (zwrotnice) where the
// village branch (railx.js) leaves the loop's deck and where it joins it again. Which trains take the branch was always fixed — the village
// trains (green since D490), never the loop's (red) — and the points now show it: before a train comes they move for it (straight for the
// loop's, over to the branch for the village's), locked while it is on them, a lamp by them showing the way set. The state is a pure function of
// the step (the two timetables): a guest draws the same points from the frame's step alone. Nothing here draws a number. Drawn by view_railsw.js.
const RAILSWC = { on: CITYSW('railsw', typeof FURKI_RAILSW !== 'undefined' ? FURKI_RAILSW : true), mv: 25, after: 10, lead: 90, m: 0.6, toe: 1.1, look: 16 };
// mv: the steps the blades take to move over; after: the fewest steps after a train has cleared the points before they move; lead: they start to
// move this many steps before the next train is on them (you see them go over shortly before it comes); m: how far past a car's
// end it still holds them; toe: the toe's distance from the branch's first point along the loop; look: how far ahead a rider is told of the points
function railswBuild() {   // the two junctions: kind out (the branch leaves the loop: facing points) and in (it joins again: trailing); for each, the
  // steps of each train's own period it is on the points (its middle within half its length + m of them) — loop trains straight (0), village (1)
  if (!RAILSWC.on || !RAILW || !RAILW.ring || !RAIL) return [];
  const R = RAILW, out = [], half = (RAILC.cars * RAILC.carL + (RAILC.cars - 1) * RAILC.gap) / 2 + RAILSWC.m;
  const sOn = (x, y) => { for (const G of RAIL.segs) { const k = (x - G.x) * G.ux + (y - G.y) * G.uy; if (k > -0.01 && k < G.L + 0.01 && Math.abs((x - G.x) * G.uy - (y - G.y) * G.ux) < 0.02)
    return { s: G.s + k, u: [G.ux, G.uy] }; } return null; };
  for (let i = 0; i < R.segs.length; i++) { const A = R.segs[i], B = R.segs[(i + 1) % R.segs.length]; if (A.ring === B.ring) continue;
    const kind = A.ring ? 'out' : 'in', x = B.x, y = B.y, L = sOn(x, y); if (!L) continue;
    const bu = A.ring ? [B.ux, B.uy] : [-A.ux, -A.uy], sg = kind === 'out' ? -1 : 1, T = [x + L.u[0] * sg * RAILSWC.toe, y + L.u[1] * sg * RAILSWC.toe];
    const occ = (n, pos) => { const w = []; let a = -1; for (let t = 0; t <= n; t++) { const o = t < n && pos(t); if (o && a < 0) a = t; if (!o && a >= 0) { w.push([a, t - 1]); a = -1; } }
      if (w.length > 1 && w[0][0] === 0 && w[w.length - 1][1] === n - 1) { const q = w.pop(); w[0] = [q[0] - n, w[0][1]]; } return w; };
    const dl = (s, s0, P) => Math.abs((((s - s0) % P) + P * 1.5) % P - P / 2), sw = B.s;
    const loopW = occ(Math.ceil(RAIL.T), (t) => dl(railPhase(t, 0).s, L.s, RAIL.L) < half);   // train 0's steps on them in its period (the others: shifted)
    const vilW = occ(Math.ceil(R.T), (t) => dl(railwPhase(t - railwOff(0), 0).s, sw, R.L) < half);
    const m = !!(A.ring ? B.m : A.m), to = m ? 'metra' : 'Wsi Kościelnej';   // (Z348: the metro's branch too)
    out.push({ i: out.length, kind, x, y, sl: L.s, sw, lu: L.u, bu, T, loopW, vilW, m, name: kind === 'out' ? `zwrotnica do ${to}` : `zwrotnica z ${to}` }); }
  return out; }
const RAILSW = MAPCAP.railx ? railswBuild() : [];
function railswState(S, t) {   // points S at step t: b — the blades (0 straight, 1 over to the branch), set — the way they are set (0, 1), lock — a train on them,
  // next — the next train's kind and steps until it is on them
  const RW = RAILW, Pl = RAIL.T, Pv = RW.T; let lock = -1, nx = { k: 0, dt: Infinity }, pv = { k: 0, dt: Infinity };
  const look = (W, P, tt, k) => { for (const [a0, b0] of W) for (const sh of [-P, 0, P]) { const a = a0 + sh, b = b0 + sh;
    if (tt >= a && tt <= b) lock = k; if (a > tt && a - tt < nx.dt) nx = { k, dt: a - tt }; if (b < tt && tt - b < pv.dt) pv = { k, dt: tt - b }; } };
  for (let j = 0; j < RAILC.trains; j++) look(S.loopW, Pl, ((t + j * Pl / RAILC.trains) % Pl + Pl) % Pl, 0);
  for (let j = 0; j < RAILXC.trains; j++) look(S.vilW, Pv, ((t + railwOff(j)) % Pv + Pv) % Pv, 1);
  if (lock >= 0) return { b: lock, set: lock, lock: true, next: nx };
  const C = RAILSWC, m = pv.dt < C.after ? 0 : clamp((C.lead - nx.dt) / C.mv, 0, 1), b = pv.k + (nx.k - pv.k) * m;
  return { b, set: m >= 1 ? nx.k : pv.k, lock: false, moving: m > 0 && m < 1 && nx.k !== pv.k, next: nx }; }
function railswAhead(f, t) {   // rail.js railTip: riding at step t, the points within RAILSWC.look ahead of your train (null: none); branch — yours takes it
  if (!RAILSW.length || !f || !f.ride || f.ride.m) return null; const w = !!f.ride.w, s = w ? railwPhase(t, f.ride.j).s : railPhase(t, f.ride.j).s;
  for (const S of RAILSW) { if (!w && S.kind === 'in') continue; const P = w ? RAILW.L : RAIL.L, d = (((w ? S.sw : S.sl) - s) % P + P) % P;
    if (d > 0.5 && d < RAILSWC.look) return { S, d, branch: w }; }
  return null; }
function railswNext(k, t) {   // loop station k's next village train at step t: steps until its doors open, where it goes from there (null: none)
  if (!RAILSW.length || typeof railwWait !== 'function') return null; const S = RAILW.st.find((Q) => Q.ring === k); if (!S) return null;
  return { dt: railwWait(t, S.k), to: RAILW.st[(S.k + 1) % RAILW.st.length].name }; }
