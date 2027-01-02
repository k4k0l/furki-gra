// @furki rank=2079 view
// furki — the scenes of zpamiec (D1395–D1398): the uncle's job by phone (telefon.js), the shopkeeper who remembers (sklepikarz.js), the
// district's revenge (gang.js), the badges on the stand (trybuna_odznak.js, view_odznaki.js). The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, stand }) => {
  const L = [], start = (W) => { const S = CITY.places.start; stand(W, S.x + 1.2, S.y, 0); return S; };
  const drzwi = (W, nazwa) => { const S = sklepy().find((q) => q.nazwa === nazwa) || sklepy()[0]; if (!S) return null; const o = { N: [0, 0.3], S: [0, -0.3], E: [0.3, 0], W: [-0.3, 0] }[S.side];
    stand(W, S.x + o[0], S.y + o[1], { N: 180, S: 0, E: 270, W: 90 }[S.side]); return S; };
  L.push({ id: 'telefon-wujka', map: 'zatoka', zg: ['Z417'], night: false, title: 'Telefon od wujka: SMS ze zleceniem — wsiądź w auto i K',
    check: 'Na telefonie SMS od Wujka: kuzyn ma paczkę, skąd, dokąd, ile zł, a na dole pasek „SMS od wujka: paczka … → …”. '
      + 'Wsiądź w dowolne auto i K — pierścień KUZYN i GPS, potem ODBIORCA; po dowozie kasa i SMS od Wujka, jak poszło.',
    setup: (W) => { start(W); telZlecenie(W, me(W).id); }, ok: (W) => !!telOferta(W, me(W).id) });
  L.push({ id: 'sklepikarz', map: 'zatoka', zg: ['Z418'], night: false, title: 'Sklepikarz pamięta: po napadzie nic nie sprzeda i dzwoni na policję',
    check: 'W drzwiach KEBAB trzymaj spację sekundę (pistolet w ręku) — NAPAD, kasa i gwiazdki; odejdź i wróć — sklepikarz Cię poznaje, nic nie sprzeda i dzwoni na policję. '
      + 'W drzwiach PIEKARNI postój sekundę — kupisz drożdżówkę (zdrowie w górę); auto w witrynie sklepikarz też zapamięta.',
    setup: (W) => { const P = me(W); P.money = 50; P.hp = 60; P.inv = { ...(P.inv || {}), pistol: 60 }; P.weapon = 'pistol'; drzwi(W, 'KEBAB'); },
    ok: (W) => !!me(W).foot && sklepy().length > 0 });
  L.push({ id: 'gang-rewanz', map: 'zatoka', zg: ['Z418'], night: false, title: 'Rewanż dzielnicy: koledzy zabitych dresiarzy jadą po Ciebie dwoma autami',
    check: 'Po dwóch zabitych dresiarzach z tej dzielnicy feed mówi „Chłopaki z dzielnicy … jadą po Ciebie”, a z dwóch stron jadą granatowe auta (Seba, Dżastin…) — taranują i strzelają. '
      + 'Zgiń — „wyrównali rachunki”; rozjedź ich — odznaka „Wróg dzielnicy”.',
    setup: (W) => { const S = start(W), P = me(W); W.police = 'off'; for (let k = 0; k < GANG.prog; k++) { const p = newPed(W, S.x + 1.8 + k * 0.2, S.y + 0.4, 'walk'); p.paceK = 'sporty';
      kill(W, p, null, 'scenka', null, P); } const d = gangDzielnica(S.x, S.y); if (d) gangStart(W, P.id, d); },
    ok: (W) => !!W.gang && !!W.gang.on && W.gang.on.st === 'on' });
  L.push({ id: 'trybuna-odznaki', map: 'zatoka', zg: ['Z416'], night: false, title: 'Trybuna odznak: ★ przy nicku, TRYBUNA w menu Esc, odznaki na ekranie startowym',
    check: 'Po rzezi karty „ODZNAKA: Kosiarz” i „Twarz z plakatu”, w tabeli wyników przy Twoim nicku ★2, w menu Esc blok „TRYBUNA — ODZNAKI TEJ SESJI”. '
      + 'Po wyjściu (Esc → WYJŚCIE) dziesiątka na ekranie startowym ma odznaki przy wyniku, a widz na trybunie widzi je przy graczu.',
    setup: (W) => { const S = start(W), P = me(W); W.police = 'off'; for (let k = 0; k < 5; k++) { const p = newPed(W, S.x + 1.8 + k * 0.15, S.y + 0.4, 'walk'); kill(W, p, null, 'scenka', null, P); } },
    ok: (W) => (me(W).kills | 0) >= 5 });
  return L;
})(SCENY.kit));
