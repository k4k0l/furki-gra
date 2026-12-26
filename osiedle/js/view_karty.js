// @furki rank=1977 view
// furki — Z320 (zmg7, D450; AGENTOWE §12): tokens, cards and districts from W.eko (the host's or the frame's copy) — drawing only, never W.
// Tab: the fan; 5–9 play card 1–5, 0 buys a card, J the district you stand in at the price you see — chat lines the host makes commands of.
const KARTYV = { fan: false, seen: null, fx: [], open: 0, T: { coin: 700, in: 700, flag: 1800 } };
const kvW = () => (typeof W === 'object' && W && W.players ? W : null);
const kvMe = () => { const w = kvW(); return w && (typeof czatMe === 'function' ? czatMe() : w.players[0]); };
const kvNow = () => (typeof performance === 'object' ? performance.now() : 0);
function kvKey(e) {   // (not while typing nor in the chat line)
  const w = kvW(), me = kvMe(), d = /^Digit([05-9])$/.exec(e.code || ''), say = (t) => typeof czatSend === 'function' && czatSend(t);
  if (!w || !w.eko || !me || e.repeat || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName) || (typeof CZATV === 'object' && CZATV.open)) return;
  if (e.code === 'Tab') { e.preventDefault(); KARTYV.fan = !KARTYV.fan; } else if (d) say(d[1] === '0' ? '/kup' : `/karta ${d[1] - 4}`);
  else if (e.code === 'KeyJ') say('/dzielnica ' + kCena(w, kDzOf(w, me))); }
function kvCard(x, y, w, k, key, a) {   // a card: red band, its name, tokens and the pace's class, the key that plays it
  const D = KARTY.talia[k], h = w * 1.4; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#f3e6cc'; g.fillRect(-w / 2, -h / 2, w, h);
  g.strokeRect(-w / 2, -h / 2, w, h); g.fillStyle = '#d23a2a'; g.fillRect(-w / 2, -h / 2, w, h * 0.18); g.fillStyle = '#1a1208'; g.textAlign = 'center';
  g.font = `700 ${Math.round(w * 0.13)}px Inter, sans-serif`; D.n.split(' ').forEach((s, i) => g.fillText(s, 0, -h * 0.15 + i * w * 0.16));
  g.fillText(`${D.z} żet.${D.r ? ' · ' + D.r : ''}`, 0, h * 0.42); g.fillStyle = '#fff'; g.fillText(key, 0, -h * 0.36); g.restore(); }
function kvMsg(w) {   // the host: the automat's refusals of a chat wish (karty.js kartyHear) → the uncle's line to everyone; Z341 (D488): kind 'nie'
  // (the voice's queue merges them), the same refusal again within 4 s not posted twice (a card key held down, pressed five times)
  const q = w && typeof czatHub === 'function' && mgAutoOf(w).ek; if (!q || !q.msg) return; const t0 = kvNow();
  for (const t of q.msg.splice(0)) { const P = KARTYV.nie; if (P && P[0] === t && t0 - P[1] < 4000) continue; KARTYV.nie = [t, t0];
    const L = czatHub().add('mg', null, mgP().imie, t); if (L) { L.k = 'nie'; czatOut(L); } } }
function hud_2380_karty(c) {   // Z320: the counter with its coin, the fan, a falling flag; on the whole map (M) the legend line
  const w = kvW(), E = w && w.eko, me = kvMe(); kvMsg(w); if (!E || !KARTY.on || (typeof TITLE === 'object' && TITLE && TITLE.shown)) return;
  const { Wd, Hd } = c, t = kvNow(), F = KARTYV.fx, S = KARTYV.seen, D = kartyDz(), h = (me && E.h[me.id]) || [], n = me ? E.t[me.id] | 0 : 0, id = E.guest + ':' + w.seed;
  if (S && S.id === id) { if (n > S.n) F.push({ k: 'coin', t }); if (h.length > S.h) { F.push({ k: 'in', t }); KARTYV.open = t + 2600; }   // (a drawn card shows the fan)
    for (const d in E.dz) if (S.dz[d] !== E.dz[d]) F.push({ k: 'flag', t, d, who: E.dz[d] }); }
  KARTYV.seen = { id, n, h: h.length, dz: { ...E.dz } }; KARTYV.fx = F.filter((f) => t - f.t < KARTYV.T[f.k]);
  const cw = Math.round(Math.max(44, Math.min(Wd / 16, 90))), cx = Wd / 2, by = Hd - cw * 0.35, fx = (k) => KARTYV.fx.find((f) => f.k === k);
  const txt = (s, x, y, px, al, col = '#ffd84a') => { g.font = `800 ${px}px Inter, sans-serif`; g.textAlign = al; g.fillStyle = col; g.strokeText(s, x, y, Wd - 8); g.fillText(s, x, y, Wd - 8); };
  g.save(); g.lineWidth = 3; g.strokeStyle = '#1a1208';
  if (typeof miniMode === 'function' && miniMode() === 'big') { const v = miniView(Wd, Hd, 'big', 0, 0), fs = Math.max(11, v.w / 48), y = miniLegNext();   // (zwyp2: the legend's next line)
    txt(`Karty: Tab wachlarz · 5–9 zagraj · 0 dobierz (1 żeton) · J kup dzielnicę (Z320)${D.length ? ' · dzielnice: ' + (Object.keys(E.dz).map((k) => `${D[k].name} — ${mgNick(w, E.dz[k])}`).join(', ')
      || 'wszystkie wolne') : ''}`, cx, y, Math.round(fs * 0.75), 'center');
  } else if (me) { const lab = `${n}/9 · ${h.length} kart (Tab)`, lx = cx - cw * 2.7, coin = fx('coin'), fin = fx('in'), r = cw * 0.22;
    txt(lab, lx, by - cw * 0.2, Math.round(cw * 0.3), 'right'); g.fillStyle = '#ffd84a'; g.beginPath();   // (the coin turns when the purse grew)
    g.ellipse(lx - g.measureText(lab).width - cw * 0.3, by - cw * 0.3, Math.max(1, r * Math.abs(Math.cos(coin ? (t - coin.t) / 56 : 0))), r, 0, 0, 7); g.fill(); g.stroke();
    if (KARTYV.fan || t < KARTYV.open) h.forEach((k, i) => { const m = i - (h.length - 1) / 2, u = fin && i === h.length - 1 ? Math.min(1, (t - fin.t) / 700) : 1;
      kvCard(cx + m * cw * 0.8, by - cw * 0.9 + (1 - u) * cw * 2 + Math.abs(m) * cw * 0.08, cw, k, String(i + 5), m * 0.12); });
    KARTYV.fx.filter((f) => f.k === 'flag').forEach((f, i) => { const y = Hd * 0.12 + Math.min(1, (t - f.t) / 720) * Hd * 0.18 + i * cw, x = cx - cw * 1.6;   // (it falls with its name)
      g.fillStyle = '#1a1208'; g.fillRect(x - cw * 0.45, y - cw * 0.55, cw * 0.09, cw * 1.1); g.fillStyle = ['#ffb347', '#7cc6e8', '#ff7ae0', '#9be06a'][f.who & 3]; g.fillRect(x - cw * 0.36, y - cw * 0.55, cw * 0.8, cw * 0.5);
      txt(`${D[f.d].name} — ${mgNick(w, f.who)}`, cx - cw, y, Math.round(cw * 0.3), 'left', '#f3e6cc'); }); }
  g.restore(); }
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // the key card: one row for the cards, before the pause's
  keyCardRows = (o) => { const R = kc0(o), i = R.findIndex((r) => /^P\b/.test(r[0])); R.splice(i < 0 ? R.length : i, 0, ['Tab · 5–9 · 0 · J', 'karty: wachlarz · zagraj · dobierz za żeton · kup dzielnicę (Z320)']); return R; }; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined') addEventListener('keydown', kvKey);
