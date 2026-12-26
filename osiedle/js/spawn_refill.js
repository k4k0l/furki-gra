// @furki rank=450 core
// @furki export=JUMPFILL,jumpTrack,jumpFill
// @furki switch=JUMPFILL url=jumpfill default=on z=Z230 v=v223 — JUMPFILL=0: no more cars for a player who has just jumped (released at the police station, a respawn): the town as v221
// @furki switch=JUMPFILL — (spawn_refill.js)
// furki sandbox — Z230 S1 fix 3 (GitHub #3 §1, Michał: the town looks dead while you drive; docs/z230-baseline.md, KOLEJKA D144, D155; OWN):
// JUMPFILL, the town's traffic round a player whose place has just jumped. Measured on v221 with the S0 harness and a police chase (level 5
// raised every 800 steps: roadblocks, arrests; seeds 7, 11, 23, 31, 47) and with scripted arrests, both towns: during a chase the ring round
// the hunted player stays full (car-short 0.8–4.3 % of the steps); 130 roadblocks cost the spawn 11 windows of 29 360 (the spot drawn on the
// shut street) — no measurable emptiness. What empties the town is the jump: arrested, the player is released at the police station's
// door (police.js release), his ring stays behind, and the new one fills at the town's cadence, one car a window (9 steps): 73–121 steps
// (≈ 4 s) until 9 cars are round him again, after every release; car-short in the 600 steps after a release 4.2–7.2 %.
// JUMPFILL: a player on foot whose place moved more than `jump` b in one step (the release at the station, a respawn; a car does ≤ 0.67 b/step)
// gets up to `k` − 1 more cars in each spawn window for `win` steps, while his ring holds fewer than `top` (the town's own floor for a ring,
// CITYSPAWN.floor 11 — Z169; a bot's target 8) and the town is under its cap — each one spawnTraffic's own spot (citySpawnSpot: 11–26 b from
// him, out of everyone's sight, every legality check); the first failure ends them; above the floor the town's usual refill (SPAWNAHEAD for a
// moving player). Up to the ring's full 18 instead: after a release the same (9 cars in 20–23 steps), the whole drive's car gap shorter
// on 4 of 8 rows by 0.15–0.45 s (2 rows 0.05 s longer), and z148_test red on zatoka (its crossing is a jump: 58 % < 60 %; on 16 seeds
// noise) — D155. Bound: ≤ 2 more spot searches a window, only for `win` steps after a jump. Trace: moves only after a jump.
// JUMPFILL.on false (build_core.sh JUMPFILL=0, the page ?jumpfill=0) — the town as v221, trace for trace.
const JUMPFILL = { on: CITYSW('jumpfill', typeof FURKI_JUMPFILL !== 'undefined' ? FURKI_JUMPFILL : true), jump: 2, win: 300, k: 3, top: CITYSPAWN.floor };
function jumpTrack(W) {   // every step in the town: a player whose place moved more than `jump` b in one step and who is on foot — P.jumpT
  // (P.jumpAt: his last place). The game's jumps land you on foot (police.js release, sim.js respawn); a car moved in one step is a test's or
  // a scene's setup (z162_popin_test puts its car back at its run's start — the cars filled in ahead of it were rammed at full throttle)
  for (const P of W.players) { const q = posOf(W, P), A = P.jumpAt;
    if (A && P.foot && Math.hypot(q.x - A[0], q.y - A[1]) > JUMPFILL.jump) P.jumpT = W.cycle; P.jumpAt = [q.x, q.y]; } }
function jumpFill(W) {   // in a spawn window: more cars for each player who jumped within `win` steps, while his ring is short
  for (const P of W.players) { if (P.jumpT == null || W.cycle - P.jumpT > JUMPFILL.win) continue;
    const want = Math.min(P.bot ? CITYTRAF.bot : CITYTRAF.count, JUMPFILL.top);
    for (let k = 1; k < JUMPFILL.k; k++) { const q = posOf(W, P); let live = 0, own = 0;
      for (const V of W.veh) if (V.ai && V.state !== 'wreck' && !notTraf(V)) { if (!V.ai.exit) live++; if (Math.hypot(V.st.x - q.x, V.st.y - q.y) <= CITYTRAF.ring) own++; }   // (as spawnStep, cityTrafficNeed)
      if (own >= want || live >= CITYTRAF.cap) break;
      const n0 = W.veh.length; spawnTraffic(W, q, P); if (W.veh.length === n0) break; } } }
