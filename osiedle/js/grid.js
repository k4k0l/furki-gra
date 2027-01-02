// @furki rank=70 core
// @furki export=FGRID,fixedNear,fixedChanged,fixedMoved,boxNear
// furki sandbox — MANIFEST-AI AI-F1 (OWN D71): the static grid of the fixed boxes. FIXED (buildings, walls, booths, fences, trees) went
// through whole for every person's step and every car — 897 boxes in the town, 37% of its step in pushOutFixed alone. The grid files
// each box under the 2 b cells it covers; fixedNear(x0, y0, x1, y1) gives every box that may touch that rectangle, in FIXED's own order
// and without repeats — so a scan over them meets the same boxes in the same order as a scan over all of FIXED: the step stays identical
// (the traces of the estate and the town unchanged). It is built again when FIXED changes (a broken wall, breakable.js fixedChanged).
// FGRID.check (tests only): each query also scans everything and counts a box it missed.
const FGRID = { cell: 2, v: 0, built: -1, n: -1, cells: null, nx: 0, ny: 0, x0: 0, y0: 0, seen: null, buf: null, stamp: 0, off: false, check: false, bad: 0, q: 0 };
const fixedChanged = () => { FGRID.v++; };
function fixedMoved(i, o, F) {   // Z350 (zwyp, D480): box i of FIXED moved in place from o to F (a planter a lorry shoves, donice.js) — its index out of the old
  // box's cells, into the new box's, no rebuild (1.7 ms on the bay's 3305 boxes); a stale grid is built again by the next query anyway
  const G = FGRID; if (G.built !== G.v || G.n !== FIXED.length || FIXED[i] !== F) { fixedChanged(); return; }
  let [a, b, c, d] = fixedSpan(o.x0, o.y0, o.x1, o.y1);
  for (let cy = b; cy <= d; cy++) for (let cx = a; cx <= c; cx++) { const L = G.cells[cy * G.nx + cx], k = L.indexOf(i); if (k >= 0) L.splice(k, 1); }
  [a, b, c, d] = fixedSpan(F.x0, F.y0, F.x1, F.y1);
  for (let cy = b; cy <= d; cy++) for (let cx = a; cx <= c; cx++) { const L = G.cells[cy * G.nx + cx]; if (!L.includes(i)) L.push(i); } }
function fixedBuild() {
  const G = FGRID; let x0 = 0, y0 = 0, x1 = 1, y1 = 1;
  for (const F of FIXED) { x0 = Math.min(x0, F.x0); y0 = Math.min(y0, F.y0); x1 = Math.max(x1, F.x1); y1 = Math.max(y1, F.y1); }
  G.x0 = x0; G.y0 = y0; G.nx = Math.ceil((x1 - x0) / G.cell) + 1; G.ny = Math.ceil((y1 - y0) / G.cell) + 1;
  G.cells = Array.from({ length: G.nx * G.ny }, () => []); G.seen = new Int32Array(FIXED.length); G.stamp = 0;
  FIXED.forEach((F, i) => { const [a, b, c, d] = fixedSpan(F.x0, F.y0, F.x1, F.y1); for (let cy = b; cy <= d; cy++) for (let cx = a; cx <= c; cx++) G.cells[cy * G.nx + cx].push(i); });
  G.built = G.v; G.n = FIXED.length;
}
function fixedSpan(x0, y0, x1, y1) {   // the cells a rectangle covers, clamped to the grid
  const G = FGRID, c = (v, n) => Math.min(n - 1, Math.max(0, Math.floor(v)));
  return [c((x0 - G.x0) / G.cell, G.nx), c((y0 - G.y0) / G.cell, G.ny), c((x1 - G.x0) / G.cell, G.nx), c((y1 - G.y0) / G.cell, G.ny)];
}
function fixedNear(x0, y0, x1, y1) {   // the boxes that may touch [x0, x1] × [y0, y1], in FIXED's order
  const G = FGRID; if (G.off) return FIXED; if (G.built !== G.v || G.n !== FIXED.length) fixedBuild();
  if (G.stamp > 2e9) { G.seen.fill(0); G.stamp = 0; }
  const [a, b, c, d] = fixedSpan(x0 - 1e-9, y0 - 1e-9, x1 + 1e-9, y1 + 1e-9), s = ++G.stamp;   // v276f (D2141): the ids in a reused typed buffer, sorted as numbers
  if (!G.buf || G.buf.length < FIXED.length) G.buf = new Int32Array(FIXED.length); const ids = G.buf; let n = 0;   // (the same boxes, ascending, no closure)
  const seen = G.seen, cells = G.cells, nx = G.nx;   // (v283perfC: by index, the ids of a few sorted in place — the same ascending ids)
  for (let cy = b; cy <= d; cy++) for (let cx = a; cx <= c; cx++) { const L = cells[cy * nx + cx];
    for (let k = 0; k < L.length; k++) { const i = L[k]; if (seen[i] !== s) { seen[i] = s; ids[n++] = i; } } }
  if (n > 24) ids.subarray(0, n).sort(); else for (let k = 1; k < n; k++) { const v = ids[k]; let j = k - 1; while (j >= 0 && ids[j] > v) { ids[j + 1] = ids[j]; j--; } ids[j + 1] = v; }
  const out = new Array(n); for (let k = 0; k < n; k++) out[k] = FIXED[ids[k]];   // (fixedMoved appends: a cell is not always ascending)
  if (G.check) { G.q++; for (const F of FIXED) if (F.x1 >= x0 && F.x0 <= x1 && F.y1 >= y0 && F.y0 <= y1 && !out.includes(F)) G.bad++; }
  return out;
}
// v283perfC (OWN, z231_rooms zatoka 8d — the steps % 10): the lots of a list made once (LOTS, ludzie.js ludPlaces) by 16 b cells. boxNear(L, x, y, r): the
// boxes of L that may reach within r of (x, y) on either axis — every one whose box meets the square round it (0.001 b wider), in L's order,
// no repeats: a filter over them (their own test as before) keeps what a filter over L keeps, a sum of their overlaps with the square the
// same sum. A box not finite or over 64 cells is in every answer; a point not finite, a reach not a number or a square over 64 cells: L itself
const BOXNEAR = new WeakMap();
function boxNearBuild(L) { const c = 16, m = new Map(), all = [];
  for (let i = 0; i < L.length; i++) { const l = L[i], a0 = Math.floor(l.x0 / c), a1 = Math.floor(l.x1 / c), b0 = Math.floor(l.y0 / c), b1 = Math.floor(l.y1 / c);
    if (!(a0 <= a1 && b0 <= b1 && (a1 - a0 + 1) * (b1 - b0 + 1) <= 64 && Math.abs(a0) < 30000 && Math.abs(a1) < 30000 && Math.abs(b0) < 30000 && Math.abs(b1) < 30000)) { all.push(i); continue; }
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = a * 65536 + b, e = m.get(k); if (e) e.push(i); else m.set(k, [i]); } }
  return { c, m, all, n: L.length, seen: new Int32Array(L.length), stamp: 0, buf: new Int32Array(L.length) }; }
function boxNear(L, x, y, r) {
  if (!(Number.isFinite(x) && Number.isFinite(y) && r >= 0 && r < 1e5)) return L;
  let G = BOXNEAR.get(L); if (!G || G.n !== L.length) BOXNEAR.set(L, (G = boxNearBuild(L)));
  const c = G.c, e = r + 0.001, a0 = Math.floor((x - e) / c), a1 = Math.floor((x + e) / c), b0 = Math.floor((y - e) / c), b1 = Math.floor((y + e) / c);
  if ((a1 - a0 + 1) * (b1 - b0 + 1) > 64 || Math.abs(a0) >= 30000 || Math.abs(a1) >= 30000 || Math.abs(b0) >= 30000 || Math.abs(b1) >= 30000) return L;
  if (G.stamp > 2e9) { G.seen.fill(0); G.stamp = 0; } const s = ++G.stamp, ids = G.buf; let n = 0;
  for (const i of G.all) { G.seen[i] = s; ids[n++] = i; }
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const q = G.m.get(a * 65536 + b); if (q) for (const i of q) if (G.seen[i] !== s) { G.seen[i] = s; ids[n++] = i; } }
  ids.subarray(0, n).sort(); const out = new Array(n); for (let k = 0; k < n; k++) out[k] = L[ids[k]]; return out; }
