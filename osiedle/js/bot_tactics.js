// @furki rank=1310 core
// furki bots — MANIFEST-AI AI-B7 (§5.6; D98, OWN): where to stand in a fight. A query of the spots round the bot (rings of 1, 2, 3, 4.5 and
// 6 b × 16 ways, plus where it stands) scored by: a clear line to the foe it fights (it must shoot); the pistol's band (2.8–3.4 b,
// a margin inside the 2–3.5 b it should hold: it keeps away from one who closes in); no line from any other armed foe it remembers (cover from a second threat); the foes' influence
// (Σ 1 / (1 + d²) of the ones it remembers — its own memory, not a map shared by the bots: each knows only what it saw); the walk there.
// Asked every 6 steps or when the foe moved 1 b; while a second armed foe is about, the bot walks to the best spot (turned from its
// foe for those steps), else it only backs off or closes in along the line it aims on. The brain's side: no world here.
const BOT_TAC = { rings: [1, 2, 3, 4.5, 6], ways: 16, every: 6, keep: { pistol: [2.8, 3.4] }, walk: 0.25, on: true };
function botSeeLine(M, x0, y0, x1, y1) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.25));   // (no building between: every 0.25 b)
  for (let i = 1; i < n; i++) { const [a, b] = botCell(M, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (botCode(M, a, b) === 49) return false; } return true; }
function botInfl(S, P, x, y, skip) { let v = 0; for (const k of Object.keys(S.mem.foes)) { const f = S.mem.foes[k]; if (f.dead || k === String(skip) || P.c - f.c > 120) continue;
  v += 1 / (1 + (f.x - x) ** 2 + (f.y - y) ** 2); } return v; }
function botTacSpot(P, S, T, gun) {   // the best spot to fight T from, and whether a second armed foe is about
  const me = P.me, M = P.map, B = BOT_TAC, [lo, hi] = B.keep[gun] || B.keep.pistol, second = Object.keys(S.mem.foes).filter((k) => { const f = S.mem.foes[k];
    return Number(k) !== T.id && !f.dead && P.c - f.c < 120 && P.c - S.mem.shotC >= S.ch.reactC && P.c - S.mem.shotC < 400; }).map((k) => S.mem.foes[k]);   // (heard: after its reaction)
  const score = (x, y) => { const d = Math.hypot(T.f.x - x, T.f.y - y); if (d < lo - 1.5 || d > hi + 1.5 || !botSeeLine(M, x, y, T.f.x, T.f.y)) return -Infinity;
    let v = -(d < lo ? (lo - d) * 2 : d > hi ? (d - hi) * 2 : 0) - B.walk * Math.hypot(x - me.x, y - me.y) - 0.5 * botInfl(S, P, x, y, T.id);
    for (const f of second) if (botSeeLine(M, f.x, f.y, x, y)) v -= 3; return v; };
  let best = { x: me.x, y: me.y, v: score(me.x, me.y) };
  for (const r of B.rings) for (let k = 0; k < B.ways; k++) { const a = k * Math.PI * 2 / B.ways, x = me.x + Math.sin(a) * r, y = me.y + Math.cos(a) * r, [i, j] = botCell(M, x, y);
    if (botCode(M, i, j) !== 48 || botLineL(M, me.x, me.y, botLayerAt(M, me), x, y, false, null) !== 0) continue; const v = score(x, y); if (v > best.v) best = { x, y, v }; }
  return { ...best, second: second.length > 0 }; }
function botTactic(P, S, out, T, gun) {   // true when it walks to a spot (the caller then leaves the keys alone)
  if (!BOT_TAC.on || !S.ch.zig) return false;   // (from level 3, as the zigzag)
  const me = P.me, Q = S.tac; if (!Q || P.c - Q.c >= BOT_TAC.every || Math.hypot(T.f.x - Q.fx, T.f.y - Q.fy) > 1) { const b = botTacSpot(P, S, T, gun);
    S.tac = { x: b.x, y: b.y, second: b.second, c: P.c, fx: T.f.x, fy: T.f.y }; }
  const t = S.tac; if (!t.second || Math.hypot(t.x - me.x, t.y - me.y) < 0.3) return false; botNavTo(P, S, t.x, t.y, out, false); return true; }
