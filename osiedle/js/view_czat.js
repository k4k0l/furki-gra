// @furki rank=1972 view
// furki — Z313 „czat i Wujek Zdzisiek” (MG1; D290–D292): the chat on the page and the game master's voice in it. T opens a line, Enter
// sends, Esc cancels (the line is an input: the game's keys stay out of it — ui.js isTyping, the network page's own check — and the keys
// held when it opened are let go). Solo you talk to the uncle; in the network game the host keeps the hub (czat.js chatHub) and relays every
// line to every guest over the `control` channel (session.mjs hooks, town_demo.mjs: czatNet) — a guest sends {kind: 'say', k, text} and
// shows what the host relays back, numbered, once. The uncle (mg_auto.js) runs here at the host only, between the steps, through the tape;
// his lines come out of the world (mg.js mgDue) when their step is due — the same for a replay — and the host sends them as text. Everything
// is text (textContent), never markup. The lines show over the game (top left), the uncle's current one in a bubble (top centre), and the
// tape's panel (view_tape.js) gets the chat under its commands. Voice: Z312's reader through one hook, `voiceSay(text, persona)`, when that
// module is on the page (zlektor); without it the bubble only — never waited for. Off on a test or scene page unless ?mg=1 or czatOn().
const CZATV = { role: 'solo', net: null, hub: null, guest: null, mine: [], W: null, cur: 0, k: 0, el: null, log: null, inp: null, bub: null, tp: null,
  open: false, on: false, life: 20000, n: 7, nOpen: 12, bubAt: 0, bubFor: 0, said: [],
  kinds: ['witaj', 'gosc', 'odp', 'czekaj', 'koniec', 'prosba', 'zapowiedz', 'warn', 'q', 'pauza', 'a', 'jek', 'nie'] };   // (Z341: 'nie' a refusal)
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
  if (typeof kronHear === 'function' && kronHear(L)) return;   // M9 (zkron, D683): the uncle's SMS on the phone, a chain into the chronicle (view_kronika.js)
  CZATV.mine.push({ ...L, t: czatNow() }); if (CZATV.mine.length > CZAT.keep) CZATV.mine.shift();
  const R = typeof RECR !== 'undefined' ? RECR : null, w = czatW();
  if (R && w) (R.chat || (R.chat = [])).push([R.keys.length, { n: L.n, who: L.who, name: L.name, text: L.text }]);
  if (L.who === 'mg') { czatBubble(L); if (L.k !== 'pauza') czatVoice(L.text, L.k); } czatDraw(); }
function czatVoice(text, k) {   // Z312's hook: the reader of the branch zlektor, if it is on the page — else the bubble alone; Z341 (D488): the line's
  // kind to the queue (view_mowa.js: a refusal 'nie' merges with the next one, a system notice short), the chat keeps the whole text
  if (typeof voiceSay !== 'function') return; try { voiceSay(text, PERSONY[MG.persona], { kind: k || '', key: k === 'nie' ? 'nie' : undefined }); }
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
  const w = czatW(); if (!w || !p || typeof p.text !== 'string') return null; const r = czatHub().say(id, mgNick(w, id), p.text, p.k);
  if (r.ok) czatOut(r.line); return r; }
function czatJoined(link) {   // host: a guest just seated gets the last lines (its page shows each once — chatGuest)
  for (const L of czatHub().since(0)) try { link.send('control', L); } catch (e) { /* (a closed link) */ } }
function czatLeft(id) { if (CZATV.hub) CZATV.hub.forget(id); }   // Z231 (D422): host — a guest's page is gone (session.mjs hooks.left)
function czatHear(p) { if (!CZATV.guest) CZATV.guest = chatGuest(); const L = CZATV.guest.accept(p); if (!L) return null;   // guest: the host's line
  if (L.who === 'mg') { L.k = CZATV.kinds.includes(p.k) ? p.k : ''; if (['rozowe', 'wozek', 'zombie'].includes(p.kara)) { L.kara = p.kara; L.st = p.st | 0; } }
  if (L.who === 'mg' && Number.isInteger(p.dla)) L.dla = p.dla;   // (M9: whose SMS or badge — kronika.js)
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
  inp.placeholder = 'Czat: Enter wysyła, Esc anuluje (wujek, dowcip)'; inp.setAttribute('aria-label', 'Wiadomość na czacie');
  inp.style.cssText = 'pointer-events:auto;width:min(420px,44vw);margin-top:4px;padding:4px 6px;font:13px system-ui,sans-serif;background:#1c150e;'
    + 'color:#f3e6cc;border:1px solid #ffb347;border-radius:3px';
  bub.id = 'wujek'; bub.hidden = true; bub.style.cssText = 'position:fixed;z-index:26;max-width:min(520px,44vw);padding:8px 12px;background:rgba(18,30,36,.92);'
    + 'color:#e8f6ff;border:2px solid #7cc6e8;border-radius:10px;font:15px/1.4 system-ui,sans-serif;pointer-events:none;box-shadow:0 3px 10px #000a';
  inp.addEventListener('keydown', (e) => { e.stopPropagation();
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); const v = inp.value; inp.value = ''; czatClose(); if (v.trim()) czatSend(v); }
    else if (e.code === 'Escape') { e.preventDefault(); inp.value = ''; czatClose(); } });
  inp.addEventListener('keyup', (e) => e.stopPropagation()); inp.addEventListener('blur', () => { if (CZATV.open) czatClose(); });
  el.append(log, inp); document.body.append(el, bub); Object.assign(CZATV, { el, log, inp, bub }); czatPlace(); }
function czatPlace() {   // over the game's picture: the lines top left, the bubble top centre
  const c = document.getElementById('world'), r = c && c.getBoundingClientRect ? c.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth };
  if (CZATV.el) { CZATV.el.style.left = Math.round(r.left + 8) + 'px'; CZATV.el.style.top = Math.round(r.top + 8) + 'px'; }
  if (!CZATV.bub) return; const bw = CZATV.bub.offsetWidth || 400, lr = CZATV.el && !CZATV.el.hidden && CZATV.log.childElementCount ? CZATV.el.getBoundingClientRect().right : 0;
  CZATV.bub.style.left = Math.round(Math.max(r.left + 8, Math.min(r.left + r.width - bw - 8, Math.max(r.left + r.width / 2 - bw / 2, lr + 12)))) + 'px';   // (beside the lines)
  CZATV.bub.style.top = Math.round(r.top + 12) + 'px'; }
function czatOpen() {   // T: the line opens; the keys held till now are let go (the pages clear them on the window's blur)
  if (!czatW() || !czatMe()) return false; czatBuild(); CZATV.open = true; CZATV.inp.hidden = false;
  try { dispatchEvent(new Event('blur')); } catch (e) { /* (no window) */ } CZATV.inp.focus(); czatDraw(); return true; }
function czatClose() { CZATV.open = false; if (!CZATV.inp) return; CZATV.inp.hidden = true; try { CZATV.inp.blur(); } catch (e) { /* (gone) */ }
  const c = document.getElementById('world'); if (c && c.focus) try { c.focus(); } catch (e) { /* (not focusable) */ } czatDraw(); }
const CZATCOL = { gracz: '#ffcf8a', mg: '#8fd6ff', sys: '#b8a88c' };
function czatRow(L) {   // one line as DOM text: „#n name: text”
  const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
  d.style.cssText = 'background:rgba(14,10,8,.72);padding:1px 6px;margin:1px 0;border-radius:2px;width:fit-content;max-width:100%;overflow-wrap:anywhere';
  b.style.color = CZATCOL[L.who] || '#fff'; b.textContent = (L.n ? '#' + L.n + ' ' : '') + (L.name ? L.name + ': ' : ''); s.textContent = L.text;
  d.append(b, s); if (L.kara) { const m = document.createElement('i'); m.style.cssText = 'color:#ff9a9a;margin-left:6px;font-size:11px';
    m.textContent = `[bluzg ${L.st}/4 · kara na później: ${L.kara}]`; d.append(m); } return d; }
function czatDraw() {
  if (!CZATV.log) return; czatPlace(); const now = czatNow(), L = CZATV.mine.filter((x) => x.k !== 'pauza' && (CZATV.open || now - x.t < CZATV.life)).slice(CZATV.open ? -CZATV.nOpen : -CZATV.n);
  const key = L.map((x) => x.n + ':' + x.t).join(',') + CZATV.open; if (CZATV.log.dataset.k !== key) { CZATV.log.dataset.k = key; CZATV.log.replaceChildren(...L.map(czatRow)); }
  if (CZATV.bub && !CZATV.bub.hidden && now - CZATV.bubAt > CZATV.bubFor) CZATV.bub.hidden = true; czatTape(); }
function czatBubble(L) {   // the uncle's line in his bubble: the setup, „…” under it, then the punchline bold under that; the groan alone
  if (!CZATV.bub) czatBuild(); const B = CZATV.bub; if (!B) return; const now = czatNow(), add = (t, bold) => { const p = document.createElement('div');
    if (bold) p.style.cssText = 'font-weight:700;font-size:17px;margin-top:4px'; p.textContent = t; B.append(p); };
  if (L.k === 'pauza' || L.k === 'a') { if (L.k === 'a') { const last = B.lastChild; if (last && last.textContent === '…') last.remove(); } add(L.text, L.k === 'a'); }
  else { B.replaceChildren(); const h = document.createElement('b'); h.style.cssText = 'display:block;font-size:11px;letter-spacing:.12em;color:#7cc6e8';
    h.textContent = PERSONY[MG.persona].imie.toUpperCase(); B.append(h); add(L.text, false); }
  B.hidden = false; CZATV.bubAt = now; CZATV.bubFor = L.k === 'q' || L.k === 'pauza' ? 30000 : Math.max(3500, L.text.length / 14 * 1000 + 1500); }
function czatTape() {   // the tape's panel (view_tape.js), when it is open: the chat's last lines under the commands
  if (typeof TAPEVIEW !== 'object' || !TAPEVIEW.el) return; if (!CZATV.tp) { CZATV.tp = document.createElement('pre'); CZATV.tp.style.cssText = 'margin:4px 0;color:#bfe6ff;white-space:pre-wrap';
    TAPEVIEW.el.appendChild(CZATV.tp); }
  const t = 'CZAT\n' + (CZATV.mine.filter((x) => x.k !== 'pauza').slice(-6).map((x) => `#${x.n} ${x.name || '—'}: ${x.text.slice(0, 90)}`).join('\n') || '(pusto — T pisze)');
  if (CZATV.tp.textContent !== t) CZATV.tp.textContent = t; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
  addEventListener('keydown', (e) => { const q = e.target || {};
    if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || CZATV.open) return;
    if (/TEXTAREA|SELECT/.test(q.tagName || '') || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'))) return;
    if (typeof TITLE === 'object' && TITLE && TITLE.shown) return; if (czatOpen()) e.preventDefault(); });
  addEventListener('resize', czatPlace); setInterval(czatTick, 100); czatBuild(); }
