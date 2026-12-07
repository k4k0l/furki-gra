// Z117 slice 3 (OWN): weapons and the police in the big town (police.js knows the estate's grid of full-length roads; the town's streets
// are runs of different widths between junctions, with one-way pairs, water and bridges). The police car is born on a lane 9–13 b from you,
// out of everyone's sight, preferably behind you and heading your way; it drives the shortest way over the town's net of junctions to the
// junction nearest to you (planRoute, re-planned every 1.5 s and whenever another junction becomes your nearest), then straight at you when
// within 7 b; the level-5 roadblock stands across your street at the first junction past the view ahead. Weapon crates lie at the
// pavements' corners across the whole town, a few round the start.
const CITYCOP = { reroute: 45, near: 7, wp: 1.4, crates: 60, startCrates: 4, startR: 14, box: 2 };
const headOf = (d) => ({ N: 0, E: 90, S: 180, W: 270 })[d];
function dirOfHeading(h) { const a = ((h % 360) + 360) % 360; return a < 45 || a >= 315 ? 'N' : a < 135 ? 'E' : a < 225 ? 'S' : 'W'; }
function nearestJunction(x, y) { let best = null, bd = Infinity; for (const N of CITYNET.junctions) { const d = Math.hypot(N.x - x, N.y - y); if (d < bd) { bd = d; best = N; } }
  return best; }
function cityCopSpot(W, me, P) {   // a lane 9–13 b from you heading your way, out of sight, nobody parked on it: { x, y, h } or null
  const S = P && FLY.length && ((P.foot ? P.foot.lay : P.car && P.car.lay) || 0) && flyAt(me.x, me.y), up = S && flyCopSpot(W, S, me);   // v116: you are up on a
  if (up) return up;   // flyover — the police car comes from the foot of a ramp (a street round to it is longer than the police's reach)
  const a = (me.heading || 0) * D2R, f = [Math.sin(a), Math.cos(a)]; let best = null;
  for (const R of CITYRUNS) { if (R.o.slip || Math.abs(R.c - (R.hz ? me.y : me.x)) > POLICE.spawn[1]) continue; const at = R.hz ? me.x : me.y;
    for (let t = Math.max(R.a + 1, at - POLICE.spawn[1]); t <= Math.min(R.b - 1, at + POLICE.spawn[1]); t += 1) { if (FLY.length && flyAt(R.hz ? t : R.c, R.hz ? R.c : t)) continue;   // v116
      const s = Math.sign(at - t) || 1, d = R.hz ? (s > 0 ? 'E' : 'W') : (s > 0 ? 'N' : 'S'); if (R.o.cls === 'one' && R.o.dir !== d) continue;
      const [ox, oy] = cityLaneOff(d, R.hz ? t : R.c, R.hz ? R.c : t, 0), x = R.hz ? t : R.c + ox, y = R.hz ? R.c + oy : t, dd = Math.hypot(x - me.x, y - me.y);
      if (dd < POLICE.spawn[0] || dd > POLICE.spawn[1] || wetRaw(x, y) || !outOfSight(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6)) continue;
      const sc = -((x - me.x) * f[0] + (y - me.y) * f[1]) / dd + W.cR() * 0.5; if (!best || sc > best.s) best = { x, y, h: headOf(d), s: sc }; } }
  if (CITY.diags) for (const D of DIAGS) { const sm = dgSQ(me.x, me.y, D)[0];   // Z5: or on a diagonal's lane, heading your way along it (far from the grid
    // in the middle of the ring's link no police car was ever born)
    for (let s = 1; s <= D.L - 1; s += 1) { const k = s < sm ? D.G : D.H, [x, y] = dgXY(s, DGDIR[k].g * D.lanes[0], D), dd = Math.hypot(x - me.x, y - me.y);
      if (dd < POLICE.spawn[0] || dd > POLICE.spawn[1] || wetRaw(x, y) || !outOfSight(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6)) continue;
      const sc = -((x - me.x) * f[0] + (y - me.y) * f[1]) / dd + W.cR() * 0.5; if (!best || sc > best.s) best = { x, y, h: DIRS[k][2], s: sc }; } }
  return best;
}
const copRunTo = (st, J) => { const hz = Math.abs(J.x - st.x) >= Math.abs(J.y - st.y), u0 = hz ? st.x : st.y, u1 = hz ? J.x : J.y;   // a street from here to J
  return CITYRUNS.some((R) => R.hz === hz && Math.abs(R.c - (hz ? J.y : J.x)) < 0.01 && Math.min(u0, u1) >= R.a - 1.5 && Math.max(u0, u1) <= R.b + 1.5); };
function cityNav(V, me, W) {   // where a police car drives in the town: at you when close, else the next junction of its route to the one nearest you
  const st = V.st, cp = V.cop, H = W && huntOf(W, cp), G = H ? flyGoal(V, me, (H.foot ? H.foot.lay : H.car.lay) || 0) : null;   // v116: a level apart on a
  // flyover — first up the ramp nearer to it (by the junction before that ramp), or on off the deck; never straight at you through it
  if (G) { if (!G.J) return [G.x, G.y]; me = G; } else if (Math.hypot(me.x - st.x, me.y - st.y) < CITYCOP.near) return [me.x, me.y];
  const dw = !G && CITY.diags ? dgCopWay(st, me) : null; if (dw && dw.on) return [me.x, me.y];   // Z5: you on a street off the axes — along it at you
  const T = G ? G.J : (dw && dw.T) || nearestJunction(me.x, me.y); if (!T) return [me.x, me.y];   // (else to the junction at its nearer end)
  if (!cp.route || W.cycle - cp.route.t > CITYCOP.reroute || cp.route.to !== T) {
    const Jn = WPOLY && nearestJunction(st.x, st.y), J0 = Jn && Math.hypot(Jn.x - st.x, Jn.y - st.y) < CITYCOP.box ? Jn
      : cityJunctionAhead(st.x, st.y, dirOfHeading(st.heading)), J = WPOLY && J0 && !copRunTo(st, J0) ? nearestJunction(st.x, st.y) : J0;   // (Z3: on zatoka a
    // junction ahead along the line past its street's end — the car turned at a T's foot — is no way: from the junction it is at)
    const N = J && !J.dead && CITYNET.nodes.get(CITYNET.key(J.i, J.j));
    const path = N ? (N === T ? [] : planRoute(N.i, N.j, null, T.i, T.j)) : null;
    cp.route = { t: W.cycle, to: T, wps: path ? [...path.map((p) => CITYNET.nodes.get(CITYNET.key(p.i, p.j))), T] : [], k: 0 }; }
  const R = cp.route; while (R.k < R.wps.length && Math.hypot(R.wps[R.k].x - st.x, R.wps[R.k].y - st.y) < CITYCOP.wp) R.k++;
  const N = R.wps[R.k]; if (N) return [N.x, N.y];
  const hz = Math.abs(me.x - T.x) >= Math.abs(me.y - T.y), du = hz ? me.x - st.x : me.y - st.y;   // OWN (zatoka): at the junction nearest you, you
  // far along its street, the car > 1 b off its middle — back to the middle, a carrot 3 b ahead; straight at you it cut the corner from the avenue, stuck
  // on the lot's corner (the wanted man on station Osiedle's bed: v218's re-plan from the junction it was in brought it there, no crew ever got out)
  if (WPOLY && !G && Math.abs(du) > CITYCOP.near && Math.abs(hz ? st.y - T.y : st.x - T.x) > 1 && copRunTo(st, hz ? { x: me.x, y: T.y } : { x: T.x, y: me.y })) {
    return hz ? [st.x + Math.sign(du) * 3, T.y] : [T.x, st.y + Math.sign(du) * 3]; }
  return [me.x, me.y];
}
function cityRoadblock(W, me, P) {   // level 5: two police cars across your street just before the first junction past the view ahead
  const d = dirOfHeading(me.heading || 0), hz = d === 'E' || d === 'W', s = d === 'E' || d === 'N' ? 1 : -1, far = (hz ? 5.9 : viewTall(P)) * CAM.hmax / 2 + 2;
  let N = cityJunctionAhead(me.x, me.y, d), k = 0;
  while (N && !N.dead && k++ < 8 && (hz ? N.x - me.x : N.y - me.y) * s < far + 1.5) N = CITYNET.next(CITYNET.nodes.get(CITYNET.key(N.i, N.j)), d);
  if (!N || N.dead) return; const x = hz ? N.x - s * 1.5 : N.x, y = hz ? N.y : N.y - s * 1.5;
  if (wetRaw(x, y) || !outOfSight(W, x, y) || flyAt(x, y)) return;   // (v116: never on a flyover)
  const E = copEdgeAt(x, y, hz); if (E && COPAI.on && !copFreeExit(me.x, me.y, hz, E)) return;   // AI-B6b: a blocked edge, never your last way out
  if (POLICE.cap && copUnits(W, null) >= POLICE.budget) return;   // Z164: the world's 8 include roadblocks (one unit of two cars)
  P.roadblock = true; const u = POLICE.cap ? copUnitNew(W) : undefined;
  for (const o of [-0.7, 0.7]) { const B = addCop(W, hz ? x : x + o, hz ? y + o : y, hz ? 0 : 90, 'POLICE', 'block', P.id); B.cop.edge = E; if (u) B.cop.u = u; }
  event(W, 'wanted', 'blokada drogi przed Tobą (poziom 5: założenie)', P.id);
}
const copOnWay = (W, V, P) => !!WPOLY && V.cop.mode === 'chase' && typeof copContact === 'function' && copContact(W, P);   // Z241 (OWN, zatoka): the
// dispatcher sends a unit far out of sight home only once it lost you — round the port's basins and 16-b blocks the way back from a street's wrong
// end runs 30 b and more (26 b recycled it half-way round, while the radio still had you)
const cityApart = (W, V, P) => { const me = posOf(W, P); return apartAt(V, me.x, me.y, (P.foot ? P.foot.lay : P.car.lay) || 0); };   // v116: on a deck and under it
function cityCrates(W) {   // weapon crates at the pavements' corners over the whole town (one in ~4 lots), a few within reach of the start
  const R = rng(31), S = CITY.places.start, near = LOTS.filter((l) => Math.hypot((l.x0 + l.x1) / 2 - S.x, (l.y0 + l.y1) / 2 - S.y) < CITYCOP.startR);
  const put = (l, type) => { const e = ringOf(l)[Math.floor(R() * 4)]; if (!wetRaw(e[0], e[1])) W.crates.push({ x: e[0], y: e[1], type, st: 'crate', t: 0 }); };
  for (let k = 0; k < CITYCOP.startCrates && near.length; k++) put(near[k % near.length], ['pistol', 'mg', 'pistol', 'rocket'][k]);
  for (let k = 0; k < CITYCOP.crates; k++) { const u = R(); put(LOTS[Math.floor(R() * LOTS.length)], u < 0.45 ? 'pistol' : u < 0.85 ? 'mg' : u < 0.93 ? 'rocket' : 'flame'); }
}
