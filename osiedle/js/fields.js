// @furki rank=530 core
// @furki export=JET,breakHydrant,BRUSH,inJet,stepFields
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
function jetReach(x, y, dx, dy, max, W) {   // Z70: water stops at the first wall in its way (a fence, a tree or a low bridge rail lets it through)
  if (HOSE.wall) return hoseReach(W, x, y, dx, dy, max);   // Z384 (D524, hose.js): fences, hedges, walls of any kind stop it — exactly
  for (let a = 0.1; a < max; a += 0.05) { const px = x + dx * a, py = y + dy * a;
    if (FIXED.some((F) => F.kind !== 'fence' && F.kind !== 'tree' && F.kind !== 'rail' && px > F.x0 && px < F.x1 && py > F.y0 && py < F.y1)) return a; }
  return max;
}
function breakHydrant(W, H, dx, dy) {   // the jet points the way the blow went
  if (H.broken) return; H.broken = true; const d = Math.hypot(dx, dy) || 1; W.jets.push({ x: H.x, y: H.y, dx: dx / d, dy: dy / d, t: 0, life: JET.life, H, len: jetReach(H.x, H.y, dx / d, dy / d, JET.len, W) });
  W.sfx.push({ type: 'splash' }); event(W, 'hit', 'hydrant urwany — gejzer na pół ulicy!');
}
// v283perfC (OWN, z231 zatoka 8d): stepFields asked every car about every hydrant. The hydrants' 4-b cells (made once per list, remade when one
// moved or the list changed) and each car's box of its own length round it mark the hydrants some car may touch — a superset of the ones the
// loop's first test lets through (|dx| ≤ L and |dy| ≤ L; a car's place or length not a number: every hydrant); the cars do not move in the loop
const FLDH = new WeakMap();
function fieldsNear(W) {   // → an Int32Array by the hydrants' index, marked (=== its .s) for the ones to ask about; null: ask about every one
  const L = W.hydrants, n = L.length; let G = FLDH.get(L);
  if (G && (G.n !== n || L.some((H, i) => H.x !== G.x[i] || H.y !== G.y[i]))) G = null;
  if (!G) { G = { n, x: L.map((H) => H.x), y: L.map((H) => H.y), c: new Map(), all: [], m: new Int32Array(n), s: 0 };
    L.forEach((H, i) => { const a = Math.floor(H.x / 4), b = Math.floor(H.y / 4); if (!(Math.abs(a) < 3e4 && Math.abs(b) < 3e4)) { G.all.push(i); return; }
      const k = a * 65536 + b; if (!G.c.has(k)) G.c.set(k, []); G.c.get(k).push(i); }); FLDH.set(L, G); }
  const m = G.m, s = (G.s = (G.s + 1) | 0) || (m.fill(0), (G.s = 1)); m.s = s;
  for (const i of G.all) m[i] = s;
  for (const V of W.veh) { if (V.sinkT != null) continue; const x = V.st.x, y = V.st.y, l = V.t.L;
    if (!(l < 64 && Math.abs(x) < 1e5 && Math.abs(y) < 1e5)) return null;
    const a1 = Math.floor((x + l) / 4), b0 = Math.floor((y - l) / 4), b1 = Math.floor((y + l) / 4);
    for (let a = Math.floor((x - l) / 4); a <= a1; a++) for (let b = b0; b <= b1; b++) { const q = G.c.get(a * 65536 + b); if (q) for (const i of q) m[i] = s; } }
  return m; }
function inJet(J, x, y, pad = 0) { const rx = x - J.x, ry = y - J.y, along = rx * J.dx + ry * J.dy, lat = Math.abs(rx * J.dy - ry * J.dx); return along > 0 && along < (J.len || JET.len) && lat < JET.half + pad ? along : null; }
function stepFields(W, Pk) {   // Z232: Pk — the player the jet throws (null: nobody); none — every player (zmpgracz, D970; MPSYM off: the first)
  if (!W.hydrants) return;
  const hm = fieldsNear(W);   // (v283perfC: only a hydrant some car is within its length of on both axes — the loop's own first test, below)
  for (let hi = 0; hi < W.hydrants.length; hi++) { const H = W.hydrants[hi]; if (H.broken || (hm && hm[hi] !== hm.s)) continue;   // cars break hydrants
    for (const V of W.veh) { if (V.sinkT != null || Math.abs(V.st.x - H.x) > V.t.L || Math.abs(V.st.y - H.y) > V.t.L) continue; const c = pedContact(W, V, obb(V), { x: H.x, y: H.y, rad: JET.r }); if (!c || c.u < JET.breakU) continue;
      const [vx, vy] = velOf(V.st); breakHydrant(W, H, vx, vy); setVel(V.st, vx * 0.85, vy * 0.85); break; } }
  for (const J of W.jets) {
    J.t++; const fade = Math.min(1, (J.life - J.t) / 120); if (fade <= 0) continue;
    for (const P of eachP(W, Pk)) if (P.foot && !P.dead && !P.entering) { const a = inJetW(W, J, P.foot.x, P.foot.y, 0.1); if (a != null) {   // you are thrown along the water
      const f = JET.pushFoot * fade * (1 - a / (J.len || JET.len) * 0.5);   // and knocked down (D970: every player in it)
      [P.foot.x, P.foot.y] = pushOutCircle(P.foot.x + J.dx * f, P.foot.y + J.dy * f, 0.1, W); P.foot.down = Math.max(P.foot.down || 0, JET.down); P.foot.walking = false; } }
    for (const p of W.peds) { if (p.mode === 'dead' || p.mode === 'carried') continue; const a = inJetW(W, J, p.x, p.y, 0.09); if (a == null) continue;   // pedestrians too
      if (hoseFling(W, J, p, fade)) continue;   // Z384 (D525, hose.js): flung as a puppet till he lies still against something
      const f = JET.pushFoot * fade; p.x += J.dx * f; p.y += J.dy * f; [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); if (p.mode !== 'dodge' && p.mode !== 'cop') { p.mode = 'dodge'; p.dvx = J.dx * 0.05; p.dvy = J.dy * 0.05; p.timer = 12; } }
    for (const q of W.props || []) { if (q.gone) continue; const a = inJetW(W, J, q.x, q.y, q.r); if (a != null) hitProp(W, q, J.dx * JET.pushProp * fade * (0.1 / q.m) ** 0.5, J.dy * JET.pushProp * fade * (0.1 / q.m) ** 0.5); }
    for (const V of W.veh) { if (V.sinkT != null || V.air) continue; const a = inJetW(W, J, V.st.x, V.st.y, V.t.W / 2); if (a == null) continue; const [vx, vy] = velOf(V.st); setVel(V.st,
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
// zcost (v252): a world → the vehicles the brushes left a twist or foam on (only the branch below sets either); none listed — no vehicle has
// one, and the loop asks a car no more than its place
const WASHED = new WeakMap();
function stepWash(W, Pk) {   // Z232: Pk — the player the brushes spin (null: nobody); none — every player (zmpgracz, D970; MPSYM off: the first)
  if (!kitNear(W, 'wash')) return;   // (Z379: a board's wash far from everyone — kit_town.js)
  const F = W.foam; W.foam = F && !F.length ? F : (F || []).filter((f) => ++f.t < BRUSH.foamLife);   // (zcost: an empty trail kept as it is, no copy a step)
  const y0 = WASH.y0, y1 = WASH.y1;   // zcost (v252): the cheap test first — a car outside the tunnel's rows is outside it, whatever its reach (inWash)
  let S = WASHED.get(W); const any = !!(S && S.size);
  for (const V of W.veh) { const y = V.st.y, inside = y > y0 && y < y1 && inWash(V.st.x, y, washReach(V));
    if (inside && V.sinkT == null) { const [vx, vy] = velOf(V.st), dir = Math.sign(vx) || 1; if (!V.washTwist) V.washTwist = W.pR() < 0.5 ? -1 : 1;
      // Z39: the bumper touching the brushes is enough; they grab and pull it in
      setVel(V.st, vx + dir * BRUSH.push, vy * BRUSH.grip + (WASH.lineY - V.st.y) * BRUSH.pull);   // sideways held and pulled to the middle
      V.st.w = clamp((V.st.w || 0) + V.washTwist * BRUSH.twistCar * 0.6, -3, 3);   // the brushes turn it one way
      if (!V.foamT || V.foamT < BRUSH.foamT - 30) { V.pinkFoam = !!(V.blood || V.splat); if (V.blood || V.splat) event(W, 'hit', 'myjnia zmywa krew — różowa piana'); }
      V.foamT = BRUSH.foamT; V.blood = 0; V.splat = null; if (W.cycle % 9 === 0) W.sfx.push({ type: 'hiss' }); if (!S) WASHED.set(W, (S = new Set())); S.add(V); }
    else if (any && !inside && V.washTwist) V.washTwist = 0;
    if ((any || inside) && V.foamT > 0) { V.foamT--; if (V.foamT % BRUSH.foamEvery === 0) W.foam.push({ x: V.st.x, y: V.st.y, t: 0, pink: V.pinkFoam && V.foamT > BRUSH.foamT - 90 }); }
  }
  if (S && S.size) for (const V of S) if (!V.washTwist && !(V.foamT > 0)) S.delete(V);   // (neither left: off the list)
  if (W.foam.length > 300) W.foam.splice(0, W.foam.length - 300);
  // you are spun round and pushed on the way you came in
  for (const P of eachP(W, Pk)) { if (P.foot && !P.dead && inWash(P.foot.x, P.foot.y, 0.12)) { const f = P.foot; if (!f.washDir) f.washDir = Math.sin(f.heading * D2R) >= 0 ? 1 : -1;
    f.heading += BRUSH.twistFoot; [f.x, f.y] = pushOutCircle(f.x + f.washDir * 0.06, f.y, 0.1, W); f.down = Math.max(f.down || 0, 8); } else if (P.foot) P.foot.washDir = 0; }   // (D970: everyone)
  for (const p of W.peds) if (inWash(p.x, p.y, 0.12) && p.mode !== 'dead') { p.h += BRUSH.twistFoot; p.x += 0.06; }   // (zcost: the place first, then the rest)
  for (const q of W.props || []) if (inWash(q.x, q.y) && !q.gone) { q.vx += BRUSH.push; q.w += 10; }
}

