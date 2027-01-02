// @furki rank=630 core
// @furki export=PEDFAIR,pedFair
// @furki switch=PEDFAIR url=pedfair default=on z=Z230 v=v217 — PEDFAIR=0: the town's pedestrian refill as v213 (one town-wide target, tries from player 0; peds_fair.js)
// furki sandbox — Z230 S1 fix 1 (GitHub #3 §1, Michał: the town looks dead while you drive; docs/z230-baseline.md; OWN): PEDFAIR, a fair
// per-player pedestrian deficit for the town's refill (sim.js cityPeds). Before it the town had one target for everyone (32 + 16 per
// other player, at most 72) and the refill handed its 3 tries a window to players 0, 1, 2 in turn from player 0 every time: players 3…7
// never got a try, a failed spot used up that player's turn, and a standing player's full ring held the whole town's target while the
// driver's ring stayed empty (baseline: 2 players — the driver short of people 44–83 % of the drive; the worst player's p5 0 for n ≥ 2).
// Now each player owns a share of the same target (target / n: 32 alone, 24 of 48 for two, 14.4 of 72 for five), his deficit = his share
// minus the living people within 24 b of him; each try goes to the player with the fewest failed tries this window, among those to the
// largest deficit, ties from a start that turns with the window (not player 0); a failed spot puts only that player behind the others
// and counts against his own deficit for the rest of the window (as v213 counted it against the town's: alone, the refill is v213's
// step for step), it takes nobody's turn. The refill keeps pace with the target: ⌈3 · target / 32⌉ spot searches a window (3 alone as before, 5 for
// two, 6 for three, 7 from four on: at most 2.3× today's work, only while someone is short; the first fill: as many as the target).
// The target stays min(72, 32 + 16 (n − 1)) but is no longer a hard cap on the town's total (v217 review, D148): the refill fills each
// player's own deficit, so a player who holds more than his share (a standing one amid a crowd) no longer counts against the others
// (before he used up the town's 72) — with 5 players the peak within 24 b of anyone rose 80–83 → 93–103 (roles, dogs, police included). Only distances
// and the world's cycle: no draw of W.pR beyond the spot searches themselves.
// Z268 (D209): a player deep in a board's countryside owns a smaller share (wies.js ruralK: data `rural.peds`, a quarter on zatoka's village).
// PEDFAIR.on false (build_core.sh PEDFAIR=0, ?pedfair=0) — the refill as v213, trace for trace.
const PEDFAIR = { on: CITYSW('pedfair', typeof FURKI_PEDFAIR !== 'undefined' ? FURKI_PEDFAIR : true), tries: 3 };
const pfCount = (live, q, far) => { let n = 0; for (let i = 0; i < live.length; i++) { const p = live[i]; if (Math.hypot(p.x - q.x, p.y - q.y) < far) n++; } return n; };   // (the
// ones within far of q — v283perfC: counted, no list made)
function pedFair(W, live, want, first, L = W.players) {   // the window's picker (more: a try left and someone short, pick: his index, got: the result;
  // L: the rings' owners — Z356: with the free camera's eye, oko.js lifeEyes)
  const n = L.length, share = want / n, rot = Math.floor(W.cycle / 10) % n, far = CITYPEDS.far, pos = L.map((P) => posOf(W, P));
  const def = pos.map((q) => share * lifeK('peds', q, W) - pfCount(live, q, far)), fail = pos.map(() => 0);
  let left = first ? want - live.length : Math.ceil(PEDFAIR.tries * want / CITYPEDS.base), pk = -1;
  return {
    more() { pk = -1; if (left <= 0) return false;
      for (let j = 0; j < n; j++) { const i = (rot + j) % n; if (def[i] <= 0) continue;
        if (pk < 0 || fail[i] < fail[pk] || (fail[i] === fail[pk] && def[i] > def[pk])) pk = i; }
      return pk >= 0; },
    pick() { left--; return pk; },
    got(i, s) { if (!s) { fail[i]++; def[i]--; return; } pos.forEach((q, j) => { if (j === i || Math.hypot(s.x - q.x, s.y - q.y) < far) def[j]--; }); } };
}
