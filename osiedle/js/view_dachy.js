// @furki rank=1913 view
// furki — Z519 drawn (dachy.js; v281p, D2697–D2699; view only: reads W, writes nothing of it).
//   layer_3012_dachy — the rare loot still up on its roof, at the roof's height: a weapon's own icon (view_wicons.js) or a card, both in a slow
//     golden glow (a roof seen from the street shows one, by day and at night); and the fire escapes' feet near you on foot: a small amber arrow
//     up on the pavement (within DACHV.stopa b — no clutter further off).
//   layer_3014_dachy — the fall: a player's puppet (solo, split screen) drawn from its seven points at their heights (the roof's perspective: proj
//     at z, as the one on the roof is drawn — not Z425's flat ground puppet, its points are storeys up), the shadow on the ground under it; in a
//     network room (no puppet, D527) the same figure from the fall itself — turning over and over by its step, the arms flailing — so every
//     screen shows the somersault; after the landing the puppet lies as his body (view_actors.js hides his own figure while dachPup is his).
//   jak_2383_dachy — the JAK GRAĆ row: up the fire escapes, the loot, the jump.
const DACHV = { stopa: 4, glow: 46, pose: [[0, 0], [0.12, 0], [0.195, 0], [0.07, -0.11], [0.07, 0.11], [-0.15, -0.045], [-0.15, 0.045]] };   // (pose: along, aside — b)
function layer_3012_dachy(R) { if (typeof DACHY === 'object' && DACHY.on && W) { dachLupRys(R); dachStopy(R); } }
function layer_3014_dachy(R) { if (typeof DACHY === 'object' && DACHY.on && W) dachSpadRys(R); }
function dachLupRys(R) {   // the loot left on the roofs in view
  const { proj, sc, E, vx0, vx1, vy0, vy1 } = R;
  for (const q of dachSloty(W)) { if (dachWziety(W, q.i) != null || q.x < vx0 - 1 || q.x > vx1 + 1 || q.y < vy0 - 1 || q.y > vy1 + 1) continue;
    const [x, y] = proj(q.x, q.y, q.z), s = Math.max(4, sc * persS(E, q.z) * (q.k === 'bron' ? 0.11 : 0.16)), ph = ((W.cycle + q.i * 11) % DACHV.glow) / DACHV.glow, a = 0.45 + 0.2 * Math.sin(ph * 6.283);
    const gr = g.createRadialGradient ? g.createRadialGradient(x, y, 0, x, y, s * 2.2) : null;
    if (gr) { gr.addColorStop(0, `rgba(255,214,90,${a})`); gr.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gr; } else g.fillStyle = `rgba(255,214,90,${a * 0.5})`;
    g.beginPath(); g.arc(x, y, s * 2.2, 0, 6.283); g.fill();
    if (q.k === 'bron' && typeof drawWItem === 'function' && drawWItem(g, q.type, x, y, s, W.cycle)) continue;
    if (q.k === 'bron') { g.fillStyle = '#e8e2d0'; g.fillRect(x - s * 0.6, y - s * 0.18, s * 1.2, s * 0.36); continue; }
    g.save(); g.translate(x, y); g.rotate(-0.25 + 0.08 * Math.sin(ph * 6.283)); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-s * 0.42 + s * 0.12, -s * 0.6 + s * 0.12, s * 0.84, s * 1.2);
    g.fillStyle = '#f4ecd8'; g.fillRect(-s * 0.42, -s * 0.6, s * 0.84, s * 1.2); g.strokeStyle = '#b8282a'; g.lineWidth = Math.max(1, s * 0.08); g.strokeRect(-s * 0.36, -s * 0.54, s * 0.72, s * 1.08);
    g.fillStyle = '#b8282a'; g.font = `900 ${Math.max(7, Math.round(s * 0.7))}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♠', 0, s * 0.04);
    g.restore(); } }
function dachStopy(R) {   // the fire escapes' feet near you on foot: a small amber arrow up
  const P = VP(), f = P && P.foot; if (!f || f.roof || f.stair || f.fall || P.dead > 0 || typeof PPOZ !== 'object') return; const { proj, sc } = R, b = DACHV.stopa;
  for (const L of PPOZ.ladders) { const dx = L.base.x - f.x, dy = L.base.y - f.y; if (Math.abs(dx) > b || Math.abs(dy) > b) continue;
    const [x, y] = proj(L.base.x, L.base.y, 0), s = Math.max(7, sc * 0.26), k = 0.6 + 0.4 * Math.sin(W.cycle * 0.25), o = Math.sign(L.base.x - L.wall.x) * s * 1.5;
    g.globalAlpha = 0.55 + 0.35 * k; g.fillStyle = '#ffb347'; g.strokeStyle = '#1a120c'; g.lineWidth = Math.max(1, s * 0.12);
    g.beginPath(); g.moveTo(x + o, y - s * 0.8); g.lineTo(x + o + s * 0.5, y); g.lineTo(x + o + s * 0.18, y); g.lineTo(x + o + s * 0.18, y + s * 0.6); g.lineTo(x + o - s * 0.18, y + s * 0.6);
    g.lineTo(x + o - s * 0.18, y); g.lineTo(x + o - s * 0.5, y); g.closePath(); g.stroke(); g.fill(); g.globalAlpha = 1; } }
function dachPose(f, F, al) {   // a network room's fall (no puppet): the seven points as a pure function of the fall — over and over, the arms flailing
  const t = Math.min(F.T, F.t + al), q = t / F.T, ux = F.ux ?? Math.sin(f.heading * D2R), uy = F.uy ?? Math.cos(f.heading * D2R), th = t * DACHY.spin * 0.8;
  const hh = F.h * (1 - q * q) + DACHY.z0 * (1 - q), cx = f.x - ux * DACHY.od * (1 - q), cy = f.y - uy * DACHY.od * (1 - q), c = Math.cos(th), s = Math.sin(th);
  return DACHV.pose.map(([u, w], i) => { const ww = i === 3 || i === 4 ? w * (1 + 0.5 * Math.sin(t * 0.9 + i)) : w, uu = u * c, z = hh - u * s;
    return [cx + ux * uu - uy * ww, cy + uy * uu + ux * ww, Math.max(0, z)]; }); }
function dachSpadRys(R) {   // every player falling or lying as a fall's puppet
  const { alpha } = R, al = alpha ?? 1;
  for (const Q of W.players) { const f = Q.foot; if (!f) continue; const pup = dachPup(W, Q), col = Q === VP() ? '#ffd08a' : Q.col && MAT.ped[Q.col] ? MAT.ped[Q.col] : '#ffb070';
    if (pup) { const lp = (a, b) => a + (b - a) * al; dachFigura(R, [0, 1, 2, 3, 4, 5, 6].map((i) => [lp(pup.px[i], pup.x[i]), lp(pup.py[i], pup.y[i]), lp(pup.pz[i], pup.z[i])]), col, Q);
      continue; }
    if (f.fall && f.fall.dach) dachFigura(R, dachPose(f, f.fall, al), col, Q); } }
function dachFigura(R, pts, col, Q) {   // the seven points drawn as the puppets are (view_ragsim.js: torso and arms in his colour, legs dark, the head a ball)
  const { proj, sc, E, vx0, vx1, vy0, vy1 } = R; if (pts[0][0] < vx0 - 2 || pts[0][0] > vx1 + 2 || pts[0][1] < vy0 - 2 || pts[0][1] > vy1 + 2) return;
  const zz = pts.reduce((s, p) => s + p[2], 0) / 7, k = sc * persS(E, zz), S = pts.map(([x, y, z]) => proj(x, y, z)), [gx, gy] = proj(pts[0][0], pts[0][1], 0);
  g.fillStyle = `rgba(14,10,6,${Math.max(0.12, 0.35 - zz * 0.05)})`; g.beginPath(); g.ellipse(gx, gy, sc * 0.16, sc * 0.09, 0, 0, 6.283); g.fill();   // (his shadow below)
  if (Q.dead > 0 && zz < 0.1) { g.fillStyle = MAT.blood; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(S[0][0], S[0][1], 0.24 * k, 0.15 * k, 0.4, 0, 6.283); g.fill(); g.globalAlpha = 1; }
  const W2 = typeof FIGW === 'object' ? FIGW : { torso: 0.085, limb: 0.04, head: 0.048, leg: '#2e2a26' }; g.lineCap = 'round';
  for (let l = 0; l < 6; l++) { const [a, b] = RAGLINK[l]; g.strokeStyle = l >= 4 ? W2.leg : col; g.lineWidth = Math.max(1.5, (l === 0 ? W2.torso : W2.limb) * k);
    g.beginPath(); g.moveTo(S[a][0], S[a][1]); g.lineTo(S[b][0], S[b][1]); g.stroke(); }
  g.fillStyle = MAT.inkDark; g.beginPath(); g.arc(S[2][0], S[2][1], Math.max(2, W2.head * k), 0, 6.283); g.fill(); g.lineCap = 'butt';
  if (Q === VP() && zz > 0.3) { g.strokeStyle = '#ffd08a'; g.lineWidth = 1.5; g.beginPath(); g.arc(S[0][0], S[0][1], 0.24 * k, 0, 6.283); g.stroke(); } }
function jak_2383_dachy() {   // zmapa (D924): a row of JAK GRAĆ → CO JEST W GRZE
  if (typeof DACHY !== 'object' || !DACHY.on || typeof W !== 'object' || !W) return null; const n = typeof PPOZ === 'object' ? PPOZ.ladders.length : 0; if (!n) return null;
  const L = dachSloty(W), left = L.filter((q) => dachWziety(W, q.i) == null).length;
  return { t: 'Dachy', d: `na dach wejdziesz schodami przeciwpożarowymi (${n} w mieście; idź w nie strzałką, u stóp bursztynowa strzałka); na niektórych dachach leży rzadka broń `
    + `albo karta (${left} z ${L.length}); spacja przy krawędzi dachu — skok: z 2–3 pięter przeżyjesz poobijany, z 4 już nie (scenki „dach-wejscie”, „dach-lup”, „dach-skok”)`
    + (typeof DACHRZ === 'object' && DACHRZ.on ? '; na dachach dymiące kominy, klimatyzatory (zieją parą albo wieją), stare puszki, gdzieniegdzie leżak — komin i klimatyzator trzeba obejść (scenki „dach-rzeczy”, „dach-lezak”)' : '') }; }   // (v281q, D2715)
