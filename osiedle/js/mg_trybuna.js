// @furki rank=2108 core
// @furki export=TGLOS,glosGate,glosHear,glosAuto
// @furki switch=TRYBGLOS url=trybglos default=on z=Z310 d=D3019 v=v285g — TRYBGLOS=0: the stand silent as v281 (D416: a spectator reads the chat only;
// @furki switch=TRYBGLOS — no „głos z trybuny”, no stand lines of the game master)
// furki — v285g (Z310/Z311; docs/AGENTOWE-FURKI.md v2 §15 „Widzowie mają własny czat trybuny, który MG czyta i komentuje, ale nie traktuje jako
// intencji”; the main session's D3019, to Michał's veto). A spectator's line is a „głos z trybuny”: the host takes it (session.mjs 'krzyk',
// view_trybglos.js czatZTrybuny) at most once per TGLOS.per ms a spectator and TGLOS.room lines per TGLOS.okno ms for the whole room (glosGate —
// the host's clock, never the world's), shows it to everyone as a chat line of its own kind ('widz', CZAT.who) — the players read it, they
// never answer it by a key — and hands it to the automat here (glosHear). The game master may answer the stand with ONE line of his persona's
// new pool 'trybuna' (mocking the stands: they watch, they do not play), at most one per TGLOS.odp s, through the tape (mg.say k 'trybuna' — a
// replay says the same words without the spectators). A stand line is NEVER an intent: it never reaches mgHear (the players' inbox: swears,
// jokes, powers, cards, polls, „/wymyśl”, the host's model) — the spectators do not vote (AGENTOWE §7) and do not command.
const TGLOS = { on: CITYSW('trybglos', typeof FURKI_TRYBGLOS !== 'undefined' ? FURKI_TRYBGLOS : true), per: 20000, room: 3, okno: 60000, odp: 25, inbox: 4 };   // (ms, ms, s)
const GLOSLINIE = {   // the personas' answers to the stand (no {nick}: a spectator has no seat; no group of people insulted — v285g_mg_test G1)
  wujek: ['Trybuna się odzywa! Kurwa, siedzicie na dupie z chipsami i jeszcze macie zdanie? Wsiadajcie do auta, to pogadamy.',
    'Słyszę cię, kibicu. Wujek odpowie tak: kto nie gra, ten pierdoli. A ty pierdolisz.',
    'Głos z trybuny! Jak zawsze najmądrzejszy ten, co nie trzyma kierownicy.',
    'Widzowie, wujek was kocha. Jak hemoroidy — siedzicie i swędzicie.',
    'Trybuna radzi, trybuna wie. A gdzie twoje auto, mądralo? Na trybunie się nie przejeżdża ludzi.',
    'Kibic coś krzyczy. Spokojnie, wujek nie słucha ludzi, którzy płacą za bilet, żeby patrzeć, jak inni się zabijają.',
    'Ej, trybuna! Mniej gadania, więcej oklasków. Albo wypierdalać z sektora.',
    'Wujek ma dla trybuny jedną radę: siedźcie cicho, bo zaraz kogoś rozjadą i nie usłyszycie chrupnięcia.'],
  soltys: ['Uwaga, uwaga! Komunikat dla trybuny: kto krzyczy, ten jutro kopie rowy. Bez łopaty.',
    'Sołtys przypomina widzom: trybuna to nie zebranie wiejskie. Wniosków z sektora nie przyjmujemy.',
    'Uwaga! Ktoś z trybuny się mądrzy. Sołectwo dziękuje i ma to w dupie.',
    'Komunikat: widzowie proszeni są o niekarmienie zawodników i niepierdolenie przez megafon.',
    'Uwaga, uwaga! Trybuna płaci podatek od gadania. Sołtys właśnie podniósł stawkę.',
    'Sołtys słyszy trybunę. Sołtys też kiedyś krzyczał z płotu. Potem został sołtysem i przestał.',
    'Komunikat sołectwa: z trybuny się patrzy, nie rządzi. Rządzi sołtys. I kiełbasa.',
    'Uwaga! Najgłośniejszy widz dostaje zaszczytną funkcję: sprzątanie po meczu. Gratulujemy.'],
  zbyszek: ['A z trybun dochodzą do nas głosy! Proszę państwa, kibice znowu wiedzą lepiej niż zawodnicy. Klasyka gatunku!',
    'Radio Zatoka, łączymy się z sektorem: ktoś krzyczy. Treść nieistotna, poziom intelektualny — jak zwykle.',
    'Trybuna szaleje! Szkoda tylko, że z trybuny jeszcze nikt nikogo nie przejechał. Na razie same słowa.',
    'Kibic w trzecim rzędzie ma uwagi. Panie kibicu, mikrofon jest mój, pan ma chipsy.',
    'Proszę państwa, głos z trybuny! Tak, tak, każdy jest trenerem, dopóki nie musi wsiąść do auta.',
    'Słyszymy doping! Albo obelgi. Na tej wysokości to jedno i to samo.',
    'Sektor gości się ożywia! Redakcja przypomina: kto rzuci w boisko butelką, ten jest na antenie.',
    'Trybuna komentuje komentatora. Proszę państwa, to już jest metakurwa, a nie sport.'],
  kuzyn: ['Trybuna coś mówi! Nie słucham. Albo słucham. Rzucę monetą.',
    'Ej, widzu! Losuję, czy cię posłuchać. Wypadło: nie. Następnym razem też nie.',
    'Głos z trybuny! Fajnie. Kuzyn dał ci punkt. Zaraz go zabierze, bo tak.',
    'Słyszę kibica. Mam pomysł: zamienię cię w krowę. Nie mogę? Kurwa, szkoda.',
    'Trybuna, jesteście jak kostka do gry: dużo hałasu i zawsze nie to, co trzeba.',
    'Kuzyn odpowiada widzom chaosem: tak, nie, może, banan.',
    'Kibicu, twój okrzyk trafił do kosza. Kosz się pali. Nie ja podpaliłem. Chyba.',
    'Z trybuny krzyczą! Kuzyn krzyczy z powrotem: AAAA! No, teraz jesteśmy kwita.'] };
function glosGate(now = () => 0) {   // the host's limits (its clock in ms): ok(key, k) → { ok, why }; key — the spectator's link, k — his own counter
  const G = { last: new WeakMap(), kk: new WeakMap(), room: [] };
  G.ok = (key, k) => { if (!TGLOS.on) return { ok: false, why: 'wyłączone' }; if (!key || typeof key !== 'object') return { ok: false, why: 'kto?' }; const t = now();
    if (k != null && (!Number.isSafeInteger(k) || k <= (G.kk.get(key) || 0))) return { ok: false, why: 'powtórka' };   // (a packet sent twice: once)
    const l = G.last.get(key); if (l != null && t - l < TGLOS.per) return { ok: false, why: `za szybko — jeden okrzyk na ${Math.round(TGLOS.per / 1000)} s` };
    G.room = G.room.filter((x) => t - x < TGLOS.okno); if (G.room.length >= TGLOS.room) return { ok: false, why: `trybuna ma już ${TGLOS.room} okrzyki na minutę — poczekaj` };
    G.last.set(key, t); G.room.push(t); if (k != null) G.kk.set(key, k); return { ok: true, why: '' }; };
  return G; }
function glosHear(W, L) {   // the host's view: a stand line taken — for the automat's next look (beside the world, mg_auto.js MGAUTO; never its inbox)
  if (!TGLOS.on || !MG.on || !W || !L || L.who !== 'widz') return; const A = mgAutoOf(W), Q = A.tryb || (A.tryb = []); if (Q.length < TGLOS.inbox) Q.push(L.n); }
function glosAuto(W, A, play, telling) {   // mg_auto.js mgAutoStep: one answer to the stand at most per TGLOS.odp s, in a quiet moment — else the lines are dropped
  if (!TGLOS.on || !A.tryb || !A.tryb.length) return; A.tryb.length = 0;
  if (telling() || (W.poll && W.poll.st === 'open') || W.cycle - (A.trybAt != null ? A.trybAt : -1e9) < TGLOS.odp * MG.cps) return;
  if (play('mg.say', { k: 'trybuna', i: mgRnd(W, A, 64) })) A.trybAt = W.cycle; }
if (TGLOS.on) {
  if (!CZAT.who.includes('widz')) CZAT.who.push('widz');   // (czat.js: a line's sender kind — an older page shows it as 'sys')
  if (!MG.kinds.includes('trybuna')) MG.kinds.push('trybuna');   // (mg.js mg.say: appended — a recorded tape plays as before)
  for (const id of Object.keys(PERSONY)) PERSONY[id].linie.trybuna = (GLOSLINIE[id] || GLOSLINIE.wujek).slice(); }
