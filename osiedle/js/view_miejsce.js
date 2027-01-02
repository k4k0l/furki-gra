// @furki rank=1399 view
// furki — Z366 (D600, D601, OWN): the big places drawn (miejsce.js: where they are) — the car park's asphalt darker downhill (it slopes: a
// trolley let go runs down it), its bays' white lines, arrows painted down the slope, the trolleys' corral rails; on the building's roof edge
// over its doors the place's name on a big sign (lit at night); on the map — the corner one and the whole board — its building, its car park and
// its name (CENTRUM HANDLOWE), the bouncy castles' marks; D726: the board's stadium, funfair and club (latka_miejsca.js LMBOARD) too. The
// building itself and its shop front are view_build.js's (a box of FIXED with a front).
const MIEJSCEV = { asph: ['#4d4c4a', '#3e3d3b'], line: 'rgba(236,232,220,0.85)', rail: '#9aa3ad', sign: '#20304a', lit: '#ffe9a8', ink: '#f2ead8',
  mini: { stadion: '#4f8a46', boisko: '#4f8a46', wesole_miasteczko: '#c89a5a', klub: '#5a2a5a' },
  miniInk: { stadion: '#b8f0a8', boisko: '#b8f0a8', wesole_miasteczko: '#ffd890', klub: '#ffb0f0' } };   // (D726; Z516: the pitch where the stadium stood)
function drawMiejsceGround(R) {   // under everything standing: the car park, its bays and slope, the corral's rails
  const { X, Y, sc } = R;
  for (const M of MIEJSCA) { const [x0, x1, y0, y1] = M.parking; if (x1 < R.vx0 - 1 || x0 > R.vx1 + 1 || y1 < R.vy0 - 1 || y0 > R.vy1 + 1) continue;
    const gx = M.spad[0], gy = M.spad[1], G = g.createLinearGradient(X(gx > 0 ? x0 : x1), Y(gy > 0 ? y0 : y1), X(gx > 0 ? x1 : x0), Y(gy > 0 ? y1 : y0));
    G.addColorStop(0, MIEJSCEV.asph[0]); G.addColorStop(1, MIEJSCEV.asph[1]); g.fillStyle = G; g.fillRect(X(x0), Y(y1), (x1 - x0) * sc, (y1 - y0) * sc);   // (darker downhill)
    g.strokeStyle = MIEJSCEV.line; g.lineWidth = Math.max(1, 0.03 * sc); g.beginPath();
    for (const [bx, by, h] of M.bays) { const along = h % 180 === 0, hw = MIEJSCE.bay / 2, hd = MIEJSCE.depth / 2;   // (a bay's two side lines)
      if (along) for (const s of [-1, 1]) { g.moveTo(X(bx + s * hw), Y(by - hd)); g.lineTo(X(bx + s * hw), Y(by + hd)); }
      else for (const s of [-1, 1]) { g.moveTo(X(bx - hd), Y(by + s * hw)); g.lineTo(X(bx + hd), Y(by + s * hw)); } }
    g.stroke();
    const L = Math.hypot(gx, gy) || 1, ux = gx / L, uy = gy / L, a = Math.atan2(ux, -uy);   // the painted arrows: down the slope, on the aisles' line
    for (const [fx, fy] of [[0.25, 0.25], [0.6, 0.25], [0.25, 0.83], [0.6, 0.83]]) { const cx = x0 + (x1 - x0) * fx, cy = y0 + (y1 - y0) * fy;
      g.save(); g.translate(X(cx), Y(cy)); g.rotate(a); g.fillStyle = 'rgba(236,232,220,0.55)'; const s = 0.3 * sc;
      g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.6, 0); g.lineTo(s * 0.2, 0); g.lineTo(s * 0.2, s); g.lineTo(-s * 0.2, s); g.lineTo(-s * 0.2, 0); g.lineTo(-s * 0.6, 0); g.closePath(); g.fill();
      g.restore(); }
    const [cx0, cy0, cy1] = M.zagroda; g.strokeStyle = MIEJSCEV.rail; g.lineWidth = Math.max(1.5, 0.04 * sc); g.strokeRect(X(cx0 - 0.25), Y(cy1 + 0.05), 0.92 * sc, (cy1 - cy0 + 0.1) * sc);
    if (sc > 30) { g.font = `700 ${Math.round(0.16 * sc)}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = MIEJSCEV.line; g.fillText('WÓZKI', X(cx0 + 0.21), Y(cy1 + 0.18)); } } }
function drawMiejsceSign(R) {   // over the buildings: the name on the roof by the doors' edge (lit at night)
  const { proj, sc } = R;
  for (const M of MIEJSCA) { const F = FIXED.find((B) => B.miejsce === M.id); if (!F || F.x1 < R.vx0 - 4 || F.x0 > R.vx1 + 4 || F.y1 < R.vy0 - 4 || F.y0 > R.vy1 + 4) continue;
    const h = F.h || F.hFix || 2, side = M.wejscie, ex = side === 'W' ? F.x0 + 2.4 : side === 'E' ? F.x1 - 2.4 : M.mid[0], ey = side === 'S' ? F.y0 + 2.4 : side === 'N' ? F.y1 - 2.4 : M.mid[1];   // (on the roof, by the doors' edge)
    const [px, py] = proj(ex, ey, h + 0.6), f = sc * persS(PERSP.E, h + 0.6), t = M.nazwa.toUpperCase(), fs = Math.max(9, Math.round(0.42 * f)), night = (R.dk || 0) > 0.35;
    g.save(); g.font = `900 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width + fs;
    g.fillStyle = MIEJSCEV.sign; g.fillRect(px - w / 2, py - fs * 0.75, w, fs * 1.5);
    if (night) { g.shadowColor = MIEJSCEV.lit; g.shadowBlur = fs * 0.8; } g.fillStyle = night ? MIEJSCEV.lit : MIEJSCEV.ink; g.fillText(t, px, py); g.restore(); } }
function miniMiejsce(pt, r, ok, big) {   // view_minimap.js: the place on the map — its building, its car park, its name; the castles
  const taken = big ? null : [];   // v282 (D2835): the corner map's names placed so far (a phone's: none on another — miejsceName)
  for (const M of MIEJSCA) { const [x0, x1, y0, y1] = M.parking, [b0, b1, c0, c1] = M.budynek, a = pt(x0, y1), b = pt(x1, y0), A = pt(b0, c1), B = pt(b1, c0);
    if (!ok(a) && !ok(B)) continue; g.fillStyle = 'rgba(80,80,84,0.9)'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    g.fillStyle = '#7fa8c8'; g.fillRect(A[0], A[1], B[0] - A[0], B[1] - A[1]); g.strokeStyle = '#f2ead8'; g.lineWidth = 1.5; g.strokeRect(A[0], A[1], B[0] - A[0], B[1] - A[1]);
    if (big && typeof MAPA === 'object' && MAPA.on) continue;   // (zmapa: on the whole map its name is placed with the other words — view_mapa_rys.js)
    const m = pt((x0 + b1) / 2, Math.max(y1, c1) + 1.5), fs = miejsceFs(Math.max(9, Math.round(r * (big ? 3.4 : 2.6)))), t = big ? `${M.T.mapa} HANDLOWE — ${M.nazwa}` : M.T.mapa;
    g.save(); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = '#9ad0e8';
    miejsceName(t, m[0], m[1], 'center', big, fs, taken); g.restore(); }
  if (typeof LMBOARD !== 'undefined') for (const P of LMBOARD) { const [x0, x1, y0, y1] = P.rect, a = pt(x0, y1), b = pt(x1, y0); if (!ok(a) && !ok(b)) continue;   // D726
    g.fillStyle = MIEJSCEV.mini[P.k] || '#c8a8e8'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.strokeStyle = '#f2ead8'; g.lineWidth = 1.5;
    g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    if (big && typeof MAPA === 'object' && MAPA.on) continue;   // (zmapa: as the mall's)
    const east = P.T.mapaBok === 'E', fs = miejsceFs(Math.max(9, Math.round(r * (big ? 3.4 : 2.6) * (east ? 0.8 : 1)))), t = big && !east ? `${P.T.mapa} — ${P.nazwa}` : P.T.mapa;
    // (Z385: a row's mapaBok 'E' — its short name east of its plot over the water, a little above its middle: between the stadium's name and the funfair's)
    const m = east ? pt(x1 + 0.8, y1 + 1) : pt((x0 + x1) / 2, y1 + 1.5); g.save(); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = east ? 'left' : 'center';
    if (east) g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.fillStyle = MIEJSCEV.miniInk[P.k] || '#e8d0ff';
    miejsceName(t, m[0], m[1], east ? 'left' : 'center', big, fs, taken); g.restore(); }   // (the stadium, the funfair,
  // the club: their plot and name — findable on M)
  if (!big || typeof reagFix !== 'function' || !REAG.on) return;
  for (const S of reagFix()) { if (S.k !== 'zamek_dmuchany') continue; const p = pt(S.x, S.y); if (!ok(p)) continue;
    g.fillStyle = '#e03a3a'; g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); g.fillStyle = '#f0c030'; g.fillRect(p[0] - r * 0.5, p[1] - r * 1.6, r, r * 0.7); } }
const miejsceFs = (px) => (typeof ukladPx === 'function' ? ukladPx(px) : px);   // v274j (D1830): a phone's corner map names 13 CSS px at least
function miejsceName(t, x, y, al, big, fs, taken) {   // a corner map's name: v274j (D1816 item 7) on a phone inside the map, not cut at its edge („WESOŁE MIA…”) —
  // shifted in, a name wider than the map in two lines (its 13 px kept). v282 (D2835, the review of the phone's corner map: BOISKO, ZJEŻDŻALNIA
  // and WESOŁE MIASTECZKO on one another): as the whole map's words (view_mapa_rys.js mapaLabels) a phone's name is tried at its place, then
  // above, below, further above and below, and dropped when each would lie on a name already placed (nothing is lost: the whole map names it)
  const v = typeof MINI === 'object' && MINI ? MINI.v : null, mob = !big && !!v && typeof ukladMob === 'function' && ukladMob();
  const L = mob && g.measureText(t).width > v.w - 6 && / /.test(t) ? [t.slice(0, t.lastIndexOf(' ')), t.slice(t.lastIndexOf(' ') + 1)] : [t];
  const P = L.map((q, i) => { let X = x; const tw = g.measureText(q).width;
    if (mob) { const lo = v.x0 + 3 + (al === 'left' ? 0 : tw / 2), hi = v.x0 + v.w - 3 - (al === 'left' ? tw : tw / 2); X = hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, x)); }
    return { q, X, tw, Y: y + (i - (L.length - 1) / 2) * fs * 1.05 }; });
  let dy = 0;
  if (mob && taken) { const box = (d) => { const x0 = Math.min(...P.map((p) => (al === 'left' ? p.X : p.X - p.tw / 2))), w = Math.max(...P.map((p) => p.tw)) + 4;
      const top = Math.min(...P.map((p) => p.Y)) + d - fs * (g.textBaseline === 'middle' ? 0.55 : 0.9); return { x0: x0 - 2, y0: top, w, h: L.length * fs * 1.05 }; };
    const hit = (a, b) => a.x0 < b.x0 + b.w && b.x0 < a.x0 + a.w && a.y0 < b.y0 + b.h && b.y0 < a.y0 + a.h;
    const d = [0, -1.15, 1.15, -2.3, 2.3].map((k) => k * fs * L.length).find((k) => !taken.some((b) => hit(b, box(k))));
    if (d == null) return; dy = d; taken.push(box(d)); }
  for (const p of P) { g.strokeText(p.q, p.X, p.Y + dy); g.fillText(p.q, p.X, p.Y + dy); } }
// A1-lite: this module's draw layers
function layer_1060_miejsceGround(R) { if (MIEJSCA.length) drawMiejsceGround(R); }   // Z366: the car park under everything standing
function layer_3020_miejsceSign(R) { if (MIEJSCA.length && !((R.dk || 0) > 0.35)) drawMiejsceSign(R); }   // Z366: the mall's name over its doors, after the buildings
function layer_7030_miejsceLit(R) { if (MIEJSCA.length && (R.dk || 0) > 0.35) drawMiejsceSign(R); }   // Z366: at night lit — after the light, as v256's neons
