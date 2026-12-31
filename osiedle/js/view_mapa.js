// @furki rank=1885 view
// furki — Z460 / Z431 / Z430 (zmapa, D920–D927; audyt docs/audyt-ui-2612/AUDYT-UI.md §4.2–4.3, U-17, U-20–U-26, U-29, U-31): the whole map
// under M, thought again. Michał 27.12: „podpisów jest tyle, że mapa się skurczyła i literki legendy są w ogóle nieczytelne”; 26.12: „system
// przełączania się między celami na mapie albo po kliknięciu myszką albo może przełączając się tab'em”; „kliknięcie w mapę powinno tam przenosić”.
// The map takes the whole height of the screen on the left (nothing under it); on the right a panel: the chosen place — its name, district,
// distance and two sentences (view_mapa_dane.js) — and the legend in the panel's normal font, a row per kind the map shows now. Tab / Shift+Tab
// (taken from the cards while the map is open) and a click choose a place; M opens and closes (D3 — the corner map on or off: USTAWIENIA → MAPA);
// Esc closes; G and T close it and do their own. In the free camera (Oko, F2) a click on either map moves the camera there (the big map folds
// away so you see the place), Enter flies to the chosen place, Space brings the camera back over you, Esc leaves Oko (D4). One test of „is the
// whole map drawn now” (miniBig) for every module that draws on it — none draws after NIE ŻYJESZ, an arrest or a pause (U-17). Drawing only.
const MAPA = { on: true, sel: null, order: [], open: false, fixed: null, ate: 0, rects: {}, pad: 0.018, fsK: 48, fsMin: 13, fsMax: 40, pick: 18, at: 0 };
function mapaLayout(Wd, Hd) {   // → { m: the map's box and scale, p: the panel's box, fs: the panel's font } for a screen (a split half) Wd × Hd px
  // (zmapa review: the map as big as the screen's height lets it, the panel takes all the width left beside it — on zatoka at 1200×900 that is
  // 548 px, not 360 with 190 px empty — so the chosen place's words are never cut; a narrow screen: the map on top, the panel under it)
  const fs = (typeof ukladPx === 'function' ? ukladPx : Number)(Math.max(MAPA.fsMin, Math.min(MAPA.fsMax, Math.round(Hd / MAPA.fsK))), 16), pad = Math.max(6, Math.round(Math.min(Wd, Hd) * MAPA.pad));
  const tall = Wd < Hd * 1.15, pmin = tall ? Math.round(Hd * 0.42) : Math.max(fs * 15, Math.min(fs * 26, Math.round(Wd * 0.3)));
  const aw = tall ? Wd - 2 * pad : Wd - pmin - 3 * pad, ah = tall ? Hd - pmin - 3 * pad : Hd - 2 * pad;
  const k = Math.min(aw / WW, ah / WH), w = WW * k, h = WH * k;
  if (tall) { const x0 = Math.round(pad + (aw - w) / 2), y0 = pad, py = Math.round(y0 + h + pad);
    return { m: { x0, y0, w, h, k, wx0: 0, wy1: WH }, p: { x: pad, y: py, w: Wd - 2 * pad, h: Hd - py - pad }, fs, tall }; }
  const pw = Math.min(Wd - Math.ceil(w) - 3 * pad, Math.max(pmin, fs * 32)), x0 = Math.round((Wd - pw - w - pad) / 2), y0 = Math.round(pad + (ah - h) / 2);
  return { m: { x0, y0, w, h, k, wx0: 0, wy1: WH }, p: { x: Math.round(x0 + w + pad), y: pad, w: pw, h: Hd - 2 * pad }, fs, tall }; }
const mapaW = () => (typeof W === 'object' && W && W.players ? W : null);
function mapaMe() { const w = mapaW(); if (!w) return null; const P = typeof VP === 'function' ? VP() : w.players[0]; return P || w.players[0]; }
function mapaFrom() {   // where distances are measured from: the free camera while it is on, else you
  if (typeof OKOV === 'object' && OKOV && OKOV.on) return { x: OKOV.x, y: OKOV.y }; const w = mapaW(), P = mapaMe(); return w && P ? posOf(w, P) : { x: WW / 2, y: WH / 2 }; }
function mapaPlaces() {   // this board's places now: the fixed ones (once) and the live ones; each with its kind's row
  const key = `${typeof LMBOARD !== 'undefined' ? LMBOARD.length : 0}:${typeof MIEJSCA !== 'undefined' ? MIEJSCA.length : 0}`;   // (a place added in the editor: again)
  if (!MAPA.fixed || MAPA.fixedKey !== key) { if (!MINI.st) MINI.st = miniStatic(); MAPA.fixed = mapaFixed(MINI.st); MAPA.fixedKey = key; }
  return MAPA.fixed.concat(mapaLive()).filter((p) => mapaKind(p.kind)); }
function mapaTabList() {   // the places Tab and a click stop at, in the order of this opening (nearest first; new ones join at the end)
  const L = mapaPlaces().filter((p) => mapaKind(p.kind).tab), by = new Map(L.map((p) => [p.id, p]));
  if (!MAPA.order.length) { const o = mapaFrom(); MAPA.order = L.slice().sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y)).map((p) => p.id); }
  for (const p of L) if (!MAPA.order.includes(p.id)) MAPA.order.push(p.id);
  return MAPA.order.filter((id) => by.has(id)).map((id) => by.get(id)); }
function mapaSel() { const L = mapaTabList(); if (!L.length) return (MAPA.sel = null); const S = MAPA.sel && L.find((p) => p.id === MAPA.sel.id);
  return (MAPA.sel = S || L[0]); }
function mapaStep(d) { const L = mapaTabList(); if (!L.length) return null; const S = mapaSel(), i = L.findIndex((p) => p.id === S.id);
  return (MAPA.sel = L[(i + d + L.length) % L.length]); }
function mapaOpened(on) {   // the map opens or closes: a fresh order (nearest first) and choice, the page's overlays hidden (U-26)
  if (on === MAPA.open) return; MAPA.open = on; MAPA.order = []; MAPA.sel = null; MAPA.legPage = 0; if (on) mapaSel();
  if (typeof document === 'object' && document && document.body && document.body.classList) document.body.classList.toggle('mapa-otwarta', on); }
function mapaClose() { if (typeof miniMode === 'function' && miniMode() === 'big') miniNext(); mapaOpened(false); }
function mapaOpenVote(big) {   // drawMinimap, each half of a split screen: open while any half drew the whole map in the last 120 ms (no flicker
  // when one player is dead and the other is not — zmapa review)
  const now = typeof performance !== 'undefined' ? performance.now() : 0; if (big) { MAPA.bigAt = now; mapaOpened(true); } else if (!(now - (MAPA.bigAt || -1e9) < 120)) mapaOpened(false); }
const mapaIsOpen = () => MAPA.on && typeof miniBig === 'function' && miniBig();
function mapaDist(p) { const o = mapaFrom(), dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy);   // → '96 kratek stąd, na północny wschód'
  if (d < 2) return 'tutaj'; const a = ((Math.atan2(dx, dy) * 180 / Math.PI) + 360 + 22.5) % 360, n = Math.round(d);
  const kr = odmLiczba(n, 'kratka', 'kratki', 'kratek');   // (v274a, D1741: odmiana.js)
  return `${n} ${kr} stąd, na ${['północ', 'północny wschód', 'wschód', 'południowy wschód', 'południe', 'południowy zachód', 'zachód', 'północny zachód'][Math.floor(a / 45)]}`; }
// ---- the keys (in the capture phase, before the cards' Tab, the chronicle's and the menu's Esc — view_kronika.js, view_title.js)
function mapaKey(e) {
  const q = e.target || {}; if (/INPUT|SELECT|TEXTAREA/.test(q.tagName || '') && q.type !== 'checkbox') return false;
  if (typeof TITLE === 'object' && TITLE && TITLE.shown) return false; const stop = () => { if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); };
  const oko = typeof OKOV === 'object' && OKOV && OKOV.on && !(typeof okoUIOpen === 'function' && okoUIOpen());
  if (mapaIsOpen()) {
    if (e.code === 'Tab') { stop(); mapaStep(e.shiftKey ? -1 : 1); return true; }
    if (e.code === 'Escape') { stop(); mapaClose(); return true; }
    if ((e.code === 'PageDown' || e.code === 'PageUp') && (MAPA.legPages || 1) > 1) { stop(); MAPA.legPage = (MAPA.legPage | 0) + (e.code === 'PageDown' ? 1 : -1); return true; }
    if (e.code === 'Enter' && oko && MAPA.sel) { stop(); mapaOkoGo(MAPA.sel.x, MAPA.sel.y); return true; }
    if (e.code === 'KeyG' || e.code === 'KeyT') { mapaClose(); return false; }   // (U-26: G and T first close the map, then do their own)
  }
  if (!oko) return false;
  if (e.code === 'Space') { stop(); if (!e.repeat) mapaOkoHome(); return true; }   // D4: the camera back over you (Oko stays on)
  if (e.code === 'Escape' && !e.repeat) { const ed = typeof EDYTV === 'object' && EDYTV && EDYTV.on && (EDYTV.tool || EDYTV.sel); if (ed) return false;   // (the editor's Esc first)
    stop(); okoToggle(false); return true; }
  return false; }
function mapaOkoGo(x, y) {   // the free camera at (x, y) of the board; the big map folds away so the place is seen (U-20)
  OKOV.x = x; OKOV.y = y; if (typeof okoClamp === 'function') okoClamp(); if (typeof miniMode === 'function' && miniMode() === 'big') mapaClose(); }
function mapaOkoHome() { const w = mapaW(), P = mapaMe(); if (!w || !P) return; const q = posOf(w, P); OKOV.x = q.x; OKOV.y = q.y; }
// ---- the pointer (view_minimap.js miniWire: a press on the canvas, in its pixels)
function mapaWorld(R, px, py) { const v = R.v; return [v.wx0 + (px - R.x) / v.k, v.wy1 - (py - R.y) / v.k]; }   // a map's box (MINI.rects) → the board's point
function mapaNear(px, py, R, r) {   // the Tab place nearest the pointer on the whole map, within r px (else null)
  let best = null, bd = r; for (const p of mapaTabList()) { const d = Math.hypot(R.x + (p.x - R.v.wx0) * R.v.k - px, R.y + (R.v.wy1 - p.y) * R.v.k - py); if (d < bd) { bd = d; best = p; } }
  return best; }
function mapaPointer(px, py, now) {   // → true: the press was the map's (a choice, the camera moved, closed) — the corner's old tap is left to view_minimap.js
  const fresh = Object.values(MINI.rects).filter((q) => q && q.v && q.drawn !== false && now - q.t < MINI.tap), inR = (q) => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h;
  const R = fresh.find(inR), oko = typeof OKOV === 'object' && OKOV && OKOV.on, open = mapaIsOpen(); MAPA.ate = 0;
  if (oko && R) { const [x, y] = mapaWorld(R, px, py); MAPA.ate = now; mapaOkoGo(x, y); return true; }   // U-20: either map, at once
  if (!open) return false; const C = MAPA.rects.close, P = MAPA.rects.panel;
  if (C && px >= C.x && px <= C.x + C.w && py >= C.y && py <= C.y + C.h) { MAPA.ate = now; mapaClose(); return true; }
  const Mo = MAPA.rects.more; if (Mo && px >= Mo.x && px <= Mo.x + Mo.w && py >= Mo.y && py <= Mo.y + Mo.h) { MAPA.ate = now; MAPA.legPage = (MAPA.legPage | 0) + 1; return true; }
  if (R && R.big) { const p = mapaNear(px, py, R, Math.max(MAPA.pick, R.fs || 0)); if (p) MAPA.sel = p; MAPA.ate = now; return true; }
  if (P && px >= P.x && px <= P.x + P.w && py >= P.y && py <= P.y + P.h) { MAPA.ate = now; return true; }
  MAPA.ate = now; mapaClose(); return true; }   // (a press off the map and the panel closes it — a phone has no M)
const mapaAte = (now) => MAPA.ate > 0 && now - MAPA.ate < 1500;   // view_oko.js: the press was the map's — no drag, no pick, no report
// ---- JAK GRAĆ (view_title.js): what the map's lines used to announce — each module's `function jak_RANK_name()` → { t, d } or null
const JAKREG = typeof layerRegistry === 'function' ? layerRegistry('jak_') : { list: [] };
function jakRows() { const out = []; for (const e of JAKREG.list) { let r = null; try { r = e.draw(); } catch (err) { r = null; } if (r && r.t && r.d) out.push(r); } return out; }
if (typeof addEventListener === 'function' && typeof document !== 'undefined') addEventListener('keydown', mapaKey, true);
if (typeof document === 'object' && document && document.head && typeof document.createElement === 'function') {   // U-26: the open map has the screen to itself
  const s = document.createElement('style'); if (s) { s.textContent = 'body.mapa-otwarta #wujek,body.mapa-otwarta #czat,body.mapa-otwarta #score{visibility:hidden!important}';
    try { document.head.appendChild(s); } catch (e) { s.textContent = ''; } } }
