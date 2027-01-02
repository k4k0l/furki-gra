// @furki rank=660 core
// @furki export=DOG,newDogWalker,DOGMOURN,killDog,DOGRUN,dogFrame,dogApply
// furki sandbox — K15 (OWN): a dog walker. The dog (a small oval) trots at heel on a leash (a line, slack or taut); it stops to sniff
// bins and hydrants (the owner waits) and goes for a moving ball, pulling the owner along. It defends the owner: walk into it or the
// owner, cut through the taut leash, shoot near them or run the owner over, and it barks, runs at you and nips (a short knock-down);
// at a car it runs alongside for a moment. Off the leash (the owner dead) it chases further, then stays by the owner. Cars can kill it.
const DOG = { leash: 1.2, r: 0.06, heel: 0.07, run: 0.08, free: 0.1, sniff: [80, 200], sniffR: 1.5, sniffCool: 1500, ballR: 4, ballV: 0.03, bite: 40, down: 10,
  defend: 500, giveUp: 9, carRun: 150, drag: 0.8, killU: 0.05, respawn: 4000, hp: 3,
  mourn: 600, whine: 150, guard: 1.5, roam: 3, adopt: 300, burnT: 45, strayLife: 6000,   // Z115 (OWN): by the body 20 s, whines every 5 s, keeps 1.5 b clear
  ring: 0.55, lunge: 0.16, hop: 0.1, bites: 3, calm: 900 };   // Z74 (OWN): it keeps ~0.55 b off, lunges in, bites, jumps back; 3 bites and it calms down for 900 c
function newDogWalker(W, x, y) { const p = newPed(W, x, y, 'walk'); reroute(p);   // v63 (k15): the dog on the first free side of its owner —
  // always east, it began inside the wall of a block when the owner started on the lot's west ring (13.3 + 0.3 = the wall at 13.6)
  const free = ([dx, dy]) => { const a = x + dx, b = y + dy; return !inWater(a, b) && !FIXED.some((F) => a > F.x0 - 0.06 && a < F.x1 + 0.06 && b > F.y0 - 0.06 && b < F.y1 + 0.06); };
  const [dx, dy] = [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].find(free) || [0, 0];
  p.dog = { x: x + dx, y: y + dy, h: 0, state: 'heel', t: 0, sniffed: [], owner: p, bark: 0 }; W.dogs.push(p.dog); return p; }
// ---- the network game (zmpgracz, the recheck at 4668c40b: the guest was bitten by a dog he never saw): the dogs in a player's view as the host has them — the guest never steps them (its W.dogs is this list)
const DGST = ['heel', 'sniff', 'ball', 'defend', 'car', 'mourn', 'stray'];   // a state's number in a frame (dogFrame)
function dogFrame(W, near, nid) {   // town.mjs view: [its index, x, y, h, state, flags, the owner's net id (0: not in view), bark age, ash age]
  if (!W.dogs) return null; const out = [], r2 = (v) => Math.round(v * 100) / 100;   // (flags: 1 moving, 2 off the leash, 4 dead, 8 lies, 16 alight)
  W.dogs.forEach((D, i) => { if (D.away || (D.dead && !D.body) || !near(D.x, D.y)) return;
    const f = (D.moving ? 1 : 0) | (D.free ? 2 : 0) | (D.dead ? 4 : 0) | (D.lie ? 8 : 0) | (D.burn > 0 ? 16 : 0), bk = W.cycle - (D.bark ?? -1e9);
    const r = [i, r2(D.x), r2(D.y), Math.round(D.h || 0), DGST.indexOf(D.state), f, D.owner && nid ? nid(D.owner) : 0];
    if (bk < 12 || D.ash != null) r.push(bk < 12 ? bk : -1); if (D.ash != null) r.push(W.cycle - D.ash); out.push(r); });   // (the extras only while they are)
  return out.length ? out : null; }
function dogApply(W, rows, c, byNid) {   // replicate.mjs applyView: the dogs in view where the host has them (byNid: the guest's people by net id — the leash's owner)
  const was = W.netDogs || (W.netDogs = new Map()), keep = new Map();
  W.dogs = (rows || []).map((r) => { const D = was.get(r[0]) || { sniffed: [], t: 0 }, f = r[5];
    Object.assign(D, { x: r[1], y: r[2], h: r[3], state: DGST[r[4]] || 'heel', moving: !!(f & 1), free: !!(f & 2), dead: !!(f & 4), body: !!(f & 4), lie: !!(f & 8),
      burn: f & 16 ? 1 : 0, owner: (r[6] && byNid && byNid.get(r[6])) || null, bark: r[7] != null && r[7] >= 0 ? c - r[7] : -1e9, ash: r[8] != null ? c - r[8] : null });
    keep.set(r[0], D); return D; });
  W.netDogs = keep; }
function placeDogs(W) { W.dogs = []; const l = PARK; newDogWalker(W, l.x0 + 0.3, l.y0 + 1.6); }   // our own start: the park's west pavement
function dogMove(D, tx, ty, spd) { const dx = tx - D.x, dy = ty - D.y, d = Math.hypot(dx, dy); if (d < 1e-4) return d; const s = Math.min(spd, d);
  const nx = D.x + dx / d * s, ny = D.y + dy / d * s; if (!inWater(nx, ny) && !dogDeckNo(D, nx, ny)) [D.x, D.y] = pushOutFixed(nx, ny, DOG.r);
  D.h = Math.atan2(dx, dy) / D2R; D.moving = s > 0.005; return d; }
const dogDeckNo = (D, x, y) => typeof onDeck === 'function' && onDeck(x, y) && !onDeck(D.x, D.y) && !(D.owner && !D.free && onDeck(D.owner.x, D.owner.y));   // D1550 (v272fc):
// onto the ferry's deck only beside its owner on it — at heel by the quay it stepped onto the docked deck, the ferry sailed, the dog stood in the river (k15)
function bark(W, D) { if (W.cycle - D.bark < 25) return; D.bark = W.cycle; buskSfx(W, 'bark', D.x, D.y); }
function killDog(W, D, how, P, burnt) {   // Z115 (Michał 2.12: „pies jest niezniszczalny”): it dies of what kills a passer-by; the body stays where it fell
  D.dead = true; D.body = true; D.burn = 0; D.lie = false; D.moving = false;
  W.splats.push({ x: D.x, y: D.y, r: 0.14, col: burnt ? 'rgba(34,24,16,0.85)' : 'rgba(170,30,35,0.8)' }); while (W.splats.length > 60) W.splats.shift(); W.sfx.push({ type: 'kill' }); event(W, 'hit', how, P && P.id);
  const o = D.owner, his = o && o.dog === D; if (DOGMOURN.on && his) { o.dog = null; D.owner = null; }   // Z168: the leash goes with the dog
  if (his && W.peds.includes(o) && !['dead', 'gone', 'carried', 'down', 'burning'].includes(o.mode)) {
    const Q = DOGMOURN.on && P && !P.dead && (P.foot || P.car) ? posOf(W, P) : null;
    if (Q && Math.hypot(Q.x - o.x, Q.y - o.y) < DOGMOURN.near && AVENGE.on) avengeDog(W, o, P, D);   // Z206 (brawl.js): he goes for you with his fists
    else if (Q && Math.hypot(Q.x - o.x, Q.y - o.y) < DOGMOURN.near) { o.angry = { x: Q.x, y: Q.y }; shakeFist(o); o.timer = DOGMOURN.shake;   // Z168: your doing —
      event(W, 'hit', DOGMOURN.say[(D.x * 7 + D.y * 3 | 0) % DOGMOURN.say.length], P.id); }   // he shakes his fist at you, then walks off
    else { o.mode = 'flee'; o.car = { st: { x: D.x, y: D.y } }; o.timer = 90; } } }   // (a traffic car, or you far off: he flees, as before)
// Z207 (Michał 5.12, scene „pies-wdowiec”: „Policja zajechała prosto NA PSA i pies został żywy pod autem — powinni byli go rozjechać”, OWN):
// DOGRUN — a car runs a dog over at a crawl too: its approach (or the way it moved, a slide to the kerb too) over 0.012 b/c, or a moving car
// over the dog's middle (on: false — only a hit at more than DOG.killU, v195)
const DOGRUN = { on: true, u: 0.012, under: 0.05, move: 0.004 };
const DOGMOURN = { on: true, near: 12, shake: 90, say: ['właściciel psa: „Burek! Ty bandyto!”', 'właściciel psa: „Coś ty zrobił z Azorem?!”',
  'właściciel psa: „Policja! On zabił mi psa!”'] };   // Z168 (v169, OWN; Michał 4.12): the owner of a dog you killed shakes his fist at you (on: false — v168)
function strayPoint(W, D) {   // Z115: somewhere within DOG.roam of where it began to roam — dry, outside the buildings, on the map
  const h = D.home || [D.x, D.y];
  for (let k = 0; k < 12; k++) { const a = W.pR() * 2 * Math.PI, r = 0.5 + W.pR() * DOG.roam, x = h[0] + Math.sin(a) * r, y = h[1] + Math.cos(a) * r;
    if (x > 0.3 && y > 0.3 && x < WW - 0.3 && y < WH - 0.3 && !inWater(x, y) && !FIXED.some((F) => x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1)
      && (MAPCAP.city || !inRoad(x, y))) return [x, y]; }   // the pavements, not the road (it ran under the first car)
  return h; }
function hurtDog(W, D, n, how, P) {   // Z119/Z115 (OWN): a dog can be hurt and killed — a blow takes 1, a kick 2 of its 3; it yelps and goes for you
  D.hp = (D.hp ?? DOG.hp) - n; W.sfx.push({ type: 'knock' });
  if (D.hp <= 0) { killDog(W, D, how, P); return; }
  bark(W, D); event(W, 'hit', how, P && P.id); defend(W, D, how, P);
}
function defend(W, D, why, P) {   // somebody threatened the owner (or the dog): go for them (zmpgracz, D971: P — who; none: the first player, as before)
  if (D.state === 'defend' || D.state === 'car' || D.calm > W.cycle) return; const T = (MPSYM.on && P) || W.players[0];
  D.state = T && T.foot ? 'defend' : 'car'; D.tgt = T ? T.id : null; D.t = 0; D.home = [D.x, D.y]; D.ph = 'ring'; D.bites = 0; D.lastBite = -DOG.bite;
    bark(W, D);
  if (D.owner && D.owner.mode !== 'dead') D.owner.mode = 'leash'; event(W, 'hit', `pies broni właściciela (${why}) — szczeka i rusza do Twojej łydki`, T ? T.id : undefined);
}
const dogMe = (W, Q) => (Q && Q.foot && !Q.dead ? Q.foot : null), dogCar = (W, Q) => (Q && !Q.foot ? W.veh[Q.drive] : null);   // D971: as the old W.foot / W.veh[W.drive]
function dogTgt(W, D) {   // D971: the player the dog goes for — his id from defend (none, or MPSYM off: the first player); gone: nobody
  if (!MPSYM.on || D.tgt == null) return W.players[0]; return W.players.find((Q) => Q.id === D.tgt) || null; }
const segDist = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, k = L ? clamp(((px - ax) * vx + (py - ay) * vy) / L, 0, 1) : 0; return Math.hypot(px - ax - vx * k, py - ay - vy * k); };
function stepDogPed(W, p) {   // the owner while the dog is busy: stands (or is dragged), then walks on
  const D = p.dog; if (!D || D.dead || D.state === 'heel') { if (p.rz && typeof rezRing === 'function') rezRing(p); else reroute(p); return true; }   // v283
  // (D3111: the director's dog walker on round the block he stands by — rezyser.js rezRing; reroute took the nearest block's corner over the avenue)
  p.walking = false; p.h = Math.atan2(D.x - p.x, D.y - p.y) / D2R; return true;
}
function dogNear(W, D, PS) {   // D971: the player nearest the dog (the shots it heard: the shooter is not known)
  let best = PS[0] || null, bd = Infinity; for (const Q of PS) { const q = Q.foot || (Q.car && Q.car.st); if (!q) continue; const d = Math.hypot(q.x - D.x, q.y - D.y);
    if (d < bd) { bd = d; best = Q; } } return best; }
function dogFar(W, D, PS) { if (!PS.length) { const q = posOf(W); return Math.hypot(q.x - D.x, q.y - D.y); }   // D971: how far the nearest player is (nobody: the world's centre)
  let d = Infinity; for (const Q of PS) { const q = Q.foot || (Q.car && Q.car.st); if (q) d = Math.min(d, Math.hypot(q.x - D.x, q.y - D.y)); } return d; }
function dogAvenger(W, p, D, H, at) {   // D3035 (PERGRACZ): the owner run down or killed — the dog goes for his killer within 10 b, else the nearest player there
  const near = H.filter((R) => Math.hypot(at(R).x - D.x, at(R).y - D.y) < 10), K = p && p.killBy != null && near.find((R) => R.id === p.killBy);
  if (K) return K; let best, bd = Infinity; for (const R of near) { const d = Math.hypot(at(R).x - D.x, at(R).y - D.y); if (d < bd) { bd = d; best = R; } } return best; }
function stepDogs(W) {
  if (!W.dogs) return;
  for (const D of W.dogs) { if (D.dead) continue; const p = D.owner, alive = p && W.peds.includes(p) && !['dead', 'gone', 'carried', 'down', 'burning'].includes(p.mode); D.t++;   // on a bonnet, down or burning the leash is dropped
    if (!alive && !D.free && p.mode !== 'down') { D.free = true; if (D.state !== 'defend' && D.state !== 'car') { D.state = 'mourn'; D.t = 1; bark(W, D); }
      D.grave = p ? [p.x, p.y] : [D.x, D.y]; }   // Z115: where he fell
    if (D.free && p && p.mode === 'dead' && W.peds.includes(p)) D.grave = [p.x, p.y];   // by the body while it lies, in any state (Z303: a puppet shoved on settles further)
    if (D.burn > 0) { D.burn--; D.lie = false; const a = D.t * 0.37 + D.x;   // Z115: alight, it runs in panicked circles, then falls
      dogMove(D, D.x + Math.sin(a) * 2, D.y + Math.cos(a) * 2, DOG.free * 1.4); if (D.t % 4 === 0) W.flashes.push({ x: D.x, y: D.y, r: 0.22, a: 0.5, t: 3 });
      if (D.burn === 0) killDog(W, D, 'pies spłonął', POLICE.fair && D.burnBy == null ? null : playerById(W, D.burnBy), true); continue; }
    for (const V of W.veh) { if (V.sinkT != null || V.t.boat || Math.abs(V.st.x - D.x) > V.t.L || Math.abs(V.st.y - D.y) > V.t.L) continue; const c = pedContact(W, V, obb(V), { x: D.x, y: D.y, rad: DOG.r }); if (!c) continue;   // cars
      const mv = DOGRUN.on && V.prev ? (V.st.x - V.prev[0]) * c.n[0] + (V.st.y - V.prev[1]) * c.n[1] : 0;   // Z207: what the car moved its way (a slide too)
      if (DOGRUN.on ? Math.max(c.u, mv) > DOGRUN.u || (c.depth > DOGRUN.under && V.prev && Math.hypot(V.st.x - V.prev[0], V.st.y - V.prev[1]) > DOGRUN.move) : c.u > DOG.killU) {
        killDog(W, D, 'auto przejechało psa'); break; }
      D.x += c.n[0] * c.depth; D.y += c.n[1] * c.depth; }
    if (D.dead) continue;
    if (LEASH.on && alive && !D.free) leashStep(W, D, p);   // Z206 (brawl.js): the leash is a line you cannot walk through
    const PS = eachP(W); let T = D.state === 'defend' || D.state === 'car' ? dogTgt(W, D) : W.players[0], me = dogMe(W, T), car = dogCar(W, T);   // D971: whose
    if (alive && D.state !== 'defend' && D.state !== 'car') {   // threats: walking into the dog or the owner, cutting the taut leash, shots (the owner flees), the owner hit
      const touch = PS.find((Q) => { const m = dogMe(W, Q); return m && m.walking && (Math.hypot(m.x - D.x, m.y - D.y) < 0.24 || Math.hypot(m.x - p.x, m.y - p.y) < 0.26); });
      const cut = !touch && Math.hypot(D.x - p.x, D.y - p.y) > DOG.leash - 0.1 && PS.find((Q) => { const m = dogMe(W, Q); return m && m.walking && segDist(m.x, m.y, p.x, p.y, D.x, D.y) < 0.1; });
      if (touch) defend(W, D, 'wpadłeś na niego', touch);   // (touching: your radius 0.1 + its 0.06, a little margin; D971: any player's walk)
      else if (cut) defend(W, D, 'przeciąłeś smycz', cut);
      else if (p.mode === 'flee') defend(W, D, 'strzały', dogNear(W, D, PS));
    } else if (!alive && D.state === 'mourn' && !D.avenged && (D.avenged = true)) { const at = (R) => dogMe(W, R) || (dogCar(W, R) && dogCar(W, R).st), H = PS.filter(at);
      const Q = PERGRACZ.on ? dogAvenger(W, p, D, H, at) : H.find((R) => Math.hypot(at(R).x - D.x, at(R).y - D.y) < 10);   // (D3035: whom)   // D976: a player with no place (dead, before his comeback) is not near
      if (Q || !H.length) defend(W, D, 'właściciel potrącony', Q); }   // (nobody placed — no player, or the one dead: as before, the first player)
    if (D.state === 'defend' || D.state === 'car') { T = dogTgt(W, D); me = dogMe(W, T); car = dogCar(W, T); }   // (D971: the one it went for just now)
    if (D.state === 'heel') {   // beside the owner, a little ahead and to the side, with a sniffing wander
      const a = p.h * D2R, wob = Math.sin(W.cycle * 0.05 + p.x) * 0.25, tx = p.x + Math.sin(a) * 0.25 + Math.cos(a) * (0.4 + wob), ty = p.y + Math.cos(a) * 0.25 - Math.sin(a) * (0.4 + wob);
      const tr = p.trail || [], back = Math.hypot(D.x - p.x, D.y - p.y) > 0.9 && tr.find((q) => Math.hypot(q[0] - p.x, q[1] - p.y) < 0.7);   // fallen behind (a corner, a pole): follow the owner's own footsteps
      if (back) dogMove(D, back[0], back[1], DOG.run); else dogMove(D, tx, ty, DOG.heel);
      const spot = [...(W.props || []).filter((q) => q.kind === 'bin' && !q.gone), ...(W.hydrants || [])].find((q) => Math.hypot(q.x - D.x, q.y - D.y) < DOG.sniffR && !D.sniffed.some((s) => s[0] === q && W.cycle - s[1] < DOG.sniffCool));
      const inPitch = (q) => q.x > PITCH.x0 && q.x < PITCH.x1 && q.y > PITCH.y0 && q.y < PITCH.y1, ball = !(D.ballCool > W.cycle) && (W.props || []).find((q) => q.kind === 'ball' && !q.gone && !inPitch(q) && Math.hypot(q.vx, q.vy) > DOG.ballV && Math.hypot(q.x - D.x, q.y - D.y) < DOG.ballR);   // not the ball in play behind the pitch fence
      if (ball) { D.state = 'ball'; D.ball = ball; D.t = 0; p.mode = 'leash'; bark(W, D); } else if (spot) { D.state = 'sniff'; D.spot = spot; D.side = null; D.sniffed.push([spot, W.cycle]); D.t = 0;
        D.dur = DOG.sniff[0] + W.pR() * (DOG.sniff[1] - DOG.sniff[0]); p.mode = 'leash'; } }
    else if (D.state === 'sniff') { if (!D.side) { const dx = D.x - D.spot.x, dy = D.y - D.spot.y, d = Math.hypot(dx, dy) || 1, r = (D.spot.r || 0.1) + DOG.r + 0.04; D.side = [D.spot.x + dx / d * r, D.spot.y + dy / d * r]; }   // beside it, on the side it came from
      if (dogMove(D, D.side[0], D.side[1], DOG.heel) < 0.03) { D.moving = false; D.h = Math.atan2(D.spot.x - D.x, D.spot.y - D.y) / D2R; } if (D.t > D.dur + 60) { D.state = 'heel'; D.side = null; } }
    else if (D.state === 'ball') { const b = D.ball; if (b.gone || D.t > 400 || Math.hypot(b.vx, b.vy) < 0.005 && D.t > 60) { D.state = 'heel'; D.ballCool = W.cycle + 900; } else if (dogMove(D, b.x, b.y, DOG.run) < DOG.r + b.r) hitProp(W, b, Math.sin(D.h * D2R) * 0.03, Math.cos(D.h * D2R) * 0.03); }   // nudges it on
    else if (D.state === 'defend') { const tgt = me || (car && car.st), far = tgt && Math.hypot(tgt.x - (alive ? p.x : D.home[0]), tgt.y - (alive ? p.y : D.home[1]));
      // Z74: and leaves you alone for a while
      if (!tgt || D.t > DOG.defend || D.bites >= DOG.bites || far > (alive ? DOG.giveUp : DOG.giveUp * 1.5)) { D.state = alive ? 'heel' : 'mourn'; D.t = 0; D.calm = W.cycle + DOG.calm; }
      else if (!me) { D.state = 'car'; D.t = 0; }
      else { if (D.t % 30 === 0) bark(W, D); const dx = D.x - me.x, dy = D.y - me.y, d = Math.hypot(dx, dy) || 1e-6, a = Math.atan2(dx, dy) + 0.035;   // Z74: circling you a little
        const rx = me.x + Math.sin(a) * DOG.ring, ry = me.y + Math.cos(a) * DOG.ring;
        if (D.ph === 'lunge') { if (dogMove(D, me.x, me.y, DOG.lunge) < DOG.r + 0.12 && (!LEVELCATCH.on || sameZ(groundZ(D.x, D.y), footZ(me)))) {   // (Z220: its level)
           me.down = Math.max(me.down || 0, DOG.down); me.walking = false; W.sfx.push({ type: 'knock' }); event(W, 'hit',
          'pies gryzie!', T ? T.id : undefined);
            D.bites++; D.lastBite = D.t; D.ph = 'hop'; } else if (D.t - D.lunged > 25) D.ph = 'ring'; }
        else if (D.ph === 'hop') { if (dogMove(D, rx, ry, DOG.hop) < 0.05 || D.t - D.lastBite > 20) D.ph = 'ring'; }   // jumps back
        else { dogMove(D, rx, ry, alive ? DOG.run : DOG.free); if (D.t - D.lastBite >= DOG.bite && d < DOG.ring + 0.3) { D.ph = 'lunge'; D.lunged = D.t; } } } }
    else if (D.state === 'car') { if (!car || D.t > DOG.carRun) { D.state = alive ? 'heel' : 'mourn'; D.t = 0; } else { if (D.t % 20 === 0) bark(W, D); const a = car.st.heading * D2R; dogMove(D, car.st.x + Math.cos(a) * 0.6, car.st.y - Math.sin(a) * 0.6, DOG.free); } }
    else if (D.state === 'mourn') {   // Z115: by the body — it lies down beside it and whines, goes for whoever walks up to it, then leaves
      const gr = D.grave || [D.x, D.y], body = D.t <= DOG.mourn;   // (a body is cleared away within seconds; the dog stays where he fell)
      const back = Math.hypot(gr[0] - D.x, gr[1] - D.y) > 1 ? DOG.free : DOG.heel;   // D289 (v237 fix, k15_dog_test): off its leash it runs back to
      // the body from the chase (the leash's pace was its walk back — with Z301's longer stop on a lawn the car, and so the chase, ends further off)
      if (body) { D.lie = dogMove(D, gr[0] + 0.22, gr[1] + 0.04, back) < 0.03; if (D.lie) { D.moving = false; D.h = Math.atan2(gr[0] - D.x, gr[1] - D.y) / D2R; } }
      if (D.t % DOG.whine === 30) buskSfx(W, 'whine', D.x, D.y);
      const near = body && !(D.calm > W.cycle) && W.players.find((Q) => Q.foot && !Q.dead && Math.hypot(Q.foot.x - gr[0], Q.foot.y - gr[1]) < DOG.guard);
      if (near) { D.lie = false; defend(W, D, 'pilnuje ciała', near); }
      else if (D.t > DOG.mourn || !body) { D.state = 'stray'; D.t = 0; D.lie = false; D.home = [D.x, D.y]; D.wp = null; } }
    else if (D.state === 'stray') {   // Z115: off the leash it roams near where it was; after a while a passer-by may take it in
      if (!D.wp || D.t % 240 === 0 || dogMove(D, D.wp[0], D.wp[1], DOG.heel * 0.8) < 0.06) D.wp = strayPoint(W, D);
      if (D.t > DOG.adopt) { const q = W.peds.find((r) => r.mode === 'walk' && !r.dog && !r.role && !r.cop && Math.hypot(r.x - D.x, r.y - D.y) < 0.6);
        if (q) { q.dog = D; D.owner = q; D.free = false; D.state = 'heel'; D.t = 0; D.hp = DOG.hp; D.avenged = false; event(W, 'door', 'ktoś przygarnął bezpańskiego psa'); } }
      if (D.t > DOG.strayLife && dogFar(W, D, PS) > 12) { D.dead = true; D.away = true; } }   // long gone, out of sight (D971: of every player)
    if (alive) { const tr = p.trail || (p.trail = []), q = tr[tr.length - 1]; if (!q || Math.hypot(q[0] - p.x, q[1] - p.y) > 0.08) { tr.push([p.x, p.y]); if (tr.length > 30) tr.shift(); } }   // the owner's footsteps
    if (alive && !D.free) { const dx = D.x - p.x, dy = D.y - p.y, d = Math.hypot(dx, dy);   // the leash: a pulling dog drags the owner; at heel the dog follows
      if (d > DOG.leash) { const ex = d - DOG.leash, k = D.state === 'heel' ? 0 : DOG.drag; [p.x, p.y] = pushOutCircle(p.x + dx / d * ex * k, p.y + dy / d * ex * k, 0.09, { veh: [] }); const d2 = Math.hypot(D.x - p.x, D.y - p.y);
        if (d2 > DOG.leash) { D.x = p.x + (D.x - p.x) / d2 * DOG.leash; D.y = p.y + (D.y - p.y) / d2 * DOG.leash; [D.x, D.y] = pushOutFixed(D.x, D.y, DOG.r); }
        const d3 = Math.hypot(D.x - p.x, D.y - p.y); if (d3 > DOG.leash) { p.x = D.x + (p.x - D.x) / d3 * DOG.leash; p.y = D.y + (p.y - D.y) / d3 * DOG.leash; } } } }   // caught round a corner: the leash holds the owner back until the dog catches up
  if (W.cycle % 100 === 0 && !W.dogs.some((D) => !D.dead)) {   // Z115: a new walker only when no dog lives (a stray or a mourner counts)
  if (!W.dogGone) W.dogGone = W.cycle; else if (W.cycle - W.dogGone > DOG.respawn) {   // a new walker turns up, out of sight
    const me = rojAt(W), q = spawnPed(W, W.R, 'p5', false, [me.x, me.y]); W.dogs = W.dogs.filter((D) => !D.dead); const p = newDogWalker(W, q.x, q.y);
      p.lot = q.lot; p.ci = q.ci; p.tx = q.tx; p.ty = q.ty; W.dogGone = 0; } }
}
