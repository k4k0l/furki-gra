// @furki rank=2019 view
// furki — Z303 (D400–D403; PLAN-RAMY §3 pt 7: a feature's own scenes file): the dead as puppets — a small street with three dead across your
// lane to drive over (a mini speed bump, dragged under the car, limbs off at speed, the paramedics after them for every part), and a head torn
// off on the pavement to kick like a ball. Rank 2019: before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me, stand, drive, footOK }) => {
  const L = [], street = () => (BUMPS.length ? BUMPS : bumpsOf(CITY)).find((b) => !b.hz);   // (a small street of the Blokowisko, as fizyka-bok)
  const dead = (W, x, y, h, how) => { const p = newPed(W, x, y, 'walk'); W.peds.push(p); request(W, p, 'dead'); gore(W, p, h, p.col, how || null);   // (as kill: no crime of yours)
    const R = ragBorn(W, p, how && how.run, how || null); addCall(W, 'med', x, y); return R; };
  const rags = (W) => (W.rags || []).filter((R) => R.p).length;
  L.push({ id: 'kukielki', map: 'zatoka', zg: ['Z303'], night: false, title: 'Trupy jak kukiełki: przejedź po nich, powlecz, urwij',
    check: 'Przed Tobą w poprzek pasa leżą trzy trupy: przejedź po nich wolno — auto podskakuje jak na małym progu, a ciała wiotko się układają (ręce, '
      + 'nogi i głowa na zawiasach), szybciej — trup zaczepia o koło, wleczesz go z krwawą smugą, kończyny zostają na asfalcie. Potem karetka: '
      + 'sanitariusze zbierają wszystkie części (KOMPLET).',
    setup: (W) => { const b = street(), V = drive(W, b.c, b.t - 11, 'N', { clear: 9 });
      [[-0.1, 3, 90], [0.15, 4.2, 70], [-0.05, 5.4, 110]].forEach(([dx, dy, h]) => dead(W, V.st.x + dx, V.st.y + dy, h)); },
    ok: (W) => { const P = me(W); return !!P.car && !P.foot && rags(W) === 3; } });
  L.push({ id: 'kukielki-glowa', map: 'zatoka', zg: ['Z303'], night: false, title: 'Głowa jak piłka: kopnij ją',
    check: 'Na chodniku przed Tobą leży urwana głowa, obok reszta nieboszczyka: idź prosto na nią, a kopniesz ją jak piłkę („GŁÓWKA!”). '
      + 'Wejdź w korpus — przewraca się wiotko.',
    setup: (W) => { const b = street(), f = stand(W, b.c + b.w / 2 + 0.45, b.t - 8, 0, { clear: 1.5 }), R = dead(W, f.x + 0.4, f.y + 1.6, 200, null);
      if (R) { ragTear(W, R, 1, null); R.x[2] = R.px[2] = f.x; R.y[2] = R.py[2] = f.y + 0.6; } },
    ok: (W) => footOK(W) && (W.rags || []).some((R) => R.p && !(R.mask >> 1 & 1)) });
  return L;
})(SCENY.kit));
