// @furki rank=2088 view
// furki — Z514 parts 3, 5, 6 on the screen (v281m, D2634, D2639, D2645): the uncle's backroom (zaplecze.js) — his price list low in the middle
// while you stand on the garage's drive (as Mietek's, view_warsztat.js: the rows with their tokens, the chosen one lit, what you cannot buy
// greyed with why, your tokens, the keys), the board „ZAPLECZE U WUJKA” over the garage, the whole map's place „zaplecze wujka” and its row;
// the street race (wyscig_sw.js) — the chequered flag at your race's finish and the GPS's thread to it; the funeral (pogrzeb.js) — the convoy's
// cars with their lights on and a black ribbon, its badge on the maps (a cross: its hearse when round a player, else where it set off), the
// mourners in black, the priest first. JAK GRAĆ has its rows. View only: reads W, never writes it.
const Z514V = { box: null, zal: '#1c1b20', ksiadz: '#0f0d12' };
if (typeof MAT === 'object' && MAT.ped) Object.assign(MAT.ped, { zalob: Z514V.zal, ksiadz: Z514V.ksiadz });
if (typeof EVLOOK === 'object') Object.assign(EVLOOK, { zalob: 0, ksiadz: 1 });   // (the priest's white collar: drawEvKit below)
if (typeof drawEvKit === 'function') { const ek0 = drawEvKit; drawEvKit = function (g, sc, p) {   // view_crews.js: the priest's collar, else as it was
  if (p.col !== 'ksiadz') return ek0(g, sc, p); g.fillStyle = '#f4f1e6'; g.fillRect(-0.02 * sc, -0.012 * sc, 0.04 * sc, 0.022 * sc); }; }
function zapRows(W, P, v) {   // pure: the list's rows for P — [id, name, tokens, its words, why not (null: can buy), chosen]
  const ids = zapIds(), kasa = zapKasa(W, P);
  return ids.map((id, i) => { const w = WEAPON[id], cena = zapCena(W, P, id), cap = CRATE.cap * w.perCount;
    const no = P.inv && (P.inv[id] || 0) >= cap ? 'masz pełno' : kasa < cena ? (zapTok() ? 'za mało żetonów' : 'za mało punktów') : null;
    return [id, w.name, cena, ZAPROW[id].opis, no, i === v.sel]; }); }
function drawZapMenu(c) {   // the list while you stand on the drive
  Z514V.box = null; if (typeof ZAPL !== 'object' || !ZAPL.on) return; const P = typeof VP === 'function' ? VP() : null, v = P && zapView(W, P);
  if (!v || v.sel < 0) return; const { Wd, Hd } = c, rows = zapRows(W, P, v), fs = Math.round(Math.max(13, Math.min(24, Math.min(Wd, Hd) / 32)));
  const lh = Math.round(fs * 1.5), w = Math.min(Wd - 24, fs * 30), h = lh * (rows.length + 2.6), x0 = Math.round((Wd - w) / 2), y0 = Math.round(Hd * 0.58 - h / 2);
  const pog = typeof pogPam === 'function' && pogPam(W, P.id);
  g.save(); g.fillStyle = 'rgba(18,14,12,0.95)'; g.fillRect(x0, y0, w, h); g.strokeStyle = '#b8322a'; g.lineWidth = Math.max(2, fs * 0.14); g.strokeRect(x0, y0, w, h);
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `800 ${fs}px Inter, sans-serif`; g.fillStyle = '#ffe9b8';
  g.fillText(pog ? 'ZAPLECZE U WUJKA — dla ciebie drożej' : 'ZAPLECZE U WUJKA', x0 + fs * 0.7, y0 + lh * 0.7); g.textAlign = 'right'; g.fillStyle = '#ffd896';
  g.fillText(`masz ${zapZet(zapKasa(W, P))}`, x0 + w - fs * 0.7, y0 + lh * 0.7);
  rows.forEach(([id, n, cena, opis, no, on], i) => { const y = y0 + lh * (1.7 + i);
    if (on) { g.fillStyle = 'rgba(184,50,42,0.38)'; g.fillRect(x0 + 4, y - lh / 2 + 2, w - 8, lh - 4); }
    g.textAlign = 'left'; g.font = `${on ? 800 : 600} ${fs}px Inter, sans-serif`; g.fillStyle = no ? 'rgba(255,233,184,0.42)' : '#ffe9b8';
    g.fillText(`${on ? '▶ ' : '   '}${n}`, x0 + fs * 0.5, y); g.font = `500 ${Math.round(fs * 0.72)}px Inter, sans-serif`; g.fillStyle = no ? 'rgba(255,200,140,0.5)' : '#c9b08a';
    g.fillText(no || opis, x0 + fs * 11, y); g.textAlign = 'right'; g.font = `800 ${fs}px Inter, sans-serif`; g.fillStyle = no ? 'rgba(255,233,184,0.42)' : '#ffd24a';
    g.fillText(zapZet(cena), x0 + w - fs * 0.7, y); });
  g.textAlign = 'center'; g.font = `600 ${Math.round(fs * 0.7)}px Inter, sans-serif`; g.fillStyle = '#c9b08a';
  g.fillText('◀ ▶ wybór (Z / X, pad LB / RB) · STRZAŁ albo KLAKSON kupuje · odejdź — koniec', x0 + w / 2, y0 + h - lh * 0.55);
  g.restore(); Z514V.box = { x: x0, y: y0, w, h }; if (typeof ukladKom === 'function') ukladKom('zaplecze', x0, y0, w, h); }
function drawZapSign(R) {   // over the garage: the uncle's board
  const { X, Y, sc } = R, G = typeof zapGarage === 'function' ? zapGarage() : null; if (!G || sc < 12) return; const x = (G.F.x0 + G.F.x1) / 2, y = (G.F.y0 + G.F.y1) / 2;
  if (x < R.vx0 - 3 || x > R.vx1 + 3 || y < R.vy0 - 3 || y > R.vy1 + 3) return; signBoard(g, X(x), Y(y), 'ZAPLECZE U WUJKA', sc * 0.7, '#b8322a'); }
function drawWswMeta(R) {   // your street race's finish: a chequered flag on the junction
  const me = typeof VP === 'function' ? VP() : null, Rc = me && typeof wswCur === 'function' ? wswCur(W, me.id) : null; if (!Rc || Rc.st === 'koniec') return;
  const { X, Y, sc } = R, cx = X(Rc.fx), cy = Y(Rc.fy), s = Math.max(6, sc * 0.5), n = 4, q = (2 * s) / n; g.save();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#141414' : '#f4f4f4'; g.fillRect(cx - s + i * q, cy - s + j * q, q, q); }
  g.strokeStyle = '#ffd24a'; g.lineWidth = Math.max(2, sc * 0.05); g.strokeRect(cx - s, cy - s, 2 * s, 2 * s);
  g.font = `800 ${Math.round(Math.max(12, sc * 0.3))}px Inter, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ffd24a'; g.strokeStyle = 'rgba(14,10,8,0.9)'; g.lineWidth = 3;
  g.strokeText('META', cx, cy - s - 6); g.fillText('META', cx, cy - s - 6); g.restore(); }
const z514Kond = (V) => !!(V.t && (V.t.zalob || (V.t.karawan && V.svc && V.svc.ev != null)));   // a funeral convoy's car (the hearse on its call is not)
function drawZalobLights(R) {   // the convoy's cars: their lights on by day, a black ribbon on the bonnet
  const { X, Y, sc } = R; for (const V of W.veh) { const s = V.st; if (!z514Kond(V) || V.state === 'wreck' || s.x < R.vx0 - 2 || s.x > R.vx1 + 2 || s.y < R.vy0 - 2 || s.y > R.vy1 + 2) continue;
    const L = V.t.L * sc, Wv = V.t.W * sc; g.save(); g.translate(X(s.x), Y(s.y)); g.rotate(s.heading * D2R);
    for (const sd of [-1, 1]) { const gx = sd * Wv * 0.3, gy = -L / 2, gr = g.createRadialGradient(gx, gy, 0, gx, gy, Math.max(3, sc * 0.28));
      gr.addColorStop(0, 'rgba(255,246,200,0.95)'); gr.addColorStop(1, 'rgba(255,246,200,0)'); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, Math.max(3, sc * 0.28), 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#060606'; g.fillRect(-Wv * 0.06, -L * 0.48, Wv * 0.12, L * 0.3); g.restore(); } }
function layer_2068_z514(R) { if (!MAPCAP.city) return; if (typeof POGRZEB === 'object' && POGRZEB.on) drawZalobLights(R); if (typeof WSW === 'object' && WSW.on) drawWswMeta(R); }   // Z514
function layer_3023_zapSign(R) { if (typeof ZAPL === 'object' && ZAPL.on && MAPCAP.city && !((R.dk || 0) > 0.35)) drawZapSign(R); }   // Z514: after the buildings
function layer_7031_zapLit(R) { if (typeof ZAPL === 'object' && ZAPL.on && MAPCAP.city && (R.dk || 0) > 0.35) drawZapSign(R); }   // Z514: at night lit, after the light
function hud_2384_zaplecze(c) { drawZapMenu(c); }   // Z514: the uncle's price list while you stand on the garage's drive
if (typeof NAVSRC === 'object') NAVSRC.push((Wd, P) => {   // GPS: your street race's finish
  const Rc = Wd && P && typeof wswCur === 'function' ? wswCur(Wd, P.id) : null; return Rc && Rc.st !== 'koniec' ? { x: Rc.fx, y: Rc.fy, col: '#ffd24a', lab: 'meta', key: 'wsw' + Rc.id } : null; });
if (typeof MINIEV === 'object' && MINIEV) { Object.assign(MINIEV.kinds, { pogrzeb: ['#b8b8c8', 'kondukt żałobny'], zalobnicy: ['#b8b8c8', 'żałobnicy'] });
  MINIEV.icons.pogrzeb = MINIEV.icons.zalobnicy = (c, x, y, s) => { c.fillRect(x - s * 0.09, y - s * 0.6, s * 0.18, s * 1.15); c.fillRect(x - s * 0.38, y - s * 0.32, s * 0.76, s * 0.18); }; }   // a cross
if (typeof miniEvPlaces === 'function') { const mp0 = miniEvPlaces; miniEvPlaces = function () {   // view_events.js: the funeral's badge on its hearse while round a player
  const out = mp0(); if (typeof W !== 'object' || !W || !W.cityEvents) return out;
  for (const q of out) { if (q.kind !== 'pogrzeb') continue; const V = W.veh.find((U) => U.t && U.t.karawan && U.svc && U.svc.ev != null && U.state !== 'wreck'); if (V) { q.x = V.st.x; q.y = V.st.y; } }
  return out; }; }
if (typeof MAPAEV === 'object') Object.assign(MAPAEV, { pogrzeb: ['Kondukt żałobny: karawan i auta żałobników z zapalonymi światłami jadą powoli do kościoła.',
  'Nie wjeżdżaj w niego — wujek zapamięta to do końca gry (droższe zaplecze, docinki).'],
  zalobnicy: ['Żałobnicy idą od kościoła, ksiądz na czele.', 'Omijaj ich — żałobnik pod kołami i wujek pamięta do końca gry.'] });
if (typeof MAPAKIND === 'object' && typeof MAPAIK === 'object') Object.assign(MAPAKIND, {
  zaplecze: { nazwa: 'zaplecze wujka', ik: MAPAIK.box('#b8322a', '#ffd24a'), et: true, pr: 4, tab: true, co: 'Garaż wujka z zapleczem: broń za żetony — klamka, karabin, piła, miotacz, Tesla, wyrzutnia, laser.',
    jak: 'Stań na podjeździe garażu (pieszo albo autem) — wujek pokaże cennik: ◀ ▶ wybór, strzał albo klakson kupuje (scenka „zaplecze”).' } });
function jak_2514_zaplecze() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof ZAPL !== 'object' || !ZAPL.on || !MAPCAP.city || !zapGarage()) return null;
  return { t: 'Zaplecze u wujka', d: 'w garażu z podjazdem (na mapie M: „zaplecze wujka”) wujek sprzedaje broń za żetony, po swoich cenach: klamka 1, karabin 2, miotacz 3, '
    + 'wyrzutnia 4…; stań na podjeździe, ◀ ▶ wybór, strzał kupuje (scenka „zaplecze”)' }; }
function jak_2515_wyscig() {
  if (typeof WSW !== 'object' || !WSW.on || !MAPCAP.city) return null;
  return { t: 'Wyścig spod świateł', d: 'stań autem obok auta na czerwonym — kierowca pali gumę i wyzywa; meta to skrzyżowanie prosto (szachownica, GPS); pierwszy na mecie bierze '
    + 'żetony od wujka. Czasem ścigają się dwa auta miasta same (scenki „wyscig-swiatla”, „wyscig-miasto”)' }; }
function jak_2516_pogrzeb() {
  if (typeof POGRZEB !== 'object' || !POGRZEB.on || !MAPCAP.city) return null;
  return { t: 'Pogrzeb z karawanem', d: 'co jakiś czas kondukt — karawan i auta z zapalonymi światłami — jedzie powoli przez miasto do kościoła, potem żałobnicy idą pieszo; '
    + 'wjedź w niego, a wujek będzie to pamiętał do końca gry (scenki „pogrzeb”, „pogrzeb-pamiec”)' }; }
