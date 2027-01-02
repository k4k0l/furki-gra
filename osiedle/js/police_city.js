// @furki rank=1060 core
// @furki switch=COPROUND url=copround default=on z=Z324 d=D313 v=v241 — COPROUND=0: a police car in the town may plan a U-turn at the junction ahead (v240; only with SPAWNBACK)
// @furki switch=COPDGEND url=copdgend default=on z=Z228 d=D1800 v=v274g — COPDGEND=0: a police car makes for the end of your diagonal street nearer to you
// @furki switch=COPDGEND — along it, however far its own way round to that end (v273)
// @furki switch=COPPOST url=coppost default=on d=D169 v=v227 — COPPOST=0: a police car's steering blind to the rail's and the flyovers' pillars again (police_city.js COPPOST; the town as v226)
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
      if (dd < POLICE.spawn[0] || dd > POLICE.spawn[1] || wetRaw(x, y) || !NEAR.out(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6)) continue;
      const sc = -((x - me.x) * f[0] + (y - me.y) * f[1]) / dd + W.cR() * 0.5; if (!best || sc > best.s) best = { x, y, h: headOf(d), s: sc }; } }
  if (CITY.diags) for (const D of DIAGS) { const sm = dgSQ(me.x, me.y, D)[0];   // Z5: or on a diagonal's lane, heading your way along it (far from the grid
    // in the middle of the ring's link no police car was ever born)
    for (let s = 1; s <= D.L - 1; s += 1) { const k = s < sm ? D.G : D.H, [x, y] = dgXY(s, DGDIR[k].g * D.lanes[0], D), dd = Math.hypot(x - me.x, y - me.y);
      if (dd < POLICE.spawn[0] || dd > POLICE.spawn[1] || wetRaw(x, y) || !NEAR.out(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 1.6)) continue;
      const sc = -((x - me.x) * f[0] + (y - me.y) * f[1]) / dd + W.cR() * 0.5; if (!best || sc > best.s) best = { x, y, h: DIRS[k][2], s: sc }; } }
  return best;
}
// COPDGEND (v274g, D1800, OWN; z5_ukosy_test (6) on zatoka, aleja Jagiellońska): you on a diagonal, the car made for the junction at the street's end
// nearer to you along it — however long its own way to it. Born on the grid street that ends 6 b short of that end (no link: the avenue's lots), its
// way to it ran 66 b round the block away from you, 26 b off it was sent home out of sight and the next one born there did the same, five times in
// 2500 steps (the other end: 43 b, then 19 b along the street). Now at each plan the car takes the end its route there plus the street's way to you is
// shorter by (a tie: the nearer one, as before); the end chosen stays its target till the next re-plan
const COPDGEND = { on: CITYSW('copdgend', typeof FURKI_COPDGEND !== 'undefined' ? FURKI_COPDGEND : true) };
const copWayLen = (st, wps) => { let L = 0, x = st.x, y = st.y; for (const N of wps) { L += Math.hypot(N.x - x, N.y - y); x = N.x; y = N.y; } return L; };
const copRunTo = (st, J) => { const hz = Math.abs(J.x - st.x) >= Math.abs(J.y - st.y), u0 = hz ? st.x : st.y, u1 = hz ? J.x : J.y;   // a street from here to J
  return CITYRUNS.some((R) => R.hz === hz && Math.abs(R.c - (hz ? J.y : J.x)) < 0.01 && Math.min(u0, u1) >= R.a - 1.5 && Math.max(u0, u1) <= R.b + 1.5); };
// COPROUND (D313, OWN; city_police_test (3) on miasto, 2 of 6 ways, with SPAWNBACK on): the route was planned from the junction ahead with no
// way in, so its first leg could be back the way the car came — a U-turn in the junction. A U-turn's circle (r ≈ 1.3 b) is wider than a
// 4-b street: the car came out of it in the side street's mouth, its nose on the corner block's wall and its target beyond the block; the
// wall takes its turn back (Z8), it slid along the wall at 0.05 and stood at 0.010 — over the „stuck” 0.01, never reversing. On: the route
// leaves that junction any way but back (planRoute's way in, as traffic's trips: round the block); with no such route, as before. Only from a
// street (the car > CITYCOP.box off the junction): inside a junction's box its heading is a turn's, not a way in (z241, start y 120: a car
// turning there was sent round the block the wrong way and out of reach)
// z241 (start y 120, with SPAWNBACK on): a route re-planned while the car stood 1.6 b past the junction it had turned in (within its box,
// beyond the waypoint's 1.4 b) began at that junction — the car turned back to its middle, then on, round and round till sent home. On: a
// waypoint within the box the car has passed (it is beyond it towards the next one) counts as reached
const COPROUND = { on: CITYSW('copround', typeof FURKI_COPROUND !== 'undefined' ? FURKI_COPROUND : true) };
// y 115: re-planned inside the box of the junction it was turning in (a route round the block, its heading a turn's), the route began there with
// no way in — back the way it came, a U-turn into the kerb. On: a car with a route never re-plans inside a junction's box (a new target too: it
// follows its route out of the box, then plans from the street, its way in known)
// Not where a U-turn fits (z241, start y 100: a car 6 b before a junction, its target 8 b behind it — round the block 495 steps, by the
// U-turn 111): the half circle of the car's turn (r 1.5 b, measured: the miasto car's U-turn ended 3 b to the side) from its place across
// the street at the junction's middle, left or right, and 3 b back from its end, clear of everything fixed by 0.5 b — then the U-turn plan stays
const copUTurn = (st, J, d) => { const [dx, dy] = DIRS[d], lx = -dy, ly = dx, off = (st.x - J.x) * lx + (st.y - J.y) * ly, r = 1.5, m = 0.5;
  const free = (x, y) => !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  return [-1, 1].some((s) => { const cx = J.x + lx * (off + s * r), cy = J.y + ly * (off + s * r);
    for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8, u = -s * r * Math.cos(a), v = r * Math.sin(a); if (!free(cx + lx * u + dx * v, cy + ly * u + dy * v)) return false; }
    for (let k = 0; k <= 6; k++) { const ex = J.x + lx * (off + 2 * s * r) - dx * k * 0.5, ey = J.y + ly * (off + 2 * s * r) - dy * k * 0.5; if (!free(ex, ey)) return false; }
    return true; }); };
const copInBox = (st) => { if (!(COPROUND.on && SPAWNBACK.on)) return false; const N = nearestJunction(st.x, st.y); return !!N && Math.hypot(N.x - st.x, N.y - st.y) < CITYCOP.box; };
const copPast = (st, R) => { const A = R.wps[R.k], B = R.wps[R.k + 1]; return COPROUND.on && SPAWNBACK.on && !!B && Math.hypot(A.x - st.x, A.y - st.y) < CITYCOP.box
  && (st.x - A.x) * (B.x - A.x) + (st.y - A.y) * (B.y - A.y) > 0; };
function cityNav(V, me, W) {   // where a police car drives in the town: at you when close, else the next junction of its route to the one nearest you
  const st = V.st, cp = V.cop, H = W && huntOf(W, cp), G = H ? flyGoal(V, me, (H.foot ? H.foot.lay : H.car.lay) || 0) : null;   // v116: a level apart on a
  // flyover — first up the ramp nearer to it (by the junction before that ramp), or on off the deck; never straight at you through it
  if (G) { if (!G.J) return [G.x, G.y]; me = G; } else if (Math.hypot(me.x - st.x, me.y - st.y) < CITYCOP.near) return [me.x, me.y];
  const dw = !G && CITY.diags ? dgCopWay(st, me) : null; if (dw && dw.on) return [me.x, me.y];   // Z5: you on a street off the axes — along it at you
  const ends = COPDGEND.on && dw && dw.ends;   // COPDGEND: either end of your street, the one its whole way to you is shorter by
  let T = G ? G.J : (dw && dw.T) || nearestJunction(me.x, me.y); if (!T) return [me.x, me.y];   // (else to the junction at its nearer end)
  if (ends && cp.route && ends.some(([E]) => E === cp.route.to)) T = cp.route.to;   // (the end it chose stays its target till the next re-plan)
  if (!cp.route || ((W.cycle - cp.route.t > CITYCOP.reroute || cp.route.to !== T) && !copInBox(st))) {   // (COPROUND: not inside a junction's box)
    const Jn = WPOLY && nearestJunction(st.x, st.y), J0 = Jn && Math.hypot(Jn.x - st.x, Jn.y - st.y) < CITYCOP.box ? Jn
      : cityJunctionAhead(st.x, st.y, dirOfHeading(st.heading)), J = MAPCAP.waterShapes && J0 && !copRunTo(st, J0) ? nearestJunction(st.x, st.y) : J0;   // (Z3: on zatoka a
    // junction ahead along the line past its street's end — the car turned at a T's foot — is no way: from the junction it is at)
    const N = J && !J.dead && CITYNET.nodes.get(CITYNET.key(J.i, J.j));
    const hd = dirOfHeading(st.heading), fw = COPROUND.on && SPAWNBACK.on && J && Math.hypot(J.x - st.x, J.y - st.y) > CITYCOP.box && !copUTurn(st, J, hd) ? hd : null;
    // (COPROUND: not back the way it came — unless its U-turn there is clear)
    const plan = (E) => (N ? (N === E ? [] : (fw && planRoute(N.i, N.j, fw, E.i, E.j)) || planRoute(N.i, N.j, null, E.i, E.j)) : null);
    const wpsOf = (path, E) => (path ? [...path.map((p) => CITYNET.nodes.get(CITYNET.key(p.i, p.j))), E] : []);
    let to = T, wps = wpsOf(plan(T), T);
    if (ends && N) { let best = Infinity; for (const [E, along] of ends[0][0] === T ? ends : [ends[1], ends[0]]) { const w = E === T ? wps : wpsOf(plan(E), E); if (!w.length) continue;
      const L = copWayLen(st, w) + along; if (L < best) { best = L; to = E; wps = w; } } }
    cp.route = { t: W.cycle, to, wps, k: 0 }; T = to; }
  const R = cp.route; while (R.k < R.wps.length && (Math.hypot(R.wps[R.k].x - st.x, R.wps[R.k].y - st.y) < CITYCOP.wp || copPast(st, R))) R.k++;   // (COPROUND)
  const N = R.wps[R.k]; if (N) return [N.x, N.y];
  const hz = Math.abs(me.x - T.x) >= Math.abs(me.y - T.y), du = hz ? me.x - st.x : me.y - st.y;   // OWN (zatoka): at the junction nearest you, you
  // far along its street, the car > 1 b off its middle — back to the middle, a carrot 3 b ahead; straight at you it cut the corner from the avenue, stuck
  // on the lot's corner (the wanted man on station Osiedle's bed: v218's re-plan from the junction it was in brought it there, no crew ever got out)
  if (MAPCAP.waterShapes && !G && Math.abs(du) > CITYCOP.near && Math.abs(hz ? st.y - T.y : st.x - T.x) > 1 && copRunTo(st, hz ? { x: me.x, y: T.y } : { x: T.x, y: me.y })) {
    return hz ? [st.x + Math.sign(du) * 3, T.y] : [T.x, st.y + Math.sign(du) * 3]; }
  return [me.x, me.y];
}
function cityRoadblock(W, me, P) {   // level 5: two police cars across your street just before the first junction past the view ahead
  const d = dirOfHeading(me.heading || 0), hz = d === 'E' || d === 'W', s = d === 'E' || d === 'N' ? 1 : -1, far = (hz ? 5.9 : viewTall(P)) * CAM.hmax / 2 + 2;
  let N = cityJunctionAhead(me.x, me.y, d), k = 0;
  while (N && !N.dead && k++ < 8 && (hz ? N.x - me.x : N.y - me.y) * s < far + 1.5) N = CITYNET.next(CITYNET.nodes.get(CITYNET.key(N.i, N.j)), d);
  if (!N || N.dead) return; const x = hz ? N.x - s * 1.5 : N.x, y = hz ? N.y : N.y - s * 1.5;
  if (wetRaw(x, y) || !NEAR.out(W, x, y) || flyAt(x, y)) return;   // (v116: never on a flyover)
  const E = copEdgeAt(x, y, hz); if (E && COPAI.on && !copFreeExit(me.x, me.y, hz, E)) return;   // AI-B6b: a blocked edge, never your last way out
  if (POLICE.cap && copUnits(W, null) >= POLICE.budget) return;   // Z164: the world's 8 include roadblocks (one unit of two cars)
  P.roadblock = true; const u = POLICE.cap ? copUnitNew(W) : undefined;
  for (const o of [-0.7, 0.7]) { const B = addCop(W, hz ? x : x + o, hz ? y + o : y, hz ? 0 : 90, 'POLICE', 'block', P.id); B.cop.edge = E; if (u) B.cop.u = u; }
  event(W, 'wanted', 'blokada drogi przed Tobą — kolczatka i radiowozy w poprzek', P.id);
}
const copOnWay = (W, V, P) => !!MAPCAP.waterShapes && V.cop.mode === 'chase' && typeof copContact === 'function' && copContact(W, P);   // Z241 (OWN, zatoka): the
// dispatcher sends a unit far out of sight home only once it lost you — round the port's basins and 16-b blocks the way back from a street's wrong
// end runs 30 b and more (26 b recycled it half-way round, while the radio still had you)
// v226 fix (COPPOST, OWN, D169; z241_police_reach_test on zatoka, start y 100: the car stood 800 steps nose to a pillar of the elevated rail at
// ulica Hotelowa Zachodnia's kerb, at y 95, throttle on): a police car drives point to point (a junction's middle, you), not in a lane, and its
// steering did not know the pillars — 0.2 b posts at the kerbs where the rail crosses a street (rail.js), and the flyovers' under their decks: a
// wall it slides along, a post it meets head on, and each step the post takes half its speed (railPosts), which settles at 0.014 — above the
// 0.01 of „stuck”, so it never backed out either. Now a pillar in its way ahead (its width and 0.15 b each side, within its half length, 0.5 b and
// 6 steps of its speed) turns it past the pillar by the side that stays off the lots (a tie: the nearer side, then the side it wants to go), at
// least 35° off. In the town (no pillars on the estate); ?coppost=0, FURKI_COPPOST = false (build_core.sh COPPOST=0): as v226
const COPPOST = { on: CITYSW('coppost', typeof FURKI_COPPOST !== 'undefined' ? FURKI_COPPOST : true), m: 0.15, ang: 35 };
function copPosts(V) {   // COPPOST: the pillars round a police car as boxes — the rail's (rail.js) and, under a flyover's deck, its own (flyover.js)
  const st = V.st, out = []; if (RAIL) { const h = RAILC.post; for (const p of railPostsNear(st.x, st.y)) out.push({ x0: p.x - h, x1: p.x + h, y0: p.y - h, y1: p.y + h }); }
  const S = !V.lay && FLY.length ? flyAt(st.x, st.y) : null; if (S) for (const p of S.pillars) out.push(flyPost(S, p));
  return out; }
function copDodge(V, e) {   // COPPOST: e (the steering's angle to its target) turned past the nearest pillar in the car's way ahead
  if (!COPPOST.on) return e; const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [f[1], -f[0]], half = V.t.W / 2 + COPPOST.m;
  const reach = V.t.L / 2 + 0.5 + st.v * 6; let hit = null;
  for (const F of copPosts(V)) { const hr = (F.x1 - F.x0) / 2, x = (F.x0 + F.x1) / 2, y = (F.y0 + F.y1) / 2, ah = (x - st.x) * f[0] + (y - st.y) * f[1], lat = (x - st.x) * r[0] + (y - st.y) * r[1];
    if (ah > 0 && ah - hr < reach && Math.abs(lat) < half + hr && (!hit || ah < hit.ah)) hit = { x, y, hr, ah, lat }; }
  if (!hit) return e;
  const off = (s) => { const d = s * (half + hit.hr + 0.05), x = hit.x + r[0] * d, y = hit.y + r[1] * d; return LOTS.some((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1); };   // s 1: past it on its right
  const near = Math.abs(hit.lat) > 0.02 ? -Math.sign(hit.lat) : (Math.sign(e) || 1), s = off(near) && !off(-near) ? -near : near;
  return s > 0 ? Math.max(e, COPPOST.ang) : Math.min(e, -COPPOST.ang); }
const cityApart = (W, V, P) => { const me = posOf(W, P); return apartAt(V, me.x, me.y, (P.foot ? P.foot.lay : P.car.lay) || 0); };   // v116: on a deck and under it
function cityCrates(W) {   // weapon crates at the pavements' corners over the whole town (one in ~4 lots), a few within reach of the start
  const R = rng(31), S = CITY.places.start, near = LOTS.filter((l) => Math.hypot((l.x0 + l.x1) / 2 - S.x, (l.y0 + l.y1) / 2 - S.y) < CITYCOP.startR);
  const put = (l, type) => { const e = ringOf(l)[Math.floor(R() * 4)]; if (!wetRaw(e[0], e[1])) W.crates.push({ x: e[0], y: e[1], type, st: 'crate', t: 0 }); };
  for (let k = 0; k < CITYCOP.startCrates && near.length; k++) put(near[k % near.length], ['pistol', 'mg', 'pistol', 'rocket'][k]);
  const TL = townLots(); for (let k = 0; k < CITYCOP.crates; k++) { const u = R(); put(TL[Math.floor(R() * TL.length)], BRON.on ? crateDraw(u)
    : u < 0.45 ? 'pistol' : u < 0.85 ? 'mg' : u < 0.93 ? 'rocket' : 'flame'); }   // M2 (D567, decision 2): by the rows' weights (bron.js)
  if (BRON.on) BRONSTART.forEach((t) => { const q = bronStartSpot(W, S); if (q) W.crates.push({ x: q[0], y: q[1], type: t, st: 'crate', t: 0 }); });   // M2: and one
  // of each new weapon a few steps from the start, in the first picture (no draw: every crate before stays where it was)
}
