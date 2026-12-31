// @furki rank=1438 view
// furki — Z305 K2 (D432, D433, OWN): the village branch's tunnel in the picture (railtun.js). On the ground (under the actors): each open cut —
// its floor going down to the portal, the ballast, sleepers and rails on it at its level, the third rail with its yellow cover board on the
// side the data names, the retaining walls' inner faces and their concrete tops. Over the trains: each portal's headwall with its black mouth
// (its face where the camera sees it), the name over the mouth. A train is cut off at a mouth and gone under the cover (tunClip, view_railx.js).
const TUNV = { floor: '#3b3630', bal: '#5c554b', sleeper: '#2e2823', rail: '#cfc8b8', rail3: '#d9b84a', rail3S: '#5a4a1c', wall: '#9a9184', wallS: '#77706a',
  top: '#c9c1b1', mouth: '#07080a', head: '#b0a796', headS: '#8d8476', name: '#f2ead8' };
function tunClip(R, A) {   // view_railx.js, each car of a train: −1 — under the cover (not drawn); 1 — across a portal (clipped to the open side, the canvas saved); 0 — free
  if (typeof TUNW === 'undefined' || !TUNW || (typeof tunViewer === 'function' && tunViewer())) return 0;   // (Z478: you down in a tunnel — the trains in it seen)
  const a = tunAt(A.x, A.y); if (!a || Math.abs(a.q) > RAILTUN.wall) return 0; const U = a.U;   // (Z348: its tunnel)
  const hl = RAILXC.carL / 2, k0 = a.k - hl, k1 = a.k + hl; if (k1 <= 0 || k0 >= U.L) return 0; if (k0 >= 0 && k1 <= U.L) return -1;
  const z = A.z + 0.35, pts = (k0 < 0 ? [[-9, -3], [0, -3], [0, 3], [-9, 3]] : [[U.L, -3], [U.L + 9, -3], [U.L + 9, 3], [U.L, 3]]).map(([k, q]) => R.proj(...U.P(k, q), z));
  g.save(); g.beginPath(); for (const p of pts) g.lineTo(...p); g.closePath(); g.clip(); return 1; }
function drawTunCut(R, U) {   // tunnel U's cuts: floor, track and third rail at their level, the walls' inner faces and tops
  const { proj, vis, sc } = R, C = RAILTUN, ex = R.ex, ey = R.ey;
  const quad = (pts, col) => { g.fillStyle = col; g.beginPath(); for (const p of pts) g.lineTo(...proj(...p)); g.closePath(); g.fill(); };
  const ln = (a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...proj(...a)); g.lineTo(...proj(...b)); g.stroke(); };
  const zk = (k) => (k < 0 ? -U.deep * clamp(1 + k / U.cut, 0, 1) : k > U.L ? -U.deep * clamp(1 - (k - U.L) / U.cut, 0, 1) : -U.deep), Q = (k, q, dz = 0) => [...U.P(k, q), zk(k) + dz];
  for (const [k0, k1] of U.cuts) { const a = U.P(k0, 0), b = U.P(k1, 0); if (!vis({ x0: Math.min(a[0], b[0]) - 2, x1: Math.max(a[0], b[0]) + 2, y0: Math.min(a[1], b[1]) - 2,
      y1: Math.max(a[1], b[1]) + 2 })) continue;
    for (let k = k0; k < k1 - 1e-9; k += 0.5) { const m = Math.min(k1, k + 0.55); quad([Q(k, -C.wall), Q(m, -C.wall), Q(m, C.wall), Q(k, C.wall)], TUNV.floor);
      quad([Q(k, -0.5, 0.01), Q(m, -0.5, 0.01), Q(m, 0.5, 0.01), Q(k, 0.5, 0.01)], TUNV.bal); }
    for (let k = k0 + 0.2; k < k1; k += 0.4) ln(Q(k, -0.38, 0.02), Q(k, 0.38, 0.02), TUNV.sleeper, Math.max(1, sc * 0.09));
    for (const q of [-0.22, 0.22]) ln(Q(k0, q, 0.03), Q(k1, q, 0.03), TUNV.rail, Math.max(1, sc * 0.035));
    for (let k = k0; k < k1 - 1e-9; k += 0.5) { const m = Math.min(k1, k + 0.5);   // the third rail: on its insulators, a yellow board over it
      ln(Q(k, U.q3, 0.05), Q(m, U.q3, 0.05), TUNV.rail3S, Math.max(2, sc * 0.07)); ln(Q(k, U.q3, 0.08), Q(m, U.q3, 0.08), TUNV.rail3, Math.max(1.5, sc * 0.045)); }
    const pk = k0 < 0 ? k1 : k0, dk = k0 < 0 ? -1 : 1;   // the mouth's dark on the floor before it (seen from above: the way in)
    for (let i = 0; i < 4; i++) { const a0 = pk + dk * i * 0.35, a1 = pk + dk * (i + 1) * 0.35; g.globalAlpha = 0.85 - i * 0.2;
      quad([Q(a0, -C.wall, 0.04), Q(a1, -C.wall, 0.04), Q(a1, C.wall, 0.04), Q(a0, C.wall, 0.04)], TUNV.mouth); } g.globalAlpha = 1;
    for (const s of [-1, 1]) { const q = s * C.wall, nx = -U.n[0] * s, ny = -U.n[1] * s, p = U.P((k0 + k1) / 2, q);   // a wall's inner face where the camera sees it
      if ((ex - p[0]) * nx + (ey - p[1]) * ny > 0) for (let k = k0; k < k1 - 1e-9; k += 0.5) { const m = Math.min(k1, k + 0.55);
        quad([Q(k, q), Q(m, q), [...U.P(m, q), 0.02], [...U.P(k, q), 0.02]], s > 0 ? TUNV.wall : TUNV.wallS); }
      ln([...U.P(k0, q), 0.03], [...U.P(k1, q), 0.03], TUNV.top, Math.max(2, sc * C.wallT * 0.9)); } } }
function drawTunPortals(R, U) {   // tunnel U's headwalls: the face toward the cut (where seen), its black mouth, its cap, the tunnel's name
  const { proj, vis, sc } = R, C = RAILTUN, ex = R.ex, ey = R.ey, top = 0.35;
  const quad = (pts, col) => { g.fillStyle = col; g.beginPath(); for (const p of pts) g.lineTo(...proj(...p)); g.closePath(); g.fill(); };
  for (const Pt of U.portals) { const k = Pt.k, o = Pt.out, at = U.P(k, 0); if (!vis({ x0: at[0] - 3, x1: at[0] + 3, y0: at[1] - 3, y1: at[1] + 4 })) continue;
    const back = k - o * C.headT, F = (q, z) => [...U.P(k, q), z], B = (q, z) => [...U.P(back, q), z], nx = U.u[0] * o, ny = U.u[1] * o;
    if ((ex - at[0]) * nx + (ey - at[1]) * ny > 0) { quad([F(-C.head, -U.deep), F(C.head, -U.deep), F(C.head, top), F(-C.head, top)], TUNV.head);
      quad([F(-0.62, -U.deep), F(0.62, -U.deep), F(0.62, -0.12), F(0.45, -0.02), F(-0.45, -0.02), F(-0.62, -0.12)], TUNV.mouth); }
    else quad([B(-C.head, top), B(C.head, top), B(C.head, 0), B(-C.head, 0)], TUNV.headS);
    quad([F(-C.head, top), F(C.head, top), B(C.head, top), B(-C.head, top)], TUNV.headS);
    const [px, py] = proj(...U.P(k, 0), top + 0.15), f1 = Math.max(9, Math.round(sc * 0.16)); g.font = `700 ${f1}px Inter, sans-serif`; g.textAlign = 'center';
    g.fillStyle = 'rgba(20,16,12,0.8)'; const tw = g.measureText(U.name).width; g.fillRect(px - tw / 2 - 4, py - f1 * 0.95, tw + 8, f1 * 1.25); g.fillStyle = TUNV.name;
    g.fillText(U.name, px, py); g.textAlign = 'left'; } }
function tunFlash(R, s2) {   // whoever is on the third rail: blue-white flashes off the cut, flickering with the step — in the light pass at night (s2), on the
  // picture itself by day (no s2: over the actors, layer 2475)
  const fl = (k) => 0.35 + 0.45 * ((W.cycle * 7 + k * 13) % 5) / 4, L = (x, y, z, r, a) => { const [px, py] = R.proj(x, y, z);
    if (s2) { glow(px * s2, py * s2, r * R.sc * s2, [190, 225, 255], a); return; } const rr = r * R.sc * 0.6, gr = g.createRadialGradient(px, py, 0, px, py, rr);
    gr.addColorStop(0, `rgba(225,240,255,${(a * 0.8).toFixed(2)})`); gr.addColorStop(1, 'rgba(140,200,255,0)'); g.fillStyle = gr; g.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); };
  W.peds.forEach((p, k) => { if (p.zap && p.zap.tun && R.vis({ x0: p.x - 3, x1: p.x + 3, y0: p.y - 3, y1: p.y + 3 })) L(p.x, p.y, (p.upZ || 0) + 0.3, 2.2, fl(k)); });
  for (const P of W.players) { const f = P.foot; if (P.zap && f && tunAt(f.x, f.y) && R.vis({ x0: f.x - 3, x1: f.x + 3, y0: f.y - 3, y1: f.y + 3 })) L(f.x, f.y, 0, 2.6, fl(9)); } }
function layer_1165_railtunCut(R) { if (typeof TUNW !== 'undefined' && TUNW) for (const U of TUNS) drawTunCut(R, U); }   // Z305 K2, Z348: the tunnels' open cuts, the third rail
function layer_2475_railtunPortals(R) { if (typeof TUNW !== 'undefined' && TUNW) { for (const U of TUNS) drawTunPortals(R, U); tunFlash(R, 0); } }   // Z305 K2: its portals over the trains, the
// third rail's flashes by day
function layer_5275_railtunFlash(R) { if (typeof TUNW !== 'undefined' && TUNW) tunFlash(R, R.s2); }   // Z305 K2: the third rail's flashes in the light pass
