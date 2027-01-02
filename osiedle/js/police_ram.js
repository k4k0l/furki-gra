// @furki rank=1100 core
// @furki export=RAMS,copRam,ramGap,copRamDrive,RAMESC
// @furki switch=RAMESC url=ramesc default=on z=Z213 d=D1028 v=v269 — RAMESC=0: the cut-off („pit”) is 1 in 10 of a unit's tactics at every wanted level (v193–v268)
// furki — Z213 (Michał 5.12, the scene estakada-strzal: „Policyjne samochody (…) bez ustanku taranują mój pojazd i w ten sposób mogą mnie
// przepchnąć przez dobrą minutę na koniec planszy (…) Policjanci powinni mieć kilka strategii do wyboru (…) Ciągłe walenie w samochód powinno
// się zdarzać rzadko”), OWN: a chasing police car drove at you and kept its foot down — once it touched you your car moved, so you were never
// „slow” to it (police.js copControl stops beside a slow car) and it pushed on. Now each unit counts its hits on your car: a touch is a hit,
// and so is every 23 steps (1 s) of touching on; the second hit within 115 steps (5 s) changes its tactic for 230 steps (10 s) — its
// cool-down, no ramming then — drawn from the world's seed, the step and its count of draws (rnd.js h32, no other stream moves): across the road ahead of you (3 in
// 10: it drives 6 b past you along your way and stops there), alongside you (3 in 10: 1.1 b off your flank, matching your speed; it shoves
// only when you are down to 0.06 b a step, one shove of at most 12 steps), behind you at a distance (3 in 10: it keeps 4 b back) or the rare
// cut-off (1 in 10: one nudge at your rear quarter, then back). In every tactic it brakes when it is closing on you within 0.4 b (but for
// its one shove); two more hits within a tactic and it falls back, its cool-down from then. Your car standing (under 0.03 b a step) it
// comes up and stops beside you as before, and its crew gets out (police.js). RAMS.on = false: v193 byte for byte.
const RAMS = { on: true, push: 23, hits: 2, win: 115, tac: 230, near: 0.4, back: 4, ahead: 6, side: 1.1, lead: 0.3, slow: 0.06, shove: 12, shoveV: 0.08,
  kinds: [['block', 3], ['side', 3], ['back', 3], ['pit', 1]] };
function ramGap(A, B) {   // the gap between two cars' boxes (< 0: they overlap) — the separating axes of both
  const a = obb(A), b = obb(B); let g = -1e9;
  for (const ax of [a.f, a.r, b.f, b.r]) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const [x, y] of a.poly) { const s = x * ax[0] + y * ax[1]; if (s < a0) a0 = s; if (s > a1) a1 = s; }
    for (const [x, y] of b.poly) { const s = x * ax[0] + y * ax[1]; if (s < b0) b0 = s; if (s > b1) b1 = s; }
    g = Math.max(g, b0 - a1, a0 - b1); }
  return g; }
// D1028 (v269, OWN — to Michał's veto): the police escalate. At 3 stars and more (RAMESC.from) the cut-off weighs RAMESC.pit (3: block, side, back
// and pit 3 each, 1 in 4) — a long hard chase ends in the PIT sooner or later; below 3 stars it stays the rare one (1 in 10). Before, one world
// seed's draws could pass a whole chase grid without it (z213_ram_test (3), the town, seed 7: 28 changes, no „pit” — D908). A starvation count
// of the world's own picks would not do it: a chase is mostly one or two picks a world (each of the grid's 72 runs is a fresh world).
const RAMESC = { on: CITYSW('ramesc', typeof FURKI_RAMESC !== 'undefined' ? FURKI_RAMESC : true), from: 3, pit: 3 };
function ramPick(W, P) {   // a tactic by its weight (P: whom it chases — his stars, RAMESC), from the world's own count of draws
  const esc = RAMESC.on && P && (P.wanted || 0) >= RAMESC.from, wt = (k) => (esc && k[0] === 'pit' ? RAMESC.pit : k[1]);
  W.ramN = (W.ramN || 0) + 1; const tot = RAMS.kinds.reduce((s, k) => s + wt(k), 0); let u = u01(h32(W.seed | 0, W.cycle | 0, W.ramN, RND.RAM)) * tot;
  for (const k of RAMS.kinds) { if ((u -= wt(k)) < 0) return k[0]; } return 'back'; }
function ramMark(W, A, B) {   // collide.js hitVehicles: a chasing unit and a player's car collided this step
  for (const [V, U] of [[A, B], [B, A]]) if (V.cop && V.cop.mode === 'chase' && W.players.some((Q) => Q.car === U && !Q.foot)) { V.cop.ramC = W.cycle; V.cop.ramBy = U; } }
function copRam(W, V, P) {   // police.js copControl, every step of a chasing unit: its hits on your car → its tactic now (null: the plain chase)
  const cp = V.cop, A = !P.foot && P.car, R = cp.ram || (cp.ram = { n: 0, c0: -1e9, run: 0, tac: null, until: 0, t: 0, shoved: false });
  if (R.tac && W.cycle >= R.until) R.tac = null;   // (its time is up: the plain chase, its hits counted from none)
  const touch = !!A && cp.ramC === W.cycle - 1 && cp.ramBy === A;   // (the last step's collisions)
  if (!touch) R.run = 0; else { if (R.run % RAMS.push === 0) { if (W.cycle - R.c0 > RAMS.win) { R.n = 0; R.c0 = W.cycle; } R.n++; } R.run++; }
  if (R.tac === 'side' || R.tac === 'pit') { if (touch) R.t++; if ((R.tac === 'pit' && R.t && !touch) || R.t > RAMS.shove) { R.tac = 'back'; R.shoved = true; } }   // (its one shove)
  if (R.n >= RAMS.hits) { R.tac = R.tac ? 'back' : ramPick(W, P); R.until = W.cycle + RAMS.tac; R.n = 0; R.t = 0; R.shoved = R.tac === 'back'; }   // (two more hits in a
  // tactic: it falls back, the cool-down from now)
  return R.tac; }
function copRamDrive(W, V, P, tac) {   // the unit's driving in its tactic (as copControl's: the street net to a point, its steering)
  const cp = V.cop, R = cp.ram, st = V.st, A = P.car, me = A.st, a = (me.phi ?? me.heading) * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]];   // (your way: where
  // your car goes — rolling back after a hit, that way)
  const d = Math.hypot(me.x - st.x, me.y - st.y) || 1e-6, mv = Math.max(0, me.v), side = Math.sign((st.x - me.x) * r[0] + (st.y - me.y) * r[1]) || 1;
  const ahead = (st.x - me.x) * f[0] + (st.y - me.y) * f[1]; let gx = me.x, gy = me.y, want = POLICE.vmax, shove = false;
  if (tac === 'block' && ahead < 1) { const k = Math.max(ahead, 0) + 2; gx = me.x + f[0] * k + r[0] * side * RAMS.side; gy = me.y + f[1] * k + r[1] * side * RAMS.side; }   // (past
  // your flank first, not through you)
  else if (tac === 'block') { gx = me.x + f[0] * RAMS.ahead; gy = me.y + f[1] * RAMS.ahead; if (Math.hypot(gx - st.x, gy - st.y) < 1.2 || ahead > RAMS.ahead - 1) want = 0; }
  else if (tac === 'side' && !R.shoved && mv < RAMS.slow && d < 2) { shove = true; want = RAMS.shoveV; }   // (you are nearly still: one shove)
  else if (tac === 'side') { gx = me.x + f[0] * RAMS.lead + r[0] * side * RAMS.side; gy = me.y + f[1] * RAMS.lead + r[1] * side * RAMS.side; want = mv + (ahead < 0 ? 0.03 : 0); }
  else if (tac === 'pit' && !R.shoved) { gx = me.x - f[0] * A.t.L * 0.4 + r[0] * side * 0.35; gy = me.y - f[1] * A.t.L * 0.4 + r[1] * side * 0.35; want = mv + 0.04; shove = true; }
  else if (d < RAMS.back) want = 0;   // behind you at a distance
  if (d > RAMS.ahead + 2) { gx = me.x; gy = me.y; want = POLICE.vmax; shove = false; }   // (fallen far behind or gone wide: after you first — never out of your sight)
  const [tx, ty] = navPoint(V, { ...me, x: clamp(gx, 1, WW - 1), y: clamp(gy, 1, WH - 1) }, W), e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading);
  const [vx, vy] = velOf(st), [ax, ay] = velOf(me), close = ((vx - ax) * (me.x - st.x) + (vy - ay) * (me.y - st.y)) / d;
  const sharp = Math.abs(e) > 70, tight = !shove && close > 0.005 && ramGap(V, A) < RAMS.near;
  const brake = tight || st.v > want + 0.02 || (sharp && st.v > 0.12), throttle = !brake && st.v < want && !(sharp && st.v > 0.08);
  if (throttle && st.v < 0.01) { if (++cp.stuckT > 30) { cp.revT = 25; cp.stuckT = 0; } } else cp.stuckT = 0;
  return { throttle: throttle ? 1 : 0, brake: brake ? 1 : 0, back: 0, steer: clamp(e / 25, -1, 1) }; }
