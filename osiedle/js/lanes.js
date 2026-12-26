// @furki rank=1170 core
// @furki export=LANES,laneOf,laneLead,stepLanes
// furki — MANIFEST-AI AI-T0 (D95, OWN): the lanes as an index (the step identical). A traffic car on its rails on a straight and on its
// lane's line (not pulling over, into a bay or round a queue: ai.off 0) is in the lane of its way (N, S, E, W) and its line across (its x
// for N/S, its y for E/W, to 0.05 b); s is how far along the way it is. Each lane keeps its cars sorted by s; every step the last order
// is sorted again by insertion (nearly sorted already: linear), newcomers in, leavers out. laneLead(W, V): the car ahead of V in its lane,
// at once — for IDM's leader (AI-T1), the queues of AI-T7 and the junctions of AI-T5. LANES.check (tests only): each leader against a scan
// the way targetSpeed looks ahead (along the heading, 0.25 b aside). Nothing reads it in the step yet: the traces stay.
const LANES = { q: 0.05, check: false, bad: 0, n: 0, onWay: true };   // onWay (Z169 fixes, OWN): in a lane only heading along its way — an
// ambulance steering diagonally to a call kept its ai.d and stood in a lane, its leader 18 b off the scan's (ai_t0_lanes, 4 of 198 089)
function laneOf(V) { const ai = V.ai; if (!ai || ai.arc || !ai.d || V.state === 'wreck' || ai.rejoin || ai.hit > 0 || ai.lostT || Math.abs(ai.off || 0) > 0.01
  || (ai.lc && typeof laneLc === 'function' && laneLc(ai) !== 0)   // (LANEPICK, traffic.js: moving over to another lane — in neither)
  || (LANES.onWay && Math.abs(wrap(V.st.heading - DIRS[ai.d][2])) > 1)) return null;
  return ai.d + ':' + Math.round((ai.d === 'N' || ai.d === 'S' ? V.st.x : V.st.y) / LANES.q); }
const laneS = (V) => { const d = V.ai.d; return d === 'N' ? V.st.y : d === 'S' ? -V.st.y : d === 'E' ? V.st.x : -V.st.x; };
function stepLanes(W) {   // the lists, again: last step's order of each lane, sorted by insertion
  const old = W.lanes || new Map(), now = new Map(), where = new Map();
  for (const V of W.veh) { const k = laneOf(V); if (k) where.set(V, k); }
  for (const [k, L] of old) { const keep = L.filter((V) => where.get(V) === k); if (keep.length) now.set(k, keep); }
  for (const [V, k] of where) { const L = now.get(k) || (now.set(k, []), now.get(k)); if (!L.includes(V)) L.push(V); }
  for (const L of now.values()) for (let i = 1; i < L.length; i++) { const V = L[i], s = laneS(V); let j = i - 1;
    while (j >= 0 && laneS(L[j]) > s) { L[j + 1] = L[j]; j--; } L[j + 1] = V; }
  W.lanes = now; W.laneAt = where; if (LANES.check) laneCheck(W); }
function laneLead(W, V) { const k = W.laneAt && W.laneAt.get(V); if (!k) return null; const L = W.lanes.get(k), i = L.indexOf(V); return i >= 0 && i < L.length - 1 ? L[i + 1] : null; }
function laneCheck(W) {   // tests: the list's leader against a scan ahead along the heading (rail cars on straights, 0.5 b aside)
  for (const V of W.laneAt.keys()) { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)]; let best = null, bd = Infinity;
    for (const U of W.laneAt.keys()) { if (U === V || U.ai.d !== V.ai.d) continue; const rx = U.st.x - V.st.x, ry = U.st.y - V.st.y, ahead = rx * f[0] + ry * f[1];
      if (ahead > 0 && Math.abs(rx * f[1] - ry * f[0]) < 0.5 * LANES.q * 10 && ahead < bd) { bd = ahead; best = U; } }
    LANES.n++; if (best !== laneLead(W, V)) LANES.bad++; } }
