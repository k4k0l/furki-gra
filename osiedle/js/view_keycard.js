// @furki rank=1910 view
// furki — Z260 (17.12, OWN; the newcomer's play-through, docs/play-2026-12-17.md finding 2, D192): the first hand-over says which keys.
// After the start's flight (view_intro.js) — or at the first start without it — the player got a car and no word: no keys, no goal; the keys
// were only in the menu's JAK GRAĆ. Here a card over the picture for 10 s: the keys that matter (the real bindings of ui.js and
// view_minimap.js) and one nudge toward something to do; any key, click or touch puts it away (the key still does its job in the game).
// Once per browser (localStorage furki.keycard); the start screen's JAK GRAĆ brings it back for the next start (keyCardAgain). Only on the
// sandbox's own page (the start screen there: TITLE), never on a ?test or ?scena page (the probes), nor for a split screen's second half.
// View layer only: reads W and the page, never writes W.
const KEYCARD = { T: 10000, fade: 600, guard: 250, key: 'furki.keycard', up: null, done: false };
// Z265 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „the key card points K at a pizza car that never shows up; the taxi
// is not mentioned anywhere”, D204): K names both jobs — the taxi (parked at a rank: T on the map) and the pizza car (it comes to a pizzeria
// for an order: ▼ on the map; view_minimap.js MINIJOB marks both); on a board with a job the nudge is the job, the taxi first (always at its
// rank). KEYJOB.on false: v231's card.
const KEYJOB = { on: true };
function keyCardJob(o = {}) {   // pure: K's row (null: no job on the board)
  if (!KEYJOB.on) return o.jobs ? 'zlecenie (w aucie dostawy pizzy)' : null;
  const zaw = o.jobs && typeof ZAW === 'object' && ZAW.on ? ' · w wozie służb (straż, karetka, laweta, radiowóz): zgłoszenie' : '';   // M3 (zawody.js, D576)
  return o.taxi && o.jobs ? 'zlecenie: w taksówce albo w aucie dostawy pizzy' + zaw : o.taxi ? 'zlecenie: w taksówce' : o.jobs ? 'zlecenie: w aucie dostawy pizzy' + zaw : null; }
// Z353 (D502, Michał 22.12: „potrzebujemy lepszego operowania gazem”, 01:13: „to wszystko powinny być automaty”): the automatic (automat.js)
// — the card says how to use it
const GAZKEY = { on: typeof GAZ === 'object' && !!GAZ && GAZ.on, rows: [['↑ trzymaj · stukaj', 'automat: gaz wciska się w ok. 1 s, stuknięcie — lekko; do dechy — kickdown'],
  ['puść ↑ · ↓ do zera', 'auto toczy się (na biegu pełznie) · zatrzymane na ↓ stoi, aż dasz ↑'], ['↓ na postoju ok. 1 s', 'wsteczny (wtedy ↑ hamuje)']] };   // (D534)
function keyCardRows(o = {}) {   // pure: the rows, each a key and what it does (o.jobs: the board has orders, K; o.taxi: taxis at ranks)
  const job = keyCardJob(o), map = KEYJOB.on && (o.taxi || o.jobs) ? `mapa: w rogu, cała, wył. · ${[o.taxi && 'T postój taxi', o.jobs && '▼ pizzeria']
    .filter(Boolean).join(' · ')}` : 'mapa: w rogu, cała, wyłączona';
  return [['↑ ↓ ← →  albo  W S A D', 'gaz, hamulec i wsteczny, skręt · pieszo: chód'], ...(GAZKEY.on ? GAZKEY.rows : []), ['Spacja', 'ręczny · pieszo: skok'],
    ['E  albo  Enter', 'wsiądź / wysiądź — podejdź do auta'],
    ['F  albo  Ctrl', 'strzał · bez broni: cios' + (o.bron ? ' · w skrzyniach przy starcie: piła, promień, bomba Tesli' : '')], ['X / Z', 'następna / poprzednia broń'],
    ['Shift', 'sprint (pieszo: najdłuższy krok, pochylony — Z365)'], ['H · B · Shift+B', 'klakson · radio: następna stacja · radio na żywo (RMF, ZET…)'], ...(job ? [['K', job]] : []),
    ...(job && typeof zawHow === 'function' && zawHow() ? [['K · służby', zawHow()]] : []),   // review fix (v255): how to get a service vehicle (view_zawody.js)
    ...(typeof pojKeyRows === 'function' ? pojKeyRows(o) : []),   // M8 (zpoj, D662): nitro on Shift in a car (view_pojazdy.js)
    ['M', map], ['− · =', 'oddalenie kamery: dalej · bliżej (Z382)'], ['T · 1–4', 'czat z mistrzem gry · głos w jego ankiecie (Z314)'], ['P · Esc', 'pauza · menu (tam JAK GRAĆ)']]; }
function keyCardNudges(o = {}) {   // pure: something to do, one of them shown (Z265: on a board with a job — that one only, keyCardNudge)
  const taxi = 'Taksówki stoją na postojach (T na mapie, M): wsiądź, wciśnij K i zarabiaj na kursach.';
  const pizza = 'Auto dostawy pizzy podjeżdża pod pizzerię (▼ na mapie, M) — przejmij je i wciśnij K.';
  if (KEYJOB.on && (o.taxi || o.jobs)) return [o.taxi ? taxi : pizza];
  return ['Ukradnij szybsze auto: podejdź do dowolnego i wciśnij E.', 'Narozrabiasz — przyjedzie policja. Zgub ją, a gwiazdki zgasną.',
    ...(o.jobs ? ['W aucie dostawy pizzy wciśnij K — weź zlecenie i dowieź je na czas.'] : []),
    ...(o.beach ? ['Na plaży koła grzęzną w piasku — bujaj gazem i wstecznym.'] : [])]; }
const keyCardStore = (v) => { try { if (v === undefined) return localStorage.getItem(KEYCARD.key) === 'true'; if (v) localStorage.setItem(KEYCARD.key, 'true');
  else localStorage.removeItem(KEYCARD.key); } catch (e) { return false; } return v; };
function keyCardAgain() { keyCardStore(false); KEYCARD.done = false; KEYCARD.up = null; }   // view_title.js JAK GRAĆ: once more at the next start
function keyCardUp() { const U = KEYCARD.up; if (U && performance.now() - U.t0 > KEYCARD.T) KEYCARD.up = null; return !!KEYCARD.up; }
function keyCardOff(why) { if (KEYCARD.up) KEYCARD.last = { why, t: performance.now() - KEYCARD.up.t0 }; KEYCARD.up = null; }
function keyCardWhen() {   // why there is no card now ('' — the game is in view, the first time): the page, the start screen, the flight
  const q = typeof location === 'object' && location ? location.search || '' : '';
  if (/[?&](test|scena)\b/.test(q) || (typeof TITLE === 'object' && !TITLE)) return 'page';   // (no start screen on this page: the network page)
  if (typeof TITLE !== 'object') return 'loading';   // (the game's first frames can come before view_title.js has run — the Nucbox probe: never latch then)
  if (TITLE.shown || (typeof window !== 'undefined' && window.ATTRACT)) return 'title'; if (typeof INTRO === 'object' && INTRO.st) return 'flight';
  return VP() === W.players[0] ? '' : 'half'; }
function keyCardBoard() { const M = typeof MAPCAP === 'object' && MAPCAP ? MAPCAP : {};   // (what the board has: the registry, map_registry.js)
  return { jobs: !!(M.jobs && typeof JOBS === 'object' && JOBS.on), taxi: !!(M.taxi && typeof TAXI === 'object' && TAXI.on), beach: !!M.beach,
    bron: typeof BRON === 'object' && BRON.on && !!M.city }; }   // M2 (D567): the new weapons lie in a city board's crates
function drawKeyCard(c) {   // view_hud.js drawOverlays, near the end: arm it the first time the game is in view, draw it while it is up
  if (!KEYCARD.up && !KEYCARD.done) { const why = keyCardWhen(); if (why === 'page') { KEYCARD.done = true; return; } if (why) return;
    KEYCARD.done = true; if (keyCardStore()) return; keyCardStore(true); const o = keyCardBoard(), N = keyCardNudges(o);
    KEYCARD.up = { t0: performance.now(), rows: keyCardRows(o), nudge: N[Math.floor(Math.random() * N.length)] }; }
  if (!keyCardUp() || VP() !== W.players[0]) return; const U = KEYCARD.up, age = performance.now() - U.t0, { Wd, Hd } = c;
  const foot = 'dowolny klawisz zamyka · Esc → JAK GRAĆ pokaże ją znowu'; g.save();
  const size = (fs) => { const f = (w, k = 1) => `${w} ${Math.round(fs * k)}px "Space Grotesk", Inter, sans-serif`, m = (font, s) => { g.font = font; return g.measureText(s).width; };
    const kw = Math.max(...U.rows.map((r) => m(f(700), r[0]))), dw = Math.max(...U.rows.map((r) => m(f(500), r[1]))), lh = Math.round(fs * 1.42);
    const need = Math.max(kw + fs * 1.6 + dw, m(f(600), U.nudge), m(f(500, 0.8), foot)) + fs * 2;
    return { fs, f, kw, lh, pad: fs, need, h: lh * (U.rows.length + 3.4) + fs * 1.6 }; };
  let S = size(Math.round(Math.max(10 * msgPx(), Math.min(Wd / 50, Hd / 26)))); const k = Math.min(1, (Wd - 16) / S.need, (Hd - 16) / S.h);
  if (k < 1) S = size(Math.max(8, Math.floor(S.fs * k)));   // (a narrow phone: the card's font shrinks to fit)
  const { fs, f, kw, lh, pad } = S, w = Math.min(Wd - 16, S.need), h = S.h, x = (Wd - w) / 2, y = Math.max(8, (Hd - h) * 0.42);
  U.box = { x, y, w, h };   // (the probes and the test read where it went)
  g.globalAlpha = Math.max(0, Math.min(1, age / 200, (KEYCARD.T - age) / KEYCARD.fade));
  g.fillStyle = 'rgba(14,9,5,0.9)'; g.fillRect(x, y, w, h); g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, fs / 9); g.strokeRect(x, y, w, h);
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ffb347'; g.font = f(700, 1.05); g.fillText('JAK GRAĆ — KLAWISZE', x + pad, y + pad * 0.6 + lh / 2);
  U.rows.forEach(([k, d], i) => { const ry = y + pad * 0.6 + lh * (i + 1.5); g.font = f(700); g.fillStyle = '#ffe1a8'; g.fillText(k, x + pad, ry);
    g.font = f(500); g.fillStyle = '#e8d6b8'; g.fillText(d, x + pad + kw + fs * 1.6, ry); });
  const ny = y + pad * 0.6 + lh * (U.rows.length + 1.8); g.font = f(600); g.fillStyle = '#ffd24a'; g.fillText(U.nudge, x + pad, ny);
  g.font = f(500, 0.8); g.fillStyle = '#b89a74'; g.fillText(foot, x + pad, ny + lh);
  g.fillStyle = '#ffb347'; g.fillRect(x, y + h - 4, w * Math.max(0, 1 - age / KEYCARD.T), 4);   // (its time running out)
  g.restore(); }
if (typeof addEventListener === 'function' && typeof document === 'object') {   // any key, click or touch puts it away (a held key's repeat does not)
  const off = (e) => { const U = KEYCARD.up; if (!U || e.repeat || performance.now() - U.t0 < KEYCARD.guard) return; keyCardOff(e.type === 'keydown' ? 'klawisz' : 'dotyk'); };
  addEventListener('keydown', off, true); addEventListener('pointerdown', off, true); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2500_keycard(c) { drawKeyCard(c); }   // Z260: the keys at the first hand-over, once per browser
