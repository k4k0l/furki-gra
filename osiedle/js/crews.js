// furki sandbox — Z192 (Michał 5.12: „Samochody służb tylko w przypadku policji mają załogę, która wychodzi. Straż pożarna powinna do każdego
// zniszczonego-spalonego samochodu przyjechać przynajmniej raz siknąć wodą… Z karetki powinni wychodzić sanitariusze by zebrać przynajmniej
// zwłoki! xD Albo pozbierać krwawe członki po wybuchu. Zapomniałeś też dodać ubranej w pomarańczowe kamizelki ekipy remontowe!”), all OWN:
// DOUSE — a burnt-out wreck (collide.js explode) is a fire call of its own until a fire engine has sprayed it once (a call that lapsed comes
//   back, three times at most): on the job the cannon wets it 40 steps (a wreck still burning is put out first) and the engine stays till then
//   (600 steps at most); the tow truck leaves it to the brigade up to 3000 steps after the blast. The estate only: the town has no fire
//   station (gates.js cityBases — the police and the depot's garbage truck, sweeper and tow truck).
// MEDIC — on its job the ambulance's two paramedics (white, the second in green) get out at its back with a stretcher, walk to each body and
//   bit within 3.5 b of the call (W.bodies — the dead lie there), kneel 14 steps by it — it goes on the stretcher, gone from the ground with
//   the bits 0.75 b round it — then back to the ambulance and in, at a brisk walk; after 260 steps they pick no more and walk back (the
//   ambulance holds its lane: the queue behind it — traffic_regress counts > 600 c), after 420 the job ends anyway, the rest as before.
// ROADJOB — the town's road works: every 1600–3200 steps (at most 2 at a time) a job starts on a pavement 8–22 b from a player, out of
//   everyone's sight: four cones round the spot, a crew of 2–3 (cement.js crewman); it lasts 1400 steps, then the crew packs up — cones and
//   crew go out of sight (or 1200 steps later), a lighter patch stays. Every crew wears orange vests (view_crews.js, drawn by the mode).
// Each .on = false: the services as in v188, byte for byte.
const DOUSE = { on: true, wet: 40, towWait: 3000, every: 25, maxT: 600, tries: 3 };
const MEDIC = { on: true, r: 3.5, sweep: 0.75, pick: 14, walk: 0.08, gap: 0.5, max: 8, giveUp: 120, home: 260, maxT: 420, old: 1.6 };
const ROADJOB = { on: true, every: [1600, 3200], max: 2, near: 8, far: 22, last: 1400, pack: 1200, apart: 15, crew: [2, 3], keep: 8 };
Object.assign(RND, { ROAD: 9 });   // (rnd.js: each purpose its own stream)
// ---- DOUSE (the estate's fire brigade) ----
const unwet = (W, V) => V.state === 'wreck' && V.wreckAt != null && !V.doused && V.sinkT == null && W.veh.includes(V);
function douseCalls(W) {   // services.js stepServices: every wreck still to be sprayed has an open fire call of its own
  if (W.cycle % DOUSE.every) return;
  for (const V of W.veh) if (unwet(W, V) && !V.air && (V.douseN || 0) < DOUSE.tries && !W.players.some((Q) => !Q.foot && Q.car === V)
    && !W.calls.some((c) => !c.done && c.kind === 'fire' && c.ref === V) && addCall(W, 'fire', V.st.x, V.st.y, V)) V.douseN = (V.douseN || 0) + 1;
}
const douseHold = (W, car) => DOUSE.on && !!car && unwet(W, car);   // firetruck.js: the cannon turns on it
function douseKeep(W, S) { if (!douseHold(W, S.call.ref)) return false; S.douseT = (S.douseT || 0) + 1; return S.douseT < DOUSE.maxT; }   // services.js: stays on the job
const towWaits = (W, V) => DOUSE.on && unwet(W, V) && W.cycle - V.wreckAt < DOUSE.towWait;   // tow.js: the brigade first
function douseJet(W, J) {   // firetruck.js stepCannon: a fire engine's jet on a cold wreck — 40 steps in it and it is done
  for (const V of W.veh) { if (!unwet(W, V) || V.flameT > 0 || V.burnT > 0 || inJet(J, V.st.x, V.st.y, V.t.W / 2) == null) continue;
    V.wetT = (V.wetT || 0) + 1; if (V.wetT >= DOUSE.wet) { V.doused = true; event(W, 'door', 'strażacy polali wrak — tak na wszelki wypadek'); } }
}
// ---- MEDIC (the estate's ambulance) ----
function medicWork(W, V) {   // services.js, each step of the ambulance's job → true: the job waits for its crew
  const S = V.svc, c = S.call; if (!S.medic && medicsOut(W, V)) return true;
  if (!S.medic) { medicSweep(W, c); event(W, 'door', 'karetka zabrała poszkodowanego'); S.medic = { end: true }; return false; }   // (nobody to collect)
  const M = S.medic; if (M.end) return false; const out = [M.a, M.b].filter((q) => W.peds.includes(q) && q.mode !== 'dead' && q.mode !== 'gone' && q.medic);   // (a dodge: still out)
  if (out.length && W.cycle - M.c0 < MEDIC.maxT) return true;
  for (const q of out) { q.medic = 0; q.crew = null; request(W, q, 'gone'); } M.end = true; medicSweep(W, c);
  event(W, 'door', M.n ? 'sanitariusze zebrali, co zostało — karetka odjeżdża na sygnale' : 'karetka zabrała poszkodowanego'); return false; }
function medicsOut(W, V) {   // the first step on the job: with somebody to collect, its two get out at its back with the stretcher
  const S = V.svc, c = S.call; if (!W.bodies.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < MEDIC.r)) return false;
  const a = V.st.heading * D2R, bx = V.st.x - Math.sin(a) * (V.t.L / 2 + 0.25), by = V.st.y - Math.cos(a) * (V.t.L / 2 + 0.25);
  const mk = (k) => { const s = k ? 0.2 : -0.2, [x, y] = pushOutCircle(bx + Math.cos(a) * s, by - Math.sin(a) * s, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
    p.medic = k + 1; p.col = k ? 'medic2' : 'medic'; p.unit = V; p.load = 0; p.crew = 'crewman'; return p; };   // (crew: back to it after a dodge — sim.js reroute)
  S.medic = { a: mk(0), b: mk(1), k: 'go', t: 0, c0: W.cycle, n: 0, tgt: null, tT: 0, skip: [] }; event(W, 'door', 'sanitariusze wysiadają z noszami'); return true; }
function medicSweep(W, c) {   // the end of the job: what lies within 1.6 b of the call goes too (as the ambulance did before Z192)
  for (const p of W.peds) if (p.mode === 'dead' && Math.hypot(p.x - c.x, p.y - c.y) < MEDIC.old) request(W, p, 'gone');
  W.bodies = W.bodies.filter((b) => Math.hypot(b.x - c.x, b.y - c.y) >= MEDIC.old); }
const medicDoor = (V) => { const a = V.st.heading * D2R; return [V.st.x - Math.sin(a) * (V.t.L / 2 + 0.2), V.st.y - Math.cos(a) * (V.t.L / 2 + 0.2)]; };
function medicNext(W, p, M) {   // the nearest body or bit within 3.5 b of the call, not given up on (none, or 8 carried: home)
  if (M.n >= MEDIC.max) return null; const c = p.unit.svc.call; let best = null, bd = 1e9;
  for (const b of W.bodies) { if (M.skip.includes(b) || Math.hypot(b.x - c.x, b.y - c.y) >= MEDIC.r) continue; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = b; } }
  return best; }
function medicPick(W, p, M, b) {   // on the stretcher: the body and the bits round it, gone from the ground; the dead person with it
  W.bodies = W.bodies.filter((q) => q !== b && Math.hypot(q.x - b.x, q.y - b.y) >= MEDIC.sweep);
  for (const q of W.peds) if (q.mode === 'dead' && Math.hypot(q.x - b.x, q.y - b.y) < MEDIC.sweep) request(W, q, 'gone');
  M.n++; p.load = M.n; W.sfx.push({ type: 'carry', x: b.x, y: b.y }); }
function medicIn(W, p) { p.medic = 0; p.crew = null; request(W, p, 'gone'); }   // back in the ambulance
function stepMedic(W, p) {   // cement.js stepCrewPed: the lead (1) walks and picks; his mate (2) carries the stretcher's other end 0.5 b behind
  const V = p.unit, S = V && V.svc, M = S && S.medic;
  if (!M || M.end || !W.veh.includes(V) || !V.ai || (M.a !== p && M.b !== p)) {   // the ambulance gone (stolen, lost): off he walks, a passer-by now
    p.medic = 0; p.unit = null; p.crew = null; request(W, p, 'flee'); p.car = { st: { x: V ? V.st.x : p.x, y: V ? V.st.y : p.y - 1 } }; p.timer = 60; return true; }
  if (p.medic === 2) { const A = M.a, alone = !W.peds.includes(A) || A.mode === 'dead' || A.mode === 'gone' || !A.medic;
    let tx, ty; if (alone) [tx, ty] = medicDoor(V); else { const dx = p.x - A.x, dy = p.y - A.y, d = Math.hypot(dx, dy) || 1; tx = A.x + dx / d * MEDIC.gap; ty = A.y + dy / d * MEDIC.gap; }
    const d = steer(W, p, tx, ty, MEDIC.walk * 1.3, 0.04, false); if (alone && d < 0.3) medicIn(W, p); return true; }
  if (M.k === 'go' && W.cycle - M.c0 >= MEDIC.home) { M.k = 'home'; M.tgt = null; }   // (time's up: what is left the ambulance sweeps)
  if (M.k === 'go') { if (M.tgt && !W.bodies.includes(M.tgt)) M.tgt = null; if (!M.tgt) { M.tgt = medicNext(W, p, M); M.tT = 0; } if (!M.tgt) M.k = 'home'; }
  if (M.k === 'go') { const d = steer(W, p, M.tgt.x, M.tgt.y, MEDIC.walk, 0.18, false);
    if (d < 0.25) { M.k = 'pick'; M.t = MEDIC.pick; } else if (++M.tT > MEDIC.giveUp) { M.skip.push(M.tgt); M.tgt = null; } }   // (out of reach: the next)
  else if (M.k === 'pick') { p.walking = false; if (M.tgt) p.h = Math.atan2(M.tgt.x - p.x, M.tgt.y - p.y) / D2R;
    if (--M.t <= 0) { if (M.tgt && W.bodies.includes(M.tgt)) medicPick(W, p, M, M.tgt); M.tgt = null; M.k = 'go'; } }
  else if (M.k === 'home') { const [tx, ty] = medicDoor(V), d = steer(W, p, tx, ty, MEDIC.walk, 0.04, false); if (d < 0.3) medicIn(W, p); }
  return true; }
// ---- ROADJOB (the town's road works) ----
const roadGap = (W, k) => ROADJOB.every[0] + Math.floor(u01(h32(RND.ROAD, W.cycle, k)) * (ROADJOB.every[1] - ROADJOB.every[0]));
const roadAlive = (W, p) => W.peds.includes(p) && p.mode === 'crewman';
function stepRoadJobs(W) {   // sim.js tick, the town: a job starts now and then, its crew works, it ends and packs up out of sight
  const J = W.roadJobs || (W.roadJobs = []); if (W.roadT == null) W.roadT = W.cycle + roadGap(W, 0);
  if (W.cycle >= W.roadT && W.players.length) { W.roadT = W.cycle + roadGap(W, 1); if (J.filter((j) => !j.done).length < ROADJOB.max) roadStart(W, J); }
  for (const j of J) if (!j.done && W.cycle >= j.end && (outOfSight(W, j.x, j.y, 2) || W.cycle >= j.end + ROADJOB.pack || !j.crew.some((p) => roadAlive(W, p)))) roadEnd(W, j);
  if (J.length > ROADJOB.keep) W.roadJobs = J.filter((j) => !j.done); }
function roadStart(W, J) {   // a pavement spot 8–22 b from a player, out of everyone's sight, not by another job: cones, then the crew
  let k = 0; const R = () => u01(h32(RND.ROAD, W.cycle, 100 + ++k)), P = W.players[Math.floor(R() * W.players.length)], me = posOf(W, P);
  const s = cityPedSpot(W, R, me, ROADJOB.near, ROADJOB.far, false); if (!s || J.some((j) => !j.done && Math.hypot(j.x - s.x, j.y - s.y) < ROADJOB.apart)) return null;
  if (GATES.on && onDrive(W, s.x, s.y)) return null;   // (never on a base's driveway, gates.js)
  const rg = ringOf(s.l), a = rg[s.ci], b = rg[(s.ci + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, al = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], ac = [al[1], -al[0]];
  const j = { x: s.x, y: s.y, c0: W.cycle, end: W.cycle + ROADJOB.last, done: false };
  j.cones = [-1, 1].flatMap((sa) => [-0.2, 0.2].map((so) => { const [x, y] = freeSpot(s.x + al[0] * sa * 0.8 + ac[0] * so, s.y + al[1] * sa * 0.8 + ac[1] * so, PROP.cone.r);
    return addProp(W, 'cone', x, y); }));
  const n = ROADJOB.crew[0] + (R() < 0.5 ? 0 : ROADJOB.crew[1] - ROADJOB.crew[0]);
  j.crew = Array.from({ length: n }, (_, i) => { const u = (i - (n - 1) / 2) * 0.3, [x, y] = pushOutCircle(s.x + al[0] * u, s.y + al[1] * u, 0.09, { veh: [] }), p = newPed(W, x, y, 'crewman');
    p.job = j; p.road = true; p.crew = 'crewman'; return p; });
  J.push(j); return j; }
function roadEnd(W, j) {   // packed up: cones and crew gone, a lighter patch where they worked
  for (const q of j.cones) q.gone = true; for (const p of j.crew) if (roadAlive(W, p)) request(W, p, 'gone');
  (W.patches = W.patches || []).push({ x: j.x, y: j.y, t: W.cycle }); j.done = true; }
