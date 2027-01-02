// @furki rank=930 core
// @furki export=CRUSH
// furki sandbox — K34 (OWN): a roller crushing a car, bit by bit. When a roller's drum runs into a car it does not shove it: the car is
// pinned and the drum climbs onto it slowly — 3–4 knocks you feel while it climbs the front, before it is on the bonnet; the
// flattened part is drawn lower and loses its shadow. The driver (traffic or you) can jump out (K39) until the drum reaches the seat
// (K37); after that it is too late.
const CRUSH = { speed: 0.006, knocks: 4, bonnet: 0.28, seat: 0.55, drum: 0.32 };
function drumOf(R, end) { const a = R.st.heading * D2R, f = [Math.sin(a), Math.cos(a)]; return [R.st.x + f[0] * end * (R.t.L / 2 - 0.12), R.st.y + f[1] * end * (R.t.L / 2 - 0.12), f]; }
function stepCrush(W) {
  for (const R of W.veh) { if (!(R.t.roller || R.t.tank) || R.sinkT != null || R.air) continue;
    const v = signedV(R.st); if (Math.abs(v) < 0.004) continue; const end = v > 0 ? 1 : -1, [dx, dy, f] = drumOf(R, end);
    const px = dx + f[0] * end * CRUSH.drum / 2, py = dy + f[1] * end * CRUSH.drum / 2, rad = R.t.W / 2;   // zwyd: the drum's point once; a car whose
    for (const V of W.veh) { if (V === R || V.t.roller || V.t.tank || V.air || V.sinkT != null || V.t.bus || (V.lay === -1) !== (R.lay === -1)) continue;   // (Z478: one in a
      // rail tunnel and one up on the street: never) box cannot reach it (farther on an
      const reach = V.t.L / 2 + V.t.W / 2 + rad + 1e-6; if (!(V.crush && V.crush.by === R) && (Math.abs(V.st.x - px) > reach || Math.abs(V.st.y - py) > reach)) continue;   // axis
      // than its half-length + half-width + the drum's radius: no contact) and not under this roller — passed as before, without its box made
      const o = obb(V), c = pedContact(W, V, o, { x: px, y: py, rad });
      // Z80: crushed only while under the roller (its drums and middle); got out from under it: stays dented, no more crushing
      const under = () => [-1, 0, 1].some((k) => pedContact(W, V, o, { x: R.st.x + f[0] * k * (R.t.L / 2 - 0.12), y: R.st.y + f[1] * k * (R.t.L / 2 - 0.12),
        rad: R.t.W / 2 }));
      if (!c && !(V.crush && V.crush.by === R && under())) { if (V.crush && V.crush.by === R && !V.crush.seat) { V.crush.by = null; const Q = carOf(W, V, true);
        if (Q) event(W, 'hit', 'wyrwałeś się spod walca', Q.id); } continue; }   // (zmpgracz, D970: whoever sits in it)
      if (!V.crush) { const lx = (dx - V.st.x) * o.f[0] + (dy - V.st.y) * o.f[1]; V.crush = { from: lx >= 0 ? 1 : -1, d: 0, knocks: 0, by: R }; V.st.v = 0; V.st.w = 0; if (V.ai) knock(V, W); event(W, 'hit', `walec wjeżdża na ${V.t.name.split(' ')[0]}`); }
      const K = V.crush; if (K.by && K.by !== R) continue; K.by = R; V.st.v = 0; V.st.w = 0; if (V.ai) V.ai.hit = 40;   // pinned under the drum
      // the knocks come while it climbs the front, before the bonnet   // Z84: metal giving way (sound)
      K.d = Math.min(V.t.L, K.d + (R.t.tank ? TANK.crush : CRUSH.speed)); R.st.v *= R.t.tank ? TANK.drag : 0.5; if (W.cycle % 6 === 0 && K.d < V.t.L) W.sfx.push({ type: 'crush', u: K.d / V.t.L });
        const q = Math.floor(K.d / (V.t.L * CRUSH.bonnet / CRUSH.knocks));
      if (q > K.knocks && K.knocks < CRUSH.knocks) { K.knocks = q; W.sfx.push({ type: 'wall', u: 0.12 }); const Q = carOf(W, V, true);   // zmpgracz (D970): whoever sits in it
        if (Q) { if (Q === W.players[0]) W.shake = Math.max(W.shake || 0, 6); wstrzas(W, 6, Q); event(W, 'hit', `puk — walec na masce (${q}/${CRUSH.knocks})`, Q.id); } }
      if (V.ai && !K.bailed && K.d > V.t.L * 0.2 && K.d < V.t.L * CRUSH.seat) { K.bailed = true; const p = newPed(W, V.st.x + o.r[0] * (V.t.W / 2 + 0.25), V.st.y + o.r[1] * (V.t.W / 2 + 0.25), 'flee'); p.car = { st: { x: R.st.x, y: R.st.y } }; p.spd = 0.06; p.timer = 90; V.ai = null; event(W, 'door', 'kierowca wyskakuje spod walca'); }   // K39: the driver jumps out in time
      if (K.d >= V.t.L * CRUSH.seat && !K.seat) { K.seat = true; const Q = carOf(W, V, true); if (Q) playerDies(W, 'walec doszedł do fotela', Q); V.state = 'wreck'; V.dmg = 1; } } }   // K37: the seat
  // zone (D970: the one in it, any player — was the first only: a guest sat on in the flattened car)
}
