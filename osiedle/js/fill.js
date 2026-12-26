// @furki rank=525 core
// @furki export=FILL,fillBuild,stepFill,FILLG?[]
// @furki switch=FILL url=fill default=on z=Z306,Z190 d=D476,D477,D478 v=v249 — FILL=0: no café gardens, dumpsters, laundry posts on the lawns, bales in the farmyard
// @furki switch=FILL — nor benches along the dirt roads; the board's things as v247 (fill.js FILL; the board's data: CITY.fill)
// @furki phase=stepFill | F7 piesi | miasto | Z190 (zwyp, D477): ogródki kawiarniane — goście na wolnych krzesłach poza kadrem wszystkich, gdy gracz blisko (pula „ogrodki”)
// furki — Z306 (Michał 19.12: „świat dalej jest nieco pusty … to za mało elementów. Świat trzeba wypełnić sprzętami … przy domach wieszaki
// na pranie (jak parasole na plaży), śmietniki ale takie kwadratowe … bele siana … ławki”) and Z190 (5.12: „knajpki, przed nimi stoliki,
// ludziki piją kawę”), the board filled from ITS OWN DATA (CITY.fill — no board named here; D476–D478, OWN):
// - cafes: café gardens on a square (a rect each): rows of tables under market umbrellas, two chairs at each (seats of CITYCT — a walker
//   of that lot may sit down, deptak.js sitDown), flowerpots at the corners; their guests are born on free chairs out of sight while a player
//   is near (stepFill, LIFE pool „ogrodki”), a cup of coffee in front of each (view_fill.js);
// - lawns: per district, square dumpsters (the 1100 l kind, on wheels) at a corner of each lawn lot and rotary laundry posts on it;
// - courts: square dumpsters in each kamienica's courtyard;
// - farm: round hay bales in a row along the farmyard's edge, stacks of square bales in its corner;
// - roadBench: benches along the village's dirt roads every so many b, on the open land beside them, facing the road; openBench: along the
//   street sides of the open lots of the named kinds (the village's church square), facing the street.
// All of them are household things of props2.js (DECO2: asleep, nothing in the step until touched; d2Frame sends the moved ones — zero bytes
// for the still ones). Reactions, read literally (D478): Michał asked for things that go over and tumble (the benches) and for laundry
// „like the beach umbrellas” (knocked over, they fly): tables with their umbrellas and the chairs go over and tumble; a dumpster is heavy —
// a walker hardly moves it, a car's blow tips it over and it strews rubbish like the household bin. The switch: ?fill=0, FURKI_FILL = false.
const FILL = { on: !!MAPCAP.city && CITYSW('fill', typeof FURKI_FILL !== 'undefined' ? FURKI_FILL : true), dx: 1.2, dy: 0.95, chair: 0.36, want: 0.35, cap: 8,
  guest: 6, every: 10, wall: 1.6 };   // wall: how far past the farmyard's edge a building makes it a wall to stack bales against (zwyp review)
Object.assign(RND, { FILL: 73 });   // (rnd.js: each purpose its own stream — the gardens' guests; the places: props2.js d2H)
Object.assign(PROP, { dump: { r: 0.15, m: 0.6, fr: 0.9, e: 0.2, col: '#3d6a3e', tip: 1, spill: 5 }, ctable: { r: 0.15, m: 0.06, fr: 0.88, e: 0.3, col: '#e8e2d4', tip: 1 },
  chair: { r: 0.08, m: 0.03, fr: 0.88, e: 0.3, col: '#6b4a30', tip: 1 } });
Object.assign(PROP.footPush, { dump: 0.04, ctable: 0.4, chair: 0.6 });
LIFE.pool({ id: 'ogrodki', ring: [32, 32], z: 'Z190', step: 'fill.js: stepFill (FILLG: the café gardens)' });
const FILLG = [];   // the café gardens: { name, x, y, chairs: [seat ids] } (built with DECO2)
function fillSeat(T, l, x, y, h) {   // a café chair's seat (k 'ogrodek': not the promenade's cafés — deptak.js counts its own)
  (l.seats || (l.seats = [])).push(T.seats.length); T.seats.push({ x, y, h, k: 'ogrodek', lot: l }); return T.seats.length - 1; }
function fillCafes(put, near, D, T) {   // the gardens: tables in rows under umbrellas, a chair each side facing it, pots at the corners
  for (const [gi, G] of (D.cafes || []).entries()) { const l = zpLot((G.x0 + G.x1) / 2, (G.y0 + G.y1) / 2); if (!l || !T) continue;
    const g = { name: G.name, x: (G.x0 + G.x1) / 2, y: (G.y0 + G.y1) / 2, chairs: [] }, nx = Math.max(1, Math.floor((G.x1 - G.x0) / FILL.dx));
    const ny = Math.max(1, Math.floor((G.y1 - G.y0) / FILL.dy)), ox = g.x - (nx - 1) * FILL.dx / 2, oy = g.y - (ny - 1) * FILL.dy / 2;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = ox + i * FILL.dx, y = oy + j * FILL.dy;
      if (!put('ctable', x, y, 0, { v: gi * 2 + ((i + j) % 2), pave: true })) continue;
      for (const s of [-1, 1]) { const cx = x + s * FILL.chair; if (!d2OK(cx, y, PROP.chair.r, near, { pave: true })) continue;
        const id = fillSeat(T, l, cx, y, s < 0 ? 90 : 270); g.chairs.push(id); put('chair', cx, y, s < 0 ? 90 : 270, { seat: id, v: gi }); } }
    for (const [x, y] of [[G.x0, G.y0], [G.x1, G.y0], [G.x0, G.y1], [G.x1, G.y1]]) put('pot', x, y, 0, { v: gi % 3, pave: true });
    if (g.chairs.length) FILLG.push(g); }
}
function fillCorner(put, k, n, R, s) {   // n things of kind k side by side by an edge of the box R, at its corners first, then along its sides (from a hash)
  const r = PROP[k].r, a = r + 0.1, W2 = (n - 1) * (r + 0.02), c0 = Math.floor(d2H(R.x0, R.y0, s) * 4), T = [0.06, 0.94, 0.3, 0.7, 0.5];
  for (const t of T) for (let c = 0; c < 4; c++) { const q = (c0 + c) % 4, hz = q < 2, u = hz ? R.x0 + a + W2 + (R.x1 - R.x0 - 2 * (a + W2)) * t : (q === 2 ? R.x0 + a : R.x1 - a);
    const v = hz ? (q === 0 ? R.y0 + a : R.y1 - a) : R.y0 + a + W2 + (R.y1 - R.y0 - 2 * (a + W2)) * t; let got = 0;
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (2 * r + 0.04); if (put(k, hz ? u + o : u, hz ? v : v + o, hz ? (q === 0 ? 0 : 180) : (q === 2 ? 270 : 90), { v: i % 3 })) got++; }
    if (got) return got; }
  return 0; }
function fillLawns(put, D, homes) {   // the lots by district (lawns, works' and port's yards — no park, garden, square, big place: miejsce.js): dumpsters, laundry posts
  const L = D.lawns || {}, dump = L.dump || {}, dryer = L.dryer || {}, e = PAVE + 0.2;
  for (const l of LOTS) { if ((!l.lawn && !dump[l.kind]) || l.park || l.rural || l.plaza || l.miejsce || homes.has(l)) continue; const R = { x0: l.x0 + e, x1: l.x1 - e, y0: l.y0 + e, y1: l.y1 - e };
    if (dump[l.kind]) fillCorner(put, 'dump', dump[l.kind], R, 1);
    for (let k = 0, got = 0; k < 12 && got < (dryer[l.kind] || 0); k++) { const x = R.x0 + 1 + d2H(l.x0, l.y0, 10 + k) * (R.x1 - R.x0 - 2);
      const y = R.y0 + 1 + d2H(l.y0, l.x0, 30 + k) * (R.y1 - R.y0 - 2); if (put('dryer', x, y, d2H(x, y, 5) * 90, { v: Math.floor(d2H(x, y, 6) * 4) })) got++; } }
}
function fillFarm(put, D) {   // the farmyard: round bales in a row along its north edge — against a wall beyond it, never across the opening between
  // two buildings (zwyp review, D479: the row stood in the mouth of the way out between the barn and the cowshed); square bales in its south-east corner
  const F = D.farm, Y = WGROUND && WGROUND.yard; if (!F || !Y) return; const [x0, x1, y0, y1] = Y, o = { pave: true, field: true };
  const wall = (x) => fixedNear(x - 0.01, y1, x + 0.01, y1 + FILL.wall).some((B) => B.kind === 'building' && x > B.x0 && x < B.x1 && B.y0 < y1 + FILL.wall && B.y1 > y1);
  for (let i = 0, x = x0 + 0.9; i < (F.bale || 0) && x < x1 - 0.9; x += 0.42) if (wall(x) && put('bale', x, y1 - 0.45, 90, o)) i++;
  for (let i = 0; i < (F.sbale || 0); i++) put('sbale', x1 - 0.6 - (i % 3) * 0.31, y0 + 0.5 + Math.floor(i / 3) * 0.31, 0, o);
}
function fillRoadBench(put, near, D, T, homes) {   // benches along the dirt roads every so many b, on the open land beside them (never in a garden nor
  // a field), facing the road — a seat for the walkers of that lot
  const step = D.roadBench || 0, r = PROP.bench.r; if (!step || !T || !WGROUND) return;
  for (const s of WGROUND.segs) { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy); if (L < step) continue; const u = [dx / L, dy / L], nm = [-u[1], u[0]];
    for (let a = step / 2; a < L - 1; a += step) { const s0 = d2H(s.a[0] + a, s.a[1], 92) < 0.5 ? 1 : -1;
      for (const sd of [s0, -s0]) { const o = s.hw + r + 0.18, x = s.a[0] + u[0] * a + nm[0] * sd * o, y = s.a[1] + u[1] * a + nm[1] * sd * o, l = zpLot(x, y);
        if (!l || homes.has(l) || !d2OK(x, y, r, near, {})) continue; const h = Math.atan2(-nm[0] * sd, -nm[1] * sd) / D2R;
        put('bench', x, y, h, { seat: d2Seat(T, l, x, y, h) }); break; } } }
}
function fillOpenBench(put, near, D, T) {   // the open lots of the named kinds (the village's square): benches along their street sides every so many
  // b, facing the street (as props2.js d2Benches does for the lawns)
  const B = D.openBench, r = PROP.bench.r; if (!B || !T) return;
  for (const l of LOTS) { if (!B.kinds.includes(l.kind) || l.park || l.lawn) continue; const e = (l.rural ? 0.2 : PAVE) + 0.32;
    for (const [hz, c, ox, oy, h] of [[1, l.y0 + e, 0, -1, 180], [1, l.y1 - e, 0, 1, 0], [0, l.x0 + e, -1, 0, 270], [0, l.x1 - e, 1, 0, 90]]) {
      const a0 = hz ? l.x0 : l.y0, a1 = hz ? l.x1 : l.y1;
      for (let a = a0 + B.every / 2; a < a1 - 1; a += B.every) { const x = hz ? a : c, y = hz ? c : a;
        if (!zpRoad(x + ox * (e + 1), y + oy * (e + 1)) || !d2OK(x, y, r, near, {})) continue; put('bench', x, y, h, { seat: d2Seat(T, l, x, y, h) }); } } }
}
function fillBuild(put, near) {   // props2.js d2Build, last: this board's fill (its ids after every v247 thing — theirs unchanged)
  FILLG.length = 0; FILL.dpt = false; if (!FILL.on || !MAPCAP.fill) return; const D = CITY.fill, T = typeof CITYCT !== 'undefined' ? CITYCT : null;
  const homes = new Set(FIXED.filter((F) => F.house).map((F) => zpLot((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2)));
  fillCafes(put, near, D, T); fillLawns(put, D, homes);
  if (T && D.courts) for (const K of T.kam) fillCorner(put, 'dump', D.courts.dump || 0, { x0: K.I.x0 + 0.1, x1: K.I.x1 - 0.1, y0: K.I.y0 + 0.1, y1: K.I.y1 - 0.1 }, 2);
  fillFarm(put, D); fillRoadBench(put, near, D, T, homes); fillOpenBench(put, near, D, T);
  if (D.deptak && T && T.dpt && typeof DONICE !== 'undefined' && DONICE.on) fillDeptak(put, T);   // Z350 (D481): last — its ids after every other fill
}
function fillDeptak(put, T) {   // Z350 (zwyp, D481): a car may get onto the promenade now (donice.js) — its cafés' tables and chairs become household
  // things where courts.js put them (the chairs on their 'cafe' seats: knocked over, nobody sits there), no umbrella (the café's awning); view_courts.js
  // then leaves them to view_fill.js
  const at = new Map(T.seats.map((s, i) => [s.k === 'cafe' ? `${s.x},${s.y}` : '', i]));
  T.dpt.cafes.forEach((Q, n) => { for (const [x, y] of Q.t) { put('ctable', x, y, 0, { v: (n % 3) * 2 + 1, seat: -1 });
    for (const s of [-1, 1]) { const i = at.get(`${x},${y + s * DPT.chair}`); if (i != null) put('chair', x, y + s * DPT.chair, T.seats[i].h, { seat: i, v: n % 3 }); } } });
  FILL.dpt = true; }
function stepFill(W) {   // tick, after stepCourts: a garden with a player near keeps a share of its chairs taken — guests born out of sight
  if (!FILLG.length || W.cycle % FILL.every !== 3) return; let taken = null; const S = CITYCT.seats, m = LIFE.P.ogrodki.ring[0];
  for (const [gi, G] of FILLG.entries()) { if (!lifeEyes(W).some((Q) => { const q = posOf(W, Q); return q && Math.abs(q.x - G.x) < m && Math.abs(q.y - G.y) < m; })) continue;
    taken = taken || seatTaken(W); const n = G.chairs.filter((i) => taken.has(i)).length; if (n >= Math.min(FILL.cap, Math.ceil(G.chairs.length * FILL.want))) continue;
    const h = (k) => u01(h32(RND.FILL, W.seed | 0, W.cycle, gi, k)), i = G.chairs[Math.floor(h(1) * G.chairs.length)], s = S[i];
    if (taken.has(i) || d2SeatOff(W, i) || !NEAR.out(W, s.x, s.y) || NEAR.of(W, s.x, s.y).d < FILL.guest) continue; const T = SIT.cafe;
    W.peds.push(paceBorn(W, { x: s.x, y: s.y, h: s.h, spd: 0.056 + h(2) * 0.018, col: PEDCOLS[Math.floor(h(3) * 6)], lot: s.lot, dir: 1, ci: 0, tx: s.x, ty: s.y,
      mode: 'sit', timer: T[0] + Math.floor(h(4) * (T[1] - T[0])), cool: 0, seatI: i, sitGo: 0 })); taken.add(i); }
}
