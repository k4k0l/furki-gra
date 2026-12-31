// @furki rank=5 view
// furki — Z390 (Michał 22.12 20:22: „A propos długiego startu strony! Dodaj "furkowe" ekrany ładowania! :)”; D543): the loading screen.
// From the page's first paint (index.html's own markup #ladowanie, its CSS there too) until the game is ready: the real progress of the
// page's script loader (index.html: window.FURKI_LADUJ = { n, i, done } — v248's loader knows the count and the order; the network page,
// publish/multiplayer/town_demo.mjs, fills the same), a picture from the game in its pixel style (drawn here on a small canvas, nearest
// pixels scaled up: a car drifting with its skid marks, the ice-cream van with geese after it, a puppet flying off a bonnet — no assets),
// the uncle's random short joke (SUCHARY, once its part has loaded) or a tip; it fades out when the loader is done and the game has drawn.
// The same picture over the game's canvas when a guest joins a network room (LADOWANIE.dolacz / dolaczony — town_demo.mjs), until the
// host's first frame. View only: no world, no rAF loop of its own (a timer at 12.5 frames/s — the probes' frame counters stay the game's),
// hit-testing passes through it (pointer-events: none — no click or elementFromPoint stops at it). ?ladowanie=0: none (the probes' A/B).
const LADOWANIE = { el: null, cv: null, timer: null, f: 0, scene: 0, text: null, joke: null, out: false, gone: false, join: null, t0: 0,
  stat: { draws: 0, max: 0, setup: null, shown: null, ready: null, removed: null, seen: [], ms: [] } };
const LAD_W = 128, LAD_H = 72, LAD_MS = 80, LAD_FADE = 450, LAD_SAFE = 45000;   // (the picture's pixels; a frame each 80 ms; the fade; never stays past 45 s)
const LAD_PORADY = [   // the tips (the real bindings: ui.js, radio.js, view_konsola.js, view_zoomout.js, the automatic gearbox Z353)
  'Shift+B — radio na żywo: RMF, ZET i inne stacje prosto z sieci.',
  'B w aucie — następna stacja radia. H — klakson, dla babć na pasach.',
  '~ (tylda) — konsola. Wpisz /help i zobacz, co wolno.',
  '↑ stuknij — gaz płytko, trzymaj — do dechy. Puścisz, auto się toczy.',
  'Spacja — ręczny. Wejdź w zakręt bokiem, zostaw ślad na asfalcie.',
  '− i = — oddalasz i przybliżasz kamerę. Z daleka widać więcej policji.',
  'E — wsiadasz do dowolnego auta. Ukradnij szybsze, po co się męczyć.',
  'Lodziarz gra melodyjkę — gęsi idą za nim jak za mamą.',
  'Esc → USTAWIENIA → GRAFIKA: od BEZ FILTRA aż po kineskop CRT.',
  'T — czat z mistrzem gry. Poproś o suchara, Wujek ma ich setki.',
  'Narozrabiasz — przyjedzie policja. Zgub ją, a gwiazdki zgasną.',
  'M — mapa: w rogu, cała albo wyłączona.'];
const LAD_PODPIS = ['poślizg kontrolowany. prawie.', 'lodziarz i jego fanklub', 'kukiełka w locie'];
const LAD_CSS_ID = 'lad-css';
function ladFrac(L) {   // pure: the loader's progress as a fraction 0…1 (null: no loader)
  if (!L || !(L.n > 0)) return L && L.done ? 1 : null; return L.done ? 1 : Math.max(0, Math.min(1, L.i / L.n)); }
function ladJokes(S, max = 170) {   // pure: the jokes short enough to read while a page loads (setup and punchline together)
  return (S || []).filter((s) => Array.isArray(s) && typeof s[2] === 'string' && typeof s[3] === 'string' && (s[2] + ' ' + s[3]).length <= max); }
function ladPick(r, S) {   // pure: what the screen says — r in [0, 1) picks a joke (r < 0.5) or a tip; S — the jokes as loaded so far
  const J = ladJokes(S); if (r < 0.5) { if (!J.length) return { kind: 'joke', wait: true, text: 'Wujek: zaraz wam coś opowiem…' };
    const j = J[Math.floor(r * 2 * J.length) % J.length]; return { kind: 'joke', id: j[0], text: j[2], punch: j[3] }; }
  return { kind: 'tip', text: LAD_PORADY[Math.floor((r - 0.5) * 2 * LAD_PORADY.length) % LAD_PORADY.length] }; }
function ladWhere(search) {   // pure: what is loading, from the page's address (a board switch is a new page: ?map=…)
  const m = /[?&]map=([a-z]+)/.exec(search || ''), M = { zatoka: 'MIASTO', miasto: 'STARE MIASTO', wies: 'WIEŚ', osiedle: 'OSIEDLE' };
  return m && M[m[1]] ? M[m[1]] : 'FURKI'; }
function ladLabel(L, where) {   // pure: the line under the bar
  const f = ladFrac(L); if (f == null) return where === 'POKÓJ' ? 'DOŁĄCZAM DO POKOJU…' : 'ŁADUJĘ ' + where + '…';
  return f >= 1 ? 'GOTOWE — RUSZAMY!' : `ŁADUJĘ ${where} · ${L.i} / ${L.n}`; }
// ---- the pictures: 128 × 72 pixels, night street under sodium lamps (the game's warm amber, never neon)
const LADP = { asph: '#1d1712', asph2: '#231b14', kerb: '#5a4a38', pave: '#3a2f24', line: '#c9a24a', lamp: '#ffcf6a', glow: 'rgba(255,170,70,0.16)',
  skid: '#0c0906', smoke: '#8f8578', car: '#c2412c', car2: '#e0b13a', glass: '#2b3a48', roof: '#e8735a', light: '#fff1b0', van: '#efe6d2', pink: '#e07aa0',
  goose: '#f4f1e8', beak: '#f39a2b', skin: '#e7b48e', shirt: '#3d7bb6', pants: '#2a2a35', blood: '#8f1d1d', note: '#ffe6a0' };
function ladPx(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
function ladStreet(g, f) {   // the street: pavements, kerbs, a dashed middle line, three lamps' pools
  g.fillStyle = LADP.pave; g.fillRect(0, 0, LAD_W, LAD_H); g.fillStyle = LADP.asph; g.fillRect(0, 14, LAD_W, 44);
  g.fillStyle = LADP.asph2; for (let i = 0; i < 40; i++) g.fillRect((i * 37 + 11) % LAD_W, 15 + (i * 23) % 42, 2, 1);   // (the asphalt's grain)
  g.fillStyle = LADP.kerb; g.fillRect(0, 13, LAD_W, 1); g.fillRect(0, 58, LAD_W, 1);
  g.fillStyle = LADP.line; for (let x = (-f) & 15; x < LAD_W; x += 16) g.fillRect(x, 36, 7, 1);
  for (const lx of [20, 64, 108]) { g.fillStyle = LADP.glow; for (let r = 14; r > 2; r -= 4) { g.beginPath(); g.arc(lx, 10, r, 0, Math.PI * 2); g.fill(); }
    ladPx(g, lx, 8, LADP.lamp); ladPx(g, lx + 1, 8, LADP.lamp); g.fillStyle = '#4a3c2c'; g.fillRect(lx, 9, 1, 4); } }
function ladCar(g, x, y, ang, body, top) {   // a car from above, 12 × 6, turned by ang (radians, 0 = facing +x): every pixel of its box
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) { const u = dx * c + dy * s, v = -dx * s + dy * c;
    if (Math.abs(u) > 6 || Math.abs(v) > 3) continue;
    const col = u > 5.2 && Math.abs(v) > 1.6 ? LADP.light : u > 1.4 && u <= 3 ? LADP.glass : u < -2.4 && u >= -3.6 ? LADP.glass : u <= 1.4 && u >= -2.4 ? top : body;
    ladPx(g, x + dx, y + dy, col); } }
const LAD_SKID = [];   // (the drift's marks: the rear wheels' last places)
function ladDrift(g, f) {   // a car in a loop, its tail out, the marks behind it and smoke from the tyres
  ladStreet(g, 0); const a = f * 0.09, cx = 64 + Math.cos(a) * 26, cy = 36 + Math.sin(a) * 12, head = a + Math.PI / 2 + 0.6;
  const rx = cx - Math.cos(head) * 4, ry = cy - Math.sin(head) * 4;
  for (const k of [-2, 2]) LAD_SKID.push([rx - Math.sin(head) * k, ry + Math.cos(head) * k]); while (LAD_SKID.length > 260) LAD_SKID.shift();
  for (const [x, y] of LAD_SKID) ladPx(g, x, y, LADP.skid);
  for (let i = 0; i < 6; i++) { const b = f - i * 2, sx = rx + Math.sin(b * 1.7) * 2 - Math.cos(head) * i, sy = ry - i * 0.8;
    g.globalAlpha = 0.5 - i * 0.07; ladPx(g, sx, sy, LADP.smoke); ladPx(g, sx + 1, sy, LADP.smoke); } g.globalAlpha = 1;
  ladCar(g, cx, cy, head, LADP.car, LADP.roof); }
function ladGeese(g, f) {   // the ice-cream van along the street, a row of geese after it, the tune's notes over it
  ladStreet(g, f); const vx = ((f * 0.9) % (LAD_W + 90)) - 20, vy = 44;
  for (let k = 1; k <= 6; k++) { const gx = vx - 10 - k * 8, gy = vy + Math.sin((f + k * 5) * 0.5) * 1.2 + (k % 2 ? 1 : -1); if (gx < -4) continue;
    g.fillStyle = LADP.goose; g.fillRect(Math.round(gx), Math.round(gy), 4, 2); ladPx(g, gx + 4, gy - 1, LADP.goose); ladPx(g, gx + 4, gy - 2, LADP.goose);
    ladPx(g, gx + 5, gy - 2, LADP.beak); if ((f + k) % 4 < 2) ladPx(g, gx + 1, gy + 2, LADP.beak); else ladPx(g, gx + 2, gy + 2, LADP.beak); }
  g.fillStyle = LADP.van; g.fillRect(Math.round(vx) - 8, vy - 4, 17, 8); g.fillStyle = LADP.pink; g.fillRect(Math.round(vx) - 8, vy, 17, 1);
  g.fillStyle = LADP.glass; g.fillRect(Math.round(vx) + 6, vy - 3, 2, 6); ladPx(g, vx + 9, vy - 3, LADP.light); ladPx(g, vx + 9, vy + 3, LADP.light);
  ladPx(g, vx - 2, vy - 1, LADP.beak); ladPx(g, vx - 2, vy - 2, LADP.pink); ladPx(g, vx - 1, vy - 2, LADP.goose);   // (the cone on its roof)
  for (let i = 0; i < 3; i++) { const t = (f + i * 9) % 27, nx = vx - 4 + i * 4 + Math.sin(t * 0.4) * 2, ny = vy - 7 - t * 0.5; if (ny < 0) continue;
    g.globalAlpha = 1 - t / 27; g.fillStyle = LADP.note; g.fillRect(Math.round(nx), Math.round(ny), 2, 1); g.fillRect(Math.round(nx) + 1, Math.round(ny) - 3, 1, 3);
    ladPx(g, nx + 2, ny - 3, LADP.note); g.globalAlpha = 1; } }
function ladLimb(g, x, y, ang, len, c) { for (let i = 0; i <= len; i++) ladPx(g, x + Math.cos(ang) * i, y + Math.sin(ang) * i, c); }
function ladPuppet(g, f) {   // a car takes a walker off his feet: he flies, turning, limbs everywhere, and lies where he lands
  ladStreet(g, 0); const T = f % 60, cx = -14 + T * 2.6, hit = 26, py = 40;
  let x = 66, y = py, rot = 0, up = 0, lie = false;
  if (T > hit) { const t = Math.min(T - hit, 18); x = 66 + t * 2.1; up = t < 18 ? Math.sin(t / 18 * Math.PI) * 16 : 0; rot = t * 0.55; lie = t >= 18; }
  if (lie) { g.fillStyle = LADP.blood; g.fillRect(Math.round(x) - 2, py + 2, 5, 2); ladPx(g, x + 3, py + 1, LADP.blood); }
  const hx = x + Math.sin(rot) * 3, hy = y - up - Math.cos(rot) * 3 * (lie ? 0.2 : 1), body = lie ? 0 : -Math.PI / 2 + rot, w = T * 0.8;
  ladLimb(g, x, y - up, body, 4, LADP.shirt); ladLimb(g, x, y - up, body + Math.PI + 0.5 + Math.sin(w) * (lie ? 0 : 0.8), 3, LADP.pants);
  ladLimb(g, x, y - up, body + Math.PI - 0.5 - Math.sin(w) * (lie ? 0 : 0.8), 3, LADP.pants);
  const sx = x + Math.cos(body) * 3, sy = y - up + Math.sin(body) * 3;
  ladLimb(g, sx, sy, body + 2.2 + Math.cos(w) * (lie ? 0 : 1), 3, LADP.skin); ladLimb(g, sx, sy, body - 2.2 - Math.cos(w) * (lie ? 0 : 1), 3, LADP.skin);
  g.fillStyle = LADP.skin; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 2);
  ladCar(g, Math.min(cx, 60), py, 0, LADP.car2, '#f3d27a'); }
const LAD_SCENES = [ladDrift, ladGeese, ladPuppet];
// ---- the screen
function ladShown(el) { return !!el && el.isConnected && !el.classList.contains('lad-znika'); }
function ladCss() {   // the network page has no #ladowanie markup: this module's CSS once (the same rules as index.html's, z390 test holds them together)
  if (typeof document !== 'object' || document.getElementById(LAD_CSS_ID)) return; const st = document.createElement('style'); st.id = LAD_CSS_ID;
  st.textContent = LAD_CSS; document.head.appendChild(st); }
const LAD_CSS = `#ladowanie, .lad-nad { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; pointer-events: none;
  background: radial-gradient(ellipse at 50% 40%, #2a1a0c, #0a0603 75%); color: #ffd896; font: 500 14px/1.45 "IBM Plex Mono", ui-monospace, Menlo, monospace;
  transition: opacity 450ms ease; }
#ladowanie.lad-znika, .lad-nad.lad-znika { opacity: 0; }
.lad-nad { position: fixed; inset: auto; z-index: 40; }
.lad-box { width: min(88vw, 560px); text-align: center; }
.lad-logo { font: 700 clamp(28px, 7vw, 56px)/1 "Space Grotesk", system-ui, sans-serif; letter-spacing: .18em; color: #ffb347; text-shadow: 3px 3px 0 #5a2a08; margin-bottom: 12px; }
.lad-obraz { display: block; width: 100%; aspect-ratio: 16 / 9; image-rendering: pixelated; background: #1d1712; border: 3px solid #ffb347; box-sizing: border-box; }
.lad-podpis { font-size: 12px; color: #c9a77a; margin: 4px 0 10px; text-transform: lowercase; }
.lad-pasek { height: 12px; border: 2px solid #ffb347; padding: 2px; box-sizing: border-box; }
.lad-pasek i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #ffb347 0 6px, #d9822b 6px 8px); }
.lad-ile { font: 700 12px/1.4 "IBM Plex Mono", ui-monospace, Menlo, monospace; letter-spacing: .08em; margin-top: 6px; color: #ffcf6a; }
.lad-tekst { min-height: 4.4em; margin: 12px auto 0; max-width: 520px; color: #ffe1a8; }
.lad-tekst b { display: block; color: #ffb347; margin-top: 4px; }
.lad-nad .lad-logo { font-size: clamp(18px, 4vw, 32px); margin-bottom: 6px; } .lad-nad .lad-tekst { min-height: 0; }`;
const LAD_HTML = '<div class="lad-box"><div class="lad-logo">FURKI</div><canvas class="lad-obraz" width="128" height="72" aria-hidden="true"></canvas>'
  + '<div class="lad-podpis"></div><div class="lad-pasek" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Postęp ładowania"><i></i></div>'
  + '<div class="lad-ile">ŁADUJĘ…</div><p class="lad-tekst" aria-live="polite"></p></div>';
function ladMake(cls) { const el = document.createElement('div'); if (cls) el.className = cls; else el.id = 'ladowanie'; el.setAttribute('role', 'status');
  el.innerHTML = LAD_HTML; (document.body || document.documentElement).appendChild(el); return el; }
function ladFill(el) { if (!el.querySelector('.lad-obraz')) el.innerHTML = LAD_HTML; }   // (index.html's markup, or an empty box)
function ladSay(el, P) { const p = el.querySelector('.lad-tekst'); if (!p) return;
  if (P.kind === 'joke' && !P.wait) { p.textContent = 'Wujek: ' + P.text; const b = document.createElement('b'); b.textContent = P.punch; p.appendChild(b); }
  else p.textContent = P.kind === 'tip' ? 'Porada: ' + P.text : P.text; }
function ladBar(el, L, where) {   // the bar and the line under it (L null: a join — no count, the bar breathes)
  const f = ladFrac(L), bar = el.querySelector('.lad-pasek i'), ile = el.querySelector('.lad-ile');
  if (bar) { bar.style.width = f == null ? (50 + 50 * Math.sin(LADOWANIE.f * 0.15)).toFixed(1) + '%' : (f * 100).toFixed(1) + '%';
    bar.parentNode.setAttribute('aria-valuenow', f == null ? '' : String(Math.round(f * 100))); }
  if (ile) ile.textContent = ladLabel(L, where); }
function ladTick() {   // one frame of the picture, the bar and the words; then is the game ready?
  const t = performance.now(), L = typeof window === 'object' ? window.FURKI_LADUJ : null, J = LADOWANIE.join;
  try { for (const el of [LADOWANIE.el, J && J.el]) { if (!el || !el.isConnected) continue; const cv = el.querySelector('.lad-obraz'), g = cv && cv.getContext('2d');
    if (g) { g.imageSmoothingEnabled = false; LAD_SCENES[LADOWANIE.scene](g, LADOWANIE.f); }
    if (el === LADOWANIE.el) ladBar(el, L, LADOWANIE.where); else ladBar(el, null, 'POKÓJ');
    if (J && el === J.el && J.cv) { const r = J.cv.getBoundingClientRect(), w = ladObok(r); Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: w + 'px',
      height: r.height + 'px', display: w > 0 && r.height > 0 ? 'flex' : 'none' }); } }
  if (LADOWANIE.text && LADOWANIE.text.wait && typeof SUCHARY === 'object' && ladJokes(SUCHARY).length) {   // (the joke promised: its part has loaded)
    LADOWANIE.text = ladPick(LADOWANIE.r * 0.999, SUCHARY); for (const el of [LADOWANIE.el, J && J.el]) if (el) ladSay(el, LADOWANIE.text); }
  } catch (e) { LADOWANIE.stat.err = String(e); }   // (a frame that throws never keeps the screen up: the checks below still run)
  LADOWANIE.f++; LADOWANIE.stat.draws++; const d = performance.now() - t; if (d > LADOWANIE.stat.max) LADOWANIE.stat.max = d;
  if (LADOWANIE.stat.ms.length < 100) LADOWANIE.stat.ms.push(Math.round(d * 100) / 100);   // (each frame's time: the probe shows which)
  if (L && LADOWANIE.el && LADOWANIE.stat.seen.length < 400) LADOWANIE.stat.seen.push([Math.round(t), L.i, L.n, !!L.done]);
  if (LADOWANIE.el && !LADOWANIE.out && ((L && L.done) || t - LADOWANIE.t0 > LAD_SAFE)) ladReady();
  if (J && t - J.t0 > LAD_SAFE) LADOWANIE.dolaczony();   // (the join's picture never stays past 45 s either: a join that hangs without its error)
  if (!ladShown(LADOWANIE.el) && !(J && ladShown(J.el))) ladStop(); }
function ladObok(r) {   // Z433 (review of zmpgra): the join's picture keeps clear of a shown panel over the canvas ([data-lad-obok]: the network page's drawer,
  // the guest's code to send in it) — its width up to that panel's left edge; too narrow (under 240 px) → not shown at all, the panel says it
  const q = typeof document === 'object' && typeof document.querySelectorAll === 'function' ? document.querySelectorAll('[data-lad-obok]') : [];
  let w = r.width; for (const a of q) { const b = a.getBoundingClientRect(); if (b.width > 0 && b.height > 0 && b.left < r.left + w && b.right > r.left) w = Math.max(0, b.left - r.left); }
  return w >= r.width || w >= 240 ? w : 0; }
function ladStart() { if (!LADOWANIE.timer) LADOWANIE.timer = setInterval(ladTick, LAD_MS); }
function ladStop() { if (LADOWANIE.timer) clearInterval(LADOWANIE.timer); LADOWANIE.timer = null; }
function ladFade(el, then) { el.classList.add('lad-znika'); setTimeout(() => { el.remove(); if (then) then(); }, LAD_FADE + 30); }
function ladReady() {   // the loader is done: 150 ms for the game's own first frames under it (a timer, not rAF — the probes count the page's frames), the fade
  LADOWANIE.out = true; LADOWANIE.stat.ready = Math.round(performance.now()); const el = LADOWANIE.el; ladBar(el, window.FURKI_LADUJ, LADOWANIE.where);
  setTimeout(() => ladFade(el, () => { LADOWANIE.gone = true; LADOWANIE.stat.removed = Math.round(performance.now()); }), 150); }
function ladSetup(el) {   // the page's first 2D canvas draw sets Chrome's canvas up — once a page, whichever canvas: 13–82 ms on the Nucbox (the next canvases'
  // first draws 0.1 ms; the game's canvas pays it when there is no screen) — done and timed apart from the picture's frames (stat.setup)
  const cv = el.querySelector('.lad-obraz'), g = cv && cv.getContext('2d'), t = performance.now();
  if (g) { g.fillStyle = LADP.asph; g.fillRect(0, 0, 1, 1); } LADOWANIE.stat.setup = Math.round((performance.now() - t) * 100) / 100; }
function ladInit() {   // at load: the page's markup (index.html) or, on the network page, this module's own; nothing on a page without a loader
  if (typeof document !== 'object' || typeof window !== 'object' || !window.FURKI_LADUJ || typeof location !== 'object') return;   // (the node tests' pages)
  const q = location.search || ''; let el = document.getElementById('ladowanie'); LADOWANIE.r = Math.random(); LADOWANIE.scene = Math.floor(Math.random() * LAD_SCENES.length);
  if (/[?&]ladowanie=0\b/.test(q)) { if (el) el.remove(); LADOWANIE.gone = true; return; }
  if (!el) { ladCss(); el = ladMake(); } else ladFill(el);
  LADOWANIE.el = el; LADOWANIE.t0 = performance.now(); LADOWANIE.stat.shown = Math.round(LADOWANIE.t0);
  LADOWANIE.where = window.FURKI_LADUJ && window.FURKI_LADUJ.where || ladWhere(q);
  LADOWANIE.text = ladPick(LADOWANIE.r, typeof SUCHARY === 'object' ? SUCHARY : null); ladSay(el, LADOWANIE.text);
  const pod = el.querySelector('.lad-podpis'); if (pod) pod.textContent = LAD_PODPIS[LADOWANIE.scene];
  ladSetup(el); ladTick(); ladStart(); if (window.FURKI_LADUJ) window.FURKI_LADUJ.ekran = true; }   // (the screen is this module's now: the loader leaves it its fade)
LADOWANIE.dolacz = (cv) => {   // town_demo.mjs: a guest joins a room — the picture over the game's canvas until the host's first frame
  if (typeof document !== 'object' || /[?&]ladowanie=0\b/.test(location.search || '')) return; if (LADOWANIE.join) LADOWANIE.dolaczony(true);
  ladCss(); const el = ladMake('lad-nad'); LADOWANIE.join = { el, cv: cv || null, t0: performance.now() }; el.style.overflow = 'hidden';
  const bx = el.querySelector('.lad-box'); if (bx && bx.style) bx.style.maxWidth = 'calc(100% - 16px)';   // (narrowed beside a panel: the box fits, never under it)
  LADOWANIE.scene = (LADOWANIE.scene + 1) % LAD_SCENES.length; const pod = el.querySelector('.lad-podpis'); if (pod) pod.textContent = LAD_PODPIS[LADOWANIE.scene];
  if (!LADOWANIE.text) LADOWANIE.text = ladPick(Math.random(), typeof SUCHARY === 'object' ? SUCHARY : null); ladSay(el, LADOWANIE.text); ladTick(); ladStart(); };
LADOWANIE.dolaczony = (now) => {   // the first frame came (or the join ended): the join's picture goes
  const J = LADOWANIE.join; if (!J) return; LADOWANIE.join = null; J.el.style.pointerEvents = 'none'; if (now) J.el.remove(); else ladFade(J.el); };
LADOWANIE.on = () => { const L = window.FURKI_LADUJ, el = LADOWANIE.el; if (!el || LADOWANIE.out) return;   // (the loader's nudge after each script:
  if (L && L.done) ladReady(); else if (L) ladBar(el, L, LADOWANIE.where); };   // the bar moves at once — a style and a text — the fade starts at the last one)
if (typeof window === 'object' && window.FURKI_LADUJ) window.FURKI_LADUJ.on = LADOWANIE.on;
ladInit();
