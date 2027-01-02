// @furki rank=1403 view
// furki — M5's big reacting things drawn (reag_duze.js DUZE, Z374–Z376, zreag v271, D1310–D1314, OWN): seen from straight above like the
// town's roofs, no perspective (Michał 26.12: figures and props top-down) — a bazaar stall („szczęka”: a corrugated roof, a striped awning,
// its goods on the counter, its seller's head behind it), a kiosk (a cream roof, KIOSK on it, the kioskarka at her window), lying where they went
// over; the scaffolding over the pavement (planks, poles, a green net with its banner) falling across the street, then a heap; the tower crane
// (its mast in the yard, the jib over everything, the counterweight, the hook and its pallet of bricks — the pallet's shadow on the ground shows
// where it will land), the load falling, then a broken pallet; the petrol pumps on their islands, the attendant in his orange vest, burnt
// pumps and the burning pools. View only — nothing in W is written.
const DUZEV = { roof: ['#5f7f9a', '#6f8f62', '#9a6a5a', '#7a7a8a'], awn: ['#c8322a', '#f2ead8'], goods: ['#e8b030', '#3f7d2c', '#d84a2a', '#f2ead8', '#7a4ab0'],
  kiosk: '#e6dcc0', kioskRim: '#8a2a22', wood: '#b8925a', pole: '#9aa3aa', net: 'rgba(60,150,80,0.55)', yellow: '#e8b828', pallet: '#a84a32',
  pump: ['#d8322a', '#f2f2ec'], island: '#9a9a94', vest: '#f07a1a', skin: '#e0b08a', hair: ['#3a2a1e', '#c8c0b0', '#6a4a2a'] };
const dzPt = (R, x, y) => [R.X(x), R.Y(y)];
function dzBox(R, cx, cy, h, hl, hw, fill, edge, du = 0, dv = 0) {   // a box of half sizes hl × hw turned h (its length across h), its middle moved du along, dv to the front
  const a = h * D2R, ux = Math.cos(a), uy = -Math.sin(a), fx = Math.sin(a), fy = Math.cos(a), x = cx + ux * du + fx * dv, y = cy + uy * du + fy * dv;
  const P = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([u, v]) => dzPt(R, x + ux * u + fx * v, y + uy * u + fy * v));
  g.fillStyle = fill; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let k = 1; k < 4; k++) g.lineTo(P[k][0], P[k][1]); g.closePath(); g.fill();
  if (edge) { g.strokeStyle = edge; g.lineWidth = Math.max(1, R.sc * 0.02); g.stroke(); } }
function dzHead(R, x, y, col, hair, vest) {   // a person from above: shoulders, the head, the hair's crown
  const [px, py] = dzPt(R, x, y), s = R.sc; g.fillStyle = vest || col; g.beginPath(); g.ellipse(px, py, 0.085 * s, 0.055 * s, 0, 0, 6.283); g.fill();
  g.fillStyle = DUZEV.skin; g.beginPath(); g.arc(px, py, 0.045 * s, 0, 6.283); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(px, py - 0.008 * s, 0.032 * s, 0, 6.283); g.fill(); }
const dzSeen = (R, S, m = 2) => S.x > R.vx0 - S.hl - m && S.x < R.vx1 + S.hl + m && S.y > R.vy0 - S.hl - m && S.y < R.vy1 + S.hl + m;
function dzStall(R, S, st) {   // a szczęka standing or lying (a: the way it went over)
  const lying = st && st.s === 'lez', h = lying ? st.a + 90 : S.h, dv = lying ? S.hw * 1.2 : 0, roof = DUZEV.roof[S.i % 4];
  if (lying) { g.globalAlpha = 0.9; dzBox(R, S.x, S.y, h, S.hl, S.hw * 0.9, '#3a3c40', '#1c1d20', 0, dv); g.globalAlpha = 1; return; }
  dzBox(R, S.x + 0.04, S.y - 0.04, h, S.hl, S.hw, 'rgba(8,5,3,0.3)');
  dzBox(R, S.x, S.y, h, S.hl, S.hw, roof, '#2a2c30'); for (let k = -3; k <= 3; k++) dzBox(R, S.x, S.y, h, 0.012, S.hw * 0.92, 'rgba(255,255,255,0.18)', null, k * S.hl / 4, 0);
  for (let k = 0; k < 6; k++) dzBox(R, S.x, S.y, h, S.hl / 6, 0.06, DUZEV.awn[k % 2], null, -S.hl + S.hl / 6 * (2 * k + 1), S.hw + 0.05);   // (the striped awning)
  if (!(st && st.lup)) for (let k = 0; k < 5; k++) dzBox(R, S.x, S.y, h, 0.035, 0.03, DUZEV.goods[(k + S.i) % 5], null, -S.hl * 0.7 + k * S.hl * 0.35, S.hw - 0.06);
  if (!(st && st.sp)) { const a = h * D2R; dzHead(R, S.x - Math.sin(a) * 0.08, S.y - Math.cos(a) * 0.08, '#5a4a3a', DUZEV.hair[S.i % 3]); } }
function dzKiosk(R, S, st) {   // a kiosk: a cream box, a red rim, KIOSK on the roof, the window at its front with the kioskarka
  const lying = st && st.s === 'lez', h = lying ? st.a + 90 : S.h, dv = lying ? S.hw * 1.1 : 0;
  dzBox(R, S.x + 0.05, S.y - 0.05, h, S.hl, S.hw, 'rgba(8,5,3,0.3)', null, 0, dv);
  dzBox(R, S.x, S.y, h, S.hl, S.hw, lying ? '#b8ae94' : DUZEV.kiosk, DUZEV.kioskRim, 0, dv);
  dzBox(R, S.x, S.y, h, S.hl * 0.92, 0.05, DUZEV.kioskRim, null, 0, dv + S.hw * 0.55);
  if (!lying) { dzBox(R, S.x, S.y, h, S.hl * 0.6, 0.04, 'rgba(170,215,235,0.9)', null, 0, S.hw - 0.03);
    const [px, py] = dzPt(R, S.x, S.y), fs = Math.max(7, Math.round(R.sc * 0.16)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = DUZEV.kioskRim;
    g.fillText('KIOSK', px, py + fs * 0.35); if (!(st && st.sp)) { const a = h * D2R; dzHead(R, S.x + Math.sin(a) * 0.2, S.y + Math.cos(a) * 0.2, '#a83a5a', DUZEV.hair[1]); } }
  else for (let k = 0; k < 6; k++) { const [px, py] = dzPt(R, S.x + (duzeH(S.x, S.y, 20 + k) - 0.5) * 1.2, S.y + (duzeH(S.x, S.y, 30 + k) - 0.5) * 1.2);
    g.fillStyle = 'rgba(200,235,250,0.8)'; g.fillRect(px, py, Math.max(1, R.sc * 0.03), Math.max(1, R.sc * 0.03)); } }   // (the window's glass on the cobbles)
function dzScaffold(R, S, st) {   // standing: planks over the pavement, poles, the green net with a banner; falling: across the street; fallen: a heap
  const H = DUZE.rows.rusztowanie.wys, age = st && st.s === 'zaw' ? (W.cycle || 0) - st.t : -1, k = age < 0 ? 0 : Math.min(1, age / DUZE.fall), d = S.hw + (H - S.hw) * k;
  if (k >= 1) { dzBox(R, S.x, S.y, S.h, S.hl, H / 2, 'rgba(60,50,40,0.35)', null, 0, H / 2 - S.hw);
    for (let j = 0; j < 9; j++) dzBox(R, S.x, S.y, S.h + (duzeH(S.x, S.y, j) - 0.5) * 30, S.hl * (0.3 + 0.2 * duzeH(S.x, S.y, j + 9)), 0.05, j % 3 ? DUZEV.wood : DUZEV.pole, '#4a3a2a',
      (duzeH(S.x, S.y, j + 18) - 0.5) * S.hl, (duzeH(S.x, S.y, j + 27)) * H - S.hw);
    dzBox(R, S.x, S.y, S.h, S.hl * 0.7, 0.18, DUZEV.net, null, S.hl * 0.1, H * 0.6); return; }
  dzBox(R, S.x, S.y, S.h, S.hl, (d + S.hw) / 2, 'rgba(184,146,90,0.35)', '#6a5030', 0, (d - S.hw) / 2);   // (falling: its top away from its foot)
  for (let j = 0; j < 4; j++) dzBox(R, S.x, S.y, S.h, S.hl, 0.03, DUZEV.wood, null, 0, -S.hw + (d + S.hw) * (j + 0.5) / 4);
  for (let j = 0; j <= 8; j++) for (const v of [-S.hw, d]) dzBox(R, S.x, S.y, S.h, 0.03, 0.03, DUZEV.pole, '#4a4e52', -S.hl + j * S.hl / 4, v);
  dzBox(R, S.x, S.y, S.h, S.hl, 0.06, DUZEV.net, null, 0, -S.hw + 0.04);
  if (k === 0) { const [px, py] = dzPt(R, S.x, S.y), fs = Math.max(7, Math.round(R.sc * 0.13)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center';
    g.fillStyle = '#f2ead8'; g.fillText('BUDOWA — UWAGA', px, py + fs * 0.35); } }
function dzCraneLow(R, S, st) {   // on the ground: the mast's foot, the load's shadow (where it will land), a broken pallet where it fell
  dzBox(R, S.x, S.y, 0, 0.32, 0.32, '#6a6e72', '#2a2c30'); dzBox(R, S.x, S.y, 45, S.hl, S.hl, DUZEV.yellow, '#5a4a10');
  if (st && st.s === 'zrz') { const age = (W.cycle || 0) - st.t; if (age >= DUZE.hook.fall) { dzBox(R, st.x, st.y, 20, 0.34, 0.26, '#6a4a2a', '#2a1a10');
      for (let j = 0; j < 7; j++) dzBox(R, st.x + (duzeH(st.x, st.y, j) - 0.5) * 0.8, st.y + (duzeH(st.x, st.y, j + 7) - 0.5) * 0.6, duzeH(st.x, st.y, j + 14) * 90, 0.06, 0.035, DUZEV.pallet); }
    else { const z = 1 - age / DUZE.hook.fall; dzBox(R, st.x + z * 0.5, st.y - z * 0.5, 0, 0.3, 0.3, `rgba(8,5,3,${0.15 + 0.3 * (1 - z)})`); }
    return; }
  const [hx, hy] = duzeHook(W, S); dzBox(R, hx + 0.5, hy - 0.5, 0, 0.3, 0.3, 'rgba(8,5,3,0.2)'); }
function dzCraneSky(R, S, st) {   // over the roofs: the jib and its counter-jib, the cable's hook, the pallet of bricks (falling: smaller and smaller)
  const [hx, hy] = duzeHook(W, S), dx = hx - S.x, dy = hy - S.y, L = Math.hypot(dx, dy) || 1, ex = S.x + dx / L * (DUZE.hook.R + 0.6), ey = S.y + dy / L * (DUZE.hook.R + 0.6);
  const bx = S.x - dx / L * 2, by = S.y - dy / L * 2, [p0, p1, p2] = [dzPt(R, bx, by), dzPt(R, ex, ey), dzPt(R, S.x, S.y)];
  g.strokeStyle = '#5a4a10'; g.lineWidth = Math.max(3, R.sc * 0.14); g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke();
  g.strokeStyle = DUZEV.yellow; g.lineWidth = Math.max(2, R.sc * 0.1); g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke();
  g.strokeStyle = '#5a4a10'; g.lineWidth = 1; for (let j = 0; j < 14; j++) { const t = j / 14, [qx, qy] = dzPt(R, bx + (ex - bx) * t, by + (ey - by) * t); g.beginPath();
    g.moveTo(qx - R.sc * 0.05, qy - R.sc * 0.05); g.lineTo(qx + R.sc * 0.05, qy + R.sc * 0.05); g.stroke(); }
  dzBox(R, bx, by, Math.atan2(dx, dy) / D2R + 90, 0.32, 0.22, '#8a8a84', '#3a3a38'); g.fillStyle = '#3a6a9a'; g.fillRect(p2[0] - R.sc * 0.12, p2[1] - R.sc * 0.12, R.sc * 0.24, R.sc * 0.24);
  if (st && st.s === 'zrz') { const age = (W.cycle || 0) - st.t; if (age < DUZE.hook.fall) { const z = 1 - age / DUZE.hook.fall;
      dzBox(R, st.x, st.y, 0, 0.26 + 0.1 * z, 0.26 + 0.1 * z, DUZEV.pallet, '#3a1a10'); } return; }
  dzBox(R, hx, hy, 0, 0.3, 0.3, DUZEV.pallet, '#3a1a10'); for (let j = -1; j <= 1; j++) dzBox(R, hx, hy, 0, 0.3, 0.012, 'rgba(240,220,200,0.5)', null, 0, j * 0.1);
  g.fillStyle = '#1c1d20'; const [kx, ky] = dzPt(R, hx, hy); g.beginPath(); g.arc(kx, ky, Math.max(1.5, R.sc * 0.04), 0, 6.283); g.fill(); }
function dzPump(R, S, st) {   // a pump on its island; blown: a black twisted stump on a scorched island
  const bum = st && st.s === 'bum'; dzBox(R, S.x, S.y, S.h, 0.24, 0.13, bum ? '#3a3632' : DUZEV.island, '#4a4a46');
  if (bum) { dzBox(R, S.x, S.y, S.h + 25, S.hl * 0.8, S.hw * 0.7, '#1c1a18'); return; }
  dzBox(R, S.x, S.y, S.h, S.hl, S.hw, DUZEV.pump[0], '#5a1a14'); dzBox(R, S.x, S.y, S.h, S.hl * 0.8, S.hw * 0.35, DUZEV.pump[1], null, 0, 0);
  if (st && st.f) { const [px, py] = dzPt(R, S.x, S.y); g.fillStyle = `rgba(255,${120 + ((W.cycle || 0) % 4) * 30},40,0.8)`; g.beginPath(); g.arc(px, py, R.sc * 0.18, 0, 6.283); g.fill(); }
  if (S.o.n === 0) { const [px, py] = dzPt(R, S.x, S.y - 0.8), fs = Math.max(7, Math.round(R.sc * 0.14)); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center';
    g.fillStyle = '#1d3a52'; g.fillRect(px - fs * 2.2, py - fs * 0.8, fs * 4.4, fs * 1.2); g.fillStyle = '#ffd84a'; g.fillText('PALIWO', px, py + fs * 0.2);
    if (!(W.duze && W.duze.prac)) { const [ax, ay] = duzeAttAt(S); dzHead(R, ax, ay, DUZEV.vest, DUZEV.hair[0], DUZEV.vest); } } }
function dzPools(R) {   // the burning pools: flickering tongues, a pure function of the step
  const T = W.duze; if (!T) return; const t = W.cycle || 0;
  for (const [x, y, r, t0] of T.ogien) { const age = t - t0, k = Math.max(0, 1 - age / DUZE.pool.life); if (k <= 0) continue; const [px, py] = dzPt(R, x, y);
    g.fillStyle = 'rgba(20,14,8,0.55)'; g.beginPath(); g.arc(px, py, r * R.sc * 1.1, 0, 6.283); g.fill();
    for (let j = 0; j < 9; j++) { const a = j * 0.7 + t * 0.21 * (j % 2 ? 1 : -1), d = r * (0.2 + 0.7 * duzeH(x, y, j)), f = 0.5 + 0.5 * Math.sin(t * 0.6 + j);
      g.fillStyle = j % 3 ? `rgba(255,${130 + Math.round(f * 90)},30,${0.55 * k})` : `rgba(255,230,120,${0.6 * k})`; g.beginPath();
      g.arc(px + Math.sin(a) * d * R.sc, py + Math.cos(a) * d * R.sc, R.sc * (0.12 + 0.14 * f) * (0.4 + 0.6 * k), 0, 6.283); g.fill(); } } }
const DUZEPROPV = {   // reakcja.js view's drawReagProp: the bits (in their own frame, turned to q.h)
  deska: (R, q, r) => { g.fillStyle = DUZEV.wood; g.fillRect(-r * 0.3, -r * 1.6, r * 0.6, r * 3.2); g.strokeStyle = '#6a5030'; g.lineWidth = 1; g.strokeRect(-r * 0.3, -r * 1.6, r * 0.6, r * 3.2); },
  rura: (R, q, r) => { g.fillStyle = DUZEV.pole; g.fillRect(-r * 0.18, -r * 2, r * 0.36, r * 4); },
  cegla: (R, q, r) => { g.fillStyle = DUZEV.pallet; g.fillRect(-r * 1.1, -r * 0.6, r * 2.2, r * 1.2); } };
function drawDuze(R, hi) {   // under the actors (hi false): the lying stalls, the islands, the crane's foot and shadows; over them: the rest
  for (const S of duzeFix()) { if (!dzSeen(R, S, S.k === 'dzwig' ? DUZE.hook.R + 1 : 2)) continue; const st = duzeStan(W, S);
    if (S.k === 'szczeka' && hi === !(st && st.s === 'lez')) dzStall(R, S, st); if (S.k === 'kiosk' && hi === !(st && st.s === 'lez')) dzKiosk(R, S, st);
    if (S.k === 'dystrybutor' && !hi) dzPump(R, S, st); if (S.k === 'rusztowanie' && hi) dzScaffold(R, S, st); if (S.k === 'dzwig' && !hi) dzCraneLow(R, S, st); }
  if (hi) dzPools(R); }
function jak_2395_duze() {   // zmapa (D924): a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof DUZE !== 'object' || !DUZE.on || !duzeFix().length) return null;
  return { t: 'Bazar, budowa, stacja benzynowa', d: 'na rynku Starówki szczęki i kioski: przewróć autem albo pięściami — kasa i towar na bruk, sprzedawca '
    + 'bije albo dzwoni na policję; przy cementowni rusztowanie nad chodnikiem wali się po uderzeniu, dźwig zrzuca ładunek (strzał w maszt); '
    + 'przy myjni dystrybutory wybuchają (scenki „reag-bazar”, „reag-kiosk”, „reag-rusztowanie”, „reag-dzwig”, „reag-stacja”)' }; }
// A1-lite: this module's draw layers (render.js finds them by rank)
function layer_1976_duzeLow(R) { if (typeof DUZE === 'object' && DUZE.on) drawDuze(R, false); }   // Z374–Z376: islands, lying stalls, the crane's foot, shadows
function layer_2021_duzeHigh(R) { if (typeof DUZE === 'object' && DUZE.on) drawDuze(R, true); }   // Z374–Z376: stalls, kiosks, sellers, scaffolding, fire
function layer_3421_duzeSky(R) { if (typeof DUZE === 'object' && DUZE.on) for (const S of duzeFix()) if (S.k === 'dzwig' && dzSeen(R, S, DUZE.hook.R + 3)) dzCraneSky(R, S, duzeStan(W, S)); }
