// @furki rank=1846 view
// furki — zui4 (audyt UI 26.12 gałąź 4 „dół ekranu i powtórki”: U-06, U-07; Z429 „Uporządkuj interfejs, bo jest strasznie zagracony”; D1050, OWN, do
// weta): the bottom bar — three EVEN compartments side by side along the bottom edge, from the left edge to the corner map: the weapon and its
// ammo (view_hud.js), the tokens and cards (view_karty.js), the radio — the station's name after a switch, or the news bulletin while it is on
// the air, as ONE line in the compartment, sliding through when it is longer (radio.js, radio_news.js). Before: the card counter sat across the
// weapon's label, the station's name across the counter, the bulletin was a box of up to five lines over your own car (audit BUSY-08, A16).
// Each compartment is its plate and what is drawn in it never leaves it (font shrunk to 75 %, then cut with „…”); an empty compartment draws
// nothing, but the others keep their places (the bar never jumps). dolListwa is pure (the tests lay it out without a page); each frame the
// HUD notes what it drew where (DOLV.last — the tests and the probes read it). DOL.on false: the old places, as v269. A narrow screen (a phone
// upright: a third of the bar under DOL.minCh letters of its font) takes two rows — the weapon and the cards side by side at the bottom, the radio
// over them the bar's whole width — and each thing says less before it is cut (the weapon's „z okna”, the cards' „(Tab)” go first).
const DOL = { on: true, gap: 10, min: 0.75, minCh: 11, bg: 'rgba(14,10,8,0.72)', hold: 1200 };   // min: the smallest font (of the compartment's); hold: ms the bulletin
// stands before it slides; minCh: a compartment this many letters of its font wide at least, else two rows
const DOLV = { frame: null, last: null };
function dolListwa(o) {   // pure: o { Wd, Hd, mini: {x, y, w, h} | null, lift } → { bar, bron, karty, radio } in the canvas's pixels (lift: px up — a match's bar)
  const { Wd, Hd } = o, gap = DOL.gap, L = 12, R = o.mini ? Math.min(Wd - 12, o.mini.x - gap) : Wd - 12, h = Math.max(18, Math.round(Wd / 30));
  const y = Hd - 12 - h - (o.lift || 0), w = Math.max(0, (R - L - 2 * gap) / 3), box = (i) => ({ x: L + i * (w + gap), y, w, h });
  if (w >= DOL.minCh * dolPx(Wd)) return { rows: 1, bar: { x: L, y, w: Math.max(0, R - L), h }, bron: box(0), karty: box(1), radio: box(2) };
  const w2 = Math.max(0, (R - L - gap) / 2), y2 = y - h - gap / 2;   // (two rows: the weapon and the cards under the radio)
  return { rows: 2, bar: { x: L, y: y2, w: Math.max(0, R - L), h: y + h - y2 }, bron: { x: L, y, w: w2, h }, karty: { x: L + w2 + gap, y, w: w2, h },
    radio: { x: L, y: y2, w: Math.max(0, R - L), h } }; }
const dolPx = (Wd) => Math.max(12, Math.round(Wd / 48));   // pure: the bar's font (px) on a canvas Wd wide
function dolTeraz(c) {   // this frame's bar for viewer c (worked out once a frame: hud_0015_dol)
  const F = DOLV.frame; if (F && F.c === c && F.L) return F.L; const mini = typeof hudMini === 'function' && c.ax != null ? hudMini(c) : null;
  const L = dolListwa({ Wd: c.Wd, Hd: c.Hd, mini });   // (a courier game: the bar stays at the bottom — its line sits over it, as over the weapon's label)
  DOLV.frame = { c, L, drawn: {} }; DOLV.last = { ...L, drawn: DOLV.frame.drawn }; return L; }
function dolUp(Wd, Hd) {   // px the bar rises over the weapon label's old top (Hd − 12 − Wd/30) this frame: two rows on a narrow screen — the left column
  // over it (the courier's line, the job's bar, health, stamina, the strip, the uncle's lines: Hd − 20 − Wd/15 …) goes up by as much; 0 when off
  const F = DOLV.frame; return DOL.on && F && F.L && F.c && F.c.Wd === Wd && F.c.Hd === Hd ? Math.max(0, Math.round(Hd - 12 - Wd / 30 - F.L.bar.y)) : 0; }
function dolBox(c, k) { return DOL.on ? dolTeraz(c)[k] : null; }   // a compartment's box this frame (null: the bar is off — the old places)
function dolFont(meas, text, px, maxW, weight) {   // pure: { px, text } — the font as big as fits maxW (down to DOL.min of it), then the text cut with „…”;
  // text an array: the ways to say it, longest first — the first that fits (at the smallest font at worst) before anything is cut
  const f = (p) => `${weight} ${p}px "Space Grotesk", Inter, sans-serif`, V = Array.isArray(text) ? text : [text];
  for (const t of V) { let p = px; for (; p > px * DOL.min && meas(f(p), t) > maxW; p--); if (meas(f(p), t) <= maxW) return { px: p, text: t, font: f(p) }; }
  const p = Math.ceil(px * DOL.min); let s = String(V[V.length - 1]); if (!s) return { px: p, text: s, font: f(p) };
  while (s.length > 1 && meas(f(p), s + '…') > maxW) s = s.slice(0, -1); return { px: p, text: s + '…', font: f(p) }; }
function dolPlate(b) { g.fillStyle = DOL.bg; g.fillRect(b.x, b.y, b.w, b.h); }
function dolText(c, k, text, o = {}) {   // a line in compartment k (text: a string, or the ways to say it — dolFont): o { col, x0 (px from its left: an icon),
  // weight, a (alpha) } → what was drawn (the cut text)
  const b = dolBox(c, k); if (!b || !text || (Array.isArray(text) && !text.length)) return null; const meas = (font, s) => { g.font = font; return g.measureText(s).width; };
  g.save(); const px = dolPx(c.Wd), x0 = o.x0 || 10, F = dolFont(meas, text, px, b.w - x0 - 10, o.weight || 700);
  if (o.a != null) g.globalAlpha = o.a; if (!o.noPlate) dolPlate(b); g.font = F.font; g.fillStyle = o.col || '#f2ede0'; g.textAlign = 'left';
  g.textBaseline = 'middle'; g.fillText(F.text, b.x + x0, b.y + b.h / 2 + 1); g.restore(); dolNote(c, k, F.text, b); return F.text; }
function dolNote(c, k, text, b) { dolTeraz(c); DOLV.frame.drawn[k] = { text, x: b.x, y: b.y, w: b.w, h: b.h }; }   // what compartment k shows this frame
function dolSlide(c, k, label, text, age, dur, o = {}) {   // the radio's bulletin: a small label, then the sentence as ONE line — standing DOL.hold ms,
  // then sliding left so that its end shows DOL.hold ms before the bulletin's time is up (never faster than ~ 9 letters a second's worth of width)
  const b = dolBox(c, k); if (!b || !text) return null; const px = dolPx(c.Wd);
  g.save(); if (o.a != null) g.globalAlpha = o.a; dolPlate(b); g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = `800 ${Math.round(px * 0.72)}px "Space Grotesk", Inter, sans-serif`; const lw = label ? g.measureText(label).width + 10 : 0;
  if (label) { g.fillStyle = o.lab || '#ffb347'; g.fillText(label, b.x + 10, b.y + b.h / 2 + 1); }
  g.font = `600 ${px}px "Space Grotesk", Inter, sans-serif`; const tw = g.measureText(text).width, x1 = b.x + 10 + lw, room = Math.max(0, b.x + b.w - 10 - x1);
  const off = dolOff(tw, room, age, dur, g.measureText('mmmmmmmmm').width);
  g.beginPath(); g.rect(x1, b.y, room, b.h); g.clip(); g.fillStyle = o.col || '#ffe2b0'; g.fillText(text, x1 - off, b.y + b.h / 2 + 1); g.restore();
  dolNote(c, k, `${label ? label + ' ' : ''}${text}`, b); DOLV.frame.drawn[k].slide = { tw, room, off }; return off; }
function dolOff(tw, room, age, dur, perS) {   // pure: how far the sentence has slid (px) at age ms of its dur — 0 while it fits or stands
  const run = Math.max(0, tw - room); if (!run) return 0; const span = Math.max(dur - 2 * DOL.hold, run / Math.max(1, perS) * 1000);
  return Math.round(run * Math.max(0, Math.min(1, (age - DOL.hold) / span))); }
// A1-lite (v238): this module's layer — early in the HUD (after the top's layout): the bar's frame afresh
function hud_0015_dol(c) { DOLV.frame = null; if (DOL.on) dolTeraz(c); c.dolUp = dolUp(c.Wd, c.Hd); }   // zui4 (D1050): the bottom bar's compartments for this frame;
// c.dolUp — how far the bar rose, for the slots after it (view_hud.js reads it from the frame, calls no layer by hand: rama A)
// ---- the weapon's compartment (view_hud.js hud_1400_player): its icon, its name, a short word for a car, the ammo at the right edge
// (before: „pistolet (z okna, w lewo)  23” and „karabin (z auta tylko pistolet, karabin)” — a sentence across the counter, audit U-07)
function dolBronTxt(P, gun, n) {   // pure: { name, tag, ammo, dim } of P's weapon line (gun: what fires now — on foot his weapon, in a car its window's)
  if (P.foot) return { name: gun ? WEAPON[gun].name : 'pięści', tag: '', ammo: gun ? n : null, dim: false };
  if (gun) return { name: WEAPON[gun].name, tag: 'z okna', ammo: n, dim: false };
  return P.weapon ? { name: WEAPON[P.weapon].name, tag: 'nie z auta', ammo: null, dim: true } : null; }
function dolBron(c, P) {   // → the line drawn, or null (no weapon line: in a car without one)
  const b = dolBox(c, 'bron'), gun = P.foot ? P.weapon : carGun(P), n = gun ? counter(P, gun) : null, T = dolBronTxt(P, gun, n); if (!b || !T) return null;
  const it = P.foot ? gun : gun || P.weapon, iw = typeof WICON === 'object' && WICON.on && typeof wiconOf === 'function' && wiconOf(it) ? Math.round(b.h * 1.5) : 0;
  const px = dolPx(c.Wd), meas = (font, s) => { g.font = font; return g.measureText(s).width; }; g.save(); dolPlate(b);
  if (iw) drawWIcon(g, it, b.x + 8 + iw / 2, b.y + b.h / 2, iw, n === 0 || T.dim ? 0.45 : 1);   // (D523: the icon first; dim — empty or not from a car)
  g.textBaseline = 'middle'; const am = T.ammo != null ? String(T.ammo).padStart(2, '0') : '', af = `800 ${px}px "Space Grotesk", Inter, sans-serif`, aw = am ? meas(af, am) + 8 : 0;
  if (am) { g.font = af; g.textAlign = 'right'; g.fillStyle = n === 0 ? '#ff7a5c' : MAT.ink; g.fillText(am, b.x + b.w - 10, b.y + b.h / 2 + 1); }
  const x0 = b.x + (iw ? iw + 14 : 10), room = b.x + b.w - 10 - aw - x0, V = [...(T.tag ? [`${T.name} · ${T.tag}`] : []), T.name, ...(iw ? [''] : [])];
  const F = dolFont(meas, V, px, room, 700);   // (narrow: „z okna” goes first, then the name — the icon says it)
  g.font = F.font; g.textAlign = 'left'; g.fillStyle = T.dim ? '#b8a88c' : n === 0 ? '#ff7a5c' : MAT.ink; g.fillText(F.text, x0, b.y + b.h / 2 + 1); g.restore();
  const shown = [F.text || (iw ? `[${it}]` : ''), am].filter(Boolean).join(' '); dolNote(c, 'bron', shown, b); return shown; }   // ([icon]: the icon alone)
function hud_1401_dolBron(c) { if (DOL.on) dolBron(c, VP()); }   // zui4 (D1050, U-07): the weapon in the bar's first compartment (view_hud.js: the old label when off)
