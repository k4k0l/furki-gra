// @furki rank=805 core
// @furki export=RAILFIX,stepRailFix,railFixSpot
// @furki switch=RAILFIX url=railfix default=on z=Z305 d=D437 v=v246 — RAILFIX=0: a smashed barrier arm stays broken for good (no call, no crew):
// @furki switch=RAILFIX — as zkolej2
// furki — Z305 K3 (D433 (4) planned it, D437, OWN): a smashed half-barrier (railx.js armHit, W.railx.bm) is mended. Until then the crossing
// works with its lights only (as ever: a broken arm holds nobody). RAILFIX.call steps after the smash the crossing becomes a call of the
// town's services (services.js addCall, kind 'rail'): its unit is the town's own kind — the crew's small van (cement.js VT.CREW) born on a lane out of
// everyone's sight and driving there (services_town.js townUnit), stopping by the kerb RAILFIX.lane b before the track in the lane the arm
// closes (the call's spot; the stop a little before it). On the job two of the crew in orange vests (cement.js crewman) get out, walk to the
// arm's post, put two cones by it on the verge and work RAILFIX.fix steps; then the arm is whole again (its bit back to 0, its bits gone off
// the road; a guest gets it in `rx`), the cones go, the crew walks back in and the van drives off as traffic. The crew killed or never there:
// the job is given up, a new call comes RAILFIX.call steps later. Off the board's services (SVC2 off) nothing comes. Nothing here draws a
// number but the crew's colours (newPed).
const RAILFIX = { on: CITYSW('railfix', typeof FURKI_RAILFIX !== 'undefined' ? FURKI_RAILFIX : true), call: 300, every: 25, lane: 6, work: 3000, fix: 240, walk: 500,
  back: 400, crew: 2 };   // call: the steps from the smash to the call; lane: how far before the track's middle the call's spot is (a passing patrol stops 4 b
// round a call: never on the track); work: the van's job's length at most (it ends when the crew is back in); fix: the steps at the post; walk, back:
// the most steps the crew walks there and back
if (RAILFIX.on && typeof SVC2 !== 'undefined' && typeof RAILW !== 'undefined' && RAILW) { SVC2.veh.rail = 'CREW'; SVC.work.rail = RAILFIX.work;   // (the crew's
  // van: cement.js VT.CREW, the estate's pavement crew's — a type of its own would share „dostawczak” with VAN, view_msgs.js vehNamed)
  TOWNBASE.rail = { kind: 'rail', town: true, name: '' }; }   // (services_town.js: a call's kind, its van and its base — none in the town)
function railFixSpot(b) {   // arm b (crossing b >> 1, arm b & 1): its call's spot (on the arm's side, RAILFIX.lane b before the track along its approach lane), its
  // post's place for the crew and the cones' places
  const X = RAILW.xs[b >> 1], A = xingArms(X).find((q) => q.k === (b & 1)), sg = A.sg, side = X.hz ? -sg : sg, out = X.c + side * (X.w / 2 + 0.55);
  const P = (u, c) => (X.hz ? [u, c] : [c, u]), at = P(X.u - sg * RAILFIX.lane, X.c + side * (X.w / 2 + 0.3));
  return { X, A, call: at, post: P(X.u - sg * (RAILXC.bed + RAILXC.stopQ * 0.6), out), cones: [P(X.u - sg * 1.0, out), P(X.u - sg * 2.1, out)] }; }   // (off the bed)
function stepRailFix(W) {   // railx.js stepRailX: the calls for smashed arms, the crews at work, the arms mended
  if (!RAILFIX.on || !RAILW || typeof SVC2 === 'undefined' || !SVC2.on || !W.calls) return; const X = W.railx; if (!X.fix) X.fix = {};
  for (let b = 0; b < 2 * RAILW.xs.length; b++) { if (!((X.bm >> b) & 1)) { delete X.fix[b]; continue; } const J = X.fix[b] || (X.fix[b] = { b, c0: W.cycle });
    if (W.cycle - J.c0 >= RAILFIX.call && W.cycle % RAILFIX.every === 0 && (!J.call || J.call.done)) { const c = addCall(W, 'rail', ...railFixSpot(b).call, J);
      if (c) { J.call = c; event(W, 'door', `złamana rogatka — ${RAILW.xs[b >> 1].name}, jedzie ekipa kolejowa`); } } }
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    const S = V.svc; if (!S || !S.call || S.call.kind !== 'rail' || S.phase !== 'work' || !V.ai) continue; fixWork(W, V, S); } }
function fixWork(W, V, S) {   // the crew's job by van V: out, to the post, the cones, the work, the arm whole, back in
  const J = S.call.ref, b = J.b, F = S.rf || (S.rf = fixStart(W, V, b)), live = F.crew.filter((p) => W.peds.includes(p) && p.mode === 'crewman'), door = doorOfBus(V);
  if (F.k !== 'end') S.workT = Math.max(S.workT, 2);
  if (F.k === 'go') { F.t++; if (!live.length) { fixQuit(W, F, J); return; }
    if (live.some((p) => Math.hypot(p.x - F.job.x, p.y - F.job.y) < 0.4) || F.t > RAILFIX.walk) { F.k = 'fix'; F.t = RAILFIX.fix; } return; }
  if (F.k === 'fix') { if (!live.length) { fixQuit(W, F, J); return; } if (--F.t > 0) return;
    const R = W.railx, Q = RAILW.xs[b >> 1]; R.bm &= ~(1 << b); R.br = R.br.filter((B) => B.i * 2 + B.k !== b); R.fixC = W.cycle; delete R.fix[b];
    event(W, 'door', `ekipa kolejowa naprawiła rogatkę — ${Q.name}`); for (const q of F.cones) q.gone = true;
    for (const p of live) p.job = { x: door[0], y: door[1] }; F.k = 'back'; F.t = 0; return; }
  if (F.k === 'back') { F.t++; for (const p of live) { p.job = { x: door[0], y: door[1] }; if (Math.hypot(p.x - door[0], p.y - door[1]) < 0.4 || F.t > RAILFIX.back) { p.crew = null;
      request(W, p, 'gone'); } }
    if (!F.crew.some((p) => W.peds.includes(p) && p.mode === 'crewman')) { F.k = 'end'; S.workT = 1; } return; }
  if (F.k === 'end') S.workT = Math.min(S.workT, 1); }
function fixStart(W, V, b) {   // the crew out of the van's kerb-side door, the cones by the post
  const G = railFixSpot(b), [dx, dy] = doorOfBus(V), job = { x: G.post[0], y: G.post[1] };
  const h = V.st.heading * D2R, crew = Array.from({ length: RAILFIX.crew }, (_, i) => { const u = (i - 0.5) * 0.3;   // side by side along the van
    const [x, y] = pushOutCircle(dx + Math.sin(h) * u, dy + Math.cos(h) * u, 0.09, { veh: [] });
    const p = newPed(W, x, y, 'crewman'); p.job = job; p.crew = 'crewman'; p.road = true; p.rfix = true; return p; });   // rfix: never culled far from players (sim.js cityPeds)
  event(W, 'door', `${V.t.name} na miejscu — ekipa idzie do rogatki (${RAILW.xs[b >> 1].name})`);
  return { k: 'go', t: 0, job, crew, cones: G.cones.map(([x, y]) => addProp(W, 'cone', ...freeSpot(x, y, PROP.cone.r))) }; }
function fixQuit(W, F, J) {   // the crew gone (killed, run off): the job given up, the cones off; a new call later
  for (const q of F.cones) q.gone = true; F.k = 'end'; J.c0 = W.cycle; J.call = null; }
