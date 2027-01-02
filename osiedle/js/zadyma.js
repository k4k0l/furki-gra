// @furki rank=675 core
// @furki export=ZADYMA,ZADROWS,FIST3,zadTemper,zadHit,zadStep,zadGun,zadFling
// @furki switch=ZADYMA url=zadyma default=on z=Z518 d=D2670 v=v281 — ZADYMA=0: everyone punched stays meek as v280 — he lies, gets up and runs off
// @furki switch=ZADYMA — (no tough guy hitting back, no friends called, no wind-up of a brawler's blow); the dog owner's and the pair's brawl as before
// @furki switch=FIST3 url=fist3 default=on z=Z518 d=D2671 v=v281 — FIST3=0: the fists' tally as v280 — a kick counts two, so a jab and a kick kill
// @furki switch=FIST3 — (one hit and the next blow, the combo's kick, killed); the body falls still where he stood (no fling of the killing blow)
// furki — Z518 (Michał 31.12 02:30: „NPC nie powinni być tacy potulni! Niech potrafią oddać i próbować się bić! Dołóżmy dwa dodatkowe strzały z
// pięści do zabicia raz uderzonego NPC.”; v281o, D2670–D2689, OWN). Two parts, both data:
// 1. ZADYMA — a passer-by's temper (ZADROWS: a row per kind of walker, peds_pace.js PACE.kinds and zycie.js ZYKIND): of those punched, the share
//    that gets up and hits back (twardziel), the share that shouts for friends (kumpel: up to ZADYMA.friends of the people standing round go
//    for you, he himself runs), the rest run off (tchórz — as before). Who is which: a hash of the world's seed and his number (rnd.js h32, his
//    courage trait, traits.js, widening his row) — never a draw of W.R: nothing changes until someone is punched. A fighter is a brawl.js brawler
//    (mode 'brawl', p.zad = 1) with his own step (zadStep): he comes at whoever punched him (a player or a bot), winds up ZADYMA.wind steps
//    (p.swingC — the view draws the swing, the network tells it: netf entry „bj” below) and lands it if you are still in reach: you fall, lose
//    health (never below ZADYMA.floor — he beats you, he does not kill you); every third blow a kick. He gives up when he is hurt (p.hits ≥
//    his row's hurt: lies, then runs), when you hold a gun (zadGun: any weapon but a gadget — he runs from it), far off or after giveUp steps.
// 2. FIST3 — a blow is a blow: a jab and a kick count one each in p.hits (FIST.kill 3 — one hit, two more to kill; the alternating combo
//    made a jab and a kick a kill: the kick counted two); a kick still reaches further, throws further and lays longer (weapons.js FIST).
//    The killing blow throws the puppet the blow's way (zadFling: ragsim.js ragPush, the network tells the puppet as ever — ragnet.js).
Object.assign(RND, { ZADYMA: 163 });   // (rnd.js: each purpose its own stream)
const ZADYMA = { on: CITYSW('zadyma', typeof FURKI_ZADYMA !== 'undefined' ? FURKI_ZADYMA : true),
  run: 0.078, reach: 0.3, every: 30, wind: 6, first: 10, up: 18, down: 16, downK: 22, dmg: 7, dmgK: 10, floor: 10, lose: 9, giveUp: 900,
  friends: 2, callR: 4, flee: 80,
  from: new Set(['walk', 'idle', 'cross', 'chat', 'gawk', 'shake', 'dodge', 'sit', 'listen', 'tip', 'busWait', 'ice']),   // (what he was doing when punched)
  join: new Set(['walk', 'idle', 'cross', 'chat', 'gawk', 'shake', 'listen', 'tip', 'busWait', 'ice']) };   // (who answers a shout)
// [kind]: [fight back, call friends, hurt — the hits after which a fighter gives up] — shares of those punched (× 0.5 + his courage trait)
const ZADROWS = { senior: [0.04, 0.3, 2], kid: [0, 0.35, 2], plain: [0.3, 0.15, 2], brisk: [0.15, 0.2, 2], sporty: [0.55, 0.15, 2],
  doker: [0.6, 0.2, 2], turysta: [0.08, 0.2, 2], student: [0.35, 0.25, 2], pijany: [0.5, 0.05, 2], impreza: [0.4, 0.3, 2] };
const ZADTXT = { oddaje: 'przechodzień wstaje i oddaje — bije się z Tobą!', woła: 'przechodzień woła kumpli — idą na Ciebie',
  bron: 'napastnik widzi broń — ucieka', odpuszcza: 'napastnik ma dość — ucieka', wali: 'dostajesz pięścią', kopie: 'dostajesz z kopa' };
const FIST3 = { on: CITYSW('fist3', typeof FURKI_FIST3 !== 'undefined' ? FURKI_FIST3 : true), jab: 1, kick: 1, fling: 0.07, flingK: 0.1, up: 0.03 };
const zadKey = (W, p) => p.pid ?? p.zyN ?? (p.zadK ??= 2e6 + (W.zadN = (W.zadN || 0) + 1));   // (his number: the town's pid, a district's, else one given now)
const zadOff = (p) => !!(p.cop || p.role || p.scoot || p.mil || p.swat || p.driver || p.kier || p.mate || p.dog || p.prot || p.zaw);   // (roles keep their own)
function zadTemper(W, p) {   // → 'twardziel' | 'kumpel' | 'tchorz' — pure: the world's seed, his number, his kind
  const k = zadKey(W, p), R = ZADROWS[p.paceK] || ZADROWS.plain, s = 0.5 + pedTraits(W.seed ?? 7, k).courage, u = u01(h32(RND.ZADYMA, W.seed | 0, k | 0, 1));
  return u < R[0] * s ? 'twardziel' : u < (R[0] + R[1]) * s ? 'kumpel' : 'tchorz'; }
const zadHurt = (p) => (ZADROWS[p.paceK] || ZADROWS.plain)[2];
function zadGun(Q) {   // a weapon in his hands that scares a brawler off (a gadget does not)
  const k = Q && Q.weapon; return !!(k && typeof WEAPON === 'object' && WEAPON[k] && WEAPON[k].kind !== 'gadget' && (Q.inv && Q.inv[k]) > 0); }
function zadArm(W, p, P, lie) {   // p will get up and go for player P (his time on the ground: lie)
  p.after = ['brawl', ZADYMA.giveUp, W.cycle + 1e9]; p.brawlAt = P.id; p.zad = 1; p.swingC = null; p.zadN = p.zadN || 0;
  p.hitC = W.cycle + lie - ZADYMA.every + ZADYMA.first; }
function zadHit(W, p, P, kick, m0) {   // weapons.js fistHit: p (now down, his p.after set as before) was punched by P; m0 — his mode before the blow
  if (!ZADYMA.on) return;
  if (p.zad) { if ((p.hits || 0) >= zadHurt(p)) { p.zad = 0; p.brawlAt = null; p.swingC = null; p.after = ['flee', ZADYMA.flee, W.cycle + 1e9];
      p.car = { st: { x: P.foot.x, y: P.foot.y } }; event(W, 'hit', ZADTXT.odpuszcza, P.id); }
    else { p.timer = Math.min(p.timer, ZADYMA.up); zadArm(W, p, P, p.timer); }   // (not hurt enough: up quicker, and on)
    return; }
  if (!ZADYMA.from.has(m0) || zadOff(p) || zadGun(P)) return;   // (you hold a gun: nobody squares up to it)
  const t = zadTemper(W, p);
  if (t === 'twardziel') { p.timer = Math.min(p.timer, ZADYMA.up); zadArm(W, p, P, p.timer); event(W, 'hit', ZADTXT.oddaje, P.id); }
  else if (t === 'kumpel' && zadCall(W, p, P)) event(W, 'hit', ZADTXT.woła, P.id); }
function zadCall(W, p, P) {   // up to ZADYMA.friends of the people round p (ZADYMA.callR, his level) go for P → how many
  const z = pedZ(p), by = [];
  for (const q of W.peds) { if (q === p || !ZADYMA.join.has(q.mode) || zadOff(q) || !sameZ(pedZ(q), z)) continue; const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < ZADYMA.callR) by.push([d, q]); }
  by.sort((a, b) => a[0] - b[0]); let n = 0;
  for (const [, q] of by.slice(0, ZADYMA.friends)) { startBrawl(W, q, P); if (q.mode !== 'brawl') continue; q.zad = 1; q.swingC = null; q.zadN = 0;
    q.timer = ZADYMA.giveUp; q.hitC = W.cycle - ZADYMA.every + ZADYMA.first + 6 * n; n++; }
  return n; }
function zadStep(W, p) {   // brawl.js stepBrawl for a fighter of ZADYMA (p.zad): at his man, a wound-up blow in reach; gives up hurt, at a gun, far off
  const Q = W.players.find((R) => R.id === p.brawlAt), at = Q && !Q.dead && !Q.busted && posOf(W, Q), d = at ? Math.hypot(at.x - p.x, at.y - p.y) : Infinity;
  const quit = (txt) => { p.zad = 0; p.brawlAt = null; p.swingC = null; if (Q && at && txt) event(W, 'door', txt, Q.id); };
  if (!at || d > ZADYMA.lose || --p.timer <= 0) { quit(ZADTXT.odpuszcza); reroute(p); return true; }
  if (zadGun(Q)) { quit(ZADTXT.bron); request(W, p, 'flee'); p.car = { st: { x: at.x, y: at.y } }; p.timer = ZADYMA.flee; return true; }
  const reach = Q.foot ? ZADYMA.reach : ZADYMA.reach + (Q.car ? Q.car.t.L / 2 : 0), f = Q.foot;
  const [wx, wy] = typeof CITYCT !== 'undefined' && CITYCT ? courtWay(p, at.x, at.y) : [at.x, at.y];   // (through a courtyard's gate, as stepBrawl)
  if (p.swingC == null && d > reach * 0.8) runTo(p, wx, wy, wx !== at.x || wy !== at.y ? ZADYMA.run : Math.min(ZADYMA.run, d - reach * 0.8));
  else p.h = Math.atan2(at.x - p.x, at.y - p.y) / D2R;   // (winding up he stands and faces you)
  [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); p.walking = p.swingC == null && d > reach * 0.8;
  const can = !!f && d <= reach && !(f.down > 0) && sameZ(footZ(f), pedZ(p));
  if (p.swingC != null) { if (W.cycle - p.swingC < ZADYMA.wind) return true;
    const k = p.swingK; p.swingC = null; p.hitC = W.cycle; p.zadN = (p.zadN || 0) + 1; if (!can) return true;   // (you stepped off: a swing at the air)
    f.down = k ? ZADYMA.downK : ZADYMA.down; f.walking = false; const hp = Q.hp ?? 100; Q.hp = Math.max(Math.min(hp, ZADYMA.floor), hp - (k ? ZADYMA.dmgK : ZADYMA.dmg));
    W.sfx.push({ type: 'knock', x: f.x, y: f.y }); W.flashes.push({ x: f.x, y: f.y, r: 0.28, a: 0.55, t: 4 });
    event(W, 'hit', `${k ? ZADTXT.kopie : ZADTXT.wali} — leżysz (zdrowie ${Q.hp}); oddaj (F) albo uciekaj`, Q.id); return true; }
  if (can && W.cycle - p.hitC >= ZADYMA.every) { p.swingC = W.cycle; p.swingK = (p.zadN || 0) % 3 === 2 ? 1 : 0; }
  return true; }
function zadFling(W, p, P, kick) {   // FIST3: the killing blow throws the puppet the blow's way (collide.js kill → ragsim.js ragBorn laid it still)
  if (!FIST3.on || !RAGSIM.on || !W.rags || !P.foot) return; const R = W.rags[W.rags.length - 1]; if (!R || R.p !== p) return;
  const a = P.foot.heading * D2R, u = kick ? FIST3.flingK : FIST3.fling, lag = [0.8, 1, 1.2, 1.1, 1.1, 0.5, 0.5];   // (the head and arms fly, the feet lag)
  for (let i = 0; i < 7; i++) ragPush(R, i, Math.sin(a) * u * lag[i], Math.cos(a) * u * lag[i], i > 0 && i < 5 ? FIST3.up : 0); }
// the network: [nid, swing step, kick] of the fighters winding up in his view, and [nid, last blow's step] — the view draws the swing (view_bitka.js)
NETF.add({ key: 'bj', name: 'zadyma', on: () => ZADYMA.on,
  rows: (W, id, c) => { const out = []; for (const p of c.pedN || W.peds || []) { if (p.mode !== 'brawl' || !c.near(p.x, p.y)) continue; const s = p.swingC ?? null, h = p.hitC ?? null;   // v283perfA: c.pedN
    out.push([c.nid(p), `${s}|${h}`, [c.nid(p), s, p.swingK ? 1 : 0, h]]); } return out; },
  apply: (W, bj) => { for (const [nid, s, k, h] of bj) { const p = W.peds.find((q) => q.nid === nid); if (!p) continue; p.swingC = s; p.swingK = k; p.hitC = h; } } });
