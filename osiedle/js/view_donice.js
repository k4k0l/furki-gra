// @furki rank=1396 view
// furki — Z350 (zwyp, D480; OWN): the promenade's planters drawn after a lorry or a blast (donice.js). A shoved planter is a box of FIXED and
// view_build.js draws it where it is now; a broken one is out of FIXED — here its rubble where it stood: soil spilt over the paving, splintered
// planks of its box, torn shrubs and flowers, bits of its concrete footing (each piece from the planter's number: the same on every page and for
// the guest, who is told W.dn). On the whole map (M) the legend's line: how the promenade's mouths open. View only — nothing in W is written.
const DNV = { wood: ['#8a6a3a', '#6e5230', '#a07c46'], green: ['#46703a', '#5f8a3e', '#3b5f30'], bloom: ['#d8604a', '#e8c64a'], soil: '#4a3a2a', stone: '#9a948a' };
function dnU(i, k) { let t = (Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 40503)) >>> 0; t ^= t >>> 15; t = Math.imul(t, 2246822519) >>> 0; t ^= t >>> 13;
  return (t >>> 0) / 4294967296; }
function dnRubble(R, F, i) {   // the rubble of planter i over its box (F: where it stood, a lorry's shove included)
  const { proj, sc } = R, cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, hz = F.x1 - F.x0 >= F.y1 - F.y0, L = hz ? F.x1 - F.x0 : F.y1 - F.y0;
  const at = (u, w) => (hz ? [cx + u, cy + w] : [cx + w, cy + u]), poly = (P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
  const n = Math.max(6, Math.round(L * 5));
  for (let k = 0; k < n; k++) { const [x, y] = at((dnU(i, k) - 0.5) * (L + 0.3), (dnU(i, k + 50) - 0.5) * 0.7), r = 0.06 + dnU(i, k + 90) * 0.08;   // the soil, in clods
    g.fillStyle = DNV.soil; g.beginPath(); g.arc(...proj(x, y, 0.01), r * sc, 0, 6.283); g.fill(); }
  for (let k = 0; k < n + 2; k++) { const [x, y] = at((dnU(i, k + 200) - 0.5) * (L + 0.5), (dnU(i, k + 250) - 0.5) * 0.95), a = dnU(i, k + 300) * Math.PI;   // the planks
    const l = 0.08 + dnU(i, k + 350) * 0.16, w = 0.025, f = [Math.cos(a), Math.sin(a)], q = [-f[1], f[0]];
    poly([[l, w], [-l, w], [-l, -w], [l, -w]].map(([u, v]) => proj(x + f[0] * u + q[0] * v, y + f[1] * u + q[1] * v, 0.03)), DNV.wood[k % 3]); }
  for (let k = 0; k < Math.ceil(n / 2); k++) { const [x, y] = at((dnU(i, k + 400) - 0.5) * L, (dnU(i, k + 450) - 0.5) * 0.6), [px, py] = proj(x, y, 0.05);   // shrubs, flowers
    g.fillStyle = DNV.green[k % 3]; g.beginPath(); g.arc(px, py, (0.07 + dnU(i, k + 500) * 0.05) * sc, 0, 6.283); g.fill();
    if (k % 2 === 0) { g.fillStyle = DNV.bloom[(k >> 1) % 2]; g.beginPath(); g.arc(px + 0.03 * sc, py - 0.03 * sc, 0.025 * sc, 0, 6.283); g.fill(); } }
  for (let k = 0; k < 4; k++) { const [x, y] = at((dnU(i, k + 600) - 0.5) * L, (dnU(i, k + 650) - 0.5) * 0.4), s = 0.03 + dnU(i, k + 700) * 0.03;   // the footing's bits
    poly([[s, 0], [0, s * 0.8], [-s, 0], [0, -s * 0.8]].map(([u, v]) => proj(x + u, y + v, 0.03)), DNV.stone); } }
function drawDoniceRubble(R) {
  if (typeof dnList !== 'function' || !W || !W.dn) return; const L = dnList();
  for (let i = 0; i < L.length; i++) { if (!W.dn.br[i]) continue; const F = L[i]; if (R.vis({ x0: F.x0 - 0.6, x1: F.x1 + 0.6, y0: F.y0 - 0.6, y1: F.y1 + 0.6 })) dnRubble(R, F, i); } }
function layer_1810_doniceRubble(R) { drawDoniceRubble(R); }   // Z350: a broken planter's rubble on the paving, under the people and the cars
function hud_2385_donice(c) {   // Z350: the legend's line with the whole map open (M) — how the promenade's mouths open (above the map when no room under it)
  if (typeof miniMode !== 'function' || miniMode() !== 'big' || typeof dnList !== 'function' || !dnList().length) return;
  const t = 'Deptak: na wjazdach ciężkie donice — zwykłe auto się odbije, przesunie je tylko ciężarówka, granat lub rakieta rozbije w gruz (scenka „deptak-donice”)';
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (zwyp2: the legend's next line)
  g.save(); g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3;
  g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#e8c27a'; g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
