// @furki rank=890 core
// @furki export=TANK,tankWeapons,cityTank,TANKHP,tankArmour,tankArmed,tankProof
// furki sandbox — Z122 (Michał 24.11: „Naprawdę duże pojazdy: autobus i śmieciarka są — brakuje czołgu”, OWN): a tank. Slow (0.2 b/c at
// most), very heavy (30 cars' mass: a car ramming it hardly moves it); it rolls over cars and crushes them as the roller does, only
// quicker and hardly slowing (crush.js); its turret turns on its own — the weapon keys (next / prev) turn it 3° a step — and the fire
// key fires the cannon along it every 40 steps: a shell that bursts like a rocket. In the town one stands as a monument at the paths'
// crossing of the park nearest the start (Polish towns have them); the door key takes it. The estate has none (its trace stays).
const TANK = { vcap: 0.2, turn: 3, crush: 0.035, drag: 0.85, muzzle: 0.95, near: [92.5, 106.5] };
Object.assign(VT, { TANK: { name: 'czołg', p: 'TANK', L: 1.5, W: 0.9, col: 'tank', m: 30, tank: true, drive: 'tracks' } });   // (~30 t against a ~1 t car)
PARAMS.TANK = { ...PARAMS.C, vcap: TANK.vcap };   // the slow car's handling, held to the tank's top speed (no OBS number changes)
Object.assign(WEAPON, { shell: { name: 'działo czołgu', every: 40, speed: 0.42, range: 9, perCount: 1, kind: 'rocket', splash: 1.6, own: true } });
function tankWeapons(W, c, P) {   // weapons.js stepWeapons: in a tank the weapon keys turn the turret and the trigger fires the cannon
  const V = !P.foot && P.car; if (!V || !V.t.tank) return false;
  V.turret = ((V.turret || 0) + (c.next ? TANK.turn : 0) - (c.prev ? TANK.turn : 0) + 360) % 360; if (P.cool > 0) P.cool--;
  if (!c.fire || P.cool > 0 || V.state === 'wreck') return true;
  if (V.shells != null && V.shells <= 0) { P.cool = WEAPON.shell.every; event(W, 'hit', 'czołg: brak pocisków', P.id); return true; }   // Z193: the base's tank has 6 shells
  if (V.shells != null) V.shells--;
  const a = (V.st.heading + V.turret) * D2R, f = [Math.sin(a), Math.cos(a)], w = WEAPON.shell, x = V.st.x + f[0] * TANK.muzzle, y = V.st.y + f[1] * TANK.muzzle;
  P.cool = w.every; W.shots.push({ x, y, vx: f[0] * w.speed, vy: f[1] * w.speed, left: w.range, w: 'shell', t: 0, owner: V, pid: P.id, z: vehZ(V) });
  W.sfx.push({ type: 'shot', w: 'rocket' }); W.flashes.push({ x, y, r: 0.7, a: 0.7, t: 3 }); return true;
}
function cityTank() {   // the park nearest the start: the tank at its paths' crossing, facing north
  const P = LOTS.filter((l) => l.park).sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - TANK.near[0], (a.y0 + a.y1) / 2 - TANK.near[1])
    - Math.hypot((b.x0 + b.x1) / 2 - TANK.near[0], (b.y0 + b.y1) / 2 - TANK.near[1]))[0];
  return P ? { x: (P.x0 + P.x1) / 2, y: (P.y0 + P.y1) / 2, h: 0 } : null;
}
// Z273 (Michał 18.12: „odporniejszy czołg — tak!”, D214, OWN; the night audit v230 „baza”: a stolen tank wrecked by one car exploding beside
// it, or by its own shell bursting on a wall at its muzzle). TANKHP (always on — its switch went in D363):
// armour of TANKHP.hp; a blast on it (a rocket, another tank's shell) takes TANKHP.shot, a car exploding beside it TANKHP.chain,
// a fire's blast TANKHP.fire — 6 rockets or 10 cars blowing up next to it wreck it, below half it smokes; bullets (yours, the police's
// rifles, the soldiers') only spark off it, nothing sets it alight, a crash never dents it; its own shell never hurts it, and the shell is
// armed only TANKHP.arm b from the muzzle — closer it hits as a slug, no burst (a wall or a car right at the gun: no blast in your face).
const TANKHP = { hp: 120, shot: 20, chain: 12, fire: 20, arm: 1.2, smoke: 60 };
WEAPON.slug = { name: 'nieuzbrojony pocisk czołgu', every: 40, speed: 0.42, range: 9, perCount: 1, kind: 'bullet' };   // (stepShots: a shell before it is armed)
const tankArmed = (s) => !(s.w === 'shell' && WEAPON.shell.range - s.left < TANKHP.arm);   // weapons.js stepShots
const tankProof = (V) => !!V.t.tank;   // bullets, fire, crashes: nothing (collide.js, firetruck.js, police.js, base_army.js)
function tankArmour(W, V, cause, P) {   // collide.js explode: true — the armour took it, the tank stands
  if (!tankProof(V)) return false; const Q = W.players.find((R) => !R.foot && R.car === V);
  if (cause === 'shot' && P && P === Q) return true;   // its own shell (the driver's: a tank fires nothing else)
  const hit = cause === 'shot' ? TANKHP.shot : cause === 'chain' ? TANKHP.chain : cause === 'fire' ? TANKHP.fire : 0;
  if (!hit) return true; V.arm = (V.arm ?? TANKHP.hp) - hit; if (V.arm <= 0) return false;
  if (V.state === 'ok' && V.arm <= TANKHP.smoke) V.state = 'smoke'; W.flashes.push({ x: V.st.x, y: V.st.y, r: 1.2, a: 0.8, t: 6 }); W.sfx.push({ type: 'knock' });
  if (Q) event(W, 'hit', `czołg trafiony — pancerz ${Math.round(100 * V.arm / TANKHP.hp)}%`, Q.id); return true; }
