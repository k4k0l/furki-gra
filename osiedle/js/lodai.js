// @furki rank=1043 core
// @furki export=LODAI,lodaiPed,lodaiCar,lodaiR,lodaiAt
// @furki switch=LODAI url=lodai default=off z=Z124 d=D2915,D2916,D2919,D2859 v=v282 — LODAI=1: auta daleko od wszystkich graczy myślą co drugi krok;
// @furki switch=LODAI — w v282 wyłączony domyślnie (D2859: chaos-zatoka-11 skok 0,75 b, zzycie_lawki czerwony, z231_rooms zatoka na Nucboxie nie taniej)
// @furki switch=LODP url=lodp default=off z=Z124 d=D2914,D2919 v=v285 — LODP=1: także dalecy przechodnie idą co drugi krok i losują z własnego hasha (wyłączone: z231_rooms 2t +7 %, D2919)
// furki — Z124 (MANIFEST-AI §4.11 „LOD, pierścienie”, AI-P2 „pierścień pieszych i LOD”; v285a, D2914–D2916, OWN). The town's people and cars
// out of every player's frame (NEAR.out with LODAI.m b more — the widest zoom, the camera's lead, a split half, the crane's magnet, a gadget's
// camera, the free eye) are a lower tier, T1 of the manifest: nobody sees them, so they think less often. The ring itself (born 9–24 b, gone
// past 34 b out of sight — life.js 'piesi'; cars 11–26 / 30 — 'auta') stays as it was; this is the tier inside it.
//   people (sim.js stepPeds → lodaiPed): a plain walker on his block's ring (mode 'walk', no role, no run, not on a scooter, a dog's leash, a
//     bike or in an underpass) steps every LODAI.np-th step (his own phase, by his number), LODAI.np times as far — the same way round the
//     block, the same corners, the same crossings, at the same mean speed; between his steps the loop leaves him alone (no pace, no car
//     sieve, no ramp, no water check). One crossing the street far off (mode 'cross') steps every step as ever. Both draw their choices
//     (a corner's crossing, which one) from a hash of his own key and the step (lodaiR), never from the people's stream W.pR — so a far
//     person's choices move nobody else's draws (the manifest's independence, §4.10), and the people near a player draw as they did.
//   cars (traffic.js railStep → tlod.js tlodNote/tlodKept → lodaiCar): a town traffic car out of every frame thinks over its way ahead
//     (targetSpeed: the lights, the lock, the people, props and players in its way) every LODAI.nc-th step — on the steps between, the
//     speed of its last thought is kept and only its IDM leader is read anew (tlod.js). It may when (a) it stands waiting at a red light or
//     in a stopped queue (target 0, standing, its wait the light or a standing car, not stuck for long — the gridlock breaker's cars think
//     every step; between its thoughts a standing one is left as it stands — traffic.js railStep returns at once), or (b) it cruises on a free
//     road (TLOD's own rule, tlodFree: no arc, no lock, its junction far, nothing in its way but
//     the car ahead). Never a unit, bus, ice-cream van, police car, getaway car, a car pulling over or round something.
// A town (MAPCAP.city) only — the estate's step is not touched (its traces the same). Deterministic: the world's cycle, the person's key and
// the world only, so every peer's host steps the same (the guests draw the frames). The cars' part ON by default (D2919: the checks round it
// green, the room's host cheaper — z231_rooms zatoka 1t −7 %, 2t −4 %); the people's part (LODP) OFF: measured dearer (2t +7 %; a far walker's own
// step is ~0.5 µs, the tier's bookkeeping about as much, and the world it makes keeps more people) — kept for its independence (§4.10, the test).
// OFF: as v284.
Object.assign(RND, { LODAI: 2914 });   // (rnd.js: each purpose its own stream)
const LODAI = { on: CITYSW('lodai', typeof FURKI_LODAI !== 'undefined' ? FURKI_LODAI : false), pe: false, m: 3, np: 2, nc: 2, stuck: 200,
  ped: 0, skip: 0, car: 0 };   // ped / skip / car: counts (tests) — far steps taken, far steps left out, cars' kept thoughts granted
LODAI.pe = LODAI.on && CITYSW('lodp', typeof FURKI_LODP !== 'undefined' ? FURKI_LODP : false);   // (pe: the people's part, LODP — sim.js stepPeds asks it)
const LODAI_S = new WeakMap();   // a person's tier state beside him, never on him (new fields on some people only would give the people many shapes
// and slow every module that reads them — measured: z231_rooms 2t +15 % with the fields on the person): { k: key, w: who, c: cycle, s: steps left }
const lodaiS = (p) => { let o = LODAI_S.get(p); if (!o) LODAI_S.set(p, (o = { k: -1, w: !(p.role || p.cop || p.scoot || p.dog || p.lud || p.ven || p.busk), c: -9, s: 0 })); return o; };   // (w:
// who he is, read once — a role, an officer, a scooter, a dog, a bike, a vendor, a busker never walk this way)
const lodaiAt = (p) => LODAI_S.get(p) || null;   // (tests: his tier state, none if never far)
const lodaiKey = (W, p, o) => (o.k >= 0 ? o.k : (o.k = h32(RND.LODAI, W.seed | 0, Math.round(p.x * 64), Math.round(p.y * 64), W.cycle)));   // his own key:
// where and when he was first seen far — the order of nobody else's births (a new person does not renumber the rest)
function lodaiR(W, p, o) {   // his draws this step: a hash of his key, the step and the draw's number (rnd.js) — never W.pR
  const s = lodaiKey(W, p, o || lodaiS(p)), c = W.cycle; let k = 0; return () => u01(h32(RND.LODAI, s, c, k++)); }
const lodaiWalker = (p, o) => o.w && !p.pp && !p.run && !!p.lot;
function lodaiPed(W, p) {   // sim.js stepPeds, before his pace and step: 0 — step him as ever; 1 — stepped here; 2 — not this step
  if (!MAPCAP.city || !W.players || !W.players.length) return 0;
  if (p.mode === 'walk') { const o = lodaiS(p);
    if (o.s > 1 && o.c === W.cycle - 1) { if (o.s === LODAI.np) { p.vx /= LODAI.np; p.vy /= LODAI.np; }   // between his far steps (his last one went
      o.s--; o.c = W.cycle; LODAI.skip++; return 2; }   // LODAI.np steps' way: his speed now one step's)
    if (!lodaiWalker(p, o) || !NEAR.outF(W, LODAI.m)(p.x, p.y)) return 0;
    const s = p.spd, n = LODAI.np; p.spd = s * n; if (p.cool > 0) p.cool = Math.max(0, p.cool - (n - 1));   // (stepPed counts one off)
    stepPed(W, lodaiR(W, p, o), p); if (p.spd === s * n) p.spd = s;   // (a step that set his own speed keeps it)
    o.c = W.cycle; o.s = n; LODAI.ped++; return 1; }
  if (p.mode === 'cross') { const o = lodaiS(p); if (!lodaiWalker(p, o) || !NEAR.outF(W, LODAI.m)(p.x, p.y)) return 0;   // far, over the street: every
    // step, his own draws (the far kerb's choice of the next corner)
    if (PACE.on) paceStep(W, p); stepPed(W, lodaiR(W, p, o), p); LODAI.ped++; return 1; }
  return 0; }
function lodaiCar(W, V, J, t) {   // tlod.js tlodNote, after a thought (t: its speed): may the next LODAI.nc − 1 steps keep it (a town's traffic car far off)
  const ai = V.ai, st = V.st; if (!MAPCAP.townTraffic || ai.arc || ai.lock || (ai.stopT || 0) > LODAI.stuck || !NEAR.outF(W, LODAI.m)(st.x, st.y)) return false;
  if (V.svc || V.cop || V.zpol || V.naczU != null || V.t.bus || V.t.ice || ai.ice || ai.van || ai.yieldT > 0 || ai.shiftT > 0 || ai.bypass > 0 || ai.bayIn
    || ai.omOff != null || ai.rejoin || ai.unjamGo) return false;
  const w = ai.waitOn, wait = t === 0 && Math.abs(st.v) < 0.005 && (w === 'light' || (w && typeof w === 'object' && w.st && Math.abs(w.st.v) < 0.005));
  if (!wait && !tlodFree(W, V, J, true)) return false;   // (b) free: TLOD's rule (its junction far, nothing in the way but the car ahead), far already known
  LODAI.car++; ai.tlN = LODAI.nc; return true; }   // (standing: traffic.js railStep has nothing to do for it between — D2915: 3 measured worse, buses late)
