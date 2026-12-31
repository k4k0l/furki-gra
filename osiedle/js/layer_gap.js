// @furki rank=375 core
// @furki export=LAYERGAP,layerGap,MOVEDHIT,standing
// @furki switch=LAYERGAP url=layergap default=on z=Z107 d=D376 v=v243 — LAYERGAP=0: two vehicles on two layers are apart by the heights at their centres alone, as v242
// @furki switch=MOVEDHIT url=movedhit default=on z=Z107 d=D376 v=v243 — MOVEDHIT=0: a pair of vehicles both at speed 0 is never checked, even one moved in the step, as v242
// furki sandbox — zfix242 (D376, OWN; the v242 red chaos_players: linux, seed 23, step 12249). (1) Two vehicles on two layers of a viaduct
// (Z107: the estate's, v116: the town's flyovers) were judged „a level apart” (world.js apart) by the heights at their centres. A police car
// came down the estate's south ramp over a bus parked under the deck's end (stopped at the abutment, turned 36.7°: its nose 0.9 b under
// the ramp, the ramp still 0.59 storeys over it there). While the police car's centre stood over 0.5 storeys up the pair was apart, the
// boxes overlapping 0.39 b; in the step the centre dropped to 0.5 the whole overlap was resolved at once — a shove of ~0.19 b on top of its
// own 0.16 b, a jump. A ramp tilts a car: its height differs along its body. Now (sim.js collideWorld) a pair on two layers whose boxes
// overlap is apart only when the gap is over 0.5 storeys at every corner of the overlap (its least is at one, the ramp being flat or linear
// there): the upper body's height taken at the point (levelOf with its layer: the deck, or the ramp under that point), a body below flat at
// its centre's level. So the police car passes over the bus's nose (0.59 > 0.5), and a car coming down onto a bus standing at the ramp's
// foot meets it at the first overlap (the ramp's last metre under 0.5 storeys), a crash of the usual depth — never one deep overlap at once.
const LAYERGAP = { on: CITYSW('layergap', typeof FURKI_LAYERGAP !== 'undefined' ? FURKI_LAYERGAP : true) };
function clipConvex(P, Q) {   // the part of the convex polygon P inside the convex polygon Q (Sutherland–Hodgman), its corners
  const cx = Q.reduce((s, p) => s + p[0], 0) / Q.length, cy = Q.reduce((s, p) => s + p[1], 0) / Q.length; let out = P;
  for (let i = 0; i < Q.length && out.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], ins = out; out = [];
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), sg = Math.sign(side([cx, cy])) || 1;
    for (let k = 0; k < ins.length; k++) { const p = ins[k], q = ins[(k + 1) % ins.length], sp = side(p) * sg, sq = side(q) * sg;
      if (sp >= 0) out.push(p); if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } }
  return out; }
const lowZ = (x, y) => (onVia(x, y) && !inViaSquare(x, y) ? 0 : levelOf(x, y, 0));   // a body below whose centre is past the deck's end: at the abutment
// (layerStep clamps it to the end, a shove leaves it a hair past) — on the street under the ramp, not at the ramp's height (seed 23: a bus 1e-9 b
// past it counted 1 storey up, a car on the deck over it was shoved 0.35 b)
const bodyZ = (V, p) => (V.lay ? levelOf(p[0], p[1], V.lay) : lowZ(V.st.x, V.st.y));   // up: the surface under the point; below: flat
function layerGap(A, B, oa, ob) {   // the least height gap over the overlap of two vehicles' boxes (obb), in storeys
  let g = Infinity; for (const p of clipConvex(oa.poly, ob.poly)) g = Math.min(g, Math.abs(bodyZ(A, p) - bodyZ(B, p))); return g; }
// (2) The same seed after (1): a player's car driven under the deck into the abutment stood at its end (layerStep: speed 0 each step) yet slid
// along it 0.006 b a step — the throttle's push, the end taking only the part into it — 470 steps, 0.46 b, into the bus parked there; a pair
// both at speed 0 was never checked (collideWorld: „both standing”), so the overlap grew unseen, and when the bus crept 0.001 b/c the whole
// of it was resolved at once (a jump of 0.35 b, then 0.43 back). Now a vehicle counts as standing only if it did not move in the step either
// (its position at the step's start, V.prev, sim.js).
const MOVEDHIT = { on: CITYSW('movedhit', typeof FURKI_MOVEDHIT !== 'undefined' ? FURKI_MOVEDHIT : true) };
const standing = (V) => V.st.v < 1e-4 && !(MOVEDHIT.on && V.prev && Math.hypot(V.st.x - V.prev[0], V.st.y - V.prev[1]) > 1e-4);   // (collideWorld)
