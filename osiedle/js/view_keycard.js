// @furki rank=1910 view
// furki — Z260 (17.12, OWN; the newcomer's play-through, docs/play-2026-12-17.md finding 2, D192): the first hand-over says which keys.
// After the start's flight (view_intro.js) — or at the first start without it — the player got a car and no word: no keys, no goal; the keys
// were only in the menu's JAK GRAĆ. Here a card over the picture: the keys that matter (the real bindings of ui.js and view_minimap.js) and one
// nudge toward something to do. Once per browser (localStorage furki.keycard); the start screen's JAK GRAĆ brings it back for the next start
// (keyCardAgain). Only on the sandbox's own page (the start screen there: TITLE), never on a ?test or ?scena page (the probes).
// zmenu (D980, the UI audit U-43, U-51; Michał 26.12: „trochę nam się to wszystko zabałaganiło”): ONE key table (KLAWISZE below) — the key, what it
// does, where (solo, the network page or both), host only — feeds the start card (its 6 rows marked `karta`), the whole list of JAK GRAĆ (the start
// screen and the Esc menu on both pages: klawDraw), and the network page's line of keys (klawLinia, rows marked `linia`). Before: four lists that
// disagreed (22 rows on the card, 13 in the menu, a line in town.html, the phone's own). The card has 6 rows, stays 30 s, and goes by Esc or a
// click — not by the first key (a driver pressing ↑ never read it). Mechanics add their rows by wrapping keyCardRows (view_konsola.js, view_oko.js…).
// View layer only: reads W and the page, never writes W.
const KEYCARD = { T: 30000, fade: 600, guard: 250, key: 'furki.keycard', up: null, done: false, rows: 6, two: null, splitWas: false, moveV: 0.03, moveA: 0.28,
  dimK: 0.12 };   // v273g (D1686): while your car moves the card fades to moveA (it lay over the car, centre screen, for 30 s of driving)
// Z265 (18.12, own — the night audit, ~/.cache/furki-wt/audit-v230.md: „the key card points K at a pizza car that never shows up; the taxi
// is not mentioned anywhere”, D204): K names both jobs — the taxi (parked at a rank: T on the map) and the pizza car (it comes to a pizzeria
// for an order: ▼ on the map; view_minimap.js MINIJOB marks both); on a board with a job the nudge is the job, the taxi first (always at its
// rank). KEYJOB.on false: v231's card.
const KEYJOB = { on: true };
function keyCardJob(o = {}) {   // pure: K's row (null: no job on the board)
  if (!KEYJOB.on) return o.jobs ? 'zlecenie (w aucie dostawy pizzy)' : null;
  const mpo = typeof ZAWMPO === 'object' && ZAWMPO.on ? ', śmieciarka, zamiatarka, walec, autobus' : '';   // (Z370, zp1 D1125: zawody_mpo.js)
  const pol = typeof ZPOL === 'object' && ZPOL.on ? 'radiowóz — pościg za autem z bandytami' : 'radiowóz';   // (Z370, zpolicja D1275: zawody_poscig.js)
  const zaw = o.jobs && typeof ZAW === 'object' && ZAW.on ? ` · w wozie służb (straż, karetka, laweta, ${pol}${mpo}): zgłoszenie` : '';   // M3 (zawody.js, D576)
  return o.taxi && o.jobs ? 'zlecenie: w taksówce albo w aucie dostawy pizzy' + zaw : o.taxi ? 'zlecenie: w taksówce' : o.jobs ? 'zlecenie: w aucie dostawy pizzy' + zaw : null; }
// Z353 (D502, Michał 22.12: „potrzebujemy lepszego operowania gazem”, 01:13: „to wszystko powinny być automaty”): the automatic (automat.js)
// — the card says how to use it
const GAZKEY = { on: typeof GAZ === 'object' && !!GAZ && GAZ.on, rows: [['↑ trzymaj · stukaj', 'automat: gaz wciska się w ok. 1 s, stuknięcie — lekko; do dechy — kickdown'],
  ['puść ↑ · ↓ do zera', 'auto toczy się (na biegu pełznie) · zatrzymane na ↓ stoi, aż dasz ↑'], ['↓ na postoju ok. 1 s', 'wsteczny (wtedy ↑ hamuje)']] };   // (D534)
if (GAZKEY.on && typeof RUSZ === 'object' && RUSZ && RUSZ.on) GAZKEY.rows = [['↑ trzymaj · stukaj', 'automat: rusza od razu; w jeździe gaz wciska się w ok. 1 s, do dechy — kickdown'],
  GAZKEY.rows[1], ['↓ na postoju', 'od razu wsteczny, puść — stoi (wtedy ↑ hamuje, na postoju od razu w przód) · hamując z jazdy: stanie i po chwili cofa']];   // Z426 (D850, RUSZ)
const KLAWMAP = (o) => (KEYJOB.on && (o.taxi || o.jobs) ? `mapa: w rogu, cała, wył. · ${[o.taxi && 'T postój taxi', o.jobs && '▼ pizzeria'].filter(Boolean).join(' · ')}`
  : 'mapa: w rogu, cała, wyłączona');
// The table. k / co: text, {solo, siec} or a function of the board (o); gdzie: 'solo' | 'siec' (both when absent); gosp: on the network page the host
// only; gdy: the board's flag that must be on (klawFlags); karta: its place on the start card (1–6); linia: [place, text or {host, guest}] items of the
// network page's line; kody: the key codes (view_mobui.js mobRows names the touch button that presses one); dotyk: what that button does where it differs from
// the key (the phone's list: the horn button only hoots); krotko: its few words on the phone's „tylko klawiatura” line (default: the words before
// the first „:”); wiele: a function giving several rows (a module's); akcje (v285f, D3000): a row of several actions — their names (view_pad.js PADKLAW's
// kl: `id:akcja`; a pad has each), [] — words only, nothing to press (default: the row is one action).
const KLAWISZE = [
  { id: 'jazda', k: '↑ ↓ ← →  albo  W S A D', co: 'gaz, hamulec i wsteczny, skręt · pieszo: chód', karta: 1, linia: [[1, 'strzałki / WASD — jazda i chód']],
    kody: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] },
  { id: 'automat', gdy: 'gaz', wiele: () => GAZKEY.rows },
  { id: 'reczny', k: 'Spacja', co: 'ręczny · pieszo: skok', karta: 4, linia: [[5, 'Spacja — ręczny']], kody: ['Space'] },
  { id: 'drzwi', k: { solo: 'E  albo  Enter', siec: 'E' }, co: 'wsiądź / wysiądź — podejdź do auta', karta: 2, linia: [[2, 'E — wsiądź']], kody: ['KeyE'] },
  { id: 'strzal', k: 'F  albo  Ctrl', co: (o) => 'strzał · bez broni: cios' + (o.bron ? ' · w skrzyniach przy starcie: piła, promień, bomba Tesli' : ''), karta: 3,
    linia: [[3, 'F — strzał']], kody: ['KeyF'] },
  { id: 'bron', k: 'X / Z', co: 'następna / poprzednia broń', linia: [[4, 'X / Z — broń']], kody: ['KeyX', 'KeyZ'], akcje: ['nastepna', 'poprzednia'] },
  { id: 'sprint', k: 'Shift', co: 'sprint (pieszo: najdłuższy krok, pochylony)', kody: ['ShiftLeft'] },
  { id: 'klakson', gdzie: 'solo', k: 'H · B · Shift+B', co: 'klakson · radio: następna stacja · radio na żywo (RMF, ZET…)', kody: ['KeyH'],
    dotyk: 'klakson (w radiowozie: syrena)', akcje: ['klakson', 'radio', 'radio-live'] },
  { id: 'klakson-siec', gdzie: 'siec', k: 'H', co: 'klakson (w radiowozie: syrena)', kody: ['KeyH'] },
  { id: 'zlecenie', gdy: 'job', k: 'K', co: (o) => keyCardJob(o) },
  { id: 'sluzby', gdy: 'job', wiele: () => (typeof zawHow === 'function' && zawHow() ? [['K · służby', zawHow()]] : []) },   // review fix (v255, view_zawody.js)
  { id: 'nitro', wiele: (o) => (typeof pojKeyRows === 'function' ? pojKeyRows(o) : []) },   // M8 (zpoj, D662): nitro on Shift in a car (view_pojazdy.js)
  { id: 'mapa', k: 'M', co: KLAWMAP, karta: 5, kody: ['KeyM'] },
  { id: 'oddalenie', k: '− · =', co: 'oddalenie kamery: dalej · bliżej', akcje: ['dalej', 'blizej'] },
  { id: 'czat', k: 'T · 1–4', co: 'czat z mistrzem gry · głos w jego ankiecie', linia: [[6, 'T — czat']], kody: ['KeyT'], akcje: ['czat', 'glos'] },
  { id: 'jeszcze', gdy: 'tryb', gosp: true, k: 'Y', co: 'na tabeli końca trybu: ten sam mecz jeszcze raz', krotko: 'ten sam mecz jeszcze raz' },
  { id: 'od-nowa', gdzie: 'solo', k: 'R', co: 'od nowa: nowa gra (wynik idzie do Twojej dziesiątki)' },
  { id: 'dwaj', gdzie: 'solo', gdy: 'dwaj', k: 'dwóch graczy', co: () => klawDwaj() },
  { id: 'menu', k: 'P · Esc', co: (o) => ((o.gdzie || klawGdzie()) === 'solo' ? 'pauza · menu: wróć do gry, ustawienia, jak grać, tryby, dwóch graczy'
    : `pokój: zaproszenie${o.rola === 'guest' ? '' : ' i tryby'} · menu: ustawienia, jak grać (gra trwa dalej)`), karta: 6,   // (a guest starts no mode)
    dotyk: { solo: 'pauza i menu: wróć do gry, ustawienia, jak grać, tryby', siec: 'menu: pokój i zaproszenie, ustawienia, jak grać (gra trwa dalej)' },
    linia: [[7, { host: 'P — pokój i tryby', guest: 'P — pokój' }], [8, 'Esc — menu']], kody: ['Escape'], akcje: ['pauza', 'menu'] }];
// S8b (ui.js KEYS2): the two players at one keyboard — the arrows' player (the left half) and the WASD one (the right half); their keys' names
const KLAWNAZWY = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ControlRight: 'prawy Ctrl', ShiftRight: 'prawy Shift', AltRight: 'prawy Alt',
  Slash: '/', Period: '.', Comma: ',', Space: 'Spacja', ShiftLeft: 'lewy Shift' };
const klawNazwa = (c) => KLAWNAZWY[c] || String(c).replace(/^Key/, '');
function klawDwoje() {   // pure: the two players' columns — [[what, the arrows' player, the WASD player], …] (from ui.js KEYS2; none: [])
  const K = typeof KEYS2 === 'object' && KEYS2 && KEYS2.length === 2 ? KEYS2 : null; if (!K) return [];
  const two = (a) => K.map((q) => a.map((k) => klawNazwa(q[k])).join(a.length > 2 ? ' ' : ' · '));
  return [['jazda', ...two(['up', 'down', 'left', 'right'])], ['strzał', ...two(['fire'])], ['ręczny · skok', ...two(['brake'])], ['sprint', ...two(['sprint'])],
    ['wsiądź', 'Enter', 'E'], ['klakson', ...two(['horn'])], ['broń', ...two(['next', 'prev'])]]; }
function klawDwaj() { const R = klawDwoje(); return R.length ? `menu → DWÓCH GRACZY · drugi gracz (prawa połowa): ${R.map((r) => `${r[2]} ${r[0]}`).join(', ')}`
  : 'menu → DWÓCH GRACZY: jeden ekran, dwie połówki'; }
// v275m (D1978, Z332 E2): JAK GRAĆ → CO JEST W GRZE (view_title.js, view_menu.js) — playing with a friend, the same steps as the public README's
// „Gra z kolegą” (release_official.mjs; ze2_official_test checks both name them): one screen, then a room by code or link, the fallback invite
const KOLEGA = ['Przy jednym komputerze: w menu DWÓCH GRACZY — ekran na pół, każdy ma swoje klawisze.',
  'Przez sieć, w domu i przez internet tak samo: w menu GRA PRZEZ SIEĆ → plansza → Załóż pokój. Dostaniesz 5-znakowy kod pokoju i link',
  '(KOPIUJ, kod QR) — wyślij go koledze; on klika link albo wybiera Dołącz i wpisuje kod. Do 8 graczy w pokoju.',
  'Gra idzie wprost między przeglądarkami, a gdy się nie da (sieć komórkowa, firmowa) — przez serwer pośredniczący Cloudflare.',
  'Nie łączy się? Na stronie gry przez sieć ZAPROŚ GRACZA: link dla jednej osoby i krótki kod odpowiedzi.'];
function jak_2300_kolega() { return { t: 'Gra z kolegą', d: KOLEGA.join(' ') }; }
function klawGdzie() { return typeof TITLE === 'object' && !TITLE ? 'siec' : 'solo'; }   // (the network page has no start screen: TITLE null)
function klawFlags(o = {}) {   // the board's flags a row may need
  return { gaz: GAZKEY.on, job: !!keyCardJob(o), tryb: typeof TRYB === 'object' && !!TRYB && !!TRYB.on, dwaj: typeof KEYS2 === 'object' }; }
const klawVal = (v, o, gdzie) => (typeof v === 'function' ? v(o) : v && typeof v === 'object' ? v[gdzie] : v);
function klawRows(o = {}) {   // pure: the table's rows for this page (o.gdzie, o.rola 'host' | 'guest'), each [key, what] with the row's id and card place on it
  const gdzie = o.gdzie || klawGdzie(), F = klawFlags(o), out = [];
  for (const r of KLAWISZE) { if (r.gdzie && r.gdzie !== gdzie) continue; if (r.gdy && !F[r.gdy]) continue; if (r.gosp && gdzie === 'siec' && o.rola === 'guest') continue;
    if (r.wiele) { for (const q of r.wiele(o) || []) out.push(Object.assign([q[0], q[1]], { id: r.id })); continue; }
    const k = klawVal(r.k, o, gdzie), co = klawVal(r.co, o, gdzie); if (!k || !co) continue;
    out.push(Object.assign([k, co], { id: r.id, karta: r.karta || 0, kody: r.kody || [], dotyk: klawVal(r.dotyk, o, gdzie) || null, krotko: r.krotko || null,
      akcje: r.akcje || null })); }
  return out; }
function klawOrder(rows) {   // pure: JAK GRAĆ's order — the card's rows together, in their order, where the first of them stood; the rest as they were (the
  // skeptic of zmenu: P · Esc was past the first page). Here, not in klawRows: the modules put their rows in before the „P · Esc” row (view_konsola.js…)
  const c = rows.filter((r) => r.karta > 0).sort((a, b) => a.karta - b.karta), at = rows.findIndex((r) => r.karta > 0); if (at < 0) return rows;
  const rest = rows.filter((r) => !(r.karta > 0)), lead = rows.slice(0, at).filter((r) => !(r.karta > 0)).length;
  return [...rest.slice(0, lead), ...c, ...rest.slice(lead)]; }
function keyCardRows(o = {}) { return klawRows(o); }   // the whole list (JAK GRAĆ); modules wrap it with their rows (view_konsola.js, view_oko.js, view_karty.js…)
function keyCardShort(rows) {   // pure: the start card's rows — the 6 marked `karta`, in their order (a phone's: view_mobui.js mobRows marks its buttons'); none: the first 6
  const m = rows.filter((r) => r.karta > 0).sort((a, b) => a.karta - b.karta); return (m.length ? m : rows).slice(0, KEYCARD.rows); }
function klawLinia(rola = 'host') {   // pure: the network page's line of keys (town.html #pasek-klawisze): the items marked `linia`, in their order
  const it = []; for (const r of KLAWISZE) if (r.linia && (!r.gdzie || r.gdzie === 'siec')) for (const [n, t] of r.linia) it.push([n, typeof t === 'object' ? t[rola] || t.host : t]);
  return it.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(' · '); }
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
function keyCardUp() { const U = KEYCARD.up; if (U && performance.now() - U.t0 > KEYCARD.T) KEYCARD.up = null; return !!KEYCARD.up && !KEYCARD.up.hid; }   // (v275h,
// D1947: a card hidden by driving is not „up” — the feed's lines and the easy question do not wait behind what nobody sees)
function keyCardTwoUp() { const U = KEYCARD.two; if (U && performance.now() - U.t0 > KEYCARD.T) KEYCARD.two = null; return !!KEYCARD.two; }
function keyCardOff(why) { if (KEYCARD.up) KEYCARD.last = { why, t: performance.now() - KEYCARD.up.t0 }; KEYCARD.up = null; KEYCARD.two = null; }
function keyCardOpen() { return !keyCardMapa() && (keyCardUp() || keyCardTwoUp()); }   // (view_menu.js: Esc puts it away first; v276e, D2134: under the whole map — the map first)
function keyCardWhen() {   // why there is no card now ('' — the game is in view, the first time): the page, the start screen, the flight
  const q = typeof location === 'object' && location ? location.search || '' : '';
  if (/[?&](test|scena)\b/.test(q) || (typeof TITLE === 'object' && !TITLE)) return 'page';   // (no start screen on this page: the network page)
  if (typeof TITLE !== 'object') return 'loading';   // (the game's first frames can come before view_title.js has run — the Nucbox probe: never latch then)
  if (typeof window === 'object' && window && window.FURKI_LADUJ && window.FURKI_LADUJ.done === false) return 'loading';   // (v270 merge: nor before the
  // last script — the phone's list wraps keyCardRows at view_mobui.js's rank, after view_title.js and the flight; the zmobile probe saw the card latch
  // between them with the keyboard's rows; the modules' rows past view_title.js — the console's, Oko's, the editor's — had the same gap)
  if (TITLE.shown || (typeof window !== 'undefined' && window.ATTRACT)) return 'title'; if (typeof INTRO === 'object' && INTRO.st) return 'flight';
  return VP() === W.players[0] ? '' : 'half'; }
function keyCardBoard() { const M = typeof MAPCAP === 'object' && MAPCAP ? MAPCAP : {};   // (what the board has: the registry, map_registry.js)
  return { jobs: !!(M.jobs && typeof JOBS === 'object' && JOBS.on), taxi: !!(M.taxi && typeof TAXI === 'object' && TAXI.on), beach: !!M.beach,
    bron: typeof BRON === 'object' && BRON.on && !!M.city }; }   // M2 (D567): the new weapons lie in a city board's crates
function keyCardDim(U, P) {   // v273g (D1686): the card's own alpha for this frame — moveA while the viewer's car moves faster than moveV, 1 standing
  // or on foot, eased by dimK a frame (no flicker at a stop); the newcomer's probe drove 30 s with the car hidden under the card
  const V = P && !P.foot ? P.car : null, moving = !!(V && V.st && Math.abs(V.st.v) > KEYCARD.moveV);
  if (KEYHIDE.on) return keyCardHide(U, moving);
  const want = moving ? KEYCARD.moveA : 1; U.dim = U.dim == null ? want : U.dim + (want - U.dim) * KEYCARD.dimK; return U.dim; }
// v275h (D1947, the newcomer's audit D1920 item 7: at 0.28–0.71 the card was unreadable AND still on the car): driving it goes — gone within KEYHIDE.T ms
// of moving — and comes back when the car stands or you walk; while it is gone its 30 s stand still (up to KEYHIDE.max ms in all: a driver who never
// stops still sees it once he does), and Esc → JAK GRAĆ brings the whole list any time. KEYHIDE.on false: D1686's dimming, as v275.
const KEYHIDE = { on: true, T: 2000, back: 300, max: 120000 };
function keyCardHide(U, moving) {   // → the card's alpha: 1 → 0 over KEYHIDE.T ms of moving, 0 → 1 over KEYHIDE.back ms standing; U.hid while gone
  const now = performance.now(), dt = U.hidAt != null ? Math.min(250, Math.max(0, now - U.hidAt)) : 0; U.hidAt = now;
  const a0 = U.dim == null ? 1 : U.dim, a = moving ? a0 - dt / KEYHIDE.T : a0 + dt / KEYHIDE.back; U.dim = Math.max(0, Math.min(1, a));
  U.hid = U.dim <= 0.01; if (U.hid && (U.held || 0) < KEYHIDE.max) { U.t0 += dt; U.held = (U.held || 0) + dt; } return U.dim; }
function keyCardBox(c, head, rows, extra, foot, age, dim = 1) {   // draws a card (a heading, [key, what] rows, a yellow line, a grey foot) → its box
  const { Wd, Hd } = c; g.save();
  const hp = typeof ukladPx === 'function' ? ukladPx : Number, lo = hp(8), flo = hp(0);   // v274j (D1830): a phone's floor — 13 CSS px, never shrunk under it
  const size = (fs) => { const f = (w, k = 1) => `${w} ${Math.round(Math.max(flo, fs * k))}px "Space Grotesk", Inter, sans-serif`, m = (font, s) => { g.font = font; return g.measureText(s).width; };
    const kw = Math.max(...rows.map((r) => m(f(700), r[0]))), dw = Math.max(...rows.map((r) => m(f(500), r[1]))), lh = Math.round(fs * 1.42);
    const need = Math.max(kw + fs * 1.6 + dw, m(f(700, 1.05), head), extra ? m(f(600), extra) : 0, m(f(500, 0.8), foot)) + fs * 2;
    return { fs, f, m, kw, lh, pad: fs, need, h: lh * (rows.length + (extra ? 3.4 : 2.4)) + fs * 1.6 }; };
  let S = size(hp(Math.round(Math.max(10 * msgPx(), Math.min(Wd / 46, Hd / 24)))));
  const R = keyCardRoom(c, S), k = Math.min(1, R.w / S.need, ((R.y1 != null ? R.y1 : Hd - 8) - R.y) / S.h);   // (D2156: R.y1 — the room's bottom)   // (a phone: the card under the speedometer's column, else beside it)
  if (k < 1) S = size(Math.max(lo, Math.floor(S.fs * k)));   // (a narrow phone: the card's font shrinks to fit — on a phone down to its floor only)
  const stack = S.need > R.w + 0.5;   // v274j: still too wide at the floor (upright) — each row in two lines: the key, its words wrapped under it
  const { fs, f, kw, pad } = S; let { lh } = S, L = null, h = S.h, w = Math.min(R.w, S.need);
  if (stack) { w = R.w; const tw = w - 2 * pad, wr = (font, t, mw) => { const out = []; let cur = '';
      for (const q of String(t).split(' ')) { const u = cur ? cur + ' ' + q : q; if (cur && S.m(font, u) > mw) { out.push(cur); cur = q; } else cur = u; } if (cur) out.push(cur); return out; };
    lh = Math.round(fs * 1.3); L = [[wr(f(700, 1.05), head, tw), f(700, 1.05), '#ffb347']];
    for (const [kk, d] of rows) { if (R.pion && S.m(f(700), kk) + fs * 0.8 + S.m(f(500), d) <= tw) { L.push([[kk], f(700), '#ffe1a8', 0, 0, d]); continue; }   // (v280f:
      L.push([wr(f(700), kk, tw), f(700), '#ffe1a8']); L.push([wr(f(500), d, tw - fs), f(500), '#e8d6b8', fs]); }   // upright a row that fits stays on one line)
    if (extra) L.push([wr(f(600), extra, tw), f(600), '#ffd24a', 0, 0.4]); L.push([wr(f(500, 0.8), foot, tw), f(500, 0.8), '#b89a74', 0, 0.3]);
    h = L.reduce((a, q) => a + q[0].length * lh + (q[4] || 0) * lh, 0) + pad * 1.6; }
  const x = R.x != null ? R.x : R.x0 != null ? R.x0 + (R.w - w) / 2 : (Wd - w) / 2;
  const y = R.pion ? keyPionY(R.pion, h) : R.y1 != null ? Math.max(8, Math.min(R.low ? Math.max(R.y, R.y1 - h) : R.y, Hd - 8 - h))   // (D2156: low — down at the bar; too tall for the room: on the screen)
    : Math.max(R.y, Math.min((Hd - h) * 0.42, Hd - 8 - h));
  g.globalAlpha = Math.max(0, Math.min(1, age / 200, (KEYCARD.T - age) / KEYCARD.fade)) * dim;
  g.fillStyle = 'rgba(14,9,5,0.9)'; g.fillRect(x, y, w, h); g.strokeStyle = '#ffb347'; g.lineWidth = Math.max(2, fs / 9); g.strokeRect(x, y, w, h);
  g.textBaseline = 'middle'; g.textAlign = 'left';
  if (stack) { let yy = y + pad * 0.8 + lh / 2; for (const [ls, font, col, ind, gap, two] of L) { yy += (gap || 0) * lh; g.font = font; g.fillStyle = col;
      if (two) { g.fillText(ls[0], x + pad, yy); const kx = x + pad + g.measureText(ls[0]).width + fs * 0.8; g.font = f(500); g.fillStyle = '#e8d6b8'; g.fillText(two, kx, yy); yy += lh; continue; }
      for (const t of ls) { g.fillText(t, x + pad + (ind || 0), yy); yy += lh; } } }
  else { g.fillStyle = '#ffb347'; g.font = f(700, 1.05); g.fillText(head, x + pad, y + pad * 0.6 + lh / 2);
    rows.forEach(([kk, d], i) => { const ry = y + pad * 0.6 + lh * (i + 1.5); g.font = f(700); g.fillStyle = '#ffe1a8'; g.fillText(kk, x + pad, ry);
      g.font = f(500); g.fillStyle = '#e8d6b8'; g.fillText(d, x + pad + kw + fs * 1.6, ry); });
    let ny = y + pad * 0.6 + lh * (rows.length + 1.8); if (extra) { g.font = f(600); g.fillStyle = '#ffd24a'; g.fillText(extra, x + pad, ny); ny += lh; }
    g.font = f(500, 0.8); g.fillStyle = '#b89a74'; g.fillText(foot, x + pad, ny); }
  g.fillStyle = '#ffb347'; g.fillRect(x, y + h - 4, w * Math.max(0, 1 - age / KEYCARD.T), 4);   // (its time running out)
  g.restore(); return { x, y, w, h, fs, stack }; }
// v276g (D2156; the newcomer's audit 30.12 item 1: the card lay on your car for its first 20–30 s — on a phone it filled the screen, the uncle's drawer
// showing through): the card lies BESIDE the car — under it (above the bottom bar, left of the corner map; a phone: between the stick and the buttons,
// KEYDOL.mobW of the width), over it when there is more room there; its font fits that room. A phone's card has its first KEYDOL.mob rows in their
// short words (up to the first „ — ” / „ · ”) and no nudge. Driving hides it (D1947) — and then it is gone for good (Esc → JAK GRAĆ has them all).
// KEYDOL.on false: as v276e.
const KEYDOL = { on: true, mob: 3, mobW: 0.46, m: 0.6, mpx: 0.03, gap: 10, minH: 90 };   // (m: b round the car, at most mpx of the screen's height)
function keyCarBox(c) {   // the viewer's car (or you on foot) on the screen → { x, y, w, h } (canvas px), with a margin round it (KEYDOL.m, mpx)
  const P = typeof VP === 'function' ? VP() : null, at = P && typeof posOf === 'function' ? posOf(W, P) : null, sc = c.sc || Math.min(c.Wd, c.Hd) / 12, V = P && !P.foot ? P.car : null;
  const mx = at && typeof c.X === 'function' ? c.X(at.x) : c.Wd / 2, my = at && typeof c.Y === 'function' ? c.Y(at.y) : c.Hd / 2;
  const r = (V && V.t ? Math.max(V.t.L || 1, V.t.W || 0.5) : 0.4) / 2 * sc + Math.min(KEYDOL.m * sc, KEYDOL.mpx * c.Hd); return { x: mx - r, y: my - r, w: 2 * r, h: 2 * r }; }
function keyDolRoom(c, S) {   // pure-ish: where the card may lie beside the car → { x (null: centred in [x0, x1]), x0, x1, y, y1, low } (the bigger of under / over)
  const { Wd, Hd } = c, gap = KEYDOL.gap, car = keyCarBox(c), mob = typeof ukladMob === 'function' && ukladMob();
  const bar = typeof dolBox === 'function' ? dolBox(c, 'bar') : null, mini = typeof hudMini === 'function' ? hudMini(c) : null;
  const top = Math.max(8, ...['cel', 'tryb', 'karta'].map((k) => (typeof ukladBox === 'function' && ukladBox(k) ? ukladBox(k).y + ukladBox(k).h + gap : 0)));
  const pion = mob && KEYPION.on ? keyMobTop() : null;   // (v280f, D2352: upright — over the buttons and the stick's ring, the whole width)
  const lo = { y: car.y + car.h + gap, y1: pion != null ? Math.min(pion, Hd) - gap : (bar && !mob ? bar.y : Hd) - 8, low: true }, hi = { y: top, y1: car.y - gap, low: false };
  const R = hi.y1 - hi.y > lo.y1 - lo.y && lo.y1 - lo.y < KEYDOL.minH * (mob ? 1 : 2) ? hi : lo;
  if (pion != null) { const st = typeof UKLAD === 'object' && UKLAD.frame ? UKLAD.frame.stan : null;
    const ML = MOBUI.lay, d = MOBUI.el && MOBUI.el.szuf, r = d && MOBUI.S && MOBUI.S.open && d.getBoundingClientRect ? d.getBoundingClientRect() : null;
    const dom = [ML.bar, ML.mini, r && r.height > 0 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null].filter(Boolean).map(mobuiCv);   // (the page's bar, map, open drawer)
    const hp = { ...hi, y: Math.max(hi.y, ...[st && st.mini, st && st.prawa, ...dom].filter(Boolean).map((b) => b.y + b.h + gap)) };
    return { ...lo, x0: 8, x1: Wd - 8, w: Wd - 16, pion: { lo, hp, cap: lo.y1 } }; }   // (keyCardBox picks by the card's real height: keyPionY)
  let x0 = 8, x1 = Wd - 8; if (mob) { const w = Wd * KEYDOL.mobW; x0 = (Wd - w) / 2; x1 = x0 + w; const S = keyMobSide(); if (S && S[1] - S[0] > w) [x0, x1] = S; }
  else if (mini && mini.y < R.y1 && mini.y + mini.h > R.y && mini.x > Wd / 2) x1 = mini.x - 8;   // (the corner map beside that room)
  return { ...R, x0, x1, w: x1 - x0 }; }
// v280f (D2352; the newcomer's audit 31.12 P1-1: upright the card lay under the right-hand buttons — ◀, NITRO, RĘCZNY, WYJDŹ, STRZAŁ — the ends of its
// rows hidden): on a phone held upright the card's room is the whole width ABOVE the buttons' cluster and the stick's ring (under the car, else over
// it), never beside them. KEYPION.on false: as v280
const KEYPION = { on: true };
function keyPionY(P, h) {   // pure: upright — the card's top: at the bottom of the room under the car when it fits there, else at the top of the room over the car
  // (under the page's bar, the corner map, its column and the open drawer); fits neither: from there down over the car, never past cap (the buttons)
  if (P.lo.y1 - P.lo.y >= h) return P.lo.y1 - h; if (P.hp.y1 - P.hp.y >= h) return P.hp.y; return Math.max(8, Math.min(P.hp.y, P.cap - h)); }
function keyMobTop() {   // a phone held upright: the top (canvas px) of the buttons' cluster and of the stick's ring (view_mobui.js layout); else null
  const L = typeof MOBUI === 'object' && MOBUI ? MOBUI.lay : null; if (!L || L.land || !L.cluster || !L.rest || typeof mobuiCv !== 'function') return null;
  return Math.min(mobuiCv(L.cluster).y, mobuiCv({ x: 0, y: L.rest.y - L.R, w: 0, h: 0 }).y); }
function keyMobSide() {   // a phone: [left, right] canvas px between the stick's ring and the buttons (view_mobui.js layout), or null
  const L = typeof MOBUI === 'object' && MOBUI ? MOBUI.lay : null; if (!L || !L.rest || !L.btn || typeof mobuiCv !== 'function') return null;
  const B = Object.values(L.btn).filter((b) => b && b.w > 0).map(mobuiCv); if (!B.length) return null;
  return [mobuiCv({ x: L.rest.x + L.R, y: 0, w: 0, h: 0 }).x + KEYDOL.gap, Math.min(...B.map((b) => b.x)) - KEYDOL.gap]; }
function keyMobRows(rows) {   // pure: a phone's card rows — the first KEYDOL.mob, each its short words (the stick's: what it does in a car — you start in one)
  return rows.slice(0, KEYDOL.mob).map((r) => Object.assign(/^gałka/.test(r[0]) ? ['gałka', 'w górę gaz, w bok skręt, w dół hamulec']
    : [r[0], String(r[1]).split(/ — | · /)[0]], { id: r.id, karta: r.karta })); }
function keyCardRoom(c, S) {   // v274j (D1830, D1816 item 7): where the card may lie → { x (null: centred), y (its top at least), w }; a phone: clear of the
  // right column (the speedometer, NITRO: view_uklad.js) — under it when the card fits under it, else beside it; elsewhere as before
  if (KEYDOL.on) return keyDolRoom(c, S);   // v276g (D2156): beside the car (v280f: S — the card's height, upright on a phone)
  const { Wd, Hd } = c, all = { x: null, y: 8, w: Wd - 16 }, mob = typeof ukladMob === 'function' && ukladMob();
  const st = mob && typeof UKLAD === 'object' && UKLAD.frame && UKLAD.frame.stan, P = st && st.prawa; if (!P) return all;
  const w = Math.min(Wd - 16, S.need), x = (Wd - w) / 2, yb = P.y + P.h + 8, y = Math.max(8, (Hd - S.h) * 0.42);
  if (x + w <= P.x - 8 || y >= yb) return all; if (yb + S.h <= Hd - 8) return { x: null, y: yb, w: Wd - 16 };
  return { x: 8, y: 8, w: Math.max(120, P.x - 16) }; }
const KEYFOOT = 'Esc albo klik zamyka · wszystkie klawisze: Esc → JAK GRAĆ', KEYFOOTMOB = 'dotknij, by zamknąć · wszystko: MENU → JAK GRAĆ';
const keyPadHead = () => (typeof padhPad === 'function' && padhPad() && typeof PADV === 'object' && PADV.wrapped ? `JAK GRAĆ — PAD (${typeof PAD === 'object' && PAD.fam === 'ps' ? 'PlayStation' : 'Xbox'})` : null);   // v285f
// (D3002): the hands on a pad — the list is the pad's (view_padhint.js padKlawWrap, once it has wrapped keyCardRows), its heading says so
const keyHead = () => keyPadHead() || (typeof MOB === 'object' && MOB && MOB.on ? 'JAK GRAĆ — PRZYCISKI' : 'JAK GRAĆ — KLAWISZE');   // v276e (D2135): a phone has buttons, not keys
const keyFoot = () => (typeof MOB === 'object' && MOB && MOB.on ? KEYFOOTMOB : KEYFOOT);   // (a phone has no Esc: its MENU button)
const keyCardMapa = () => typeof SAMMAPA === 'object' && SAMMAPA.on && typeof MAPA === 'object' && !!MAPA && !!MAPA.open;   // v276e (D2134, view_nauka.js SAMMAPA)
function drawKeyCard(c) {   // view_hud.js drawOverlays, near the end: arm it the first time the game is in view, draw it while it is up
  const two = typeof SPLIT === 'object' && !!SPLIT && !!SPLIT.on;   // U-51: the second player came — the card with both players' keys, each half its column
  if (two && !KEYCARD.splitWas && klawDwoje().length && keyCardWhen() !== 'page') KEYCARD.two = { t0: performance.now() }; KEYCARD.splitWas = two;
  if (!two) KEYCARD.two = null;
  if (keyCardTwoUp()) { const P = VP(), i = P === W.players[0] ? 1 : 2, R = klawDwoje(), U = KEYCARD.two;
    U.box = keyCardBox(c, i === 1 ? 'TY — LEWA POŁOWA' : 'DRUGI GRACZ — PRAWA POŁOWA', R.map((r) => [r[i], r[0]]), null, KEYFOOT, performance.now() - U.t0, keyCardDim(U, P)); return; }
  if (!KEYCARD.up && !KEYCARD.done) { const why = keyCardWhen(); if (why === 'page') { KEYCARD.done = true; return; } if (why) return;
    KEYCARD.done = true; if (keyCardStore()) return; keyCardStore(true); const o = keyCardBoard(), N = keyCardNudges(o);
    const R1 = keyCardShort(keyCardRows(o)), mobK = KEYDOL.on && typeof MOB === 'object' && !!MOB && !!MOB.on, R0 = mobK ? keyMobRows(R1) : R1;   // (D2156: a phone's 3)
    const rows = typeof napis === 'function' ? R0.map(([k, d]) => [k, napis(d)]) : R0;   // zui4 (D1053, U-14): no „(Z382)” on the card
    KEYCARD.up = { t0: performance.now(), rows, nudge: mobK ? null : N[Math.floor(Math.random() * N.length)] }; }
  if (KEYCARD.up && performance.now() - KEYCARD.up.t0 > KEYCARD.T) KEYCARD.up = null; if (!KEYCARD.up || VP() !== W.players[0]) return; const U = KEYCARD.up;
  if (keyCardMapa()) return;   // v276e (D2134): the whole map (M) is open — the card is not drawn over it (and Esc closes the map, not the card)
  const dim = keyCardDim(U, VP()); if (KEYDOL.on && U.hid) { keyCardOff('jazda'); return; }   // v276g (D2156): hidden by driving — gone for good
  U.box = keyCardBox(c, keyHead(), U.rows, U.nudge, keyFoot(), performance.now() - U.t0, dim); }   // (the probes and the test read where it went)
// JAK GRAĆ (the start screen's and the Esc menu's, view_title.js / view_menu.js): the whole list, two columns where the screen is wide; ↑ ↓ scroll
function klawDraw(c, CW, CH, top, st, rows = keyCardRows(keyCardBoard()), hint = 'ENTER ALBO ESC — WRÓĆ') {   // → the rows drawn; st.box: the list's box
  const fs = Math.max(13, Math.min(28, Math.round(CH / 50))), pad = fs, cols = CW > CH * 1.2 ? 2 : 1, cw = (CW - pad * (cols + 1)) / cols;
  const kf = `700 ${fs}px Inter, sans-serif`, bf = `500 ${fs}px Inter, sans-serif`, y0 = Math.max(top - fs * 2, CH * 0.12), y1 = CH - fs * 4.5;
  const wrap = (t, w) => { c.font = bf; const out = []; let line = '';   // (words in lines no wider than w)
    for (const wd of String(t).split(' ')) { const tr = line ? line + ' ' + wd : wd; if (line && c.measureText(tr).width > w) { out.push(line); line = wd; } else line = tr; }
    if (line) out.push(line); return out; };
  rows = klawOrder(rows); st.top = Math.max(0, Math.min(Math.max(0, rows.length - 1), st.top | 0)); c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(14,10,8,0.84)'; c.fillRect(pad / 2, y0 - fs * 2.2, CW - pad, y1 - y0 + fs * 3.4); st.box = { x: pad / 2, y: y0 - fs * 2.2, w: CW - pad, h: y1 - y0 + fs * 3.4 };
  c.font = `800 ${Math.round(fs * 1.05)}px Inter, sans-serif`; c.fillStyle = '#ffb347'; c.fillText(keyPadHead() || 'JAK GRAĆ — KLAWISZE', pad, y0 - fs * 0.7);
  let col = 0, y = y0 + fs, n = 0; c.font = kf; const kw = Math.min(cw * 0.42, Math.max(...rows.map((r) => c.measureText(r[0]).width), 0) + fs);
  for (const r of rows.slice(st.top)) { c.font = bf; const L = wrap(r[1], cw - kw - fs * 0.5), h = L.length * fs * 1.3 + fs * 0.45;
    if (y + h > y1) { if (++col >= cols) break; y = y0 + fs; } const x = pad + col * (cw + pad);
    c.font = kf; c.fillStyle = '#ffd896'; c.fillText(r[0], x, y); c.font = bf; c.fillStyle = '#f3e6cc'; L.forEach((s, i) => c.fillText(s, x + kw, y + i * fs * 1.3)); y += h; n++; }
  st.more = st.top + n < rows.length; c.fillStyle = '#ff9a3a'; c.textAlign = 'center';
  const h2 = `${st.more || st.top ? '↑ ↓ więcej · ' : ''}${hint}`; let hs = fs;
  for (; hs > 11; hs--) { c.font = `700 ${hs}px Inter, sans-serif`; if (c.measureText(h2).width <= CW - pad * 2) break; }
  c.font = `700 ${hs}px Inter, sans-serif`; c.fillText(h2, CW / 2, y1 + fs * 1.6); c.restore(); return n; }
if (typeof addEventListener === 'function' && typeof document === 'object') {   // Esc or a click or a touch puts it away — not a game key (zmenu, U-43)
  const off = (e) => { const U = KEYCARD.up || KEYCARD.two; if (!U || e.repeat || performance.now() - U.t0 < KEYCARD.guard || keyCardMapa()) return;
    if (e.type === 'keydown' && e.code !== 'Escape') return; keyCardOff(e.type === 'keydown' ? 'esc' : 'dotyk'); };
  addEventListener('keydown', off, true); addEventListener('pointerdown', off, true); }
// A1-lite (v238): this module's draw layers — `function layer_RANK_name(R)` / `hud_RANK_name(c)`, found by render.js in rank order
function hud_2500_keycard(c) { drawKeyCard(c); }   // Z260: the keys at the first hand-over, once per browser
