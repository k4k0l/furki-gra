// @furki rank=1848 view
// furki — Z411 (zcombo, D1327): the combo in the score's own place — no box of its own (the audit's rule, docs/plan-mechaniki.md „Zasada
// znajdowalności bez bałaganu”). Solo: after the points in the corner (.score, the page's) and on a phone after „N pkt” (#mob-pkt) a short
// „×3 · 840” (the multiplier, the points banked), in red with the seconds left while the szał lasts („SZAŁ ×5 · 12 s”); in a network room the
// one score table (view_bots.js botRows) has „×3” after the player's name. Komputerek's lines go to the feed (combo.js comboSay → view_msgs.js).
// JAK GRAĆ → CO JEST W GRZE has its row (jak_2381_combo). View only: reads W (combo.js comboView), never writes it.
const COMBOV = { el: null, mob: null, last: null, at: 0, css: false };
function comboTag(W, Q) {   // pure-ish: the table's suffix of Q's live chain („ ×3”, „ SZAŁ ×5”) or ''
  const C = typeof comboView === 'function' && W ? comboView(W, Q) : null; if (!C || C.k <= 1) return ''; return C.s1 > W.cycle ? ` SZAŁ ×${C.k}` : ` ×${C.k}`; }
function comboText(W, P) {   // pure: the words after the score for P — '' when no chain worth showing
  const C = typeof comboView === 'function' && W && P ? comboView(W, P) : null; if (!C || C.n <= 0) return { t: '', szal: false };
  const szal = C.s1 > W.cycle; if (szal) return { t: `SZAŁ ×${C.k} · ${Math.max(0, Math.ceil((C.s1 - W.cycle) / 23))} s`, szal };
  return { t: C.k > 1 ? `×${C.k} · ${C.bank}` : `combo · ${C.bank}`, szal }; }
function comboCss() {   // once: the suffix's look — the score's own font, amber; the szał red and pulsing
  if (COMBOV.css || typeof document !== 'object' || !document || !document.head || typeof document.createElement !== 'function') return; COMBOV.css = true;
  const s = document.createElement('style'); if (!s) return;
  s.textContent = '.score[data-combo]::after,#mob-pkt[data-combo]::after{content:" " attr(data-combo);color:#ffb03a;font-size:0.78em;margin-left:0.35em}'
    + '.score[data-szal]::after,#mob-pkt[data-szal]::after{color:#ff4a2e;animation:comboSzal 0.5s steps(2) infinite}@keyframes comboSzal{50%{opacity:0.45}}';
  try { document.head.appendChild(s); } catch (e) { s.textContent = ''; } }
function comboMark(el, o) {   // the suffix on one page element (none: its attributes gone)
  if (!el || typeof el.setAttribute !== 'function' || typeof el.removeAttribute !== 'function') return;   // (a test's stub page: nothing to mark)
  if (o.t) { el.setAttribute('data-combo', o.t); if (o.szal) el.setAttribute('data-szal', '1'); else el.removeAttribute('data-szal'); }
  else { el.removeAttribute('data-combo'); el.removeAttribute('data-szal'); } }
function drawComboTag(c) {   // the frame's suffix after the score (only when its words changed)
  if (typeof COMBO !== 'object' || !COMBO.on || typeof document !== 'object' || !document || typeof document.getElementById !== 'function') return;
  const P = typeof VP === 'function' ? VP() : null, o = comboText(W, P), key = o.t + (o.szal ? '!' : ''); if (key === COMBOV.last) return; COMBOV.last = key; comboCss();
  if (!COMBOV.el || !COMBOV.el.isConnected) COMBOV.el = document.getElementById('score'); if (!COMBOV.mob || !COMBOV.mob.isConnected) COMBOV.mob = document.getElementById('mob-pkt');
  comboMark(COMBOV.el, o); comboMark(COMBOV.mob, o); }
function hud_2212_combo(c) { drawComboTag(c); }   // Z411: the combo after the score (the page's corner, a phone's bar) — the table: view_bots.js
function jak_2381_combo() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js): the combo's row
  if (typeof COMBO !== 'object' || !COMBO.on || !MAPCAP.city) return null;
  return { t: 'Combo i szał', d: 'skoki, poślizgi (ręczny w zakręcie), otarcia, mijanie aut na włos, rozjechani i wraki jeden po drugim (do 3 s przerwy) budują mnożnik — '
    + 'widać go przy punktach w rogu (×2 … ×8); od ×5 SZAŁ na 15 s: wszystko liczy się podwójnie; po chwili spokoju combo wypłaca punkty razy mnożnik, '
    + 'stłuczka, areszt albo śmierć je zabierają; Komputerek komentuje (scenka „combo-…”)' }; }
