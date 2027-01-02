// @furki rank=1346 core
// @furki export=OMIJ,omijTarget,omijCiala,omijPanika,omijBierze,omijStats
// @furki switch=OMIJ url=omij default=on z=Z303 d=D800 v=v270 — OMIJ=0: traffic drives over the dead as v266 and stands behind one lying in the road (knocked down,
// @furki switch=OMIJ — crawling, shocked) until he gets up (traffic.js targetSpeed, railStep)
// furki — Z303-r O1 (Michał 19.12, Z303: „ciała zachowywały się jak kukiełki … przejechany … jak próg zwalniający”; docs/plan-mechaniki.md §6 „Z303-r O1:
// ruch omija ciała — zachowanie kierowców ruchu”; gałąź zsz2, D800, OWN). A driver of the town's traffic sees a body or a person lying in his lane
// as an obstacle: he slows down (OMIJ.slow within OMIJ.look b of it), steers round it — to the side with room: away from the kerb past one lying
// on its side of the lane, to the kerb past one lying nearer the middle — at a crawl while he is not clear of it yet, and back into his lane once
// his rear is past it. The way round is the lane's own sideways offset (traffic.js ai.off, KERBARC's eased arc — no sideways slide on the spot):
// ai.omOff is the offset he wants. The side away from the kerb only when nothing comes in the band he moves into (an oncoming car, one in the
// next lane) — else he waits short of the body. No room either way (one lying across a one-way street's single lane, nowhere to go round): he
// waits, and after OMIJ.wait steps rolls over a dead one slowly, as before — never over one alive: for him he waits. Kerb side taken (a car in
// the kerb strip alongside, traffic.js kerbTaken) or no sideways step now (ai.mergeHold): not that side; not clear of it yet when his nose gets
// within OMIJ.near: he stops. A driver in panic — a shot or a blast heard within OMIJ.panicT steps (stim.js hear) — or fleeing (ai.flee) does not
// care about the dead: over the body as v266; one alive lying there he stops for, as v266 (traffic.js targetSpeed's people — omijBierze false),
// so in a junction's arc, a boat, a unit on its call. What lies there: the bodies of the dead (W.bodies kinds body, half, charred; not the bits,
// the ash, one up on a station's bed) and the living lying in the road (modes down, czolga, porazony — they stopped a car for good before). The
// list is made once a step (omijCiala) and kept outside the world (no field in W): the traces change only where a body lies in a lane.
// No draw from any of the world's streams.
const OMIJ = { on: CITYSW('omij', typeof FURKI_OMIJ !== 'undefined' ? FURKI_OMIJ : true), lie: new Set(['down', 'czolga', 'porazony']),
  kinds: new Set(['body', 'half', 'charred']), r: 0.14, clr: 0.1, look: 3.4, slow: 0.06, crawl: 0.035, near: 0.15, side: [-0.55, 0.85], wait: 400, panicT: 40,
  band: 4.5, behind: 0.3, hold: 1.0, stuck: 150 };
const OMIJC = { W: null, c: -1, L: [] }, OMIJN = { avoided: 0, waited: 0, stopped: 0, over: 0, panic: 0 };
function omijCiala(W) {   // the bodies and the people lying in the road this step — [x, y, r, alive] (made once a step)
  if (OMIJC.W === W && OMIJC.c === W.cycle) return OMIJC.L; const L = [];
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (OMIJ.lie.has(p.mode) && !atWater(p)) L.push([p.x, p.y, OMIJ.r, true]); }
  for (let j$0 = 0, A$0 = W.bodies || []; j$0 < A$0.length; j$0++) { const b = A$0[j$0];
    if (OMIJ.kinds.has(b.kind || 'body') && !b.z && !b.swept) L.push([b.x, b.y, b.kind === 'half' ? OMIJ.r * 0.7 : OMIJ.r, false]); }
  if (PASB.on) pasObst(W, L);   // Z286 (v275d): a crash's mess, road works, a broken-down car in the lane (pas_blok.js)
  if (SEWVAN.on) kvObst(W, L);
  if (typeof PRZEB === 'object' && PRZEB.on) przObst(W, L);   // v283 (D3107): a cat over the street (przebiegi.js)   // Z239 (v285e, D2980): a sewer crew's van and its cones in the lane (kanal_ekipa.js)
  OMIJC.W = W; OMIJC.c = W.cycle; OMIJC.L = L; return L; }
const OMIJP = { W: null, S: null, c: -1, n: -1, a: null, z: null, L: [] };   // v275l (D1970): the shots and blasts of omijPanika, sieved once while W.stim is the same
function omijPanika(W, V) {   // a driver in panic or fleeing: a shot or a blast heard lately where he is
  if (V.ai && V.ai.flee) return true; const S = W.stim; if (!(S && S.length)) return false; const M = OMIJP;
  if (M.W !== W || M.S !== S || M.c !== W.cycle || M.n !== S.length || M.a !== S[0] || M.z !== S[S.length - 1]) {   // (a push, a prune, a new step: sieved again)
    Object.assign(M, { W, S, c: W.cycle, n: S.length, a: S[0], z: S[S.length - 1] }); M.L = S.filter((q) => q.k === 'shot' || q.k === 'boom'); }   // (by kind only:
  // stim.js stimEmit moves a merged record's c and r in place — read at each call, as before)
  for (const q of M.L) if (W.cycle - q.c <= OMIJ.panicT && Math.hypot(q.x - V.st.x, q.y - V.st.y) <= q.r) return true;
  return false; }
function omijBierze(W, V) {   // traffic.js targetSpeed: one alive lying ahead is omijTarget's (round him) — else he stops the car as v266
  return OMIJ.on && MAPCAP.city && !V.svc && !V.ai.arc && !V.t.boat && !omijPanika(W, V); }
function omijFree(W, V, f, latC, far) {   // nothing in the band the car moves into (its new line latC, right-positive in its frame), from its rear to far ahead
  const sx = V.st.x, sy = V.st.y;
  for (const U of W.veh) { if (U === V || U.sinkT != null) continue; const rx = U.st.x - sx, ry = U.st.y - sy, a = rx * f[0] + ry * f[1];
    if (a < -V.t.L || a > far) continue; const l = rx * f[1] - ry * f[0];
    if (Math.abs(l - latC) < (V.t.W + U.t.W) / 2 + 0.1 && Math.abs(l) > V.t.W / 2 - 0.05) return false; }   // (one in its own line is the queue's, not the pass's)
  return true; }
// D2180 (crews.js MEDOBJ): an ambulance done with its job goes round as the traffic does — only when it can now (else a queue behind it, its turn round)
const omijUnit = (V) => MEDOBJ.on && !!V.svc && V.svc.phase === 'back' && V.svc.call.kind === 'med' && !!V.svc.base && !!V.svc.base.town;
function omijTarget(W, V, target, f) {   // traffic.js targetSpeed, after the cones: a body ahead in the lane — the speed and ai.omOff (the offset round it)
  const ai = V.ai, un = !!V.svc && omijUnit(V) && !(ai.omNo != null && W.cycle - ai.omNo < MEDOBJ.again);   // (D2180)
  if (!OMIJ.on || !MAPCAP.city || ai.arc || V.t.boat || (V.svc && !un)) { if (ai.omOff != null) ai.omOff = null; return target; }   // (a unit on its call: its own rules)
  const L = omijCiala(W); if (!L.length) { if (ai.omOff != null) { ai.omOff = null; ai.omT = 0; } return target; }
  const st = V.st, hw = V.t.W / 2, hl = V.t.L / 2, look = hl + OMIJ.look + st.v * st.v / (2 * TRAFFIC.decel); let best = null;
  for (let k = 0; k < L.length; k++) { const e = L[k], x = e[0], y = e[1], r = e[2], live = e[3], wt = e[4];   // (v283perfB: by index — no iterator a body)
    const rx = x - st.x, ry = y - st.y, a = rx * f[0] + ry * f[1]; if (a < (wt ? hl : -hl - r - OMIJ.behind) || a > look) continue;   // (D3118: a cat only
    // ahead of its nose — one by its side or under it running on stopped it dead, the queue behind it too tight: ai_t1_follow)
    const l = rx * f[1] - ry * f[0]; if (Math.abs(l) > hw + r + OMIJ.clr + 1.0) continue;   // (right-positive; beyond the widest pass: not his)
    if (apartAt(V, x, y, 0)) continue; if (!best || a < best.a) best = { a, l, r, live, wt }; }
  if (!best) { if (ai.omOff != null) { ai.omOff = null; ai.omT = 0; } return target; }
  if (omijPanika(W, V)) { OMIJN.panic++; ai.omOff = null; return target; }   // (in panic: over the dead as v266 — one alive stopped it already, targetSpeed)
  const off = ai.off || 0, need = hw + best.r + OMIJ.clr, bl = off - best.l;   // the body across the lane line, left-positive (as ai.off: + to the middle)
  if (ai.omOff == null && Math.abs(best.l) >= need) return target;   // (clear of its line already: on as before)
  const [lox, loy] = laneOff(ai.d, st.x, st.y, ai.lane), lo = Math.abs(lox || loy), mm = MEDIANS ? medMin(ai.d, st.x, st.y) : 0;   // (a one-way street's single lane:
  // on the street's line — the offset moves nothing there; a median: never onto it, as railStep)
  const c0 = OMIJ.side[0], c1 = Math.min(OMIJ.side[1], mm ? lo - mm - hw - 0.05 : OMIJ.side[1]);
  const kerb = (o) => o < off - 0.01 && kerbTaken(W, V);   // (the kerb strip alongside taken: not that way — railStep would not move it)
  // (v283 D3107: best.wt — one that runs, a cat: never round it, he waits till it is past)
  const opts = lo < 1e-6 || ai.mergeHold || best.wt ? [] : [bl + need, bl - need].filter((c) => c >= c0 - 1e-9 && c <= c1 + 1e-9 && !kerb(c))
    .sort((p, q) => Math.abs(p - off) - Math.abs(q - off));
  let c = ai.omOff != null && opts.some((o) => Math.abs(o - ai.omOff) < 0.02) ? ai.omOff : null;   // (keeps the side it took)
  if (c == null) for (const o of opts) if (o <= 0.05 || omijFree(W, V, f, -(o - off), best.a + OMIJ.band)) { c = o; break; }
  if (un && c == null) { ai.omOff = null; ai.omT = 0; return target; }   // (D2180: no way round now — the unit queues behind it as before)
  const gap = best.a - hl - best.r, brake = st.v * st.v / (2 * TRAFFIC.decel);   // its nose to the body; its stopping distance
  const under = Math.abs(best.l) < hw + best.r + 0.02;   // (in its way: not out to its side)
  if (under && gap < -0.05) return Math.min(target, OMIJ.crawl);   // (over it already — a panic just over: off it slowly, never parked on it)
  if (c == null) {   // no way round now (no room, or the other band taken): it waits short of it (room to swing out after); after OMIJ.wait over a dead one
    ai.omOff = null; ai.omT = (ai.omT || 0) + 1; if (ai.omT > OMIJ.wait && !best.live) { OMIJN.over++; return Math.min(target, OMIJ.crawl); }
    if (gap < OMIJ.hold + brake) { OMIJN.waited++; ai.waitOn = 'cialo'; return 0; } return Math.min(target, OMIJ.slow); }
  if (ai.omOff == null) OMIJN.avoided++; ai.omOff = c; const clear = Math.abs(off - c) < 0.03;
  if (under && gap < OMIJ.near + brake) {   // (not out of its way yet, its nose at it: it stops — after OMIJ.wait over a dead one)
    ai.omT = (ai.omT || 0) + 1; if (ai.omT > OMIJ.stuck && !best.live) { OMIJN.over++; return Math.min(target, OMIJ.crawl); }   // v283 (D3132): its side
    // chosen but its nose at him, it cannot swing out standing (traffic.js KERBARC: sideways only rolling) — over the dead one after OMIJ.stuck, not
    // OMIJ.wait (it stood 400 c pushing a body on at a five-arm junction's stop line, the queue behind it > 600 c: z5_ukosy)
    if (un && ai.omT > MEDOBJ.stuck) { ai.omOff = null; ai.omT = 0; ai.omNo = W.cycle; return target; }   // (D2180: not out at its nose — a queue again)
    OMIJN.stopped++; ai.waitOn = 'cialo'; return 0; }
  ai.omT = 0; return Math.min(target, clear ? OMIJ.slow : gap < 1.2 ? OMIJ.crawl : OMIJ.slow); }
function omijStats() { return { ...OMIJN }; }   // (tests: how many passes, waits, stops at it, roll-overs, panics so far)
