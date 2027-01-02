// @furki rank=1000 core
// @furki export=BREAK,BREAKABLE,FENCE,fenceGrid,fencesNear,fenceWalk,FENCEFIX,HEDGE,hedgeGrid,hedgesNear,stepHedgeCars
// @furki switch=FENCEFIX url=fencefix default=on z=Z270 d=D211 v=v235 — FENCEFIX=0: the houses' fences where v234 had them (a garden's end across the side street's pavement, the farmsteads' on
// @furki switch=FENCEFIX — theirs; breakable.js FENCEFIX)
// furki sandbox — K7 (OWN), the trial first: can primitives show an intact and a broken shop window and gate, and the way through
// they open? The furniture shop (block (1,0)) is a hall right through the block: a glass shop window on the west street, a roller gate
// on the east street. A car hitting the glass at ≥ 0.08 b/c (or a bullet, a blast) smashes it — shards on the floor, a gap; the gate
// gives only to ≥ 0.18 b/c or a blast. Once both are open the hall is a short cut through the block. The roof turns see-through while
// you are inside. Each new world starts with them intact.
Object.assign(PROP, { sofa: { r: 0.22, m: 1.2, fr: 0.8, e: 0.1, col: '#8b5a3c' } });   // furniture in the hall
function placeShop(W) { resetBreakables(); W.broken = []; W.shards = []; const H = SHOP.hall; for (const [u, v] of [[0.3, 0.3], [0.45, 0.7], [0.62, 0.35], [0.8, 0.68]]) addProp(W, 'sofa', H.x0 + 0.6 + u * (H.x1 - H.x0 - 1.2), H.y0 + v * (H.y1 - H.y0)); }
const BREAK = { glassV: 0.08, gateV: 0.18, blastR: 1.4, shards: 16, slow: 0.6 };
let BREAKABLE = FIXED.filter((F) => F.brk);   // the window and the gate (world.js); a broken one is taken out of FIXED, so every wall test sees the gap
function resetBreakables() { for (const F of BREAKABLE) { F.broken = false; if (!FIXED.includes(F)) FIXED.push(F); } fixedChanged(); }   // (AI-F1: the grid again)
function breakF(W, F, how, dir) {
  const i = FIXED.indexOf(F); if (i < 0 || F.broken) return; FIXED.splice(i, 1); fixedChanged(); F.broken = true; W.broken = (W.broken || []).concat([{ F, how, c: W.cycle }]);
  const glass = F.kind === 'glass', cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, len = Math.max(F.x1 - F.x0, F.y1 - F.y0), along = F.x1 - F.x0 > F.y1 - F.y0;
  W.shards = W.shards || []; const R = W.brkR || (W.brkR = rng(707)), n = glass ? BREAK.shards : 6, dx = dir ? dir[0] : 0, dy = dir ? dir[1] : 0;
  for (let k = 0; k < n; k++) { const u = (R() - 0.5) * len, s = 0.2 + R() * 0.9; W.shards.push({ x: along ? cx + u : cx + dx * s + (R() - 0.5) * 0.2, y: along ? cy + dy * s + (R() - 0.5) * 0.2 : cy + u, a: R() * 6.28, r: glass ? 0.03 + R() * 0.05 : 0.08 + R() * 0.08, glass }); }
  W.sfx.push({ type: glass ? 'glass' : 'wall', u: glass ? 0.2 : 0.4 }); W.shake = Math.max(W.shake || 0, glass ? 3 : 7); wstrzas(W, glass ? 3 : 7, { x: cx, y: cy });
  event(W, 'hit', glass ? `witryna sklepu meblowego rozbita (${how})` : `brama sklepu meblowego wyważona (${how})`);
}
function breakNear(W, x, y, r) { for (const F of BREAKABLE) if (!F.broken && Math.hypot(clamp(x, F.x0, F.x1) - x, clamp(y, F.y0, F.y1) - y) < r) breakF(W, F, 'wybuch'); }
function shotBreak(W, F, w) { if (!F.brk) return false; if (F.kind === 'glass' && w.kind === 'bullet') { breakF(W, F, 'strzał'); return true; } return false; }
function stepBreak(W) {   // before the cars move: a car about to hit the glass or the gate fast enough goes through it
  if (FENCE.on) stepFenceCars(W);   // Z191: the gardens' fences (below)
  stepHedgeCars(W);   // Z227: the gardens' hedges (below)
  for (const F of BREAKABLE) { if (F.broken) continue; const need = F.kind === 'glass' ? BREAK.glassV : BREAK.gateV;
    for (const V of W.veh) { if (V.sinkT != null || V.air) continue; const [vx, vy] = velOf(V.st), sp = Math.hypot(vx, vy); if (sp < 0.02) continue;
      const a = V.st.heading * D2R, s = Math.sign(signedV(V.st)) || 1, bx = V.st.x + Math.sin(a) * s * V.t.L / 2, by = V.st.y + Math.cos(a) * s * V.t.L / 2;   // the leading bumper, swept over the next two cycles
      let hit = false; for (let k = 0; k <= 6 && !hit; k++) { const nx = bx + vx * 2 * k / 6, ny = by + vy * 2 * k / 6; hit = nx > F.x0 - 0.05 && nx < F.x1 + 0.05 && ny > F.y0 - 0.05 && ny < F.y1 + 0.05; }   /* fast, it would jump the thin pane */
      if (!hit) continue;
      const vn = F.x1 - F.x0 < F.y1 - F.y0 ? Math.abs(vx) : Math.abs(vy);   // the speed across the pane
      if (vn >= need) { breakF(W, F, carOf(W, V, true) ? 'twoje auto' : V.t.name.split(' ')[0], [Math.sign(vx), Math.sign(vy)]); V.st.v *= BREAK.slow; } } }
}
// Z191 (Michał 5.12: „Ogrodzenia domków teraz są przezroczyste i bezkolizyjne — powinno się je samochodem przewracać”, OWN): the picket
// fences of Ogrody's gardens (world_city.js CITYDECOR 'fence', a run along the street) stand. A walker is held on his side of a standing
// section (a hop clears it); a car knocks a section flat — at ≥ 0.06 b a step across it at once (it keeps 85% of its speed); slower, the fence
// holds it back (× 0.6 a step) while it leans, and gives after 0.2 b of push. A fallen section stays down (drawn flat on the side it fell
// to, view_city.js) and is driven and walked over. FENCE.on = false: the fences are drawn only and stop nobody, as before (byte for byte).
const FENCE = { on: true, v: 0.06, slow: 0.85, hold: 0.6, give: 0.2, r: 0.1, cell: 4, jump: 0.6, say: 70 };
// Z270 (Michał 18.12: „płotki przy domkach wychodzą na krawężnik i blokują drogę”, D211, OWN): a house's fence stands on its lot line,
// behind the pavement — never on the pavement, its kerb nor the carriageway. Once the map is built (world.js; before the fences' grid and the
// first frame), every fence of the gardens (world_city.js gardenPlot) and the village's farmsteads (wies.js wiesZagrody) is measured against
// its lot's edges with a pavement (by a street, the water or the world's edge — not by another lot): a run along one closer than
// FENCEFIX.back is moved back to it (the farmsteads' 0.45 b stood on the 0.6 b pavement), a run's end closer than that to a side street is
// cut back there (a garden's end ran 0.08 b off the side street's kerb, across its pavement: walkers held on it, the pavement net's way
// through it); in a curve's square (curves.js) only what lies within its inner kerb's radius less FENCEFIX.back stays (bendClear's test of a
// box never caught a fence — it has no thickness — so fences stood on curves' asphalt). ?fencefix=0 (build_core FENCEFIX=0): as v234.
const FENCEFIX = { on: CITYSW('fencefix', typeof FURKI_FENCEFIX !== 'undefined' ? FURKI_FENCEFIX : true), back: 0.85, out: 0.05, min: 0.05, e: 1e-6 };
function fenceFix() {   // → the number of sections moved or cut (CITYDECOR in place; a section cut to nothing goes, one cut in two adds one)
  const D = typeof CITYDECOR !== 'undefined' ? CITYDECOR : [], V = FENCEFIX.back, B = V - FENCEFIX.e, o = FENCEFIX.out; let k = 0;
  const bends = typeof CITYNET !== 'undefined' && CITYNET ? CITYNET.bends : [];   // (the curves on the town's net, as the walkers' and the page's)
  const lotOf = (x, y) => LOTS.find((l) => x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1), open = (x, y) => !lotOf(x, y);   // (open: a pavement's far side)
  for (let i = D.length - 1; i >= 0; i--) { const q = D[i]; if (q.k !== 'fence') continue; const hz = q.y1 - q.y0 < q.x1 - q.x0, mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2;
    const l = lotOf(mx, my) || lotOf(hz ? mx : mx + 0.01, hz ? my + 0.01 : my); if (!l) continue;
    const c0 = hz ? l.y0 : l.x0, c1 = hz ? l.y1 : l.x1, u0 = hz ? l.x0 : l.y0, u1 = hz ? l.x1 : l.y1, at = (u, c) => (hz ? open(u, c) : open(c, u));
    let c = hz ? q.y0 : q.x0, a = hz ? q.x0 : q.y0, b = hz ? q.x1 : q.y1; const was = [c, a, b], um = (a + b) / 2;
    if (c - c0 < B && at(um, c0 - o) && c1 - c0 > 2 * V) c = c0 + V; else if (c1 - c < B && at(um, c1 + o) && c1 - c0 > 2 * V) c = c1 - V;   // (along a street)
    if (a - u0 < B && at(u0 - o, c)) a = u0 + V; if (u1 - b < B && at(u1 + o, c)) b = u1 - V;   // (its ends by a side street)
    let parts = b - a >= FENCEFIX.min ? [[a, b]] : [];
    for (const C of bends) { const S = bendBox(C), s0 = hz ? S.x0 : S.y0, s1 = hz ? S.x1 : S.y1, p0 = hz ? S.y0 : S.x0, p1 = hz ? S.y1 : S.x1;
      if (c <= p0 || c >= p1) continue; const dc = c - (hz ? C.cy : C.cx), R = C.ri - V, h = Math.abs(dc) < R ? Math.sqrt(R * R - dc * dc) : -1, cu = hz ? C.cx : C.cy;
      const gone = h < 0 ? [[s0, s1]] : [[s0, Math.max(s0, cu - h)], [Math.min(s1, cu + h), s1]];   // (the square less the disc: up to two stretches)
      for (const [g0, g1] of gone) if (g1 > g0) parts = parts.flatMap(([p, r]) => [[p, Math.min(r, g0)], [Math.max(p, g1), r]].filter(([x, y]) => y - x >= FENCEFIX.min)); }
    if (parts.length === 1 && was[0] === c && parts[0][0] === was[1] && parts[0][1] === was[2]) continue; k++;
    const put = ([p, r]) => (hz ? { ...q, y0: c, y1: c, x0: p, x1: r } : { ...q, x0: c, x1: c, y0: p, y1: r });
    D.splice(i, 1, ...parts.map(put)); }
  return k; }
FENCEFIX.moved = FENCEFIX.on ? fenceFix() : 0;   // (a board with no houses' fences: none to measure)
let FENCES = null;   // the sections, numbered (q.fid), in a grid of 4 b cells (CITYDECOR is fixed once the map is built)
function fenceGrid() {
  if (FENCES) return FENCES; const list = (typeof CITYDECOR !== 'undefined' ? CITYDECOR : []).filter((q) => q.k === 'fence'), cells = new Map(), C = FENCE.cell;
  list.forEach((q, i) => { q.fid = i; for (let a = Math.floor(q.x0 / C); a <= Math.floor(q.x1 / C); a++) for (let b = Math.floor(q.y0 / C); b <= Math.floor(q.y1 / C); b++) {
    const k = a * 4096 + b; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); } });
  return (FENCES = { list, cells });
}
function fencesNear(x0, y0, x1, y1) {   // the sections whose line meets this box, each once
  const G = fenceGrid(), C = FENCE.cell, out = []; if (!G.list.length) return out;
  for (let a = Math.floor(x0 / C); a <= Math.floor(x1 / C); a++) for (let b = Math.floor(y0 / C); b <= Math.floor(y1 / C); b++)
    for (const q of G.cells.get(a * 4096 + b) || []) if (!out.includes(q) && q.x0 <= x1 && q.x1 >= x0 && q.y0 <= y1 && q.y1 >= y0) out.push(q);
  return out;
}
const fenceHz = (q) => q.y1 - q.y0 < q.x1 - q.x0;   // a run along x (its y fixed) or along y
function obbMeets(o, R) {   // a car's box against a thin box along the world's axes (separating axes: the world's two, the car's two)
  for (const [ax, ay] of [[1, 0], [0, 1], o.f, o.r]) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const [x, y] of o.poly) { const s = x * ax + y * ay; a0 = Math.min(a0, s); a1 = Math.max(a1, s); }
    for (const [x, y] of [[R.x0, R.y0], [R.x1, R.y0], [R.x1, R.y1], [R.x0, R.y1]]) { const s = x * ax + y * ay; b0 = Math.min(b0, s); b1 = Math.max(b1, s); }
    if (a1 < b0 || b1 < a0) return false; }
  return true; }
function stepFenceCars(W) {   // before the cars move: a car whose box meets a standing section on this step knocks it over or is held by it
  if (!fenceGrid().list.length) return; const down = W.fenceDown || (W.fenceDown = {}), lean = W.fenceLean || (W.fenceLean = {});
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.sinkT != null || V.air || V.t.boat || V.lay === -1) continue; const [vx, vy] = velOf(V.st); if (Math.hypot(vx, vy) < 0.005) continue;   // (Z478: in a rail tunnel)
    const ox = V.st.x + vx, oy = V.st.y + vy, m = Math.max(V.t.L, V.t.W) / 2 + 0.1; let o = null;   // (zwyd: its box at the first standing section near)
    for (let j$1 = 0, A$1 = fencesNear(ox - m, oy - m, ox + m, oy + m); j$1 < A$1.length; j$1++) { const q = A$1[j$1];
      if (down[q.fid] != null) continue; const hz = fenceHz(q), t = 0.03; if (!o) o = obb(V, ox, oy);
      if (!obbMeets(o, { x0: q.x0 - (hz ? 0 : t), x1: q.x1 + (hz ? 0 : t), y0: q.y0 - (hz ? t : 0), y1: q.y1 + (hz ? t : 0) })) continue;
      const vn = hz ? vy : vx, side = Math.sign(vn) || Math.sign(hz ? q.y0 - V.st.y : q.x0 - V.st.x) || 1;
      const l = Math.abs(lean[q.fid] || 0) + Math.max(Math.abs(vn), 0.01); lean[q.fid] = l * side;   // (signed: the way it leans, view_city.js)
      if (Math.abs(vn) >= FENCE.v || l >= FENCE.give) { fenceFall(W, q, side, V); V.st.v *= FENCE.slow; } else V.st.v *= FENCE.hold; } }
}
function fenceFall(W, q, side, V) {   // a section goes down for good (this world); your own car: a word in the log, once in 3 s
  W.fenceDown[q.fid] = side; delete W.fenceLean[q.fid]; W.sfx.push({ type: 'wall', u: 0.1, x: (q.x0 + q.x1) / 2, y: (q.y0 + q.y1) / 2 });
  const P = W.players.find((Q) => !Q.foot && Q.car === V); if (!P || W.cycle - (P.fenceSaid ?? -1e9) < FENCE.say) return;
  P.fenceSaid = W.cycle; event(W, 'hit', 'płot leży — sąsiad ma temat na cały tydzień', P.id); }
function fenceWalk(W) {   // after the people walk (sim.js tick): nobody through a standing section — held 0.1 b off it on the side he came from
  const F = FENCE.on && fenceGrid().list.length, H = hedgeGrid().list.length; if (!F && !H) return;   // (Z227: a standing hedge too)
  const down = W.fenceDown || {}, hd = W.hedgeDown || {}, hold = (o, px, py) => { if (F) fenceHold(o, px, py, down); if (H) hedgeHold(o, px, py, hd); };
  for (const p of W.peds) if (p.vx != null && p.mode !== 'dead' && p.mode !== 'carried' && p.mode !== 'gone') hold(p, p.x - p.vx, p.y - p.vy);
  for (const P of W.players) { const f = P.foot; if (!f || f.roof || f.ride || f.swim || f.stair || f.climb || f.hop || P.dead) { P.fenceAt = null; continue; }
    if (P.fenceAt) hold(f, P.fenceAt[0], P.fenceAt[1]); P.fenceAt = [f.x, f.y]; }
}
function fenceHold(o, px, py, down) {   // o moved from (px, py) to (o.x, o.y): back to his own side of any standing section in the way
  if (o.lay === -1 || Math.hypot(o.x - px, o.y - py) > FENCE.jump) return; const r = FENCE.r;   // (farther: put there, not walked — a respawn, out of a car;
  // Z478: in a rail tunnel, under the fences of the yards)
  for (const q of fencesNear(Math.min(o.x, px) - r, Math.min(o.y, py) - r, Math.max(o.x, px) + r, Math.max(o.y, py) + r)) { if (down[q.fid] != null) continue;
    const hz = fenceHz(q), c = hz ? q.y0 : q.x0, u = hz ? o.x : o.y, s = Math.sign((hz ? py : px) - c);
    if (!s || u < (hz ? q.x0 : q.y0) - r / 2 || u > (hz ? q.x1 : q.y1) + r / 2 || ((hz ? o.y : o.x) - c) * s >= r) continue;
    if (hz) o.y = c + s * r; else o.x = c + s * r; }
}
// Z227 (Michał 6.12: „Żywopłoty powinny również być przewracalne jak płotki — auto przebija się przez krzaki”, OWN): the hedges between
// Ogrody's plots (world_city.js CITYDECOR 'hedge', 0.26 b thick) are cut into pieces of about 0.5 b (q.hid). A car whose box meets a standing
// piece at ≥ 0.07 b a step tears through it — the pieces under it go (a gap, drivable and walkable) and it keeps 70% of its speed (a fence: 85%);
// slower, the hedge holds it back (× 0.5 a step) and gives after 0.3 b of push. A walker is held 0.1 b off a standing piece. The leaves and
// twigs flying and the broken branches in the gap are the page's (view_city.js), drawn from W.hedgeDown — so the network guest sees them too.
const HEDGE = { v: 0.07, slow: 0.7, hold: 0.5, give: 0.3, r: 0.1, piece: 0.5, say: 70 };
let HEDGES = null;   // the pieces, numbered (hid), in a grid of FENCE.cell cells (CITYDECOR is fixed once the map is built)
function hedgeGrid() {
  if (HEDGES) return HEDGES; const list = [], cells = new Map(), C = FENCE.cell;
  for (const q of (typeof CITYDECOR !== 'undefined' ? CITYDECOR : []).filter((o) => o.k === 'hedge')) { const hz = fenceHz(q), a0 = hz ? q.x0 : q.y0, a1 = hz ? q.x1 : q.y1;
    const n = Math.max(1, Math.round((a1 - a0) / HEDGE.piece)); q.hids = [];
    for (let i = 0; i < n; i++) { const u0 = a0 + (a1 - a0) * i / n, u1 = a0 + (a1 - a0) * (i + 1) / n, h = hz ? { x0: u0, x1: u1, y0: q.y0, y1: q.y1 } : { x0: q.x0, x1: q.x1, y0: u0, y1: u1 };
      h.hid = list.length; h.of = q; q.hids.push(h.hid); list.push(h); } }
  for (const q of list) for (let a = Math.floor(q.x0 / C); a <= Math.floor(q.x1 / C); a++) for (let b = Math.floor(q.y0 / C); b <= Math.floor(q.y1 / C); b++) {
    const k = a * 4096 + b; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  return (HEDGES = { list, cells });
}
function hedgesNear(x0, y0, x1, y1) {   // the pieces whose box meets this box, each once
  const G = hedgeGrid(), C = FENCE.cell, out = []; if (!G.list.length) return out;
  for (let a = Math.floor(x0 / C); a <= Math.floor(x1 / C); a++) for (let b = Math.floor(y0 / C); b <= Math.floor(y1 / C); b++)
    for (const q of G.cells.get(a * 4096 + b) || []) if (!out.includes(q) && q.x0 <= x1 && q.x1 >= x0 && q.y0 <= y1 && q.y1 >= y0) out.push(q);
  return out;
}
function stepHedgeCars(W) {   // before the cars move: a car whose box meets standing pieces on this step tears through them or is held by them
  if (!hedgeGrid().list.length) return; const down = W.hedgeDown || (W.hedgeDown = {}), push = W.hedgePush || (W.hedgePush = {});
  for (let j$0 = 0, A$0 = W.veh; j$0 < A$0.length; j$0++) { const V = A$0[j$0];
    if (V.sinkT != null || V.air || V.t.boat || V.lay === -1) continue; const [vx, vy] = velOf(V.st), sp = Math.hypot(vx, vy); if (sp < 0.005) continue;   // (Z478)
    const ox = V.st.x + vx, oy = V.st.y + vy, m = Math.max(V.t.L, V.t.W) / 2 + 0.1; let cut = 0, held = 0, o = null;   // (zwyd: its box at the first piece near)
    for (let j$1 = 0, A$1 = hedgesNear(ox - m, oy - m, ox + m, oy + m); j$1 < A$1.length; j$1++) { const q = A$1[j$1];
      if (down[q.hid] != null || !obbMeets(o || (o = obb(V, ox, oy)), q)) continue; const hz = fenceHz(q), vn = hz ? vy : vx;
      const side = Math.sign(vn) || Math.sign(hz ? (q.y0 + q.y1) / 2 - V.st.y : (q.x0 + q.x1) / 2 - V.st.x) || 1, l = (push[q.hid] || 0) + Math.max(sp, 0.01);
      if (sp >= HEDGE.v || l >= HEDGE.give) { down[q.hid] = side; delete push[q.hid]; cut++; hedgeTorn(W, q, V); } else { push[q.hid] = l; held++; } }
    if (cut) V.st.v *= HEDGE.slow; else if (held) V.st.v *= HEDGE.hold; }
}
function hedgeTorn(W, q, V) {   // a piece torn out for good (this world); your own car: a word in the log, once in 3 s
  W.sfx.push({ type: 'wall', u: 0.06, x: (q.x0 + q.x1) / 2, y: (q.y0 + q.y1) / 2 });
  const P = W.players.find((Q) => !Q.foot && Q.car === V); if (!P || W.cycle - (P.hedgeSaid ?? -1e9) < HEDGE.say) return;
  P.hedgeSaid = W.cycle; event(W, 'hit', 'prosto przez żywopłot — liście aż na ulicy', P.id); }
function hedgeHold(o, px, py, down) {   // o moved from (px, py) to (o.x, o.y): out of any standing piece he walked into, back the way he came
  if (o.lay === -1 || Math.hypot(o.x - px, o.y - py) > FENCE.jump) return; const r = HEDGE.r;   // (Z478: in a rail tunnel)
  for (const q of hedgesNear(Math.min(o.x, px) - r, Math.min(o.y, py) - r, Math.max(o.x, px) + r, Math.max(o.y, py) + r)) { if (down[q.hid] != null) continue;
    const hz = fenceHz(q), a0 = (hz ? q.x0 : q.y0) - r / 2, a1 = (hz ? q.x1 : q.y1) + r / 2, n0 = (hz ? q.y0 : q.x0) - r, n1 = (hz ? q.y1 : q.x1) + r;
    const u = hz ? o.x : o.y, w = hz ? o.y : o.x, pu = hz ? px : py, pw = hz ? py : px; if (u <= a0 || u >= a1 || w <= n0 || w >= n1) continue;
    if (pu <= a0 || pu >= a1) { const v = pu <= a0 ? a0 : a1; if (hz) o.x = v; else o.y = v; continue; }   // (came at its end: back along it)
    const v = pw < (n0 + n1) / 2 ? n0 : n1; if (hz) o.y = v; else o.x = v; }
}
