// @furki rank=1855 view
// furki — Z437 D1 (zlanD, D890; noc 27.12, audyt zabawy: „Start 35 kratek od siebie, po śmierci 72–163 kratki. Poza trybem i listem gończym nie ma
// strzałki do rywala”): an arrow at the screen's edge to every other living player, with his name and distance, while two people or more play and
// he is off the picture — not while a mode runs (its own marks), a courier match (view_match.js arrows) or a wanted list (view_plakat.js arrow), so
// one target is never pointed at twice. The guest's copy has every player's place (on foot in each frame, the players' cars always sent:
// town.mjs pcar), so the same arrows on both pages. View only: reads W, never writes it; the arrow's drawing is view_match.js edgeArrow.
const RYWALV = { col: '#ffb070', min: 4 };   // min: closer than this (blocks) no arrow — he is next to you
function rywalWhy(W, P) {   // pure: '' — the arrows are on; else why not (the test reads it)
  if (!W || !W.players || !P) return 'brak świata';
  if (W.players.filter((Q) => !Q.bot).length < 2) return 'jeden człowiek';
  if (P.dead) return 'nie żyjesz';
  if (W.tryb) return 'tryb';
  if (W.game && W.game.to) return 'mecz';
  if (W.lg && !W.lg.done && W.lg.st === 'on') return 'list gończy';
  return ''; }
function rywalList(W, P) {   // pure: [{ Q, x, y, d, name, col }] — each other living player (bots too) with his place and distance from P
  if (rywalWhy(W, P)) return []; const me = posOf(W, P), out = [];
  for (const Q of W.players) { const q = Q !== P && !Q.dead && (Q.foot || (Q.car && Q.car.st)); if (!q) continue;
    const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < RYWALV.min) continue;
    out.push({ Q, x: q.x, y: q.y, d, name: typeof mgNick === 'function' ? mgNick(W, Q.id) : 'gracz ' + Q.id, col: Q.col || RYWALV.col }); }
  return out; }
function rywalAvoid(c) {   // the uncle's bubble (DOM over the canvas — its box in canvas pixels, from the top edge) and the bottom's weapon and cards' counter
  // (view_hud.js, view_karty.js: cw as there) — the Nucbox's two windows showed the arrow under the bubble and its label on the counter
  const out = [], cw = Math.round(Math.max(44, Math.min(c.Wd / 16, 90))), B = typeof CZATV === 'object' && CZATV ? CZATV.bub : null;
  out.push({ x: 0, y: c.Hd - cw * 1.1, w: c.Wd / 2 + cw * 2.6, h: cw * 1.1 });
  try { if (B && !B.hidden && typeof cv === 'object' && cv && cv.getBoundingClientRect) { const r = cv.getBoundingClientRect(), q = B.getBoundingClientRect(), k = r.width > 0 ? cv.width / r.width : 1;
    if (q.width > 0 && q.height > 0) out.push({ x: (q.left - r.left) * k, y: 0, w: q.width * k, h: (q.bottom - r.top) * k }); } } catch (e) { /* (no page) */ }
  const H = typeof KARTYV === 'object' && KARTYV ? KARTYV.hint : null, now = typeof performance === 'object' ? performance.now() : 0;   // J's hint over the counter
  if (H && now - H.t < KARTYV.hintMs) { const hw = H.s.length * cw * 0.28 * 0.62; out.push({ x: c.Wd / 2 - hw / 2, y: c.Hd - cw * 1.5, w: hw, h: cw * 1.5 }); }   // (view_karty.js:
  // its line at Hd − 1.1 cw, cw·0.28 px high, centred — the review's shot z03-J-gosc had the arrow's head on it)
  if (typeof ukladTeraz === 'function' && typeof UKLAD === 'object') { ukladTeraz(c); const S = UKLAD.frame.stan; if (S && S.prawa) out.push(S.prawa); }   // zui1 (D930):
  // the clock, the speedometer and NITRO (the Nucbox's snow-night shot had „gracz 1 93 bl” on the clock)
  return out; }
function rywalPad(avoid, wl, Hd, m) {   // pure: a box on the top or the bottom band wider by half the label each side — edgeAt tests only the arrow's point,
  // its label (centred, 34 px inwards) still fell on a box the point just missed (the review's shot z05-odrodzenie-gosc: „gracz 1 95 bl” on „POLICJA ŁAGODNA”)
  return avoid.map((b) => (b.y <= m + 1 || b.y + b.h >= Hd - m - 1 ? { x: b.x - wl / 2 - 4, y: b.y, w: b.w + wl + 8, h: b.h } : b)); }
const rywOdl = (d) => (typeof odlTxt === 'function' ? odlTxt(d) : Math.round(d) + ' bl');   // v275h (D1953): a distance in the player's words (view_msgs.js)
function drawRywal(c) {   // each one off the picture: edgeArrow returns false (nothing drawn) while he is on it
  if (typeof W !== 'object' || !W || typeof edgeArrow !== 'function') return; const P = VP(), L = rywalList(W, P); if (!L.length) return;
  const avoid = [...(typeof hudAvoid === 'function' ? hudAvoid(c) : []), typeof BOTVIEW === 'object' && BOTVIEW.box, ...rywalAvoid(c)].filter(Boolean);   // (the corner map, the heads, the
  // score table, the uncle's bubble, the weapon and the cards' counter)
  g.save(); g.font = `800 ${Math.max(11, c.Wd / 70)}px Inter, sans-serif`;   // (edgeArrow's label font: its width for rywalPad)
  for (const o of L) { const lab = `${o.name} ${rywOdl(o.d)}`; edgeArrow(g, c.Wd, c.Hd, c.X(o.x), c.Y(o.y), o.col, lab, rywalPad(avoid, g.measureText(lab).width, c.Hd, 34)); }
  g.restore(); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2358_rywal(c) { drawRywal(c); }   // Z437 D1: the arrows to the rivals off the picture (after the mode's box: none while it runs)
