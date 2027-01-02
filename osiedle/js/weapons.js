// @furki rank=410 core
// @furki export=WEAPON,CRATE,give,fire,pedZ,footZ,sameZ,blast,switchWeapon,stepWeapons,LEVELHIT,punch,frag,pvpHit,WAKE,BLOWDOLL,fistHit,scare
// furki sandbox — crates, weapons and projectiles, from stage S3 (OBS-mod in the demo) unless marked OWN.
// S3: a crate is NOT opened by walking over it; a punch from ≤0.33 b, one bullet, or a car driving over it opens it (a car also
// collects the item at once); the item is then picked up by walking over it. Bullets fly 0.237 b/c and appear 0.39 b ahead
// one cycle after the press. Pistol: one shot per 10 cycles, counter −1 per shot. Machine gun: one bullet per cycle while held,
// counter −1 per 5 bullets. Ammo shown is capped at 99; the newest weapon becomes the selected one. No firing from a car.
const WEAPON = {
  pistol: { name: 'pistolet', every: 10, speed: 0.237, range: 4, perCount: 1, kind: 'bullet' },
  mg: { name: 'karabin', every: 1, speed: 0.237, range: 4, perCount: 5, kind: 'bullet' },
  rocket: { name: 'wyrzutnia', every: 20, speed: 0.3, range: 8, perCount: 1, kind: 'rocket', splash: 1.4, own: true },   // OWN: not in the demo's crates
  flame: { name: 'miotacz', every: 1, speed: 0.17, range: 2.4, perCount: 5, kind: 'flame', own: true, start: 0.12 },     // OWN
};
const CRATE = { types: ['pistol', 'mg', 'rocket', 'flame'], ammo: { pistol: 20, mg: 99, rocket: 10, flame: 50 }, cap: 99, breakCycles: 12,
  punchReach: 0.33, respawn: 1200, r: 0.14 };   // crate ≈ 0.28 b across (a 16-px object in a 64-px block)   // respawn OWN (none seen within 690 cycles)
const SHOT0 = 0.39;   // bullet first seen this far ahead of the shooter (S3)

function placeCrates(W) {
  W.crates = []; const R = rng(31);
  const spots = [[ROAD + PX + 0.3, ROAD + 2.2, 'pistol'], [ROAD + PX + 0.3, ROAD + 3.2, 'mg'], [ROAD + PX + 0.3, ROAD + 4.2, 'pistol'], [ROAD + PX + 0.3, ROAD + 5.2, 'rocket'],
    [ROAD + PX + 0.3, ROAD + 1.2, 'flame']];   // Z37: the only flamethrower (7% of the random crates) lay across the river — one fixed by the start
  spots.forEach(([x, y, type]) => W.crates.push({ x, y, type, st: 'crate', t: 0 }));
  for (let k = 0; k < 12; k++) { const l = LOTS[Math.floor(R() * LOTS.length)], e = ringOf(l)[Math.floor(R() * 4)], u = R();
    W.crates.push({ x: e[0], y: e[1], type: u < 0.45 ? 'pistol' : u < 0.85 ? 'mg' : u < 0.93 ? 'rocket' : 'flame', st: 'crate', t: 0 }); }
  W.inv = { pistol: 0, mg: 0, rocket: 0, flame: 0 }; W.weapon = null; W.shots = []; W.cool = 0; W.lastSwitch = 0; W.mgSub = 0;
}
const counter = (P, t) => (t === 'mg' || t === 'flame' ? Math.ceil(P.inv[t] / WEAPON[t].perCount) : P.inv[t]);   // Z112: P — whose (W: the first player)
function give(W, c, P = W.players[0]) {
  const w = WEAPON[c.type], cap = CRATE.cap * w.perCount;
  P.inv[c.type] = Math.min(cap, (P.inv[c.type] || 0) + CRATE.ammo[c.type] * w.perCount); P.weapon = c.type;   // (M2, D564: a key he never had is 0, not NaN)
  c.st = 'gone'; c.t = 0; W.popups.push({ x: c.x, y: c.y, txt: w.name, t: 34 }); W.sfx.push({ type: 'pickup', to: P.id });
  event(W, 'pick', `${w.name}: ${counter(P, c.type)}` + (w.hint ? ' — ' + w.hint : ''), P.id);   // Z112: told to him, his own count
}
function openCrate(W, c, how, P) {   // Z112: P — the player whose car drove it open gets the item (it went to the first player)
  if (c.st !== 'crate') return; c.st = 'breaking'; c.t = CRATE.breakCycles; W.sfx.push({ type: 'wall', u: 0.05 }); if (how === 'car') give(W, c, P); }
function stepCrates(W) {   // S2b: the world's crates — their timers every cycle; picked up / driven open by each player who can act
  const act = W.players.filter((P) => !P.dead && !P.entering && !P.busted);
  for (const c of W.crates) {
    if (c.st === 'gone') { if (++c.t >= CRATE.respawn) { c.st = 'crate'; c.t = 0; } continue; }
    if (c.st === 'breaking' && --c.t <= 0) c.st = 'item';
    for (const P of act) { const me = posOf(W, P), d = Math.hypot(c.x - me.x, c.y - me.y);
      if (!P.foot && d < 0.55) { if (c.st === 'crate') openCrate(W, c, 'car', P); else if (c.st === 'item') give(W, c, P); }
      else if (P.foot && c.st === 'item' && d < 0.2) give(W, c, P); }
  }
}
function switchWeapon(W, dir, P = W.players[0]) {
  const have = wtypes(P).filter((t) => P.inv[t] > 0); if (!have.length) { P.weapon = null; return; }   // Z189: and the gadgets (gadgets.js)
  const i = have.indexOf(P.weapon); P.weapon = have[((i < 0 ? 0 : i + dir) + have.length) % have.length];
  if (WEAPON[P.weapon].kind === 'gadget') P.fireLock = true;   // Z189: a held trigger never launches one — it is let go first
}
function punch(W, P = W.players[0]) {   // fists: fire with no weapon on foot (S3: a punch opens a crate from ≤0.33 b); Z10: a forgiving cone, visible and audible
  if (P.cool > 0) return; P.cool = 6; P.punchT = 5; P.punchN = (P.punchN || 0) + 1; W.sfx.push({ type: 'knock' });   // (Z85: odd a jab, even a kick — drawn)
  const a = P.foot.heading * D2R, f = [Math.sin(a), Math.cos(a)];
  for (const c of W.crates) { if (c.st !== 'crate') continue; const rx = c.x - P.foot.x, ry = c.y - P.foot.y, ahead = rx * f[0] + ry * f[1], side = Math.abs(rx * f[1] - ry * f[0]);
    if (ahead > -0.05 && ahead < CRATE.punchReach + CRATE.r + 0.12 && side < CRATE.r + 0.15) openCrate(W, c, 'punch'); }
  // Z82: a punch hits a prop (a bin tips, a melon rolls)
  for (const q of W.props || []) { if (q.gone || q.lifted || q.kind === 'coin') continue; const rx = q.x - P.foot.x, ry = q.y - P.foot.y, ahead = rx * f[0] + ry * f[1],
    side = Math.abs(rx * f[1] - ry * f[0]);
    if (ahead > -0.05 && ahead < q.r + 0.3 && side < q.r + 0.12) { const u = Math.min(0.12, PROP.punch * (0.2 / q.m) ** 0.5); hitProp(W, q, f[0] * u, f[1] * u); } }
  if (typeof duzePunch === 'function') duzePunch(W, f, P);   // Z374 / Z375 (zreag v271, D1310): fists on a stall, a kiosk, the scaffolding (reag_duze.js)
  courierPunch(W, f, P);   // K1: knock the bag holder down
  fistHit(W, f, P);   // Z119: people, the dog, another player
}
// Z119 (Michał 2.12: „ciosy nic nie robią”, OWN): a jab or a kick hits the nearest one in reach — the reach is where the drawn fist or shoe
// ends (FIST.jab / FIST.kick from the body's centre; view_crane.js draws it so). A pedestrian or an officer goes down (a kick longer, pushed
// further), then gets up and runs off — an officer or an angry driver goes on as before; three blows kill (a kick counts two, the one on the
// ground too; Z518 FIST3, zadyma.js: a kick counts one — one hit, two more blows to kill). The dog is hurt (dogs.js hurtDog). Another player on foot loses health and staggers.
const FIST = { jab: 0.2, kick: 0.24, side: 0.12, down: 30, downKick: 45, push: 0.05, pushKick: 0.12, kill: 3, dmg: 8, dmgKick: 12, stagger: 8 };
// Z208 (Michał 5.12: „Raz uderzony przechodzień powinien w końcu się ocknąć i wstać”): a passer-by standing still (idle 900 c, a scene's,
// a chat's, a gawker's) lay as long as his old mode's timer — 30 s; WAKE: the blow's own time on the ground (on: false — v195)
const WAKE = { on: true };
// Z208 („Leżące ciało bite powinno być targane jak rag doll”, OWN): every blow is remembered on the person (step, direction, a kick) — the
// view (view_ragdoll.js) throws the body and limbs that way; the network frame carries it to the guest (on: false — nothing recorded)
const BLOWDOLL = { on: true, fresh: 40 };
// (Z245: a crewman at his work is out of a fist's reach only with CREWHURT off — crews.js crewCalm)
const FISTLESS = new Set(['dead', 'gone', 'carried', 'burning', 'courier', 'rival', 'ferry', 'board', 'crewman']), KEEPS = new Set(['cop', 'chase', 'rage', 'back']);
function fistHit(W, f, P) {
  const kick = P.punchN % 2 === 0, reach = kick ? FIST.kick : FIST.jab, at = (x, y, r) => { const rx = x - P.foot.x, ry = y - P.foot.y, a = rx * f[0] + ry * f[1];
    return a > 0 && a < reach + r && Math.abs(rx * f[1] - ry * f[0]) < FIST.side + r ? a : Infinity; };
  let best = { d: Infinity }; const lvl = MAPCAP.city || LEVELHIT.on, lv = lvl && footZ(P.foot), off = (z) => lvl && !sameZ(z, lv);   // v118 (town; Z178: the
  // estate's viaduct too): a fist reaches only its own level, as a
  // shot (Z116) — a platform, a train of the rail, the flyover's deck, the street — and never into a train
  for (const p of W.peds) { if ((FISTLESS.has(p.mode) && !crewCalm(p)) || off(pedZ(p))) continue; const d = at(p.x, p.y, 0.08); if (d < best.d) best = { d, p }; }
  for (const D of W.dogs || []) { if (D.dead || off(groundZ(D.x, D.y))) continue; const d = at(D.x, D.y, DOG.r); if (d < best.d) best = { d, D }; }
  for (const Q of W.players) { if (Q === P || !Q.foot || Q.dead || (lvl && (Q.foot.ride || off(footZ(Q.foot))))) continue; const d = at(Q.foot.x, Q.foot.y, 0.1);
    if (d < best.d) best = { d, Q }; }
  if (best.p) { const p = best.p, m0 = p.mode, f3 = typeof FIST3 === 'object' && FIST3.on; p.hits = (p.hits || 0) + (kick ? (f3 ? FIST3.kick : 2) : f3 ? FIST3.jab : 1);   // Z518 (FIST3): a blow is one
    W.flashes.push({ x: p.x, y: p.y, r: 0.25, a: 0.5, t: 4 });
    if (pedHeld(p)) { kill(W, p, null, p.mode === 'czolga' ? 'ranny dobity' : 'porażony dobity', undefined, P); return; }   // M2 (D563): crawling, shocked — finished off
    if (p.hits >= FIST.kill) { kill(W, p, null, p.cop ? 'policjant zatłuczony' : 'pieszy zatłuczony', undefined, P); if (f3) zadFling(W, p, P, kick); return; }   // (Z518: thrown the blow's way)
    if (p.cop) { crime(W, 'copHit', p.x, p.y, P); copPunched(W, p, P); }   // Z149: one kneeling on somebody lets go and comes for you
    const u = kick ? FIST.pushKick : FIST.push; [p.x, p.y] = pushOutFixed(p.x + f[0] * u, p.y + f[1] * u, 0.09);
    const was = p.mode === 'down', lie = kick ? FIST.downKick : FIST.down;
    if (!was) { if (KEEPS.has(p.mode)) p.after = [p.mode, p.timer, W.cycle + 1e9]; else { p.after = ['flee', 60, W.cycle + 1e9]; p.car = { st: { x: P.foot.x, y: P.foot.y } }; } }
    p.mode = 'down'; p.timer = WAKE.on && !was ? lie : Math.max(p.timer || 0, lie);   // Z208 (WAKE): the old mode's timer is not his time on the ground
    if (BLOWDOLL.on) { p.blowC = W.cycle; p.blowA = Math.round(P.foot.heading); p.blowK = kick ? 1 : 0; p.blowUp = was ? 0 : 1; }   // Z208: the rag doll is thrown the blow's way
    // (Z518: blowUp — he stood when hit: view_bitka.js draws his reel; a guest tells it by what he saw)
    if (typeof zadHit === 'function') zadHit(W, p, P, kick, m0);   // Z518 (ZADYMA, zadyma.js): a tough one gets up and hits back, another shouts for friends
    event(W, 'hit', `${kick ? 'kopniak' : 'cios'} — ${p.cop ? 'policjant' : 'przechodzień'} leży`, P.id); }
  else if (best.D) hurtDog(W, best.D, kick ? 2 : 1, kick ? 'kopnięty pies' : 'uderzony pies', P);
  else if (best.Q && typeof odrShield === 'function' && odrShield(W, best.Q)) { /* Z392 (D761): protected after his spawn */ }
  else if (best.Q) { const Q = best.Q; Q.hp = Math.max(0, (Q.hp ?? 100) - (kick ? FIST.dmgKick : FIST.dmg)); Q.foot.down = Math.max(Q.foot.down || 0, FIST.stagger);
    pvpCrime(W, P, Q, Q.hp <= 0);   // Z150 (D119): in front of the police a crime
    W.flashes.push({ x: Q.foot.x, y: Q.foot.y, r: 0.3, a: 0.6, t: 4 });
    if (Q.hp <= 0) { playerDies(W, `zatłuczony przez gracza ${pname(P)}`, Q); frag(W, P, Q); } else event(W, 'hit', `${kick ? 'kopniak' : 'cios'} — zdrowie ${Q.hp}`, Q.id); }
    // (Z125: a fist kill is the killer's frag too, by name)
}
function scare(W, x, y) {   // S4 (n=1): pedestrians within 3 b turn away and walk off slowly, no running
  for (const p of W.peds) if ((p.mode === 'walk' || p.mode === 'idle' || p.mode === 'cross' || p.mode === 'busWait' || p.mode === 'alight' || p.mode === 'ice' || p.mode === 'busk' || p.mode === 'listen' || p.mode === 'tip' || p.mode === 'grab' || p.mode === 'leash' || crewCalm(p)) && Math.hypot(p.x - x, p.y - y) < 3) { p.mode = 'flee'; p.car = { st: { x, y } }; p.spd = 0.03; p.timer = 60; }
}
const carGun = (P) => ((P.weapon === 'pistol' || P.weapon === 'mg') && P.inv[P.weapon] > 0 ? P.weapon : P.inv.mg > 0 ? 'mg' : P.inv.pistol > 0 ? 'pistol' : null);   // Z32
function fireFromCar(W, P = W.players[0]) {   // Z32 (OWN: the demo allows no shooting from a car, S3): pistol or machine gun out of the driver's window, to the left (Z50)
  const V = P.car; if (!V || V.state === 'wreck' || P.dead || P.cool > 0) return;
  const t = carGun(P);
  if (!t) { if (P.weapon && !P.hintCar) { P.hintCar = 1; evDla(W, 'pick', 'z auta strzelasz tylko z pistoletu albo karabinu, przez okno kierowcy w lewo', P); } return; }
  // Z50: out of the driver's window — the left side (Michał 27.11: the right was the passenger's side); the entry door stays (Z3, REF)
  const w = WEAPON[t], a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [-Math.cos(a), Math.sin(a)], fw = V.t.door ?? 0.05, [vx, vy] = velOf(V.st);
  const ox = V.st.x + r[0] * (V.t.W / 2 + 0.08) + f[0] * fw, oy = V.st.y + r[1] * (V.t.W / 2 + 0.08) + f[1] * fw;
  W.shots.push({ x: ox, y: oy, vx: r[0] * w.speed + vx, vy: r[1] * w.speed + vy, left: w.range, w: t, t: 0, owner: V, pid: P.id, z: vehZ(V) });   // S5.3: who fired
  P.inv[t] -= 1; P.cool = w.every; P.weapon = t; W.sfx.push({ type: 'shot', w: t }); scare(W, V.st.x, V.st.y); stimEmit(W, 'shot', V.st.x, V.st.y, P.id);
  W.flashes.push({ x: ox + r[0] * 0.15, y: oy + r[1] * 0.15, r: 0.45, a: 0.5, t: 2 });
}
function fire(W, P = W.players[0]) {
  if (P.entering) return;
  if (!P.foot) { fireFromCar(W, P); return; }
  const w = P.weapon && WEAPON[P.weapon];
  if (w && w.kind === 'gadget') { launchGadget(W, P); return; }   // Z189: the drone, the RC car (gadgets.js)
  if (!w || P.inv[P.weapon] <= 0) { if (!P.foot.ride) punch(W, P); return; }   // (v118: no fists through a train's wall)
  if (P.cool > 0) return;
  if (typeof bronFire === 'function' && bronFire(W, P, w)) return;   // M2 (D564): the chainsaw, the ray gun, the Tesla bomb (bron.js)
  const a = P.foot.heading * D2R, f = [Math.sin(a), Math.cos(a)];
  const s0 = w.start ?? SHOT0;
  if (w.kind === 'bullet' || w.kind === 'rocket') {   // Z66: the bullet starts s0 ahead, so a crate under you or touching you was never hit
    const cr = W.crates.find((q) => q.st === 'crate' && Math.max(0, (q.x - P.foot.x) * f[0] + (q.y - P.foot.y) * f[1]) <= s0 + CRATE.r
      && Math.abs((q.x - P.foot.x) * f[1] - (q.y - P.foot.y) * f[0]) < CRATE.r && Math.hypot(q.x - P.foot.x, q.y - P.foot.y) < s0 + CRATE.r);
    if (cr) { if (w.kind === 'rocket') blast(W, cr.x, cr.y, w.splash, P, undefined, w); else openCrate(W, cr, 'shot');
      P.inv[P.weapon] -= 1; P.cool = w.every; W.sfx.push({ type: 'shot', w: P.weapon }); scare(W, P.foot.x, P.foot.y); stimEmit(W, 'shot', P.foot.x, P.foot.y, P.id);
      W.flashes.push({ x: P.foot.x + f[0] * 0.3, y: P.foot.y + f[1] * 0.3, r: 0.45, a: 0.5, t: 2 }); if (P.inv[P.weapon] <= 0) switchWeapon(W, 1, P); return; } }
  const aj = a + (w.kind === 'flame' ? (W.xR() - 0.5) * 0.25 : 0), fx = Math.sin(aj), fy = Math.cos(aj);
  W.shots.push({ x: P.foot.x + f[0] * s0, y: P.foot.y + f[1] * s0, vx: fx * w.speed, vy: fy * w.speed, left: w.range - s0, w: P.weapon, t: 0,
    high: !!(P.foot.roof || P.foot.ride), pid: P.id, z: footZ(P.foot) });   // Z20: fired from a roof it flies over the buildings (v118: from a train too)
  P.inv[P.weapon] -= 1; P.cool = w.every; W.sfx.push({ type: 'shot', w: P.weapon }); scare(W, P.foot.x, P.foot.y); stimEmit(W, 'shot', P.foot.x, P.foot.y, P.id);
  W.flashes.push({ x: P.foot.x + f[0] * 0.3, y: P.foot.y + f[1] * 0.3, r: w.kind === 'flame' ? 0.8 : 0.45, a: 0.5, t: 2 });
  if (P.inv[P.weapon] <= 0) switchWeapon(W, 1, P);
}
function blast(W, x, y, r, P = W.players[0], z, w) {   // S5.3: P — whose rocket; Z116: z — the height it bursts at; Z363: w — its row   // OWN rocket splash
  const at = (h) => z == null || sameZ(z, h);
  breakNear(W, x, y, BREAK.blastR);   // K7
  W.blasts.push({ x, y, t: 0 }); W.flashes.push({ x, y, r: 2.6, a: 1, t: 12 }); W.sfx.push({ type: 'boom' }); W.shake = 10; wstrzas(W, 10, { x, y }); W.scorch.push({ x, y, r: 0.7 }); while (W.scorch.length > 40) W.scorch.shift(); stimEmit(W, 'boom', x, y, P ? P.id : null);
  for (const p of W.peds) if (p.mode !== 'dead' && Math.hypot(p.x - x, p.y - y) < r && at(pedZ(p))) kill(W, p, null, 'pieszy zginął od rakiety', { burst: [x, y] }, P);
  for (const D of W.dogs || []) if (!D.dead && Math.hypot(D.x - x, D.y - y) < r && at(groundZ(D.x, D.y))) killDog(W, D, 'pies zginął od rakiety', P);   // Z115
  if (MAPCAP.animals && typeof zooBlast === 'function') zooBlast(W, x, y, r, P, z);   // Z304: the farm animals (animals_gore.js)
  for (const V of W.veh) if (Math.hypot(V.st.x - x, V.st.y - y) < r + V.t.L / 2 && at(vehZ(V))) explode(W, V, 'shot', P);
  for (const V of W.veh) if (Math.hypot(V.st.x - x, V.st.y - y) < 2.5 * r + V.t.L / 2) alarm(W, V);   // K23: a blast nearby sets alarms off
  for (const c of W.crates) if (c.st === 'crate' && Math.hypot(c.x - x, c.y - y) < r) openCrate(W, c, 'shot');   // Z9
  // K19, Z96: by weight
  if (PROPS2.on) d2Blast(W, x, y, 2.5 * r);   // Z306: the household things in reach wake up for the push (props2.js)
  if (typeof reagBlast === 'function') reagBlast(W, x, y, r, P);   // M5 (zreag, D602): the castles burst, the trampolines tear, their children fly (reakcja.js)
  doniceBlast(W, x, y, r, P, z);   // Z350 (zwyp, D480): the promenade's planters in reach break into rubble — a way in (donice.js)
  szkloBlast(W, x, y, r, P, z, w);   // Z363 (zsz2, D810): its row's trafienie.fasada — the façades' windows in reach break, their glass falls (szklo.js)
  if (OPONY.on) oponyBlast(W, x, y, r);   // Z477 (zopony, D1241): the tyres in reach go flat (opony.js)
  for (const q of W.props || []) { const d = Math.hypot(q.x - x, q.y - y); if (!q.gone && d < 2.5 * r) { if (q.kind === 'melon' && d < r) smash(W, q); else { const u = Math.min(0.5,
    PROP.blastJ / q.m * (1 - d / (2.5 * r)));
    hitProp(W, q, (q.x - x) / (d || 1) * u, (q.y - y) / (d || 1) * u, d < r ? 'blast' : undefined); } } }
  for (const Q of W.players) { const f = Q.foot; if (!f || Q.dead || Q.entering || !at(footZ(f))) continue; const d = Math.hypot(f.x - x, f.y - y);   // Z26 (OWN): inside the
    // blast you die, near it you are knocked down and thrown; Z125 / AI-B1: every player on foot, a rocket of another player is his frag
    if (d < 1.6 * r) { const ux = d > 1e-3 ? (f.x - x) / d : -Math.sin(f.heading * D2R), uy = d > 1e-3 ? (f.y - y) / d : -Math.cos(f.heading * D2R), push = Math.max(0.15, (1.6 * r - d) * 0.6);
      [f.x, f.y] = pushOutCircle(f.x + ux * push, f.y + uy * push, 0.1, W); f.walking = false;
      if (d < 0.6 * r) { if (P && Q !== P) { pvpCrime(W, P, Q, true); playerDies(W, `zabity rakietą gracza ${pname(P)}`, Q); frag(W, P, Q); }
        else playerDies(W, 'własna rakieta wybuchła Ci przed nosem', Q); }
      else { f.down = 50; if (P && Q !== P) pvpCrime(W, P, Q, false); event(W, 'knock', 'wybuch cię przewrócił i odrzucił', Q.id); } } }
  if (MAPCAP.city) for (const Q of W.players) if (Q.foot) railKeep(Q.foot);   // v118: thrown on a platform of the rail you stay on it (rail.js)
}
// Z116 (Michał 2.12: „stojąc na wiadukcie policjant może mnie zastrzelić z poziomu ulicy”, OWN): a shot keeps the height it was fired
// from — the street, the viaduct's deck, a stair, a roof — and hits only what stands within half a storey of it; a blast likewise.
const ZTOL = 0.5, sameZ = (a, b) => Math.abs((a || 0) - (b || 0)) <= ZTOL;
const LEVELHIT = { on: true };   // Z178 (OWN, 5.12): fists, the courier's punch and the bag keep to their level on the estate's viaduct too (the town did)
const footZ = (f) => (f.sewer ? LEVEL.sewer : f.pp ? f.z || 0 : f.roof ? roofH(f.x, f.y) : f.stair || f.ride || f.zjazd ? f.z || 0 : f.swim ? LEVEL.water : levelOf(f.x, f.y, f.lay));   // (v118: in a train;
// Z142: swimming — under a bridge the span is no water, and the bridge's level reached him)
const pedZ = (q) => (q.upZ != null ? q.upZ : q.pp ? q.pp.z || 0 : MAPCAP.city && !q.lay && rampUp(q.x, q.y) ? 0 : levelOf(q.x, q.y, q.lay));   // Z141: people never stand on a flyover's
// raised ramp (they are pushed off it) — one caught in its band for a step is at the street's level, not the ramp's
const vehZ = (V) => (V.t && V.t.boat ? LEVEL.water : levelOf(V.st.x, V.st.y, V.lay));   // Z142: a boat is on the water, under a bridge too
// Z125 / AI-B1 (MANIFEST-AI §5, D49 OWN): players hit each other — pistol 25 of 100 health (as a police bullet, D32), the machine gun 10 a
// bullet, the flamethrower 4 a step in its stream; the killer gets the frag (+1000, not a crime: the match's point); a rocket kills in its blast
const PVP = { pistol: 25, mg: 10, flame: 4, frag: 1000 }, pname = (P) => P.name || P.id;   // (Z125: a bot by its name, „Dzik [BOT]”)
function frag(W, P, Q) { P.frags = (P.frags || 0) + 1; P.score += PVP.frag; event(W, 'kill', `trafiłeś gracza ${pname(Q)} — frag (${P.frags})`, P.id); W.sfx.push({ type: 'kill', to: P.id });
  if (W.lg && typeof lgFrag === 'function') lgFrag(W, P, Q); }   // P3 (zsz1, D743): who killed the wanted player takes his bounty (list_gonczy.js)
function pvpHit(W, Q, P, w) {   // a shot of player P in player Q on foot (the flame once a step)
  if (typeof odrShield === 'function' && odrShield(W, Q)) return;   // Z392 (D761): protected after his spawn (odrodzenie.js)
  if (w.kind === 'flame') { if (Q.flameAt === W.cycle) return; Q.flameAt = W.cycle; } const dmg = PVP[w.kind === 'flame' ? 'flame' : WEAPON.mg === w ? 'mg' : 'pistol'];
  Q.hp = Math.max(0, (Q.hp ?? 100) - dmg); pvpCrime(W, P, Q, Q.hp <= 0); W.flashes.push({ x: Q.foot.x, y: Q.foot.y, r: 0.35, a: 0.6, t: 4 }); W.sfx.push({ type: 'knock' });
  W.popups.push({ x: Q.foot.x, y: Q.foot.y, txt: '-' + dmg, t: 30 });
  if (Q.hp <= 0) { playerDies(W, `zastrzelony przez gracza ${pname(P)} (${w.name})`, Q); frag(W, P, Q); } else event(W, 'hit', `gracz ${pname(P)} cię trafił — zdrowie ${Q.hp}`, Q.id); }
function stepShots(W) {   // S2b: the world's shots fly every cycle, whoever fired them and whatever he does now
  stepNades(W);   // Z189: the drone's grenades fall and burst (gadgets.js)
  for (const s of W.shots) {
    const P = playerById(W, s.pid), wf = WEAPON[s.w], n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) / 0.08));   // S5.3: P — the shooter
    for (let k = 0; k < n && s.left > 0; k++) {
      s.x += s.vx / n; s.y += s.vy / n; s.left -= Math.hypot(s.vx, s.vy) / n; s.t++; const w = tankArmed(s) ? wf : WEAPON.slug;   // (Z273: a shell not armed yet — a slug)
      if (s.by === 'cop') { if (copBullet(W, s)) { s.left = 0; break; } continue; }   // D14: a police bullet (police.js)
      if (s.by === 'mil') { if (milBullet(W, s)) { s.left = 0; break; } continue; }   // Z193: a soldier's bullet (base_army.js)
      if (wf && wf.kind === 'tesla') { if (BRON.on && teslaFly(W, s, P)) { s.left = 0; break; } continue; }   // Z361 (D564): the Tesla bomb (bron.js)
      const crate = W.crates.find((c) => c.st === 'crate' && Math.hypot(c.x - s.x, c.y - s.y) < CRATE.r && sameZ(s.z, groundZ(c.x, c.y)));
      if (crate && w.kind === 'bullet') { openCrate(W, crate, 'shot'); s.left = 0; break; }
      if (crate && w.kind === 'rocket') { blast(W, s.x, s.y, w.splash, P, s.z, w); s.left = 0; break; }   // Z9: a rocket bursts on a crate
      { const hf = !s.high && FIXED.find((F) => s.x > F.x0 && s.x < F.x1 && s.y > F.y0 && s.y < F.y1);   // K7: a bullet smashes the shop window
        if (hf) { shotBreak(W, hf, w); if (w.kind === 'rocket') blast(W, s.x, s.y, w.splash, P, s.z, w); s.left = 0; break; } }
      const Q = W.players.find((R) => R !== P && R.foot && !R.dead && !R.busted && !R.entering && Math.hypot(R.foot.x - s.x, R.foot.y - s.y) < (w.kind === 'flame' ? 0.22 : 0.15)
        && sameZ(s.z, footZ(R.foot)));   // Z125 / AI-B1: another player on foot
      if (Q) { if (w.kind === 'rocket') { blast(W, s.x, s.y, w.splash, P, s.z, w); s.left = 0; break; } pvpHit(W, Q, P, w); if (w.kind !== 'flame') { s.left = 0; break; } }
      const p = W.peds.find((q) => q.mode !== 'dead' && q.mode !== 'burning' && Math.hypot(q.x - s.x, q.y - s.y) < (w.kind === 'flame' ? 0.22 : 0.12) && sameZ(s.z, pedZ(q)));
      if (p) { if (w.kind === 'rocket') blast(W, s.x, s.y, w.splash, P, s.z, w);
        else if (w.kind === 'flame') { if (!skutekPed(W, p, w, P)) { p.mode = 'burning'; p.timer = 60; p.burnBy = P.id; W.sfx.push({ type: 'scream' }); event(W, 'kill', 'pieszy się pali!'); } }
        else if (!skutekPed(W, p, w, P, { how: `pieszy zastrzelony (${w.name})`, from: [s.x - s.vx * 4, s.y - s.vy * 4] }))   // M2 (D563): the weapon's row
          kill(W, p, null, `pieszy zastrzelony (${w.name})`, undefined, P); if (w.kind !== 'flame') { s.left = 0; break; } }
      const dg = (W.dogs || []).find((D) => !D.dead && !(D.burn > 0) && Math.hypot(D.x - s.x, D.y - s.y) < (w.kind === 'flame' ? 0.18 : 0.1) && sameZ(s.z, groundZ(D.x, D.y)));
      if (dg) { if (w.kind === 'rocket') { blast(W, s.x, s.y, w.splash, P, s.z, w); s.left = 0; break; }   // Z115: the dog — a bullet kills it, the flame sets it alight
        if (w.kind === 'flame') { dg.burn = DOG.burnT; dg.burnBy = P && P.id; bark(W, dg); } else { killDog(W, dg, `pies zastrzelony (${w.name})`, P); s.left = 0; break; } }
      if (MAPCAP.animals && typeof zooShot === 'function' && zooShot(W, s, w, P)) { s.left = 0; break; }   // Z304: a farm animal hit, set alight (animals_gore.js)
      if (w.kind === 'flame' && SCOOT.wreck) for (const q of W.props || []) if (q.kind === 'scooter' && !q.gone && Math.hypot(q.x - s.x, q.y - s.y) < q.r + 0.1
        && sameZ(s.z, groundZ(q.x, q.y))) wreckScooter(W, q, 2);   // Z167: the stream sets a lying scooter alight and flies on
      const hy = w.kind !== 'flame' && (W.hydrants || []).find((H) => !H.broken && Math.hypot(H.x - s.x, H.y - s.y) < JET.r + 0.03 && sameZ(s.z, groundZ(H.x, H.y)));   // K22: a shot breaks a hydrant
      if (hy) { breakHydrant(W, hy, s.vx, s.vy); s.left = 0; break; }
      if (PROPS2.on && w.kind !== 'flame') d2Shot(W, s.x, s.y);   // Z306: a bullet at a sleeping household thing wakes it (props2.js)
      const pr = w.kind !== 'flame' && (W.props || []).find((q) => !q.gone && q.kind !== 'trash' && Math.hypot(q.x - s.x, q.y - s.y) < q.r
        && sameZ(s.z, groundZ(q.x, q.y)));   // K19: a shot knocks a prop (a melon bursts)
      if (pr) { if (w.kind === 'rocket') blast(W, s.x, s.y, w.splash, P, s.z, w); else if (pr.kind === 'melon') smash(W, pr);
        else { const u = PROP.shotJ / pr.m, sl = Math.hypot(s.vx, s.vy); hitProp(W, pr, s.vx / sl * u, s.vy / sl * u, 'shot'); } s.left = 0; break; }   // Z96: by weight (was 0.08 for all)
      if (w.kind !== 'flame' && w.kind !== 'rocket' && typeof reagShot === 'function' && reagShot(W, s, w)) { s.left = 0; break; }   // M5 (zreag, D602): a bullet into a castle or a trampoline
      const V = W.veh.find((U) => U !== s.owner && U.state !== 'wreck' && sameZ(s.z, vehZ(U)) && pedContact(W, U, obb(U), { x: s.x, y: s.y }));
      if (V) { if (w.kind === 'rocket') blast(W, s.x, s.y, w.splash, P, s.z, w); else if (w.kind === 'flame') igniteCar(W, V, P);
        else { hitDriver(W, V, s.x, s.y, P); shotCar(W, V, P); if (OPONY.on) oponyShot(W, V, s, w, P); } s.left = 0; break; }   // Z477: near a wheel (opony.js)
    }
  }
  W.shots = W.shots.filter((s) => s.left > 0);
}
function stepWeapons(W, c, P = W.players[0]) {   // S2b: the player's part — switching, the trigger, the pause between shots
  if (tankWeapons(W, c, P)) return;   // Z122: in a tank — the turret and the cannon (tank.js)
  if (gadgetWeapons(W, c, P)) return;   // Z189: a drone or an RC car out — its keys (gadgets.js)
  if (c.next && !P.lastSwitch) switchWeapon(W, 1, P); if (c.prev && !P.lastSwitch) switchWeapon(W, -1, P); P.lastSwitch = c.next || c.prev ? 1 : 0;
  if (!c.fire) P.fireLock = false;   // Z34: after a death the trigger must be released first
  if (c.fire && !P.fireLock) fire(W, P);
  if (P.cool > 0) P.cool--;
}
