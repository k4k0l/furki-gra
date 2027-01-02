// @furki rank=360 core
// @furki export=FIXED,LOTS,signedV,obb,BRIDGES,ZEBRAS,TREES,PARK,ringOf,WW,RIVER,inWater,onBridge,bridgeX,riverSide,WASH,lotAt,PITCH,COURT,inCourt,SHOP,groundZ,LEVEL,VIA,inViaSquare,onVia,levelOf
// @furki export=underLow,rampUp,apart,apartAt,CITYCROSS,underDeck,atWater,WETAPART,inRects,CITYW,sat,wetRaw,LAMPS,setVel,PAVE,PAIRSW,pairM,sweepOf
// @furki switch=WETAPART url=- default=on z=Z117 v=v172 — WETAPART=0: cars stop again for a boat or a swimmer under them (world.js WETAPART, both maps: the trace check of that rule alone)
// furki sandbox — the invented estate (lots, buildings, booths, lamps), pedestrian rings, geometry helpers.
// ---- the estate: 4 × 3 lots between 3-block roads (two lanes, dashes 1 block apart); invented, not any original map
const ROAD = 3, LOTW = 7, LOTH = 6, NX = 4, NY = 3, PAVE = 0.6, PX = LOTW + ROAD, PY = LOTH + ROAD;
const WW = MAPCAP.city ? CITY.W : ROAD + NX * PX, WH = MAPCAP.city ? CITY.H : ROAD + NY * PY;   // v64: a data map (maps.js, world_city.js) or the classic estate
const LOTS = MAPCAP.city ? cityLots(CITY) : [];
if (!MAPCAP.city) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
  const x0 = ROAD + i * PX, y0 = ROAD + j * PY;
  LOTS.push({ i, j, x0, y0, x1: x0 + LOTW, y1: y0 + LOTH, plaza: i === 1 && j === 1, park: i === 0 && j === 2, pitch: i === 2 && j === 2, yard: i === 2 && j === 0 });   // K29: the scrapyard is an open yard (K26: you can drive in)   // K17: one lot is a football pitch   // Z18: one lot is a park
}
const lotAt = (i, j) => LOTS.find((l) => l.i === i && l.j === j);
// Z18/M1 (OWN layout): a river in place of the second horizontal road; only two streets cross it (bridges), the others end at the quay
// v60 (D21): a third, low bridge on street 3 (through road to the viaduct)   // row = index of the road it replaces; bridges on the outer streets (a corner junction whose only exit was a dead end
// jammed); draw = the future drawbridge (M3)
const RIVER = MAPCAP.city ? { row: -9, y0: -100, y1: -100, bridges: [], draw: -1, turn: 1.5 }   // (a data map has its water in rectangles: CITYW)
  : { row: 1, y0: PY, y1: PY + ROAD, bridges: [0, 3, NX], draw: NX, turn: 1.5 };
const bridgeX = (i) => i * PX + ROAD / 2;
const onBridge = (x) => RIVER.bridges.some((i) => Math.abs(x - bridgeX(i)) < ROAD / 2);
const CITYW = MAPCAP.city ? { water: CITY.water.map(([x0, x1, y0, y1]) => ({ x0, x1, y0, y1 })), decks: [...cityDecks(CITY), ...coastDecks(),
  ...(typeof bayDecks === 'function' ? bayDecks() : [])] } : null;   // Z188/Z195: the pier, jetties (Z3: the bay's marina, bay.js)
const inRects = (A, x, y) => { for (let i = 0; i < A.length; i++) { const Q = A[i]; if (x > Q.x0 && x < Q.x1 && y > Q.y0 && y < Q.y1) return true; } return false; };   // (zwyd: a loop, no closure)
const wetRaw = MAPCAP.waterShapes ? wpWet : (x, y) => inRects(CITYW.water, x, y);   // Z228: the water before decks — the shapes' raster (water_poly.js) or the rectangles
const inWater = MAPCAP.city ? (x, y) => wetRaw(x, y) && !inRects(CITYW.decks, x, y) && !onDeck(x, y)   // v64: water rectangles, bridge decks dry
  : (x, y) => y > RIVER.y0 && y < RIVER.y1 && x > 0 && x < WW && !onBridge(x) && !onDeck(x, y);   // K5: the ferry deck is dry ground
const LEVEL = { water: -1, deck: 1, ramp: 2.2, ferry: -0.5 };   // Z105/Z106 (OWN): the river a level down; the west bridge up a level on its ramps
const VIA = MAPCAP.city ? { i: -9, j: -9, x: -100, y: -100 } : { i: 3, j: 2, x: 3 * PX + ROAD / 2, y: 2 * PY + ROAD / 2 };   // Z107 (OWN): the viaduct — street 3 goes over row 2 on ramps, no junction there
// (v116: in the town the same rules on each flyover span, world_city.js FLY — the deck's footprint, the ramps and the deck)
const inViaSquare = MAPCAP.city ? (x, y) => !!flyDeckAt(x, y) : (x, y) => Math.abs(x - VIA.x) < ROAD / 2 && Math.abs(y - VIA.y) <= ROAD / 2;   // the crossing: the deck above, the road below
const onVia = MAPCAP.city ? (x, y) => !!flyAt(x, y) : (x, y) => Math.abs(x - VIA.x) < ROAD / 2 && Math.abs(y - VIA.y) < ROAD / 2 + LEVEL.ramp;   // the ramps and the deck
function viaRampZ(y) { const d = Math.abs(y - VIA.y) - ROAD / 2; return d <= 0 ? LEVEL.deck : LEVEL.deck * clamp(1 - d / LEVEL.ramp, 0, 1); }
function groundZ(x, y) {   // the height of the surface at a point, in storeys: the ferry deck floats half a level down, the drawbridge stays at
  // street level (it opens for boats), the west bridge climbs 2.2 b ramps to +1 and crosses the river flat
  if (onDeck(x, y)) return LEVEL.ferry; if (inWater(x, y)) return LEVEL.water; if (MAPCAP.city) return flyGround(x, y);   // (v64: the town's bridges are flat; v116: its flyovers' ramps)
  if (onVia(x, y) && !inViaSquare(x, y)) return viaRampZ(y);   // Z107: on a ramp (in the crossing the layer decides: levelOf)
  if (Math.abs(x - bridgeX(RIVER.bridges[0])) < ROAD / 2) { const d = y < RIVER.y0 ? y - (RIVER.y0 - LEVEL.ramp) : y > RIVER.y1 ? RIVER.y1 + LEVEL.ramp - y : LEVEL.ramp;
    return LEVEL.deck * clamp(d / LEVEL.ramp, 0, 1); }
  return 0; }
const rampUp = MAPCAP.city ? (x, y) => flyGround(x, y) > 0.25 : (x, y) => onVia(x, y) && !inViaSquare(x, y) && viaRampZ(y) > 0.25;   // the raised part of a viaduct ramp (its walls stand there)
const lowBridge = (i) => i !== RIVER.bridges[0] && i !== RIVER.draw;   // v60: a fixed bridge at street level — a motorboat passes under it (a level of clearance)
const underLow = PORTON ? (x, y) => wetRaw(x, y) && CITYW.decks.some((Q) => Q.kind === 'fixed' && x > Q.x0 && x < Q.x1 && y > Q.y0 && y < Q.y1)
  : (x, y) => y > RIVER.y0 && y < RIVER.y1 && RIVER.bridges.some((i) => lowBridge(i) && Math.abs(x - bridgeX(i)) < ROAD / 2 + 0.1);   // Z117 port: in the town under
// any fixed bridge's deck over the water — every one at street level, a level over the water (never the drawbridge's span: bridge.js)
const underDeck = (x, y) => underLow(x, y) && !inWater(x, y);   // Z117 port: at the water's level under a fixed deck — drawn under it, hidden (a boat, a swimmer)
const WETAPART = { on: typeof FURKI_WETAPART !== 'undefined' ? !!FURKI_WETAPART : true };   // Z117 port (the review's item 2, both maps): its own switch for
// the trace check — off (build_core.sh WETAPART=0), cars stop for a boat or a swimmer under them as in v171
const atWater = (o) => (WETAPART.on && !!o && (o.t ? !!o.t.boat : !!o.swim || o.mode === 'swim')) || (!!o && o.upZ != null) || (!!o && !!o.sewer);   // a boat, a swimmer: at the water's level, never in a car's way
// (Z239: one in the sewer too — sewer.js; o.sewer is never set with SEWER off)
const levelOf = (x, y, lay) => (lay === -1 ? tunFloor(x, y) : lay && inViaSquare(x, y) ? (MAPCAP.city ? flyDeckAt(x, y).lv : LEVEL.deck) : groundZ(x, y));   // Z107: the height something is at
// (lay 1 = on the deck; v123: a town flyover's deck stands at its own level; Z478: lay −1 = in a rail tunnel, its cut's floor or its tube — railtun.js)
const apart = (A, B) => (A.lay || 0) !== (B.lay || 0) && Math.abs(levelOf(A.st.x, A.st.y, A.lay) - levelOf(B.st.x, B.st.y, B.lay)) > 0.5;   // a level apart
// (only between layers: two cars on the same ramp differ in height but share the road — comparing heights let a car run into the queue ahead)
const apartAt = (V, x, y, lay) => (V.lay || 0) !== (lay || 0) && Math.abs(levelOf(V.st.x, V.st.y, V.lay) - levelOf(x, y, lay)) > 0.5;   // a car and a person
function viaStep(o, x, y, ns) {   // Z107: the layer of a car or of you; true when it runs into the viaduct's end from below (the caller stops it)
  const on = onVia(x, y), sq = on && inViaSquare(x, y); let block = false;
  if (!on) o.lay = 0; else if (sq) { if (o.lay == null) o.lay = ns ? 1 : 0; }   // in the crossing it keeps the layer it came in on
  else if (o.lay === 0 && o.viaSq) block = true; else o.lay = 1;   // onto a ramp from the street end — or from under the deck: the abutment
  if (!block) o.viaSq = sq; return block; }
// K21: a drive-through tunnel   // K21 v0 / M5: a car wash on the west bridge street north of the river — where the detour runs (measured) — the observation point
const WASH = MAPCAP.city ? (KIT && KIT.wash) || { x0: -100, x1: -99, y0: -100, y1: -99, lineY: -99.5, road: -9, brush: [-100, -99.5], hallX1: -99 } : { x0: ROAD + PAVE, x1: ROAD + LOTW - PAVE, y0: PY + ROAD + 2.3,
  y1: PY + ROAD + 3.7, lineY: PY + ROAD + 3, road: 0, brush: [ROAD + PAVE + 0.35, ROAD + PAVE + 1.45], hallX1: ROAD + PAVE + 1.9 };
const riverSide = (y) => (y < RIVER.y0 ? -1 : y > RIVER.y1 ? 1 : 0);
const acrossRiver = (ja, jb) => Math.min(ja, jb) === RIVER.row - 1 && Math.max(ja, jb) === RIVER.row;   // two lot rows with the river between them
// pedestrians walk round each lot on the pavement (ring 0.3 inside the lot edge) and sometimes cross to the next lot
const ringOf = (l) => l.rg || [[l.x0 + 0.3, l.y1 - 0.3], [l.x1 - 0.3, l.y1 - 0.3], [l.x1 - 0.3, l.y0 + 0.3], [l.x0 + 0.3, l.y0 + 0.3]];   // NW NE SE SW (clockwise);
// Z190: a lot's own ring (courts.js: the promenade's walk 1.5 b in from its sides)
// Z117 (the big town's people): from each corner of a lot's ring the corners straight across a street — any width (2.8 to 6.8 b of
// road between the rings), never over water; the estate keeps its own grid (lotAt). [lot] → per corner [{ l, ci, tx, ty }]
const CITYCROSS = MAPCAP.city ? (() => { const out = new Map(), ends = LOTS.map((l) => ringOf(l));
  LOTS.forEach((l, k) => out.set(l, ends[k].map(([x, y]) => { const opts = [];
    LOTS.forEach((o, m) => { if (o === l) return; ends[m].forEach(([qx, qy], ci) => { const ax = Math.abs(qx - x), ay = Math.abs(qy - y);
      if (!((ay < 0.05 && ax > 2.6 && ax < 7) || (ax < 0.05 && ay > 2.6 && ay < 7)) && !(MEDIANS && medAcross(x, y, qx, qy))) return;   // (Z226: over an avenue's median)
      if (wetRaw((x + qx) / 2, (y + qy) / 2)) return;
      if (DGON && [1, 2, 3, 4, 5, 6, 7].some((k) => diagIn(x + (qx - x) * k / 8, y + (qy - y) * k / 8, 0.3))) return;   // Z225: never over the diagonal avenue (diag.js)
      if (FLY.length && [1, 2, 3, 4, 5, 6, 7].some((k) => rampUp(x + (qx - x) * k / 8, y + (qy - y) * k / 8))) return;   // v116: never over a flyover's ramp
      opts.push({ l: o, ci, tx: qx, ty: qy }); }); });
    return opts; }))); if (typeof courtCross === 'function') courtCross(out); return out; })() : null;   // (Z190: the promenade's mouths, courts.js)
const OUT = [[[0, 1], [-1, 0]], [[0, 1], [1, 0]], [[0, -1], [1, 0]], [[0, -1], [-1, 0]]];   // outward crossing directions per corner
const FIXED = [];
const SHOP = {};   // K7 (OWN): the furniture shop — a hall through block (1,0), glass on the west street, a roller gate on the east one
const COURT = { hw: 0.4, ix: 1.5, iy: 1.0 };   // K2 (OWN): a courtyard block (2,1) — four wings round an inner yard, a passage through each wing, posts at the mouths
function courtWings(b) { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, p = COURT.hw, ix0 = cx - COURT.ix, ix1 = cx + COURT.ix, iy0 = cy - COURT.iy, iy1 = cy + COURT.iy;
  return [[b.x0, ix0, b.y0, cy - p], [b.x0, ix0, cy + p, b.y1], [ix1, b.x1, b.y0, cy - p], [ix1, b.x1, cy + p, b.y1], [ix0, cx - p, b.y0, iy0], [cx + p, ix1, b.y0, iy0], [ix0, cx - p, iy1, b.y1], [cx + p, ix1, iy1, b.y1]]
    .map(([x0, x1, y0, y1]) => ({ x0, x1, y0, y1, kind: 'building', court: true })); }
if (MAPCAP.city) { FIXED.push(...cityBuildings(CITY, LOTS, rng(4100)), ...cityRails(CITY), ...cityTrees(CITY, LOTS, rng(4200)));   // v64; Z128: trees
  if (MAPCAP.bay) bayClear(FIXED); if (KIT) kitFixed(FIXED, KIT); }   // Z3 (zatoka): no tree where the bay's things stand (bay.js); Z379: the kit's places (map_zatoka_k.js)
else for (const l of LOTS) {
  if (l.plaza || l.park || l.pitch || l.yard) continue;
  const b = { x0: l.x0 + PAVE, y0: l.y0 + PAVE, x1: l.x1 - PAVE, y1: l.y1 - PAVE, kind: 'building' };
  if (l.i === 2 && l.j === 0) { const mx = (b.x0 + b.x1) / 2; FIXED.push({ ...b, x1: mx - 0.6 }, { ...b, x0: mx + 0.6 }); }       // alley
  else if (l.i === 3 && l.j === 2) { const my = (b.y0 + b.y1) / 2; FIXED.push({ ...b, y1: my - 0.6 }, { ...b, y0: my + 0.6 }); COURT.alley = { b, my }; }
  else if (l.i === 2 && l.j === 1) { const w = courtWings(b); FIXED.push(w[0]); COURT.rest = w.slice(1); COURT.b = b; }   // K2: the first wing keeps this block's place (heights and tints of the rest unchanged)
  else if (l.i === 0 && l.j === 1) FIXED.push({ ...b, y1: WASH.y0, x1: WASH.hallX1 }, { ...b, y0: WASH.y1, x1: WASH.hallX1 });   // K21: the car wash hall (in from the west street); Z72: past the brushes an open forecourt to the east street
  else if (l.i === 3 && l.j === 0) { const mx = b.x0 + (b.x1 - b.x0) * (l.i ? 0.62 : 0.4); FIXED.push({ ...b, x1: mx }, { ...b, x0: mx }); }   // Z19: two blocks of different height
  else if (l.i === 1 && l.j === 2) { const my = b.y0 + (b.y1 - b.y0) * 0.45; FIXED.push({ ...b, y1: my }, { ...b, y0: my }); }
  else if (l.i === 1 && l.j === 0) { const y0 = b.y0 + 1.8, y1 = y0 + 2.0; FIXED.push({ ...b, y1: y0, shop: true }); SHOP.hall = { x0: b.x0, x1: b.x1, y0, y1 }; SHOP.rest = [{ ...b, y0: y1, shop: true }]; }   // K7: the furniture shop, a hall right through the block (first piece keeps this block's place)
  else FIXED.push(b);
}
const PARK = MAPCAP.city ? { i: -9, j: -9, x0: -100, x1: -93, y0: -100, y1: -94 } : lotAt(0, 2), TREES = [];   // Z18: park — grass, two crossing paths, trees with trunks you can hit (our own layout)
if (!MAPCAP.city) { const R = rng(57); for (let k = 0; k < 60 && TREES.length < 11; k++) { const x = PARK.x0 + 1 + R() * (LOTW - 2), y = PARK.y0 + 1 + R() * (LOTH - 2), mx = (PARK.x0 + PARK.x1) / 2,
  my = (PARK.y0 + PARK.y1) / 2;
    if (Math.abs(x - mx) < 0.6 || Math.abs(y - my) < 0.6 || TREES.some((t) => Math.hypot(t.x - x, t.y - y) < 1.1)) continue;
    const r = 0.4 + R() * 0.25; TREES.push({ x, y, r }); FIXED.push({ x0: x - 0.1, y0: y - 0.1, x1: x + 0.1, y1: y + 0.1, kind: 'tree', r, cx: x, cy: y }); } }
const box = (x, y, hw, hh, kind) => ({ x0: x - hw, y0: y - hh, x1: x + hw, y1: y + hh, kind });
if (!MAPCAP.city) { const pz = lotAt(1, 1);
  FIXED.push(box(pz.x0 + 0.46, pz.y0 + 2.5, 0.14, 0.14, 'booth'), box(pz.x0 + 0.46, pz.y0 + 3.5, 0.14, 0.14, 'booth'),   // two booths 1.0 apart, as measured
    // (Z90: against the building, not in the middle of the pavement where people walk — at 0.3 they stood on the walking line)
    box((pz.x0 + pz.x1) / 2, (pz.y0 + pz.y1) / 2, 0.6, 0.6, 'kiosk'));
  const e = lotAt(3, 1); FIXED.push(box(e.x0 + 0.46, e.y0 + 1.2, 0.14, 0.14, 'booth'));
  const s = lotAt(0, 0); FIXED.push(box(s.x1 - 0.46, s.y0 + 3.0, 0.14, 0.14, 'booth')); }
if (CITYPROPS) FIXED.push(...cityBooths());   // Z246: a board's phone booths and kiosks by its data (street_props.js)
FIXED.push({ x0: -3, y0: -3, x1: 0, y1: WH + 3, kind: 'wall' }, { x0: WW, y0: -3, x1: WW + 3, y1: WH + 3, kind: 'wall' },
  { x0: -3, y0: -3, x1: WW + 3, y1: 0, kind: 'wall' }, { x0: -3, y0: WH, x1: WW + 3, y1: WH + 3, kind: 'wall' });
for (const i of RIVER.bridges) { const x = bridgeX(i); FIXED.push({ x0: x - ROAD / 2 - 0.08, x1: x - ROAD / 2, y0: RIVER.y0 - 0.05, y1: RIVER.y1 + 0.05, kind: 'rail', bridge: i },
  { x0: x + ROAD / 2, x1: x + ROAD / 2 + 0.08, y0: RIVER.y0 - 0.05, y1: RIVER.y1 + 0.05, kind: 'rail', bridge: i }); }   // M1: bridge railings
// respray bay on the plaza (OWN placement)
if (!MAPCAP.city) FIXED.push({ x0: 17.45, x1: 17.55, y0: 15.9, y1: 17.4, kind: 'baywall' }, { x0: 18.85, x1: 18.95, y0: 15.9, y1: 17.4, kind: 'baywall' }, { x0: 17.45, x1: 18.95, y0: 15.8, y1: 15.9,
  kind: 'baywall' });
// K17 (OWN)
const PITCH = MAPCAP.city ? (CITYSQ && CITYSQ.pitch)   // Z117 slice 11: the town's pitch in the Osiedle's courtyard (squares.js), else none
  || { ...{ x0: -100, x1: -99, y0: -100, y1: -99 }, cx: -99.5, cy: -99.5, hole: [-99.6, -99.4], goalY: [-99.6, -99.4] } : (() => { const l = lotAt(2, 2), x0 = l.x0 + 0.7,
  x1 = l.x1 - 0.7, y0 = l.y0 + 0.7, y1 = l.y1 - 0.7, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return { x0, x1, y0, y1, cx, cy, hole: [cx + 0.6, cx + 1.3], goalY: [cy - 0.6, cy + 0.6] }; })();
if (!MAPCAP.city) { const P = PITCH, t = 0.03, fence = (a, b, c, d) => FIXED.push({ x0: a, x1: b, y0: c, y1: d, kind: 'fence' });   // a wire fence with a hole on the street side
  fence(P.x0 - t, P.hole[0], P.y0 - t, P.y0 + t); fence(P.hole[1], P.x1 + t, P.y0 - t, P.y0 + t); fence(P.x0 - t, P.x1 + t, P.y1 - t, P.y1 + t);
  for (const gx of [P.x0, P.x1]) { const s = gx < P.cx ? -1 : 1, bx = gx + s * 0.25;   // the end fences open at the goal mouth; a net box behind each goal
    // (0.25 deep, Z90: at 0.4 its back stood on the walkers' ring line — they slid along the net in single file)
    fence(gx - t, gx + t, P.y0 - t, P.goalY[0]); fence(gx - t, gx + t, P.goalY[1], P.y1 + t);
    fence(Math.min(gx, bx) - t, Math.max(gx, bx) + t, P.goalY[0] - t, P.goalY[0] + t); fence(Math.min(gx, bx) - t, Math.max(gx, bx) + t, P.goalY[1] - t, P.goalY[1] + t); fence(bx - t, bx + t, P.goalY[0] - t, P.goalY[1] + t); } }
const KIND = { fence: 'siatka boiska', rail: 'barierka mostu', baywall: 'ściana lakierni', building: 'budynek', booth: 'budka', kiosk: 'kiosk', wall: 'mur', tree: 'drzewo' };
if (MAPCAP.city) { COURT.b = { x0: -100, x1: -99, y0: -100, y1: -99 }; COURT.inner = { x0: -100, x1: -99, y0: -100, y1: -99 }; COURT.rest = []; COURT.alley = { b: { x0: -100, x1: -99, y0: -100, y1: -99 },
  my: -99.5 }; }
// K2: two posts at each mouth: a 0.28 b gap in the middle lets people through, not cars (0.42 b wide)
else { const post = (x, y) => box(x, y, 0.06, 0.06, 'post'), b = COURT.b, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, a = COURT.alley.b, my = COURT.alley.my;
  FIXED.push(...COURT.rest, post(cx - 0.2, b.y0 + 0.1), post(cx + 0.2, b.y0 + 0.1), post(cx - 0.2, b.y1 - 0.1), post(cx + 0.2, b.y1 - 0.1), post(b.x0 + 0.1, cy - 0.2), post(b.x0 + 0.1, cy + 0.2), post(b.x1 - 0.1, cy - 0.2), post(b.x1 - 0.1, cy + 0.2), post(a.x0 + 0.1, my - 0.2), post(a.x0 + 0.1, my + 0.2), post(a.x1 - 0.1, my - 0.2), post(a.x1 - 0.1, my + 0.2));
  COURT.inner = { x0: cx - COURT.ix, x1: cx + COURT.ix, y0: cy - COURT.iy, y1: cy + COURT.iy }; }
const inCourt = (x, y, m = 0) => { const b = COURT.b, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, I = COURT.inner;   // the yard or one of its passages
  return (x > I.x0 - m && x < I.x1 + m && y > I.y0 - m && y < I.y1 + m) || (Math.abs(x - cx) < COURT.hw + m && y > b.y0 && y < b.y1) || (Math.abs(y - cy) < COURT.hw + m && x > b.x0 && x < b.x1); };
if (MAPCAP.city) { SHOP.hall = { x0: -100, x1: -99, y0: -100, y1: -99 }; SHOP.rest = []; SHOP.glass = { ...{ x0: -100, x1: -99, y0: -100, y1: -99 }, kind: 'glass', brk: true }; SHOP.gate = { ...{ x0: -100,
  x1: -99, y0: -100, y1: -99 }, kind: 'gate', brk: true }; }
else { const H = SHOP.hall; SHOP.glass = { x0: H.x0, x1: H.x0 + 0.12, y0: H.y0, y1: H.y1, kind: 'glass', brk: true }; SHOP.gate = { x0: H.x1 - 0.12, x1: H.x1, y0: H.y0, y1: H.y1, kind: 'gate',
  brk: true }; FIXED.push(...SHOP.rest, SHOP.glass, SHOP.gate); }
const STOREYS = [1, 2, 2, 3, 3, 3, 4, 4, 5, 6];   // Z19: 1–6 storeys (the demo's maps have six levels); our own mix
FIXED.forEach((F, k) => { const R = rng(500 + k);
  F.h = F.kind === 'building' ? F.hFix ?? STOREYS[Math.floor(R() * STOREYS.length)] : F.bh != null ? F.bh : F.kind === 'kiosk' ? 0.7 : F.kind === 'booth' ? 0.55
    : F.kind === 'tree' ? 0.5 : F.kind === 'baywall' ? 1.05 : F.kind === 'rail' ? 0.2 : F.kind === 'post' ? 0.3 : F.kind === 'glass' || F.kind === 'gate' ? 1.0 : F.kind === 'fence' ? 0.7 : 0;
    F.tint = k % 4;
  if (F.kind !== 'building') return;
  F.roof = []; const n = 1 + Math.floor(R() * 4), ix0 = F.x0 + 0.45, iy0 = F.y0 + 0.45, iw = F.x1 - F.x0 - 0.9, ih = F.y1 - F.y0 - 0.9;   // Z17: roof details
  for (let q = 0; q < n && iw > 0.6 && ih > 0.6; q++) { const u = R(), x = ix0 + R() * iw, y = iy0 + R() * ih;
    const [hw, hh, dh, kind] = u < 0.35 ? [0.09, 0.09, 0.45, 'chimney'] : u < 0.7 ? [0.28, 0.18, 0.18, 'hvac'] : u < 0.9 ? [0.2, 0.2, 0.42, 'tank'] : [0.03, 0.03, 0.9, 'mast'];
    F.roof.push({ x0: Math.max(F.x0 + 0.35, x - hw), x1: Math.min(F.x1 - 0.35, x + hw), y0: Math.max(F.y0 + 0.35, y - hh), y1: Math.min(F.y1 - 0.35, y + hh), dh, kind }); } });
if (MAPCAP.city) for (const F of FIXED) if (F.silo) F.roof = [];   // Z117 slice 10: a silo's top is its cone (view_style.js), no chimney on it
const footAt = (x, y) => FIXED.find((F) => F.kind === 'building' && x > F.x0 && x < F.x1 && y > F.y0 && y < F.y1) || (x > SHOP.hall.x0 && x < SHOP.hall.x1 && y > SHOP.hall.y0 && y < SHOP.hall.y1 ? SHOP.rest[0] : undefined);   // K7: the Z17 footbridge still lands on the shop (above its window)
const BRIDGES = [];   // Z17: footbridges between two buildings over a road (visual; vehicles pass underneath), our own placement
if (!MAPCAP.city) for (const [ax, ay, bx, by, wide] of [[ROAD + LOTW - PAVE - 0.01, ROAD + 3, ROAD + PX + PAVE + 0.01, ROAD + 3, 0.3], [ROAD + 2 * PX + 3.5, ROAD + PY + LOTH - PAVE - 0.01,
  ROAD + 2 * PX + 3.5, ROAD + 2 * PY + PAVE + 0.01, 0.3]]) {
  const A = footAt(ax - Math.sign(bx - ax) * 0.2, ay - Math.sign(by - ay) * 0.2), B = footAt(bx + Math.sign(bx - ax) * 0.2, by + Math.sign(by - ay) * 0.2);
  if (!A || !B) continue; const walk = !BRIDGES.length;   // Z69: the first footbridge is walked (Z20) — its roofs and its deck one level, 3
  if (walk) { A.h = 3; B.h = 3; } else { A.h = Math.max(A.h, 3); B.h = Math.max(B.h, 3); }
  BRIDGES.push({ x0: Math.min(ax, bx) - (ax === bx ? wide : 0), x1: Math.max(ax, bx) + (ax === bx ? wide : 0), y0: Math.min(ay, by) - (ay === by ? wide : 0), y1: Math.max(ay, by) + (ay === by ? wide : 0),
    hb: walk ? 2.65 : 1.9, h: walk ? 3 : 2.25, kind: 'bridge' });
}
if (MAPCAP.city) SHOP.roof = { ...{ x0: -100, x1: -99, y0: -100, y1: -99 }, hb: 1, h: 3, kind: 'shoproof' };
// K7: one building over the hall; Z68: its walls from the top of the glass and the gate (h 1) up, not a slab in the air
else { const sp = FIXED.filter((F) => F.shop), h = 3;   /* Z69: level with the footbridge and the cement works roof */ sp.forEach((F) => { F.h = h; F.tint = sp[0].tint; }); SHOP.roof = { ...SHOP.hall,
  hb: 1, h, kind: 'shoproof' }; }
if (!MAPCAP.city) { const cw = FIXED.filter((F) => F.court), h = Math.max(3, cw[0].h); cw.forEach((F) => { F.h = h; F.tint = cw[0].tint; }); }   // K2: one block of flats round the yard
if (!MAPCAP.city) for (const s of [-1, 1]) for (const wx of [VIA.x - ROAD / 2 - 0.1, VIA.x + ROAD / 2]) { const a = VIA.y + s * ROAD / 2, b = a + s * LEVEL.ramp * 0.75;   // Z107: the ramps'
  FIXED.push({ x0: wx, x1: wx + 0.1, y0: Math.min(a, b), y1: Math.max(a, b), kind: 'wall', via: true }); }   // side walls where they stand above 0.25 (drawn by view_levels)
if (MAPCAP.city) for (const S of FLY) for (const [a, b] of [[S.t0, S.t0 - S.ramp * 0.75], [S.t1, S.t1 + S.ramp * 0.75]]) for (const q of [S.c - S.w / 2 - 0.1, S.c + S.w / 2]) {
  const u0 = Math.min(a, b), u1 = Math.max(a, b);   // v116: the same walls along each flyover's ramps (the deck has railings: sim.js viaHold → flyover.js)
  FIXED.push(S.hz ? { x0: u0, x1: u1, y0: q, y1: q + 0.1, kind: 'wall', via: true } : { x0: q, x1: q + 0.1, y0: u0, y1: u1, kind: 'wall', via: true }); }
const ZEBRAS = [];   // Z21: pedestrian crossings where pedestrians cross (lot corners, straight over the road) — OWN, the demo has none
for (const l of LOTS) ringOf(l).forEach(([x, y], ci) => OUT[ci].forEach(([ox, oy]) => { if (!lotAt(l.i + ox, l.j + oy) || (oy && acrossRiver(l.j, l.j + oy))) return;
  if (ox && onVia(ox > 0 ? l.x1 + ROAD / 2 : l.x0 - ROAD / 2, y)) return;   // Z107: no crossing over the viaduct's ramps
  const key = ox ? 'x' + Math.min(l.i, l.i + ox) + ',' + l.j + ',' + y.toFixed(2) : 'y' + l.i + ',' + Math.min(l.j, l.j + oy) + ',' + x.toFixed(2); if (ZEBRAS.some((z) => z.key === key)) return;
  ZEBRAS.push(ox ? { key, x0: ox > 0 ? l.x1 : l.x0 - ROAD, x1: ox > 0 ? l.x1 + ROAD : l.x0, y0: y - 0.28, y1: y + 0.28, across: 'x' } : { key, x0: x - 0.28, x1: x + 0.28, y0: oy > 0 ? l.y1 : l.y0 - ROAD, y1: oy > 0 ? l.y1 + ROAD : l.y0, across: 'y' }); }));
const LAMPS = [];   // street lamps along every pavement edge, one per ~4 blocks (our own layout)
for (const l of LOTS) { if (l.dgPiece) continue; for (let x = l.x0 + 1; x < l.x1; x += 4) LAMPS.push({ x, y: l.y0 + 0.15 }, { x, y: l.y1 - 0.15 });
  for (let y = l.y0 + 2.5; y < l.y1 - 1; y += 4) LAMPS.push({ x: l.x0 + 0.15, y }, { x: l.x1 - 0.15, y }); }
if (MAPCAP.city) for (let i = LAMPS.length - 1; i >= 0; i--) { const l = LAMPS[i];   // Z249 v22x: none inside what stands (the port's container stacks stood on
  // eight lamp spots of their lot — the glow came out of a stack); drawing only, as every lamp
  if (FIXED.some((F) => /^(building|cont|ship|lhouse)$/.test(F.kind) && l.x > F.x0 && l.x < F.x1 && l.y > F.y0 && l.y < F.y1)) LAMPS.splice(i, 1); }

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function obb(V, x = V.st.x, y = V.st.y) {
  const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], hl = V.t.L / 2, hw = V.t.W / 2;
  return { f, r, hl, hw, x, y, poly: [[x + f[0] * hl + r[0] * hw, y + f[1] * hl + r[1] * hw], [x + f[0] * hl - r[0] * hw, y + f[1] * hl - r[1] * hw],
    [x - f[0] * hl - r[0] * hw, y - f[1] * hl - r[1] * hw], [x - f[0] * hl + r[0] * hw, y - f[1] * hl + r[1] * hw]] };
}
const rectPoly = (R) => [[R.x0, R.y0], [R.x1, R.y0], [R.x1, R.y1], [R.x0, R.y1]];
function sat(PA, PB, axes) {   // minimum translation; n points from B to A
  let best = null;
  for (const ax of axes) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of PA) { const d = p[0] * ax[0] + p[1] * ax[1]; if (d < a0) a0 = d; if (d > a1) a1 = d; }
    for (const p of PB) { const d = p[0] * ax[0] + p[1] * ax[1]; if (d < b0) b0 = d; if (d > b1) b1 = d; }
    const o = Math.min(a1, b1) - Math.max(a0, b0);
    if (o <= 0) return null;
    if (!best || o < best.depth) { const s = (a0 + a1) / 2 >= (b0 + b1) / 2 ? 1 : -1; best = { depth: o, n: [ax[0] * s, ax[1] * s] }; }
  }
  return best;
}
// zpoj fix (the review of 24.12, D660): a thin vehicle (W under PAIRSW.thin — the motorbike, 0.18 b) met a car broadside at 0.3–0.8 b/c and came out
// on its far side: on the first step they overlap, the bike's whole width (0.18) is less than its way into the car (0.23), so the least push was
// sideways, and on the next it was past. A pair with a thin one is swept: both from where they stood before the step (V.prev) to where they are,
// in steps of ≤ PAIRSW.step b, and the first sub-step they overlap is the contact — both are put there (the bike stops at the car's face, the push
// is along its way in). Other pairs: one test at the step's end, as before (no cost, the same traces). sweepOf: how far a thin one moved (the
// pair loop's reach grows by it — a bike faster than the two half-lengths would skip a car whole). The host's collideWorld and the guest's prediction.
const PAIRSW = { thin: 0.25, step: 0.08 };
const sweepOf = (V) => (V.t.W < PAIRSW.thin && V.prev ? Math.hypot(V.st.x - V.prev[0], V.st.y - V.prev[1]) : 0);
const pairSat = (oa, ob) => sat(oa.poly, ob.poly, [oa.f, oa.r, ob.f, ob.r]);
function pairM(A, B) {   // the pair's contact (sat: n from B to A) — swept when one of them is thin (above)
  if (!(A.t.W < PAIRSW.thin || B.t.W < PAIRSW.thin)) return pairSat(obb(A), obb(B));
  const a0 = A.prev || [A.st.x, A.st.y], b0 = B.prev || [B.st.x, B.st.y], ax = A.st.x, ay = A.st.y, bx = B.st.x, by = B.st.y;
  // (cost, z231: traffic bikes ride in queues beside cars every step — when the two moved by less than half the thin one's width against each
  // other, the step's end decides as before: no tunnelling, no sideways push in so small a step)
  const rx = ax - a0[0] - (bx - b0[0]), ry = ay - a0[1] - (by - b0[1]), rr = rx * rx + ry * ry;
  if (rr < (Math.min(A.t.W, B.t.W) / 2) ** 2) return pairSat(obb(A), obb(B));
  { const dx = a0[0] - b0[0], dy = a0[1] - b0[1], f = clamp(-(dx * rx + dy * ry) / rr, 0, 1), R = Math.hypot(A.t.L, A.t.W) / 2 + Math.hypot(B.t.L, B.t.W) / 2;
    if (Math.hypot(dx + rx * f, dy + ry * f) > R) return null; }   // (z231: the nearest the two middles came in the step farther than their circles — no sub-step can meet;
  // the step's end could not either: the same answer as the sweep, without it)
  const n = Math.max(1, Math.ceil(Math.max(Math.hypot(ax - a0[0], ay - a0[1]), Math.hypot(bx - b0[0], by - b0[1])) / PAIRSW.step));
  for (let k = 1; k <= n; k++) { const f = k / n, xa = a0[0] + (ax - a0[0]) * f, ya = a0[1] + (ay - a0[1]) * f, xb = b0[0] + (bx - b0[0]) * f, yb = b0[1] + (by - b0[1]) * f;
    const m = pairSat(obb(A, xa, ya), obb(B, xb, yb)); if (!m) continue;
    if (k < n) { A.st.x = xa; A.st.y = ya; B.st.x = xb; B.st.y = yb; } return m; }   // (met before the step's end: both where they met)
  return null; }
const velOf = (st) => [st.v * Math.sin(st.phi * D2R), st.v * Math.cos(st.phi * D2R)];
function setVel(st, vx, vy) { st.v = Math.hypot(vx, vy); if (st.v > 1e-6) st.phi = st.heading + wrap(Math.atan2(vx, vy) / D2R - st.heading); st.spin = 0; }
const signedV = (st) => (Math.cos((st.phi - st.heading) * D2R) >= 0 ? st.v : -st.v);
function cityPedSpot(W, R, me, lo, hi, seen) {   // a pavement spot lo–hi b from me (out of everyone's sight unless seen), never in the water
  const near = boxNear(LOTS, me.x, me.y, hi).filter((l) => {   // (v283perfC: moved here from sim.js; the lots near by grid.js boxNear —
  // the same lots in the same order)
    const u = Math.max(l.x0 - me.x, 0, me.x - l.x1), v = Math.max(l.y0 - me.y, 0, me.y - l.y1);
    return u < hi && v < hi && Math.hypot(u, v) < hi && pedLot(l); }); if (!near.length) return null;
  for (let t = 0; t < 12; t++) { const l = near[Math.floor(R() * near.length)], rg = ringOf(l), ci = Math.floor(R() * 4), a = rg[ci], b = rg[(ci + 1) % 4], f = R();
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, d = Math.hypot(x - me.x, y - me.y);
    if (d >= lo && d <= hi && (seen || NEAR.out(W, x, y)) && !wetRaw(x, y)) return { l, ci, x, y }; }
  return null; }
