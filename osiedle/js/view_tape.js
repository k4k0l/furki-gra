// @furki rank=1970 view
// furki — Z281 „Taśma” (OWN, D223): the tape's small panel — its last 8 entries (step, author, op, „ok” or the reason of a refusal) as plain
// text (textContent only: nothing in it is markup), and a row of buttons sending commands from this keyboard (tape.js tapeSend, the author
// „local”). Only with ?zyczenia=1 (TAPE.on): the menu's switch „Taśma (życzenia)” shows it; without the switch the page is as v235.
// ?rec=1 keeps each command in the recording too (rec.js recCmd), so F9's file plays back with them.
const TAPEVIEW = { n: 8, el: null, log: null, shown: '', names: { 'weather.set': 'pogoda', 'event.spawn': 'zdarzenie', truce: 'rozejm' } };
function tapeLocal(op, a) {   // a command from this keyboard → the next step's phase #0 (its verdict shows in the panel)
  const m = tapeSend(W, op, a, 'local'); if (m.seq && typeof RECR !== 'undefined' && RECR) recCmd(RECR, RECR.keys.length, m); return m; }
function tapeSpot() {   // a place 16 b from you on dry ground, out of everyone's view (the host checks again: „za blisko”)
  const q = posOf(W); for (let k = 0; k < 16; k++) { const t = (k * 5 % 16) * Math.PI / 8, x = Math.round(q.x + 16 * Math.sin(t)), y = Math.round(q.y + 16 * Math.cos(t));
    if (x > 0 && y > 0 && x < WW - 1 && y < WH - 1 && !inWater(x + 0.5, y + 0.5) && NEAR.out(W, x + 0.5, y + 0.5, TAPE.near)) return [x, y]; }
  return [0, 0]; }
function tapeLine(e) { const a = e.a ? ' ' + Object.values(e.a).join(' ') : '';
  return `#${e.seq ?? '?'} c${e.c} ${e.by} ${TAPEVIEW.names[e.op] || e.op}${a}: ${e.ok ? 'ok' : e.why}`; }
const domReal = () => { if (typeof document === 'undefined' || !document.body || typeof document.createElement !== 'function') return false;   // (v239: a test's
  const e = document.createElement('div'); return !!(e && e.style && typeof e.appendChild === 'function'); };   // stand-in DOM gets no panel — the Tape is on by default now)
function tapeBuild() {   // the panel, once: a title, the list, the buttons
  if (!domReal()) return;
  const el = document.createElement('div'); el.id = 'tape'; el.hidden = true;
  el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:30;max-width:340px;padding:6px 8px;background:rgba(20,16,10,.86);color:#f3d9a4;'
    + 'font:12px/1.35 monospace;border:1px solid #8a6a3a;border-radius:4px';
  const h = document.createElement('b'); h.textContent = 'TAŚMA — ostatnie komendy'; const log = document.createElement('pre'); log.style.margin = '4px 0';
  const row = document.createElement('div');
  const btn = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'margin:2px;font:11px monospace';
    b.addEventListener('click', () => { f(); cv.focus(); }); row.appendChild(b); };
  btn('deszcz', () => tapeLocal('weather.set', { w: 'deszcz' })); btn('słońce', () => tapeLocal('weather.set', { w: 'slonce' }));
  btn('zegar', () => tapeLocal('weather.set', { w: 'zegar' }));
  if (typeof POG === 'object' && POG.on) for (const [t, w] of [['ulewa', 'ulewa'], ['śnieg', 'snieg'], ['mgła', 'mgla']]
    .filter((q) => q[1] !== 'snieg' || SNIEG.on)) btn(t, () => tapeLocal('weather.set', { w }));   // M10 (zpog)
  btn('orkiestra', () => { const [x, y] = tapeSpot(); tapeLocal('event.spawn', { def: 'orkiestra', x, y }); });
  btn('kiermasz', () => { const [x, y] = tapeSpot(); tapeLocal('event.spawn', { def: 'kiermasz', x, y }); });
  btn('rozejm 30 s', () => tapeLocal('truce', { ttl: 30 }));
  el.append(h, log, row); document.body.appendChild(el); TAPEVIEW.el = el; TAPEVIEW.log = log; }
function tapeShow() {   // the panel's text when the ring changed (a quarter of a second at most)
  const o = document.getElementById('opt-tape'), on = !!(o && o.checked); TAPEVIEW.el.hidden = !on; if (!on || !W) return;
  const T = (W.tape || []).slice(-TAPEVIEW.n), txt = T.length ? T.map(tapeLine).join('\n') : '(pusto — kliknij niżej)';
  if (txt !== TAPEVIEW.shown) { TAPEVIEW.shown = txt; TAPEVIEW.log.textContent = txt; } }
function tapeOn(show) {   // the switch on: at load with ?zyczenia=1, or by the scene of Z281 (show: the panel ticked at once); twice = once
  TAPE.on = true; const l = document.getElementById('opt-tape-l'), o = document.getElementById('opt-tape'); if (l) l.hidden = false;
  if (show && o) o.checked = true; if (!TAPEVIEW.el && domReal()) { tapeBuild(); setInterval(tapeShow, 250); } }
if (TAPE.on) tapeOn(false);
