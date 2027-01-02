// @furki rank=1070 core
// @furki export=COPAI,copEdgeAt,copFreeExit,copSee,copAim,copRank,copBlocks,copNode,COPPAIR,copApart
// furki — MANIFEST-AI AI-B6b (§5.8, D33; D102, OWN): the police on the bots' footing. Contact: a unit (a patrol car, an officer on foot)
// within its 8 b sees you and the radio tells the rest — while somebody sees you every unit knows where you are; out of contact they drive
// to where you were last seen and the way you were going (up to 40 steps on), then search the junctions round it, each unit its own.
// Roles while they see you: the first unit chases, the others cut you off where you will be (your speed × the time to get there, ≤ 40
// steps; not within 4 b — there they chase). The roadblock's street is a blocked edge for everybody (the traffic turns away from it,
// trips.js / traffic.js through ROUTE_EXTRA), and it is put up only where you keep a way out.
const COPAI = { look: 40, near: 2, cut: 4, minV: 0.05, on: true };   // (on: false — the police of v153, for the trace's cause check)
const copNode = (i, j) => { if (!MAPCAP.city) return [VROADS[i], HROADS[j]]; const N = CITYNET.nodes.get(CITYNET.key(i, j)); return N ? [N.x, N.y] : null; };
const copNodes = () => (MAPCAP.city ? CITYNET.junctions.map((N) => [N.i, N.j]) : NODE_J.flatMap((j) => VROADS.map((_, i) => [i, j])));
const BACKD = { N: 'S', S: 'N', E: 'W', W: 'E' };
function copEdgeAt(x, y, hz) {   // the street edge a point is on: [[i, j, dir], [i2, j2, back]] (the two ways along it), or null
  for (const [i, j] of copNodes()) { const A = copNode(i, j); if (!A) continue;
    for (const [i2, j2, d] of nbrs(i, j)) { if ((d === 'E' || d === 'W') !== hz) continue; const B = copNode(i2, j2); if (!B) continue;
      const along = hz ? (x - A[0]) * (B[0] - x) : (y - A[1]) * (B[1] - y), off = hz ? Math.abs(y - A[1]) : Math.abs(x - A[0]);
      if (along > 0 && off < 0.9) return [[i, j, d], [i2, j2, BACKD[d]]]; } }
  return null; }
const copShut = (E, i, j, d) => E.some((e) => e[0] === i && e[1] === j && e[2] === d);
function copFreeExit(x, y, hz, E) {   // with the edges E blocked, from the street you are on (x, y) you still reach a junction other than its two ends
  const S = copEdgeAt(x, y, hz) || copEdgeAt(x, y, !hz); if (!S) return true; const seen = new Set(), q = [];
  for (const [i, j, d] of S) if (!copShut(E, i, j, d)) { const k = i + ',' + j; if (!seen.has(k)) { seen.add(k); q.push([i, j]); } }
  const ends = new Set(S.map(([i, j]) => i + ',' + j)); while (q.length) { const [i, j] = q.shift();
    for (const [i2, j2, d] of nbrs(i, j)) { if (copShut(E, i, j, d)) continue; const k = i2 + ',' + j2; if (seen.has(k)) continue; if (!ends.has(k)) return true; seen.add(k); q.push([i2, j2]); } }
  return false; }
function copSee(W, P, crime) {   // each step (stepPoliceFor): the radio — your last known place and speed while a unit sees you; a crime
  const me = posOf(W, P), v = P.copPrev ? [me.x - P.copPrev[0], me.y - P.copPrev[1]] : [0, 0]; if (!crime) P.copPrev = [me.x, me.y];   // is reported
  if (crime || (COPEYE.on ? copSeeEyes(W, P) : policeNear(W, me.x, me.y))) {   // where it happened (raiseWanted); Z159: through the eyes (police_eyes.js)
    P.lkp = [me.x, me.y, crime ? 0 : v[0], crime ? 0 : v[1], W.cycle]; if (COPEYE.on) copLkpMore(P); } }
const copSeen = (W, P) => !!P.lkp && P.lkp[4] === W.cycle;
const copAt = (W, P) => (COPAI.on && P.lkp && !copSeen(W, P) ? { x: P.lkp[0], y: P.lkp[1] } : posOf(W, P));   // the dispatcher's centre: new units, the far ones sent home
function copRank(W, V, P) { let k = 0; for (const U of W.veh) { if (U === V) return k; if (U.cop && U.cop.mode === 'chase' && U.state !== 'wreck' && tgt(W, U.cop) === P.id) k++; } return k; }
function copAim(W, V, P) {   // → where a unit drives (navPoint / cityNav then follow the streets to it)
  const me = posOf(W, P), K = P.lkp, cp = V.cop; if (!K || !COPAI.on) return me;
  { const sw = copSewAim(W, V, P); if (sw) return { ...me, x: sw[0], y: sw[1] }; }   // Z285 (D1450): its manhole to watch (police_sewer.js)
  if (W.cycle - K[4] <= 1) { cp.sp = null;   // (seen in the last step's police pass: the cars move before it)
    const sp = Math.hypot(K[2], K[3]), d = Math.hypot(me.x - V.st.x, me.y - V.st.y);   // seen
    if (copRank(W, V, P) > 0 && sp > COPAI.minV && d > COPAI.cut) { const t = Math.min(COPAI.look, d / Math.max(0.08, V.st.v));   // a cutter
      return { ...me, x: Math.max(1, Math.min(WW - 1, me.x + K[2] * t)), y: Math.max(1, Math.min(WH - 1, me.y + K[3] * t)) }; }
    return me; }
  const age = Math.min(COPAI.look, W.cycle - K[4] - 1), lx = Math.max(1, Math.min(WW - 1, K[0] + K[2] * age)), ly = Math.max(1, Math.min(WH - 1, K[1] + K[3] * age));
  if (!cp.sp && Math.hypot(lx - V.st.x, ly - V.st.y) > COPAI.near) return { ...me, x: lx, y: ly };   // lost: where you were heading
  if (!cp.sp || Math.hypot(cp.sp[0] - V.st.x, cp.sp[1] - V.st.y) < COPAI.near) {   // there, nobody: the junctions round it, one by one
    const J = copNodes().map(([i, j]) => copNode(i, j)).filter(Boolean).sort((a, b) => Math.hypot(a[0] - lx, a[1] - ly) - Math.hypot(b[0] - lx, b[1] - ly)).slice(0, 4);
    const held = W.veh.filter((U) => U !== V && U.cop && U.cop.sp && tgt(W, U.cop) === P.id).map((U) => U.cop.sp.join());   // (not one another unit heads for)
    let k = cp.sk == null ? copRank(W, V, P) : cp.sk + 1; for (let t = 0; t < J.length && held.includes(J[k % J.length].join()); t++) k++;
    cp.sk = k; cp.sp = J.length ? J[k % J.length] : [lx, ly]; }
  return { ...me, x: cp.sp[0], y: cp.sp[1] }; }
function copBlocks(W) {   // the blocked edges of every standing roadblock; the traffic's routes and turns keep off them
  const E = []; if (COPAI.on) for (const V of W.veh) if (V.cop && V.cop.mode === 'block' && V.cop.edge && V.state !== 'wreck') E.push(...V.cop.edge);
  W.copBlocks = E; if (MAPCAP.city) { const R = closeRoute(W, E), S = W.asph || W.works ? worksPen(W) : null;   // Z236 C2: the town's composition, with its closed streets (closures.js)
    ROUTE_EXTRA = S && R ? (i, j, d) => S(i, j, d) + R(i, j, d) : S || R; return; }   // (Z379, zport D513: and a board's fresh asphalt — surface.js worksPen)
  const base = ROUTE_EXTRA; if (E.length) ROUTE_EXTRA = (i, j, d) => (base ? base(i, j, d) : 0) + (copShut(E, i, j, d) ? 1e6 : 0); }
// Z179 (OWN, 5.12): two officers of a unit ran on exactly the same spot (out of the same door, after the same target) — one drawn on the
// other. An officer on his feet keeps 0.24 b from every other one on his level (half the gap a step; not while tackling or kneeling — the
// cuffs hold where they are). COPPAIR.on false: as before.
const COPPAIR = { on: true, sep: 0.24 };
function copApart(W, p) {
  if (!COPPAIR.on || p.mode !== 'cop' || tkOf(p)) return;
  for (const q of W.peds) { if (q === p || !q.cop || q.mode !== 'cop' || (q.lay || 0) !== (p.lay || 0) || tkOf(q)) continue;
    let dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy); if (d >= COPPAIR.sep) continue;
    if (d < 1e-6) { const s = W.peds.indexOf(p) < W.peds.indexOf(q) ? 1 : -1, a = (p.h || 0) * D2R; dx = Math.cos(a) * s; dy = -Math.sin(a) * s; d = 1; }   // side by side
    const k = (COPPAIR.sep - d) / 2 / d; [p.x, p.y] = pushOutFixed(p.x + dx * k, p.y + dy * k, 0.09); } }
