// @furki rank=1630 view
// furki sandbox — Z139 (Michał 4.12: „Dodaj zatem też ceglane budynki — potrzebujemy więcej proceduralnych tekstur, np. dachów,
// elewacji etc.”, OWN): the surfaces' grain drawn by the program once (no image files): brick courses, concrete panels, plaster,
// corrugated metal, glass, and on the roofs tar paper, gravel, metal sheet and clay tiles. One tile is 1 b wide and one storey high
// (TEXPX px), deterministic (a hash, not Math.random: the AT2 reference frames stay the same). A wall gets its grain storey by
// storey — each storey's band filled with the pattern laid along the wall at that band's middle height, clipped to its exact
// outline — and the façade's structure (windows, cornices, balconies) is drawn over it in exact perspective (view_style.js).
// A roof is the footprint scaled from the eye, so its grain is laid exactly. View layer only.
const TEXPX = 128, TEXC = {};   // px per b (and per storey); the patterns made so far, by kind and colour
const thash = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
const BRICKS = ['#9c4a34', '#8a3f2c', '#a85a3c', '#7a3a2a', '#b8864e'];   // red, dark red, light red, burnt, yellow (klinkier)
function texPaint(c, kind, col, up = false) {   // paints one tile of the grain into the 2D context c; up: without its upright lines (Z184, TEXV)
  const T = TEXPX, dot = (n, cols, a, sz) => { for (let k = 0; k < n; k++) { c.fillStyle = cols[k % cols.length]; c.globalAlpha = a;
    c.fillRect(Math.floor(thash(k, 1) * T), Math.floor(thash(k, 2) * T), sz, sz); } c.globalAlpha = 1; };
  if (kind === 'brick') { c.fillStyle = shadeHex(col, 1.45); c.fillRect(0, 0, T, T); const rows = 16, rh = T / rows, bw = T / 5;   // mortar, then the courses
    for (let r = 0; r < rows; r++) for (let i = -1; i < 6; i++) { const x = i * bw + (r % 2) * bw / 2;
      c.fillStyle = shadeHex(col, 0.84 + 0.3 * thash(r, i + 7)); c.fillRect(x + 1, r * rh + 1, bw - 2, rh - 1.5); } return; }
  if (kind === 'panel') { c.fillStyle = col; c.fillRect(0, 0, T, T); dot(380, [shadeHex(col, 0.9), shadeHex(col, 1.08)], 0.5, 2);   // wielka płyta
    c.fillStyle = shadeHex(col, 0.7); c.fillRect(0, 0, T, 2); if (!up) { c.fillRect(0, 0, 2, T); c.fillRect(T / 2, 0, 1.5, T); }
    c.fillStyle = shadeHex(col, 1.1); c.fillRect(0, T - 10, T, 8); return; }
  if (kind === 'plaster') { c.fillStyle = col; c.fillRect(0, 0, T, T); dot(600, [shadeHex(col, 0.9), shadeHex(col, 1.07), shadeHex(col, 0.95)], 0.55, 2);
    c.fillStyle = shadeHex(col, 0.82); c.fillRect(0, T - 6, T, 6); return; }
  if (kind === 'metal') { c.fillStyle = col; c.fillRect(0, 0, T, T); for (let x = 0; x < (up ? 0 : T); x += 8) { c.fillStyle = shadeHex(col, 1.18); c.fillRect(x, 0, 2, T);
    c.fillStyle = shadeHex(col, 0.78); c.fillRect(x + 4, 0, 2, T); } dot(90, ['#6b5a48'], 0.25, 3); return; }
  if (kind === 'glass') { const gr = c.createLinearGradient(0, 0, up ? 0 : T, T); gr.addColorStop(0, shadeHex(col, 1.35)); gr.addColorStop(0.5, shadeHex(col, 0.9));
    gr.addColorStop(1, shadeHex(col, 1.15)); c.fillStyle = gr; c.fillRect(0, 0, T, T); if (up) return; c.fillStyle = shadeHex(col, 0.55);   // (up: the sheen down the storey)
    for (let x = 0; x < T; x += T / 4) c.fillRect(x, 0, 2, T); c.fillRect(0, 0, T, 4); return; }
  if (kind === 'concrete') { c.fillStyle = col; c.fillRect(0, 0, T, T); dot(500, [shadeHex(col, 0.88), shadeHex(col, 1.1)], 0.45, 2); return; }
  if (kind === 'tar') { c.fillStyle = col; c.fillRect(0, 0, T, T); dot(300, [shadeHex(col, 0.8), shadeHex(col, 1.15)], 0.5, 2);   // roofing felt in strips
    c.fillStyle = shadeHex(col, 1.25); for (let y = 0; y < T; y += T / 4) c.fillRect(0, y, T, 1.5);
    c.fillStyle = shadeHex(col, 0.82); c.fillRect(T * 0.55, T * 0.3, T * 0.22, T * 0.14); return; }
  if (kind === 'gravel') { c.fillStyle = col; c.fillRect(0, 0, T, T); dot(2600, [shadeHex(col, 0.86), shadeHex(col, 1.1), shadeHex(col, 0.94)], 0.4, 1); return; }
  if (kind === 'roofmetal') { c.fillStyle = col; c.fillRect(0, 0, T, T); for (let x = 0; x < T; x += 12) { c.fillStyle = shadeHex(col, 1.2); c.fillRect(x, 0, 3, T);
    c.fillStyle = shadeHex(col, 0.75); c.fillRect(x + 6, 0, 2, T); } return; }
  if (kind === 'tiles') { c.fillStyle = shadeHex(col, 0.7); c.fillRect(0, 0, T, T); const rh = T / 8, tw = T / 8;   // clay tiles: overlapping rows
    for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) { const x = i * tw + (r % 2) * tw / 2; c.fillStyle = shadeHex(col, 0.9 + 0.25 * thash(r, i));
      c.beginPath(); c.moveTo(x + 1, r * rh); c.lineTo(x + tw - 1, r * rh); c.lineTo(x + tw - 1, r * rh + rh * 0.7); c.quadraticCurveTo(x + tw / 2, r * rh + rh * 1.15, x + 1,
        r * rh + rh * 0.7); c.closePath(); c.fill(); } return; }
  c.fillStyle = col; c.fillRect(0, 0, T, T);
}
function texOf(g, kind, col, up = false) {   // the pattern of one grain in one colour (made once); up: without its upright lines
  const key = kind + col + (up ? '|up' : ''); if (TEXC[key] !== undefined) return TEXC[key];
  if (typeof document === 'undefined' || !g.createPattern) return (TEXC[key] = null);
  const cv2 = document.createElement('canvas'); cv2.width = TEXPX; cv2.height = TEXPX; texPaint(cv2.getContext('2d'), kind, col, up);
  return (TEXC[key] = g.createPattern(cv2, 'repeat'));
}
// Z162 (OWN): one flat tile per storey jumped in scale at every storey line (up to 1.53× on a tower's top storey) and stretched inside it
// (2.9× up the top storey). Now each storey's grain sits exactly where the projection puts the corners of its pieces: a storey is one band
// — or, where the scale grows more than TEXBAND.k along the wall (from the 3rd storey up) or .kz up it, several (equal steps of persS,
// persD; never more than the screen needs: TEXBAND.px) — each band two triangles exact at their three corners, so neighbours agree along
// every shared edge: no seam at the storey lines. The storey's whole outline is filled first with its first band's lower triangle's grain
// (that triangle itself, and no hairline under the rest). Nothing off the screen is drawn: per frame no more fills than v171's flat tiles
// at p95 in Śródmieście, ≤ 1.24× on the estate (review of v175's first cut: the first bands drew 232 against v171's 40).
const TEXBAND = { on: true, k: 1.2, kz: 1.45, px: 3 };   // on: false — v171's one flat tile a storey
function texCuts(z0, z1, E, most = Infinity, along = true) {   // a storey's band edges from z0 to z1, at most `most` bands a part (VIEWF.on false: one
  // band); along false (Z184: a grain without upright lines): only up the wall's rate counts
  const T = VIEWF.on ? VIEWF.top : Infinity, out = [z0], lk = Math.log(TEXBAND.k), lz = Math.log(TEXBAND.kz); if (!VIEWF.on) return [z0, z1];
  const seg = (a, b) => { if (b <= a) return; if (b <= T) { const q = (E - b) / (E - a), ka = along ? -Math.log(q) / lk : 0;
      const n = Math.max(1, Math.min(most, Math.ceil(Math.max(ka, -2 * Math.log(q) / lz) - 1e-9)));
      for (let k = 1; k <= n; k++) out.push(k === n ? b : E - (E - a) * q ** (k / n)); return; }   // (up the wall its rate grows as the scale's square)
    const sa = persS(E, a), sb = persS(E, b), n = along ? Math.max(1, Math.min(most, Math.ceil(Math.log(sb / sa) / lk - 1e-9))) : 1;   // above the top: an even rate
    for (let k = 1; k <= n; k++) out.push(k === n ? b : a + (b - a) * (sa * (sb / sa) ** (k / n) - sa) / (sb - sa)); };
  seg(z0, Math.min(z1, T)); seg(Math.max(z0, T), z1); return out; }
function texNeed(A, B, C, D, dz, zm, E, along = true) {   // the bands a storey's screen quad needs: a band's crease (its top edge longer than its foot, /4)
  // and its bow; along false: no crease (it only slides the grain along the wall)
  const d = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]), bow = zm < (VIEWF.on ? VIEWF.top : Infinity) ? dz / (4 * (E - zm)) : 0;   // (up the wall) ≤ TEXBAND.px
  return Math.max(1, along ? Math.ceil(Math.abs(d(C, D) - d(A, B)) / (4 * TEXBAND.px)) : 1, Math.ceil(Math.sqrt(Math.max(d(A, C), d(B, D)) * bow / TEXBAND.px))); }
// Z184 (Michał 5.12: „Proceduralne okna biurowców źle znoszą perspektywę!”, OWN): a band's two triangles each lay the grain affinely; on a
// wall near the eye the band is a strong trapezoid, the two shear it differently along the wall and every upright line of the grain (the
// glass's mullions, the panels' joints, the sheet's corrugation) broke at the diagonal into a zigzag — tens of px on a tower beside you, and
// bands fine enough to keep it under 1 px cost ~10× v171's fills. That error runs only along the wall (at one height the picture is linear
// along it), so a grain without upright lines shows none of it: in bands they are left out of the tile and drawn as exact quads (each
// strip's corners through the projection — an upright line of a wall stays straight on the screen), with the glass's transoms: the office's
// whole window grid exact, one path per colour a wall. TEXLINE.on false: v189's grain in bands, its lines in the tile.
const TEXLINE = { on: true }, TEXV = { glass: [{ k: 0.55, cols: [0, 1, 2, 3].map((i) => [i * TEXPX / 4, 2]), rows: [[0, 4]] }],   // [u, width] in the tile's px
  panel: [{ k: 0.7, cols: [[0, 2], [TEXPX / 2, 1.5]] }], metal: [1.18, 0.78].map((k, j) => ({ k, cols: Array.from({ length: TEXPX / 8 }, (_, i) => [i * 8 + 4 * j, 2]) })) };
function texLines(g, kind, col, a0, a1, len, H, p, off) {   // the grain's upright lines (and transoms: rows [v, height] down from a storey's top) as quads
  const w = (t) => [a0[0] + (a1[0] - a0[0]) * t / len, a0[1] + (a1[1] - a0[1]) * t / len], T = TEXPX; let n = 0;
  for (const { k, cols = [], rows = [] } of TEXV[kind]) { let any = false; g.beginPath();
    const quad = (Q) => { if (off(...Q)) return; g.moveTo(...Q[0]); for (let i = 1; i < 4; i++) g.lineTo(...Q[i]); g.closePath(); any = true; };
    for (let i = 0; i < len; i++) for (const [u, du] of cols) { const t0 = i + u / T, t1 = Math.min(len, t0 + du / T); if (t0 < len) quad([p(w(t0), 0), p(w(t1), 0), p(w(t1), H), p(w(t0), H)]); }
    for (let s = 0; s < H; s++) for (const [v, dv] of rows) { const z0 = s + 1 - (v + dv) / T, z1 = Math.min(H, s + 1 - v / T); if (z1 > z0) quad([p(a0, z0), p(a1, z0), p(a1, z1), p(a0, z1)]); }
    if (any) { g.fillStyle = shadeHex(col, k); g.fill(); n++; } }
  return n; }
function texWall(g, kind, col, a0, a1, H, proj, scr) {   // a wall from a0 to a1 (world), H storeys: its grain in bands, storey by storey; scr: [w, h]
  // of the screen (Z162 review: a band, a storey or the whole wall off it is not drawn — a tower's upper storeys mostly lie far outside)
  const flat = !VIEWF.on || !TEXBAND.on || g.globalAlpha < 1, up = !flat && TEXLINE.on && !!TEXV[kind];   // (a see-through block: one flat tile per
  // storey, as v171 — two layers would not stay see-through); up: Z184's upright lines drawn exact, not in the tile
  const pat = texOf(g, kind, col, up); if (!pat) return false; const len = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), T = TEXPX; if (len < 1e-6) return false;
  const p = (w, z) => proj(w[0], w[1], z), E = typeof PERSP === 'object' ? PERSP.E : 7.4, L = len * T;
  const tri = (A, B, C, ua, va, ub, vb, uc, vc, Q = [A, B, C]) => {   // the grain's (u, v) at the corners A, B, C → the affine that puts it exactly
  // there; Q: the outline filled with it (the triangle itself, or its whole storey under the rest)
    const det = (ub - ua) * (vc - va) - (uc - ua) * (vb - va), m = [((B[0] - A[0]) * (vc - va) - (C[0] - A[0]) * (vb - va)) / det,
      ((B[1] - A[1]) * (vc - va) - (C[1] - A[1]) * (vb - va)) / det, ((C[0] - A[0]) * (ub - ua) - (B[0] - A[0]) * (uc - ua)) / det,
      ((C[1] - A[1]) * (ub - ua) - (B[1] - A[1]) * (uc - ua)) / det];
    pat.setTransform(new DOMMatrix([m[0], m[1], m[2], m[3], A[0] - m[0] * ua - m[2] * va, A[1] - m[1] * ua - m[3] * va])); g.fillStyle = pat;   // (Z184: the style set
    // again after its transform — a canvas may take the transform when the pattern is set as the style: node's does, Chrome at the fill)
    g.beginPath(); for (const q of Q) g.lineTo(...q); g.closePath(); g.fill(); };
  const off = (...Q) => !!scr && (Q.every((q) => q[0] < 0) || Q.every((q) => q[0] > scr[0]) || Q.every((q) => q[1] < 0) || Q.every((q) => q[1] > scr[1]));
  if (off(p(a0, 0), p(a1, 0), p(a1, H), p(a0, H))) return true;   // (the wall's picture is the hull of these four)
  let tf = 0, wf = a0, wg = a1;   // up: a band's grain set from the wall's point nearest the eye's foot (on the screen), its upright across the rows —
  if (up) { const P0 = p(a0, 0), P1 = p(a1, 0), s1 = persS(E, 1), Q1 = p(a0, 1), eS = [0, 1].map((j) => (Q1[j] - s1 * P0[j]) / (1 - s1));   // (from a0's far
    const dv = [(P1[0] - P0[0]) / len, (P1[1] - P0[1]) / len]; tf = ((eS[0] - P0[0]) * dv[0] + (eS[1] - P0[1]) * dv[1]) / (dv[0] ** 2 + dv[1] ** 2 || 1);   // corner
    wf = [a0[0] + (a1[0] - a0[0]) * tf / len, a0[1] + (a1[1] - a0[1]) * tf / len]; wg = [wf[0] + (a1[0] - a0[0]) / len, wf[1] + (a1[1] - a0[1]) / len]; }
  // a long wall's affine is nearly flat — its upright almost along the rows; the rows land on the same lines either way)
  for (let k = 0; k < H; k++) { const z1 = Math.min(H, k + 1), S = [p(a0, k), p(a1, k), p(a1, z1), p(a0, z1)]; if (off(...S)) continue;
    if (flat) { const zm = (k + z1) / 2, o = p(a0, zm), e = p(a1, zm), am = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2], lo = p(am, zm - 0.5), hi = p(am, zm + 0.5);
      const ux = [(e[0] - o[0]) / len, (e[1] - o[1]) / len], zv = [hi[0] - lo[0], hi[1] - lo[1]], org = [o[0] + (k + 1 - zm) * zv[0], o[1] + (k + 1 - zm) * zv[1]];
      pat.setTransform(new DOMMatrix([ux[0] / T, ux[1] / T, -zv[0] / T, -zv[1] / T, org[0], org[1]])); g.fillStyle = pat;   // v171: one flat tile a storey
      g.beginPath(); for (const q of S) g.lineTo(...q); g.closePath(); g.fill(); continue; }
    const cuts = texCuts(k, z1, E, texNeed(S[0], S[1], S[3], S[2], z1 - k, (k + z1) / 2, E, !up), !up); let under = false;
    for (let i = 0; i + 1 < cuts.length; i++) { const za = cuts[i], zb = cuts[i + 1], va = (k + 1 - za) * T, vb = (k + 1 - zb) * T;   // (the tile: 1 b along
      const A = p(a0, za), B = p(a1, za), C = p(a0, zb), D = p(a1, zb); if (off(A, B, D, C)) continue;   // the wall, a storey up; its top at the storey's top)
      if (up) { tri(p(wf, za), p(wg, za), p(wf, zb), tf * T, va, (tf + 1) * T, va, tf * T, vb, under ? [A, B, D, C] : S); under = true; }   // (up: one quad a
      // band — any two triangles of it put a row of the grain on one line)
      else if (!under) { tri(A, B, C, 0, va, L, va, 0, vb, S); under = true; } else if (!off(A, B, C)) tri(A, B, C, 0, va, L, va, 0, vb);
      if (!up && !off(B, D, C)) tri(B, D, C, L, va, L, vb, 0, vb); } }
  if (up) texLines(g, kind, col, a0, a1, len, H, p, off);
  return true;
}
function texRoof(g, kind, col, F, H, proj, sc, E) {   // the roof's grain, laid on the world (it stays put as the view moves)
  const pat = texOf(g, kind, col); if (!pat) return false; const s = persS(E, H), o = proj(0, 0, H);
  pat.setTransform(new DOMMatrix([sc * s / TEXPX, 0, 0, sc * s / TEXPX, o[0], o[1]])); g.fillStyle = pat; return true;
}
const LOOKOF = {   // Z139: which grain a building's walls and roof get (the town: by its façade; the estate: by a hash of its place)
  wall: { brick: 'brick', balcony: 'panel', panel: 'panel', grid: 'concrete', glass: 'glass', hall: 'metal', brickhall: 'brick', house: 'plaster', garage: 'plaster' },
  roof: { brick: 'tar', balcony: 'gravel', panel: 'gravel', grid: 'gravel', glass: 'roofmetal', hall: 'roofmetal', brickhall: 'tar', house: 'tiles', garage: 'tar' } };
const placeHash = (F) => thash(Math.round(F.x0 * 10), Math.round(F.y0 * 10));
function facadeOf(F) {   // the estate has no façades in its data: blocks of large panels, every third low one of brick
  if (F.facade) return F.facade; if (F.kind !== 'building') return null; if (F.house) return 'house';
  return (F.h || 1) <= 4 && placeHash(F) < 0.34 ? 'brick' : 'panel';
}
const brickCol = (F) => BRICKS[Math.floor(placeHash(F) * 997) % BRICKS.length];
const ESTATECOL = ['#c9a27a', '#b88a6a', '#d6b98a', '#a8b48c', '#c4927e', '#9fa9b0'];   // the estate's blocks: Polish panel blocks come in colours
const wallCol = (F, fac) => (fac === 'brick' || fac === 'brickhall' ? brickCol(F) : F.col || ESTATECOL[Math.floor(placeHash(F) * 991) % ESTATECOL.length]);
const roofCol = (F, rk) => (rk === 'tar' ? '#4d4741' : rk === 'roofmetal' ? '#7c7a74' : '#8f877a');
