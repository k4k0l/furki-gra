// @furki rank=240 core
// @furki export=DGDIR,diagCheck,dgS
// furki sandbox — Z225 / Z228 slice Z5 (diag.js): the diagonals' nodes for the traffic and mapCheck's checks. A node of a piece is a junction of the
// grid on its middle line (an end, or crossed straight on) or a joint between two pieces of one street (Z5: off the grid — no lights, no lock,
// no street of the grid at it). Each node's record per piece: its distances (where the cars of each street stop before the piece's mouth, how
// far past it they hold the junction), the ways onto it at its ends and off it (onto the grid's streets — Z5: or onto another diagonal ending
// there, a joint's next piece among them). A junction with several pieces at it (a five-arm junction, a corner of the market) keeps them all
// (N.dgs) and a merged record (N.dg) the grid's cars read: the farthest stop line and hold per street.
function dgNodes() {   // the pieces' nodes along them: the town's junctions on their middle lines and the joints, each with its distances (diag_traffic.js)
  const V4 = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] }, BK = { N: 'S', S: 'N', E: 'W', W: 'E' }, REC = new Map();
  let jn = 0; for (const D of DIAGS) if (D.prev) { const J = { x: D.A[0], y: D.A[1], i: 'j' + jn, j: 'j' + jn, joint: true, nolight: true, ex: {}, n: 0 }; jn++;
    D.j0 = J; D.prev.j1 = J; }   // (Z5: a joint — a node of its own between two pieces of one street)
  for (const D of DIAGS) { const list = CITYNET.junctions.concat([D.j0, D.j1].filter(Boolean));
    for (const N of list) { const [s, q] = dgSQ(N.x, N.y, D); if (Math.abs(q) > DIAGC.near || s < -0.1 || s > D.L + 0.1) continue;
      const end = s < 0.5 ? 'A' : s > D.L - 0.5 ? 'B' : null, arms = dgArms(N), hw = D.hw;
      const carr = (x, y) => { const [ps, pq] = dgSQ(x, y, D); return Math.abs(pq) <= hw && (end !== 'A' || ps >= 0) && (end !== 'B' || ps <= D.L); };
      const reach = (f) => { let t = 0; for (let k = 0; k <= 240; k++) if (f(k * 0.05)) t = k * 0.05; return t; };   // the farthest t (0–12 b) where f holds
      const half = (d, t, sg) => { const [dx, dy] = V4[d], rx = dy, ry = -dx, R = arms.find(([hz]) => hz === !!dx), h = R ? R[4] : 1.5, one = R && R[5];   // (the lanes of
        // a car heading d: the street's right half, a one-way street's whole width)
        return [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].some((f) => { const w = one ? (f * 2 - 1) * h : f * h;
          return carr(N.x + sg * dx * t + rx * w, N.y + sg * dy * t + ry * w); }); };
      const stop = {}, m = {}; if (!N.joint) for (const d of ['N', 'S', 'E', 'W']) { const a = reach((t) => half(d, t, -1)), b = reach((t) => half(d, t, 1));
        stop[d] = a > 0 ? a + DIAGC.margin : 0; m[d] = Math.max(0, b - 1.5); }
      const dstop = {}, dm = {}; for (const [k, g] of [[D.G, 1], [D.H, -1]]) { const on = (t, sg) => [0, 0.25, 0.5, 0.75, 1].some((f) => {
        const [x, y] = dgXY(s + sg * g * t, g * f * (hw + 0.1), D); return dgOnArm(arms, x, y); });
        dstop[k] = N.joint ? DIAGC.jstop : reach((t) => on(t, -1)) + DIAGC.margin; dm[k] = reach((t) => on(t, 1)); m[k] = Math.max(0, dm[k] - 1.5); }
      const vin = end === 'A' ? [-D.u[0], -D.u[1]] : [D.u[0], D.u[1]], vout = [-vin[0], -vin[1]], out = end === 'A' ? D.G : D.H;
      const ins = {}, outs = []; if (end && !N.joint) for (const d of ['N', 'S', 'E', 'W']) { const [dx, dy] = V4[d];
        const P = CITYNET.next(N, BK[d]); if (P && P.ex[d] && dx * vout[0] + dy * vout[1] >= DIAGC.turn) ins[d] = out;   // in: heading d from the arm behind (≤ 140° a turn)
        if (N.ex[d] && dx * vin[0] + dy * vin[1] >= DIAGC.turn) outs.push(d); }   // out: off the avenue the way it leaves (a 45° turn or a 135° one)
      const rec = { s, end, stop, m, dstop, dm, ins, outs, arms, k: D.id * 1000 + D.nodes.length }; Object.defineProperty(rec, 'seg', { value: D });
      if (!REC.has(N)) REC.set(N, []); REC.get(N).push(rec); D.nodes.push(N); } }
  for (const [N, L] of REC) { if (L.length === 1) { N.dg = L[0]; continue; }   // (the old town: one record per node, as before)
    for (const r1 of L) { if (!r1.end) continue; const D1 = r1.seg, vin = r1.end === 'A' ? [-D1.u[0], -D1.u[1]] : D1.u;   // Z5: off one piece onto another
      for (const r2 of L) { if (r2 === r1 || !r2.end) continue; const D2 = r2.seg, vo = r2.end === 'A' ? D2.u : [-D2.u[0], -D2.u[1]];
        if (vin[0] * vo[0] + vin[1] * vo[1] >= DIAGC.turn) r1.outs.push(r2.end === 'A' ? D2.G : D2.H); } }
    const mg = { k: L[0].k, stop: {}, m: {}, dstop: {}, dm: {}, ins: {}, outs: [], arms: L[0].arms, end: null, s: 0 };
    for (const r of L) { for (const f of ['stop', 'm', 'dstop', 'dm']) for (const [d, v] of Object.entries(r[f])) mg[f][d] = Math.max(mg[f][d] || 0, v); }
    for (const r of L) r.m = mg.m;   // (a car leaving onto any of them holds the box past that one's mouth)
    N.dg = mg; N.dgs = L; }
  for (const D of DIAGS) D.nodes.sort((a, b) => dgS(a, D) - dgS(b, D));
}
const dgS = (N, D) => (N.dgs ? N.dgs.find((r) => r.seg === D) : N.dg).s;
if (DGON && CITYNET) dgNodes();
const DGDIR = {};   // the diagonals' directions of the rails (diag_traffic.js; world_city.js, traffic.js hooks): each its piece and its way along it
for (const D of DIAGS) { DGDIR[D.G] = { S: D, g: 1 }; DGDIR[D.H] = { S: D, g: -1 }; }
function diagCheck(M) {   // maps.js mapCheck: both ends at junctions of the grid, at 30°–60° off the axes, a street crossing it only at one of its nodes
  // (≥ 8 b apart: room for a stop line), each end with a way in and a way out, no water under it. Z5 (a map's diags): a street of several pieces
  // turns ≤ 46° at each joint (its pieces at any angle), no junction's box by its pavements, no junction crossed straight on (Z5 measured it: a
  // diagonal across aleja Nadmorska — in the all-red windows its cars held the box into the next green, Królewska stood 895 c; with a phase of
  // its own on demand the junction held 20–40% of the time and the queues of the next junctions 12 b on spilled into it, cars stood 1400 c)
  const bad = []; if (!DGON || M !== CITY) return bad; const wet = M.shapes ? mapWet(M) : (x, y) => M.water.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
  for (const D of DIAGS) { const nm = `diag ${D.name || D.id}`, ends = D.nodes.filter((N) => dgRec(N, D).end), a = Math.abs(Math.atan2(D.u[0], D.u[1]) / D2R) % 90;
    if (ends.length !== 2) bad.push(`${nm}: ${ends.length} of its two ends at a node`);
    if (!D.chain || (!D.prev && !D.next)) { if (a < 30 || a > 60) bad.push(`${nm}: ${a.toFixed(1)}° off the axes (30–60)`); }
    else if (D.prev && Math.acos(Math.max(-1, Math.min(1, D.prev.u[0] * D.u[0] + D.prev.u[1] * D.u[1]))) / D2R > DIAGC.jturn) bad.push(`${nm}: its joint turns > ${DIAGC.jturn}°`);
    for (const N of ends) { const r = dgRec(N, D), into = N.joint || Object.keys(r.ins).length || (N.dgs || []).some((o) => o !== r && o.outs.includes(r.end === 'A' ? D.G : D.H));
      if (!into) bad.push(`${nm} ${N.x},${N.y}: no way onto it`); if (!r.outs.length) bad.push(`${nm} ${N.x},${N.y}: no way off it`); }
    for (let k = 1; k < D.nodes.length; k++) if (dgS(D.nodes[k], D) - dgS(D.nodes[k - 1], D) < 8) bad.push(`${nm}: nodes ${D.nodes[k].x},${D.nodes[k].y} too close`);
    if (D.id && D.nodes.some((N) => !dgRec(N, D).end)) bad.push(`${nm}: crosses a junction straight on (a new piece's cars held it through the next green: no)`);
    for (const R of cityRuns(M)) { const [s0, q0] = dgSQ(...(R.hz ? [R.a, R.c] : [R.c, R.a]), D), [s1, q1] = dgSQ(...(R.hz ? [R.b, R.c] : [R.c, R.b]), D);
      if (q0 * q1 > 0 || q0 === q1) continue; const t = q0 / (q0 - q1), s = s0 + (s1 - s0) * t; if (s < -0.1 || s > D.L + 0.1) continue;
      if (!D.nodes.some((N) => Math.abs(dgS(N, D) - s) < 1)) bad.push(`${nm}: ${R.hz ? 'h' : 'v'} ${R.c} crosses it at s ${s.toFixed(1)}, not at a junction`); }
    if (D.chain) for (const N of CITYNET.nodes.values()) { if (D.nodes.includes(N) || N.bend) continue; const [s, q] = dgSQ(N.x, N.y, D);   // (a curve: no box)
      if (s > -2 && s < D.L + 2 && Math.abs(q) < D.hw + DIAGC.pave + DIAGC.clear) bad.push(`${nm}: junction ${N.x},${N.y} ${Math.abs(q).toFixed(1)} b off it`); }
    for (let s = 0; s <= D.L; s += 0.5) for (const q of [-D.hw - DIAGC.pave, 0, D.hw + DIAGC.pave]) { const [x, y] = dgXY(s, q, D);
      if (wet(x, y)) { bad.push(`${nm}: water under it at ${x.toFixed(1)},${y.toFixed(1)}`); s = D.L + 1; break; } } }
  return bad;
}
function dgCopWay(st, me) {   // Z5 (police_city.js cityNav): you on a diagonal — a police car on its street drives at you along it; else it makes for
  // the junction at the street's end nearer to you along the street (the old way it took the junction nearest you: across lots, or stuck at an end)
  const D = diagSeg(me.x, me.y, 1); if (!D) return null;
  if (DIAGS.some((Q) => (Q === D || (D.chain && Q.chain === D.chain)) && dgIn1(Q, st.x, st.y, 1.5, 0))) return { on: true };
  let a = dgSQ(me.x, me.y, D)[0], b = D.L - a, P = D, Q = D; while (P.prev) { P = P.prev; a += P.L; } while (Q.next) { Q = Q.next; b += Q.L; }
  const A = P.nodes[0], B = Q.nodes[Q.nodes.length - 1];
  return { on: false, T: a <= b ? A : B, ends: [[A, a], [B, b]] }; }   // (ends: both, each with its way along the street to you — police_city.js COPDGEND)
