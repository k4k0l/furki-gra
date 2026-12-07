// furki multiplayer — MANIFEST-AI AI-B0 (D90, OWN): a bot on the pitch. It is a seat of the Room like any player: each step it reads only
// the frame the room would send that seat (cars, ball, score) and gives a numbered snapshot of the same keys you have (steer −1/0/1,
// throttle, back, brake 0/1) through room.input — it never moves anything itself, and its memory is plain JSON. Attack: it gets behind
// the ball on the line from the goal it shoots at, then drives through the ball into the goal; keeper: it holds the line between the ball
// and its own goal, 0.8 b out. Which goal: the one across the pitch from where its car was set down.
export const PITCHBOT = { behind: 0.4, through: 0.3, align: 20, dead: 8, fast: 0.08, turn: 100, tight: 1.2, turnN: 12, keeper: 0.8, aim: 0.5, stuck: 24, still: 0.04, back: 18 };
const wrap = (a) => ((a + 540) % 360) - 180, bear = (dx, dy) => Math.atan2(dx, dy) * 180 / Math.PI;
export function pitchBot(room, pitch, mode = 'attack') {
  const id = room.join(), S = { seq: 0, prev: null, right: null, log: [], hist: [], backT: 0, side: 1, turnT: 0 };
  function keys(me, tx, ty) {   // drive towards (tx, ty): the same keys as yours, forward (it backs only when stuck), slower in a tight turn
    const e = wrap(bear(tx - me.x, ty - me.y) - me.heading), v = S.prev ? Math.hypot(me.x - S.prev[0], me.y - S.prev[1]) : 0, P = PITCHBOT;
    if (!S.turnT && Math.abs(e) > P.turn && Math.hypot(tx - me.x, ty - me.y) < P.tight) S.turnT = P.turnN;   // inside its turning circle: a three-point turn
    if (S.turnT) { S.turnT--; return { throttle: 0, brake: 0, back: 1, steer: e > 0 ? -1 : 1 }; }
    return { throttle: 1, brake: v > P.fast && Math.abs(e) > 50 ? 1 : 0, back: 0, steer: e > P.dead ? 1 : e < -P.dead ? -1 : 0 };
  }
  function think() {   // before room.step(): this step's keys from the last frame of its own seat
    const f = room.frame(id), w = f && f.world, me = w && w.cars.find((c) => c.id === id); if (!me) return null;
    if (S.right === null) S.right = me.x < pitch.cx;   // (set down on the left: it shoots at the right goal)
    const P = PITCHBOT, b = w.ball, gx = S.right ? pitch.x1 + 0.3 : pitch.x0 - 0.3, others = w.cars.filter((c) => c.id !== id);
    const clear = (y) => Math.min(9, ...others.map((c) => { const lx = gx - b.x, ly = y - b.y, L = Math.hypot(lx, ly) || 1, t = ((c.x - b.x) * lx + (c.y - b.y) * ly) / L;
      return t < 0 || t > L ? 9 : Math.abs((c.x - b.x) * ly - (c.y - b.y) * lx) / L; }));   // (how far the line from the ball to that point passes from the cars)
    const gy = [0, -P.aim, P.aim].map((o) => pitch.cy + o).reduce((a, y) => (clear(y) > clear(a) + 0.05 ? y : a));   // (the point of the goal it aims at)
    const d = Math.hypot(gx - b.x, gy - b.y) || 1, ux = (gx - b.x) / d, uy = (gy - b.y) / d;
    let tx, ty;
    if (mode === 'keeper') { const ox = S.right ? pitch.x0 : pitch.x1, od = Math.hypot(b.x - ox, b.y - gy) || 1; tx = ox + (b.x - ox) / od * P.keeper; ty = gy + (b.y - gy) / od * P.keeper; }
    else { const px = -uy, py = ux, rx = me.x - b.x, ry = me.y - b.y, ahead = rx * ux + ry * uy, lat = rx * px + ry * py, k = lat >= 0 ? 1 : -1;
      const lined = ahead < -0.15 && Math.abs(lat) < 0.25 && Math.abs(wrap(bear(ux, uy) - me.heading)) < P.align;
      if (lined) { tx = b.x + ux * P.through; ty = b.y + uy * P.through; }   // behind it, on the line, facing the goal: through the ball
      else if (ahead > -0.15) { tx = b.x + px * k * 0.75 - ux * 0.35; ty = b.y + py * k * 0.75 - uy * 0.35; }   // not behind it yet: round it, on its side
      else { tx = b.x - ux * P.behind; ty = b.y - uy * P.behind; } }   // behind it: onto the line
    S.hist.push([me.x, me.y]); if (S.hist.length > P.stuck) S.hist.shift(); const h0 = S.hist[0];   // stuck: pressing on, not moving — back off and come round
    if (!S.backT && S.hist.length === P.stuck && Math.hypot(me.x - h0[0], me.y - h0[1]) < P.still) { S.backT = P.back; S.side = -S.side; S.hist = []; }
    const c = S.backT ? (S.backT--, { throttle: 0, brake: 0, back: 1, steer: S.side }) : keys(me, tx, ty); S.prev = [me.x, me.y]; S.seq++;
    S.log.push([f.tick, S.seq, c]); if (S.log.length > 20000) S.log.shift();
    room.input(id, S.seq, c); return c; }
  return { id, think, state: S };
}
