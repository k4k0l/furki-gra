// @furki rank=2055 view
// furki — the scenes of the touch Oko (view_oko_dotyk.js; zsz1, D746) and of zjazda-a (ferry.js, D745). The checks run in the core alone.
SCENY.push({ id: 'oko-dotyk', map: 'zatoka', zg: ['Z421'], night: false, title: 'Oko na telefonie: przyciski OKO i ZGŁOŚ, palec przesuwa kamerę',
  check: 'Tryb mobilny włączony: w prawym górnym rogu obrazu przyciski OKO i ZGŁOŚ. OKO — wolna kamera: przesuń palcem (myszą: przytrzymaj i ciągnij), dwa palce — przybliżenie '
    + '(albo + i −), stuknięcie pokazuje, co tam jest, dwa stuknięcia — ujęcie do zgłoszenia; ZGŁOŚ otwiera okno zgłoszenia z komentarzem (Wyślij / Pobierz).',
  setup: () => { if (typeof mobileSet === 'function') mobileSet(true); } });
SCENY.push({ id: 'prom-pasazer', map: 'miasto', zg: ['Z419'], night: false, title: 'Prom: auto na pokładzie nie zrzuca pasażera do wody',
  check: 'Stoisz autem na promie w Mieście (środkowa ulica, przeprawa przez rzekę), tuż przed zderzakiem pasażer. Prom płynie: podjedź powoli do przodu — pasażer odsuwa się '
    + 'w poprzek pokładu obok auta, nie wpada do wody, a na drugim brzegu schodzi.',
  setup: (W) => { const F = W.ferry, fx = FX, P = W.players[0], V = P.car; if (!F || !V || fx.ax !== 'x') return; Object.assign(F, { side: -1, y: fx.q0 + 0.6, phase: 'cross', t: 0 });
    Object.assign(V.st, { x: F.y, y: fx.w + 0.3, heading: 90, phi: 90, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); P.foot = null; P.entering = null;
    const p = newPed(W, F.y + 0.52, fx.w + 0.3, 'ferry'); Object.assign(p, { mode: 'ferry', fer: { stage: 'ride', from: -1 } }); },
  ok: (W) => !!W.ferry && W.peds.some((p) => p.mode === 'ferry' && onDeck(p.x, p.y)) });
