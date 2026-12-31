// @furki rank=1887 view
// furki — zpamiec (D1398–D1400; OWN): what you SEE of Z416's stand, Z417's phone jobs and Z418's memory — in the places that already are, no
// new panel in the game: the one score table gets „★N” by a name (view_bots.js botRows: odzStar), the Esc menu a block TRYBUNA under its lines
// (every player of the game and his badges — view_menu.js menuDraw: odzMenu), the start screen's top ten keeps the run's badges with its row
// (view_scores.js runSave / topFill: the session's end), the spectator's stand its column (multiplayer/trybuna_page.mjs). The phone's offer is
// an SMS on the phone and the jobs' bar (jobs.js jobHint); the shopkeeper's and the district's words come in the feed. JAK GRAĆ → CO JEST W GRZE
// has a row for each. View layer only: never writes W.
function odzStar(W, id) { const n = typeof odzLista === 'function' && W ? odzLista(W, id).length : 0; return n ? ` ★${n}` : ''; }   // the score table's mark
// v276e (D2132; the newcomer's audit 30.12 on the published page: the Esc menu said „GRACZ 0: NIEUCHWYTNY”): a player with no nickname, alone in
// the game, is „Ty”, never the code's „gracz 0” (mg.js mgNick's fallback); a named one as he is. ODZTY.on false: as v275
const ODZTY = { on: true };
const odzTy = (r) => (ODZTY.on && /^gracz \d+$/.test(r.nick) && W.players.filter((Q) => !Q.bot).length === 1 ? { ...r, nick: 'Ty' } : r);   // (alone: it is he)
function odzMenu(c, CW, y, f, u) {   // view_menu.js (u: its pixel font's unit): the block TRYBUNA under the menu's lines — nothing when nobody has a badge yet
  if (typeof odzTrybuna !== 'function' || typeof W !== 'object' || !W) return 0; const R = odzTrybuna(W).filter((r) => r.odz.length).slice(0, 4).map(odzTy); if (!R.length) return 0;
  if (u && typeof menuPx === 'function' && typeof menuFit === 'function') {   // (v272: zdrobne's Z474 — the Esc menu draws only the start screen's pixel font)
    const L = R.map((r) => `${r.nick}: ${r.odz.join(' · ')}`), k = menuFit(['TRYBUNA — ODZNAKI TEJ SESJI', ...L], u, CW * 0.92);
    menuPx(c, 'TRYBUNA — ODZNAKI TEJ SESJI', CW / 2, y, k, '#ffd24a'); L.forEach((s, i) => menuPx(c, s, CW / 2, y + (i + 1) * k * 10, k, '#e8dcc4')); return R.length; }
  c.save(); c.textAlign = 'center'; c.font = `800 ${Math.round(f * 0.62)}px Inter, sans-serif`; c.fillStyle = '#ffd24a'; c.fillText('TRYBUNA — ODZNAKI TEJ SESJI', CW / 2, y);
  c.font = `500 ${Math.round(f * 0.56)}px Inter, sans-serif`; c.fillStyle = '#e8dcc4';
  R.forEach((r, i) => c.fillText(`${r.nick}: ${r.odz.join(' · ')}`, CW / 2, y + (i + 1) * f * 0.78, CW * 0.92)); c.restore(); return R.length; }
const odzRun = (W, P) => (typeof odzLista === 'function' && W && P ? odzLista(W, P.id).map((b) => ODZNAKA[b].napis).slice(0, 6) : []);   // (view_scores.js: the run's row)
function jak_2400_trybuna_odznak() {   // JAK GRAĆ → CO JEST W GRZE (view_title.js)
  if (typeof KRONIKA !== 'object' || !KRONIKA.on) return null;
  return { t: 'Trybuna odznak', d: 'odznaki z prawdziwych wyczynów („Pogromca emerytów”, „Kierowca autobusu z piekła”, „Postrach osiedlowych sklepików”…) widzą wszyscy: '
    + '★ przy nicku w tabeli wyników, TRYBUNA w menu Esc, Twoja dziesiątka na ekranie startowym, trybuna widza (scenka „trybuna-odznaki”)' }; }
function jak_2401_telefon() {
  if (typeof TEL !== 'object' || !TEL.on || !MAPCAP.jobs) return null;
  return { t: 'Telefon od wujka', d: 'co parę minut SMS: kuzyn ma paczkę — wsiądź w dowolne auto i K, dalej jak zwykłe zlecenie (pierścień, strzałka GPS, kasa); '
    + 'wujek komentuje SMS-em, jak poszło (scenka „telefon-wujka”)' }; }
function jak_2402_sklepikarz() {
  if (typeof SKLEP !== 'object' || !SKLEP.on || !MAPCAP.city) return null;
  return { t: 'Sklepikarz pamięta', d: 'stań pieszo w drzwiach sklepu (KEBAB, PIEKARNIA, APTEKA…) — kupisz coś na zdrowie; z bronią i spacją — napad, kasa i gwiazdki; '
    + 'auto w witrynie też zapamięta — potem nic nie sprzeda i dzwoni na policję (scenka „sklepikarz”)' }; }
function jak_2403_gang() {
  if (typeof GANG !== 'object' || !GANG.on || !MAPCAP.city) return null;
  return { t: 'Rewanż dzielnicy', d: 'zabij dwóch dresiarzy z jednej dzielnicy — po chwili ich koledzy przyjadą po Ciebie dwoma autami; przetrwaj albo rozjedź ekipę '
    + '(odznaka „Wróg dzielnicy”; scenka „gang-rewanz”)' }; }
