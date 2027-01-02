// @furki rank=1402 view
// furki — Z385 (gałąź zsz2, D820–D823, OWN): the aquapark's slide drawn (zjezdzalnia.js: the tower, its stairs, the chute). The tower: a box of
// white and blue tiles with a railing round its top and a board ZJEŻDŻALNIA (view_build.js, among the buildings; its stairs are the fire
// escapes' — drawLadder); the chute: a yellow tube with a blue rim on steel legs, in its arc from the top out over the bay (after the
// buildings — nothing tall stands by it on the beach), the people sliding in it (a player in it: view_hud.js drawUp, at his height); the
// splash where one lands: a ring of foam spreading on the water and drops thrown up. On the map: its plot and name (view_miejsce.js, LMBOARD);
// a line of the legend.
const ZJV = { tile: ['#eef3f6', '#4f9fd4'], top: '#d9e7ee', rail: '#e8edf0', tube: '#f2c238', tubeIn: '#ffe9a0', rim: '#2f7fbf', leg: '#8b949c', foam: 'rgba(240,250,255,', sign: '#1f5f9a' };
if (typeof MIEJSCEV === 'object') { MIEJSCEV.mini.aquapark = '#2f86c8'; MIEJSCEV.miniInk.aquapark = '#bfe6ff'; }   // (the map: its plot blue, its name light blue)
function drawZjWieza(R, F, prism) {   // view_build.js: the tower — tiled walls, the railing round its top, the board on its south wall
  const { proj, sc } = R, H = F.h || 3; prism(F, 0, H, ZJV.tile[1], ZJV.top);
  const ring = (z) => [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]].map(([x, y]) => proj(x, y, z));
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = Math.max(1, sc * 0.03);   // (white bands of tiles round it, a storey apart)
  for (let z = 0.5; z < H; z += 1) { const r = ring(z); g.beginPath(); r.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); }
  const top = ring(H), rail = ring(H + 0.35); g.strokeStyle = ZJV.rail; g.lineWidth = Math.max(1, sc * 0.025); g.beginPath();
  rail.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); for (let i = 0; i < 4; i++) { g.moveTo(...top[i]); g.lineTo(...rail[i]); } g.stroke();
  if (sc > 18) { const [px, py] = proj((F.x0 + F.x1) / 2, F.y0, H - 0.4), fs = Math.max(8, Math.round(0.2 * sc)); g.save(); g.font = `900 ${fs}px Inter, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText('ZJEŻDŻALNIA').width + fs * 0.6; g.fillStyle = ZJV.sign; g.fillRect(px - w / 2, py - fs * 0.7, w, fs * 1.4);
    g.fillStyle = '#ffffff'; g.fillText('ZJEŻDŻALNIA', px, py); g.restore(); } }
function zjvTube(R, Z) {   // the chute: its legs, then the tube (a dark rim, the yellow, a light inside line) from the top to its lip
  const { proj, sc, E } = R, A = Z.path, pts = A.map((q) => proj(q.x, q.y, q.z)), w = (z) => Math.max(2, 0.3 * sc * persS(E, z));
  g.strokeStyle = ZJV.leg; g.lineWidth = Math.max(1.5, sc * 0.05);
  for (let k = 1; k < A.length - 1; k++) { const q = A[k]; g.beginPath(); g.moveTo(...proj(q.x, q.y, 0)); g.lineTo(...pts[k]); g.stroke(); }   // (steel legs to the sand, the sea floor)
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [col, k] of [[ZJV.rim, 1], [ZJV.tube, 0.78], [ZJV.tubeIn, 0.3]]) for (let i = 1; i < pts.length; i++) {
    g.strokeStyle = col; g.lineWidth = w((A[i].z + A[i - 1].z) / 2) * k; g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); }
  g.lineCap = 'butt'; g.lineJoin = 'miter'; }
function zjvKids(R) {   // the people on the stairs, the top, in the chute, in the air — over the tube (their level p.upZ; a guest's from the ped rows)
  const { proj, sc, E, vis } = R;
  for (const p of W.peds) { if (p.mode !== 'zjazd' || p.upZ == null || !vis({ x0: p.x - 1, x1: p.x + 1, y0: p.y - 1, y1: p.y + 1 })) continue;
    const [px, py] = proj(p.x, p.y, p.upZ), s = sc * persS(E, p.upZ); if (typeof ludUpPed === 'function' && ludUpPed(p, W.peds.indexOf(p), px, py, s)) continue;   // Z521
    g.save(); g.translate(px, py); g.rotate((p.h || 0) * D2R);
    g.fillStyle = MAT.ped[p.col] || MAT.ped.p1; g.beginPath(); g.ellipse(0, 0, 0.08 * s, 0.06 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8b48a'; g.beginPath(); g.arc(0, -0.05 * s, 0.035 * s, 0, Math.PI * 2); g.fill(); g.restore(); } }
function zjvSplash(R) {   // where one landed: a ring of foam spreading, drops thrown up and falling back (W.zjPlusk — the guest's from its key zj)
  const { proj, sc, X, Y } = R, T = ZJEZD.plusk, t0 = W.cycle - 1 + (R.alpha ?? 1);
  for (const [x, y, c] of W.zjPlusk || []) { const a = t0 - c; if (a < 0 || a > T) continue; const k = a / T;
    for (const [r0, al] of [[0.15, 0.85], [0.35, 0.5]]) { g.strokeStyle = ZJV.foam + (al * (1 - k)).toFixed(2) + ')'; g.lineWidth = Math.max(1, sc * 0.05 * (1 - k));
      g.beginPath(); g.ellipse(X(x), Y(y), (r0 + 0.9 * k) * sc, (r0 + 0.9 * k) * sc * 0.75, 0, 0, Math.PI * 2); g.stroke(); }
    if (a < 22) for (let j = 0; j < 10; j++) { const an = j * 0.628 + c, v = 0.03 + 0.02 * ((j * 7) % 3), z = Math.max(0, 0.16 * a - 0.008 * a * a) * (0.6 + 0.1 * (j % 4));
      const [px, py] = proj(x + Math.sin(an) * v * a, y + Math.cos(an) * v * a, z); g.fillStyle = ZJV.foam + '0.9)'; g.fillRect(px - 1.5, py - 1.5, 3, 3); } } }
function layer_3040_zjRynna(R) {   // Z385: the chute, the people in it, the splashes — after the buildings
  if (!ZJ.length) return; for (const Z of ZJ) { const [x0, x1] = [Math.min(...Z.path.map((q) => q.x)) - 1, Math.max(...Z.path.map((q) => q.x)) + 1];
    if (R.vis({ x0, x1, y0: Z.F.y0 - 4, y1: Z.F.y1 + 4 })) zjvTube(R, Z); }
  zjvKids(R); zjvSplash(R); }
function jak_2388_zjezd() {   // zmapa (D924): was a line under the whole map (zsz2) — now a row of JAK GRAĆ; the place itself: view_mapa_dane.js aquapark
  if (!ZJ.length) return null;
  return { t: 'Zjeżdżalnia', d: 'na plaży wieża aquaparku — schodami na górę, na wschód do rynny, zjazd i plusk do zatoki; dzieciaki też zjeżdżają (scenka „aquapark-zjazd”)' }; }
