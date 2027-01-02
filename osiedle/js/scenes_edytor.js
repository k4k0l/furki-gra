// @furki rank=2049 view
// furki — M1 „Oko”, krok 2 (Z368; zedyt, D720–D726): the scenes of the board's editor and of its three new places (5.12h stadium, 5.12i funfair with
// a Ferris wheel, Z377 club with a queue) on „Miasto nad Zatoką”. D726: the places stand on the default board (latka_miejsca.js LMBOARD) — each
// scene puts you by the board's one (with ROZRYWKA=0, as before: a small patch lays them by Stary Port); the editor's scene turns the free
// camera and the editor on a moment after the start, a bench and a note of a patch by the funfair.
SCENY.push(...(({ stand, footOK }) => {
  const L = [], add = (W, id, x0, y0, r) => { const s = latkaSzukaj(id, x0, y0, r); return s ? latkaVerb(W, 'dodaj', { wiersz: id, x: s[0], y: s[1], z: 0, warstwa: 'ziemia', h: 0 }) : null; },
    demo = (W) => { if (typeof latkaVerb !== 'function') return []; latkaLoad(latkaNowa(), W);   // (no board places: a patch lays them)
      add(W, 'miejsce:stadion', 240, 107, 120); add(W, 'miejsce:wesole_miasteczko', 200, 110, 120); add(W, 'miejsce:klub', 200, 118, 120); return LATKAA.places; },
    place = (W, k) => (typeof LMBOARD !== 'undefined' && LMBOARD.find((q) => q.k === k)) || demo(W).find((q) => q.k === k) || null,
    at = (W, k, dy = -1.6, dx = 0) => { const P = place(W, k); if (!P) return null; stand(W, P.x + dx, P.rect[2] + dy, 0, { clear: 1 }); return P; },
    later = (f) => { if (typeof document !== 'undefined' && typeof okoToggle === 'function') setTimeout(f, 700); },
    far = (n) => later(() => { if (typeof zoomStep === 'function') for (let k = 0; k < n; k++) zoomStep(1); }),   // (zoomed out: the whole place in view)
    night = (W) => { W.cycle = Math.round(((23 - DAYCLOCK.start + 24) % 24) * DAYCLOCK.hourC); };   // (23:00 on the clock: the club opens at 20)
  L.push({ id: 'edytor-plansza', map: 'zatoka', zg: ['Z368'], night: false, title: 'Edytor planszy (F2 → E): paleta, wybór, przeciąganie, notatka, łatka',
    check: 'Po chwili wolna kamera i edytor: z prawej panel z paletą (kończy się nad mapką w rogu), wesołe miasteczko w szarej ramce (dane planszy — tylko notatka), '
      + 'ławka z łatki i fioletowa pinezka „tu ma stać kiosk z lodami”. Przeciągnij ławkę (zielone kółko — wolno, czerwone z powodem — nie), postaw coś z palety kliknięciem, '
      + 'Del usuwa, N dopisuje notatkę (kliknięty budynek: notatka do niego), a „Pobierz łatkę” zapisuje plik.',
    setup: (W) => { const P = at(W, 'wesole_miasteczko', 2.2); if (!P) return; if (P.plansza) latkaLoad(latkaNowa(), W);
      add(W, 'rzecz:bench', P.rect[1] + 1, P.rect[2] - 1, 8);
      latkaVerb(W, 'notatka', { x: P.rect[1] - 0.5, y: P.rect[2] - 0.6, z: 0, warstwa: 'ziemia', tekst: 'tu ma stać kiosk z lodami' });
      later(() => { okoToggle(true); OKOV.x = P.x; OKOV.y = P.y; edytToggle(true); EDYTV.sel = latkaZnajdzId(W, P.id); edytPanel(); }); far(2); }, ok: (W) => footOK(W) });
  L.push({ id: 'edytor-wesole', map: 'zatoka', zg: ['Z306', 'Z368'], night: false, title: 'Wesołe miasteczko na plaży: diabelski młyn się kręci, zamek, trampolina, hot-dogi',
    check: 'Przed Tobą wesołe miasteczko na plaży (na mapie M: WESOŁE MIASTECZKO): diabelski młyn kręci się powoli (gondole wiszą w dół), '
      + 'karuzela się obraca, dmuchany zamek z dzieciakami — wejdź na niego, wylatujesz w górę; trampolina, budka z hot-dogami (przewrócona sypie kiełbaski).',
    setup: (W) => { at(W, 'wesole_miasteczko', 2.2); far(1); }, ok: (W) => footOK(W) });
  L.push({ id: 'edytor-stadion-noc', map: 'zatoka', zg: ['Z306', 'Z368'], night: true, title: 'Stadion z palety edytora (łatka) nocą: jupitery, kibice robią falę',
    // (Z516, v281i D2566: the board's stadium is the estate's pitch now — scenes_v281i.js boisko-zatoka; the stadium stays a row of the editor's palette)
    check: 'Noc, przed Tobą stadion postawiony łatką z palety edytora (na planszy w jego dawnym miejscu stoi teraz boisko — Z516): trybuny dookoła zielonego boiska z liniami i bramkami, '
      + 'jupitery na czterech masztach oświetlają murawę, kibice na trybunach robią falę dookoła; brama w trybunie zachodniej — autem wjedziesz na boisko, w trybunę nie (stoisz na murawie).',
    setup: (W) => { night(W); at(W, 'stadion', 3.8, 1.2); far(2); }, ok: (W) => footOK(W) });
  L.push({ id: 'edytor-klub-noc', map: 'zatoka', zg: ['Z377', 'Z368'], night: true, title: 'Klub Syrena nocą: kolejka pod drzwiami i bramkarz',
    check: 'Noc, przed Tobą klub (na mapie M: KLUB) z neonem „KLUB SYRENA” na dachu: wzdłuż ściany stoi kolejka, przy drzwiach bramkarz w czerni; '
      + 'co kilka sekund wpuszcza jednego — kolejka przesuwa się do drzwi, drzwi świecą na różowo. W dzień drzwi są zamknięte i nikt nie czeka.',
    setup: (W) => { night(W); at(W, 'klub', -0.3, -2.1); }, ok: (W) => footOK(W) });
  return L;
})(SCENY.kit));
