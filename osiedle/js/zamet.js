// @furki rank=1379 core
// @furki export=ZAMET,stepZamet,zametStats,zametKrzyk
// @furki switch=ZAMET url=zamet default=on z=Z499 d=D2465,D2466 v=v281 — ZAMET=0: kurierzy na hulajnogach mijają ludzi bez reakcji (sam dzwonek), w okolicy
// @furki switch=ZAMET — najwyżej jeden naraz (jak v280)
// @furki phase=stepZamet | F7 piesi | miasto | Z499 (v281d, D2465–D2466): kurier na hulajnodze lawiruje między ludźmi — odskakują, wygrażają pięścią, krzyczą „AJ!”
// furki — Z499 (Michał 31.12 01:49: „Kurierzy na hulajnogach nie sieją zamętu! A powinni lawirować między NPC, wkurwiając ich — robiłeś wcześniej
// gestykulację NPC »aj!«.”; v281d, D2465–D2466, OWN). The scooter riders of scooters.js (K14 — on a town board they carry a courier's box, view_ludzie.js)
// weave round people as before; now the people they pass close (within ZAMET.r b, the rider moving at ≥ ZAMET.v b a step) react, as AI-P6's
// walker to a car on the pavement (witness.js): he jumps aside off the rider's line ('dodge', ZAMET.jump steps), then stands facing where the
// rider passed shaking his fist (mode 'shake', SHAKE.t steps) and shouts — a line of ZAMET.krzyk by its weight, „AJ!” mostly (view_hud.js shows
// it over him, zametKrzyk). Not everyone (ZAMET.p), and nobody twice within ZAMET.cool steps; only a calm passer-by (walking, crossing, standing,
// chatting — not a cop, a crew, a dog's owner, another rider). D2466: on a town board two riders round you at most instead of one (the ambient
// rider of scooters.js, every SCOOT.ambient steps, half a period after its own). Choices by peds_react.js hash3 — the spawn as scooters.js's own.
// Cost: the riders (≤ SCOOT.max) against the people, an axis test first; nothing without a rider.
const ZAMET = { on: !!MAPCAP.city && CITYSW('zamet', typeof FURKI_ZAMET !== 'undefined' ? FURKI_ZAMET : true), r: 0.36, v: 0.08, p: 0.85, cool: 400, jump: 6, jumpV: 0.04,
  min: 2, krzyk: [['AJ!', 7], ['AJ, KURWA!', 3], ['EJ!', 2], ['PATRZ, JAK JEŹDZISZ!', 1], ['CHODNIK NIE DLA HULAJNÓG!', 1], ['WARIAT!', 1]],
  calm: new Set(['walk', 'cross', 'idle', 'chat', 'gawk']) };
Object.assign(RND, { ZAMET: 2989 });   // (rnd.js: the second courier’s spot, D3108)
const ZAMETN = { mijanki: 0, aj: 0, kurierzy: 0 };
const zametKrzyk = (W, p) => (p.krzyk && W.cycle - p.krzyk.c <= ZAMET.jump + SHAKE.t + 1 && (p.mode === 'shake' || p.mode === 'dodge') ? p.krzyk.t : null);   // (view_hud.js)
function zametLine(u) { const S = ZAMET.krzyk.reduce((s, q) => s + q[1], 0); let a = u * S; for (const [t, w] of ZAMET.krzyk) { if (a < w) return t; a -= w; }
  return ZAMET.krzyk[0][0]; }
function stepZamet(W) {   // sim.js tick, after the scooters (F7): who a passing rider angers; a second courier round you
  if (!ZAMET.on) return; const c = W.cycle; let n = 0;
  if (W.zametW && W.zametW.length) W.zametW = W.zametW.filter((q) => { if (q.mode === 'dodge' || q.mode === 'shake') return true;   // v283 (D2841): his jump and fist
    if (q.mode === 'walk' && q.zametW && !krawezNa(q.x, q.y)) { [q.lot, q.ci, q.tx, q.ty] = q.zametW; if (q.zametW[4] === 'cross' && q.cross) zametOver(W, q); }   // (D3063:
    // jumped at the kerb as he set off over the street, he goes on over it crossing — the shake's end left him 'walk' over the carriageway, v281rez seed 5)
    q.zametW = undefined; q.krzyk = null; return false; });   // over — on his
  // own way again, his shout gone (view_hud.js reads it over his fist)
  // (sim.js reroute took the nearest corner of any block: over the avenue beside him, straight along its carriageway — z5_ukosy, v281rez_rezchodnik)
  for (let j$0 = 0, A$0 = W.peds; j$0 < A$0.length; j$0++) { const p = A$0[j$0]; if (!p.scoot || p.mode === 'dead') continue; n++; if (p.mode !== 'walk' && p.mode !== 'cross') continue;
    const v = Math.hypot(p.vx || 0, p.vy || 0); if (v < ZAMET.v) continue; const ux = p.vx / v, uy = p.vy / v;
    for (let j$1 = 0, A$1 = W.peds; j$1 < A$1.length; j$1++) { const q = A$1[j$1]; if (q === p || q.scoot || q.dog || q.cop || q.role || q.crew || q.leash || !ZAMET.calm.has(q.mode)) continue;
      const dx = q.x - p.x, dy = q.y - p.y; if (Math.abs(dx) > ZAMET.r || Math.abs(dy) > ZAMET.r || Math.hypot(dx, dy) > ZAMET.r) continue;
      if (c - (q.zametC ?? -1e9) < ZAMET.cool) continue; q.zametC = c; ZAMETN.mijanki++; if (hash3(q.x, q.y, c + 51) >= ZAMET.p) continue;
      if (q.mode === 'cross' && krawezNa(q.x, q.y)) continue;   // v283fixB (D3103): out on the carriageway he keeps crossing (the bell only)
      const lat = dx * uy - dy * ux, s = lat >= 0 ? 1 : -1;   // (off the rider's line, to the side he stands on)
      const m0 = q.mode; if (q.mate) q.mate.mate = null; q.mate = null; q.look = null; if (!request(W, q, 'dodge')) continue;
      let jx = uy * s * ZAMET.jumpV, jy = -ux * s * ZAMET.jumpV; const ex = q.x + jx * ZAMET.jump, ey = q.y + jy * ZAMET.jump;
      if (krawezNa(ex, ey) || zametWall(ex, ey)) { jx = 0; jy = 0; }   // v283 (D2841): never off the kerb — he flinches where he stands (the jump took him
      // into the street: z5_ukosy 916 person-steps on aleja Jagiellońska); v283fixB (D3102): nor into a wall (city_peds: two walkers along a house 0.05 b in it)
      q.dvx = jx; q.dvy = jy; q.timer = ZAMET.jump; q.angry = { x: p.x, y: p.y };   // (sim.js: the jump, then witness.js shakeFist)
      const was = q.zametW !== undefined; q.zametW = q.lot ? [q.lot, q.ci, q.tx, q.ty, m0] : null; if (!was) (W.zametW || (W.zametW = [])).push(q);   // (his way, for after)
      q.krzyk = { t: zametLine(hash3(q.y, q.x, c + 53)), c }; ZAMETN.aj++; } }
  if (n < ZAMET.min && n >= 1 && typeof SCOOT === 'object' && c % SCOOT.ambient === Math.floor(SCOOT.ambient / 2)) {   // D2466: a second courier, out of sight round you
    let k = 0; const hR = () => u01(h32(RND.ZAMET, W.seed | 0, c, k++));   // v283 (D3097, D3108): his spot by his own counter stream (rnd.js), never the world's
    // W.R — the second courier drew the traffic's numbers and reshuffled every car born after him (zzycie's districts, z5/zlimo/z236's queues) — and never
    // the people's W.pR either (drawn there, he reshuffled the walkers: zzycie_lawki's two pensioners); his colour, as before, from W.pR
    const me = posOf(W), q = spawnPed(W, hR, ['p1', 'p2', 'p4', 'p6'][Math.floor(W.pR() * 4)], false, [me.x, me.y]); W.peds.push(q); startRide(W, q, 'street'); ZAMETN.kurierzy++; } }
// v283fixB (D3102, OWN; city_peds „in a building (10)”): the jump aside is 0.24 b — one walking along a house's wall jumped into it (sim.js 'dodge' moves
// him by dvx, dvy with no wall in its way) and shook his fist there; now, as the kerb, a wall where he would land: he flinches where he stands
const zametWall = (x, y) => fixedNear(x - 0.1, y - 0.1, x + 0.1, y + 0.1).some((F) => F.kind !== 'tree' && x > F.x0 - 0.05 && x < F.x1 + 0.05 && y > F.y0 - 0.05 && y < F.y1 + 0.05);
// v283fixB (D3103, OWN; city_peds „3 of 107 crossings started with a car coming”, one of them his): one crossing the street, startled out on
// the carriageway, stood there 20 steps (the jump, the fist, the shout) and then sim.js reroute took him off it ('cross' to the nearer kerb,
// krawez.js) with a car 2.5 b off coming at 0.17 — now one out on the carriageway is not startled: he keeps crossing (the bell only, as ZAMET=0).
// And D3063 put one startled at the kerb as he set off back to 'cross' without the look every crossing starts with (sim.js kerbLook, Z124):
// now he looks — nothing coming: over the street, crossing; a car coming: back to his corner (his way round his block), where he decides again.
function zametOver(W, q) { const rg = ringOf(q.lot), [cx, cy] = rg[q.ci], back = !krawezNa((q.x + cx) / 2, (q.y + cy) / 2);   // v283 (D3130): his corner
  // over the street (startled as he reached the far kerb — his block not yet the new one): not back over it walking, he ends his crossing
  if (!back || !kerbLook(W, q.x, q.y, q.tx, q.ty)) { modeEnd(W, q, 'cross'); return; } [q.tx, q.ty] = [cx, cy]; }
const zametStats = () => ({ ...ZAMETN });   // (tests: close passes, people angered, couriers added)
