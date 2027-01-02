// @furki rank=1845 view
// furki — zui1 (Z429 „Uporządkuj interfejs, bo jest strasznie zagracony - kronika, sms, komunikaty wujka...”, Z457 z próby po LAN 27.12: dowcip
// wujka na środku nad grą, dwie tabele naraz; audyt UI 26.12 U-01–U-05, U-15, D1, D2; D930, OWN): one layout of the screen's top, so that no
// message sits on a gauge. The STATUS (what you must always see): the wanted heads top centre (view_msgs.js hudWanted), the right column —
// the clock, the speedometer and NITRO under it (view_clock.js dayCorner) — and the corner map (hudMini). The MESSAGES around them: the uncle's
// window top left (view_czat.js: his lines, his SMS, his poll), the mode's box top centre UNDER the wanted heads (view_tryb.js), the badge's card
// under that (view_kronika.js) and the one score table in the right column between NITRO and the corner map (view_bots.js: the frags, or the
// mode's points while you play a mode). The centre column is 2 × srodek of the width wide: the mode's box and the badge's card wrap their words
// into it, the uncle's window ends before it. ukladGora is pure (the tests lay it out without a page); each frame the HUD notes the boxes it
// drew (ukladKom) — the uncle's window, a page element placed 10× a second, reads the last frame's.
const UKLAD = { srodek: 0.22, gap: 10, kartaT: 3500, tabMin: 44, mobPx: 13, tap: 44, frame: { kom: {}, stan: null, c: null } };
function ukladPrawa(Wd, L) {   // pure: the right column's box from dayCorner's numbers (the speedometer's place counted on foot too: the layout never jumps)
  if (!L) return null; const r = Math.max(L.rs, L.rc), h = Math.max(8, Math.round(L.rs * 0.2)), x = L.x - r - 6;
  return { x, y: 0, w: Wd - x, h: L.sy + L.rs + 6 + 2 * h + 8 }; }
function ukladGora(o) {   // pure: o { Wd, Hd, top, wanted, prawa, mini, dol } (boxes in canvas px, null: none; dol: the strip's top) → the places of the messages
  const { Wd, Hd } = o, gap = UKLAD.gap, half = Math.round(Wd * UKLAD.srodek), cx = Wd / 2, top = Math.max(8, o.top || 0);
  const wb = o.wanted ? o.wanted.y + o.wanted.h : 0, pr = o.prawa ? o.prawa.x : Wd - 12;
  const srodek = { x: cx - half, w: 2 * half, y: Math.max(8, wb + gap) };   // the mode's box and the badge's card: in it, under the heads
  const wujek = { x: 8, y: top, w: Math.max(120, Math.min(cx - half - gap, o.wanted ? o.wanted.x - gap : Wd) - 8) };   // the uncle's window: top left, before the centre
  if (o.dol > 0) wujek.h = Math.max(48, Math.round(o.dol - gap - top));   // v274a (D1742): no lower than the strip's top (a phone: a tall window on the strip)
  const tY = o.prawa ? o.prawa.y + o.prawa.h + gap : top, tB = o.mini ? o.mini.y - Math.round(Math.max(11, o.mini.w / 14) + 14) : Hd - 12;   // (over the map's district name)
  let tabela = { x1: o.mini ? o.mini.x + o.mini.w : Wd - 12, y: tY, y1: Math.max(tY, tB), w: Math.max(140, Wd - (cx + half + gap) - 12) };
  if (o.prawa && tabela.y1 - tabela.y < UKLAD.tabMin) tabela = { orig: tabela, x1: pr - gap, y: 8, y1: 8 + Math.max(UKLAD.tabMin, o.prawa.h - 8),   // D1781: no room over the map
    w: Math.max(60, pr - gap - (cx + half + gap)) };   // (a phone in a match: the map lifted to the clock) — the table beside the clock column, never on the map
  return { srodek, wujek, tabela, prawa: pr }; }
function ukladStan(c) {   // this frame's status boxes for viewer c (each module's own numbers)
  const pol = typeof polOf === 'function' && typeof W === 'object' && W ? polOf(W) : { max: 5 }, label = typeof polMode === 'function' && typeof W === 'object' && W && polMode(W) !== 'full';
  const wanted = typeof hudWanted === 'function' && pol.max > 0 ? hudWanted(c.Wd, pol.max, label) : typeof hudWanted === 'function' && label ? hudWanted(c.Wd, 1, true) : null;
  const clk = typeof CLOCKUI === 'object' && CLOCKUI.on && typeof dayMode === 'function' && dayMode() === 'cycle';
  const prawa = typeof dayCorner === 'function' ? ukladPrawa(c.Wd, dayCorner(c, clk)) : null, mini = typeof hudMini === 'function' && c.ax != null ? hudMini(c) : null;
  const top = typeof botTableTop === 'function' ? botTableTop(c.Wd) : 12;   // (the page's chips top left, measured: view_bots.js)
  const kom = ukladBox('komunikaty'), dol = kom && kom.y < c.Hd * 0.9 ? kom.y : 0;   // (v274a, D1742: the strip's top in the last frame — view_msgs.js)
  return { Wd: c.Wd, Hd: c.Hd, top, wanted, prawa, mini, dol }; }
function ukladTeraz(c) {   // the layout for this frame (worked out once a frame: hud_0010_uklad)
  const F = UKLAD.frame; if (F.c === c && F.L) return F.L; const S = ukladStan(c); F.c = c; F.stan = S; F.L = ukladGora(S); return F.L; }
function ukladKom(k, x, y, w, h) { UKLAD.frame.kom[k] = { x, y, w, h }; }   // a message's box drawn this frame (the tests and the probes read them)
function ukladWrap(meas, text, maxW) {   // pure: words into lines no wider than maxW (a word wider than that alone on its line)
  const out = []; let cur = ''; for (const s of String(text).split(' ')) { const t = cur ? cur + ' ' + s : s; if (cur && meas(t) > maxW) { out.push(cur); cur = s; } else cur = t; }
  if (cur) out.push(cur); return out; }
// v274j (D1830): ON A PHONE the HUD's canvas text never under UKLAD.mobPx CSS px (the fonts are counted from the canvas's width: upright 5–8 px,
// D1816 item 1) and a canvas thumb target never under UKLAD.tap CSS px — each module floors its own sizes with these (its wrapping and slots as before)
function ukladMob() { return typeof MOB === 'object' && !!MOB && !!MOB.on; }   // the touch mode on (view_mobile.js)
function ukladDpr() { return typeof resDpr === 'function' ? Math.max(0.5, resDpr()) : typeof devicePixelRatio === 'number' ? Math.min(2, devicePixelRatio || 1) : 1; }
function ukladPx(px, css = UKLAD.mobPx) { return ukladMob() ? Math.max(px, Math.round(css * ukladDpr())) : px; }   // a font's canvas px, floored on a phone
function ukladTap(px) { return ukladMob() ? Math.max(px, Math.round(UKLAD.tap * ukladDpr())) : px; }   // a tap box's canvas px, floored on a phone
function ukladCut(a, b) { return !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }   // pure: two boxes overlap
// v273i (D1710): the slots of the messages drawn at a place of their own (the tutorial's line, the badge's card, the GPS arrow and its label, the
// officers' shouts, the strip, the order's bar) — each notes its box (ukladKom); one drawn EARLIER in the frame than another it must keep clear of
// reads that one's box of the last frame (UKLAD.prev: per half of a split screen) — as the uncle's window does
function ukladBox(k) { const F = UKLAD.frame, P = UKLAD.prev && UKLAD.prev[F.half | 0]; return (F.kom && F.kom[k]) || (P && P[k]) || null; }   // this frame's box of k, else the last's
function ukladDol(keys) { let y = 0; for (const k of keys) { const b = ukladBox(k); if (b) y = Math.max(y, b.y + b.h + UKLAD.gap); } return y; }   // under all of them (0: none)
function ukladWolne(cands, keys, more) {   // the first candidate box clear of the boxes of keys (and of more), else null
  const B = keys.map(ukladBox).concat(more || []).filter(Boolean); return cands.find((q) => !B.some((b) => ukladCut(q, b))) || null; }
// A1-lite (v238): this module's layer — first of the HUD: the frame's layout afresh
function hud_0010_uklad(c) { let x0 = 0; try { x0 = g.getTransform().e; } catch (e) { x0 = 0; } const half = x0 > 0.5 ? 1 : 0;   // zui1 (D930): the top's layout
  const P = UKLAD.prev || (UKLAD.prev = [null, null]); if (UKLAD.frame.kom) P[UKLAD.frame.half | 0] = UKLAD.frame.kom;   // (v273i: the boxes of the frame (half) just drawn)
  UKLAD.frame = { kom: {}, stan: null, c: null, L: null, half, px: ukladPx(0) }; const L = ukladTeraz(c);   // (px: this frame's text floor — 0 off a phone)
  if (!half) UKLAD.left = L; }   // (review nit: the split screen — the uncle's window by the LEFT half's layout)
