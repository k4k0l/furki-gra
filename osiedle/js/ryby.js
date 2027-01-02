// @furki rank=924 core
// @furki export=RYBY,rybyCells,rybyEv,rybyAt,rybyCzlonki,rybyForce
// @furki switch=RYBY url=ryby default=on z=Z504 d=D2535,D2536 v=v281 — RYBY=0: nothing swims under the surface (the water as v280)
// furki — Z504 (Michał 31.12 01:49–02:11: „Niech woda też żyje — pod wodą powinny czasem przepływać ławice ryb lub delfiny, trochę jak te gęsi.”;
// v281g, D2535–D2536, OWN). Now and then a shoal of fish or a pod of dolphins swims under the surface of a board's water (its data `zycieWody`:
// map_zatoka_l.js — the schedule's cell; dolphins only in the sea's shape, fish in every water, the fish ponds too). The schedule is a pure
// function of the seed and the clock (no state, nothing sent, the same for every player and the network guest): the water is cut into cells
// of `cell` b; each window of RYBY.win steps a cell has a passage with chance RYBY.p — its start in the window's first half, its way a straight
// line through the cell (RYBY.len b) on one of four headings that stays in water off the banks all along (none fits: no passage). Seen from
// one spot that is one every few minutes (rare, as he asked: „czasem”); a scene forces one at once (rybyForce). „Jak te gęsi” (D2536): the
// fish swim as the geese walk after the ice-cream van's tune — in a wedge behind their leader, each on the one before's way, rippling; the
// dolphins in a loose pod, each breaking the surface in its turn; near your boat at speed the pod comes alongside and rides your bow wave a
// while (the view's: view_ryby.js — the core holds no follower). Only drawing reads it: no trace changes. Draws: h32 (RYBY.seed) only.
const RYBY = { on: !!MAPCAP.zycieWody && CITYSW('ryby', typeof FURKI_RYBY !== 'undefined' ? FURKI_RYBY : true), win: 1200, p: 0.16, dl: 0.4,
  len: [24, 38], vF: 0.055, vD: 0.1, clrF: 1.0, clrD: 2.4, nF: [10, 18], nD: [3, 5], seed: 0x5eab, force: [], memo: new Map(), gap: 0.28, wide: 0.2 };
let RYBYCELLS = null;
const rybyWet = (x, y, r) => inWater(x, y) && x > 0.5 && y > 0.5 && x < WW - 0.5 && y < WH - 0.5
  && [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, -r * 0.7]].every(([a, b]) => inWater(x + a, y + b));
const rybySea = (x, y) => (MAPCAP.waterShapes && MAPCAP.sea ? !!(wpShape(x, y) || {}).sea : false);   // (the sea's shape: water_poly.js)
function rybyCells() {   // once: the cells whose middle is water off the banks — { i, j, x, y, sea }
  if (RYBYCELLS) return RYBYCELLS; RYBYCELLS = []; if (!RYBY.on) return RYBYCELLS; const S = CITY.zycieWody.cell;
  for (let i = 0; i * S < WW; i++) for (let j = 0; j * S < WH; j++) { const x = (i + 0.5) * S, y = (j + 0.5) * S;
    if (rybyWet(x, y, RYBY.clrF)) RYBYCELLS.push({ i, j, x, y, sea: CITY.zycieWody.delfiny === 'sea' && rybySea(x, y) }); }
  return RYBYCELLS; }
function rybyEv(seed, C, k) {   // cell C's passage in window k, or null: { id, kind, x0, y0, ux, uy, len, v, c0, T, n, s }
  const key = `${seed}|${C.i}|${C.j}|${k}`; if (RYBY.memo.has(key)) return RYBY.memo.get(key); if (RYBY.memo.size > 4000) RYBY.memo.clear();
  const u = (q) => u01(h32(RYBY.seed, seed | 0, C.i, C.j, k, q)); let ev = null;
  if (u(0) < RYBY.p) { const dol = C.sea && u(1) < RYBY.dl, len = RYBY.len[0] + u(2) * (RYBY.len[1] - RYBY.len[0]), clr = dol ? RYBY.clrD : RYBY.clrF, S = CITY.zycieWody.cell;
    const cx = C.x + (u(3) - 0.5) * S * 0.4, cy = C.y + (u(4) - 0.5) * S * 0.4, a0 = u(5) * 360;
    for (let t = 0; t < 4 && !ev; t++) { const a = (a0 + t * 45) * D2R, ux = Math.sin(a), uy = Math.cos(a), x0 = cx - ux * len / 2, y0 = cy - uy * len / 2; let ok = true;
      for (let q = 0; q <= 8 && ok; q++) ok = rybyWet(x0 + ux * len * q / 8, y0 + uy * len * q / 8, clr);
      if (ok) { const v = dol ? RYBY.vD : RYBY.vF, nn = dol ? RYBY.nD : RYBY.nF;
        ev = { id: key, kind: dol ? 'delfiny' : 'ryby', x0, y0, ux, uy, len, v, c0: k * RYBY.win + Math.floor(u(6) * RYBY.win / 2), T: Math.round(len / v),
          n: nn[0] + Math.floor(u(7) * (nn[1] - nn[0] + 1)), s: h32(RYBY.seed, C.i, C.j, k) }; } } }
  RYBY.memo.set(key, ev); return ev; }
function rybyAt(seed, c, x0, y0, x1, y1) {   // the passages under way at step c whose way comes into the box (forced ones first)
  if (!RYBY.on) return []; const out = RYBY.force.filter((e) => c >= e.c0 && c < e.c0 + e.T), m = RYBY.len[1] / 2 + 2, S = CITY.zycieWody.cell, k = Math.floor(c / RYBY.win);
  for (const C of rybyCells()) { if (C.x < x0 - m - S || C.x > x1 + m + S || C.y < y0 - m - S || C.y > y1 + m + S) continue;
    for (const kk of [k - 1, k]) { const e = kk >= 0 && rybyEv(seed, C, kk); if (e && c >= e.c0 && c < e.c0 + e.T) out.push(e); } }
  return out; }
function rybyCzlonki(e, c, ax, ay, ah) {   // its members at step c: [{ x, y, h, z (dolphins: above the surface 0–1), a (fade 0–1) }]; ax, ay, ah — another
  // leader (the view's bow ride), else the way's own
  const t = c - e.c0, s = e.v * t, lead = ax != null ? [ax, ay] : [e.x0 + e.ux * s, e.y0 + e.uy * s], hd = ah != null ? ah * D2R : Math.atan2(e.ux, e.uy);
  const f = [Math.sin(hd), Math.cos(hd)], r = [f[1], -f[0]], fade = Math.min(1, t / 40, (e.T - t) / 40), out = [];
  for (let j = 0; j < e.n; j++) { const q = u01(h32(e.s, j));
    let back, lat; if (e.kind === 'ryby') { const row = Math.ceil(j / 2), side = j % 2 ? 1 : -1; back = row * RYBY.gap; lat = side * row * RYBY.wide; }   // a wedge, as the geese
    else { const D = [[0, 0], [-0.7, 0.6], [-0.7, -0.6], [-1.4, 0.2], [-1.3, -0.9]][j % 5]; back = -D[0]; lat = D[1]; }
    lat += Math.sin(c * (e.kind === 'ryby' ? 0.16 : 0.05) + j * 1.7) * (e.kind === 'ryby' ? 0.07 : 0.15) + (q - 0.5) * 0.08;
    const x = lead[0] - f[0] * back + r[0] * lat, y = lead[1] - f[1] * back + r[1] * lat, wig = Math.sin(c * 0.3 + j) * (e.kind === 'ryby' ? 18 : 4);
    const ph = (t + Math.floor(j * 90 / e.n) + Math.floor(q * 8)) % 90, z = e.kind === 'delfiny' && ph < 18 ? Math.sin(Math.PI * ph / 18) : 0;
    out.push({ x, y, h: hd / D2R + wig, z, a: Math.max(0, fade) }); }
  return out; }
function rybyForce(kind, x, y, h, c0) {   // a scene's passage at once: through (x, y) heading h (deg), starting at step c0
  const a = h * D2R, len = RYBY.len[1], ux = Math.sin(a), uy = Math.cos(a), v = kind === 'delfiny' ? RYBY.vD : RYBY.vF;
  const e = { id: `force${RYBY.force.length}`, kind, x0: x - ux * len * 0.15, y0: y - uy * len * 0.15, ux, uy, len, v, c0, T: Math.round(len / v), n: kind === 'delfiny' ? 5 : 16, s: 77 + RYBY.force.length };
  RYBY.force.push(e); return e; }
