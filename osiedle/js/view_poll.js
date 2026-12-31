// @furki rank=1973 view
// furki — Z314 „ankieta” (zd, D386, D387; docs/AGENTOWE-FURKI.md §7): the game master's poll on the page. While W.poll is open (the host's world,
// or a guest's copy from the frame — poll.js NETF 'pl') a panel at the top: its options numbered, a bar running down to its deadline. Keys
// 1–4 (and the keypad's) or a click vote: the page sends the number as a chat line (view_czat.js czatSend — solo and the host: straight to the
// count, poll.js pollHear; a guest: to the host over `control`, counted there under his seat), so voting by typing the number in the chat is
// the same vote. One vote per player: the host keeps the first (the panel marks yours). At the close a stamp for POLLV.T ms — PRZYJĘTO with
// the winner and the votes, ODRZUCONO, NIKT NIE GŁOSOWAŁ — and the scenario starts 2 s after it (the automat, through the tape). Text only
// (textContent). Not on a test page unless the chat is on (czatOn: the scenes).
const POLLV = { el: null, q: null, opts: null, bar: null, stamp: null, key: '', mine: {}, seen: {}, T: 2600 };
const pollvW = () => (typeof W === 'object' && W && W.players ? W : null);
function pollvBuild() {
  if (POLLV.el || typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return;
  const el = document.createElement('div'); if (!el || !el.style || typeof el.append !== 'function') return; el.id = 'ankieta'; el.hidden = true;
  el.style.cssText = 'position:fixed;z-index:27;box-sizing:border-box;left:50%;top:64px;transform:translateX(-50%);min-width:min(360px,80vw);max-width:min(520px,90vw);padding:8px 12px;'
    + 'background:rgba(28,20,10,.94);color:#f3e6cc;border:2px solid #ffb347;border-radius:8px;font:14px/1.35 system-ui,sans-serif;box-shadow:0 3px 12px #000b';
  const h = document.createElement('b'), q = document.createElement('div'), opts = document.createElement('div'), bar = document.createElement('div'), stamp = document.createElement('div');
  h.textContent = 'ANKIETA MISTRZA GRY'; h.style.cssText = 'display:block;font-size:11px;letter-spacing:.14em;color:#ffb347';
  bar.style.cssText = 'height:4px;margin-top:6px;background:#ffb347;border-radius:2px;width:100%';
  stamp.style.cssText = 'display:none;margin:6px auto 0;width:fit-content;padding:4px 14px;border:4px double #d23a2a;border-radius:50%;color:#d23a2a;'
    + 'font:900 20px/1.2 system-ui,sans-serif;letter-spacing:.08em;transform:rotate(-8deg);text-align:center';
  el.append(h, q, opts, bar, stamp); document.body.append(el); Object.assign(POLLV, { el, q, opts, bar, stamp }); }
function pollvVote(k) {   // this page's vote: the number as a chat line (the host counts it; a second one is not counted)
  const w = pollvW(), P = w && w.poll; if (!P || P.st !== 'open' || k < 0 || k >= P.o.length || typeof czatSend !== 'function') return false;
  if (POLLV.mine[P.id] == null) POLLV.mine[P.id] = k; czatSend(String(k + 1)); return true; }
function pollvText(P) {   // pure: the panel's words → { q, opts: [label…], stamp }
  const name = (o) => (o === 'nie' ? 'NIE' : pollName(o)), two = P.o.length === 2 && P.o[1] === 'nie', w = pollvW();
  const q = P.dla != null && w ? `Ukarać ${mgNick(w, P.dla)}? Numer albo klik:`
    : two ? `${/^gen:/.test(P.o[0]) ? 'Wujek wymyślił: ' : ''}${name(P.o[0])}? 1 TAK · 2 NIE` : 'Co dalej? Numer albo klik:';   // (Z321: a generated one)
  const opts = P.o.map((o, i) => `${i + 1}  ${two ? (i ? 'NIE' : 'TAK') : name(o)}`);
  const R = P.res, stamp = !R ? '' : R.w < 0 ? 'NIKT NIE GŁOSOWAŁ' : P.o[R.w] === 'nie' ? `ODRZUCONO ${R.g.join(':')}` : `PRZYJĘTO ${R.g.join(':')}\n${name(P.o[R.w])}`;
  return { q, opts, stamp }; }
const pollvPauza = () => typeof MENU === 'object' && !!MENU && !!MENU.open;   // v274a (D1743): not over the open menu (PAUZA), as the tutorial (D1700)
function pollvDraw() {   // 10× a second: the panel while the poll is open, the stamp a moment after its close
  const w = pollvW(), P = w && w.poll, now = typeof performance === 'object' ? performance.now() : Date.now(); if (!P) { if (POLLV.el) POLLV.el.hidden = true; return; }
  if (!POLLV.el) pollvBuild(); if (!POLLV.el) return; const T = pollvText(P), open = P.st === 'open';
  if (!open && POLLV.seen[P.id] == null) POLLV.seen[P.id] = now; const show = (open || now - POLLV.seen[P.id] < POLLV.T) && !pollvPauza(); POLLV.el.hidden = !show; if (!show) return;
  const key = [P.id, P.st, POLLV.mine[P.id] ?? '', T.stamp].join('|'); if (key !== POLLV.key) { POLLV.key = key; POLLV.q.textContent = T.q;
    POLLV.opts.replaceChildren(...T.opts.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s + (POLLV.mine[P.id] === i ? '  ✓ twój głos' : '');
      b.style.cssText = 'display:block;width:100%;margin:3px 0;padding:4px 8px;text-align:left;font:14px system-ui,sans-serif;cursor:pointer;border-radius:4px;'
        + `background:${POLLV.mine[P.id] === i ? '#5a3a14' : '#1c150e'};color:#f3e6cc;border:1px solid #8a6a3a`; b.disabled = !open;
      if (typeof b.addEventListener === 'function') b.addEventListener('click', (e) => { e.preventDefault(); pollvVote(i); }); return b; }));
    POLLV.stamp.textContent = T.stamp; POLLV.stamp.style.display = T.stamp ? 'block' : 'none'; POLLV.stamp.style.whiteSpace = 'pre-line'; }
  const span = Math.max(1, P.end - (P.c0 || P.end - 230)); POLLV.bar.style.width = (open ? Math.max(0, Math.min(1, (P.end - w.cycle) / span)) * 100 : 0).toFixed(1) + '%'; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
  addEventListener('keydown', (e) => { const w = pollvW(), P = w && w.poll, q = e.target || {}, m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code || '');
    if (!m || !P || P.st !== 'open' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/TEXTAREA|SELECT/.test(q.tagName || '') || (q.tagName === 'INPUT' && !/checkbox|radio|button|range/.test(q.type || 'text'))) return;   // (typing: the chat's own)
    if (pollvVote(+m[1] - 1)) e.preventDefault(); });
  setInterval(pollvDraw, 100); }
