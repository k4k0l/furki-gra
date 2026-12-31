// @furki rank=640 core
// @furki export=ICE,windowOf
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
function iceTrip(W, V, i, j, inDir) {   // (Z379: W.iceLine — a board's line by its kit, kit_town.js)
  const ai = V.ai, IL = W.iceLine || ICE_LINE;
  // zpoj fix (zport_play_test: the van never stood at Graniczna in seeds 5 and 7): on a board's line (W.iceLine: entry k is spot k) a trip whose
  // exit was blocked for a moment (traffic.js Z29: another way out) reached the spot's junction from the other side and the line moved on —
  // that spot skipped for the whole round. Its spot not served: the same entry once more (then on, as before). The estate's line as it was.
  const again = !!W.iceLine && ai.line != null && ai.served !== ai.line && !ai.lineAgain; ai.lineAgain = again;
  for (let k = 0; k < IL.length; k++) { ai.line = again && k === 0 ? ai.line : ((ai.line ?? -1) + 1) % IL.length; const e = IL[ai.line];
  const head = e.from[0] === i && e.from[1] === j && inDir !== BACK[e.dir] ? [] : planRoute(i, j, inDir, e.from[0], e.from[1], null, null, BACK[e.dir]); if (!head) continue;
  const nb = nbrs(e.from[0], e.from[1]).find((q) => q[2] === e.dir); if (!nb) continue; ai.trip = { to: [nb[0], nb[1]], path: [...head, { i: e.from[0], j: e.from[1], dir: e.dir }], t0: W.cycle, from: [i, j], via: [] }; return true; } return false; }
function iceAtSpot(W, V, target) {   // from the rails: pull in at the spot and serve
  const ai = V.ai; if (ai.serveT > 0) return 0; if (ai.arc) return target; const [dx, dy] = DIRS[ai.d];
  for (const s of W.iceSpots) { if (s.dir !== ai.d || ai.served === s.id || Math.abs(dx ? V.st.y - s.y : V.st.x - s.x) > 0.3) continue; const along = (s.x - V.st.x) * dx + (s.y - V.st.y) * dy;
    if (along > 0.05 && along < 3) return Math.min(target, Math.max(0.02, along * 0.15)); if (along <= 0.05 && along > -0.3) { ai.serveT = ICE.serve; ai.yieldT = ICE.serve + 12; ai.served = s.id; W.sfx.push({ type: 'tune' }); return 0; } }
  return target;
}
const windowOf = (V) => { const a = V.st.heading * D2R; return [V.st.x + Math.cos(a) * (V.t.W / 2 + 0.25), V.st.y - Math.sin(a) * (V.t.W / 2 + 0.25)]; };   // the serving hatch, kerb side
function callPeople(W, V) {   // the tune: people whose ears it reaches (the hatch within reach) ask the brain „za dźwiękiem” (obrain.js, D372)
  const [wx, wy] = windowOf(V);
  for (const p of W.peds) { if (Math.hypot(p.x - wx, p.y - wy) > ICE.reach) continue;
    const v = OBRAIN.za_dzwiekiem.hear({ mode: p.mode, busy: p.iceDone > W.cycle || !!p.busk });
    if (!v || (v.p != null && !(W.pR() < v.p))) continue;   // (a chance: drawn here, from the stream it always came from)
    p.prevMode = v.wroc; request(W, p, 'ice'); p.van = V; p.buyT = 0; }
}
function stepIcePed(W, p) {   // D372: the percept (the van's pose, its hatch, whether it still plays) → the brain's verb → carried out here
  const V = p.van, heard = !!V && W.veh.includes(V) && !!((V.ai && V.ai.serveT > 0) || V.tuneT > 0);
  const v = OBRAIN.za_dzwiekiem.follow(heard ? { heard, x: p.x, y: p.y, van: { x: V.st.x, y: V.st.y, h: V.st.heading, L: V.t.L, W: V.t.W }, win: windowOf(V),
    buyT: p.buyT, alert: p.alert, back: p.prevMode } : { heard, back: p.prevMode });
  if (v.k === 'wroc') { request(W, p, v.to); if (p.mode === 'walk') reroute(p); return true; }
  steer(W, p, v.x, v.y, v.spd, v.tol, v.settle);
  [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [V] });   // never through the van
  if (v.near) p.buyT++;
  if (v.kup) { p.iceDone = W.cycle + 3000; p.icecream = W.cycle; request(W, p, p.prevMode || 'walk'); if (p.mode === 'walk') reroute(p); }   // bought one
  return true;
}
function spaceBuyers(W, V) {   // v57: the van's customers keep 0.2 b apart (round the back they followed one path and stood on each other)
  const Q = W.peds.filter((p) => p.mode === 'ice' && p.van === V);
  for (let a = 0; a < Q.length; a++) for (let b = a + 1; b < Q.length; b++) { const p = Q[a], q = Q[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d >= 0.2) continue;
    const m = (0.2 - d) / 2, ux = d > 1e-4 ? dx / d : 1, uy = d > 1e-4 ? dy / d : 0;
    [p.x, p.y] = pushOutCircle(p.x - ux * m, p.y - uy * m, 0.09, { veh: [V] }); [q.x, q.y] = pushOutCircle(q.x + ux * m, q.y + uy * m, 0.09, { veh: [V] }); } }
function stepIce(W) {
  if (!kitNear(W, 'icecream')) return;   // (Z379: a board's van far from everyone — kit_town.js)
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
