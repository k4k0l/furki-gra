// @furki rank=1114 core
// @furki export=PIJAK,pijakStart,pijakControl,pijakStep,pijakAuto,pijakGoniControl,pijakPub,pijakApply
// @furki switch=PIJAK url=pijak default=on z=Z514 d=D2615 v=v281 — PIJAK=0: no drunk driver in the town's traffic — no op pijak.start, no car
// @furki switch=PIJAK — weaving over the kerbs, no police car after it (the town as v280)
// furki — Z514 part 2 (Michał 31.12 02:18 „Zgadzam się na twoje mechaniki”, and 02:18 „stojąc w miejscu ma się mieć wrażenie żyjącego miasta —
// niech rzeczy dzieją się same”; v281l, D2615–D2617, OWN): the drunk driver, an event of the uncle's. A town car of the traffic (no bus, no
// unit, no police) in a player's frame — or the nearest moving one within PIJAK.r b — leaves its rails (traffic.js railStep: V.pijak) and is
// driven by a row of the controllers' table (veh_ctl.js VCTL 'pijak', before every other): along its street, the way its rails would go
// (rejoinPlan's lane, re-read every PIJAK.plan steps — a T-junction turns it), but weaving left and right PIJAK.amp b round its lane over the
// kerbs (a slow sine of its own period, by the hash), too fast, never braking for a light or a person; stuck against a wall it backs off
// and goes again. PIJAK.goni of the times a police car (VT.POLICE, lights on) comes from behind out of every frame and follows it (its own
// controller row 'pijakGoni'); the drunk stops when its time is over, when it is a wreck or stuck for good; a police car within PIJAK.lap b
// then — „zatrzymany”. Then the car crawls back to its lane as after a knock (rejoinPlan) and the police car drives off and is gone out of
// sight. One at a time. The uncle announces it (mg_reakcje.js row reak_pijak); the strip says it to the ones near. It happens on its own: the
// automat (mgAutoStep → MGRZADKIE) looks every PIJAK.co s, one draw of its own stream a window (no W.R), the first after PIJAK.start s — the
// tape's op pijak.start by 'auto', so a replay says the same. The scene: ?scena=pijak-kierowca.
const PIJAK = { on: CITYSW('pijak', typeof FURKI_PIJAK !== 'undefined' ? FURKI_PIJAK : true), cps: 23, czas: [35, 55], r: 12, v: 0.165, amp: 1.05,
  okres: [55, 85], plan: 30, ahead: 1.6, stoj: 40, ruch: 0.6, cofa: 26, utk: 5, wprost: 6, trasa: 46, goni: 0.6, gR: [9, 16], gV: 0.2, lap: 2.6, odjazd: 30, daleko: 22,
  co: 140, p: 0.45, start: 75, uid: 3.95e6 };   // (czas, co, start: s; the rest steps or b; v, gV: b a step)
Object.assign(RND, { PIJAK: 262 });   // (rnd.js: each purpose its own stream)
const pijOf = (W) => W.pijak || (W.pijak = { cur: null, n: 0, log: [] });
const pijLive = (W) => (W.pijak && W.pijak.cur && W.pijak.cur.st === 'on' ? W.pijak.cur : null);
const pijFree = (W, V) => !!V.ai && !V.t.bus && !V.t.boat && !V.t.police && !V.svc && !V.cop && !V.gang && V.state === 'ok' && V.sinkT == null && !V.ai.exit
  && !V.ai.arc && !V.lay && !W.players.some((Q) => Q.car === V || (Q.entering && Q.entering.V === V));
function pijakStart(W, pid) {   // the op pijak.start: a car of the traffic by player pid turns drunk → null or why (refused: nothing made)
  if (!PIJAK.on) return 'pijak wyłączony'; if (!MAPCAP.city || typeof CITYNET === 'undefined') return 'brak miasta na tej planszy'; if (pijLive(W)) return 'już jedzie pijany';
  const P = playerById(W, pid); if (!P) return 'nie ma takiego gracza'; const q = posOf(W, P), S = pijOf(W), n = S.n + 1;
  const L = W.veh.filter((V) => pijFree(W, V) && V.st.v > 0.03 && Math.hypot(V.st.x - q.x, V.st.y - q.y) < PIJAK.r && !inWater(V.st.x, V.st.y));
  const zaw = (V) => { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)];   // (a car, a bus right in front of it: it would only bump it)
    return W.veh.some((U) => { if (U === V) return false; const rx = U.st.x - V.st.x, ry = U.st.y - V.st.y, al = rx * f[0] + ry * f[1]; return al > 0 && al < 5 && Math.abs(rx * f[1] - ry * f[0]) < 1; }); };
  const key = (V) => (NEAR.out(W, V.st.x, V.st.y, -0.8) ? 2e10 : 0) + (zaw(V) ? 1e10 : 0) + h32(RND.PIJAK, W.seed | 0, n, V.uid | 0);   // (in his frame first, a free way
  // ahead first; then by the hash)
  L.sort((a, b) => key(a) - key(b) || a.uid - b.uid); const V = L[0]; if (!V) return 'żadnego auta w pobliżu';
  const h = (k) => h32(RND.PIJAK, W.seed | 0, n, k), T = Math.round((PIJAK.czas[0] + (PIJAK.czas[1] - PIJAK.czas[0]) * u01(h(1))) * PIJAK.cps);
  S.n = n; S.cur = { n, st: 'on', uid: V.uid, kto: pid, c0: W.cycle, c1: W.cycle + T, okres: PIJAK.okres[0] + h(2) % (PIJAK.okres[1] - PIJAK.okres[0] + 1),
    faza: h(3) % 360, why: null, cE: null, goni: null, cofa: 0, utk: 0, px: null, py: null };
  if (V.ai.lock) lockDrop(W, V); V.ai.turn = null; V.ai.turnFor = null; V.pijak = S.cur; V.pijak.pl = rejoinPlan(V); V.pijak.plc = W.cycle;
  if (u01(h(4)) < PIJAK.goni) pijGoni(W, V, S.cur);
  S.log.push({ k: 'start', n, c: W.cycle, uid: V.uid, goni: !!S.cur.goni }); if (S.log.length > 16) S.log.shift();
  for (const H of W.players) { if (H.bot) continue; const p = posOf(W, H); if (Math.hypot(p.x - V.st.x, p.y - V.st.y) < 30)
    event(W, 'hit', `Uwaga! Pijany kierowca jedzie zygzakiem${S.cur.goni ? ', za nim radiowóz' : ''} — wjeżdża na chodniki, schodź mu z drogi.`, H.id); }
  W.sfx.push({ type: 'horn', x: V.st.x, y: V.st.y }); return null; }
function pijGoni(W, V, L) {   // a police car from behind, out of every frame, at a junction PIJAK.gR b off — the one most behind the drunk
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], c = [...CITYNET.nodes.values()].filter((N) => { const d = Math.hypot(N.x - V.st.x, N.y - V.st.y);
    return !N.dead && d >= PIJAK.gR[0] && d <= PIJAK.gR[1] && !inWater(N.x, N.y) && NEAR.out(W, N.x, N.y, 1.5)
      && !W.veh.some((U) => Math.abs(U.st.x - N.x) < 1.2 && Math.abs(U.st.y - N.y) < 1.2); });
  const behind = (N) => (N.x - V.st.x) * f[0] + (N.y - V.st.y) * f[1]; c.sort((p, q) => behind(p) - behind(q) || p.x - q.x || p.y - q.y); const N = c[0]; if (!N) return;
  const h = Math.atan2(V.st.x - N.x, V.st.y - N.y) / D2R;
  const C = { id: 'B', t: VT.POLICE, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x: N.x, y: N.y, w: 0 }, dmg: 0, state: 'ok', uid: PIJAK.uid + L.n * 4,
    pijakGoni: L.n, lightsT: 2 };
  W.veh.push(C); L.goni = C.uid; }
const pijCar = (W, uid) => W.veh.find((U) => U.uid === uid) || null;
function pijakControl(W, V) {   // VCTL 'pijak': the drunk's keys — along its lane, weaving, too fast; backs off a wall
  const L = V.pijak, st = V.st; if (!L || L.st !== 'on') return null;
  if (W.cycle - L.plc >= PIJAK.plan) { L.pl = rejoinPlan(V); L.plc = W.cycle; }   // (the street ahead again: a T-junction turns it)
  if (L.cofa > 0) { L.cofa--; return { throttle: 0, brake: 0, back: 1, steer: (L.utk % 2 ? 1 : -1) }; }
  const [dx, dy] = DIRS[L.pl.d], t = W.cycle - L.c0, sw = PIJAK.amp * Math.sin((t / L.okres + L.faza / 360) * 2 * Math.PI);
  const ax = dx ? st.x + dx * PIJAK.ahead : L.pl.line + sw, ay = dx ? L.pl.line + sw : st.y + dy * PIJAK.ahead;   // (the weave: across the lane, over the kerbs)
  const e = wrap(Math.atan2(ax - st.x, ay - st.y) / D2R - st.heading);
  return { throttle: st.v < PIJAK.v ? 1 : 0, brake: 0, back: 0, steer: clamp(e / 28, -1, 1) }; }
function pijakGoniControl(W, V) {   // VCTL 'pijakGoni': the police car after the drunk — at it, slowing as it comes up behind; after it, home
  const L = W.pijak && W.pijak.cur, st = V.st; if (!L || L.n !== V.pijakGoni) return { throttle: 0, brake: 1, steer: 0, back: 0 };
  const D = pijCar(W, L.uid); if (L.st !== 'on' || !D) { const ok = L.why === 'zatrzymany'; return { throttle: ok ? 0 : st.v < 0.08 ? 1 : 0, brake: ok ? 1 : 0, steer: 0, back: 0 }; }
  const d = Math.hypot(D.st.x - st.x, D.st.y - st.y); let tx = D.st.x, ty = D.st.y;
  if (d > PIJAK.wprost) { const r = V.gtr; if (!r || W.cycle - r.c > PIJAK.trasa) V.gtr = { c: W.cycle, p: trybRoute(st.x, st.y, D.st.x, D.st.y) };   // (far: along the streets'
    const pts = V.gtr.p; while (pts.length > 1 && Math.hypot(pts[0][0] - st.x, pts[0][1] - st.y) < 1.4) pts.shift(); [tx, ty] = pts[0]; }   // middle lines — tryb.js trybRoute)
  const e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading);
  if (V.gcofa > 0) { V.gcofa--; return { throttle: 0, brake: 0, back: 1, steer: -(Math.sign(e) || 1) }; }
  V.gstoj = st.v < 0.02 && d > PIJAK.lap ? (V.gstoj | 0) + 1 : 0; if (V.gstoj > PIJAK.stoj) { V.gstoj = 0; V.gcofa = PIJAK.cofa; V.gtr = null; }
  const vmax = d < PIJAK.lap ? D.st.v : PIJAK.gV; return { throttle: st.v < vmax ? 1 : 0, brake: st.v > vmax + 0.03 ? 1 : 0, back: 0, steer: clamp(e / 30, -1, 1) }; }
if (PIJAK.on) VCTL.def('pijak', { rank: 4, is: (W, V) => !!(V.ai && V.pijak && V.pijak.st === 'on'), control: (W, V) => pijakControl(W, V) });   // (D2785: a driver at the wheel)
if (PIJAK.on) VCTL.def('pijakGoni', { rank: 7, is: (W, V) => V.pijakGoni != null, control: (W, V) => pijakGoniControl(W, V) });   // (D2783: 7 — v281e's 'pech' has 6)
function pijEnd(W, L, V, why) {   // the end: the time over, a wreck, stuck for good, gone — „zatrzymany” when the police car is by it
  const G = L.goni != null ? pijCar(W, L.goni) : null, by = G && V && Math.hypot(G.st.x - V.st.x, G.st.y - V.st.y) < PIJAK.lap * 1.6;
  L.st = 'koniec'; L.why = by && why !== 'zniknal' ? 'zatrzymany' : why; L.cE = W.cycle;
  if (V) { delete V.pijak; if (V.ai && V.state !== 'wreck') { V.ai.rejoin = rejoinPlan(V); V.ai.turn = null; V.ai.turnFor = null; } if (L.why === 'zatrzymany') V.st.v *= 0.3; }
  const t = { zatrzymany: 'Policja zatrzymała pijanego kierowcę — dmuchał w balonik, wyszły trzy promile.', wrak: 'Pijany kierowca skończył na drzewie. Przeżył, bo pijanym Bóg sprzyja.',
    utknal: 'Pijany kierowca utknął i zasnął za kółkiem.', czas: 'Pijany kierowca zjechał na pobocze i zasnął.', wysiadl: 'Pijany kierowca wysiadł z auta.' }[L.why];
  if (t && V) for (const H of W.players) { if (H.bot) continue; const p = posOf(W, H); if (Math.hypot(p.x - V.st.x, p.y - V.st.y) < 30) event(W, 'door', t, H.id); }
  W.pijak.log.push({ k: 'koniec', n: L.n, c: W.cycle, jak: L.why }); if (W.pijak.log.length > 16) W.pijak.log.shift(); }
function pijakStep(W) {   // sim.js tick (RZADKIESTEP, after the police): the drunk's end, stuck and backing off; the police car's lights and its leaving
  const L = W.pijak && W.pijak.cur; if (!PIJAK.on || !L || L.done) return; const V = pijCar(W, L.uid);
  if (L.st === 'on') { if (!V || !V.pijak) pijEnd(W, L, null, 'zniknal'); else if (V.state === 'wreck') pijEnd(W, L, V, 'wrak'); else if (W.cycle >= L.c1) pijEnd(W, L, V, 'czas');
    else if (!V.ai) pijEnd(W, L, V, 'wysiadl');   // D2785: out of it (a crash's argument, stluczka.js; taken by a player) — the empty car is nobody's to weave
    else if ((W.cycle - L.c0) % PIJAK.stoj === 0 && !(L.cofa > 0)) {   // (stuck: hardly a step on in PIJAK.stoj steps — against a wall, a car, a queue)
      const moved = L.px == null ? 1 : Math.hypot(V.st.x - L.px, V.st.y - L.py); L.px = V.st.x; L.py = V.st.y;
      if (moved < PIJAK.ruch) { L.cofa = PIJAK.cofa; if (++L.utk > PIJAK.utk) pijEnd(W, L, V, 'utknal'); } } }
  const G = L.goni != null ? pijCar(W, L.goni) : null; if (L.goni != null && !G) L.goni = null;   // (taken out by something else: no police car any more)
  if (G) { if (L.st === 'on' || W.cycle - L.cE < PIJAK.odjazd) G.lightsT = 2;
    if (L.st === 'on' && W.cycle % 46 === 0) W.sfx.push({ type: 'siren', x: G.st.x, y: G.st.y });
    if (L.st !== 'on') { const far = W.players.filter((H) => !H.bot).every((H) => { const p = posOf(W, H); return Math.hypot(p.x - G.st.x, p.y - G.st.y) > PIJAK.daleko; });
      if ((far || W.cycle - L.cE > PIJAK.odjazd * 8) && NEAR.out(W, G.st.x, G.st.y, 1) && !W.players.some((H) => H.car === G)) { vehRemove(W, G, 'home'); L.goni = null; } } }
  if (L.st !== 'on' && L.goni == null) L.done = true; }
if (PIJAK.on) KEEP.def('pijak', (W, V) => !!(V.pijak && V.pijak.st === 'on') || V.pijakGoni != null, ['recycle', 'left', 'dorm']);   // (the drunk while he drives, the police car till it goes home)
RZADKIESTEP.push((W) => { if (PIJAK.on && W.pijak) pijakStep(W); });
function pijakAuto(W, A, play) {   // mg_auto.js mgAutoStep → MGRZADKIE: on its own, a window every PIJAK.co s, one draw; the uncle's word when one starts
  if (!PIJAK.on || !MAPCAP.city) return; const s = PIJAK.cps, M = A.pij || (A.pij = { k: -1 });
  if (W.cycle < PIJAK.start * s || pijLive(W) || (W.tryb && W.tryb.st === 'on')) return; const k = Math.floor(W.cycle / (PIJAK.co * s)); if (k === M.k) return; M.k = k;
  if (u01(h32(RND.PIJAK, W.seed | 0, k, 9)) >= PIJAK.p) return; const people = W.players.filter((Q) => !Q.bot && !(Q.dead > 0)); if (!people.length) return;
  play('pijak.start', { dla: people[h32(RND.PIJAK, W.seed | 0, k, 10) % people.length].id }); }
MGRZADKIE.push(pijakAuto);
const pijakPub = (W) => { const L = W.pijak && W.pijak.cur; return L && !L.done ? [L.n, L.st === 'on' ? 0 : 1, L.uid, L.goni || 0, L.why || ''] : null; };
function pijakApply(W, d) { if (!Array.isArray(d) || !d[0]) { if (W.pijak && W.pijak.guest) W.pijak = null; return; }
  W.pijak = { guest: true, n: d[0], log: [], cur: { n: d[0], st: d[1] ? 'koniec' : 'on', uid: d[2], goni: d[3] || null, why: d[4] || null } }; }
NETF.add({ key: 'pz', of: (W) => pijakPub(W), sig: (out) => (out ? JSON.stringify(out) : ''), send: (out) => out || [0], apply: pijakApply });
Object.assign(OPS, {
  'pijak.start': { args: { dla: ['player', false] }, role: MG.who, cost: 0, cool: 23, show: (W, a) => 'pijany kierowca',
    check: (W, a) => (!PIJAK.on ? 'pijak wyłączony' : pijLive(W) ? 'już jedzie pijany' : null), run: (W, a) => pijakStart(W, a.dla) } });
REAKROWS.pijak = { pri: 6, look: (W, M) => {   // mg_reakcje.js reakLook (a fresh one even at his first look — a scene starts with it): a drunk driver started — his word to the player it started by
  const L = W.pijak && W.pijak.cur, n = L && L.st === 'on' ? L.n : 0; if (n && n !== M.pijak && W.cycle - L.c0 <= REAK.swiezy * REAK.cps) M.pend.push({ k: 'pijak', dla: L.kto, c: W.cycle }); M.pijak = n || M.pijak || 0; } }; if (!MG.kinds.includes('reak_pijak')) MG.kinds.push('reak_pijak');   // (mg.js mg.say: appended — a recorded tape plays as before)
for (const P of Object.values(PERSONY)) Object.assign(P.linie, {
  reak_pijak: ['Pijany za kółkiem, {nick}! Jedzie zygzakiem jak wujek z wesela w Kozienicach — chodnik, jezdnia, chodnik.',
    'O, gość po imieninach wyjechał, {nick}. Krawężnik, kosz, latarnia — zbiera wszystko jak kombajn.',
    '{nick}, pijany kierowca! Nie stój na chodniku, on tam też jeździ.',
    'Trzy promile i passat, {nick}. Wujek zna ten stan, tylko szedł pieszo.'] });
