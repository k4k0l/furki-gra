// @furki rank=1972 view
// furki — Z313 „czat i Wujek Zdzisiek” (MG1; D290–D292): the chat on the page and the game master's voice in it. T opens a line, Enter
// sends, Esc cancels (the line is an input: the game's keys stay out of it — ui.js isTyping, the network page's own check — and the keys
// held when it opened are let go). Solo you talk to the uncle; in the network game the host keeps the hub (czat.js chatHub) and relays every
// line to every guest over the `control` channel (session.mjs hooks, town_demo.mjs: czatNet) — a guest sends {kind: 'say', k, text} and
// shows what the host relays back, numbered, once. The uncle (mg_auto.js) runs here at the host only, between the steps, through the tape;
// his lines come out of the world (mg.js mgDue) when their step is due — the same for a replay — and the host sends them as text. Everything
// is text (textContent), never markup. The lines show over the game (top left), the uncle's current one in his window (zui1: top left, the
// lines under it; Z437 D6: his line only there until T opens the chat), and the
// tape's panel (view_tape.js) gets the chat under its commands. zui1 (Z429, Z457; audyt UI U-01–U-04, U-15, D1; D931): the uncle speaks in ONE
// window, top left (view_uklad.js: before the centre column, under the page's chips) — his line, his SMS (green, „SMS”: view_kronika.js kronSms →
// czatSms, waits for a joke to end) and his poll (view_poll.js: the panel takes the window's place, the window is silent while it is open);
// the chat's list goes under it, at most 3 lines for 12 s (all of it under T); a badge's line is the card's (view_kronika.js), not his window's.
// Voice: Z312's reader through one hook, `voiceSay(text, persona)`, when that
// module is on the page (zlektor); without it the bubble only — never waited for. Off on a test or scene page unless ?mg=1 or czatOn().
const CZATV = { role: 'solo', net: null, hub: null, guest: null, mine: [], W: null, cur: 0, k: 0, el: null, log: null, inp: null, bub: null, tp: null,
  open: false, on: false, life: 12000, n: 3, nOpen: 12, bubAt: 0, bubFor: 0, bubMin: 0, bubK: '', said: [], winQ: [], winN: 6, stale: 20000, shownArr: 0, maxW: 440,
  kinds: ['witaj', 'gosc', 'odp', 'czekaj', 'koniec', 'prosba', 'zapowiedz', 'warn', 'q', 'pauza', 'a', 'zaczep', 'jek', 'nie'] };   // (Z341: 'nie' a refusal, last; 'zaczep' his taunt, v273e)
CZATV.on = typeof location === 'undefined' || !/[?&](test|scena)\b/.test(location.search) || /[?&]mg=1\b/.test(location.search);
const czatNow = () => (typeof performance === 'object' ? performance.now() : Date.now());
function czatW() { return typeof W === 'object' && W && W.players ? W : null; }
function czatMe() { const w = czatW(); if (!w) return null; if (CZATV.role === 'solo' || !CZATV.net || !CZATV.net.me) return w.players[0] || null;
  const id = CZATV.net.me(); return w.players.find((Q) => Q.id === id) || null; }   // (the network page says which seat is this page's)
function czatHub() { return CZATV.hub || (CZATV.hub = chatHub(czatNow)); }
function czatNet(role, net) {   // the network page: 'host' (its net broadcasts a line) or 'guest' (its net sends a packet); 'solo' — this page alone
  CZATV.role = role; CZATV.net = net || null; if (role === 'guest') { if (!CZATV.guest) CZATV.guest = chatGuest(); CZATV.hub = null; }   // a rejoin keeps
  czatBuild(); }   // the page's count: the host's resent lines are shown once (another host = another hub id h — chatGuest starts that count afresh)
function czatShow(L) {   // a numbered line onto the screen (and the recording: the view's data beside the tape)
  if (typeof kronHear === 'function' && !(L.old && L.k === 'sms') && kronHear(L)) return;   // M9 (zkron, D683): the uncle's SMS on the phone, a chain into the chronicle (view_kronika.js)
  CZATV.mine.push({ ...L, t: czatNow() }); if (CZATV.mine.length > CZAT.keep) CZATV.mine.shift();
  const R = typeof RECR !== 'undefined' ? RECR : null, w = czatW();
  if (R && w) (R.chat || (R.chat = [])).push([R.keys.length, { n: L.n, who: L.who, name: L.name, text: L.text }]);
  if (L.who === 'mg' && L.k !== 'odznaka' && !L.old) czatWin({ L }); czatDraw(); }   // (zui1, U-05: a badge — the card's; his window's queue says when, the voice with it)
function czatVoice(text, k) {   // Z312's hook: the reader of the branch zlektor, if it is on the page — else the bubble alone; Z341 (D488): the line's
  // kind to the queue (view_mowa.js: a refusal 'nie' merges with the next one, a system notice short), the chat keeps the whole text
  if (typeof voiceSay !== 'function') return; text = czatTxt(text);   // (zui4, U-14: the voice says what the window shows)
  try { voiceSay(text, PERSONY[MG.persona], { kind: k || '', key: k === 'nie' ? 'nie' : undefined }); }
  catch (e) { /* (the voice never stops the game) */ } }
function czatOut(L) { if (!L) return; czatShow(L); const w = czatW();
  // (zd, D386: a vote or the host's „/ankieta” is the poll's — poll.js pollHear; the uncle hears the rest)
  if (L.who === 'gracz' && w && CZATV.on && MG.on && !(typeof pollHear === 'function' && pollHear(w, L, czatMe()))) mgHear(w, L);
  if (CZATV.role === 'host' && CZATV.net) CZATV.net.broadcast(L); }
function czatSend(text) {   // this keyboard's line: the hub here (solo, host), or the host (guest: shown when it comes back)
  const t = chatClean(text), P = czatMe(), w = czatW(); if (!t || !w) return { ok: false, why: 'pusto' };
  if (CZATV.role === 'guest') { if (!CZATV.net) return { ok: false, why: 'brak połączenia' }; CZATV.net.send({ kind: 'say', k: ++CZATV.k, text: t }); return { ok: true, why: '' }; }
  const r = czatHub().say(P ? P.id : 0, P ? mgNick(w, P.id) : 'ty', t); if (r.ok) czatOut(r.line);
  else czatShow({ kind: 'chat', n: 0, who: 'sys', from: null, name: '', text: `(nie wysłano: ${r.why})` }); return r; }
function czatFromGuest(id, p) {   // host: a guest's packet — the id is the connection's; the packet's own fields beyond k and text are never read
  const w = czatW(); if (!w || !p || typeof p.text !== 'string') return null;
  if (typeof opZGosc === 'function') { const o = opZGosc(w, id, p.text, p.k); if (o) return o; }   // Z451 (D905): an operator's host command, run here (view_op.js)
  const r = czatHub().say(id, mgNick(w, id), p.text, p.k);
  if (r.ok) czatOut(r.line); return r; }
function czatJoined(link) {   // host: a guest just seated gets the last lines (its page shows each once — chatGuest)
  for (const L of czatHub().since(0)) try { link.send('control', { ...L, old: 1 }); } catch (e) { /* (a closed link) */ } }   // (old: history, not his window's)
function czatLeft(id) { if (CZATV.hub) CZATV.hub.forget(id); }   // Z231 (D422): host — a guest's page is gone (session.mjs hooks.left)
function czatHear(p) { if (!CZATV.guest) CZATV.guest = chatGuest(); const L = CZATV.guest.accept(p); if (!L) return null;   // guest: the host's line
  if (L.who === 'mg') { L.k = CZATV.kinds.includes(p.k) ? p.k : ''; if (['rozowe', 'wozek', 'zombie'].includes(p.kara)) { L.kara = p.kara; L.st = p.st | 0; } }
  if (L.who === 'mg' && Number.isInteger(p.dla)) L.dla = p.dla;   // (M9: whose SMS or badge — kronika.js)
  if (p.old === 1) L.old = 1;   // zui1 review: the history a joining page gets — on the list under T, never queued into his window (a rejoin replayed old greetings)
  if (L.who === 'mg' && L.k === 'kron' && Number.isInteger(p.p)) L.p = p.p;   // (M9: a chain's cause — the guest's page marks his own, view_kronika.js)
  czatShow(L); return L; }
function czatSend2(op, a, by = 'auto') {   // the uncle's command: the tape's next step, the author 'auto' (the host's model: 'agent'), into the recording
  const w = czatW(), m = tapeSend(w, op, a, by === 'agent' ? 'agent' : 'auto');   // (into the recording like the panel's, view_tape.js)
  if (m.seq && typeof RECR !== 'undefined' && RECR) recCmd(RECR, RECR.keys.length, m); return m; }
const czatHold = () => (typeof TITLE === 'object' && TITLE && TITLE.shown) || (typeof window === 'object' && !!window.ATTRACT);   // (the start screen)
function czatTick() {   // 10× a second: the uncle looks (host, solo), his due lines go out, the screen fades — not under the start screen
  const w = czatW(), hold = czatHold(); if (CZATV.el) CZATV.el.hidden = hold; if (CZATV.bub && hold) CZATV.bub.hidden = true; if (!w || hold) return;
  if (CZATV.role !== 'guest' && CZATV.on && MG.on && TAPE.on) {
    if (w !== CZATV.W) { CZATV.W = w; CZATV.cur = 0; }   // (a new world — R, a new room — a new session: he greets again)
    mgAutoStep(w, czatSend2);
    for (const o of mgDue(w, CZATV.cur)) { CZATV.cur = o.id; const L = czatHub().add('mg', null, PERSONY[MG.persona].imie, o.text);
      if (L) { L.k = o.k; if (o.dla != null) L.dla = o.dla; if (o.kara) L.kara = o.kara; if (o.st) L.st = o.st; if (Number.isInteger(o.p)) L.p = o.p; czatOut(L); } } }
  czatDraw(); }
function czatOn() { CZATV.on = true; czatBuild(); }   // (a scene: the uncle on a scene page)
// ---- the page
function czatBuild() {
  if (CZATV.el || typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return;
  const el = document.createElement('div'); if (!el || !el.style || typeof el.append !== 'function') return;   // (v239: a test's stand-in DOM — no chat on it)
  el.id = 'czat';
  el.style.cssText = 'position:fixed;z-index:25;max-width:min(440px,46vw);font:13px/1.35 system-ui,sans-serif;color:#f3e6cc;pointer-events:none';
  const log = document.createElement('div'), inp = document.createElement('input'), bub = document.createElement('div');
  inp.type = 'text'; inp.id = 'czat-in'; inp.maxLength = CZAT.max; inp.autocomplete = 'off'; inp.spellcheck = false; inp.hidden = true;
  // zmgzywy (D1360): the hint says how to ask the uncle (the live harness: lines not said to him are not his)
  inp.placeholder = typeof RECE === 'object' && RECE.on ? 'Czat (T, Enter wysyła): „wujku, zrób burzę / daj czołg / zrób noc / pomoc” — wujek robi, o co prosisz' : 'Czat: Enter wysyła, Esc anuluje (wujek, dowcip)';
  inp.setAttribute('aria-label', 'Wiadomość na czacie');
  inp.style.cssText = 'pointer-events:auto;width:min(420px,44vw);margin-top:4px;padding:4px 6px;font:13px system-ui,sans-serif;background:#1c150e;'
    + 'color:#f3e6cc;border:1px solid #ffb347;border-radius:3px';
  // (v273g, D1685: border-box — the layout's width is the whole window's; with the padding and the border on top it ran 28 px into the centre
  // column and covered the start of the tutorial's line, the newcomer's probe: „ozwal skrzynkę”)
  bub.id = 'wujek'; bub.hidden = true; bub.style.cssText = 'position:fixed;z-index:26;box-sizing:border-box;max-width:min(440px,30vw);padding:8px 12px;background:rgba(18,30,36,.92);'
    + 'color:#e8f6ff;border:2px solid #7cc6e8;border-radius:10px;font:15px/1.4 system-ui,sans-serif;pointer-events:none;box-shadow:0 3px 10px #000a';
  inp.addEventListener('keydown', (e) => { e.stopPropagation();
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); const v = inp.value; inp.value = ''; czatClose(); if (v.trim()) czatSend(v); }
    else if (e.code === 'Escape') { e.preventDefault(); inp.value = ''; czatClose(); } });
  inp.addEventListener('keyup', (e) => e.stopPropagation()); inp.addEventListener('blur', () => { if (CZATV.open) czatClose(); });
  el.append(log, inp); document.body.append(el, bub); Object.assign(CZATV, { el, log, inp, bub }); czatPlace(); }
function czatPlace() {   // zui1 (D931): the uncle's window top left — the poll's panel in its place while one is open — the chat's lines under it
  const c = document.getElementById('world'), r = c && c.getBoundingClientRect ? c.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth };
  const L = typeof UKLAD === 'object' && (UKLAD.left || (UKLAD.frame && UKLAD.frame.L)), k = c && c.width && r.width ? r.width / c.width : 1;   // (canvas px → page px)
  const x = Math.round(r.left + (L ? L.wujek.x * k : 8)), y = Math.round(r.top + (L ? L.wujek.y * k : 8)), mw = Math.max(160, Math.round(L ? Math.min(CZATV.maxW, L.wujek.w * k) : CZATV.maxW));
  const P = typeof POLLV === 'object' && POLLV.el && !POLLV.el.hidden ? POLLV.el : null, B = CZATV.bub && !CZATV.bub.hidden && !P ? CZATV.bub : null;
  const mh = L && L.wujek.h ? Math.round(L.wujek.h * k) : 0;   // v274a (D1742): no taller than the room over the strip (view_uklad.js wujek.h)
  for (const e of [P, B]) if (e) { Object.assign(e.style, { left: x + 'px', top: y + 'px', maxWidth: mw + 'px', minWidth: '0', transform: 'none', maxHeight: mh ? mh + 'px' : '',
    overflow: mh ? 'hidden' : '' }); czatFit(e, mh); }
  const slot = P || B, q = slot && typeof slot.getBoundingClientRect === 'function' ? slot.getBoundingClientRect() : null, h = q ? q.height || 0 : 0;
  if (CZATV.el) Object.assign(CZATV.el.style, { left: x + 'px', top: Math.round(y + (h ? h + 6 : 0)) + 'px', maxWidth: mw + 'px' });
  CZATV.box = { x, y, w: q ? Math.min(mw, q.width || mw) : 0, h, k }; }   // (the probes read where it went)
function czatFit(e, mh) {   // v274a (D1742): a window taller than mh — a smaller font, down to 11 px (then the rest is cut at the bottom)
  if (!e || !e.style) return; e.style.fontSize = ''; if (!mh || !(e.scrollHeight > mh)) return;
  for (const f of [13, 12, 11]) { e.style.fontSize = f + 'px'; if (!(e.scrollHeight > mh)) return; } }
const czatPoll = () => { const w = czatW(); return !!(w && w.poll && w.poll.st === 'open'); };   // U-15: a poll open — the uncle's window is silent
function czatOpen() {   // T: the line opens; the keys held till now are let go (the pages clear them on the window's blur)
  if (!czatW() || !czatMe()) return false; czatBuild(); CZATV.open = true; CZATV.inp.hidden = false;
  try { dispatchEvent(new Event('blur')); } catch (e) { /* (no window) */ } CZATV.inp.focus(); czatDraw(); return true; }
function czatClose() { CZATV.open = false; if (!CZATV.inp) return; CZATV.inp.hidden = true; try { CZATV.inp.blur(); } catch (e) { /* (gone) */ }
  const c = document.getElementById('world'); if (c && c.focus) try { c.focus(); } catch (e) { /* (not focusable) */ } czatDraw(); }
const CZATCOL = { gracz: '#ffcf8a', mg: '#8fd6ff', sys: '#b8a88c' };
// v276g (D2153; the newcomer's audit 30.12 item 9: the chat's list „gracz 0: wujku, opowiedz suchara”, „No siema, gracz 0!” beside „kolego” in the bubble):
// the one person playing with no nickname is „Ty” in the list (v276e's TRYBUNA rule, view_odznaki.js D2132); the tape's panel reads the uncle's lines
// as the list does (czatTxt). CZATTY.on false: as v275
const CZATTY = { on: true };
function czatImie(L) {   // pure-ish: the name shown before a chat line — „Ty” for a lone player's own default name, else as it is
  const w = czatW(), n = L && L.name; if (!CZATTY.on || !L || L.who !== 'gracz' || !/^gracz \d+$/.test(n || '') || !w || !w.players) return n;
  return w.players.filter((Q) => !Q.bot).length === 1 ? 'Ty' : n; }
function czatRow(L0) {   // one line as DOM text: „name: text” (zui4, U-14: no „#n”; the uncle's and the system's text as the player reads it — czatTxt; a player's as typed)
  const L = { ...L0, name: czatImie(L0), text: L0.who === 'gracz' ? L0.text : czatTxt(L0.text) }, d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
  d.style.cssText = 'background:rgba(14,10,8,.72);padding:1px 6px;margin:1px 0;border-radius:2px;width:fit-content;max-width:100%;overflow-wrap:anywhere';
  b.style.color = CZATCOL[L.who] || '#fff'; b.textContent = L.name ? L.name + ': ' : ''; s.textContent = L.text;
  d.append(b, s); if (L.kara) { const m = document.createElement('i'); m.style.cssText = 'color:#ff9a9a;margin-left:6px;font-size:11px';
    m.textContent = `bluzg ${L.st} z 4 — kara przyjdzie później: ${L.kara}`; d.append(m); } return d; }   // (zui4, U-14: was „[bluzg 1/4 · kara na później: …]”)
const czatTxt = (t) => { const s = typeof napis === 'function' ? napisGracz(napis(t), czatW()) : t;   // zui4 (D1053, U-14): a line as the player reads it (view_napisy.js)
  const m = typeof mobWords === 'function' && typeof MOB === 'object' && MOB && MOB.on ? mobWords : String;   // v275b (D1896): a phone — its
  // buttons' words (the SMS, its voice)
  return s ? m(String(s)[0].toUpperCase() + String(s).slice(1)) : s; };   // (v273i: from a capital — the phone's SMS said „kolego, kuzyn ma paczkę…”)
const czatListed = (x) => x.k !== 'pauza' && (x.who !== 'mg' || !!x.kara || !!x.miss || CZATV.open);   // Z437 D6 (D894): the uncle's line in his bubble only — on the list when
// T opened the chat (to read back) or it carries a swear's mark (the bubble has none); zui1: or his window never showed it (x.miss — a poll, a crowd)
function czatDraw() {
  if (!CZATV.log) return; czatPlace(); const now = czatNow(), L = CZATV.mine.filter(czatListed).filter((x) => CZATV.open || now - x.t < CZATV.life).slice(CZATV.open ? -CZATV.nOpen : -CZATV.n);
  const key = L.map((x) => x.n + ':' + x.t).join(',') + CZATV.open; if (CZATV.log.dataset.k !== key) { CZATV.log.dataset.k = key; CZATV.log.replaceChildren(...L.map(czatRow)); }
  if (CZATV.bub && !CZATV.bub.hidden && (now - CZATV.bubAt > CZATV.bubFor || czatPoll())) CZATV.bub.hidden = true;
  czatPump(now); czatTape(); }
// zui1 review (Michał: „nie słychać komunikatów/żartów do końca”; D931): ONE queue for the window — his lines and his SMS alike. Nothing replaces
// what the window shows before its reading time (czatRead: by its length; a joke's setup holds till its punchline or 30 s); the joke's „…” and
// punchline join their setup (and a setup its „mam suchara” line) after the same gap as in the world; the voice speaks a line when the window
// shows it (not before, not while a poll is open: then the queue waits — a line older than `stale` goes to the list as missed, never lost).
const czatRead = (t) => Math.max(2500, Math.min(9000, 1500 + String(t).length * 55));   // ms to read a line (~18 letters a second, 2.5–9 s)
function czatWin(it) {   // a line ({ L }) or an SMS ({ S }) to the uncle's window — now or when the one shown is read
  const now = czatNow(); if (!CZATV.bub) czatBuild();
  if (!CZATV.bub) { if (it.L && it.L.k !== 'pauza') czatVoice(it.L.text, it.L.k); else if (it.S) czatSmsVoice(it.S); return; }   // (no page: the voice alone, at once)
  it.at = now; CZATV.winQ.push(it); while (CZATV.winQ.length > CZATV.winN) czatMiss(CZATV.winQ.shift(), now); czatPump(now); }
function czatMiss(it, now) {   // a line the window could not show (a poll, too many at once): onto the chat's list for its 12 s
  if (it.L) { const x = CZATV.mine.find((m) => m.n === it.L.n && m.text === it.L.text && m.who === 'mg') || null; if (x) { x.miss = true; x.t = now; } return; }
  if (it.S) { CZATV.mine.push({ kind: 'chat', n: 0, who: 'mg', name: 'SMS', text: it.S.text, miss: true, t: now }); if (CZATV.mine.length > CZAT.keep) CZATV.mine.shift(); } }
function czatJoin(it) {   // it continues what the window shows: the joke's „…”/punchline after its setup, a setup after the „mam suchara” line
  const k = it.L ? it.L.k : null, B = CZATV.bub; if (!k || !B || B.hidden) return false;
  return ((k === 'pauza' || k === 'a') && (CZATV.bubK === 'q' || CZATV.bubK === 'pauza')) || (k === 'q' && (CZATV.bubK === 'zapowiedz' || CZATV.bubK === 'prosba')); }
function czatPump(now) {   // the queue's head into the window once its turn came
  const B = CZATV.bub; if (!B) return;
  for (let guard = 0; CZATV.winQ.length && guard < 12; guard++) { if (czatPoll()) return; const j = CZATV.winQ.findIndex(czatJoin), join = j >= 0;
    const i0 = join ? j : typeof nowyPierwszy === 'function' ? nowyPierwszy(CZATV.winQ) : 0, it = CZATV.winQ[i0];   // (the joke's next part goes before an SMS
    // that waits for its end; v275h, D1946: a newcomer's tutorial line before the rest, view_nowy.js)
    if (join ? now - CZATV.bubAt < it.at - CZATV.shownArr : !B.hidden && now - CZATV.bubAt < CZATV.bubMin) return;   // (its turn has not come)
    const hush = !join && typeof nowyCisza === 'function' && nowyCisza();
    if (hush && now - it.at > CZATV.stale) { CZATV.winQ.splice(i0, 1); continue; }   // (D1946: a newcomer's — waited too long under the cap: dropped quietly)
    if (!join && typeof nowyWin === 'function' && !nowyWin(it, now)) return;   // (D1946: one line every NOWY.gap ms for a newcomer)
    CZATV.winQ.splice(i0, 1); if (!join && it.L && it.L.k === 'pauza') continue;   // (a „…” whose setup is gone: nothing to show)
    if (!join && now - it.at > CZATV.stale) { czatMiss(it, now); continue; }
    CZATV.shownArr = it.at; if (it.S) { czatSmsShow(it.S, now); czatSmsVoice(it.S); continue; }
    const L = it.L; czatBubble(L, now); if (L.k !== 'pauza') czatVoice(L.text, L.k); } }
function czatBubble(L, now = czatNow()) {   // the uncle's line in his bubble: the setup, „…” under it, then the punchline bold under that; the groan alone
  if (!CZATV.bub) czatBuild(); const B = CZATV.bub; if (!B) return; const add = (t, bold) => { const p = document.createElement('div');
    if (bold) p.style.cssText = 'font-weight:700;font-size:17px;margin-top:4px'; p.textContent = czatTxt(t); B.append(p); };
  if (czatJoin({ L })) { if (L.k === 'a') { const last = B.lastChild; if (last && last.textContent === '…') last.remove(); } add(L.text, L.k === 'a'); }
  else { B.replaceChildren(); czatLook(B, false); const h = document.createElement('b'); h.style.cssText = 'display:block;font-size:11px;letter-spacing:.12em;color:#7cc6e8';
    h.textContent = PERSONY[MG.persona].imie.toUpperCase(); B.append(h); add(L.text, L.k === 'a'); }   // (a punchline whose setup was missed: alone, bold)
  B.hidden = false; CZATV.bubAt = now; CZATV.bubK = L.k || ''; CZATV.bubFor = L.k === 'q' || L.k === 'pauza' ? 30000 : Math.max(3500, L.text.length / 14 * 1000 + 1500);
  CZATV.bubMin = L.k === 'q' || L.k === 'pauza' ? 30000 : Math.min(CZATV.bubFor, czatRead(L.text) + (L.k === 'a' ? 1000 : 0)); czatPlace(); }   // (a joke: its punchline ends it)
function czatLook(B, sms) {   // the window's look: the uncle's bubble, or his SMS — a green phone screen (D1: the separate phone is gone)
  Object.assign(B.style, sms ? { background: 'rgba(185,201,159,.96)', color: '#1f2a14', borderColor: '#5d6e45' } : { background: 'rgba(18,30,36,.92)', color: '#e8f6ff', borderColor: '#7cc6e8' }); }
function czatSms(text, dla) {   // view_kronika.js kronSms: the uncle's SMS into his window's queue — shown (and read out) when its turn comes (dla: the split screen's name)
  czatWin({ S: { text: String(text), dla: dla || '' } }); return true; }
function czatSmsVoice(S) {   // the SMS read out as the window shows it (kronSms spoke it at once while its words waited — review: voice and screen apart)
  if (typeof voiceSay !== 'function' || typeof PERSONY !== 'object') return; try { voiceSay(czatTxt(S.text), PERSONY[MG.persona], { kind: 'sms' }); } catch (e) { /* (never stops the game) */ } }
function czatSmsShow(S, now) {   // one SMS in the window: „SMS · WUJEK ZDZISIEK”, its words, 4–11 s by its length
  const B = CZATV.bub; if (!B || !S) return; B.replaceChildren(); czatLook(B, true); const h = document.createElement('b'), p = document.createElement('div');
  h.style.cssText = 'display:block;font-size:11px;letter-spacing:.12em;color:#3d4a2a'; h.textContent = 'SMS · ' + PERSONY[MG.persona].imie.toUpperCase() + (S.dla ? ' → ' + S.dla : '');
  p.style.cssText = 'font-weight:600'; p.textContent = czatTxt(S.text); B.append(h, p); B.hidden = false; CZATV.bubAt = now; CZATV.bubK = 'sms';
  CZATV.bubFor = Math.max(4000, Math.min(11000, 2500 + S.text.length * 60)); CZATV.bubMin = Math.min(CZATV.bubFor, czatRead(S.text)); czatPlace(); }
function czatTape() {   // the tape's panel (view_tape.js), when it is open: the chat's last lines under the commands
  if (typeof TAPEVIEW !== 'object' || !TAPEVIEW.el) return; if (!CZATV.tp) { CZATV.tp = document.createElement('pre'); CZATV.tp.style.cssText = 'margin:4px 0;color:#bfe6ff;white-space:pre-wrap';
    TAPEVIEW.el.appendChild(CZATV.tp); }
  const t = 'CZAT\n' + (CZATV.mine.filter((x) => x.k !== 'pauza').slice(-6).map((x) => `#${x.n} ${czatImie(x) || '—'}: ${(x.who === 'gracz' || !CZATTY.on ? x.text : czatTxt(x.text)).slice(0, 90)}`).join('\n') || '(pusto — T pisze)');
  if (CZATV.tp.textContent !== t) CZATV.tp.textContent = t; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
  addEventListener('keydown', (e) => { const q = e.target || {};
    if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || CZATV.open) return;
    if (/TEXTAREA|SELECT/.test(q.tagName || '') || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'))) return;
    if (typeof TITLE === 'object' && TITLE && TITLE.shown) return; if (czatOpen()) e.preventDefault(); });
  addEventListener('resize', czatPlace); setInterval(czatTick, 100); czatBuild(); }
