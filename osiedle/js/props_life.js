// @furki rank=695 core
// @furki export=PLIFE,stepPlife
// @furki switch=PLIFE url=plife default=on z=Z231 d=D457 v=v247 — PLIFE=0: strewn rubbish and dropped scooters lie on the board for good and a sweep call
// @furki switch=PLIFE — waits for its sweeper with its mess gone, as in v245 (the zatoka's soak: rubbish 13 → 78, scooters 0 → 12 in 100 min, open calls up to 39)
// @furki phase=stepPlife | F7 piesi | oba | Z231 (z231c, D457): śmieci z przewróconych koszy i porzucone hulajnogi — po swoim czasie poza kadrem wszystkich i z dala znikają
// furki — Z231 (z231c, D457, OWN): the loose things nobody takes away. Two kinds of W.props had a source and no end: rubbish (props.js — a
// knocked bin strews its trash, props2.js — a household bin; the garbage truck fills an emptied bin again, garbage.js) and scooters (scooters.js —
// every ride starts with a new scooter and ends with one dropped on the pavement, or thrown when its rider falls). The sweeper takes rubbish
// only in a cluster of SWEEP.need pieces in the road (sweeper.js): a piece on the pavement, or a lone one, lay for ever — the zatoka's soak:
// rubbish 13 → 78, scooters 0 → 12 in 100 game minutes, and the sweep calls of the clusters came again and again (open calls up to 39 in 2 h).
// Now each has the life of the real thing: a piece of rubbish goes PLIFE.trash steps after it fell (the wind, a caretaker), a scooter
// PLIFE.scoot steps after it was dropped (the operator collects it) — while it is in nobody's frame (NEAR.out, margin PLIFE.m) and the nearest
// player is over PLIFE.far away; never one lifted (a forklift's, cargo.js) nor one gone already. Over the cap (PLIFE.capTrash, capScoot) the
// oldest such ones go first even before their time (still never in a frame). When a thing fell is kept beside the world (a WeakMap, from the
// step it was first counted — as veh_left.js), never in W: a world where nothing goes steps and hashes as before.
// And a sweep call no sweeper was sent to yet closes when its mess is gone — fewer than SWEEP.need pieces in the road within 2 × SWEEP.cluster
// of it (a cluster's pieces lie within SWEEP.cluster of one of them and the call's point is their middle: at its start all of them are):
// faded, capped (D425), gone by its life, swept by a sweeper passing for another call. sweepCalls opens a call only for such a cluster,
// but it then waited SVC.expire (6000 steps) for one of the two sweepers whatever happened to its mess.
const PLIFE = { on: CITYSW('plife', typeof FURKI_PLIFE !== 'undefined' ? FURKI_PLIFE : true), trash: 180 * 23, scoot: 300 * 23, far: 15, m: 2, every: 23,
  capTrash: 60, capScoot: 16 };   // (3 and 5 game minutes; the soak's 100 min had 78 pieces and 12 scooters lying — no cap was reached by D457's ages)
const PLIFE_AT = new WeakMap();   // a prop → the step it was first counted at
function stepPlife(W) {   // sim.js tick, after the scooters: once every PLIFE.every steps
  if (!PLIFE.on || W.cycle % PLIFE.every || !W.props) return;
  const live = { trash: [], scooter: [] };
  for (const p of W.props) { if (p.gone || p.lifted || !live[p.kind]) continue; if (!PLIFE_AT.has(p)) PLIFE_AT.set(p, W.cycle); live[p.kind].push(p); }
  const unseen = (p) => NEAR.out(W, p.x, p.y, PLIFE.m) && NEAR.of(W, p.x, p.y).d > PLIFE.far;
  for (const [kind, age, cap] of [['trash', PLIFE.trash, PLIFE.capTrash], ['scooter', PLIFE.scoot, PLIFE.capScoot]]) {
    const L = live[kind].sort((a, b) => PLIFE_AT.get(a) - PLIFE_AT.get(b)); let n = L.length;   // (the oldest first)
    for (const p of L) { const old = W.cycle - PLIFE_AT.get(p) >= age; if (!old && n <= cap) continue; if (!unseen(p)) continue; p.gone = true; n--; } }
  sweepGone(W); }
function sweepGone(W) {   // the sweep calls waiting for a sweeper whose mess is gone: closed
  if (!W.calls || typeof messItems !== 'function' || !W.calls.some((c) => c.kind === 'sweep' && !c.done && !c.unit)) return;
  const C = W.calls.filter((c) => c.kind === 'sweep' && !c.done && !c.unit), r = 2 * SWEEP.cluster;   // v247 (D460): the road test only for pieces near a call
  const items = messItems(W).filter((m) => C.some((c) => Math.hypot(m[0] - c.x, m[1] - c.y) < r) && inRoad(m[0], m[1]));   // (the same count a call; ~150 pieces
  for (const c of C) if (items.filter((m) => Math.hypot(m[0] - c.x, m[1] - c.y) < r).length < SWEEP.need) c.done = true; }   // each through LOTS before)
