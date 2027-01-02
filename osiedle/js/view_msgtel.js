// @furki rank=2082 view
// furki — Z469 again (Michał 30.12, after a game on his phone: „było grywalne, był dźwięk :) Jedyny minus to bardzo dużo komunikatów na ekranie
// telefonu”; 27.12: „komunikaty zajmują za dużą część interfejsu i powinno je się dać swipenąć do góry by chować je pod belkę górną”; v278a,
// D2250–D2253, OWN, to his veto). The drawer of view_mobui.js showed every line for 9 s, as many as fitted in 30 % of the screen (the newcomer's
// first 3 minutes on a phone: experiments/v278a_msgtel_test.mjs and play_probe.mjs --phone — the numbers in D2250). On a phone, now:
//   AT MOST TWO THINGS at once in the drawer (MSGTEL.n): the uncle's window and the poll count as one each, lines fill the rest;
//   A PRIORITY (telPrio): 3 — the uncle (his lines, his SMS) and danger to you (the police on you, arrested, dead, drowning, someone coming at you);
//     2 — the goal (an order, a parcel, the convoy, a ringing booth, the tutorial's „Brawo”), the chat, the network page's status; 1 — the rest said
//     to you (a pickup, „Za daleko od pojazdu.”); 0 — chatter (a bump, a driver's shout, a pedestrian on the bonnet, severed limbs, the ambulance
//     on its siren, the rival's comments, a car's drive) — the log only, never the drawer. A higher line takes a lower one's place at once (after
//     its first MSGTEL.min ms); 3 and 2 wait for a place and are never dropped (nor when the uncle's long window leaves no room under it: telCut),
//     a 1 shows only in an empty drawer and is gone from it after MSGTEL.wait1 ms of waiting (a 2 after MSGTEL.wait2 of the drawer hidden — a
//     minute's backlog behind the drawer he hid: the log keeps it, ✉ +n counts it); a line shown in the last MSGTEL.rep ms comes again
//     only as „×n” in the log (3: again);
//   SHORTER: 6 / 5 / 3.5 s by priority (MSGTEL.life), 2.5 s while priority lines queue (MSGTEL.fast);
//   THE LOG (DZIENNIK): every line, the same one again counted („×3”), newest first — one tap on ✉ in the bar or on a line in the drawer opens it
//     over the screen, ✕ (or ✉) shuts it; ✉ says how many lines went to the log only since you last looked („✉ +5”); the first such line is
//     followed once by a hint in the drawer how to open it. The swipe up / down (Z469, D1074) hides / shows the drawer as before.
// The switch: MSGTEL.on = false or ?msgtel=0 — the phone's drawer as v277 (every line 9 s, as many as fit under the bar, ✉ hides and shows it); on by
// default, and it acts on the phone's layout only (view_mobile.js MOB.on, view_mobui.js MOBUI.on) — the computer's strip (view_msgs.js) never changes.
// View only: reads W and the page, never writes W (the golden traces stay the same: no core module changes; a view switch, CITYSW's kind 'view').
const MSGTEL = { on: typeof CITYSW === 'function' ? CITYSW('msgtel', true, 'view') : true,
  n: 2, life: [0, 3500, 5000, 6000], fast: 2500, min: 1500, wait1: 4000, wait2: 60000, rep: 30000, keep: 80,
  q: [], log: [], last: new Map(), open: false, seenAt: 0, hint: false, bubAt: 0, el: null, built: false };
// (q: the lines for the drawer — waiting or shown; log: [{ text, kind, p, n, t, ov }] oldest first, ov — it reached the drawer; last: a text → when
// it left the drawer; seenAt: the log's newest t when he last opened it)
const TELHINT = 'Więcej wiadomości: stuknij ✉ (dziennik)';
const TELDANGER = /ARESZTOWANY|TONIESZ|utonąłeś|zabrakło sił|^Zginąłeś|zgin(ąłeś|ęłaś)|Policja (Cię|szuka Cię|przestała)|policja widziała|wyciągnął cię|sprał|przejechał\S* Cię|przewrócił\S* cię|^obok Ciebie wybuchł|^(Twój|Twoja|Twoje) .*(wybuchł|pali)|dostajesz|idzie (do ciebie|z łapami)|celuje w ciebie|strzela do ciebie/i;
const TELGOAL = /zleceni|paczk|kurier|dowie[źz]|\bmet(a|ę|y|ą|cie)\b|klient|pasażer|konwój|cynk|nagrod|list gończy|brawo|zadani|misj|\bfrag|GOL!|wypuszczony|wracasz do gry|torb[aęy]\b|skrzynk|odbierz|samouczek|☰ ZLECENIE/i;
const TELCHATTER = /^(stłuczka|kierowca|wkurzony kierowca|pieszy|trup|sanitariusze|karawaniarze|łup w|głowa|ręka|noga|Komputerek|policjant: |ostatnie pokolenie)|pędzi na sygnale|wysiada(ją)? z noszami|„[^”]*”|— napęd na (tył|przód|cztery)/i;
function telPrio(text, kind) {   // pure: a line's priority on a phone — 3 the uncle / danger to you, 2 the goal / chat / status, 1 the rest, 0 the log only
  const s = String(text || '');
  if (kind === 'wujek' || /^Wujek: /.test(s) || kind === 'wanted' || kind === 'drown' || kind === 'swim' || TELDANGER.test(s)) return 3;
  if (kind === 'czat' || kind === 'status' || s === TELHINT) return 2;
  if (TELCHATTER.test(s)) return 0;   // (before the goal's words: „Komputerek bije brawo” is the rival's chatter)
  return TELGOAL.test(s) ? 2 : 1; }
const telOn = () => MSGTEL.on && typeof MOBUI === 'object' && !!MOBUI && !!MOBUI.on;   // (the phone's layout only: the computer as it was)
function telSplit(text) { const m = /^([\s\S]*?) ×(\d+)$/.exec(String(text)); return m ? [m[1], +m[2]] : [String(text), 1]; }   // pure: „… ×3” → [„…”, 3]
function telLogAdd(text, kind, p, now, n = 1) {   // a line into the log (the same as its newest within rep ms: counted; a joke's next part: the same entry grown)
  const L = MSGTEL.log, z = L[L.length - 1];
  if (z && z.text === text && now - z.t < MSGTEL.rep) { z.n += n; z.t = now; return z; }
  if (z && z.kind === kind && kind === 'wujek' && text.startsWith(z.text.replace(/…$/, '')) && now - z.t < MSGTEL.rep) { z.text = text; z.t = now; return z; }
  const e = { text, kind, p, n, t: now, ov: false }; L.push(e); if (L.length > MSGTEL.keep) L.splice(0, L.length - MSGTEL.keep); return e; }
function telSay(text0, kind, now, o = {}) {   // a line for the phone → 'q' (waits for the drawer), 'merged' (the same one there: ×n), 'log' (the log only)
  const [text, n] = telSplit(text0), p = telPrio(text, kind), e = o.nolog ? null : telLogAdd(text, kind, p, now, n);
  const same = MSGTEL.q.find((m) => m.text === text && !m.done);
  if (same) { same.n += n; if (e) e.ov = true; return 'merged'; }
  const left = MSGTEL.last.get(text);
  if (p === 0 || (p < 3 && left != null && now - left < MSGTEL.rep)) { telHintOnce(now); return 'log'; }
  MSGTEL.q.push({ text, kind, p, n, t: now, shown: null, done: false, log: e, bub: o.bub }); return 'q'; }
function telHintOnce(now) {   // the first line that went to the log only: once a page, the drawer says how to open it
  if (MSGTEL.hint) return; MSGTEL.hint = true; MSGTEL.q.push({ text: TELHINT, kind: 'status', p: 2, n: 1, t: now, shown: null, done: false, log: null }); }
function telPick(now, slots, vis = true) {   // pure-ish (MSGTEL.q): the lines in the drawer now — at most `slots`; vis false (the drawer hidden): none starts
  const Q = MSGTEL.q, busy = Q.filter((m) => m.shown == null && m.p >= 2).length > 1, life = (m) => (busy ? Math.min(MSGTEL.fast, MSGTEL.life[m.p]) : MSGTEL.life[m.p]);
  const done = (m) => { m.done = true; if (m.shown != null) MSGTEL.last.set(m.text, now); };
  for (const m of Q) { if (m.shown == null) m.hid = vis ? null : m.hid ?? now;
    if (m.shown != null && now - m.shown >= life(m)) done(m);
    else if (m.shown == null && ((m.p < 2 && now - m.t > MSGTEL.wait1) || (m.p === 2 && m.hid != null && now - m.hid > MSGTEL.wait2))) done(m); }   // (wait2: a goal
  // line behind the drawer hidden for a whole minute stays in the log, ✉ +n counts it; the uncle's and danger's lines never go)
  const off = (m) => { if (m.p >= 2) m.shown = null; else done(m); };   // (a place taken: 3 and 2 wait again, a 1 is gone — the log has it)
  let shown = Q.filter((m) => !m.done && m.shown != null).sort((a, b) => a.p - b.p || a.shown - b.shown);
  while (shown.length > Math.max(0, slots)) off(shown.shift());
  if (vis) for (const w of Q.filter((m) => !m.done && m.shown == null).sort((a, b) => b.p - a.p || a.t - b.t)) {
    if (w.p < 2 && (shown.length || slots < MSGTEL.n)) continue;   // (a low line only into an empty drawer: no other line, no uncle's window, no poll)
    if (shown.length < slots) { w.shown = now; shown.push(w); continue; }
    const v = shown.filter((m) => m.p < w.p && now - m.shown >= MSGTEL.min).sort((a, b) => a.p - b.p || a.shown - b.shown)[0]; if (!v) continue;
    off(v); shown = shown.filter((m) => m !== v); w.shown = now; shown.push(w); }
  for (const m of shown) if (m.log) m.log.ov = true;
  MSGTEL.q = Q.filter((m) => !m.done); return shown.sort((a, b) => a.shown - b.shown || a.t - b.t); }
function telCut(vis, kept) {   // the lines the drawer had no room for (view_mobui.js mobuiDraw cuts the oldest while it is too tall — the uncle's long
  // window in landscape): 3 and 2 wait again, a 1 is gone (the log has it) → the lines on the screen
  for (const m of vis) if (!kept.includes(m)) { if (m.p >= 2) m.shown = null; else { m.done = true; MSGTEL.q = MSGTEL.q.filter((x) => x !== m); } }
  return vis.filter((m) => kept.includes(m)); }
function telUnseen() { return MSGTEL.log.filter((e) => !e.ov && e.t > MSGTEL.seenAt).length; }   // the log-only lines since he last opened the log
function telAgo(ms) { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min`; }   // pure
function telRows(now) { return MSGTEL.log.slice().reverse().map((e) => ({ text: e.n > 1 ? `${e.text} ×${e.n}` : e.text, kind: e.kind, ago: telAgo(now - e.t) })); }   // the log, newest first
// ---- the page
const TELCSS = `
#mob-dz { display: none; position: fixed; inset: 0; z-index: 63; background: rgba(14,10,8,0.97); color: #f3e6cc; overflow-y: auto; touch-action: pan-y;
  overscroll-behavior: contain; padding: calc(env(safe-area-inset-top, 0px) + 8px) calc(env(safe-area-inset-right, 0px) + 12px) 16px calc(env(safe-area-inset-left, 0px) + 12px);
  font: 600 15px/1.3 system-ui, sans-serif; box-sizing: border-box; }
body.mob-dz #mob-dz { display: block; } body.mob-dz #mobc { display: none !important; }
#mob-dz-h { display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; background: rgba(14,10,8,0.97); padding: 4px 0 8px; color: #ffd896; }
#mob-dz-x { min-width: 52px; min-height: 44px; border-radius: 8px; border: 1px solid #ffb347; background: #241a10; color: #ffd896; font: 700 18px system-ui; }
#mob-dz-l div { padding: 6px 8px; border-bottom: 1px solid #3a2a18; overflow-wrap: anywhere; } #mob-dz-l div i { color: #9c8a6c; font-style: normal; font-size: 13px; margin-right: 8px; }
#mob-dz-l div.kill { color: #ffb08a; } #mob-dz-l div.wanted { color: #9fc0ff; } #mob-dz-l div.pick { color: #c8f0a0; } #mob-dz-l div.odznaka { color: #ffd24a; }
#mob-dz-l div.czat { color: #ffcf8a; } #mob-dz-l div.wujek { color: #bfe3f0; } #mob-dz-l div.hit { color: #ffcf9a; }`;
function telBuild() {   // the log's panel (once, on the first draw of the phone's layer) and a tap on a drawer's line → the log
  if (MSGTEL.built || typeof document !== 'object' || !document || !document.body || typeof document.createElement !== 'function' || !MOBUI.built) return; MSGTEL.built = true;
  const css = document.createElement('style'); css.id = 'mob-dz-css'; css.textContent = TELCSS; document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'mob-dz'; el.setAttribute('aria-label', 'Dziennik wiadomości');
  el.innerHTML = '<div id="mob-dz-h"><b id="mob-dz-t">WIADOMOŚCI</b><button type="button" id="mob-dz-x">✕</button></div><div id="mob-dz-l"></div>';
  document.body.appendChild(el); MSGTEL.el = el;
  const x = el.querySelector('#mob-dz-x'); x.addEventListener('click', (e) => { e.preventDefault(); telLog(false); });
  x.addEventListener('touchend', (e) => { e.preventDefault(); telLog(false); }, { passive: false });
  const sz = MOBUI.el.szuf; let p0 = null;   // (a tap — not a swipe, not a scroll — on a line in the drawer opens the log)
  if (sz) { sz.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; p0 = t ? [t.clientX, t.clientY, !!(t.target && t.target.closest && t.target.closest('#mob-lista'))] : null; }, { passive: true });
    sz.addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (!t || !p0 || !p0[2]) return; if (Math.abs(t.clientX - p0[0]) < 12 && Math.abs(t.clientY - p0[1]) < 12) telLog(true); p0 = null; }); } }
function telLog(open) {   // the log over the screen: open / shut (undefined: toggled) — one tap on ✉ or on a drawer's line
  MSGTEL.open = open == null ? !MSGTEL.open : !!open; if (MSGTEL.open) MSGTEL.seenAt = MSGTEL.log.length ? MSGTEL.log[MSGTEL.log.length - 1].t : 0;
  if (typeof MOBUI === 'object' && MOBUI && MOBUI.built) telBuild();   // (the panel first: the class hides the bar and its ✉ — only the panel's ✕ shuts it)
  if (MSGTEL.el && document.body.classList) document.body.classList.toggle('mob-dz', MSGTEL.open);
  telLogDraw(); return MSGTEL.open; }
function telLogDraw() {   // the panel's rows (newest first) while it is open
  const el = MSGTEL.el; if (!el || !MSGTEL.open) return; const now = performance.now(), R = telRows(now), L = el.querySelector('#mob-dz-l');
  el.querySelector('#mob-dz-t').textContent = `WIADOMOŚCI · ${R.length}`;
  L.replaceChildren(...(R.length ? R : [{ text: 'Jeszcze nic.', kind: '', ago: '' }]).map((r) => { const d = document.createElement('div'), i = document.createElement('i');
    d.className = r.kind; i.textContent = r.ago; d.append(i, document.createTextNode(r.text)); return d; })); }
function telBubText(B) {   // the uncle's window's words without its header (view_czat.js: a <b> with his name, then a <div> a part — the setup, „…”, the punchline)
  const K = B && B.children ? [...B.children] : []; return K.filter((c) => c.tagName !== 'B').map((c) => String(c.textContent || '').trim()).filter(Boolean).join(' ').replace(/\s+/g, ' '); }
function telWrap() {   // once, at load: view_mobui.js's drawer through the priority (its functions by their global names; MSGTEL off or a computer: as they were)
  const has = (k) => typeof globalThis[k] === 'function';
  if (has('mobuiSay')) { const f0 = mobuiSay;   // a line for the drawer: into the log, into the drawer's queue by its priority
    mobuiSay = function (text, kind) { if (!telOn()) return f0(text, kind); if (!text) return; const now = performance.now();
      if (telSay(mobWords(text), kind || 'door', now) === 'q') mobuiEv('msg'); }; }
  if (has('mobuiEv')) { const f0 = mobuiEv;   // a tap on ✉: the log (the swipes as before)
    mobuiEv = function (ev) { if (telOn() && ev === 'tap') { telLog(); return; } return f0(ev); }; }
  if (has('mobuiFeeds')) { const f0 = mobuiFeeds;   // the uncle's window's lines into the log as it shows them
    mobuiFeeds = function (now) { f0(now); if (!telOn()) return; const C = typeof CZATV === 'object' && CZATV ? CZATV : null;
      if (C && C.bub && !C.bub.hidden && C.bubAt !== MSGTEL.bubAt) { MSGTEL.bubAt = C.bubAt; const t = telBubText(C.bub);   // (his name's header left out)
        if (t) telLogAdd((C.bubK === 'sms' ? 'SMS od wujka: ' : 'Wujek: ') + t, 'wujek', 3, now); } }; }
  if (has('mobuiDraw')) { const f0 = mobuiDraw;   // the drawer: at most MSGTEL.n things — the uncle's window, the poll, the chosen lines
    mobuiDraw = function (now) { if (!telOn() || !MOBUI.built) return f0(now); telBuild();
      for (const m of MOBUI.items) if (!m.tq) telSay(m.n > 1 ? `${m.text} ×${m.n}` : m.text, m.kind, now, { nolog: m.kind === 'wujek', bub: m.bub });   // (view_mobui.js's
      // own pushes: the uncle's line kept while the drawer was shut — logged by mobuiFeeds above)
      const C = typeof CZATV === 'object' && CZATV ? CZATV : null, bub = !!(C && C.bub && !C.bub.hidden), PV = typeof POLLV === 'object' && POLLV && POLLV.el && !POLLV.el.hidden;
      if (bub && mobuiVis()) for (const m of MSGTEL.q) if (m.bub != null && m.bub === C.bubAt) m.done = true;   // (his window says it itself)
      const vis = telPick(now, MSGTEL.n - (bub ? 1 : 0) - (PV ? 1 : 0), mobuiVis()); for (const m of vis) m.tq = true;
      MOBUI.items = vis; f0(now); MOBUI.items = telCut(vis, MOBUI.items);   // (what did not fit waits, D2251)
      const E = MOBUI.el, k = telUnseen(); if (MOBUI.S.open && E.list) { const t = k ? `✉ +${k}` : '✉'; if (E.list.textContent !== t) E.list.textContent = t; }
      if (MSGTEL.open) telLogDraw(); }; }
  if (has('mobRows')) { const f0 = mobRows;   // the key card's row of ✉ says the log
    mobRows = function (...a) { const R = f0(...a); if (!MSGTEL.on) return R;
      return R.map((r) => (r[0] === '✉ wiadomości' ? Object.assign(['✉ wiadomości', 'stuknij — wszystkie (dziennik); przesuń w górę — chowa, w dół — pokazuje'], { karta: r.karta }) : r)); }; } }
telWrap();
