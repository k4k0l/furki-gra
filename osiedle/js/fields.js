// furki sandbox — K22 / F5 (OWN): force fields. A hydrant hit by a car (or a shot) breaks and throws a jet of water in the direction
// of the blow: people in it are thrown along the water and knocked down, loose props fly, cars are pushed a little. The same jet
// (an emitter with a direction, length and push) will drive the fire-truck cannon (K25) and the car wash brushes (K21).
const JET = { len: 2.6, half: 0.28, life: 900, pushFoot: 0.11, pushProp: 0.03, pushCar: 0.006, down: 26, breakU: 0.04, r: 0.08 };
function placeHydrants(W) {   // our own layout: on the pavement by the kerb, one per lot on a busy street side
  W.hydrants = []; W.jets = [];
  for (const [i, j, side] of [[0, 0, 'E'], [2, 0, 'W'], [1, 1, 'N'], [3, 1, 'N'], [1, 2, 'E'], [3, 2, 'W']]) { const l = lotAt(i, j); if (!l) continue;
    const x = side === 'E' ? l.x1 - 0.2 : side === 'W' ? l.x0 + 0.2 : (l.x0 + l.x1) / 2 + 0.7, y = side === 'N' ? l.y1 - 0.2 : side === 'S' ? l.y0 + 0.2 : (l.y0 + l.y1) / 2 - 0.4;
    W.hydrants.push({ x, y, broken: false }); }
}
function jetReach(x, y, dx, dy, max) {   // Z70: water stops at the first wall in its way (a fence, a tree or a low bridge rail lets it through)
  for (let a = 0.1; a < max; a += 0.05) { const px = x + dx * a, py = y + dy * a;
    if (FIXED.some((F) => F.kind !== 'fence' && F.kind !== 'tree' && F.kind !== 'rail' && px > F.x0 && px < F.x1 && py > F.y0 && py < F.y1)) return a; }
  return max;
}
function breakHydrant(W, H, dx, dy) {   // the jet points the way the blow went
  if (H.broken) return; H.broken = true; const d = Math.hypot(dx, dy) || 1; W.jets.push({ x: H.x, y: H.y, dx: dx / d, dy: dy / d, t: 0, life: JET.life, H, len: jetReach(H.x, H.y, dx / d, dy / d, JET.len) });
  W.sfx.push({ type: 'splash' }); event(W, 'hit', 'hydrant urwany — strumień wody! (założenie)');
}
function inJet(J, x, y, pad = 0) { const rx = x - J.x, ry = y - J.y, along = rx * J.dx + ry * J.dy, lat = Math.abs(rx * J.dy - ry * J.dx); return along > 0 && along < (J.len || JET.len) && lat < JET.half + pad ? along : null; }
function stepFields(W) {
  if (!W.hydrants) return;
  for (const H of W.hydrants) { if (H.broken) continue;   // cars break hydrants
    for (const V of W.veh) { if (V.sinkT != null || Math.abs(V.st.x - H.x) > V.t.L || Math.abs(V.st.y - H.y) > V.t.L) continue; const c = pedContact(W, V, obb(V), { x: H.x, y: H.y, rad: JET.r }); if (!c || c.u < JET.breakU) continue;
      const [vx, vy] = velOf(V.st); breakHydrant(W, H, vx, vy); setVel(V.st, vx * 0.85, vy * 0.85); break; } }
  for (const J of W.jets) {
    J.t++; const fade = Math.min(1, (J.life - J.t) / 120); if (fade <= 0) continue;
    if (W.foot && !W.dead && !W.entering) { const a = inJet(J, W.foot.x, W.foot.y, 0.1); if (a != null) { const f = JET.pushFoot * fade * (1 - a / (J.len || JET.len) * 0.5);   // you are thrown along the water and knocked down
      [W.foot.x, W.foot.y] = pushOutCircle(W.foot.x + J.dx * f, W.foot.y + J.dy * f, 0.1, W); W.foot.down = Math.max(W.foot.down || 0, JET.down); W.foot.walking = false; } }
    for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'carried') continue; const a = inJet(J, p.x, p.y, 0.09); if (a == null) continue;   // pedestrians too
      const f = JET.pushFoot * fade; p.x += J.dx * f; p.y += J.dy * f; [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); if (p.mode !== 'dodge' && p.mode !== 'cop') { p.mode = 'dodge'; p.dvx = J.dx * 0.05; p.dvy = J.dy * 0.05; p.timer = 12; } }
    for (const q of W.props || []) { if (q.gone) continue; const a = inJet(J, q.x, q.y, q.r); if (a != null) hitProp(W, q, J.dx * JET.pushProp * fade * (0.1 / q.m) ** 0.5, J.dy * JET.pushProp * fade * (0.1 / q.m) ** 0.5); }
    for (const V of W.veh) { if (V.sinkT != null || V.air) continue; const a = inJet(J, V.st.x, V.st.y, V.t.W / 2); if (a == null) continue; const [vx, vy] = velOf(V.st); setVel(V.st,
      vx + J.dx * JET.pushCar * fade, vy + J.dy * JET.pushCar * fade);
      if (V.onFire > 0) { V.onFire = Math.max(0, V.onFire - FIRE.douse); if (!V.onFire) { V.fireBy = null; event(W, 'door', 'płonące auto ugaszone'); } } }   // Z83: water
    // puts it out (Z150: and whoever lit it is no longer to blame for a later fire)
    if (J.t % 30 === 0 && !J.from) W.sfx.push({ type: 'hiss' });   // (the cannon has its own, quieter with distance)
  }
  W.jets = W.jets.filter((J) => J.t < J.life);
}
// K21 (OWN): the car wash. Brushes in the tunnel twist whatever goes through (car, pedestrian, you, a loose prop) and push it on out of
// the far side; a washed car leaves a trail of foam, pink if it had blood on it (it comes out clean).
const BRUSH = { push: 0.032, grip: 0.7, pull: 0.06, twistCar: 1.2, twistFoot: 24, foamT: 240, foamEvery: 7, foamLife: 1500 };   // Z39: push 0.02 → 0.032, grip, pull
const inWash = (x, y, m = 0) => x + m > WASH.brush[0] && x - m < WASH.brush[1] && y > WASH.y0 && y < WASH.y1;   // m: reach (Z39: from the very edge)
const washReach = (V) => { const a = V.st.heading * D2R; return Math.abs(Math.sin(a)) * V.t.L / 2 + Math.abs(Math.cos(a)) * V.t.W / 2; };   // half its length along x
function stepWash(W) {
  W.foam = (W.foam || []).filter((f) => ++f.t < BRUSH.foamLife);
  for (const V of W.veh) {
    if (V.sinkT == null && inWash(V.st.x, V.st.y, washReach(V))) { const [vx, vy] = velOf(V.st), dir = Math.sign(vx) || 1; if (!V.washTwist) V.washTwist = W.pR() < 0.5 ? -1 : 1;
      // Z39: the bumper touching the brushes is enough; they grab and pull it in
      setVel(V.st, vx + dir * BRUSH.push, vy * BRUSH.grip + (WASH.lineY - V.st.y) * BRUSH.pull);   // sideways held and pulled to the middle
      V.st.w = clamp((V.st.w || 0) + V.washTwist * BRUSH.twistCar * 0.6, -3, 3);   // the brushes turn it one way
      if (!V.foamT || V.foamT < BRUSH.foamT - 30) { V.pinkFoam = !!(V.blood || V.splat); if (V.blood || V.splat) event(W, 'hit', 'myjnia zmywa krew — różowa piana'); }
      V.foamT = BRUSH.foamT; V.blood = 0; V.splat = null; if (W.cycle % 9 === 0) W.sfx.push({ type: 'hiss' }); }
    else if (V.washTwist && !inWash(V.st.x, V.st.y, washReach(V))) V.washTwist = 0;
    if (V.foamT > 0) { V.foamT--; if (V.foamT % BRUSH.foamEvery === 0) W.foam.push({ x: V.st.x, y: V.st.y, t: 0, pink: V.pinkFoam && V.foamT > BRUSH.foamT - 90 }); }
  }
  if (W.foam.length > 300) W.foam.splice(0, W.foam.length - 300);
  // you are spun round and pushed on the way you came in
  if (W.foot && !W.dead && inWash(W.foot.x, W.foot.y, 0.12)) { const f = W.foot; if (!f.washDir) f.washDir = Math.sin(f.heading * D2R) >= 0 ? 1 : -1;
    f.heading += BRUSH.twistFoot; [f.x, f.y] = pushOutCircle(f.x + f.washDir * 0.06, f.y, 0.1, W); f.down = Math.max(f.down || 0, 8); } else if (W.foot) W.foot.washDir = 0;
  for (const p of W.peds) if (p.mode !== 'dead' && inWash(p.x, p.y, 0.12)) { p.h += BRUSH.twistFoot; p.x += 0.06; }
  for (const q of W.props || []) if (!q.gone && inWash(q.x, q.y)) { q.vx += BRUSH.push; q.w += 10; }
}

