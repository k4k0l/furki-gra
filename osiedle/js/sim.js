// furki sandbox — world state, pedestrian walking, collision sweep, the simulation tick, doors. No DOM.
const SPRINT = { k: 1.7, max: 100, use: 1, back: 0.4, min: 25 }, HOP = { T: 14, v: 0.085, lift: 0.35 };   // Z91/Z98 (OWN): ~5 s of sprint, 14 c hop
const PEDS = 44;   // Z87 (OWN): 28 → 44 walkers (step 0.55 → ~0.72 ms, measured; room left for 8 players in the network game)
function newWorld(seed = 7) {
  if (CITY) return newCityWorld(seed);   // v64: a data map (?map=miasto)
  const R = rng(seed);
  const mk = (id, x, y, h) => ({ id, t: VT[id === 'D' ? 'D' : id], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0 });
  const r1 = ROAD / 2 + PX, rh1 = ROAD / 2 + 2 * PY;   // centre lines of the second vertical road and the third horizontal one (M1: the second is the river now)
  const W = {
    veh: [mk('A', ROAD / 2 + 0.75, 4.2, 0),   // M1: you start on the west street, the bridge and the river right ahead
      mk('B', r1 - 1.82, 6.5, 180), mk('C', ROAD / 2 + 2 * PX + 1.82, 14, 0),
      mk('BUS', 26, rh1 - 1.85, 90), mk('D', 28.9, rh1 - 1.82, 90)],
    peds: [], bodies: [], popups: [], skids: [], sparks: [], smears: [], gibs: [], washLog: [], tripLog: [], tripStats: { spawned: 0, removed: 0, finished: 0, detours: 0, uturns: 0 }, nextUid: 1, events: [], respawn: [], sfx: [], flashes: [], blasts: [], scorch: [], smoke: [], shake: 0, dead: 0,
    drive: 0, foot: null, hp: 100, cam: { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }, cycle: 0, score: 0, kills: 0, lastKill: -999, chain: 0, R, pR: rng(seed * 7 + 101),
      cR: rng(seed * 13 + 202), seed,   // Z169: the world's seed, as the town keeps it (peds_pace.js: who walks how fast)
      xR: rng(seed * 17 + 303),
  };
  const COLS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
  for (let k = 0; k < PEDS; k++) W.peds.push(spawnPed(W, R, COLS[k % 6], k < 4));
  // two pedestrians crossing the road a few blocks ahead of the start
  const l0 = lotAt(0, 0), c0 = ringOf(l0)[1];
  W.peds[4] = { ...W.peds[4], spd: 0.041, x: c0[0] + 1.75, y: c0[1], lot: l0, mode: 'cross', tx: c0[0] + ROAD + 0.6, ty: c0[1], dir: 1, cross: [lotAt(1, 0), 0], h: 90 };
  placeCrates(W); drawInit(W); placeProps(W); placeHydrants(W); spawnVan(W); placePitch(W); placeWorks(W); placeAsphalt(W); placeForklift(W); placeStops(W); placeIce(W); placeBusker(W); placeDogs(W); placeBases(W); placeWater(W); placeFerry(W); placeShop(W); if (COURIER.on) startCourier(W);   /* K1: the courier game (the page switches it on) */
  W.peds[5] = { ...W.peds[5], x: c0[0] + 1.0, y: c0[1] - 1.5, lot: l0, mode: 'cross', tx: c0[0] + ROAD + 0.6, ty: c0[1] - 1.5, dir: -1, cross: [lotAt(1, 0), 0], h: 90, spd: 0.03 };
  return adoptPlayer(W);   // MP1 S1: the player's fields in W.players[0] (players.js)
}
function spawnPed(W, R, col, idle, far) {
  let l, ci, fr, x, y, tries = 0;
  const s = CITY && far && W.players && W.players.length ? cityPedSpot(W, R, { x: far[0], y: far[1] }, CITYPEDS.near, CITYPEDS.far, false) : null;   // Z117: in the town
  if (s) ({ l, ci, x, y } = s); else do {   // round you, out of sight (v108: a scooter rider was born 100 b away and gone at once)
    l = LOTS[Math.floor(R() * LOTS.length)]; ci = Math.floor(R() * 4); fr = R();
    const rg = ringOf(l), a = rg[ci], b = rg[(ci + 1) % 4]; x = a[0] + (b[0] - a[0]) * fr; y = a[1] + (b[1] - a[1]) * fr;
    tries++;
  } while (far && tries < 40 && Math.hypot(x - far[0], y - far[1]) < 9);
  const dir = R() < 0.5 ? 1 : -1, next = dir > 0 ? (ci + 1) % 4 : ci, rg = ringOf(l);
  return paceBorn(W, { x, y, h: 0, spd: 0.056 + R() * 0.018, col, lot: l, dir, ci: next, tx: rg[next][0], ty: rg[next][1], mode: idle ? 'idle' : 'walk',
    timer: idle ? 200 + Math.floor(R() * 400) : 0, cool: 0, pid: (W.nextPid = (W.nextPid || 0) + 1) });   // AI-F0: a person's own number (Z169: his own pace)
}
function reroute(p) {   // back onto the nearest lot ring, aiming at its nearest corner
  if (p.cop && !p.copOff) { p.mode = 'cop'; return; }   // a knocked-down officer gets up and runs on
  if (p.copOff) p.cop = false;   // Z108: called off — from now on a passer-by
  if (p.role || p.crew) { p.mode = p.role || p.crew; return; }   // K1: the courier or a rival gets up and runs on; Z192: a crew back to its job (crews.js)
  let best = null;
  for (const l of LOTS) { const rg = ringOf(l); rg.forEach((c, i) => { const d = Math.hypot(c[0] - p.x, c[1] - p.y); if (!best || d < best.d) best = { d, l, i }; }); }
  p.lot = best.l; p.ci = best.i; const c = ringOf(best.l)[best.i]; p.tx = c[0]; p.ty = c[1]; p.mode = 'walk';
}
function event(W, kind, text, to) { W.events.unshift({ c: W.cycle, kind, text, to }); if (W.events.length > 9) W.events.pop(); }   // S5.5: to — one player
function eventsFor(W, id) { return W.events.filter((e) => e.to == null || e.to === id); }   // MP1 S5.5: what player id is told
function sfxFor(W, id) { return W.sfx.filter((e) => e.to == null || e.to === id); }   // S5.5: and what he hears
const fmt = (x, d) => x.toFixed(d).replace('.', ',').replace('-', '−');

// Z117 (the big town's people, OWN): people live round the players as the traffic does — born on a pavement out of sight 9–24 b from one,
// gone past 34 b from all; 32 within 24 b of one player, 16 more for each other (at most 72); the town's first moment: already full round you
// D74 (OWN): only those within the 24 b count — counting everyone up to 34 b let the ring round you thin to 24 people as they walked off
// Z124 (OWN, after v111 made run-overs count): in the town a walker looks before he steps off the kerb — a moving vehicle within 5.5 b
// of the crossing's middle and heading towards it (or already on it) and he walks on round his block instead
const LOOK = { r: 5.5, v: 0.015, on: 1.5 };
function kerbLook(W, x0, y0, x1, y1) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  return W.veh.some((V) => { if (V.state === 'wreck' || apartAt(V, mx, my, 0)) return false; if (Math.abs(V.st.v) < LOOK.v) return LOOKSTAND.on && standWait(W, V, x0, y0, x1, y1);
    const dx = mx - V.st.x, dy = my - V.st.y, d = Math.hypot(dx, dy); if (d > LOOK.r) return false; const [vx, vy] = velOf(V.st); return d < LOOK.on || vx * dx + vy * dy > 0; }); }
const CITYPEDS = { near: 9, far: 24, gone: 34, base: 32, per: 16, max: 72, first: 2.5 };
function cityPedSpot(W, R, me, lo, hi, seen) {   // a pavement spot lo–hi b from me (out of everyone's sight unless seen), never in the water
  const near = LOTS.filter((l) => Math.hypot(Math.max(l.x0 - me.x, 0, me.x - l.x1), Math.max(l.y0 - me.y, 0, me.y - l.y1)) < hi); if (!near.length) return null;
  for (let t = 0; t < 12; t++) { const l = near[Math.floor(R() * near.length)], rg = ringOf(l), ci = Math.floor(R() * 4), a = rg[ci], b = rg[(ci + 1) % 4], f = R();
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = Math.hypot(x - me.x, y - me.y);
    if (d >= lo && d <= hi && (seen || outOfSight(W, x, y)) && !wetRaw(x, y)) return { l, ci, x, y }; }
  return null; }
function cityPeds(W) {
  if (W.cycle % 10 || !W.players.length) return; const COLS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'], R = W.pR,
    live = W.peds.filter((p) => p.mode !== 'dead' && p.mode !== 'gone' && nearestPlayer(W, p.x, p.y).d < CITYPEDS.far);   // D74: those round a player
  W.peds = W.peds.filter((p) => p.role || p.cop || p.dog || p.mode === 'dead' || p.mode === 'carried' || nearestPlayer(W, p.x, p.y).d < CITYPEDS.gone || !outOfSight(W, p.x, p.y));
  const want = Math.min(CITYPEDS.max, CITYPEDS.base + CITYPEDS.per * (W.players.length - 1)), first = !W.cityPeds; W.cityPeds = true; const F = PEDFAIR.on ? pedFair(W, live, want, first) : null;
  for (let k = 0; F ? F.more() : (first || k < 3) && live.length + k < want; k++) { const pk = F ? F.pick() : k % W.players.length, P = W.players[pk], me = posOf(W, P);   // Z230: peds_fair.js
    const s = first ? cityPedSpot(W, R, me, CITYPEDS.first, CITYPEDS.far, true) : cityPedSpot(W, R, me, CITYPEDS.near, CITYPEDS.far, false); if (F) F.got(pk, s); if (!s) continue;
    const rg = ringOf(s.l), dir = R() < 0.5 ? 1 : -1, next = dir > 0 ? (s.ci + 1) % 4 : s.ci;
    W.peds.push(paceBorn(W, { x: s.x, y: s.y, h: 0, spd: 0.056 + R() * 0.018, col: COLS[Math.floor(R() * COLS.length)], lot: s.l, dir, ci: next, tx: rg[next][0], ty: rg[next][1], mode: 'walk',
      timer: 0, cool: 0 })); }
}
function stepPeds(W) {   // v63 (D24): people draw from their own random stream, as do the police (cR) and collisions (xR) — a change in one
  // no longer reshuffles the whole town (each change flipped a different borderline test)
  const R = W.pR; if (CITY) cityPeds(W);
  for (const p of W.peds) {
    const ox = p.x, oy = p.y;
    if (PACE.on) paceStep(W, p); if (!stepSpecial(W, R, p)) stepPed(W, R, p);   // Z169: run or walk at his own pace (peds_pace.js)
    if (!(LEVELCATCH.on && copRampOK(p, ox, oy)) && rampUp(p.x, p.y) && !rampUp(ox, oy)) { if (CITY) flyAside(p, ox, oy);   // (v116: a town flyover's own axis; Z220)
      else { const e = ox < VIA.x ? VIA.x - ROAD / 2 - 0.25 : VIA.x + ROAD / 2 + 0.25; p.x = ox + Math.sign(e - ox) * 0.05; p.y = oy; }
      if (++p.rampT > 200 && p.mode === 'walk') { p.rampT = 0; reroute(p); } }   // (AT1: a ramp in the way — a step aside to the street's edge, then
    // along the pavement past its wall; plain stepping back left a walker standing at the ramp foot for good)   // Z107: people do not walk up a viaduct ramp (the geese cut over it to the van)
    if (p.mode !== 'dead' && p.mode !== 'carried' && (inWater(p.x, p.y) || drawWater(W, p.x, p.y)) && !inWater(ox, oy)) { p.x = ox; p.y = oy; }   // M1: nobody walks into the river
    if (p.mode !== 'dead' && p.mode !== 'carried' && p.mode !== 'down') for (const V of W.veh) {   // Z6: pedestrians do not walk through cars
      if (Math.abs(V.st.x - p.x) > 1.3 || Math.abs(V.st.y - p.y) > 1.3 || V.t.boat) continue;   // K6: a boat at its jetty is out on the water (it shoved walkers off the quay)
      if (CITY && apartAt(V, p.x, p.y, 0)) continue;   // v116: a car up on a flyover over them
      const o = obb(V), c = pedContact(W, V, o, p), [cvx, cvy] = c ? velOf(V.st) : [0, 0];
      if (c && cvx * c.n[0] + cvy * c.n[1] < RULE.carryMin) { p.x += c.n[0] * (c.depth + 0.004); p.y += c.n[1] * (c.depth + 0.004); p.shoved = true;
        // (Z121: a car itself closing in at ≥ 0.03 is the collision's — the bonnet, the fall, the death by the S1/S4 thresholds; this push used to
        // shove the walker on ahead of its bumper like a plough, so a head-on hit mostly never counted)
        // (Z92: the owner round his car to the door)   // Z31: walk round the vehicle along its outline, on the side that leads to the target (K1: the courier and the rivals too)
        if (p.mode === 'cross' || p.mode === 'walk' || p.mode === 'courier' || p.mode === 'rival' || p.mode === 'chase') {
          const tdx = p.tx - p.x, tdy = p.ty - p.y, tl = Math.hypot(tdx, tdy) || 1; let t = [-c.n[1], c.n[0]]; const dot = (t[0] * tdx + t[1] * tdy) / tl;
          if (Math.abs(dot) < 0.25) { const cx = p.lot ? (p.lot.x0 + p.lot.x1) / 2 : o.x, cy = p.lot ? (p.lot.y0 + p.lot.y1) / 2 : o.y; if (t[0] * (p.x - cx) + t[1] * (p.y - cy) < 0) t = [-t[0], -t[1]]; }   // head-on: the road side
          else if (dot < 0) t = [-t[0], -t[1]];
          p.x += t[0] * 0.05; p.y += t[1] * 0.05; } }
    }
    // Z90: walkers too   // the courier and the rivals shoved by a vehicle never end in a post (v51: a bus at its bay pressed the courier onto one)   // a vehicle's shove never puts anyone into a
    // wall or post (v51: a bus at its bay pressed the courier onto a post)
    if (p.shoved) { p.shoved = false; if (PEDSTUCK.on) p.shovedC = W.cycle; if (p.role || p.mode === 'walk' || p.mode === 'cross') [p.x, p.y] = pushOutFixed(p.x, p.y, 0.01); }
    if (p.mode === 'cross') {   // blocked on the road (a car in the way, the car waiting for him): after a while go back where he came from
      const dd = Math.hypot(p.tx - p.x, p.ty - p.y); p.stuck = dd > (p.lastD ?? 1e9) - 0.01 ? (p.stuck || 0) + 1 : 0;
      p.lastD = PEDSTUCK.on && p.shovedC === W.cycle ? Math.min(dd, p.lastD ?? 1e9) : dd;   // PEDSTUCK (crowd.js): pushed out of a car, his best
      if (p.stuck > 25 && p.back) { [p.cross, p.tx, p.ty] = [[p.back[0], p.back[1]], p.back[2], p.back[3]]; p.back = null; p.stuck = 0; p.lastD = null; }
      else if (p.stuck > 90) { reroute(p); p.stuck = 0; p.lastD = null; }
    } else if (p.mode === 'walk') {   // Z31: no progress for 40 c (wedged at a parked car): turn back along the ring
      const dd = Math.hypot(p.tx - p.x, p.ty - p.y); p.stuck = dd > (p.lastD ?? 1e9) - 0.01 ? (p.stuck || 0) + 1 : 0; p.lastD = dd;
      if (p.stuck > 40) { const rg = ringOf(p.lot); p.ci = (p.ci - p.dir + 4) % 4; p.dir = -p.dir; p.tx = rg[p.ci][0]; p.ty = rg[p.ci][1]; p.stuck = 0; p.lastD = null; }
    } else { p.stuck = 0; p.lastD = null; }
    p.vx = p.x - ox; p.vy = p.y - oy;
  }
  W.peds = W.peds.filter((p) => p.mode !== 'gone');
}
function runTo(p, x, y, spd) { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d > 1e-6) { const s = Math.min(d, spd); p.x += dx / d * s; p.y += dy / d * s; p.h = Math.atan2(dx, dy) / D2R; } return d; }
function stepSpecial(W, R, p) {   // modes added for the reports Z14 (burning) and Z15 (pulled-out driver)
  if (p.mode === 'cop') { stepCop(W, p); copApart(W, p); return true; }   // S5: officers on foot
  if (p.mode === 'panic') return stepPanic(W, p); if (p.mode === 'chat') return stepChat(W, p); if (p.mode === 'gawk') return stepGawk(W, p);   // Z88
  if (p.mode === 'burning') {   // runs about in panic for ~3 s, then dies (OWN: the demo has no flamethrower)
    if (p.timer % 8 === 0) p.h = R() * 360;
    p.x += Math.sin(p.h * D2R) * 0.085; p.y += Math.cos(p.h * D2R) * 0.085; [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
    if (W.cycle % 2 === 0) W.smoke.push({ x: p.x, y: p.y, t: 0, fire: true, big: false, s: R() });
    if (W.cycle % 20 === 0) W.sfx.push({ type: 'scream' });
    if (--p.timer <= 0) kill(W, p, null, 'pieszy spłonął', undefined, POLICE.fair && p.burnBy == null ? null : playerById(W, p.burnBy));   // S5.3: whose flame
    return true;
  }
  if (p.mode === 'flee') { const V = p.car; runTo(p, p.x + (p.x - V.st.x) * 3, p.y + (p.y - V.st.y) * 3, p.spd); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); if (--p.timer <= 0) reroute(p); return true; }
  if (p.mode === 'chase' || p.mode === 'rage' || p.mode === 'back') return stepDriverPed(W, p); if (p.mode === 'brawl') return stepBrawl(W, p);   // Z206 (brawl.js)
  if (p.mode === 'footy') return stepFooty(W, p); if (p.mode === 'sit') return stepSit(W, p); if (p.mode === 'couple') return stepCouple(W, p);   // K17; Z190 (deptak.js)
  if (p.mode === 'busWait' || p.mode === 'board' || p.mode === 'alight') return stepCrowdPed(W, p);   // K12/K13
  if (p.mode === 'ice') return stepIcePed(W, p);   // K18
  if (p.mode === 'busk' || p.mode === 'listen' || p.mode === 'tip' || p.mode === 'grab') return stepBuskPed(W, p);   // K16
  if (p.mode === 'crewman') return stepCrewPed(W, p);   // K31
  if (p.mode === 'swim') return true;   // K6: swimming (stepSwim)
  if (p.mode === 'ferry') return stepFerryPed(W, p); if (p.mode === 'gather') return stepGather(W, p);   // K5: a ferry passenger; Z117 slice 11: a square
  if (p.mode === 'courier' || p.mode === 'rival') return stepCourierPed(W, p);   // K1
  if (p.mode === 'leash') return stepDogPed(W, p);   // K15   // K8 / K10 (drivers.js)
  return false;
}
function stepPed(W, R, p) {
  {
    if (p.cool > 0) p.cool--;
    if (p.mode === 'dead') return;
    if (p.mode === 'idle') { if (--p.timer <= 0) { p.mode = 'walk'; } else { if (R() < 0.02) p.h += (R() - 0.5) * 60; return; } }
    // Z92: up and on (after you)
    if (p.mode === 'down') { if (--p.timer <= 0) { if (p.after && p.after[2] >= W.cycle) { [p.mode, p.timer] = p.after; p.after = null; } else { p.after = null; reroute(p); } } return; }
    if (p.mode === 'carried') return;           // moved with the vehicle
    if (p.mode === 'dodge') { p.x += p.dvx; p.y += p.dvy; if (--p.timer <= 0) { if (p.angry) shakeFist(p); else reroute(p); } return; }
    if (p.mode === 'shake') { if (--p.timer <= 0) reroute(p); return; }   // AI-P6 (witness.js): his fist at a car on the pavement
    if (p.mode === 'walk' && !CITY && R() < 0.0002) {   // Z21: now and then straight over the road mid-block (OWN; most crossings stay on the zebras)
      const l = p.lot, e = Math.abs(p.y - (l.y1 - 0.3)) < 0.02 ? [0, 1] : Math.abs(p.y - (l.y0 + 0.3)) < 0.02 ? [0, -1] : Math.abs(p.x - (l.x1 - 0.3)) < 0.02 ? [1, 0] : Math.abs(p.x - (l.x0 + 0.3)) < 0.02 ? [-1, 0] : null;
      const o = e && lotAt(l.i + e[0], l.j + e[1]);
      if (o && !(e[1] && acrossRiver(l.j, o.j)) && Math.min(...ringOf(l).map((c) => Math.hypot(c[0] - p.x, c[1] - p.y))) > 1) {
        const edge = e[1] > 0 ? [2, 3] : e[1] < 0 ? [0, 1] : e[0] > 0 ? [3, 0] : [1, 2];
        p.back = [l, (p.ci - p.dir + 4) % 4, p.x, p.y]; p.mode = 'cross'; p.tx = p.x + e[0] * (ROAD + 0.6); p.ty = p.y + e[1] * (ROAD + 0.6); p.cross = [o, p.dir > 0 ? edge[0] : edge[1]]; return; }
    }
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    if (d <= p.spd) {
      p.x = p.tx; p.y = p.ty;
      if (p.mode === 'cross') { const [l, ci] = p.cross; p.lot = l; p.ci = ci; p.mode = 'walk'; }
      const rg = ringOf(p.lot);
      let crossed = false;
      if (p.mode === 'walk' && CITY && R() < 0.28) { const opts = (CITYCROSS.get(p.lot) || [])[p.ci] || [];   // Z117: the town's crossings
        const o = opts.length ? opts[Math.floor(R() * opts.length)] : null;
        if (o && !kerbLook(W, p.x, p.y, o.tx, o.ty)) { p.back = [p.lot, p.ci, p.x, p.y]; p.mode = 'cross'; p.tx = o.tx; p.ty = o.ty; p.cross = [o.l, o.ci]; crossed = true; } }
      else if (p.mode === 'walk' && R() < 0.28) {
        const opts = OUT[p.ci].map(([ox, oy]) => ({ ox, oy, l: lotAt(p.lot.i + ox, p.lot.j + oy) })).filter((o) => o.l && !(o.oy && acrossRiver(p.lot.j, o.l.j))
          && !(o.ox && onVia(o.ox > 0 ? p.lot.x1 + ROAD / 2 : p.lot.x0 - ROAD / 2, p.y)));   // Z107: nor over the viaduct's ramps   // M1: never across the river
        if (opts.length) {
          const o = opts[Math.floor(R() * opts.length)], tx = p.x + o.ox * (ROAD + 0.6), ty = p.y + o.oy * (ROAD + 0.6);
          const ci = ringOf(o.l).findIndex((c) => Math.abs(c[0] - tx) < 1e-6 && Math.abs(c[1] - ty) < 1e-6);
          if (ci >= 0) { p.back = [p.lot, p.ci, p.x, p.y]; p.mode = 'cross'; p.tx = tx; p.ty = ty; p.cross = [o.l, ci]; crossed = true; }
        }
      }
      if (!crossed) { p.ci = (p.ci + p.dir + 4) % 4; p.tx = rg[p.ci][0]; p.ty = rg[p.ci][1]; }
    } else if (!(p.mode === 'cross' && isleWait(W, p, dx / d, dy / d))) { [p.x, p.y] = pedStep(p, p.x + (dx / d) * p.spd, p.y + (dy / d) * p.spd, dx / d, dy / d); p.h = Math.atan2(dx, dy) / D2R; }
  }
}
function pedStep(p, nx, ny, ux, uy) {   // Z90: a step whose centre would enter an obstacle (fence, booth, building corner, tree) slides along it,
  // on the side towards the target; after 30 c of sliding the other side. Only the centre (0.03 b): walking along a wall stays as it
  // was (0.09 lined everyone up on one line and broke Z13 keep-right; it also pinned walkers in a 0.21 b gap — v55 review)
  const [qx, qy] = pushOutFixed(nx, ny, 0.03), ox = qx - nx, oy = qy - ny, o = Math.hypot(ox, oy); if (o < 1e-6) { p.slide = 0; p.slideT = 0; return [nx, ny]; }
  let tx = -oy / o, ty = ox / o; if (!p.slide) p.slide = tx * ux + ty * uy >= 0 ? 1 : -1; if (++p.slideT > 30) { p.slide = -p.slide; p.slideT = 0; }
  tx *= p.slide; ty *= p.slide; return pushOutFixed(p.x + tx * p.spd, p.y + ty * p.spd, 0.03);
}

function overlapFixed(V) {
  const o = obb(V), rad = o.hl + 0.1; let best = null;   // Z35: the deepest overlap, not the first in the list — a car grazing one
  for (const F of fixedNear(V.st.x - rad, V.st.y - rad, V.st.x + rad, V.st.y + rad)) {   // wall used to hide the next wall it was driving into (escape
    // through a map corner); AI-F1: the boxes round it in FIXED's order (grid.js) — the same box wins a tie
    if (V.t.boat && ((F.bridge != null && lowBridge(F.bridge)) || (PORTON && F.city && F.kind === 'rail'))) continue;   // v60: under the low bridge's railings (Z117 port: the town's)
    if (V.st.x + rad < F.x0 || V.st.x - rad > F.x1 || V.st.y + rad < F.y0 || V.st.y - rad > F.y1) continue;
    const m = V.bay && F === V.bay.F ? bayHit(V, o) : sat(o.poly, rectPoly(F), [[1, 0], [0, 1], o.f, o.r]);   // Z157: its own base — walls round its bay
    if (m && m.depth > 1e-6 && (!best || m.depth > best.m.depth)) best = { m, F };
  }
  return best;
}
const SINK = 60;   // M1 (OWN until K6): a vehicle whose centre is over open water sinks in 60 c; on foot you drown (swimming: K6)
function countWash(W) {   // M5: every AI car passing the car wash, with whether its trip took a detour (the trip log says why)
  const xr = VROADS[WASH.road]; for (const V of W.veh) { if (!V.ai || V.st.x < xr - ROAD / 2 || V.st.x > xr + ROAD / 2) continue; const py = V.prev ? V.prev[1] : V.st.y;
    if ((py - WASH.lineY) * (V.st.y - WASH.lineY) < 0) W.washLog.push({ c: W.cycle, uid: V.uid, d: V.ai.d, detour: !!(V.ai.trip && V.ai.trip.via.some((v) => v[3])), commute: !!(V.ai.trip && V.ai.trip.commute) }); if (W.washLog.length > 2000) W.washLog.shift(); }
  if (W.washLog.length > 500) W.washLog.shift();
}
function stepWater(W) {   // the vehicles in the water (once a cycle); MP1 S6: each player's own part in playerWater
  for (const V of W.veh) {
    if (V.t.boat) continue;   // K6: boats float
    if (V.sinkT == null && !V.air && !V.flewOff && V.st.v > 0.08 && V.prev && inWater(V.st.x, V.st.y) && !inWater(V.prev[0], V.prev[1])) {   // Z97 (OWN): off the quay at speed
      V.air = { t: 0, T: Math.round(3 + 6 * V.st.v), water: true }; V.flewOff = true; continue; }   // it flies on and drops a level (the quay is one up, Z46), then sinks
    if (V.sinkT == null && !V.air && (inWater(V.st.x, V.st.y) || drawWater(W, V.st.x, V.st.y))) {   // M3: the open gap of the drawbridge is water too
      V.sinkT = 0; V.state = 'wreck'; V.flameT = 0; V.burnT = 0; V.alarmT = 0; V.stuckGas = false; if (V.ai) { lockDrop(W, V); V.ai = null; } W.sfx.push({ type: 'splash' });
      const D = W.players.find((Q) => !Q.foot && V === Q.car && !Q.dead); if (D) startSwim(W, V.st.x, V.st.y, V.st.heading, D); /* K6: you get out of the sinking car and swim */ else event(W, 'hit',
        `${V.t.name.split(' ')[0]} wpadło do rzeki`); }
    if (V.sinkT != null && V.sinkT < SINK) { V.sinkT++; V.st.v *= 0.85; V.st.w = 0; }
  }
  for (const P of W.players) playerWater(W, P);
  if (CITY) { cityWaterPeds(W); if (W.buoys) stepBuoys(W); }   // Z134: once a step in the town; Z117 port: the mouths' buoys
}
function playerWater(W, P) {   // S6: a player who walked into the water swims
  if (P.foot && !P.dead && !P.entering && !P.foot.swim && (inWater(P.foot.x, P.foot.y) || drawWater(W, P.foot.x, P.foot.y))) { startSwim(W, P.foot.x, P.foot.y, P.foot.heading, P);
    } stepSwim(W, P);   // K6: swimming instead of instant drowning
}
function wallStep(W, V) {   // one vehicle against the buildings (MP3: also the guest's own predicted car)
  if (V.st.v < 1e-4 && !(V.st.w)) return;
  // sweep the cycle's movement in steps of ≤ 0.08 block, so a fast car meets the wall's face instead of tunnelling into it
  const [x1, y1] = [V.st.x, V.st.y], [x0, y0] = V.prev || [x1, y1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.08));
  for (let k = 1; k <= n; k++) {
    V.st.x = x0 + (x1 - x0) * k / n; V.st.y = y0 + (y1 - y0) * k / n;
    let hit = overlapFixed(V), it = 0;
    if (!hit) continue;
    if (V.prevH != null && Math.abs(V.st.heading - V.prevH) > 0.01) { V.st.heading = V.prevH; V.st.phi = V.st.heading + wrap(V.st.phi - V.st.heading); hit = overlapFixed(V);
      }   // Z8: no rotating into walls
    while (hit && it++ < 3) { V.st.x += hit.m.n[0] * (hit.m.depth + 1e-4); V.st.y += hit.m.n[1] * (hit.m.depth + 1e-4); hitFixed(W, V, hit.m.n, hit.F.kind); hit = overlapFixed(V); }
    break;
  }
}
function collideWorld(W) {
  for (const V of W.veh) wallStep(W, V);
  stepLayers(W);   // Z107: who is on the viaduct and who under it
  for (let a = 0; a < W.veh.length; a++) for (let b = a + 1; b < W.veh.length; b++) {
    const A = W.veh[a], B = W.veh[b]; if (A.sinkT != null || B.sinkT != null || A.air || B.air || !A.t.boat !== !B.t.boat || (A.crush && A.crush.by === B) || (B.crush && B.crush.by === A)) continue;   // under water / in the air / K34: under the roller's drum (it climbs on, no shove)
    if (A.st.v < 1e-4 && B.st.v < 1e-4) continue;
    if (apart(A, B)) continue;   // Z107: a level apart (on the viaduct and under it)
    if (Math.hypot(A.st.x - B.st.x, A.st.y - B.st.y) > (A.t.L + B.t.L) / 2 + 0.1) continue;
    const oa = obb(A), ob = obb(B), m = sat(oa.poly, ob.poly, [oa.f, oa.r, ob.f, ob.r]);
    if (m) hitVehicles(W, A, B, m);
  }
  for (const V of W.veh) { let hit = overlapFixed(V), it = 0;   // Z35: a car shoved by another car never ends up inside a wall or past the map edge
    while (hit && it++ < 4) { V.st.x += hit.m.n[0] * (hit.m.depth + 1e-4); V.st.y += hit.m.n[1] * (hit.m.depth + 1e-4); hit = overlapFixed(V); } }
}
function pushOutList(L, x, y, r, M) {   // Z35: a centre inside a box leaves by the nearest face (it used to jump to the top face: 3 b past the map edge)
  const sx = x, sy = y;   // AI-F1: M > 0 — over the boxes near (grid.js); null once a push carried the point M b off, past their reach
  for (const F of L) {
    const cx = clamp(x, F.x0, F.x1), cy = clamp(y, F.y0, F.y1), d = Math.hypot(x - cx, y - cy);
    if (d >= r) continue;
    if (d > 1e-6) { x = cx + (x - cx) / d * r; y = cy + (y - cy) / d * r; } else { const m = [x - F.x0, F.x1 - x, y - F.y0, F.y1 - y], k = m.indexOf(Math.min(...m));
      if (k === 0) x = F.x0 - r; else if (k === 1) x = F.x1 + r; else if (k === 2) y = F.y0 - r; else y = F.y1 + r; }
    if (M && (Math.abs(x - sx) > M || Math.abs(y - sy) > M)) return null;
  }
  return [x, y];
}
function pushOutFixed(x, y, r) {   // AI-F1: the same pushes in the same order as over all of FIXED (a far one cannot reach a point kept within 1 b)
  return pushOutList(fixedNear(x - r - 1, y - r - 1, x + r + 1, y + r + 1), x, y, r, 1) || pushOutList(FIXED, x, y, r, 0);
}
function pushOutCircle(x, y, r, W, lay) {   // the player on foot against buildings and vehicles; walls last, so a car can never shove you through one
  [x, y] = pushOutFixed(x, y, r);   // (v116: lay — your layer; in the town a car a level apart, on a flyover or under it, passes)
  for (const V of W.veh) { if (CITY && lay != null && apartAt(V, x, y, lay)) continue; const o = obb(V), c = pedContact(W, V, o, { x, y }); if (c) { x += c.n[0] * c.depth; y += c.n[1] * c.depth; } }
  x = clamp(x, r, WW - r); y = clamp(y, r, WH - r);   /* never past the map edge (an empty car coasting to the edge shoved a knocked-down player out, K29 chaos) */
  return pushOutFixed(x, y, r);
}
const blockedAt = (W, x, y, r, self) => x < r || y < r || x > WW - r || y > WH - r || FIXED.some((F) => x > F.x0 - r && x < F.x1 + r && y > F.y0 - r && y < F.y1 + r)
  || W.veh.some((V) => V !== self && pedContact(W, V, obb(V), { x, y }));
const WALK = 0.063, WALK_BACK = 0.033, TURN = 16;   // on foot (notebook H8)
function keepOffRamps(W) {   // a person on the raised part of a ramp goes to its nearest edge: under the deck, past a side wall, or down the ramp
  for (const p of W.peds) { if (['walk', 'cross', 'idle', 'chat', 'gawk', 'panic', 'ice'].includes(p.mode) && inWater(p.x, p.y)) {   // v60: and a walker
      // nudged over the quay edge by a later push of the cycle goes back to the bank (M1: nobody walks into the river; knocked in, K6, they swim)
      p.y = p.y - RIVER.y0 < RIVER.y1 - p.y ? RIVER.y0 - 0.02 : RIVER.y1 + 0.02; }
    if (p.mode === 'dead' || p.mode === 'carried' || p.viaUp || p.viaDn || !rampUp(p.x, p.y)) continue; if (CITY) { flyOff(p); continue; } const s = Math.sign(p.y - VIA.y), H = ROAD / 2;
    const opts = [[p.x, VIA.y + s * (H - 0.01)], [VIA.x - H - 0.2, p.y], [VIA.x + H + 0.2, p.y], [p.x, VIA.y + s * (H + LEVEL.ramp * 0.75 + 0.01)]];
    const [x, y] = opts.reduce((a, b) => (Math.hypot(b[0] - p.x, b[1] - p.y) < Math.hypot(a[0] - p.x, a[1] - p.y) ? b : a)); p.x = x; p.y = y; } }
const viaNS = (h) => Math.abs(Math.cos(h * D2R)) > 0.7;   // Z107: layers for the viaduct — onto a ramp you are up; in the crossing you keep the
// level you came in on; the railings hold you on the deck; from under the deck towards a ramp you hit its end
function viaHold(o, x, y, hw, setX, stop) {
  if (o.lay && inViaSquare(x, y)) { const lo = VIA.x - ROAD / 2 + hw, hi = VIA.x + ROAD / 2 - hw; if (x < lo || x > hi) { setX(clamp(x, lo, hi)); stop(0.6); } } }
function layerStep(W, V, mine) {   // one vehicle at the viaduct (MP3: also the guest's own predicted car — mine)
  const st = V.st; if (V.t.boat || V.sinkT != null) return; if (CITY) { flyLayer(W, V, mine); return; }   // v116: the town's flyovers (flyover.js)
  if (viaStep(V, st.x, st.y, viaNS(st.heading))) { st.y = clamp(st.y, VIA.y - ROAD / 2, VIA.y + ROAD / 2); st.v = 0; V.viaSq = true; }
  // (AI and police slide along the railing: stopped dead they never turned back)
  viaHold(V, st.x, st.y, Math.abs(Math.sin(st.heading * D2R)) * V.t.L / 2 + Math.abs(Math.cos(st.heading * D2R)) * V.t.W / 2 + 0.03, (x) => { st.x = x; },
    (k) => { st.v *= (mine ?? W.players.some((Q) => V === Q.car && !Q.foot)) ? k : 0.95; });
}
function stepLayers(W) {   // (MP1 S8: every player — and none)
  for (const V of W.veh) layerStep(W, V);
  for (const P of W.players) footLayerStep(P.foot); }
function footLayerStep(f) {   // a player on foot at the viaduct (MP3: also the guest's predicted walk)
  if (!f || f.roof || f.stair || f.ride) return; if (CITY) { flyFoot(f); return; } if (viaStep(f, f.x, f.y, viaNS(f.heading))) { f.y = clamp(f.y, VIA.y - ROAD / 2, VIA.y + ROAD / 2); f.viaSq = true; }
  viaHold(f, f.x, f.y, 0.12, (x) => { f.x = x; }, () => {}); }
function playerIn(W, c, P) {   // MP1 S6: one player's part before the vehicles move — getting in, the crane, arrested or down, walking;
  // → the control his car gets this cycle
  if (P.cuff) cuffPress(W, P, c); if (P.entering) {   // Z149: cuffs; Z3/Z4: walk to the driver's door (right side; cars near the middle, buses at the front — REF door positions),
    // open it, climb in. With the player beside a car this adds up to the 33 cycles measured in S1; a carjack adds the pull-out.
    const e = P.entering, V = e.V, a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)];
    const fw = V.t.door ?? 0.05, at = (k) => [V.st.x + r[0] * k * sd + f[0] * fw, V.st.y + r[1] * k * sd + f[1] * fw], sd = V.t.W / 2 + 0.12;
    if (!e.side) e.side = blockedAt(W, ...at(1), 0.1, V) && !blockedAt(W, ...at(-1), 0.1, V) ? -1 : 1;   // Z35: driver's door against a wall → the other door (OWN)
    const door = at(e.side);
    const dx = door[0] - P.foot.x, dy = door[1] - P.foot.y, d = Math.hypot(dx, dy);
    const mv = !!(c.throttle || c.back || c.steer); e.walkT = (e.walkT || 0) + (e.phase === 'walk' ? 1 : 0);   // Z41: a fresh move key or 3 s of chasing ends it
    if (e.phase === 'walk' && ((mv && e.mv === false) || e.walkT > 60)) { P.entering = null; P.foot.walking = false;
      event(W, 'door', mv ? 'przerywasz wsiadanie' : V.st.v > 0.02 ? 'auto odjechało' : 'nie dojdziesz do drzwi'); c = { ...c }; }
    else if (e.phase === 'walk') { e.mv = mv; if (d > 0.04) { const s = Math.min(d, WALK); [P.foot.x, P.foot.y] = pushOutFixed(P.foot.x + dx / d * s, P.foot.y + dy / d * s, 0.1);
      P.foot.heading = Math.atan2(dx, dy) / D2R; P.foot.walking = true; }
      else { e.phase = 'door'; e.t = e.jack ? 14 : 10; P.foot.walking = false; W.sfx.push({ type: 'carry' }); } }
    else if (e.phase === 'door') { P.foot.x = door[0]; P.foot.y = door[1]; P.foot.heading = V.st.heading - 90 * e.side; if (--e.t <= 0) { if (e.jack) { carjackDriver(W, V, P); P.score += 100;
      W.popups.push({ x: V.st.x, y: V.st.y, txt: '+100', t: 34 }); } e.phase = 'climb'; e.t = e.jack ? 8 : 10; } }
    else if (e.phase === 'climb') { if (V.driverDead) { V.driverDead = false; W.bodies.push({ x: P.foot.x, y: P.foot.y, h: V.st.heading + 90, col: 'p3' }); event(W, 'door',
      'wyciągasz ciało kierowcy'); } P.foot.x += (V.st.x - P.foot.x) * 0.25; P.foot.y += (V.st.y - P.foot.y) * 0.25; if (--e.t <= 0) { P.car = V; P.foot = null;
        P.entering = null; V.st.delta = 0; V.st.spin = 0; copTaken(W, V, P); } }   // (Z182: V.cop = null — an empty police car's dispatcher calls it)
    if (P.entering && Math.hypot(V.st.x - (P.foot ? P.foot.x : 0), V.st.y - (P.foot ? P.foot.y : 0)) > 3) { P.entering = null; event(W, 'door', 'auto odjechało'); }
    if (P.entering) c = { throttle: 0, brake: 0, steer: 0, back: 0 };
  }
  if (P.crane) { if (!P.foot || P.dead || P.busted) { P.crane = false; if (W.magnet) W.magnet.manual = null; } else { craneInput(W, c);
    c = { throttle: 0, brake: 0, steer: 0, back: 0, fire: 0, next: 0, prev: 0 }; } }   // Z62
  if (P.gadget) c = gadgetIn(W, c, P); if (P.busted) c = { throttle: 0, brake: 1, steer: 0, back: 0, fire: 0, next: 0, prev: 0 };   // Z189: a gadget; S5: arrested
  if (P.foot && (P.foot.down > 0 || P.dead)) { if (P.foot.down > 0) P.foot.down--; c = { throttle: 0, brake: 0, steer: 0, back: 0, fire: 0, next: 0, prev: 0 }; }   // Z22: knocked down
  if (P.foot && P.foot.slide) { const f = P.foot; [f.x, f.y] = pushOutCircle(f.x + f.slide[0], f.y + f.slide[1], 0.1, W); f.slide = f.slide.map((q) => q * 0.8);
    if (Math.hypot(...f.slide) < 0.003) f.slide = null; }   // K39: rolling after the jump
  if (P.foot && !P.entering && !P.foot.step && !P.foot.ride) walkStep(W, P, c);   // (v118: in a train you ride, rail.js)
  return c;
}
function walkStep(W, P, c) {   // one step of a player walking (MP3: also the guest's predicted walk): turning, sprint, the hop, the push out
  const f = P.foot; f.turnT = c.steer ? (f.turnT || 0) + 1 : 0; f.heading += c.steer * Math.min(TURN, 4 * f.turnT);   // Z28: a tap turns 4°, holding ramps to the measured 16°/c
  if (f.scoot && (f.down > 0 || f.swim || f.roof || f.fall)) dropScooter(W);   // Z58: knocked down, in the water, up a roof: it is left lying
  if (f.stam == null) f.stam = SPRINT.max;   // Z91 (OWN): sprint (Shift) on stamina; jump (space on foot) — over a bonnet, a bin, a crate (Z98)
  const bag = !!(W.bag && W.bag.holder === ptok(P));   // D3 (OWN): with the bag you do not sprint — the chaser can catch you
  if (bag && c.sprint && c.throttle && !f.bagHint) event(W, 'door', 'z torbą nie sprintujesz', P.id); f.bagHint = bag && !!c.sprint;
  const sprint = !!c.sprint && !!c.throttle && !bag && !f.swim && !f.scoot && !f.roof && f.stam > (f.sprinting ? 0 : SPRINT.min); f.sprinting = sprint;
  f.stam = clamp(f.stam + (sprint ? -SPRINT.use : SPRINT.back), 0, SPRINT.max);
  if (c.jump && !f.jumpPrev && !f.hop && !f.swim && !f.roof && !f.climb && !f.stair && !f.fall && !f.scoot) { f.hop = { t: 0, T: HOP.T, v: Math.max(HOP.v,
    c.throttle ? WALK * (sprint ? SPRINT.k : 1) : 0) };
    W.sfx.push({ type: 'hop' }); }
  f.jumpPrev = !!c.jump;
  let step = (c.throttle ? WALK * (f.scoot ? SCOOT.spd / WALK : 1) : c.back ? -WALK_BACK : 0) * (f.swim ? SWIM.spd : 1) * (sprint ? SPRINT.k : 1);   // K6: slow in the water
  if (f.hop) { step = f.hop.v; if (++f.hop.t >= f.hop.T) { f.hop = null; [f.x, f.y] = pushOutCircle(f.x, f.y, 0.1, W); } }   // landing: out of whatever you came down on
  f.walking = step !== 0; if (f.stair) { stepStairs(W, f, c); step = 0; }   // Z104: on the fire escape
  if (step && !f.climb && !f.fall) { const nx = f.x + step * Math.sin(f.heading * D2R), ny = f.y + step * Math.cos(f.heading * D2R);
    // Z20: on the roofs the parapet holds you; on a ladder you only climb
    if (step > 0 && autoLadder(W, f, nx - f.x, ny - f.y)) { /* Z48: up or down the fire escape */ } else if (f.roof) roofStep(f, nx, ny); else if (f.swim) [f.x, f.y] = swimStep(W, nx, ny, P);
      else [f.x, f.y] = pushOutCircle(nx, ny, 0.1, f.hop ? { veh: [] } : W, f.lay); }   // (in the air: over the cars)
}
function playerOut(W, P) {   // MP1 S6: one player's part after the world moved — the punch timer, health, the respawn
  if (P.punchT > 0) P.punchT--;
  if (!P.wanted && P.hp < 100 && W.cycle % COPGUN.regen === 0) P.hp++;   // D32 (OWN): health comes back while nobody hunts you
  if (P.dead > 0 && --P.dead === 0) {   // Z34: back on foot on a safe pavement spot nearby (respawn: OWN)
    const at = posOf(W, P), s = safeSpot(W, at.x, at.y);
    const hd = Math.abs(s.y - (RIVER.y0 + RIVER.y1) / 2) < 4 ? (s.y < RIVER.y0 ? 180 : 0) : P.foot ? P.foot.heading : at.heading;   // M1: by the river you come back facing away from it
    P.foot = { x: s.x, y: s.y, heading: hd, walking: false, down: 0 }; P.deathCause = null; P.hp = 100;   // D32: full health again
    P.wanted = 0; P.roadblock = false; copsHome(W, P);   // S5: any reset → level 0 (Z150: only his own police go home — police_fair.js)
    event(W, 'door', 'wracasz do gry pieszo na chodniku obok (respawn: założenie)', P.bot ? P.id : undefined); }
    // (Z125: a bot's comeback calls off only its own police and is told to it alone)
}
const NOCTL = { throttle: 0, brake: 0, steer: 0, back: 0, fire: 0, next: 0, prev: 0 };
function doorPresses(W, cmds) {   // MP1 S6: the door key is a counter in a player's control (a press = it changed); the presses of one cycle are
  // settled in order — the one nearer a vehicle first (then the lower id), so of two players at one car the nearer gets in and the other hears "Zajęte"
  const pr = []; for (const P of W.players) { const k = cmds[P.id] && cmds[P.id].door; if (k == null) continue;
    if (P.doorSeen == null) P.doorSeen = k; else if (k !== P.doorSeen) { P.doorSeen = k; pr.push(P); } }
  const gap = (P) => { const q = posOf(W, P); return Math.min(...W.veh.map((V) => Math.hypot(V.st.x - q.x, V.st.y - q.y) - V.t.L / 2), 99); };
  pr.sort((a, b) => gap(a) - gap(b) || a.id - b.id); for (const P of pr) { const m = door(W, P); if (m) event(W, 'door', m, P.id); }
}
function tick(W, c) {   // MP1 S6: c — the first player's control (as before) or { players: { id: control } } for several
  const cmds = c && c.players ? c.players : W.players[0] ? { [W.players[0].id]: c } : {}, cs = {};   // Z232: nobody or no input
  doorPresses(W, cmds);   // S6: the door key as a counter, settled inside the step
  for (const P of W.players) cs[P.id] = playerIn(W, cmds[P.id] || k1Keys(W, P) || NOCTL, P);   // (AI-B3: the courier's rival bots press their own)
  for (const P of W.players) stepRoofs(W, P);
  idmSnap(W); stepDraw(W); stepFerry(W); stepBreak(W);   /* K7: glass and gate give way before the cars move */   // K5: the ferry moves its riders before the cars move
  W.veh.forEach((V, i) => {
    const D = W.players.find((Q) => !Q.foot && V === Q.car), driven = !!D, p = engineParams(PARAMS[V.t.p], engineOf(V)), jacked = W.players.some((Q) => Q.entering && Q.entering.V === V);
    V.prev = [V.st.x, V.st.y]; V.prevH = V.st.heading;   // every vehicle, rails too: a stale 'prev' made the wall sweep teleport a rejoined car
    if (!driven && !jacked && V.ai && V.state !== 'wreck' && railStep(W, V)) return;   // traffic on rails
    if (!driven && V.st.v < 1e-4 && !V.st.w && !(V.ai && V.ai.rejoin && !V.ai.hit) && !copSteps(V) && !V.stuckGas && !V.roller && !V.boat) return;
    const ctl = !driven && V.ai && V.ai.rejoin && !V.ai.hit && V.state !== 'wreck' ? aiControl(W, V) : !driven && V.cop && V.state !== 'wreck' ? copControl(W, V)
      : !driven && V.stuckGas && V.state !== 'wreck' ? { throttle: 1, brake: 0, steer: 0, back: 0 } : !driven && V.roller && V.state !== 'wreck' ? rollerControl(W, V) : !driven && V.boat && V.state !== 'wreck' ? boatControl(W, V) : null;   // K37: a dead driver's foot on the pedal; K33: the roller crew
    const bx = V.st.x, by = V.st.y, bh = V.st.heading, cc = driven && V.state !== 'wreck' && !D.dead && !D.busted && !V.air ? cs[D.id] : ctl || { throttle: 0, brake: V.ai ? 1 : 0, steer: 0, back: 0 };
    const s0 = V.st; V.st = V.t.boat ? stepBoat(V.st, cc, V.t.bk) : stepPlanar(V.st, cc, p);
    if (V.t.boat) keepAfloat(V, bx, by, bh, W); else if (driven) burnStep(V, cc, s0, W);   // Z130 /* K6: a boat stays on the water; Z94: its own handling */
    if (V.st.w) { V.st.heading += V.st.w; V.st.w *= 0.82; if (Math.abs(V.st.w) < 0.02) V.st.w = 0; }
  });
  keepOnDeck(W);   // K5: rails and raised ramps
  for (const V of W.veh) {
    if (V.chainT && --V.chainT === 0) explode(W, V, 'chain', V.chainBy == null ? null : playerById(W, V.chainBy));   // S5.3; Z123: nobody's
    if (V.flameT > 0) V.flameT--; if (V.burnT > 0) V.burnT--;
    if (V.state === 'wreck') V.st.v *= 1 - DMG.wreckDrag;
    const burning = V.flameT > 0 || V.burnT > 0;
    if ((V.state === 'smoke' || burning) && W.cycle % (V.flameT > 0 ? 1 : burning ? 2 : 3) === 0) {
      const a = V.st.heading * D2R; W.smoke.push({ x: V.st.x + Math.sin(a) * V.t.L * 0.2, y: V.st.y + Math.cos(a) * V.t.L * 0.2, t: 0, fire: burning, big: V.flameT > 0, s: W.R() }); }
  }
  W.smoke = W.smoke.filter((q) => (q.t++, q.y += 0.012, q.x += 0.008, q.t < (q.fire ? 18 : 40)));
  W.blasts = W.blasts.filter((b) => ++b.t < 16);
  W.gibs = W.gibs.filter((q) => { q.x += q.vx; q.y += q.vy; q.vx *= 0.82; q.vy *= 0.82; if (++q.t < 14) return true; W.bodies.push({ x: q.x, y: q.y, h: q.t * 37, col: q.col, kind: 'bit', t0: W.cycle }); return false; });   // K38
  W.sparks = W.sparks.filter((s) => (s.x += s.vx, s.y += s.vy, s.vx *= 0.75, s.vy *= 0.75, ++s.t < 9));   // K23
  { const near = new Map();   // S6: every player hears the nearest alarm
    for (const V of W.veh) if (V.alarmT > 0) { if (V.state === 'wreck') { V.alarmT = 0; continue; } V.alarmT--;
      for (const P of W.players) { const me = posOf(W, P), d = Math.hypot(V.st.x - me.x, V.st.y - me.y); if (d < 10 && !(d >= (near.get(P.id) ?? 10))) near.set(P.id, d); } }
    if (W.cycle % 10 === 0) for (const [id, d] of near) W.sfx.push({ type: 'alarm', d, to: id }); }
  if (W.shake > 0) W.shake--; for (const P of W.players) playerOut(W, P);
  collideWorld(W);
  stepProps(W);
  if (!W.city || W.footy) stepPitch(W);   // v64: the classic estate's features (a data map has none of them yet: W.city; Z117 slice 11: its pitch)
  if (!W.city) stepFields(W);
  if (!W.city) stepCannon(W);   // K25: the fire engine's water cannon
  if (!W.city) stepWash(W);
  stepLeaves(W);
  stepWater(W);   // Z134: in the town too (water_city.js) — before, cars drove on its river
  stepTraffic(W);   // (v65: the town has traffic too)
  for (const P of W.players) stepHorn(W, cs[P.id], P);
  if (!W.city) stepStops(W);
  if (!W.city) stepIce(W);
  if (!W.city) stepServices(W); else if (W.bases) stepTownGates(W);   // Z117 slice 10: the town's doors and depot (gates.js)
  if (!W.city) stepTow(W);
  if (!W.city) stepSweep(W);
  if (!W.city) garbRound(W);
  if (!W.city) stepCement(W); else if (ROADJOB.on) stepRoadJobs(W);   // K31: cracks, repair calls, the crew; Z192: the town's road works (crews.js)
  if (!W.city) stepConcrete(W);   // K36/K35: the mixer, fresh concrete
  if (!W.city) stepBusker(W);
  if (!W.city) countWash(W);
  if (!W.city) stepCargo(W);
  if (!W.city) stepForks(W);
  if (!W.city) stepSurface(W);
  stepPeds(W); if (FENCE.on || HEDGE.on) fenceWalk(W);   // Z191, Z227: a standing garden fence or hedge holds walkers (breakable.js)
  separatePeds(W);   // Z13: walkers keep apart, pass on the right
  stepReact(W); if (W.squares) stepSquares(W); if (W.courts) stepCourts(W);   // Z88: chats, gawkers; Z117: on a square (squares.js); Z190: seats, couples (deptak.js)
  stepScooters(W);   // K14: riders weave round people after they have all moved
  stepDogs(W);   // K15: after the owner has walked, so the leash holds exactly
  if (!W.city) stepCourier(W);   // K1: the bag follows its holder; rounds
  if (!W.city) stepPhones(W);   // K3: ringing booths, tips that age
  W.veh.forEach((V) => { if (V.sinkT == null && !V.t.boat) vehicleVsPeds(W, V, W.players.some((Q) => !Q.foot && V === Q.car)); });
  keepOffRamps(W);   // Z107: after every push of the cycle (crowd, cars) nobody is left up on a viaduct ramp
  if (CITY) railPeds(W);   // v118: … and nobody inside a pillar of the rail (rail.js)
  stepRide(W);   // K27: on the rear step
  for (const P of W.players) if (P.foot && !P.foot.roof && !P.foot.ride && !P.foot.climb && !P.foot.fall && !P.foot.hop && !(P.foot.stair && P.foot.z > 0.3))
    for (const V of W.veh) if (V.sinkT == null && V !== P.foot.step && !V.t.boat) vehicleVsPlayer(W, V, P);   /* Z20: no car reaches the roofs */
  stepCarried(W);
  stepCrush(W);   // K34: a roller climbing onto a car
  stepCarFire(W);   // Z83: cars on fire
  if (!W.city) stepMagnet(W);   // K26: the scrapyard magnet (after the vehicles moved: what it holds stays under it)
  stepPolice(W);   // Z117: in the town too (police_city.js)
  stepCrates(W);   // S2b: crates and shots are the world's (timers and flight every cycle)
  for (const P of W.players) if (!P.dead && !P.entering && !P.busted) stepWeapons(W, cs[P.id], P);
  stepShots(W);
  W.respawn = W.respawn.map((t) => t - 1);
  while (W.respawn.length && W.respawn[0] <= 0) {
    W.respawn.shift();
    const me = posOf(W), idx = W.peds.findIndex((q) => q.mode === 'dead');
    if (idx >= 0) W.peds[idx] = spawnPed(W, W.R, W.peds[idx].col, false, [me.x, me.y]);
  }
  W.popups = W.popups.filter((q) => --q.t > 0);
  W.flashes = W.flashes.filter((q) => (q.a *= 0.7, --q.t > 0));
  for (const P of W.players) { const me = P.foot ? null : P.car.st; P.cam = stepCamera(P.cam, me || (CITY && railCam(W, P)) || { v: 0, phi: 0 }); }   // (v118: rail.js)
  W.cycle++; W.hour = hourOf(W.cycle); k1Think(W);   // AI-F4 (D30): the day's clock (dayclock.js); AI-B3: the rival bots decide their next keys
}
const BAIL = { walk: 0.05, keep: 0.5, down0: 20, downV: 150, kill: 0.35 };   // K39 (OWN): below 0.05 a normal exit (as before)
function door(W, P = W.players[0]) { if (P.cuff) return P.busted ? null : 'W kajdankach — wal SPACJĘ, żeby się wyrwać.';   // Z149: no way out of cuffs (in custody: silence)
  if (P.entering) { if (P.entering.phase === 'walk') { P.entering = null; P.foot.walking = false; return 'Przerywasz wsiadanie.'; } return 'Już wsiadasz.'; }   // Z41
  { const k = P.foot && !P.foot.roof && craneDoor(W, P); if (k) return k; }   // Z62: the crane operator's cabin
  if (P.foot && P.foot.scoot) { dropScooter(W); return 'Zsiadasz z hulajnogi.'; }   // Z58: on a scooter the door key gets you off, first
  { const l = P.foot && ladderDoor(W, P); if (l) return l; }   // Z20: a fire-escape ladder (on a roof the door key does nothing else)
  if (P.foot && answerPhone(W, P)) return 'Odbierasz telefon.';   // K3: by a ringing booth the door key answers it
  if (!P.foot) {
    const V = P.car, st = V.st, hd = st.heading * D2R;
    // Z35: the driver's door (right, the side you get in by); if a wall or another car is there, the other door, then behind, then in front (OWN)
    const sd = V.t.W / 2 + 0.2, ln = V.t.L / 2 + 0.2, f = [Math.sin(hd), Math.cos(hd)], rt = [Math.cos(hd), -Math.sin(hd)];
    const spot = [[sd, 0], [-sd, 0], [0, -ln], [0, ln]].map(([a, b]) => [st.x + rt[0] * a + f[0] * b, st.y + rt[1] * a + f[1] * b]).find(([x, y]) => !blockedAt(W, x, y, 0.1, V));
    if (!spot) return 'Drzwi zablokowane — nie ma jak wysiąść.';
    P.foot = { x: spot[0], y: spot[1], heading: st.heading, walking: false }; if (CITY) flyExit(P.foot, V); V.outBy = P.id; V.outC = W.cycle;   // v116: on a deck
    if (V.t.boat && CITY) { cityBoatExit(W, P, st); return null; }   // Z117 slice 7: off the boat onto a free quay (water_city.js)
    if (V.t.boat) { const q = [...(W.landings || []), ...(W.jetties || []).map((j) => ({ x: j.x, y: j.y > RIVER.y1 - 1 ? RIVER.y1 : RIVER.y0,
      side: j.y > RIVER.y1 - 1 ? 1 : -1 }))].find((l) => Math.abs(l.x - st.x) < 1.5 && Math.abs(l.y - st.y) < 1.2); if (q) { P.foot.x = q.x; P.foot.y = q.y + q.side * 0.45;
        } else startSwim(W, st.x, st.y, st.heading, P); return null; }   // K6: off a boat onto the quay (or into the water)
    [P.foot.x, P.foot.y] = pushOutCircle(P.foot.x, P.foot.y, 0.1, W, P.foot.lay);
    if (st.v > BAIL.walk) {   // K39 (OWN): jumping out of a moving car — you roll on with part of its speed and lie a while; too fast and it kills you; the car rolls on alone
      const [vx, vy] = velOf(st); P.foot.slide = [vx * BAIL.keep, vy * BAIL.keep]; P.foot.down = Math.round(BAIL.down0 + BAIL.downV * st.v); W.sfx.push({ type: 'knock' });
      if (st.v > BAIL.kill) playerDies(W, `wyskoczyłeś przy ${fmt(st.v, 2)} bl/c — za szybko (założenie: próg ${fmt(BAIL.kill, 2)})`);
      else event(W, 'door', `wyskakujesz z jadącego auta przy ${fmt(st.v, 2)} bl/c, auto jedzie dalej samo`);
    }
    return null;
  }
  const ride = stepToggle(W); if (ride) return null;   // K27: the garbage truck's rear step
  let best = null;
  W.veh.forEach((V, i) => { const d = Math.hypot(V.st.x - P.foot.x, V.st.y - P.foot.y) - V.t.L / 2; if (d < 0.7 && (!best || d < best.d) && !(CITY && apartAt(V, P.foot.x, P.foot.y,
    P.foot.lay))) best = { d, i }; });   // (v116: never a car a level apart — on a flyover over you or under it)
  if (!best) return scooterDoor(W) || 'Za daleko od pojazdu.';   // Z58: no car near — a scooter?
  if (W.veh[best.i].state === 'wreck') return 'To wrak.';
  { const V = W.veh[best.i]; if (W.players.some((Q) => Q !== P && ((!Q.foot && Q.car === V) || (Q.entering && Q.entering.V === V)))) return 'Zajęte.'; }   // S6, D9
  const T = W.veh[best.i], jack = !!T.ai; P.entering = { V: T, phase: 'walk', t: 0, jack };
  event(W, 'door', jack ? `wyciągasz kierowcę: ${T.t.name}` : `wsiadasz: ${T.t.name}`);
  return null;
}
