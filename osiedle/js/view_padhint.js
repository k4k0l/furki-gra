// @furki rank=1963 view
// furki — Z464 / Z465 (Michał 27.12 18:16, his children at the game: „nie wiedziały, jak w to "się gra"”, „młody odpuścił w pierwszych 3
// minutach”; zpad, D996–D998, OWN, to his veto): what the screen says to a newcomer, a pad's or the keys'.
//   The pad's card (padCard): the first time a pad is used in this browser — what every button does (view_pad.js PADKLAW), in its family's
//     names and colours (Xbox A B X Y; PlayStation ✕ ○ □ △), 20 s or until a button after 3 s; the keys' card (view_keycard.js) goes away for it.
//   The pad's line (padStrip): for 30 s after the hands move from the keys to a pad — the few buttons that matter now (walking or driving).
//   The first goal (CEL): from the first game in view, at most CEL.T — one big line at a time: get into a car (on foot), follow the arrow to
//     a crate, smash it, find the other person in the game (a network room or DWÓCH GRACZY; none — skipped), then „Brawo!”; with the arrow
//     round you to its target (as view_gps.js draws the mission's). Once per browser (furki.cel), or with ?cel=1.
//   The question (latweAsk, view_latwe.js): „Pierwszy raz? Łatwe sterowanie”, once per browser, 15 s; the switch's word (LATWE.toast).
// Never on a ?test or ?scena page (the probes) nor a headless one (no navigator.userAgent: the node-canvas tests, render_node.js), unless ?podp=1
// (the screenshots of this branch). View layer only: reads W, never writes it.
const PADV = { card: null, cardKey: 'furki.padcard', strip: 30000, cardT: 20000, guard: 3000, seenSince: -1 };
const CEL = { T: 120000, key: 'furki.cel', st: null, near: 5, find: 6, okT: 4000 };
function padhPage() { const q = typeof location === 'object' && location ? location.search || '' : '';
  if (/[?&]podp=1/.test(q)) return true; if (/[?&](test|scena)\b/.test(q)) return false;
  return typeof navigator === 'object' && !!navigator && !!navigator.userAgent; }   // (v270 fix, D1032: nor a headless page — no userAgent, as view_crt.js
// crtCpuOk: the node-canvas tests and render_node.js draw whole frames with no address; the goal's line and arrow, the easy mode's question and the
// no-pad line drew into them — z328, z331, z453 red at the zpad merge; the no-pad line only in the first frame: two draws differed)
function padhWhen() {   // '' — the game is in view; else why not (the start screen, the start's flight, loading)
  if (typeof TITLE === 'object' && TITLE && (TITLE.shown || (typeof window !== 'undefined' && window.ATTRACT))) return 'title';
  if (typeof INTRO === 'object' && INTRO && INTRO.st) return 'flight'; if (typeof W !== 'object' || !W || !W.players || !W.players.length) return 'loading';
  return ''; }
const padhStore = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) === '1'; localStorage.setItem(k, '1'); } catch (e) { return v === undefined; } return true; };
const padhPad = () => typeof PAD === 'object' && PAD.src === 'pad';
function padhKeyOf(b) {   // pure: a button's hint for the keys' player (the goal line names the key when no pad is in hand)
  return { A: 'E', X: 'F', B: 'Spacja', RT: '↑', LT: '↓', LS: 'strzałki', START: 'Esc', SELECT: 'M' }[b] || b; }
function padhFont(fs, w = 700) { return `${w} ${Math.round(fs)}px "Space Grotesk", Inter, sans-serif`; }
function padChip(x, y, b, fs, fam = typeof PAD === 'object' ? PAD.fam : 'xbox', draw = true) {   // a button's chip at (x, y — its middle line) → its width
  if (String(b).includes('+')) { let w = 0; g.font = padhFont(fs * 0.8); const pw = g.measureText('+').width + fs * 0.2;   // v285f: a chord „LB+Y” — two chips, „+” between
    String(b).split('+').forEach((q, i) => { if (i) { if (draw) { g.save(); g.font = padhFont(fs * 0.8); g.fillStyle = '#ffe1a8'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('+', x + w + fs * 0.1, y); g.restore(); } w += pw; } w += padChip(x + w, y, q, fs, fam, draw); }); return w; }
  const t = typeof padGlyph === 'function' ? padGlyph(b, fam) : b, face = typeof PADCOL === 'object' && PADCOL[fam] ? PADCOL[fam][b] : null;
  g.font = padhFont(fs * (t.length > 3 ? 0.62 : 0.8)); const tw = g.measureText(t).width, h = fs * 1.15, w = face ? h : Math.max(h, tw + fs * 0.6);
  if (!draw) return w; g.save(); g.fillStyle = face ? 'rgba(20,16,12,0.95)' : '#2a2219'; g.strokeStyle = face || '#ffb347'; g.lineWidth = Math.max(2, fs / 9);
  g.beginPath(); if (face) g.arc(x + w / 2, y, h / 2, 0, Math.PI * 2); else if (g.roundRect) g.roundRect(x, y - h / 2, w, h, h * 0.3); else g.rect(x, y - h / 2, w, h);
  g.fill(); g.stroke(); g.fillStyle = face || '#ffe1a8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + w / 2, y + fs * 0.04); g.restore(); return w; }
function padhKey(x, y, k, fs, draw = true) {   // a key's chip for the keys' player → its width
  g.font = padhFont(Math.max(fs * 0.72, celChipMin())); const w = Math.max(fs * 1.15, g.measureText(k).width + fs * 0.6), h = fs * 1.15; if (!draw) return w;
  g.save(); g.fillStyle = '#efe3cf'; g.strokeStyle = '#7a6448'; g.lineWidth = Math.max(1.5, fs / 12); g.beginPath();
  if (g.roundRect) g.roundRect(x, y - h / 2, w, h, h * 0.2); else g.rect(x, y - h / 2, w, h); g.fill(); g.stroke();
  g.fillStyle = '#2a2016'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k, x + w / 2, y + fs * 0.04); g.restore(); return w; }
function padhLine(x, y, parts, fs, col, draw = true) {   // a line of text and chips ({ b: button } — the pad's or, in the keys' hands, the key's) → its width
  let w = 0; for (const p of parts) { if (typeof p === 'string') { g.font = padhFont(fs, 700); const tw = g.measureText(p).width;
      if (draw) { g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(p, x + w, y); } w += tw; }
    else { const k = padhPad() ? null : padhKeyOf(p.b); w += (k ? padhKey(x + w, y, k, fs, draw) : padChip(x + w, y, p.b, fs, undefined, draw)) + fs * 0.25; } }
  return w; }
// ---- the first goal
function celMe() { return typeof VP === 'function' ? VP() : W.players[0]; }   // the viewer's player (review must-fix: render.js's c.P is a COPY of his
// pose — { ...P0, foot, cam } — never W's player: the goal compared it with VP() and never drew)
function celOthers(me) { return W.players.filter((Q) => Q !== me && !Q.bot && !Q.dead); }
function celStep(me) {   // pure-ish (reads W): the goal now → { id, parts, to: { x, y } | null } or null (all done)
  const S = CEL.st, at = posOf(W, me);
  if (S.ok) return null;
  if (me.foot && !S.car) { const V = W.veh.filter((Q) => !Q.t.boat && Q.state === 'ok' && Q.st.v < 0.05 && !(W.players.some((X) => X.car === Q)))
      .sort((a, b) => Math.hypot(a.st.x - at.x, a.st.y - at.y) - Math.hypot(b.st.x - at.x, b.st.y - at.y))[0];
    return { id: 'wsiadz', parts: ['Wsiądź do auta: podejdź i ', { b: 'A' }], to: V ? { x: V.st.x, y: V.st.y, lab: 'auto' } : null }; }
  S.car = true;
  if (!S.crateDone) { const L = (W.crates || []).filter((q) => q.st === 'crate'); let q = S.crate != null ? (W.crates || [])[S.crate] : null;
    if (q && q.st !== 'crate') { S.crateDone = true; return celStep(me); }
    if (!q) { q = L.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0]; if (!q) { S.crateDone = true; return celStep(me); }
      S.crate = W.crates.indexOf(q); }
    const d = Math.hypot(q.x - at.x, q.y - at.y);
    if (d > CEL.near) return { id: 'jedz', parts: ['Jedź za strzałką'], to: { x: q.x, y: q.y, lab: 'skrzynka' } };
    return { id: 'rozbij', parts: ['Rozbij skrzynkę: wjedź w nią albo strzel ', { b: 'X' }], to: { x: q.x, y: q.y, lab: 'skrzynka' } }; }
  const O = celOthers(me).sort((a, b) => { const p = posOf(W, a), r = posOf(W, b); return Math.hypot(p.x - at.x, p.y - at.y) - Math.hypot(r.x - at.x, r.y - at.y); })[0];
  if (O && !S.found) { const p = posOf(W, O);
    if (Math.hypot(p.x - at.x, p.y - at.y) > CEL.find) return { id: 'znajdz', parts: [celName(O)], to: { x: p.x, y: p.y, lab: O.name || 'gracz' } };
    S.found = true; }
  S.ok = typeof performance === 'object' ? performance.now() : 1; padhStore(CEL.key, true); return null; }
function celName(O) {   // pure: the last step's words — the other player by his name where he has one (review: no family's words on the public page)
  const n = String((O && O.name) || '').trim().slice(0, 18); if (!n || /^gracz\b/i.test(n)) return 'Znajdź drugiego gracza!';
  const b = typeof odmBiernik === 'function' ? odmBiernik(n) : null; return b ? `Znajdź ${b}!` : `Znajdź: ${n}!`; }   // (v275n, D1985: „Znajdź gracza Kierowca!” read
// oddly — „Znajdź Kierowcę!”, a nickname it can't decline as a label: „Znajdź: Bobo!”)
function celMode(me) { try { return typeof trybHud === 'function' && !!trybHud(W, me); } catch (e) { return false; } }   // a mode he plays: its own goal
// (OBŁAWA „zbierasz pieszo” — „wsiądź do auta” would send him the wrong way: review)
function celArrow(c, me, T) {   // the arrow round you to the goal's target (view_gps.js drawNav's shape, the goal's colour)
  const at = posOf(W, me), d = Math.hypot(T.x - at.x, T.y - at.y); if (d < 1.2) return; const mx = c.X(c.ax != null ? c.ax : at.x), my = c.Y(c.ay != null ? c.ay : at.y);
  const an = Math.atan2(c.Y(T.y) - my, c.X(T.x) - mx), R = Math.max(48, Math.min(1.5 * c.sc, Math.min(c.Wd, c.Hd) * 0.24)), s = Math.max(22, Math.min(40, c.sc * 0.6));
  const pulse = 1 + 0.1 * Math.sin((W.cycle || 0) / 3); g.save(); g.translate(mx + Math.cos(an) * R, my + Math.sin(an) * R); g.rotate(an); g.scale(pulse, pulse);
  g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * 0.7, -s * 0.78); g.lineTo(-s * 0.28, 0); g.lineTo(-s * 0.7, s * 0.78); g.closePath(); g.lineJoin = 'round';
  g.strokeStyle = 'rgba(14,10,8,0.92)'; g.lineWidth = Math.max(4, s * 0.32); g.stroke(); g.fillStyle = '#7dff7a'; g.fill(); g.lineWidth = Math.max(1, s * 0.08);
  g.strokeStyle = '#f4fff0'; g.stroke(); g.restore(); }
function drawCel(c) {   // hud: the first goal's line and arrow
  if (!CEL.st) { if (!padhPage() || padhWhen()) return; const q = typeof location === 'object' && location ? location.search || '' : '';
    CEL.st = { t0: typeof performance === 'object' ? performance.now() : 0, off: !/[?&]cel=1/.test(q) && padhStore(CEL.key) }; }
  const S = CEL.st, now = typeof performance === 'object' ? performance.now() : 0; if (S.off || now - S.t0 > CEL.T) return;
  const me = celMe(); if (!me || me.dead) return; if (celMode(me)) { S.off = true; return; }
  let st = null; try { st = celStep(me); } catch (e) { S.off = true; return; }
  if (!st && (!S.ok || now - S.ok > CEL.okT)) { if (!st && S.ok) S.off = true; return; }
  const U = typeof ukladTeraz === 'function' ? ukladTeraz(c) : null, side = U && U.cel ? U.cel : null;   // (v275f, D1924: a phone in landscape — beside the drawer)
  const parts = st ? st.parts : ['Brawo! Teraz rób, co chcesz.'], L = side ? { x: side.x, w: side.w, y: side.y + 4, lay: true } : padhPlace(c);
  const max = L.lay ? L.w : Math.max(L.w, Math.min(c.Wd - 16, 420));
  // (v273i, D1710: in the layout's centre column, its slot — at 420 px it ran out of it on a phone, onto the uncle's window)
  const lo = celFloor(), f0 = Math.max(lo, Math.round(Math.max(18, Math.min(c.Wd / 26, c.Hd / 15)))); let fs = f0;   // (lo: v280f, a phone's floor in CSS px)
  if (st && st.to) celArrow(c, me, st.to);
  g.save(); const wid = (P, f) => padhLine(0, 0, P, f, '#fff', false) + f * 1.4;
  while (fs > Math.max(lo, Math.round(f0 * 0.75)) && wid(parts, fs) > max) fs--;   // (the centre column: the score table, the map beside it)
  let rows = [parts]; if (wid(parts, fs) > max) { rows = celRows(parts); while (fs > lo && Math.max(...rows.map((R) => wid(R, fs))) > max) fs--; }   // (two lines)
  if (lo > 12 && Math.max(...rows.map((R) => wid(R, fs))) > max) rows = celRowsFit(parts, (R) => wid(R, fs), max);   // (v280f: a phone at its floor — as many as it needs)
  const w = Math.max(...rows.map((R) => padhLine(0, 0, R, fs, '#fff', false))), lh = fs * 1.3, bw = w + fs * 1.4, bh = fs * 1.9 + (rows.length - 1) * lh;
  const x = side ? Math.round(L.x + Math.max(0, L.w - bw) / 2) : (c.Wd - bw) / 2, y = Math.round(Math.max(c.Hd * 0.13, L.y));
  g.fillStyle = 'rgba(14,9,5,0.86)'; g.strokeStyle = st ? '#7dff7a' : '#ffd24a'; g.lineWidth = Math.max(2, fs / 8); g.beginPath();
  if (g.roundRect) g.roundRect(x, y, bw, bh, fs * 0.4); else g.rect(x, y, bw, bh); g.fill(); g.stroke();
  rows.forEach((R, i) => padhLine(x + fs * 0.7, y + fs * 0.95 + i * lh, R, fs, st ? '#eaffe6' : '#ffe08a'));
  CEL.last = { id: st ? st.id : 'brawo', box: { x, y, w: bw, h: bh } }; g.restore(); padhKom('cel', x, y, bw, bh); }
// v280f (D2350; the newcomer's audit 31.12 P1-1: upright on a phone the line was ~7 px — its floor was 12 CANVAS px, 6 CSS px on a 2× canvas, its
// „pomiń” chip ~33×7 px): on a phone held upright the line's font never under CELPX.css CSS px (view_uklad.js ukladPx), wrapped into as many rows as it needs;
// off a phone the floor is 12 canvas px as before. CELPX.on false: as v280
const CELPX = { on: true, css: 11, chip: 9 };   // (chip: a key's chip's words, „stuknij tutaj”, never under 9 CSS px)
function celChipMin() { return celPion() ? ukladPx(0, CELPX.chip) : 0; }   // a key chip's smallest font (0: but on a phone held upright)
function celFloor() { return celPion() ? ukladPx(12, CELPX.css) : 12; }   // the line's smallest font (canvas px)
function celPion() { return CELPX.on && typeof ukladPx === 'function' && obrocNow(); }   // (a phone held
// upright only: on its side the line is ~16 CSS px — as v280)
function celRowsFit(parts, w, max) {   // pure but w: the line's parts in rows each no wider than max (w measures a row; a word or a chip wider alone)
  const tok = []; for (const p of parts) if (typeof p === 'string') { for (const t of p.split(/(?<= )/)) if (t) tok.push(t); } else tok.push(p);
  const out = []; let cur = []; for (const t of tok) { const nx = cur.concat([t]); if (cur.length && w(nx) > max) { out.push(cur); cur = typeof t === 'string' ? [t.trimStart()] : [t]; } else cur = nx; }
  if (cur.length) out.push(cur); for (const R of out) if (typeof R[R.length - 1] === 'string') R[R.length - 1] = R[R.length - 1].trimEnd(); return out.length ? out : [parts]; }
function celRows(parts) {   // v273i: the line's parts in two rows of about equal length (words of a text split, a key's chip whole) → [row, row]
  const tok = []; for (const p of parts) if (typeof p === 'string') { for (const t of p.split(/(?<= )/)) if (t) tok.push(t); } else tok.push(p);
  const len = (t) => (typeof t === 'string' ? t.length : 3), all = tok.reduce((a, t) => a + len(t), 0); let k = 0, acc = 0;
  while (k < tok.length - 1 && acc + len(tok[k]) / 2 < all / 2) acc += len(tok[k++]);
  const a = tok.slice(0, k), b = tok.slice(k); if (typeof a[a.length - 1] === 'string') a[a.length - 1] = a[a.length - 1].trimEnd(); return b.length && a.length ? [a, b] : [parts]; }
function padhPlace(c) {   // the centre column of the screen's one layout (view_uklad.js: under the wanted heads, between the uncle's window and the right
  // column) → { x, w, y }; a page without it: the whole width, 13 % down
  const L = typeof ukladTeraz === 'function' ? ukladTeraz(c) : null;
  return L ? { x: L.srodek.x, w: L.srodek.w, y: L.srodek.y + 4, lay: true } : { x: 8, w: c.Wd - 16, y: c.Hd * 0.13 }; }
function padhKom(k, x, y, w, h) { if (typeof ukladKom === 'function') ukladKom(k, x, y, w, h); }   // (the layout's tests and probes read what went where)
// ---- v280f (D2353; the newcomer's audit 31.12 P1-1: a stranger opens the link on a phone held upright — the first seconds looked sloppy): at the
// game's start on a phone held upright one line „↻ obróć telefon poziomo — gra jest szeroka” over the picture, in the intro's hint's look (view_kino.js
// KINOOBROC: amber, 15 px), never in the way (pointer-events none); gone on turning the phone, after OBROC.T ms or at the first touch. Once a page;
// a game started sideways never shows it. Not on a ?test / ?scena page nor a headless one (padhPage). OBROC.on false: as v280
const OBROC = { on: true, T: 6000, el: null, t0: -1, done: false, why: '', t: '↻ obróć telefon poziomo — gra jest szeroka',
  css: 'position:fixed;left:0;right:0;top:38%;z-index:63;text-align:center;color:#ffb347;font:600 15px/1.3 system-ui,sans-serif;padding:8px 16px;'
    + 'background:rgba(14,9,5,0.82);pointer-events:none' };
function obrocWant(iw, ih) { return typeof MOB === 'object' && !!MOB && !!MOB.on && ih > iw * 1.1; }   // pure but MOB: a phone held upright (view_kino.js kinoObroc)
function obrocNow() { return typeof innerWidth === 'number' && typeof innerHeight === 'number' && obrocWant(innerWidth, innerHeight); }   // D2361: this page's
// window now (a page or a test stub without innerWidth / innerHeight: not upright — v280f read innerHeight bare, zukladhud_test's stub has none)
function obrocLoading() {   // the page's scripts still loading (view_keycard.js keyCardWhen's guard: the game's first frames come before view_title.js and
  // view_mobile.js have run — the Nucbox probe saw the hint decided „sideways” then, with MOB not yet on)
  return typeof TITLE !== 'object' || typeof MOB !== 'object' || (typeof window === 'object' && !!window && !!window.FURKI_LADUJ && window.FURKI_LADUJ.done === false); }
function obrocOff(why) { OBROC.done = true; OBROC.why = typeof why === 'string' ? why : 'dotyk'; const e = OBROC.el; OBROC.el = null;
  if (e && e.parentNode) e.parentNode.removeChild(e); }
function obrocTick(now = typeof performance === 'object' ? performance.now() : 0) {   // each frame (hud_2470_cel): show it at the start, take it away
  if (!OBROC.on || OBROC.done || typeof document !== 'object' || !document || !document.createElement || !document.body) return;
  if (OBROC.t0 < 0) { if (!padhPage() || padhWhen() || obrocLoading()) return; if (!obrocNow()) { OBROC.done = true; OBROC.why = 'poziomo'; return; }
    const e = document.createElement('div'); e.id = 'gra-obroc'; e.textContent = OBROC.t; e.style.cssText = OBROC.css; e.setAttribute('aria-live', 'polite');
    document.body.appendChild(e); OBROC.el = e; OBROC.t0 = now;
    if (typeof addEventListener === 'function') addEventListener('pointerdown', () => { if (!OBROC.done) obrocOff('dotyk'); }, { capture: true, passive: true, once: true }); }
  if (!obrocNow()) obrocOff('obrot'); else if (now - OBROC.t0 > OBROC.T) obrocOff('czas'); }
// ---- the pad's card and line
const PADLB = 'trzymaj LB: radio, czat, karty, kronika… — START → JAK GRAĆ';   // v285f (D3002): the card's one row for the LB layer (the list has them all)
const padCardRow = (r) => !r.b.some((b) => b.includes('+') || b === 'RS') && !['koniec', 'karty', 'oko', 'drugi'].includes(r.ctx);   // (the card: the plain buttons only)
function padCardRows() {   // the card's rows: PADKLAW's, two short rows of the same buttons one after another as one (L3: nitro · sprint)
  const out = [], easy = typeof latweOn === 'function' && latweOn(), all = typeof PADKLAW === 'object' ? PADKLAW : [];
  const R = all.filter(padCardRow).concat(all.some((r) => /^LB\+/.test(r.b[0])) ? [{ b: ['LB'], co: PADLB }] : []);
  for (const r of R) { const L = out[out.length - 1];
    const co = easy && r.b[0] === 'LS' ? 'skręt; łatwe: w górę gaz, w dół hamulec i wstecz · pieszo: chód' : r.co;   // (the easy mode's stick drives too, D993:
    // stuck against a tree, the stick down backs out — the probe's kid pushed on into it)
    const cf = typeof padCo === 'function' ? padCo(co) : co;   // (v285f: „trzymaj L1” on a DualSense)
    if (L && L[0].join() === r.b.join() && (L[1] + cf).length < 60) L[1] += ' · ' + cf; else out.push([r.b, cf]); } return out; }
function padCardFit(c) {   // the room for the card: left of the right column, the score table and the corner map (mirrored on the left), over the
  // bottom's lines → { maxW, maxY } (the layout's last frame; review: the card lay over FRAGI and the map)
  const st = typeof UKLAD === 'object' && UKLAD.frame ? UKLAD.frame.stan : null, t = typeof BOTVIEW === 'object' && BOTVIEW.box ? BOTVIEW.box : null;
  const R = Math.min(st && st.prawa ? st.prawa.x : c.Wd, st && st.mini ? st.mini.x : c.Wd, t ? t.x : c.Wd, c.Wd - 8) - 8;
  return { maxW: Math.max(260, 2 * (R - c.Wd / 2)), maxY: c.Hd - Math.max(56, c.Hd * 0.08) }; }
function drawPadCard(c) {   // hud: the first time a pad is used here — its card
  if (!padhPad() || !padhPage() || padhWhen()) return; const now = performance.now();
  if (!PADV.card) { if (PADV.done) return; PADV.done = true; if (padhStore(PADV.cardKey) && !/[?&]podp=1/.test(location.search || '')) return; padhStore(PADV.cardKey, true);
    PADV.card = { t0: now }; if (typeof keyCardOff === 'function' && typeof keyCardUp === 'function' && keyCardUp()) keyCardOff('pad'); }
  const U = PADV.card, age = now - U.t0; if (age > PADV.cardT || U.off) return;
  const S = typeof PAD === 'object' && PAD.slots[0] && PAD.slots[0].s; if (age > PADV.guard && S && Object.values(S.b).some((v) => v > 0.5) && !U.held) U.off = true;
  if (age > PADV.guard && S && (Math.hypot(S.lx, S.ly) > 0.5 || S.b.RT > 0.3 || S.b.LT > 0.3)) U.off = true;   // (the stick or a trigger too, after the guard: a kid
  // who only walks never pressed a button and walked blind under it — review)
  if (age <= PADV.guard && S) U.held = Object.values(S.b).some((v) => v > 0.5); else if (S && !Object.values(S.b).some((v) => v > 0.5)) U.held = false;
  const rows = padCardRows(), F = padCardFit(c), cb = padhCelBottom(); let fs = Math.round(Math.max(11, Math.min(c.Wd / 52, c.Hd / 30))), lh, dw, kw, w, h, y;
  g.save(); for (; ; fs--) { lh = fs * 1.55; g.font = padhFont(fs, 500); dw = Math.max(...rows.map((r) => g.measureText(r[1]).width)); kw = fs * 5.2;
    w = Math.min(c.Wd - 16, kw + dw + fs * 2.4); h = lh * (rows.length + 2.6); y = Math.max(8, Math.max((c.Hd - h) * 0.4, cb ? cb + 8 : 0));   // (under the goal's line)
    if (fs <= 11 || (w <= F.maxW && y + h <= F.maxY)) break; }   // (smaller till it fits the room; at 11 px it stays, over what it must)
  y = Math.max(8, Math.min(c.Hd - 8 - h, y)); const x = (c.Wd - w) / 2;
  g.globalAlpha = Math.max(0, Math.min(1, age / 200, (PADV.cardT - age) / 600)); g.fillStyle = 'rgba(14,9,5,0.92)'; g.fillRect(x, y, w, h);
  g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, fs / 9); g.strokeRect(x, y, w, h); g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#ffb347'; g.font = padhFont(fs * 1.05); g.fillText(`JAK GRAĆ — PAD (${PAD.fam === 'ps' ? 'PlayStation' : 'Xbox'})`, x + fs, y + lh * 0.75);
  rows.forEach(([bs, co], i) => { const ry = y + lh * (i + 1.9); let bx = x + fs; for (const b of bs) bx += padChip(bx, ry, b, fs) + fs * 0.2;
    g.font = padhFont(fs, 500); g.fillStyle = '#e8d6b8'; g.textAlign = 'left'; g.fillText(co, x + fs + kw, ry); });
  g.font = padhFont(fs * 0.8, 500); g.fillStyle = '#b89a74'; g.fillText('ruszaj — karta zniknie · wróci: START → JAK GRAĆ', x + fs, y + h - lh * 0.55);
  g.fillStyle = '#ffb347'; g.fillRect(x, y + h - 4, w * Math.max(0, 1 - age / PADV.cardT), 4); U.box = { x, y, w, h }; g.restore(); padhKom('padKarta', x, y, w, h); }
function padCardAgain() { try { localStorage.removeItem(PADV.cardKey); } catch (e) { PADV.card = null; } PADV.card = null; PADV.done = false; }   // JAK GRAĆ
function padhCelBottom() { const L = CEL.last && CEL.st && !CEL.st.off ? CEL.last.box : null; return L ? L.y + L.h : 0; }   // the goal's box's bottom
// (the last frame's; 0: none)
function padStripParts(P) {   // pure-ish: the line's buttons for what you do now
  if (P && P.foot) return [{ b: 'LS' }, 'chodź ', { b: 'A' }, 'wsiądź ', { b: 'B' }, 'skok ', { b: 'X' }, 'cios/strzał ', { b: 'RT' }, 'sprint ', { b: 'START' }, 'menu'];
  return [{ b: 'RT' }, 'gaz ', { b: 'LT' }, 'hamulec ', { b: 'LS' }, 'skręt ', { b: 'B' }, 'ręczny ', { b: 'A' }, 'wysiądź ', { b: 'X' }, 'strzał ', { b: 'START' }, 'menu']; }
function drawPadStrip(c) {   // hud: for PADV.strip ms after the hands moved to a pad — its line over the bottom
  if (!padhPad() || !padhPage() || padhWhen() || (PADV.card && !PADV.card.off && performance.now() - PADV.card.t0 < PADV.cardT)) return;
  const age = performance.now() - PAD.since; if (age > PADV.strip) return; const P = celMe(c), parts = padStripParts(P);
  const st = typeof UKLAD === 'object' && UKLAD.frame ? UKLAD.frame.stan : null, mini = st && st.mini, max = mini ? Math.max(200, 2 * (mini.x - c.Wd / 2) - 20) : c.Wd - 16;
  let fs = Math.round(Math.max(11, Math.min(c.Wd / 60, c.Hd / 34))); g.save(); while (fs > 9 && padhLine(0, 0, parts, fs, '#fff', false) + fs * 1.2 > max) fs--;   // (clear
  // of the corner map: the line stays between it and the left edge's mirror)
  const w = padhLine(0, 0, parts, fs, '#fff', false) + fs * 1.2, h = fs * 1.8;
  const x = (c.Wd - w) / 2, y = c.Hd - h - Math.max(54, c.Hd * 0.09); g.globalAlpha = Math.max(0, Math.min(1, (PADV.strip - age) / 800));
  g.fillStyle = 'rgba(14,9,5,0.82)'; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, h / 2); else g.rect(x, y, w, h); g.fill();
  padhLine(x + fs * 0.6, y + h / 2, parts, fs, '#f3e3c6'); PADV.stripBox = { x, y, w, h }; g.restore(); padhKom('padPasek', x, y, w, h); }
// ---- the easy mode's question and word
const padhCardWait = () => typeof KEYCARD === 'object' && typeof keyCardUp === 'function' && (keyCardUp()   // (the keys' card up, or not armed yet:
  || (!KEYCARD.done && typeof keyCardWhen === 'function' && keyCardWhen() !== 'page'));   // it arms after the last script, view_keycard.js keyCardWhen —
// the game is in view a few frames before that; the Nucbox probe's second run: the question asked then, hidden by the card, gone with its 15 s)
function drawLatwe(c) {   // hud: „Pierwszy raz? Łatwe sterowanie” (once per browser) and the switch's word
  const now = performance.now(), T = typeof LATWE === 'object' ? LATWE.toast : null;
  // (v273g, D1687: nor while the keys' card is up — the newcomer's probe saw the question under the card, half hidden, at the first start; it
  // comes when the card goes, its 15 s from then)
  if (typeof latweAsk === 'function' && padhPage() && !padhWhen() && (!PADV.card || PADV.card.off || now - PADV.card.t0 > PADV.cardT)
    && !padhCardWait() && padhLatweCalm(c, now) && latweAsk()) {
    const Q = LATWE.pyt, on = latweOn(), P = padhPlace(c), max = Math.max(P.w, Math.min(c.Wd - 16, 360)), b = latweBox(c, on, max);
    g.save(); g.globalAlpha = Math.max(0, Math.min(1, (Q.T - (now - Q.t0)) / 600)); g.fillStyle = 'rgba(14,9,5,0.9)'; g.fillRect(b.x, b.y, b.w, b.h);
    g.strokeStyle = on ? '#7dff7a' : '#ffb347'; g.lineWidth = Math.max(2, b.fs / 8); g.strokeRect(b.x, b.y, b.w, b.h);
    b.lines.forEach((L, i) => padhLine(b.x + b.fs, b.y + b.fs * (1.1 + 1.25 * i), L[0], b.fs * L[1], L[2]));
    PADV.askBox = { x: b.x, y: b.y, w: b.w, h: b.h }; g.restore(); padhKom('latwe', b.x, b.y, b.w, b.h); }
  if (T && now - T.t < 2500) { const fs = Math.round(Math.max(14, Math.min(c.Wd / 40, c.Hd / 24))); g.save(); g.font = padhFont(fs);
    const w = g.measureText(T.text).width + fs * 1.6, x = (c.Wd - w) / 2, y = c.Hd * 0.5 - fs; g.globalAlpha = Math.min(1, (2500 - (now - T.t)) / 400);
    g.fillStyle = 'rgba(14,9,5,0.88)'; g.fillRect(x, y, w, fs * 2); g.fillStyle = '#ffe08a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.text, c.Wd / 2, y + fs);
    g.restore(); } }
function padhLatweCalm(c, now) {   // v275h (D1948, view_latwe.js latweCalm): the question only with free hands — else, up, it waits hidden with its clock stopped
  if (typeof latweCalm !== 'function') return true; const me = typeof celMe === 'function' ? celMe(c) : null, Q = LATWE.pyt;
  const el = typeof document === 'object' && document.getElementById ? document.getElementById('pasek-klawisze') : null;
  const net = typeof TITLE === 'object' && !TITLE, keys = !!(el && el.classList && el.classList.contains('swiezy'));
  const ok = latweCalm(me) && !(!Q && latweNetWait(net, keys)), up = Q && Q.T > 0 && (Q.hid || now - Q.t0 <= Q.T);   // (hidden: its clock stood — still up)
  if (up && !ok && Q.seen != null) Q.t0 += Math.max(0, now - Q.seen); if (Q) { Q.seen = now; Q.hid = !!up && !ok; } return ok; }
function latweBox(c, on, max) {   // the question's lines and box: in the centre column (wrapped into it — the FRAGI table and the corner map beside it:
  // review), over the pad's line at the bottom (padStrip), never under the goal's line
  let fs = Math.round(Math.max(13, Math.min(c.Wd / 44, c.Hd / 26))), lines = [], w = 0;
  const say = 'wolniejszy skręt w pędzie · auto samo się prostuje · zwalnia przed ścianą';
  for (; fs >= 11; fs--) { g.font = padhFont(fs * 0.8); const room = max - fs * 2;
    const L2 = typeof ukladWrap === 'function' ? ukladWrap((t) => g.measureText(t).width, say, room) : [say];
    lines = [[['Pierwszy raz? ŁATWE STEROWANIE: ' + (on ? 'WŁĄCZONE' : 'WYŁĄCZONE')], 1.1, on ? '#c9ffc4' : '#ffd9a0'], ...L2.map((t) => [[t], 0.8, '#e8d6b8']),
      [padhPad() ? [{ b: 'DPAD' }, '← → zmień · ↓ zamknij'] : ['L — zmień (także później)'], 0.85, '#b89a74']];
    w = Math.max(...lines.map((L) => padhLine(0, 0, L[0], fs * L[1], '#fff', false))) + fs * 2; if (w <= max) break; }
  const h = fs * (1.25 * lines.length + 0.6), x = (c.Wd - w) / 2, sfs = Math.round(Math.max(11, Math.min(c.Wd / 60, c.Hd / 34)));
  const bottom = c.Hd - sfs * 1.8 - Math.max(54, c.Hd * 0.09) - 10, cb = padhCelBottom(), top = cb ? cb + 10 : 0;
  return { x, y: Math.max(top, Math.min(c.Hd * 0.58, bottom - h)), w, h, fs, lines }; }
// ---- the keys' list (JAK GRAĆ — zmenu's klawDraw and the start card read keyCardRows): a pad's rows while the hands are on one, L's row for the keys
function padKlawRows() { return (typeof PADKLAW === 'object' ? PADKLAW : []).filter((r) => typeof padRowOn !== 'function' || padRowOn(r))   // (v285f: the rows this page has)
  .map((r) => Object.assign([r.b.map((b) => padGlyph(b)).join(' / '), typeof padCo === 'function' ? padCo(r.co) : r.co], { id: r.id }))
  .concat([Object.assign(['', 'klawiatura działa dalej — pierwszy klawisz wraca do jej listy'], { id: 'pad' })]); }
const padPlugged = () => typeof padList === 'function' && padList().length > 0;   // v285f (D3002): a pad is in, the hands on the keys
function padKlawWrap() {   // once, when every script is in (the outermost wrapper — no module's keyboard row in a pad's list); keyCardAgain: the pad's card too
  if (PADV.wrapped || typeof keyCardRows !== 'function') return false; PADV.wrapped = true; const k0 = keyCardRows;
  keyCardRows = (o) => { if (padhPad()) return padKlawRows(); const R = k0(o);
    if (padPlugged() && !R.some((r) => r.id === 'pad')) R.push(Object.assign(['pad', 'podłączony — naciśnij na nim przycisk, a ta lista pokaże przyciski pada'], { id: 'pad', akcje: [] }));
    if (typeof LATWEKLAW !== 'object' || R.some((r) => r.id === 'latwe')) return R;
    const i = R.findIndex((r) => r.id === 'menu' || /^P\b/.test(r[0])); R.splice(i < 0 ? R.length : i, 0, Object.assign([LATWEKLAW.k, LATWEKLAW.co], { id: 'latwe' })); return R; };
  if (typeof keyCardAgain === 'function') { const a0 = keyCardAgain; keyCardAgain = () => { a0(); padCardAgain(); }; } return true; }
if (typeof addEventListener === 'function' && typeof document === 'object') addEventListener('load', padKlawWrap);
// ---- no pads on this page (D1057): a browser gives the Gamepad API only to a secure page (https, localhost, file) — a guest on plain http at home
function padNoApi() { return typeof navigator === 'object' && !!navigator && typeof navigator.getGamepads !== 'function'; }
function drawPadNoApi(c) {   // hud: once, 12 s from the game in view — the page cannot see a pad, and why
  if (!padNoApi() || !padhPage() || padhWhen() || PADV.noApi === 0) return; const now = performance.now(); if (PADV.noApi == null) PADV.noApi = now;
  if (now - PADV.noApi > 12000) { PADV.noApi = 0; return; } const fs = Math.round(Math.max(11, Math.min(c.Wd / 70, c.Hd / 40)));
  const t = 'Pad? Ta strona go nie widzi (zwykłe http) — otwórz link https albo localhost; klawiatura działa.';
  g.save(); g.font = padhFont(fs, 600); const w = Math.min(c.Wd - 16, g.measureText(t).width + fs * 1.6), x = (c.Wd - w) / 2, y = c.Hd - fs * 2.2 - Math.max(54, c.Hd * 0.09) - fs * 2.6;
  g.globalAlpha = Math.min(1, (12000 - (now - PADV.noApi)) / 600); g.fillStyle = 'rgba(14,9,5,0.85)'; g.fillRect(x, y, w, fs * 2.2); g.fillStyle = '#ffd9a0';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c.Wd / 2, y + fs * 1.1, w - fs); g.restore(); padhKom('padNoApi', x, y, w, fs * 2.2); }
// A1-lite (v238): this module's HUD layers — over the messages, under the key card (hud_2500) and the CRT (hud_2600)
function hud_2470_cel(c) { drawCel(c); obrocTick(); }   // Z465: the first goal's line and arrow; v280f: the „turn the phone” hint
function hud_2480_padStrip(c) { drawPadStrip(c); drawLatwe(c); drawPadNoApi(c); }   // Z464: the pad's line; Z465: the easy mode's question and word; D1057
function hud_2510_padCard(c) { drawPadCard(c); }   // Z464: the pad's card (once per browser, over the keys' card's place)
