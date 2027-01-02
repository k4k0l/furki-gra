// @furki rank=1849 view
// furki — Z413 (zcombo, D1332): Mietek's workshop on the screen. In the bay (warsztat.js warszIn) his menu: a dark board low in the middle, the
// game's sign style (view_style.js signBoard's colours), big enough for a phone — the rows with their prices, the chosen one lit, what you
// cannot buy greyed with why („już opancerzone”), your cash, and the keys: ◀ ▶ wybór · STRZAŁ / KLAKSON kupuje · odjedź — koniec (a pad: LB / RB,
// X / Y; a phone: its ◀ ▶ and STRZAŁ). On the street: a board „WARSZTAT U MIETKA” at the bay's mouth (findable: the map's „lakiernia” place says
// it too — view_mapa_dane.js), armour plates on an armoured car, a red light blinking on a car with an armed bomb (the fuse's seconds over it
// for its owner). JAK GRAĆ has its row (jak_2382_warsztat). View only: reads W (warsztat.js warszView, ULEPSZENIE), never writes it.
const WARSZV = { box: null };
function warszRows(W, P, v) {   // pure: the menu's rows for P — [id, name, price, its words, why not (null: can buy), chosen]
  const V = P && P.car && !P.foot ? P.car : null, cash = (P && P.score) || 0;
  return WARSZIDS.map((id, i) => { const U = ULEPSZENIE[id]; let no = null;
    if (id === 'pancerz' && v.pancerz) no = 'już masz'; else if ((id === 'bomba' || id === 'pilot') && v.bomba) no = 'bomba już jest';
    else if (id === 'nitro' && (typeof NITRO !== 'object' || !NITRO.on || (V && V.nitro && V.nitro.n >= AKCJA.nitro.max))) no = 'pełne';
    else if (cash < U.cena) no = 'za mało kasy';
    return [id, U.n, U.cena, U.opis, no, i === v.sel]; }); }
function drawWarszMenu(c) {   // the menu while P's car stands in the bay
  WARSZV.box = null; if (typeof WARSZ !== 'object' || !WARSZ.on) return; const P = typeof VP === 'function' ? VP() : null, v = P && warszView(W, P);
  if (!v || v.sel < 0 || P.foot) return; const { Wd, Hd } = c, rows = warszRows(W, P, v), fs = Math.round(Math.max(13, Math.min(26, Math.min(Wd, Hd) / 30)));
  const lh = Math.round(fs * 1.55), w = Math.min(Wd - 24, fs * 30), h = lh * (rows.length + 2.6), x0 = Math.round((Wd - w) / 2), y0 = Math.round(Hd * 0.6 - h / 2);
  g.save(); g.fillStyle = 'rgba(24,18,14,0.94)'; g.fillRect(x0, y0, w, h); g.strokeStyle = '#d8962e'; g.lineWidth = Math.max(2, fs * 0.14); g.strokeRect(x0, y0, w, h);
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `800 ${fs}px Inter, sans-serif`; g.fillStyle = '#ffe9b8';
  g.fillText(`WARSZTAT U MIETKA`, x0 + fs * 0.7, y0 + lh * 0.7); g.textAlign = 'right'; g.fillStyle = '#ffd896'; g.fillText(`masz ${(P.score || 0) | 0} pkt`, x0 + w - fs * 0.7, y0 + lh * 0.7);
  rows.forEach(([id, n, cena, opis, no, on], i) => { const y = y0 + lh * (1.7 + i);
    if (on) { g.fillStyle = 'rgba(216,150,46,0.35)'; g.fillRect(x0 + 4, y - lh / 2 + 2, w - 8, lh - 4); }
    g.textAlign = 'left'; g.font = `${on ? 800 : 600} ${fs}px Inter, sans-serif`; g.fillStyle = no ? 'rgba(255,233,184,0.42)' : '#ffe9b8';
    g.fillText(`${on ? '▶ ' : '   '}${n}`, x0 + fs * 0.5, y); g.font = `500 ${Math.round(fs * 0.72)}px Inter, sans-serif`; g.fillStyle = no ? 'rgba(255,200,140,0.5)' : '#c9b08a';
    g.fillText(no || opis, x0 + fs * 11.5, y); g.textAlign = 'right'; g.font = `800 ${fs}px Inter, sans-serif`; g.fillStyle = no ? 'rgba(255,233,184,0.42)' : '#ffd24a';
    g.fillText(cena ? `${cena} pkt` : 'za darmo', x0 + w - fs * 0.7, y); });
  g.textAlign = 'center'; g.font = `600 ${Math.round(fs * 0.7)}px Inter, sans-serif`; g.fillStyle = '#c9b08a';
  g.fillText('◀ ▶ wybór (Z / X, pad LB / RB) · STRZAŁ albo KLAKSON kupuje · odjedź — koniec', x0 + w / 2, y0 + h - lh * 0.55);
  g.restore(); WARSZV.box = { x: x0, y: y0, w, h }; if (typeof ukladKom === 'function') ukladKom('warsztat', x0, y0, w, h); }
function drawWarszWorld(R) {   // the bay's board; armour plates; an armed bomb's light (its fuse's seconds for its owner)
  const { X, Y, sc } = R, me = typeof VP === 'function' ? VP() : null;
  const v = me && typeof warszView === 'function' ? warszView(W, me) : null, own = me && me.car && !me.foot ? me.car : null;
  for (const V of W.veh) { const s = V.st; if (s.x < R.vx0 - 2 || s.x > R.vx1 + 2 || s.y < R.vy0 - 2 || s.y > R.vy1 + 2) continue;
    const N = V.netWs, arm = !!(V.t.pancerz || (N && N.pancerz) || (V === own && v && v.pancerz));   // (N: a guest's copy of any car's — warsztat.js 'wv', D1631)
    const B = V.bomba || (V === own && v && v.bomba ? { typ: v.bomba, st: v.uzbr ? 'uzbr' : 'czeka', c1: v.c1, by: me.id } : null) || (N && N.bomba);
    if (!arm && !B) continue; const a = s.heading * D2R, cx = X(s.x), cy = Y(s.y), L = V.t.L * sc, Wv = V.t.W * sc;
    g.save(); g.translate(cx, cy); g.rotate(a);
    if (arm) { g.fillStyle = 'rgba(70,74,78,0.88)'; g.strokeStyle = '#2a2c2e'; g.lineWidth = Math.max(1, sc * 0.02);
      for (const sd of [-1, 1]) { const px = sd * Wv / 2 - (sd > 0 ? Wv * 0.16 : 0); g.fillRect(px, -L * 0.36, Wv * 0.16, L * 0.72); g.strokeRect(px, -L * 0.36, Wv * 0.16, L * 0.72); }
      g.fillRect(-Wv * 0.42, -L * 0.5, Wv * 0.84, L * 0.1); }
    if (B && B.st === 'uzbr' && (W.cycle >> 2) % 2 === 0) { g.fillStyle = '#ff2a1a'; g.beginPath(); g.arc(0, 0, Math.max(2, sc * 0.07), 0, Math.PI * 2); g.fill(); }
    g.restore();
    if (B && B.st === 'uzbr' && B.typ === 'czas' && me && B.by === me.id && B.c1 > W.cycle) { g.save(); g.font = `800 ${Math.round(Math.max(12, sc * 0.3))}px Inter, sans-serif`;
      g.textAlign = 'center'; g.fillStyle = '#ff4a2e'; g.strokeStyle = 'rgba(14,10,8,0.85)'; g.lineWidth = 3; const t = `BOMBA ${Math.ceil((B.c1 - W.cycle) / 23)} s`;
      g.strokeText(t, cx, cy - L * 0.7); g.fillText(t, cx, cy - L * 0.7); g.restore(); } } }
function drawWarszSign(R) {   // under the bay's LAKIERNIA board (view_build.js, on its roof): Mietek's, a line lower on the screen
  const { X, Y, sc } = R; if (typeof CITYSPRAY === 'undefined' || !CITYSPRAY || sc < 12) return; const x = (SPRAY.x0 + SPRAY.x1) / 2, y = (SPRAY.y0 + SPRAY.y1) / 2;
  if (x < R.vx0 - 3 || x > R.vx1 + 3 || y < R.vy0 - 3 || y > R.vy1 + 3) return; const fs = Math.round(Math.max(11, Math.min(34, sc * 0.3)));
  signBoard(g, X(x), Y(y) + fs * 0.4, 'WARSZTAT U MIETKA', sc * 0.75, '#8fb0c8'); }
function layer_3022_warszSign(R) { if (typeof WARSZ === 'object' && WARSZ.on && MAPCAP.city && !((R.dk || 0) > 0.35)) drawWarszSign(R); }   // Z413: after the buildings
function layer_2066_warsz(R) { if (typeof WARSZ === 'object' && WARSZ.on && MAPCAP.city) drawWarszWorld(R); }   // Z413: the bay's board, armour, bombs
function hud_2382_warsztat(c) { drawWarszMenu(c); }   // Z413: Mietek's menu while your car stands in the bay
function jak_2382_warsztat() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the workshop's row
  if (typeof WARSZ !== 'object' || !WARSZ.on || !MAPCAP.city || typeof CITYSPRAY === 'undefined' || !CITYSPRAY) return null;
  return { t: 'Warsztat u Mietka', d: 'w lakierni (na mapie M: „lakiernia”) zatrzymaj auto — menu: przemalowanie (gubi pościg, za darmo), nitro +3, '
    + 'opancerzenie (połowa obrażeń, cięższe), bomba z zapalnikiem (wysiądź — 5 s) albo na pilota (wysiądź, odejdź, KLAKSON); płacisz punktami (scenka „warsztat-…”)' }; }
