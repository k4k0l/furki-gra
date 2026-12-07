// furki sandbox — Z122 (Michał 24.11: „Naprawdę duże pojazdy: autobus i śmieciarka są — brakuje czołgu”, OWN): a tank. Slow (0.2 b/c at
// most), very heavy (30 cars' mass: a car ramming it hardly moves it); it rolls over cars and crushes them as the roller does, only
// quicker and hardly slowing (crush.js); its turret turns on its own — the weapon keys (next / prev) turn it 3° a step — and the fire
// key fires the cannon along it every 40 steps: a shell that bursts like a rocket. In the town one stands as a monument at the paths'
// crossing of the park nearest the start (Polish towns have them); the door key takes it. The estate has none (its trace stays).
const TANK = { vcap: 0.2, turn: 3, crush: 0.035, drag: 0.85, muzzle: 0.95, near: [92.5, 106.5] };
Object.assign(VT, { TANK: { name: 'czołg', p: 'TANK', L: 1.5, W: 0.9, col: 'tank', m: 30, tank: true, drive: 'rwd' } });   // (~30 t against a ~1 t car)
PARAMS.TANK = { ...PARAMS.C, vcap: TANK.vcap };   // the slow car's handling, held to the tank's top speed (no OBS number changes)
Object.assign(WEAPON, { shell: { name: 'działo czołgu', every: 40, speed: 0.42, range: 9, perCount: 1, kind: 'rocket', splash: 1.6, own: true } });
function tankWeapons(W, c, P) {   // weapons.js stepWeapons: in a tank the weapon keys turn the turret and the trigger fires the cannon
  const V = !P.foot && P.car; if (!V || !V.t.tank) return false;
  V.turret = ((V.turret || 0) + (c.next ? TANK.turn : 0) - (c.prev ? TANK.turn : 0) + 360) % 360; if (P.cool > 0) P.cool--;
  if (!c.fire || P.cool > 0 || V.state === 'wreck') return true;
  const a = (V.st.heading + V.turret) * D2R, f = [Math.sin(a), Math.cos(a)], w = WEAPON.shell, x = V.st.x + f[0] * TANK.muzzle, y = V.st.y + f[1] * TANK.muzzle;
  P.cool = w.every; W.shots.push({ x, y, vx: f[0] * w.speed, vy: f[1] * w.speed, left: w.range, w: 'shell', t: 0, owner: V, pid: P.id, z: vehZ(V) });
  W.sfx.push({ type: 'shot', w: 'rocket' }); W.flashes.push({ x, y, r: 0.7, a: 0.7, t: 3 }); return true;
}
function cityTank() {   // the park nearest the start: the tank at its paths' crossing, facing north
  const P = LOTS.filter((l) => l.park).sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - TANK.near[0], (a.y0 + a.y1) / 2 - TANK.near[1])
    - Math.hypot((b.x0 + b.x1) / 2 - TANK.near[0], (b.y0 + b.y1) / 2 - TANK.near[1]))[0];
  return P ? { x: (P.x0 + P.x1) / 2, y: (P.y0 + P.y1) / 2, h: 0 } : null;
}
