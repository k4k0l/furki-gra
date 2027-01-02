// @furki rank=1348 core
// @furki export=SEWCH,SEWCHU,schStep,schSees,schFrame,schApply,schStats,schHint
// @furki switch=SEWCH url=sewch default=on z=Z293,Z239 d=D2982,D2983 v=v285 — SEWCH=0: nobody follows you down a manhole — the police only watch the
// @furki switch=SEWCH — exits from the street (police_sewer.js SEWWATCH, as v284)
// @furki switch=SEWCHU url=sewchu default=on z=Z293 d=D2986 v=v285 — SEWCHU=0: the officers who follow you down are below at once, 2 s after
// @furki switch=SEWCHU — (as D2982) — nobody on the street gets out of the car, runs to the manhole and climbs down
// furki — Z293 („pościg pod ziemią jako odrębna opcja później”, PR #6 §7; Z239's „Bez pościgu pod ziemią w MVP”; branch v285e, D2982–D2983, OWN, to his
// veto): the police follow you into the sewers. SEEN GOING DOWN (police_sewer.js: P.lkpSewer — a wanted man of level ≥ SEWCH.min whom police eyes
// saw go down a manhole) with one of his units within SEWCH.from b of that manhole: SEWCH.delay steps later SEWCH.n officers on foot climb down after
// him at its node, each with a flashlight. AN OFFICER BELOW walks the corridors as you do (along their axis; sewer.js's graph) and sees only along his
// beam: on his own corridor up to SEWCH.see b ahead (SEWCH.back b behind him — he hears you), or on the corridor straight on past the next node (a
// bend or a branch off by more than SEWCH.turn° hides you). Seeing you he runs at SEWCH.v (a touch faster than your walk: stop, or walk into a dead
// end, and he has you); within SEWCH.grab b you are busted (lifted out at the nearest manhole, police.js busted). Lost from sight he walks to where
// he saw you last, on the way you were going, to the next node — and THERE HE GUESSES: the branch is a hash of the world's seed, his number, the node
// and his guesses so far (h32(RND.SEWCH, …): no draw, the same on every page) — at a junction you can lose him. At the bottom of the ladder, the
// first glance: the one who climbed down first looks along every corridor and takes yours if he sees you; the second one takes another. Not seeing
// you for SEWCH.give steps he gives up and climbs out („zgubiłeś psy w kanałach”). You out, your stars gone, busted, dead: they are gone too.
// v285e (D2986, SEWCHU): THE STREET SEES THEM GO — the officers get out of his unit's car nearest the manhole (the driver's door, then the
// other), run to it as officers on foot run (round a building's corner by a side-step: police.js stepCop's), stand on its ladder for a second
// (PEDMODE kanalbieg, kanalwlaz: plain people of W.peds — a guest gets them as any, his view sinks them into the hatch: view_kanal_poscig.js)
// and only then are below, at its node. You up again, clean, busted, dead — or one who never got there in SEWCHU.run steps: an officer on the street.
// Host-authoritative: the officers are W.sewer.chase (plain data), the guest gets their places in the sewer's frame (sewer.js sewFrame's 4th element)
// and draws them (view_kanal_poscig.js); nothing the step reads draws from any stream. SEWCH off (build_core.sh SEWCH=0, ?sewch=0): no field written.
const SEWCH = { on: SEWWATCH.on && SEWER.on && CITYSW('sewch', typeof FURKI_SEWCH !== 'undefined' ? FURKI_SEWCH : true), min: 2, from: 14, delay: 46, n: 2,
  v: 0.0522, vs: 0.042, see: 9, back: 1.2, turn: 30, grab: 0.32, give: 690, fresh: 23 };   // (v: b/step seeing you — your walk is sewer.js SEWER.v 0.0504; vs: searching)
const SEWCHU = { on: SEWCH.on && CITYSW('sewchu', typeof FURKI_SEWCHU !== 'undefined' ? FURKI_SEWCHU : true), out: 23, gap: 8, run: 400, at: 0.12, climb: 23 };   // v285e (D2986): on the
// street — out of the car (out: 1 s; the second gap later), the run (at most `run` steps), on the ladder (climb: 1 s); with BRON off (sim.js runs a PEDMODE only with it): below at once
Object.assign(RND, { SEWCH: 2985 });   // (rnd.js: each purpose its own stream — here only hashed, never drawn)
const SCHN = { spawn: 0, caught: 0, lost: 0, out: 0, guess: 0, street: 0, back: 0 };
const schStats = () => ({ ...SCHN });
const schAng = (e, s) => Math.atan2(e.ux * s, e.uy * s) / D2R;
function schSees(c, S) {   // officer c sees the man at S ({e, s}) along his beam → the distance along the corridors, or -1
  const G = sewNet(), e = G.edges[c.e];
  if (c.e === S.e) { const d = (S.s - c.s) * c.dir; return d >= -SEWCH.back && d <= SEWCH.see ? Math.abs(d) : -1; }
  const n = c.dir > 0 ? e.b : e.a, dn = c.dir > 0 ? e.len - c.s : c.s, E2 = G.edges[S.e]; if (dn > SEWCH.see || (E2.a !== n && E2.b !== n)) return -1;
  const out = E2.a === n ? 1 : -1, d2 = out > 0 ? S.s : E2.len - S.s; if (Math.abs(wrap(schAng(E2, out) - schAng(e, c.dir))) > SEWCH.turn) return dn < 0.3 && d2 < SEWCH.back ? dn + d2 : -1;
  return dn + d2 <= SEWCH.see ? dn + d2 : -1; }
function schPick(W, c, n) {   // at node n, come along c.e: the corridor he wants (one he saw you in) — else a guess (a hash); none: null (a dead end)
  const G = sewNet(), opts = G.nodes[n].e.filter((k) => k !== c.e); if (!opts.length) return null;
  if (c.want >= 0 && opts.includes(c.want)) return c.want;
  SCHN.guess++; return opts[h32(RND.SEWCH, W.seed | 0, c.id, n, c.g++) % opts.length]; }
function schPlace(c) { const G = sewNet(), e = G.edges[c.e], [x, y] = sewAt(c); c.x = Math.round(x * 1000) / 1000; c.y = Math.round(y * 1000) / 1000; c.h = Math.round(schAng(e, c.dir)); }
function schWalk(W, c, go, stopAt) {   // along the corridors (as sewer.js sewStep): stopAt — the point on his own corridor to stop at
  const G = sewNet();
  while (go > 1e-9) { const e = G.edges[c.e], end = c.dir > 0 ? e.len : 0, room = Math.abs(end - c.s);
    if (stopAt != null) { const d = (stopAt - c.s) * c.dir; if (d >= 0 && d <= go) { c.s = stopAt; return true; } }
    if (go <= room) { c.s += c.dir * go; break; }
    c.s = end; go -= room; const n = c.dir > 0 ? e.b : e.a, k = schPick(W, c, n); if (k == null) { c.dir = -c.dir; break; }   // (a dead end: back)
    const E2 = G.edges[k]; c.e = k; c.dir = E2.a === n ? 1 : -1; c.s = c.dir > 0 ? 0 : E2.len; c.want = -1; stopAt = null; }
  return false; }
function schCatch(W, P, c) {   // the officer has him: out at the nearest manhole, busted
  const G = sewNet(), f = P.foot; let M = G.mh[0], bd = Infinity; for (const q of G.mh) { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d < bd) { bd = d; M = q; } }
  sewOut(W, P, M); W.sewer.chase = W.sewer.chase.filter((q) => q.pid !== P.id); SCHN.caught++;
  event(W, 'door', `psy dorwały cię w kanale — wyprowadzają cię włazem: ${M.name}`, P.id); busted(W, P); }
function schOrder(W, P, L, n) {   // the corridors at node n in the order the officers take them: a hash of the step he was seen, the one he is seen in first
  const G = sewNet(), E = G.nodes[n].e.slice(), f = P.foot.sewer, k0 = h32(RND.SEWCH, W.seed | 0, L.c, n, 0) % E.length, order = E.map((_, i) => E[(k0 + i) % E.length]);
  const seen = E.find((k) => schSees({ e: k, s: G.edges[k].a === n ? 0 : G.edges[k].len, dir: G.edges[k].a === n ? 1 : -1 }, f) >= 0);
  if (seen != null) order.splice(order.indexOf(seen), 1), order.unshift(seen); return { order, seen }; }
function schLand(W, P, L, M, i) {   // officer i of this descent at the bottom of manhole M's ladder: on a corridor no other officer of his took (the first: yours, if he sees you)
  const G = sewNet(), S = W.sewer, n = M.n, { order, seen } = schOrder(W, P, L, n), L2 = S.chase || (S.chase = []), mine = L2.filter((c) => c.pid === P.id);
  const k = order.find((e) => !mine.some((c) => c.e0 === e)) ?? order[i % order.length], e = G.edges[k], fw = e.a === n, first = !mine.length;
  const c = { id: (S.chN = (S.chN || 0) + 1), pid: P.id, e: k, e0: k, s: fw ? 0 : e.len, dir: fw ? 1 : -1, c0: W.cycle, seenC: seen === k && first ? W.cycle : W.cycle - SEWCH.fresh,
    L: null, want: -1, g: 0, see: 0 }; schPlace(c); L2.push(c); SCHN.spawn++;
  if (first) event(W, 'door', `psy schodzą za tobą do kanału — z latarkami (${M.name})`, P.id); return c; }
function schStart(W, P, L) {   // seen going down manhole L.m: the officers of his unit's car nearest it get out, run to it on the street and climb down (SEWCHU:
  // schRun, schClimb — the street sees them go); SEWCHU off: they are below at once (as D2982)
  const G = sewNet(), M = G.mh[L.m], S = W.sewer; S.chT = S.chT || {}; S.chT[P.id] = L.c;
  if ((P.wanted || 0) < SEWCH.min || !M) return; const U = sewUnits(W, P).filter((V) => Math.hypot(V.st.x - M.x, V.st.y - M.y) < SEWCH.from); if (!U.length) return;
  const N = Math.min(SEWCH.n, U.length * 2, G.nodes[M.n].e.length);
  if (!schUl()) { for (let i = 0; i < N; i++) schLand(W, P, L, M, i); return; }
  U.sort((a, b) => Math.hypot(a.st.x - M.x, a.st.y - M.y) - Math.hypot(b.st.x - M.x, b.st.y - M.y) || W.veh.indexOf(a) - W.veh.indexOf(b));
  for (let i = 0; i < N; i++) { const V = U[i >> 1], a = V.st.heading * D2R, sd = i % 2 ? 1 : -1, o = V.t.W / 2 + 0.2;   // (the driver's door, then the other)
    W.peds.push({ x: V.st.x - Math.cos(a) * o * sd, y: V.st.y + Math.sin(a) * o * sd, h: V.st.heading - 90 * sd, spd: POLICE.run, col: 'cop', mode: 'kanalbieg', cop: true,
      lot: LOTS[0], dir: 1, ci: 0, tx: 0, ty: 0, timer: 0, cool: 0, arrestT: 0, target: P.id, ...(V.cop.u != null ? { unit: V.cop.u } : {}),
      sch: { m: M.id, i, c: L.c, go: W.cycle + SEWCHU.out + i * SEWCHU.gap, t: 0 } }); SCHN.street++; } }
function schBack(W, p) { modeEnd(W, p, 'cop'); p.sch = null; SCHN.back++; return true; }   // (he is up again, clean, busted, dead — or the officer never got there: an officer on the street)
function schRun(W, p) {   // PEDMODE kanalbieg (sim.js stepSpecial): out of the car, round the corners to the manhole (as police.js stepCop), then onto its ladder
  const K = p.sch, P = W.players.find((Q) => Q.id === p.target), M = K && sewNet().mh[K.m]; if (!M || !P || !sewIn(P) || P.dead || P.busted || !(P.wanted > 0)) return schBack(W, p);
  if (W.cycle < K.go) return true; if (++K.t > SEWCHU.run) return schBack(W, p);
  let gx = M.x, gy = M.y; if (p.det) { if (p.det.t++ > 60 || Math.hypot(p.det.x - p.x, p.det.y - p.y) < 0.12) p.det = null; else { gx = p.det.x; gy = p.det.y; } }
  runTo(p, gx, gy, p.spd); const d = Math.hypot(M.x - p.x, M.y - p.y); if (d > SEWCHU.at) [p.x, p.y] = pushOutCircle(p.x, p.y, 0.09, W);
  if (d <= SEWCHU.at) { p.x = M.x; p.y = M.y; modeEnd(W, p, 'kanalwlaz'); K.t = W.cycle; return true; }
  const [ox, oy] = p.lp || [p.x + 1, p.y]; p.lp = [p.x, p.y]; p.stuckT = Math.hypot(p.x - ox, p.y - oy) < 0.004 ? (p.stuckT || 0) + 1 : 0;   // (a building's corner: a step round it)
  if (p.stuckT > 20 && !p.det) { const s = (p.side = -(p.side || -1)); p.det = { x: p.x - (M.y - p.y) / d * 0.9 * s, y: p.y + (M.x - p.x) / d * 0.9 * s, t: 0 }; p.stuckT = 0; }
  return true; }
function schClimb(W, p) {   // PEDMODE kanalwlaz: on the ladder for SEWCHU.climb steps (the view sinks him into the hatch), then below — the officer of the chase
  const K = p.sch, P = W.players.find((Q) => Q.id === p.target), M = K && sewNet().mh[K.m]; if (!M || !P || !sewIn(P) || P.dead || P.busted || !(P.wanted > 0)) return schBack(W, p);
  if (W.cycle - K.t < SEWCHU.climb) return true; modeEnd(W, p, 'gone'); schLand(W, P, { c: K.c, m: K.m }, M, K.i); return true; }
function schUl() {   // SEWCHU on and BRON on (skutki.js loads after this module: its PEDMODE table is filled at the first use, in the step)
  if (!SEWCHU.on || !BRON.on) return false; if (!PEDMODE.kanalbieg) Object.assign(PEDMODE, { kanalbieg: schRun, kanalwlaz: schClimb }); return true; }
Object.assign(MODECLASS, { kanalbieg: 1, kanalwlaz: 4 });   // (modes.js: running to the manhole — an activity; on its ladder — the body's class)
function schStep(W) {   // sewer.js stepSewer (the host): the officers' start, their beams, their walk, the catch, the give-up
  const S = W.sewer; if (!SEWCH.on || !S || S.guest) return;
  for (const P of W.players) { const L = P.lkpSewer; if (L && sewIn(P) && !(S.chT && S.chT[P.id] === L.c) && W.cycle - L.c >= (schUl() ? 1 : SEWCH.delay)) schStart(W, P, L); }   // (SEWCHU: they set off at once — the run is their delay)
  if (!S.chase || !S.chase.length) return; const keep = [];
  for (const c of S.chase) { const P = W.players.find((Q) => Q.id === c.pid);
    if (!P || !sewIn(P) || P.dead || P.busted || !(P.wanted > 0)) { SCHN.out++; continue; }   // (he is out, clean, busted, dead: they climb out)
    const f = P.foot.sewer, d = schSees(c, f); c.see = d >= 0 ? 1 : 0;
    if (d >= 0) { c.seenC = W.cycle; c.L = { e: f.e, s: f.s, dir: f.dir }; if (f.e === c.e) { c.dir = f.s >= c.s ? 1 : -1; c.want = -1; } else c.want = f.e; }
    else if (W.cycle - c.seenC > SEWCH.give) { SCHN.lost++; if (!S.chase.some((q) => q !== c && q.pid === c.pid && !keep.includes(q) && W.cycle - q.seenC <= SEWCH.give)) event(W, 'door', 'zgubiłeś psy w kanałach — wyłażą na górę', P.id); continue; }
    else if (c.L) { if (c.L.e === c.e) { c.dir = c.L.s >= c.s ? 1 : -1; if (Math.abs(c.L.s - c.s) < 1e-6) { c.dir = c.L.dir; c.L = null; c.want = -1; } } else c.want = c.L.e; }
    const fresh = W.cycle - c.seenC < SEWCH.fresh;
    if (schWalk(W, c, fresh ? SEWCH.v : SEWCH.vs, c.L && c.L.e === c.e && d < 0 ? c.L.s : null) && c.L) { c.dir = c.L.dir; c.L = null; c.want = -1; }   // (where he saw you: on your way)
    if (c.L && c.L.e !== c.e && c.want < 0) c.L = null;   // (not the corridor he wanted: the trail is lost — guesses from here)
    schPlace(c); keep.push(c);
    const [px, py] = [P.foot.x, P.foot.y]; if (Math.hypot(px - c.x, py - c.y) <= SEWCH.grab && (c.e === f.e || schSees(c, f) >= 0)) { S.chase = keep.concat(S.chase.slice(S.chase.indexOf(c) + 1)); schCatch(W, P, c); return; } }
  S.chase = keep; }
const schFrame = (W) => (SEWCH.on && W.sewer && W.sewer.chase && W.sewer.chase.length ? W.sewer.chase.map((c) => [c.x, c.y, c.h, c.see, c.pid]) : null);   // sewer.js sewFrame
function schApply(W, a) { if (a && a.length) W.sewer.chase = a.map(([x, y, h, see, pid]) => ({ x, y, h, see, pid })); }   // sewer.js sewApply: the guest's copy (to draw)
function schHint(W, P) {   // sewer.js sewHint: the bar's word on the officers after you below (the guest's copy too) — '' when none
  const L = SEWCH.on && W.sewer && W.sewer.chase ? W.sewer.chase.filter((c) => c.pid === P.id) : [], f = P.foot;
  if (!L.length && SEWCHU.on && f) { const U = W.peds.filter((p) => (p.mode === 'kanalbieg' || p.mode === 'kanalwlaz') && Math.hypot(p.x - f.x, p.y - f.y) < SEWCH.from + 2);   // (D2986: the street's
    // people near you — the host's and the guest's copy alike: no target read)
    if (U.length) return U.some((p) => p.mode === 'kanalwlaz') ? ' · PSY SCHODZĄ PO DRABINIE — uciekaj korytarzem!' : ` · nad tobą psy biegną do włazu (${U.length})`; }
  if (!L.length) return '';
  return L.some((c) => c.see) ? ` · PSY CIĘ WIDZĄ (${L.length}) — skręć na rozwidleniu!` : ` · psy w kanale: ${L.length}, szukają cię`; }
