// @furki rank=1381 core
// @furki export=OBCH,obchStats
// @furki switch=OBCH url=obejscie default=on z=Z124 d=D2880,D2881 v=v284 — OBCH=0: samotny uciekinier na chodniku wbiega w drzewo albo róg budynku
// @furki switch=OBCH — na swojej linii i stoi w miejscu, aż minie panika (jak v280)
// furki — v284 (D2880–D2881, OWN; found by v281d while it tested the escape paths: v280's lone runner along the pavement, oslona.js D2101, runs
// corner to corner on his block's ring — the pavement's middle line — and the town's trees stand on that very line, a few by a building's
// corner; runTo takes him straight at the trunk, pushOutFixed shoves him straight back, and he treads on the spot till his panic is over).
// Measured before (experiments/v284_obejscie_test.mjs, 16 seeds × 12 runners): on the bay board about a third of the pavement runners stuck
// for 20 steps or more. Now: a pavement runner's step (oslona.js oslPanic, wrapped here — the module is not edited) that took him less than
// OBCH.prog of his step nearer his corner is taken again sideways — OBCH.ang off the line to his corner, the side towards his block's middle
// first (off the kerb, away from the cars; the other side only when that one is a wall, water or the carriageway); the side he slid by is kept
// while the obstacle lasts (no dithering left–right), forgotten once he runs free. He slides round the trunk and goes on to his corner. Never onto
// a carriageway (krawez.js krawezNa) or into water: then he stays as before. Cost: nothing for a runner running free; a blocked one tries ≤ 4
// points (pushOutFixed each). No random draw, the same on every machine.
const OBCH = { on: OSL.on && CITYSW('obejscie', typeof FURKI_OBCH !== 'undefined' ? FURKI_OBCH : true), prog: 0.3, ang: [55, 90], min: 0.45, r: 0.09, crossR: 6, crossL: 7 };
const OBCHN = { slide: 0, held: 0 };
const obchTarget = (o) => (o.over ? [o.over.x, o.over.y] : ringOf(o.l)[o.ci]);   // where his pavement run takes him now (oslona.js oslPanic's tx, ty)
function obchSlide(W, p, o, x0, y0, t) {   // the step again, sideways round what stopped him → true when he moved
  const d0 = Math.hypot(t[0] - x0, t[1] - y0) || 1, ux = (t[0] - x0) / d0, uy = (t[1] - y0) / d0, v = REACT2.panicV, l = o.over ? null : o.l;
  const mid = l ? [(l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2] : [x0, y0], inner = Math.sign(ux * (mid[1] - y0) - uy * (mid[0] - x0)) || 1;   // (+1: his block's middle on the
  // side a positive turn below takes him)
  const sides = o.obs ? [o.obs, -o.obs] : [inner, -inner];
  for (const s of sides) for (const a of OBCH.ang) { const r = a * D2R * s, c = Math.cos(r), sn = Math.sin(r), dx = ux * c - uy * sn, dy = ux * sn + uy * c;
    const [qx, qy] = pushOutFixed(x0 + dx * v, y0 + dy * v, OBCH.r), moved = Math.hypot(qx - x0, qy - y0);
    if (moved < OBCH.min * v || inWater(qx, qy) || krawezNa(qx, qy)) continue;
    p.x = qx; p.y = qy; p.h = Math.atan2(dx, dy) / D2R; o.obs = s; OBCHN.slide++; return true; }
  OBCHN.held++; return false; }
if (OBCH.on && typeof oslPanic === 'function') { const osl0 = oslPanic;
  oslPanic = function (W, p) {   // oslona.js oslPanic, then: a pavement runner who hardly moved nearer his corner slides round the obstacle
    const o = p.osl, own = !!o && o.k === 'chodnik' && o.f === p.from, x0 = p.x, y0 = p.y, t = own ? obchTarget(o) : null, r = osl0(W, p);
    if (!r || !t || p.osl !== o || p.mode !== 'panic') return r;
    const d0 = Math.hypot(t[0] - x0, t[1] - y0), d1 = Math.hypot(t[0] - p.x, t[1] - p.y);
    if (d0 <= OSL.arrive + REACT2.panicV || d0 - d1 >= OBCH.prog * REACT2.panicV) { if (d0 - d1 >= 0.8 * REACT2.panicV) o.obs = 0; return r; }   // (free again: the side
    // forgotten)
    obchSlide(W, p, o, x0, y0, t); return r; }; }
const obchStats = () => ({ ...OBCHN });   // (tests: how many sideways steps, how many found no way)
