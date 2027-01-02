// @furki rank=295 core
// @furki export=NEAR,nearTick,nearD
// @furki phase=nearTick | F1 wejście graczy | oba | F (Z230, D367): oczy graczy po id (pozycja, kadr outOfSight) w WeakMap obok świata; nic w W
// furki sandbox — F „Życie przy graczach” (PLAN-RAMY.md §3 F, v243, Z230; D367): one place answers „who is near this point” and „can anybody
// see it”. NEAR.of(W, x, y) is nearestPlayer (players.js) and NEAR.out(W, x, y, m) is outOfSight (traffic_spawn.js) — the same functions,
// called live, so the order of W.players, who counts as a player (S8: nobody — the world's centre) and the ties (the first in W.players
// wins) stay exactly as they were; outOfSight's 4:3 frame at CAM.hmax with the camera's lead, a split half's own height, the crane's magnet
// and a gadget's camera too. No module calls nearestPlayer or outOfSight itself any more (near_ratchet_test.mjs): a new rule for „near”
// or „seen” is written here once. (The plan's `near(W, x, y)` is NEAR.of: `near` is a local name in 50+ modules and would shadow it.)
// NEAR.tick(W) — once a step (sim.js tick, after the players' input): each player's eyes, ordered by id — where he is, the frame's centre
// with the camera's lead, its half width and half height at the widest zoom (a split half: its own height); kept beside the world in a
// WeakMap (as idm.js IDM_S), never in W, read by the life policy (life.js) — host-only, world state and id only, no wall clock.
const NEAR_EYES = new WeakMap();
function nearTick(W) {   // the players' eyes this step (D367): [{ id, P, x, y, cx, cy, hw, hh }] by id
  const E = []; for (const P of W.players || []) { const q = P.foot || (P.car && P.car.st); if (!q) continue; const cam = P.cam || {}, t = viewTall(P);
    E.push({ id: P.id, P, x: q.x, y: q.y, cx: q.x + (cam.LE || 0), cy: q.y + (cam.LN || 0), hw: 5.9 * CAM.hmax / 2, hh: t * CAM.hmax / 2 }); }
  E.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)); NEAR_EYES.set(W, E); return E; }
function nearD(W) {   // NEAR.d(W) (v248, D471): (x, y) → NEAR.of(W, x, y).d to the bit, for many points of one step — the players' places taken once
  if (!W.players || !W.players.length) return (x, y) => nearestPlayer(W, x, y).d;   // (S8: nobody — the world's centre, as NEAR.of)
  const Q = W.players.map((P) => posOf(W, P)), E = okoEye(W); if (E) Q.push(E.foot);   // (posOf as nearestPlayer: the same objects, read when called;
  // Z356, D552: the free camera's eye, solo or the host, one more — oko.js)
  return (x, y) => {   // the least Math.hypot: hypot (~9× a square root) only where the squared distance is within 1e-9 of the least — the place
    // hypot calls nearest is among them (the two orders differ by a few ulp), so the value is nearestPlayer's (ties: the same value)
    let m = Infinity; for (let j$0 = 0, A$0 = Q; j$0 < A$0.length; j$0++) { const q = A$0[j$0]; const dx = q.x - x, dy = q.y - y, s = dx * dx + dy * dy; if (s < m) m = s; }
    let bd = Infinity; const lim = m * (1 + 1e-9); for (let j$0 = 0, A$0 = Q; j$0 < A$0.length; j$0++) { const q = A$0[j$0];
      const dx = q.x - x, dy = q.y - y; if (dx * dx + dy * dy <= lim) { const d = Math.hypot(dx, dy); if (d < bd) bd = d; } }
    return bd; }; }
const NEAR_OUTF = new WeakMap();
function nearOutF(W, m) {   // NEAR.outF(W, m) (v285a, D2916): (x, y) → NEAR.out(W, x, y, m), the frames taken once a step at the first ask (lodai.js asks for
  // tens of far people and cars a step) — outOfSight's frames (traffic_spawn.js) and the eye's (oko.js okoOut), the same sums; a player's car moved
  // later in the same step is read at the next step (a tier's choice, never a spawn's — those ask NEAR.out live)
  const K = NEAR_OUTF.get(W); if (K && K.c === W.cycle && K.m === m) return K.f;
  const C = [], hx = 5.9 * CAM.hmax / 2 + m; for (const P of W.players || []) { const me = posOf(W, P), hy = viewTall(P) * CAM.hmax / 2 + m;
    C.push([me.x + (P.cam.LE || 0), me.y + (P.cam.LN || 0), hy], [me.x, me.y, hy]); if (P.crane && W.magnet) C.push([W.magnet.x, W.magnet.y, hy]);
    if (P.gadget) C.push([P.gadget.x, P.gadget.y, hy]); }
  const E = okoEye(W); if (E) C.push([E.foot.x, E.foot.y, viewTall(E) * CAM.hmax / 2 + m]);
  const f = (x, y) => { for (let i = 0; i < C.length; i++) { const c = C[i]; if (!(Math.abs(x - c[0]) > hx || Math.abs(y - c[1]) > c[2])) return false; } return true; };
  NEAR_OUTF.set(W, { c: W.cycle, m, f }); return f; }
function nearFoot(W, x, y, ok) {   // NEAR.foot (v257, Z377): the nearest walker — a player on foot, not dead, his foot passing ok(f) (none: P null, d Infinity);
  // the order of W.players and its ties as nearestPlayer's (the first wins); no free-camera eye (a walker's rule: the eye has no feet that scare)
  let P0 = null, f0 = null, bd = Infinity; for (const P of W.players || []) { const f = P.foot; if (!f || P.dead || (ok && !ok(f))) continue;
    const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; P0 = P; f0 = f; } }
  return { P: P0, d: bd, f: f0 }; }
const NEAR = {
  of: (W, x, y) => okoNear(W, nearestPlayer(W, x, y), x, y),   // { P, d }: the nearest player and his distance (players.js — the semantics unchanged;
  // Z356, D552: the free camera's eye when nearer — oko.js, none: the same object)
  d: (W) => nearD(W),   // (x, y) → NEAR.of(W, x, y).d, the same number; for a loop over many points in one step (ragsim.js ragAwake)
  out: (W, x, y, m) => outOfSight(W, x, y, m) && okoOut(W, x, y, m),
  outF: (W, m) => nearOutF(W, m),   // (x, y) → NEAR.out(W, x, y, m) for many points of one step (v285a, D2916: lodai.js)
  // (out: true — in nobody's frame (traffic_spawn.js; m: the margin, default 1 b; Z356: nor the eye's)
  foot: (W, x, y, ok) => nearFoot(W, x, y, ok),   // { P, d, f }: the nearest player on foot, alive, his foot passing ok (v257, Z377: ptaki.js — a roof's walker)
  tick: (W) => nearTick(W),
  eyes: (W) => NEAR_EYES.get(W) || nearTick(W) };   // (a world that has not stepped yet: computed now)
