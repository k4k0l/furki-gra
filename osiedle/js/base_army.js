// @furki rank=900 core
// @furki export=ARMY,milState,stepBase,baseCrime
// furki — Z193 (Michał 5.12, reminded 17.12; D180–D184, OWN): the base's life (base.js: its layout and its people's places by the clock).
// The soldiers are people in green with helmets and automatic rifles (mode 'mil'): eight drill in a column round the parade ground and line up
// before the flag, a sergeant beside them, two sentries at the gate, two patrols along the wall — each walks to its place for this step. The base
// has its own alert, one per player (W.base.al), apart from the town's police (police.js crime: what is done inside the wall is the base's business):
// the alarm by Z276's rule (base_stealth.js: seen coming in through the gate or over the wall, a harm inside — a crime within the wall's 1 b,
// baseCrime — the tank or a truck taken before their eyes), and the barrier rammed — at once (v235's rule, „Stój!” and the alarm after 5 s
// inside, went with the switch BASESTEALTH, D363). On alarm the soldiers within STEALTH.engage (16 b) close in (never out through the wall: to
// the gate when you are outside), the nearest STEALTH.shooters fire bursts (STEALTH.gun: from 6 b, every 60 steps, 5 of your 100 health a hit)
// at you on foot or at your car — a tank shrugs them off. Out of the base for STEALTH.giveUp steps: the alarm is off.
// The tank (tank.js) stands by the hangar and drives its loop round the barracks every 2 minutes, at a walk, stopping for anything in its way; taken with the door key it is yours (6 shells). The trucks (olive, the white star in a
// circle on the canvas: view_base.js) come out of the hangar's roller door through the gate onto ulica Fabryczna as the town's traffic while
// somebody is within 26 b, one every 90 s; after 2 minutes out of sight a truck is gone home the long way and comes back later: born on its lane out
// of sight 8 b before the gate, it turns in and parks behind the door (gates.js 'in'). The soldiers live round the players as the town's people do
// (gone far off and unseen, back at their places when somebody comes within 30 b); out of everyone's sight and 40 b away the dead are cleared and a
// lost tank is back at its park. BASE.on = false: everything stands still (the cost's comparison).
Object.assign(VT, { MILTRUCK: { name: 'ciężarówka wojskowa', p: 'C', L: 1.5, W: 0.56, col: 'olive', m: 3, mil: true, drive: 'awd' } });
const ARMY = { close: 4.5, run: 0.07, walk: 0.05, stuck: 200, far: LIFE.P['baza-strata'].ring[0], every: 50, appear: 30,
  tank: { v: 0.025, first: 900, every: 2400, shells: 6, turn: 2, look: 0.35, sweep: 25 },
  truck: { first: 400, every: 1800, away: 2400, near: 26, lead: 8, gap: 300, cruise: 0.11 }, pool: { wake: LIFE.P.baza.ring[0] },   // (Z276: the motor pool awake within 32 b)
  bar: 0.05, smash: 1200,
  say: { fire: 'Alarm w jednostce wojskowej — żołnierze otwierają ogień!',
    tank: 'Ukradłeś czołg z jednostki wojskowej!', bar: 'Taranujesz szlaban jednostki wojskowej!', hit: 'żołnierz cię trafił', dead: 'zastrzelony przez żołnierzy jednostki wojskowej',
    out: 'ciężarówka wojskowa wyjeżdża z jednostki', back: 'ciężarówka wojskowa wraca do jednostki' } };
const milDriven = (W, V) => W.players.some((Q) => (!Q.foot && Q.car === V) || (Q.entering && Q.entering.V === V));
const milAl = (W, P) => (W.base.al[P.id] = W.base.al[P.id] || { lv: 0, t: 0, calm: 0 });
function baseWorld(W, mk) {   // world_city.js newCityWorld: the trucks' door in the hangar, the tank at its park, the soldiers at their places
  if (!MILBASE) return; const D = MILBASE.D, [px, py, ph] = D.tank.park; W.bases = W.bases || {};
  const G = cityBase(W, 'mil', { kind: 'mil', F: MILBASE.hangar, gx: D.gate.x, face: D.gate.side, units: ['MILTRUCK'], name: 'JEDNOSTKA WOJSKOWA', go: ARMY.say.out });
  const T = { ...mk('TANK', px, py, ph), turret: 0, shells: ARMY.tank.shells, milT: { s: 0, run: false, stolen: false } }; W.veh.push(T);
  W.base = { al: {}, bar: 0, smashT: -1e9, tank: T, door: G, R: rng(193 + (W.seed || 0)), trucks: { home: D.trucks.n, next: ARMY.truck.first, list: [], back: 0, retT: 0 } };
  milGarrison(W); if (D.pool) poolWorld(W);
}
function milGarrison(W) { for (const [role, k] of MILROLES(MILBASE.D)) milSoldier(W, role, k, milDuty(role, k, W.cycle)); }   // all at their places of this step
function milSoldier(W, role, k, q) {   // one soldier at his place q
  const lot = MILBASE.lot || (MILBASE.lot = LOTS.find((l) => milIn((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2)) || LOTS[0]);
  const col = role === 'sarge' ? 'milS' : role === 'corp' ? 'milC' + k : role === 'rec' ? 'milR' : 'mil';   // (Z276: a recruit, a corporal of platoon k)
  W.peds.push({ x: q.x, y: q.y, h: q.h, spd: ARMY.walk, col, mode: 'mil', crew: 'mil', mil: { role, k, stuck: 0 }, lot, dir: 1, ci: 0,
    tx: q.x, ty: q.y, timer: 0, cool: 0, pid: (W.nextPid = (W.nextPid || 0) + 1) });
}
function milPeople(W) {   // every 10 steps: the soldiers live round the players as the town's people do (sim.js cityPeds lets one far off and unseen go) — a
  // missing one whose place is within 30 b of somebody and unseen is back at it (in step with the clock: nobody sees him come); the dead stay dead
  const have = new Set(W.peds.filter((p) => p.mil).map((p) => p.mil.role + p.mil.k)), nd = NEAR.d(W);   // (v283perfC: nd — NEAR.of's d to the bit, the players'
  // places taken once; a soldier born here moves nobody)
  for (const [role, k] of MILROLES(MILBASE.D)) { if (have.has(role + k)) continue; const q = milDuty(role, k, W.cycle);
    if (nd(q.x, q.y) < ARMY.appear && NEAR.out(W, q.x, q.y)) milSoldier(W, role, k, q); }
}
function milTarget(W, x, y, lv) {   // the nearest player on the base's alert (≥ lv) within reach of (x, y)
  let best = null;
  for (const P of W.players) { const A = W.base.al[P.id]; if (!A || A.lv < lv || P.dead || P.busted) continue; const q = posOf(W, P), d = Math.hypot(q.x - x, q.y - y);
    if (d > STEALTH.engage || (best && d >= best.d)) continue;
    best = { P, x: q.x, y: q.y, d, lv: A.lv, z: P.foot ? footZ(P.foot) : vehZ(P.car) }; }   // (Z276: under his rule the whole base closes in)
  return best;
}
function milAlarm(W, P, why) {   // the alarm for P (once told)
  const A = milAl(W, P); if (A.lv < 2) event(W, 'wanted', ARMY.say.fire + (why ? ` (${why})` : ''), P.id); A.lv = 2; A.calm = 0; A.t = 0;
}
function baseCrime(W, kind, x, y, P) {   // police.js crime: inside the wall (+1 b) it is the base's alarm, never the town's police
  if (!W.base || !BASE.on || !P || !milIn(x, y, 1)) return false; milAlarm(W, P, 'atak w jednostce'); return true;
}
// ---- the soldiers (sim.js stepSpecial)
function stepSoldier(W, p) {
  if (!BASE.on || !W.base) return true; const m = p.mil, T = milTarget(W, p.x, p.y, 1);
  if (T && T.lv >= 2) return milFight(W, p, T);
  if (T) { p.h = Math.atan2(T.x - p.x, T.y - p.y) / D2R; m.stuck = 0; return true; }   // the warning: they stop and look at you
  const q = milDuty(m.role, m.k, W.cycle), d = Math.hypot(q.x - p.x, q.y - p.y), v = m.role === 'rec' || m.role === 'corp' ? BASE.run.catch : ARMY.walk;   // (Z276: a runner keeps up)
  if (d <= v + 1e-9) { p.x = q.x; p.y = q.y; p.h = q.h; m.stuck = 0; return true; }   // at its place: in step with the clock
  milWalk(W, p, q.x, q.y, v);
  if (m.stuck > ARMY.stuck && NEAR.out(W, p.x, p.y)) { p.x = q.x; p.y = q.y; p.h = q.h; m.stuck = 0; }   // (wedged behind a building, unseen: at its place)
  return true;
}
function milWalk(W, p, x, y, v) {   // towards (x, y), round what stands in the compound (milRoute every 12 steps); m.stuck counts the steps with no way on
  const m = p.mil; if (W.cycle >= (m.wpT || 0)) { m.wp = milRoute(p.x, p.y, x, y); m.wpT = W.cycle + 12; }
  const [tx, ty] = m.wp || [x, y]; if (m.wp && Math.hypot(tx - p.x, ty - p.y) < 0.1) m.wpT = 0;   // (at the corner: the next leg)
  const ox = p.x, oy = p.y; runTo(p, tx, ty, v); [p.x, p.y] = pushOutFixed(p.x, p.y, 0.09);
  m.stuck = Math.hypot(p.x - ox, p.y - oy) < v * 0.3 && Math.hypot(x - p.x, y - p.y) > v ? m.stuck + 1 : 0;
}
const milFree = (x, y) => !fixedNear(x - 0.12, y - 0.12, x + 0.12, y + 0.12).some((F) => x > F.x0 - 0.12 && x < F.x1 + 0.12 && y > F.y0 - 0.12 && y < F.y1 + 0.12);
function milClear(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.1); for (let k = 1; k < n; k++) if (!milFree(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)) return false;
  return true; }   // a person's way between two points: nothing standing within 0.12 b of it
function milNodes() {   // the compound's open corners (once): 0.35 b off each corner of what stands inside, and which of them see which
  const B = MILBASE; if (B.nodes) return B.nodes; const I = B.I, pts = [];
  for (const F of B.parts) { if (F.mil === 'wall') continue; for (const [x, y] of [[F.x0 - 0.35, F.y0 - 0.35], [F.x1 + 0.35, F.y0 - 0.35], [F.x1 + 0.35, F.y1 + 0.35], [F.x0 - 0.35, F.y1 + 0.35]])
    if (x > I.x0 + 0.15 && x < I.x1 - 0.15 && y > I.y0 + 0.15 && y < I.y1 - 0.15 && milFree(x, y)) pts.push([x, y]); }
  return (B.nodes = { pts, see: pts.map((a) => pts.map((b) => milClear(a[0], a[1], b[0], b[1]))) });
}
function milRoute(x, y, tx, ty) {   // the first corner on the shortest way round (null: straight there)
  if (milClear(x, y, tx, ty) || !milIn(x, y)) return null; const N = milNodes(), n = N.pts.length, dist = new Array(n).fill(Infinity), from = new Array(n).fill(-1), done = [];
  N.pts.forEach(([a, b], i) => { if (milClear(x, y, a, b)) dist[i] = Math.hypot(a - x, b - y); });
  const end = N.pts.map(([a, b]) => milClear(a, b, tx, ty)); let best = -1, bestD = Infinity;
  for (;;) { let i = -1; for (let j = 0; j < n; j++) if (!done[j] && dist[j] < Infinity && (i < 0 || dist[j] < dist[i])) i = j; if (i < 0) break; done[i] = true;
    if (end[i]) { const d = dist[i] + Math.hypot(tx - N.pts[i][0], ty - N.pts[i][1]); if (d < bestD) { bestD = d; best = i; } }
    for (let j = 0; j < n; j++) if (!done[j] && N.see[i][j]) { const d = dist[i] + Math.hypot(N.pts[j][0] - N.pts[i][0], N.pts[j][1] - N.pts[i][1]);
      if (d < dist[j]) { dist[j] = d; from[j] = i; } } }
  if (best < 0) return null; let i = best; while (from[i] >= 0) i = from[i]; return N.pts[i];
}
function milFight(W, p, T) {   // the alarm: close in (the sentries hold their posts), never out through the wall — to the gate's inside while you are outside
  const B = MILBASE, I = B.I, G = B.gate, d = Math.hypot(T.x - p.x, T.y - p.y);
  if (p.mil.role !== 'sentry' && d > ARMY.close) { const inT = milIn(T.x, T.y), a = (p.pid % 7) * 0.9, sp = inT ? STEALTH.stand : 0;   // (each his own side of you)
    const tx = inT ? clamp(T.x + Math.cos(a) * sp, I.x0 + 0.3, I.x1 - 0.3) : G.x + (p.x < G.x ? -0.6 : 0.6);
    const ty = inT ? clamp(T.y + Math.sin(a) * sp, I.y0 + 0.3, I.y1 - 0.3) : G.y + (G.side === 'N' ? -0.7 : 0.7); milWalk(W, p, tx, ty, ARMY.run); }
  else if (p.mil.role !== 'sentry' && d < STEALTH.near && d > 1e-6) {   // Z276: too close to fire — back off to his distance first
    milWalk(W, p, clamp(p.x - (T.x - p.x) / d * STEALTH.stand, I.x0 + 0.3, I.x1 - 0.3), clamp(p.y - (T.y - p.y) / d * STEALTH.stand, I.y0 + 0.3, I.y1 - 0.3), ARMY.run);
    p.h = Math.atan2(T.x - p.x, T.y - p.y) / D2R; return true; }
  p.h = Math.atan2(T.x - p.x, T.y - p.y) / D2R; milShoot(W, p, T); return true;
}
function milLine(x0, y0, x1, y1) {   // a clear line of fire: no wall, building, box nor post on it (a bullet flies over the sandbags)
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.15);
  for (let k = 1; k < n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
    if (fixedNear(x - 0.02, y - 0.02, x + 0.02, y + 0.02).some((F) => F.mil !== 'bags' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1)) return false; }
  return true;
}
function milShoot(W, p, T) {   // a burst of three from his rifle every STEALTH.gun.every (60) steps, aimed with a little spread (the base's own numbers: W.base.R)
  const g = STEALTH.gun; if (T.d > g.range) return;   // Z276: only the nearest few of them fire at one player (W.base.fire)
  if (!(W.base.fire && W.base.fire[T.P.id] && W.base.fire[T.P.id].has(p.pid))) { p.gunT = Math.max(p.gunT ?? g.first, g.look); return; }
  if ((p.gunT = (p.gunT ?? g.first) - 1) > 0) return;
  if (!sameZ(pedZ(p), T.z) || !milLine(p.x, p.y, T.x, T.y)) { p.gunT = g.look; return; }
  p.burstN = ((p.burstN || 0) + 1) % g.burst; p.gunT = p.burstN ? g.gap : g.every;
  const a = Math.atan2(T.x - p.x, T.y - p.y) + (W.base.R() - 0.5) * 2 * g.spread * D2R, w = WEAPON.mg, fx = Math.sin(a), fy = Math.cos(a);
  W.shots.push({ x: p.x + fx * SHOT0, y: p.y + fy * SHOT0, vx: fx * w.speed, vy: fy * w.speed, left: g.range + 0.5 - SHOT0, w: 'mg', t: 0, high: false, by: 'mil', z: pedZ(p) });
  W.sfx.push({ type: 'shot', w: 'mg' }); stimEmit(W, 'shot', p.x, p.y, p.pid); W.flashes.push({ x: p.x + fx * 0.3, y: p.y + fy * 0.3, r: 0.5, a: 0.55, t: 2 });
}
function milBullet(W, s) {   // weapons.js stepShots: a soldier's bullet — STEALTH.gun.dmg (5) of your 100 health, a hit in a car (a tank: sparks only); it stops on a wall
  const g = STEALTH.gun;   // (Z276: 5 health a hit)
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || P.busted || P.entering || Math.hypot(f.x - s.x, f.y - s.y) > g.hitR || !sameZ(s.z, footZ(f))) continue;
    P.hp = Math.max(0, (P.hp ?? 100) - g.dmg); W.flashes.push({ x: f.x, y: f.y, r: 0.35, a: 0.6, t: 4 }); W.sfx.push({ type: 'knock' }); W.popups.push({ x: f.x, y: f.y, txt: '-' + g.dmg, t: 30 });
    if (P.hp <= 0) playerDies(W, ARMY.say.dead, P); else event(W, 'hit', `${ARMY.say.hit} — zdrowie ${P.hp}`, P.id); return true; }
  if (fixedNear(s.x - 0.01, s.y - 0.01, s.x + 0.01, s.y + 0.01).some((F) => F.mil !== 'bags' && s.x > F.x0 && s.x < F.x1 && s.y > F.y0 && s.y < F.y1)) return true;
  const q = W.peds.find((r) => r.mode !== 'dead' && r.mode !== 'burning' && !r.cop && !r.mil && Math.hypot(r.x - s.x, r.y - s.y) < 0.12);
  if (q) { kill(W, q, { st: { heading: Math.atan2(s.vx, s.vy) / D2R }, state: 'cop' }, 'pieszy trafiony kulą żołnierza'); return true; }   // not by you
  const V = W.veh.find((U) => U.state !== 'wreck' && sameZ(s.z, vehZ(U)) && pedContact(W, U, obb(U), { x: s.x, y: s.y })); if (!V) return false;
  W.sparks.push({ x: s.x, y: s.y, vx: -s.vx * 0.2, vy: -s.vy * 0.2, t: 0 }); if (V.t.tank) return true;   // armour
  V.hits = (V.hits || 0) + 1; if (V.hits >= DMG.hitsToExplode) explode(W, V, 'mil', null); else if (V.state === 'ok' && V.hits >= DMG.hitsToExplode / 2) V.state = 'smoke';
  return true;
}
// ---- the base's step (sim.js tick): the alert, the barrier, the tank, the trucks, the base filled up again
function stepBase(W) {
  if (!W.base || !BASE.on) return;
  for (const P of W.players) stealthWatch(W, P);   // Z276 (D218): his rule — seen sneaking in, or a harm inside
  milBarrier(W); milTank(W); if (W.base.door) milTrucks(W); if (taktC(W, 'army') % 10 === 0) milPeople(W); if (W.cycle % ARMY.every === 0) milUpkeep(W);
  if (W.base.pool) stepPool(W); if (MILBASE.D.heli) heliSolid(W); if (HELIL.on) heliLotWake(W); stealthStep(W);   // Z276: the motor pool, the helicopters, the harm
}
// ---- Z276 (D218): the motor pool — rows of trucks parked either side of the drive (base.pool), each enterable as any parked car; out of the world's
// list with nobody within ARMY.pool.wake b (dormant, as a farm's vehicles: wies.js stepFarm — no step's cost far off); one driven away or wrecked is
// the base's loss — a new one stands on its spot when nobody is near (milUpkeep)
const poolTruck = ([x, y, h], i) => ({ id: 'MILTRUCK', t: VT.MILTRUCK, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok',
  fireT: 0, pool: { i } });
function poolWorld(W) { const S = W.base.pool = { spots: [], dorm: [] };
  for (const [x, y, h, n, dy] of MILBASE.D.pool) for (let k = 0; k < n; k++) { const sp = [x, y + k * dy, h]; S.dorm.push(poolTruck(sp, S.spots.length)); S.spots.push(sp); } }
function stepPool(W) {   // every 10 steps: the pool's trucks wake when somebody comes near, go dormant when nobody is; one taken leaves the pool
  if (taktC(W, 'army') % 10) return; const S = W.base.pool, r = ARMY.pool.wake, cx = (MILBASE.O.x0 + MILBASE.O.x1) / 2, cy = (MILBASE.O.y0 + MILBASE.O.y1) / 2;
  for (const V of W.veh) if (V.pool && !V.pool.lost && (milDriven(W, V) || V.state !== 'ok' || Math.hypot(V.st.x - S.spots[V.pool.i][0], V.st.y - S.spots[V.pool.i][1]) > 0.5))
    V.pool.lost = true;   // (driven, knocked off its spot, smoking: no longer the pool's)
  const near = lifeEyes(W).some((P) => { const q = posOf(W, P); return Math.abs(q.x - cx) < r && Math.abs(q.y - cy) < r; });   // (Z356: the eye too)
  if (near && S.dorm.length) { W.veh = W.veh.concat(S.dorm); S.dorm = []; return; }
  const rest = near ? [] : W.veh.filter((V) => V.pool && !V.pool.lost && V.st.v < 1e-4 && !V.st.w && !V.fireT && !V.alarmT);
  if (!rest.length) return; for (const V of rest) lockDrop(W, V); S.dorm = S.dorm.concat(vehRemove(W, rest, 'dorm'));
}
function poolRefill(W) {   // milUpkeep (nobody near, nobody sees the base): a new truck on each spot whose own is gone
  const S = W.base.pool, have = new Set([...S.dorm, ...W.veh.filter((V) => V.pool && !V.pool.lost)].map((V) => V.pool.i));
  S.spots.forEach((sp, i) => { if (!have.has(i)) S.dorm.push(poolTruck(sp, i)); });
}
function milBarrier(W) {   // up for the base's own vehicles at the gate (and while its door lets a truck out or in); a player's car through it down: smashed
  const S = W.base, G = MILBASE.gate, zone = (x, y) => x > G.x0 - 1 && x < G.x1 + 1 && Math.abs(y - G.y) < 2.4, D = S.door;
  const ours = W.veh.some((V) => (V.t.mil || (V.milT && !V.milT.stolen)) && !milDriven(W, V) && zone(V.st.x, V.st.y)) || !!(D && D.occ && D.door.k > 0);
  S.bar = ours ? Math.min(1, S.bar + ARMY.bar) : Math.max(0, S.bar - ARMY.bar);
  if (W.cycle - S.smashT < ARMY.smash || S.bar > 0.5) return;
  for (const P of W.players) { const V = !P.foot && P.car; if (!V || !V.prev) continue;
    if ((V.prev[1] - G.y) * (V.st.y - G.y) <= 0 && V.st.x > G.x0 && V.st.x < G.x1) { S.smashT = W.cycle; W.sfx.push({ type: 'knock' }); event(W, 'wanted', ARMY.say.bar, P.id);
      milAlarm(W, P, 'szlaban'); return; } }
}
function milTank(W) {   // the tank: its loop by the schedule (stopping for anything ahead), the turret at an intruder; taken — the alarm, yours
  const S = W.base, T = S.tank, K = ARMY.tank; if (!T || !W.veh.includes(T) || T.state === 'wreck') return; const M = T.milT;
  const by = W.players.find((Q) => (!Q.foot && Q.car === T) || (Q.entering && Q.entering.V === T));
  if (by) { if (!M.stolen) { M.stolen = true; M.run = false; event(W, 'wanted', ARMY.say.tank, by.id);
    { const e = milSeen(W, T.st.x, T.st.y); if (e) milCaught(W, by, e, STEALTH.say.tank); } } return; }   // Z276: seen
  if (M.stolen) return;
  const tgt = milTarget(W, T.st.x, T.st.y, 1);
  if (tgt) { const a = wrap(Math.atan2(tgt.x - T.st.x, tgt.y - T.st.y) / D2R - T.st.heading - (T.turret || 0)); T.turret = ((T.turret || 0) + clamp(a, -K.turn, K.turn) + 360) % 360; return; }
  if (!M.run && W.cycle >= K.first && (W.cycle - K.first) % K.every === 0) { M.run = true; M.s = 0; }
  if (!M.run) return;
  const L = MILBASE.loop, s1 = M.s + K.v; if (gateHits(W, T, milAt(L, s1 + K.look))) return;   // something in its way: it waits
  M.s = s1; T.odo = (T.odo || 0) + K.v; T.turret = (K.sweep * Math.sin(W.cycle / 90) + 360) % 360;
  const p = M.s >= L.len ? (() => { const [x, y, h] = MILBASE.D.tank.park; M.run = false; M.s = 0; return { x, y, h }; })() : milAt(L, M.s), st = T.st;
  st.x = p.x; st.y = p.y; st.heading = p.h; st.phi = p.h; st.v = 0; st.yaw = 0; st.w = 0;
}
function milTrucks(W) {   // the trucks: out through the door while somebody is near, home the long way, back in later
  const S = W.base, Tr = S.trucks, B = S.door, K = ARMY.truck;
  for (const V of Tr.list.slice()) { const drop = () => Tr.list.splice(Tr.list.indexOf(V), 1);
    if (!W.veh.includes(V)) { drop(); if (V.svcHome) Tr.home++; else Tr.back++; continue; }   // parked behind its door; or gone off round the town (traffic.js)
    if (V.state === 'wreck' || V.sinkT != null || milDriven(W, V)) { drop(); V.milT.lost = true; continue; }   // wrecked, sunk or stolen: the base's loss
    if (!V.milT.ret && V.ai && !V.ai.exit && W.cycle - V.milT.t0 > K.away && NEAR.out(W, V.st.x, V.st.y)) {   // its round done, unseen: off home
      lockDrop(W, V); vehRemove(W, V, 'home'); drop(); Tr.back++; } }
  if (B.occ || B.door.k || W.cycle < B.retry || !gateEmpty(W, B)) return;
  if (!lifeEyes(W).some((P) => { const q = posOf(W, P); return Math.hypot(q.x - B.gx, q.y - B.gy) < K.near; })) return;   // (Z356: the eye too)
  if (Tr.back > 0 && W.cycle >= Tr.retT && milReturn(W)) return;
  if (Tr.home <= 0 || W.cycle < Tr.next || !gateCorridor(W, B, 'MILTRUCK')) return;
  const V = gateUnit(B, 'MILTRUCK'); V.uid = W.nextUid++; V.milT = { t0: W.cycle };
  V.ai = { lane: 0, d: B.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: K.cruise, exit: gateWay(B, 'out') };
  W.veh.push(V); B.occ = V; Tr.home--; Tr.list.push(V); Tr.next = W.cycle + K.every; event(W, 'door', B.go);
}
function milReturn(W) {   // a truck back from its round: on its lane out of sight, 8 b before the turn in; the door goes up for it (gates.js exitStep 'in')
  const S = W.base, B = S.door, K = ARMY.truck, dx = DIRS[B.dir][0], dy = DIRS[B.dir][1], R = B.R || GATES.R, x = B.gx - dx * (R + K.lead), y = B.ly - dy * (R + K.lead);
  if (!NEAR.out(W, x, y) || W.veh.some((U) => Math.hypot(U.st.x - x, U.st.y - y) < 2.5)) return false;
  const h = DIRS[B.dir][2], V = { id: 'MILTRUCK', t: VT.MILTRUCK, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0,
    uid: W.nextUid++, milT: { t0: W.cycle, ret: true } };
  V.ai = { lane: 0, d: B.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: K.cruise, exit: { ...gateWay(B, 'in'), lead: K.lead } }; V.bay = B;
  W.veh.push(V); B.occ = V; S.trucks.back--; S.trucks.list.push(V); S.trucks.retT = W.cycle + K.gap; event(W, 'door', ARMY.say.back); return true;
}
function milUpkeep(W) {   // out of everyone's sight and 40 b away: the dead gone (milPeople brings new ones), a lost tank back at its park, the barrier mended, no alert
  const S = W.base, O = MILBASE.O, cx = (O.x0 + O.x1) / 2, cy = (O.y0 + O.y1) / 2;
  if (W.players.some((P) => { const q = posOf(W, P); return Math.hypot(q.x - cx, q.y - cy) < ARMY.far; })) return;
  if ([[O.x0, O.y0], [O.x1, O.y0], [O.x0, O.y1], [O.x1, O.y1], [cx, cy]].some(([x, y]) => !NEAR.out(W, x, y))) return;
  const T = S.tank, lost = !T || !W.veh.includes(T) || T.state === 'wreck' || T.sinkT != null;
  W.peds = W.peds.filter((p) => !p.mil || p.mode === 'carried');
  if (lost && !(T && milDriven(W, T))) { const [px, py, ph] = MILBASE.D.tank.park, h = ph;
    S.tank = { id: 'TANK', t: VT.TANK, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: px, y: py, w: 0 }, dmg: 0, state: 'ok', fireT: 0, turret: 0,
      shells: ARMY.tank.shells, milT: { s: 0, run: false, stolen: false } }; W.veh.push(S.tank); }
  S.smashT = -1e9; S.al = {}; if (S.pool) poolRefill(W);
}
function milState(W) {   // the base at a glance (tests, the page's probe)
  const S = W.base; if (!S) return null;
  return { soldiers: W.peds.filter((p) => p.mil && p.mode === 'mil').length, dead: W.peds.filter((p) => p.mil && p.mode === 'dead').length, al: S.al, bar: S.bar,
    tank: S.tank && { x: S.tank.st.x, y: S.tank.st.y, run: S.tank.milT.run, stolen: S.tank.milT.stolen, shells: S.tank.shells }, trucks: { ...S.trucks, list: S.trucks.list.length },
    pool: S.pool ? { awake: W.veh.filter((V) => V.pool && !V.pool.lost).length, dorm: S.pool.dorm.length, lost: W.veh.filter((V) => V.pool && V.pool.lost).length } : null,
    heli: typeof heliAll === 'function' ? heliAll(W.cycle) : [] };
}
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { if (W.base && W.base.al) delete W.base.al[id]; });   // Z231 (D422): his alert goes with him
