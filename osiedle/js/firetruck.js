// @furki rank=740 core
// @furki export=CANNON,igniteCar,FIRE,stepCarFire
// furki sandbox — K25 (OWN): the fire engine's water cannon (F5). On a call the engine stops by the burning car and the crew, staying in
// the cab, turns the roof cannon on it: the stream puts the fire out (and, like a broken hydrant's jet, knocks people over, puts out a
// burning pedestrian, shoves loose props and cars). Take the engine: the action key (H) turns the cannon on or off — it shoots where
// the engine points, a moving hydrant; a ball can be pushed into a goal with the stream alone.
const CANNON = { len: 4.5, aim: 8.5, douse: 6 };   // aim: it reaches a fire from where the engine got (held up in traffic, the crew still turns the cannon on it)
function cannonJet(W, V, on, tx, ty) {   // keep one jet per engine, following it; off: gone
  let J = W.jets.find((q) => q.from === V); if (!on) { if (J) W.jets = W.jets.filter((q) => q !== J); return; }
  const a = V.st.heading * D2R; let dx = Math.sin(a), dy = Math.cos(a); if (tx != null) { const d = Math.hypot(tx - V.st.x, ty - V.st.y) || 1; dx = (tx - V.st.x) / d; dy = (ty - V.st.y) / d; }
  if (!J) { J = { from: V, t: 0, life: 1e9, len: CANNON.len }; W.jets.push(J); const Q = carOf(W, V); if (Q) event(W, 'door', 'działko wodne włączone', Q.id); }   // (D970: its driver)
  // Z70: not through walls   // aimed: reaches the fire
  J.x = V.st.x + dx * 0.3; J.y = V.st.y + dy * 0.3; J.dx = dx; J.dy = dy;
    J.len = jetReach(J.x, J.y, dx, dy, tx != null ? Math.min(CANNON.aim + 0.5, Math.hypot(tx - V.st.x, ty - V.st.y) + 0.6) : CANNON.len, W);
}
function stepCannon(W) {
  if (!W.jets) return; const driven = !W.foot ? W.veh[W.drive] : null;
  for (const V of W.veh) { if (!V.t.fire) continue;
    if (V === driven || W.players.some((Q) => !Q.foot && Q.car === V)) { cannonJet(W, V, !!V.cannon); continue; }   // S6: any player's   // yours: H turns it on and off, it points where you drive
    const S = V.svc, car = S && S.phase === 'work' && S.call.ref, burning = car && W.veh.includes(car) && (car.flameT > 0 || car.burnT > 0 || douseHold(W, car))
      && Math.hypot(car.st.x - V.st.x, car.st.y - V.st.y) < CANNON.aim;   // (Z192: a cold wreck too, till it is sprayed — crews.js)
    cannonJet(W, V, burning, burning ? car.st.x : null, burning ? car.st.y : null); }
  W.jets = W.jets.filter((J) => !J.from || W.veh.includes(J.from));
  for (const J of W.jets) { if (!J.from) continue; for (const V of W.veh) { if (V === J.from || !(V.flameT > 0 || V.burnT > 0)) continue;   // the water puts a burning car out
    if (inJetW(W, J, V.st.x, V.st.y, V.t.W / 2) != null) { V.flameT = 0; V.burnT = Math.max(0, V.burnT - CANNON.douse); if (V.burnT === 0 && !V.doused) { V.doused = true; event(W, 'door', 'pożar ugaszony'); } } }
    if (DOUSE.on && J.from.t.fire) douseJet(W, J);   // Z192: a cold wreck in an engine's jet (crews.js)
    if (W.cycle % 12 === 0) buskSfx(W, 'hiss', J.x, J.y); }
}
// Z83 (OWN): a car set alight by the flamethrower burns before it blows. The fire grows by itself (1 a cycle; each flame on it +3),
// the car smokes and flames more and more, a traffic driver jumps out at 30, the fire brigade is called; at 240 (~12 s) it explodes.
// Water (a broken hydrant, the fire engine's cannon) puts it out (8 a cycle in the jet). No W.R() draws: the shared stream stays.
const FIRE = { boom: 240, flame: 3, bail: 30, douse: 8 };
function igniteCar(W, V, P) {   // Z150: P — whose flame (the first who lit it is blamed for the blast)
  if (V.state === 'wreck' || V.sinkT != null || V.t.boat || tankProof(V)) return; if (POLICE.fair && P && V.fireBy == null) V.fireBy = P.id;   // (Z273: never the tank)
  if (!(V.onFire > 0)) { V.onFire = 1; addCall(W, 'fire', V.st.x, V.st.y, V); alarm(W, V);
    const Q = carOf(W, V, true); event(W, 'hit', Q ? 'twoje auto się pali — wysiadaj, zanim wybuchnie!' : `${V.t.name.split(' ')[0]} się pali`, Q ? Q.id : undefined); }   // (D970:
  // the warning to whoever sits in it — a guest was told only „… się pali”, his host „twoje auto” for a car that was not his)
  V.onFire += FIRE.flame; }
function stepCarFire(W) {
  for (const V of W.veh) { if (!(V.onFire > 0)) continue; if (V.state === 'wreck' || V.sinkT != null) { V.onFire = 0; continue; }
    V.onFire++; if (V.state === 'ok') V.state = 'smoke'; stimEmit(W, 'fire', V.st.x, V.st.y, V.uid);   // AI-F2: kept alive while it burns
    const k = V.onFire / FIRE.boom, a = V.st.heading * D2R, u = (W.cycle * 0.37) % 1;
    if (W.cycle % (k > 0.5 ? 1 : 2) === 0) W.smoke.push({ x: V.st.x + Math.sin(a) * V.t.L * (0.3 - 0.6 * u), y: V.st.y + Math.cos(a) * V.t.L * (0.3 - 0.6 * u), t: 0, fire: true,
      big: k > 0.5, s: (W.cycle * 0.618) % 1 });
    if (V.ai && V.onFire > FIRE.bail) { const p = driverOut(W, V, 'flee'); p.timer = 90; event(W, 'door', 'kierowca ucieka z płonącego auta'); }
    if (V.onFire >= FIRE.boom) { V.onFire = 0; explode(W, V, 'fire', POLICE.fair ? copFireBy(W, V) : undefined); } } }
