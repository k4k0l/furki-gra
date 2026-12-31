// @furki rank=560 core
// @furki export=PAINT,worksClosed,ASPH,`ROUTE: () => ROUTE_EXTRA`
// furki sandbox — K32 / F4 (OWN): fresh paint and the marks wheels leave. A road crew has repainted a zebra crossing on the top road
// (both junctions there have another way out, so the closure has a detour); two rows of cones close that stretch and traffic routes round it (signposted works). Knock the cones over and the road is
// open again: cars drive through the wet paint and spread it on their tyres — coloured tracks that show every turn and skid and fade.
// (The surface layer is kept as a list of marks; a cell grid comes when something needs to read it back, e.g. concrete in K35.)
const PAINT = { dry: 6000, load: 1, decay: 0.985, every: 2, fade: 9000, max: 1400, gapOpen: 2 };
function placeWorks(W) {
  const x = ROAD + PX + LOTW / 2, y0 = NY * PY, y1 = NY * PY + ROAD, w = 0.9;   // mid-block on the top road, between junctions (1,3) and (2,3)
  W.works = { x0: x - w / 2, x1: x + w / 2, y0, y1, edge: [[1, NY, 'E'], [2, NY, 'W']], wetT: PAINT.dry, closed: true, cones: [], col: [245, 236, 214] };
  for (const cx of [x - w / 2 - 0.35, x + w / 2 + 0.35]) for (let k = 0; k < 5; k++) { const c = addProp(W, 'cone', cx, y0 + 0.35 + k * 0.58); c.block = true; W.works.cones.push({ c, x: c.x, y: c.y }); }   // these close the road (traffic stops at them)
  W.marks = [];
}
const coneUp = (q) => !q.c.gone && !q.c.down;
function laneShut(W, dir) {   // a lane is shut while a standing cone stands in its track (|lateral| < 0.45 from the lane line)
  const Wk = W.works, y = HROADS[NY] + laneOff(dir)[1]; return Wk.cones.some((q) => coneUp(q) && Math.abs(q.c.y - y) < 0.45 && q.c.x > Wk.x0 - 0.6 && q.c.x < Wk.x1 + 0.6);
}
function worksClosed(W) { const Wk = W.works; if (!Wk) return false; Wk.shut = { E: laneShut(W, 'E'), W: laneShut(W, 'W') }; return Wk.shut.E && Wk.shut.W; }   // both lanes shut = closed
let ROUTE_EXTRA = null;   // routing cost from the current world's closures (set every cycle)
// Z379 (zport, D513, measured: on the zatoka every route's search asked the cones for each edge it tried — +7 % of a town step): on a board's kit
// the shut edges are taken once when the cost is made (each step: stepSurface, the town's composition — police_ai.js copBlocks), the estate as before
const KITPEN = new WeakMap();   // zcost (v252): a lane's cost made once (W.asph.edge → it), not twice a step — the same numbers, read from the same list
const kitPen = (W) => { const A = W.asph, E = A && asphShut(W) ? A.edge : []; if (!E.length) return null; let f = KITPEN.get(E);
  if (!f) KITPEN.set(E, (f = (i, j, dir) => { for (const e of E) if (e[0] === i && e[1] === j && e[2] === dir) return 1e6; return 0; })); return f; };
const worksPen = (W) => KIT && !W.works ? kitPen(W) : (i, j, dir) => ((W.works && W.works.wetT > 0 && W.works.shut && W.works.shut[dir] && W.works.edge.some(([a, b, d]) => a === i && b === j && d === dir)) || (asphShut(W) && W.asph.edge.some(([a, b, d]) => a === i && b === j && d === dir)) ? 1e6 : 0);   // K32 paint, K33 asphalt   // per direction: knock the cones out of one lane and that way is open
function stepSurface(W) {
  const Wk = W.works; ROUTE_EXTRA = Wk || W.asph ? worksPen(W) : null; stepAsphalt(W); if (!Wk) return;
  const was = Wk.shut ? Wk.shut.E && Wk.shut.W : true; Wk.closed = Wk.wetT > 0 && worksClosed(W); if (was && Wk.wetT > 0 && !(Wk.shut.E && Wk.shut.W)) event(W, 'hit', 'pachołki strącone — przejazd przez świeżą farbę otwarty, smugi na pół miasta');
  if (Wk.wetT > 0) Wk.wetT--;
  if (Wk.wetT === 0 && !Wk.done) { Wk.done = true; for (const q of Wk.cones) q.c.gone = true; event(W, 'door', 'farba wyschła — ekipa zabrała pachołki'); }   // the works are over
  for (const V of W.veh) {
    if (V.sinkT != null || V.air) continue; const st = V.st;
    // Z75: its own field ('paint' is the body colour from the paint shop — a number there drew a black car)
    if (Wk.wetT > 0 && st.x > Wk.x0 && st.x < Wk.x1 && st.y > Wk.y0 && st.y < Wk.y1 && st.v > 0.01) { if (!V.tyrePaint) event(W, 'hit', `${V.t.name.split(' ')[0]} wjechało w świeżą farbę`);
      V.tyrePaint = PAINT.load; }
    if (V.tyrePaint > 0.05 && st.v > 0.005) { V.tyrePaint *= PAINT.decay;
      if (W.cycle % PAINT.every === 0) { const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = V.t.L * 0.32, hw = V.t.W * 0.42;
        for (const s of [-1, 1]) W.marks.push({ x: st.x - f[0] * hl + r[0] * s * hw, y: st.y - f[1] * hl + r[1] * s * hw, a: V.tyrePaint, t: W.cycle, h: st.heading,
          slip: Math.abs(wrap(st.heading - st.phi)) > 8 }); } }
  }
  if (W.marks.length > PAINT.max) W.marks.splice(0, W.marks.length - PAINT.max);
}
// K33 (OWN): fresh asphalt and the road roller. One lane of the road north of the river (between junctions (2,2) and (3,2), eastbound)
// is soft: cones shut that lane only, the other way runs as usual. Wheels on the soft patch leave ruts; the roller goes up and down
// its lane and its drums smooth exactly the strip they roll over. Take the roller and you smooth (or you rut it up with a car).
const ASPH = { soft: 30000, rutEvery: 3, maxRuts: 900, rollV: 0.03, drum: 0.32, stick: 0.6 };   // stick (OWN, Z55): speed kept per cycle on the soft patch
function placeAsphalt(W) {
  const y = HROADS[RIVER.row + 1] + laneOff('E')[1], x0 = VROADS[0] + ROAD / 2 + 1.2, x1 = VROADS[1] - ROAD / 2 - 1.2;   // v63 (D23): between streets 0 and 1 —
  // east of junction (2,2) a shut lane now closed the whole 20 b edge under the viaduct, the only east–west link there (queues of 600+ c)
  W.asph = { x0, x1, y0: y - 0.75, y1: y + 0.75, y, softT: ASPH.soft, edge: [[0, RIVER.row + 1, 'E']], cones: [] }; W.ruts = [];
  for (const cx of [x0 - 0.4, x1 + 0.4]) for (const dy of [-0.3, 0.3]) { const c = addProp(W, 'cone', cx, y + dy); c.block = true; W.asph.cones.push({ c }); }
  const R = { uid: W.nextUid++, id: 'ROLLER', t: VT.ROLLER, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: x0 + 0.7, y, w: 0 }, dmg: 0, state: 'ok', roller: { dir: 1 } };
  W.veh.push(R);
}
const asphShut = (W) => !!W.asph && W.asph.softT > 0 && W.asph.cones.some((q) => !q.c.gone && !q.c.down && Math.abs(q.c.y - W.asph.y) < 0.45);
function rollerControl(W, V) {   // the crew drives it up and down the soft lane, slowly
  const A = W.asph, r = V.roller; if (!A || A.softT <= 0) return { throttle: 0, brake: 1, steer: 0, back: 0 };
  if (r.dir > 0 && V.st.x > A.x1 - 0.6) r.dir = -1; else if (r.dir < 0 && V.st.x < A.x0 + 0.6) r.dir = 1;
  const v = signedV(V.st), want = r.dir * ASPH.rollV, e = wrap(90 - V.st.heading), steer = clamp(r.dir * (e / 20 - 2 * (A.y - V.st.y)), -1, 1);   // reversing turns the other way
  return { throttle: r.dir > 0 && v < want ? 1 : 0, back: r.dir < 0 && v > want ? 1 : 0, brake: Math.abs(v) > ASPH.rollV * 1.3 ? 1 : 0, steer };
}
function stepAsphalt(W) {
  const A = W.asph; if (!A || !kitNear(W, 'surface')) return; if (A.softT > 0) A.softT--;   // (Z379: a board's soft lane far from everyone stands still — kit_town.js)
  if (A.softT === 0 && !A.done) { A.done = true; for (const q of A.cones) q.c.gone = true;    // hard now: cones and the roller go home
    vehRemove(W, W.veh.filter((V) => V.roller), 'roller'); event(W, 'door', 'asfalt stwardniał — walec zjechał, pachołki zabrane'); }
  for (const V of W.veh) {
    if (V.sinkT != null || V.air) continue; const st = V.st, a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], rt = [Math.cos(a), -Math.sin(a)];
    if (V.t.roller) { for (const end of [1, -1]) { const cx = st.x + f[0] * end * (V.t.L / 2 - 0.12), cy = st.y + f[1] * end * (V.t.L / 2 - 0.12);   // both drums press the strip they roll over
        W.ruts = W.ruts.filter((m) => { const rx = m.x - cx, ry = m.y - cy; return Math.abs(rx * f[0] + ry * f[1]) > ASPH.drum / 2 || Math.abs(rx * rt[0] + ry * rt[1]) > V.t.W / 2; }); } continue; }
    if (A.softT > 0 && st.x > A.x0 && st.x < A.x1 && st.y > A.y0 && st.y < A.y1 && st.v > 0.01 && W.cycle % ASPH.rutEvery === 0) {   // wheels sink in
      for (const s of [-1, 1]) W.ruts.push({ x: st.x - f[0] * V.t.L * 0.3 + rt[0] * s * V.t.W * 0.4, y: st.y - f[1] * V.t.L * 0.3 + rt[1] * s * V.t.W * 0.4, h: st.heading }); }
    // Z55: fresh asphalt grabs the wheels — a car crawls (≈ 0.04 b/c at full throttle)
    if (A.softT > 0 && st.x > A.x0 && st.x < A.x1 && st.y > A.y0 && st.y < A.y1) { st.v *= ASPH.stick; st.spin = 0; }
  }
  if (W.ruts.length > ASPH.maxRuts) W.ruts.splice(0, W.ruts.length - ASPH.maxRuts);
}

