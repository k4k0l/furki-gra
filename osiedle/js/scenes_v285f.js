// @furki rank=2141 view
// furki — v285f (Michał's answers 31.12 12:31, D3000–D3009; PLAN-RAMY §3 pt 3: a feature's own scenes file): the pad that has every key (view_pad.js
// PADKLAW: the right stick the zoom, hold LB + a button for the rest; JAK GRAĆ shows the pad's list), and on a phone in a car the messages that point
// at the car's own buttons (view_mobui.js mobQWords: „przycisk ZLECENIE”, „przycisk KLAKSON”). The snow's 5 % (pogoda.js SNIEG5) is the clock's —
// the snow scenes (snieg-pelny, snieg-taje, pog-snieg-plug) choose their snow as before.
SCENY.push(...(({ me, drive }) => {
  const later = (f, ms = 900) => { if (typeof setTimeout === 'function') setTimeout(() => { try { f(); } catch (e) { /* (the scene's page not up yet) */ } }, ms); };
  const inCar = (W) => { const P = me(W); return !P.foot && !!P.car; };
  return [
    { id: 'pad-wszystko', map: 'zatoka', zg: ['Z464'], night: false, title: 'Pad ma wszystkie klawisze: prawa gałka i warstwa LB',
      check: 'Menu → JAK GRAĆ pokazuje listę pada (JAK GRAĆ — PAD): prawa gałka ↑ ↓ to kamera bliżej i dalej, a trzymany LB (L1) z drugim przyciskiem '
        + 'daje radio (Y), radio na żywo (X), czat (A), głos w ankiecie (krzyżak), łatwe sterowanie (B), karty (RB), kronikę (L3), Oko (R3), od nowa (MENU) i konsolę (VIEW). '
        + 'Z padem wróć do gry (START) i sprawdź LB+Y oraz prawą gałkę — LB stuknięty sam to poprzednia broń, ?padwszystko=0 — pad jak v282.',
      setup: (W) => { drive(W, 205, 132, 'E'); later(() => { if (typeof PAD === 'object') { PAD.src = 'pad'; PAD.since = performance.now(); }
        if (typeof menuOpen === 'function') { menuOpen(); menuGo('jak'); } }); }, ok: inCar },
    { id: 'telefon-przycisk-auto', map: 'zatoka', zg: ['Z488'], night: false, title: 'Telefon w aucie: komunikaty mówią „przycisk ZLECENIE”, nie ☰',
      check: 'Tryb dotykowy w aucie: wiadomości w szufladzie mówią „stuknij przycisk ZLECENIE” i „Zatrąb (przycisk KLAKSON)” — to przyciski obok kciuka, nie ☰. '
        + 'Wysiądź (WYJDŹ): następne znów mówią „☰ ZLECENIE” (pieszo te przyciski są w ☰), a ?mobqslowa=0 zawsze ☰ jak v282.',
      setup: (W) => { drive(W, 205, 132, 'E'); if (typeof mobileSet === 'function') mobileSet(true);
        const say = () => { if (typeof mobuiSay === 'function') { mobuiSay('Taksówka? Wsiadaj i naciśnij K.', 'door'); mobuiSay('Zatrąb (H), a się rozstąpią.', 'door'); } };
        later(say, 1500); later(say, 12000); }, ok: inCar }];
})(SCENY.kit));
