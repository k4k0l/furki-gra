// @furki rank=310 core
// @furki export=WGROUND,WIES,groundAt,groundMat,fieldStep,farmControl,farmWorld,wiesBuildings,ruralAt,ruralK,RURAL,stepFarm,farmAwake,villageLots,WIESDECO
// @furki switch=FIELDGRIP url=fieldgrip default=on z=Z240 d=D175 v=v228 — FIELDGRIP=0: a field, a dirt road, mud and puddles drive as the town's ground (wies.js WIES.grip; the other boards have
// @furki switch=FIELDGRIP — none)
// @furki switch=FARMLINE url=farmline default=on z=Z270 v=v241 — FARMLINE=0: a working tractor steers at its route's next point only, as v240 (wies.js farmControl)
// furki — Z233 fixture „wieś” and Z240 steps 2–3 (GitHub #3 comment 7462995529, PR #5 §3: „ponowne wykorzystanie piasku dla pól i błota,
// deszcz, kałuże na drogach gruntowych”, „Pole (buksowanie, brązowy pył), droga polna (błoto, kałuże), traktor jako inna trakcja”; MAPA-WIES.md,
// D174–D176, OWN). Everything here is read off a board's data by its capabilities (map_registry.js: fields, dirt, farm) — no board is named:
// - the ground: groundAt(x, y) — a dirt road (data `dirt`: polylines w b wide; the farm's yard), a field (data `fields`: rectangles, a crop
//   each), a puddle in a hollow (data `hollows` [x, y, r]: only while the ground is wet — grip.js wetOf, the rain's clock — wider and deeper
//   the wetter it is); fieldStep (called by grip.js wetStep for a driven vehicle) applies the material of grip.js GRIP there: pole (soil),
//   grunt (a dry dirt road), bloto (mud — a dirt road or the yard wet; a wet field half way to it), kaluza (a puddle). Each takes from
//   the tyres' hold (slide, drag, brake — as the sand, surfGrip) and from the driven wheels' bite (spin: under SPINV a part of the thrust
//   goes into spinning wheels, V.spinC marks the step for the dust — view_wies.js). A vehicle's own traction V.t.trac (0–1) keeps that share
//   of what the ground takes: the tractor 0.85 (slow and strong, it grips the mud), every other vehicle 0;
// - the buildings of the farm (barn, cowshed, farmhouse, silo), the church with its tower, the shop and the bus stop's shelter (data `farm`,
//   `centre`) and the forest's trees (data `woods`: a grid 2.2 b apart, jittered by h32 — no draw of the town's own numbers);
// - the tractor VT.TRACTOR (the slow car's handling, quick off the mark, top speed 0.19 b/c) — one parked in the yard for the player, a few
//   at work (data `farm.tractors`: each its route, there and back, 0.1 b/c on a road, slower in a field; it stops for whatever is ahead).
//   Taken once by a player, a working tractor stays a parked one (V.farm.off).
// WIES.grip false (?fieldgrip=0, build_core.sh FIELDGRIP=0): the ground's grip off — a field drives as the town's ground (z240_field_test compares).
// Draws: none from W.R / W.pR; the routes and the trees are data. Boards without these capabilities: nothing here runs (their traces as pinned).
const WIES = { grip: CITYSW('fieldgrip', typeof FURKI_FIELDGRIP !== 'undefined' ? FURKI_FIELDGRIP : true), cross: [1.2, 9, 3.5], trees: 2.2, jit: 0.7, treeR: [0.45, 0.75], spinV: 0.12, roadV: 0.1, fieldV: 0.065, reach: 0.9, look: 1.6, puddle: [0.45, 1],
  line: CITYSW('farmline', typeof FURKI_FARMLINE !== 'undefined' ? FURKI_FARMLINE : true) ? 3 : 0 };   // (v241 integration, OWN: back onto its route's line within 3 b)
// v241 integration (OWN, z270 on zatoka): a tractor steered at the far end of its leg only, so after turning round at an end it drove the whole
// leg back up to 2.7 b beside its route, on the side its U-turn took — decided by the sign of a −0/+0 heading (zatoka: through a garden's
// fences 1.8 b off its route at 51.3, z270). Now it aims at the point WIES.line b ahead of its foot on the leg (the leg's end when nearer).
Object.assign(VT, { TRACTOR: { name: 'traktor', p: 'TRACTOR', L: 1.05, W: 0.6, col: 'tractor', m: 2.4, tractor: true, trac: 0.85, drive: 'rwd' },
  COMBINE: { name: 'kombajn', p: 'COMBINE', L: 1.7, W: 0.95, col: 'combine', m: 5, tractor: true, combine: true, trac: 0.9, drive: 'rear' } });   // (OWN: the combine — the
// tractor's kind, bigger, heavier, slower; its cutting bar drawn wider than its body, view_wies.js)
PARAMS.TRACTOR = { ...PARAMS.C, a: 0.0085, vcap: 0.19 };   // (OWN: car C's steering; ~3× its pull at a crawl, held to 0.19 b/c)
PARAMS.COMBINE = { ...PARAMS.C, a: 0.006, vcap: 0.12 };
const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)) : 0;
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
const inR = (x, y, r) => x > r[0] && x < r[1] && y > r[2] && y < r[3];
const onRoad = (x, y) => CITYRUNS.some((R) => Math.abs((R.hz ? y : x) - R.c) < R.w / 2 + 0.3 && (R.hz ? x : y) > R.a - R.w / 2 && (R.hz ? x : y) < R.b + R.w / 2);
const asphaltAt = (x, y) => CITYRUNS.some((R) => Math.abs((R.hz ? y : x) - R.c) < R.w / 2 && (R.hz ? x : y) > R.a - R.w / 2 && (R.hz ? x : y) < R.b + R.w / 2);   // Z340 (D483):
// a street's carriageway (its junction's square too) is asphalt — no field, dirt road, yard nor hollow under it (a dirt road's end, a field strip's edge)
function wiesGround(M) {   // the board's ground, once: dirt roads as segments, the yard, the fields, the hollows
  const segs = (M.dirt || []).flatMap((D) => D.pts.slice(1).map((p, i) => ({ a: D.pts[i], b: p, hw: (D.w || 2) / 2, name: D.name })));
  const yard = M.farm ? M.farm.yard : null, fields = M.fields || [], hollows = M.hollows || [], box = [Infinity, -Infinity, Infinity, -Infinity];
  const add = (x0, x1, y0, y1) => { box[0] = Math.min(box[0], x0); box[1] = Math.max(box[1], x1); box[2] = Math.min(box[2], y0); box[3] = Math.max(box[3], y1); };
  for (const q of segs) for (const p of [q.a, q.b]) add(p[0] - q.hw, p[0] + q.hw, p[1] - q.hw, p[1] + q.hw);
  for (const r of [yard, ...fields.map((F) => F.rect)]) if (r) add(...r); for (const [x, y, r] of hollows) add(x - r, x + r, y - r, y + r);
  return { segs, yard, fields, hollows, box }; }   // (Z268: box — all of it; a point outside has no ground of its own, groundAt's first test)
const WGROUND = MAPCAP.fields || MAPCAP.dirt ? wiesGround(CITY) : null;
function groundAt(x, y, w = 0) {   // the ground at a point: { k: 'kaluza' | 'grunt' | 'pole', d (0–1), crop } or null (a street, a lot's paving)
  const G = WGROUND; if (G && typeof PIGS !== 'undefined') { const m = pigMud(x, y); if (m) return m; }   // Z307: a pigs' wallow — mud in any weather (pigs.js)
  if (!G || x < G.box[0] || x > G.box[1] || y < G.box[2] || y > G.box[3]) return null; if (asphaltAt(x, y)) return null;   // (Z340: the street first)
  if (w > 0) for (const [hx, hy, r] of G.hollows) { const R = r * (WIES.puddle[0] + (WIES.puddle[1] - WIES.puddle[0]) * w), d = Math.hypot(x - hx, y - hy);
    if (d < R) return { k: 'kaluza', d: w * Math.min(1, 1.6 * (1 - d / R)) }; }   // (deeper the wetter, and towards its middle)
  if (MAPCAP.airfield && airHard(x, y)) return null;   // Z277: the airfield's runway, taxiway and apron are paved (airfield.js)
  for (const s of G.segs) if (segD(x, y, s.a, s.b) < s.hw) return { k: 'grunt', d: 1 };
  if (G.yard && inR(x, y, G.yard)) return { k: 'grunt', d: 1 };
  for (const F of G.fields) if (inR(x, y, F.rect)) return { k: 'pole', d: F.crop === 'laka' ? 0.5 : 1, crop: F.crop };
  return null; }
function groundMat(g, w) { return matGrip(g, w); }   // the material of that ground at wetness w: a dirt road goes to mud, a field 60 % of the way (mats.js rows)
function fieldStep(V, c, s0, W, w) {   // grip.js wetStep, first: a driven vehicle on the board's ground (above); true — it was (no wet road there)
  const st = V.st, g = V.air || tunIn(V) || !WIES.grip ? null : matGround(st.x, st.y, w); if (!g || !g.field) return false;   // (framework B: mats.js layers — only the board's own ground)
  const M0 = groundMat(g, w), k = 1 - (V.t.trac || 0), d = g.d;   // (the tractor's traction keeps 85 % of what the ground takes)
  const M = { slide: M0.slide * k, drag: M0.drag * k, brake: 1 - (1 - M0.brake) * k, spin: 1 - (1 - M0.spin) * k };
  const gas = c.throttle && !c.brake && !c.back, ahead = Math.abs(wrap(s0.heading - s0.phi)) < 90;
  if (gas && st.v > s0.v && s0.v < WIES.spinV) { st.v = s0.v + (st.v - s0.v) * (1 - (1 - M.spin) * d); if (M.spin < 0.9 && W) V.spinC = W.cycle; }   // the wheels spin
  const brk = st.v < s0.v && (c.brake || c.bp > 0 || (ahead ? c.back : c.throttle)) && Math.abs(wrap(st.phi - s0.phi)) < 90;   // (D535: c.bp the automatic's brake pedal, grip.js)
  if (brk) st.v = s0.v + (st.v - s0.v) * (1 - (1 - M.brake) * d);   // the brake bites less
  const fwd = Math.abs(wrap(st.heading - st.phi)) < 90;
  if (!surfGrip(st, s0, M, d, fwd) && (brk || gas)) { st.x = s0.x + st.v * Math.sin(st.phi * D2R); st.y = s0.y + st.v * Math.cos(st.phi * D2R); }
  if (W) V.groundC = W.cycle; return true; }
// ---- the farm, the church square, the forest (world_city.js cityBuildings, the board's data `farm`, `centre`, `woods`; Z268 review: the barn's boards
// and steep roof, the cottages' few windows, the church's tall windows and the tower's spire — facade, roofH: drawing only, view_style.js)
function wiesBuildings(M, lots) {
  const out = [], B = (r, o) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3], kind: 'building', district: 'wies', ...o });
  const ridge = (r) => (r[1] - r[0] >= r[3] - r[2] ? 'x' : 'y'), F = M.farm, C = M.centre;
  if (F) { out.push(B(F.barn, { hFix: 2, house: true, col: '#8a3f2a', roofCol: '#6e6c66', ridge: ridge(F.barn), roof: [], roofType: 'gable', barn: true, facade: 'barn', roofH: 1.6 }),
    B(F.cowshed, { hFix: 1, house: true, col: '#e6dcc6', roofCol: '#7d4a36', ridge: ridge(F.cowshed), roof: [], roofType: 'gable', facade: 'chalupa' }),
    B(F.house, { hFix: 2, house: true, col: '#d8c09a', roofCol: '#a3402e', ridge: ridge(F.house), roof: [], roofType: 'hip', chimney: 0.5, facade: 'chalupa' }));
    const [sx, sy, sr] = F.silo; out.push(B([sx - sr, sx + sr, sy - sr, sy + sr], { hFix: 3, silo: true, col: '#bdb7ab' })); }
  if (C) { out.push(B(C.church, { hFix: 2, house: true, col: '#efe6d2', roofCol: '#6e5a50', ridge: ridge(C.church), roof: [], roofType: 'gable', church: true, facade: 'church', roofH: 1.3 }),
    B(C.tower, { hFix: 3, house: true, col: '#efe6d2', roofCol: '#4f6a5a', ridge: ridge(C.tower), roof: [], roofType: 'hip', tower: true, facade: 'church', roofH: 2.8 }),
    B(C.shop, { hFix: 1, col: '#d6b98a', facade: 'brick', front: { side: 'S', name: 'SKLEP', aw: ['#2f6e4e', '#f0e6d2'] }, vshop: true }));   // (Z268: a shop with its door)
    if (C.stop) { const [x, y] = C.stop.at; out.push(B([x - 0.75, x + 0.75, y - 0.12, y + 0.22], { hFix: 1, col: '#7d8f96', pks: { side: 'S', name: 'PKS', aw: ['#d8962e', '#3a2a1a'] },
      stop: C.stop.name })); } }   // (the shelter: its back wall and roof, the PKS board on the street's side)
  const wet = M.woods && M.shapes ? mapWet(M) : null;   // (Z268: a wood round a lake — none in the water)
  for (const Wd of M.woods || []) { const [x0, x1, y0, y1] = Wd.rect, s = Wd.s || WIES.trees, nx = Math.floor((x1 - x0) / s), ny = Math.floor((y1 - y0) / s);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const u = (k) => u01(h32(4300, Math.round(x0 * 10), i, j, k));
      const x = Math.min(x1, Math.max(x0, x0 + i * s + (u(1) - 0.5) * 2 * WIES.jit)), y = Math.min(y1, Math.max(y0, y0 + j * s + (u(2) - 0.5) * 2 * WIES.jit));
      if (M.h.some((r) => Math.abs(y - r[0]) < 2.6 && x > Math.min(r[1], r[2]) - 2.6 && x < Math.max(r[1], r[2]) + 2.6)
        || M.v.some((r) => Math.abs(x - r[0]) < 2.6 && y > Math.min(r[1], r[2]) - 2.6 && y < Math.max(r[1], r[2]) + 2.6)) continue;   // (off the roads and their pavements)
      if ((M.curves || []).some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r + 4.5)) continue;   // (off the curves' arcs)
      if (wet && [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].some(([dx, dy]) => wet(x + dx, y + dy))) continue;
      if (onDirt(M, x, y, 0.9)) continue;   // (Z268 review: off a dirt road through the wood)
      const P = (lots || []).find((l) => l.park && !l.rural && x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1), mx = P && (P.x0 + P.x1) / 2, my = P && (P.y0 + P.y1) / 2;
      if (P && (Math.abs(x - mx) < 1.1 || Math.abs(y - my) < 1.1)) continue;   // (off a town forest lot's two paths and their clearing — tank.js; a village's wood has none)
      const r = WIES.treeR[0] + u(3) * (WIES.treeR[1] - WIES.treeR[0]);
      out.push({ x0: x - 0.1, y0: y - 0.1, x1: x + 0.1, y1: y + 0.1, kind: 'tree', r, cx: x, cy: y, wood: true }); } }
  if (M.zagrody) wiesZagrody(M, lots, out); if (M.alleys) wiesAlleys(M, out);   // Z268 review: the farmsteads, the avenues
  if (MAPCAP.airfield) airBuild(M, out);   // Z277 (D219): the old airfield's hangars, hut, tower, fuel tank, windsock and fence (airfield.js)
  if (M.animals) zooMap(M, out);   // Z299 (D241): the animals' pens with their rails, the hens' yards, the kennels, the pond (animals.js)
  return out; }
const onDirt = (M, x, y, m) => (M.dirt || []).some((D) => D.pts.slice(1).some((p, i) => segD(x, y, D.pts[i], p) < (D.w || 2) / 2 + m));
// ---- Z268 (the review of 18.12: „houses that look like flats … no barns, sheds, orchards or wooden fences”, D209, OWN): the farmsteads of a
// village on a town board (data `zagrody`: street — the y of the street they face, depth, plot [min, max] b along it, empty — a share left as
// meadow). Each of a house lot's plots along that street: the house near the road behind a wooden fence with its gate (one storey, now and then
// the 70s two-storey „kostka”; its gable or its eaves to the road), the yard of trodden earth, a cowshed along its far side, the barn across
// the back, the orchard behind it; between them a hedge-less wooden fence. h32 only — none of the town's numbers; drawn: WIESDECO (view_wies.js)
const ZAGRODA = { seed: 4600, back: [1.1, 2.0], house: [2.4, 3.3, 1.8, 2.3], barn: [2.3, 2.9], yard: 3.4, fence: 0.45, tree: 1.7,
  col: ['#ebe3cf', '#cfd9da', '#ddc99c', '#e4d6b8', '#bccbd0', '#e8dcc0'], roof: ['#8e3b2b', '#74726b', '#4d4743', '#9b4c33', '#6c6a62'],
  barnCol: ['#7a5a3c', '#6b4f37', '#8a3f2a', '#857e72'], barnRoof: ['#77766e', '#5f5a58', '#6e6c66'] };
const WIESDECO = [];   // drawn only: { k: 'yard' | 'drive' | 'stog' | 'drewno', x0, x1, y0, y1 } (view_wies.js)
function wiesZagrody(M, lots, out) {
  const Z = M.zagrody, G = ZAGRODA, B = (r, o) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3], kind: 'building', district: 'wies', ...o });
  for (const l of lots || []) { if (!l.rural || l.kind !== 'ogrody') continue; const s = Math.abs(l.y1 - Z.street) < 2 ? -1 : Math.abs(l.y0 - Z.street) < 2 ? 1 : 0;
    if (!s) continue; const e = s < 0 ? l.y1 : l.y0, D = Math.min(Z.depth, l.y1 - l.y0 - 1), Y = (v) => e + s * v;   // (v: b in from the road's edge)
    const R = (u0, u1, v0, v1) => [u0, u1, Math.min(Y(v0), Y(v1)), Math.max(Y(v0), Y(v1))];
    const cuts = [l.x0 + 0.3]; for (let k = 0; cuts[k] < l.x1 - 0.3; k++) cuts.push(cuts[k] + Z.plot[0] + u01(h32(G.seed, Math.round(l.x0), Math.round(e), k)) * (Z.plot[1] - Z.plot[0]));
    cuts[cuts.length - 1] = l.x1 - 0.3; if (cuts.length > 2 && cuts[cuts.length - 1] - cuts[cuts.length - 2] < Z.plot[0]) cuts.splice(cuts.length - 2, 1);
    for (let k = 0; k + 1 < cuts.length; k++) { const a = cuts[k], b = cuts[k + 1], w = b - a, u = (j) => u01(h32(G.seed, Math.round(a * 10), Math.round(e), j));
      const pick = (L, j) => L[Math.floor(u(j) * L.length)], fence = (u0, u1, v0, v1, o) => CITYDECOR.push({ k: 'fence', wood: true, ...o, ...rect4(R(u0, u1, v0, v1)) });
      const tree = (x, v, r) => out.push({ x0: x - 0.1, x1: x + 0.1, y0: Y(v) - 0.1, y1: Y(v) + 0.1, kind: 'tree', r, cx: x, cy: Y(v), fruit: true });
      if (k > 0) fence(a, a, G.fence, D - 0.6);   // (the fence between two plots)
      if (u(1) < Z.empty || w < 6) { fence(a + 0.1, b - 0.1, G.fence, G.fence);   // a meadow: a few old trees and a haystack
        for (let j = 0; j < 3; j++) tree(a + 1.2 + u(10 + j) * (w - 2.4), 3 + u(20 + j) * (D - 5), 0.5 + 0.25 * u(30 + j));
        WIESDECO.push({ k: 'stog', ...rect4(R(a + w / 2 - 0.5, a + w / 2 + 0.5, D - 3, D - 2)) }); continue; }
      const left = u(2) < 0.5, kostka = u(3) < 0.28, gable = !kostka && u(4) < 0.5, back = G.back[0] + u(5) * (G.back[1] - G.back[0]);
      const hw = kostka ? 2.4 + 0.3 * u(6) : gable ? G.house[2] + u(6) * (G.house[3] - G.house[2]) : G.house[0] + u(6) * (G.house[1] - G.house[0]);
      const hd = kostka ? hw : gable ? G.house[0] + u(7) * (G.house[1] - G.house[0]) : G.house[2] + u(7) * (G.house[3] - G.house[2]);
      const h0 = left ? a + 0.7 : b - 0.7 - hw, hr = R(h0, h0 + hw, back, back + hd), col = pick(G.col, 8);
      out.push(B(hr, { hFix: kostka ? 2 : 1, house: true, col, roofCol: pick(G.roof, 9), ridge: kostka ? (hw >= hd ? 'x' : 'y') : gable ? 'y' : 'x', roof: [], roofType: kostka ? 'hip' : 'gable',
        facade: 'chalupa', chimney: 0.3 + 0.4 * u(11) }));
      const gate = left ? [b - 2.3, b - 0.5] : [a + 0.5, a + 2.3], door = h0 + hw / 2;   // (the gate on the house's far side, the drive to the yard)
      fence(a + 0.1, Math.min(gate[0], door - 0.25), G.fence, G.fence); fence(Math.max(gate[1], door + 0.25), b - 0.1, G.fence, G.fence);
      if (door + 0.25 < gate[0]) fence(door + 0.25, gate[0], G.fence, G.fence); else if (gate[1] < door - 0.25) fence(gate[1], door - 0.25, G.fence, G.fence);
      const bv = Math.max(back + hd + G.yard, 8.2), bd = G.barn[0] + u(12) * (G.barn[1] - G.barn[0]), bw = Math.max(4, w - 1.4 - u(13) * 1.6), bx = a + (w - bw) / 2;
      WIESDECO.push({ k: 'drive', ...rect4(R(gate[0] + 0.1, gate[1] - 0.1, 0, back + 1)) }, { k: 'yard', ...rect4(R(a + 0.5, b - 0.5, back + 0.2, bv)) });
      out.push(B(R(bx, bx + bw, bv, bv + bd), { hFix: 2, house: true, col: pick(G.barnCol, 14), roofCol: pick(G.barnRoof, 15), ridge: 'x', roof: [], roofType: 'gable',
        facade: 'barn', roofH: 1.15, barn: true }));
      const sx = left ? b - 2.2 : a + 0.6, sl = Math.min(bv - back - hd - 0.8, 2.6 + u(16) * 1.6);   // the cowshed along the yard's far side, behind the drive
      if (sl > 1.6) { out.push(B(R(sx, sx + 1.6, bv - 0.3 - sl, bv - 0.3), { hFix: 1, house: true, col: u(17) < 0.5 ? '#e6dcc6' : '#9a4a32', roofCol: pick(G.barnRoof, 18),
        ridge: 'y', roof: [], roofType: 'gable', facade: 'barn' }));
        WIESDECO.push({ k: 'drewno', ...rect4(R(left ? sx - 0.5 : sx + 1.7, left ? sx - 0.15 : sx + 2.05, bv - 0.5 - sl, bv - 1.6 - sl * 0.4)) }); }
      for (let v = bv + bd + 1.1; v < D - 0.5; v += G.tree) for (let x = a + 1; x < b - 0.8; x += G.tree) {   // the orchard
        const q = u01(h32(G.seed, Math.round(x * 10), Math.round(Y(v) * 10), 7)); if (q < 0.18) continue;
        tree(x + (q - 0.5) * 0.4, v, 0.36 + 0.16 * q); }
      if (u(19) < 0.45) WIESDECO.push({ k: 'stog', ...rect4(R(b - 1.6, b - 0.6, bv + bd + 0.3, bv + bd + 1.0)) }); } } }
const rect4 = (r) => ({ x0: r[0], x1: r[1], y0: r[2], y1: r[3] });
function wiesAlleys(M, out) {   // data `alleys`: [x of a country road, y0, y1, s] — a lime each verge every s b, 2.25 b off the road's line
  const wet = M.shapes ? mapWet(M) : null;
  for (const [x, y0, y1, s] of M.alleys) for (const side of [-1, 1]) for (let y = y0; y <= y1; y += s) { const tx = x + side * 2.25, u = u01(h32(4700, Math.round(tx * 10), Math.round(y * 10)));
    if (u < 0.1 || (wet && wet(tx, y)) || onDirt(M, tx, y, 1.4) || M.h.some((r) => Math.abs(y - r[0]) < 2.8 && tx > Math.min(r[1], r[2]) - 2 && tx < Math.max(r[1], r[2]) + 2)) continue;
    if (out.some((F) => F.kind === 'building' && tx > F.x0 - 1 && tx < F.x1 + 1 && y > F.y0 - 1 && y < F.y1 + 1)) continue;
    out.push({ x0: tx - 0.1, x1: tx + 0.1, y0: y - 0.1, y1: y + 0.1, kind: 'tree', r: 0.7 + 0.2 * u, cx: tx, cy: y, wood: true, alley: true }); } }
// ---- Z268 (D209): a town board grown by a village (data `town0`: the board as it was — map_zatoka_w.js). world_city.js cityLots: the lots
// of the board as it was (its town's buildings and trees draw from them, in their order, as before), then the lots as they are now — the town's
// (each the same object where it is the same lot) first, the village's (`rural`, never merged with a town cell) last; lots.pre: the old lots,
// then the village's new land (a lot of the old board the village's roads cut, its forest strip, draws as it did — villageClear takes back
// what stands on those roads)
function villageLots(M) {
  const T = cityLots({ ...M, ...M.town0, t0: true, _wp: undefined }),   // (the old board's own water raster; the board's own for its lots now)
    L = cityLots({ ...M, t0: true }), H0 = M.town0.H;
  const same = (a, b) => a.kind === b.kind && Math.abs(a.x0 - b.x0) + Math.abs(a.x1 - b.x1) + Math.abs(a.y0 - b.y0) + Math.abs(a.y1 - b.y1) < 1e-9;
  const town = L.filter((l) => !l.rural), r0 = L.filter((l) => l.rural), rural = MAPCAP.airfield ? airLots(r0, M) : r0; L.length = 0; L.push(...town, ...rural);   // (Z277)
  L.town = (T.pre || T).map((q) => town.find((l) => same(l, q)) || q); L.pre = L.town.concat(rural.filter((l) => l.y0 >= H0 - 0.01)); return L; }
const townLots = () => LOTS.town || LOTS;   // (the lots a town's draw picks among — the crates, a march's goal, a walker's fallback: the board's as it was)
function villageClear(out, M) {   // world_city.js cityTrees: nothing on a country road, its verge, its curves (the old forest strip's trees)
  const runs = cityRuns(M).filter((R) => R.o.cls === 'wiejska'), m = M.pave + 0.4, bends = (M.curves || []).filter(([x, y]) => runs.some((R) => R.hz
    ? Math.abs(R.c - y) < 0.01 && x >= R.a - 0.01 && x <= R.b + 0.01 : Math.abs(R.c - x) < 0.01 && y >= R.a - 0.01 && y <= R.b + 0.01));
  for (let i = out.length - 1; i >= 0; i--) { const t = out[i], x = t.cx != null ? t.cx : (t.x0 + t.x1) / 2, y = t.cy != null ? t.cy : (t.y0 + t.y1) / 2;
    if (runs.some((R) => Math.abs((R.hz ? y : x) - R.c) < R.w / 2 + m && (R.hz ? x : y) > R.a - R.w / 2 - m && (R.hz ? x : y) < R.b + R.w / 2 + m)
      || bends.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r + 4.5)) out.splice(i, 1); }
  if (MAPCAP.airfield) airClear(out, M); }   // Z277: none on the airfield's grass, its fields, its gravel track (airfield.js)
// ---- Z268 (D209): the town's draws as the board without its village while nobody is near it — a trip's goal (world_city.js cityTrip) and a new
// car's street (citySpawnSpot) are drawn among the junctions and streets but the village's (CITYNET N.wies: every arm a country road; runs of class
// 'wiejska'), so a town far from it draws as it did (its far spots were never taken: only the draws' order); a player within CITYTRAF.ring b of a
// village junction (a trip's goal is sought round a player) — every junction; within spawnMax b of a country road (a car is born no farther) — every street
let WIESNET = null;
function wiesNet() { if (WIESNET) return WIESNET; const V = CITYNET.junctions.filter((N) => N.wies), VR = CITYRUNS.filter((R) => R.o.cls === 'wiejska');
  return (WIESNET = { V, VR, J: CITYNET.junctions.filter((N) => !N.wies), R: CITYRUNS.filter((R) => R.o.cls !== 'wiejska') }); }
const wiesBy = (W, near) => lifeEyes(W).some((P) => near(posOf(W, P)));   // (Z356, D552: the free camera's eye too — oko.js)
const townJ = (W) => { const N = wiesNet(); return N.V.length && !wiesBy(W, (p) => N.V.some((Q) => Math.hypot(Q.x - p.x, Q.y - p.y) <= CITYTRAF.ring)) ? N.J : CITYNET.junctions; };
const townRuns = (W) => { const N = wiesNet(), m = CITYTRAF.spawnMax; return N.VR.length && !wiesBy(W, (p) => N.VR.some((R) => Math.hypot((R.hz ? p.y : p.x) - R.c,
  Math.max(0, R.a - (R.hz ? p.x : p.y), (R.hz ? p.x : p.y) - R.b)) <= m)) ? N.R : CITYRUNS; };
// ---- Z268 (D209): the countryside (data `rural`: rect [x0, x1, y0, y1], blend b, cars / peds — the share of the town's numbers deep in it, models —
// the traffic's there, pedKinds — the districts its walkers are born in). ruralAt: 0 off it, rising to 1 within `blend` b of its edge; ruralK:
// the town's number's factor there (1 on a board without one — its traces as before). Pure: no draw, no world
function wiesRural(M) { const R = M.rural; return { ...R, models: R.models.filter((m) => VT[m]), pedKinds: new Set(R.pedKinds), mix: R.mix === true }; }   // (D2122: mix by data)
const RURAL = MAPCAP.rural ? wiesRural(CITY) : null;   // (map_registry.js mapCaps: rural)
function ruralAt(x, y) { const R = RURAL; if (!R) return 0; const [x0, x1, y0, y1] = R.rect, d = Math.min(x - x0, x1 - x, y - y0, y1 - y);
  return d <= 0 ? 0 : Math.min(1, d / R.blend); }
const pedLot = (l) => !l.rural || !RURAL || RURAL.pedKinds.has(l.kind);   // sim.js cityPedSpot: the village's walkers by its houses and square
function ruralK(k, p) { return RURAL ? 1 - (1 - RURAL[k]) * ruralAt(p.x, p.y) : 1; }
const ruralMean = (W, k) => (RURAL ? W.players.reduce((s, P) => s + ruralK(k, posOf(W, P)), 0) / W.players.length : 1);   // (sim.js cityPeds with PEDFAIR off: one
// target for the town — alone, as PEDFAIR's own share for you, peds_fair.js)
// ---- the tractors (world_city.js newCityWorld; sim.js: a working tractor's controls)
function farmWorld(W, mk) {
  const F = CITY.farm; if (!F) return;
  for (const [id, x, y, h] of F.parked || []) W.veh.push({ ...mk(id, x, y, h), farmP: true });
  F.tractors.forEach((T, n) => { const [a, b] = T.route, h = Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R;
    W.veh.push({ ...mk(T.type || 'TRACTOR', a[0], a[1], h), farm: { n, i: 1, dir: 1, wait: 0, last: -1, off: false } }); }); }   // (a type of its own: the combine)
// Z268 (D209): on a big board the farm sleeps — with no player within farm.wake b (data; none: never) a working vehicle stands, sim.js skips it
// whole (no step's cost); its clock F.last runs on, so waking is not taken for a player's drive
function farmAwake(W, V) { const F = V.farm, r = CITY.farm.wake; if (!r) return true;
  const a = W.players.some((P) => { const p = posOf(W, P); return Math.abs(p.x - V.st.x) < r && Math.abs(p.y - V.st.y) < r; }); if (!a) F.last = W.cycle; return a; }
// Z268 (D209): more — a farm's vehicle standing unwatched leaves the world's list for W.farmDorm (each step costs per vehicle: the walls, the
// pairs, the traffic's look ahead), back at the end of W.veh when a player comes within farm.wake b (sim.js tick, before the cars move; every 10 steps)
function stepFarm(W) { const r = CITY.farm.wake; if (!r || W.cycle % 10) return; const D = W.farmDorm || (W.farmDorm = []);
  const near = (V) => W.players.some((P) => { const p = posOf(W, P); return Math.abs(p.x - V.st.x) < r && Math.abs(p.y - V.st.y) < r; });
  const wake = D.filter(near);
  const rest = W.veh.filter((V) => (V.farm || V.farmP) && V.state === 'ok' && !V.fireT && V.st.v < 1e-4 && !V.st.w && !V.air && !vehKept(W, V, 'dorm') && !near(V));   // (veh_keep.js)
  if (!wake.length && !rest.length) return; for (const V of rest) lockDrop(W, V);
  vehRemove(W, rest, 'dorm'); W.veh = W.veh.concat(wake); W.farmDorm = D.filter((V) => !wake.includes(V)).concat(rest);
  for (const V of wake) if (V.farm) V.farm.last = W.cycle; }   // (P.drive follows P.car: players.js carRef)
function farmControl(W, V) {   // a working tractor: there and back along its route, slowly; it waits for whatever is in its way
  const F = V.farm, route = CITY.farm.tractors[F.n].route, st = V.st, STOP = { throttle: 0, brake: 1, steer: 0, back: 0 };
  if (F.last >= 0 && W.cycle - F.last > 1) F.off = true;   // (a player drove it: it stays where he left it)
  F.last = W.cycle; if (F.off || !farmAwake(W, V)) return STOP;
  let [tx, ty] = route[F.i]; if (Math.hypot(tx - st.x, ty - st.y) < WIES.reach) {
    if (F.i + F.dir < 0 || F.i + F.dir >= route.length) { F.dir = -F.dir; F.wait = 40; } F.i += F.dir; [tx, ty] = route[F.i]; }
  if (F.wait > 0) { F.wait--; return STOP; }
  const a = st.heading * D2R, f = [Math.sin(a), Math.cos(a)], blocked = (x, y, r) => { const dx = x - st.x, dy = y - st.y, al = dx * f[0] + dy * f[1];
    return al > 0 && al < V.t.L / 2 + WIES.look && Math.abs(dx * f[1] - dy * f[0]) < V.t.W / 2 + r; };
  // a paved road ahead: it waits off the carriageway until no car is near the crossing; on the carriageway it never stands for a car (a car
  // standing behind a standing tractor took it for a player's — drvmind.js hornStep — and its driver got out in a rage)
  const ax = st.x + f[0] * (V.t.L / 2 + WIES.cross[0]), ay = st.y + f[1] * (V.t.L / 2 + WIES.cross[0]), here = onRoad(st.x, st.y);
  if (!here && onRoad(ax, ay) && W.veh.some((Q) => Q !== V && !Q.farm && Math.hypot(Q.st.x - ax, Q.st.y - ay) < (Q.st.v > 0.02 ? WIES.cross[1] : WIES.cross[2]))) return STOP;
  if ((!here && W.veh.some((Q) => Q !== V && blocked(Q.st.x, Q.st.y, Q.t.W / 2))) || W.peds.some((p) => blocked(p.x, p.y, 0.15))
    || W.players.some((P) => P.foot && blocked(P.foot.x, P.foot.y, 0.15))) return STOP;
  const [sx, sy] = route[F.i - F.dir] || route[F.i], lx = tx - sx, ly = ty - sy, ll = Math.hypot(lx, ly);   // (v241: the leg it drives)
  if (WIES.line && ll > 1e-6) { const u = clamp(((st.x - sx) * lx + (st.y - sy) * ly) / (ll * ll), 0, 1), k = u + Math.min(WIES.line, (1 - u) * ll) / ll;
    tx = sx + lx * k; ty = sy + ly * k; }
  const e = wrap(Math.atan2(tx - st.x, ty - st.y) / D2R - st.heading), g = groundAt(st.x, st.y), want = g && g.k === 'pole' ? WIES.fieldV : WIES.roadV;
  const v = st.v * (Math.abs(wrap(st.heading - st.phi)) < 90 ? 1 : -1), slow = Math.abs(e) > 50;
  return { throttle: v < (slow ? want * 0.5 : want) ? 1 : 0, brake: v > (slow ? want * 0.6 : want) * 1.3 ? 1 : 0, steer: clamp(e / 25, -1, 1), back: 0 }; }
