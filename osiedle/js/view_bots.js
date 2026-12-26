// @furki rank=1850 view
// furki — the bots on screen (Z125, AI-B4): a name tag over every bot ("Dzik [BOT]", in its colour) on foot or in its car, and in the corner
// a table of frags and points while bots play (you, the second player at this keyboard, every bot) — under the page's chips, not beneath them. With ?ai=1 also what each bot sees
// (AI-B2): its frame, the line of its aim, its mode and its three best scores. View only — nothing here touches the game.
const BOTVIEW = { ai: typeof location !== 'undefined' && /[?&]ai=1/.test(location.search || ''), top: 0, at: -1 };
function botTableTop(Wd) {   // under the page's chips in the top-left corner (A / GAZ / RĘCZNY / ↓; the score sits top right) — measured, in canvas pixels
  const now = typeof performance !== 'undefined' ? performance.now() : 0; if (now - BOTVIEW.at < 500) return BOTVIEW.top; BOTVIEW.at = now; let top = 12;
  try { const b = document.querySelector('.view .badge'), r = cv.getBoundingClientRect(), q = b && b.getBoundingClientRect();
    if (q && q.height > 0 && r.width > 0) top = Math.max(12, Math.round((q.bottom - r.top + 6) * cv.width / r.width)); } catch (e) { top = 12 + Math.round(Wd / 30); }
  return (BOTVIEW.top = top); }
function drawBots(c) {
  if (!W || !W.bots) return; const { X, Y, sc, vx0, vx1, vy0, vy1, Wd } = c;
  g.save(); g.textAlign = 'center'; g.lineWidth = 3; g.font = `700 ${Math.max(11, Math.round(sc * 0.19))}px Inter, sans-serif`;
  for (const Q of W.players) { if (!Q.bot) continue; const q = Q.foot || (Q.car && Q.car.st); if (!q || q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue;
    const up = Q.foot ? 0.3 : Q.car.t.L / 2 + 0.25, tx = X(q.x), ty = Y(q.y) - up * sc;
    g.strokeStyle = 'rgba(14,10,8,0.85)'; g.fillStyle = Q.col || '#ffb070'; g.strokeText(Q.name, tx, ty); g.fillText(Q.name, tx, ty); }
  if (BOTVIEW.ai) for (const b of W.bots) { const Q = W.players.find((P) => P.id === b.id), q = Q && (Q.foot || (Q.car && Q.car.st)); if (!q) continue;
    const F = botFrame(W, Q), a = b.S.aim; g.setLineDash([6, 4]); g.strokeStyle = Q.col; g.lineWidth = 1.5;
    g.strokeRect(X(F[0]), Y(F[3]), (F[2] - F[0]) * sc, (F[3] - F[1]) * sc); g.setLineDash([]);
    if (a) { g.beginPath(); g.moveTo(X(q.x), Y(q.y)); g.lineTo(X(a.x), Y(a.y)); g.stroke(); }
    g.fillStyle = Q.col; g.fillText(`${b.S.mode} · ${b.S.top.map((t) => t[0] + ' ' + t[1]).join(' · ')}`, X(q.x), Y(q.y) + 0.45 * sc); }
  if (W.tryb && W.bots.every((b) => b.tryb)) { g.restore(); return; }   // M6 (ztryb): only a mode's bots — its own table instead (view_tryb.js)
  const rows = W.players.filter((Q) => Q === W.players[0] || Q.bot || Q.id === 1)
    .map((Q) => [Q === W.players[0] ? (!Q.bot && Q.name) || 'TY' : Q.bot ? Q.name : 'GRACZ 2', Q.frags || 0, Q.score || 0, Q.col || (Q === W.players[0] ? '#ffd08a' : '#ffb070')]);
  const fs = Math.max(12, Math.round(Wd / 60)); g.font = `700 ${fs}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'left';
  const w = Math.max(...rows.map((r) => g.measureText(r[0]).width)) + fs * 8, h = (rows.length + 1) * fs * 1.35 + 8, x0 = 12, y0 = botTableTop(Wd);
  g.fillStyle = 'rgba(14,10,8,0.7)'; g.fillRect(x0, y0, w, h); g.fillStyle = MAT.ink; g.fillText('FRAGI', x0 + 8, y0 + fs * 1.15);
  g.textAlign = 'right'; g.fillText('punkty', x0 + w - 8, y0 + fs * 1.15);
  rows.forEach((r, i) => { const y = y0 + fs * 1.15 + (i + 1) * fs * 1.35; g.textAlign = 'left'; g.fillStyle = r[3]; g.fillText(r[0], x0 + 8, y);
    g.textAlign = 'right'; g.fillText(String(r[1]), x0 + w - fs * 4.5, y); g.fillStyle = MAT.ink; g.fillText(String(r[2]), x0 + w - 8, y); });
  g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_1300_bots(c) { drawBots(c); }   // Z125: the bots' name tags and the frags table, under the banners
