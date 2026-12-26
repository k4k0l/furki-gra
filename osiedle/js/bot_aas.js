// @furki rank=1320 core
// @furki export=BOTAAS,botAasPath,botLanePen,botLaneSee,botBandAt
// furki bots — MANIFEST-AI AI-B3 (§5.4; D100, OWN): furki-AAS, the walk — A* on the map's 0.5 b walk grid with its levels (the rules of
// bot_nav.js: ramps, the deck, the railings, no corner cut, out of a building's margin only along a clear line), the cost in steps: a cell
// straight 0.5 b / 0.063 (the walk), a diagonal √2 of it; a carriageway cell costs more by what the bot saw on that street — the cars it saw
// moving there (its own eyes, the Percept's cars; halved every 300 steps), 8 steps a cell for each, at most 4 (Q3's "avoid" areas: across a
// busy street the short way, never along it; a quiet street rather than a busy one). The drivers' graph (bot_drive.js) and the courier's (courier.js) stay as they were: one walk
// graph for the bots, not yet one for everyone (honest scope: no doors, ferry or swim legs in it). The brain's side: no world.
const BOTAAS = { pen: 8, max: 4, half: 300, every: 10, moving: 0.02, gate: 30 };
let AAS_G = null, AAS_S = null, AAS_C = null, AAS_P = null, AAS_HK = null, AAS_HF = null, aasStamp = 0;   // the search's scratch (never state)
let AAS_BV = null, AAS_BH = null, AAS_BK = null;   // the map's street cells as numbers (scratch, rebuilt for a new map)
let AAS_PM = null, AAS_PD = null, AAS_PK = null, AAS_PT = null;   // the passages by cell: [x0, y0, x1, y1] one way each (scratch)
function botPortalsAt(M) { if (AAS_PK !== M.key) { AAS_PM = new Map(); AAS_PD = [];   // known from every cell along it and the 8 round its start (a walker in the
  for (const p of M.portals || []) for (const d of [[p[0], p[1], p[2], p[3]], [p[2], p[3], p[0], p[1]]]) { const id = AAS_PD.push(d) - 1, cs = new Set();   // bollards' row)
    const [i, j] = botCell(M, d[0], d[1]); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) cs.add((j + b) * M.nx + i + a);
    const n = Math.ceil(Math.hypot(d[2] - d[0], d[3] - d[1]) / 0.25); for (let k = 1; k < n; k++) { const [a, b] = botCell(M, d[0] + (d[2] - d[0]) * k / n, d[1] + (d[3] - d[1]) * k / n);
      cs.add(b * M.nx + a); }
    for (const c of cs) { const L = AAS_PM.get(c); if (L) L.push(id); else AAS_PM.set(c, [id]); } }
  AAS_PK = M.key; } return AAS_PM; }
const botOnSeg = (d, x, y) => { const dx = d[2] - d[0], dy = d[3] - d[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - d[0]) * dx + (y - d[1]) * dy) / l2));
  return [d[0] + dx * t, d[1] + dy * t]; };   // the nearest point of a passage's line
function botBands(M) { if (AAS_BK !== M.key) { const n = M.bv.length; AAS_BV = new Uint16Array(n); AAS_BH = new Uint16Array(n);
  for (let k = 0; k < n; k++) { AAS_BV[k] = M.bv.charCodeAt(k); AAS_BH[k] = M.bh.charCodeAt(k); } AAS_BK = M.key; } return [AAS_BV, AAS_BH]; }
const botBandAt = (M, x, y) => { const [i, j] = botCell(M, x, y); if (i < 0 || j < 0 || i >= M.nx || j >= M.ny) return [0, 0]; const [V, H] = botBands(M), k = j * M.nx + i;
  return [V[k], H[k]]; };
function botLaneSee(P, S) {   // the moving cars it sees now, by their street (every 10 steps): what makes a street busy to it
  if ((P.c + S.id) % BOTAAS.every) return; const L = S.lanes || (S.lanes = {}), seen = {};
  for (const q of P.cars) { if (q.v < BOTAAS.moving || q.wreck || q.boat) continue; for (const b of botBandAt(P.map, q.x, q.y)) if (b) seen[b] = (seen[b] || 0) + 1; }
  for (const b of Object.keys(seen)) { const o = L[b], w = o ? o[0] * 0.5 ** ((P.c - o[1]) / BOTAAS.half) : 0; L[b] = [Math.min(BOTAAS.max, Math.max(w, seen[b])), P.c]; } }
function botLanePen(P, S) {   // → the extra cost of a cell index (null when it saw no traffic): its streets' weights now
  const L = S.lanes; if (!L) return null; const w = {}; let any = false;
  for (const b of Object.keys(L)) { const v = L[b][0] * 0.5 ** ((P.c - L[b][1]) / BOTAAS.half); if (v > 0.05) { w[b] = v * BOTAAS.pen; any = true; } }
  if (!any) return null; const [V, H] = botBands(P.map); return (k) => (V[k] ? w[V[k]] || 0 : 0) + (H[k] ? w[H[k]] || 0 : 0); }
function botAasPath(M, sx, sy, sL, gx, gy, gL, wet, bad, pen) {   // waypoints [x, y, level] towards (gx, gy), as botPath, by cost: [] when there is no way
  const whole = M.nx * M.ny <= BOTNAV.whole, W2 = BOTNAV.win, [si, sj] = botCell(M, sx, sy), [gi, gj] = botCell(M, gx, gy);
  const n = whole ? Math.max(M.nx, M.ny) : 2 * W2 + 1, i0 = whole ? 0 : si - W2, j0 = whole ? 0 : sj - W2, size = n * n, step = M.cell / M.rules.walk;
  if (!AAS_S || AAS_S.length < 2 * size) { AAS_G = new Float64Array(2 * size); AAS_S = new Int32Array(2 * size); AAS_C = new Int32Array(2 * size); AAS_P = new Int32Array(2 * size);
    AAS_PT = new Int32Array(2 * size);
    AAS_HK = new Int32Array(16 * size); AAS_HF = new Float64Array(16 * size); aasStamp = 0; }
  aasStamp = (aasStamp + 1) | 0; if (aasStamp === 0) { AAS_S.fill(0); AAS_C.fill(0); aasStamp = 1; } const st = aasStamp;
  const cs0 = botCode(M, si, sj), L0 = cs0 === 51 ? 1 : botSq(cs0) ? sL : 0, gc = botCode(M, gi, gj), gspan = gc === 51 || botSq(gc);
  const G = botBytes(M), nx = M.nx, ny = M.ny, code = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? 49 : G[j * nx + i]);
  const hOf = (i, j) => { const a = Math.abs(i - gi), b = Math.abs(j - gj); return (Math.max(a, b) + 0.41421356 * Math.min(a, b)) * step; };
  let hn = 0; const push = (k, f) => { let c = hn++; while (c > 0) { const p = (c - 1) >> 1; if (AAS_HF[p] <= f) break; AAS_HF[c] = AAS_HF[p]; AAS_HK[c] = AAS_HK[p]; c = p; }
    AAS_HF[c] = f; AAS_HK[c] = k; };
  const pop = () => { const top = AAS_HK[0], lk = AAS_HK[--hn], lf = AAS_HF[hn]; let c = 0;
    for (;;) { let m = 2 * c + 1; if (m >= hn) break; if (m + 1 < hn && AAS_HF[m + 1] < AAS_HF[m]) m++; if (AAS_HF[m] >= lf) break; AAS_HF[c] = AAS_HF[m]; AAS_HK[c] = AAS_HK[m]; c = m; }
    AAS_HF[c] = lf; AAS_HK[c] = lk; return top; };
  const PM = botPortalsAt(M), s0 = L0 * size + (sj - j0) * n + (si - i0); AAS_S[s0] = st; AAS_G[s0] = 0; AAS_P[s0] = -1; AAS_PT[s0] = 0; push(s0, hOf(si, sj));
  let best = -1, bestD = Infinity;
  while (hn) { const k = pop(); if (AAS_C[k] === st) continue; AAS_C[k] = st; const L = k >= size ? 1 : 0, kk = k - L * size, ci = i0 + (kk % n), cj = j0 + ((kk / n) | 0);
    const ca = code(ci, cj), deck = L && botSq(ca), dd = (ci - gi) * (ci - gi) + (cj - gj) * (cj - gj) + (gL != null && gspan && L !== gL ? 16 : 0);
    if (dd < bestD) { bestD = dd; best = k; if (dd === 0) break; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const ni = ci + a, nj = cj + b, li = ni - i0, lj = nj - j0;
      if (li < 0 || lj < 0 || li >= n || lj >= n) continue; const cb = code(ni, nj), goal = ni === gi && nj === gj;
      if (bad && !goal && bad.has(nj * nx + ni)) continue;
      let nL, esc = false; if (cb === 48 && !deck) nL = 0; else { nL = botStepL(cb, ca, L, wet);
        if (nL < 0 && (cb === 49 || cb === 53) && !L && (goal || (Math.abs(ni - si) <= 2 && Math.abs(nj - sj) <= 2))) { const px = k === s0 ? sx : (ci + 0.5) * M.cell,
          py = k === s0 ? sy : (cj + 0.5) * M.cell; if (botSegClear(M, px, py, goal ? gx : (ni + 0.5) * M.cell, goal ? gy : (nj + 0.5) * M.cell)) { nL = 0; esc = true; } } }
      if (nL < 0) continue; const q = nL * size + lj * n + li; if (AAS_C[q] === st) continue;
      if (a && b && !esc && (botStepL(code(ci + a, cj), ca, L, wet) < 0 || botStepL(code(ci, cj + b), ca, L, wet) < 0)) continue;
      const g = AAS_G[k] + (a && b ? 1.41421356 : 1) * step + (pen ? pen(nj * nx + ni) : 0); if (AAS_S[q] === st && AAS_G[q] <= g) continue;
      AAS_S[q] = st; AAS_G[q] = g; AAS_P[q] = k; AAS_PT[q] = 0; if (hn < AAS_HK.length) push(q, g + hOf(ni, nj)); }
    const ports = !L && PM.size ? PM.get(cj * nx + ci) : null;   // a passage the grid shuts: from its end's cell to the other end, walked exactly
    if (ports) for (const id of ports) { const d = AAS_PD[id], [ni, nj] = botCell(M, d[2], d[3]), li = ni - i0, lj = nj - j0;
      if (li < 0 || lj < 0 || li >= n || lj >= n || (bad && bad.has(nj * nx + ni))) continue; const q = lj * n + li; if (AAS_C[q] === st) continue;
      const [ox, oy] = botOnSeg(d, (ci + 0.5) * M.cell, (cj + 0.5) * M.cell), g = AAS_G[k] + (Math.hypot(ox - (ci + 0.5) * M.cell, oy - (cj + 0.5) * M.cell)
        + Math.hypot(d[2] - ox, d[3] - oy)) / M.rules.walk + BOTAAS.gate;   // (+30: lining up, no sprint through it)
      if (AAS_S[q] === st && AAS_G[q] <= g) continue; AAS_S[q] = st; AAS_G[q] = g; AAS_P[q] = k; AAS_PT[q] = id + 1; if (hn < AAS_HK.length) push(q, g + hOf(ni, nj)); } }
  botAasPath.reached = bestD <= 2; botAasPath.cost = best >= 0 ? AAS_G[best] : Infinity; if (best < 0) return [];
  const cells = []; for (let k = best; k >= 0 && k !== s0; k = AAS_P[k]) cells.push(k); cells.reverse();
  const pts = []; for (const k of cells) { const L = k >= size ? 1 : 0, kk = k - L * size, id = AAS_PT[k];
    if (id) { const d = AAS_PD[id - 1], pr = pts.length ? pts[pts.length - 1] : [sx, sy], [ox, oy] = botOnSeg(d, pr[0], pr[1]);   // (onto its line where it
      if (pts.length) pts[pts.length - 1] = [ox, oy, 0, 1]; else if (Math.hypot(ox - sx, oy - sy) > 0.05) pts.push([ox, oy, 0, 1]);   // comes to it; its far end:
      pts.push([d[2], d[3], 0, 1, d[0], d[1]]); continue; }   // flagged — the walker reaches them closely and walks the line, bot_nav.js)
    pts.push([(i0 + (kk % n) + 0.5) * M.cell, (j0 + Math.floor(kk / n) + 0.5) * M.cell, L]); }
  if (bestD === 0 && pts.length) { pts[pts.length - 1][0] = gx; pts[pts.length - 1][1] = gy; }
  const out = []; let cx = sx, cy = sy, cL = L0, k = 0;   // pulled straight, as botPath — but never across a street cell the path went round (a costed cell)
  while (k < pts.length && out.length < 8) { let far = k; for (let m = Math.min(pts.length - 1, k + 24); m > k; m--)
    if (botLineL(M, cx, cy, cL, pts[m][0], pts[m][1], wet, bad) === pts[m][2] && (!pen || botLineCost(M, cx, cy, pts[m][0], pts[m][1], pen) <= botPtsCost(M, pts, k, m, pen) + 1e-6)) {
      far = m; break; }
    out.push(pts[far]); [cx, cy, cL] = pts[far]; k = far + 1; }
  botAasPath.cells = pts; return out; }
function botLineCost(M, x0, y0, x1, y1, pen) {   // the street cost of walking straight (the cells the line passes, once each)
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.2)); let c = 0, last = -1;
  for (let s = 1; s <= n; s++) { const [i, j] = botCell(M, x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n), k = j * M.nx + i; if (k !== last) { c += pen(k); last = k; } } return c; }
function botPtsCost(M, pts, k, m, pen) { let c = 0; for (let s = k; s <= m; s++) { const [i, j] = botCell(M, pts[s][0], pts[s][1]); c += pen(j * M.nx + i); } return c; }
