// @furki rank=1377 core
// @furki export=UC,ucKrok,ucRunTo,ucStats
// @furki switch=UC url=ucieczka default=on z=Z492 d=D2460,D2461 v=v281 — UC=0: w panice i ucieczce biegną po prostej od zagrożenia (albo prosto do
// @furki switch=UC — bramy, rogu chodnika), każdy osobno, rozbiegając się promieniście (jak v280)
// furki — Z492 (Michał 31.12 01:49: „Ludziki, uciekając, nie mogą podążać linią prostą — zwłaszcza gdy wystraszymy tłum, to powinni meandrować i
// być może w takiej sytuacji działać jak klucz ptaków i preferować trzymanie się najbliższego z którejś strony osobnika.”; v281d, D2460–D2461, OWN).
// One rule for every flight on foot on a town board — the panic run (peds_react.js stepPanic: a blast, the fear wave, the shooter's memory, the
// weapon's fear of strach_broni.js), the runs of oslona.js to a gateway, behind a car and along the pavement, and the walk-off 'flee' (sim.js):
//   MEANDER (D2460) — the run's direction turns left and right of the way the flight takes, by an angle of two sines (UC.A rad, a period of UC.T
//     steps, a second one 2.7× as fast: never the same zigzag twice), each person his own amplitude, period and phase (peds_react.js hash3 of
//     his place when the flight began — no random stream); a run to a point (a gateway, a corner of the pavement) keeps its pace towards it
//     and sways sideways instead (up to UC.side b; a gateway's run UC.cel of it), less and less within UC.near b of it (he arrives where he
//     ran, when he did: the corner's crossing decided as before); on a carriageway he runs straight over it, and a step that would take him onto one the
//     straight step did not is taken straight (a street's run or a diagonal — the pavement flight of D2101 stays on the pavement).
//     A flight begins with a straight dash (UC.start steps: the startle — a bomb thrown at a man runs him down as before), the zigzag growing
//     over the next UC.ramp steps.
//     UC.bez: who still runs straight — the police job's thief (zawody.js zawGrab: he runs from the police car; zigzagging he slid off every wall
//     and kerb he used to stick at, and the job's driver of mech_zawody_test caught him in 2 of 24 seeds, not 8 — the chase's own tuning first).
//   THE FLOCK (D2461, „klucz ptaków”) — every UC.every steps a runner looks for the nearest other runner within UC.r b, first on his own side
//     (left or right, his own by the hash), else on the other (and keeps that side from then on); he holds his place by him like a bird in a
//     skein: UC.gap b to that side of him and UC.back b behind, his own way blended with the place's (UC.wSlot) and the neighbour's direction
//     (UC.wAlign), a little faster or slower to keep it, and his meander's phase drawn to the neighbour's (UC.sync) — a scared crowd weaves
//     together, in pairs and chains, instead of spreading out like a starburst. Never towards the threat: the way stays within ~60° of the
//     flight's own (UC.keep); a run to a gateway or a car keeps only the phase (it runs to its own spot).
// Cost: the runners of this step in a grid of UC.cell b once a step (built by the first runner's call — none running: nothing); a neighbour
// looked for among the 3 × 3 cells round him every UC.every steps; no loop over pairs of everyone. Bookkeeping on the runner (p.uc).
const UC = { on: !!MAPCAP.city && CITYSW('ucieczka', typeof FURKI_UC !== 'undefined' ? FURKI_UC : true), A: [0.46, 0.74], T: [26, 44], cel: 0.45, near: 1.1,
  r: 1.7, every: 4, side: 0.22, latV: 0.03, gap: 0.34, back: 0.16, wSlot: 0.6, wAlign: 0.35, sync: 0.14, keep: 0.5, vk: 0.15, cell: 2, gone: 3, start: 10, ramp: 8,
  bez: ['zawSpr'] };   // (who runs straight still: the police job's thief, zawody.js — see below)
const UCN = { kroki: 0, stado: 0, strona: 0, prosto: 0 };
const UCG = { c: -1, W: null, m: new Map() };
const ucRunner = (p) => (p.mode === 'panic' || p.mode === 'flee') && !p.dog && !p.cop;
function ucGrid(W) {   // the runners of this step by cell (built once a step)
  if (UCG.c === W.cycle && UCG.W === W) return UCG.m; UCG.c = W.cycle; UCG.W = W; UCG.m = new Map(); const m = UCG.m, s = UC.cell;
  for (const q of W.peds) { if (!ucRunner(q)) continue; const k = Math.floor(q.x / s) * 4096 + Math.floor(q.y / s); const L = m.get(k); if (L) L.push(q); else m.set(k, [q]); }
  return m; }
function ucOf(W, p) {   // his flight's own numbers — new when a flight begins (none used in the last UC.gone steps)
  let u = p.uc; if (u && W.cycle - u.c <= UC.gone) { u.c = W.cycle; return u; }
  const h = (k) => hash3(p.x, p.y, W.cycle + k), T = UC.T[0] + h(31) * (UC.T[1] - UC.T[0]);
  u = p.uc = { c: W.cycle, c0: W.cycle, A: UC.A[0] + h(32) * (UC.A[1] - UC.A[0]), w: 2 * Math.PI / T, ph: h(33) * 2 * Math.PI, s: h(34) < 0.5 ? -1 : 1, q: null, qc: -1e9,
    x0: p.x, y0: p.y, len: 0 }; return u; }
const ucRamp = (t) => Math.min(1, Math.max(0, (t - UC.start) / UC.ramp));   // (the startle: a straight dash first — UC.start steps — then the zigzag grows in UC.ramp)
const ucAng = (u, c) => { const t = c - u.c0; return ucRamp(t) * u.A * (0.78 * Math.sin(u.w * t + u.ph) + 0.22 * Math.sin(2.7 * u.w * t + 2 * u.ph)); };
const ucPhase = (u, c) => u.w * (c - u.c0) + u.ph;
function ucNeighbour(W, p, u, fx, fy) {   // the nearest runner within UC.r — his own side first (lat · s > 0), else the other
  const m = ucGrid(W), s = UC.cell, ci = Math.floor(p.x / s), cj = Math.floor(p.y / s), rx = fy, ry = -fx; let best = null, bs = Infinity;
  for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const L = m.get(i * 4096 + j); if (!L) continue;
    for (const q of L) { if (q === p) continue; const dx = q.x - p.x, dy = q.y - p.y; if (Math.abs(dx) > UC.r || Math.abs(dy) > UC.r) continue;
      const d = Math.hypot(dx, dy); if (d > UC.r || d < 1e-3) continue; const along = dx * fx + dy * fy; if (along < -0.8) continue;   // (far behind him: not his)
      const sc = d + ((dx * rx + dy * ry) * u.s > 0 ? 0 : 0.6) + (along < 0 ? 0.25 : 0); if (sc < bs) { bs = sc; best = q; } } }
  if (best && ((best.x - p.x) * rx + (best.y - p.y) * ry) * u.s <= 0) { u.s = -u.s; UCN.strona++; }   // (only the other side has one: he keeps to it from now on)
  return best; }
function ucMate(W, p, u, fx, fy) {   // his neighbour in the flock now (looked for every UC.every steps), his zigzag's phase drawn to the neighbour's → q or null
  const c = W.cycle; if (c - u.qc >= UC.every || (u.q && !(ucRunner(u.q) && W.peds.includes(u.q)))) { u.q = ucNeighbour(W, p, u, fx, fy); u.qc = c; }
  const q = u.q && ucRunner(u.q) && Math.abs(u.q.x - p.x) < UC.r * 1.4 && Math.abs(u.q.y - p.y) < UC.r * 1.4 ? u.q : null; if (!q) return null; UCN.stado++;
  const qu = q.uc; if (qu) { const e = ucPhase(qu, c) - ucPhase(u, c); u.ph += UC.sync * Math.sin(e); u.w += 0.1 * (qu.w - u.w); } return q; }
const ucDir = (q, fx, fy) => { const qv = Math.hypot(q.vx || 0, q.vy || 0); return qv > 0.01 ? [q.vx / qv, q.vy / qv] : [fx, fy]; };   // (the neighbour's way)
const ucSlot = (u, q, dx, dy) => [q.x - u.s * dy * UC.gap - dx * UC.back, q.y + u.s * dx * UC.gap - dy * UC.back];   // (his place by the neighbour: to his side, behind)
function ucKrok(W, p, fx, fy, v) {   // → [dx, dy]: this step of a flight away from a threat (peds_react.js 'prosto', sim.js 'flee') whose own way is (fx, fy) at speed v
  const u = ucOf(W, p), c = W.cycle; UCN.kroki++; let gx = fx, gy = fy, vv = v; u.road = ucJezdnia(p.x, p.y);
  if (u.road || UC.bez.some((k) => p[k])) return [fx * v, fy * v];   // (on a carriageway: straight over it, no zigzag among the cars; UC.bez: straight)
  const q = ucMate(W, p, u, fx, fy);
  if (q) { const [dx, dy] = ucDir(q, fx, fy), [sx, sy] = ucSlot(u, q, dx, dy), tx = sx - p.x, ty = sy - p.y, td = Math.hypot(tx, ty) || 1, rk = ucRamp(c - u.c0);   // v283
    // (D3090): the flock's pull grows as the zigzag does — the startle's straight dash first (UC.start), a mate beside him or not (z245: shot from 1 b, missed)
    const w = UC.wSlot * Math.min(1, td / 0.3); gx = fx + (tx / td * w + dx * UC.wAlign) * rk; gy = fy + (ty / td * w + dy * UC.wAlign) * rk;
    vv = v * (1 + rk * Math.max(-UC.vk, Math.min(UC.vk, (tx * fx + ty * fy) * 0.5))); }   // (a little faster to his place ahead, slower when past it)
  let gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl;
  if (gx * fx + gy * fy < UC.keep) { gx += fx; gy += fy; gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl; }   // (never towards the threat: back within ~60° of his way)
  const a = ucAng(u, c), ca = Math.cos(a), sa = Math.sin(a);
  return [(gx * ca - gy * sa) * vv, (gx * sa + gy * ca) * vv]; }
function ucSpine(W, p, x, y, spd, k, l) {   // a run to a point (oslona.js: a corner of the pavement, a gateway, behind a car) → the distance it was (runTo's answer).
  // His spine runs there as v280's runner did (runTo: the same steps, the same arrival — the corner's crossing and the cover decided when they were); he is
  // beside it by a sway (UC.side b at full; a gateway's run UC.cel of it; a pavement's run only in the flock — someone running within UC.r b — and only to
  // its inner side, l's middle: never nearer the kerb) and by his place in the flock (along the pavement), both fading to nothing within UC.near b of the point
  const u = ucOf(W, p), c = W.cycle; UCN.kroki++; const d = Math.hypot(x - p.x, y - p.y);
  if (!u.sp || Math.abs(p.x - u.sp[0] - u.n[0] * u.off) + Math.abs(p.y - u.sp[1] - u.n[1] * u.off) > 0.03) { u.sp = [p.x, p.y]; u.off = 0; u.n = [0, 0]; }   // (his first
  // step of it, or a wall pushed him: the spine is where he is)
  const dx = x - u.sp[0], dy = y - u.sp[1], ds = Math.hypot(dx, dy), fx = ds > 1e-6 ? dx / ds : 0, fy = ds > 1e-6 ? dy / ds : 0, st = Math.min(ds, spd);
  const nsx = u.sp[0] + fx * st, nsy = u.sp[1] + fy * st, rest = ds - st, fade = Math.min(1, Math.max(0, (rest - 0.15) / UC.near));
  const inn = l ? (fy * ((l.x0 + l.x1) / 2 - nsx) - fx * ((l.y0 + l.y1) / 2 - nsy) >= 0 ? 1 : -1) : 0, t = c - u.c0, ps = u.w * t + u.ph;
  const wave = 0.78 * Math.sin(ps) + 0.22 * Math.sin(2.7 * ps - u.ph), m = UC.side * (u.A / UC.A[1]) * (k === 'cel' ? UC.cel : 1) * ucRamp(t);
  let off = (inn ? inn * m * 0.5 * (1 - Math.cos(ps)) : m * wave) * fade;
  if (k === 'chodnik') { const q = ucMate(W, p, u, fx, fy); if (!q) off = 0;   // (alone on the pavement: D2101's run, straight to the corner — D2461: the zigzag and
    // the flock are the crowd's)
    else { const [qx, qy] = ucDir(q, fx, fy), [sx, sy] = ucSlot(u, q, qx, qy); off += Math.max(-UC.latV * 4, Math.min(UC.latV * 4, (sx - nsx) * fy - (sy - nsy) * fx)) * fade; } }
  u.road = ucJezdnia(nsx, nsy); if (u.road || !l && k === 'chodnik') off = 0;   // (over a street — its crossing — straight, the shortest way)
  let nx = nsx + fy * off, ny = nsy - fx * off; if (off && ucJezdnia(nx, ny)) { nx = nsx; ny = nsy; off = 0; UCN.prosto++; }   // (never onto the carriageway)
  const mx = nx - p.x, my = ny - p.y, ml = Math.hypot(mx, my); if (ml > 1e-6) p.h = Math.atan2(mx, my) / D2R; p.x = nx; p.y = ny; u.len += ml;
  u.sp[0] = nsx; u.sp[1] = nsy; u.off = off; u.n[0] = fy; u.n[1] = -fx; return d; }
const ucJezdnia = (x, y) => typeof CITYRUNS !== 'undefined' && !!CITYRUNS && (CITYRUNS.some((R) => { const u = R.hz ? x : y, c = R.hz ? y : x;   // on a street's carriageway
  return u >= R.a && u <= R.b && Math.abs(c - R.c) < R.w / 2; }) || (typeof diagSeg === 'function' && (() => { const D = diagSeg(x, y); return !!D && Math.abs(dgSQ(x, y, D)[1]) < D.hw; })()));
// (krawez.js krawezNa without its search of every ring: a street's run or a diagonal's carriageway — a crossing's middle too)
function ucMove(p, sx, sy, fx, fy, v) {   // the step taken (the carriageway's guard), its heading; → the step's length
  let nx = p.x + sx, ny = p.y + sy;
  if (ucJezdnia(nx, ny) && !p.uc.road && !ucJezdnia(p.x + fx * v, p.y + fy * v)) { nx = p.x + fx * v; ny = p.y + fy * v; UCN.prosto++; }   // (onto a carriageway only where
  // the straight step goes too — the pavement flight of D2101 stays on the pavement)
  const dx = nx - p.x, dy = ny - p.y, l = Math.hypot(dx, dy); if (l > 1e-6) p.h = Math.atan2(dx, dy) / D2R; p.x = nx; p.y = ny; if (p.uc) p.uc.len += l; return l; }
function ucRunTo(W, p, x, y, spd, k, l) {   // sim.js runTo for a flight: to (x, y) at spd — 'flee' (the walk-off) as a flight away, 'chodnik' and 'cel' by the spine →
  // the distance it was (runTo's answer); l — the lot whose pavement he runs along (oslona.js 'chodnik')
  if (UC.bez.some((q) => p[q])) return runTo(p, x, y, spd);   // (UC.bez: v280's run)
  if (k !== 'flee') return ucSpine(W, p, x, y, spd, k, l);
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d < 1e-6) return d; const fx = dx / d, fy = dy / d, [sx, sy] = ucKrok(W, p, fx, fy, spd);
  ucMove(p, sx, sy, fx, fy, spd); return d; }
const ucStats = () => ({ ...UCN });   // (tests: steps meandered, steps in the flock, side changes, steps kept straight by the pavement's guard)
