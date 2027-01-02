// @furki rank=1047 core
// @furki export=MARYN,marSpots,marGang,stepMarynarze,stepMarPed
// @furki switch=MARYNARZE url=marynarze default=on z=Z510 d=D2563 v=v281 — MARYNARZE=0: nobody of the ship's crew on the quay by the ship in the dock (as v280)
// @furki phase=stepMarynarze | F7 piesi | miasto | Z510 (v281i, D2563): marynarze w bieli przy statku w doku — przy graczu w pobliżu, spacer między punktami nabrzeża
// furki — Z510 (Michał 31.12 01:49: „Wokół statku powinni się kręcić marynarze w bieli.”; v281i, D2563, OWN, to his veto). The ship in the dry
// dock (bay.js, map_zatoka_p.js ship: Z194) gets its crew — sailors in white (view_stroje.js outfit 'marynarz': a white uniform, a white cap
// with a dark band, a navy collar) walking up and down the quay along its side and standing by the gangway's foot. As DATA: the board's ship
// row `zaloga` { n — how many, off — b from the quay's edge (the gangway's land end), krok — b between spots, gang — how many stand by the
// gangway }; the spots come from the ship's hull and gangway (marSpots: along the hull's quay side, every krok b, each clear of what stands
// and of the water). They live as the town's people round a player (the pool `marynarze`: within ring[0] b of the ship somebody comes, the
// missing ones are born on their spots out of everyone's sight — at the first look all of them; far from everybody and unseen the town lets
// them go, sim.js cityPeds), never counted in the town's walkers (ownBud). Each walks between his own two spots and stands a while at each
// (stepMarPed — the crews' step, cement.js stepCrewPed; his beat MARYN.beat from his spot — a first try sent each to a spot across the quay and
// four met head on in its narrow strip by the gangway, stuck there); a fright sends him off as any walker and he comes back to it (sim.js: p.crew). The
// dead lie in white (collide.js VESTLESS). Nothing random but the people's own stream at a birth (crowd.js newPed), as every crew's.
const MARYN = { on: typeof CITYSW === 'function' ? CITYSW('marynarze', typeof FURKI_MARYNARZE !== 'undefined' ? FURKI_MARYNARZE : true) : true,
  every: 10, stand: [90, 260], walk: 0.042, col: 'marynarz', beat: [0.4, 1.0] };   // (beat: his walk from his spot — inland, along the quay, b)
const MARPOOL = LIFE.pool({ id: 'marynarze', ring: [30, 36], z: 'Z510', step: 'marynarze.js: stepMarynarze' });
let MARSP = null;   // the spots, built once a board: { id, list: [[x, y, h]] }
function marSpots() {   // the ship's crew's spots on its quay: [x, y, heading towards the ship] — [] without a ship or its crew row
  const id = MAPNOW ? MAPNOW.id : 'osiedle'; if (MARSP && MARSP.id === id) return MARSP.list; const list = [];
  const B = typeof BAY !== 'undefined' ? BAY : null, Sh = B && B.ship, Z = Sh && Sh.zaloga;
  if (MARYN.on && MAPCAP.city && Z && Sh.gang) { const [hx0, hx1, hy0, hy1] = Sh.hull, west = Sh.gang.x0 < hx0, x = west ? Sh.gang.x0 - Z.off : Sh.gang.x1 + Z.off;
    const h = west ? 90 : 270, ok = (a, b) => !FIXED.some((F) => a > F.x0 - 0.15 && a < F.x1 + 0.15 && b > F.y0 - 0.15 && b < F.y1 + 0.15) && !inWater(a, b);
    for (let y = hy0 + 1; y <= hy1 - 1 + 1e-9; y += Z.krok) if (Math.abs(y - Sh.gang.y) > 0.8 && ok(x, y)) list.push([x, y, h]);
    for (let k = 0; k < (Z.gang || 0); k++) { const y = Sh.gang.y + (k % 2 ? 0.55 : -0.55), xx = x - (west ? 0.25 : -0.25) * Math.floor(k / 2); if (ok(xx, y)) list.push([xx, y, h]); } }
  MARSP = { id, list }; return list; }
function marGang() { const B = typeof BAY !== 'undefined' ? BAY : null, Sh = B && B.ship; return Sh && Sh.gang ? [Sh.gang.x0, Sh.gang.y] : null; }   // the gangway's land end (a scene)
const marLive = (W) => W.peds.filter((p) => p.mar && p.mode !== 'dead' && p.mode !== 'gone' && p.mode !== 'carried');
function stepMarynarze(W, now) {   // sim.js tick (F7, the people): every MARYN.every steps the missing sailors born on their spots, out of sight (now: a scene's
  // look this step)
  if (W.cycle % MARYN.every && !now) return; const S = marSpots(); if (!S.length) return; const Sh = BAY.ship, Z = Sh.zaloga;
  const cx = (Sh.hull[0] + Sh.hull[1]) / 2, cy = (Sh.hull[2] + Sh.hull[3]) / 2; if (NEAR.of(W, cx, cy).d > MARPOOL.ring[0]) return;
  const live = marLive(W), have = new Set(live.map((p) => p.mar.k)), first = !W.marAt; W.marAt = W.cycle;
  for (let k = 0; k < Math.min(Z.n, S.length); k++) { if (have.has(k)) continue; const a = S[k], west = a[2] === 90, dx = (west ? -1 : 1) * MARYN.beat[0];
    const b = [a[0] + dx, a[1] + (k % 2 ? 1 : -1) * MARYN.beat[1], a[2]];   // (his beat: from his spot a little inland and along — never across another's)
    if (!first && !NEAR.out(W, a[0], a[1], 2)) continue;
    const p = newPed(W, a[0], a[1], 'crewman'); Object.assign(p, { col: MARYN.col, crew: 'crewman', ownBud: true, h: a[2], walking: false, timer: MARYN.stand[0],
      mar: { k, a: [a[0], a[1], a[2]], b: [b[0], b[1], b[2]], at: 1 } });   // (at: 1 — his next walk is to b)
    if (!first) break; } }   // (one a look after the first: born as the town's people are, unseen)
function stepMarPed(W, p) {   // cement.js stepCrewPed: a sailor — stands a while at his spot facing the ship, then walks to his other spot
  const M = p.mar, T = M.at ? M.b : M.a; if (p.timer > 0 && !p.walking) { p.timer--; return true; }
  const d = steer(W, p, T[0], T[1], MARYN.walk, 0.1, false);
  if (d < 0.12) { if (p.walking !== false) { p.walking = false; p.h = T[2]; const [s0, s1] = MARYN.stand; p.timer = s0 + ((p.pid || 0) * 37 + W.cycle) % (s1 - s0); M.at = M.at ? 0 : 1; } }
  else p.walking = true;
  return true; }
