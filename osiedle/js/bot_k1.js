// @furki rank=1330 core
// @furki export=BOTK1
// furki bots — MANIFEST-AI AI-B3 (§5.11 "Kurier K1"; D100, OWN): the courier's rival on the bots' stack. It knows what the courier's bar
// and arrows tell a human (P.game: who has the bag — it, another player, the courier or nobody —, where the bag is, the finish, the rule)
// and plays with the game's own keys: it walks 0.063, sprints on its stamina, hops a bonnet in its way at a sprint, punches with its fists.
// SeekGoal on the bag: lying — to it at a run. Chase the holder: the courier or a player on foot has it — to arm's length, face him, punch; a player
// in a car has it — it waits 2–3 b off (never in the road after him); it holds the bag: 'deliver' — to the finish at a run; 'hold' — away
// from the nearest one it sees within 5 b; one within 2.5 b it faces and strikes first (a blow staggers him 8 steps, the next comes after 6);
// nobody near, it stands. Between rounds it roams. The brain's side: no world.
const BOTK1 = { reach: 0.32, face: 20, near: 0.42, hop: 0.75, flee: 5, wait: 2.5, guard: 2.5 };
function botHopCar(P, out) {   // a car across its way while it sprints: the jump key (the game hops a bonnet only at a sprint's speed)
  const me = P.me; if (!out.sprint || !me.sprinting || me.hop) return; const a = me.h * BOT_D2R, f = [Math.sin(a), Math.cos(a)];
  for (const q of P.cars) { const rx = q.x - me.x, ry = q.y - me.y, ah = rx * f[0] + ry * f[1];
    if (ah > 0 && ah < BOTK1.hop + q.W / 2 && Math.abs(rx * f[1] - ry * f[0]) < q.L / 2) { out.jump = 1; return; } } }
function botBag(P, S, out) {   // true when K1 decided its keys (no round on: false)
  const g = P.game, me = P.me, R = P.map.rules; if (!g) return false;
  if (g.hold === 'me') {
    if (g.mode === 'deliver') botNavTo(P, S, g.drop[0], g.drop[1], out, true);
    else { let f = null, fd = BOTK1.flee; for (const e of P.foes) { const d = Math.hypot(e.x - me.x, e.y - me.y); if (!e.dead && !e.down && e.foot && d < fd) { f = e; fd = d; } }
      if (f && fd < BOTK1.guard) { const want = botBear(f.x - me.x, f.y - me.y), e = botWrap(want - me.h);   // he is on it (it cannot sprint with the bag):
        out.steer = botSteerTo(R, me.h, me.turnT, want, 3); out.fire = fd < BOTK1.near && Math.abs(e) < BOTK1.face ? 1 : 0; }   // face him, the first blow
      else if (f) botFrom(P, S, out, f.x, f.y, true); }
  } else if (g.bag) { const [bx, by] = g.bag, d = Math.hypot(bx - me.x, by - me.y);
    if (g.inCar) { if (d > BOTK1.wait + 0.5) botNavTo(P, S, bx, by, out, false); }   // (you in a car with it: it waits nearby)
    else if (g.hold !== 'none' && d < BOTK1.near) { const want = botBear(bx - me.x, by - me.y), e = botWrap(want - me.h);   // at arm's length: face him, punch
      out.steer = botSteerTo(R, me.h, me.turnT, want, 3); out.throttle = d > BOTK1.reach && Math.abs(e) < 40 ? 1 : 0; out.fire = Math.abs(e) < BOTK1.face ? 1 : 0; }
    else botNavTo(P, S, bx, by, out, true); }
  botHopCar(P, out); return true; }
