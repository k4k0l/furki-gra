// @furki rank=520 core
// @furki export=PROPS2,d2Build,d2WakeAll,d2Rest,d2Frame,d2Apply,d2Near,d2SeatOff,d2Cells
// @furki switch=PROPS2 url=props2 default=on z=Z306 d=D261,D262 v=v236 — PROPS2=0: no household things, bales nor new benches, the yards' benches where v236 had them (props2.js PROPS2; the board
// @furki switch=PROPS2 — as v236)
// furki — Z306 (Michał 19.12: „świat dalej jest nieco pusty … Świat trzeba wypełnić sprzętami … przy domach wieszaki na pranie (jak parasole
// na plaży), śmietniki ale takie kwadratowe … Może bele siana? … ławki porozrzucane w złych miejscach … nie przewraca się ich i nie
// koziołkują”, D261–D262, OWN): the board's household things, placed once from its own data (no board named):
// - at every house (FIXED house): square household bins inside the front fence (grey, green, yellow, blue, brown — the sorting), flowerpots
//   by the door, a garden gnome, a bike leaning on the fence; behind it a rotary washing dryer (the beach umbrella's technique, laundry on its
//   lines) and a wheelbarrow; a village house a gas bottle by its wall;
// - the fields: round hay bales in rows on the stubble (sciernisko), a few on the meadows (laka); square bales stacked by the farmsteads'
//   haystacks; the farmsteads' yards a wheelbarrow, jerrycans, a gas bottle; the Osiedle's yards a pram by the sandbox, bikes;
// - benches (D262): the Osiedle yards' four stood against the blocks' walls — now two face the sandbox and two sit on the lawn's edge by the
//   pavement facing it; new benches on the parks' cross paths and at their edges, and on the town lawns' street sides, each a seat (deptak.js).
// Cheap: each thing sleeps in DECO2 (not in W.props, nothing in the step) until a car, a walker, a bullet or a blast touches it; then it is
// a prop of props.js (knocked, it slides, spins, tumbles head over heels — d2Hit/d2Step, no draw from the world's dice — and stays where it
// lands); still again it leaves W.props and sleeps where it lies (W.d2.at). A bench knocked off its place is no seat any more.
// The network: the host sends the moved ones in a guest's view (d2Frame → d2Apply), so a guest and a late joiner see them where they lie;
// the guest's prediction shoves the sleeping ones near its car (d2Near). The switch: ?props2=0, FURKI_PROPS2 = false (build_core.sh
// PROPS2=0) — none of it, the benches where v236 had them, the board as v236.
const PROPS2 = { on: !!MAPCAP.city && CITYSW('props2', typeof FURKI_PROPS2 !== 'undefined' ? FURKI_PROPS2 : true), cell: 4, fall: 0.03, still: 0.01,
  tw: [0.25, 0.8, 0.86], seat: 0.05, fence: 0.85, gap: 0.1, cols: ['#4a4d4f', '#3d7a3e', '#d8b52c', '#2f5d9a', '#6a4a2e'] };   // tw: a tumble's spin
// [min, max, drag]; seat: a bench further off its place (b) is no seat
Object.assign(RND, { DECO: 70 });   // (rnd.js: each purpose its own stream — the things' places and looks; drawing: TUFT 71, SURFX 72)
Object.assign(PROP, {   // r, m in the props' units (1 b ≈ 5 m); tip: knocked hard it tumbles and lies; roll: it rolls (the melon's phase)
  hbin: { r: 0.07, m: 0.06, fr: 0.9, e: 0.3, col: '#4a4d4f', tip: 1, spill: 3 }, dryer: { r: 0.08, m: 0.06, fr: 0.88, e: 0.25, col: '#cfd2d0', tip: 1 },
  bale: { r: 0.15, m: 0.9, fr: 0.95, e: 0.25, col: '#c9a24e', roll: 1 }, sbale: { r: 0.1, m: 0.35, fr: 0.86, e: 0.2, col: '#d6b660', tip: 1 },
  gnome: { r: 0.04, m: 0.02, fr: 0.88, e: 0.4, col: '#c8322a', tip: 1 }, barrow: { r: 0.1, m: 0.1, fr: 0.93, e: 0.3, col: '#3d6e8a', tip: 1 },
  pot: { r: 0.05, m: 0.05, fr: 0.86, e: 0.2, col: '#b5643a', tip: 1 }, pram: { r: 0.1, m: 0.07, fr: 0.975, e: 0.35, col: '#2e4a7a', roll: 1, tip: 1 },
  bike: { r: 0.1, m: 0.08, fr: 0.9, e: 0.3, col: '#b0302a', tip: 1 }, can: { r: 0.05, m: 0.04, fr: 0.88, e: 0.3, col: '#b8322a', tip: 1 },
  gas: { r: 0.05, m: 0.1, fr: 0.96, e: 0.3, col: '#d0612a', tip: 1, roll: 1 }, bench: { r: 0.18, m: 0.3, fr: 0.85, e: 0.2, col: '#7a5634', tip: 1 } });
Object.assign(PROP.footPush, { hbin: 0.35, dryer: 0.3, bale: 0.05, sbale: 0.12, gnome: 0.8, barrow: 0.5, pot: 0.5, pram: 0.8, bike: 0.5, can: 0.7, gas: 0.25,
  bench: 0.12 });
let DECO2 = null, D2GRID = null;   // the things, once: { i, k, x, y, h, v (its look), seat (a bench's seat in CITYCT.seats, or -1) }; the grid of their ids
const d2H = (...a) => u01(h32(RND.DECO, ...a.map((v) => Math.round(v * 16))));
const d2Seg = (x, y, s) => { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L2 = dx * dx + dy * dy || 1, t = clamp(((x - s.a[0]) * dx + (y - s.a[1]) * dy) / L2, 0, 1);
  return Math.hypot(s.a[0] + dx * t - x, s.a[1] + dy * t - y); };   // a point's distance to a dirt road's line
function d2OK(x, y, r, near, o = {}) {   // room for a thing of radius r: on land, off a pavement (o.pave: allowed), clear of walls, gardens' fences and
  // paths, the dirt roads, the seats and what is placed already (near)
  const l = zpLot(x, y); if (!l && !o.field) return false;
  if (l && !o.pave && !l.rural && Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y) < PAVE + r + 0.03) return false;
  for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (inWater(x + dx, y + dy)) return false;
  const g = r + 0.06; for (const F of fixedNear(x - g, y - g, x + g, y + g)) if (zpBox(x, y, F) < g) return false;
  if (typeof diagIn === 'function' && MAPCAP.diagonals && diagIn(x, y, 0.3)) return false;
  if (typeof airHard === 'function' && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dy]) => airHard(x + dx, y + dy))) return false;   // D261 fix (v237,
  // z278_drag_test): no bale on the airfield's runway, taxiway or apron — the stubble's rows ran across the runway, the drag strip's lane 1 too
  for (const q of CITYDECOR) if (zpBox(x, y, q) < r + (q.k === 'drive' || q.k === 'path' ? 0.15 : o.lean && q.k === 'fence' ? 0 : 0.05)) return false;
  if (WGROUND) { if (WGROUND.segs.some((s) => d2Seg(x, y, s) < s.hw + r + 0.1)) return false;
    if (WGROUND.hollows.some(([hx, hy, hr]) => Math.hypot(hx - x, hy - y) < hr * 1.3 + r)) return false;
    if (!o.field && WGROUND.fields.some((F) => x > F.rect[0] - r && x < F.rect[1] + r && y > F.rect[2] - r && y < F.rect[3] + r)) return false; }
  if (typeof RAIL !== 'undefined' && RAIL && railPostsNear(x, y).some((p) => Math.hypot(p.x - x, p.y - y) < 0.7 + r)) return false;
  if (!o.seat && typeof CITYCT !== 'undefined' && CITYCT && CITYCT.seats.some((s) => Math.hypot(s.x - x, s.y - y) < 0.3 + r)) return false;
  return !near.some(([px, py, pr]) => Math.hypot(px - x, py - y) < pr + r);
}
function d2Seat(T, l, x, y, h) {   // a new bench's seat (deptak.js: a walker of that lot may sit on it)
  if (!T) return -1; (l.seats || (l.seats = [])).push(T.seats.length); T.seats.push({ x, y, h, k: 'bench', lot: l }); return T.seats.length - 1; }
function d2Benches(put, near) {   // D262: the yards' benches moved, the parks' and the lawns' new ones (first: their places are chosen)
  const T = typeof CITYCT !== 'undefined' ? CITYCT : null, r = PROP.bench.r;
  if (T) for (const Y of T.yards) { if (!Y.R || !Y.sand) continue; const R = Y.R, cy = (R.y0 + R.y1) / 2, L = Y.L, xw = L.x0 + PAVE + 0.32, xe = L.x1 - PAVE - 0.32;
    const want = [[Y.sand.x1 + 0.5, cy - 0.32, 270], [Y.sand.x1 + 0.5, cy + 0.32, 270], [xw, cy - 2.2, 270], [xw, cy + 2.4, 270], [xe, cy - 2.2, 90]];
    const ids = (L.seats || []).filter((i) => T.seats[i].k === 'bench');
    for (const i of ids) { const s = T.seats[i]; for (let k = 0; k < want.length; k++) { const [x, y, h] = want[k];
      if (!d2OK(x, y, r, near, { seat: true })) continue; want.splice(k, 1); Object.assign(s, { x, y, h }); break; } near.push([s.x, s.y, r + 0.12]); } }
  if (T) T.seats.forEach((s, i) => { if (s.k === 'bench') put('bench', s.x, s.y, s.h, { seat: i }); });
  const homes = new Set(FIXED.filter((F) => F.house).map((F) => zpLot((F.x0 + F.x1) / 2, (F.y0 + F.y1) / 2)));   // (a house's garden is no place for a bench)
  for (const l of LOTS) { if ((!l.park && !l.lawn) || homes.has(l)) continue; const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2, dx = (l.x1 - l.x0) / 4, dy = (l.y1 - l.y0) / 4, e = PAVE + 0.32;
    const S = l.park ? [[mx + 0.58, my + dy, 270], [mx - 0.58, my - dy, 90], [mx + dx, my + 0.58, 180], [mx - dx, my - 0.58, 0]] : [];
    for (const [x, y, h, ox, oy] of [[mx - dx * 0.6, l.y0 + e, 180, 0, -1], [mx + dx * 0.6, l.y1 - e, 0, 0, 1], [l.x0 + e, my + dy * 0.6, 270, -1, 0],
      [l.x1 - e, my - dy * 0.6, 90, 1, 0]]) if ((ox ? l.y1 - l.y0 : l.x1 - l.x0) >= 4 && zpRoad(x + ox * (e + 1), y + oy * (e + 1))) S.push([x, y, h]);   // (its street sides)
    for (const [x, y, h] of S) if (d2OK(x, y, r, near, { seat: true })) put('bench', x, y, h, { seat: d2Seat(T, l, x, y, h) }); }
}
function d2Houses(put, near) {   // each house: bins inside the front fence, pots by the door, a gnome, a bike on the fence; behind it a dryer, a barrow
  const N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const H of FIXED) { if (!H.house || H.wing || H.garage) continue; const cx = (H.x0 + H.x1) / 2, cy = (H.y0 + H.y1) / 2, l = zpLot(cx, cy); if (!l) continue;
    const d = [H.y0 - l.y0, l.x1 - H.x1, l.y1 - H.y1, H.x0 - l.x0], f = d.indexOf(Math.min(...d)), n = N[f], t = [-n[1], n[0]];
    const ht = f % 2 ? (H.y1 - H.y0) / 2 : (H.x1 - H.x0) / 2, hn = f % 2 ? (H.x1 - H.x0) / 2 : (H.y1 - H.y0) / 2, fv = hn + d[f] - PROPS2.fence - 0.2;   // fv: the fence's
    const P = (u, v) => [cx + t[0] * u + n[0] * v, cy + t[1] * u + n[1] * v], ht0 = Math.atan2(t[0], t[1]) / D2R, s = (k) => d2H(cx, cy, k);   // inside
    const side = s(1) < 0.5 ? 1 : -1, nb = 1 + (s(2) < 0.6) + (s(2) < 0.2);
    for (let k = 0; k < nb; k++) { const [x, y] = P(side * (ht + 0.25 + k * 0.16), fv); put('hbin', x, y, ht0, { v: k ? 1 + Math.floor(s(10 + k) * 4) : 0 }); }
    for (const sg of [-1, 1]) if (s(3) < 0.55) { const [x, y] = P(sg * 0.38, hn + 0.12); put('pot', x, y, 0, { v: Math.floor(s(4 + sg) * 3) }); }
    if (s(5) < 0.45 && fv > hn + 0.4) { const [x, y] = P(-side * (0.5 + s(6) * ht), hn + (fv - hn) * 0.5); put('gnome', x, y, ht0 + 90 + s(7) * 90, { v: Math.floor(s(8) * 3) }); }
    if (s(9) < 0.22) { const [x, y] = P(-side * (ht + 0.1 + s(11) * 0.5), fv + 0.08); put('bike', x, y, ht0, { v: Math.floor(s(12) * 4), lean: true }); }
    if (s(13) < 0.75) { const [x, y] = P((s(14) - 0.5) * ht, -(hn + 1.0 + s(15) * 0.4)); put('dryer', x, y, s(16) * 90, { v: Math.floor(s(17) * 4) }); }
    if (s(18) < 0.3) { const [x, y] = P(side * (ht + 0.25), -(hn + 0.45)); put('barrow', x, y, ht0 + 180 + s(19) * 60, {}); }
    if (l.rural && s(20) < 0.45) { const [x, y] = P(-side * (ht + 0.14), -hn * 0.4); put('gas', x, y, 0, {}); } }
}
function d2Fields(put) {   // round bales in rows on the stubble (and a few on the meadows), square ones stacked by the haystacks
  if (!WGROUND) return;
  for (const F of WGROUND.fields) { const p = F.crop === 'sciernisko' ? 0.6 : F.crop === 'laka' ? 0.12 : 0; if (!p) continue; const [x0, x1, y0, y1] = F.rect, al = x1 - x0 >= y1 - y0;
    for (let a = (al ? x0 : y0) + 1.2; a < (al ? x1 : y1) - 1.0; a += 2.4) for (let b = (al ? y0 : x0) + 1.3; b < (al ? y1 : x1) - 1.0; b += 2.6) {
      const u = d2H(a, b, 1); if (u > p) continue; const x = al ? a + (d2H(a, b, 2) - 0.5) * 0.8 : b, y = al ? b : a + (d2H(a, b, 2) - 0.5) * 0.8;
      put('bale', al ? x : x + (d2H(a, b, 3) - 0.5) * 0.6, al ? y + (d2H(a, b, 3) - 0.5) * 0.6 : y, (al ? 90 : 0) + (d2H(a, b, 4) - 0.5) * 30, { field: true }); } }
  for (const q of typeof WIESDECO !== 'undefined' ? WIESDECO : []) { if (q.k !== 'stog') continue; const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2, R = (q.x1 - q.x0) / 2 + 0.16;
    for (let k = 0; k < 4; k++) { const a = d2H(cx, cy, 5) * 6.283 + k * 0.42; put('sbale', cx + Math.cos(a) * (R + (k % 2) * 0.22), cy + Math.sin(a) * (R + (k % 2) * 0.22), a / D2R + 90,
      { pave: true, field: true }); } }
}
function d2Yards(put) {   // the farmsteads' yards: a barrow, jerrycans, a gas bottle; the Osiedle's yards: a pram by the sandbox, two bikes
  for (const q of typeof WIESDECO !== 'undefined' ? WIESDECO : []) { if (q.k !== 'yard') continue;
    for (const [k, kind] of [[0, 'barrow'], [1, 'can'], [2, 'can'], [3, 'gas'], [4, 'sbale']]) { if (d2H(q.x0, q.y0, 20 + k) < 0.3) continue;
      const x = q.x0 + 0.4 + d2H(q.x0, q.y0, 30 + k) * Math.max(0, q.x1 - q.x0 - 0.8), y = q.y0 + 0.4 + d2H(q.x0, q.y0, 40 + k) * Math.max(0, q.y1 - q.y0 - 0.8);
      put(kind, x, y, d2H(q.x0, q.y0, 50 + k) * 360, { pave: true }); } }
  const T = typeof CITYCT !== 'undefined' ? CITYCT : null; if (!T) return;
  for (const Y of T.yards) { if (!Y.R || !Y.sand) continue; const cy = (Y.R.y0 + Y.R.y1) / 2;
    if (d2H(Y.R.x0, cy, 60) < 0.8) put('pram', Y.sand.x1 + 0.55, cy + 0.85, 90 + d2H(Y.R.x0, cy, 61) * 40, { v: Math.floor(d2H(Y.R.x0, cy, 62) * 3) });
    for (let k = 0; k < 2; k++) put('bike', Y.L.x1 - PAVE - 0.4 - k * 0.18, cy + 0.6 + k * 0.08, 0, { v: Math.floor(d2H(Y.R.x0, cy, 63 + k) * 4) }); }
}
function d2Build() {   // the things, once (the same for every world of the page)
  if (DECO2) return DECO2; DECO2 = []; const near = [], Z = typeof ZPSPOTS !== 'undefined' && ZPSPOTS;   // (the street props' places first, street_props.js)
  if (Z) for (const [x, y] of [...Z.groups.flatMap((G) => G.pts), ...Z.beach, ...Z.bins, ...Z.hydrants]) near.push([x, y, 0.3]);
  const put = (k, x, y, h, o = {}) => { const r = PROP[k].r; if (o.seat == null && !d2OK(x, y, r, near, o)) return false;
    DECO2.push({ i: DECO2.length, k, x, y, h: ((h % 360) + 360) % 360, v: o.v | 0, seat: o.seat ?? -1 }); near.push([x, y, r + PROPS2.gap]); return true; };
  d2Benches(put, near); d2Houses(put, near); d2Fields(put, near); d2Yards(put, near);
  if (typeof fillBuild === 'function') fillBuild(put, near);   // Z306/Z190 (zwyp, D476): the board's own fill (fill.js), its ids after these
  if (typeof reagBuild === 'function') reagBuild(put, near);   // M5 (zreag, D602): the reacting things — trolleys, hot-dog stands (reakcja.js), ids after the fill's
  if (typeof latkaD2 === 'function') latkaD2(DECO2);   // Z368 (zedyt, D721): the editor's patch, only while one is loaded (latka_apply.js)
  D2GRID = new Map(); for (const q of DECO2) { q.c = d2Key(q.x, q.y); if (!D2GRID.has(q.c)) D2GRID.set(q.c, []); D2GRID.get(q.c).push(q.i); }
  return DECO2; }
const d2Key = (x, y) => Math.floor(x / PROPS2.cell) * 4096 + Math.floor(y / PROPS2.cell);   // a 4 b cell's key
const d2Idx = () => ({ c: {}, m: {} });   // a world's things lying out of their home cell: c — id: the cell it lies in; m — cell: [ids] (in the order they came)
function d2Lay(G, q, x, y) {   // the thing q lies at (x, y) now: into its cell's list (or out of every list — back in its home cell)
  const k = d2Key(x, y), was = G.c[q.i]; if (was === k || (was == null && k === q.c)) return;
  if (was != null) { const L = G.m[was]; L.splice(L.indexOf(q.i), 1); if (!L.length) delete G.m[was]; delete G.c[q.i]; }
  if (k !== q.c) { G.c[q.i] = k; (G.m[k] || (G.m[k] = [])).push(q.i); } }
function d2Cells(x0, y0, x1, y1, fn, G) {   // every thing whose cell meets the box — where it lies (G: the world's moved ones; a moved one not in its home cell's
  // list), in the grid's order: a cell's own things, then the ones knocked into it
  if (!D2GRID) d2Build(); const C = PROPS2.cell;
  for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(y0 / C); j <= Math.floor(y1 / C); j++) { const key = i * 4096 + j, L = D2GRID.get(key);
    if (L) for (const id of L) if (!G || G.c[id] == null) fn(DECO2[id]);
    const Mv = G && G.m[key]; if (Mv) for (const id of Mv.slice()) fn(DECO2[id]); } }
function deco2World(W) { d2Build(); W.d2 = { up: {}, at: {}, n: 0, mv: d2Idx() }; }   // world_city.js newCityWorld: all asleep at home (up: awake in W.props; at:
// lying elsewhere; mv: the cells of the ones lying out of their home cell)
const d2Pos = (W, q) => { const a = W.d2 && W.d2.at[q.i]; return a || null; };   // [x, y, h, down, ta, td] where it lies, or null — at home / awake / gone (a[6])
function d2Wake(W, q) {   // a sleeping thing into W.props, where it lies
  const S = W.d2, a = S.at[q.i]; if (S.up[q.i] || (a && a[6])) return null;
  const p = addProp(W, q.k, a ? a[0] : q.x, a ? a[1] : q.y, a ? a[2] : q.h); p.d2 = q.i; p.v = q.v; p.col = q.k === 'hbin' ? PROPS2.cols[q.v % 5] : p.col;
  p.down = a ? !!a[3] : false; p.ta = a ? a[4] : 0; p.td = a ? a[5] : 0; p.tw = 0; p.d2w = [p.x, p.y, p.h, p.down, p.ta]; S.up[q.i] = p; S.n++; return p; }   // d2w: where
// it was woken
function d2Touch(W, x, y, rr, fn) {   // the sleeping things whose circle meets a circle of radius rr round (x, y) — fn(q, x, y) decides
  d2Cells(x - rr - 0.3, y - rr - 0.3, x + rr + 0.3, y + rr + 0.3, (q) => { if (W.d2.up[q.i]) return; const a = W.d2.at[q.i]; if (a && a[6]) return;
    const px = a ? a[0] : q.x, py = a ? a[1] : q.y; if (Math.hypot(px - x, py - y) < rr + PROP[q.k].r) fn(q, px, py); }, W.d2.mv); }
function d2WakeAll(W, Y) {   // props.js stepProps, first: what a moving car's box or a player on foot touches wakes up
  if (!W.d2) return;
  for (const V of W.veh) { if (V.sinkT != null || V.air || Math.abs(V.st.v || 0) < 1e-3) continue; let o = null;
    d2Touch(W, V.st.x, V.st.y, V.t.L / 2 + 0.05, (q, px, py) => { o = o || obb(V); if (pedContact(W, V, o, { x: px, y: py, rad: PROP[q.k].r + 0.02, vx: 0, vy: 0 })) d2Wake(W, q); }); }
  for (const P of W.players) { const f = P.foot; if (!f || P.dead || f.hop) continue; d2Touch(W, f.x, f.y, 0.12, (q) => d2Wake(W, q)); }
}
function d2Blast(W, x, y, rr) { if (W.d2) d2Touch(W, x, y, rr, (q) => d2Wake(W, q)); }   // weapons.js blast: what the blast reaches, before its push
function d2Shot(W, x, y) { if (W.d2) d2Touch(W, x, y, 0, (q) => d2Wake(W, q)); }   // weapons.js stepShots: a bullet at a sleeping thing wakes it first
function d2Hit(W, p, ix, iy, u, how) {   // props.js hitProp: knocked hard (or shot, or blown) it goes over — head over heels away from the blow, spinning
  const K = PROP[p.kind]; if (!K.tip || (u <= PROPS2.fall && !how)) return; const T = PROPS2.tw; p.tw = Math.min(T[1], Math.max(T[0], u * 25)); p.td = Math.atan2(ix, iy) / D2R; p.down = true;
  p.w = ((Math.round((p.x + p.y) * 97) & 1) ? -1 : 1) * Math.min(25, u * 300);
  if (K.spill) p.trash = p.trash ?? K.spill; }   // (a bin's rubbish: hbin 3; zwyp D478: a dumpster 5)
function d2Step(W, p) {   // props.js stepProps, in its loop after the move: the tumble runs down, a round thing rolls, a bin strews its rubbish
  if (p.tw > 0) { p.ta = (p.ta || 0) + p.tw; p.tw *= PROPS2.tw[2]; if (p.tw < 0.05) { p.tw = 0; p.ta = Math.round(p.ta / (Math.PI / 2)) * (Math.PI / 2); } }
  const v = Math.hypot(p.vx, p.vy); if (PROP[p.kind].roll && v > 1e-4) { p.roll = (p.roll || 0) + v / p.r; p.rh = Math.atan2(p.vx, p.vy) / D2R; }
  if (PROP[p.kind].spill && p.trash > 0 && p.tw > 0.2 && W.cycle % 4 === 0) { p.trash--; const t = addProp(W, 'trash', p.x, p.y), a = (p.td + 120 * p.trash) * D2R;
    t.var = (p.d2 + p.trash) % 5; t.vx = p.vx * 0.5 + Math.sin(a) * 0.012; t.vy = p.vy * 0.5 + Math.cos(a) * 0.012; } }
function d2Rest(W) {   // props.js stepProps, last: a woken thing still again (or gone) leaves W.props and sleeps where it lies
  const S = W.d2; if (!S || !S.n) return;
  for (const id of Object.keys(S.up)) { const p = S.up[id];
    if (!p.gone && (p.vx !== 0 || p.vy !== 0 || Math.abs(p.w) >= PROPS2.still || p.tw > 0 || p.lifted)) continue; const w = p.d2w;
    if (p.gone || !w || p.x !== w[0] || p.y !== w[1] || p.h !== w[2] || !!p.down !== w[3] || (p.ta || 0) !== w[4]) {   // (resting where it was woken: nothing to write)
      S.at[id] = [p.x, p.y, p.h, p.down ? 1 : 0, p.ta || 0, p.td || 0, p.gone ? 1 : 0]; if (S.mv) d2Lay(S.mv, DECO2[id], p.x, p.y); }
    p.gone = true; p.d2off = true; delete S.up[id]; S.n--; }
}
function d2SeatOff(W, i) {   // deptak.js: a seat whose bench was knocked off its place (or is being) — nobody sits there; a bench a walker only
  // brushed (woken, still, at home or a hair off it) is a seat still
  if (!W.d2 || !PROPS2.on) return false; const q = d2Seats()[i]; if (q == null) return false; const b = DECO2[q], p = W.d2.up[q], a = W.d2.at[q];
  if (p) return !!p.down || p.tw > 0 || Math.hypot(p.vx, p.vy) > 1e-3 || Math.hypot(p.x - b.x, p.y - b.y) > PROPS2.seat;
  return !!a && (!!a[3] || !!a[6] || Math.hypot(a[0] - b.x, a[1] - b.y) > PROPS2.seat); }
let D2SEATS = null;
function d2Seats() { if (D2SEATS) return D2SEATS; D2SEATS = {}; for (const q of d2Build()) if (q.seat >= 0) D2SEATS[q.seat] = q.i; return D2SEATS; }
function d2Frame(W, near) {   // the network frame (multiplayer/town.mjs): the things off their place in a guest's view — [i, x, y, h, flags, ta, td]
  const S = W.d2; if (!S) return null; const out = [], r3 = (v) => Math.round(v * 1000) / 1000;
  for (const id of Object.keys(S.at)) { const a = S.at[id]; if (near(a[0], a[1])) out.push([+id, r3(a[0]), r3(a[1]), Math.round(a[2]), a[3] | (a[6] << 1), r3(a[4]), Math.round(a[5])]); }
  for (const id of Object.keys(S.up)) { const p = S.up[id]; if (near(p.x, p.y)) out.push([+id, r3(p.x), r3(p.y), Math.round(p.h), (p.down ? 1 : 0) | 4, r3(p.ta || 0), Math.round(p.td || 0)]); }
  return out.length ? out : null; }
function d2Apply(W, L) {   // multiplayer/replicate.mjs: the guest keeps what it was told (a thing out of view stays where it was last seen)
  if (!L || !W.d2) return; const N = W.d2net || (W.d2net = {}), G = W.d2ng || (W.d2ng = d2Idx());   // d2ng: the cells of the ones the host has out of theirs
  for (const [i, x, y, h, f, ta, td] of L) { N[i] = [x, y, h, f & 1, ta, td, (f >> 1) & 1, (f >> 2) & 1]; if (DECO2[i]) d2Lay(G, DECO2[i], x, y); } }
function d2Near(W, x, y, rr) {   // multiplayer/replicate.mjs: the sleeping things near the guest's car, as props for its prediction (predict.mjs propStep)
  if (!W.d2) return []; const out = [], N = W.d2net || {};
  d2Cells(x - rr, y - rr, x + rr, y + rr, (q) => { const a = N[q.i]; if (a && (a[6] || a[7])) return; const px = a ? a[0] : q.x, py = a ? a[1] : q.y;
    if (Math.hypot(px - x, py - y) < rr) out.push({ ...PROP[q.k], kind: q.k, x: px, y: py, vx: 0, vy: 0, w: 0, h: a ? a[2] : q.h }); }, W.d2ng);
  return out; }
