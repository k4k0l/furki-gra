// @furki rank=2061 view
// furki — Z117 (zplan, D1160–D1161; PLAN-RAMY §3 pt 7: a feature's own scenes file): what PROJEKT-PLANSZY asked of the default board's water
// and rail and zp1's check found missing — the Stocznia jetty with its motorboat, the buoys at the mouths of the Port's basins and the dry dock,
// the rail's station Blokowisko, and the race „czy zdążę wyprzedzić prom?” from terminal to terminal (zplan_race_test measures it).
SCENY.push(...(({ me, stand, drive }) => {
  const L = [], cam0 = (P) => { P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; };
  const boat = (W) => W.veh.find((V) => V.t.boat && V.home === 'Stocznia');
  L.push({ id: 'pomost-stocznia', map: 'zatoka', zg: ['Z117'], night: false, title: 'Pomost Stoczni: motorówka poza pasem promu',
    check: 'Stoisz na wschodnim nabrzeżu wyspy Stoczni, przy drewnianym pomoście z motorówką (na mapie M: „pomost z motorówką”); prom kursuje 9 kratek na południe. '
      + 'Wciśnij E — wsiadasz do motorówki; odpłyń, wróć i wciśnij E przy pomoście — wysiadasz z powrotem na nabrzeże, nie do wody.',
    setup: (W) => { const J = cityPortJetty(); stand(W, J.quay.x, J.quay.y, 90, { clear: 1 }); },
    ok: (W) => { const J = cityPortJetty(), B = boat(W), f = me(W).foot; return !!B && !!f && Math.hypot(f.x - J.quay.x, f.y - J.quay.y) < 2 && inWater(B.st.x, B.st.y); } });
  L.push({ id: 'boje-basen', map: 'zatoka', water: true, zg: ['Z117'], night: false, title: 'Boje przy wejściu do basenu Starego Portu',
    check: 'Siedzisz w motorówce przed basenem 1 Starego Portu, przy którego wejściu stoi para boi, czerwona i zielona (takie same przy basenie 2 i suchym doku). '
      + 'Wpłyń między nimi albo uderz jedną: przechyla się, odpływa na łańcuchu i po chwili wraca na miejsce.',
    setup: (W) => { const P = me(W), B = boat(W), G = CITY.port.gates, x = (G[0][0] + G[1][0]) / 2;
      Object.assign(B.st, { x, y: G[0][1] - 7, heading: 0, phi: 0, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); P.foot = null; P.car = B; P.entering = null; P.dead = 0; P.busted = 0;
      W.drive = W.veh.indexOf(B); cam0(P); },
    ok: (W) => { const P = me(W), V = P.car; return !P.foot && !!V && V.t.boat && inWater(V.st.x, V.st.y) && (W.buoys || []).length >= 6; } });
  L.push({ id: 'stacja-blokowisko', map: 'zatoka', zg: ['Z117', 'Z143'], night: false, title: 'Stacja kolejki Blokowisko na obwodnicy zachodniej',
    check: 'Stoisz u stóp schodów nowej stacji Blokowisko (ósma na pętli, między Ogrodami a Zakładami): wejdź na peron, poczekaj na pociąg i wsiądź klawiszem E '
      + 'przy żółtym znaku drzwi. Następna stacja to Zakłady; z Ogrodów pociąg staje tu, zanim skręci w Fabryczną.',
    setup: (W) => { const S = RAIL.st.find((q) => q.name === 'Blokowisko'), L0 = S.stairs[0]; stand(W, L0.base.x, L0.base.y, 0, { clear: 1 }); },
    ok: (W) => { const f = me(W).foot, S = RAIL.st.find((q) => q.name === 'Blokowisko'); return !!f && !!S && Math.hypot(S.x - f.x, S.y - f.y) < 7; } });
  L.push({ id: 'prom-czy-most', map: 'zatoka', zg: ['Z117', 'Z228'], night: false, title: 'Czy zdążę wyprzedzić prom? Z terminalu Stocznia do terminalu Stary Port',
    check: 'Stoisz autem w terminalu promu Stocznia, przodem do rampy; tablica odjazdów przy rampie mówi, za ile prom odpływa. Prom bez czekania: ok. 11 s do '
      + 'terminalu Stary Port, most zwodzony (opuszczony) ok. 21 s, gdy prom właśnie odpłynął — do 42 s (stoi przy rampie 8 s), podniesiony most ok. 63 s — '
      + 'wybierz: na prom albo zawróć na most na północy.',
    setup: (W) => { drive(W, CITY.ferry.q0 - 4, CITY.ferry.at, 'E'); }, ok: (W) => !!me(W).car && !!W.ferry && !!W.draw });
  L.push({ id: 'prom-tablica', map: 'zatoka', zg: ['Z117'], night: false, title: 'Tablica odjazdów promu w terminalu Stocznia (i Stary Port)',
    check: 'Stoisz w terminalu promu Stocznia przy słupku z ciemną tablicą odjazdów (na mapie M: „terminal promu”; taka sama stoi w terminalu Stary Port). '
      + 'Bursztynowe cyfry liczą sekundy do odpływu — „ODPŁYWA ZA 8 s” (w ostatnich sekundach migają), potem „ODPŁYWA”, a gdy prom jest po drugiej stronie, '
      + '„NASTĘPNY ZA … s”; prom stoi przy rampie 8 s, potem zdąż albo jedź przez most.',
    setup: (W) => { stand(W, FX.q0 - 2.7, FX.w + 1.9, 90, { clear: 1 });   // (view_prom.js promSpots: the board 1.2 b before the ramp, on the pavement)
      Object.assign(W.ferry, { side: -1, y: FX.q0 + FERRY.D / 2, phase: 'dock', t: 0 }); },
    ok: (W) => { const f = me(W).foot; return !!f && !!W.ferry && Math.hypot(FX.q0 - 1.2 - f.x, FX.w + 1.9 - f.y) < 6 && ferryBoard(W.ferry, -1).to === 'Stary Port'; } });
  return L;
})(SCENY.kit));
