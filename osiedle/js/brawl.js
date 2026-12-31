// @furki rank=670 core
// @furki export=LEASH,AVENGE,startBrawl
// furki sandbox — Z206 (Michał 5.12, scene „pies”: „Przecięcie smyczy nic nie robi. Można przez nią przejść i pies nie reaguje. Zastrzeliłem
// psa, ale właściciel tylko wymachiwał do mnie pięścią. Przechodnie w takich sytuacjach powinni się NA MNIE RZUCAĆ z pięściami i bić”, OWN).
// LEASH: the leash between a walker and his dog is a line you cannot walk through — you are held on your side of it; walking into it
// either trips you (you fall a moment) or yanks the dog (pulled your way); either way the dog barks and goes for you and the owner shouts.
// A taut leash (the dog pulling) is yanked; over a slack one you trip.
// AVENGE (replaces D112, the fist shaking): the owner of a dog you killed rushes you with his fists — and sometimes a passer-by standing
// by him too. A brawler runs at you, hits you every AVENGE.every steps when in reach (you fall AVENGE.down steps and lose a little
// health — he beats you, he never kills you), until you knock him down (any blow: he gets up and runs off) or get AVENGE.lose away
// (he gives up and walks on). In a car you are out of his reach: he follows until you are far enough.
Object.assign(RND, { BRAWL: 21, LEASH: 22 });   // (rnd.js: each purpose its own stream)
const LEASH = { on: true, r: 0.1, end: 0.06, trip: 24, yank: 0.22, cool: 50, taut: 0.25,
  say: ['właściciel psa: „Uważaj, jak leziesz!”', 'właściciel psa: „Ej, smycz!”', 'właściciel psa: „Zostaw psa!”'] };
const AVENGE = { on: true, run: 0.072, reach: 0.3, every: 40, down: 18, dmg: 6, floor: 10, lose: 9, giveUp: 1200, witR: 3, witP: 0.5,
  join: new Set(['walk', 'idle', 'cross', 'chat', 'gawk']) };
function leashStep(W, D, p) {   // the leash line from the owner p to the dog D: no player on foot passes through it
  const vx = D.x - p.x, vy = D.y - p.y, L2 = vx * vx + vy * vy; if (L2 < 0.01) return; const L = Math.sqrt(L2);
  W.players.forEach((Q) => { const f = Q.foot; if (!f || Q.dead || Q.entering || f.ride || f.roof || f.swim || f.climb || f.hop) return;
    if (!sameZ(footZ(f), groundZ(p.x, p.y))) return;   // (a level apart: the viaduct over the park's path)
    const k = clamp(((f.x - p.x) * vx + (f.y - p.y) * vy) / L2, 0, 1), cx = p.x + vx * k, cy = p.y + vy * k, dx = f.x - cx, dy = f.y - cy, d = Math.hypot(dx, dy);
    if (d >= LEASH.r || k * L < LEASH.end + 0.15 || (1 - k) * L < LEASH.end + 0.1) return;   // (at the owner's hand or the dog's collar: walking into them, dogs.js)
    const n = d > 1e-6 ? [dx / d, dy / d] : [-vy / L, vx / L]; [f.x, f.y] = pushOutFixed(cx + n[0] * LEASH.r, cy + n[1] * LEASH.r, 0.1);   // held on your side
    if (!f.walking || W.cycle - (D.leashC ?? -1e9) < LEASH.cool) return; D.leashC = W.cycle;
    const yank = L > DOG.leash - LEASH.taut;   // taut: you yank the dog; slack: you trip over it
    if (yank) { const s = Math.min(LEASH.yank, Math.max(0, L - 0.3)); [D.x, D.y] = pushOutFixed(D.x - vx / L * s, D.y - vy / L * s, DOG.r);
      event(W, 'hit', 'szarpnąłeś smycz — pies szczeka', Q.id); }
    else { f.down = Math.max(f.down || 0, LEASH.trip); f.walking = false; W.sfx.push({ type: 'knock', x: f.x, y: f.y }); event(W, 'hit', 'potknąłeś się o smycz', Q.id); }
    event(W, 'hit', LEASH.say[h32(RND.LEASH, W.cycle, 7) % LEASH.say.length], Q.id); bark(W, D); defend(W, D, yank ? 'szarpnąłeś smycz' : 'potknąłeś się o smycz', Q); });
}
function startBrawl(W, p, P) {   // p goes for player P with his fists
  if (!request(W, p, 'brawl')) return;   // (with AI-2 a fleeing ped stays fleeing — v197 review)
  if (p.mate) p.mate.mate = null; p.mate = null; p.look = null; p.brawlAt = P.id; p.timer = AVENGE.giveUp; p.hitC = W.cycle - AVENGE.every + 12;
  const at = posOf(W, P); p.h = Math.atan2(at.x - p.x, at.y - p.y) / D2R; p.walking = true; }
function avengeDog(W, o, P, D) {   // the owner of the dog P killed (and sometimes one standing by him) rushes P
  startBrawl(W, o, P); event(W, 'hit', DOGMOURN.say[(D.x * 7 + D.y * 3 | 0) % DOGMOURN.say.length], P.id);
  const by = W.peds.filter((q) => q !== o && AVENGE.join.has(q.mode) && !q.dog && !q.role && !q.cop && !q.scoot && Math.hypot(q.x - o.x, q.y - o.y) < AVENGE.witR);
  const q = by.find((r, k) => u01(h32(RND.BRAWL, W.cycle, k)) < AVENGE.witP);
  if (q) { startBrawl(W, q, P); event(W, 'hit', 'przechodzień rzuca się na Ciebie z pięściami', P.id); } }
function stepBrawl(W, p) {   // mode 'brawl': at his man, a blow every AVENGE.every steps in reach; gives up far off or after AVENGE.giveUp
  if (p.zad && typeof zadStep === 'function') return zadStep(W, p);   // Z518: a fighter of ZADYMA — his own step (zadyma.js)
  const Q = W.players.find((R) => R.id === p.brawlAt), at = Q && !Q.dead && !Q.busted && posOf(W, Q), d = at ? Math.hypot(at.x - p.x, at.y - p.y) : Infinity;
  if (!at || d > AVENGE.lose || --p.timer <= 0) { if (Q && at) event(W, 'door', 'napastnik odpuszcza', Q.id); p.brawlAt = null; reroute(p); return true; }
  const reach = Q.foot ? AVENGE.reach : AVENGE.reach + (Q.car ? Q.car.t.L / 2 : 0);   // (in a car: by its side, out of reach)
  const [wx, wy] = typeof CITYCT !== 'undefined' && CITYCT ? courtWay(p, at.x, at.y) : [at.x, at.y];   // Z197: through a courtyard's gate (courts.js)
  if (d > reach * 0.8) runTo(p, wx, wy, wx !== at.x || wy !== at.y ? AVENGE.run : Math.min(AVENGE.run, d - reach * 0.8)); else p.h = Math.atan2(at.x - p.x, at.y - p.y) / D2R;
  [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); p.walking = d > reach * 0.8;
  const f = Q.foot; if (!f || d > reach || f.down > 0 || W.cycle - p.hitC < AVENGE.every || !sameZ(footZ(f), pedZ(p))) return true;
  p.hitC = W.cycle; f.down = AVENGE.down; f.walking = false; Q.hp = Math.max(Math.min(Q.hp ?? 100, AVENGE.floor), (Q.hp ?? 100) - AVENGE.dmg);
  W.sfx.push({ type: 'knock', x: f.x, y: f.y }); W.flashes.push({ x: f.x, y: f.y, r: 0.28, a: 0.55, t: 4 });
  event(W, 'hit', `dostajesz pięścią — leżysz (zdrowie ${Q.hp}); oddaj (F) albo uciekaj`, Q.id); return true; }
