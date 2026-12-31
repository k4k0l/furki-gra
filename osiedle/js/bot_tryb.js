// @furki rank=1345 core
// @furki export=botTryb,BOTTRYB
// furki bots — M6 (ztryb, D627, OWN): a bot in a mode (tryb.js) plays by what its HUD tells it, the Percept's `tryb` (tryb.js trybSeen): `cel` —
// where to be (the nearest pączek, the bridge's middle, its parcel's address, the one to pass the bomb to, the block's far corner from the bomb),
// `od` — what to get away from (the bomb's holder, a hunter near), `trasa` — its GPS's way along the streets when it drives, `stoj` — it is where
// it should be: it stands (on foot) or holds the car there. On foot: botNavTo / botFrom of the bots' stack (bot_nav.js, bot_moves.js), at a run;
// in a car: botDriveTo (bot_drive.js) along the way (kept right), braking for the goal, backing out when it has been stuck 40 steps. The brain's side:
// no world here, only the Percept; its state plain JSON (S.tr).
const BOTTRYB = { stuck: 40, back: 18, near: 0.5, flee: 5, hold: 1.2, prog: 120, gain: 1, more: 6, free: 3, give: 5 };   // (flee: b — only `od` this near makes it run)
// v276l (D2211): prog — steps with the way left along its route never 1 b (gain) shorter: wedged too (it scraped along a fence 3000 steps at
// 0.03 b/step and the 40-step watch never fired); each back-off of one wedge `more` steps longer, its wheel held to one side for the whole of
// it (it flipped every 8 steps and came back nose first to the same post), the side swapped each try; free — b from the wedge's spot: a new
// wedge; give — that many tries in one wedge: out of the car, and on foot into a free car near (botJack) or on to the goal walking
function botTryb(P, S, out) {   // bot_brain.js botBrain: the keys for the mode's next step → out
  const me = P.me, o = P.tryb, St = S.tr || (S.tr = { sx: me.x, sy: me.y, sc: P.c, back: -1e9 }); if (!o) return out;
  if (me.foot) { if (o.od && Math.hypot(o.od[0] - me.x, o.od[1] - me.y) < BOTTRYB.flee) { botFrom(P, S, out, o.od[0], o.od[1], true); return out; }
    if (o.auto && St.out && botCarNear(P, S)) { botJack(P, S, out); return out; }   // (v276l: its car left in a wedge — another one near, for a mode in cars)
    if (o.cel && !o.stoj) { if (botNavTo(P, S, o.cel[0], o.cel[1], out, true) && S.nav.no) S.nav.no = false; } return out; }
  St.out = 0; const v = me.car ? me.car.v : 0, goal = o.cel, go = !!goal && !o.stoj;
  const path = goal ? (o.trasa && o.trasa.length > 1 ? botKeepRight(o.trasa.slice(0, -1)).concat([goal]) : [goal]) : null;
  const rem = path ? botWayLeft(path, me) : 0; if (!go || rem < (St.rb ?? 1e9) - BOTTRYB.gain || !(Math.hypot(goal[0] - (St.gx ?? 1e9), goal[1] - (St.gy ?? 1e9)) < 2)) {
    St.rb = rem; St.rc = P.c; if (goal) { St.gx = goal[0]; St.gy = goal[1]; } }   // (the way left along its route, its best: progress — a new goal counts afresh)
  let wedged = false; if (P.c - St.sc >= BOTTRYB.stuck) { if (Math.hypot(me.x - St.sx, me.y - St.sy) < 0.3 && go) wedged = true;
    St.sx = me.x; St.sy = me.y; St.sc = P.c; }
  if (go && P.c - St.rc > BOTTRYB.prog) { wedged = true; St.rb = rem; St.rc = P.c; }
  if (wedged && P.c - St.back >= botTrybBack(St)) { if (!St.n || Math.hypot(me.x - St.ax, me.y - St.ay) > BOTTRYB.free) { St.n = 0; St.ax = me.x; St.ay = me.y; }
    St.n++; St.back = P.c; St.side = St.n === 1 ? (botWrap(botBear(...botAhead(path, me, 2).map((q, k) => q - (k ? me.y : me.x))) - me.h) > 0 ? -1 : 1) : -St.side; }   // (first: so the nose swings to the way)
  if (St.n && Math.hypot(me.x - St.ax, me.y - St.ay) > BOTTRYB.free) St.n = 0;   // (out of that wedge)
  if (St.n >= BOTTRYB.give && P.c - St.back >= botTrybBack(St)) { out.throttle = 0; out.brake = 1; out.back = 0; out.steer = 0;   // (given up: out, the car not taken again a while)
    if (v < 0.04 && P.c - S.doorC > BOTCAR.again) { S.door++; out.door = S.door; S.doorC = P.c; botCarNo(S, me.x, me.y, P.c, BOTCAR.no); St.out = 1; St.n = 0; } return out; }
  if (P.c - St.back < botTrybBack(St)) { out.back = 1; out.throttle = 0; out.brake = 0; out.steer = St.side || 1; return out; }
  if (o.stoj) { out.throttle = 0; out.brake = v > 0.02 ? 1 : 0; out.back = 0; out.steer = 0; return out; }
  if (!goal) { out.brake = 1; return out; }
  botDriveTo(P, S, path, out); if (Math.hypot(goal[0] - me.x, goal[1] - me.y) < BOTTRYB.hold && v > 0.05) { out.throttle = 0; out.brake = 1; }
  return out; }
const botTrybBack = (St) => BOTTRYB.back + BOTTRYB.more * Math.min(3, Math.max(0, (St.n || 1) - 1));   // (v276l: a back-off, longer each try of one wedge)
function botWayLeft(path, me) {   // v276l (D2211): the way left along path from its point nearest the car (b) — the progress the wedge watch reads
  let bi = 0, bd = Infinity, bx = path[0][0], by = path[0][1];
  for (let i = 0; i + 1 < path.length; i++) { const [ax, ay] = path[i], [cx, cy] = path[i + 1], dx = cx - ax, dy = cy - ay, l2 = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((me.x - ax) * dx + (me.y - ay) * dy) / l2)), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(px - me.x, py - me.y);
    if (d < bd) { bd = d; bi = i; bx = px; by = py; } }
  let L = (path.length > 1 ? bd : Math.hypot(bx - me.x, by - me.y)), px = bx, py = by;
  for (let i = bi + 1; i < path.length; i++) { L += Math.hypot(path[i][0] - px, path[i][1] - py); px = path[i][0]; py = path[i][1]; } return L; }
