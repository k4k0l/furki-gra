// @furki rank=550 core
// @furki export=FOOTY,PITCHX
// furki sandbox — K17 (OWN): a football pitch with NPC players. Two teams of three chase the ball and shoot at the other goal; when the
// ball gets out through the hole in the fence one player goes after it and the rest wait; a goal shows "GOL!" and the ball goes back
// to the centre. The ball is a loose prop (K19): your bumper, a shot or a kick moves it just the same.
const FOOTY = { run: 0.07, kick: 0.12, dribble: 0.055, shootR: 3, reach: 0.22, cool: 14, goalT: 70, back: 120, near: 30 };   // (near: Z516, a pitch place's
// footballers back within it — squares.js SQ.footy.near's 30)
// Z53 (OWN): the two chasers were mirror images (same speed, same timing), so neither ever won the ball. Each player now has his own
// pace and reaction (a fixed table, no random draws), dribbles with short touches until in shooting range, and a challenger next to
// the ball pokes it sideways away from the dribbler (a tackle).
const FOOTY_TRAIT = [[1.06, 2], [0.95, 5], [1.0, 3], [0.92, 6], [1.03, 4], [0.98, 2]];   // [pace, reaction in cycles] by player
// Z516 (v281i, D2566, OWN): more pitches than the one — a board's pitch places (latka_miejsca.js LMPITCH: the estate's pitch where zatoka's stadium
// stood), each its own game: its state in W.footyX[id] (its ball there too), its footballers tagged p.pitchId (and ownBud: never the town's walkers'
// count). The one pitch of before (PITCH: the classic estate's, the town's courtyard) keeps W.footy and W.ball as they were — the same game, step
// by step, where there is no other pitch.
const PITCHX = typeof LMPITCH !== 'undefined' ? LMPITCH : [];
const pitchOf = (p) => (p && p.pitchId != null ? PITCHX.find((q) => q.id === p.pitchId) || PITCH : PITCH);
const footyOf = (W, P) => (P === PITCH ? W.footy : W.footyX && W.footyX[P.id]);
const ballOf = (W, P) => (P === PITCH ? W.ball : (footyOf(W, P) || {}).ball);
const sameGame = (p, q) => q.mode === 'footy' && (q.pitchId ?? null) === (p.pitchId ?? null);   // (two of the same pitch)
function placePitch(W, again, P = PITCH) {   // (Z117 slice 11: again — the town's footballers back on their pitch, the game and the ball as they are)
  const own = P !== PITCH; if (own && !P.lot && typeof lotAtXY === 'function') P.lot = lotAtXY(P.cx, P.cy);
  if (!again) { const F = { score: [0, 0], goalT: 0, fetcher: null, lostT: 0 }; if (own) { (W.footyX = W.footyX || {})[P.id] = F; F.ball = addProp(W, 'ball', P.cx, P.cy); }
    else { W.footy = F; W.ball = addProp(W, 'ball', P.cx, P.cy); } }
  for (let k = 0; k < 6; k++) { const team = k % 2, slot = Math.floor(k / 2), hx = P.cx + (team ? 1 : -1) * (0.8 + (slot === 1 ? 1.2 : 0.4)), hy = P.cy + (slot - 1) * 1.2;
    W.peds.push({ x: hx, y: hy, h: team ? 270 : 90, spd: FOOTY.run * FOOTY_TRAIT[k][0], react: FOOTY_TRAIT[k][1], col: team ? 'p1' : 'p4', mode: 'footy', team, home: [hx, hy],
      lot: P.lot || lotAt(2, 2), dir: 1, ci: 0, tx: hx, ty: hy, timer: 0, cool: 0, ...(own ? { pitchId: P.id, ownBud: true } : {}) }); }   // (P.lot: the town's courtyard,
  // squares.js; Z516: a pitch place's lot)
}
function fetchPath(b, P = PITCH) {   // inside the hole → outside the hole → round the fence on the pavement ring → (the ball)
  const hx = (P.hole[0] + P.hole[1]) / 2, ring = 0.35, W0 = P.x0 - ring, E0 = P.x1 + ring, S0 = P.y0 - ring, N0 = P.y1 + ring, path = [[hx, P.y0 + 0.3], [hx, S0]];
  if (b.y > P.y1) { const x = b.x < P.cx ? W0 : E0; path.push([x, S0], [x, N0]); } else if (b.x < P.x0) path.push([W0, S0]); else if (b.x > P.x1) path.push([E0, S0]);
  return path;
}
const onPitch = (x, y, P = PITCH) => x > P.x0 && x < P.x1 && y > P.y0 && y < P.y1;
function stepFooty(W, p) {   // one footballer
  const P = pitchOf(p), b = ballOf(W, P), F = footyOf(W, P); if (p.cool > 0) p.cool--; if (!F) return true;   // (Z516: his own pitch's game)
  const go = (x, y, s = p.spd) => { runTo(p, x, y, s); [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, { veh: [] }); };
  if (!b || b.gone || F.goalT > 0) { go(p.home[0], p.home[1], p.spd * 0.6); return true; }
  if (!onPitch(b.x, b.y, P) || F.carry) {   // out of the pitch: one goes for it — through the hole, round the fence, picks it up, brings it back; the rest wait
    if (!F.fetcher || F.fetcher.mode !== 'footy') { F.fetcher = W.peds.filter((q) => sameGame(p, q)).reduce((a, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? q : a)); F.path = fetchPath(b, P); F.k = 0; F.carry = false; }
    if (p !== F.fetcher) { p.h = Math.atan2(b.x - p.x, b.y - p.y) / D2R; return true; }
    const wp = F.carry ? F.path[F.path.length - 1 - F.k] : (F.k < F.path.length ? F.path[F.k] : [b.x, b.y]);
    if (!wp) { F.carry = false; F.fetcher = null; return true; }   // back inside: put it down, play on
    if (F.det && (F.det.t++ > 60 || Math.hypot(F.det.x - p.x, F.det.y - p.y) < 0.12)) F.det = null;   // a step round whatever stood in his way, then on
    const [ox, oy] = F.lp || [p.x + 1, p.y]; F.lp = [p.x, p.y];   // where he started the last cycle: pushed back since, he is stuck
    F.stuck = Math.hypot(p.x - ox, p.y - oy) < 0.004 && Math.hypot(wp[0] - p.x, wp[1] - p.y) > 0.12 ? (F.stuck || 0) + 1 : 0;
    if (F.det) go(F.det.x, F.det.y); else go(wp[0], wp[1]); if (F.carry) { b.x = p.x; b.y = p.y; b.vx = 0; b.vy = 0; }   // in his hands (where he is, so never inside a fence)
    if (F.stuck > 30) { const d = Math.hypot(wp[0] - p.x, wp[1] - p.y), s = (F.side = -(F.side || -1)); F.det = { x: p.x - (wp[1] - p.y) / d * 0.9 * s, y: p.y + (wp[0] - p.x) / d * 0.9 * s, t: 0 }; F.stuck = 0; }   /* walked into a parked car (the ice-cream van at the kerb): step sideways, the other side next time */
    if (Math.hypot(wp[0] - p.x, wp[1] - p.y) < 0.12) { if (!F.carry && F.k >= F.path.length) { F.carry = true; F.k = 0; } else F.k++; }
    return true;
  }
  F.fetcher = null;
  const mates = W.peds.filter((q) => sameGame(p, q) && q.team === p.team), chaser = mates.reduce((a, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? q : a));
  const gx = p.team ? P.x0 : P.x1, gy = P.cy, dx = gx - b.x, dy = gy - b.y, dl = Math.hypot(dx, dy) || 1;
  if (p === chaser) {   // get behind the ball (seen with his own reaction delay), then dribble towards the goal, shoot when close
    if (!p.seen || W.cycle % (p.react || 3) === 0) p.seen = [b.x, b.y]; const ax = p.seen[0] - dx / dl * 0.15, ay = p.seen[1] - dy / dl * 0.15;
    const rival = W.peds.find((q) => sameGame(p, q) && q.team !== p.team && Math.hypot(q.x - b.x, q.y - b.y) < FOOTY.reach);
    if (Math.hypot(b.x - p.x, b.y - p.y) < FOOTY.reach && !p.cool) { const n = (W.pR() - 0.5) * 0.6;
      if (rival && (rival.cool || 0) > 0) { const sx = (b.x - rival.x), sy = (b.y - rival.y), sl = Math.hypot(sx, sy) || 1;   // a tackle: poke it away from him
        hitProp(W, b, (sx / sl * 0.6 + dx / dl * 0.4) * FOOTY.dribble * 1.4, (sy / sl * 0.6 + dy / dl * 0.4) * FOOTY.dribble * 1.4); }
      else { const k = dl < FOOTY.shootR ? FOOTY.kick : FOOTY.dribble, kx = dx / dl + n * dy / dl, ky = dy / dl - n * dx / dl; hitProp(W, b, kx * k, ky * k); }
      p.cool = FOOTY.cool + (p.react || 3); }
    else go(ax, ay); }
  else go(p.home[0] + (b.x - P.cx) * 0.45, p.home[1] + (b.y - P.cy) * 0.25, p.spd * 0.8);
  return true;
}
function stepPitch(W) {   // sim.js: the one pitch's game (as before), then each pitch place's (Z516)
  if (W.footy) pitchGame(W, PITCH); for (const P of PITCHX) pitchPlace(W, P); }
function pitchPlace(W, P) {   // Z516: a pitch place — its game starts once (the ball, six footballers); gone with everybody far away, they come back when
  // somebody is near and the pitch is out of his sight (as squares.js stepSquares brings back the courtyard's)
  const F = footyOf(W, P); if (!F) { placePitch(W, false, P); return; }
  if (taktC(W, 'pitch') % 10 === 0 && !W.peds.some((q) => q.pitchId === P.id && q.mode !== 'dead' && q.mode !== 'gone') && NEAR.of(W, P.cx, P.cy).d < FOOTY.near
    && NEAR.out(W, P.cx, P.cy, 4)) { F.fetcher = null; F.carry = false; placePitch(W, true, P); }
  pitchGame(W, P); }
function pitchGame(W, P) {
  const F = footyOf(W, P), b = ballOf(W, P); if (!F) return;
  if (F.goalT > 0 && --F.goalT === 0 && b && !b.gone) { b.x = P.cx; b.y = P.cy; b.vx = 0; b.vy = 0; }
  if (!b || b.gone) { if (++F.lostT > FOOTY.back) { const nb = addProp(W, 'ball', P.cx, P.cy); if (P === PITCH) W.ball = nb; else F.ball = nb; F.lostT = 0; } return; }
  if (F.goalT === 0 && b.y > P.goalY[0] && b.y < P.goalY[1] && (b.x < P.x0 || b.x > P.x1)) {   // over the goal line, into the net
    const team = b.x > P.cx ? 0 : 1; F.score[team]++; F.goalT = FOOTY.goalT; b.vx = 0; b.vy = 0;
    W.popups.push({ x: P.cx, y: P.cy, txt: 'GOL!', t: 60, big: true }); W.sfx.push({ type: 'pickup' }); event(W, 'kill', `GOL! ${F.score[0]} : ${F.score[1]}`); }
}
