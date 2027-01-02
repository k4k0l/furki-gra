// @furki rank=1540 view
// furki sandbox — the ground, cast shadows and bodies (the tyre marks: view_slady.js) (MP1 S7: moved out of render.js draw(); the same code, given the frame's context R)
function drawGround(R) {
  const { Wd, Hd, P, h, ax, ay, me0, cx, cy, sc, X, Y, E, proj, at, vx0, vx1, vy0, vy1, vis, rect, anchor, alpha } = R;
  // 1. ground: asphalt everywhere, pavements and the plaza as patterns, kerbs, amber lane dashes (one per block)
  groundAsphalt(R);   // Z467: the asphalt only where no lot or land slab will cover it whole (GSKIP, below)
  if (MAPCAP.city && MAPCAP.waterShapes) drawPolyUnder(R);   // Z228: the forest off the board, the shore lots whole (view_wpoly.js)
  for (const l of LOTS) if (vis(l) && !l.dgPiece) { g.fillStyle = anchor(l.plaza ? PAT.plaza : PAT.pave, 64); rect(l);
    if (l.pitch) { const P = PITCH; g.fillStyle = anchor(PAT.grass, 64); rect({ x0: P.x0, x1: P.x1, y0: P.y0, y1: P.y1 }); g.strokeStyle = 'rgba(240,236,220,0.75)'; g.lineWidth = Math.max(1,
      sc * 0.04);   // K17: the pitch
      g.strokeRect(X(P.x0 + 0.15), Y(P.y1 - 0.15), (P.x1 - P.x0 - 0.3) * sc, (P.y1 - P.y0 - 0.3) * sc); g.beginPath(); g.moveTo(X(P.cx), Y(P.y0 + 0.15)); g.lineTo(X(P.cx), Y(P.y1 - 0.15));
        g.stroke(); g.beginPath(); g.arc(X(P.cx), Y(P.cy), 0.6 * sc, 0, Math.PI * 2); g.stroke();
      for (const gx of [P.x0, P.x1]) { const s = gx < P.cx ? 1 : -1; g.strokeRect(X(Math.min(gx, gx + s * 0.9)), Y(P.cy + 1.1), 0.9 * sc, 2.2 * sc); g.fillStyle = 'rgba(250,250,245,0.9)';
        rect({ x0: Math.min(gx, gx - s * 0.18), x1: Math.max(gx, gx - s * 0.18), y0: P.goalY[0], y1: P.goalY[1] }); } }
    if (l.lawn) { g.fillStyle = anchor(PAT.grass, 64); rect({ x0: l.x0 + PAVE, y0: l.y0 + PAVE, x1: l.x1 - PAVE, y1: l.y1 - PAVE }); }   // Z128: lawns in the town
    if (l.yard) { g.fillStyle = 'rgba(40,32,26,0.55)'; rect({ x0: l.x0 + PAVE, y0: l.y0 + PAVE, x1: l.x1 - PAVE, y1: l.y1 - PAVE }); }   // K29: the scrapyard — trodden dirt
    if (l.park) { const mx = (l.x0 + l.x1) / 2, my = (l.y0 + l.y1) / 2; g.fillStyle = anchor(PAT.grass, 64); rect({ x0: l.x0 + PAVE, y0: l.y0 + PAVE, x1: l.x1 - PAVE, y1: l.y1 - PAVE });
      // Z18: park
      g.fillStyle = MAT.path; rect({ x0: mx - 0.3, x1: mx + 0.3, y0: l.y0 + PAVE, y1: l.y1 - PAVE }); rect({ x0: l.x0 + PAVE, x1: l.x1 - PAVE, y0: my - 0.3, y1: my + 0.3 }); }
    if (l.rural) continue;   // (Z268: a village's lot by a country road — a verge, no kerb: view_wies.js drawRural)
    g.strokeStyle = MAT.kerb; g.lineWidth = Math.max(1, sc * 0.05); g.strokeRect(X(l.x0), Y(l.y1), (l.x1 - l.x0) * sc, (l.y1 - l.y0) * sc); }   // (v64: a lot's own size)
  if (MAPCAP.city && typeof cityFill === 'function') { g.fillStyle = anchor(PAT.pave, 64); for (const q of cityFill()) if (vis(q)) rect(q); }   // Z249 (v22x): the land
  // no lot and no street claims, paved (world_city.js cityFill)
  if (DIRT.on) drawDirt(R);   // Z204: the slabs' wear (below)
  if ((MAPCAP.fields || MAPCAP.dirt) && typeof drawFields === 'function') drawFields(R);   // Z233 „wieś”, Z240: fields, dirt roads, puddles (view_wies.js)
  if (vis({ x0: 0, x1: WW, y0: RIVER.y0, y1: RIVER.y1 })) drawRiver(g, W, at, proj, R.ex, R.ey, sc, vx0, vx1, anchor(PAT.asphalt, 64), alpha);   // M1 → Z105: the river a level down (view_levels.js)
  if (MAPCAP.city) drawGardens(g, proj, sc, vis);   // Z136: drives, paths, hedges, fences (view_city.js)
  if (MAPCAP.city && CITYSQ) drawSquares(R);   // Z117 slice 11: the passage through a quarter (view_city.js)
  if (MAPCAP.city && CITYFORE) drawFore(R);   // Z117 slice 12: Śródmieście's squares in front of the towers (view_city.js)
  if (MAPCAP.city && typeof CITYCT !== 'undefined' && CITYCT) drawCourts(R);   // Z190/Z197: the promenade, courtyards, yards, cafés, benches (view_courts.js)
  if (MAPCAP.city && typeof drawMedianGround === 'function') drawMedianGround(R);   // Z226 / Z225: the avenues' medians, the curves (view_median.js)
  if (MAPCAP.city && MAPCAP.waterShapes) drawPolyShore(R);   // Z228: the shapes' beach, rocks, the lighthouse's spot (view_wpoly.js)
  if (MAPCAP.city && typeof drawCoast === 'function') drawCoast(R);   // Z188 (slice 2): the beach, its shallows and waves, the boardwalk, the breakwater (view_coast.js)
  if (MAPCAP.city) drawCityWater(g, W, at, proj, R.ex, R.ey, sc, vis, anchor(PAT.asphalt, 64), alpha);   // v64: the town's water, quays and bridge decks (view_city.js)
  if (MAPCAP.city && typeof bridgeWalks === 'function') drawBridgeWalks(R);   // Z249 (v22x): the bridges' pavements (view_city.js)
  g.fillStyle = MAT.dash; const dw = Math.max(1, sc * 0.06); if (MAPCAP.city) drawCityDashes(g, X, Y, sc, vx0, vx1, vy0, vy1);
  if (MAPCAP.city && DGON && typeof drawDiag === 'function') drawDiag(R);   // Z225: the diagonal avenue — asphalt, kerbs, pavements, its marks (view_diag.js)
  if (typeof drawBumps === 'function') drawBumps(R);   // Z302: the speed bumps and their signs (view_susp.js)
  if (!MAPCAP.city) for (let i = 0; i <= NX; i++) { const x = i * PX + ROAD / 2; if (x < vx0 || x > vx1) continue;
    for (let y = Math.max(0, Math.floor(vy0)); y <= Math.min(WH, vy1); y++) { const m = ((y % PY) + PY) % PY; if (m < ROAD || y < 0 || y >= WH || inWater(x, y + 1)) continue;
      g.fillRect(X(x) - dw / 2, Y(y + 0.75), dw, 0.5 * sc); } }
  if (!MAPCAP.city) for (let j = 0; j <= NY; j++) { const y = j * PY + ROAD / 2; if (y < vy0 || y > vy1 || j === RIVER.row) continue;
    for (let x = Math.max(0, Math.floor(vx0)); x <= Math.min(WW, vx1); x++) { const m = ((x % PX) + PX) % PX; if (m < ROAD || x < 0 || x >= WW) continue; g.fillRect(X(x + 0.25),
      Y(y) - dw / 2, 0.5 * sc, dw); } }
  g.fillStyle = MAT.zebra;   // Z21: zebra crossings where pedestrians cross
  for (const z of ZEBRAS) { if (!vis(z)) continue;
    if (z.across === 'y') for (let y = z.y0 + 0.25; y < z.y1 - 0.2; y += 0.4) rect({ x0: z.x0, x1: z.x1, y0: y, y1: y + 0.2 });
    else for (let x = z.x0 + 0.25; x < z.x1 - 0.2; x += 0.4) rect({ x0: x, x1: x + 0.2, y0: z.y0, y1: z.y1 }); }
  if (CITY && typeof drawMedianZebras === 'function') drawMedianZebras(R);   // Z226: over the avenues where people cross their median (view_median.js)
  if (MAPCAP.city && typeof drawPasy === 'function') drawPasy(R);   // Z502 (D2502): the zebras at the junctions with lights (view_pasy.js)
  if (typeof drawTufts === 'function') drawTufts(R);   // Z308: grass tufts, tall grass and small bushes, under the shadows (view_tufts.js)
  // 2. cast shadows of buildings, kiosk and booths (light from the north-west, computed from height; Z217: R.shk — longer at sunset and dawn)
  g.fillStyle = MAT.shadow;
  for (const F of FIXED) { const d = 0.33 * (F.h || 1) * (R.shk || 1); if (F.kind === 'wall' || F.x1 + d < vx0 || F.x0 > vx1 || F.y1 < vy0 || F.y0 - d > vy1) continue;
    const pts = [[F.x0, F.y1], [F.x1, F.y1], [F.x1 + d, F.y1 - d], [F.x1 + d, F.y0 - d], [F.x0 + d, F.y0 - d], [F.x0, F.y0]];
    g.beginPath(); pts.forEach(([wx, wy], k) => (k ? g.lineTo(X(wx), Y(wy)) : g.moveTo(X(wx), Y(wy)))); g.closePath(); g.fill(); }
  if (MAPCAP.city) for (const S of FLY) drawFlyShadow(g, R, S);   // v116: a flyover's deck (view_levels.js)
  if (MAPCAP.city && RAIL) drawRailShadow(g, R);   // v118: the rail and its trains (view_rail.js)
  const tk = 0.45 * (R.shk || 1);   // (Z217: the trees' shadows longer at sunset and dawn)
  for (const t of TREES) if (t.x > vx0 && t.x < vx1 && t.y > vy0 && t.y < vy1) { g.beginPath(); g.ellipse(X(t.x + tk), Y(t.y - tk), t.r * sc, t.r * 0.85 * sc, 0, 0, Math.PI * 2); g.fill(); }
  for (const q of W.scorch) { const gr = g.createRadialGradient(X(q.x), Y(q.y), 0, X(q.x), Y(q.y), q.r * sc);
    gr.addColorStop(0, 'rgba(10,6,4,0.75)'); gr.addColorStop(1, 'rgba(10,6,4,0)'); g.fillStyle = gr; g.fillRect(X(q.x) - q.r * sc, Y(q.y) - q.r * sc, 2 * q.r * sc, 2 * q.r * sc); }
  // 3. bodies (Z453: the tyre marks are view_slady.js's own layer, over the airfield's concrete)
  g.lineCap = 'round'; for (const m of W.smears) { g.strokeStyle = '#a81a16'; g.globalAlpha = 0.75; g.lineWidth = m.w * sc; g.beginPath(); g.moveTo(X(m.x0), Y(m.y0)); g.lineTo(X(m.x1),
    Y(m.y1)); g.stroke();   // K38: smear behind the car
    g.lineWidth = m.w * 0.45 * sc; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(X(m.x1), Y(m.y1)); g.lineTo(X(m.x1 + (m.x1 - m.x0) * 0.35), Y(m.y1 + (m.y1 - m.y0) * 0.35)); g.stroke();
      } g.globalAlpha = 1;
  for (const b of W.bodies) { if (b.z || b.x < vx0 || b.x > vx1 || b.y < vy0 || b.y > vy1) continue;   // (Z211: one up on the rail's bed — view_zap.js)
    if (typeof drawBronBody === 'function' && drawBronBody(g, b, X, Y, sc)) continue;   // M2 (D564): ash, a charred body (view_bron.js)
    const grow = b.t0 == null ? 1 : Math.min(1, 0.35 + (W.cycle - b.t0) / 80);   // K38: the pool spreads for a few seconds
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(b.h * D2R); g.fillStyle = MAT.blood;
    if (typeof pupDrawn === 'function' && pupDrawn(W, b)) { if (b.kind !== 'bit') { g.globalAlpha = 0.8; g.beginPath(); g.ellipse(0, 0, 0.2 * sc * grow, 0.13 * sc * grow, 0.4, 0, Math.PI * 2);
      g.fill(); g.globalAlpha = 1; } g.restore(); continue; }   // Z303 (D400): a puppet's piece — its pool here, the figure view_ragsim.js
    if (b.kind === 'bit') { g.globalAlpha = 0.85; g.beginPath(); g.ellipse(0, 0, 0.07 * sc, 0.05 * sc, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = b.col === 'red' ? '#b02020' : MAT.ped[b.col]; if (typeof VFX === 'object' && VFX.on) { g.beginPath(); g.ellipse(0, 0, 0.032 * sc, 0.026 * sc, 0, 0, Math.PI * 2);
        g.fill(); } else g.fillRect(-0.03 * sc, -0.03 * sc, 0.06 * sc, 0.05 * sc); g.restore(); continue; }   // Z271: a round bit (v234: a square)
    g.globalAlpha = 0.8; g.beginPath(); g.ellipse(0, 0, 0.2 * sc * grow, 0.13 * sc * grow, 0.4, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1; g.fillStyle = MAT.ped[b.col];
    if (b.kind === 'half' && typeof VFX === 'object' && VFX.on) { g.beginPath(); g.ellipse(0, -0.015 * sc, 0.05 * sc, 0.06 * sc, 0, 0, Math.PI * 2); g.fill();   // Z271: rounded
      g.fillStyle = '#b02020'; g.beginPath(); g.ellipse(0, 0.04 * sc, 0.045 * sc, 0.018 * sc, 0, 0, Math.PI * 2); g.fill(); }   // (v234: two squares)
    else if (b.kind === 'half') { g.fillRect(-0.05 * sc, -0.07 * sc, 0.1 * sc, 0.12 * sc); g.fillStyle = '#b02020'; g.fillRect(-0.05 * sc, 0.03 * sc, 0.1 * sc, 0.03 * sc); }
    else drawRag(g, sc, MAT.ped[b.col], b.t0 == null ? 999 : W.cycle - b.t0, b.x + b.y * 7.1, MAT.inkDark, null, typeof strojOf === 'function' ? strojOf(b.col) : null);   // Z60
    // (Z507, D2560: dead in his outfit — view_stroje.js)
    g.restore(); }
  for (const c of W.crates || []) { if (c.st === 'gone' || c.x < vx0 || c.x > vx1 || c.y < vy0 || c.y > vy1) continue; const s = CRATE.r * sc, cx0 = X(c.x), cy0 = Y(c.y);
    if (c.st === 'crate') { g.fillStyle = '#8a5a2b'; g.fillRect(cx0 - s, cy0 - s, 2 * s, 2 * s); g.strokeStyle = '#d9a35a'; g.lineWidth = Math.max(1, sc * 0.03);
      g.strokeRect(cx0 - s, cy0 - s, 2 * s, 2 * s); g.beginPath(); g.moveTo(cx0 - s, cy0 - s); g.lineTo(cx0 + s, cy0 + s); g.moveTo(cx0 + s, cy0 - s); g.lineTo(cx0 - s, cy0 + s); g.stroke(); }
    else if (c.st === 'breaking') { g.fillStyle = '#b07a3f'; for (let k = 0; k < 6; k++) { const a = k * 1.05 + c.t * 0.3, r = (1 - c.t / CRATE.breakCycles) * s * 1.6;
      g.fillRect(cx0 + Math.cos(a) * r - 2, cy0 + Math.sin(a) * r - 2, 4, 4); } }
    else if (typeof drawWItem === 'function' && drawWItem(g, c.type, cx0, cy0, s, W.cycle)) continue;   // Z357 (D523): the weapon's own icon (view_wicons.js)
    else { const col = { pistol: '#e8e2d0', mg: '#9fd0ff', rocket: '#ff9a5a', flame: '#ffcf4a' }[c.type]; g.fillStyle = 'rgba(10,6,4,0.5)'; g.beginPath(); g.arc(cx0, cy0, s * 0.9, 0,
      Math.PI * 2); g.fill();
      g.fillStyle = col; g.fillRect(cx0 - s * 0.6, cy0 - s * 0.18, s * 1.2, s * 0.36); g.fillRect(cx0 + s * 0.1, cy0 - s * 0.18, s * 0.22, s * 0.6); } }
  // traffic lights: a post on each junction corner, lamp colour by the phase for that direction (only when traffic runs)
  // (Z107: no lights at the viaduct)
  for (const [xj, yj] of MAPCAP.city ? CITYNET.junctions.filter((N) => !N.nolight).map((N) => [N.x, N.y]) : VROADS.flatMap((x) => HDRIVE.map((y) => [x, y]))) {   // v65: the town's lit junctions
    if (xj < vx0 || xj > vx1 || yj < vy0 || yj > vy1 || (xj === VIA.x && yj === VIA.y)) continue; const ph = lightPhase(W,
    VROADS.indexOf(xj),
    HROADS.indexOf(yj));
    for (const [qx, qy, ax2] of [[-1.7, 1.7, 'ns'], [1.7, -1.7, 'ns'], [1.7, 1.7, 'ew'], [-1.7, -1.7, 'ew']]) { if (DGON && diagIn(xj + qx, yj + qy, -DIAGC.pave)) continue;   // (Z225)
      const st = ph[ax2],
      col = st === 'g' ? '#3ddc84' : st === 'a' ? '#ffc23d' : st === 'f' ? (Math.floor(W.cycle / 8) % 2 ? '#ffc23d' : '#3a2a10') : '#ff4b3d';
      g.fillStyle = '#1b1714'; g.fillRect(X(xj + qx) - 0.06 * sc, Y(yj + qy) - 0.06 * sc, 0.12 * sc, 0.12 * sc); g.fillStyle = col; g.beginPath(); g.arc(X(xj + qx), Y(yj + qy), 0.045 * sc,
        0, Math.PI * 2); g.fill(); } }
}
// Z204 (Michał 5.12: „Generatywne chodniki powinny być bardziej brudne — czasem guma do żucia, jakieś ślady albo co … Zrób to subtelnie!”, OWN):
// the slabs' wear, from each half-metre cell's own hash (rnd.js h32: the same every frame, every machine) — chewing gum, darker stains, a
// cracked slab now and then, cigarette butts, leaves by trees and kerbs, a drain grate at the kerb, moss in the joints by walls; three times
// as dense by a bus stop, a shop's door or a station's stairs. Laid out once per lot (DIRTLOT), drawn as one path per kind: a few fills a frame.
const DIRT = { on: true, cell: 0.5, p: 0.07, hot: 3, hotR: 1.6, kerb: 0.35, seed: 0xd127 }, DIRTLOT = new WeakMap();
const DIRTCOL = { gum: 'rgba(48,42,38,0.55)', stain: 'rgba(46,34,24,0.14)', crack: 'rgba(38,30,24,0.5)', butt: 'rgba(232,222,198,0.9)', leaf: ['#8a6a2e', '#6f5a26', '#a2722e'],
  grate: '#3b342d', moss: 'rgba(78,92,48,0.5)' };
function dirtOf(l) {   // a lot's marks: [{ k, x, y, a, s }] — only on its pavement (a lawn's, a park's, a yard's: the rim), never under a building
  if (DIRTLOT.has(l)) return DIRTLOT.get(l); const C = DIRT.cell, out = [], rim = l.lawn || l.park || l.yard || l.pitch;
  const solid = FIXED.filter((F) => F.kind !== 'tree' && F.x1 > l.x0 && F.x0 < l.x1 && F.y1 > l.y0 && F.y0 < l.y1);
  const trees = FIXED.filter((F) => F.kind === 'tree' && F.cx > l.x0 - 1 && F.cx < l.x1 + 1 && F.cy > l.y0 - 1 && F.cy < l.y1 + 1);
  const hot = (typeof W === 'object' && W && W.stops ? W.stops.map((s) => [s.px, s.py]) : []).concat(solid.filter((F) => F.front).map((F) => { const sd = F.front.side;
    return sd === 'S' ? [(F.x0 + F.x1) / 2, F.y0 - 0.4] : sd === 'N' ? [(F.x0 + F.x1) / 2, F.y1 + 0.4] : sd === 'W' ? [F.x0 - 0.4, (F.y0 + F.y1) / 2] : [F.x1 + 0.4, (F.y0 + F.y1) / 2]; }),
  typeof RAIL === 'object' && RAIL ? RAIL.stairs.map((L) => [L.base.x, L.base.y]) : []);
  for (let x = l.x0 + C / 2; x < l.x1; x += C) for (let y = l.y0 + C / 2; y < l.y1; y += C) {
    const edge = Math.min(x - l.x0, l.x1 - x, y - l.y0, l.y1 - y); if (rim && edge > PAVE) continue;
    if (solid.some((F) => x > F.x0 - 0.1 && x < F.x1 + 0.1 && y > F.y0 - 0.1 && y < F.y1 + 0.1)) continue;
    const ix = Math.round(x * 2), iy = Math.round(y * 2), u = (k) => u01(h32(DIRT.seed, ix, iy, k));
    const wall = solid.some((F) => x > F.x0 - 0.4 && x < F.x1 + 0.4 && y > F.y0 - 0.4 && y < F.y1 + 0.4), tree = trees.some((T) => Math.hypot(T.cx - x, T.cy - y) < T.r + 0.6);
    const near = hot.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < DIRT.hotR), p = DIRT.p * (near ? DIRT.hot : 1), kerb = edge < DIRT.kerb, r = u(0);
    const at = (k) => [x + (u(k) - 0.5) * C * 0.8, y + (u(k + 1) - 0.5) * C * 0.8], put = (k, n, s) => { for (let i = 0; i < n; i++) out.push({ k, x: at(10 + 3 * i)[0], y: at(10 + 3 * i)[1],
      a: u(31 + 3 * i) * Math.PI, s: s * (0.7 + 0.6 * u(32 + 3 * i)) }); };
    if (kerb && !rim && u(1) < 0.012) { const hz = edge === y - l.y0 || edge === l.y1 - y; out.push({ k: 'grate', x, y, a: hz ? 0 : Math.PI / 2, s: 1 }); continue; }
    if (tree && u(2) < 0.35) put('leaf', 2 + Math.floor(u(3) * 3), 0.035);
    else if (kerb && u(2) < 0.05) put('leaf', 1 + Math.floor(u(3) * 2), 0.035);
    if (wall && u(4) < 0.12) out.push({ k: 'moss', x: Math.round(x * 4) / 4, y, a: u(5) < 0.5 ? 0 : Math.PI / 2, s: 0.18 + 0.1 * u(6) });
    if (r < p * 0.45) put('gum', 1 + Math.floor(u(7) * 3), 0.03); else if (r < p * 0.7) put('stain', 1, 0.17); else if (r < p * 0.85) put('butt', 1 + Math.floor(u(7) * 2), 1);
    else if (r < p) out.push({ k: 'crack', x: Math.floor(x * 4) / 4 + 0.125, y: Math.floor(y * 4) / 4 + 0.125, a: u(8) * Math.PI, s: 1 }); }
  DIRTLOT.set(l, out); return out; }
function drawDirt(R) {   // after the lots' slabs, before the gardens, the water and the shadows
  const { X, Y, sc, vis, vx0, vx1, vy0, vy1 } = R, by = { gum: [], stain: [], crack: [], butt: [], leaf: [], grate: [], moss: [] };
  for (const l of LOTS) if (!l.plaza && vis(l)) for (const d of dirtOf(l)) if (d.x > vx0 && d.x < vx1 && d.y > vy0 && d.y < vy1) by[d.k].push(d);
  const blob = (list, rx, ry) => { g.beginPath(); for (const d of list) { const px = X(d.x), py = Y(d.y); g.moveTo(px + rx(d) * sc, py); g.ellipse(px, py, rx(d) * sc, ry(d) * sc, d.a, 0,
    Math.PI * 2); } g.fill(); };
  g.fillStyle = DIRTCOL.stain; blob(by.stain, (d) => d.s, (d) => d.s * 0.7); g.fillStyle = DIRTCOL.gum; blob(by.gum, (d) => d.s, (d) => d.s * 0.85);
  g.fillStyle = DIRTCOL.butt; blob(by.butt, () => 0.03, () => 0.008);
  DIRTCOL.leaf.forEach((c, i) => { g.fillStyle = c; blob(by.leaf.filter((d, k) => k % 3 === i), (d) => d.s, (d) => d.s * 0.55); });
  g.fillStyle = DIRTCOL.moss; for (const d of by.moss) { const w = d.a ? 0.02 : d.s, h = d.a ? d.s : 0.02; g.fillRect(X(d.x - w / 2), Y(d.y + h / 2), w * sc, h * sc); }
  g.strokeStyle = DIRTCOL.crack; g.lineWidth = Math.max(1, sc * 0.012); g.beginPath();
  for (const d of by.crack) { const c = Math.cos(d.a) * 0.11, s = Math.sin(d.a) * 0.11;   // a bent line across a slab
    g.moveTo(X(d.x - c), Y(d.y - s)); g.lineTo(X(d.x + s * 0.3), Y(d.y - c * 0.3)); g.lineTo(X(d.x + c), Y(d.y + s)); }
  g.stroke();
  for (const d of by.grate) { const w = d.a ? 0.14 : 0.32, h = d.a ? 0.32 : 0.14; g.fillStyle = DIRTCOL.grate; g.fillRect(X(d.x - w / 2), Y(d.y + h / 2), w * sc, h * sc);
    g.fillStyle = MAT.pave; for (let k = 1; k < 5; k++) { if (d.a) g.fillRect(X(d.x - w / 2), Y(d.y + h / 2 - h * k / 5), w * sc, Math.max(1, sc * 0.012));
      else g.fillRect(X(d.x - w / 2 + w * k / 5), Y(d.y + h / 2), Math.max(1, sc * 0.012), h * sc); } } }
// Z467 (D1002, OWN): the asphalt was one fill of the whole screen, and the lots' slabs and the town's land (cityFill) then covered most of it
// — on a canvas the CPU draws (Firefox) a scaled, smoothed pattern costs ~2 ns a pixel: the whole screen ~9.7 ms at 2576 × 1754 (zgpu_micro_probe).
// Now it is filled only where no such opaque slab will cover a pixel whole: each slab's screen rectangle shrunk to whole pixels and one more
// (the pixels it surely covers entirely), the screen minus their union cut into bands of rows, the gaps one clip of rectangles on whole pixels (no edge is
// smoothed) and the same full fillRect through it. Every other pixel keeps the same colour: a slab drawn later covers it with its own opaque pattern (PAT.pave, PAT.plaza and
// view_pix.js's pavement on the blocks' grid are opaque), so the picture is the same to the byte (zgpu_diff_probe G1). ?gskip=0: as before.
const GSKIP = { on: true, lots: true, fill: true, px: 0, all: 0, n: 0 };   // (lots, fill: which slabs count)
try { if (new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('gskip') === '0') GSKIP.on = false; } catch (e) { GSKIP.on = true; }
function groundAsphalt(R) {
  const { Wd, Hd, X, Y, vis } = R; g.fillStyle = R.anchor(PAT.asphalt, 64); const T = typeof g.getTransform === 'function' && typeof Path2D === 'function' ? g.getTransform() : null;
  if (!GSKIP.on || !T || T.a !== 1 || T.b !== 0 || T.c !== 0 || T.d !== 1 || T.e % 1 || T.f % 1 || g.globalAlpha !== 1) { g.fillRect(0, 0, Wd, Hd); return; }
  const rs = [], add = (q) => { const x0 = Math.max(0, Math.ceil(X(q.x0)) + 1), x1 = Math.min(Wd, Math.floor(X(q.x1)) - 1), y0 = Math.max(0, Math.ceil(Y(q.y1)) + 1),
    y1 = Math.min(Hd, Math.floor(Y(q.y0)) - 1); if (x1 > x0 && y1 > y0) rs.push([x0, x1, y0, y1]); };   // (one more pixel in: the slab's own rectangle
  // is X(x0) + (x1 − x0) sc wide, its edge pixel a hair short of whole — the first try left 600 such pixels a level off in Firefox)
  if (GSKIP.lots) for (const l of LOTS) if (vis(l) && !l.dgPiece) add(l);
  if (GSKIP.fill && typeof cityFill === 'function') for (const q of cityFill()) if (vis(q)) add(q);   // (cityFill: [] on a board without a town's land — the estate)
  const ys = [...new Set([0, Hd, ...rs.flatMap((r) => [r[2], r[3]])])].sort((a, b) => a - b); let px = 0;
  const P = new Path2D();   // (a Path2D: the canvas's own current path stays as it was — a later fill() or stroke() with no beginPath() would draw it)
  for (let k = 0; k + 1 < ys.length; k++) { const ya = ys[k], yb = ys[k + 1], iv = rs.filter((r) => r[2] <= ya && r[3] >= yb).sort((a, b) => a[0] - b[0]); let x = 0;
    for (const r of iv) { if (r[0] > x) { P.rect(x, ya, r[0] - x, yb - ya); px += (r[0] - x) * (yb - ya); } x = Math.max(x, r[1]); }
    if (x < Wd) { P.rect(x, ya, Wd - x, yb - ya); px += (Wd - x) * (yb - ya); } }
  g.save(); g.clip(P); g.fillRect(0, 0, Wd, Hd); g.restore(); GSKIP.px = px; GSKIP.all = Wd * Hd; GSKIP.n++; }   // (the gaps a clip, the fill the same
// fillRect: a path's fill took another way through the pattern in both browsers — a column of pixels one level off in Firefox)
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function layer_1000_ground(R) { drawGround(R); }   // 1–3: ground, shadows and bodies (render.js drawFrame)
