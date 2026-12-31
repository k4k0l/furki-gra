// szuflada.mjs — Z433 (Michał 26.12 20:48: „w trybie multiplayer obraz gry nie jest full screen”; D872): the network page's one drawer. The game
// picture fills the window (town.html); the page's panel — the invitation, the paste field, the stand, the game master, the map and the match —
// is a drawer over the picture's right side. want() says when the page needs the player there (an invitation waiting for its answer, a guest's
// answer still to send, the start before any room): the drawer opens by itself then and shuts by itself once nothing waits. P (outside a text
// field, no modifier) or the small button top left (#szuflada-btn) turns it over by hand — that choice holds until want() changes. Shutting it
// takes the focus out of its fields (a hidden field kept the keys: the game would not drive). No DOM of its own beyond the page's: the Node
// test (z433_szuflada_test.mjs) gives it a fake document.
export const KEY = 'KeyP';
export function wireDrawer({ D = document, want = () => false, on = (f) => addEventListener('keydown', f), always = () => false } = {}) {   // → { refresh, toggle, open }
  const body = D.body, btn = D.getElementById('szuflada-btn'), x = D.getElementById('szuflada-x'), box = D.getElementById('szuflada');
  let manual = null, last = null, shown = null;
  const word = (o) => (o ? '✕ Schowaj (P)' : '☰ Pokój (P)');
  function refresh() { const w = !!want(); if (w !== last) { last = w; manual = null; } const o = always() || (manual ?? w);
    if (o !== shown) { shown = o; body.classList.toggle('szuflada', o); if (btn) { btn.setAttribute('aria-expanded', String(o)); btn.textContent = word(o); }
      if (o && box && !always()) box.scrollTop = 0;   // (zlanC: opened, it shows its top — the modes; it kept the place of the paste field it was left at)
      const a = D.activeElement; if (!o && box && a && a !== body && box.contains && box.contains(a) && a.blur) a.blur(); }   // (no hidden field keeps the keys)
    return o; }
  function toggle() { if (always()) return refresh(); manual = !(manual ?? !!last); return refresh(); }
  if (btn) btn.addEventListener('click', (e) => { toggle(); if (btn.blur) btn.blur(); if (e && e.preventDefault) e.preventDefault(); });
  if (x) x.addEventListener('click', () => { manual = false; refresh(); });
  on((e) => { if (e.code !== KEY || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, tag = t && t.tagName ? String(t.tagName).toUpperCase() : ''; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    e.preventDefault(); toggle(); });
  refresh(); return { refresh, toggle, open: () => shown }; }
// zlanC (the LAN night 27.12, audit: „trybów nie da się włączyć bez konsoli”; D885): the modes in the drawer. The host: a button a mode of this board
// (modes(): the page gives the board's own — the game's trybGo, the tape as the console's /tryb and the start screen's TRYBY) and „Jeszcze raz”
// (again(): tryb.again, the same match from its start once it ended). A guest: only „Tryby włącza gospodarz.” No seat yet, a spectator: hidden.
// said(why, mode) — '' when it went (mode null: „Jeszcze raz”), else why not: the page says it and shuts the drawer on a start.
export function wireTryby({ D = document, role = () => null, modes = () => [], go = () => 'brak', again = () => 'brak', said = () => {} } = {}) {   // → { refresh, built }
  const box = D.getElementById('tryby'), list = D.getElementById('tryby-lista'), note = D.getElementById('tryby-gosc'), rep = D.getElementById('tryb-jeszcze');
  let built = null;
  function refresh() { const r = role(), host = r === 'host';
    if (box) box.hidden = !host && r !== 'guest'; if (note) note.hidden = r !== 'guest'; if (list) list.hidden = !host; if (rep) rep.hidden = !host;
    if (host && list && !built) { built = modes() || [];
      for (const m of built) { const b = D.createElement('button'); b.type = 'button'; b.textContent = m.nazwa; b.title = m.opis || ''; b.dataset.tryb = m.id;
        b.addEventListener('click', () => { said(go(m.id) || '', m); if (b.blur) b.blur(); }); list.appendChild(b); }
      if (!built.length) { const s = D.createElement('span'); s.textContent = 'Na tej mapie nie ma trybów — są w mieście nad zatoką.'; list.appendChild(s); } }
    return r; }
  if (rep) rep.addEventListener('click', () => { said(again() || '', null); if (rep.blur) rep.blur(); });
  refresh(); return { refresh, built: () => built }; }
// zlanC (D886): the keys' line over the picture — the network page makes no key card (view_keycard.js: no title screen there). From the moment the
// player is in the game (seated(): host or guest, his figure in the world) for HINT.ms, or until his first key once it stood HINT.min; then not
// again on this page. A shortcut (Ctrl/Cmd+V: the host pasting the guest's code) or a lone modifier is not a key here (lanrc).
// The words are the page's (#pasek-klawisze in town.html); .swiezy shows it (the drawer open hides it, as the status line).
export const HINT = { ms: 20000, min: 3000 };
export function wireHint({ D = document, seated = () => false, now = () => performance.now(), on = (f) => addEventListener('keydown', f) } = {}) {   // → { refresh, on }
  const el = D.getElementById('pasek-klawisze'); let t0 = null, done = false;
  const show = (o) => { if (el) el.classList.toggle('swiezy', o); };
  function refresh() { if (done) return false; if (t0 == null) { if (!seated()) return false; t0 = now(); }
    if (now() - t0 >= HINT.ms) { done = true; show(false); return false; } show(true); return true; }
  const mod = (e) => !!e && (e.ctrlKey || e.metaKey || e.altKey || /^(Control|Meta|Alt|Shift)/.test(e.code || ''));
  on((e) => { if (done || t0 == null || (e && e.repeat) || mod(e)) return; if (now() - t0 >= HINT.min) { done = true; show(false); } });
  return { refresh, on: () => !done && t0 != null }; }
