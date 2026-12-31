// @furki rank=2077 view
// furki — Z374–Z376 (zreag v271, D1310–D1314; PLAN-RAMY §3 pt 7: a feature's own scenes file): one scene per row of the big reacting things
// (reag_duze.js DUZE — its row's `scena`). Where each stands is the board's (the market square, the cement works' yard, the car wash's lot): the
// scenes find them in duzeFix(), never a fixed point.
SCENY.push(...(({ me, stand, footOK, seen, arm }) => {
  const L = [], has = () => typeof DUZE === 'object' && DUZE.on, one = (k, f = () => true) => (has() ? duzeFix().find((S) => S.k === k && f(S)) : null);
  function car(W, x, y, h, v = 0) {   // you behind your car's wheel here, rolling at v
    const P = me(W), V = P.car && W.veh.includes(P.car) ? P.car : W.veh[0]; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.hp = 100;
    if (V.ai) { lockDrop(W, V); V.ai = null; } P.car = V; W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 };
    Object.assign(V.st, { x, y, heading: h, phi: h, v, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; return V; }
  const parked = (W, x, y, h) => W.veh.push({ uid: W.nextUid++, id: 'C', t: VT.C, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok' });
  const front = (S, d) => [S.x + Math.sin(S.h * D2R) * d, S.y + Math.cos(S.h * D2R) * d];
  L.push({ id: 'reag-bazar', map: 'zatoka', zg: ['Z374'], night: false, title: 'Bazar na rynku: przewróć szczękę — łup i awantura',
    check: 'Toczysz się autem w szczękę (budę z blachy, pasiasty daszek, towar na ladzie) na bazarze na rynku Starówki: buda się przewraca, monety i towar '
      + '(arbuzy, papiery) sypią się na bruk, przechodnie rzucają się je zbierać, a handlarz wyskakuje i rzuca się na Ciebie z pięściami albo dzwoni '
      + 'na policję (gwiazdka); monety zbierasz, przechodząc po nich, a pieszo szczękę przewracają trzy ciosy (F).',
    setup: (W) => { const S = one('szczeka', (q) => q.h === 0); if (!S) return; const [x, y] = front(S, 1.4); car(W, x, y, S.h + 180, 0.09); },
    ok: (W) => !!one('szczeka') && seen(W, one('szczeka', (q) => q.h === 0).x, one('szczeka', (q) => q.h === 0).y) });
  L.push({ id: 'reag-kiosk', map: 'zatoka', zg: ['Z374'], night: false, title: 'Kiosk na bazarze: pięściami albo autem',
    check: 'Stoisz przed kioskiem (kremowa buda z czerwonym brzegiem, napis KIOSK, kioskarka w okienku): bij pięściami (F, bez broni), a po szóstym '
      + 'ciosie kiosk się przewraca, szyby lecą na bruk, wysypuje się kasa (czasem broń z zaplecza), kioskarka wyskakuje z pięściami albo dzwoni '
      + 'po policję. Auto z rozpędem przewraca go od razu, a za szybko — kioskarka zostaje zgnieciona w środku.',
    setup: (W) => { const S = one('kiosk'); if (!S) return; const [x, y] = front(S, S.hw + 0.2); stand(W, x, y, S.h + 180, { clear: 0.3 }); },
    ok: (W) => footOK(W) && !!one('kiosk') });
  L.push({ id: 'reag-rusztowanie', map: 'zatoka', zg: ['Z375'], night: false, title: 'Rusztowanie nad chodnikiem wali się na ludzi i jezdnię',
    check: 'Jedziesz ulicą Fabryczną przy cementowni prosto w rusztowanie nad chodnikiem (deski, rury, zielona siatka z napisem BUDOWA — UWAGA): '
      + 'rusztowanie przewraca się w stronę jezdni, przygniata przechodniów pod nim (część ginie, część leży), auta na pasie są wgniecione, na '
      + 'chodniku i jezdni zostają deski i rury. Rakieta albo osiem ciosów też je zawalają.',
    setup: (W) => { const S = one('rusztowanie'); if (!S) return; const [x, y] = front(S, 1.5); car(W, x, y, S.h + 180, 0.11); },
    ok: (W) => !!one('rusztowanie') && seen(W, one('rusztowanie').x, one('rusztowanie').y) });
  L.push({ id: 'reag-dzwig', map: 'zatoka', zg: ['Z375'], night: false, title: 'Dźwig na budowie zrzuca ładunek cegieł',
    check: 'Stoisz na placu budowy przy cementowni z pistoletem przed żółtym masztem dźwigu, którego wysięgnik kołysze się nad placem, płotem '
      + 'i rusztowaniem z paletą cegieł na haku (jej cień pokazuje, gdzie spadnie). Strzel trzy razy w maszt: ładunek spada — kogo '
      + 'trafi, ten ginie, auto pod nim jest zgniecione, cegły się rozsypują, a spadnie na rusztowanie — wali się i ono (co jakiś czas lina pęka sama).',
    setup: (W) => { const S = one('dzwig'); if (!S) return; stand(W, S.x + 1.2, S.y, 270, { clear: 0.5 }); arm(W, { pistol: 20 }); },
    ok: (W) => footOK(W) && !!one('dzwig') });
  L.push({ id: 'reag-stacja', map: 'zatoka', zg: ['Z376', 'Z379'], night: false, title: 'Stacja benzynowa przy myjni: dystrybutor wybucha',
    check: 'Stoisz z pistoletem przy stacji benzynowej obok myjni (napis PALIWO, dwa czerwone dystrybutory, pracownik w pomarańczowej kamizelce), '
      + 'a przy dystrybutorze stoi auto. Strzel trzy razy w dystrybutor (albo w niego wjedź): kula ognia, auto przy nim wybucha, na ziemi płonie benzyna '
      + '(kto w nią wejdzie, płonie; auto się zapala), po chwili wybucha drugi dystrybutor, a pracownik ucieka z krzykiem.',
    setup: (W) => { const S = one('dystrybutor', (q) => q.o.n === 1); if (!S) return; parked(W, S.x - 0.5, S.y, 0); stand(W, S.x + 1.3, S.y, 270, { clear: 0.3 });
      arm(W, { pistol: 20 }); },   // (you east of the pump, the car west of it by the wash's hall)
    ok: (W) => footOK(W) && !!one('dystrybutor') });
  return L;
})(SCENY.kit));
