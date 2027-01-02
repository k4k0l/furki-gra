// @furki rank=750 core
// @furki export=MAG,yardRect,inYard,CAB?
// furki sandbox — K26 (OWN): the scrapyard crane magnet. Over the open yard a magnet travels on its gantry — you see its shadow move;
// over a wreck on the pile it comes down, lifts it and sets it down somewhere else on the yard. A vehicle on the yard is fair game:
// drive in and it takes you too — lifted (your controls dead), carried and dropped with a jolt. It never leaves the yard.
const MAG = { speed: 0.04, lower: 40, lift: 40, carryH: 1, drop: 30, pause: 60, grab: 0.6, hit: 0.03 };
function yardRect() { if (KIT) { const Y = KIT.magnet && KIT.magnet.yard; return Y ? { x0: Y[0], x1: Y[1], y0: Y[2], y1: Y[3] } : null; }   // Z379: a board's scrapyard (its kit)
  const l = LOTS.find((q) => q.yard); return l && { x0: l.x0 + PAVE + 0.3, x1: l.x1 - PAVE - 0.3, y0: l.y0 + PAVE + 0.3, y1: l.y1 - PAVE - 0.3 }; }
const inYard = (Y, x, y) => x > Y.x0 && x < Y.x1 && y > Y.y0 && y < Y.y1;
function magnetSpot(W, Y) {   // v60: where to set the load down — clear of the yard's edges and of the crane cabin (a car let go by the cabin was
  // pushed out of the yard: a spot anywhere in the yard, its corners included)
  let p = null; for (let k = 0; k < 6; k++) { p = { x: Y.x0 + 0.8 + W.R() * (Y.x1 - Y.x0 - 1.6), y: Y.y0 + 0.8 + W.R() * (Y.y1 - Y.y0 - 1.6) };
    if (!CAB || Math.hypot(p.x - (CAB.x0 + CAB.x1) / 2, p.y - (CAB.y0 + CAB.y1) / 2) > 1.4) break; } return p; }
// Z62 (OWN): the operator's cabin in the yard's corner. On foot, the door key at the cabin takes over the crane: the arrows move the
// magnet over the yard, the fire key lowers it and grabs what is under it (a car, a wreck), again lets it go; the door key again,
// out. Nobody in the cabin: it works by itself as before.
const CAB = (() => { const Y = yardRect(); if (!Y) return null; const c = { x0: Y.x0 + 0.05, x1: Y.x0 + 0.55, y0: Y.y0 + 0.05, y1: Y.y0 + 0.55, kind: 'cabin', cab: true, h: 0.8 };
  KIND.cabin = 'budka operatora';
  FIXED.push(c); return { ...c, door: [c.x1 + 0.2, (c.y0 + c.y1) / 2] }; })();
function craneDoor(W, P = W.players[0]) {   // the door key on foot: into / out of the cabin
  if (!CAB || !P.foot) return null; const M = W.magnet;
  if (P.crane) { P.crane = false; if (M) M.manual = null; return 'Wychodzisz z budki operatora.'; }
  if (Math.hypot(P.foot.x - CAB.door[0], P.foot.y - CAB.door[1]) > 0.45 || !M) return null;
  P.crane = true; M.manual = { dx: 0, dy: 0, fire: 0, was: 1 }; M.target = null; if (M.state === 'move') M.t = 0;
  evDla(W, 'door', 'budka operatora: strzałki — magnes, strzał — chwyć / puść, drzwi — wyjście', P); return 'Sterujesz elektromagnesem.';
}
function craneInput(W, c) { const M = W.magnet; if (!M || !M.manual) return; M.manual.dx = (c.steer || 0); M.manual.dy = c.throttle ? 1 : c.back ? -1 : 0; M.manual.fire = c.fire ? 1 : 0; }
function stepMagnet(W) {   // MP1 S6: the crane is the world's (once a cycle); the players only in what it may lift and who is told
  if (!kitNear(W, 'magnet')) return;   // (Z379: a board's scrapyard far from everyone — kit_town.js)
  const Y = yardRect(); if (!Y) return; const M = W.magnet || (W.magnet = { x: (Y.x0 + Y.x1) / 2, y: (Y.y0 + Y.y1) / 2, state: 'move', t: 0, h: 1 });
  const goTo = (tx, ty) => { const dx = tx - M.x, dy = ty - M.y, d = Math.hypot(dx, dy); if (d > MAG.speed) { M.x += dx / d * MAG.speed; M.y += dy / d * MAG.speed; return false; } M.x = tx; M.y = ty; return true; };
  const vehicles = W.veh.filter((V) => !V.svc && V.sinkT == null && !V.magnet && inYard(Y, V.st.x, V.st.y) && !W.players.some((Q) => V === Q.car && Q.foot));
  M.t++;
  if (M.manual && M.state === 'move') {   // Z62: the operator drives it; a press of fire lowers it over whatever is under it
    const U = M.manual; M.x = clamp(M.x + U.dx * MAG.speed * 1.5, Y.x0, Y.x1); M.y = clamp(M.y + U.dy * MAG.speed * 1.5, Y.y0, Y.y1);
    if (U.fire && !U.was) { const V = vehicles.filter((v) => Math.hypot(v.st.x - M.x, v.st.y - M.y) < MAG.grab)[0], J = (W.junk || []).find((j) => Math.hypot(j.x - M.x, j.y - M.y) < MAG.grab);
      M.target = V ? { veh: V } : J ? { junk: J } : { empty: true }; M.state = 'lower'; M.t = 0; }   // Z77: over an empty spot it still goes down (and comes back up empty)
    U.was = U.fire; return; }
  if (M.manual && M.state === 'carry') { const U = M.manual; M.x = clamp(M.x + U.dx * MAG.speed * 1.5, Y.x0, Y.x1); M.y = clamp(M.y + U.dy * MAG.speed * 1.5, Y.y0, Y.y1);
    if (U.fire && !U.was) { M.dest = { x: M.x, y: M.y }; evDla(W, 'door', 'stawiasz ładunek', W.players.find((Q) => Q.crane)); } U.was = U.fire; }   // carrying: you steer it; fire sets it down here
  if (M.state === 'move') {   // look for something to lift: a vehicle on the yard first, else a wreck on the pile; otherwise wander
    if (!M.target) { const V = vehicles[0], J = (W.junk || []).filter((j) => inYard(Y, j.x, j.y))[Math.floor(W.R() * (W.junk || []).length)];
      M.target = V ? { veh: V } : J && M.t > MAG.pause ? { junk: J } : { x: Y.x0 + W.R() * (Y.x1 - Y.x0), y: Y.y0 + W.R() * (Y.y1 - Y.y0) }; }
    const T = M.target, tx = T.veh ? T.veh.st.x : T.junk ? T.junk.x : T.x, ty = T.veh ? T.veh.st.y : T.junk ? T.junk.y : T.y;
    if (T.veh && (!W.veh.includes(T.veh) || !inYard(Y, T.veh.st.x, T.veh.st.y))) { M.target = null; return; }
    if (goTo(tx, ty)) { if (T.veh || T.junk) { M.state = 'lower'; M.t = 0; } else M.target = null; } return; }
  if (M.state === 'lower') { M.h = 1 - M.t / MAG.lower; const T = M.target;
    if (!T) { M.state = 'rise'; M.t = 0; return; }   // zpoj fix: in the cabin while it went down (craneDoor drops the target) — it threw (zport_play seed 2): back up
    if (T.veh && Math.hypot(T.veh.st.x - M.x, T.veh.st.y - M.y) > MAG.grab) { M.state = 'move'; M.h = 1; return; }   // it drove off
    if (M.t >= MAG.lower && T.empty) { M.state = 'rise'; M.t = 0; M.target = null; evDla(W, 'door', 'pod magnesem pusto — wraca w górę; ustaw go nad autem albo wrakiem', W.players.find((Q) => Q.crane)); return; }   // Z77
    if (M.t >= MAG.lower) { M.load = T; if (M.manual) evDla(W, 'door', `magnes chwycił ${T.veh ? T.veh.t.name : 'wrak'} — strzałki przenoszą, strzał stawia`, W.players.find((Q) => Q.crane)); if (T.veh) { const V = T.veh;
      V.magnet = M; V.air = { t: 0, T: 1e9 }; V.st.v = 0; V.st.w = 0; if (V.ai) knock(V, W); if (W.players.some((Q) => V === Q.car && !Q.foot)) evDla(W, 'hit', 'elektromagnes złapał twoje auto!', W.players.find((Q) => V === Q.car && !Q.foot)); }
      W.sfx.push({ type: 'knock' }); M.state = 'lift'; M.t = 0; M.dest = M.manual ? { x: NaN, y: NaN } : magnetSpot(W, Y); } return; }
  const carry = () => { const T = M.load; if (T.veh) { T.veh.st.x = M.x; T.veh.st.y = M.y; T.veh.st.v = 0; if (T.veh.ai) T.veh.ai.hit = 40; } else { T.junk.x = M.x; T.junk.y = M.y; } };
  if (M.state === 'rise') { M.h = Math.min(1, M.t / MAG.lift); if (M.t >= MAG.lift) { M.state = 'move'; M.t = 0; M.h = 1; } return; }   // Z77: back up empty
  if (M.state === 'lift') { M.h = M.t / MAG.lift; carry(); if (M.t >= MAG.lift) { M.state = 'carry'; M.t = 0; } return; }
  if (M.state === 'carry') { const there = M.manual ? (M.dest.x === M.x && M.dest.y === M.y) : goTo(M.dest.x, M.dest.y); carry(); if (there) { M.state = 'drop'; M.t = 0; } return; }
  if (M.state === 'drop') { carry(); if (M.t < MAG.drop) return; const T = M.load;   // let go: a jolt for a vehicle
    if (T.veh) { const V = T.veh; V.magnet = null; V.air = null; [V.st.x, V.st.y] = pushOutFixed(V.st.x, V.st.y, V.t.W / 2); V.dmg = Math.min(1, (V.dmg || 0) + MAG.hit);
      W.shake = Math.max(W.shake || 0, 5); wstrzas(W, 5, V); { const Q = W.players.find((X) => V === X.car && !X.foot); if (Q) evDla(W, 'hit', 'elektromagnes upuścił cię na placu', Q); } }
    W.sfx.push({ type: 'wall', u: 0.1 }); M.load = null; M.target = null; M.state = 'move'; M.t = 0; M.h = 1; W.magnetMoves = (W.magnetMoves || 0) + 1; }
}
