// @furki rank=2005 view
// furki — Z394 (zspawn, D763–D764), drawing only (przejscie.js holds the underpass): the stairs' wells on both pavements (dark, deeper down,
// their steps, a railing round three sides, the blue sign of an underpass at each top), the walkway under the street as an x-ray band over the
// carriageway (its tiled walls, its lamps — lit at night in the light pass), the water rising in a downpour (blue-grey, rings of the rain), the
// underpass on the whole map (M) with the legend's line. The people in it are drawn as ever (view_actors.js) over its band. Nothing here
// writes the world.
const PPV = { band: 'rgba(28,26,30,0.42)', wall: 'rgba(214,206,190,0.55)', lamp: [255, 214, 150], step: 0.2, lampGap: 1.3 };
// Z511 (Michał 31.12: „Przejścia podziemne nie powinny być widoczne do czasu, aż do nich zejdziemy”; v281i, D2565, OWN): the walkway under the
// street (its band, walls, lamps, its water) and the people in it are drawn only while YOU are down in that underpass (f.pp) — from the street you
// see the street over it, its two wells with their steps, railing and sign (open to the sky, the way down is found by them). ?ppkryj=0: as v280
const PPKRYJ = { on: typeof CITYSW === 'function' ? CITYSW('ppkryj', true, 'view') : true };
function ppViewerIn() {   // the underpass you are in (its index in ppList), or −1 — on the street, in a car, or the switch off (every underpass shown)
  const Q = typeof VP === 'function' ? VP() : null, f = Q && Q.foot; return f && f.pp ? f.pp.i : -1; }
const ppShown = (i) => !PPKRYJ.on || ppViewerIn() === i;   // its walkway drawn: the switch off, or you down in it
function ppCovered(U, s) { return s > U.cum[2] + 0.05 && s < U.cum[3] - 0.05; }   // a point s along it under the street's cover (not in a well)
function ppHideFor(p) {   // view_actors.js: a walker (p.pp — the host's; a guest sees one crossing in the walkway's band) under the cover, you not in it
  if (!PPKRYJ.on || typeof PRZEJ !== 'object' || !PRZEJ.on) return false; const L = ppList(); if (!L.length) return false;
  if (p.pp) { const U = L[p.pp.i]; return !!U && ppCovered(U, p.pp.s) && ppViewerIn() !== p.pp.i; }
  if (p.mode !== 'cross') return false;
  for (let i = 0; i < L.length; i++) { const U = L[i], a = U.path[2], b = U.path[3], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
    const k = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2; if (k <= 0.02 || k >= 0.98) continue;
    if (Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / Math.sqrt(L2) < PRZEJ.hw + 0.05) return ppViewerIn() !== i; }
  return false; }
function ppHideWalker(Q) { const f = Q && Q.foot; if (!PPKRYJ.on || !f || !f.pp) return false; const U = ppList()[f.pp.i];   // another player down in it, you not
  return !!U && ppCovered(U, f.pp.s) && ppViewerIn() !== f.pp.i; }
function ppQuad(R, a, b, hw, fill) {   // a band from a to b, hw either side
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L * hw, ny = (b.x - a.x) / L * hw, { X, Y } = R;
  g.beginPath(); g.moveTo(X(a.x + nx), Y(a.y + ny)); g.lineTo(X(b.x + nx), Y(b.y + ny)); g.lineTo(X(b.x - nx), Y(b.y - ny)); g.lineTo(X(a.x - nx), Y(a.y - ny)); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } }
function drawPrzejscie(R) {   // render.js after the ground: each underpass in view — the band, the wells, the water, the signs
  const { X, Y, sc } = R, t = (W.cycle || 0) + (R.alpha ?? 1);
  ppList().forEach((U, iU) => { if (!R.vis(U.box)) return; const P = U.path, hw = PRZEJ.hw, lv = ppLevel(W, U.id), wet = Math.min(1, lv / PRZEJ.max), see = ppShown(iU);
    if (see) {   // (Z511: the walkway only for you down in it)
    ppQuad(R, P[2], P[3], hw + 0.06, PPV.band);   // the walkway under the street (x-ray)
    g.strokeStyle = PPV.wall; g.lineWidth = Math.max(1, sc * 0.025); for (const s of [-1, 1]) { const a = P[2], b = P[3], L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const nx = -(b.y - a.y) / L * (hw + 0.06) * s, ny = (b.x - a.x) / L * (hw + 0.06) * s; g.beginPath(); g.moveTo(X(a.x + nx), Y(a.y + ny)); g.lineTo(X(b.x + nx), Y(b.y + ny)); g.stroke(); }
    { const a = P[2], b = P[3], L = Math.hypot(b.x - a.x, b.y - a.y); g.fillStyle = 'rgba(255,214,150,0.75)';
      for (let d = PPV.lampGap / 2; d < L; d += PPV.lampGap) { const x = a.x + (b.x - a.x) * d / L, y = a.y + (b.y - a.y) * d / L;
        g.fillRect(X(x) - sc * 0.04, Y(y) - sc * 0.04, sc * 0.08, sc * 0.08); } } }
    for (const [top, bot] of [[P[1], P[2]], [P[4], P[3]]]) {   // the wells: dark going down, the steps, the railing (the top end open), the sign
      const L = Math.hypot(bot.x - top.x, bot.y - top.y) || 1, ux = (bot.x - top.x) / L, uy = (bot.y - top.y) / L, n = Math.round(L / PPV.step);
      for (let k = 0; k < n; k++) { const a = { x: top.x + ux * L * k / n, y: top.y + uy * L * k / n }, b = { x: top.x + ux * L * (k + 1) / n, y: top.y + uy * L * (k + 1) / n }, d = (k + 0.5) / n;
        ppQuad(R, a, b, hw, `rgb(${Math.round(150 - 105 * d)},${Math.round(142 - 100 * d)},${Math.round(130 - 92 * d)})`);
        g.strokeStyle = 'rgba(20,16,12,0.5)'; g.lineWidth = 1; const nx = -uy * hw, ny = ux * hw; g.beginPath(); g.moveTo(X(b.x + nx), Y(b.y + ny)); g.lineTo(X(b.x - nx), Y(b.y - ny)); g.stroke(); }
      if (wet > 0.01) { const from = 1 - Math.min(1, wet * 1.3), a = { x: top.x + ux * L * from, y: top.y + uy * L * from };   // the water up the stairs as it rises
        ppQuad(R, a, bot, hw, `rgba(72,104,132,${(0.45 + 0.4 * wet).toFixed(2)})`); }
      const nx = -uy * (hw + 0.05), ny = ux * (hw + 0.05); g.strokeStyle = '#c8ccd0'; g.lineWidth = Math.max(1.5, sc * 0.04); g.beginPath();
      g.moveTo(X(top.x + nx), Y(top.y + ny)); g.lineTo(X(bot.x + nx), Y(bot.y + ny)); g.lineTo(X(bot.x - nx), Y(bot.y - ny)); g.lineTo(X(top.x - nx), Y(top.y - ny)); g.stroke();
      const sx = X(top.x + nx * 1.9 - ux * 0.05), sy = Y(top.y + ny * 1.9 - uy * 0.05), r = Math.max(4, sc * 0.13);   // the sign: a blue plate, a white walker going down
      g.fillStyle = '#1f5fb8'; g.fillRect(sx - r, sy - r, 2 * r, 2 * r); g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, r * 0.22); g.beginPath();
      g.moveTo(sx - r * 0.6, sy - r * 0.5); g.lineTo(sx - r * 0.1, sy - r * 0.5); g.lineTo(sx - r * 0.1, sy); g.lineTo(sx + r * 0.4, sy); g.lineTo(sx + r * 0.4, sy + r * 0.55); g.stroke(); }
    if (wet > 0.01 && see) { ppQuad(R, P[2], P[3], hw + 0.04, `rgba(72,104,132,${(0.35 + 0.45 * wet).toFixed(2)})`);   // the walkway's water, the rain's rings on it
      if (typeof pogNow === 'function' && pogNow(W).id === 'ulewa') { g.strokeStyle = 'rgba(206,222,236,0.55)'; g.lineWidth = 1; g.beginPath(); const a = P[2], b = P[3];
        for (let k = 0; k < 7; k++) { const u = u01(h32(RND.PRZEJ, k, 3)), ph = (t / 28 + u) % 1, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, r = (0.05 + 0.18 * ph) * sc;
          g.moveTo(X(x) + r, Y(y)); g.ellipse(X(x), Y(y), r, r * 0.6, 0, 0, Math.PI * 2); } g.stroke(); } } }); }
function drawPrzejscieLampy(R) {   // the light pass at night: its lamps in the walkway and at the two tops
  if (typeof glow !== 'function') return; const L = R.L || (typeof LIGHT === 'object' ? LIGHT : null), n = L && L.lit ? Math.max(0, Math.min(1, (L.dk - 0.15) / 0.55)) : 0;
  if (!(n > 0)) return; const { proj, sc, s2 } = R;
  ppList().forEach((U, iU) => { if (!R.vis(U.box)) return; const P = U.path, a = P[2], b = P[3], Ln = Math.hypot(b.x - a.x, b.y - a.y);
    if (ppShown(iU)) for (let d = PPV.lampGap / 2; d < Ln; d += PPV.lampGap) { const [x, y] = proj(a.x + (b.x - a.x) * d / Ln, a.y + (b.y - a.y) * d / Ln, 0);
      glow(x * s2, y * s2, 0.55 * sc * s2, PPV.lamp, 0.55 * n); }
    for (const q of [P[1], P[4]]) { const [x, y] = proj(q.x, q.y, 0); glow(x * s2, y * s2, 0.9 * sc * s2, PPV.lamp, 0.6 * n); } }); }
function mapa_2388_przejscie(M) {   // the whole map (M): each underpass a line over its street, blue while flooded (zmapa: its words — view_mapa_dane.js przejscie)
  if (!PRZEJ.on) return;
  for (const U of ppList()) { const P = U.path, [x0, y0] = M.pt(P[1].x, P[1].y), [x1, y1] = M.pt(P[4].x, P[4].y);
    g.strokeStyle = ppLevel(W, U.id) >= PRZEJ.closed ? '#3f8fe0' : '#f0e0a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.fillStyle = '#1f5fb8'; for (const [x, y] of [[x0, y0], [x1, y1]]) g.fillRect(x - 4, y - 4, 8, 8); } }
// A1-lite: this module's draw layers (render.js finds them by rank)
function layer_1530_przejscie(R) { if (PRZEJ.on) drawPrzejscie(R); }   // Z394: the underpass — wells, walkway (x-ray), water, signs
function layer_5530_przejscieLampy(R) { if (PRZEJ.on) drawPrzejscieLampy(R); }   // Z394: its lamps at night
