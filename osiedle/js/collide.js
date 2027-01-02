// @furki rank=400 core
// @furki export=shotCar,hitDriver,explode,GORE,gore,kill,DODGE,hitVehicles,playerDies,SHOVE,railBack,damage,REVDODGE,hitFixed,predDamage
// @furki phase=vehicleVsPeds | F8 pojazdy a ludzie | oba | dla każdego auta: auto potrąca pieszych (po wszystkich ruchach pieszych); zwyd: dostaje indeks i pętli W.veh.forEach z tick() — tylko klucz kopii pieszych (skan.js, reguły w z232_phases_test (4)), W.veh nie czyta
// furki sandbox — damage, explosions, impacts with fixed objects and vehicles, pedestrians hit by vehicles.
function damage(W, V, u, by) {   // vehicle crashes (OWN): damage builds up, smoke, then the car explodes with no burning stage (as in S3); by (Z150): who did it
  if (V.state === 'wreck' || u <= DMG.u0 || tankProof(V)) return;   // (Z273: a crash never dents the tank — tank.js TANKHP)
  V.dmg = Math.min(1, V.dmg + (u - DMG.u0) * DMG.k / Math.sqrt(V.t.m) * (V.t.pancerz || 1));   // Z413 (D1331): Mietek's armour plates take half (warsztat.js)
  if (V.state === 'ok' && V.dmg >= DMG.smoke) V.state = 'smoke';
  if (V.dmg >= 1) explode(W, V, 'crash', by);
}
function predDamage(V, u) {   // znet2 (D1171): the guest's predicted own car (V.pd) — what a predicted crash adds to its damage, as damage() (its wreck: predict.mjs)
  if (!V.pd || V.wreck || u <= DMG.u0 || tankProof(V)) return; V.dmg = Math.min(1, (V.dmg || 0) + (u - DMG.u0) * DMG.k / Math.sqrt(V.t.m)); V.pdHit = true; }
function playerDies(W, text, P = W.players[0]) {   // every death of a player goes through here: cause on screen, fire locked until released
  if (typeof odrDies === 'function' && odrDies(W, P)) return false;   // Z392 (D761): protected after a spawn — no death; else his death marks the spawn points
  P.dead = 60; P.deathCause = text; P.fireLock = true; if (P.foot) { P.foot.down = 60; P.foot.walking = false; }
  W.sfx.push({ type: 'kill', to: P.id }); event(W, 'kill', text, P.id); return true;   // S5.5: told to him (zlanB: true — he died, a frag may follow)
}
function carFrag(W, K, Q) { if (typeof pvpCrime === 'function') pvpCrime(W, K, Q, true); frag(W, K, Q); }   // zlanB (D880): a kill by a car or its blast — as a shot's (weapons.js)
function safeSpot(W, x, y) {   // Z34: respawn on the nearest pavement point ≥ 1.5 b from where you died, ≥ 2.5 b from wrecks, clear of vehicles
  let best = null;
  for (const l of LOTS) { const rg = ringOf(l); for (let e = 0; e < 4; e++) { const a = rg[e], b = rg[(e + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let k = 0; k < n; k++) { const px = a[0] + (b[0] - a[0]) * k / n, py = a[1] + (b[1] - a[1]) * k / n, d = Math.hypot(px - x, py - y);
      if (d < 1.5 || (best && d >= best.d)) continue;
      if (FIXED.some((F) => px > F.x0 - 0.15 && px < F.x1 + 0.15 && py > F.y0 - 0.15 && py < F.y1 + 0.15) || (!onBridge(px) && py > RIVER.y0 - 2.5 && py < RIVER.y1 + 2.5)) continue;   // never in a booth, never near the quay edge (M1; 1.2 b still let a random walker turn and drown)
      if (W.veh.some((V) => Math.hypot(V.st.x - px, V.st.y - py) < (V.state === 'wreck' ? 2.5 : V.t.L / 2 + 0.4))) continue;
      best = { x: px, y: py, d }; } } }
  return best || { x, y };
}
function explode(W, V, cause, P = POLICE.fair ? null : W.players[0]) {   // S5.3: P — who blew it up   // S3: instant explosion, ~20 c of big flames, the wreck burns ≥150 c, peds within 0.9 b die,
  if (V.state === 'wreck') return;   // cars with an end-to-end gap ≤1.41 b explode 11–12 c later
  if (V.tryb != null && typeof trybArmour === 'function' && trybArmour(W, V, cause, P)) return;   // M6 (ztryb, D622): a mode's car never blows up in its match — a party game
  if (V.t.tank && tankArmour(W, V, cause, P)) return;   // Z273: the tank's armour took it (tank.js TANKHP)
  if (V.t.police) crime(W, 'policeBlown', V.st.x, V.st.y, P);
  if (V.cop) V.cop.crew = 0;   // Z108: the crew dies with the car — before, two officers climbed out of the burnt-out wreck and arrested you
  V.state = 'wreck'; V.dmg = 1; V.st.v *= 0.3; V.flameT = DMG.flameCycles; V.burnT = DMG.burnCycles; V.chainT = 0; addCall(W, 'fire', V.st.x, V.st.y, V); blastCracks(W, V.st.x, V.st.y); breakNear(W, V.st.x, V.st.y, BREAK.blastR);   // K24: and the fire brigade; K31: the slabs crack
  const { x, y } = V.st; V.wreckAt = W.cycle; panic(W, x, y);   // Z88: people run from it
  W.blasts.push({ x, y, t: 0 }); W.flashes.push({ x, y, r: 3.2, a: 1.2, t: 14 }); W.sfx.push({ type: 'boom' }); W.shake = 12; wstrzas(W, 12, { x, y });
  stimEmit(W, 'boom', x, y, V.uid); stimEmit(W, 'wreck', x, y, V.uid);   // AI-F2: the bus (stim.js)
  W.scorch.push({ x, y, r: 0.9 }); if (W.scorch.length > 40) W.scorch.shift();
  if (!P) { /* S8: nobody to credit */ } else if (cause === 'shot') { P.score += 300; W.popups.push({ x, y, txt: '+300', t: 34 }); } else if (cause === 'chain') { P.score += 200;
    W.popups.push({ x, y, txt: '+200', t: 34 }); }
  const by = P ? V : { st: V.st, state: 'cop' };   // Z123: blown up by the police's rifles — nobody's crime
  for (const p of W.peds) if (p.mode !== 'dead' && !p.pp && Math.hypot(p.x - x, p.y - y) < DMG.pedRadius) kill(W, p, by, 'pieszy zginął w wybuchu', { burst: [V.st.x, V.st.y] }, P);
  if (MAPCAP.animals && typeof zooBlast === 'function') zooBlast(W, x, y, DMG.pedRadius, P);   // Z304: the farm animals torn apart, the rest bolt (animals_gore.js)
  for (const U of W.veh) { if (U === V || U.state === 'wreck' || U.chainT) continue;
    const gap = Math.hypot(U.st.x - x, U.st.y - y) - (U.t.L + V.t.L) / 2;
    if (gap <= DMG.chainGap) { U.chainT = DMG.chainDelay; U.chainBy = P ? P.id : null; }
    const d = Math.hypot(U.st.x - x, U.st.y - y), f = DMG.push * Math.max(0, 1 - d / 3) / Math.sqrt(U.t.m);
    if (f > 0) { knock(U, W); const [vx, vy] = velOf(U.st); setVel(U.st, vx + (U.st.x - x) / (d || 1) * f, vy + (U.st.y - y) / (d || 1) * f); } }
  for (const Q of W.players.slice(0, MPFIX.on ? W.players.length : 1)) { const f = Q.foot;   // zlanB (B1, D880): every player, not the first only; MPFIX off: as before
    const died = !f ? Q.car === V && playerDies(W, 'Twoje auto wybuchło', Q)
      : !Q.dead && !f.ride && !f.sewer && !f.pp && !(MAPCAP.city && f.roof) && Math.hypot(f.x - x, f.y - y) < DMG.pedRadius   // (v118: up in a train or on a platform of the rail)
        && playerDies(W, `wybuch auta ${V.t.name.split(' ')[0]} obok Ciebie (≤ 0,9 bl, jak piesi w S3)`, Q);
    if (died && P && P !== Q && W.players.includes(P)) carFrag(W, P, Q); }   // the one who blew it up, another player: his frag
  event(W, 'veh', `${V.t.name.split(' ')[0]} wybuchł` + (cause === 'chain' ? ' od sąsiedniego wybuchu' : cause === 'shot' ? ' od strzałów' : cause === 'swat' ? ' od serii antyterrorystów' : ''));
}
function shotCar(W, V, P = W.players[0]) {   // S5.3: P — the shooter   // S3: +10 for each of the first ~10 hits; the 16th hit explodes the car
  if (V.state === 'wreck') return;
  if (tankProof(V)) { W.sparks.push({ x: V.st.x, y: V.st.y, vx: 0, vy: 0, t: 0 }); return; }   // Z273: a bullet only sparks off the tank
  V.hits = (V.hits || 0) + (V.t.pancerz || 1);   // Z413 (D1331): an armoured car — half a hit
  alarm(W, V); if (V.t.police) crime(W, 'policeShot', V.st.x, V.st.y, P); if (V.hits <= DMG.hitScoreFirst) { P.score += 10; W.popups.push({ x: V.st.x, y: V.st.y,
    txt: '+10', t: 16 }); }
  if (V.hits >= DMG.hitsToExplode) explode(W, V, 'shot', P); else if (V.state === 'ok' && V.hits >= DMG.hitsToExplode / 2) V.state = 'smoke';
}
const ALARM = { cycles: 300 };   // K23 (OWN): a struck or shot parked car wails and flashes its indicators ~300 c, each car on its own
function alarm(W, V) {
  if (!V || V.ai || V.cop || V.t.bus || V.t.police || V.state === 'wreck' || carOf(W, V, true)) return;   // (zmpgracz fix, D976: a car its player sits in, any)
  if (!V.alarmT) event(W, 'hit', `alarm: ${V.t.name.split(' ')[0]}`); V.alarmT = ALARM.cycles;
}
function sparks(W, V, n, tv) {   // K23 (OWN): rubbing against a wall or another car throws sparks from the touching corner, only while it lasts
  let p = null, best = Infinity; for (const q of obb(V).poly) { const d = q[0] * n[0] + q[1] * n[1]; if (d < best) { best = d; p = q; } }
  for (let k = 0; k < 3; k++) W.sparks.push({ x: p[0], y: p[1], vx: tv[0] * 0.6 + (W.xR() - 0.5) * 0.06, vy: tv[1] * 0.6 + (W.xR() - 0.5) * 0.06, t: 0 });
  if (W.cycle % 3 === 0) W.sfx.push({ type: 'scrape' });
}
const SEAT = { back: 0.15, gas: 0.1, gasOff: 0.05 };   // K37 (OWN): driver's seat = right-front quarter from 0.15 L behind the door; 1 in 10 keeps the throttle down
function hitDriver(W, V, x, y, P = W.players[0]) {   // S5.3: P — the shooter
  // K37: a bullet into the seat zone kills the driver: blood on the glass, the engine dies and the car rolls on (or rarely races ahead)
  if (!V.ai || V.state === 'wreck' || tankProof(V)) return false;   // (Z273: nobody shoots the tank's driver through its armour)
  const a = V.st.heading * D2R, dx = x - V.st.x, dy = y - V.st.y, lf = dx * Math.sin(a) + dy * Math.cos(a), lr = dx * Math.cos(a) - dy * Math.sin(a);
  if (lr < 0 || lf < (V.t.door ?? 0.05) - SEAT.back * V.t.L) return false;
  lockDrop(W, V); V.ai = null; V.driverDead = true; V.stuckGas = W.xR() < SEAT.gas;
  V.splat = { f: clamp(lf, -V.t.L / 2 + 0.08, V.t.L / 2 - 0.08), r: clamp(lr, 0.04, V.t.W / 2 - 0.04) };
  crime(W, 'kill', V.st.x, V.st.y, P); P.score += 100; P.kills++; W.popups.push({ x: V.st.x, y: V.st.y, txt: '+100', t: 34 }); W.sfx.push({ type: 'scream' });
  event(W, 'kill', V.stuckGas ? 'kierowca trafiony — martwa noga wcisnęła gaz do dechy!' : 'kierowca trafiony — silnik zgasł, trup za kółkiem toczy się dalej');
  return true;
}
const REACT = { avg: 3 };
// Z89 (OWN, option, D18): a visible dive — noticed 0.8 b earlier, ~0.36 b sideways in 6 c; off = S4 as measured   // K11: cycles from noticing a car to jumping, for an average pedestrian (OWN)
const DODGE = { big: false, ahead: 0.8, dive: 0.06 };
function hitFixed(W, V, n, kind) {   // n points from the object into the vehicle
  const st = V.st, [vx, vy] = velOf(st), vn = vx * n[0] + vy * n[1];
  if (Math.hypot(vx - vn * n[0], vy - vn * n[1]) > 0.02) sparks(W, V, n, [vx - vn * n[0], vy - vn * n[1]]);
  if (vn >= 0) return;
  const u = -vn; if (u >= SEAT.gasOff) V.stuckGas = false; const e = eFixed(u), tx = vx - vn * n[0], ty = vy - vn * n[1], keep = u >= 0.03 ? 1 - RULE.mu : 1;
  setVel(st, tx * keep + e * u * n[0], ty * keep + e * u * n[1]);
  if (OBROT.on && u >= 0.03) obrotWall(V, n, [tx * keep + e * u * n[0] - vx, ty * keep + e * u * n[1] - vy]);   // Z301: a corner into the wall turns it (wheels.js)
  if (u >= 0.03) W.sfx.push({ type: 'wall', u });   // walls never damage the car (S1, OBS-mod)
  if (STREFY.on) strefyWall(W, V, n, u);   // Z373 (zpoj, D661): but they bend its struck zone — the shape only (strefy.js)
  if (POJ.on && V.t.moto && u >= POJ.moto.wall) pojMotoHit(W, V, u, -n[0], -n[1]);   // Z381: off the bike into the wall
  knock(V, W);
  const Q = u >= 0.04 ? carOf(W, V) : null;   // zmpgracz (D970): told to the car's player, any (was the first player's car only)
  if (Q) event(W, 'hit', `${KIND[kind]}: uderzenie ${fmt(u, 2)}, odbicie ${fmt(e * u, 3)} (${Math.round(e * 100)}%)`, Q.id);
}
function dent(W, V, U, u) {   // Z23: a visible dent where the other vehicle struck (box edge towards it), so every hit shows, not only smoke
  if (V.state === 'wreck' || u < 0.02) return;
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], dx = U.st.x - V.st.x, dy = U.st.y - V.st.y;
  const lf = dx * f[0] + dy * f[1], lr = dx * r[0] + dy * r[1], hl = V.t.L / 2, hw = V.t.W / 2, t = Math.min(hl / (Math.abs(lf) || 1e-6), hw / (Math.abs(lr) || 1e-6));
  (V.dents = V.dents || []).push({ f: lf * t, r: lr * t, s: Math.min(0.22, 0.05 + u * 0.6), k: W.xR() }); if (V.dents.length > 12) V.dents.shift();
  if (STREFY.on) strefyCar(W, V, U, u);   // Z373 (zpoj, D661): and the struck zone gives way, by the blow's mass × speed (strefy.js)
}
// Z169 fixes (OWN): SHOVE — a car on straight rails that drives into another one on the rails is put back out along its own lane by what it
// moved in (at most its own step), not only stopped: the v52 gridlock breaker sends the lowest uid of a wait ring on 'slowly', and when the
// one it waits for stands across its lane (a car at the start of its turn) it crept in by one step a cycle — 0.45 b in 130 c — and the
// first knock pushed the other car out of it all at once (0.37 b, chaos_courier seed 7). One the breaker sent on this cycle leaves its
// rails instead (the rejoin driver backs off and goes round), and so does one that drove into the same car 40 cycles running: a long bus
// on its arc pokes into the next lane, the straight look ahead misses it, and the car behind stopped on its body every cycle, waiting for
// nothing — no ring, no breaker, for good (city_traffic seed 7: 2365 c). A car on its arc is only stopped, as before (the arc owns its
// place), or taken off its arc in the same two cases.
const SHOVE = { on: true, give: 40 };
function railBack(W, V, U, n, depth) {   // V drove into U along its lane: back out by what it moved in (n: V's way out)
  const b = W ? (V.ai.bump && V.ai.bump.by === U && W.cycle - V.ai.bump.c <= 2 ? V.ai.bump.n + 1 : 1) : 0; if (W) V.ai.bump = { by: U, c: W.cycle, n: b };
  const off = !!W && ((V.ai.unjamC != null && W.cycle - V.ai.unjamC <= 1) || b > SHOVE.give);   // (the breaker's, or 40 bumps running: off the rails)
  if (V.ai.arc) { if (off) knock(V, W); return; }
  const [vx, vy] = velOf(V.st), sp = Math.hypot(vx, vy), into = sp > 1e-9 ? -(vx * n[0] + vy * n[1]) / sp : 0;
  if (into > 0.05) { const s = Math.min(sp, depth / into); V.st.x -= vx / sp * s; V.st.y -= vy / sp * s; } if (off) knock(V, W); }
function hitVehicles(W, A, B, m) {   // m.n points from B to A; W null (MP3): the motion only — the guest's prediction of its own car
  if (RAMS.on && W) ramMark(W, A, B);   // Z213: a police car's hit on a player's car (police_ram.js)
  const n = m.n, sum = A.t.m + B.t.m, rail = (V) => V.ai && !V.ai.hit && !V.ai.rejoin && !V.ai.lostT;
  if (rail(A) && rail(B)) { const VA0 = velOf(A.st), VB0 = velOf(B.st); if (Math.abs((VA0[0] - VB0[0]) * n[0] + (VA0[1] - VB0[1]) * n[1]) < 0.08) {   // two cars on the rails grazing: the rails own their positions (a push came back as a jump)
      if (VA0[0] * n[0] + VA0[1] * n[1] < 0) { if (SHOVE.on) railBack(W, A, B, n, m.depth); A.st.v = 0; }   // only the one driving into the other stops (stopping both
      if (VB0[0] * n[0] + VB0[1] * n[1] > 0) { if (SHOVE.on) railBack(W, B, A, [-n[0], -n[1]], m.depth); B.st.v = 0; } return; } }   // locked them for good)
  A.st.x += n[0] * m.depth * B.t.m / sum; A.st.y += n[1] * m.depth * B.t.m / sum;
  B.st.x -= n[0] * m.depth * A.t.m / sum; B.st.y -= n[1] * m.depth * A.t.m / sum;
  if (m.depth > 0.002 && !(A.ai && B.ai)) { if (A.ai) knock(A, W); if (B.ai) knock(B, W); }   // Z24: a pushed traffic car leaves its rails (no snapping back)
  const VA = velOf(A.st), VB = velOf(B.st), vr = (VA[0] - VB[0]) * n[0] + (VA[1] - VB[1]) * n[1];
  { const tx = VA[0] - VB[0] - vr * n[0], ty = VA[1] - VB[1] - vr * n[1]; if (W && m.depth > 0.001 && Math.hypot(tx, ty) > 0.03) sparks(W, A, n, [tx, ty]); }   // K23
  if (vr >= -0.003) return; if (W) stimEmit(W, 'crash', (A.st.x + B.st.x) / 2, (A.st.y + B.st.y) / 2, Math.min(A.uid ?? 0, B.uid ?? 0), 2 + Math.min(3, -vr * 40));
  if (W && MAPCAP.city) for (const V of [A, B]) if (V.ai) V.hazUntil = W.cycle + GAWK.hazard;   // AI-T4 (witness.js): a real crash — the hazard lights
  if (A.ai && B.ai && !A.ai.hit && !B.ai.hit && -vr < 0.08) { A.st.v = Math.min(A.st.v, B.st.v); B.st.v = Math.min(A.st.v, B.st.v); return; }   // traffic nudging traffic: just stop
  knock(A, W); knock(B, W);
  const u = -vr, sA = -(VA[0] * n[0] + VA[1] * n[1]), sB = VB[0] * n[0] + VB[1] * n[1];
  if (W && u >= 0.01) { alarm(W, A); alarm(W, B); }   // K23
  if (u >= SEAT.gasOff) { A.stuckGas = false; B.stuckGas = false; }   // K37: the first real crash ends the run
  const [S, T, d] = sA >= sB ? [A, B, [-n[0], -n[1]]] : [B, A, n];   // striker, struck, direction striker → struck
  const VS = velOf(S.st), VTt = velOf(T.st), cs = VS[0] * d[0] + VS[1] * d[1];
  setVel(S.st, VS[0] - (1 - RULE.strikerKeep) * cs * d[0], VS[1] - (1 - RULE.strikerKeep) * cs * d[1]);
  const f = T.t.tank ? 0 : T.t.bus ? RULE.pushBus : RULE.pushCar;   // Z122: nothing shoves a tank
  setVel(T.st, VTt[0] + f * u * d[0], VTt[1] + f * u * d[1]);
  const rx = S.st.x - T.st.x, ry = S.st.y - T.st.y, lever = -(rx * d[1] - ry * d[0]) / (T.t.L / 2);
  if (W && u >= 0.02 && POLICE.fair) { const R = carBlame(W, S); if (R && T.t.police && !(T.cop && T.cop.crew === 0)) crime(W, 'policeHit', T.st.x, T.st.y, R); }   // Z150:
  // the striker's driver (a police car ramming you is not your crime)
  else if (W && u >= 0.02) for (const Q of W.players) { if (Q.foot) continue; const me = Q.car, O = A === me ? B : B === me ? A : null;   // S5.3: whoever rams it
    if (O && O.t.police && !(O.cop && O.cop.crew === 0)) crime(W, 'policeHit', O.st.x, O.st.y, Q); }   // E0: +1 after hitting a crewed police car; an empty one: 0 (S5, n=1)
  const by = (a, b) => (W && POLICE.fair ? carBlame(W, b) ?? carBlame(W, a) : undefined);   // Z150: the other car's driver, else its own (a player's, also one who
  // jumped out of it a moment ago), else nobody
  if (W) { W.sfx.push({ type: 'veh', u });
    if (POJ.on && (!(A.ai && B.ai) || u >= POJ.moto.ruch)) { pojMotoHit(W, S, u, -d[0], -d[1]); pojMotoHit(W, T, u, d[0], d[1]); }   // Z381 (zpoj, D660): a motorbike's
    // rider flies off (pojazdy.js; traffic on traffic only in a real crash — a scrape in a jam knocked the bikes down again and again, z335) —
    // zpoj fix (review 25.12): BEFORE the damage: the light bike (m 0.25, damage ÷ √m) reached 1 in one crash from ~0.76 b/c and blew up with
    // the rider still on it („Twoje auto wybuchło”), and pojMotoHit then skipped a wreck — a hard crash ended worse than a soft one
    damage(W, S, u * (S.t.tank ? 0.08 : 0.8), by(S, T)); damage(W, T, u * (T.t.tank ? 0.1 : 1), by(T, S));   // Z122: armour
    dent(W, S, T, u * 0.8); dent(W, T, S, u); if (PASB.on) pasCrash(W, S, T, u); }   // Z286 (v275d): its mess on the road, a hurt driver (pas_blok.js)
  else { predDamage(S, u * (S.t.tank ? 0.08 : 0.8)); predDamage(T, u * (T.t.tank ? 0.1 : 1)); }   // (znet2, D1171: W null — the guest's prediction)
  if (W && u >= 0.05) W.flashes.push({ x: (S.st.x + T.st.x) / 2, y: (S.st.y + T.st.y) / 2, r: 0.35 + u, a: 0.6, t: 3 });
  if (OBROT.on) obrotCars(A, B, n, S, T, [-(1 - RULE.strikerKeep) * cs * d[0], -(1 - RULE.strikerKeep) * cs * d[1]], [f * u * d[0], f * u * d[1]], VA, VB);   // Z301
  else T.st.w = clamp((T.st.w || 0) + lever * 25 * u * (T.t.bus ? 0.2 : T.t.tank ? 0 : 1), -3, 3);   // (OBROT off: v236's lever, the struck car only)
  const QS = W && u >= 0.02 ? carOf(W, S) || carOf(W, T) : null;   // (D970: the player whose car it is, any)
  if (QS) event(W, 'veh', T.t.bus ? 'łup w autobus — autobus ledwo drgnął, pasażerowie klną' : u >= 0.12 ? 'stłuczka — blacha w harmonijkę' : 'stłuczka — rysa na zderzaku', QS.id);   // Z336
  // (zzycie, D1467: the strip's words — till v271 the class letters, the speed and the damage in per cent)
}
function carryTell(W, V, txt) {   // D970: told to the car's player, any; MPSYM off — as v269 (isDriven: any player's car, told to all — D976)
  if (!MPSYM.on) { if (isDriven(W, V)) event(W, 'carry', txt); return; } const Q = carOf(W, V); if (Q) event(W, 'carry', txt, Q.id); }
function pedContact(W, V, o, p) {   // circle (pedestrian) vs the vehicle box
  const lx = (p.x - o.x) * o.f[0] + (p.y - o.y) * o.f[1], lr = (p.x - o.x) * o.r[0] + (p.y - o.y) * o.r[1];
  const cf = clamp(lx, -o.hl, o.hl), cr = clamp(lr, -o.hw, o.hw);
  let df = lx - cf, dr = lr - cr, dist = Math.hypot(df, dr); const R = p.rad ?? RULE.pedR;   // K19: props pass their own radius
  if (dist >= R) return null;
  if (dist < 1e-6) { const pf = o.hl - Math.abs(lx), pr = o.hw - Math.abs(lr); if (pf < pr) { df = Math.sign(lx) || 1; dr = 0; } else { df = 0; dr = Math.sign(lr) || 1; } dist = 0; }
  else { df /= dist; dr /= dist; }
  const n = [o.f[0] * df + o.r[0] * dr, o.f[1] * df + o.r[1] * dr];
  const px = o.x + o.f[0] * cf + o.r[0] * cr, py = o.y + o.f[1] * cf + o.r[1] * cr;
  const [vx, vy] = velOf(V.st), w = (V.st.yaw || 0) * D2R, vpx = vx + w * (py - o.y), vpy = vy - w * (px - o.x);
  const zone = cf >= o.hl - 0.03 ? 'front' : cf <= -o.hl + 0.03 ? 'rear' : 'flank';
  const pv = p.vx != null ? [p.vx, p.vy] : [0, 0];
  return { n, u: (vpx - pv[0]) * n[0] + (vpy - pv[1]) * n[1], zone, depth: R - dist, lr };
}
const VESTLESS = /^(medic2?|band|bandL|seller|ev[123]|run[12]|zn[1-6]|marynarz|zalob|ksiadz)$/;   // Z342 (D484): the crews dressed otherwise (view_crews.js: the paramedics, an event's people;
// Z507, D2561: the harvest's people, scen.js SCENSTROJ — view_stroje.js; Z510, D2563: the ship's sailors in white, marynarze.js; Z514 D2641: the mourners, the priest)
const vestCol = (p) => ((p.mode === 'crewman' || p.crew === 'crewman') && !VESTLESS.test(p.col) ? 'vest' : p.col);   // a worker in the orange vest (a road crew,
// „Żniwa u Kowalskiego” — view_crews.js drawCrewKit) lies dead in it, his halves, bits and puppet too (the body's colour 'vest', MAT.ped.vest)
const GORE = { split: 0.2, smearK: 6, smearMax: 1.6, bits: 4, keep: 80, smears: 40 };   // K38 (OWN): how a death looks in pixel scale
function gore(W, p, h, col, style) {   // style: null (lies, pool grows) · {run: V, u} (fast run-over: two halves + smear) · {burst: [x, y]} (parts fly radially)
  if (style && style.run && style.u >= GORE.split) {
    const V = style.run, a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], L = Math.min(GORE.smearMax, style.u * GORE.smearK);
    for (const s of [-1, 1]) W.bodies.push({ x: p.x + f[0] * s * 0.14 * (1 + style.u * 2), y: p.y + f[1] * s * 0.14 * (1 + style.u * 2), h: h + (s > 0 ? 25 : -20), col, kind: 'half', t0: W.cycle });
    W.smears.push({ x0: p.x, y0: p.y, x1: p.x + f[0] * L, y1: p.y + f[1] * L, w: 0.1 + style.u * 0.12 }); if (W.smears.length > GORE.smears) W.smears.shift(); V.blood = 1;   // K21: blood on the car until it is washed
  } else if (style && style.burst) {
    const [bx, by] = style.burst; let dx = p.x - bx, dy = p.y - by, d = Math.hypot(dx, dy); if (d < 1e-3) { dx = 1; dy = 0; d = 1; }
    for (let k = 0; k < GORE.bits; k++) { const an = Math.atan2(dx, dy) + (W.xR() - 0.5) * 1.6, s = 0.09 + W.xR() * 0.08;
      W.gibs.push({ x: p.x, y: p.y, vx: Math.sin(an) * s, vy: Math.cos(an) * s, t: 0, col: k ? 'red' : col }); }
    W.bodies.push({ x: p.x, y: p.y, h, col: style.sawn || style.sig ? col : 'burnt', kind: 'half', t0: W.cycle });   // (M2, D564: cut by the chainsaw — not scorched; Z489: nor by a vehicle's signature)
  } else if (style && style.kind) W.bodies.push({ x: p.x, y: p.y, h, col: style.kind === 'charred' ? 'burnt' : col, kind: style.kind, t0: W.cycle });   // M2: ash, charred
  else W.bodies.push({ x: p.x, y: p.y, h, col, kind: 'body', t0: W.cycle });
  while (W.bodies.length > GORE.keep) W.bodies.shift();
}
function kill(W, p, V, how, style, P) {   // S5.3: P — who killed (none: whoever's car V is; a shot or a wreck — the first player, as before; false: nobody)
  const sig = SMIERC.on && !!V && !!V.t && !!style && style.run === V;   // Z489 (D2441): a run-over — the vehicle's death signature (smierci.js)
  if (sig) how = smiercHow(V, how);
  const nobody = P === false, Q = nobody ? null : P || (!V || V.state === 'wreck' ? (POLICE.fair ? null : W.players[0]) : POLICE.fair ? carBlame(W, V)
    : W.players.find((X) => X.car === V)), byPlayer = !!Q;
  const wasCop = !!p.cop; if (Q && PERGRACZ.on) p.killBy = Q.id;   // D3035: who killed him (his dog's revenge — dogs.js dogAvenger)
  // (Z150 fair: the car's driver, or who jumped out of it a moment ago — as for a crash; it was its last driver ever)
  const C = Q || (POLICE.fair || nobody ? null : W.players[0]);   // (Z150: a wreck's victims are nobody's — it was the first player's)
    // traffic killing a pedestrian is not your crime
  if (byPlayer) crime(W, wasCop ? 'copKill' : V && V.state !== 'wreck' ? 'runover' : 'kill', p.x, p.y, Q);
  if (byPlayer && typeof gangKrzywda === 'function') gangKrzywda(W, p, Q);   // P9 (zpamiec, D1397): a district's boy killed — its memory table (gang.js)
  crewLoss(W, p);   // Z245: a worker — the rest of his crew runs (crews.js)
  const burnt = p.mode === 'burning', col = burnt ? 'burnt' : vestCol(p); p.mode = 'dead'; addCall(W, 'med', p.x, p.y); /* K24: somebody calls the ambulance */
  gore(W, p, V ? V.st.heading : p.h, col, burnt ? null : style);
  const R = RAGSIM.on && !(style && style.still && !burnt) ? ragBorn(W, p, V, burnt ? null : style) : null;   // Z303 (D400): the body a puppet (ragsim.js; M2: ash, charred — none)
  if (sig && !burnt) smiercPo(W, p, V, style, R);   // Z489 (D2441): its after-effect — the tank's tracks, the bus's stain, the ice-cream van's launch
  if (C) { C.chain = W.cycle - C.lastKill <= 30 ? C.chain + 1 : 1; C.lastKill = W.cycle; }   // (S8: with nobody in the world, no chain)
  const pts = wasCop ? 1000 : 100 * (C ? C.chain : 1); if (byPlayer) { Q.score += pts; Q.kills++; }   // S5: an officer run over +1000
  if (byPlayer || !(POLICE.fair || nobody)) W.popups.push({ x: p.x, y: p.y, txt: '+' + pts, t: 34 });   // (Z150: no '+100' that nobody gets)
  W.sfx.push({ type: 'kill' }); W.flashes.push({ x: p.x, y: p.y, r: 0.6, a: 0.5, t: 6 }); stimEmit(W, 'corpse', p.x, p.y, p.pid ?? null);
  event(W, 'kill', how);
  W.respawn.push(90);
}
// Z207 (Michał 5.12: „piesi nie unikają cofającego samochodu — dają się rozjechać jak baranki”, OWN): REVDODGE — people jump out of the way
// of a car backing at them as of one coming nose first: the same notice, reaction time and jump, measured from its rear (on: false — v195)
const REVDODGE = { on: true }, VVPS = { q: null, k: 0, b: null, n: 0, x: 0, y: 0, r: 0 };   // (VVPS: vehicleVsPeds's grid state — v283perfB, skan.js skanBox)
function wallU(W, V, c) {   // v274q (D1881): c.u of a car's contact with a person — a car that met a wall this step (sim.js wallStep: V.wv) went
  // over him on its way there, at the speed it had before the wall threw it back (the swept test below finds where): the larger of the two
  if (V.wv !== W.cycle) return c.u; const a = V.wvPhi * D2R, [vx, vy] = velOf(V.st);
  return Math.max(c.u, c.u + (V.wvV * Math.sin(a) - vx) * c.n[0] + (V.wvV * Math.cos(a) - vy) * c.n[1]); }
function vehicleVsPeds(W, V, isPlayer, vi) {   // vi: V's index in tick()'s loop over W.veh (the key of the people's copy, skan.js; none: a fresh copy)
  if (V.st.v < 0.002 && Math.abs(V.st.yaw || 0) < 0.01) return;
  if (SMIERC.on) smiercPas(W, V);   // Z489 (D2442): a working bar wider than the body — the combine's header, the sweeper's brushes (smierci.js)
  const ox = V.st.x, oy = V.st.y, oh = V.t.L / 2 + 1, killThr = V.t.bus ? RULE.killBus : RULE.killCar; let o = null;   // zwyd: its box (obb) made at the first
  // person near, not for every car (the car does not move in here: the same box); ox, oy, oh — obb's x, y, hl + 1
  const [x0, y0] = V.prev || [ox, oy], nSub = Math.max(1, Math.ceil(Math.hypot(ox - x0, oy - y0) / 0.06));
  const PL = W.peds, CP = SKAN.on ? skanCarPeds(W, V, 'hit', vi) : null;   // zwyd: the box's numbers read once; the people's
  let near = false; const cn = CP ? CP.n : 0, cm = oh + SKAN.m;   // copy as a sieve, the entry of each one it let through put after his turn (skan.js)
  for (let i = skanAt(VVPS, CP, PL, ox, oy, cm); i < PL.length; near && skanPut(CP, i, PL[i]), i = skanNext(VVPS, PL, i)) { const p = PL[i]; near = false;   // (v283perfB: grid)
    if (i < cn && CP.o[i] === p && (Math.abs(CP.x[i] - ox) > cm || Math.abs(CP.y[i] - oy) > cm)) { if (SKAN.check) skanChk(p, ox, oy, oh); continue; } near = !!CP;   // (skanFar inline)
    if (Math.abs(p.x - ox) > oh || Math.abs(p.y - oy) > oh) continue;
    if (apartAt(V, p.x, p.y, 0) || atWater(p) || p.pp) continue;   // Z394: in the underpass; Z107: on the viaduct over them (Z117 port: a swimmer, under a deck too, is out of reach)
    if (p.mode === 'dead' || p.mode === 'down' || p.mode === 'carried' || p.mode === 'wir') continue;   // (Z489: in a sweeper's brushes — smierci.js)
    if (!o) o = obb(V);
    // dodge: the nose is about 0.1 block away and closing (both measuring agents saw the jump before contact)
    const sv0 = signedV(V.st), bk = REVDODGE.on && sv0 < -0.03 ? -1 : 1, sv = sv0 * bk;   // Z207 (REVDODGE): backing up, the car's rear is its 'nose'
    if (sv > 0.03 && p.cool === 0 && p.mode !== 'dodge' && !p.cop && !pedHeld(p)) {   // (M2: a crawling or shocked one cannot jump)
      const lx = bk * ((p.x - o.x) * o.f[0] + (p.y - o.y) * o.f[1]), lr = (p.x - o.x) * o.r[0] + (p.y - o.y) * o.r[1];
      if (p.alert == null) p.alert = 0.3 + W.xR() * 1.4;   // K11 (OWN): how alert this person is (mean 1)
      // notices the car REACT.avg cycles before the S4 jump distance…
      const react = Math.round(REACT.avg * (2 - p.alert)), seen = RULE.dodgeAhead + RULE.dodgeK * sv + REACT.avg * sv + (DODGE.big ? DODGE.ahead : 0);
      const lo = o.hl - (V.at && p.reactAt != null ? RULE.pedR : 0);   // D545: a person's car reaching him as his reaction ends — he still jumps (below)
      if (lx > lo && lx < o.hl + seen && Math.abs(lr) < o.hw + 0.12) { if (p.reactAt == null) p.reactAt = W.cycle + react; }   // …and jumps after its own reaction time:
      else p.reactAt = null;                                                                                                   // the average one exactly at the S4 distance
      if (p.reactAt != null && W.cycle >= p.reactAt && lx > lo && Math.abs(lr) < o.hw + 0.12) { p.reactAt = null;
        const room = RULE.dodgeJump + (DODGE.big ? DODGE.dive * 6 : 0);   // (Z89: room for the whole dive)
        const pref = lr === 0 ? (W.xR() < 0.5 ? -1 : 1) : Math.sign(lr), free = (s) => { const x = p.x + o.r[0] * s * room, y = p.y + o.r[1] * s * room;   // K11: only where there is room
          return !FIXED.some((F) => x > F.x0 - 0.09 && x < F.x1 + 0.09 && y > F.y0 - 0.09 && y < F.y1 + 0.09) && !W.peds.some((q) => q !== p && q.mode !== 'dead' && q.mode !== 'gone' && Math.hypot(q.x - x, q.y - y) < 0.16); };
        const s = free(pref) ? pref : lr === 0 && free(-pref) ? -pref : 0; if (!s) { p.cool = 4; continue; }   // away from the car's axis only (as S4); boxed in (a crowd, a wall): no way out — the car decides
        p.x += o.r[0] * s * RULE.dodgeJump; p.y += o.r[1] * s * RULE.dodgeJump; p.dodged = W.cycle;
        p.mode = 'dodge'; p.timer = 6; p.cool = 40; p.dvx = bk * o.f[0] * 0.04; p.dvy = bk * o.f[1] * 0.04;
        if (MAPCAP.city) angryAt(p, V, isPlayer);   // AI-P6 (witness.js): a player's car on the pavement gets a fist
        if (DODGE.big) { p.dvx = o.r[0] * s * DODGE.dive; p.dvy = o.r[1] * s * DODGE.dive; p.dive = W.cycle; }   // Z89: sideways, away from the car
        continue;
      }
    }
    // swept test: the first sub-position of this cycle's movement where the box meets the pedestrian decides where it hit him
    let c = null;
    for (let k = 1; k <= nSub && !c; k++) { const ok = k === nSub ? o : obb(V, x0 + (o.x - x0) * k / nSub, y0 + (o.y - y0) * k / nSub); c = pedContact(W, V, ok, p); }
    if (!c) continue;
    const u = wallU(W, V, c);
    if ((c.zone === 'front' || c.zone === 'rear') && u >= killThr) {
      kill(W, p, V, c.zone === 'front' ? (V.t.bus ? 'pieszy wpadł pod autobus — została mokra plama' : 'pieszy zginął pod kołami — przeleciał przez maskę') : 'pieszy rozjechany na wstecznym — nie zdążył odskoczyć', { run: V, u });
      if (isPlayer) V.st.v = Math.max(0, V.st.v - 0.01);
    } else if (c.zone === 'front' && u >= RULE.carryMin) {
      W.sfx.push({ type: 'carry' }); p.mode = 'carried'; p.veh = V; p.cr = clamp(c.lr, -o.hw, o.hw); p.slide = (Math.sign(c.lr) || (W.xR() < 0.5 ? -1 : 1)) * 0.015; p.timer = 16;
      if (isPlayer) evDla(W, 'carry', 'pieszy na masce — za wolno, żeby zginął, wystarczy, żeby się darł', W.players.find((Q) => !Q.foot && V === Q.car));   // (Z232, D3030: to its driver)
    } else if (c.zone === 'flank' && u >= RULE.flankKnock) {
      W.sfx.push({ type: 'knock' }); p.mode = 'down'; p.timer = 45; p.x += c.n[0] * c.depth; p.y += c.n[1] * c.depth;
      if (isPlayer) evDla(W, 'knock', 'pieszy przewrócony bokiem — wstanie i pokaże Ci środkowy palec', W.players.find((Q) => !Q.foot && V === Q.car));
    } else if (!pedWake(c, p)) { p.x += c.n[0] * (c.depth + 0.005); p.y += c.n[1] * (c.depth + 0.005); if (typeof zgniotPed === 'function') zgniotPed(W, V, p); }   // touch: he
    // steps aside and walks on — Z472 (zgniot.js, D1100): at a wall a heavy one crushes him
    if (SCOOT.wreck && p.scoot && (p.mode === 'dead' || p.mode === 'carried' || p.mode === 'down')) p.scootHit = true;   // Z167: a rider struck down — his scooter
  }   // goes under the car (scooters.js)
}
function vehicleVsPlayer(W, V, P = W.players[0]) {   // MP1 S6: P — the player on foot
    // Z22: the player on foot is hit like a pedestrian (same thresholds: OWN for the player; S2 saw him knocked down once)
  const f = P.foot; if (!f || P.entering || P.dead || (V.st.v < 0.002 && !V.st.w) || apartAt(V, f.x, f.y, f.lay) || atWater(f)) return;   // (Z107: a level apart;
  // Z117 port: swimming — in the water, under a deck too, no car reaches him)
  const sx = V.st.x, sy = V.st.y, qx = V.prev ? V.prev[0] : sx, qy = V.prev ? V.prev[1] : sy, far = V.t.L / 2 + V.t.W / 2 + (f.rad ?? RULE.pedR) + 1e-3;   // D3173 (v283rag):
  if (f.x < Math.min(sx, qx) - far || f.x > Math.max(sx, qx) + far || f.y < Math.min(sy, qy) - far || f.y > Math.max(sy, qy) + far) return;   // out of every substep's reach — no contact
  const o = obb(V), [x0, y0] = V.prev || [o.x, o.y], nSub = Math.max(1, Math.ceil(Math.hypot(o.x - x0, o.y - y0) / 0.06));
  let c = null; for (let k = 1; k <= nSub && !c; k++) c = pedContact(W, V, k === nSub ? o : obb(V, x0 + (o.x - x0) * k / nSub, y0 + (o.y - y0) * k / nSub), f);
  if (!c) return;
  f.x += c.n[0] * (c.depth + 0.006); f.y += c.n[1] * (c.depth + 0.006);   // never inside a vehicle
  const u = wallU(W, V, c), thr = V.t.bus ? RULE.killBus : RULE.killCar, who = V.t.bus ? 'autobus' : 'auto ' + V.t.name.split(' ')[0];
  if (SCOOT.wreck && f.scoot && u >= RULE.carryMin) f.scootHit = true;   // Z167: you on a scooter, struck — it goes under the car (scooters.js dropScooter)
  if ((c.zone === 'front' || c.zone === 'rear') && u >= thr) {
    W.shake = 6; wstrzas(W, 6, P); const K = playerDies(W, `przejechał Cię ${who}`, P) && (typeof carBlame === 'function' ? carBlame(W, V) : null);   // zlanB (B1, D880): dead —
    if (K && K !== P) carFrag(W, K, P);   // his driver's frag (carBlame, Z150: the driver, or who jumped out of it a moment ago; shielded after a spawn: no death, no frag)
  } else if (!(f.down > 0) && (u >= RULE.carryMin || (c.zone === 'flank' && u >= RULE.flankKnock * 0.5))) {
    f.down = 45; f.walking = false; f.x += c.n[0] * u * 2; f.y += c.n[1] * u * 2; W.sfx.push({ type: 'knock' });
    event(W, 'knock', `${who} cię przewrócił — wstajesz`, P.id);
  }
  const [px, py] = pushOutFixed(f.x, f.y, 0.1); if (Math.hypot(px - f.x, py - f.y) > 1e-6) { const dx = px - f.x, dy = py - f.y; f.x = px; f.y = py; V.st.v = 0; V.st.w = 0;
    if (typeof zgniotPin === 'function') zgniotPin(W, V, P, f, dx, dy); }   // Z472 (zgniot.js, D1100): a heavy one crushes him there
  // pinned against a wall or the map edge: you stay out of the wall, the car stops on you (K29 chaos: a coasting empty car shoved you off the map)
}
// Z121 (Michał 24.11: „lekkie dotknięcie nie przejeżdża, średnie przewraca i czasem wlecze przed autem lub pod nim, szybkie rozsmarowuje”,
// OWN within the observed thresholds): the bonnet ride (0.03–0.088, OBS) ends with him sliding off in front; if the car is still doing
// ≥ 0.045 b/c then, it goes over him and drags him under it (a blood trail): he dies if it speeds up to the death threshold or drags him
// 45 steps; if it slows below 0.02 first he crawls out and lies hurt 150 steps
const UNDER = { v: 0.045, max: 45, down: 150, trail: 3, at: 0.2 };
function stepCarried(W) {
  for (const p of W.peds) {
    if (p.mode !== 'carried') continue;
    const V = p.veh, o = obb(V), sv = signedV(V.st), thr = V.t.bus ? RULE.killBus : RULE.killCar;
    if (p.under) { const ox = p.x, oy = p.y; p.dragT = (p.dragT || 0) + 1; p.x = o.x + o.f[0] * o.hl * UNDER.at + o.r[0] * p.cr; p.y = o.y + o.f[1] * o.hl * UNDER.at + o.r[1] * p.cr;
      p.h = V.st.heading + 90; if (p.dragT % UNDER.trail === 0) { W.smears.push({ x0: ox, y0: oy, x1: p.x, y1: p.y, w: 0.07 }); if (W.smears.length > GORE.smears) W.smears.shift(); }
      if (sv >= thr || p.dragT >= UNDER.max) { p.under = false; kill(W, p, V, 'pieszy zginął wleczony pod autem — kawał drogi po asfalcie', { run: V, u: sv }); }
      else if (Math.abs(sv) < 0.02) { p.under = false; p.mode = 'down'; p.timer = UNDER.down; p.x += o.r[0] * (Math.sign(p.cr) || 1) * (o.hw + 0.12);
        p.y += o.r[1] * (Math.sign(p.cr) || 1) * (o.hw + 0.12); carryTell(W, V, 'pieszy wyczołgał się spod auta — poturbowany'); }
      continue; }
    p.cr += p.slide; p.timer--;
    p.x = o.x + o.f[0] * (o.hl + 0.08) + o.r[0] * p.cr; p.y = o.y + o.f[1] * (o.hl + 0.08) + o.r[1] * p.cr; p.h = V.st.heading;
    if (sv >= thr) kill(W, p, V, 'pieszy zsunął się z maski prosto pod koła');
    else if (p.timer <= 0 && sv >= UNDER.v && Math.abs(p.cr) <= o.hw + 0.05) { p.under = true; p.dragT = 0; W.sfx.push({ type: 'knock' }); V.blood = 1;   // Z121: under it
      carryTell(W, V, "pieszy spadł z maski pod auto — wleczesz go po asfalcie"); }
    else if (sv < 0.02 || Math.abs(p.cr) > o.hw + 0.05 || p.timer <= 0) { p.mode = 'down'; p.timer = 12; p.x += o.r[0] * Math.sign(p.cr) * 0.1; p.y += o.r[1] * Math.sign(p.cr) * 0.1;
      { const Q = carOf(W, V); if (Q) event(W, 'carry', 'pieszy zsunął się z maski i przeżył', Q.id); } }   // (D970: its driver, any player)
  }
}
