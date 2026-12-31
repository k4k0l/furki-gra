// @furki rank=1035 core
// @furki export=LIFECALL,lifeCall,lifeFrameEmpty,LIFECALLPOOL
// @furki phase=lifeCall | F7 piesi | miasto | Z230 (zf, D369): kadr gracza pusty od 0,3 s — pieszy tuż poza kadrem wszystkich (przed jadącym), jadącemu co 2 s auto
// furki sandbox — Z230 „miasto bez wymarłych odcinków” (GitHub #3 §1, Michał 6.12: „przejeżdżając przez dużą mapę, przez pewien czas widać
// samochody i pieszych, potem kolejne odcinki miasta sprawiają wrażenie wymarłych”; PLAN-RAMY.md §3 F, v243; zf, D369–D370; OWN). The first
// policy of the life frame (near.js, life.js): the host watches each player's drawn frame (the default zoom at his own zoom, his camera's
// lead; a split half its own height) and when nobody — no car of the traffic, no living person — has been in it for LIFECALL.wait steps,
// he calls life to it. Every `gap` steps of the empty frame: a pedestrian on a pavement 5–18 b from him (the pool 'kadr' below), out of
// EVERY player's sight (NEAR.out: the widest zoom, the lead, a margin), ahead of his travel when he moves, of 16 draws the one nearest the
// frame's edge, walking round his block the way that brings him towards the frame (zlife, D1140: for a standing player, whose frame does not
// come to him, the draw whose walk round its block gets into the frame soonest, either way round; one whose block's ring passes by is no draw). Every `carGap` steps, while he moves and the town is
// under its car cap: a car of the traffic for him (spawnTraffic with him as the ring's owner — SPAWNAHEAD's band ahead).
// The budget (D370): at most `per` called people of his alive (any mode but dead); when he has them all, the first one nobody sees that is left behind (past
// 18 b) or on its way longer than `keep` steps goes and the new one comes (a new person, not a jump: a guest lerps people by nid) — the
// town's people stay as many as before (the 8-player step's cost: life_perf_probe.js). The world's state and the players' ids only: the
// order is the players' by id (NEAR.eyes), the draws a counter stream of their own (h32 RND.LIFE: seed, cycle, the player's place by id, a
// count — nobody else's draws move), the empty counters in W.life by id. No wall clock, no view: the same on the host in MP, solo, split.
// LIFECALL.on = false (a harness's A/B: z230_life_probe.js --life 0): the step as v242, trace for trace (no switch: PLAN-RAMY §6.3 ratchet).
const LIFECALL = { on: true, wait: 6, gap: 15, carGap: 40, keep: 80, tries: 16, inside: 0.3 };   // (steps; tries: pavement draws a call; inside: b — zlife, D1140, ringEntry)
const LIFECALLPOOL = LIFE.pool({ id: 'kadr', ring: [18, 34], born: [5, 18], budget: { per: 2 }, z: 'Z230',   // (gone past 34 b as the town's people: sim.js cityPeds)
  step: 'life_call.js: lifeCall (a pedestrian for an empty frame)' });
function lifeFrame(P, q) {   // the player's drawn frame: [cx, cy, half width, half height] (as z230_life_run.js and the page: VIEWF.def at his zoom)
  const cam = P.cam || {}, v = viewH(cam.h || 1, VIEWF.def), tall = P.split ? 8.85 : 4.425;
  return [q.x + (cam.LE || 0), q.y + (cam.LN || 0), 5.9 * v / 2, tall * v / 2]; }
function lifeFrameEmpty(W, F) {   // nobody in the frame: no car of the traffic (not a wreck) and no living person
  const inF = (x, y) => Math.abs(x - F[0]) < F[2] && Math.abs(y - F[1]) < F[3];
  for (const V of W.veh) if (V.ai && V.state !== 'wreck' && inF(V.st.x, V.st.y)) return false;
  for (const p of W.peds) if (p.mode !== 'dead' && p.mode !== 'gone' && inF(p.x, p.y)) return false;
  return true; }
function lifeCall(W) {   // once a step in the town (sim.js tick, after the traffic, before the people walk)
  if (!LIFECALL.on || !W.players.length) return; const L = W.life || (W.life = { e: {}, ped: 0, car: 0 }), e2 = {};
  NEAR.eyes(W).forEach((E, k) => { const P = E.P; if (!P || P.dead || P.busted || !W.players.includes(P)) return;
    const q = posOf(W, P), F = lifeFrame(P, q), n = lifeFrameEmpty(W, F) ? (L.e[E.id] || 0) + 1 : 0; e2[E.id] = n;
    if (n < LIFECALL.wait) return; const t = n - LIFECALL.wait, A = fwdBand(P);
    if (t % LIFECALL.gap === 0 && lifePed(W, P, k, q, F, A)) L.ped++;
    if (A && t % LIFECALL.carGap === 0 && lifeCars(W) < CITYTRAF.cap) { const n0 = W.veh.length; spawnTraffic(W, q, P); if (W.veh.length > n0) L.car++; } });
  L.e = e2; }
const lifeCars = (W) => W.veh.filter((V) => V.ai && V.state !== 'wreck' && !notTraf(V) && !V.ai.exit).length;   // (as spawnStep's live)
function lifePed(W, P, k, q, F, A) {   // a pedestrian on a pavement 5–18 b from q, out of everyone's sight, ahead of A when moving; true when born
  const [lo, hi] = LIFECALLPOOL.born; let c = 0; const R = () => u01(h32(RND.LIFE, W.seed | 0, W.cycle | 0, k, c++));
  const own = W.peds.filter((p) => p.call === P.id && p.mode !== 'dead' && p.mode !== 'gone');   // (the budget, D370: his called people alive in ANY
  // mode — walking, crossing, sitting, gathering — `per` at a time (zf review: counting walkers only let 4 a player live); an earlier one
  const stale = (p) => !p.role && !p.cop && !p.dog && p.mode !== 'carried' && NEAR.out(W, p.x, p.y) && (W.cycle - (p.callT || 0) > LIFECALL.keep || Math.hypot(p.x - q.x, p.y - q.y) > hi);   // nobody sees,
  const old = own.length >= LIFECALLPOOL.budget.per ? own.find(stale) : null; if (own.length >= LIFECALLPOOL.budget.per && !old) return false;   // (the first
  // of his called people left behind or on his way too long, unseen, goes; a new one comes — whom the town's own cull may take: sim.js cityPeds)
  const lots = LOTS.filter((l) => Math.hypot(Math.max(l.x0 - q.x, 0, q.x - l.x1), Math.max(l.y0 - q.y, 0, q.y - l.y1)) < hi && pedLot(l)); if (!lots.length) return false;
  let best = null, near = null;   // of the legal draws, the one nearest the frame's edge (the soonest in it): a box distance, the first of equals
  for (let t = 0; t < LIFECALL.tries; t++) { const l = lots[Math.floor(R() * lots.length)], rg = ringOf(l), ci = Math.floor(R() * 4), a = rg[ci], b = rg[(ci + 1) % 4], f = R();
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = Math.hypot(x - q.x, y - q.y);
    if (d < lo || d > hi || (A && (x - q.x) * A.fx + (y - q.y) * A.fy < 0) || wetRaw(x, y) || !NEAR.out(W, x, y)) continue;
    const toward = (j) => Math.hypot(rg[j][0] - F[0], rg[j][1] - F[1]), dir0 = toward((ci + 1) % 4) <= toward(ci) ? 1 : -1;
    const e = Math.hypot(Math.max(0, Math.abs(x - F[0]) - F[2]), Math.max(0, Math.abs(y - F[1]) - F[3]));
    if (!near || e < near.e) near = { l, rg, ci, x, y, e, dir: dir0 };
    if (!A) { const w1 = ringEntry(rg, ci, 1, x, y, F), w2 = ringEntry(rg, ci, -1, x, y, F), w = Math.min(w1, w2);   // (zlife, D1140: a standing player's frame
      // does not come to the walker — of the draws whose walk round the block reaches it, the shortest walk in, either way round)
      if (w < Infinity && (!best || w < best.e)) best = { l, rg, ci, x, y, e: w, dir: w1 <= w2 ? 1 : -1 }; } }
  best = best || near;   // (zlife2, D1143: none of them reaches it — off the pavements, the beach by the slide, a quay: the nearest one, as before D1140)
  if (!best) return false; const { l, rg, x, y, dir } = best, ci = best.ci, COLS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
  if (old) W.peds = W.peds.filter((p) => p !== old);   // (a new one, not a jump: a guest lerps by nid)
  const next = dir > 0 ? (ci + 1) % 4 : ci;
  W.peds.push(paceBorn(W, { x, y, h: 0, spd: 0.056 + R() * 0.018, col: COLS[Math.floor(R() * COLS.length)], lot: l, dir, ci: next, tx: rg[next][0], ty: rg[next][1],
    mode: 'walk', timer: 0, cool: 0, call: P.id, callT: W.cycle }));
  return true; }
function ringEntry(rg, ci, dir, x, y, F) {   // zlife (D1140): the walk from (x, y) round the block's ring (rg, on its side ci → ci + 1) the way dir
  // until he is LIFECALL.inside b within the frame F — its length in b, Infinity when one lap never gets him in
  const m = LIFECALL.inside, x0 = F[0] - F[2] + m, x1 = F[0] + F[2] - m, y0 = F[1] - F[3] + m, y1 = F[1] + F[3] - m; if (x0 >= x1 || y0 >= y1) return Infinity;
  let px = x, py = y, j = dir > 0 ? (ci + 1) % 4 : ci, s = 0;
  for (let k = 0; k < 5; k++) { const [qx, qy] = rg[j], dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy); let t0 = 0, t1 = 1;   // (a segment clipped to the box)
    for (const [p, q] of [[-dx, px - x0], [dx, x1 - px], [-dy, py - y0], [dy, y1 - py]]) { if (p === 0) { if (q < 0) { t0 = 2; break; } continue; }
      const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
    if (t0 <= t1) return s + t0 * L; s += L; px = qx; py = qy; j = (j + (dir > 0 ? 1 : 3)) % 4; }
  return Infinity; }
