// @furki rank=1367 core
// @furki export=KIEROWCA,stepKierowca,kierZwykly,KIERTXT
// @furki switch=KIEROWCA url=kierowca default=on z=Z293 d=D1931 v=v275 — KIEROWCA=0: a town car's driver stays at the wheel after a crash and when shots
// @furki switch=KIEROWCA — fall by his stopped car (kierowca.js; the town as v274)
// @furki phase=stepKierowca | F6 ruch uliczny i służby | miasto | Z293 (D1931): kierowca ruchu po stłuczce wysiada (kłótnia, Seba z łapami) albo ucieka przed strzałami (W.peds, V.ai)
// furki — Z293 (18.12, PR #6 §7: „zwykły kierowca NPC”; v275e, D1931, OWN). A town car's driver is a person (the town's traffic: V.ai.drv —
// drvmind.js gave him an archetype). What was there: he honks and gets out to fight (drvmind.js / drivers.js K8), you pull him out at
// the door (E, Z92 — he sometimes lies, gets up and runs to take his car back: drivers.js 'chase', CARJACK), he flees a burning car
// (firetruck.js), he drives off in panic from shots (omijanie.js). What was missing, here:
// (1) after a CRASH with a player's car (his car knocked off its rails — ai.hit —, standing, a player's car within KIEROWCA.reach b) he
//     may get out, once a crash (KIEROWCA.cool), by a hash of the seed, his number and the step (no world stream) weighted by his
//     archetype: Seba comes with his fists (drivers.js 'rage', at that player); the others ARGUE ('wyklocanie'): walk up to the player
//     (his car's door or him on foot), shout a line at him (funny-brutal), now and then slap one on foot, then walk back and drive
//     off (drivers.js 'back' → retake); the player taking his car meanwhile — the robbed owner's chase (drivers.js 'chase');
// (2) SHOTS or a blast by his standing car (a record of this or the last step on the stimulus bus, stim.js — the guns fire in F9 —, within KIEROWCA.shot b): he may jump out
//     and run (drivers.js driverOut 'flee', sim.js stepSpecial); out and arguing, a shot sends him running too.
// At most KIEROWCA.max of them out at once. The estate (no ai.drv) is untouched.
const KIEROWCA = { on: CITYSW('kierowca', typeof FURKI_KIEROWCA !== 'undefined' ? FURKI_KIEROWCA : true), reach: 3.5, stopV: 0.02, cool: 900, max: 3, shot: 3, flee: 0.6,
  p: { commuter: 0.5, taxi: 0.65, delivery: 0.4, retiree: 0.25, seba: 0.9 }, argue: 150, near: 0.45, walk: 0.05, give: 7, slap: 0.3, slapT: 30, seen: 24 };
Object.assign(RND, { KIER: 147 });   // (rnd.js: each purpose its own stream — a hash, never drawn)
const KIERTXT = {
  klotnia: ['„Masz ty w ogóle prawo jazdy, czy wygrałeś je w chipsach?!”', '„Wiesz, ile kosztuje ten zderzak?! Więcej niż ty!”',
    '„Dzwonię po szwagra! Szwagier jest w policji! Prawie!”', '„Oświadczenie spisujemy czy od razu po mordzie?!”', '„Leasing! To jest auto w LEASINGU, baranie!”'],
  wysiada: 'kierowca wysiada z rozbitego auta i idzie do ciebie — będzie awantura', seba: 'z auta wyskakuje Seba — idzie z łapami!',
  lisc: 'kierowca nie wytrzymał — dostajesz z liścia', odjezdza: 'kierowca spluwa ci pod koła, wsiada i odjeżdża, klnąc',
  ucieka: 'kierowca wyskakuje z auta i zwiewa przed strzałami — auto zostaje na środku ulicy' };
const kierU = (W, V, k) => u01(h32(RND.KIER, W.seed | 0, V.uid | 0, W.cycle, k));
const kierZwykly = (V) => !!(V.ai && V.ai.drv && !V.svc && !V.cop && !V.job && !V.zpol && !V.limo && V.state !== 'wreck' && !V.t.bus && !V.t.police && !V.t.moto);
const kierOut = (W) => W.peds.filter((p) => p.kier && p.mode !== 'gone' && p.mode !== 'dead').length;
function kierWyskok(W, V, Q) {   // after a crash with player Q's car: he gets out (→ the person) or stays at the wheel (→ null)
  const arch = V.ai.drv.arch, seba = arch === 'seba'; if (kierU(W, V, 1) >= (KIEROWCA.p[arch] ?? 0.4) || kierOut(W) >= KIEROWCA.max) return null;
  const p = driverOut(W, V, seba ? 'rage' : 'wyklocanie'); p.kier = 1; p.kierAt = Q.id; p.timer = seba ? HORN.giveUp : KIEROWCA.argue; p.kierN = h32(RND.KIER, W.seed | 0, V.uid | 0, 9);
  if (seba && RAGEAT.on && MPSYM.on) p.rageAt = Q.id; event(W, 'door', seba ? KIERTXT.seba : KIERTXT.wysiada, Q.id); return p; }
function stepKierowca(W) {   // sim.js tick, after the horns (F6): the town's drivers after a crash and under fire
  if (!BRON.on) return; const c = W.cycle, S = (W.stim || []).filter((q) => (q.k === 'shot' || q.k === 'boom') && c - q.c <= 1);
  for (let i = 0, n = W.veh.length; i < n; i++) { const V = W.veh[i]; if (V.st.v > KIEROWCA.stopV || !kierZwykly(V)) continue;   // v275l (D1970): no copy (driverOut
    // leaves W.veh as it is — the cars of the step's start, as the copy), the cheap speed first
    if (S.length && !V.kierS && S.some((q) => Math.hypot(q.x - V.st.x, q.y - V.st.y) <= KIEROWCA.shot) && NEAR.of(W, V.st.x, V.st.y).d <= KIEROWCA.seen) { V.kierS = 1;   // (D2005: near a player only)
      if (kierU(W, V, 2) < KIEROWCA.flee && kierOut(W) < KIEROWCA.max) { const p = driverOut(W, V, 'flee'); p.kier = 1; p.timer = 90; eventNear(W, 'door', KIERTXT.ucieka, V.st.x, V.st.y, 16); }
      continue; }
    if (!(V.ai.hit > 0) || (V.kierC != null && c - V.kierC < KIEROWCA.cool)) continue;
    let Q = null, qd = KIEROWCA.reach; for (const P of W.players) { if (P.foot || !P.car || P.car === V || P.dead) continue; const d = Math.hypot(P.car.st.x - V.st.x, P.car.st.y - V.st.y);
      if (d < qd) { qd = d; Q = P; } }
    if (!Q) continue; V.kierC = c; kierWyskok(W, V, Q); }
  if (S.length) for (const p of W.peds) if (p.kier && p.mode === 'wyklocanie' && S.some((q) => Math.hypot(q.x - p.x, q.y - p.y) <= KIEROWCA.shot + 1)) {   // shots while he argues: he runs
    request(W, p, 'flee'); p.timer = 90; } }
PEDMODE.wyklocanie = (W, p) => {   // sim.js stepSpecial (M2's table): up to the player, a line at him, now and then a slap, back to his car
  const V = p.car, Q = W.players.find((R) => R.id === p.kierAt && !R.dead), me = carOf(W, V, true);
  if (V.state === 'wreck') { request(W, p, 'flee'); p.timer = 60; return true; }
  if (me) { request(W, p, 'chase'); p.timer = HORN.giveUp; return true; }   // you took his car while he shouted: the robbed owner's chase (drivers.js)
  if (!Q || (!Q.foot && !Q.car) || --p.timer <= 0) { if (Q && p.kierL) event(W, 'door', KIERTXT.odjezdza, Q.id); request(W, p, 'back'); return true; }
  const tgt = Q.foot ? [Q.foot.x, Q.foot.y] : doorOf(Q.car), d = runTo(p, tgt[0], tgt[1], 0);
  if (d > KIEROWCA.give) { request(W, p, 'back'); return true; }   // (he drove off: not worth the walk)
  if (d > KIEROWCA.near) { runTo(p, tgt[0], tgt[1], KIEROWCA.walk); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); p.walking = true; return true; }
  p.walking = false; if (!p.kierL) { p.kierL = 1; const L = KIERTXT.klotnia; event(W, 'hit', `kierowca drze się: ${L[(p.kierN >>> 0) % L.length]}`, Q.id); }
  if (Q.foot && !Q.foot.down && !p.kierS && p.timer < KIEROWCA.argue / 2) { p.kierS = 1;
    if (u01(h32(RND.KIER, W.seed | 0, p.kierN | 0, 3)) < KIEROWCA.slap) { Q.foot.down = KIEROWCA.slapT; Q.foot.walking = false; W.sfx.push({ type: 'knock', x: Q.foot.x, y: Q.foot.y });
      event(W, 'hit', KIERTXT.lisc, Q.id); } }
  return true; };
Object.assign(MODECLASS, { wyklocanie: 2 });
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { for (const p of [...W.peds, ...(W.bodies || []).map((b) => b.pup && b.pup.p).filter(Boolean)])   // D2209 (v276k,
  if (p.kierAt === id) p.kierAt = null; });   // Z231): the one he argued with left — as for one gone dead (PEDMODE.wyklocanie: back to his car), his id kept nowhere
