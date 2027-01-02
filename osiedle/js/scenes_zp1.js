// @furki rank=2060 view
// furki — the scenes of Z370's four rows that M3 left out (zawody_mpo.js, D1125–D1128): on „Miasto nad Zatoką” you sit in the vehicle by the start,
// K pressed — the target, the bar, the ring and the arrow to it (as scenes_zawody.js). The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const L = [], row = (id) => JOBDEFS.find((d) => d.id === id);
  const ROWS = [['smieciarka', 'kurs śmieciarki', 'śmieciarce', 'KUBEŁ',
      'Stań przy kuble w pierścieniu KUBEŁ (ładowacze go opróżnią), potem przy dwóch następnych, na końcu wysypisko na placu bazy MPO; '
      + 'w zwykłej grze śmieciarka wyjeżdża z bazy MPO na Fabrycznej (Zakłady), gdy jesteś blisko.'],
    ['zamiatarka', 'kurs zamiatarki', 'zamiatarce', 'BAŁAGAN',
      'Przejedź powoli po śmieciach z przewróconego kubła: szczotki przed autem (kręcą się teraz także pod Tobą) zbierają wszystko.'],
    ['walec', 'naprawa chodnika (ekipa drogowa)', 'walcu ekipy drogowej', 'DZIURA',
      'Stań przy popękanym chodniku: ekipa drogowa stawia pachołki i po ok. 12 s chodnik jest naprawiony (jaśniejsza łata); '
      + 'w zwykłej grze walec stoi na Międzyblokowej (Blokowisko).'],
    ['autobus', 'kurs autobusu', 'autobusie', 'PRZYSTANEK',
      'Stań drzwiami przy wiacie — czekający wsiadają — i wieź ich na następny przystanek, gdzie wysiadają (płacą od głowy); '
      + 'autobus: wyciągnij kierowcę któregokolwiek autobusu miasta.']];
  const duty = (W, d) => { const S = CITY.places.start; drive(W, S.x, S.y, 'N'); return forceZaw(W, d.id, me(W)); };
  const live = (W, d) => { const P = me(W); return !P.foot && !!P.car && !!P.car.t[d.flag] && W.jobs.list.some((o) => o.def === d.id && o.by === P.id && (o.st === 'taken' || o.st === 'transit')); };
  for (const [id, name, gdzie, ring, check] of ROWS)
    L.push({ id: `zawod-${id}`, map: 'zatoka', zg: ['Z370'], night: false, title: `Zawód: ${name} — wsiadasz, K, zlecenie`,
      check: `Siedzisz w ${gdzie} przy starcie, K już wciśnięte: u dołu pasek z zadaniem, wokół auta strzałka „${ring} … bl”, na mapie nitka trasy. `
        + `${check[0].toUpperCase()}${check.slice(1)}`,
      setup: (W) => { duty(W, row(id)); }, ok: (W) => live(W, row(id)) });
  return L;
})(SCENY.kit));
