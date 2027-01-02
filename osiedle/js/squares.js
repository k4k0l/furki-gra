// @furki rank=180 core
// @furki export=CITYSQ,SQ,sqSpots,squaresWorld,stepSquares,stepGather,CITYFORE,FORE
// furki — Z117 slice 11 (PROJEKT-PLANSZY „Osiedle”: „Bloki mieszkalne od trzech do pięciu kondygnacji, wspólne podwórka, boisko. Piesze
// przejście skraca drogę przez kwartał”; „Wyspa Stoczniowa”: „plac pod stacją”, „kwartał mieszkalny na północy”, „Terminal Stocznia … plac
// oczekiwania z boku pętli”, OWN): the town's squares (maps.js squares, CITYMAP.squares). In the Osiedle a quarter's two slabs move out to
// its streets and leave a shared courtyard with the estate's pitch in it (K17's look and game: grass, lines, goals, a wire fence with a hole,
// six footballers and their ball); the quarter west of it is cut into two lots by a passage 1.2 b wide between its slabs — each half's walking
// ring runs through it, so the people of both walk it end to end; four bollards at each mouth leave two 0.28 b gaps on the walking lines
// (K2's posts: people through, not a car) and the pavement net takes the shortcut (pavenet.js). On the island: the square under the station
// (a plaza lot, its hall gone), the north quarter's halls become the Osiedle's blocks (3–5 storeys, balconies, a long one split into two
// slabs) and the ferry's waiting square beside the slip outside the loop. The town's traffic never takes the ferry (a slip is a dead end
// of the net: world_city.js cityNbrs), so no queue of cars waits there: it is a paved square where people wait and stand about, as at the
// station's square (mode 'gather'). Every building keeps its draws and its place in the list (the rest of the town as before); new parts last.
const SQ = { deep: 3, pin: 1.0, pass: 1.2, posts: [-0.5, -0.1, 0.1, 0.5], postIn: 0.15, postR: 0.06, flats: [3, 4, 4, 5], fence: 0.03,
  gather: { p: 0.06, t: [200, 500], r: 1.1, cool: 1500, go: 400, spot: 9 }, footy: { near: 30 } };   // (gather.p: at 0.05 city_traffic's scene by
// the station's square drew a bus lost at your car parked on the corner, its queue standing 1530 c on seed 11 — the town's chaos: over seeds 1–12 that
// scene has a car standing > 600 c on 2 seeds at v185 and on 2 now, z148's lost car goes on the same 5 of 12 at both; measured, not a new test)
let CITYSQ = null;
function sqLots(lots, M) {   // the lots: the courtyard's (a pitch), the passage's two halves, the station's square, the waiting square
  const D = M.squares, at = ([x, y]) => lots.findIndex((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1);
  CITYSQ = { court: null, pass: null, station: null, wait: null, north: D.north, pitch: null, posts: [], fence: [] };
  let i = at(D.court.at); if (i >= 0) { Object.assign(lots[i], { sq: 'court', pitch: true }); delete lots[i].lawn; CITYSQ.court = lots[i]; }   // (a paved yard)
  i = at(D.pass.at); if (i >= 0) { const l = lots[i], y = D.pass.at[1], A = { ...l, y1: y, whole: { ...l }, sq: 'pass' }, B = { ...l, y0: y, passB: true, sq: 'pass' };
    lots.splice(i, 1, A, B); CITYSQ.pass = { A, B, y, x0: l.x0, x1: l.x1 }; }   // (the first half builds the quarter's slabs with its old draws)
  i = at(D.station.at); if (i >= 0 && D.station.len) { const l = lots[i], e = D.station.inset || 0, n = D.station.side === 'N';   // Z6 (zatoka): a strip
    // `len` b deep along the lot's side on the station's street, `inset` b in from its other two sides; the lot's halls step back behind it
    l.sq = 'station'; CITYSQ.station = l.gather = { x0: l.x0 + e, x1: l.x1 - e, y0: n ? l.y1 - D.station.len : l.y0, y1: n ? l.y1 : l.y0 + D.station.len, lot: l, side: n ? 'N' : 'S' }; }
  else if (i >= 0) { const l = lots[i]; Object.assign(l, { plaza: true, sq: 'station', sqDraw: true }); l.gather = { x0: l.x0, x1: l.x1, y0: l.y0, y1: l.y1 };
    delete l.lawn; CITYSQ.station = l; }
  i = at(D.wait.at); if (i >= 0) { const l = lots[i]; CITYSQ.wait = l.gather = { x0: l.x0, x1: l.x1, y0: l.y0, y1: l.y0 + D.wait.len, lot: l }; l.sq = 'wait'; }   // (one lot as
  // before — its walkers' round the same —, its hall shortened to leave the square at the slip's end)
}
function citySquares(out, M, lots) {   // the buildings: after cityBuildings drew them all as before
  const S = CITYSQ, of = (L) => out.filter((F) => F.sqLot === L).sort((a, b) => a.y0 - b.y0), extra = [];
  if (S.court) { const [a, b] = of(S.court);   // the courtyard: its slabs out to the streets, the pitch between them, the estate's fence round it
    if (a && b) { a.y1 = a.y0 + SQ.deep; b.y0 = b.y1 - SQ.deep; const x0 = a.x0 + SQ.pin, x1 = a.x1 - SQ.pin, y0 = a.y1 + SQ.pin, y1 = b.y0 - SQ.pin;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, P = S.pitch = { x0, x1, y0, y1, cx, cy, hole: [cx + 0.6, cx + 1.3], goalY: [cy - 0.6, cy + 0.6], lot: S.court };
      const t = SQ.fence, fence = (p, q, r, s) => S.fence.push({ x0: p, x1: q, y0: r, y1: s, kind: 'fence', sq: true });   // (world.js K17: the same runs)
      fence(P.x0 - t, P.hole[0], P.y0 - t, P.y0 + t); fence(P.hole[1], P.x1 + t, P.y0 - t, P.y0 + t); fence(P.x0 - t, P.x1 + t, P.y1 - t, P.y1 + t);
      for (const gx of [P.x0, P.x1]) { const s = gx < P.cx ? -1 : 1, bx = gx + s * 0.25;
        fence(gx - t, gx + t, P.y0 - t, P.goalY[0]); fence(gx - t, gx + t, P.goalY[1], P.y1 + t);
        fence(Math.min(gx, bx) - t, Math.max(gx, bx) + t, P.goalY[0] - t, P.goalY[0] + t); fence(Math.min(gx, bx) - t, Math.max(gx, bx) + t, P.goalY[1] - t, P.goalY[1] + t);
        fence(bx - t, bx + t, P.goalY[0] - t, P.goalY[1] + t); } } }
  if (S.pass) { const P = S.pass; let [a, b] = of(P.A); if (a && !b) { b = { ...a }; extra.push(b); }   // the passage between the quarter's slabs
    if (a) { a.y1 = P.y - SQ.pass / 2; b.y0 = P.y + SQ.pass / 2; P.bx0 = a.x0; P.bx1 = a.x1; P.w = SQ.pass;
      for (const x of [a.x0 + SQ.postIn, a.x1 - SQ.postIn]) for (const q of SQ.posts) S.posts.push({ x0: x - SQ.postR, x1: x + SQ.postR, y0: P.y + q - SQ.postR,
        y1: P.y + q + SQ.postR, kind: 'post', sq: true }); } }
  const N = S.north, R = rng(4160), pick = (A) => A[Math.floor(R() * A.length)];   // the island's north quarter: the Osiedle's blocks (Z6: none on a board without it)
  for (const F of N ? out.slice() : []) { if (F.kind !== 'building' || F.district !== 'stocznia' || F.works) continue; const mx = (F.x0 + F.x1) / 2, my = (F.y0 + F.y1) / 2;
    if (mx < N.x0 || mx > N.x1 || my < N.y0 || my > N.y1) continue;
    Object.assign(F, { col: pick(CITYLOOK.block), facade: 'balcony', hFix: pick(SQ.flats), flats: true }); const two = splitBlock(F, R);
    if (two.length === 2) { Object.assign(F, two[0]); extra.push(two[1]); } }
  if (S.wait) { const F = out.find((Q) => Q.sqLot === S.wait.lot); if (F) F.y0 = Math.max(F.y0, S.wait.y1 + (F.y0 - S.wait.lot.y0)); }   // the waiting square: no hall
  if (S.station && S.station.lot) { const Q = S.station, l = Q.lot;   // Z6 (zatoka): the strip — every building of its lot steps back behind it
    for (const F of out) if (F.kind === 'building' && F.x0 >= l.x0 - 1e-6 && F.x1 <= l.x1 + 1e-6 && F.y0 >= l.y0 - 1e-6 && F.y1 <= l.y1 + 1e-6) {
      if (Q.side === 'N') F.y1 = Math.min(F.y1, Q.y0 - (l.y1 - F.y1)); else F.y0 = Math.max(F.y0, Q.y1 + (F.y0 - l.y0)); } }
  else if (S.station) { const k = out.findIndex((F) => F.sqLot === S.station); if (k >= 0) { if (extra.length) out[k] = extra.shift(); else out.splice(k, 1); } }   // the square: no hall
  for (const F of out) delete F.sqLot; out.push(...extra, ...S.fence, ...S.posts);
}
function squaresWorld(W) { W.squares = true; if (CITYSQ.pitch) placePitch(W); }   // the town's world: the footballers and their ball
const sqFooty = (p) => p.home && p.team != null && p.pitchId == null && p.mode !== 'dead' && p.mode !== 'gone';   // (Z516: the courtyard's, not a pitch place's — pitch.js)
function sqSpots(l) {   // where people gather on a square: spots along its long side, 9 b apart
  const along = l.x1 - l.x0 >= l.y1 - l.y0, L = along ? l.x1 - l.x0 : l.y1 - l.y0, n = Math.max(1, Math.round(L / SQ.gather.spot)), out = [];
  for (let k = 0; k < n; k++) { const u = (along ? l.x0 : l.y0) + L * (k + 0.5) / n, c = along ? (l.y0 + l.y1) / 2 : (l.x0 + l.x1) / 2; out.push(along ? [u, c] : [c, u]); }
  return out; }
function stepSquares(W) {   // every 10 c: the footballers back on the pitch when somebody comes near; who stops on a square to stand about
  if (taktC(W, 'deptak') % 10) return; const G = SQ.gather, P = CITYSQ && CITYSQ.pitch;
  if (P && W.footy && !W.peds.some(sqFooty) && NEAR.of(W, P.cx, P.cy).d < SQ.footy.near && NEAR.out(W, P.cx, P.cy, 4)) { W.footy.fetcher = null; W.footy.carry = false;
    placePitch(W, true); }   // (gone with everybody far away, as the town's people go: born again out of sight)
  for (const p of W.peds) { if (p.mode !== 'walk' || !p.lot || !p.lot.gather || p.dog || p.role || p.scoot || p.cop || W.cycle - (p.gathAt ?? -1e9) < G.cool) continue;
    const Q = p.lot.gather; if (p.x < Q.x0 - 1 || p.x > Q.x1 + 1 || p.y < Q.y0 - 1 || p.y > Q.y1 + 1) continue;   // (by the square, not along the rest of its lot)
    const u = hash3(p.x, p.y, W.cycle + 11); if (u > G.p) continue; const sp = sqSpots(Q), s = sp[Math.floor(hash3(p.y, p.x, W.cycle) * sp.length) % sp.length];
    const a = hash3(p.x + 1, p.y + 1, W.cycle) * 2 * Math.PI, r = G.r * (0.45 + 0.55 * u / G.p);
    if (!request(W, p, 'gather')) continue; p.gat = { x: s[0] + Math.cos(a) * r, y: s[1] + Math.sin(a) * r, cx: s[0], cy: s[1], go: 0 };
    p.timer = Math.round(G.t[0] + hash3(p.x, p.y + 2, W.cycle) * (G.t[1] - G.t[0])); }
}
function stepGather(W, p) {   // one person on a square: over to the group's spot, stands facing its middle a while, then back to his round
  const g = p.gat; if (!g) { sqLeave(W, p); return true; } const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy);
  if (d > p.spd && ++g.go < SQ.gather.go) { [p.x, p.y] = pedStep(p, p.x + dx / d * p.spd, p.y + dy / d * p.spd, dx / d, dy / d); p.h = Math.atan2(dx, dy) / D2R; return true; }
  if (d <= p.spd) p.h = Math.atan2(g.cx - p.x, g.cy - p.y) / D2R;
  if (g.go < SQ.gather.go && --p.timer > 0 && !carComing(W, p)) return true; sqLeave(W, p); return true; }
function sqLeave(W, p) {   // back to the walk, to the nearest corner of his lot's ring
  request(W, p, 'walk'); p.gat = null; p.gathAt = W.cycle; if (!p.lot) return; const rg = ringOf(p.lot); let k = 0;
  rg.forEach((c, i) => { if (Math.hypot(c[0] - p.x, c[1] - p.y) < Math.hypot(rg[k][0] - p.x, rg[k][1] - p.y)) k = i; }); p.ci = k; p.tx = rg[k][0]; p.ty = rg[k][1]; }
// Z117 slice 12 (PROJEKT-PLANSZY „Śródmieście”: „Skupisko wież, szeroka aleja, odsunięte od jezdni place”, OWN): squares in front of towers
// on the avenue (maps.js plazas, CITYMAP.plazas). The side of the lot towards the avenue is a paved square `deep` b deep behind the pavement —
// set back from the carriageway, not on it —, its tower steps back to the square's far edge (the same tower: its draws, its place in the list;
// a shop front on the avenue goes round the corner onto the cross street). Nothing stands on the square; the lot's walkers stop there to stand
// about in groups, as on the island's squares.
const FORE = { deep: 3.0 };
let CITYFORE = null;
function foreLots(lots, M) {   // the lots: the square's rectangle on the avenue's side of each (lot.gather — stepSquares)
  const D = M.plazas; CITYFORE = [];
  for (const [x, y] of D.at) { const l = lots.find((q) => x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1); if (!l || l.kind !== 'srodmiescie' || l.plaza || l.park) continue;
    const west = Math.abs(l.x0 - D.ave) < Math.abs(l.x1 - D.ave), e = M.pave, d = FORE.deep;   // (west: the avenue runs along the lot's west side; e: the pavement)
    const Q = { x0: west ? l.x0 + e : l.x1 - e - d, x1: west ? l.x0 + e + d : l.x1 - e, y0: l.y0 + e, y1: l.y1 - e, side: west ? 'W' : 'E', lot: l };
    l.gather = Q; l.fore = true; CITYFORE.push(Q); }
}
function cityFore(out) {   // the towers: each steps back behind its square (after cityPlaces, before the squares of slice 11)
  for (const Q of CITYFORE) { const l = Q.lot, F = out.find((B) => B.kind === 'building' && B.district === 'srodmiescie' && B.x0 >= l.x0 && B.x1 <= l.x1 && B.y0 >= l.y0 && B.y1 <= l.y1);
    if (!F) continue; if (Q.side === 'W') F.x0 = Math.max(F.x0, Q.x1); else F.x1 = Math.min(F.x1, Q.x0); Q.F = F;
    if (F.front && F.front.side === Q.side) F.front = { ...F.front, side: l.y1 - F.y1 <= F.y0 - l.y0 ? 'N' : 'S' }; }   // (its shop: round the corner, on the
  // cross street — a shop front stays on a street side, Z128)
}
