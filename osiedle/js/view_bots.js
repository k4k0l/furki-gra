// @furki rank=1850 view
// furki — the bots on screen (Z125, AI-B4): a name tag over every bot ("Dzik [BOT]", in its colour) on foot or in its car, and in the corner
// a table of frags and points while bots play (you, the second player at this keyboard, every bot) — under the page's chips, not beneath them. With ?ai=1 also what each bot sees
// (AI-B2): its frame, the line of its aim, its mode and its three best scores. View only — nothing here touches the game.
// Z437 D2, D3 (zlanD, D891, D892): the tag over every other player too („gracz 2”, the name the uncle says — mg.js mgNick), and in a network room
// (host or guest: view_czat.js CZATV.role) the table always — every player, you marked, the leader first — on the right over the corner map, clear
// of the chat (top left), the uncle's bubble and a mode's box (top centre). The guest's copy has the points (a frag is +1000, weapons.js frag)
// and the frags his frame told (D3b, rywal.js NETF 'fr'; a page without that module: the points alone).
// zui1 (Z457 „dwie tabele wyników naraz”, D933): ONE table — in the right column between NITRO and the corner map (view_uklad.js), solo with bots
// too; while you play a mode it shows the mode's points (tryb.js trybHud — its own table beside the box is gone) and FRAGI waits for its end;
// rows too many for the column get a smaller font, never over the gauges. A seat a bot keeps for a guest who left is marked [BOT] in it.
// zui1 review: the mode's end too — its final standings stay here (the winners gold) while the centre column says only „KONIEC — wygrywa …”.
const BOTVIEW = { fsDiv: 80, ai: typeof location !== 'undefined' && /[?&]ai=1/.test(location.search || ''), top: 0, at: -1, box: null };   // box: the table's last place (view_rywal.js)
const botNet = () => typeof CZATV === 'object' && !!CZATV && (CZATV.role === 'host' || CZATV.role === 'guest');   // Z437: a network room
function botTableTop(Wd) {   // under the page's chips in the top-left corner (A / GAZ / RĘCZNY / ↓; the score sits top right) — measured, in canvas pixels
  const now = typeof performance !== 'undefined' ? performance.now() : 0; if (now - BOTVIEW.at < 500) return BOTVIEW.top; BOTVIEW.at = now; let top = 12;
  try { const b = document.querySelector('.view .badge'), r = cv.getBoundingClientRect(), q = b && b.getBoundingClientRect();
    if (q && q.height > 0 && r.width > 0) top = Math.max(12, Math.round((q.bottom - r.top + 6) * cv.width / r.width)); } catch (e) { top = 12 + Math.round(Wd / 30); }
  return (BOTVIEW.top = top); }
function botRows(W, P, net) {   // pure: the table's rows [name, frags (null: unknown), points, colour, you] — Z125's (you, the second player here, every bot)
  // or, in a network room (Z437 D3), every player sorted by points; the guest's copy carries no frags (null)
  const nick = (Q) => (typeof mgNick === 'function' ? mgNick(W, Q.id) : 'gracz ' + Q.id), ODZ = (Q) => (typeof odzStar === 'function' ? odzStar(W, Q.id) : '');   // (Z416: ★N
  // — the session's badges by the name, view_odznaki.js)
  if (!net) return W.players.filter((Q) => Q === W.players[0] || Q.bot || Q.id === 1)
    .map((Q) => [(Q === W.players[0] ? (!Q.bot && Q.name) || 'TY' : Q.bot ? Q.name : 'GRACZ 2') + botCombo(W, Q) + ODZ(Q),
      Q.frags || 0, Q.score || 0, Q.col || (Q === W.players[0] ? '#ffd08a' : '#ffb070'), Q === P]);
  const guest = CZATV.role === 'guest', told = typeof rywalFragsApply === 'function', F = W.netFrags || {};   // (D3b: the host's frags in the guest's frame — rywal.js)
  const fr = (Q) => (!guest ? Q.frags || 0 : told ? F[Q.id] || 0 : null);
  return W.players.map((Q) => [(Q === P ? botMe(W, P, true) : Q.bot ? Q.name : nick(Q)) + botCombo(W, Q) + ODZ(Q), fr(Q), Q.score || 0, Q.col || (Q === P ? '#ffd08a' : '#ffb070'), Q === P])
    .sort((a, b) => b[2] - a[2]); }
const botCombo = (W, Q) => (typeof comboTag === 'function' ? comboTag(W, Q) : '');   // Z411 (zcombo, D1327): „ ×3” after a name with a live chain (view_combo.js)
function botTablePlace(c, w, h) {   // zui1 (D933): the right column — under NITRO, over the corner map's district name (view_uklad.js ukladGora)
  const L = typeof ukladTeraz === 'function' ? ukladTeraz(c) : null; if (!L) {   // (a page without view_uklad.js: over the corner map, Z437 D3's place)
    const m = typeof hudMini === 'function' && c.ax != null ? hudMini(c) : null, right = m ? m.x + m.w : c.Wd - 12, bottom = m ? m.y - Math.round(Math.max(11, m.w / 14) + 14) : c.Hd - 12;
    return [Math.max(12, right - w), Math.max(12, bottom - h)]; }
  return [Math.max(12, L.tabela.x1 - w), Math.max(L.tabela.y, L.tabela.y1 - h)]; }
function botMe(W, P, net) {   // the name of this page's player in the one table — the same in FRAGI and in a mode's points (review: „Ty” vs „gracz 1 (ty)”)
  if (!net) return (P && !P.bot && P.name) || 'TY'; return `${typeof mgNick === 'function' && P ? mgNick(W, P.id) : 'gracz ' + (P ? P.id : '?')} (ty)`; }
function botTrybRows(W, P, net) {   // the mode's table while P plays one, and its final standings while its end shows (zui1 review: FRAGI came back beside the
  // big end card for TRYB.after — two tables again) — rows as botRows', frags unknown, the winners gold; null: no mode for him
  const h = typeof trybHud === 'function' ? trybHud(W, P) : null; if (!h) return null;   // (a bot, a seat kept by one too: [BOT] as in FRAGI)
  const bot = (nick) => typeof mgNick === 'function' && W.players.some((Q) => (Q.bot || / \[BOT\]$/.test(Q.name || '')) && mgNick(W, Q.id) === nick);
  const col = (ja, wyg) => (wyg ? '#ffd24a' : ja ? '#fff0c0' : '#e8dcc4'), name = h.tytul.split(' · ')[0];
  return { title: h.koniec ? `${name} — WYNIK` : name, end: !!h.koniec,
    rows: h.tabela.map(([nick, p, ja, wyg]) => [ja ? botMe(W, P, net) : bot(nick) ? `${nick} [BOT]` : nick, null, p, h.koniec ? col(ja, wyg) : ja ? '#ffd24a' : '#e8dcc4', ja]) }; }
function botFit(rows, room) {   // D1781: never more rows than the column holds at the smallest letters — the table stays off the corner map (you kept, last); fsDiv: Wd/80, was /60
  const n = Math.max(2, Math.floor((room - 8) / (9 * 1.35)) - 1); if (!(rows.length > n)) return rows;
  const out = rows.slice(0, n), i = rows.findIndex((r) => r[4]); if (i >= n) out[n - 1] = rows[i]; return out; }
function drawBots(c) {
  BOTVIEW.box = null; if (!W || !W.players) return; const { X, Y, sc, vx0, vx1, vy0, vy1, Wd } = c, me = VP(), net = botNet();
  g.save(); g.textAlign = 'center'; g.lineWidth = 3; g.font = `700 ${Math.max(11, Math.round(sc * 0.19))}px Inter, sans-serif`;
  for (const Q of W.players) { if (Q === me || (!Q.bot && Q.dead)) continue; const q = Q.foot || (Q.car && Q.car.st); if (!q || q.x < vx0 || q.x > vx1 || q.y < vy0 || q.y > vy1) continue;
    const up = Q.foot ? 0.3 : Q.car.t.L / 2 + 0.25, tx = X(q.x), ty = Y(q.y) - up * sc, name = Q.bot ? Q.name : typeof mgNick === 'function' ? mgNick(W, Q.id) : 'gracz ' + Q.id;
    g.strokeStyle = 'rgba(14,10,8,0.85)'; g.fillStyle = Q.col || '#ffb070'; g.strokeText(name, tx, ty); g.fillText(name, tx, ty); }   // (Z437 D2: every other player)
  if (BOTVIEW.ai && W.bots) for (const b of W.bots) { const Q = W.players.find((P) => P.id === b.id), q = Q && (Q.foot || (Q.car && Q.car.st)); if (!q) continue;
    const F = botFrame(W, Q), a = b.S.aim; g.setLineDash([6, 4]); g.strokeStyle = Q.col; g.lineWidth = 1.5;
    g.strokeRect(X(F[0]), Y(F[3]), (F[2] - F[0]) * sc, (F[3] - F[1]) * sc); g.setLineDash([]);
    if (a) { g.beginPath(); g.moveTo(X(q.x), Y(q.y)); g.lineTo(X(a.x), Y(a.y)); g.stroke(); }
    g.fillStyle = Q.col; g.fillText(`${b.S.mode} · ${b.S.top.map((t) => t[0] + ' ' + t[1]).join(' · ')}`, X(q.x), Y(q.y) + 0.45 * sc); }
  const T = W.tryb ? botTrybRows(W, me, net) : null;   // zui1: a mode you play — its table here (its final standings while its end shows), FRAGI after it
  if (!T && !net && (!W.bots || (W.tryb && W.bots.every((b) => b.tryb)))) { g.restore(); return; }   // M6 (ztryb): only a mode's bots and you not in it
  const L = typeof ukladTeraz === 'function' ? ukladTeraz(c) : null, room = L ? L.tabela.y1 - L.tabela.y : Infinity;
  const rows = botFit(T ? T.rows : botRows(W, me, net), room), frags = !T && rows.every((r) => r[1] != null);
  const fs = Math.max(9, Math.min(Math.round(Wd / BOTVIEW.fsDiv), Math.floor((room - 8) / ((rows.length + 1) * 1.35))));   // (fits the column)
  g.font = `700 ${fs}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'left'; const head = T ? T.title : frags ? 'FRAGI' : 'WYNIK';
  const w = Math.min(L ? L.tabela.w : Infinity, Math.max(g.measureText(head).width + fs * 5, ...rows.map((r) => g.measureText(r[0]).width + fs * (frags ? 8 : 5))));
  const h = (rows.length + 1) * fs * 1.35 + 8, [x0, y0] = botTablePlace(c, w, h);
  BOTVIEW.box = { x: x0, y: y0, w, h };
  g.fillStyle = 'rgba(14,10,8,0.7)'; g.fillRect(x0, y0, w, h); g.fillStyle = MAT.ink; g.fillText(head, x0 + 8, y0 + fs * 1.15, w - fs * 5);
  if (typeof ukladKom === 'function') ukladKom('tabela', x0, y0, w, h);
  g.textAlign = 'right'; g.fillText('punkty', x0 + w - 8, y0 + fs * 1.15);
  rows.forEach((r, i) => { const y = y0 + fs * 1.15 + (i + 1) * fs * 1.35; g.textAlign = 'left'; g.fillStyle = r[3]; g.fillText(r[0], x0 + 8, y, w - fs * (frags ? 8 : 5));
    g.textAlign = 'right'; if (frags) g.fillText(String(r[1]), x0 + w - fs * 4.5, y); g.fillStyle = MAT.ink; g.fillText(String(r[2]), x0 + w - 8, y); });
  g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_1300_bots(c) { drawBots(c); }   // Z125: the bots' name tags and the frags table, under the banners
