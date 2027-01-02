// @furki rank=690 core
// @furki export=SCOOT
// furki sandbox — K14 (OWN): e-scooters. Riders are pedestrians on a scooter: the same pavement rings and zebras, two and a half times
// faster; they weave round people in front of them and ring the bell, and now and then clip someone and knock them over. Most rides
// start at a bus stop: someone gets off the bus and takes a scooter. At the end of a ride the scooter is dropped on the pavement as a
// loose prop (kick it, drive into it).
const SCOOT = { spd: 0.15, ahead: 0.8, lat: 0.22, weave: 0.045, bell: 45, knock: 0.04, clip: 0.16, ride: [1200, 2600], max: 4, fromBus: 0.35, ambient: 700,
  wreck: true };   // Z167: a scooter can be bent and burnt (false: v171's, never)
// Z167 (Michał 4.12: „Hulajnoga elektryczna nie ulega zniszczeniu — nie ma żadnej wersji »spalonej«, »zniszczonej«…”, OWN): a lying scooter that a
// car runs into faster than the bonnet threshold (RULE.carryMin, OBS), that takes four bullets or that a blast throws (1.6 b) is bent
// (q.wreck 1); the flamethrower's stream, a blast within 0.9 b (the explosion's kill radius, DMG.pedRadius) or a burning car touching it burn it
// (q.wreck 2: 90 steps of flames, then a charred frame). A rider thrown off under a car, by a blast or in flames leaves it so; a bent or burnt
// scooter cannot be ridden. Knocked, a parked one falls over (q.parked off: drawn lying). No draw of any random stream.
const SWRECK = { hp: 4, burnR: 0.9, bentR: 1.6, fireT: 90, touch: 0.2 };
function wreckScooter(W, q, k) {   // k: 1 bent, 2 burnt (a burnt one stays burnt)
  if (!SCOOT.wreck || q.gone || (q.wreck || 0) >= k) return; q.wreck = k; if (k === 2) q.fireT = SWRECK.fireT; else { q.parked = false; W.sfx.push({ type: 'knock', x: q.x, y: q.y }); } }
const blastAt = (W, x, y) => { let d = Infinity; for (const B of W.blasts || []) if (B.t <= 1) d = Math.min(d, Math.hypot(B.x - x, B.y - y)); return d < SWRECK.burnR ? 2
  : d < SWRECK.bentR ? 1 : 0; };   // a fresh blast (this step's or the last; a rocket's and a car's alike): 2 close enough to burn, 1 to throw and bend
const scootFate = (W, x, y, hit) => Math.max(blastAt(W, x, y), hit ? 1 : 0);   // what a fall leaves of it (hit: a vehicle struck the rider — collide.js scootHit)
function scootFires(W) {   // fresh blasts and burning cars round the lying scooters; their flames die down
  const hot = W.veh.filter((V) => V.onFire > 0 || V.flameT > 0 || V.burnT > 0);
  for (const q of W.props || []) { if (q.kind !== 'scooter' || q.gone) continue; if (q.fireT > 0) q.fireT--; wreckScooter(W, q, blastAt(W, q.x, q.y));
    for (const V of hot) if (Math.hypot(V.st.x - q.x, V.st.y - q.y) < V.t.L / 2 + SWRECK.touch) wreckScooter(W, q, 2); } }
Object.assign(PROP, { scooter: { r: 0.12, m: 0.12, fr: 0.9, e: 0.3, col: '#2fb59a' } });
const riders = (W) => W.peds.filter((p) => p.scoot && p.mode !== 'dead');
function startRide(W, p, from) { p.scoot = true; p.walkSpd = p.spd; p.spd = SCOOT.spd; p.rideT = SCOOT.ride[0] + W.pR() * (SCOOT.ride[1] - SCOOT.ride[0]); p.rideFrom = from;
  W.rideStarts = (W.rideStarts || 0) + 1; if (from === 'bus') W.rideFromBus = (W.rideFromBus || 0) + 1; }
function endRide(W, p) { p.scoot = false; p.spd = p.walkSpd || 0.06; const [x, y] = pushOutFixed(p.x, p.y, PROP.scooter.r), q = addProp(W, 'scooter', x, y, p.h + 70); q.down = true; q.parked = true; (W.drops = W.drops || []).push([x, y]); }   /* (left at the end of a ride) */   // dropped on the pavement
function stepScooters(W) {
  if (SCOOT.wreck) scootFires(W);
  const n = riders(W).length;
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    if (p.mode === 'alight' && !p.scootSeen) { p.scootSeen = true; if (n < SCOOT.max && W.pR() < SCOOT.fromBus) p.scootLater = true; } }   // off the bus: some take a scooter
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (p.scootLater && p.mode === 'walk') { p.scootLater = false; startRide(W, p, 'bus'); } }
  // now and then one out of sight
  if (W.cycle % SCOOT.ambient === 0 && n < 1) { const me = rojAt(W), q = spawnPed(W, W.R, ['p1', 'p2', 'p4', 'p6'][Math.floor(W.pR() * 4)], false, [me.x, me.y]); W.peds.push(q);
    startRide(W, q, 'street'); }
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (!p.scoot) continue;
    // thrown off: the scooter flies on
    if (p.mode === 'dead' || p.mode === 'down' || p.mode === 'carried' || (SCOOT.wreck && p.mode === 'burning')) { p.scoot = false; p.spd = p.walkSpd || 0.06;
      const [sx, sy] = pushOutFixed(p.x, p.y, PROP.scooter.r), q = addProp(W, 'scooter', sx, sy, p.h); q.vx = (W.pR() - 0.5) * 0.05; q.vy = (W.pR() - 0.5) * 0.05; q.down = true;
      if (SCOOT.wreck) { wreckScooter(W, q, p.mode === 'burning' ? 2 : scootFate(W, sx, sy, p.mode === 'carried' || p.scootHit)); p.scootHit = undefined; }   // Z167: in flames,
      // hit by a car, a blast
      continue; }
    if (p.mode !== 'walk' && p.mode !== 'cross') continue;
    if (--p.rideT <= 0 && p.mode === 'walk') { endRide(W, p); continue; }
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;   // the way it rides
    for (let j$1 = 0, A$1 = W.peds; j$1 < A$1.length; j$1++) { const q = A$1[j$1];
      if (q === p || q.mode === 'dead' || q.mode === 'down' || q.scoot) continue; const rx = q.x - p.x, ry = q.y - p.y, along = rx * ux + ry * uy, lat = rx * uy - ry * ux;
      if (along <= 0 || along > SCOOT.ahead || Math.abs(lat) > SCOOT.lat) continue;
      const s = lat >= 0 ? -1 : 1, [nx, ny] = pushOutFixed(p.x + uy * s * SCOOT.weave, p.y - ux * s * SCOOT.weave, 0.09); p.x = nx; p.y = ny;   // weave round them
      if (along < 0.3 && Math.abs(lat) < 0.15) { p.x -= ux * SCOOT.spd * 0.6; p.y -= uy * SCOOT.spd * 0.6; }   // v57: too close to weave past — brake (it touched people at 0.2 %)
      if (W.cycle - (p.bellT || -99) > SCOOT.bell) { p.bellT = W.cycle; buskSfx(W, 'ding', p.x, p.y); }
      // one roll per close pass
      if (along < SCOOT.clip && Math.abs(lat) < 0.12 && !(p.rolled || (p.rolled = new Set())).has(q) && (p.rolled.add(q), W.passes = (W.passes || 0) + 1, W.pR() < SCOOT.knock)) {
        if (p.rolled.size > 30) p.rolled.clear(); q.mode = 'down'; q.timer = 60; W.knocks = (W.knocks || 0) + 1; W.sfx.push({ type: 'knock' }); eventNear(W, 'hit', 'hulajnoga potrąciła przechodnia — leży i klnie', q.x, q.y, FEEDLOK.near.svc); } } }   // (Z336, D1466: near it only)
}

// Z58 (OWN): you can take a scooter too — a lying one (the door key next to it) or a rider's (he is pushed off and falls). On it you
// go at the riders' pace (2.4 × walking) on any ground you can walk on; the door key again gets you off and leaves it lying. Knocked
// down, in the water or getting into a car, you drop it first.
function scooterDoor(W, P = W.players[0]) {   // Z232: P — who takes it (the first, as before)
  const f = P && P.foot; if (!f || f.roof || f.climb || f.stair || f.swim) return null;
  if (f.scoot) { dropScooter(W, P); return 'Zsiadasz z hulajnogi.'; }
  const q = (W.props || []).find((o) => !o.gone && o.kind === 'scooter' && !(SCOOT.wreck && o.wreck) && Math.hypot(o.x - f.x, o.y - f.y) < 0.45);   // (Z167)
  if (q) { q.gone = true; f.scoot = true; W.sfx.push({ type: 'bell' }); return 'Wsiadasz na hulajnogę.'; }
  const r = riders(W).find((p) => p.mode !== 'down' && Math.hypot(p.x - f.x, p.y - f.y) < 0.5);
  if (r) { r.scoot = false; r.spd = r.walkSpd || 0.06; r.mode = 'down'; r.timer = 40; f.scoot = true; W.sfx.push({ type: 'knock' }); evDla(W, 'hit', 'zabierasz komuś hulajnogę', P);
    return 'Zabierasz hulajnogę.'; }
  const w = SCOOT.wreck && (W.props || []).find((o) => !o.gone && o.kind === 'scooter' && o.wreck && Math.hypot(o.x - f.x, o.y - f.y) < 0.45);   // Z167: why not
  if (w) return w.wreck === 2 ? 'Ze spalonej hulajnogi został sam szkielet.' : 'Pogięta hulajnoga — już nie pojedzie.';
  return null;
}
function dropScooter(W, P = W.players[0]) { const f = P && P.foot;   // Z232: P — whose (the first, as before)
  if (!f || !f.scoot) return; f.scoot = false;
  const [x, y] = pushOutFixed(f.x, f.y, PROP.scooter.r), q = addProp(W, 'scooter', x, y, f.heading + 70); q.down = true;
  if (SCOOT.wreck) { if (f.down > 0) wreckScooter(W, q, scootFate(W, x, y, f.scootHit)); f.scootHit = undefined; } }   // Z167: knocked off by a car or a blast
