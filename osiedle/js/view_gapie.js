// @furki rank=1904 view
// furki — Z124 (zboty, D1415): the gawkers who film a wreck (gapie_film.js p.film) hold a phone up to it — a small dark phone over the
// walker's head turned to the wreck, its screen lit, and now and then its flash. View layer only: reads W, never writes it.
function drawGapie(c) {
  const { X, Y, sc, vx0, vx1, vy0, vy1 } = c; if (!W.peds) return;
  for (const p of W.peds) { if (!p.film || p.mode !== 'gawk' || p.x < vx0 || p.x > vx1 || p.y < vy0 || p.y > vy1) continue;
    const a = (p.h || 0) * D2R, x = X(p.x + Math.sin(a) * 0.13), y = Y(p.y + Math.cos(a) * 0.13) - 0.3 * sc, w = Math.max(5, 0.07 * sc), h = w * 1.7;
    g.fillStyle = 'rgba(18,14,12,0.95)'; g.fillRect(x - w / 2, y - h / 2, w, h); g.fillStyle = '#9fd0ff'; g.fillRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 3);
    if ((W.cycle + Math.floor(p.x * 10)) % 45 < 3) { g.fillStyle = 'rgba(255,255,240,0.85)'; g.beginPath(); g.arc(x, y - h / 2, w * 1.3, 0, Math.PI * 2); g.fill(); } } }
function hud_0210_gapie(c) { drawGapie(c); }   // Z124 (D1415): gawkers filming a wreck
