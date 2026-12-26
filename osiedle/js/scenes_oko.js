// @furki rank=2042 view
// furki — M1 „Oko” (D548–D555, v253): the scenes of the ship's fix (Z354), the free camera (Z356) and the report from it (Z367), on the default
// board „Miasto nad Zatoką” (PLAN-RAMY §3 pt 7: a feature's own scenes file). The free camera's scenes turn it on themselves (view_oko.js
// okoToggle) a moment after the start — F2 turns it off and on again.
SCENY.push(...(({ me, stand, footOK }) => {
  const L = [], gang = () => CITY.bay.ship.gang, oko = (x, y, then) => { if (typeof document === 'undefined' || typeof okoToggle !== 'function') return;
    setTimeout(() => { okoToggle(true); OKOV.x = x; OKOV.y = y; if (then) setTimeout(then, 700); }, 600); };
  L.push({ id: 'statek-trap', map: 'zatoka', zg: ['Z354'], night: false, title: 'Statek: wejdź trapem skosem z nabrzeża, burta pełna',
    check: 'Stoisz na nabrzeżu doku obok trapu m/s Zatoka, bokiem do niego: idź skosem w prawo w górę — wchodzisz trapem na pokład (dawniej mijałeś trap i wpadałeś '
      + 'do doku), a burta od Twojej strony jest pełna, ciemna z czerwonym pasem, bez prześwitu wody. Na pokładzie postój dłużej niż minutę — nie ma „w wodzie”, '
      + 'nie toniesz; trapem zejdziesz też idąc obok jego osi.',
    setup: (W) => { stand(W, gang().x0 - 1.3, gang().y - 1.4, 45, { clear: 2 }); }, ok: (W) => footOK(W) });
  L.push({ id: 'oko-wolna-kamera', map: 'zatoka', zg: ['Z356'], night: false, title: 'Oko (F2): wolna kamera nad całą planszą, życie tam, gdzie patrzysz',
    check: 'Po chwili kamera odrywa się od Ciebie (F2: legenda Oka w rogu, celownik na środku); strzałki/WASD lecą nad miasto (Shift szybciej, mysz przeciąga), − i = '
      + 'oddalają, a tam, gdzie patrzysz, daleko od postaci, po kilku sekundach chodzą ludzie i jeżdżą auta. Klik mówi, co jest pod kursorem (x, y, z, warstwa: dach, '
      + 'peron, pokład, wiadukt, ściana…), T przenosi Cię pod celownik, F2 wraca do gry.',
    setup: (W) => { const P = stand(W, CITY.bay.ship.gang.x0 - 2, CITY.bay.ship.gang.y, 90, { clear: 2 }); oko(CITY.X.srod, CITY.Y.mk); return P; }, ok: (W) => footOK(W) });
  L.push({ id: 'oko-noc', map: 'zatoka', zg: ['Z356'], night: true, title: 'Oko nocą: wolna kamera nad portem i statkiem',
    check: 'Noc, kamera Oka nad portem: suwnica, kontenery, statek w doku z lampami; kliknij pokład statku — w pasku na dole „pokład (pokład m/s Zatoka)”, z 2. '
      + 'Oddal (−) i przeleć nad Starym Portem.',
    setup: (W) => { stand(W, 150, 95, 0, { clear: 2 }); oko(CITY.bay.ship.hull[0] + 2, (CITY.bay.ship.hull[2] + CITY.bay.ship.hull[3]) / 2); }, ok: (W) => footOK(W) });
  L.push({ id: 'oko-zgloszenie', map: 'zatoka', zg: ['Z367'], night: false, title: 'Zgłoszenie z Oka: dwuklik, do 8 ujęć, wysłane albo czeka',
    check: 'Po chwili otwiera się okno zgłoszenia z pierwszym ujęciem (zrzut z czerwonym kółkiem, x, y, z, warstwa, co tam leży); „＋ Dodaj ujęcie” wraca do kamery, '
      + 'a dwuklik w drugie miejsce dokłada ujęcie (do 8). Wpisz komentarz i WYŚLIJ — z serwerem uwag „wysłane”, bez niego zgłoszenie czeka w przeglądarce (licznik '
      + '„czeka: N”, pinezka na planszy) i wyśle się przy następnym otwarciu; „Pobierz zgłoszenie” zapisuje jeden plik ze zrzutami w środku.',
    setup: (W) => { stand(W, 150, 95, 0, { clear: 2 }); const sh = CITY.bay.ship;
      oko(sh.hull[0] + 2.5, (sh.hull[2] + sh.hull[3]) / 2, () => { if (typeof lastView === 'object' && lastView) okoAdd(lastView.Wd / 2, lastView.Hd / 2); }); },
    ok: (W) => footOK(W) });
  return L;
})(SCENY.kit));
