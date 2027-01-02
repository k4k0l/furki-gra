// @furki rank=1277 core
// @furki switch=RAKPRZEW url=rakprzew default=on z=Z125 d=D2110 v=v276 — RAKPRZEW=0: bot z wyrzutnią nie posyła rakiety zza rogu (tam, gdzie wyjdziesz zza budynku, ani w ścianę przy Tobie, gdy blok Cię zasłania) — jak v284; włączone v285b (D2932)
// furki bots — Z125 (v276c, D2110, OWN; MANIFEST-AI §5.1 „przewidywanie wynurzenia”, as Quake 3's bots fire at the first spot of your way
// they can see again): a bot of level 3 up with rockets that lost a foe on foot a moment ago (Chase; a plan ≤ BOTRAK.win steps after) walks
// his last velocity on from where he went out of sight — through the stretch a building hides — to the first point it can see again: where
// he will come out — „see” as its screen shows (the blocks drawn as bot_sight.js draws them: a roof spreads out from the view's middle).
// Over his first BOTRAK.after steps in sight and the headings its keys can give (its own ± taps of 4°) it picks the rocket
// that bursts nearest him then: over his point (it bursts on him, ≤ BOTRAK.hit b off its way) or into a wall within BOTRAK.wall b of his
// point (a blast kills within 0.84 b and knocks down within 2.24 b, round a corner as well). The plan: once per loss (≤ BOTRAK.look steps of
// his way, every 2nd, and ≤ 9 × 5 rays — a few thousand of the map's bucket lookups once). Then it stands, switches to the launcher, turns
// to that heading and fires in the step the plan says, as botAimFire would (a clear line, never on a crate's spot, never nearer than 2.4 b).
// A foe who stood still behind the corner has no way to walk on — the wait at the corner (botPrzewWait) is for him. The brain's side: plain
// JSON in its state (S.rak: the plan, S.rakN: rockets sent so); no world here. OFF by default (v276c): proven in z125_rak_test's model only —
// the bot's screen is ~5.9 × 4.4 b, so in the game the point he comes out at must lie 2.4–3.7 b off and inside it; not yet seen to fire in a world.
// v278d (D2282, z125_botwid_test): measured in matches on the zatoka — on the old screen its plans came from the frame's edge (he steps out,
// the camera's lead moves the frame, his way is „in view” again), not from a building; on the wide one (BOTWID) a building hides a foe in
// its screen ~2 % of the steps he is in it and no plan came of it — so still OFF.
// v285b (D2932, v285b_rakprzew_test): why no plans — of 49 losses with a launcher (level 5, wide screen, 3 matches) 20 he stood still behind
// the block, 17 he walked on out of its view and never into it again, 12 into a wall or a street's end: never a point he comes out at. So when
// there is none, botRakSplash: the rocket to where he is then — on his point or into the wall by it — only where a block hides him. ON by default.
const BOTRAK = { on: typeof CITYSW === 'function' ? CITYSW('rakprzew', typeof FURKI_RAKPRZEW !== 'undefined' ? FURKI_RAKPRZEW : true) : true,
  win: 60, look: 150, after: 16, lvl: 3, wall: 0.7, hit: 0.12, early: 2, late: 2, minD: 2.4, maxD: 7.4, sp: 0.02, near: 2, moved: 0.15, gap: 12, splash: 1.6, spN: 6, spT: 40 };   // splash: the wall's burst that near where he is (b),
// spN: the taps either side of his bearing it tries, spT: the steps of his walk it reasons about (v285b, D2932)
function botRakRay(M, x0, y0, h, Wr) {   // a rocket of heading h from (x0, y0): how far it flies before a building (its range when none)
  const a = h * BOT_D2R, sx = Math.sin(a), sy = Math.cos(a); for (let r = Wr.s0; r < Wr.range; r += 0.05) if (botFixedAt(M, x0 + sx * r, y0 + sy * r)) return r;
  return Wr.range; }
function botRakSteer(R, h, turnT, want) {   // the key to an exact heading of its taps: held only while the next step's turn does not overshoot
  // (botSteerTo swings ±8° round it for ever once the ramp is up — fine for a moving aim, not for one held shot)
  const e = botWrap(want - h), m = Math.min(R.turn, R.tap * (turnT + 1)); if (Math.abs(e) < R.tap / 2) return 0; return Math.abs(e) >= m - 1e-6 ? Math.sign(e) : 0; }
function botRakNote(M, e, c) {   // his walk kept over short gaps of its sight (a block's roof flickers over him; the memory's velocity starts at 0 each sighting)
  if (!BOTRAK.on || e.dead || e.foot === false) return; const V = M.rkv || (M.rkv = {}), k = String(e.id), q = V[k], g = q ? c - q[2] : 1e9;
  if (g > 0 && g <= BOTRAK.gap) { const vx = (e.x - q[0]) / g, vy = (e.y - q[1]) / g, j = Math.hypot(vx, vy) > 0.3;   // (a jump: a respawn)
    V[k] = [e.x, e.y, c, j ? 0 : 0.5 * q[3] + 0.5 * vx, j ? 0 : 0.5 * q[4] + 0.5 * vy]; } else if (g > 0) V[k] = [e.x, e.y, c, 0, 0]; }
function botRakOcc(P) {   // the blocks that can hide someone on its screen: [x0, y0, x1, y1, s1] (s1: how much its roof is drawn bigger), and the eye's foot
  const M = P.map, F = P.frame, Z = M.pers; if (!Z || !M.hz || !F) return null; const ex = (F[0] + F[2]) / 2, ey = (F[1] + F[3]) / 2, me = P.me, L = [], seen = new Set();
  const ps = (z) => (z <= Z[1] ? Z[0] / (Z[0] - z) : Z[0] / (Z[0] - Z[1]) + (z - Z[1]) * Z[0] / ((Z[0] - Z[1]) * (Z[0] - Z[1]))), pad = 3;   // (model.js persS)
  for (let j = Math.floor((F[1] - pad) / M.bk); j <= Math.floor((F[3] + pad) / M.bk); j++) for (let i = Math.floor((F[0] - pad) / M.bk); i <= Math.floor((F[2] + pad) / M.bk); i++)
    for (const k of M.buckets[j * M.bx + i] || []) { if (seen.has(k)) continue; seen.add(k); const h = M.hz[k]; if (!(h > 0)) continue; const r = M.rects[k], o = [r[0], r[1], r[2], r[3], ps(h)];
      if (!botRakUnder(o, ex, ey, me.x, me.y)) L.push(o); }   // (a block over the bot itself is drawn see-through — bot_sight.js botHidesMe)
  return { L, ex, ey, F }; }
function botRakUnder(o, ex, ey, x, y) {   // (x, y) inside the block as drawn: its foot scaled from the eye's foot by some s in 1…s1 (its walls and roof)
  let lo = 1 / o[4], hi = 1; for (const [d, a, b] of [[x - ex, o[0] - ex, o[2] - ex], [y - ey, o[1] - ey, o[3] - ey]]) {
    if (Math.abs(d) < 1e-9) { if (a > 0 || b < 0) return false; continue; } const u0 = (d > 0 ? a : b) / d, u1 = (d > 0 ? b : a) / d; lo = Math.max(lo, u0); hi = Math.min(hi, u1); }
  return lo <= hi; }
function botRakSees(P, O, x, y) {   // would its screen show a walker at (x, y): in its frame and under no block as drawn (else: a straight line clear of buildings)
  if (!O) return botClearFixed(P.map, P.me.x, P.me.y, x, y); const F = O.F; if (x < F[0] || x > F[2] || y < F[1] || y > F[3]) return false;
  for (const o of O.L) if (botRakUnder(o, O.ex, O.ey, x, y)) return false; return true; }
function botRakBehind(P, O, x, y) {   // a block hides a walker at (x, y) from it: a building on the straight line, or on its screen under a block as drawn
  // (v285b, D2932: round a corner — not one who only walked off its screen)
  if (!botClearFixed(P.map, P.me.x, P.me.y, x, y)) return true; if (!O) return false; const F = O.F; if (x < F[0] || x > F[2] || y < F[1] || y > F[3]) return false;
  for (const o of O.L) if (botRakUnder(o, O.ex, O.ey, x, y)) return true; return false; }
function botRakPlan(P, S, F) {   // → the heading, the burst's distance and the step to fire: { c, id, h, rr, cf, x0, y0, … } or { c, id, no: 1 }
  // v285b (D2928): with ULICA his walk goes along his street (bot_ulica.js) — round the corner where it ends, each way of a T — not into the wall
  const st = typeof botUlicaWalk === 'function' && BOTULICA.on, Z0 = BOTRAK; let best = null;
  for (const turn of st ? [0, 1, -1] : [0]) { const K = botRakPlan1(P, S, F, st, turn); if (!K.no && (!best || K.v < best.v)) best = K; }
  if (!best && Z0.splash > 0) { const K = botRakSplash(P, S, F, st); if (!K.no) best = K; }   // (v285b, D2932: no point he comes out at — the wall by him)
  return best || { c: F.f.c, id: F.id, no: 1 }; }
function botRakSplash(P, S, F, st) {   // v285b (D2932): he is out of its view and comes out at no point it can see (he stands behind a block,
  // walks on under a roof as drawn, into a door, to a T's exit) — a rocket to where he is then: on his point, or into the wall by it (the blast
  // reaches round a corner: kills within 0.84 b, knocks down within 2.24 b). From its memory only (his last place and walk, along his street).
  const me = P.me, f = F.f, M = P.map, R = M.rules, Wr = R.weapons.rocket, Z = BOTRAK, no = { c: f.c, id: F.id, no: 1 };
  const q = (S.mem.rkv || {})[String(F.id)], ok = q && q[2] === f.c, vx = ok ? q[3] : f.vx, vy = ok ? q[4] : f.vy, mv = Math.hypot(vx, vy) >= Z.sp;
  const at = (t) => (!mv ? [f.x, f.y] : st ? botUlicaWalk(M, f.x, f.y, vx, vy, t, 0) : [f.x + vx * t, f.y + vy * t]), age = P.c - f.c;   // (a T: its exit)
  const j0 = Math.round(botWrap(botBear(f.x - me.x, f.y - me.y) - me.h) / R.tap), O = botRakOcc(P); let best = null;
  for (let j = j0 - Z.spN; j <= j0 + Z.spN; j++) { const h = me.h + j * R.tap, rb = botRakRay(M, me.x, me.y, h, Wr); if (rb < Z.minD) continue;
    const a = h * BOT_D2R, sx = Math.sin(a), sy = Math.cos(a), bx = me.x + sx * rb, by = me.y + sy * rb, wall = rb < Wr.range, tj = Math.ceil(Math.abs(j) * R.tap / R.turn) + 1;
    for (let t = age + tj; t <= age + tj + Z.spT; t += 2) { const [x, y] = at(t), dM = Math.hypot(x - me.x, y - me.y);   // (its turn first, then the flight)
      if (dM > Z.maxD || dM < Z.minD || botFixedAt(M, x, y) || !botRakBehind(P, O, x, y)) continue;   // (only where a block hides him)
      const u = (x - me.x) * sx + (y - me.y) * sy, lat = Math.abs((x - me.x) * sy - (y - me.y) * sx); let v = null, rr = 0;
      if (u > Wr.s0 && u < rb && lat <= Z.hit) { v = lat; rr = u; } else if (wall) { const dB = Math.hypot(bx - x, by - y); if (dB <= Z.splash) { v = dB; rr = rb; } }
      if (v == null) continue; const k = Math.ceil((rr - Wr.s0) / Wr.speed); if (t - age - k < tj) continue;   // (it bursts there when he is there)
      if (!best || v < best.v - 1e-9) best = { v, h, rr, ex: x, ey: y, t, k }; } }
  if (!best) return no;
  return { c: f.c, id: F.id, h: best.h, rr: best.rr, cf: f.c + best.t - best.k, x0: me.x, y0: me.y, ex: best.ex, ey: best.ey, wall: true, v: best.v, sp: 1 }; }
function botRakPlan1(P, S, F, st, turn) {   // the plan for one way of his walk (st: along his street, turn: at a T's end)
  const me = P.me, f = F.f, M = P.map, R = M.rules, Wr = R.weapons.rocket, Z = BOTRAK, no = { c: f.c, id: F.id, no: 1 };
  const q = (S.mem.rkv || {})[String(F.id)], ok = q && q[2] === f.c, vx = ok ? q[3] : f.vx, vy = ok ? q[4] : f.vy;   // (his walk as kept over the gaps)
  if (Math.hypot(vx, vy) < Z.sp) return no; let hid = false, E = null; const O = botRakOcc(P);
  const at = (t) => (st ? botUlicaWalk(M, f.x, f.y, vx, vy, t, turn) : [f.x + vx * t, f.y + vy * t, 1]);
  for (let t = 2; t <= Z.look && !E; t += 2) { const [x, y, how] = at(t); if (botFixedAt(M, x, y) || how === 2) return no;   // (into a wall, his street's end: no way on)
    if (!botRakSees(P, O, x, y)) hid = true; else if (hid) E = t; }
  if (!E) return no; let best = null;
  for (let t = E; t <= E + Z.after; t += 2) { const [ex, ey] = at(t), dE = Math.hypot(ex - me.x, ey - me.y);   // his first steps in sight
    if (botFixedAt(M, ex, ey) || dE < Z.minD || dE > Z.maxD || !botRakSees(P, O, ex, ey)) continue;
    const j0 = Math.round(botWrap(botBear(ex - me.x, ey - me.y) - me.h) / R.tap);   // (the headings its keys can give: its own ± taps of R.tap°)
    for (let j = j0 - Z.near; j <= j0 + Z.near; j++) { const h = me.h + j * R.tap, a = h * BOT_D2R, sx = Math.sin(a), sy = Math.cos(a), rb = botRakRay(M, me.x, me.y, h, Wr);
      const u = (ex - me.x) * sx + (ey - me.y) * sy, lat = Math.abs((ex - me.x) * sy - (ey - me.y) * sx); let v = null, rr = 0;
      if (u > Wr.s0 && u < rb && lat <= Z.hit) { v = lat; rr = u; }   // (over his point: it bursts on him)
      else if (rb < Wr.range) { const d = Math.hypot(me.x + sx * rb - ex, me.y + sy * rb - ey); if (d <= Z.wall) { v = d; rr = rb; } }   // (a wall by his point)
      if (v == null || rr < Z.minD) continue; const k = Math.ceil((rr - Wr.s0) / Wr.speed);   // (its flight: fired, it moves in the same step)
      if (!best || v < best.v) best = { v, h, rr, ex, ey, t, k, wall: rr === rb }; } }
  if (!best) return no;
  return { c: f.c, id: F.id, h: best.h, rr: best.rr, cf: f.c + best.t - best.k, x0: me.x, y0: me.y, ex: best.ex, ey: best.ey, wall: best.wall, v: best.v }; }
function botRakPrzew(P, S, F, out) {   // Chase: the rocket at the point he will come out at → true while that is what it does this step
  const me = P.me, Z = BOTRAK, f = F.f, R = P.map.rules; if (!Z.on || !(S.ch.lvl >= Z.lvl) || !(me.inv.rocket > 0) || f.foot === false || f.c === P.c) return false;   // (in view
  // far off, BOTWID: not lost yet)
  let K = S.rak; const fresh = !K || K.c !== f.c || K.id !== F.id;
  if (fresh && P.c - f.c > Z.win) return false;   // (a plan only just after the loss; again if it was pushed off its spot)
  if (fresh || (!K.no && K.done == null && Math.hypot(me.x - K.x0, me.y - K.y0) > Z.moved)) K = S.rak = botRakPlan(P, S, F);
  if (K.no || K.done != null || P.c > K.cf + Z.late) return false;
  if (me.weapon !== 'rocket') botSwitch(P, S, out, 'rocket');
  out.throttle = 0; out.back = 0; out.sprint = 0; out.steer = botRakSteer(R, me.h, me.turnT, K.h);
  const a = K.h * BOT_D2R, ax = me.x + Math.sin(a) * (K.rr - 0.15), ay = me.y + Math.cos(a) * (K.rr - 0.15), dA = K.rr - 0.15, id = Number(F.id);
  S.aim = { x: ax, y: ay, fx: me.x, fy: me.y, b: K.h, tol: Math.atan(0.15 / Math.max(0.2, dA)) / BOT_D2R + S.ch.slack, d: dA, id, gun: 'rocket' };
  if (P.c < K.cf - Z.early || Math.abs(botWrap(K.h - me.h)) >= R.tap / 2 || out.steer || me.weapon !== 'rocket' || me.cool > 0 || out.next || out.prev) return true;
  if (P.map.crates.some(([x, y], i) => Math.hypot(x - me.x, y - me.y) < 0.45 && (P.crates.find((q) => q.i === i) || {}).st !== 'gone')) return true;   // (on a crate's
  // spot: an item picked up selects its gun — as botAimFire)
  if (!botClear(P, me.x + Math.sin(a) * 0.05, me.y + Math.cos(a) * 0.05, ax, ay, id)) { if (K.sp) S.rak = null; return true; }   // (a car, a passer-by, a prop in
  // the way; v285b, D2932: the wall's rocket plans again next step — another heading, another wall)
  out.fire = 1; K.done = P.c; S.rakN = (S.rakN || 0) + 1; return true; }
