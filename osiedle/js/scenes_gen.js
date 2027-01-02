// @furki rank=2018 view
// furki — Z321 (z321, D464–D468; PLAN-RAMY §3 pt 7: a feature's own scenes file): „scen-gen” — the game master MAKES UP a scenario, without any
// network: the model is a mock in this page (mg_model.js mgmMock — a little picker on the same compact JSON a real model gets, plugged in where
// the host's own model goes, MGM.io), so the whole path runs: the model's nowy_scenariusz → the host's checks (gen.js) → gen.def and the poll
// „Wujek wymyślił: …” on the tape → your vote → scen.start 'gen:…' → its mark, its people out of view, its rule, its end and the tidying.
// Rank 2018: before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
const GENMOCK = { done: false, kroki: [{ krok: 'grupa', obiekt: 'pieszy', n: 40, uklad: 'rzedy', anim: 'kopie' },
  { krok: 'miejsce', skad: 'parki', znak: 'kartofel', co: 'Zlot', czyj: 'Emerytów' }, { krok: 'zasada', typ: 'nagroda', gdy: 'dotrze', pkt: 300 },
  { krok: 'czas', s: 120 }, { krok: 'ogloszenie', nr: 0 }] };
function genMockPick(ctx) {   // the mock model: once, a new scenario (on the first fact, or as the answer to a chat line); then a word or nothing
  const F = Array.isArray(ctx.fakty) ? ctx.fakty : [], czat = typeof ctx.zadanie === 'string' && ctx.zadanie.startsWith('odpowiedz');
  const f = czat ? 'brak:0:0' : (F.find((x) => !/^(scen|cisza)/.test(x.id)) || F[0] || {}).id;
  if (!GENMOCK.done && f && ctx.nowy_scenariusz !== undefined) { GENMOCK.done = true;
    return { komenda: 'nowy_scenariusz', fakt: f, kroki: GENMOCK.kroki, tekst: 'Wujek ma pomysł, jakiego jeszcze nie było. Głosujcie!' }; }
  if (!GENMOCK.done && czat) { GENMOCK.done = true; return { komenda: 'nowy_scenariusz', fakt: f, kroki: GENMOCK.kroki }; }
  return czat ? { komenda: 'powiedz', fakt: 'brak:0:0', tekst: 'Wujek już raz wymyślił. Teraz jedźcie.' } : { komenda: 'nic' }; }
SCENY.push(...(({ me, drive }) => {
  const L = [], spot = (W) => drive(W, CITY.X.srod, CITY.Y.mk + 3, 'N');
  L.push({ id: 'scen-gen', map: 'zatoka', zg: ['Z321', 'Z317', 'Z315'], night: false, title: 'Mistrz gry wymyśla nowy scenariusz (makieta modelu, zero sieci): kroki, ankieta, znacznik',
    check: 'Po ~6 s wujek proponuje w czacie i w ankiecie u góry „Wujek wymyślił: Zlot Emerytów! 1 TAK · 2 NIE” — naciśnij 1: za 2 s na mapie (M) pulsuje '
      + 'kartofel, strzałka GPS prowadzi do 40 ludzi w rzędach (rodzą się poza kadrem), a wjazd autem w środek daje raz +300 pkt. '
      + 'Po 2 min wszystko znika poza kadrem i pod obrazem jest „Scenariusz MG → JSON (1)” (plik do przejrzenia; do katalogu dopisuje człowiek), '
      + 'na mapie M linia legendy, bez modelu „/wymyśl” na czacie, a w Menu → Taśma gen.def, gen.ankieta i scen.start gen:….',
    setup: (W) => { spot(W); if (typeof czatOn === 'function') czatOn(); if (typeof MGMV === 'object') MGMV.mock = true; GENMOCK.done = false;
      Object.assign(TEMPO, { start: 6, co: { spokoj: 25, narastanie: 20, szczyt: 15 } }); MGM.io = mgmMock(genMockPick);
      mgmConfig({ url: 'http://makieta.invalid/v1', model: 'makieta-wujka', preset: 'makieta' }); faktyLook(W); const P = me(W); P.kills = (P.kills | 0) + 6; },
    ok: (W) => GEN.on && MGM.on && !!MGM.io && !!me(W) && (me(W).kills | 0) >= 6 });
  return L;
})(SCENY.kit));
