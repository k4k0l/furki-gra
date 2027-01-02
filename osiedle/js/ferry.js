// @furki rank=970 core
// @furki export=FERRY,onDeck,FX,rampOpen,ferryKeepPax,FERRYPAX,ferryDue,ferryBoard
// @furki phase=ferryKeepPax | F7 piesi | oba | zjazda-a (zsz1, D745): pasażer promu wypchnięty przez auto za krawędź pokładu wraca na pokład (p.x, P.foot)
// furki sandbox — K5 (OWN): a car ferry across the river at the end of the middle street. An open deck (two cars side by side, people,
// loose props) with a ramp at each end; it keeps a timetable: docked with the ramp down for a while, ramp up, across, ramp down on the
// other bank. Whatever stands on the deck rides along and still exists (F1) — a car parked on it keeps crossing. The deck is dry ground
// (nothing on it sinks); the raised ramps and the rails are walls. Walking people sometimes take it as passengers. The race: the ferry
// (a wait for the timetable, then a short crossing) against the detour over a bridge.
const FERRYDOCK = MAPCAP.city && CITY.ferry && CITY.ferry.dock || 300;   // zprom (Michał 28.12, D1190): a board's own wait at the slip (zatoka 160 — 8 s), else 15 s
const FERRY = { x: 21.5, L: 2.4, D: 1.2, v: 0.03, dock: FERRYDOCK, ramp: 30, warn: 90, pax: 3, paxR: 5, paxP: 0.5, keepLog: 200,
  call: Math.min(150, FERRYDOCK - 40) };   // call: the last step of the wait a walker is still called aboard, counted back from its end (D1190)
// v64: the crossing in its own frame — u along it (the estate: y, south quay RIVER.y0 → north RIVER.y1), w across it (x, the slip
// street's line FERRY.x); the town's ferry crosses along x (maps.js ferry). F.y keeps the name: the deck's place along the crossing.
const FX = MAPCAP.city && CITY.ferry ? { ax: 'x', w: CITY.ferry.at, q0: CITY.ferry.q0, q1: CITY.ferry.q1, v: CITY.ferry.v } : { ax: 'y', w: FERRY.x, q0: RIVER.y0, q1: RIVER.y1, v: FERRY.v };
const fu = (x, y) => (FX.ax === 'y' ? y : x), fw = (x, y) => (FX.ax === 'y' ? x : y), fxy = (w, u) => (FX.ax === 'y' ? [w, u] : [u, w]);
let DECK = null;   // the deck rectangle of the current world: inWater() treats it as dry ground
const onDeck = (x, y, m = 0) => !!DECK && x > DECK.x0 - m && x < DECK.x1 + m && y > DECK.y0 - m && y < DECK.y1 + m;
function deckRect(F) { return FX.ax === 'y' ? { x0: FERRY.x - FERRY.L / 2, x1: FERRY.x + FERRY.L / 2, y0: F.y - FERRY.D / 2, y1: F.y + FERRY.D / 2 }
  : { x0: F.y - FERRY.D / 2, x1: F.y + FERRY.D / 2, y0: FX.w - FERRY.L / 2, y1: FX.w + FERRY.L / 2 }; }
const ferryY = (side) => (side < 0 ? FX.q0 + FERRY.D / 2 : FX.q1 - FERRY.D / 2);   // docked flush with the south (−1) or north (+1) quay
function placeFerry(W) { W.ferry = { side: -1, y: ferryY(-1), phase: 'dock', t: 0, trips: 0, log: [], R: rng(9091) }; DECK = deckRect(W.ferry); }   // its own random stream: the town's draws stay as they were
const ferryLane = (W) => W.veh.some((V) => V.t.boat && Math.abs(fw(V.st.x, V.st.y) - FX.w) < FERRY.L / 2 + 0.8);   // a boat in its lane: it waits (Z228 Z6: the
// network frame tells the guest, whose view may not reach the boat — town.mjs, predict.mjs)
const rampOpen = (F, side) => F.phase === 'dock' && F.side === side;   // the ramp on that end is down
// zprom (Michał 28.12 „2 b+c”, D1191, OWN): the departures board at each terminal — read from the ferry's state alone (phase, t, side, y: the
// network frame carries them, so the guest's board shows what the host's does). ferryDue(F, s) → steps until the ramp at terminal s (−1 q0,
// +1 q1) goes up — its next departure from there — by the timetable (0 while it is going up; a boat in the lane may hold it longer, ferryLane)
function ferryDue(F, s) {
  const run = Math.ceil((FX.q1 - FX.q0 - FERRY.D - 1e-6) / FX.v), back = FERRY.ramp + FERRY.dock, left = (d) => Math.ceil((Math.abs(d) - 1e-6) / FX.v);
  const here = F.side === s, n = (k) => Math.max(1, k);   // (stepFerry counts t up first: a phase ends the step its t reaches its length)
  if (F.phase === 'dock') return here ? n(FERRY.dock - F.t) : n(FERRY.dock - F.t) + FERRY.ramp + run + back;
  if (F.phase === 'raise') return here ? 0 : n(FERRY.ramp - F.t) + run + back;
  if (F.phase === 'lower') return here ? n(FERRY.ramp - F.t) + FERRY.dock : n(FERRY.ramp - F.t) + FERRY.dock + FERRY.ramp + run + back;
  const r = left(ferryY(-F.side) - F.y); return here ? r + back + FERRY.ramp + run + back : r + back;   // (cross: F.side the terminal it left)
}
function ferryBoard(F, s) {   // → what terminal s's board says: to (where it sails), from, here (docked at s), sec (seconds to departure; null: leaving now), k (steps)
  const name = (q) => { const R = MAPCAP.city && (CITY.h || []).find((r) => r[3] && r[3].slip && Math.abs((q < 0 ? r[2] : r[1]) - (q < 0 ? FX.q0 : FX.q1)) < 0.01); return R ? R[3].slip : null; };
  const k = ferryDue(F, s); return { to: name(-s) || 'drugi brzeg', from: name(s), here: F.side === s && (F.phase === 'dock' || F.phase === 'raise'), sec: k ? Math.ceil(k / 20) : null, k }; }
// (z231 v251: the deck's box first, the rest after — the same people and props in the same order, most of the town never past the box)
const deckOf = (L, ok) => { const out = []; for (const p of L) if (onDeck(p.x, p.y) && ok(p)) out.push(p); return out; };
function stepFerry(W) {   // the timetable and the move; riders (on the deck at the start of the cycle) move with it
  const F = W.ferry; if (!F) return; DECK = deckRect(F); F.t++;
  // (z231 v251: the vehicles in one pass — on deck or not, the same list and V.onDeck as the filter and includes before; 4 town players: −1 % of a step)
  const rv = []; for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; V.onDeck = V.sinkT == null && !V.air && !V.t.boat && onDeck(V.st.x, V.st.y); if (V.onDeck) rv.push(V); }
  const riders = { veh: rv,   // (Z117: never a boat — ferryShove)
    peds: deckOf(W.peds, (p) => !(MPFIX.on && p.mode === 'swim')),   // (MPFIX, the verifier: a swimmer is never scooped up — Z47)
    props: deckOf(W.props || [], (p) => !p.gone), feet: MPFIX.on ? W.players.filter((P) => P.foot && !P.entering && !P.foot.ride
      && !P.foot.swim && onDeck(P.foot.x, P.foot.y)).map((P) => P.foot) : W.foot && !W.entering && !W.foot.ride && onDeck(W.foot.x, W.foot.y) ? [W.foot] : [] };   // (v118: not you
  // in the rail's train over it)
  riders.dogs = deckOf(W.dogs || [], (D) => !D.dead);   // D1550 (v272fc): a dog on the deck rides it too (dogs.js dogMove: on it only with its owner)
  let dy = 0;
  if (F.phase === 'dock') { if (F.t === FERRY.dock - FERRY.warn) { const [cx, cy] = fxy(FX.w, F.y); W.sfx.push({ type: 'horn', x: cx, y: cy, ship: 1 });   // (zobserw, D1442: its place —
    // till v271 it had none and every player heard the ship's horn at full loudness wherever he stood on the board: sound.js sndFar)
    for (let j$0 = 0, A$0 = W.players && W.players.length ? eachP(W) : [null]; j$0 < A$0.length; j$0++) { const Q = A$0[j$0];
      const me = Q ? posOf(W, Q) : posOf(W);   // (D970: each player near the ferry is told)
      if (Math.hypot(me.x - cx, me.y - cy) < 12) event(W, 'door', 'prom odpływa za chwilę', Q && MPSYM.on ? Q.id : undefined); } }
    if (F.t >= FERRY.dock) { F.phase = 'raise'; F.t = 0; } }
  else if (F.phase === 'raise') { if (F.t >= FERRY.ramp && (F.t > FERRY.ramp + 200 || !ferryLane(W))) {   /* the motorboat passes first */
    F.phase = 'cross'; F.t = 0; F.log.push({ c: W.cycle, from: F.side, cars: riders.veh.length,
    people: riders.peds.length + riders.feet.length }); if (F.log.length > FERRY.keepLog) F.log.shift(); } }   /* MPFIX: every player on foot on it (was the first); Z231: the last keepLog crossings */
  else if (F.phase === 'cross') { const ty = ferryY(-F.side), d = ty - F.y; dy = Math.sign(d) * Math.min(Math.abs(d), FX.v); F.y += dy; if (Math.abs(ty - F.y) < 1e-6) { F.y = ty; F.side = -F.side;
    F.phase = 'lower'; F.t = 0; F.trips++; } }
  else if (F.phase === 'lower') { if (F.t >= FERRY.ramp) { F.phase = 'dock'; F.t = 0; } }
  if (dy && FX.ax === 'y') { for (let j$0 = 0, A$0 = riders.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    V.st.y += dy; } for (let j$0 = 0, A$0 = riders.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    p.y += dy; } for (let j$0 = 0, A$0 = riders.props; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; p.y += dy; } for (let j$0 = 0, A$0 = riders.feet; j$0 < A$0.length; j$0++) { const f = A$0[j$0];
    f.y += dy; } for (let j$0 = 0, A$0 = riders.dogs; j$0 < A$0.length; j$0++) { const D = A$0[j$0]; D.y += dy; } }
  else if (dy) { for (let j$0 = 0, A$0 = riders.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0]; V.st.x += dy; } for (let j$0 = 0, A$0 = riders.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0];
    p.x += dy; } for (let j$0 = 0, A$0 = riders.props; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; p.x += dy; } for (let j$0 = 0, A$0 = riders.feet; j$0 < A$0.length; j$0++) { const f = A$0[j$0];
    f.x += dy; } for (let j$0 = 0, A$0 = riders.dogs; j$0 < A$0.length; j$0++) { const D = A$0[j$0]; D.x += dy; } }
  DECK = deckRect(F); ferryShove(W); callPassengers(W); FERRYPAX.set(W, { c: W.cycle, peds: riders.peds, feet: riders.feet });   // (zjazda-a: who rode it this step)
}
// Z117 port (OWN; the estate's old flaw too): a boat in the ferry's way is pushed across its lane, off the deck's side it is on (the other
// if that is no water), its speed gone — the deck used to scoop a boat left in the lane and carry it to and fro for good
function ferryShove(W) {
  for (const V of W.veh) { if (!V.t.boat || V.sinkT != null) continue; const o = obb(V); if (!sat(o.poly, rectPoly(DECK), [[1, 0], [0, 1], o.f, o.r])) continue;
    const a = V.st.heading * D2R, along = FX.ax === 'y' ? Math.abs(Math.sin(a)) : Math.abs(Math.cos(a)), across = FX.ax === 'y' ? Math.abs(Math.cos(a)) : Math.abs(Math.sin(a));
    const ext = along * V.t.L / 2 + across * V.t.W / 2, s = Math.sign(fw(V.st.x, V.st.y) - FX.w) || 1;   // (ext: the hull's half-size across the lane)
    for (const sd of [s, -s]) { const w = FX.w + sd * (FERRY.L / 2 + ext + 0.05), [x, y] = FX.ax === 'y' ? [w, V.st.y] : [V.st.x, w];
      if (obb(V, x, y).poly.every(([px, py]) => inWater(px, py))) { V.st.x = x; V.st.y = y; setVel(V.st, 0, 0); break; } } }
}
function keepOnDeck(W) { if (W.ferry) for (const V of W.veh) deckStep(W, V); }   // after the cars moved: the rails and a raised ramp are walls
function deckStep(W, V) {   // one vehicle at the ferry: a car may leave or board only over a lowered ramp (MP3: also the guest's predicted car)
  const F = W.ferry, D = DECK, m = 0.28; if (!F || V.sinkT != null || V.air || V.magnet) return; const { x, y } = V.st;
  if (V.onDeck && FX.ax === 'x') { const ny = clamp(y, D.y0 + m, D.y1 - m); let nx = x; if (!rampOpen(F, -1)) nx = Math.max(nx, D.x0 + m);
      if (!rampOpen(F, 1)) nx = Math.min(nx, D.x1 - m); if (nx !== x || ny !== y) { V.st.x = nx; V.st.y = ny; V.st.v *= 0.2; } }   // (v64: the town's ferry, along x)
  else if (V.onDeck) { const nx = clamp(x, D.x0 + m, D.x1 - m); let ny = y; if (!rampOpen(F, -1)) ny = Math.max(ny, D.y0 + m); if (!rampOpen(F, 1)) ny = Math.min(ny, D.y1 - m);
      if (nx !== x || ny !== y) { V.st.x = nx; V.st.y = ny; V.st.v *= 0.2; } }
  else if (V.prev && onDeck(x, y, 0.15) && !onDeck(V.prev[0], V.prev[1], 0.15) && !inWater(V.prev[0],
      V.prev[1])) {   /* from the quay (a landing jump comes from above the water) */ const pu = fu(V.prev[0], V.prev[1]),
      from = pu < (FX.ax === 'y' ? D.y0 : D.x0) ? -1 : pu > (FX.ax === 'y' ? D.y1 : D.x1) ? 1 : 0;
      if (!from || !rampOpen(F, from)) { V.st.x = V.prev[0]; V.st.y = V.prev[1]; V.st.v = 0; } }   // against the raised ramp (or the rails from the water)
}
// zjazda-a (recenzja Z353, D511 „znalezione, nie poprawione”; zsz1, D745, OWN): a car on the deck pushed a passenger touching its bumper over the
// deck's edge into the water — the push out of its box (sim.js stepPeds Z6, collide.js vehicleVsPeds: „he steps aside”) takes the nearest face, and
// the deck is 1.2 b along the crossing, a car 0.9–1.3 b: its bumper and the deck's end are a hand apart. Now whoever rode the deck this step and
// stands (not knocked down, not dead, not carried) ends the step on it: off its edge over the water he is put back inside it, beside the car on
// the side with room across the deck (2.4 b wide) — never through the car. A passenger walking off over a lowered ramp, a ped knocked off
// it by a blow, a swimmer: as before.
const FERRYPAX = new WeakMap(), FERRYKEEP = { in: 0.08, side: 0.12 };   // (per world: this step's riders — never in W)
const ferryStands = (p) => !['dead', 'down', 'carried', 'swim', 'gone', 'dodge'].includes(p.mode);
function ferryKeepPax(W) {   // sim.js tick, after the cars' pushes of the people: a rider pushed off the deck over the water — back on it
  const F = W.ferry, R = F && FERRYPAX.get(W); if (!R || R.c !== W.cycle || !DECK) return;
  for (const p of R.peds) if (ferryStands(p) && !(p.fer && p.fer.stage === 'off' && rampOpen(F, -p.fer.from))) ferryBack(W, p);
  for (const f of R.feet) if (!(f.down > 0) && !f.slide && !f.swim && !(rampOpen(F, -1) || rampOpen(F, 1))) ferryBack(W, f); }
function ferryBack(W, q) {   // q (a person, a player's feet) off the deck over water → inside it, across the deck beside the car that pushed him
  if (onDeck(q.x, q.y) || !inWater(q.x, q.y)) return; const D = DECK, m = FERRYKEEP.in;
  let x = clamp(q.x, D.x0 + m, D.x1 - m), y = clamp(q.y, D.y0 + m, D.y1 - m); const lo = FX.w - FERRY.L / 2 + m, hi = FX.w + FERRY.L / 2 - m;
  const V = W.veh.find((U) => U.onDeck && pedContact(W, U, obb(U), { x, y }));
  if (V) { const cw = fw(V.st.x, V.st.y), ext = V.t.W / 2 + 0.1 * V.t.L + FERRYKEEP.side, w0 = fw(x, y), sd = Math.sign(w0 - cw) || 1;
    const w = [cw + sd * ext, cw - sd * ext].find((t) => t >= lo && t <= hi); if (w != null) [x, y] = FX.ax === 'y' ? [w, y] : [x, w]; }
  q.x = x; q.y = y; }
function stepFerryPed(W, p) {   // a passenger: walks onto the deck while the ramp is down, rides, walks off on the other bank
  const F = W.ferry, P = p.fer, on = onDeck(p.x, p.y);
  if (P.stage === 'board') { if (on) P.stage = 'ride'; else if (!rampOpen(F, P.from)) { reroute(p); p.fer = null; return true; }
    // first along the quay to the ramp, then straight aboard (a slanting line went over the water and the river rule held him on the edge)
    const qy = P.from < 0 ? FX.q0 - 0.45 : FX.q1 + 0.45, atRamp = Math.abs(fw(p.x, p.y) - P.tx) < 0.25 || on;
    runTo(p, ...fxy(P.tx, atRamp ? P.ty : qy), p.run ? p.spd : CROWD.walk); p.walking = true; return true; }   // (Z169: it blinks — he runs)
  if (P.stage === 'ride') { p.walking = false; if (rampOpen(F, -P.from)) { P.stage = 'off'; P.tx = FX.w + (W.ferry.R() - 0.5) * 1.2; P.ty = -P.from < 0 ? FX.q0 - 0.9 : FX.q1 + 0.9; } return true; }
  if (P.stage === 'off') { if (on) ferrySidestep(W, p, P);   // zjazda (D511): a car on the deck in his way — round it, not into its bumper for good
    const d = runTo(p, ...fxy(P.tx, P.wp ? P.wu : P.ty), CROWD.walk); p.walking = true; if (P.wp && Math.abs(fw(p.x, p.y) - P.tx) < 0.08) P.wp = 0;
    if (!P.wp && d < 0.1) { p.fer = null; p.ferried = W.cycle; reroute(p);
    W.ferry.landed = (W.ferry.landed || 0) + 1;
    } return true; }
  return true;
}
function ferrySidestep(W, p, P) {   // zjazda (D511, OWN): a passenger walking off who has not moved for 12 steps — a car on the deck stands in his way
  // (it waited for him, he walked into its bumper, both for good: city_route_test on „miasto”) — steps across the deck beside it first
  const u = fu(p.x, p.y), w = fw(p.x, p.y), moved = P.lp ? Math.hypot(p.x - P.lp[0], p.y - P.lp[1]) : 1; P.lp = [p.x, p.y];
  P.st = moved < 0.003 && !P.wp ? (P.st || 0) + 1 : 0; if (P.st < 12) return;
  let best = null, bd = 1.4; for (const V of W.veh) { if (V.t.boat || V.sinkT != null) continue; const dd = Math.hypot(V.st.x - p.x, V.st.y - p.y); if (dd < bd) { bd = dd; best = V; } }
  if (!best) return; const cw = fw(best.st.x, best.st.y), ext = best.t.W / 2 + 0.1 * best.t.L + 0.2, lo = FX.w - FERRY.L / 2 + 0.12, hi = FX.w + FERRY.L / 2 - 0.12;
  const sd = Math.sign(w - cw) || 1, pick = [cw + sd * ext, cw - sd * ext].find((x) => x >= lo && x <= hi);
  if (pick == null) return; P.tx = pick; P.wu = u; P.wp = 1; P.st = 0; }
function callPassengers(W) {   // while the ramp is down people walking near the slip sometimes go aboard
  const F = W.ferry; if (!F || F.phase !== 'dock' || F.t > FERRY.dock - FERRY.call || W.cycle % 30) return;   /* time to walk aboard before the ramp goes up */
  if (W.peds.filter((p) => p.mode === 'ferry').length >= FERRY.pax) return;
  const qy = F.side < 0 ? FX.q0 : FX.q1;
  for (const p of W.peds) { if (p.mode !== 'walk' || Math.hypot(fw(p.x, p.y) - FX.w,
    fu(p.x, p.y) - qy) > FERRY.paxR || Math.sign(fu(p.x, p.y) - qy) !== F.side || p.dog || p.busk || p.role || W.cycle - (p.ferried ?? -1e9) < 3000 || F.R() > FERRY.paxP) continue;
    /* (v55: no ferry ping-pong — just off, not straight back on) */   /* not a dog walker (the dog would stay ashore) */
    p.mode = 'ferry'; p.fer = { stage: 'board', from: F.side, tx: FX.w + (F.R() - 0.5) * 1.6, ty: F.y + (F.R() - 0.5) * 0.5 }; break; }
}
