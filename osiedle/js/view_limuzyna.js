// @furki rank=1912 view
// furki — Z336 limousines drawn (v274d, D1770–D1774; view only: reads W, never writes it). A recipe of view_pojazdy.js's POJDECO (a body profile
// and painted parts from straight above — the sprite cache, the night's lamps, the brake lights, a wreck's charred colours and Z480's dents and
// parts on its own outline, as any M8 row): a long black stretch saloon — the bonnet, the long roof over three side windows of dark tinted glass,
// a chrome strip along each side, a chrome grille and a little flag on the nose. What moves (layer_2012_limuzyna, flat — no perspective, Michał
// 26.12): the chauffeur's black cap behind the windscreen while someone of the town drives it (the host's V.ai, a guest's V.driver). Over a
// passenger thrown out of it his shout (hud_0221_limuzyna, LIMOKRZYK's short line — the host and a player alone; the thief reads the whole of it
// on his feed). The chauffeur's black, the suit's grey (view_zycie.js garnitur), the fur's brown; a line of JAK GRAĆ.
Object.assign(MAT.car, { limo: '#121214' }); if (MAT.ped) Object.assign(MAT.ped, { szofer: '#101014', futro: '#8a6448' });
Object.assign(POJDECO, {
  limo: { farba: '#121214', body: { len: 1, wid: 0.94, ax: [0.14, 0.86], prof: [[0, 0.8], [0.012, 0.93], [0.03, 1], [0.95, 1], [0.985, 0.94], [1, 0.82]],
    ws: [0.2, 0.27, 0.86, 0.76], rw: [0.86, 0.91, 0.76, 0.82], side: [[0.22, 0.4, 0.8, 0.92], [0.42, 0.63, 0.8, 0.92], [0.65, 0.85, 0.8, 0.92]],
    roof: [0.27, 0.86, 0.76, 0.76], head: ['r', 0.004, 0.025, 0.5, 0.86], tail: ['r', 0.975, 0.995, 0.55, 0.88], bump: ['#c8ccd2', 0.016], mirror: 0.22, grille: true,
    gaps: [[0.13, -0.6, 0.13, 0.6], [0.92, -0.6, 0.92, 0.6]] },
    rys: [['linia', 0.04, -0.97, 0.96, -0.97, '#c8ccd2', 0.018], ['linia', 0.04, 0.97, 0.96, 0.97, '#c8ccd2', 0.018], ['rect', 0.005, 0.03, -0.42, 0.42, '#c8ccd2'],
      ['linia', 0.04, 0.6, 0.0, 0.66, '#d8d8d8', 0.012], ['rect', 0.0, 0.025, 0.62, 0.72, '#c8102e'], ['rect', 0.3, 0.84, -0.72, 0.72, '#1a1a1e']] } });
// (the chrome strips, the grille, the flag on its staff, the roof's long black vinyl)
CARBODY.poj_limo = { ...POJDECO.limo.body, deco: 'limo' };
function limoCap(R, V) {   // the chauffeur behind the windscreen (left seat): his black peaked cap, his face under its peak, white gloves on the wheel
  const h = V.st.heading * D2R, pt = (al, ac) => R.proj(V.st.x + Math.sin(h) * al + Math.cos(h) * ac, V.st.y + Math.cos(h) * al - Math.sin(h) * ac, 0);
  const t = V.t.L * (0.5 - 0.235), ac = -V.t.W * 0.2, P = pt(t, ac), F = pt(t + 0.07, ac), r = Math.max(2, R.sc * 0.08);
  g.fillStyle = '#e0b090'; g.beginPath(); g.arc(F[0], F[1], r * 0.7, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#060608'; g.beginPath(); g.arc(P[0], P[1], r, 0, Math.PI * 2); g.fill();
  for (const s of [-1, 1]) { const Q = pt(t + 0.14, ac + s * 0.07); g.fillStyle = '#f4f4f0'; g.fillRect(Q[0] - r * 0.3, Q[1] - r * 0.3, r * 0.6, r * 0.6); } }
function layer_2012_limuzyna(R) {   // the chauffeur at the wheel of a town's limousine
  if (!W || !W.veh) return; const { vx0, vx1, vy0, vy1 } = R;
  for (const V of W.veh) if (V.t && V.t.limo && V.state !== 'wreck' && (V.ai || V.driver) && V.st.x > vx0 - 3 && V.st.x < vx1 + 3 && V.st.y > vy0 - 3 && V.st.y < vy1 + 3)
    limoCap(R, V); }
function hud_0221_limuzyna(c) {   // the thrown-out passenger's shout over his head while he walks off
  if (!W || !W.peds) return; const { X, Y, sc, vx0, vx1, vy0, vy1 } = c; let n = 0;
  g.font = `800 ${Math.max(10, Math.round(0.15 * sc))}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,14,10,0.9)';
  for (const p of W.peds) { const k = p.limoKrzyk; if (!k || W.cycle - k.c > k.t || p.mode === 'dead' || p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1 || n++ > 2) continue;
    const x = X(p.x), y = Y(p.y) - 0.3 * sc - (W.cycle % 30 < 15 ? 0 : 0.03 * sc); g.fillStyle = '#ffd0c0'; g.strokeText(k.napis, x, y); g.fillText(k.napis, x, y); }
  g.textAlign = 'left'; }
function jak_2405_limuzyna() {   // a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof LIMO !== 'object' || !LIMO.on || !MAPCAP.city) return null;
  return { t: 'Limuzyna', d: 'czarna, długa, z szoferem — w Śródmieściu, na Starówce i nad morzem, nocą pod klubem i hotelami; E: szofer wysiada, pasażer '
    + 'w garniturze albo futrze wylatuje i klnie. Ciężka, wolna, skręca szeroko, napęd na tył (scenka „limo-noc”)' }; }
