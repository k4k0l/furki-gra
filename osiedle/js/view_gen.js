// @furki rank=1975 view
// furki — Z321 „scenariusze generowane” (z321, D464–D468): the page's part. Each generated definition (gen.js — the host's own, a replay's, one a
// guest got in the frame) gets its badge and name on the corner map and the board (view_events.js MINIEV: the badge of the catalog's scenario
// with the same mark). With the whole map open (M) a line of the legend says what the game master made up this match. The HOST (not a guest,
// not a test page) has a button „Scenariusz MG → JSON” under the picture once a generated scenario ran to its end: one click downloads the
// match's successful ones as JSON (gen.js genExport — the steps readable and as numbers, the result) for a human to review and commit into the
// catalog (scen.js) — the page never commits, never sends it anywhere. Drawing and the download only, never in the simulation core.
const GENV = { btn: null, n: -1 };
function genvKnow(d) {   // a definition's badge and name for the maps (MINIEV: kinds — colour and name, icons — the catalog's drawing of its mark)
  if (typeof MINIEV !== 'object' || !d || !d.show) return; MINIEV.kinds[d.id] = [d.show.kol || '#ffffff', d.show.legenda];
  const ic = MINIEV.icons[GEN.ikona[d.show.znak]]; if (ic) MINIEV.icons[d.id] = ic; }
GEN.hooks.push(genvKnow); for (const id of GEN.ids) genvKnow(VENUE.defs[id]);
const genvW = () => (typeof W === 'object' && W && W.players ? W : null);
const genvGuest = () => typeof CZATV === 'object' && CZATV.role === 'guest';
function genvSave() {   // the click: this match's successful generated scenarios as a JSON file (a Blob, a link clicked once — nothing leaves the computer)
  const o = genExport(genvW()); if (!o || !o.scenariusze.length || typeof Blob !== 'function' || typeof URL !== 'function' || !URL.createObjectURL) return false;
  const b = new Blob([JSON.stringify(o, null, 2) + '\n'], { type: 'application/json' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = `furki-scenariusze-mg-${o.plansza}-${o.scenariusze.map((s) => s.id.slice(4)).join('-').slice(0, 60)}.json`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; }
function genvTick() {   // twice a second: the button shown (and its count) only on the host's page with something to export
  const w = genvW(), o = w && !genvGuest() ? genExport(w) : null, n = o ? o.scenariusze.length : 0; if (n === GENV.n) return; GENV.n = n;
  if (!GENV.btn && n && typeof document === 'object' && document.body && typeof document.createElement === 'function') {
    const b = document.createElement('button'); if (!b || !b.style || typeof b.addEventListener !== 'function') return;
    b.type = 'button'; b.id = 'opt-gen'; b.style.cssText = 'margin-left:6px;font:12px system-ui,sans-serif';
    b.title = 'Z321: scenariusze wymyślone przez mistrza gry w tym meczu, które dobiegły końca — plik JSON do przejrzenia i dopisania do katalogu (ręcznie)';
    b.addEventListener('click', () => genvSave()); const bar = document.getElementById('opt-snd'), host = bar && bar.closest ? bar.closest('.toolbar') : null;
    if (host) host.appendChild(b); else { b.style.cssText += ';position:fixed;right:8px;bottom:40px;z-index:31'; document.body.appendChild(b); } GENV.btn = b; }
  if (GENV.btn) { GENV.btn.hidden = !n; GENV.btn.textContent = `Scenariusz MG → JSON (${n})`; } }
function genvLine(w) {   // the legend's line: the last generated scenario this world knows (its own, or one live or asked in a guest's copy) — or none
  const live = (w.venues ? w.venues.list : []).filter((I) => I.st === 'on' && /^gen:/.test(I.def)).map((I) => I.def);
  const ids = [...(w.gen ? w.gen.ids : []), ...live, ...(w.poll && w.poll.st === 'open' ? w.poll.o.filter((x) => /^gen:/.test(x)) : [])].filter((id) => VENUE.defs[id]);
  if (!ids.length) return ''; const d = VENUE.defs[ids[ids.length - 1]], ok = w.gen ? Object.keys(w.gen.ok).length : 0;
  return `Wujek wymyślił: ${d.show.legenda} (${d.gen.kroki.length} kroków, ${d.id})${ok && !genvGuest() ? ` — udane: „Scenariusz MG → JSON” pod obrazem` : ''}`
    + ' · „/wymyśl” na czacie'; }
function hud_2390_gen(c) {   // Z321: the line under the map's legend lines (above the map when there is no room under it)
  const w = genvW(); if (!w || typeof miniMode !== 'function' || miniMode() !== 'big') return; const t = genvLine(w); if (!t) return;
  const v = miniView(c.Wd, c.Hd, 'big', 0, 0), fs = Math.max(11, Math.round(v.w / 48)), y = miniLegNext();   // (zwyp2: the legend's next line)
  g.save(); g.font = `600 ${Math.round(fs * 0.75)}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(14,10,8,0.9)';
  g.fillStyle = '#d9b23a'; g.strokeText(t, c.Wd / 2, y, c.Wd - 8); g.fillText(t, c.Wd / 2, y, c.Wd - 8); g.restore(); }
if (typeof addEventListener === 'function' && typeof document !== 'undefined' && typeof setInterval === 'function'
  && !(typeof location === 'object' && location && /[?&]test\b/.test(location.search || ''))) setInterval(genvTick, 500);
