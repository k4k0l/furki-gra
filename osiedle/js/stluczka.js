// @furki rank=1372 core
// @furki export=STLUCZKA,stepStluczka,stlGapa,stlOut,STLTXT
// @furki switch=STLUCZKA url=stluczka default=on z=Z494 d=D2501 v=v281 — STLUCZKA=0: town cars never run into each other on their own, and two town drivers
// @furki switch=STLUCZKA — after a crash between their cars stay at the wheel (stluczka.js; the town as v280)
// @furki phase=stepStluczka | F6 ruch uliczny i służby | miasto | Z494 (D2501): rzadka stłuczka aut ruchu (kierowca zagapiony), obaj kierowcy wysiadają, kłócą się, z rzadka biją (W.peds, V.ai)
// furki — Z494 (Michał 31.12 01:49: „Czy pamiętasz, że samochody mają czasem na siebie wpadać? A być może i kierowcy kłócić ze sobą, a z rzadka nawet
// bić.”; v281f, D2501, OWN). What was there: a town driver after a crash with a PLAYER's car gets out and argues with him (kierowca.js, D1931);
// town cars never ran into each other on their own (IDM keeps the gap, idm.js) and after a crash between two of them (knocked by you into another)
// both drivers stayed in. Now:
// (1) now and then (STLUCZKA.every steps on average, a hash of the seed — never a draw) a town driver near a player looks at his phone: for up to
//     STLUCZKA.gapa steps he does not brake for the car ahead in his lane (railStep: stlGapa — no IDM leader, his cruise) and runs into it
//     (collide.js: a real crash at 0.08 b/c and more, below it the rails' graze — both a stłuczka here); only mid-block (the junction ahead
//     farther than STLUCZKA.room b), a walker, the light or another car in front ends the daydream;
// (2) two town cars stopped after a crash between them (that one, or any knock between two town cars with no player's car by them — a player's:
//     kierowca.js) — both drivers may get out (by archetype, STLUCZKA.p): they meet between the cars and argue (lines, funny-brutal); now and then
//     (STLUCZKA.fight) the angrier one hits the other, who goes down for a moment; then both walk back to their cars and drive off (drivers.js
//     retake → the rejoin; each keeps his driver's numbers). A player taking one of the cars meanwhile — its driver's chase (drivers.js 'chase');
//     a shot by them — they run; the car burning — he runs.
const STLUCZKA = { on: MAPCAP.townTraffic && CITYSW('stluczka', typeof FURKI_STLUCZKA !== 'undefined' ? FURKI_STLUCZKA : true),
  every: 4600, check: 23, due: 1200, seen: 18, gapa: 110, box: 6, minV: 0.07, dv: 0.025, near: [0.5, 4], room: 7,
  p: { commuter: 0.75, taxi: 0.85, delivery: 0.65, retiree: 0.55, seba: 1 }, reach: 3.2, stopV: 0.02, cool: 900, pairT: 300,
  walk: 0.045, meet: 0.24, argue: 160, fight: 0.25, hitEvery: 30, hits: 2, down: 42, back: 160, shot: 4 };
Object.assign(RND, { STL: 282 });   // (rnd.js: each purpose its own stream — a hash, never drawn)
const STLTXT = {
  bum: 'stłuczka — jeden zagapiony wjechał drugiemu w kufer', out: 'po stłuczce obaj kierowcy wysiadają — będzie awantura',
  klotnia: ['„Gdzie się pchasz, baranie?! Hamulec to ten szeroki pedał!”', '„To ty zahamowałeś bez powodu, matole!”', '„Za ten zderzak to ci nerki pójdą!”',
    '„Oświadczenie czy po mordzie?!”', '„Telefon w ręku, a mózg w domu!”', '„Mój szwagier ma warsztat — zapłacisz podwójnie!”', '„Zjeżdżaj na pobocze, policzymy się!”',
    '„Ubezpieczenie? Ja ci dam ubezpieczenie!”'],
  bojka: 'kierowcy biją się po stłuczce — jeden leży na asfalcie', koniec: 'kierowcy klną jeszcze chwilę, wsiadają i odjeżdżają, każdy w swoją stronę' };
const stlU = (W, a, b) => u01(h32(RND.STL, W.seed | 0, a | 0, b | 0));
const stlAhead = (V, U) => { const a = V.st.heading * D2R, f0 = Math.sin(a), f1 = Math.cos(a), rx = U.st.x - V.st.x, ry = U.st.y - V.st.y;
  return { s: rx * f0 + ry * f1 - (U.t.L + V.t.L) / 2, lat: Math.abs(rx * f1 - ry * f0) }; };   // the bumper gap along V's heading and the side offset
const stlBox = (U) => { const J = junctionAhead(U.st.x, U.st.y, U.ai.d), [dx, dy] = DIRS[U.ai.d];   // v283 (D3131): the car ahead come up to a
  // junction's box (its light, its queue) — he looks up: the knock is a mid-block one (stlPick), never in the box (z300_crash: seed 13 at a red light)
  return !!J && !J.dead && (J.x - U.st.x) * dx + (J.y - U.st.y) * dy < STLUCZKA.box; };
function stlGapa(W, V, target) {   // railStep, after targetSpeed: the daydreamer keeps his cruise through the car ahead (→ collide.js); anything else ahead wakes him
  const ai = V.ai, g = ai.gapa, U = g.U;
  if (!W.veh.includes(U) || !U.ai || W.cycle - g.c > STLUCZKA.gapa || (ai.waitOn && ai.waitOn !== U) || ai.arc || stlBox(U)) { ai.gapa = null; return target; }
  ai.lead = null; return Math.max(target, ai.cruise || 0.15); }
function stlPick(W) {   // the daydreamer: a town car mid-block near a player catching up with a slower one in its lane (the lowest uid of them)
  const K = STLUCZKA; let best = null;
  for (const V of W.veh) { const ai = V.ai; if (!ai || !ai.idm || !ai.lead || ai.arc || ai.lock || ai.gapa || V.st.v < K.minV || !kierZwykly(V)) continue;
    const L = ai.lead, U = L.U; if (!U || !kierZwykly(U) || U.ai.d !== ai.d || L.s < K.near[0] || L.s > K.near[1] || (ai.cruise || 0) - U.st.v < K.dv) continue;
    const J = junctionAhead(V.st.x, V.st.y, ai.d), [dx, dy] = DIRS[ai.d]; if (J && !J.dead && (J.x - V.st.x) * dx + (J.y - V.st.y) * dy < K.room + L.s) continue;
    if (NEAR.of(W, V.st.x, V.st.y).d > K.seen) continue; if (!best || (V.uid | 0) < (best.uid | 0)) best = V; }
  return best; }
function stlOut(W, A, B, say) {   // both drivers out (by their archetypes) — they meet between the cars; → the pair of people or null
  const K = STLUCZKA, ok = (V) => !!W.stlTak || stlU(W, V.uid, 11) < (K.p[V.ai.drv.arch] ?? 0.6);   // (W.stlTak, W.stlBojka: a scene's own odds)
  if (!ok(A) || !ok(B) || kierOut(W) > KIEROWCA.max) return null;   // (both or neither — an argument needs two)
  const dA = A.ai.drv, dB = B.ai.drv, pa = driverOut(W, A, 'stluczka'), pb = driverOut(W, B, 'stluczka');
  const [ax, ay] = doorOf(A, 0.3), [bx, by] = doorOf(B, 0.3), mx = (ax + bx) / 2, my = (ay + by) / 2, d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d;
  const fight = !!W.stlBojka || stlU(W, A.uid, (B.uid | 0) + 3) < K.fight, aggA = dA.arch === 'seba' || (dB.arch !== 'seba' && (A.uid | 0) < (B.uid | 0));
  const line = h32(RND.STL, W.seed | 0, A.uid | 0, 5);
  Object.assign(pa, { kier: 1, timer: K.argue, stl: { mate: pb, ph: 'go', at: [mx - ux * K.meet, my - uy * K.meet], t: K.argue, fight: fight && aggA, hits: 0, hitC: -1e9, line, first: 1 }, stlDrv: dA });
  Object.assign(pb, { kier: 1, timer: K.argue, stl: { mate: pa, ph: 'go', at: [mx + ux * K.meet, my + uy * K.meet], t: K.argue, fight: fight && !aggA, hits: 0, hitC: -1e9, line, first: 0 }, stlDrv: dB });
  if (say) eventNear(W, 'door', STLTXT.out, mx, my, K.seen);
  return [pa, pb]; }
function stlIn(W, p) {   // back behind the wheel: the rejoin (drivers.js retake), his own driver's numbers kept
  const V = p.car; if (!W.veh.includes(V) || V.ai || V.state === 'wreck') { modeEnd(W, p, 'gone'); return; }
  retake(W, p, V); if (p.stlDrv) { V.ai.drv = p.stlDrv; V.ai.cruise = p.stlDrv.cruise; } V.stlC = W.cycle; }
function stepStluczka(W) {   // sim.js tick, after kierowca.js (F6): the daydreamers, the crashes between town cars, their drivers out
  if (!BRON.on) return; const c = W.cycle, K = STLUCZKA;
  const S = W.stl || (W.stl = { next: c + Math.round(K.every * (0.5 + stlU(W, 1, 0))), pairs: [], n: 0 });
  for (let i = S.pairs.length - 1; i >= 0; i--) { const q = S.pairs[i], A = q.A, B = q.B;   // (a) a pair crashed: both standing → both drivers out
    if (!W.veh.includes(A) || !W.veh.includes(B) || c - q.c > K.pairT || !kierZwykly(A) || !kierZwykly(B)) { S.pairs.splice(i, 1); continue; }
    if (A.st.v > K.stopV || B.st.v > K.stopV) continue; S.pairs.splice(i, 1); stlOut(W, A, B, NEAR.of(W, A.st.x, A.st.y).d <= K.seen); }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    const g = V.ai && V.ai.gapa; if (!g) continue; const U = g.U;   // (b) the daydreamer: a knock or bumper to bumper → a pair
    if (!W.veh.includes(U) || !U.ai) { V.ai.gapa = null; continue; } const t = stlAhead(V, U);
    if (V.ai.hit > 0 || U.ai.hit > 0 || (t.s < 0.04 && t.lat < 0.5)) { V.ai.gapa = null; V.stlC = U.stlC = c; S.pairs.push({ A: V, B: U, c }); S.n++;
      V.hazUntil = U.hazUntil = c + (typeof GAWK === 'object' ? GAWK.hazard : 600); V.dmg = Math.max(V.dmg || 0, 0.1); U.dmg = Math.max(U.dmg || 0, 0.08);
      W.sfx.push({ type: 'knock', x: V.st.x, y: V.st.y }, { type: 'glass', x: V.st.x, y: V.st.y }); eventNear(W, 'hit', STLTXT.bum, V.st.x, V.st.y, K.seen); } }
  if (c % 4 === 0) for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];   // (c) any knock between two town cars, no player's car by them (that one is kierowca.js's)
    if (!(V.ai && V.ai.hit > 0) || V.st.v > K.stopV || !kierZwykly(V) || (V.stlC != null && c - V.stlC < K.cool)) continue;
    if (W.players.some((P) => P.car && !P.foot && P.car !== V && Math.hypot(P.car.st.x - V.st.x, P.car.st.y - V.st.y) < KIEROWCA.reach)) continue;
    const U = W.veh.find((Q) => Q !== V && Q.ai && Q.ai.hit > 0 && Q.st.v <= K.stopV && kierZwykly(Q) && !(Q.stlC != null && c - Q.stlC < K.cool)
      && Math.hypot(Q.st.x - V.st.x, Q.st.y - V.st.y) < K.reach); if (!U) continue;
    V.stlC = U.stlC = c; S.pairs.push({ A: V, B: U, c }); }
  if (c >= S.next && c % K.check === 0) { const V = stlPick(W);   // (d) the next daydreamer (rare: K.every on average)
    if (V) { V.ai.gapa = { U: V.ai.lead.U, c }; S.next = c + Math.round(K.every * (0.5 + stlU(W, 2, c))); }
    else if (c - S.next > K.due) S.next = c + Math.round(K.every * 0.25); } }
PEDMODE.stluczka = (W, p) => {   // sim.js stepSpecial (M2's table): to the meeting spot, the argument, now and then a fight, back to his car
  const s = p.stl, V = p.car, K = STLUCZKA, M = s.mate;
  if (!W.veh.includes(V) || V.state === 'wreck' || V.state === 'fire' || (V.fireT || 0) > 0) { request(W, p, 'flee'); p.timer = 60; return true; }
  if (carOf(W, V, true)) { request(W, p, 'chase'); p.timer = HORN.giveUp; return true; }   // a player took his car while he shouted: the robbed owner's chase
  if ((W.stim || []).some((q) => (q.k === 'shot' || q.k === 'boom') && W.cycle - q.c <= 1 && Math.hypot(q.x - p.x, q.y - p.y) <= K.shot)) { request(W, p, 'flee'); p.timer = 90; return true; }
  if (s.ph === 'back') { const [dx, dy] = doorOf(V, 0.3), d = runTo(p, dx, dy, K.walk); p.walking = d > 0.06; [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
    if (d <= 0.06 || --p.timer <= 0) stlIn(W, p); return true; }
  const mate = M && W.peds.includes(M) && (M.mode === 'stluczka' || M.mode === 'down') ? M : null;
  if (--s.t <= 0 || (!mate && s.ph === 'argue')) { s.ph = 'back'; p.timer = K.back; if (s.first && mate) eventNear(W, 'door', STLTXT.koniec, p.x, p.y, K.seen); return true; }
  if (s.ph === 'go') { const d = runTo(p, s.at[0], s.at[1], K.walk); p.walking = d > 0.04; [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
    if (d <= 0.04 || s.t < K.argue - 70) s.ph = 'argue'; return true; }
  p.walking = false; if (mate) p.h = Math.atan2(mate.x - p.x, mate.y - p.y) / D2R;   // (argue: face to face)
  if (s.first && !s.said && s.t < K.argue - 40) { s.said = 1; const L = STLTXT.klotnia; eventNear(W, 'hit', `kierowca drze się: ${L[(s.line >>> 0) % L.length]}`, p.x, p.y, K.seen); }
  if (s.fight && mate && mate.mode === 'stluczka' && s.hits < K.hits && W.cycle - s.hitC >= K.hitEvery && Math.hypot(mate.x - p.x, mate.y - p.y) < 0.6 && s.t < K.argue - 60) {
    s.hitC = W.cycle; s.hits++; request(W, mate, 'down'); mate.timer = K.down; mate.after = ['stluczka', K.down, W.cycle + K.down + 5];
    W.sfx.push({ type: 'knock', x: mate.x, y: mate.y }); W.flashes.push({ x: mate.x, y: mate.y, r: 0.22, a: 0.45, t: 4 });
    if (s.hits === 1) eventNear(W, 'hit', STLTXT.bojka, p.x, p.y, K.seen); }
  return true; };
Object.assign(MODECLASS, { stluczka: 2 });
