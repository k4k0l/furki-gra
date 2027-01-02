// @furki rank=1020 core
// @furki export=driverOut,HORN,stepHorn,RAGEAT,stepDriverPed,CARJACK,ownerFight
// furki sandbox — NPC drivers reacting to the player (all OWN, KOLEJKA.md wave 1):
// K8 horn (the car ahead pulls over, or its driver gets out, pulls you out and beats you), K9 siren corridor in a police car,
// K10 the robbed owner who catches up takes his car back. Shared: pull the player out + beat, the owner drives back into the lane.
const HORN = { patience: 40, rage: 0.2, ahead: 2.6, lat: 0.6, yieldT: 140, sirenAhead: 7, sirenLat: 1.6, sirenYield: 50, beatDown: 60, run: 0.075, giveUp: 500, lose: 8 };
function aheadOf(me, V, range, lat) {   // V in front of me, same direction of travel
  const a = me.st.heading * D2R, dx = V.st.x - me.st.x, dy = V.st.y - me.st.y, lf = dx * Math.sin(a) + dy * Math.cos(a), lr = dx * Math.cos(a) - dy * Math.sin(a);
  return lf > 0 && lf < range && Math.abs(lr) < lat && Math.abs(wrap(V.st.heading - me.st.heading)) < 40;
}
function yieldTo(W, V, t) {   // pull towards the kerb and wait (the turn arc starts on the lane line, so not inside a junction)
  if (!V.ai || V.ai.hit || V.ai.rejoin || V.ai.arc) return false;
  const J = junctionAhead(V.st.x, V.st.y, V.ai.d); if (J && Math.hypot(J.x - V.st.x, J.y - V.st.y) < TRAFFIC.box + V.t.L / 2) return false;   // not inside the box; at the stop line it is fine: the 11 c back to the lane end long before the 29 c start lag
  V.ai.yieldT = Math.max(V.ai.yieldT || 0, t); return true;
}
function doorOf(V, out = 0.12) { const a = V.st.heading * D2R; return [V.st.x + Math.cos(a) * (V.t.W / 2 + out), V.st.y - Math.sin(a) * (V.t.W / 2 + out)]; }
function pullDoor(V, out = 0.42) {   // v282 (D2855, zf2_svc_clear): where a raging driver leaves the player he pulled out — his door, or the other side when his
  // door opens onto a carriageway and the other does not (a car parked facing the traffic: he lay in the live lane and stopped it for good)
  const d = doorOf(V, out); if (!MAPCAP.city || typeof onCarriage !== 'function' || !onCarriage(d[0], d[1])) return d;
  const a = V.st.heading * D2R, o = [V.st.x - Math.cos(a) * (V.t.W / 2 + out), V.st.y + Math.sin(a) * (V.t.W / 2 + out)]; return onCarriage(o[0], o[1]) ? d : o; }
function driverOut(W, V, mode) {   // the driver steps out of his car (the car stays where it stopped, empty, blocking the lane)
  const [x, y] = pushOutCircle(...doorOf(V, 0.3), 0.09, W);
  const p = { x, y, h: V.st.heading + 90, spd: HORN.run, col: 'p3', lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, mode, timer: HORN.giveUp, cool: 0, car: V, driver: true };
  lockDrop(W, V); V.ai = null; V.st.v = 0; W.peds.push(p); return p;
}
function beat(W, V, P = W.players[0]) {   // pull the player out of car V if inside, then knock him down (zmpgracz, D970: P — whom; the first, as before)
  if (!P.foot) { const [x, y] = pushOutCircle(...pullDoor(V), 0.1, W); P.foot = { x, y, heading: V.st.heading + 90, walking: false }; P.entering = null; }
  P.foot.down = HORN.beatDown; P.foot.walking = false; if (P === W.players[0]) W.shake = 4; wstrzas(W, 4, P); W.sfx.push({ type: 'knock' });
}
function retake(W, p, V) {   // back behind the wheel: drives back into a lane (no snap), then on the rails
  V.ai = { d: 'N', turn: null, arc: null, wait: 0, hit: 0, cruise: 0.15, rejoin: null }; V.ai.rejoin = rejoinPlan(V); V.ai.d = V.ai.rejoin.d; p.mode = 'gone';
}
function stepHorn(W, c, P = W.players[0]) {
  const me = !P.foot && !P.dead && !P.busted ? P.car : null, press = !!(c.horn && me), edge = press && !P.hornPrev; P.hornPrev = press;
  if (!me || me.state === 'wreck') { P.sirenOn = false; return; }
  if (me.t.fork) { if (edge) forkToggle(W, me); return; }
  if (me.t.tow) { if (edge) towRamp(W, me); return; }   // K29: the platform
  if (me.t.mix) { if (edge) mixToggle(W, me); return; }   // K36: the chute
  if (me.t.fire) { if (edge) { me.cannon = !me.cannon; if (!me.cannon) event(W, 'door', 'działko wodne wyłączone', MPSYM.on ? P.id : undefined); } return; }   // K25: the water
  // cannon (D970: told to the one who switched it); K40: on a forklift the action key works the forks
  if (me.t.ice) { if (edge) { const on = !(me.tuneT > 0); me.tuneT = on ? 1e9 : 0; if (on) W.sfx.push({ type: 'tune' });   // K18: the tune instead of the horn;
      event(W, 'door', on ? 'grasz melodyjkę — ludzie idą za lodziarką (klakson: koniec)' : 'melodyjka wyłączona', MPSYM.on ? P.id : undefined); } return; }   // Z102: it plays
  // until you switch it off — the 'geese' follow you
  if (me.t.police || me.t.amb) {   // K9: in a police car (Z76: and in an ambulance) the horn key switches the siren; traffic ahead pulls over, waits and returns
    if (edge) { P.sirenOn = !P.sirenOn; event(W, 'door', P.sirenOn ? 'syrena włączona — auta przed Tobą zjeżdżają na bok' : 'syrena wyłączona', MPSYM.on ? P.id : undefined); }
    if (P.sirenOn) { if (W.cycle % 24 === 0) W.sfx.push({ type: 'siren' }); for (const V of W.veh) if (V.ai && !V.zpol && aheadOf(me, V, HORN.sirenAhead, HORN.sirenLat))
      yieldTo(W, V, HORN.sirenYield); }   // (zpolicja, D1276: the getaway car never pulls over)
    return;
  }
  P.sirenOn = false; if (!press) return;
  if (W.cycle % 9 === 0) W.sfx.push({ type: 'horn' }); stimEmit(W, 'horn', me.st.x, me.st.y, P.id);   // AI-F2: held, one record
  const V = W.veh.find((U) => U.ai && U.st.v < 0.05 && aheadOf(me, U, HORN.ahead, HORN.lat)); if (!V) return;   // K8: honking at a car standing in front
  if (V.ai.temper == null) V.ai.temper = W.R() < HORN.rage ? 'angry' : 'calm';   // decided once per driver
  V.ai.honk = (V.ai.honk || 0) + 1; if (V.ai.honk < HORN.patience) return; V.ai.honk = 0;
  const to = MPSYM.on ? P.id : undefined;   // (D970: the lines to the one who honked)
  if (V.ai.temper === 'angry') { const d = driverOut(W, V, 'rage'); if (RAGEAT.on && MPSYM.on) d.rageAt = P.id; event(W, 'door', 'kierowca się wkurzył i wysiada — z łapami!', to); }   // D970: at him
  else if (yieldTo(W, V, HORN.yieldT)) event(W, 'door', 'kierowca zjeżdża na bok i cię przepuszcza, klnąc pod nosem', to);
}
function stepDriverPed(W, p) {   // modes 'rage' (K8), 'back' (walking back to his car), 'chase' (K10 / Z15: the robbed owner)
  const V = p.car, me = carOf(W, V, true), mine = !!me;   // (D970: any player in his car — was the first only)
  if (V.state === 'wreck') { p.mode = 'flee'; p.timer = 60; return true; }
  if (p.mode === 'rage' && PERGRACZ.on && W.players.length > 1) { const Q = rageWho(W, p); if (Q && Q !== W.players[0]) return rageAt(W, p, Q); }   // D3034: whom
  if (p.mode === 'rage' && !W.foot && !W.veh[W.drive]) { request(W, p, 'back'); return true; }   // Z233 (v228): nobody to go for — a world with no player
  // (a test's: the start's empty car in the lane, honked at; on „wieś” seed 7 at step 2263 the core threw on W.veh[W.drive]) — back to his car
  if (p.mode === 'rage') {
    const Q = RAGEAT.on && p.rageAt != null ? W.players.find((R) => R.id === p.rageAt && !R.dead && (R.foot || R.car)) : null;   // Z181: the one he honked at
    if (Q && Q !== W.players[0]) return rageAt(W, p, Q);   // (the first player — as always below)
    if (MPSYM.on && RAGEAT.on && p.rageAt != null && (!W.players[0] || p.rageAt !== W.players[0].id)) { request(W, p, 'back'); return true; }   // D970: the one he honked at
    // is gone or dead — back to his car (he went for the first player instead)
    const tgt = W.foot ? [W.foot.x, W.foot.y] : doorOf(W.veh[W.drive]), d = runTo(p, tgt[0], tgt[1], p.spd); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
    if (mine) { p.mode = 'chase'; return true; }   // you took his car while he walked over
    if (d < 0.35 && !W.dead && (W.foot || W.veh[W.drive].st.v < 0.03) && !(MAPCAP.city && railUp(W.foot)) && !atWater(W.foot || W.veh[W.drive])) { beat(W, W.veh[W.drive]);
      // (v118: not up on the rail; Z117 port: nor in the water or a boat — out of his reach)
      evDla(W, 'kill', 'wkurzony kierowca wyciągnął cię z auta i sprał na kwaśne jabłko', W.players[0]); p.mode = 'back'; }
    else if (--p.timer <= 0 || d > HORN.lose) p.mode = 'back';
    return true;
  }
  if (p.mode === 'chase' && ownerSees(W, p)) return true;   // Z334 (D343 B, pamiec.js): the thief himself, in another car or on foot, while the chase lasts
  const door = doorOf(V), d = runTo(p, door[0], door[1], p.spd); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
  if (p.mode === 'back' && mine) p.mode = 'chase';
  if (CARJACK.on && p.mode === 'chase' && ownerFight(W, p, V, d)) return true;   // Z198: at your door he struggles with you first (below)
  const side = p.mode === 'back' && d < 1 && Math.hypot(p.x - V.st.x, p.y - V.st.y) < V.t.W / 2 + 0.45;   // v282 (D2838): at his car's other side
  // (zf2_svc_clear_test red on miasto, seed 5: the TV van's Seba walked back to the kerb side, his door the other — his own car's body between,
  // he stood at it from c 1626 for good, the driverless van in the lane, a car behind it 2959 c) — he gets in from where he stands
  if ((d < 0.35 || side) && V.st.v < 0.03 && !eachP(W).some((Q) => Q.entering && Q.entering.V === V)) {   // (D970: anyone getting in)
    if (mine) { beat(W, V, me); event(W, 'kill', 'właściciel dogonił auto: wyciągnął cię, pobił i odjeżdża z piskiem opon', MPSYM.on ? me.id : undefined); }
    retake(W, p, V); return true;
  }
  if (p.mode === 'chase' && --p.timer <= 0) { p.mode = 'flee'; p.timer = 60; }
  return true;
}
// Z181 (RAGEAT, 5.12): in a game of several, the angry driver goes for the player he honked at (it was always the first player — 30 b away
// on the town's seed 11 he turned back at once); he pulls that one out of his car and knocks him down, as beat() does to the first
const RAGEAT = { on: true };   // (off: at the first player, as before)
if (typeof onPlayerGone === 'function') onPlayerGone((W, id) => { for (const p of [...W.peds, ...(W.bodies || []).map((b) => b.pup && b.pup.p).filter(Boolean)]) {   // D2209
  if (p.rageAt !== id) continue; if (p.mode === 'rage' && MPSYM.on && RAGEAT.on) request(W, p, 'back'); p.rageAt = null; } });   // (v276k, Z231): the one he honked at
// left — back to his car now, as stepDriverPed does the next step for a gone id (D970); then no id kept (null: the first player again, as RAGEAT off)
function rageWho(W, p) {   // D3034 (PERGRACZ, a game of several): the one he honked at (gone or dead: nobody — he goes back, below); none named — the
  if (RAGEAT.on && p.rageAt != null) return W.players.find((R) => R.id === p.rageAt && !R.dead && (R.foot || R.car)) || null;   // nearest placed player, kept
  const Q = nearP(W, p.x, p.y); if (Q && Q !== W.players[0] && RAGEAT.on && MPSYM.on) p.rageAt = Q.id; return Q; }   // (the first: the old way below, as before)
function rageAt(W, p, Q) {
  const V = p.car, tgt = Q.foot ? [Q.foot.x, Q.foot.y] : doorOf(Q.car), d = runTo(p, tgt[0], tgt[1], p.spd); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
  if (!Q.foot && Q.car === V) { request(W, p, 'chase'); return true; }   // he took the driver's car while he walked over
  if (d < 0.35 && (Q.foot || Q.car.st.v < 0.03) && !(MAPCAP.city && railUp(Q.foot)) && !atWater(Q.foot || Q.car)) {
    if (!Q.foot) { const [x, y] = pushOutCircle(...pullDoor(Q.car), 0.1, W); Q.foot = { x, y, heading: Q.car.st.heading + 90, walking: false }; Q.entering = null; }
    Q.foot.down = HORN.beatDown; Q.foot.walking = false; wstrzas(W, 4, Q); W.sfx.push({ type: 'knock', x: Q.foot.x, y: Q.foot.y });   // (D3036: his screen, as beat()'s)
    event(W, 'kill', 'wkurzony kierowca wyciągnął cię z auta i sprał na kwaśne jabłko', Q.id); request(W, p, 'back'); }
  else if (--p.timer <= 0 || d > HORN.lose) request(W, p, 'back');
  return true; }
// Z198 (Michał 5.12: „Odbijanie auta przez wkurzonego okradzionego kierowcę powinno być nieco wolniejsze — teraz kierowca podbiega, znika, a my
// teleportujemy się już leżąc na ziemi… to powinno trwać podobnie jak aresztowanie z paskiem postępu”, OWN): the robbed owner who reaches your
// door struggles with you 46 steps (2 s at 23/s; the WYCIĄGANIE bar over the car, as the officers' — police_tackle.js barOf, the network's
// frame carries it), standing at the door. Drive 0.5 b off meanwhile and he loses his grip: he falls, lies 40 steps, then runs after you again;
// the bar full — he pulls you out (you land beside the car, down a moment, as beat()), gets in and drives off. Any player, not only the first.
// CARJACK.on = false: at the door he takes the car back at once (v188), byte for byte.
const CARJACK = { on: true, T: 46, slip: 0.5, fall: 40, reach: 0.35, still: 0.03 };
function ownerFight(W, p, V, d) {   // → true: this step is the struggle's (or its end)
  if (p.jack && W.cycle - p.jack.c > 1) p.jack = null;   // (knocked off his feet meanwhile, or punched: a struggle starts over)
  const Q = W.players.find((R) => !R.foot && R.car === V && !R.dead && !R.busted), J = p.jack;
  if (!Q || W.players.some((R) => R.entering && R.entering.V === V)) { p.jack = null; return false; }   // out of it already: he gets in as before
  if (!J) { if (d >= CARJACK.reach || Math.abs(V.st.v) >= CARJACK.still) return false; p.jack = { t: 0, x: V.st.x, y: V.st.y, id: Q.id, c: W.cycle };   // he has the handle
    event(W, 'hit', 'właściciel szarpie drzwi — odjedź, zanim Cię wyciągnie!', Q.id); return true; }
  if (Math.hypot(V.st.x - J.x, V.st.y - J.y) > CARJACK.slip) {   // you drove off: he lost his grip and fell
    const left = p.timer; p.jack = null; request(W, p, 'down'); p.timer = CARJACK.fall; p.after = ['chase', Math.max(60, left), W.cycle + 1e9];
    W.sfx.push({ type: 'knock', x: p.x, y: p.y }); event(W, 'hit', 'właściciel puścił klamkę i wyłożył się jak długi', Q.id); return true; }
  const [dx, dy] = doorOf(V); [p.x, p.y] = pushOutCircle(dx, dy, 0.09, { veh: [] }); p.h = Math.atan2(V.st.x - p.x, V.st.y - p.y) / D2R; p.walking = false;
  J.t++; J.c = W.cycle; const v = Math.min(1, J.t / CARJACK.T); Q.pull = Q.pullC === W.cycle ? Math.max(Q.pull, v) : v; Q.pullC = W.cycle;   // the bar (barOf)
  if (J.t < CARJACK.T) return true;
  const [x, y] = pushOutCircle(...doorOf(V, 0.42), 0.1, W); Q.foot = { x, y, heading: V.st.heading + 90, walking: false, down: HORN.beatDown }; Q.entering = null;
  if (Q === W.players[0]) W.shake = 4; wstrzas(W, 4, Q); W.sfx.push({ type: 'knock', x, y }); p.jack = null;
  event(W, 'kill', 'właściciel wyrwał Cię zza kierownicy i odjeżdża swoim autem', Q.id); retake(W, p, V); return true; }
