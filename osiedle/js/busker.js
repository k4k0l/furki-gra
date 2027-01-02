// @furki rank=650 core
// @furki export=BUSK,spillCase,buskSfx,inLotAt
// furki sandbox — K16 (OWN): the street busker. He plays on the pavement with his open guitar case; passers-by stop and listen as a loose
// group (the crowd "sand" of K12), some walk up and drop a coin in the case. Knock the case over (car, kick) and the coins spill: people
// around run to pick them up, and so can you on foot (a coin counter for the game mode, F10). When the ice-cream van (K18) takes his
// audience he packs up, walks on along the pavements and sets up again somewhere away from it. His tune gets quieter with distance and
// pans left/right, so you can find him by ear.
Object.assign(RND, { BUSK: 2990 });   // (rnd.js: a listener's coin, D3116)
const BUSK = { note: 45, every: 30, reach: 5, join: 0.3, maxAud: 8, listen: [300, 900], tip: 0.45, coins0: 6, spill: 0.02, grabR: 7, grabP: 0.7, run: 0.075,
  pack: 150, iceR: 12, walkMin: 300, moveMin: 8, respawn: 4000, hear: 25 };
Object.assign(PROP, { case: { r: 0.11, m: 0.3, fr: 0.8, e: 0.2, col: '#4a3426' }, coin: { r: 0.035, m: 0.005, fr: 0.9, e: 0.3, col: '#e6c14a' } });
const inLotAt = (x, y) => LOTS.find((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1);
function setUp(W, B) {   // play here: the case on the pavement beside him, along the kerb
  const p = B.p, l = inLotAt(p.x, p.y), m = [p.x - l.x0, l.x1 - p.x, p.y - l.y0, l.y1 - p.y], k = m.indexOf(Math.min(...m)), out = [[-1, 0], [1, 0], [0, -1], [0, 1]][k];   // out: towards the kerb
  B.stand = [p.x, p.y]; B.out = out; B.lot = l; request(W, p, 'busk'); p.h = Math.atan2(out[0], out[1]) / D2R;
  const [cx, cy] = pushOutFixed(p.x + out[1] * 0.35, p.y + out[0] * 0.35, PROP.case.r), c = addProp(W, 'case', cx, cy, p.h + 90); c.coins = B.coins; B.coins = 0; B.case = c; B.state = 'play'; B.idle = 0;   // (the case never goes into a wall beside him)
}
function placeBusker(W) {   // our own spot: the pavement south of the pitch, a few blocks' walk from the ice-cream van's stop there
  const l = lotAt(2, 2), p = newPed(W, l.x0 + 2.4, l.y0 + 0.3, 'walk'); p.busk = true; p.col = 'p3';
  W.busker = { p, coins: BUSK.coins0, state: 'walk', walkT: 0, from: [-99, -99] }; setUp(W, W.busker);
}
const audience = (W, B) => W.peds.filter((q) => q.mode === 'listen' || q.mode === 'tip');
function buskSfx(W, type, x, y) { const me = posOf(W), d = Math.hypot(x - me.x, y - me.y); if (d > BUSK.hear) return;   // quieter with distance, panned to the side he is on
  W.sfx.push({ type, vol: (1 - d / BUSK.hear) ** 2, pan: clamp((x - me.x) / 10, -1, 1) }); }
function spillCase(W, c, ix, iy) {   // the case knocked over: its coins on the pavement, people run for them
  const n = Math.min(c.coins || 0, 14); if (!n) return; c.coins = 0;
  for (let k = 0; k < n; k++) { const a = W.pR() * Math.PI * 2, q = addProp(W, 'coin', c.x + Math.sin(a) * 0.05, c.y + Math.cos(a) * 0.05); q.vx = ix * 0.6 + Math.sin(a) * 0.03 * W.pR();
    q.vy = iy * 0.6 + Math.cos(a) * 0.03 * W.pR(); }
  W.sfx.push({ type: 'coin', vol: 1, pan: 0 }); event(W, 'hit', `futerał grajka wywrócony — ${n} monet na chodniku, ludzie ruszają je zbierać`);
  for (const p of W.peds) if (!p.busk && (p.mode === 'walk' || p.mode === 'listen' || p.mode === 'idle' || p.mode === 'tip') && Math.hypot(p.x - c.x,
    p.y - c.y) < BUSK.grabR && W.pR() < BUSK.grabP) { request(W, p, 'grab'); p.coin = null; }
}
const freeCoin = (W, p) => (W.props || []).filter((q) => q.kind === 'coin' && !q.gone && Math.hypot(q.x - p.x, q.y - p.y) < 4 && !W.peds.some((o) => o !== p && o.mode === 'grab' && o.coin === q))
  .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
function stepBuskPed(W, p) {   // modes: busk (the busker playing), listen, tip (a coin into the case), grab (a spilled coin)
  const B = W.busker, playing = B && B.state === 'play' && B.p.mode === 'busk';
  if (p.mode === 'busk') { const d = steer(W, p, B.stand[0], B.stand[1], CROWD.walk, 0.05, false); if (d < 0.1) { p.walking = false; p.h = Math.atan2(B.out[0], B.out[1]) / D2R; } return true; }
  if (p.mode === 'listen') { if (!playing) { reroute(p); return true; } const l = B.lot, inLot = () => p.x > l.x0 && p.x < l.x1 && p.y > l.y0 && p.y < l.y1;
    const toKerb = !inLot() && Math.hypot(p.x - B.p.x, p.y - B.p.y) < 1.6;   // zfix244 (D426): ONE step a cycle — in the road near him to the kerb, else to him
    if (toKerb) steer(W, p, clamp(p.x, l.x0 + 0.2, l.x1 - 0.2), clamp(p.y, l.y0 + 0.2, l.y1 - 0.2), CROWD.walk, 0.05, true);
    else steer(W, p, B.p.x, B.p.y, CROWD.walk, 0.55, true);
    if (p.x > l.x0 && p.x < l.x1 && p.y > l.y0 && p.y < l.y1) { p.x = clamp(p.x, l.x0 + 0.08, l.x1 - 0.08); p.y = clamp(p.y, l.y0 + 0.08, l.y1 - 0.08); }   /* once on his pavement, stays on it (from across the street they walk over first) */
    if (p.x > WASH.x0 - 0.15 && p.x < WASH.hallX1 && p.y > WASH.y0 && p.y < WASH.y1) p.x = WASH.x0 - 0.15;   // not inside the car-wash tunnel: it is on his lot, but under a building (seen v51)
    // v60: standing in the road to listen held a van in a junction and the buses behind it for 775 c — only on his pavement do they stop; in
    // the road they walk on to the kerb (toKerb above; till zfix244 a second steer() after the first: 0.095 b a cycle, a push off a car's corner on top)
    if (inLot() && Math.hypot(p.x - B.p.x, p.y - B.p.y) < 1.2) { p.walking = false; p.h = Math.atan2(B.p.x - p.x, B.p.y - p.y) / D2R; }   // close to him: stands and faces him
    if (--p.listenT <= 0) { if (u01(h32(RND.BUSK, W.seed | 0, W.cycle, p.pid ?? 0)) < BUSK.tip && B.case && !B.case.gone) request(W, p, 'tip'); else reroute(p); }   // v283
    return true; }   // (D3116: his coin by the busker's own counter stream, rnd.js — not the people's W.pR: zport_play (6), fixC's D3123–D3127 reshuffled
    // W.pR and seven listeners in a row drew ≥ 0.66 — no coin in 3000 steps; a coin no longer hangs on every other mechanic's draws)

  if (p.mode === 'tip') { const c = B && B.case; if (!c || c.gone) { reroute(p); return true; } if (steer(W, p, c.x, c.y, CROWD.walk, 0.2, false) < 0.3) { c.coins = (c.coins || 0) + 1; buskSfx(W, 'coin', c.x, c.y); reroute(p); } return true; }
  if (p.mode === 'grab') { if (!p.coin || p.coin.gone) p.coin = freeCoin(W, p); if (!p.coin) { reroute(p); return true; }
    if (steer(W, p, p.coin.x, p.coin.y, BUSK.run, 0.02, false) < 0.12) { p.coin.gone = true; p.coins = (p.coins || 0) + 1; buskSfx(W, 'coin', p.x, p.y); p.coin = null; } return true; }
  return false;
}
function stepBusker(W, Pk) {   // Z232: Pk — the player who picks up the coins (null: nobody); none — every player (zmpgracz, D970; MPSYM off: the first)
  if (!kitNear(W, 'busker')) return;   // (Z379: a board's busker far from everyone — kit_town.js)
  const B = W.busker; if (!B) return; const p = B.p;
  for (const P of eachP(W, Pk)) if (P.foot && !P.dead) for (const q of W.props || []) if (q.kind === 'coin' && !q.gone && Math.hypot(q.x - P.foot.x, q.y - P.foot.y) < 0.16) {   // (D970: any
    q.gone = true; P.money = (P.money || 0) + 1; W.sfx.push({ type: 'coin', vol: 1, pan: 0, ...(MPSYM.on ? { to: P.id } : {}) });   // player picks one up — was the first only)
    event(W, 'door', `moneta · masz ${P.money} — wydasz w trybie gry (F10)`, MPSYM.on ? P.id : undefined); }
  if (p.mode === 'dead' || p.mode === 'gone' || !W.peds.includes(p)) {   // he is gone: a new busker turns up later, out of sight
    if (B.case && !B.case.gone) { B.case = null; } if (!B.deadT) B.deadT = W.cycle; if (W.cycle - B.deadT < BUSK.respawn) return;
    const me = rojAt(W), q = spawnPed(W, W.R, 'p3', false, [me.x, me.y]); q.busk = true; W.peds.push(q);
    W.busker = { p: q, coins: BUSK.coins0, state: 'walk', walkT: 0, from: [q.x, q.y] }; return; }
  const iceNear = W.veh.some((V) => V.t.ice && V.ai && V.ai.serveT > 0 && Math.hypot(V.st.x - p.x, V.st.y - p.y) < BUSK.iceR);
  if (B.state === 'play') {
    if (p.mode !== 'busk') {   // scared off for a moment (a car, shots): back to his spot
      if (p.mode === 'walk' && B.case && !B.case.gone && Math.hypot(p.x - B.stand[0], p.y - B.stand[1]) < 4) request(W, p, 'busk'); return; }
    if (W.cycle % BUSK.note === 0) buskSfx(W, 'busk', p.x, p.y);
    const aud = audience(W, B).length;
    if (W.cycle % BUSK.every === 0 && aud < BUSK.maxAud) for (const q of W.peds) if (!q.busk && q.mode === 'walk' && !(q.heard > W.cycle) && Math.hypot(q.x - p.x,
      q.y - p.y) < BUSK.reach && W.pR() < BUSK.join) {
      request(W, q, 'listen'); q.listenT = BUSK.listen[0] + W.pR() * (BUSK.listen[1] - BUSK.listen[0]); q.heard = W.cycle + 4000; }
    B.idle = iceNear && aud === 0 ? B.idle + 1 : 0;
    if (B.idle > BUSK.pack) { B.coins += B.case && !B.case.gone ? B.case.coins || 0 : 0; if (B.case) B.case.gone = true; B.case = null;   // the ice-cream van took his audience: pack up, move on
      B.state = 'walk'; B.walkT = 0; B.from = B.stand ? [...B.stand] : [p.x, p.y];   /* the old spot is the stand he played at */  reroute(p); event(W, 'door', 'grajek się pakuje — lodziarka zabrała mu publiczność'); }
    return; }
  B.walkT++; if (p.mode !== 'walk' || B.walkT < BUSK.walkMin || W.cycle % 10 || iceNear) return;   // walking on: set up again away from the van, mid-block on a pavement
  const l = inLotAt(p.x, p.y); if (!l || Math.hypot(p.x - B.from[0], p.y - B.from[1]) < BUSK.moveMin || ringOf(l).some((c) => Math.hypot(c[0] - p.x, c[1] - p.y) < 1.2)) return;
  if ((W.stops || []).some((s) => Math.hypot(s.px - p.x, s.py - p.y) < 3) || (W.hydrants || []).some((h) => Math.hypot(h.x - p.x, h.y - p.y) < 0.8) || inWash(p.x, p.y)) return;
  setUp(W, B); event(W, 'door', 'grajek rozłożył się w nowym miejscu');
}
