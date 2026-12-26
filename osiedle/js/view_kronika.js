// @furki rank=1976 view
// furki — M9 „Kronika miasta” (Z296 „Kronika wieczoru”, P7 odznaki, P8 SMS od Wujka; zkron, D683–D685, D688, OWN): what you SEE of the chronicle
// (kronika.js — the observer and its tables in kronika_dane.js). VIEW only: it reads the world and the observer, never writes W.
//   the evening chronicle — at 19:00 of every game day: by itself ONLY WHEN IT IS CALM (D688: your wanted level 0, standing or on foot, no mode's
//     match and no order of yours on — kronCalm), else a small card „Kronika wieczoru — G” till it is calm (it opens then) or 23:00; the
//     self-opened page closes after 40 s, on G or Esc, or as soon as it is not calm (a chase, you drive off); G opens it at any moment:
//     „KURIER ZATOKI — KRONIKA WIECZORU”, the day's chains of events each with its cause („Ulica Portowa: stłuczka → auto wybuchło → pożar,
//     wezwana straż · sprawca: Ty”), the radio's sentence of the longest one, your part, your badges of today and of all your games in this
//     browser, the uncle's texts;
//   a badge (P7) — a card at the top for 6 s when you earn it, saved in this browser (localStorage furki.odznaki: how many times, since when);
//   the phone (P8) — the uncle's SMS slides in on the right (a buzz, 9 s), read by his voice when the reader is on (view_lektor.js voiceSay).
// In the network game the host's observer decides (kronika.js kronAuto → the ops' lines over the chat, view_czat.js): a guest's page shows
// only the texts and badges for HIM (the line's dla), and its chronicle is the chains the host sent (kron.wpis — his own marked by its cause p)
// with his own badges and texts; whether the evening's page opens by itself each page decides for its own player. The split screen (ui.js
// SPLIT): each half its own player's phone, badges (the second player's saved as furki.odznaki.gracz2) and page; the page by itself when both are calm.
// Off on a ?test page (the probes' pictures) unless ?kronika=1, a scene's kronOn() or ?test=… &kronika=1; ?kronika=0 (KRONIKA=0): none of it.
const KRONV = { on: typeof location !== 'object' || !location || !/[?&](test|scena)\b/.test(location.search || '') || /[?&]kronika=1\b/.test(location.search || ''),
  open: false, auto: false, openT: 0, autoT: 40000, day: -1, pend: -1, pendDo: 4, stoi: 0.02, rusza: 0.1, store: 'furki.odznaki', sms: [], cur: {}, smsT: [4000, 11000],
  toast: [], toastT: 6000, mine: { kron: [], sms: [], odz: [] }, W: null, saved: {}, kinds: ['sms', 'odznaka', 'kron'] };   // (pend: the day whose page waits
// for calm, till 19 + pendDo h; stoi / rusza: b a step — standing still to open it, driving off closes it)
if (typeof CZATV === 'object' && CZATV && CZATV.kinds) for (const k of KRONV.kinds) if (!CZATV.kinds.includes(k)) CZATV.kinds.push(k);   // (a guest keeps these kinds)
const kronNow = () => (typeof performance === 'object' && performance ? performance.now() : Date.now());
const kronRole = () => (typeof CZATV === 'object' && CZATV ? CZATV.role : 'solo');
const kronWorld = () => (typeof W === 'object' && W && W.players ? W : null);
function kronMe() { if (typeof czatMe === 'function') { const P = czatMe(); if (P) return P; } const w = kronWorld(); return w ? w.players[0] || null : null; }
const kronTwo = () => (kronRole() === 'solo' && typeof SPLIT === 'object' && SPLIT && SPLIT.on && typeof split2 === 'function' ? split2() || null : null);   // (ui.js:
// the second player at this keyboard)
const kronLocal = () => [kronMe(), kronTwo()].filter(Boolean);   // the players of this page
const kronViewer = () => { const T = kronTwo(); return T && typeof VP === 'function' ? VP() : kronMe(); };   // whose half is being drawn (render.js VP)
const kronSeat = (pid) => { const T = kronTwo(); return T && pid === T.id ? 'gracz2' : ''; };
function kronOn() { KRONV.on = true; }   // (a scene: the chronicle on a scene page)
function kronStoreLoad(pid) { try { const o = JSON.parse(localStorage.getItem(KRONV.store + (kronSeat(pid) ? '.' + kronSeat(pid) : '')) || 'null');
  return o && o.v === 1 && o.b ? o : { v: 1, b: {} }; } catch (e) { return { v: 1, b: {} }; } }
function kronStoreAdd(b, pid) {   // one more time badge b earned in this browser (the split screen's second player: his own list)
  const o = kronStoreLoad(pid), r = o.b[b] || (o.b[b] = { n: 0, od: null }); r.n++; if (!r.od) r.od = new Date().toISOString().slice(0, 10);
  try { localStorage.setItem(KRONV.store + (kronSeat(pid) ? '.' + kronSeat(pid) : ''), JSON.stringify(o)); } catch (e) { /* (no storage: the session's list only) */ } return o; }
function kronBadge(b, pid) {   // a badge for a player of this page: the card in his half, his browser's list, today's list
  const B = typeof ODZNAKA === 'object' ? ODZNAKA[b] : null, S = KRONV.saved[pid] || (KRONV.saved[pid] = new Set()); if (!B || S.has(b)) return false; S.add(b);
  kronStoreAdd(b, pid); KRONV.mine.odz.push({ b, napis: B.napis, opis: B.opis, to: pid }); if (KRONV.on) KRONV.toast.push({ b, napis: B.napis, opis: B.opis, to: pid, t0: null });
  return true; }
function kronSms(text, to) {   // the uncle's text onto the phone (and his voice, short)
  KRONV.mine.sms.push({ text, t: kronNow(), to }); if (KRONV.mine.sms.length > 12) KRONV.mine.sms.shift(); if (!KRONV.on) return;
  KRONV.sms.push({ text, to, t0: null }); if (KRONV.sms.length > 4) KRONV.sms.shift();
  if (typeof voiceSay === 'function' && typeof PERSONY === 'object') try { voiceSay(text, PERSONY[MG.persona], { kind: 'sms' }); } catch (e) { /* (never stops the game) */ } }
function kronHear(L) {   // view_czat.js czatShow: the chronicle's lines — true: not the chat's (the phone, the chronicle); a badge stays in the chat too
  if (!L || L.who !== 'mg' || !KRONV.kinds.includes(L.k)) return false; const me = kronMe(), solo = kronRole() === 'solo';
  const mine = solo || L.dla == null || (!!me && L.dla === me.id);
  if (L.k === 'sms') { if (mine) kronSms(L.text, L.dla); return true; }
  if (L.k === 'kron') { KRONV.mine.kron.push({ text: L.text, t: kronNow(), p: Number.isInteger(L.p) ? L.p : null }); if (KRONV.mine.kron.length > 16) KRONV.mine.kron.shift();
    return true; }
  if (kronRole() === 'guest' && L.dla != null && mine && typeof ODZNAKA === 'object') {   // (the host and solo: from the observer, kronFrame)
    const b = Object.keys(ODZNAKA).find((k) => L.text.includes(`„${ODZNAKA[k].napis}”`)); if (b && me) kronBadge(b, me.id); }
  return false; }
function kronCalm(w, P, open) {   // D688: is it calm for player P — open: to open the page by itself (standing); else to keep it (not driving off)
  if (!P || P.dead || P.busted > 0 || (P.wanted | 0) > 0) return false;
  if (w.tryb && w.tryb.st === 'on') return false;   // (a mode's match on — tryb.js)
  if (w.jobs && (w.jobs.list || []).some((q) => q.by === P.id && (q.st === 'taken' || q.st === 'transit'))) return false;   // (his order on — jobs.js)
  if (P.foot || !P.car || !P.car.st) return true; return Math.abs(P.car.st.v || 0) < (open ? KRONV.stoi : KRONV.rusza); }
function kronOpen(auto) { KRONV.open = true; KRONV.auto = !!auto; KRONV.openT = kronNow(); KRONV.pend = -1; }
function kronToggle() { if (KRONV.open) KRONV.open = false; else kronOpen(false); }   // G: open — or close, also the self-opened page
function kronKey(e) {   // G: the chronicle at any moment, again: closed; Esc: closes it (before the menu's own Esc, view_title.js) — true: taken
  const q = e.target || {}; if (e.repeat || /INPUT|SELECT|TEXTAREA/.test(q.tagName || '') || !kronWorld()) return false;
  if (typeof TITLE === 'object' && TITLE && TITLE.shown) return false;
  if (e.code === 'KeyG') { kronToggle(); return true; }
  if (e.code === 'Escape' && KRONV.open) { KRONV.open = false; if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); return true; }
  return false; }
function kronFrame() {   // every frame: the observer looks (host, solo), new badges, the evening's page at 19:00 — when it is calm, else its card
  const w = kronWorld(); if (!w || typeof KRONIKA !== 'object' || !KRONIKA.on) return null;
  if (w !== KRONV.W) { KRONV.W = w; KRONV.saved = {}; KRONV.day = -1; KRONV.pend = -1; KRONV.mine = { kron: [], sms: [], odz: [] }; KRONV.open = false; }
  const guest = kronRole() === 'guest', loc = kronLocal(); if (!guest) kronLook(w);
  if (!guest) for (const P of loc) for (const g of kronOdznaki(w, P.id)) kronBadge(g.b, P.id);
  const h = typeof hourOf === 'function' ? hourOf(Math.max(0, w.cycle || 0)) : 0, d = kronDzien(w.cycle), hold = typeof TITLE === 'object' && TITLE && TITLE.shown;
  const eve = h >= KRONIKA.wieczor && h < KRONIKA.wieczor + KRONV.pendDo;
  if (KRONV.on && !hold && eve && KRONV.day !== d) { KRONV.day = d; KRONV.pend = d; }
  if (KRONV.pend >= 0 && (!eve || KRONV.pend !== d)) KRONV.pend = -1;   // (23:00, a new day: the card gives up — G still opens it)
  if (KRONV.pend === d && !KRONV.open && loc.length && loc.every((P) => kronCalm(w, P, true))) kronOpen(true);
  if (KRONV.open && KRONV.auto && (kronNow() - KRONV.openT > KRONV.autoT || !loc.every((P) => kronCalm(w, P, false)))) KRONV.open = false;
  return w; }
function kronPage(w, me) {   // the page's data for player me: the host's and solo — the observer's (kronWieczor); a guest's — what the host sent him
  const store = kronStoreLoad(me ? me.id : null), all = Object.keys(store.b).filter((b) => ODZNAKA[b]).map((b) => `${ODZNAKA[b].napis}${store.b[b].n > 1 ? ' ×' + store.b[b].n : ''}`);
  const h = typeof hourOf === 'function' ? hourOf(Math.max(0, w.cycle || 0)) : 12, hh = `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  const two = !!kronTwo(), sms = KRONV.mine.sms.filter((q) => !two || q.to == null || (me && q.to === me.id)), G = GLOS.wieczor;
  if (kronRole() === 'guest') { const K = KRONV.mine.kron, m = me ? K.filter((q) => q.p === me.id).length : 0;
    return { tytul: G.tytul, sub: `wieści od gospodarza gry · godz. ${hh}`, naglowek: K.length ? `Wpisów w kronice: ${K.length}.` : 'Gospodarz jeszcze nic nie wpisał.',
      czolowka: null, lancuchy: K.slice(-7).map((q) => { const moj = !!me && q.p === me.id;
        return { linia: q.text.replace(/^Kurier Zatoki: /, '') + (moj ? '  (Ty)' : ''), moj }; }),
      udzial: K.length ? (m ? kronFill(G.udzial, { m, l: K.length }) : G.brak) : '', dzis: KRONV.mine.odz.filter((o) => !me || o.to === me.id), all, sms }; }
  const P = kronWieczor(w, me ? me.id : null), evening = h >= KRONIKA.wieczor;
  const sub = `${evening ? 'po zmroku' : 'na bieżąco'} · dzień ${P.dzien} · godz. ${hh}${two && me ? ' · ' + kronNick(w, me.id) : ''}`;
  return { ...P, tytul: evening ? P.tytul : G.tytulDzien, sub, lancuchy: P.lancuchy.slice(-7), dzis: P.odznaki, all, sms }; }
function kronWrap(t, maxW) { const out = []; let cur = ''; for (const s of String(t).split(' ')) { const x = cur ? cur + ' ' + s : s;
  if (cur && g.measureText(x).width > maxW) { out.push(cur); cur = s; } else cur = x; } if (cur) out.push(cur); return out; }
function drawKronika(c) {   // the chronicle's page: a newspaper over the picture
  const w = kronWorld(); if (!KRONV.open || !w || typeof g !== 'object' || !g) return; const P = kronPage(w, kronViewer()), { Wd, Hd } = c;
  const pw = Math.min(Wd * 0.88, 1040), fs = Math.max(11, Math.min(17, pw / 62)), lh = fs * 1.32, x0 = (Wd - pw) / 2, ink = '#2b1f14', red = '#8a1c10', tw = pw - 2 * fs * 1.6;
  g.save(); g.font = `${fs}px Georgia, "Times New Roman", serif`;
  const rows = [];   // [text, font, colour, gap before]
  const add = (t, f, col, gap = 0, max = 3) => { g.font = f; kronWrap(t, tw).slice(0, max).forEach((l, i) => rows.push([l, f, col, i ? 0 : gap])); };
  add(P.tytul, `700 ${fs * 2}px Georgia, serif`, ink, 0, 2); add(P.sub.toUpperCase(), `600 ${fs * 0.82}px Inter, sans-serif`, '#6d5232', fs * 0.2, 1);
  add(P.naglowek, `italic 700 ${fs * 1.15}px Georgia, serif`, ink, fs * 0.8, 2); if (P.czolowka) add('„' + P.czolowka + '”', `${fs}px Georgia, serif`, ink, fs * 0.3, 4);
  add('ŁAŃCUCHY DNIA — co się stało i dlaczego', `700 ${fs * 0.85}px Inter, sans-serif`, '#6d5232', fs * 0.7, 1);
  if (!P.lancuchy.length) add('— nic. Jeszcze.', `italic ${fs}px Georgia, serif`, ink, 0, 1);
  for (const q of P.lancuchy) add((q.moj ? '▶ ' : '• ') + q.linia, `${q.moj ? 700 : 400} ${fs}px Georgia, serif`, q.moj ? red : ink, fs * 0.15, 2);
  if (P.udzial) add(P.udzial, `italic ${fs}px Georgia, serif`, ink, fs * 0.5, 1);
  add('TWOJE ODZNAKI', `700 ${fs * 0.85}px Inter, sans-serif`, '#6d5232', fs * 0.7, 1);
  add(P.dzis.length ? 'dziś: ' + P.dzis.map((o) => `„${o.napis}” (${o.opis})`).join(' · ') : 'dziś: żadnej. Wujek liczył na więcej.', `${fs}px Georgia, serif`, ink, 0, 3);
  add(P.all.length ? 'w tej przeglądarce: ' + P.all.join(' · ') : 'w tej przeglądarce: jeszcze żadnej', `${fs * 0.9}px Georgia, serif`, '#4a3826', 0, 2);
  if (P.sms.length) { add('SMS OD WUJKA ZDZISKA', `700 ${fs * 0.85}px Inter, sans-serif`, '#6d5232', fs * 0.7, 1);
    for (const s of P.sms.slice(-3)) add('„' + s.text + '”', `italic ${fs * 0.95}px Georgia, serif`, ink, 0, 2); }
  const foot = `G albo Esc — zamknij${KRONV.auto ? ' · sama zniknie, gdy ruszysz' : ''} · kronika co wieczór o ${KRONIKA.wieczor}:00 (gdy spokojnie), w każdej chwili pod G`;
  add(foot, `${fs * 0.8}px Inter, sans-serif`, '#6d5232', fs * 0.8, 1);
  const ph = rows.reduce((s, r) => s + lh + r[3], 0) + fs * 2.4, y0 = Math.max(8, (Hd - ph) / 2), a = Math.min(1, (kronNow() - KRONV.openT) / 250);
  g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, Wd, Hd); g.fillStyle = '#f1e6cc'; g.fillRect(x0, y0, pw, ph);
  g.strokeStyle = '#7a5a33'; g.lineWidth = 2; g.strokeRect(x0 + 5, y0 + 5, pw - 10, ph - 10); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  let y = y0 + fs * 1.4; rows.forEach(([t, f, col, gap], i) => { y += gap + lh; g.font = f; g.fillStyle = col; g.fillText(t, x0 + fs * 1.6, y);
    if (i === 1) { g.fillStyle = '#7a5a33'; g.fillRect(x0 + fs * 1.6, y + fs * 0.45, tw, 1.5); } });
  g.restore(); }
function drawKronCard(c) {   // D688: the evening's page waits for calm — a small card „Kronika wieczoru — G” on the right, over the phone's place
  if (!KRONV.on || KRONV.open || KRONV.pend < 0 || typeof g !== 'object' || !g) return; const { Wd, Hd } = c, fs = Math.max(11, Math.min(15, Wd / 80));
  g.save(); g.font = `700 ${fs}px Inter, sans-serif`; const t = 'Kronika wieczoru — G', bw = g.measureText(t).width + fs * 3.2, bh = fs * 2.1, x = Wd - bw - 14, y = Hd * 0.2;
  g.globalAlpha = 0.85 + 0.15 * Math.sin(kronNow() / 400); g.fillStyle = '#f1e6cc'; g.fillRect(x, y, bw, bh); g.strokeStyle = '#7a5a33'; g.lineWidth = 2;
  g.strokeRect(x + 2, y + 2, bw - 4, bh - 4); g.fillStyle = '#7a5a33'; g.fillRect(x + fs * 0.7, y + bh * 0.3, fs * 0.9, bh * 0.4);   // (a folded newspaper)
  g.fillStyle = '#2b1f14'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, x + fs * 2.1, y + bh / 2); g.restore(); }
function drawKronPhone(c) {   // the uncle's SMS on the phone, right side; then the badge's card at the top — split screen: each half its own player's
  if (typeof g !== 'object' || !g) return; const { Wd, Hd } = c, now = kronNow(), T2 = kronTwo(), V = T2 ? kronViewer() : null, key = V ? V.id : 'all';
  const mine = (q) => !V || q.to == null || q.to === V.id;
  if (!KRONV.cur[key]) { const i = KRONV.sms.findIndex(mine); if (i >= 0) { KRONV.cur[key] = KRONV.sms.splice(i, 1)[0]; KRONV.cur[key].t0 = now; } }
  const S = KRONV.cur[key]; if (S) { const dur = Math.max(KRONV.smsT[0], Math.min(KRONV.smsT[1], 2500 + S.text.length * 60)), age = now - S.t0;
    if (age > dur) KRONV.cur[key] = null; else { const pw = Math.max(180, Math.min(300, Wd * 0.18)), fs = Math.max(11, pw / 17), lh = fs * 1.3;
      g.save(); g.font = `600 ${fs}px Inter, sans-serif`; const L = kronWrap(S.text, pw - fs * 2.2).slice(0, 7), ph = fs * 5.4 + L.length * lh;
      const slide = Math.min(1, age / 250) * Math.min(1, (dur - age) / 300), buzz = age < 450 ? Math.sin(age / 18) * 3 : 0;
      const x = Wd - (pw + 14) * slide + buzz, y = Hd * 0.28; g.globalAlpha = Math.max(0, slide);
      g.fillStyle = '#1b1612'; g.fillRect(x, y, pw, ph); g.fillStyle = '#b9c99f'; g.fillRect(x + fs * 0.6, y + fs * 2.2, pw - fs * 1.2, ph - fs * 3.4);
      g.fillStyle = '#ffb347'; g.font = `700 ${fs * 0.8}px Inter, sans-serif`; g.textAlign = 'left'; g.fillText('SMS · WUJEK ZDZISIEK', x + fs * 0.7, y + fs * 1.4);
      g.fillStyle = '#1f2a14'; g.font = `600 ${fs}px Inter, sans-serif`; L.forEach((l, i) => g.fillText(l, x + fs * 1.1, y + fs * 3.4 + i * lh));
      g.fillStyle = '#6b5b45'; g.fillRect(x + pw / 2 - fs, y + ph - fs * 0.8, fs * 2, fs * 0.3); g.restore(); } }
  const ti = KRONV.toast.findIndex(mine); if (ti < 0) return; const T = KRONV.toast[ti]; if (T.t0 == null) T.t0 = now; const age = now - T.t0;
  if (age > KRONV.toastT) { KRONV.toast.splice(ti, 1); return; }
  const fs = Math.max(13, Wd / 62); g.save(); g.globalAlpha = Math.min(1, age / 200, (KRONV.toastT - age) / 400); g.font = `800 ${fs * 1.15}px Inter, sans-serif`;
  const t1 = `ODZNAKA: ${T.napis}`, t2 = T.opis; const bw = Math.max(g.measureText(t1).width, fs * 0.8 * t2.length * 0.55) + fs * 2.4, bx = (Wd - bw) / 2, by = Hd * 0.13;
  g.fillStyle = 'rgba(22,14,6,0.88)'; g.fillRect(bx, by, bw, fs * 3.4); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.strokeRect(bx + 2, by + 2, bw - 4, fs * 3.4 - 4);
  g.textAlign = 'center'; g.fillStyle = '#ffcf7a'; g.fillText(t1, Wd / 2, by + fs * 1.5); g.font = `500 ${fs * 0.8}px Inter, sans-serif`; g.fillStyle = '#ffe2b0';
  g.fillText(t2, Wd / 2, by + fs * 2.7); g.restore(); }
if (typeof addEventListener === 'function' && typeof document !== 'undefined') addEventListener('keydown', kronKey, true);   // G and Esc (kronKey) — in the capture
// phase, registered before the start menu's (view_title.js loads after): Esc on an open chronicle closes it, not opens the menu
if (typeof keyCardRows === 'function') { const kc1 = keyCardRows;   // the key card (view_keycard.js): G, before the pause's row
  keyCardRows = (o) => { const R = kc1(o); if (typeof KRONIKA !== 'object' || !KRONIKA.on) return R; const i = R.findIndex((r) => /^P\b/.test(r[0]));
    R.splice(i < 0 ? R.length : i, 0, ['G', 'kronika dnia: łańcuchy zdarzeń z przyczyną, Twoje odznaki, SMS-y od Wujka (sama co wieczór o 19:00, gdy spokojnie; G albo Esc zamyka)']); return R; }; }
if (typeof document === 'object' && document && document.querySelector && typeof KRONIKA === 'object' && KRONIKA.on) {   // the legend „Sterowanie”: its line
  const ul = document.querySelector('ul.keys'); if (ul && typeof ul.append === 'function') { const li = document.createElement('li'), k = document.createElement('kbd');
    k.textContent = 'G'; li.append(k, ' kronika miasta: co się dziś stało i dlaczego, Twoje odznaki, SMS-y od Wujka Zdziśka (M9)'); ul.append(li); } }
// A1-lite (v238): this module's draw layers — found by render.js in rank order
function hud_2391_kronPhone(c) { if (kronFrame()) { drawKronPhone(c); drawKronCard(c); } }   // M9 (P8, P7): the uncle's SMS, the badge's card; D688: the evening's card
function hud_2392_kronika(c) { drawKronika(c); }   // M9 (Z296): the evening chronicle (G)
