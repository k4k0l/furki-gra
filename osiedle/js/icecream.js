// furki sandbox — K18 (OWN): the ice-cream van. It drives between two spots (one by the football pitch), pulls in to the kerb and plays
// its tune; people around come to the window and stand as an irregular group (the same "sand" as at the bus stops), buy and go back to
// what they were doing — by the pitch some players leave the game for it. Take the van and the action key (H) plays the tune.
const ICE = { serve: 450, reach: 7, footyChance: 0.5, buy: [50, 140], tune: 80, every: 30 };
const ICE_LINE = [{ from: [3, 2], dir: 'W' }, { from: [1, 3], dir: 'S' }];   // the road by the pitch (row 2, westbound), then the quiet street along the park (southbound, park side; by a light queue it held up junctions)
for (const e of ICE_LINE) e.from = realFrom(e.from[0], e.from[1], e.dir);   // Z107: row 2 westbound now starts at (4,2), under the viaduct
function placeIce(W) {
  W.iceSpots = [{ id: 0, dir: 'W', x: PITCH.cx + 1.2, y: HROADS[RIVER.row + 1] + laneOff('W')[1] }, { id: 1, dir: 'S', x: VROADS[1] + laneOff('S')[0], y: (HROADS[2] + HROADS[3]) / 2 }];
  const y = W.iceSpots[0].y, x = VROADS[NX] - 4;
  W.veh.push({ uid: W.nextUid++, id: 'ICE', t: VT.ICE, st: { v: 0, heading: 270, phi: 270, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', ai: { d: 'W', turn: null, arc: null, wait: 0, hit: 0, cruise: 0.11, ice: true } });
  W.tripStats.spawned++;
}
function iceTrip(W, V, i, j, inDir) { const ai = V.ai; for (let k = 0; k < ICE_LINE.length; k++) { ai.line = ((ai.line ?? -1) + 1) % ICE_LINE.length; const e = ICE_LINE[ai.line];
  const head = e.from[0] === i && e.from[1] === j && inDir !== BACK[e.dir] ? [] : planRoute(i, j, inDir, e.from[0], e.from[1], null, null, BACK[e.dir]); if (!head) continue;
  const nb = nbrs(e.from[0], e.from[1]).find((q) => q[2] === e.dir); if (!nb) continue; ai.trip = { to: [nb[0], nb[1]], path: [...head, { i: e.from[0], j: e.from[1], dir: e.dir }], t0: W.cycle, from: [i, j], via: [] }; return true; } return false; }
function iceAtSpot(W, V, target) {   // from the rails: pull in at the spot and serve
  const ai = V.ai; if (ai.serveT > 0) return 0; if (ai.arc) return target; const [dx, dy] = DIRS[ai.d];
  for (const s of W.iceSpots) { if (s.dir !== ai.d || ai.served === s.id || Math.abs(dx ? V.st.y - s.y : V.st.x - s.x) > 0.3) continue; const along = (s.x - V.st.x) * dx + (s.y - V.st.y) * dy;
    if (along > 0.05 && along < 3) return Math.min(target, Math.max(0.02, along * 0.15)); if (along <= 0.05 && along > -0.3) { ai.serveT = ICE.serve; ai.yieldT = ICE.serve + 12; ai.served = s.id; W.sfx.push({ type: 'tune' }); return 0; } }
  return target;
}
const windowOf = (V) => { const a = V.st.heading * D2R; return [V.st.x + Math.cos(a) * (V.t.W / 2 + 0.25), V.st.y - Math.sin(a) * (V.t.W / 2 + 0.25)]; };   // the serving hatch, kerb side
function callPeople(W, V) {   // the tune: people within reach come (some footballers too)
  const [wx, wy] = windowOf(V);
  for (const p of W.peds) { if (Math.hypot(p.x - wx, p.y - wy) > ICE.reach || p.iceDone > W.cycle || p.busk) continue;
    if (p.mode === 'walk' || p.mode === 'idle' || p.mode === 'cross' || p.mode === 'listen'
      || (p.mode === 'footy' && W.pR() < ICE.footyChance * 0.05)) { p.prevMode = p.mode === 'footy' ? 'footy' : null;
      request(W, p, 'ice'); p.van = V; p.buyT = 0; } }
}
function stepIcePed(W, p) {
  const V = p.van, gone = !V || !W.veh.includes(V) || !((V.ai && V.ai.serveT > 0) || V.tuneT > 0);
  if (gone) { request(W, p, p.prevMode || 'walk'); if (p.mode === 'walk') reroute(p); return true; }
  const [wx, wy] = windowOf(V), d = Math.hypot(p.x - wx, p.y - wy), nx = (wx - V.st.x) / Math.hypot(wx - V.st.x, wy - V.st.y), ny = (wy - V.st.y) / Math.hypot(wx - V.st.x, wy - V.st.y);
  if ((p.x - V.st.x) * nx + (p.y - V.st.y) * ny < V.t.W / 2 + 0.05) { const a = V.st.heading * D2R, bx = V.st.x - Math.sin(a) * (V.t.L / 2 + 0.35), by = V.st.y - Math.cos(a) * (V.t.L / 2 + 0.35);   // on the street side: round the back of the van first
    const f = [Math.sin(a), Math.cos(a)], along = (p.x - V.st.x) * f[0] + (p.y - V.st.y) * f[1];   // first along the side to the back corner (street side), then round it: a straight line from the front went through the van and pinned two buyers together
    if (along > -(V.t.L / 2 + 0.2)) steer(W, p, bx - nx * (V.t.W / 2 + 0.25), by - ny * (V.t.W / 2 + 0.25), CROWD.walk * 1.1, 0.05, false); else steer(W, p, bx + nx * 0.4, by + ny * 0.4, CROWD.walk * 1.1, 0.05, false); } else steer(W, p, wx, wy, CROWD.walk * 1.1, 0.3, true);   // the same settling crowd as at a stop
  [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [V] });   // never through the van
  if (d < 0.7 && ++p.buyT > ICE.buy[0] + (p.alert || 1) * (ICE.buy[1] - ICE.buy[0]) / 1.7) {   // bought one
    p.iceDone = W.cycle + 3000; p.icecream = W.cycle; request(W, p, p.prevMode || 'walk'); if (p.mode === 'walk') reroute(p); }
  return true;
}
function spaceBuyers(W, V) {   // v57: the van's customers keep 0.2 b apart (round the back they followed one path and stood on each other)
  const Q = W.peds.filter((p) => p.mode === 'ice' && p.van === V);
  for (let a = 0; a < Q.length; a++) for (let b = a + 1; b < Q.length; b++) { const p = Q[a], q = Q[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d >= 0.2) continue;
    const m = (0.2 - d) / 2, ux = d > 1e-4 ? dx / d : 1, uy = d > 1e-4 ? dy / d : 0;
    [p.x, p.y] = pushOutCircle(p.x - ux * m, p.y - uy * m, 0.09, { veh: [V] }); [q.x, q.y] = pushOutCircle(q.x + ux * m, q.y + uy * m, 0.09, { veh: [V] }); } }
function stepIce(W) {
  for (const V of W.veh) { if (V.t.ice) spaceBuyers(W, V);
    if (!V.t.ice) continue; const serving = V.ai && V.ai.serveT > 0;
    if (serving) { V.ai.serveT--; if (V.ai.serveT === 0) { V.ai.yieldT = 0; V.ai.stopT = 0; } }   // (a planned stop: the stop counter, which looks for gridlock, starts again)
    if (V.tuneT > 0) V.tuneT--;   // (v55: this line sat inside the comment above — the tune never ended; Z102's 'geese' came from that, now on purpose: see drivers.js)
    if ((serving || V.tuneT > 0) && W.cycle % ICE.every === 0) callPeople(W, V);
    if ((serving || V.tuneT > 0) && W.cycle % ICE.tune === 0) W.sfx.push({ type: 'tune' });
    if (serving || V.tuneT > 0) stimEmit(W, 'tune', V.st.x, V.st.y, V.uid);   // AI-F2: kept while it plays
    if (V.ai && V.ai.served != null && !serving) { const s = W.iceSpots[V.ai.served]; if (Math.hypot(V.st.x - s.x, V.st.y - s.y) > 6) V.ai.served = null; }
  }
}
