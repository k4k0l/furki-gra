// @furki rank=1345 core
// @furki export=botTryb,BOTTRYB
// furki bots — M6 (ztryb, D627, OWN): a bot in a mode (tryb.js) plays by what its HUD tells it, the Percept's `tryb` (tryb.js trybSeen): `cel` —
// where to be (the nearest pączek, the bridge's middle, its parcel's address, the one to pass the bomb to, the block's far corner from the bomb),
// `od` — what to get away from (the bomb's holder, a hunter near), `trasa` — its GPS's way along the streets when it drives, `stoj` — it is where
// it should be: it stands (on foot) or holds the car there. On foot: botNavTo / botFrom of the bots' stack (bot_nav.js, bot_moves.js), at a run;
// in a car: botDriveTo (bot_drive.js) along the way (kept right), braking for the goal, backing out when it has been stuck 40 steps. The brain's side:
// no world here, only the Percept; its state plain JSON (S.tr).
const BOTTRYB = { stuck: 40, back: 18, near: 0.5, flee: 5, hold: 1.2 };   // (flee: b — only `od` this near makes it run)
function botTryb(P, S, out) {   // bot_brain.js botBrain: the keys for the mode's next step → out
  const me = P.me, o = P.tryb, St = S.tr || (S.tr = { sx: me.x, sy: me.y, sc: P.c, back: -1e9 }); if (!o) return out;
  if (me.foot) { if (o.od && Math.hypot(o.od[0] - me.x, o.od[1] - me.y) < BOTTRYB.flee) { botFrom(P, S, out, o.od[0], o.od[1], true); return out; }
    if (o.cel && !o.stoj) { if (botNavTo(P, S, o.cel[0], o.cel[1], out, true) && S.nav.no) S.nav.no = false; } return out; }
  const v = me.car ? me.car.v : 0; if (P.c - St.sc >= BOTTRYB.stuck) { if (Math.hypot(me.x - St.sx, me.y - St.sy) < 0.3 && (o.cel || o.trasa) && !o.stoj) St.back = P.c;
    St.sx = me.x; St.sy = me.y; St.sc = P.c; }
  if (P.c - St.back < BOTTRYB.back) { out.back = 1; out.throttle = 0; out.brake = 0; out.steer = (P.c >> 3) & 1 ? 1 : -1; return out; }
  if (o.stoj) { out.throttle = 0; out.brake = v > 0.02 ? 1 : 0; out.back = 0; out.steer = 0; return out; }
  const goal = o.cel; if (!goal) { out.brake = 1; return out; }
  const path = o.trasa && o.trasa.length > 1 ? botKeepRight(o.trasa.slice(0, -1)).concat([goal]) : [goal];
  botDriveTo(P, S, path, out); if (Math.hypot(goal[0] - me.x, goal[1] - me.y) < BOTTRYB.hold && v > 0.05) { out.throttle = 0; out.brake = 1; }
  return out; }
