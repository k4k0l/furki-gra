// @furki rank=480 core
// @furki export=PREDJ,MISJUDGE,JX,jxZone,jxMove,jxNode,jxAt,jxAlong
// @furki switch=PREDJ url=predj default=on z=Z300 d=D242,D243 v=v237 — PREDJ=0: a town junction's box exclusive again (zjq: one turner, or the straight cars of one axis; jx_zones.js)
// @furki switch=MISJUDGE url=misjudge default=on z=Z300 d=D242,D243 v=v237 — MISJUDGE=0: no mistakes
// furki — Z300 (Michał 19.12: „patrząc po jego prędkości nie czekam aż zjedzie ze skrzyżowania - RUSZAM … szczyptę losowości niektóre pojazdy
// będą się mylić … i będzie dochodziło do kraks!”; D242, D243, OWN; design: docs/design/ruch-skrzyzowania.md, SUMO jmAdvance / impatience /
// jmIgnoreFoeProb). PREDJ — a town junction's box is no longer one car's (or one axis's) alone. Every way through it (from its stop line, along
// the lane, the arc of its turn, to the box's far edge: diag_lock.js dlkPath) meets every other way in a conflict zone or never (the two lines
// nearer than the cars' half widths and JX.m). A car that would go (its light, the queue JQUEUE, its exit: traffic.js targetSpeed) goes when,
// for every car already committed to the box (the lock's holders) whose way meets its own, its own front reaches the zone no sooner than the
// other's rear leaves it plus its driver's gap g (cycles): it looks at the other's speed and goes while the other is still in the box. The
// committed car keeps watching: an earlier committed car whose window comes to overlap its own, or any committed car's
// body in their zone, stops it short of the zone while it still can (it never waits on a car committed after it: no cycle — deadlock free).
// The driver (traits.js drvOf, drvmind.js ARCH): g shorter for a Seba and a taxi, longer for a retiree, shorter with aggression and with
// waiting (patience). MISJUDGE — one counter draw an encounter (rnd.js h32, RND.JX: the car, the other, the cycle it first looked): rarely
// a wrong read of the other's way (straight for a turn, a turn for straight), more rarely a blink (the other unseen), and a small error of the
// other's speed. A mistake that changes the decision is written to W.jxLog and the driver does not see the other for a while (its look
// ahead in traffic.js too), and the other, who did not expect it, sees it tau cycles late (8–20) — a real crash may follow, and the chain
// after one (collide.js knock, the hazard lights, gawkers, the tow) as for any.
// Town junctions only (MAPCAP.townTraffic), not a curve's (J.bend), not a diagonal's mouth (J.dg, diag_lock.js DLK). Off in the address
// (predj 0) or in a headless core (build_core.sh PREDJ=0): the exclusive box of zjq, every step as before; misjudge 0 (MISJUDGE=0): no mistakes.
const PREDJ = { on: MAPCAP.townTraffic && (typeof CITYSW === 'function' ? CITYSW('predj', typeof FURKI_PREDJ !== 'undefined' ? FURKI_PREDJ : true) : true) };
const MISJUDGE = { on: PREDJ.on && (typeof CITYSW === 'function' ? CITYSW('misjudge', typeof FURKI_MISJUDGE !== 'undefined' ? FURKI_MISJUDGE : true) : true),
  mis: 1 / 25, blink: 1 / 150, eps: 0.08, epsAgg: 0.15, blindMis: 50, blindBlink: 70, log: 200 };   // (per encounter that matters; tuned on 16 seeds, D243)
const JX = { m: 0.3, step: 0.25, g: 8, gMin: 2, pat0: 200, pat1: 600, aFoe: 0.009, vMe: 0.12, stand: 2, tau: [8, 20], who: null, pend: null,
  arch: { commuter: 1, taxi: 0.7, delivery: 1, retiree: 1.5, seba: 0.55 }, path: new Map(), prof: new Map(), cap: { path: 400, prof: 1500 } };
// Z231 (D425): both memos bounded (diag_lock.js memoCap) — kept for the whole game they filled junction by junction (soak 8 seats, miasto,
// 30 game min: path 2849 ways = 6 MB, prof 5567 pairs = 2 MB, still growing); pure functions of the town's fixed geometry (stop lines, lanes,
// turn arcs): a way computed again is the same number for number — the game does not change.
RND.JX = RND.JX || 8;   // (rnd.js: a stream of its own)
const jxAt = (J) => PREDJ.on && !!J && !J.bend && !J.dg && !(typeof DLK !== 'undefined' && DLK.on && DLK.at.has(J.i + ',' + J.j));
const JXNODE = new Map();   // zwyd: jxNode's answers by key (the net never changes after the build: the same node, no split a call)
const jxNode = (key) => { let N = JXNODE.get(key); if (N !== undefined || JXNODE.has(key)) return N; const [i, j] = key.split(',').map(Number);
  N = typeof CITYNET !== 'undefined' && CITYNET ? CITYNET.nodes.get(CITYNET.key(i, j)) : null; JXNODE.set(key, N); return N; };
const jxUturn = (mv) => !mv || mv[1] === BACK[mv[0]] || !!DGDIR[mv[0]] || !!DGDIR[mv[1]];   // (a U-turn, a diagonal's way: the box alone, as before)
function jxMove(V) {   // V's way through its junction [from, to, lane, bus] — the one it committed to once on its arc or past it
  const ai = V.ai, L = ai.lock; if (L && L.mv && (ai.arc || ai.d !== L.mv[0])) return L.mv;
  return [ai.d, ai.turn || ai.d, ai.lane || 0, !!V.t.bus]; }
function jxPath(N, mv) {   // { P: points JX.step apart from the stop line to the far edge, s: the way along them } (cached a junction and way)
  return memoCap(JX.path, N.i + ',' + N.j + ':' + mv.join(','), JX.cap.path, () => jxPath0(N, mv)); }
function jxPath0(N, mv) { const P = [];
  const [d, e, lane, bus] = mv, a = DIRS[d], b = DIRS[e], s0 = stopBox(N, d), s1 = stopBox(N, BACK[e]), h = JX.step;
  if (d === e) { const [ox, oy] = laneOff(d, N.x - a[0] * 3, N.y - a[1] * 3, lane); for (let t = -s0; t <= s1 + 1e-6; t += h) P.push([N.x + ox + a[0] * t, N.y + oy + a[1] * t]); }
  else { const A = planTurn(N, d, e, bus, lane), back = (N.x - A.S[0]) * a[0] + (N.y - A.S[1]) * a[1];
    for (let t = s0 - back; t > 0; t -= h) P.push([A.S[0] - a[0] * t, A.S[1] - a[1] * t]);
    const n = Math.max(2, Math.ceil(Math.abs(A.sweep) * A.R / h)); for (let j = 0; j <= n; j++) { const g = A.a0 + A.sweep * j / n; P.push([A.C[0] + Math.sin(g) * A.R, A.C[1] + Math.cos(g) * A.R]); }
    for (let t = h; (A.E[0] + b[0] * t - N.x) * b[0] + (A.E[1] + b[1] * t - N.y) * b[1] <= s1 + 1e-6; t += h) P.push([A.E[0] + b[0] * t, A.E[1] + b[1] * t]); }
  const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, s }; }
function jxProf(N, ma, mb) {   // for each point of way ma the least distance to way mb (null: one follows the other on one way from one lane — no zone)
  return memoCap(JX.prof, N.i + ',' + N.j + ':' + ma.join(',') + '|' + mb.join(','), JX.cap.prof, () => jxProf0(N, ma, mb)); }
function jxProf0(N, ma, mb) { const A = jxPath(N, ma).P, B = jxPath(N, mb).P; let g = null;
  if (!(ma[0] === mb[0] && ma[1] === mb[1] && A.length && B.length && Math.hypot(A[0][0] - B[0][0], A[0][1] - B[0][1]) < 0.1))
    g = A.map((p) => { let m = Infinity; for (let j$0 = 0, A$0 = B; j$0 < A$0.length; j$0++) { const q = A$0[j$0]; m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); } return m; });
  return g; }
function jxZone(N, ma, mb, wa, wb) {   // the conflict zone of way ma with way mb on ma: [from, to] along ma (b), or null — never near
  if (jxUturn(ma) || jxUturn(mb)) return [-Infinity, Infinity]; const g = jxProf(N, ma, mb); if (!g) return null;
  const s = jxPath(N, ma).s, lim = (wa + wb) / 2 + JX.m; let a = -1, z = -1; for (let i = 0; i < g.length; i++) if (g[i] < lim) { if (a < 0) a = i; z = i; }
  return a < 0 ? null : [s[a] - JX.step / 2, s[z] + JX.step / 2]; }   // (a merge into one exit: to the far edge — past it the look ahead's and IDM's)
const jxSnapOf = (W, U) => { const S = typeof IDM_S !== 'undefined' ? IDM_S.get(W) : null, q = S && S.get(U); return q ? [q[0], q[1], q[2]] : [U.st.x, U.st.y, U.st.v]; };
function jxAlong(N, mv, U, x, y) {   // U's middle along its way (b; before the stop line < 0), or null off it
  const { P, s } = jxPath(N, mv), [dx, dy] = DIRS[mv[0]];
  if (!U.ai.arc && U.ai.d === mv[0] && (P[0][0] - x) * dx + (P[0][1] - y) * dy > 0) return -((P[0][0] - x) * dx + (P[0][1] - y) * dy);
  let k = 0, d = Infinity; for (let i = 0; i < P.length; i++) { const e = Math.hypot(P[i][0] - x, P[i][1] - y); if (e < d) { d = e; k = i; } }
  if (d <= 1) return s[k]; const [ex, ey] = DIRS[mv[1]], last = P[P.length - 1];
  return !U.ai.arc && U.ai.d === mv[1] && (x - last[0]) * ex + (y - last[1]) * ey > 0 ? s[s.length - 1] + (x - last[0]) * ex + (y - last[1]) * ey : null; }
function jxReach(ds, v, a, vmax) {   // cycles to cover ds from speed v, gaining a a cycle up to vmax
  if (ds <= 0) return 0; v = Math.max(0, v); if (v >= vmax) return ds / Math.max(1e-6, vmax); const sa = (vmax * vmax - v * v) / (2 * a);
  return ds <= sa ? (-v + Math.sqrt(v * v + 2 * a * ds)) / a : (vmax - v) / a + (ds - sa) / vmax; }
function jxOut(W, N, H, mv, z, vk = 1) {   // when H's rear leaves zone z of its way (cycles from now; Infinity: it stands waiting, or off its way)
  if (!z) return 0; const [x, y, v0] = jxSnapOf(W, H), c = jxAlong(N, mv, H, x, y); if (c == null) return Infinity; const rear = c - H.t.L / 2;
  if (rear >= z[1]) return 0; const v = v0 * vk; if (v < 0.01 && (H.ai.stopT || 0) > JX.stand) return Infinity;
  return jxReach(z[1] - rear, v, JX.aFoe, Math.max(v, TRAFFIC.approach)); }
function jxIn(N, mv, V, z) {   // when V's front reaches zone z of its way, as soon as it can (cycles from now)
  const c = jxAlong(N, mv, V, V.st.x, V.st.y); if (c == null) return 0; const v = V.st.v;
  return jxReach(z[0] - (c + V.t.L / 2), v, TRAFFIC.accel, Math.max(v, JX.vMe)); }
const jxInside = (W, N, mv, U, z) => { if (!z) return false; const [x, y] = jxSnapOf(W, U), c = jxAlong(N, mv, U, x, y); return c != null && c + U.t.L / 2 > z[0] && c - U.t.L / 2 < z[1]; };
function jxDrv(W, V) {   // V's gap (cycles): drvOf / ARCH, its wait at the line (patience)
  const D = V.ai.drv || {}, agg = D.aggression ?? 0.5, pat = D.patience ?? 0.5, q = V.ai.jq, wait = q ? W.cycle - q.c0 : V.ai.stopT || 0;
  const imp = Math.max(0.5, 1 - Math.max(0, wait) / (JX.pat0 + JX.pat1 * pat));
  return { g: Math.max(JX.gMin, JX.g * (JX.arch[D.arch] || 1) * (1.3 - 0.6 * agg) * imp), agg }; }
function jxEnc(W, V, H) {   // MISJUDGE: one draw an encounter → { kind: 'ok' | 'misread' | 'blink', eps } — the same all through it (no flicker)
  if (!MISJUDGE.on || !V.ai.drv) return { kind: 'ok', eps: 0 }; const agg = V.ai.drv.aggression ?? 0.5, c = V.ai.jxE ? V.ai.jxE.c : W.cycle, M = W.jxMis || MISJUDGE;   // (W.jxMis: a scene's odds)
  const h = h32(W.seed | 0, V.uid | 0, H.uid | 0, RND.JX, c | 0), u = u01(h), e = (u01(h32(h, 1)) + u01(h32(h, 2)) - 1) * (MISJUDGE.eps + MISJUDGE.epsAgg * agg);
  return { kind: u < M.blink ? 'blink' : u < M.blink + M.mis * (0.5 + agg) ? 'misread' : 'ok', eps: e }; }
const jxAlt = (mv) => (mv[0] === mv[1] ? [mv[0], RIGHT_OF[mv[0]], mv[2], mv[3]] : [mv[0], mv[0], mv[2], mv[3]]);   // the way it is misread as
function jxFits(W, N, V, mv, H, hm, g) {   // V may go now as far as H goes: no zone, or V there only after H has left it and g more
  const z = jxZone(N, mv, hm, V.t.W, H.t.W); if (!z) return true; const zh = jxZone(N, hm, mv, H.t.W, V.t.W);
  if (z[0] === -Infinity) return false; return jxIn(N, mv, V, z) >= jxOut(W, N, H, hm, zh) + g; }
const jxBlindTo = (W, V, U) => !!V.ai && ((!!V.ai.jxB && V.ai.jxB.u === U.uid && W.cycle < V.ai.jxB.until)
  || (!!V.ai.jxS && V.ai.jxS.u === U.uid && W.cycle < V.ai.jxS.until));   // traffic.js: its look ahead misses U (its mistake, or the other's surprise)
function jxMistake(W, V, H, N, kind, blind) {   // a mistake that changed the decision, when V commits: the log, the other unseen for a while
  if (!jxBlindTo(W, V, H)) { (W.jxLog || (W.jxLog = [])).push({ c: W.cycle, uid: V.uid, foe: H.uid, kind, at: N.i + ',' + N.j });
    if (W.jxLog.length > MISJUDGE.log) W.jxLog.shift(); }
  if (!blind) return; V.ai.jxB = { u: H.uid, until: W.cycle + blind };
  const tau = JX.tau[0] + Math.floor(u01(h32(W.seed | 0, H.uid | 0, V.uid | 0, RND.JX, 2)) * (JX.tau[1] - JX.tau[0] + 1));   // (the other's reaction time)
  if (H.ai && !jxBlindTo(W, H, V)) H.ai.jxS = { u: V.uid, until: W.cycle + tau }; }   // (the other did not expect it: it reacts tau cycles late)
function jxOK(W, J, V) {   // traffic.js lockOK at a PREDJ junction (its ghosts gone): V may commit now — JX.who: the holder it waits for
  const key = J.i + ',' + J.j, L = (W.locks || {})[key], N = jxNode(key) || J; JX.who = null; JX.pend = { V, N, m: [] };   // (mistakes: at its commit only)
  if (!V.ai.jxE || V.ai.jxE.key !== key) V.ai.jxE = { key, c: W.cycle };   // (the encounter's cycle: MISJUDGE's draw)
  if (!L || !L.holders.size || L.holders.has(V)) return true; const mv = jxMove(V), { g } = jxDrv(W, V);
  for (const H of L.holders) { if (H === V || !H.ai) continue; const hm = jxMove(H);
    if (jxFits(W, N, V, mv, H, hm, g)) continue;
    const E = jxEnc(W, V, H);
    if (E.kind === 'blink' && !jxUturn(hm)) { JX.pend.m.push([H, 'blink', MISJUDGE.blindBlink]); continue; }
    if (E.kind === 'misread' && !jxUturn(hm) && jxFits(W, N, V, mv, H, jxAlt(hm), g)) { JX.pend.m.push([H, 'misread', MISJUDGE.blindMis]); continue; }
    if (E.eps > 0 && !jxUturn(hm)) { const z = jxZone(N, mv, hm, V.t.W, H.t.W), zh = jxZone(N, hm, mv, H.t.W, V.t.W);
      if (z && jxIn(N, mv, V, z) >= jxOut(W, N, H, hm, zh, 1 + E.eps) + g) { JX.pend.m.push([H, 'speed', 0]); continue; } }
    JX.who = H; return false; }
  return true; }
function jxTake(W, J, V) {   // traffic.js lockTake at a PREDJ junction: its way and cycle; the box held until its rear is past the far edge (as DLK)
  const L = V.ai.lock; if (!L) return; const mv = jxMove(V); L.mv = mv; L.c = W.cycle;
  if (JX.pend && JX.pend.V === V) for (const [H, kind, blind] of JX.pend.m) jxMistake(W, V, H, JX.pend.N, kind, blind); JX.pend = null;
  const base = Math.min(TRAFFIC.box + V.t.L / 2 + 0.2, ROAD / 2 + V.t.L / 2 + 0.3), need = Math.max(stopBox(J, mv[0]), stopBox(J, BACK[mv[1]])) + V.t.L / 2 + 0.25;
  L.m = Math.max(L.m || 0, need - base); }
const jxShare = (J, U, V) => !jxZone(jxNode(J.i + ',' + J.j) || J, jxMove(U), jxMove(V), U.t.W, V.t.W);   // traffic.js jqShare: never near each other
const jxEarlier = (H, V) => H.ai.lock.c < V.ai.lock.c || (H.ai.lock.c === V.ai.lock.c && (H.uid || 0) < (V.uid || 0));
function jxWatch(W, V) {   // traffic.js targetSpeed: a committed car short of a zone — an earlier holder's window over its own, or a holder's body in
  // the zone — stops there while it can still stop short (→ the holder it waits for); past that point it drives on (a mistake's crash)
  const ai = V.ai, Lk = ai.lock; if (!Lk || Lk.c == null || !jxAt(jxNode(Lk.key))) return null;
  const N = jxNode(Lk.key), L = (W.locks || {})[Lk.key], mv = jxMove(V); if (!L || !N || jxUturn(mv)) return null;
  const c = jxAlong(N, mv, V, V.st.x, V.st.y); if (c == null) return null;
  const stop = V.st.v * V.st.v / (2 * TRAFFIC.decel) + V.st.v, { g } = jxDrv(W, V);
  for (const H of L.holders) { if (H === V || !H.ai || !H.ai.lock || H.ai.lock.key !== Lk.key || jxBlindTo(W, V, H)) continue; const hm = jxMove(H);
    const z = jxZone(N, mv, hm, V.t.W, H.t.W); if (!z || z[0] === -Infinity || c + V.t.L / 2 + stop > z[0]) continue;   // (past the point of stopping short: on)
    const zh = jxZone(N, hm, mv, H.t.W, V.t.W);
    if (jxInside(W, N, hm, H, zh) || (H.ai.lock.c != null && jxEarlier(H, V) && jxIn(N, mv, V, z) < jxOut(W, N, H, hm, zh) + g)) return H; }
  return null; }
