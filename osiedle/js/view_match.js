// @furki rank=1840 view
// furki sandbox — MP5 (CEL-MP, OWN D67): the courier match's overlays — the bar's text (the goal and the score), arrows at the
// screen's edge to the bag and to every rival player with the distance, and the match's table when it ends (won — then the rematch's
// countdown — or the host left: town_demo.mjs keeps the guest's last picture). View layer, not in the simulation core.
function courierLine(W, P) {   // the bar under the picture (view_hud.js): yours against the rival's; in a match against the best other player's
  const G = W.game; if (!G.to) return `KURIER · ${bagGoal(W, P)} · ty ${G.score.you} : ${G.score.rival} rywal`;
  const mine = scoreKey(P), best = Math.max(0, ...matchTable(W).filter(([k]) => k !== mine).map(([, v]) => v));
  return `MECZ KURIERA · ${bagGoal(W, P)} · ty ${G.score[mine] || 0} · najlepszy rywal ${best} · gra do ${G.to}`;
}
const whoName = (k, P) => (k === scoreKey(P) ? 'ty' : k === 'rival' ? 'rywal' : k === 'you' ? 'gracz 0' : 'gracz ' + k.slice(6));
function edgeArrow(g, Wd, Hd, tx, ty, col, label, avoid) {   // an arrow at the screen's edge towards a point off the picture, with its label
  // Z264: avoid — boxes ({ x, y, w, h }: the wanted heads, the corner map, view_msgs.js hudAvoid) it must not sit on: the edge moves in past them
  const m = 34; if (tx >= m && tx <= Wd - m && ty >= m && ty <= Hd - m) return false;
  const [ax, ay] = edgeAt(Wd, Hd, tx, ty, m, avoid), an = avoid ? Math.atan2(ty - ay, tx - ax) : Math.atan2(ty - Hd / 2, tx - Wd / 2); g.save(); g.translate(ax, ay); g.rotate(an); g.fillStyle = col;
  g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.closePath(); g.fill(); g.restore();
  g.font = `800 ${Math.max(11, Wd / 70)}px Inter, sans-serif`; g.textAlign = 'center'; const lx = ax - Math.cos(an) * 34, ly = ay - Math.sin(an) * 34 + 4;
  g.fillStyle = col; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.85)'; g.strokeText(label, lx, ly); g.fillText(label, lx, ly);   // Z264: its colour, outlined (it
  // was drawn in whatever colour came before: the sewer's „właz 8 bl” dark on dark)
  g.textAlign = 'left'; return true;
}
function edgeAt(Wd, Hd, tx, ty, m, avoid) {   // pure: where edgeArrow's arrow sits — on the frame m in from the edge, on the line from the centre to the target;
  // a box of `avoid` it falls on (with its arrow's and label's room) moves that side of the frame in past the box (a box at the top: below it)
  const cx = Wd / 2, cy = Hd / 2, dx = tx - cx, dy = ty - cy, M = { t: m, b: m, l: m, r: m }, p = 20;
  const at = () => { const k = Math.min((dx > 0 ? Wd / 2 - M.r : Wd / 2 - M.l) / Math.abs(dx || 1e-6), (dy > 0 ? Hd / 2 - M.b : Hd / 2 - M.t) / Math.abs(dy || 1e-6));
    return [cx + dx * k, cy + dy * k]; };
  let q = at();
  for (let pass = 0; pass < 3; pass++) { const B = (avoid || []).find((b) => b && q[0] > b.x - p && q[0] < b.x + b.w + p && q[1] > b.y - p && q[1] < b.y + b.h + p); if (!B) break;
    if (B.y <= m + 1) M.t = Math.max(M.t, B.y + B.h + p); else if (B.y + B.h >= Hd - m - 1) M.b = Math.max(M.b, Hd - B.y + p);
    else if (B.x <= m + 1) M.l = Math.max(M.l, B.x + B.w + p); else M.r = Math.max(M.r, Wd - B.x + p);
    q = at(); }
  return q; }
const matchOdl = (d) => (typeof odlTxt === 'function' ? odlTxt(d) : Math.round(d) + ' bl');   // v275h (D1953): a distance in the player's words (view_msgs.js)
function drawMatch(c) {   // after the courier's HUD (view_hud.js), only in a match (W.game.to)
  const { Wd, Hd, X, Y } = c, G = W.game, P = VP(), me = posOf(W, P), b = W.bag, far = (x, y) => matchOdl(Math.hypot(x - me.x, y - me.y));
  if (b && b.holder !== ptok(P)) edgeArrow(g, Wd, Hd, X(b.x), Y(b.y), '#e9b43a', `torba ${far(b.x, b.y)}`);
  for (const Q of W.players) { const q = Q !== P && !Q.dead && (Q.foot || (Q.car && Q.car.st)); if (!q) continue;
    edgeArrow(g, Wd, Hd, X(q.x), Y(q.y), '#e0453a', `${whoName(scoreKey(Q), P)} ${far(q.x, q.y)}`); }
  if (!G.over) return;
  const rows = matchTable(W), fs = Math.max(14, Math.round(Wd / 40)), lh = fs * 1.55, w = Math.max(280, Wd * 0.36), h = lh * (rows.length + 2.6);
  const x0 = (Wd - w) / 2, y0 = Hd * 0.2, won = G.over.winner, host = G.over.why === 'host';
  const head = host ? 'KONIEC MECZU — gospodarz wyszedł' : `KONIEC MECZU — ${won === scoreKey(P) ? 'wygrywasz!' : 'wygrywa ' + whoName(won, P)}`;
  g.fillStyle = 'rgba(14,10,8,0.88)'; g.fillRect(x0, y0, w, h); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.strokeRect(x0, y0, w, h);
  g.font = `800 ${fs}px "Space Grotesk", Inter, sans-serif`; g.fillStyle = '#ffd24a'; g.textAlign = 'center'; g.fillText(head, Wd / 2, y0 + lh);
  rows.forEach(([k, v], i) => { const y = y0 + lh * (i + 2.1); g.fillStyle = k === won ? '#ffd24a' : MAT.ink; g.font = `${k === scoreKey(P) ? 800 : 600} ${fs}px Inter, sans-serif`;
    g.textAlign = 'left'; g.fillText(whoName(k, P), x0 + 18, y); g.textAlign = 'right'; g.fillText(String(v), x0 + w - 18, y); });
  g.textAlign = 'center'; g.font = `600 ${Math.round(fs * 0.8)}px Inter, sans-serif`; g.fillStyle = '#c9b89c';
  const left = Math.max(0, Math.ceil((MATCH.again - (W.cycle - (G.over.c ?? W.cycle))) / CPS));
  g.fillText(host ? 'gospodarz zamknął pokój — wynik z ostatniej klatki' : `rewanż od zera za ${left} s`, Wd / 2, y0 + h - lh * 0.35); g.textAlign = 'left';
}
function drawBagArrow(c) {   // AI-B3: in the game alone too, an arrow at the screen's edge to the bag — what the rival bot is told (bot_percept.js)
  const { Wd, Hd, X, Y } = c, P = VP(), me = posOf(W, P), b = W.bag;
  if (b && b.holder !== ptok(P)) edgeArrow(g, Wd, Hd, X(b.x), Y(b.y), '#e9b43a', `torba ${matchOdl(Math.hypot(b.x - me.x, b.y - me.y))}`); }   // (v275h fix: `far` is drawMatch's)
