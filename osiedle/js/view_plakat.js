// @furki rank=1907 view
// furki — P9 the posters with a player's face (plakat.js) and P3 the wanted list (list_gonczy.js) drawn (zsz1, D741, D743; view only: reads W).
//   drawPlakaty(R, F) — view_build.js after a building's (a kiosk's) walls and decorations: each poster on a wall that faces the eye, upright as a
//     neon's board (view_decor.js napis): paper, a red band („POSZUKIWANY”, „LIST GOŃCZY”), the face — your figure's colour on the jacket, the hair
//     and the skin — your name, the dead under it, the reward; a fresh one bright, older ones yellowed. Its picture on a canvas of its own, once.
//   hud_2383_lg — the list's banner: for its man „LIST GOŃCZY — nagroda N zł · łowcy nagród: 2 · 2:31”, for everyone else „… na X — dorwij go”
//     with an arrow at the screen's edge towards him; its end for a few seconds.
//   hud_2384_pamiec — the legend's line with the whole map open (M).
const PLAKV = { spr: new Map(), w: 64, h: 88, koniec: 6 * 23, skora: '#e2b48c', wlosy: '#3a2a20' };
function plakObraz(o) {   // the poster's picture (a canvas, null without one): cached by its look
  const k = `${o.col}|${o.nick}|${o.ile}|${o.lg}`; if (PLAKV.spr.has(k)) return PLAKV.spr.get(k); let c = null;
  if (typeof document === 'object' && document && typeof document.createElement === 'function') { c = document.createElement('canvas'); const x = c.getContext && c.getContext('2d');
    if (x && x.fillRect) { const w = (c.width = PLAKV.w), h = (c.height = PLAKV.h); x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(90,70,40,0.25)'; x.fillRect(0, 0, w, 2); x.fillRect(0, h - 2, w, 2); x.fillStyle = o.lg ? '#1f1a16' : '#b3201c'; x.fillRect(3, 3, w - 6, 13);
      x.fillStyle = '#f4ecd8'; x.font = '900 9px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.lg ? 'LIST GOŃCZY' : 'POSZUKIWANY', w / 2, 10);
      x.fillStyle = '#c9c0ac'; x.fillRect(10, 19, w - 20, 40); x.fillStyle = o.col || '#ffb070'; x.beginPath(); x.ellipse(w / 2, 62, 19, 14, 0, Math.PI, 0); x.fill();   // (the jacket)
      x.fillStyle = PLAKV.skora; x.beginPath(); x.arc(w / 2, 37, 11, 0, Math.PI * 2); x.fill(); x.fillStyle = PLAKV.wlosy; x.beginPath(); x.arc(w / 2, 33, 11, Math.PI, 0); x.fill();
      x.fillStyle = '#1a1410'; x.fillRect(w / 2 - 6, 37, 3, 2); x.fillRect(w / 2 + 3, 37, 3, 2); x.fillRect(w / 2 - 4, 43, 8, 1);   // (eyes, a grim mouth)
      x.fillStyle = '#1a1410'; x.font = '700 8px Inter, sans-serif'; x.fillText(String(o.nick || '').slice(0, 14), w / 2, 67);
      x.font = '700 7px Inter, sans-serif'; x.fillStyle = o.lg ? '#b3201c' : '#3a2e26'; x.fillText(o.lg ? `NAGRODA ${o.lg} zł` : `ofiar: ${o.ile | 0}`, w / 2, 77);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(w / 2 - 2, 1, 4, 3); } else c = null; }   // (the pin)
  PLAKV.spr.set(k, c); return c; }
const PLAKBYF = { gen: -1, n: -1, len: -1, m: new Map() };
function plakNaF(F) {   // the posters on building F (by its slots) — rebuilt when the list changes
  const L = typeof plakOf === 'function' ? plakOf(W) : []; const n = W && W.plakaty ? W.plakaty.n : 0;
  if (PLAKBYF.n !== n || PLAKBYF.len !== L.length) { PLAKBYF.m.clear(); PLAKBYF.n = n; PLAKBYF.len = L.length;
    for (const o of L) { const q = plakSlot(o.s); if (!q) continue; if (!PLAKBYF.m.has(q.F)) PLAKBYF.m.set(q.F, []); PLAKBYF.m.get(q.F).push([o, q]); } }
  return PLAKBYF.m.get(F) || null; }
function drawPlakaty(R, F) {   // view_build.js: the posters on F's walls that face the eye, upright at their spot
  if (typeof PLAKAT !== 'object' || !PLAKAT.on || !W || !W.plakaty || !(R.sc > 18)) return; const L = plakNaF(F); if (!L) return;
  const seen = [R.ey < F.y0, R.ex > F.x1, R.ey > F.y1, R.ex < F.x0], { proj, E, sc } = R, a0 = g.globalAlpha;
  for (const [o, q] of L) { if (!seen[q.e]) continue; const img = plakObraz(o), [bx, by] = proj(q.x, q.y, q.z + PLAKAT.wys / 2), s = sc * persS(E, q.z) * PLAKAT.wys / PLAKV.h;
    const w = PLAKV.w * s, h = PLAKV.h * s, old = W.cycle - (o.c || 0) > 3 * 60 * 23; g.globalAlpha = a0 * (old ? 0.82 : 1);
    if (img) g.drawImage(img, bx - w / 2, by - h / 2, w, h); else { g.fillStyle = '#efe6cf'; g.fillRect(bx - w / 2, by - h / 2, w, h); }
    if (old) { g.fillStyle = 'rgba(160,120,40,0.25)'; g.fillRect(bx - w / 2, by - h / 2, w, h); } }
  g.globalAlpha = a0; }
const plakOdl = (d) => (typeof odlTxt === 'function' ? odlTxt(d) : Math.round(d) + ' bl');   // v275h (D1953): a distance in the player's words (view_msgs.js)
function lgBanner(c) {   // P3: the wanted list's banner and the arrow to its man
  const L = W && W.lg; if (typeof LG !== 'object' || !LG.on || !L || L.done) return; const me = VP(), isMe = me && me.id === L.kto, cy = W.cycle;
  if (L.st !== 'on' && cy - (L.cE ?? cy) > PLAKV.koniec) return;
  const sek = Math.max(0, Math.ceil((L.c1 - cy) / 23)), zeg = `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')}`;
  const t = L.st === 'on' ? (isMe ? `LIST GOŃCZY — nagroda ${L.nag} zł za Ciebie · łowcy nagród: ${L.low.length} · przetrwaj ${zeg}`
    : `LIST GOŃCZY: ${L.nick} — nagroda ${L.nag} zł · dorwij go!`) : L.why === 'przetrwal' ? `${isMe ? 'Przetrwałeś' : L.nick + ' przetrwał'} list gończy — premia`
    : L.why === 'zabity' ? (isMe ? `Dopadli Cię — ${L.nag} zł za Twoją głowę` : `${L.nick} dopadnięty — nagroda ${L.nag} zł`)
    : L.why === 'zatrzymany' ? `${L.nick} zatrzymany — nagroda przepada` : 'List gończy odwołany';
  const { Wd, Hd } = c, fs = Math.max(12, Math.round(Math.min(Wd, Hd) / 34)); g.save(); g.font = `800 ${fs}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.min(Wd - 20, g.measureText(t).width + fs * 2), y = Math.round(Hd * 0.25); g.fillStyle = 'rgba(20,10,8,0.82)'; g.fillRect(Wd / 2 - w / 2, y - fs, w, fs * 2);
  g.fillStyle = (cy >> 3) & 1 && L.st === 'on' && isMe ? '#ff5a3a' : '#ffd27a'; g.fillText(t, Wd / 2, y, w - 8);
  const T = L.st === 'on' && !isMe ? W.players.find((Q) => Q.id === L.kto) : null, V = typeof lastView === 'object' ? lastView : null;
  if (T && V && me) { const a = posOf(W, me), b = posOf(W, T), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 4) { const ang = Math.atan2(dx, dy), r = Math.min(Wd, Hd) * 0.42, x = Wd / 2 + Math.sin(ang) * r, yy = Hd / 2 - Math.cos(ang) * r;
      g.translate(x, yy); g.rotate(ang); g.fillStyle = '#ff5a3a'; g.beginPath(); g.moveTo(0, -fs); g.lineTo(fs * 0.7, fs * 0.6); g.lineTo(-fs * 0.7, fs * 0.6); g.closePath(); g.fill();
      g.rotate(-ang); g.fillStyle = '#ffd27a'; g.font = `700 ${Math.round(fs * 0.7)}px Inter, sans-serif`; g.fillText(plakOdl(d), 0, fs * 1.4); } }
  g.restore(); }
function hud_2383_lg(c) { if (!(typeof nowyCisza === 'function' && nowyCisza())) lgBanner(c); }   // P3: the wanted list's banner, the arrow to its man; v275h
// (D1945): not while a newcomer's first goals stand alone (view_nowy.js) — it comes when they end, if the list still runs
function jak_2384_pamiec() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof PLAKAT !== 'object' || !PLAKAT.on || !MAPCAP.city) return null;
  return { t: 'Miasto pamięta', d: 'po rzezi (5 ofiar w 20 s) albo pięciu gwiazdkach plakaty z twoją twarzą na murach i kioskach; gwiazdki ≥ 4 przez 8 s — '
    + 'list gończy z nagrodą i łowcy nagród w czarnych autach — przetrwaj 3 min (scenki „plakat-…”, „list-gonczy”)' }; }
