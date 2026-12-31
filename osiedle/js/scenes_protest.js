// @furki rank=2078 view
// furki — Z369 (zreag v271, D1315–D1317; v281n D2665 the lying ones; PLAN-RAMY §3 pt 7: a feature's own scenes file): the protests of protest.js, each started at
// once on its street by the market square (protestSpot: the board's data, never a fixed point), you on the pavement beside it and a car
// coming at them — it stops, honks, and its driver gets out to argue.
SCENY.push(...(({ me, stand, footOK, seen }) => {
  const L = [], spot = () => (typeof PROTEST === 'object' && PROTEST.on ? protestSpot() : null);
  function coming(W, S, back) {   // a town car on the street's near lane, `back` b before the protest, rolling toward it
    const V = W.veh.find((U) => U.ai && !U.t.bus && !U.t.police && U !== me(W).car); if (!V) return; const [x, y] = protAt(S, S.ax === 'v' ? laneOff('N')[0] : laneOff('E')[1], -back);
    Object.assign(V.st, { x, y, heading: S.ax === 'v' ? 0 : 90, phi: S.ax === 'v' ? 0 : 90, v: 0.08, delta: 0, yaw: 0, spin: 0, w: 0 }); }
  function side(W, S) { const [x, y] = protAt(S, -2.6, -1.2); stand(W, x, y, S.ax === 'v' ? 90 : 0, { clear: 0.3 }); }
  L.push({ id: 'protest-klej', map: 'zatoka', zg: ['Z369'], night: false, title: 'Ostatnie pokolenie przykleiło się do jezdni — ruch stoi',
    check: 'Na ulicy przy rynku czworo z ostatniego pokolenia siedzi przyklejonych w poprzek obu pasów pod długim transparentem: auto przed nimi '
      + 'staje i trąbi, a po chwili kierowca wysiada i idzie się kłócić (czasem kopnie). Wejdź w przyklejonego, a oderwiesz go od asfaltu — krew '
      + 'z dłoni zostaje na jezdni, on ucieka z wrzaskiem.',
    setup: (W) => { const S = spot(); if (!S) return; side(W, S); protestStart(W, 'klej'); coming(W, S, 7); },
    ok: (W) => footOK(W) && !!spot() && protestPeds(W).length === PROTEST.rows.klej.n && seen(W, ...protAt(spot(), 0, 0)) });
  L.push({ id: 'protest-marsz', map: 'zatoka', zg: ['Z369'], night: false, title: 'Manifestacja z transparentami idzie środkiem jezdni',
    check: 'Kolumna ośmiu manifestantów z tablicami na kijach (PRECZ!, DOŚĆ!, STOP!, WOLNOŚĆ!) idzie środkiem ulicy przy rynku i skanduje: auta '
      + 'przed nią stają i trąbią, kierowcy, którzy czekają za długo, wysiadają się kłócić; dojdą do końca odcinka, zawracają, a po swoim czasie '
      + 'się rozchodzą i ruch rusza.',
    setup: (W) => { const S = spot(); if (!S) return; side(W, S); protestStart(W, 'marsz'); coming(W, S, 4); },
    ok: (W) => footOK(W) && !!spot() && protestPeds(W).length === PROTEST.rows.marsz.n });
  L.push({ id: 'protest-lezy', map: 'zatoka', zg: ['Z369'], night: false, title: 'Protestujący leżą w poprzek pasa — auta ich objeżdżają',
    check: 'Na ulicy przy rynku czworo protestujących leży w poprzek jednego pasa pod transparentem ZIEMIA PŁONIE — A TY JEDZIESZ?: auto na ich pasie '
      + 'zwalnia i objeżdża ich drugim pasem, gdy nic nie jedzie z naprzeciwka (inaczej czeka), a najbliższy leżący wrzeszczy na nie („MORDERCO KLIMATU!”, '
      + '„OMIJAJ NAS!”) — napis nad nim i linia w pasku. Po dwóch minutach wstają i schodzą z jezdni (z ?protlez=0 tego protestu nie ma).',
    setup: (W) => { const S = spot(); if (!S || !PROTEST.lez) return; side(W, S); protestStart(W, 'lezy'); coming(W, S, 7); },
    ok: (W) => footOK(W) && !!spot() && !!PROTEST.lez && protestPeds(W).filter((p) => p.mode === 'lezy').length === PROTEST.rows.lezy.n });   // Z369 (v281n, D2665)
  return L; })(SCENY.kit));
