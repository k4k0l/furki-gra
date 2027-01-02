// @furki rank=720 core
// @furki export=SWEEP,messItems,inRoad,sweepCalls
// furki sandbox — K28 (OWN): the street sweeper. Mess in the road (rubbish from a knocked bin, melons and their splats, blood smears,
// scattered bits, fresh-paint tracks) gathering in one place opens a call (F7); the sweeper comes out of the depot (the workshop gate),
// drives through the mess — it stops past it, not before — and its two spinning brushes leave a clean strip wherever it drives on duty.
// A ball in its way is spun and flicked aside. Bodies stay for the ambulance; concrete (K35) does not exist yet.
const SWEEP = { every: 200, need: 5, cluster: 2.5, reach: 0.35, ahead: 0.45, kick: 0.1, spin: 25 };
Object.assign(VT, { SWEEP: { name: 'zamiatarka', p: 'C', L: 1.1, W: 0.56, col: 'sweep', m: 2.2, sweep: true, drive: 'rwd' } });
SVC.work.sweep = 30;
const inRoad = (x, y) => !LOTS.some((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1) && !inWater(x, y) && x > 0 && y > 0 && x < WW && y < WH;
function messItems(W) {   // everything the brushes take: [x, y, remove]
  const out = [];
  for (const q of W.props || []) if (!q.gone && !q.lifted && (q.kind === 'trash' || q.kind === 'melon' || q.gruz)) out.push([q.x, q.y, () => { q.gone = true; }]);   // (Z286: a crash's mess)
  for (const s of W.splats || []) out.push([s.x, s.y, () => { s.swept = true; }]);
  for (const s of W.smears || []) out.push([(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, () => { s.swept = true; }]);
  for (const b of W.bodies || []) if (b.kind === 'bit' && !b.pup) out.push([b.x, b.y, () => { b.swept = true; }]);   // v250: a puppet's part (ragsim.js ragEntry) is a body's — the ambulance's
  for (const m of W.marks || []) out.push([m.x, m.y, () => { m.swept = true; }]);
  return out;
}
function sweepCalls(W) {   // a cluster of mess in the road calls the sweeper
  if (W.cycle % SWEEP.every) return; const Wk = W.works, inWorks = (x, y) => Wk && Wk.wetT > 0 && x > Wk.x0 - 1.5 && x < Wk.x1 + 1.5 && y > Wk.y0 - 0.5 && y < Wk.y1 + 0.5;
  const items = messItems(W).filter((m) => inRoad(m[0], m[1]) && !inWorks(m[0], m[1]));   /* inside a marked works area the mess stays (and the lanes are shut) */
  for (const m of items) { const near = items.filter((o) => Math.hypot(o[0] - m[0], o[1] - m[1]) < SWEEP.cluster); if (near.length < SWEEP.need) continue;
    const cx = near.reduce((s, o) => s + o[0], 0) / near.length, cy = near.reduce((s, o) => s + o[1], 0) / near.length; addCall(W, 'sweep', cx, cy); }
}
function stepSweep(W) {
  sweepCalls(W); let swept = false;
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (!V.t.sweep || (V.svc ? V.svc.phase === 'back' : !W.players.some((Q) => Q.car === V)) || V.st.v < 0.005) continue;   // on duty and moving: the brushes turn
    // (Z370, zp1 D1126: a player's sweeper too — before, its brushes turned only under the town's driver)
    const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hw = V.t.W / 2 + SWEEP.reach;
    const inBrush = (x, y) => { const rx = x - V.st.x, ry = y - V.st.y, al = rx * f[0] + ry * f[1], lt = rx * r[0] + ry * r[1]; return al > V.t.L / 2 - 0.25 && al < V.t.L / 2 + SWEEP.ahead && Math.abs(lt) < hw ? lt : null; };
    const R2 = (V.t.L / 2 + SWEEP.ahead) ** 2 + hw * hw, near = (x, y) => (x - V.st.x) ** 2 + (y - V.st.y) ** 2 < R2;   // (nothing farther reaches the brushes)
    const got = (x, y) => { if (!near(x, y) || inBrush(x, y) == null) return false; W.swept = (W.swept || 0) + 1; swept = true; return true; };   // v247 (D460): messItems' lists
    // in its order, without its array of closures a step (the same marks; a sweeper on duty built ~150 a step)
    for (let j$1 = 0, A$1 = W.props || []; j$1 < A$1.length; j$1++) { const q = A$1[j$1];
      if (!q.gone && !q.lifted && (q.kind === 'trash' || q.kind === 'melon' || q.gruz) && got(q.x, q.y)) q.gone = true; }   // (Z286: q.gruz)
    for (let j$1 = 0, A$1 = W.splats || []; j$1 < A$1.length; j$1++) { const s = A$1[j$1]; if (got(s.x, s.y)) s.swept = true; }
    for (let j$1 = 0, A$1 = W.smears || []; j$1 < A$1.length; j$1++) { const s = A$1[j$1]; if (got((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2)) s.swept = true; }
    for (let j$1 = 0, A$1 = W.bodies || []; j$1 < A$1.length; j$1++) { const b = A$1[j$1];
      if (b.kind === 'bit' && !b.pup && got(b.x, b.y)) b.swept = true; }   // (v250: not a puppet's part — messItems)
    for (let j$1 = 0, A$1 = W.marks || []; j$1 < A$1.length; j$1++) { const m = A$1[j$1]; if (got(m.x, m.y)) m.swept = true; }
    for (let j$1 = 0, A$1 = W.props || []; j$1 < A$1.length; j$1++) { const q = A$1[j$1];
      if (q.gone || q.kind !== 'ball') continue; const lt = inBrush(q.x, q.y); if (lt == null) continue; const s = lt >= 0 ? 1 : -1;   // the ball: spun and flicked aside
      hitProp(W, q, r[0] * s * SWEEP.kick + f[0] * 0.02, r[1] * s * SWEEP.kick + f[1] * 0.02); q.w = s * SWEEP.spin; }
    if (W.cycle % 20 === 0) buskSfx(W, 'hiss', V.st.x, V.st.y); }
  if (swept) { W.splats = W.splats.filter((s) => !s.swept); W.smears = W.smears.filter((s) => !s.swept); W.bodies = W.bodies.filter((b) => !b.swept); W.marks = (W.marks || []).filter((m) => !m.swept); }
}
