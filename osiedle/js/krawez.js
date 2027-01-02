// @furki rank=1034 core
// @furki export=KRAWEZ,krawezNa,krawezZejdz,krawezPkt
// @furki switch=KRAWEZ url=krawez default=on z=Z422 d=D749 v=v268 — KRAWEZ=0: a person put back on his way on a town's carriageway (up after a car
// @furki switch=KRAWEZ — knocked him down, off his bike, a fight over) walks straight to the nearest ring corner, across the road (as v267)
// furki — Z422 (26.12, OWN, from v265's regression: z5_ukosy „nobody walks along a carriageway”; zsz1, D749). sim.js reroute puts a person
// back on his walk: the nearest corner of the nearest lot's ring. On the pavement that is his way; on the carriageway (a cyclist knocked
// down mid-street, a walker shoved off his crossing) it took him along the road to that corner — 55 steps on the coastal road from 268.6,183.1.
// Now one on a carriageway first leaves it by the shortest way: straight to the nearest point of a lot's ring (the pavement's line — the
// kerb's side), as a crossing walker ('cross': the cars yield to him, z5's walkers' count is of 'walk'), then walks the ring on from there.
// On a carriageway: farther than KRAWEZ.r b from every ring and within a street's run (CITYRUNS) or a diagonal's carriageway (diag.js). The towns only
// (miasto, zatoka, wieś): on the estate it changed the fragile tests' worlds (z157, traffic, ai_b7 — 26.12) for no report of its own. Draws: none.
const KRAWEZ = { on: !!MAPCAP.city && CITYSW('krawez', typeof FURKI_KRAWEZ !== 'undefined' ? FURKI_KRAWEZ : true), r: 0.32, w: {} };   // (the towns: the estate keeps
// its way — its narrow streets, its own crossing rule Z21; r b: past the ring's line by more than half a pavement; w: reroute has no world —
// modes.js request's plain write (F3a), as reroute's own walk; the ratchet of ai_f3_interrupt_test)
function krawezPkt(x, y) {   // the nearest point of any lot's ring → { l, e (its edge: corner e to e+1), x, y, d }
  let best = null; for (const l of LOTS) { const rg = ringOf(l); for (let e = 0; e < rg.length; e++) { const a = rg[e], b = rg[(e + 1) % rg.length], dx = b[0] - a[0], dy = b[1] - a[1];
    const L2 = dx * dx + dy * dy, t = L2 > 1e-9 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)) : 0, px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(px - x, py - y);
    if (!best || d < best.d) best = { l, e, x: px, y: py, d }; } }
  return best; }
function krawezNa(x, y, q = krawezPkt(x, y)) {   // on a carriageway? (q: the nearest ring point) — a straight street's (CITYRUNS) or a diagonal's
  if (!q || q.d <= KRAWEZ.r) return false;   // (not a quay, a square, a park: off every lot but no road — 26.12, a ferry's passenger at its landing)
  if (CITYRUNS.some((R) => { const u = R.hz ? x : y, c = R.hz ? y : x; return u >= R.a && u <= R.b && Math.abs(c - R.c) < R.w / 2; })) return true;
  const D = typeof diagSeg === 'function' ? diagSeg(x, y) : null; return !!D && Math.abs(dgSQ(x, y, D)[1]) < D.hw; }
function krawezZejdz(p) {   // sim.js reroute: p on a carriageway — across to the kerb by the shortest way, then his ring on; false: not on one
  if (!KRAWEZ.on) return false; const q = krawezPkt(p.x, p.y); if (!krawezNa(p.x, p.y, q) || inWater(q.x, q.y)) return false;
  if (p.run === 'flee') { p.run = null; p.spd = p.pace || p.walk0 || p.spd; }   // (a flight over: his own pace again, as peds_pace.js gives a walker — never
  // the flight's slow start it kept in walk0: z169, the estate, fled into the street)
  const n = ringOf(q.l).length, dir = p.dir || 1; p.dir = dir; p.lot = q.l; p.ci = dir > 0 ? q.e : (q.e + 1) % n;   // (on reaching it: the next corner along that edge)
  request(KRAWEZ.w, p, 'cross'); p.tx = q.x; p.ty = q.y; p.cross = [q.l, p.ci]; p.back = null; p.stuck = 0; p.lastD = null; return true; }
