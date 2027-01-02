// @furki rank=505 core
// @furki export=JUMP,RAMPS,jumpAir,stepJumps,takeOff,jumpLand
// @furki phase=stepJumps | F5 zderzenia, rzeczy, woda | oba | Z386 (zport, D530): wybicia z ramp planszy (dane: MAPCAP.ramps), plansza bez mostu zwodzonego — loty; kamera gracza po locie wraca
// @furki switch=JUMP url=jump default=on z=Z386 d=D530 v=v249 — JUMP=0: a vehicle's flight as v248 (it grows and comes down with a jolt): no ramps of a board's data,
// @furki switch=JUMP — no spin, roll, bounce, landing damage nor anyone thrown out, no camera pulled back
// furki — Z386 (Michał 22.12 01:44: „skoki pojazdami: mechanika skoku (lot balistyczny, lądowanie, obrażenia i wybicie przy złym lądowaniu,
// kamera), rampy dedykowane (na planszy, np. przy porcie, na budowie) i improwizowane — laweta z opuszczoną platformą jako rampa”; D530–D532,
// OWN): one flight for every take-off — a board's ramp (its data: map_zatoka_k.js ramps, MAPCAP.ramps), the tow truck's lowered platform
// (tow.js, K29/Z221), the drawbridge's leaf (bridge.js, K4). A flight is V.air { t, T }: T steps from the take-off's upward speed
// (vz = speed along the ramp × its lift, T = 2 vz / g — a parabola, its peak vz² / 2g), the speed along kept (no grip in the air), the body
// spinning about its vertical by the steering and yaw it took off with, rolling by how far off the ramp's middle it left. Landing: the drop's
// speed (vz) is the blow — over JUMP.dmgVz the car takes damage (collide.js damage), over JUMP.bounceVz it bounces once (a quarter of the
// flight); a bad landing — the body more than JUMP.badMis° off its way or rolled past JUMP.badRoll° — damages more and throws whoever drives
// out through the windscreen: you onto the street, down for a moment and hurt (JUMP.hurt); a driver of the traffic down by his car, which
// stays where it stopped. While your car flies the camera pulls back (V.st.aim — model.js stepCamera). A flight into water stays the old
// one (sim.js Z97: it sinks), the magnet's lift too (T 1e9). Nothing here draws a random number: the spin and roll are the take-off's own.
const JUMP = { on: CITYSW('jump', typeof FURKI_JUMP !== 'undefined' ? FURKI_JUMP : true), g: 0.012, minV: 0.1, near: 3, yawK: 0.5, steerK: 0.06, maxYaw: 6,
  rollK: 5, maxRoll: 7, dmgVz: 0.14, dmgK: 1.6, bounceVz: 0.12, bounce: 0.25, keep: 0.8, badMis: 50, badRoll: 55, badHit: 0.22, hurt: 15, down: 50,
  shake: [4, 30], cam: 1.2 };
const RAMPS = MAPCAP.ramps ? KIT.ramps.map((r) => { const a = r.h * D2R; return { ...r, x: r.at[0], y: r.at[1], f: [Math.sin(a), Math.cos(a)], r: [Math.cos(a), -Math.sin(a)] }; }) : [];
const jwrap = (h) => ((h % 360) + 360) % 360;
function takeOff(W, V, up, lift, lat, what) {   // a vehicle leaves a ramp at `up` b/c along it; lat: how far off the ramp's middle (−1…1)
  const vz = up * lift, T = Math.max(3, Math.round(2 * vz / JUMP.g));
  const yaw = clamp((V.st.yaw || 0) * JUMP.yawK + (V.st.delta || 0) * JUMP.steerK, -JUMP.maxYaw, JUMP.maxYaw), roll = clamp(lat * JUMP.rollK, -JUMP.maxRoll, JUMP.maxRoll);
  V.air = { t: 0, T, jump: true, v: up, phi: V.st.phi, vz, yaw, roll, k: Math.min(0.8, 0.3 + 0.45 * vz * vz / (2 * JUMP.g)) };
  if (W.players.some((Q) => Q.car === V && !Q.foot)) { V.st.aim = { h: CAM.hmax * JUMP.cam, E: 0, N: 0 }; evDla(W, 'hit', `skok! ${what || 'z rampy'}`, W.players.find((Q) => Q.car === V && !Q.foot)); }
  return V.air;
}
function jumpAir(W, V) {   // bridge.js leafStep: a step of a flight and its landing (true: done here; false — a flight into water or the magnet's: the old way)
  const A = V.air; if (!JUMP.on || A.water || A.T >= 1e8) return false;
  A.t++; if (A.yaw) V.st.heading = jwrap(V.st.heading + A.yaw);
  if (A.jump) { V.st.v = A.v; V.st.phi = A.phi; }   // (in the air nothing grips: its speed and its way as it left the ramp)
  if (A.t < A.T) return true;
  V.air = null; jumpLand(W, V, A); return true;
}
function jumpLand(W, V, A) {   // down: the blow by the drop's speed, a bounce, a bad landing's damage and whoever drives thrown out
  // (the guest's prediction — multiplayer/predict.mjs, a scratch world without blasts — no damage nor anyone thrown: the host's frame brings them)
  const vz = A.vz != null ? A.vz : JUMP.g * A.T / 2, mis = Math.abs(wrap(V.st.heading - V.st.phi)), rolled = Math.abs(wrap((A.roll || 0) * A.T));
  const bad = !A.bounce && (mis > JUMP.badMis || rolled > JUMP.badRoll), me = W.players.find((Q) => Q.car === V && !Q.foot);
  W.shake = Math.max(W.shake || 0, Math.round(JUMP.shake[0] + JUMP.shake[1] * vz)); wstrzas(W, Math.round(JUMP.shake[0] + JUMP.shake[1] * vz), V); W.sfx.push({ type: 'wall', u: clamp(vz * 3, 0.1, 1) });
  if ((vz > JUMP.dmgVz || bad) && W.blasts) damage(W, V, DMG.u0 + Math.max(0, vz - JUMP.dmgVz) * JUMP.dmgK + (bad ? JUMP.badHit : 0), null);
  if (V.state === 'wreck') { if (V.st.aim) delete V.st.aim; return; }
  if (!A.bounce && vz > JUMP.bounceVz && !bad) {   // a bounce: a short second hop, slower
    V.st.v *= JUMP.keep; V.air = { t: 0, T: Math.max(3, Math.round(A.T * JUMP.bounce)), jump: true, bounce: true, v: V.st.v, phi: V.st.phi, vz: vz * JUMP.bounce, yaw: (A.yaw || 0) / 2, roll: 0,
      k: (A.k || 0.4) / 3 }; return; }
  if (V.st.aim) delete V.st.aim;
  if (bad) { V.st.v *= 0.5; V.st.w = clamp((V.st.w || 0) + Math.sign(A.yaw || A.roll || 1) * 2, -3, 3); if (W.blasts) throwOut(W, V, me); }
  if (me && !bad && vz > JUMP.bounceVz) evDla(W, 'hit', 'twarde lądowanie!', me);
}
function throwOut(W, V, P) {   // a bad landing: through the windscreen, ahead of the car on its way
  const a = V.st.phi * D2R, [x, y] = pushOutCircle(V.st.x + Math.sin(a) * (V.t.L / 2 + 0.5), V.st.y + Math.cos(a) * (V.t.L / 2 + 0.5), 0.1, W);
  if (P) { P.foot = { x, y, heading: V.st.heading, walking: false, down: JUMP.down }; P.entering = null; P.hp = Math.max(1, (P.hp ?? 100) - JUMP.hurt);
    W.sfx.push({ type: 'knock', to: P.id }); event(W, 'hit', 'złe lądowanie — wylatujesz przez przednią szybę!', P.id); return; }
  if (!V.ai || V.svc || V.cop) return;   // (only a driver of the traffic: a unit's crew and the police have their own ways out)
  const p = newPed(W, x, y, 'down'); p.timer = JUMP.down; p.h = V.st.heading; lockDrop(W, V); V.ai = null; event(W, 'hit', 'kierowca wyleciał przez szybę');
}
function stepJumps(W) {   // sim.js tick, after the drawbridge's leaves: the take-offs from a board's ramps (a board with no drawbridge: its flights too)
  if (!JUMP.on) return;
  for (const Q of W.players) { const V = Q.car; if (V && V.st.aim && !V.air && W.veh.includes(V)) delete V.st.aim; }   // (a flight ended some other way: the camera back)
  if (!W.draw) for (const V of W.veh) if (V.air && !jumpAir(W, V) && !V.air.water && V.air.T < 1e8 && ++V.air.t >= V.air.T) V.air = null;
  if (!RAMPS.length) return;
  const n2 = JUMP.near * JUMP.near;   // zcost (v252): a vehicle near no ramp is passed by its place first — the same take-offs, its other tests only by a ramp
  for (const V of W.veh) { const st = V.st, x = st.x, y = st.y; let by = false;
    for (const R of RAMPS) if (!((x - R.x) * (x - R.x) + (y - R.y) * (y - R.y) > n2)) { by = true; break; } if (!by) continue;
    if (V.air || V.sinkT != null || V.t.boat || V.magnet) continue;
    for (const R of RAMPS) { const rx = st.x - R.x, ry = st.y - R.y; if (rx * rx + ry * ry > n2) continue;
      const al = rx * R.f[0] + ry * R.f[1], lt = rx * R.r[0] + ry * R.r[1], [vx, vy] = velOf(st), up = vx * R.f[0] + vy * R.f[1];
      if (Math.abs(lt) > R.w / 2 || up < JUMP.minV || al < R.len / 2 || al - up >= R.len / 2) continue;   // its centre over the ramp's lip this step
      takeOff(W, V, up, R.lift, lt / (R.w / 2), R.name); break; } }
}
