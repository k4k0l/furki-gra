// @furki rank=2052 view
// furki — the scenes of P9 and P3 (plakat.js, list_gonczy.js; zsz1, D741, D743): the posters with your face after a massacre, the wanted list
// with its bounty hunters coming. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, stand }) => {
  const L = [];
  const rzez = (W) => { const P = me(W), q = posOf(W, P); for (let k = 0; k < PLAKAT.n; k++) { const p = newPed(W, q.x + 0.6 + k * 0.15, q.y + 0.4, 'walk'); kill(W, p, null, 'scenka', null, P); }
    stepPlakat(W); };
  L.push({ id: 'plakat-twarz', map: 'zatoka', zg: ['Z418'], night: false, title: 'Plakaty z Twoją twarzą po rzezi — POSZUKIWANY na murach i kioskach',
    check: 'Stoisz na chodniku w Śródmieściu po rzezi (5 ofiar w 20 s): na ścianach domów od ulicy w okolicy wiszą plakaty POSZUKIWANY z Twoją twarzą — kurtka w Twoim kolorze, '
      + 'Twoja ksywka i liczba ofiar. Radio w aucie i Kronika (G) podają, że na murach zawisły plakaty z twarzą sprawcy; Wujek pisze SMS-a.',
    setup: (W) => { const S = CITY.places.start; stand(W, S.x + 1.2, S.y, 0); rzez(W); const o = W.plakaty && W.plakaty.L[0], q = o && plakSlot(o.s); if (!q) return;
      const [x, y] = decPt(q.F, q.e, q.u, 1.4); stand(W, x, y, [180, 270, 0, 90][q.e]); },   // (you before the first poster, facing its wall)
    ok: (W) => !!W.plakaty && W.plakaty.L.length >= 1 && W.plakaty.L.every((o) => o.kto === me(W).id) });
  L.push({ id: 'list-gonczy', map: 'zatoka', zg: ['Z412'], night: false, title: 'List gończy: nagroda za Twoją głowę, łowcy nagród w czarnych autach',
    check: 'U góry baner „LIST GOŃCZY — nagroda … zł za Ciebie · łowcy nagród: 2 · przetrwaj 3:00”, na murach plakaty z nagrodą, z dwóch stron jadą czarne auta łowców '
      + '(Łowca Zenon, Łowca Bożena), taranują Cię i pieszo strzelają. Przetrwaj 3 min — premia; w grze przez sieć nagroda dla tego, kto Cię dopadnie.',
    setup: (W) => { const S = CITY.places.start; stand(W, S.x + 1.2, S.y, 0); W.police = 'off'; lgStart(W, me(W).id, 'mg'); },
    ok: (W) => !!W.lg && W.lg.st === 'on' && W.lg.low.length >= 1 });
  return L;
})(SCENY.kit));
