// @furki rank=2097 view
// furki — v281b (Z487, D2425–D2429; Michał 31.12: „Na telefonie pozycje menu zamykane ESC są właściwie niezamykalne.”): on a phone every layer that
// Esc closes on a computer has a way to close it that you can see. One list says what Esc closes — view_menu.js ESCSTOS and a page's own (escAdd:
// the network page's drawer). The ones with their own phone close keep it (MOBZAMK.own: the chat's ✕ and WYŚLIJ, the whole map's ✕ and a tap off
// it, the key card's tap anywhere, the network drawer's ✕). For the rest — the menu, the console, Oko's report window, the editor, the chronicle,
// Oko itself — and the film (view_kino.js: on the start screen, outside the Esc list; a tap there only goes to its next part) one ✕ in the top
// right corner, on ☰'s place in the bar and over every layer; a tap on it does what Esc does: it closes the topmost one (the menu: one level
// back, as its Esc). The report window also shuts on a tap beside it (its dim backdrop). The start screen keeps its own lines (WRÓĆ, a tap on
// the keys' left half) and the start's flight its tap. MOBZAMK.on false (?mobzamk=0): as v280. View only: reads the layers' state, never W.
const MOBZAMK = { on: typeof CITYSW === 'function' ? CITYSW('mobzamk', true, 'view') : true, el: null, top: null, box: null, t: 200,
  own: { czat: 'WYŚLIJ i ✕ w prawym górnym rogu (view_mobui.js #mob-czatb)', mapa: '✕ w rogu panelu mapy i dotknięcie poza mapą (view_mapa.js mapaPointer)',
    karta: 'dotknięcie gdziekolwiek (view_keycard.js)', szuflada: 'przycisk „Schowaj” szuflady (town.html #szuflada-x)' } };   // [layer id → its own phone close]
const MOBZAMKX = [{ id: 'kino', open: () => typeof KINO === 'object' && !!KINO && !!KINO.st, close: () => kinoStop('esc') }];   // over the Esc list: the film
// (its overlay is over the whole page, the start screen too)
const mobZamkMob = () => typeof MOB === 'object' && !!MOB && !!MOB.on;
function mobZamkTop() {   // the layer the ✕ closes now — its id, or null (no ✕: nothing open, its own close, the start screen, a computer)
  if (!MOBZAMK.on || !mobZamkMob()) return null; const open = (L) => { try { return !!L.open(); } catch (e) { return false; } };
  for (const L of MOBZAMKX) if (open(L)) return L.id;
  if ((typeof TITLE === 'object' && TITLE && TITLE.shown) || (typeof INTRO === 'object' && INTRO && INTRO.st)) return null;   // (their own taps)
  const L = (typeof escLayers === 'function' ? escLayers() : []).find(open); return L && !MOBZAMK.own[L.id] ? L.id : null; }
function mobZamk() {   // the ✕'s tap: the topmost layer closed as its Esc closes it → its id (null: nothing)
  const id = mobZamkTop(); if (!id) return null; const L = [...MOBZAMKX, ...(typeof escLayers === 'function' ? escLayers() : [])].find((q) => q.id === id);
  try { L.close(); } catch (e) { if (typeof console === 'object') console.error('mobzamk:', e); } mobZamkTick(); return id; }
function mobZamkBox(lay, w) {   // pure: the phone's layout (view_mobui.js mobLayout) and the screen's width → the ✕'s box (CSS px): ☰'s place, 44 px wide and
  // tall, but never down onto the message drawer under the bar (upright it reaches the screen's right edge: there ☰'s own 36 px and what is left)
  const m = lay && lay.more, s = (lay && lay.safe) || { t: 0, r: 0 }; if (!m) return { x: w - s.r - 52, y: s.t + 4, w: 44, h: 44 };
  const d = lay.drawer, x = m.x, bw = Math.max(44, m.w), under = d && d.x < x + bw && x < d.x + d.w ? d.y - 2 - m.y : 44;
  return { x, y: m.y, w: bw, h: Math.max(m.h, Math.min(44, under)) }; }
const MOBZAMKCSS = '#mob-x{position:fixed;z-index:2147483001;display:none;align-items:center;justify-content:center;box-sizing:border-box;border-radius:8px;'
  + 'border:2px solid #ffb347;background:#241a10;color:#ffd896;font:800 22px/1 system-ui,sans-serif;touch-action:none;-webkit-user-select:none;user-select:none;'
  + '-webkit-tap-highlight-color:transparent;cursor:pointer}#mob-x.on{display:flex}';   // (over the menu's canvas, 60; the film's overlay, 2147483000)
function mobZamkBuild() {   // the ✕, once (a phone's page)
  if (MOBZAMK.el || typeof document !== 'object' || !document || !document.body || typeof document.createElement !== 'function') return MOBZAMK.el;
  const css = document.createElement('style'); css.textContent = MOBZAMKCSS; if (document.head) document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'mob-x'; el.textContent = '✕'; if (el.setAttribute) { el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'zamknij'); }
  const go = (e) => { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); mobZamk(); };
  if (el.addEventListener) { el.addEventListener('touchstart', go, { passive: false }); el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') go(e); }); }
  document.body.appendChild(el); MOBZAMK.el = el; return el; }
function mobZamkTlo() {   // Oko's report window (view_oko.js #oko-m): a tap on its dim backdrop beside the box shuts it as its Esc (the draft kept)
  const U = typeof OKOV === 'object' && OKOV ? OKOV.ui : null; if (!U || !U.m || U.m.mobZamk || !U.m.addEventListener) return; U.m.mobZamk = true;
  U.m.addEventListener('pointerdown', (e) => { if (MOBZAMK.on && mobZamkMob() && e.target === U.m && typeof okoClose === 'function') { e.preventDefault(); okoClose(); } }); }
function mobZamkTick() {   // every MOBZAMK.t ms (and after a tap): the ✕ shown while a layer wants it, in ☰'s place
  const id = mobZamkTop(); MOBZAMK.top = id; if (id) mobZamkBuild(); mobZamkTlo(); const el = MOBZAMK.el; if (!el) return;
  if (el.classList) el.classList.toggle('on', !!id); if (!id) return;
  const b = (MOBZAMK.box = mobZamkBox(typeof MOBUI === 'object' && MOBUI ? MOBUI.lay : null, typeof innerWidth === 'number' ? innerWidth : 390));
  Object.assign(el.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` }); }
if (MOBZAMK.on && typeof MOBWORDS === 'object' && Array.isArray(MOBWORDS)) for (const r of MOBWORDS) {   // the chronicle's foot on a phone names the ✕ (it said
  if (r[1] === '☰ KRONIKA — zamknij') r[1] = '✕ — zamknij'; else if (r[1] === '☰ KRONIKA zamyka') r[1] = '✕ zamyka'; }   // „☰ KRONIKA — zamknij”: ☰, then KRONIKA again)
if (typeof setInterval === 'function' && typeof document === 'object' && document && document.body) setInterval(mobZamkTick, MOBZAMK.t);
