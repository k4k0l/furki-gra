// @furki rank=2034 view
// furki — Z347–Z349 (D490–D494; PLAN-RAMY §3 pt 3: a feature's own scenes file): the points at the green trains' junctions and the city's metro
// on „zatoka” (railsw.js, railm.js, railtun.js). The clock is set so a green train comes a few seconds after the start.
// (Rank 2017, before scenes2.js: its ?scena runner looks the scene up as it loads — a file after it is not found there, as scenes_railx.js.)
SCENY.push(...(({ me, stand, seen }) => {
  const L = [], RW = () => (typeof RAILW !== 'undefined' && RAILW && RAILW.metro ? RAILW : null), MU = () => (typeof TUNS !== 'undefined' ? TUNS[1] : null);
  const when = (R, f) => { for (let t = 0; t < R.T * 2; t++) if (f(t)) return t; return 0; };   // the first step of a green timetable's period it holds
  const SW = () => (typeof RAILSW !== 'undefined' ? RAILSW.find((Q) => Q.m && Q.kind === 'out') : null);   // the metro's facing points
  const carAt = (x, y, r) => (t) => railwTrains(t).some((T) => T.cars.some((A) => Math.hypot(A.x - x, A.y - y) < r));
  L.push({ id: 'zwrotnica', map: 'zatoka', zg: ['Z347'], night: false, title: 'Zwrotnica za Śródmieściem — zielony pociąg skręca do metra, czerwony jedzie prosto',
    check: 'Stoisz na pasie zieleni pod estakadą alei Nadmorskiej, przy zwrotnicy za peronem Śródmieście (tor na lewo od Ciebie): za ~3 s białe iglice '
      + 'przesuwają się w bok (latarnia przy torze pokazuje skos), a ~4 s później zielony pociąg METRO wjeżdża na nie i skręca nad Tobą w odgałęzienie do bloku. '
      + 'Czerwone pociągi PĘTLA jadą tu prosto, przed nimi iglice wracają; mapa M: ⑂.',
    setup: (W) => { const R = RW(), S = SW(), [x, y] = [S.T[0] + S.lu[1] * 1 + S.lu[0] * 0.7, S.T[1] - S.lu[0] * 1 + S.lu[1] * 0.7];   // (the avenue's green middle, beside the toe)
      stand(W, x, y, 0, { clear: 2 }); const t = when(R, (u) => { const s = railswState(S, u); return s.moving && s.next.k === 1; }); W.cycle = Math.max(0, t - 60); },
    ok: (W) => { const S = SW(), f = me(W).foot; return !!RW() && !!S && !!f && !f.roof && seen(W, S.x, S.y) && seen(W, S.T[0], S.T[1]) && !P3(W); } });
  L.push({ id: 'tunel-miasto', map: 'zatoka', zg: ['Z348'], night: false, title: 'Tunel metra pod Nadmorzem — z krawędzi wykopu widać, jak pociąg wyjeżdża z ciemności',
    check: 'Stoisz na skraju wykopu przed zachodnim wylotem tunelu pod Nadmorzem (pod aleją Nadmorską, Hotelową Zachodnią i blokami), w dole tor, trzecia szyna '
      + 'pod żółtą osłoną po drugiej stronie (tylko w wykopach). Za ~4 s z czarnego wylotu po prawej wyjeżdża zielony pociąg METRO (w tunelu go nie widać) i rampą '
      + 'wspina się nad park — z krawędzi nic Ci nie grozi, na torze by Cię przejechał.',
    setup: (W) => { const R = RW(), U = MU(), [x, y] = U.P(-1.5, -Math.sign(U.q3) * 1.25), [ax, ay] = U.P(-0.9, 0);   // (beside the cut, off its walls, not between them)
      stand(W, x, y, (Math.atan2(U.u[0], U.u[1]) / D2R + 360) % 360, { clear: 2 }); const t = when(R, carAt(ax, ay, 0.3)); W.cycle = Math.max(0, t - 90); },
    ok: (W) => { const U = MU(), f = me(W).foot, a = f && tunAt(f.x, f.y); return !!RW() && !!U && !!a && a.cut && Math.abs(a.q) > RAILTUN.wall + 0.2
      && seen(W, U.at[0], U.at[1]) && !P3(W); } });
  L.push({ id: 'metro-przez-blok', map: 'zatoka', zg: ['Z349'], night: false, title: 'Metro przez wielkie bloki Śródmieścia — pociąg wyjeżdża ze ściany i wjeżdża w następną',
    check: 'Stoisz w pasażu między połówkami wielkiego bloku przy alei Palmowej, tuż pod estakadą metra, która przechodzi PRZEZ bloki: po lewej ciemny otwór '
      + 'w betonowej ramie ściany. Za ~4 s zielony pociąg METRO wyjeżdża z tej ściany nad pasaż i jedzie dalej w prawo, do otworu w drugiej połówce — '
      + 'w środku budynku go nie widać, pasażerów też (wsiądziesz na Śródmieściu albo Parku).',
    setup: (W) => { const R = RW(), O = OP(); stand(W, O.x + 1.6, O.y - 0.75, 0, { clear: 2 }); const t = when(R, carAt(O.x + 0.6, O.y, 0.3)); W.cycle = Math.max(0, t - 90); },
    ok: (W) => { const O = OP(), f = me(W).foot; return !!RW() && RW().thru.length >= 3 && !!O && !!f && seen(W, O.x, O.y) && !P3(W); } });
  const OP = () => { const R = RW(), T = R && R.thru.find((Q) => Q.F.h >= 6 && Q.F.x1 < 240 && Q.F.x1 > 235);   // the west half's opening onto the passage (its wall x1),
    return T ? T.ops.find((o) => o.wall === 'x1') : null; };   // the train comes out of it going east (railm.js railmThru)
  const P3 = (W) => !!me(W).zap;   // (the scene never starts you on the third rail)
  return L;
})(SCENY.kit));
