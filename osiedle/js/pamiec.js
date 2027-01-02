// @furki rank=1021 core
// @furki export=POZNAJE,ownerSees
// @furki switch=POZNAJE url=poznaje default=on z=Z334 d=D343 v=v242 — POZNAJE=0: the robbed owner knows only his car, as v241 (he runs to
// @furki switch=POZNAJE — its door and passes you by in another car or on foot)
// furki — Z334 (#8 pkt 5 „Kto go rozpoznaje, skąd o tym wie i jak długo to pamięta?”; D343 option B — Michał's default by the recommendation in
// the reply to #8, open to his veto; D348; OWN): the robbed owner recognises the THIEF, not only his car, while his chase lasts. Who: the
// driver pulled out of his car who set off after it (traffic.js carjackDriver: chase, 400 steps; p.thief — the player who pulled him out;
// none recorded: the first player). How: the thief within r (3 b) and in sight (stim.js stimClear: no building between) — on foot or in
// ANOTHER car (in his own car: the old way, drivers.js ownerFight). What: a shout (the event line) and he runs at you; on foot he knocks
// you down (as the angry driver, K8); in another car standing still he yanks its door — the bar of Z198, 46 steps — and pulls you out
// (drive 0.5 b off and he falls, as Z198) — ONCE: knocked down or pulled out, he is even and goes back after his own car only (no more
// recognising: a second, a third beating in one chase was griefing — mp5_match on linux); he never takes the other car (NPCs take only their own,
// D345); no way to you (he runs straight: a railing between) — after 2 s back to his car. How long: the chase's own timer — it runs on
// while he goes for you; when it ends he gives up as today (flee). Nobody else learns it (the witnesses call only about a killing or a
// run-over, police.js crime): the memory is his, on the host (W.peds), none between rooms.
const POZNAJE = { on: CITYSW('poznaje', typeof FURKI_POZNAJE !== 'undefined' ? FURKI_POZNAJE : true), r: 3, lose: 8, reach: 0.35, still: 0.03, T: 46, slip: 0.5, rest: 69, stuck: 46 };
function ownerThief(W, p) { const id = p.thief ?? (W.players[0] ? W.players[0].id : null);
  return W.players.find((Q) => Q.id === id && !Q.dead && !Q.busted && (Q.foot || Q.car)) || null; }
function ownerOut(W, p, why) { p.seen = false; p.yank = null; p.seeD = null; p.seeT = 0; if (why) p.restC = W.cycle + POZNAJE.rest; return false; }
function ownerYank(W, p, Q) {   // the struggle at the other car's door (Z198's bar) → true: this step is it
  const J = p.yank, U = J.U; if (!Q || Q.foot || Q.car !== U || !W.veh.includes(U)) return ownerOut(W, p, false);
  if (Math.hypot(U.st.x - J.x, U.st.y - J.y) > POZNAJE.slip) {   // you drove off: he lost his grip and fell
    const left = p.timer; ownerOut(W, p, false); request(W, p, 'down'); p.timer = CARJACK.fall; p.after = ['chase', Math.max(60, left), W.cycle + 1e9];
    W.sfx.push({ type: 'knock', x: p.x, y: p.y }); event(W, 'hit', 'okradziony puścił klamkę i wyłożył się jak długi', Q.id); return true; }
  const [dx, dy] = doorOf(U); [p.x, p.y] = pushOutCircle(dx, dy, 0.09, { veh: [] }); p.h = Math.atan2(U.st.x - p.x, U.st.y - p.y) / D2R; p.walking = false;
  J.t++; const v = Math.min(1, J.t / POZNAJE.T); Q.pull = Q.pullC === W.cycle ? Math.max(Q.pull, v) : v; Q.pullC = W.cycle;   // (the bar: police_tackle.js barOf)
  if (J.t < POZNAJE.T) return true;
  const [x, y] = pushOutCircle(...doorOf(U, 0.42), 0.1, W); Q.foot = { x, y, heading: U.st.heading + 90, walking: false, down: HORN.beatDown }; Q.entering = null;
  if (Q === W.players[0]) W.shake = 4; wstrzas(W, 4, Q); W.sfx.push({ type: 'knock', x, y });
  event(W, 'kill', 'okradziony wyciągnął Cię z innego auta: „Myślałeś, że Cię nie poznam?!”', Q.id); ownerOut(W, p, true); p.even = true; return true; }
function ownerSees(W, p) {   // drivers.js stepDriverPed, mode 'chase' → true: this step is the thief's (recognised, run at, knocked down, yanked)
  if (!POZNAJE.on || p.mode !== 'chase' || p.even) return false; const Q = ownerThief(W, p);   // (p.even: he had his revenge — once, then only his car)
  if (p.yank) return ownerYank(W, p, Q);
  if (!Q || (!Q.foot && Q.car === p.car) || W.cycle < (p.restC || 0)) return ownerOut(W, p, false);   // (in his own car: the old way)
  const at = Q.foot || Q.car.st; if (atWater(at) || (Q.foot && (Q.foot.sewer || railUp(Q.foot)))) return ownerOut(W, p, false);
  const d = Math.hypot(at.x - p.x, at.y - p.y);
  if (!p.seen) { if (d > POZNAJE.r || !stimClear(p.x, p.y, at.x, at.y)) return false; p.seen = true;
    event(W, 'hit', Q.foot ? 'okradziony kierowca Cię poznał: „To on! Złodziej!”' : 'okradziony kierowca poznał Cię w innym aucie: „Wyłaź, złodzieju!”', Q.id); }
  if (d > POZNAJE.lose) return ownerOut(W, p, false);   // (lost sight of you: after his car again)
  if (--p.timer <= 0) { ownerOut(W, p, false); request(W, p, 'flee'); p.timer = 60; return true; }   // (the chase's time is his memory's)
  const tgt = Q.foot ? [Q.foot.x, Q.foot.y] : doorOf(Q.car), e = runTo(p, tgt[0], tgt[1], p.spd); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] });
  if (e >= POZNAJE.reach) { if (e < (p.seeD ?? 1e9) - 0.02) { p.seeD = e; p.seeT = 0; } else if (++p.seeT > POZNAJE.stuck) ownerOut(W, p, true);
    return true; }   // (no way to you — a railing, a wall: after stuck steps back to his car for a while; he walks only straight, as every chaser)
  if (Q.foot) { if (Q.foot.down > 0) return true; Q.foot.down = HORN.beatDown; Q.foot.walking = false; W.sfx.push({ type: 'knock', x: Q.foot.x, y: Q.foot.y });
    if (Q === W.players[0]) W.shake = 4; wstrzas(W, 4, Q); event(W, 'kill', 'okradziony kierowca dopadł Cię i powalił na glebę', Q.id); ownerOut(W, p, true); p.even = true; return true; }
  if (Math.abs(Q.car.st.v) < POZNAJE.still) p.yank = { t: 0, x: Q.car.st.x, y: Q.car.st.y, U: Q.car };
  return true; }
