// @furki rank=446 core
// @furki export=SPAWNRUSH,spawnRush
// @furki switch=SPAWNRUSH url=spawnrush default=on z=Z230 d=D1030 v=v270 — SPAWNRUSH=0: a fast driver's ring is refilled only by the 9-step windows, as v269 (the town empties ahead of him)
// furki sandbox — Z230 (D1023 option (c), D1030; Michał 6.12: „kolejne odcinki miasta sprawiają wrażenie wymarłych”; OWN): SPAWNRUSH, the
// town's refill scaled with the driver's speed. The town gives one car a spawn window (one every 9 steps, traffic_spawn.js spawnStep) to the
// ring that lacks the most (Z148); a ring moving at v b/step loses its cars across its trailing edge at about 2·N·v/(π·R) a step (N cars
// spread over a disc of R = 30 b — the flux through its back half), ≈ 0.19 a step at 0.5 b/step with N = 18, against the window's 0.11
// shared by every ring. z230_spawnpass (3), zatoka, route `port` seed 23: P0 driving east at 0.5 b/step, steps 1600–1710 — 24 cars gone
// (22 left behind out of the ring) and 8 born; the ring down to 2 (D1023).
// SPAWNRUSH: each player moving at v ≥ `vMin` b/step (the larger of his last step and his smoothed travel, SPAWNAHEAD's P.fwd: the smoothing
// alone lags ≈ 2 s behind a start, the ring emptied meanwhile — port 23 steps 1645–1670) earns k·v cars a step,
// k being 2·want/(π·ring), the rate his ring loses them, no tuned constant (want: his ring's count, 18 or a bot's 8, Z268's rural share);
// while his ring holds fewer than `want` and the town is under its cap, every whole credit is one more car for his ring — spawnTraffic's own
// spot (citySpawnSpot: SPAWNAHEAD's band ahead of him first, 11–26 b, out of everyone's sight, every legality check). A ring at its count
// keeps no credit (no burst after it); a spot not found spends the credit (bound: at most ⌈k·v⌉ ≤ 1 more spot search a player a step —
// ≈ one every 4 steps at full speed, only while his ring is short). On foot (< 0.2 b/step) nothing changes; a still player is FLOORFILL's.
// SPAWNRUSH.on false (build_core.sh SPAWNRUSH=0, ?spawnrush=0) — the town as v269, trace for trace (P.rush never written).
const SPAWNRUSH = { on: MAPCAP.townTraffic && CITYSW('spawnrush', typeof FURKI_SPAWNRUSH !== 'undefined' ? FURKI_SPAWNRUSH : true), vMin: 0.2, keep: 1 };
function spawnRush(W) {   // spawnStep, every step in the town after the window: more cars for a fast player whose ring is short
  if (!SPAWNRUSH.on || !SPAWNAHEAD.on) return;
  for (const P of W.players) { const F = P.fwd, v = F ? Math.max(Math.hypot(F[2], F[3]), F[4] || 0) : 0; if (v < SPAWNRUSH.vMin) { if (P.rush) P.rush = 0; continue; }
    const q = posOf(W, P), want = Math.round((P.bot ? CITYTRAF.bot : CITYTRAF.count) * lifeK('cars', q, W)); let own = 0, live = 0;   // (as cityTrafficNeed, spawnStep)
    for (const V of W.veh) if (V.ai && V.state !== 'wreck' && !notTraf(V)) { if (!V.ai.exit) live++; if (Math.hypot(V.st.x - q.x, V.st.y - q.y) <= CITYTRAF.ring) own++; }
    if (own >= want) { P.rush = 0; continue; }
    P.rush = Math.min(SPAWNRUSH.keep + 1, (P.rush || 0) + 2 * want * v / (Math.PI * CITYTRAF.ring)); if (P.rush < 1 || live >= CITYTRAF.cap) continue;
    P.rush -= 1; spawnTraffic(W, q, P); } }   // (found or not: the credit is spent)
