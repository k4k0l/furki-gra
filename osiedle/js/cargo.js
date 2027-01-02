// @furki rank=540 core
// @furki export=VAN,spawnVan,FORK
// furki sandbox — K20 (OWN): a delivery van with an open tailgate runs between the wholesaler (hurtownia, by the south-east junction)
// and the greengrocer (warzywniak, north-west of the river). Melon crates on its bed slide back when it pulls away or gets hit; past
// the tailgate a crate drops onto the road as a loose prop (K19) and bursts if the van was going fast enough. You can steal the van.
const VAN = { ends: [[NX, 0], [1, NY - 1]], crates: 4, grip: 0.008, slideK: 20, hitK: 3, jitter: 0.0015, gap: 0.24, respawn: 900, aiAccel: 0.006, load: 240 };   // load: steps at the wholesaler's kerb (a board's van, below)   // grip: the load slides only above this pull-away (b/c²); the AI driver stays under it
const vanCrates = (V) => Array.from({ length: VAN.crates }, (_, k) => ({ s: V.t.L / 2 - 0.42 - k * VAN.gap, l: (k % 2 ? 0.1 : -0.1) }));
function spawnVan(W, far) {   // at the wholesaler, on the bottom road, eastbound
  // (and not on top of a car passing by: it appeared on a police car, K18 chaos)
  const S = W.vanAt, y = S ? S.y : HROADS[0] - 0.75, x = S ? S.x : VROADS[NX] - 5.5, h = S ? S.h : 90; if (far && (!NEAR.out(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 2.2))) return;
  const V = { uid: S ? kitUid(W) : W.nextUid++, id: 'VAN', t: VT.VAN, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', ai: { ...(S ? { lane: 0 } : {}), d: S ? S.d : 'E', turn: null, arc: null, wait: 0, hit: 0,
    cruise: 0.13, van: true }, ...(S ? { kit: true } : {}) };   // (Z379: a board's van by its kit — kit_town.js W.vanAt; v251: its number too, kitUid)
  V.cargo = vanCrates(V); W.tripStats.spawned++; W.veh.push(V); return V;
}
function vanTrip(W, V, i, j, inDir) {   // the van only shuttles: wholesaler ↔ greengrocer; at either end it unloads or loads
  const [a, b] = W.vanEnds || VAN.ends, atA = i === a[0] && j === a[1], to = atA ? b : a, ai = V.ai;
  if (atA) { if (!ai.loadGo) { V.cargo = vanCrates(V); event(W, 'door', 'dostawczak załadowany w hurtowni'); } }   // (a board's van on its way to the kerb: loaded there)
  else if (i === b[0] && j === b[1]) { V.cargo = []; ai.loadGo = false; event(W, 'door', 'dostawczak rozładowany w warzywniaku'); }
  if (!atA && W.vanAt && W.vanAt.from) { const t = laneTripOf(W, i, j, inDir, W.vanAt);   // a board's van (kit_town.js): to the wholesaler along its kerb
    if (t && t.to[0] === a[0] && t.to[1] === a[1]) { ai.trip = t; ai.loadGo = true; return true; } }
  const path = planRoute(i, j, inDir, to[0], to[1], null); if (!path || !path.length) return false; ai.trip = { to, path, t0: W.cycle, from: [i, j], via: [] }; return true;
}
// zpoj fix (zport_play_test seed 7, the review of 24.12: „the melon pickup never actually stops at the wholesaler”): a board's van was loaded
// the moment it planned its trip from the wholesaler's junction, ~20 b before it got there, and drove on past the hall — a player waiting at
// the wholesaler saw it stand only when a red light held it. Now its trip there runs along the hall's kerb (W.vanAt: the kit's van spot, its
// lane and the junction behind it — the spot it starts at), it slows to the spot as the ice-cream van to its (icecream.js iceAtSpot), stands
// VAN.load steps pulled in, loaded at the end, then on. The estate's van as it was (no W.vanAt).
function vanAtLoad(W, V, target) {   // traffic.js: a board's melon van at the wholesaler's kerb
  const ai = V.ai, S = W.vanAt;
  if (ai.loadT > 0) { if (--ai.loadT === 0) { V.cargo = vanCrates(V); ai.yieldT = 0; ai.stopT = 0; event(W, 'door', 'dostawczak załadowany w hurtowni'); } return 0; }
  if (ai.arc || !S || ai.d !== S.d) return target; const [dx, dy] = DIRS[ai.d];
  if (Math.abs(dx ? V.st.y - S.y : V.st.x - S.x) > 0.3) return target; const along = (S.x - V.st.x) * dx + (S.y - V.st.y) * dy;
  if (along > 0.05 && along < 3) return Math.min(target, Math.max(0.02, along * 0.15));
  if (along <= 0.05 && along > -0.3) { ai.loadGo = false; ai.loadT = VAN.load; ai.yieldT = VAN.load + 12; return 0; }
  if (along <= -0.3 && along > -3) { ai.loadGo = false; V.cargo = vanCrates(V); event(W, 'door', 'dostawczak załadowany w hurtowni'); }   // (pushed past it: loaded, on)
  return target; }
function dropCrate(W, V, c) {   // off the back: a loose crate with the van's speed; fast enough and it bursts on the road
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], [vx, vy] = velOf(V.st);
  const p = addProp(W, 'crate', V.st.x - f[0] * (V.t.L / 2 + 0.25) + r[0] * c.l, V.st.y - f[1] * (V.t.L / 2 + 0.25) + r[1] * c.l, V.st.heading);
  p.vx = vx * 0.5 - f[0] * 0.02; p.vy = vy * 0.5 - f[1] * 0.02; if (V.st.v > PROP.burst) burstCrate(W, p);
  if (carOf(W, V) || (MPSYM.on && W.players.length ? W.players.some((Q) => Math.hypot(V.st.x - posOf(W, Q).x, V.st.y - posOf(W, Q).y) < 8)   // (D970: near any player)
    : Math.hypot(V.st.x - (posOf(W)).x, V.st.y - (posOf(W)).y) < 8)) event(W, 'hit', 'z paki dostawczaka wypadła skrzynka arbuzów!');
}
function stepCargo(W) {
  if (!kitNear(W, 'cargo')) return;   // (Z379: a board's van and forklift far from everyone — kit_town.js)
  if (W.cycle % VAN.respawn === 0 && !W.veh.some((V) => V.t.van) && !(W.kitDorm || []).some((V) => V.t.van)) spawnVan(W, true);   // (Z379: a board's van asleep — kit_town.js kitDorm)
  for (const V of W.veh) {
    if (!V.cargo || !V.cargo.length || V.sinkT != null) { if (V.cargo) { V.cargoV = signedV(V.st); V.cargoD = V.dmg; } continue; }
    const sv = signedV(V.st), acc = sv - (V.cargoV ?? sv), dd = Math.max(0, V.dmg - (V.cargoD ?? V.dmg)); V.cargoV = sv; V.cargoD = V.dmg;   // (not V.pv: the renderer keeps the previous pose there)
    const shove = Math.max(0, acc - VAN.grip) * VAN.slideK + dd * VAN.hitK + (acc > 0.004 ? W.R() * VAN.jitter : 0);   // a hard pull-away, a blow, a bump now and then: the load slides to the open back
    for (const c of V.cargo) { c.s -= shove * (0.8 + W.R() * 0.4); c.l = clamp(c.l + (V.st.yaw || 0) * 0.002, -V.t.W / 2 + 0.1, V.t.W / 2 - 0.1); }
    for (const c of V.cargo.filter((q) => q.s < -V.t.L / 2)) dropCrate(W, V, c); V.cargo = V.cargo.filter((q) => q.s >= -V.t.L / 2);
  }
}
// K40 (OWN, a prototype): a forklift at the wholesaler. The vehicle action key (H) raises the forks: whatever loose prop stands right in
// front (a crate, a bin, a cart, a cone, the ball) rides on them; H again lowers it in front. Dropped from a moving forklift a crate
// bursts. Lifting cars is left for later (KOLEJKA.md K40).
const FORK = { reach: 0.5, ahead: 0.32, dropBurst: 0.06 };
function placeForklift(W) {
  const l = lotAt(NX - 1, 0), x = l.x0 + 3.2, y = l.y0 + 0.35;
  W.veh.push({ id: 'FORK', t: VT.FORK, st: { v: 0, heading: 270, phi: 270, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok' });
  for (let k = 0; k < 3; k++) addProp(W, 'crate', x - 1.1 - k * 0.45, y + 0.05);
}
const forkTip = (V, k = FORK.ahead) => { const a = V.st.heading * D2R; return [V.st.x + Math.sin(a) * (V.t.L / 2 + k), V.st.y + Math.cos(a) * (V.t.L / 2 + k)]; };
function forkToggle(W, V) {
  if (V.load) { const p = V.load, [x, y] = forkTip(V, FORK.ahead + 0.12), [vx, vy] = velOf(V.st); p.lifted = null; [p.x, p.y] = pushOutFixed(x, y, p.r); p.vx = vx; p.vy = vy; V.load = null;
    if (p.kind === 'crate' && V.st.v > FORK.dropBurst) burstCrate(W, p); W.sfx.push({ type: 'knock' }); evDla(W, 'door', 'widły w dół', W.players.find((Q) => Q.car === V && !Q.foot)); return; }
  const [x, y] = forkTip(V), p = (W.props || []).filter((q) => !q.gone && !q.lifted && q.kind !== 'trash' && Math.hypot(q.x - x, q.y - y) < FORK.reach).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (!p) { evDla(W, 'door', 'widły w górę — pusto', W.players.find((Q) => Q.car === V && !Q.foot)); return; }
  p.lifted = V; V.load = p; p.vx = 0; p.vy = 0; W.sfx.push({ type: 'carry' }); evDla(W, 'door', `widły w górę: ${{ crate: 'skrzynka', bin: 'kubeł', cart: 'wózek sklepowy', cone: 'pachołek', ball: 'piłka', melon: 'arbuz' }[p.kind] || p.kind}`, W.players.find((Q) => Q.car === V && !Q.foot));
}
function stepForks(W) { if (!kitNear(W, 'cargo')) return; for (const V of W.veh) if (V.load) { if (V.load.gone || V.sinkT != null) { V.load = null; continue; } const [x, y] = pushOutFixed(...forkTip(V), V.load.r); V.load.x = x; V.load.y = y;   /* (the forks against a wall: the load stays out of it) */ V.load.vx = 0; V.load.vy = 0; V.load.h = V.st.heading; } }

