// @furki rank=1882 view
// furki — zmenu (D982, the UI audit U-44, U-47, U-48 part, U-51; kolejka 5 and 7 of docs/audyt-ui-2612/AUDYT-UI.md; the LAN night's PLAN-NOC-final
// „Na później” 3: „Menu Esc i ustawienia na stronie sieciowej”): Esc in the game. One key listener, the first in the capture (this module's rank is
// below every other view module that listens for Esc), and one ordered list of what can be on top — ESCSTOS: the menu, the console, the chat, the
// report window, the editor, the key card, the chronicle, the whole map, Oko, then a page's own (escAdd: the network page's drawer). Esc closes the
// topmost open one and nothing else; when nothing is open it opens the pause menu.
// The menu: solo (the sandbox's page) it stops the game (ui.js `paused`) — WRÓĆ DO GRY first, USTAWIENIA (the start screen's settings), JAK GRAĆ
// (the one key table, view_keycard.js klawDraw, → CO JEST W GRZE), TRYBY, DWÓCH GRACZY TAK / NIE, WYJŚCIE (to the start screen). On the network
// page the game runs on (the others play): the same lines with POKÓJ (the drawer), TRYBY for the host only, and WYJŚCIE asks first. Its own canvas
// over the page (#menu-pauza: the split screen's halves never cut it), ↑ ↓ / W S choose, Enter, ← → change a value, the mouse and a touch too.
// View layer only: never writes W (the pause is the page's).
const MENU = { open: false, sub: null, sel: 0, was: null, from: 0, jak: { top: 0 }, jak2: { top: 0 }, strona: null, el: null, rows: [], t0: 0 };
const ESCX = [];   // escAdd: a page's own layers, under the game's
function escAdd(id, open, close, owns) { ESCX.push({ id, open, close, owns, pole: !!owns }); }   // owns(target): a field of it — Esc there closes it too
function menuStrona(h) { MENU.strona = h; }   // the network page (town_demo.mjs): its role, whether a menu may open, the drawer, leaving
const menuGdzie = () => (typeof TITLE === 'object' && !TITLE ? 'siec' : 'solo');   // (the network page has no start screen: TITLE null)
const menuRola = () => (menuGdzie() === 'solo' ? 'solo' : MENU.strona && MENU.strona.rola ? MENU.strona.rola() : 'guest');
const ESCSTOS = [   // top first; pole: it owns the text field the key came from (its own input)
  { id: 'menu', open: () => MENU.open, close: () => menuBack() },
  { id: 'konsola', pole: true, open: () => typeof KON === 'object' && !!KON && KON.open, close: () => konClose() },
  { id: 'czat', pole: true, open: () => typeof CZATV === 'object' && !!CZATV && CZATV.open, close: () => { if (CZATV.inp) CZATV.inp.value = ''; czatClose(); } },
  { id: 'zgloszenie', pole: true, open: () => typeof okoUIOpen === 'function' && okoUIOpen(), close: () => okoClose() },   // (Oko's F2 report window)
  { id: 'edytor', open: () => typeof EDYTV === 'object' && !!EDYTV && EDYTV.on, close: () => {   // the editor in Oko: its tool, its pick, then itself
    if (EDYTV.tool) EDYTV.tool = null; else if (EDYTV.sel) EDYTV.sel = null; else edytToggle(false); if (typeof edytPanel === 'function') edytPanel(); } },
  { id: 'karta', open: () => typeof keyCardOpen === 'function' && keyCardOpen(), close: () => keyCardOff('esc') },
  { id: 'kronika', open: () => typeof KRONV === 'object' && !!KRONV && KRONV.open, close: () => { KRONV.open = false; } },
  { id: 'mapa', open: () => typeof mapaIsOpen === 'function' && mapaIsOpen(), close: () => mapaClose() },
  { id: 'oko', open: () => typeof OKOV === 'object' && !!OKOV && OKOV.on, close: () => okoToggle(false) }];
const escLayers = () => [...ESCSTOS, ...ESCX];
function menuCan() { if (menuGdzie() === 'solo') return typeof W === 'object' && !!W; return !!(MENU.strona && (!MENU.strona.can || MENU.strona.can())); }
function escTop() {   // pure: what Esc does now — the id of the layer it closes, 'menu+' (it opens the menu) or null (nothing)
  for (const L of escLayers()) { let o = false; try { o = !!L.open(); } catch (e) { o = false; } if (o) return L.id; } return menuCan() ? 'menu+' : null; }
function escKey(e) {   // the window's first key listener (capture) → true: taken
  if (e.code !== 'Escape' && !MENU.open) return false;
  if (typeof TITLE === 'object' && TITLE && TITLE.shown) return false;   // (the start screen has its own keys)
  if (typeof INTRO === 'object' && INTRO && INTRO.st) return false;   // (the start's flight: Esc skips it, view_intro.js)
  const stop = () => { if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); };
  if (MENU.open) { if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.code)) { if (e.stopImmediatePropagation) e.stopImmediatePropagation(); return true; }
    stop(); if (!(e.repeat && /^(Escape|Enter|NumpadEnter|Space)$/.test(e.code))) menuKey(e.code); return true; }   // (every key is the menu's while it is up —
  // the browser's own shortcuts still work; a held Esc closes one level, not all; key-ups go through: nothing stays held)
  if (e.repeat) return false; const t = e.target || {}, typing = /INPUT|SELECT|TEXTAREA/.test(t.tagName || '') && t.type !== 'checkbox';
  for (const L of escLayers()) { let o = false; try { o = !!L.open(); } catch (err) { o = false; } if (!o) continue;
    if (typing && !(L.pole && (!L.owns || L.owns(t)))) return false;   // (another field — a nickname, a note: its own Esc)
    stop(); L.close(); return true; }
  if (typing || !menuCan()) return false; stop(); menuOpen(); return true; }
// ---- the menu's lines
const menuSplit = () => (typeof document === 'object' && document && document.getElementById ? document.getElementById('opt-split') : null);
const MENUSETNET = [   // the network page's settings (no start screen there): the camera and the corner map — the rest is the host's or the solo page's
  { t: 'ODDALENIE', val: () => (typeof VIEWF === 'object' ? ['JAK ORYGINAŁ', 'TROCHĘ DALEJ', 'DALEJ'][VIEWF.opts.indexOf(VIEWF.f)] : null) || 'JAK ORYGINAŁ',
    flip: (d = 1) => { if (typeof VIEWF !== 'object') return; const o = VIEWF.opts; VIEWF.f = o[(o.indexOf(VIEWF.f) + o.length + d) % o.length]; menuStore('zoom', VIEWF.f); },
    prev: () => MENUSETNET[0].flip(-1) },
  { t: 'KAMERA POCHYLONA', get: () => typeof TILT === 'object' && TILT.deg > 0, flip: () => { if (typeof TILT !== 'object') return; TILT.deg = TILT.deg > 0 ? 0 : TILT.on;
    menuStore('tilt', TILT.deg); } },
  { t: 'MAPKA W ROGU', val: () => (typeof miniRest === 'function' && miniRest() === 'corner' ? 'TAK' : 'NIE'), flip: () => { if (typeof miniCorner === 'function') miniCorner(); } }];
const menuStore = (k, v) => { try { localStorage.setItem('furki.' + k, JSON.stringify(v)); } catch (e) { /* (no storage) */ } };
function menuTryby() {   // TRYBY: solo the start screen's lines (view_tryb.js trybMenu), the network host this board's modes only (another board's would leave the page)
  const back = () => menuGo(null), ok = typeof TRYB === 'object' && TRYB && TRYB.on;
  if (!ok) return [{ t: 'WRÓĆ', run: back }]; if (menuGdzie() === 'solo' && typeof trybMenu === 'function') return trybMenu(back, menuClose);
  const ids = typeof MAPCAP === 'object' && MAPCAP && MAPCAP.city && typeof trybHere === 'function' ? TRYB.ids.filter((id) => trybHere(TRYB.defs[id])) : [];
  return [...ids.map((id) => ({ t: TRYB.defs[id].nazwa.toUpperCase(), d: TRYB.defs[id].opis || '', run: () => { menuClose(); trybGo(id); } })),
    ...(ids.length ? [] : [{ t: 'NA TEJ MAPIE NIE MA TRYBÓW', d: 'są w mieście nad zatoką', run: back }]), { t: 'WRÓĆ', run: back }]; }
function menuRows() {   // the lines of the screen that is up
  const solo = menuGdzie() === 'solo', rola = menuRola(), S = MENU.sub;
  if (S === 'set') { const T = solo && typeof TITLE === 'object' && TITLE ? TITLE.set.filter((i) => !/^(WRÓĆ|DO SPRAWDZENIA|DŹWIĘK)$/.test(i.t)) : MENUSETNET;
    return [...(typeof LATWEROW === 'object' ? [LATWEROW] : []), ...T, { t: 'WRÓĆ', run: () => menuGo(null) }]; }   // (DŹWIĘK is the start screen's tune;
  // DO SPRAWDZENIA leaves the game — both on the start screen; Z473, D1103: ŁATWE STEROWANIE first, solo and on the network — view_latwe.js)
  if (S === 'tryby') return menuTryby();
  if (S === 'wyjdz') return [{ t: 'TAK, WYJDŹ', d: rola === 'host' ? 'jesteś gospodarzem: gra skończy się dla wszystkich' : 'wracasz do ekranu startowego',
    run: () => { menuClose(); if (MENU.strona && MENU.strona.wyjdz) MENU.strona.wyjdz(); } }, { t: 'NIE, GRAM DALEJ', run: () => menuGo(null) }];
  const tryby = typeof TRYB === 'object' && TRYB && TRYB.on && (solo || rola === 'host'), sp = menuSplit();
  return [{ t: 'WRÓĆ DO GRY', d: solo ? 'gra stoi, dopóki menu jest otwarte' : 'gra trwa dalej — inni grają', run: () => menuClose() },
    { t: 'USTAWIENIA', d: solo ? 'łatwe sterowanie, kamera, pora dnia, pogoda, tempo, boty, policja, mapka, radio · ← → zmienia'
      : 'łatwe sterowanie, kamera i mapka w rogu · ← → zmienia', run: () => menuGo('set') },
    { t: 'JAK GRAĆ', d: 'wszystkie klawisze · → co jest w grze', run: () => menuGo('jak') },
    ...(tryby ? [{ t: 'TRYBY', d: solo ? 'mecze z botami: gorący ziemniak, król mostu, obława, kurier' : 'mecz dla wszystkich w pokoju', run: () => menuGo('tryby') }] : []),
    ...(solo && sp ? [{ t: 'DWÓCH GRACZY', d: 'jeden ekran, dwie połówki: drugi gracz na WASD', get: () => !!sp.checked, flip: () => { sp.click(); } }] : []),
    ...(!solo ? [{ t: 'POKÓJ', d: 'zaproszenie, mapa, mistrz gry (też P)', run: () => { menuClose(); if (MENU.strona && MENU.strona.pokoj) MENU.strona.pokoj(); } }] : []),
    { t: 'WYJŚCIE', d: solo ? 'do ekranu startowego: mapy, gra przez sieć, pseudonim' : 'zamyka grę przez sieć', run: () => {
      if (!solo) { menuGo('wyjdz'); return; } menuClose(); if (typeof TITLE === 'object' && TITLE) TITLE.show(); } }]; }
function menuGo(sub) {   // to a screen (null: the menu's own lines, on the line it came from)
  const back = sub === null && MENU.sub; MENU.sub = sub; MENU.sel = back ? MENU.from : 0; if (sub) MENU.from = MENU.lastSel | 0;
  if (sub === 'jak') MENU.jak.top = 0; if (sub === 'jak2') MENU.jak2.top = 0; }
function menuBack() { if (MENU.sub === 'jak2') { MENU.sub = 'jak'; return; } if (MENU.sub) menuGo(null); else menuClose(); }
function menuKey(code) {   // a key while the menu is up
  const S = MENU.sub;
  if (code === 'Escape') { menuBack(); return; }
  if (S === 'jak' || S === 'jak2') { const st = S === 'jak' ? MENU.jak : MENU.jak2;
    if (code === 'ArrowRight' && S === 'jak' && typeof jakDraw === 'function') MENU.sub = 'jak2'; else if (code === 'ArrowLeft' && S === 'jak2') MENU.sub = 'jak';
    else if (code === 'ArrowDown' || code === 'KeyS') st.top += st.more ? 1 : 0; else if (code === 'ArrowUp' || code === 'KeyW') st.top = Math.max(0, st.top - 1);
    else if (code === 'Enter' || code === 'Space') menuBack(); return; }
  const L = menuRows(), n = L.length; MENU.sel = Math.max(0, Math.min(n - 1, MENU.sel)); const it = L[MENU.sel];
  if (code === 'ArrowDown' || code === 'KeyS') MENU.sel = (MENU.sel + 1) % n; else if (code === 'ArrowUp' || code === 'KeyW') MENU.sel = (MENU.sel - 1 + n) % n;
  else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') { MENU.lastSel = MENU.sel; if (it.run) it.run(); else if (it.flip) it.flip(); }
  else if ((code === 'ArrowRight' || code === 'ArrowLeft') && it.flip && (it.get || it.val)) { if (code === 'ArrowLeft' && it.prev) it.prev(); else it.flip(); } }
function menuOpen() {   // Esc with nothing on top: solo the game stops (P's own pause kept as it was), the network game runs on
  if (MENU.open) return; MENU.open = true; MENU.sub = null; MENU.sel = 0; MENU.t0 = typeof performance === 'object' ? performance.now() : 0;
  if (menuGdzie() === 'solo' && typeof paused === 'boolean') { MENU.was = paused; paused = true; }
  if (typeof keys === 'object' && keys && keys.clear) keys.clear();   // (ui.js: a key held when Esc came would drive on after the menu)
  menuShow(true); }
function menuClose() {
  if (!MENU.open) return; MENU.open = false; MENU.sub = null;
  if (menuGdzie() === 'solo' && typeof paused === 'boolean') paused = !!MENU.was; MENU.was = null; menuShow(false);
  const c = typeof document === 'object' && document && document.getElementById ? document.getElementById('world') : null; if (c && c.focus) c.focus(); }
// ---- the picture: its own canvas over the page while it is up
const menuDpr = () => (typeof resDpr === 'function' ? resDpr() : typeof devicePixelRatio === 'number' ? Math.min(devicePixelRatio, 2) : 1);   // (Z435: view_res.js)
function menuShow(on) {
  if (typeof document !== 'object' || !document || !document.createElement || !document.body) return;
  if (on && !MENU.el) { const c = document.createElement('canvas'); c.id = 'menu-pauza'; c.setAttribute('aria-label', 'Menu gry');
    c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:60;touch-action:none;cursor:default';
    c.addEventListener('pointerdown', menuPointer); c.addEventListener('pointermove', (e) => { const i = menuLineAt(e); if (i >= 0) MENU.sel = i; });
    document.body.appendChild(c); MENU.el = c; }
  if (!MENU.el) return; MENU.el.hidden = !on; if (document.body.classList) document.body.classList.toggle('menu-pauza', on);
  if (on && typeof requestAnimationFrame === 'function') requestAnimationFrame(menuFrame); }
function menuFrame() { if (!MENU.open || !MENU.el) return; requestAnimationFrame(menuFrame); const c = MENU.el, d = menuDpr();
  const w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  menuDraw(c.getContext('2d'), w, h); }
function menuDraw(c, CW, CH) {   // → the lines drawn (their boxes in MENU.rows: the pointer and the test read them)
  c.clearRect(0, 0, CW, CH); c.fillStyle = 'rgba(10,7,5,0.66)'; c.fillRect(0, 0, CW, CH); const solo = menuGdzie() === 'solo', S = MENU.sub;
  const fs = Math.max(14, Math.min(40, Math.round(Math.min(CH / 20, CW / 26)))), top = CH * 0.2;
  if (S === 'jak') { MENU.rows = []; return typeof klawDraw === 'function' ? klawDraw(c, CW, CH, top, MENU.jak,
    keyCardRows({ ...(typeof keyCardBoard === 'function' ? keyCardBoard() : {}), gdzie: menuGdzie(), rola: menuRola() }),
    typeof jakDraw === 'function' ? '→ CO JEST W GRZE · ENTER ALBO ESC — WRÓĆ' : 'ENTER ALBO ESC — WRÓĆ') : 0; }
  if (S === 'jak2') { MENU.rows = []; return typeof jakDraw === 'function' ? jakDraw(c, CW, CH, top, MENU.jak2) : 0; }
  // Z474 (D1200, Michał 28.12 „Ekran pauzy ma inną czcionkę!”): the menu in the start screen's 5×7 pixel font (view_title.js PIXF), as the start
  // screen draws the same lines (USTAWIENIA, TRYBY, DWÓCH GRACZY) — v270 drew them in Inter; the line boxes in MENU.rows as before
  const L = menuRows(); MENU.sel = Math.max(0, Math.min(L.length - 1, MENU.sel)); c.save();
  const head = S === 'set' ? 'USTAWIENIA' : S === 'tryby' ? 'TRYBY' : S === 'wyjdz' ? 'WYJŚĆ Z GRY PRZEZ SIEĆ?' : solo ? 'PAUZA' : 'MENU · GRA TRWA';
  const mob = typeof MOB === 'object' && !!MOB && !!MOB.on, g0 = Math.min(fs * 1.7, (CH * 0.66) / Math.max(1, L.length)), rows = [], t = menuNow() / 1000;
  const gap = mob ? Math.max(g0, Math.min(MENUMOB.tap * menuDpr(), (CH * 0.7) / Math.max(1, L.length))) : g0, f = Math.min(fs, gap / 1.5);   // v274h (D1813): a phone's
  // line a thumb's 44 px tall where the screen has room (25–33 px at 390×844 and 844×390 before) — the tap takes the line's whole band (menuLineAt)
  const lines = L.map((it) => (it.val ? `${it.t}: ${it.val()}` : it.get ? `${it.t}: ${it.get() ? 'TAK' : 'NIE'}` : it.t));
  const u = menuFit(lines, Math.max(1, Math.min(Math.round(fs / 10), Math.floor(gap / 12))), CW * 0.9);   // (a line: 7 pixels and the marks — 12 in a gap)
  const uh = menuFit([head], Math.max(2, Math.round(fs * 0.15)), CW * 0.92);
  menuPx(c, head, CW / 2, CH * 0.11, uh, '#ffb347');
  lines.forEach((s, i) => { const on = i === MENU.sel, y = top + i * gap, px = on && gap >= 12 * (u + 1) && menuFit([s], u + 1, CW * 0.9) > u ? u + 1 : u;
    const w = menuW(s, px) + px * 14;
    if (on) { c.fillStyle = 'rgba(255,150,40,0.22)'; c.fillRect((CW - w) / 2, y - gap * 0.45, w, gap * 0.9); c.strokeStyle = '#ffb347'; c.lineWidth = Math.max(2, f / 12);
      c.strokeRect((CW - w) / 2, y - gap * 0.45, w, gap * 0.9); }
    menuPx(c, s, CW / 2, y, px, on ? (k) => `rgb(255,${200 + Math.round(40 * Math.sin(t * 6 + k))},120)` : '#c98a4a'); rows.push({ y: y - gap / 2, h: gap }); });
  MENU.rows = rows; const it = L[MENU.sel], ud = Math.max(1, u - 1); let below = top + L.length * gap - gap / 2 + ud * 8;
  if (it && it.d) for (const s of menuWrap(it.d, ud, CW * 0.92)) { menuPx(c, s, CW / 2, below, ud, 'rgba(255,210,150,0.9)'); below += ud * 11; }
  if (!S && typeof odzMenu === 'function') odzMenu(c, CW, below + ud * 6, f, ud);   // Z416 (zpamiec, D1398): TRYBUNA — every player's badges (view_odznaki.js; v272: in the menu's pixel font, Z474)
  const foot = mob ? `dotknij linii — wybierz${S ? ' · WRÓĆ — wstecz' : ''}${solo ? '' : ' · gra trwa dalej'}`   // v274h (D1813): a phone has no arrows, Enter, Esc
    : `↑ ↓ wybierz · Enter${S === 'set' ? ' · ← → zmienia' : ''} · Esc ${S ? 'wróć' : 'zamyka menu'}${solo ? '' : ' · gra trwa dalej'}`;
  menuPx(c, foot, CW / 2, CH - f * 1.6, menuFit([foot], ud, CW * 0.94), '#b89a74');
  c.restore(); return L.length; }
const MENUMOB = { tap: 44 };   // CSS px: a menu line's height on a phone at least (where the screen has room)
const menuNow = () => (typeof performance === 'object' && performance ? performance.now() : 0);
const menuChars = (s) => (typeof PIXF === 'object' && PIXF ? [...String(s)].filter((ch) => ch === ' ' || PIXF.has(ch)).join('') : String(s));   // (no glyph: left out)
const menuW = (s, u) => [...menuChars(s)].length * 6 * u;   // a line's width in the pixel font at pixel size u (PIXF.width)
const menuFit = (lines, u, maxW) => { let k = u; while (k > 1 && lines.some((s) => menuW(s, k) > maxW)) k--; return k; };   // the largest size ≤ u where all fit
function menuWrap(s, u, maxW) {   // a description too wide for one line: words onto lines (a narrow phone)
  const out = []; let line = ''; for (const w of String(s).split(' ')) { const t = line ? line + ' ' + w : w; if (line && menuW(t, u) > maxW) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out; }
function menuPx(c, s, cx, cy, u, col) {   // Z474: a line of the pixel font centred on (cx, cy); col a colour or (letter) → colour
  const txt = menuChars(s), fill = typeof col === 'function' ? (i) => col(i) : () => col;
  if (typeof PIXF !== 'object' || !PIXF) {   // (a page without view_title.js: a test's sandbox)
    c.font = `700 ${7 * u}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill(0); c.fillText(txt, cx, cy); return; }
  PIXF.text(c, txt, Math.round(cx - (menuW(txt, u) - u) / 2), Math.round(cy - 3.5 * u), u, fill); }
function menuLineAt(e) { const d = menuDpr(), y = e.clientY * d;
  return MENU.rows.findIndex((r) => y >= r.y && y < r.y + r.h); }
function menuPointer(e) {   // a click or a touch: a line runs; on JAK GRAĆ the right half goes on, the left back
  if (e.preventDefault) e.preventDefault(); const S = MENU.sub, d = menuDpr(), side = (e.clientX * d) / ((MENU.el && MENU.el.width) || 1);
  if (S === 'jak' || S === 'jak2') { if (side > 0.5 && S === 'jak' && typeof jakDraw === 'function') MENU.sub = 'jak2'; else menuBack(); return; }
  const i = menuLineAt(e); if (i < 0) return; MENU.sel = i; menuKey('Enter'); }
if (typeof addEventListener === 'function' && typeof document === 'object') addEventListener('keydown', escKey, true);
