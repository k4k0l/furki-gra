// @furki rank=445 core
// @furki export=SPAWNPASS,spawnPass
// @furki switch=SPAWNPASS url=spawnpass default=on z=Z230 d=D354 v=v242 — SPAWNPASS=0: a town spawn window whose ring found no spot is lost, as v241 (one player: the same either way)
// furki sandbox — zfix241 (D354, D350's z230_ahead red on miasto, OWN): a town spawn window (one every 9 steps, traffic_spawn.js spawnStep)
// goes to the ring that lacks the most cars (world_city.js cityTrafficNeed, Z148). With a second player standing, his ring (want 18) is
// mostly the needier one, yet it sits at or above the floor (11) where only the whole town's 30 draws may give him a car, and those mostly
// find none: in z230_ahead's two-player runs (miasto, seeds 23/31/47) 109–145 of ~270 windows ended so (`nospot:floor`) — every one a car
// the driving player, whose band ahead had room, never got. His longest stretch with no car in his frame nor ahead: median 1.55 s (v240's
// switches 0.8; which of v241's changes tips it moves from run to run — each run's gap is one episode). SPAWNPASS: a window that bore no
// car passes, the same step, to the next ring that lacks cars (its own spot and checks — spawnTraffic); with one player there is no next
// one: his trace unchanged, draw for draw. Measured: miasto 1.55 → 0.7 s, zatoka 1.05 → 0.95 s (z230_ahead, two players)
const SPAWNPASS = { on: MAPCAP.townTraffic && CITYSW('spawnpass', typeof FURKI_SPAWNPASS !== 'undefined' ? FURKI_SPAWNPASS : true) };
function spawnPass(W, live, N, n0) {   // spawnStep: N's window (n0: the vehicles before it) bore no car — the next ring that lacks cars gets it
  if (!SPAWNPASS.on || !N || W.veh.length !== n0) return; const N2 = cityTrafficNeed(W, live, N.P); if (N2) spawnTraffic(W, posOf(W, N2.P), N2.P); }
