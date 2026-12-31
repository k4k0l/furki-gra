// @furki rank=290 core
// @furki export=newPlayer,adoptPlayer,posOf,playersPos,nearestPlayer,playerById,removePlayer,MPFIX,onPlayerGone
// furki sandbox — CEL-MP MP1 S1 (from the 27.11 evaluation, alias_step1.js): the state of a player lives in W.players[k]; the old W.* names
// are accessors onto W.players[0] for now, so every module keeps working unchanged (the reference trace must stay the same: golden_test).
// Then the player explicit in the functions (S2), the car a reference (S3, carRef) and the town serving N players (S5).
const PLAYER_FIELDS = ['foot', 'drive', 'entering', 'dead', 'busted', 'deathCause', 'wanted', 'wantedT', 'wantedFlash', 'unseenT', 'roadblock', 'sprayT',
  'hp', 'inv', 'weapon', 'cool', 'punchT', 'punchN', 'lastSwitch', 'mgSub', 'fireLock', 'hintCar', 'score', 'kills', 'chain', 'lastKill', 'money', 'cam', 'hornPrev', 'sirenOn',
  'crane', 'tipMsg'];
// Z117 slice 9 (the verifier's review of the network game): what was the first player's alone is every player's — the ferry carries everyone
// standing on its deck (ferry.js), the drawbridge waits for everyone on its span and its raised leaves hold everyone back (bridge.js), a
// release from arrest heals the one released (police.js). on: false — the first player only, as before (the golden traces' check)
const MPFIX = { on: true };
function adoptPlayer(W) {   // move the player's fields into W.players[0] and leave accessors behind (same values, same order of reads)
  const P = { id: 0 }; for (const k of PLAYER_FIELDS) { if (k in W) P[k] = W[k]; delete W[k]; }
  W.players = [P];
  for (const k of PLAYER_FIELDS) Object.defineProperty(W, k, { get() { const P = this.players[0]; return P ? P[k] : undefined; },   // S8: none left —
    set(v) { const P = this.players[0]; if (P) P[k] = v; }, enumerable: true, configurable: true });   // nothing to read, nothing to keep
  carRef(W, P); return W;
}
function carRef(W, P) {   // MP1 S3: the player's car is a reference (P.car) that survives any reshuffle of W.veh; drive is now its index,
  // -1 once the car has left the world — exactly what the old index gave after the W.drive = W.veh.indexOf(driven) fix-ups
  const d = P.drive; delete P.drive; P.car = d == null ? undefined : W.veh[d];
  Object.defineProperty(P, 'drive', { get() { return this.car ? W.veh.indexOf(this.car) : -1; }, set(v) { this.car = v == null ? undefined : W.veh[v]; },
    enumerable: false, configurable: true });
}
function keepPose(W) {   // Z113: where each vehicle and person stood before this step, kept on the thing itself; the picture between two steps
  // lerps from it (people by their place in the list: a newcomer or a removal shifted everyone after him — drawn from a neighbour's spot)
  for (const V of W.veh) V.pv = { x: V.st.x, y: V.st.y, h: V.st.heading }; for (const p of W.peds) p.pv = [p.x, p.y];
}
function posOf(W, P) {   // MP1 S4: where a player is — on foot or his car (as W.foot || W.veh[W.drive].st; also while newWorld is building)
  if (!P) { if (!W.players) return W.foot || W.veh[W.drive].st; P = W.players[0]; }
  if (!P) return { x: WW / 2, y: WH / 2, heading: 0, v: 0, lay: 0 };   // S8: nobody in the world — its centre stands in for "you"
  return P.foot || P.car.st;
}
function playersPos(W) { return W.players.map((P) => posOf(W, P)); }   // S4: every player's position (S5: police, spawning, removal by view)
function nearestPlayer(W, x, y) {   // S4: the player nearest a point and his distance
  if (!W.players || !W.players.length) { const q = posOf(W); return { P: null, d: Math.hypot(q.x - x, q.y - y) }; }   // (building; S8: nobody)
  let best = null, bd = Infinity; for (const P of W.players) { const q = posOf(W, P), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = P; } }
  return { P: best, d: bd };
}
function playerById(W, id) { return id == null ? W.players[0] : W.players.find((Q) => Q.id === id); }   // S8: one who left — nobody   // S5.3: a player by id (none: the first)
function newPlayer(W, id, x, y, heading = 0) {   // MP1 S8: a player joins on foot at (x, y) — every field a player has, no car of his yet
  const P = { id, foot: { x, y, heading, walking: false, down: 0 }, drive: null, entering: null, dead: 0, busted: 0, deathCause: null, wanted: 0, wantedT: 0,
    wantedFlash: 0, unseenT: 0, roadblock: false, sprayT: 0, hp: 100, inv: { pistol: 0, mg: 0, rocket: 0, flame: 0 }, weapon: null, cool: 0, punchT: 0, punchN: 0,
    lastSwitch: 0, mgSub: 0, fireLock: false, hintCar: null, score: 0, kills: 0, chain: 0, lastKill: -999, money: 0,
    cam: { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }, hornPrev: false, sirenOn: false, crane: false, tipMsg: null };
  carRef(W, P); W.players.push(P); return P;
}
const PGONE = [];   // Z231 (D422): what a module keeps per player id — each module adds its own forgetting (onPlayerGone), removePlayer runs them all
function onPlayerGone(fn) { PGONE.push(fn); }
function removePlayer(W, id) {   // S8: a player leaves — his bag falls, his bullets vanish, his police go home; the world goes on (with nobody too)
  const P = W.players.find((Q) => Q.id === id); if (!P) return false;
  for (const f of PGONE) f(W, id);   // (Z231: the bots' memory of him, the base's alert, the uncle's greeting — never read again for a gone id)
  if (W.bag && W.bag.holder === ptok(P)) dropBag(W);
  if (P.crane && W.magnet) W.magnet.manual = null;
  W.shots = W.shots.filter((s) => s.pid !== id);
  for (const V of W.veh) { if (V.cop && V.cop.target === id) V.cop.mode = 'leave'; if (V.chainBy === id) V.chainBy = null; }
  for (const c of W.calls || []) if (c.ref && c.ref.chainBy === id) c.ref.chainBy = null;   // D2209 (v276k): a wreck gone from W.veh a service's call still holds
  for (const p of W.peds) { if (copUp(p) && p.target === id) { p.tk = null; p.after = null; request(W, p, 'flee'); p.car = { st: { x: p.x, y: p.y } }; p.timer = 80; p.copOff = true; }
    if (p.burnBy === id) p.burnBy = null; }
  if (typeof kartyLeave === 'function') kartyLeave(W, id);   // Z320 (zmg7, D448): his districts free, his tokens, hand and loan gone (karty.js)
  W.players = W.players.filter((Q) => Q !== P); return true;
}

