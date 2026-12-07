// furki sandbox — traffic: where a new car is born (moved out of traffic.js unchanged, v218 — traffic.js and sim.js stood at 500 lines). outOfSight:
// the point is in nobody's drawn frame (every player's, with the camera's lead and without it); spawnTraffic: a new car with a driver at a spot
// (the town's from world_city.js citySpawnSpot; the estate's drawn here); spawnStep: once every 9 steps a car for the ring that lacks most (the
// town, Z148) or by turns (the estate, S5.2) — the end of stepTraffic, as it was.
function outOfSight(W, x, y, m = 1) {   // Z95: never appear in view — the 4:3 view at the widest zoom (h = CAM.hmax), the camera's lead, a margin
  // (with the camera's lead and without it — the page's 'measured camera' option off; over the magnet from the crane cabin);
  // MP1 S5.2: in nobody's view — every player's; Z162 review: a split half's own height
  const C = []; for (const P of W.players) { const me = posOf(W, P), t = viewTall(P); C.push([me.x + (P.cam.LE || 0), me.y + (P.cam.LN || 0), t], [me.x, me.y, t]);
    if (P.crane && W.magnet) C.push([W.magnet.x, W.magnet.y, t]); }
  return C.every(([cx, cy, t]) => Math.abs(x - cx) > 5.9 * CAM.hmax / 2 + m || Math.abs(y - cy) > t * CAM.hmax / 2 + m); }
function spawnTraffic(W, near, P) {   // (P: the ring's owner — SPAWNAHEAD)
  const spot = CITY ? citySpawnSpot(W, near, P) : null; if (CITY && !spot) return;   // v65: the town's own choice of a spot (world_city.js)
  for (let tries = 0; tries < 30; tries++) {
    const vert = W.R() < 0.5, d = spot ? spot[2] : vert ? (W.R() < 0.5 ? 'N' : 'S') : (W.R() < 0.5 ? 'E' : 'W');
    const rc = vert ? VROADS[Math.floor(W.R() * VROADS.length)] : HDRIVE[Math.floor(W.R() * HDRIVE.length)], along = 2 + W.R() * ((vert ? WH : WW) - 4);
    const [ox, oy] = laneOff(d), x = spot ? spot[0] : vert ? rc + ox : along, y = spot ? spot[1] : vert ? along : rc + oy, dist = Math.hypot(x - near.x, y - near.y);
    if (W.copBlocks && W.copBlocks.length) { const E = copEdgeAt(x, y, d === 'E' || d === 'W'); if (E && E.some(([i, j, q]) => copShut(W.copBlocks, i, j, q))) continue; }   // (Z154:
    // never born inside a street the police have shut — on the Nucbox a car was, step 1080 of seed 7, and drove out through the roadblock)
    if (spot) { /* the town's spot passed its own checks */ } else {
    if (vert && !onBridge(x) && y > RIVER.y0 - RIVER.turn - 0.8 && y < RIVER.y1 + RIVER.turn + 0.8) continue;   // M1: not in the river or past a turning point
    if (!vert && W.works && W.works.closed && rc === HROADS[NY] && x > VROADS[1] && x < VROADS[2]) continue;   // K32: not inside the closed works
    if (vert && onDrawRoad(x) && y > RIVER.y0 - DRAW.gate - 1.5 && y < RIVER.y1 + DRAW.gate + 1.5) continue;   // M3: never on the drawbridge stretch (it can be up)
    // K33: not in the shut lane — the whole block (spawned in front of the cones a car has no junction left to turn off at)
    if (W.asph && d === 'E' && Math.abs(y - W.asph.y) < 0.5 && x > VROADS[W.asph.edge[0][0]] && x < VROADS[W.asph.edge[0][0] + 1]) continue;
    if (dist < TRAFFIC.spawnMin || nearestPlayer(W, x, y).d < TRAFFIC.spawnMin || !outOfSight(W, x, y)) continue;   // M2; Z95; S5.2: far from all
    if (W.veh.some((V) => Math.hypot(V.st.x - x, V.st.y - y) < 2.2)) continue;
    const J = junctionAhead(x, y, d); if (!J || Math.hypot(J.x - x, J.y - y) < 3) continue; }
    let m = TRAFFIC.models[Math.floor(W.R() * TRAFFIC.models.length)]; const h = DIRS[d][2];
    if (m === 'BUS' && W.veh.filter((U) => U.t.bus).length >= 3) m = 'C';   // K13: three buses on the line at most
    const drv = CITY && DRVM.on ? driverOf(W, W.nextUid, x, y) : null;   // AI-T2 (D105): in the town the driver's own cruise (drvmind.js), no draw
    const cr = drv ? drv.cruise : TRAFFIC.cruise[0] + W.R() * (TRAFFIC.cruise[1] - TRAFFIC.cruise[0]);
    W.tripStats.spawned++;
    W.veh.push({ pax: VT[m].bus ? 2 + Math.floor(W.R() * 6) : undefined, uid: W.nextUid++, id: m, t: VT[m],
      st: { v: cr * 0.7, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok',
      ai: { lane: spot && spot[3] ? spot[3] : 0, d, turn: null, arc: null, wait: 0, hit: 0, cruise: cr, ...(drv ? { drv } : {}) } });
    return;
  }
}
function spawnStep(W) {   // the end of stepTraffic (traffic.js): the window for a new car
  if (CITY && SPAWNAHEAD.on) fwdTrack(W);   // Z230 S1: each player's travel (spawn_ahead.js)
  const live = W.veh.filter((V) => V.ai && V.state !== 'wreck' && !V.svc && !V.ai.exit).length;   // (service units are not traffic; Z157: a police car at its door neither)
  if (CITY && W.players.length) { const N = W.cycle % 9 === 0 && cityTrafficNeed(W, live); if (N) spawnTraffic(W, posOf(W, N.P), N.P); }   // Z148: the ring that lacks most
  else if (live < (CITY ? CITYTRAF.count : TRAFFIC.count) && W.cycle % 9 === 0) spawnTraffic(W, posOf(W, W.players[Math.floor(W.cycle / 9) % W.players.length]));   // S5.2: by turns
}
