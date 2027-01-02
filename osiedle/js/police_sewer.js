// @furki rank=1125 core
// @furki export=SEWWATCH,copSewWatch,copSewAim,copSewHold,sewWatched,sewWatchPick
// @furki switch=SEWWATCH url=sewwatch default=on z=Z285 d=D1450,D1451 v=v271 — SEWWATCH=0: nobody watches the manholes (the police lose you underground as v271)
// furki sandbox — Z285 (18.12, GitHub PR #6 §2: „policja widzi, że poszukiwany gracz wszedł do kanału … może obserwować dostępne pobliskie
// wyjścia, lecz nie otrzymuje wszechwiedzy … zachować gwarancję wydostania się”; OWN, D1450–D1451): the police watch the open manholes.
// SEEN GOING DOWN: a wanted player whom police eyes saw in the step before he went down a manhole (P.eyeC, police_eyes.js) leaves them
// P.lkpSewer = { m: that manhole, c: the step }. Nothing else: underground nobody sees him (the eyes see their own level, D163) and nothing
// here reads where he is below — only the manhole he went in by, the clock and the crews' timetable (the street's: a crew at a manhole is in
// plain sight). THE WATCH: every SEWWATCH.every steps the exits worth watching are the crews' manholes open now or opening within `soon`
// steps that stay open past `stay` more (never the crew sent for a player below — the guarantee's, sewer.js sewGuard), within SEWWATCH.r b
// along the corridors of the manhole he went in by, nearest first (the corridors' length, then the manhole's number); the police watch at
// most SEWWATCH.n of them, never more than they have units hunting him, and never every exit of the town (one fewer than all open or opening
// soon). Each watched manhole gets the nearest unit still free (in the world's order); its car drives to the kerb's lane beside the manhole
// (sewParkAt, ~1.2 b from it) and stands there with its eyes on it (copSewHold) — a climb out there is seen at once (its 2-b ring). The rest of the units search round the last known place as before. Told to him: „psy pilnują studzienek: …” when the set changes;
// below, a watched exit is marked (view_sewer.js) and the bar counts them. THE GUARANTEE stays: sewGuard counts no watched manhole as a way
// out and sends its crew to an unwatched one. THE END: seen again (a newer last known place), his stars gone, busted, dead, or SEWWATCH.T
// steps after he went down (the watch times out: „psy odpuściły studzienki”). SEWWATCH.on false (build_core.sh SEWWATCH=0, ?sewwatch=0):
// v271 — trace for trace.
const SEWWATCH = { on: CITYSW('sewwatch', typeof FURKI_SEWWATCH !== 'undefined' ? FURKI_SEWWATCH : true), n: 3, r: 22, soon: 240, stay: 120, T: 1440, every: 24,
  park: 0.6, at: 0.35, near: 1.5 };   // near: the last known place this close to the manhole he went in by (he was seen at it)
const sewWatched = (W) => (W.sewer && W.sewer.watch) || [];   // every manhole watched now (the host's, or the guest's copy: sewer.js sewApply)
function sewWatchPick(W, m) {   // the manholes to watch for a man who went down manhole m: [{ m, d }] nearest first, at most SEWWATCH.n (units left aside)
  const G = sewNet(), S = sewState(W), c = W.cycle, M0 = G.mh[m]; if (!M0) return [];
  const live = (j) => j.kind === 'kanal' && !j.done && !j.sos && j.tOpen <= c + SEWWATCH.soon && Math.min(j.tClose, j.end) > Math.max(c, j.tOpen) + SEWWATCH.stay;
  const all = [...new Set(S.jobs.filter(live).map((j) => j.mh))], e0 = G.nodes[M0.n].e[0], E0 = G.edges[e0];
  const D = sewDist({ e: e0, s: E0.a === M0.n ? 0 : E0.len });
  const near = all.map((q) => ({ m: q, d: D[G.mh[q].n] })).filter((q) => q.d <= SEWWATCH.r).sort((a, b) => a.d - b.d || a.m - b.m);
  const sel = near.slice(0, Math.max(0, Math.min(SEWWATCH.n, all.length - 1)));   // (never every exit: one at least stays unwatched)
  const now = new Set(S.jobs.filter((j) => live(j) && j.tOpen <= c).map((j) => j.mh));   // v276 (D2216): the exits open NOW — one of them stays unwatched
  if (now.size && [...now].every((q) => sel.some((p) => p.m === q))) sel.splice(sel.map((p) => now.has(p.m)).lastIndexOf(true), 1);   // (the farthest goes)
  return sel; }
function sewParkAt(M) {   // where a watching car stands: in the kerb's lane `park` b off the street's axis on the manhole's side (a corner: on the
  // street along y, just past the junction), ~1.2 b from the manhole — in its 2-b ring, clear of the crew on the pavement
  const n = sewNet().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, alongX = Math.abs(ox) > 0.01, k = (o) => Math.sign(o) * Math.min(SEWWATCH.park, Math.abs(o) * 0.4);
  const x = alongX ? n.x + k(ox) : M.x, y = alongX ? M.y : n.y + k(oy);
  return wetRaw(x, y) || FIXED.some((F) => x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) ? [n.x, n.y] : [x, y]; }
const sewUnits = (W, P) => W.veh.filter((V) => V.cop && V.cop.mode === 'chase' && V.state !== 'wreck' && V.sinkT == null && !isDriven(W, V) && tgt(W, V.cop) === P.id
  && !copEmpty(V));   // his units with a crew in the car
function sewWatchEnd(W, P, why) {   // the watch over: its cars back to the search
  for (const V of W.veh) if (V.cop && V.cop.sw != null && V.cop.swP === P.id) { V.cop.sw = null; V.cop.swAt = null; V.cop.swP = null; }
  const L = P.lkpSewer; P.lkpSewer = null; if (why && L && L.w && L.w.length) event(W, 'door', why, P.id); }
function copSewWatch(W, P) {   // police.js stepPoliceFor, after the radio (copSee): seen going down → the watch; its plan every SEWWATCH.every steps; its end
  if (!SEWWATCH.on || !SEWER.on || !MAPCAP.sewers || !W.sewer || W.sewer.guest) return;
  const f = P.foot, below = !!f && !!f.sewer;
  if (below && !P.lkpSewer && f.sewer.t0 === W.cycle && (P.wanted || 0) > 0 && P.eyeC === W.cycle - 1 && P.lkp) {   // (went down this step, seen the step before)
    const M = sewNet().mh[f.sewer.m]; if (M && Math.hypot(P.lkp[0] - M.x, P.lkp[1] - M.y) < SEWWATCH.near) P.lkpSewer = { m: M.id, c: W.cycle, w: [] }; }
  const L = P.lkpSewer;
  if (L) { if (P.lkp && P.lkp[4] > L.c) sewWatchEnd(W, P, null);   // seen again: the chase as ever
    else if (!(P.wanted > 0) || P.busted || P.dead) sewWatchEnd(W, P, null);
    else if (W.cycle - L.c >= SEWWATCH.T) sewWatchEnd(W, P, 'psy odpuściły studzienki — nikt już nie pilnuje włazów');
    else if ((W.cycle - L.c) % SEWWATCH.every === 0) sewWatchPlan(W, P, L); }
  sewWatchSet(W); }
function sewWatchPlan(W, P, L) {   // which manholes, which unit at each (the nearest free one to its spot; one on its watch keeps it while it is still wanted)
  const G = sewNet(), U = sewUnits(W, P), pick = sewWatchPick(W, L.m).slice(0, U.length), want = new Set(pick.map((q) => q.m)), free = new Set(U);
  for (const V of U) { if (V.cop.sw != null && V.cop.swP === P.id && want.has(V.cop.sw)) { want.delete(V.cop.sw); free.delete(V); } }
  for (const V of W.veh) if (V.cop && V.cop.swP === P.id && V.cop.sw != null && (free.has(V) || !U.includes(V))) { V.cop.sw = null; V.cop.swAt = null; V.cop.swP = null; }
  for (const q of pick) { if (!want.has(q.m)) continue; const at = (SEWVAN.on && kvParkAt(W, q.m)) || sewParkAt(G.mh[q.m]); let best = null, bd = Infinity;   // (D2980:
  // a crew's van there — past its front cone, kanal_ekipa.js)
    for (const V of free) { const d = Math.hypot(V.st.x - at[0], V.st.y - at[1]); if (d < bd) { bd = d; best = V; } }
    if (!best) break; free.delete(best); best.cop.sw = q.m; best.cop.swAt = at; best.cop.swP = P.id; }
  const now = W.veh.filter((V) => V.cop && V.cop.swP === P.id && V.cop.sw != null).map((V) => V.cop.sw).sort((a, b) => a - b);
  if (now.join() !== L.w.join() && now.length) event(W, 'door', `psy pilnują studzienek: ${now.map((m) => G.mh[m].name).join(', ')}`, P.id);
  L.w = now; }
function sewWatchSet(W) {   // W.sewer.watch: every manhole watched now, for the guarantee (sewer.js sewGuard), the bar and the network
  const out = new Set(); for (const P of W.players) if (P.lkpSewer) for (const m of P.lkpSewer.w) out.add(m);
  const a = [...out].sort((x, y) => x - y); if (a.length) W.sewer.watch = a; else if (W.sewer.watch) delete W.sewer.watch; }
function copSewAim(W, V, P) {   // police_ai.js copAim: a unit on its watch drives to its spot by the manhole → [x, y], else null
  const cp = V.cop; return SEWWATCH.on && cp && cp.sw != null && cp.swAt && cp.swP === P.id && P.lkpSewer && copBlind(W, P) ? cp.swAt : null; }
function copSewHold(W, V, P) {   // police.js copControl: there (its own braking distance, police.js zfix244's) — it stands with its eyes on the manhole
  const at = copSewAim(W, V, P); if (!at) return false; const pb = PARAMS[V.t.p], stopIn = pb ? V.st.v / (pb.k + pb.kb) : 0;
  return Math.hypot(at[0] - V.st.x, at[1] - V.st.y) < SEWWATCH.at + stopIn; }
