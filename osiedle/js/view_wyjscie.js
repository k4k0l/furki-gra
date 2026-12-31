// @furki rank=2410 view
// furki — zui4 (D1054, audyt UI 26.12 D5 „bez przypadkowej straty gry”: U-45, U-46; Michał 26.12 18:32: „D5: tak”): (1) R starts the game again only
// when HELD about a second — a ring fills over the picture while you hold it, let go earlier and nothing happens (a tap says how); before, a
// stray R threw the run away at once. (2) The browser asks before the tab closes or reloads while there is something to lose: points in the
// solo game, or a room open on the network page (host or guest) — Ctrl+W, the strike plus WASD's gas, closed the tab with no word. Ctrl still
// fires (the original's key). Never on a test page, a scene, or a browser driven by a probe (navigator.webdriver): no question would let it go.
// View layer only (ui.js: one condition on R's old reset). The game's own page changes (the title menu, a mode on another board, the network
// page's map or an invitation) call wyjIdz first: the player chose to go — no question then.
const WYJ = { on: true, rMs: 1000, tipMs: 1800, goMs: 5000, r: null, tip: 0, timer: null, last: null, go: 0 };   // rMs: R held; tipMs: the tap's hint; goMs: wyjIdz's
const wyjNow = () => (typeof performance === 'object' ? performance.now() : Date.now());
function wyjPytaj(o = wyjStan()) {   // pure: ask before leaving? o { on, role ('solo' | 'host' | 'guest'), score, page ('' | 'test'), auto, own }
  return !!(o.on && !o.auto && !o.page && !o.own && (o.role === 'host' || o.role === 'guest' || o.score > 0)); }
function wyjStan() {   // the page now, for wyjPytaj
  const q = typeof location === 'object' && location ? location.search || '' : '';
  return { on: WYJ.on, role: typeof konRole === 'function' ? konRole() : 'solo', score: typeof W === 'object' && W ? W.score | 0 : 0,
    page: /[?&](test|scena)\b/.test(q) ? 'test' : '', auto: typeof navigator === 'object' && !!navigator && navigator.webdriver === true,
    own: !!WYJ.go && wyjNow() - WYJ.go < WYJ.goMs }; }
function wyjIdz(href) {   // the game's own page change: no question for the next goMs (href given: go there now)
  WYJ.go = wyjNow(); if (href != null && typeof location === 'object' && location) location.href = href; }
function wyjBefore(e) {   // beforeunload: the browser's own „leave the page?” (its words — a page can no longer write its own)
  if (!wyjPytaj()) return undefined; WYJ.last = { t: wyjNow() }; e.preventDefault(); e.returnValue = ''; return ''; }
const wyjMoze = () => WYJ.on && typeof reset === 'function' && typeof W === 'object' && !!W;   // (the network page has no new game on R)
function wyjDown(e) {   // R pressed: the hold starts (not while typing, nor with the chat's line open)
  if (e.code !== 'KeyR' || e.repeat || !wyjMoze() || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName) || (typeof CZATV === 'object' && CZATV.open)) return;
  wyjStop(); WYJ.r = { t0: wyjNow() }; WYJ.timer = setTimeout(wyjDone, WYJ.rMs); }
function wyjUp(e) { if (e && e.code && e.code !== 'KeyR') return; if (WYJ.r && wyjNow() - WYJ.r.t0 < WYJ.rMs) WYJ.tip = wyjNow(); wyjStop(); }   // let go early: the hint
function wyjStop() { if (WYJ.timer) clearTimeout(WYJ.timer); WYJ.timer = null; WYJ.r = null; }
function wyjDone() { WYJ.timer = null; if (!WYJ.r) return; WYJ.r = null; WYJ.tip = 0; reset(); }   // held long enough: the new game (scenes2.js: the scene again)
function wyjPostep(now = wyjNow()) { return WYJ.r ? Math.max(0, Math.min(1, (now - WYJ.r.t0) / WYJ.rMs)) : 0; }   // 0..1 of the hold
function drawWyj(c) {   // the ring filling while R is held — „NOWA GRA — trzymaj R”; after a tap, a line how
  const { Wd, Hd } = c, now = wyjNow(), k = wyjPostep(now), tip = !WYJ.r && WYJ.tip && now - WYJ.tip < WYJ.tipMs; if (!WYJ.r && !tip) return null;
  const fs = Math.max(13, Math.round(Wd / 50)), r = fs * 1.6, cx = Wd / 2, cy = Hd * 0.3, s = WYJ.r ? 'NOWA GRA — trzymaj R' : 'Przytrzymaj R, żeby zacząć od nowa';
  g.save(); g.font = `800 ${fs}px "Space Grotesk", Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(s).width;
  const bw = tw + fs * 2, bh = WYJ.r ? r * 2 + fs * 2.6 : fs * 2.2, bx = cx - bw / 2, by = cy - (WYJ.r ? r + fs * 0.6 : fs * 1.1);
  g.globalAlpha = tip ? Math.min(1, (WYJ.tipMs - (now - WYJ.tip)) / 400) : 1; g.fillStyle = 'rgba(14,10,8,0.82)'; g.fillRect(bx, by, bw, bh);
  if (WYJ.r) { g.lineWidth = Math.max(3, fs * 0.3); g.strokeStyle = 'rgba(255,179,71,0.25)'; g.beginPath(); g.arc(cx, by + fs * 0.6 + r, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffb347'; g.beginPath(); g.arc(cx, by + fs * 0.6 + r, r, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke();
    g.fillStyle = '#ffb347'; g.fillText('R', cx, by + fs * 0.6 + r); g.fillStyle = '#f2ede0'; g.fillText(s, cx, by + bh - fs * 0.9); }
  else { g.fillStyle = '#ffd896'; g.fillText(s, cx, cy); }
  g.restore(); return { x: bx, y: by, w: bw, h: bh, k, s }; }
if (typeof addEventListener === 'function' && typeof document === 'object') {
  addEventListener('keydown', wyjDown); addEventListener('keyup', wyjUp); addEventListener('blur', () => wyjStop()); addEventListener('beforeunload', wyjBefore); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2410_wyjR(c) { WYJ.box = drawWyj(c); }   // zui4 (D1054): R held — its ring; a tap — the line how
