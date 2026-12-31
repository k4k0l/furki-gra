// @furki rank=2051 view
// furki — the scenes of Z388 (naczepa.js; zsz1, D740): the tractor with its trailer on the old airfield's runway (yours to drive), a set folded
// like a pocket knife, and one in the town's traffic. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const L = [], seat = (W, V) => { const P = me(W), old = P.car; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const semi = (W, x, y, h) => { const T = pojNowy(W, 'CIAGNIK', x, y, h); const N = naczNowa(W, T); if (N) naczZaczep(W, T, N); else T.naczU = null; return T; };
  L.push({ id: 'naczepa-pas', map: 'zatoka', zg: ['Z388'], night: false, title: 'Ciągnik siodłowy z naczepą: jedź, hamuj ostro w zakręcie — scyzoryk',
    check: 'Siedzisz w czerwonym ciągniku z naczepą ZATOKA TRANS na pasie lotniska (jej kolor — jedna z sześciu barw przewoźnika — zależy od numeru '
      + 'ciągnika): naczepa skręca za Tobą łagodniej, cofając ucieka w bok, ostry skręt albo hamowanie '
      + 'w zakręcie przy prędkości składa ją w scyzoryk. Rozbij się z prędkością — naczepa się urwie; cofnij siodłem pod jej przód, żeby ją podpiąć.',
    setup: (W) => { const p = CITY.places.runway; seat(W, semi(W, p.x - 6, p.y - 1.2, 90)); },
    ok: (W) => { const V = me(W).car; return !me(W).foot && !!V && V.t.ciagnik && !!naczOf(W, V); } });
  L.push({ id: 'naczepa-scyzoryk', map: 'zatoka', zg: ['Z388'], night: false, title: 'Naczepa złożona w scyzoryk po ostrym hamowaniu',
    check: 'Na pasie lotniska ciągnik z naczepą przed chwilą rozpędził się i zahamował ostro w zakręcie: u góry komunikat „naczepa składa się w scyzoryk!”, zestaw sunie '
      + 'i staje z naczepą złożoną pod ostrym kątem — kabina przy boku naczepy. Ty w ciągniku: dodaj gazu powoli prosto — naczepa się prostuje; to samo zrobi przy '
      + 'ostrym hamowaniu w zakręcie każdy kierowca ciągnika w mieście.',
    setup: (W) => { const p = CITY.places.runway, T = seat(W, semi(W, p.x - 8, p.y - 1.2, 90)); if (!naczOf(W, T)) return;   // (driven into it, as you would: the
      const go = (c, n) => { for (let k = 0; k < n && !T.naczFold; k++) { tick(W, { ...NOCTL, ...c }); W.sfx.length = 0; } };   // event and the fold are the game's own)
      go({ throttle: 1 }, 60); go({ throttle: 1, steer: 1 }, 4); go({ brake: 1, steer: 1 }, 40); },
    ok: (W) => { const T = me(W).car, a = T ? naczKat(W, T) : null; return a != null && Math.abs(a) > 60; } });
  L.push({ id: 'naczepa-ruch', map: 'zatoka', zg: ['Z388'], night: false, title: 'Ciągnik z naczepą w ruchu miasta — skręca na skrzyżowaniu',
    check: 'Przed Tobą powoli jedzie ciągnik z naczepą (jedź za nim): na skrzyżowaniu skręca szerokim łukiem, naczepa tnie róg; auta czekają, aż zestaw zjedzie ze skrzyżowania. '
      + 'Wyciągnij kierowcę (E przy kabinie) — ciągnik z naczepą jest Twój.',
    setup: (W) => { const S = CITY.places.start, V = drive(W, S.x, S.y, 'N'); const T = pojNowy(W, 'CIAGNIK', V.st.x, V.st.y + 3.4, 0, { ai: 'N', cruise: 0.04 });   // (ahead, slow: in view)
      const N = naczNowa(W, T); if (N) naczZaczep(W, T, N); },
    ok: (W) => W.veh.some((V) => V.t.ciagnik && V.ai && naczOf(W, V)) });
  return L;
})(SCENY.kit));
