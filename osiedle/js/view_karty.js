// @furki rank=1977 view
// furki — Z320 (zmg7, D450; AGENTOWE §12): tokens, cards and districts from W.eko (the host's or the frame's copy) — drawing only, never W.
// Tab: the fan; 5–9 play card 1–5, 0 buys a card, J the district you stand in at the price you see — chat lines the host makes commands of.
// Z437 D5 (zlanD, D893): J with fewer tokens than the price (none at all: any price) sends nothing — its line over your counter, on this page.
const KARTYV = { fan: false, seen: null, fx: [], open: 0, T: { coin: 700, in: 700, flag: 1800 }, hint: null, hintMs: 2500 };   // hint: J's own line (Z437 D5)
const kvW = () => (typeof W === 'object' && W && W.players ? W : null);
const kvMe = () => { const w = kvW(); return w && (typeof czatMe === 'function' ? czatMe() : w.players[0]); };
const kvNow = () => (typeof performance === 'object' ? performance.now() : 0);
function kvKey(e) {   // (not while typing nor in the chat line)
  const w = kvW(), me = kvMe(), d = /^Digit([05-9])$/.exec(e.code || ''), say = (t) => typeof czatSend === 'function' && czatSend(t);
  if (!w || !w.eko || !me || e.repeat || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName) || (typeof CZATV === 'object' && CZATV.open)) return;
  if (e.code === 'Tab') { e.preventDefault(); KARTYV.fan = !KARTYV.fan; } else if (d) say(d[1] === '0' ? '/kup' : `/karta ${d[1] - 4}`);
  else if (e.code === 'KeyJ') { const c = kCena(w, kDzOf(w, me)), n = kartyTok(w, me.id);   // Z437 D5 (D893): no tokens for it — a hint here, nothing on the chat
    if (n < Math.max(1, c)) KARTYV.hint = { t: kvNow(), s: `J — kup dzielnicę: ${c ? `kosztuje ${c} żet.` : 'stań w dzielnicy'}, masz ${n}` }; else say('/dzielnica ' + c); } }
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
function hud_2380_karty(c) {   // Z320: the counter with its coin, the fan, a falling flag (zmapa: its words on the whole map are JAK GRAĆ's — jak_2380_karty)
  const w = kvW(), E = w && w.eko, me = kvMe(); kvMsg(w); if (!E || !KARTY.on || (typeof TITLE === 'object' && TITLE && TITLE.shown)) return;
  const { Wd, Hd } = c, t = kvNow(), F = KARTYV.fx, S = KARTYV.seen, D = kartyDz(), h = (me && E.h[me.id]) || [], n = me ? E.t[me.id] | 0 : 0, id = E.guest + ':' + w.seed;
  if (S && S.id === id) { if (n > S.n) { F.push({ k: 'coin', t }); kvFirst(w, E, me, n - S.n, t); }   // (D1782: the first token's words)
    if (h.length > S.h) { F.push({ k: 'in', t }); KARTYV.open = t + 2600; }   // (a drawn card shows the fan)
    for (const d in E.dz) if (S.dz[d] !== E.dz[d]) F.push({ k: 'flag', t, d, who: E.dz[d] }); }
  KARTYV.seen = { id, n, h: h.length, dz: { ...E.dz } }; KARTYV.fx = F.filter((f) => t - f.t < KARTYV.T[f.k]);
  const cw = Math.round(Math.max(44, Math.min(Wd / 16, 90))), cx = Wd / 2, by = Hd - cw * 0.35, fx = (k) => KARTYV.fx.find((f) => f.k === k);
  const txt = (s, x, y, px, al, col = '#ffd84a') => { g.font = `800 ${px}px Inter, sans-serif`; g.textAlign = al; g.fillStyle = col; g.strokeText(s, x, y, Wd - 8); g.fillText(s, x, y, Wd - 8); };
  g.save(); g.lineWidth = 3; g.strokeStyle = '#1a1208';
  if (me && !(typeof miniBig === 'function' && miniBig()) && !(typeof OKOV === 'object' && OKOV && OKOV.on)) {   // (zmapa: the open map has the screen to itself; U-29: nor in Oko)
    const coin = fx('coin'), fin = fx('in'), H = KARTYV.hint, B = typeof dolBox === 'function' ? dolBox(c, 'karty') : null;
    kvZetony(w, me, n, t);   // v276g (D2158): the counter explained once, with the arrow to the nearest job
    if (B) kvDol(c, B, n, h.length, coin, t, H && t - H.t < (H.ms || KARTYV.hintMs) ? H.s : null);   // zui4 (D1050, U-07): the counter in its compartment (view_dol.js)
    else { const kart = typeof odmLiczba === 'function' ? odmLiczba(h.length, 'karta', 'karty', 'kart') : 'kart';   // (v277a, D2175: „1 karta”, „3 karty”)
      const lab = `${n}/9 · ${h.length} ${kart} (Tab)`, lx = cx - cw * 2.7, r = cw * 0.22; txt(lab, lx, by - cw * 0.2, Math.round(cw * 0.3), 'right');
      if (H && t - H.t < (H.ms || KARTYV.hintMs)) txt(H.s, cx, by - cw * 0.75, Math.round(cw * 0.28), 'center', '#ffb08a');   // (Z437 D5: J without tokens — this page only)
      g.fillStyle = '#ffd84a'; g.beginPath();   // (the coin turns when the purse grew)
      g.ellipse(lx - g.measureText(lab).width - cw * 0.3, by - cw * 0.3, Math.max(1, r * Math.abs(Math.cos(coin ? (t - coin.t) / 56 : 0))), r, 0, 0, 7); g.fill(); g.stroke(); }
    const pop = KVPOP.on && !KARTYV.fan && t < KARTYV.open && h.length ? kvPopAt(c, B, cw, by) : null;   // v276g (D2157): a card drawn by itself — alone, in a free place
    if (pop) { kvCard(pop[0], pop[1], cw, h[h.length - 1], String(h.length + 4), 0); KARTYV.popAt = pop; if (typeof ukladKom === 'function') ukladKom('kartaNowa', pop[0] - cw / 2, pop[1] - cw * 0.7, cw, cw * 1.4); }
    else if (KARTYV.fan || (!KVPOP.on && t < KARTYV.open)) h.forEach((k, i) => { const m = i - (h.length - 1) / 2, u = fin && i === h.length - 1 ? Math.min(1, (t - fin.t) / 700) : 1;
      kvCard(cx + m * cw * 0.8, (B ? B.y - cw * 0.75 : by - cw * 0.9) + (1 - u) * cw * 2 + Math.abs(m) * cw * 0.08, cw, k, String(i + 5), m * 0.12); });
    KARTYV.fx.filter((f) => f.k === 'flag').forEach((f, i) => { const y = Hd * 0.12 + Math.min(1, (t - f.t) / 720) * Hd * 0.18 + i * cw, x = cx - cw * 1.6;   // (it falls with its name)
      g.fillStyle = '#1a1208'; g.fillRect(x - cw * 0.45, y - cw * 0.55, cw * 0.09, cw * 1.1); g.fillStyle = ['#ffb347', '#7cc6e8', '#ff7ae0', '#9be06a'][f.who & 3]; g.fillRect(x - cw * 0.36, y - cw * 0.55, cw * 0.8, cw * 0.5);
      txt(`${D[f.d].name} — ${mgNick(w, f.who)}`, cx - cw, y, Math.round(cw * 0.3), 'left', '#f3e6cc'); }); }
  g.restore(); }
// v276g (D2157; the newcomer's audit 30.12 item 5: at 112 s a drawn card „Nalot policji na rywala” lay on the order's bar and on the GPS arrow's label, the
// next card's corner under it): the card drawn by itself shows ALONE (the whole fan only on Tab), in the first place clear of the messages' slots — the
// order's bar, the GPS arrow and its label, the strip, the tutorial's line — and of the corner map: over the counter, then up the screen, then to the
// sides; nowhere free — not shown (Tab shows the fan). KVPOP.on false: as v276e
const KVPOP = { on: true, keys: ['zlecenie', 'gps', 'gpsNapis', 'komunikaty', 'cel', 'karta', 'tryb', 'latwe'] };
function kvPopAt(c, B, cw, by) {   // → [x, y] the new card's centre clear of KVPOP.keys' boxes (view_uklad.js), or null
  if (typeof ukladWolne !== 'function') return null; const { Wd, Hd } = c, h = cw * 1.4, y0 = B ? B.y - cw * 0.75 : by - cw * 0.9, P = [];
  for (let k = 0; k < 8; k++) for (const x of [B ? B.x + B.w / 2 : Wd / 2, Wd * 0.3, Wd * 0.7]) { const y = y0 - k * cw * 0.5; if (y - h / 2 >= Hd * 0.58) P.push([x, y]); }
  const mini = typeof hudMini === 'function' ? hudMini(c) : null, bar = typeof dolBox === 'function' ? dolBox(c, 'bar') : null;
  const q = ukladWolne(P.map(([x, y]) => ({ x: x - cw / 2 - 3, y: y - h / 2 - 3, w: cw + 6, h: h + 6, p: [x, y] })), KVPOP.keys, [mini, bar].filter(Boolean));
  return q ? q.p : null; }
// v276g (D2158; the newcomer's audit 30.12 item 4: „żetony 0/9” from the first second, never a word in 3 minutes — D1782 speaks at the first token, which
// a newcomer does not get): ONE line in the feed the first time the counter is on the screen and the start's rush is over (the key card gone, the
// tutorial at its order's step or done, or KVZW.T ms after the counter first showed; not in a chase nor the water) — what a token is, where you get one, what it buys — and the GPS
// arrow to the nearest job (a taxi rank, else a pizzeria) for KVZW.navT ms, after the tutorial's own target. Once a browser (furki.zetonyPokaz; a token
// already earned: D1782 told it). Never on a ?test / ?scena page (padhPage). KVZW.on false: as v276e
const KVZW = { on: true, key: 'furki.zetonyPokaz', T: 90000, navT: 25000, t0: null, done: false, nav: null };
function kvZetony(w, me, n, t) {   // the line, once (see above)
  if (!KVZW.on || KVZW.done || !me || !(typeof padhPage === 'function' && padhPage())) return; if (KVZW.t0 == null) KVZW.t0 = t;
  let known = false; try { known = localStorage.getItem(KVZW.key) === '1' || localStorage.getItem(KVZET.key) === '1'; } catch (e) { known = false; }
  if (known) { KVZW.done = true; return; }
  if ((me.wanted | 0) > 0 || me.dead || me.busted || (me.foot && me.foot.swim)) return;   // (a chase, the water, a death: later — the probe's arrow to a taxi while drowning)
  if (typeof keyCardUp === 'function' && keyCardUp()) return; const S = typeof CEL === 'object' && CEL ? CEL.st : null, run = !!(S && !S.off && !S.fin);
  if (run && !(typeof SAMV === 'object' && SAMV && SAMV.cur === 'zlecenie') && t - KVZW.t0 < KVZW.T) return;   // (the tutorial's first steps stand alone)
  KVZW.done = true; try { localStorage.setItem(KVZW.key, '1'); } catch (e) { /* (no storage) */ }
  const at = posOf(w, me), near = (k) => (typeof samPlaces === 'function' && typeof samNearest === 'function' ? samNearest(samPlaces(k), at) : null);
  const R = near('taxi'), Q = R ? { ...R, lab: 'postój taxi' } : (near('pizza') ? { ...near('pizza'), lab: 'pizzeria' } : null);
  if (Q) KVZW.nav = { x: Q.x, y: Q.y, lab: Q.lab, until: t + KVZW.navT };
  const mob = typeof MOB === 'object' && MOB && MOB.on, licz = mob ? `●${n}/9 u góry` : `${n} z 9, u dołu`, karta = mob ? '☰ → KARTY' : 'Tab';
  KVZW.line = `Żetony (${licz}) dostajesz za robotę: zlecenie 1, wygrany wyścig 2. Za żetony grasz kartami — ${karta}.`
    + (Q ? ` Najbliższa robota: ${Q.lab} — strzałka prowadzi.` : '');
  if (typeof msgSay === 'function') msgSay(me, KVZW.line, 'info'); }
function kvZetNav(Wx, P) {   // view_gps.js NAVSRC: the nearest job's arrow for a while after that line (after the missions' and the tutorial's)
  const N = KVZW.nav; if (!N || kvNow() > N.until || (typeof celMe === 'function' && P !== celMe()) || (P.wanted | 0) > 0 || (P.foot && P.foot.swim)) return null; return { x: N.x, y: N.y, col: '#ffd84a', lab: N.lab, key: 'zet:' + N.lab }; }
if (typeof NAVSRC === 'object' && Array.isArray(NAVSRC)) NAVSRC.push(kvZetNav);
// D1782 (Michał 29.12 14:35 „Nie mam też pojęcia w niby jaki sposób zbiera się żetony...”): the first token this browser ever gets says where it came
// from and what it buys — a line over the counter for 9 s, the same in the feed, and the uncle once in his own words (only this page: nothing on the tape)
const KVZET = { key: 'furki.zetonyWiem', ms: 9000, za: { zlecenie: 'za zlecenie', wyscig: 'za wygrany wyścig', czynsz: 'czynsz z twojej dzielnicy' },
  co: 'wydasz: 0 dobiera kartę (1 żet.), 5–9 gra kartą, J kupuje dzielnicę', wujek: 'Masz pierwszy żeton, {nick}. Nie liż, nie gryź, to nie złoto. '
    + 'Za robotę dostajesz jeden, za wygrany wyścig dwa, a jak kupisz dzielnicę, to ona ci co minutę płaci — jak każda dzielnica, ze strachu. '
    + 'Zero to karta, J to dzielnica. Wydaj, zanim cię ktoś zakopie razem z nimi.' };
function kvSkad(E, me, d) {   // pure-ish: how the purse just grew — the newest earning booked for me, else the uncle's (moc.kasa) or Zdzisiek's loan
  const g = (E.got || []).at(-1), z = g && /^(zlecenie|wyscig)/.exec(g); if (z && KVZET.seen !== g) { KVZET.seen = g; return KVZET.za[z[1]]; }
  if (E.rent && me && E.rent[me.id] != null && E.rent[me.id] !== KVZET.rent) { KVZET.rent = E.rent[me.id]; return KVZET.za.czynsz; }
  return d >= 3 && E.dl && me && E.dl[me.id] != null ? 'pożyczka u Zdziśka' : 'od wujka'; }
const kvNick = (w, me) => { const s = typeof mgNick === 'function' ? mgNick(w, me.id) : ''; return !s || /^gracz \d+$/.test(s) ? 'młody' : s; };   // (no nickname: „młody”)
function kvFirst(w, E, me, d, t) {   // the first token's words, once a browser (the next ones: the coin turns, as before)
  const za = kvSkad(E, me, d); let known = false; try { known = localStorage.getItem(KVZET.key) === '1'; localStorage.setItem(KVZET.key, '1'); } catch (e) { known = KVZET.done; }
  if (known || KVZET.done || !me) return; KVZET.done = true; const s = `ŻETON +${d} — ${za} · ${KVZET.co}`; KARTYV.hint = { t, s, ms: KVZET.ms };
  if (typeof msgSay === 'function') msgSay(me, `Żeton +${d} (${za}): zlecenie daje 1, wygrany wyścig 2, twoja dzielnica 1 co minutę · ${KVZET.co}`, 'info');
  if (typeof czatHub === 'function' && typeof czatOut === 'function' && typeof mgP === 'function') {
    const L = czatHub().add('mg', null, mgP().imie, KVZET.wujek.replace('{nick}', kvNick(w, me))); if (L) czatOut(L); } }
const kvKart = (k) => odmLiczba(k, 'karta', 'karty', 'kart');   // pure: 1 karta, 2–4 karty, 5 kart
// v275h (D1953; D1920 item 10, room/08: „0/9 · 1 karta (Tab)” from the first second, nobody knew what 0/9 is): the counter says what it counts —
// „żetony 0 z 9 · 1 karta — pokaż: Tab”, shorter where the compartment is narrow. KVSLOWA.on false: as v275
const KVSLOWA = { on: true };
function kvDolTxt(n, k) {   // pure: the ways to say the counter, longest first (view_dol.js dolFont takes the first that fits)
  const v0 = [`${n}/9 · ${k} ${kvKart(k)} (Tab)`, `${n}/9 · ${k} ${kvKart(k)}`, `${n}/9 · ${k} k.`, `${n}/9`]; if (!KVSLOWA.on) return v0;
  return [`żetony ${n} z 9 · ${k} ${kvKart(k)} — pokaż: Tab`, `żetony ${n}/9 · ${k} ${kvKart(k)} (Tab)`, `żetony ${n}/9 · ${k} ${kvKart(k)}`, ...v0.slice(2)]; }
function kvDol(c, B, n, k, coin, t, hint) {   // zui4 (D1050, U-07): the coin and „3/9 · 1 karta (Tab)” in the bar's middle compartment; J's refusal over it
  const r = B.h * 0.28, cx0 = B.x + 10 + r; g.save(); dolPlate(B); g.fillStyle = '#ffd84a'; g.strokeStyle = '#1a1208'; g.lineWidth = 2; g.beginPath();   // (the coin turns when the purse grew)
  g.ellipse(cx0, B.y + B.h / 2, Math.max(1, r * Math.abs(Math.cos(coin ? (t - coin.t) / 56 : 0))), r, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  dolText(c, 'karty', kvDolTxt(n, k), { col: '#ffd84a', x0: 20 + 2 * r, noPlate: true });   // (narrow: shorter)
  if (hint) { const px = Math.max(12, Math.round(c.Wd / 56)); g.save(); g.font = `800 ${px}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3;
    g.strokeStyle = '#1a1208'; g.fillStyle = '#ffb08a'; g.strokeText(hint, B.x + B.w / 2, B.y - px * 0.6, c.Wd - 8); g.fillText(hint, B.x + B.w / 2, B.y - px * 0.6, c.Wd - 8); g.restore(); } }
function jak_2380_karty() {   // zmapa (D924): was a line under the whole map — now a row of JAK GRAĆ → CO JEST W GRZE (view_title.js)
  const w = kvW(), E = w && w.eko; if (!E || !KARTY.on) return null; const D = kartyDz();
  return { t: 'Karty i dzielnice', d: `Tab wachlarz · 5–9 zagraj · 0 dobierz (1 żeton) · J kup dzielnicę (Z320) · ŻETONY: +1 za zlecenie (taxi, pizza, `
    + `telefon od wujka), +2 za wygrany wyścig, +1 co minutę z twojej dzielnicy, czasem od wujka${D.length ? ' · dzielnice: '
    + (Object.keys(E.dz).map((k) => `${D[k].name} — ${mgNick(w, E.dz[k])}`).join(', ') || 'wszystkie wolne') : ''}` }; }
if (typeof keyCardRows === 'function') { const kc0 = keyCardRows;   // the key card: one row for the cards, before the pause's
  keyCardRows = (o) => { const R = kc0(o), i = R.findIndex((r) => /^P\b/.test(r[0])); R.splice(i < 0 ? R.length : i, 0, Object.assign(['Tab · 5–9 · 0 · J', 'karty: wachlarz · zagraj · dobierz za żeton · kup dzielnicę (Z320)'],
    { id: 'karty', akcje: ['wachlarz', 'zagraj', 'dobierz', 'dzielnica'] })); return R; }; }   // (v285f: id, akcje — view_pad.js PADKLAW)
if (typeof addEventListener === 'function' && typeof document !== 'undefined') addEventListener('keydown', kvKey);
