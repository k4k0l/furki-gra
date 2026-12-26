// @furki rank=2038 view
// furki — Z305 K1–K3 (D410, D430–D433, D437, D438, D452; PLAN-RAMY §3 pt 3: a feature's own scenes file): the village branch of the loop on „zatoka” (railx.js,
// railtun.js). The clock is set so a train comes a few seconds after the start: the lights, the half-barriers going down, the town's cars
// stopping before them, the train; at the tunnel, a train out of its mouth past you in the cut by the third rail.
SCENY.push(...(({ me, drive, stand }) => {
  const L = [], RW = () => (typeof RAILW !== 'undefined' ? RAILW : null), X = (big, x) => RW() && RW().xs.find((Q) => !Q.dirt && Q.big === big && (x == null || Q.x === x));
  const soon = (W, Q, lead) => { const R = RW(), a = Q.win[0][0]; W.cycle = Math.max(0, Math.round((((a - railwOff(0) - RAILXC.warn - lead) % R.T) + R.T) % R.T)); };   // train 0
  // on it `warn + lead` steps from now
  L.push({ id: 'przejazd-wies', map: 'zatoka', zg: ['Z305'], night: false, title: 'Przejazd z rogatkami na ulicy Wiejskiej we Wsi Kościelnej — pociąg za kilka sekund',
    check: 'Stoisz autem tuż przed przejazdem na ulicy Wiejskiej (jedziesz na wschód): za ~3 s migają lampy, opadają pół-rogatki, po ~7 s przejeżdża pociąg wiejski — ten '
      + 'sam, który zjechał z estakady pętli przy Starówce i staje na stacji Wieś Kościelna tuż za przejazdem. Auta stają przed linią — poczekaj, przełam rogatkę gazem '
      + '(kawałki zostają, ramię złamane) albo stań na torze (pociąg nie hamuje; mapa M: odgałęzienie, ✕, ×, stacja, tunel).',
    setup: (W) => { const Q = X(true); drive(W, Q.u - 2.4, Q.c, 'E', { clear: 3 }); soon(W, Q, 70); },
    ok: (W) => !!X(true) && !me(W).foot && Math.abs(me(W).car.st.x - (X(true).u - 2.4)) < 1 });
  L.push({ id: 'przejazd-maly', map: 'zatoka', zg: ['Z305'], night: false, title: 'Mały przejazd (same światła) na drodze pod lasem — pieszo, pociąg z rampy',
    check: 'Stoisz pieszo przy małym przejeździe na drodze pod lasem — same lampy i krzyż Andrzeja, bez rogatek; pociąg zjeżdża rampą z estakady pętli za ~5 s. '
      + 'Piesi czekają przy torze, auta przed linią; wejdź na tor, a pociąg Cię przejedzie (dwie połówki, smuga).',
    setup: (W) => { const Q = X(false, 134.5) || X(false); stand(W, Q.x + 2.2, Q.y - Q.w / 2 - 0.4, 0, { clear: 2 }); soon(W, Q, 10); },
    ok: (W) => !!X(false) && !!me(W).foot });
  L.push({ id: 'tunel', map: 'zatoka', zg: ['Z305'], night: false, title: 'Wykop przed tunelem pod Wiejską — trzecia szyna, pociąg wyjeżdża z ciemności',
    check: 'Stoisz pieszo w wykopie przed południowym wylotem tunelu pod ulicą Wiejską, obok toru, a po lewej (zachód) biegnie trzecia szyna pod żółtą osłoną — '
      + 'nadepniesz, to porażenie: kościotrup w błyskach i zwęglone ciało. Za ~4 s z czarnego wylotu wyjeżdża pociąg (w tunelu go nie widać; do środka się nie '
      + 'wejdzie, portal trzyma, a w wykop tylko wzdłuż toru od pola) — zejdź mu z drogi albo zgiń.',
    setup: (W) => { const U = TUNW, [x, y] = U.P(-U.cut + 1.2, -0.35); stand(W, x, y, 0, { clear: 2 }); const Q = RW().xs.find((q) => q.x === U.at[0]) || X(false); soon(W, Q, 60); },
    ok: (W) => !!RW() && typeof TUNW !== 'undefined' && !!TUNW && !!me(W).foot && !!tunAt(me(W).foot.x, me(W).foot.y) });
  // K3 (D437, D438, D452): riding a village train; a smashed barrier mended by the crew
  const WKS = () => RW() && RW().st.find((S) => S.own && S.name === 'Wieś Kościelna');
  L.push({ id: 'pociag-jazda', map: 'zatoka', zg: ['Z305'], night: false, title: 'Jazda pociągiem wiejskim — wsiadasz na stacji Wieś Kościelna',
    check: 'Stoisz pieszo na niskim peronie stacji Wieś Kościelna przy żółtym znaku drzwi; za ~3 s staje pociąg wiejski — wciśnij E, a wsiądziesz i kamera pojedzie '
      + 'z nim (przez wieś, stację Leśna, tunel pod Wiejską — pod przykryciem Cię nie widać — i rampą na estakadę pętli). Na każdej stacji wysiądziesz klawiszem E '
      + '(na wsi na ziemię, na pętli na peron i schodami w dół), a piesi z okolicy też po kilku wsiadają i wysiadają.',
    setup: (W) => { const S = WKS(), R = RW(); let t = 0; for (; t < R.T; t++) { const A = railwStand(t, 0); if (A && A.S === S && A.open) break; }
      const A = railwTrain(t, 0).cars[0]; stand(W, A.x + S.n[0] * 0.9, A.y + S.n[1] * 0.9, 90, { clear: 2 }); W.cycle = Math.max(0, t - 70); },
    ok: (W) => !!WKS() && !!me(W).foot && typeof RAILRIDE !== 'undefined' && RAILRIDE.on });
  L.push({ id: 'rogatka-naprawa', map: 'zatoka', zg: ['Z305'], night: false, title: 'Złamana rogatka na ulicy Wiejskiej — przyjeżdża ekipa kolejowa i ją naprawia',
    check: 'Stoisz pieszo przy przejeździe na ulicy Wiejskiej z jednym złamanym pół-ramieniem rogatki (kikut, kawałki na jezdni) — przejazd działa na same '
      + 'światła, a na mapie M przy ✕ stoi „złamana rogatka — jedzie ekipa”. Za kilka sekund auto ekipy remontowej staje przy krawężniku przed torem, dwóch '
      + 'w pomarańczowych kamizelkach stawia pachołki przy słupku i po ~10 s ramię jest znów całe, a ekipa wraca i odjeżdża.',
    setup: (W) => { const Q = X(true), G = railFixSpot(Q.i * 2), [x, y] = G.post; stand(W, x - 2.5, y - 1.2, 90, { clear: 3 });
      W.railx = { bm: 1 << (Q.i * 2), br: [{ i: Q.i, k: 0, c: W.cycle - 99, dx: 1 }], fix: { [Q.i * 2]: { b: Q.i * 2, c0: W.cycle - RAILFIX.call } } }; },
    ok: (W) => !!X(true) && typeof RAILFIX !== 'undefined' && RAILFIX.on && !!me(W).foot });
  return L;
})(SCENY.kit));
