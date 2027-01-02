// @furki rank=401 core
// @furki export=ZGNIOT,zgniotPin,zgniotPed,zgniotHeavy,zgniotMove
// @furki switch=ZGNIOT url=zgniot default=on z=Z472 d=D1100 v=zgniot — ZGNIOT=0: a heavy vehicle pinning a pedestrian or a player to a wall
// @furki switch=ZGNIOT — at a crawl stops on him as a car does (v270): nobody is crushed
// furki — Z472 (from Z454: a player pinned another against a wall with his car and he did not die; D1100–D1102, OWN, to Michał's veto). Pinned to a wall at a crawl:
// a light car still stops on you (collide.js vehicleVsPlayer — every brush against a person at a wall would be a death otherwise); a heavy one
// (VT mass ≥ ZGNIOT.m: the bus, the lorries, the tractor unit, the roller, the tank — not a boat) crushes him bit by bit: damage every step
// while it holds him there (ZGNIOT.T s from full health to death), a crunch, a groan, blood on the wall's foot, its driver's frag. Let go —
// it backs off, he steps aside along the wall — and the counting stops (the damage done stays: odrodzenie.js gives the health back).
// A pedestrian the same, under a player's heavy vehicle (sim.js: the push out of a car that would put him into the wall keeps him out of it and
// crushes him instead; traffic's buses and lorries at a stop keep v270's shove — no massacre at the bus bays, D1101).
// Core: the host's world — the network guest sees the death, the blood and the body through the host's frames (netgore.js, replicate.mjs).
const ZGNIOT = { on: CITYSW('zgniot', typeof FURKI_ZGNIOT !== 'undefined' ? FURKI_ZGNIOT : true), m: 2.4, T: 1.5, gap: 3, r: 0.03, blood: 4, say: 10,
  col: 'rgba(150,18,16,0.85)' };   // t of mass; s to death from full health; steps a let-go still counts as held; b from a wall: pinned (a pedestrian);
  // every `blood` steps a splat; every `say` steps a line
function zgniotHeavy(V) { return !!(ZGNIOT.on && V && V.t && !V.t.boat && (V.t.m || 0) >= ZGNIOT.m); }   // → a vehicle that crushes
function zgniotMove(W, V, dx, dy) {   // V held off the wall by the body (dx, dy) — a tractor with its trailer moves as one set (v272fix, D1515: this push comes
  // after naczepa.js naczSpoj; the tractor alone moved back left the kingpin up to 0.065 b off the fifth wheel — zsz1_naczepa_test sciana)
  V.st.x += dx; V.st.y += dy; const U = typeof naczDruga === 'function' ? naczDruga(W, V) : null; if (U) { U.st.x += dx; U.st.y += dy; } }
function zgniotHeld(W, q) {   // the crush's counter on q (a foot or a pedestrian) → the steps it held him this time (a gap ≤ ZGNIOT.gap counts as held)
  const Z = q.zg && W.cycle - q.zg.c <= ZGNIOT.gap ? q.zg : (q.zg = { c: W.cycle - 1, n: 0 }); const d = Math.max(1, W.cycle - Z.c); Z.c = W.cycle; Z.n += d;
  return d; }
function zgniotBlood(W, x, y, n, k) {   // the blood at his feet, growing while he is crushed; k: the splat's grow factor
  if (n % ZGNIOT.blood) return; W.splats.push({ x: x + Math.sin(n * 2.3) * 0.04, y: y + Math.cos(n * 1.7) * 0.04, r: 0.05 + 0.1 * Math.min(1, k), col: ZGNIOT.col });
  while (W.splats.length > 60) W.splats.shift(); }
function zgniotPin(W, V, P, f, dx = 0, dy = 0) {   // collide.js vehicleVsPlayer: player P on foot (f) pinned by V to a wall this step, the wall's push
  // back dx, dy → true: V crushes — his body holds it off the wall (moved back as he was) until he is dead
  if (!zgniotHeavy(V) || P.dead) return false; zgniotMove(W, V, dx, dy);
  const d = zgniotHeld(W, f), dmg = 100 / (ZGNIOT.T * CPS), n = f.zg.n, who = V.t.bus ? 'autobus' : V.t.name.split(' ')[0];
  P.hp = Math.max(0, (P.hp ?? 100) - dmg * d); zgniotBlood(W, f.x, f.y, n, n / (ZGNIOT.T * CPS)); f.walking = false;
  if (n % 6 === 1) W.sfx.push({ type: 'crush', u: Math.min(1, n / (ZGNIOT.T * CPS)) }); if (n === 1 || n % 12 === 0) W.sfx.push({ type: 'scream' });
  if (P === W.players[0]) W.shake = Math.max(W.shake || 0, 3); wstrzas(W, 3, P);
  if (P.hp > 0) { if (n === 1 || n % ZGNIOT.say === 0) event(W, 'hit', `${who} miażdży cię o ścianę — zdrowie ${Math.ceil(P.hp)}, uciekaj wzdłuż ściany!`, P.id); return true; }
  f.zg = null; W.splats.push({ x: f.x, y: f.y, r: 0.24, col: ZGNIOT.col }); while (W.splats.length > 60) W.splats.shift();
  W.smears.push({ x0: f.x, y0: f.y, x1: f.x + Math.sin(V.st.heading * D2R) * 0.3, y1: f.y + Math.cos(V.st.heading * D2R) * 0.3, w: 0.12 });
  if (W.smears.length > GORE.smears) W.smears.shift(); V.blood = 1; W.sfx.push({ type: 'crush', u: 1 });
  const K = playerDies(W, `zgniótł cię ${who} o ścianę`, P) && (typeof carBlame === 'function' ? carBlame(W, V) : null);
  if (K && K !== P) carFrag(W, K, P); return true; }   // (zlanB, D880: its driver's frag, as a run-over)
function zgniotPed(W, V, p) {   // sim.js (a walker shoved out of a car) and collide.js vehicleVsPeds' touch: pedestrian p pushed by V this step — at
  // a wall, V heavy, a player's and pressing on: held out of the wall (V moved back as he was, stopped on him), crushed → true
  if (!zgniotHeavy(V) || Math.abs(V.st.v) < 0.002 || !carOf(W, V, true)) return false; const [x, y] = pushOutFixed(p.x, p.y, ZGNIOT.r), dx = x - p.x, dy = y - p.y;
  if (Math.hypot(dx, dy) < 1e-6) return false; p.x = x; p.y = y; zgniotMove(W, V, dx, dy); V.st.v = 0; V.st.w = 0; zgniotHeld(W, p);
  const n = p.zg.n, T = ZGNIOT.T * CPS; zgniotBlood(W, p.x, p.y, n, n / T); if (n % 6 === 1) W.sfx.push({ type: 'crush', u: Math.min(1, n / T) }); if (n % 12 === 1) W.sfx.push({ type: 'scream' });
  if (n < T) return true; p.zg = null; W.splats.push({ x: p.x, y: p.y, r: 0.22, col: ZGNIOT.col }); while (W.splats.length > 60) W.splats.shift(); V.blood = 1;
  kill(W, p, V, `pieszy zgnieciony o ścianę (${V.t.bus ? 'autobus' : V.t.name.split(' ')[0]})`, null); return true; }
