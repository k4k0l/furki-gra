// @furki rank=2080 view
// furki — the scenes of Z388's rest (zpojazdy, D1380–D1384; pojazdy2.js): on „Miasto nad Zatoką” — the parade of the five on the old airfield's runway,
// each at its own place (the lifeguard's quad on the beach, the keepers' golf cart in the park, the camper with its barbecue, the crane at the cement
// works), an arrest the police van comes for, and you on duty in it (K). The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const L = [], rw = () => CITY.places.runway, start = () => CITY.places.start;
  const seat = (W, V) => { const P = me(W), old = P.car; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const foot = (W, V, dx, dy) => { const P = me(W), h = V.st.heading * D2R, x = V.st.x + Math.cos(h) * dx + Math.sin(h) * dy, y = V.st.y - Math.sin(h) * dx + Math.cos(h) * dy;
    P.foot = { x, y, heading: 0, walking: false, down: 0 }; P.entering = null; P.dead = 0; P.busted = 0; return P; };
  const post = (W, id, dx, dy) => { const V = poj2Budz(W, id); if (V) foot(W, V, dx, dy); return V; };
  const awake = (W, id) => W.veh.some((V) => V.id === id && V.poj2);
  L.push({ id: 'poj2-parada', map: 'zatoka', zg: ['Z388'], night: false, title: 'Pojazdy: quad, wózek golfowy, „suka”, dźwig i kamper w rzędzie na pasie lotniska',
    check: 'Siedzisz na czerwonym quadzie ratownika na pasie startowym; obok stoją: biało-zielony wózek golfowy pod daszkiem, biała więźniarka z niebieskim pasem '
      + 'i napisem POLICJA (kraty w tylnych oknach), żółty dźwig z wysięgnikiem i paletą cegieł, kremowy kamper z brązowym pasem. Wsiądź do każdego (E): quad '
      + 'rwie i nie grzęźnie w piasku, wózek jest wolny i zwrotny, dźwig ciężki i powolny.',
    setup: (W) => { const p = rw(), Q = poj2New(W, 'QUAD', p.x, p.y - 1.2, 90); W.veh.push(Q); seat(W, Q);
      [['GOLF', 1.4], ['SUKA', 2.8], ['DZWIG', 4.7], ['KAMPER', 6.9]].forEach(([id, dx]) => W.veh.push(poj2New(W, id, p.x + dx, p.y + 0.6, 90))); },
    ok: (W) => { const V = me(W).car; return !me(W).foot && !!V && V.t.quad && ['GOLF', 'SUKA', 'DZWIG', 'KAMPER'].every((k) => W.veh.some((O) => O.id === k)); } });
  L.push({ id: 'poj2-quad', map: 'zatoka', zg: ['Z388'], night: false, title: 'Quad ratownika objeżdża plażę — tam i z powrotem po piasku',
    check: 'Stoisz na plaży; ratownik w czerwonej czapce jedzie quadem wzdłuż plaży, zawraca, staje, gdy ktoś mu wejdzie w drogę. Podejdź i wciśnij E: '
      + 'ratownik wylatuje z siodełka i Cię goni, a quad jedzie po piasku bez grzęźnięcia.',
    setup: (W) => { post(W, 'QUAD', 1.4, -2); }, ok: (W) => awake(W, 'QUAD') && W.veh.some((V) => V.id === 'QUAD' && V.poj2 && V.poj2.kier) });
  L.push({ id: 'poj2-golf', map: 'zatoka', zg: ['Z388'], night: false, title: 'Wózek golfowy Zieleni Miejskiej jeździ po parku',
    check: 'Stoisz w parku; ogrodnik w zielonej czapce jedzie wózkiem golfowym tam i z powrotem. E przy wózku — ogrodnik ucieka z krzykiem, '
      + 'a Ty jedziesz cichym, wolnym wózkiem.',
    setup: (W) => { post(W, 'GOLF', 1.4, -2); }, ok: (W) => awake(W, 'GOLF') });
  L.push({ id: 'poj2-suka', map: 'zatoka', zg: ['Z388'], night: false, title: '„Suka” zabiera zatrzymanego z ulicy i wiezie go na komisariat',
    check: 'Przed Tobą policjant trzyma zatrzymanego; podjeżdża biało-niebieska więźniarka, otwiera tylne drzwi, policjant wprowadza go do środka i wsiada; '
      + '„suka” odjeżdża na komisariat (komunikat: „suka” wiezie zatrzymanych; potem — w areszcie).',
    setup: (W) => { const S = start(), V0 = drive(W, S.x, S.y, 'N'), h = V0.st.heading * D2R, x = V0.st.x + Math.cos(h) * 1.2 + Math.sin(h) * 3.5,
      y = V0.st.y - Math.sin(h) * 1.2 + Math.cos(h) * 3.5, c = poj2ZatrzTu(W, x + 0.6, y); if (!c) return;
      const V = poj2New(W, 'SUKA', c.edge.ax, c.edge.ay, DIRS[c.edge.dir][2], { ai: { lane: 0, d: c.edge.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: 0.12, yieldT: 99999 } });
      V.svc = { call: c, base: TOWNBASE.suka, phase: 'work', t0: W.cycle, workT: SVC.work.suka }; c.unit = V; W.veh.push(V); },
    ok: (W) => W.veh.some((V) => V.t.suka && V.svc) && (W.peds.some((p) => p.poj2 && p.poj2.k === 'zatrz') || W.veh.some((V) => V.t.suka && V.poj2N > 0)) });
  L.push({ id: 'poj2-zawod-suka', map: 'zatoka', zg: ['Z388', 'Z370'], night: false, title: 'Zlecenie: kurs więźniarki — K, zatrzymany, komisariat',
    check: 'Siedzisz w „suce” na służbie: dyspozytor podaje patrol z zatrzymanym (pierścień ZATRZYMANY). Dojedź, stań przy nich — policjant wprowadza go do tyłu; '
      + 'wieź na komisariat (pierścień KOMISARIAT) i stań — zapłata i komunikat w radiu.',
    setup: (W) => { const S = start(), V0 = drive(W, S.x, S.y, 'N'), V = poj2New(W, 'SUKA', V0.st.x, V0.st.y, V0.st.heading); W.veh.push(V); seat(W, V); vehRemove(W, V0, 'scene');
      forceZaw(W, 'suka', me(W)); },
    ok: (W) => { const P = me(W); return !P.foot && !!P.car && P.car.t === VT.SUKA && W.jobs.list.some((o) => o.def === 'suka' && o.by === P.id); } });
  L.push({ id: 'poj2-dzwig', map: 'zatoka', zg: ['Z388'], night: false, title: 'Dźwig samojezdny w cementowni — podpory, wysięgnik, paleta cegieł',
    check: 'Stoisz przy żółtym dźwigu w cementowni: podpory rozłożone, wysięgnik powoli obraca się z paletą cegieł. E przy kabinie — operator w kamizelce '
      + 'wyskakuje i goni Cię; podpory się chowają, wysięgnik kładzie się wzdłuż auta, dźwig jedzie ciężko i powoli.',
    setup: (W) => { post(W, 'DZWIG', 1.6, -1.5); }, ok: (W) => awake(W, 'DZWIG') });
  L.push({ id: 'poj2-dzwig-miasto', map: 'miasto', zg: ['Z388'], night: false, title: 'Dźwig samojezdny na placu cementowni w Mieście',
    check: 'Stoisz przy żółtym dźwigu za płotem cementowni: podpory rozłożone, wysięgnik obraca się z paletą cegieł. '
      + 'E przy kabinie — operator wyskakuje i goni Cię, a dźwig rusza ciężko i powoli po placu.',
    setup: (W) => { post(W, 'DZWIG', 1.6, -1.5); }, ok: (W) => awake(W, 'DZWIG') });   // (v273e, D1660: the crane on every board)
  L.push({ id: 'poj2-dzwig-wies', map: 'wies', zg: ['Z388'], night: false, title: 'Dźwig samojezdny przy remoncie kościoła na wsi',
    check: 'Stoisz przy żółtym dźwigu pod ścianą kościoła na placu we wsi: podpory rozłożone, wysięgnik z paletą cegieł nad dachem. E przy kabinie — '
      + 'operator wyskakuje i goni Cię; dźwig rusza od ściany kościoła na plac, ciężko i powoli.',
    setup: (W) => { post(W, 'DZWIG', 1.6, 1.5); }, ok: (W) => awake(W, 'DZWIG') });   // (by its cab on the square's side: behind it the church's wall)
  L.push({ id: 'poj2-kamper', map: 'zatoka', zg: ['Z388'], night: false, title: 'Kamper przy plaży, właściciel przy grillu',
    check: 'Kremowy kamper stoi przy plaży, obok właściciel przy grillu (dym, żar, krzesełko). E przy kamperze — właściciel rzuca grilla i biegnie za Tobą.',
    setup: (W) => { post(W, 'KAMPER', -1.6, -2); }, ok: (W) => awake(W, 'KAMPER') && W.peds.some((p) => p.poj2 && p.poj2.k === 'grill') });
  return L;
})(SCENY.kit));
