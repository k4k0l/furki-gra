// @furki rank=2063 view
// furki — the scenes of Z477 (zopony, D1240–D1245; opony.js, opony_ext.js, view_opony.js) on „Miasto nad Zatoką”: a tyre shot through (you with a
// pistol by a parked car), the spike strip at a level-5 roadblock (you in a car before it), the rims' sparks at night on the old airfield's
// runway, a traffic driver with a flat pulling over and kicking it. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive, arm, stand }) => {
  const L = [], rw = () => CITY.places.runway || CITY.places.start;
  const seat = (W, V) => { const P = me(W), old = P.car; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  L.push({ id: 'opony-strzal', map: 'zatoka', zg: ['Z477'], night: false, title: 'Przestrzelona opona: strzał w koło, auto ściąga',
    check: 'Przed Tobą stoi auto z przestrzeloną lewą przednią oponą (spłaszczona, czarna, wystaje spod błotnika); strzel z pistoletu (F) w inne koło — trafione blisko koła '
      + 'pęka (strzał w drzwi opony nie rusza), karabin (X) sieje szerzej. Wsiądź (E) do auta z kapciem: ściąga w lewo, wolniej przyspiesza, przy prędkościomierzu '
      + 'mała ikonka auta z czerwonym kołem i komunikat „przestrzelona opona — lewa przednia”.',
    setup: (W) => { const p = rw(); stand(W, p.x - 1.4, p.y, 90, { clear: 4 }); arm(W, { pistol: 20, mg: 40 });
      const V = pojNowy(W, 'B', p.x, p.y + 0.6, 90); V.ai = null; oponyFlat(W, V, 0); pojNowy(W, 'D', p.x + 1.6, p.y - 0.6, 90).ai = null; },
    ok: (W) => W.veh.some((V) => V.opony && V.opony.k[0] === 1) });
  L.push({ id: 'opony-kolczatka', map: 'zatoka', zg: ['Z477'], night: false, title: 'Kolczatka przy blokadzie: wszystkie opony w strzępach',
    check: 'Przed Tobą blokada policji (dwa radiowozy w poprzek), a przed nimi na jezdni kolczatka — ciemny pas z kolcami i żółto-czarnymi końcami. Jedź prosto (↑): każda '
      + 'opona, która po niej przejedzie, pęka; auto ściąga, buja tyłem, po chwili jazdy na kapciach sypie gumą i zostają felgi.',
    setup: (W) => { const p = rw(), P = me(W), V = seat(W, pojNowy(W, 'B', p.x - 7, p.y, 90)); V.ai = null; Object.assign(V.st, { v: 0 });
      const a = addCop(W, p.x, p.y - 0.7, 0, 'POLICE', 'block', P.id), b = addCop(W, p.x, p.y + 0.7, 0, 'POLICE', 'block', P.id); b.cop.u = a.cop.u = 9001;
      P.wanted = 5; P.roadblock = true; P.wantedT = W.cycle; stepOpony(W); },
    ok: (W) => !!(W.kolczatki && W.kolczatki.length) });
  L.push({ id: 'opony-felgi-noc', map: 'zatoka', zg: ['Z477'], night: true, title: 'Jazda na feldze nocą: iskry spod auta',
    check: 'Noc, pas starego lotniska, Twoje auto ma lewą przednią i lewą tylną na samych felgach (szare tarcze, strzępy gumy). Dodaj gazu (↑): spod lewego boku lecą '
      + 'jasnopomarańczowe iskry, auto ściąga w lewo i ucieka bokiem w zakręcie, jedzie wyraźnie wolniej; ikonka auta przy prędkościomierzu ma dwa ciemnoczerwone koła.',
    setup: (W) => { const p = rw(), V = seat(W, pojNowy(W, 'A', p.x - 6, p.y, 90)); V.ai = null; for (const i of [0, 2]) { oponyFlat(W, V, i); V.opony.k[i] = 2; } },
    ok: (W) => { const V = me(W).car; return !!V && !!V.opony && V.opony.k[0] === 2 && V.opony.k[2] === 2; } });
  L.push({ id: 'opony-kierowca', map: 'zatoka', zg: ['Z477'], night: false, title: 'Kierowca z kapciem zjeżdża, wysiada, kopie oponę i klnie',
    check: 'Auto z ruchu przed Tobą właśnie złapało gumę (prawa przednia): zwalnia, zjeżdża do krawężnika i staje; kierowca wysiada przy przebitym kole, kopie je '
      + 'i klnie w dymku („Kurwa, kapeć!” i podobne), po kilku sekundach wsiada i kuleje dalej powoli.',
    setup: (W) => { const P = me(W), a = P.car ? P.car.st : P.foot; const V = W.veh.filter((U) => U.ai && !U.t.bus && !U.t.moto && !U.svc && oponyHas(U))
      .sort((A, B) => Math.hypot(A.st.x - a.x, A.st.y - a.y) - Math.hypot(B.st.x - a.x, B.st.y - a.y))[0];
      if (V) { oponyFlat(W, V, 1); const h = V.st.heading * D2R, free = (x, y) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - 0.3 && x < F.x1 + 0.3 && y > F.y0 - 0.3 && y < F.y1 + 0.3);
        const at = [1.8, -1.8, 2.6, -2.6, 1.2, -1.2].map((d) => [V.st.x - Math.cos(h) * d - Math.sin(h) * 1.5, V.st.y + Math.sin(h) * d - Math.cos(h) * 1.5]).find(([x, y]) => free(x, y));
        if (at) stand(W, at[0], at[1], V.st.heading, { clear: 0.2 }); } },
    ok: (W) => W.veh.some((V) => V.ai && V.opony && V.opony.k[1] === 1) });
  return L;
})(SCENY.kit));
