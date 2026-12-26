// @furki rank=440 core
// @furki export=SPAWNAHEAD,fwdTrack,fwdBand,fwdSpan,fwdSpot
// @furki switch=SPAWNAHEAD url=spawnahead default=on z=Z230 v=v219 — SPAWNAHEAD=0: the town's new cars as v217 (no band ahead of a moving player, the floor of 11 for everyone; spawn_ahead.js)
// furki sandbox — Z230 S1 fix 2 (GitHub #3 §1, Michał: the town looks dead while you drive; docs/z230-baseline.md; OWN): SPAWNAHEAD, the
// town's new cars born ahead of a moving player. Before it a spot for a new car was 30 draws among all the town's streets (kept only 11–26 b
// from the ring's owner and out of everyone's sight), and only when those failed and fewer than 11 cars were round him, 30 more among the
// stretches within 26 b (Z169 CITYSPAWN). Driving alone 43–45 % of the windows gave no car (whole-town draws failed, 11 or more cars round
// him), and the cars came as often behind him as ahead (714 : 645) — gone out of his ring before he saw them.
// Now, while the ring's owner moves (his place's change smoothed over ≈ 2 s: fwdTrack, P.fwd), the first 30 draws are among the stretches
// within 26 b that lie at least `lead` b ahead of him along his travel (6 b standing still … 14 b at 0.67 b/step: farther ahead the faster he
// goes) — the same legality checks (world_city.js spawnDraws: 11–26 b, out of ALL players' sight, not over water, not on a car, the
// drawbridge, a flyover, a curve, the diagonal avenue's mouths, 3 b before a junction), only the stretch is chosen by his travel; on his
// own street (within 3 b of his line) a car driving his way only 12 b or more ahead of him (fwdLane: nearer, every one born there was a
// slow car to queue behind; with none at all, too few ahead — tuned on seeds 7, 11 among 0 / 12 / 18 / 24 / never) and, while he drives
// fast (his step or its average over `vLane` b/step), never in his own lane (within `mine` b of his line). v219 fix (z162 red): a car born
// 12–26 b ahead in his lane, slower than him, was rammed by a driver flat out — z162 seeds 7, 11, zatoka / miasto: his car wrecked
// 3 / 3 times (1 / 2 with SPAWNAHEAD off), now 25 / 26 such hits, 2 / 1 wrecks (the held-out z230_ahead result was seen once, before vLane); in the next lane he passes it (vLane tuned on
// seeds 7, 11 among 0.25 / 0.35 / 0.4 / 0.45: below 0.45 the probe's autopilot, slower, got too few cars ahead on zatoka). The lane test
// holds in all three stages of a moving owner's window (fwdLane in citySpawnSpot); a standing owner's window is v217's. When
// those fail, v217's whole-town draws; when those fail, the 26 b stretches all round him even with 11 or more cars there (the floor is for
// a standing owner, as v217). The smoothing is the U-turn's hysteresis: driving back at 0.3 b/step after 0.3 forward, the old band holds
// ≈ 1 s, then none (under 0.05 b/step) for ≈ 0.7 s, the new one from ≈ 1.7 s; a short reverse barely moves it. A jump of > 2 b in a step (a
// respawn, a door) restarts it.
// Spot draws per window: ≤ 90 when the owner moves (30 ahead + 30 whole town + 30 round him; v217 ≤ 60), as v217 when he stands; plus
// one pass over the town's streets for the ahead band. Only distances and W.R: the draws themselves.
// SPAWNAHEAD.on false (build_core.sh SPAWNAHEAD=0, ?spawnahead=0) — the town's spawn as v217, trace for trace (P.fwd never written).
const SPAWNAHEAD = { on: CITYSW('spawnahead', typeof FURKI_SPAWNAHEAD !== 'undefined' ? FURKI_SPAWNAHEAD : true), k: 1 / 40, vMin: 0.05, jump: 2,
  lead: 6, leadV: 12, leadMax: 14, tries: 30, own: 3, far: 12, mine: 0.6, vLane: 0.45 };
function fwdTrack(W) {   // every step in the town: each player's smoothed travel, P.fwd = [x, y, vx, vy, s] (his last place, the average step, the last step's length)
  const S = SPAWNAHEAD; for (const P of W.players) { const q = posOf(W, P), F = P.fwd; if (!F) { P.fwd = [q.x, q.y, 0, 0]; continue; }
    let dx = q.x - F[0], dy = q.y - F[1]; if (Math.hypot(dx, dy) > S.jump) { dx = 0; dy = 0; F[2] = 0; F[3] = 0; }   // (a jump: start again)
    F[0] = q.x; F[1] = q.y; F[2] += S.k * (dx - F[2]); F[3] += S.k * (dy - F[3]); F[4] = Math.hypot(dx, dy); } }
function fwdBand(P) {   // a moving player's forward band: { fx, fy, m } (his travel's direction, how far ahead it starts) or null
  const F = SPAWNAHEAD.on && P && P.fwd, v = F ? Math.hypot(F[2], F[3]) : 0; if (v < SPAWNAHEAD.vMin) return null;
  return { fx: F[2] / v, fy: F[3] / v, m: Math.min(SPAWNAHEAD.leadMax, SPAWNAHEAD.lead + SPAWNAHEAD.leadV * v),
    fast: Math.max(v, F[4] || 0) > SPAWNAHEAD.vLane }; }
function fwdSpan(near, A) {   // the part of a run within 26 b of near and at least A.m ahead of him: [t0, t1] (empty when t1 <= t0)
  return (R) => { const u = R.hz ? near.x : near.y, c = R.hz ? near.y : near.x, e = Math.sqrt(Math.max(0, CITYTRAF.spawnMax ** 2 - (R.c - c) ** 2));
    let t0 = Math.max(R.a + 2, u - e), t1 = Math.min(R.b - 2, u + e); const gu = R.hz ? A.fx : A.fy, base = (R.c - c) * (R.hz ? A.fy : A.fx);
    if (Math.abs(gu) < 1e-9) { if (base < A.m) t1 = t0; } else if (gu > 0) t0 = Math.max(t0, u + (A.m - base) / gu); else t1 = Math.min(t1, u + (A.m - base) / gu);
    return [t0, t1]; }; }
function fwdSpot(W, near, A, all) {   // up to SPAWNAHEAD.tries draws in the forward band (spawnDraws: every legality check), [x, y, d, lane] or null
  const span = fwdSpan(near, A), runs = all.filter((R) => { const [t0, t1] = span(R); return t1 > t0; });
  return runs.length ? spawnDraws(W, near, runs, span, SPAWNAHEAD.tries, fwdLane(near, A)) : null; }
function fwdLane(near, A) {   // a spot's test: on his own street (within `own` b of his line) driving his way only `far` b ahead or more
  return (x, y, d, R) => { const dv = DIRS[d], dx = x - near.x, dy = y - near.y, mine = Math.abs(dx * A.fy - dy * A.fx) < SPAWNAHEAD.mine;
    return !(Math.abs(R.c - (R.hz ? near.y : near.x)) < SPAWNAHEAD.own && dv[0] * A.fx + dv[1] * A.fy > 0.5 && ((mine && A.fast) || dx * A.fx + dy * A.fy < SPAWNAHEAD.far)); }; }
