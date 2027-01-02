// @furki rank=430 core
// @furki export=outOfSight,notTraf
// furki sandbox — traffic: where a new car is born (moved out of traffic.js unchanged, v218 — traffic.js and sim.js stood at 500 lines). outOfSight:
// the point is in nobody's drawn frame (every player's, with the camera's lead and without it); spawnTraffic: a new car with a driver at a spot
// (the town's from world_city.js citySpawnSpot; the estate's drawn here); spawnStep: once every 9 steps a car for the ring that lacks most (the
// town, Z148) or by turns (the estate, S5.2) — the end of stepTraffic, as it was.
function outOfSight(W, x, y, m = 1) {   // Z95: never appear in view — the 4:3 view at the widest zoom (h = CAM.hmax), the camera's lead, a margin
  // (with the camera's lead and without it — the page's 'measured camera' option off; over the magnet from the crane cabin);
  // MP1 S5.2: in nobody's view — every player's; Z162 review: a split half's own height
  const C = []; for (const P of W.players) { const me = posOf(W, P), t = viewTall(P); C.push([me.x + (P.cam.LE || 0), me.y + (P.cam.LN || 0), t], [me.x, me.y, t]);
    if (P.crane && W.magnet) C.push([W.magnet.x, W.magnet.y, t]);
    if (P.gadget) C.push([P.gadget.x, P.gadget.y, t]); }   // Z247: the camera on a drone or an RC car (gadgets.js)
  return C.every(([cx, cy, t]) => Math.abs(x - cx) > 5.9 * CAM.hmax / 2 + m || Math.abs(y - cy) > t * CAM.hmax / 2 + m); }
// Z236 C2 (D197): a car on a service's leg is not the town's traffic — a wedding's car is (V.svc.traf: it counts in the ring's budget)
const notTraf = (V) => !!V.svc && !V.svc.traf;
// v276d (D2122, OWN — Z293's leftover „typy pojazdów i sprite'y w danych mapy”, PR #6 §8): a board's traffic by its data — CITY.vehicles =
// { models: [type | [type, sprite]], mix? } — the types its traffic is born with (repeated for weight, as TRAFFIC.models), each optionally with
// its sprite (view_cars.js CARBODY's body name, V.look: the frame's look code takes it to a guest); mix false — no hearse, TV van, food truck nor
// motorbike in it (pojazdy.js pojMix; the countryside's `rural` the same by its data, map_zatoka_w.js). No section: TRAFFIC.models as before.
// A type no core knows is left out (VT, read at the first spawn: wies.js adds the tractor after this file)
let TRAFDATA;
function trafData() { if (TRAFDATA !== undefined) return TRAFDATA; const T = MAPCAP.vehicles ? CITY.vehicles : null; TRAFDATA = null; if (!T || !Array.isArray(T.models)) return null;
  const L = T.models.map((e) => (Array.isArray(e) ? e : [e, null])).filter(([m]) => VT[m]); if (!L.length) return null;
  return (TRAFDATA = { models: L.map((e) => e[0]), looks: L.map((e) => (typeof e[1] === 'string' ? e[1] : null)), mix: T.mix !== false }); }
function spawnTraffic(W, near, P) {   // (P: the ring's owner — SPAWNAHEAD)
  const spot = MAPCAP.city ? citySpawnSpot(W, near, P) : null; if (MAPCAP.city && !spot) return;   // v65: the town's own choice of a spot (world_city.js)
  for (let tries = 0; tries < 30; tries++) {
    const vert = W.R() < 0.5, d = spot ? spot[2] : vert ? (W.R() < 0.5 ? 'N' : 'S') : (W.R() < 0.5 ? 'E' : 'W');
    const rc = vert ? VROADS[Math.floor(W.R() * VROADS.length)] : HDRIVE[Math.floor(W.R() * HDRIVE.length)], along = 2 + W.R() * ((vert ? WH : WW) - 4);
    const [ox, oy] = laneOff(d), x = spot ? spot[0] : vert ? rc + ox : along, y = spot ? spot[1] : vert ? along : rc + oy, dist = Math.hypot(x - near.x, y - near.y);
    if (W.copBlocks && W.copBlocks.length) { const E = copEdgeAt(x, y, d === 'E' || d === 'W'); if (E && E.some(([i, j, q]) => copShut(W.copBlocks, i, j, q))) continue; }   // (Z154:
    // never born inside a street the police have shut — on the Nucbox a car was, step 1080 of seed 7, and drove out through the roadblock)
    if (W.closed && W.closed.length && closedOn(W, x, y, d)) continue;   // Z236 C2: nor in a closed street (closures.js)
    if (spot) { /* the town's spot passed its own checks */ } else {
    if (vert && !onBridge(x) && y > RIVER.y0 - RIVER.turn - 0.8 && y < RIVER.y1 + RIVER.turn + 0.8) continue;   // M1: not in the river or past a turning point
    if (!vert && W.works && W.works.closed && rc === HROADS[NY] && x > VROADS[1] && x < VROADS[2]) continue;   // K32: not inside the closed works
    if (vert && onDrawRoad(x) && y > RIVER.y0 - DRAW.gate - 1.5 && y < RIVER.y1 + DRAW.gate + 1.5) continue;   // M3: never on the drawbridge stretch (it can be up)
    // K33: not in the shut lane — the whole block (spawned in front of the cones a car has no junction left to turn off at)
    if (W.asph && d === 'E' && Math.abs(y - W.asph.y) < 0.5 && x > VROADS[W.asph.edge[0][0]] && x < VROADS[W.asph.edge[0][0] + 1]) continue;
    if (dist < TRAFFIC.spawnMin || NEAR.of(W, x, y).d < TRAFFIC.spawnMin || !NEAR.out(W, x, y)) continue;   // M2; Z95; S5.2: far from all
    if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 2.2)) continue;
    const J = junctionAhead(x, y, d); if (!J || Math.hypot(J.x - x, J.y - y) < 3) continue; }
    const rur = RURAL && ruralAt(x, y) > 0.5 && RURAL.models, TD = rur ? null : trafData();   // Z268: the countryside's own (wies.js); D2122: the board's
    const Ms = rur || (TD ? TD.models : TRAFFIC.models), ki = Math.floor(W.R() * (rur ? vehDefN0(Ms) : Ms.length)); let m = Ms[ki]; const h = DIRS[d][2];   // (the same one draw)
    if (rur) m = vehDefWies(W, Ms, m, W.nextUid);   // v283fixB (D3101): the board's own types in the countryside's list — a hash, not the draw (pojazdy_planszy.js)
    let fb = false; if (m === 'BUS' && W.veh.filter((U) => U.t.bus).length >= 3) { m = 'C'; fb = true; }   // K13: three buses on the line at most
    if (rur ? RURAL.mix : TD ? TD.mix : true) m = pojMix(W, m, W.nextUid);   // M8 (zpoj, D660): now and then a hearse, a TV van, a food truck, a motorbike instead of a car
    // (a hash — no draw; pojazdy.js; the countryside keeps its own models — Z268, zatoka_village_test; D2122: by its data's mix)
    const sp = TD && m === Ms[ki] ? TD.looks[ki] : null;   // D2122: the data's sprite for it (the district's choice then not asked)
    let look = null; if (sp) look = sp; else [m, look] = zyAuto(W, m, W.nextUid, x, y);   // Z336 (zycie.js, D1465): the district's cars at this hour (a hash; zyAuto asks MAPCAP — D1873)
    if (!sp && !look && PIERWSZE.on) { const [mk, ch] = pierwszeKlasa(W, m, W.nextUid); if (ch) m = mk; }   // Z508 (D2504): now and then a sports car A (pierwsze.js)
    // (v282 D2839, zzycie_test red: the Blokowisko's Polonezes and small cars 0.29 of its cars, ≥ 0.3 — a district's own car at this hour, zyAuto's look, stays itself)
    if (W.mgVeh && MGVEH.on) { const mk = mgVehKlasa(W, m, W.nextUid); if (mk !== m) { m = mk; look = null; } }   // v285e (D2988): the uncle's types of this room (mg_pojazdy.js)
    const at = bodyOut(spot, VT[m].L); if (at === false) { m = 'C'; look = null; fb = true; } const [bx, by] = at || [x, y];   // Z324a r3: a bus's rear out of the crossing (spawn_back.js)
    if (fb && TD) { const i = TD.models.indexOf('C'); if (i >= 0 && TD.looks[i]) look = TD.looks[i]; }   // v282 (D2853): a fallback C as the board's data's C (z293_pojazdy)
    let drv = CITY && DRVM.on ? driverOf(W, W.nextUid, bx, by) : null;   // AI-T2 (D105): in the town the driver's own cruise (drvmind.js), no draw
    if (drv && CHARAKTER.on) drv = charApply(W, drv, W.nextUid);   // Z509 (D2500): now and then a wild one or a grandpa (charakter.js)
    const cr = drv ? drv.cruise : TRAFFIC.cruise[0] + W.R() * (TRAFFIC.cruise[1] - TRAFFIC.cruise[0]);
    W.tripStats.spawned++;
    W.veh.push({ pax: VT[m].bus ? 2 + Math.floor(W.R() * 6) : undefined, uid: W.nextUid++, id: m, t: VT[m],
      st: { v: cr * 0.7, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: bx, y: by, w: 0 }, dmg: 0, state: 'ok',
      ai: { lane: spot && spot[3] ? spot[3] : 0, d, turn: null, arc: null, wait: 0, hit: 0, cruise: cr, ...(drv ? { drv } : {}) } });
    if (look) W.veh[W.veh.length - 1].look = look;   // Z336 (zycie.js): its body (view_cars.js — the host's look code)
    if (VT[m].limo && typeof limoBorn === 'function') limoBorn(W, W.veh[W.veh.length - 1]);   // v274d (D1770): its chauffeur drives it stately (limuzyna.js)
    return;
  }
}
function spawnStep(W) {   // the end of stepTraffic (traffic.js): the window for a new car
  if (W.spawnOff) return;   // D289 (v237 fix): a scene's own „no new cars” (zleft_deadlock_test, z250_turnjoin_test set it — it was never read: their pairs met spawned traffic)
  if (MAPCAP.city && SPAWNAHEAD.on) fwdTrack(W);   // Z230 S1: each player's travel (spawn_ahead.js)
  if (MAPCAP.city && JUMPFILL.on) jumpTrack(W);   // Z230 S1 fix 3: who jumped (spawn_refill.js)
  const live = W.veh.filter((V) => V.ai && V.state !== 'wreck' && !notTraf(V) && !V.ai.exit).length;   // (service units are not traffic; Z157: a police car at its door neither)
  if (MAPCAP.city && W.players.length) { const n0 = W.veh.length, N = W.cycle % 9 === 0 && cityTrafficNeed(W, live); if (N) spawnTraffic(W, posOf(W, N.P), N.P);   // Z148: the ring that lacks most
    else if (FLOORFILL.on && W.cycle % 9 !== 0) { const F = cityFloorNeed(W, live); if (F) spawnTraffic(W, posOf(W, F.P), F.P); }   // Z255: below the floor, not a window's wait
    spawnPass(W, live, N, n0);   // zfix241 (D354): N's window bore no car — the next ring that lacks cars (spawn_pass.js)
    if (JUMPFILL.on && W.cycle % 9 === 0) jumpFill(W);   // Z230 S1 fix 3: and more for a player who has just jumped (spawn_refill.js)
    if (SPAWNRUSH.on) spawnRush(W); }   // D1030: and for a fast driver, as fast as his ring loses cars (spawn_rush.js)
  else if (live < (MAPCAP.city ? CITYTRAF.count : TRAFFIC.count) && W.cycle % 9 === 0) spawnTraffic(W, posOf(W, W.players[Math.floor(W.cycle / 9) % W.players.length]));   // S5.2: by turns
}
