// @furki rank=2073 view
// furki — the scenes of Z476 (napęd, naped.js) and Z479 (nawierzchnia pod kołami, nawierzchnia.js) on „Miasto nad Zatoką”: the same corner on the gas
// in a rear-driven, a front-driven and a 4×4 car; 4×4 against rear drive in the beach's sand; the tank and the forklift; two wheels on an avenue's
// green median in the rain. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me }) => {
  const L = [], rw = () => CITY.places.runway;
  const seat = (W, V) => { const P = me(W), old = P.car; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const sandSpot = () => { const b = sandBox(); if (!b) return null; for (let x = b[0]; x < b[1]; x += 0.5) for (let y = b[2]; y < b[3]; y += 0.5)
    if (sandAt(x, y) === 1 && sandAt(x, y + 8) === 1 && sandAt(x + 3, y) === 1) return [x, y]; return null; };
  L.push({ id: 'naped-trzy', map: 'zatoka', zg: ['Z476'], night: false, title: 'Napęd: ten sam zakręt na gazie — sportowe A (na tył), B (na przód), wojskowa (4×4)',
    check: 'Siedzisz w sportowym A (napęd na tył) na pasie lotniska: zakręt z gazem w podłodze — tył ucieka i auto skręca ciaśniej, a gaz trzyma poślizg z ręcznego. '
      + 'Obok B (napęd na przód: ten sam zakręt idzie szerzej, gaz sam prostuje poślizg, ślady gumy z przodu) i ciężarówka wojskowa (4×4: spokojna, lekko szeroka).',
    setup: (W) => { const p = rw(); seat(W, pojNowy(W, 'A', p.x, p.y - 1.2, 90)); pojNowy(W, 'B', p.x + 2, p.y + 0.6, 90); pojNowy(W, 'MILTRUCK', p.x + 4.5, p.y + 0.6, 90);
      event(W, 'door', `${VT.A.name} — ${NAPEDS.rwd}`, me(W).id); },
    ok: (W) => !me(W).foot && me(W).car.t.drive === 'rwd' && W.veh.some((V) => V.t.drive === 'fwd') && W.veh.some((V) => V.t.drive === 'awd') });
  L.push({ id: 'naped-piasek', map: 'zatoka', zg: ['Z476'], night: false, title: 'Napęd w piasku plaży: 4×4 wyjeżdża, napęd na tył grzęźnie',
    check: 'Siedzisz w ciężarówce wojskowej (4×4) w sypkim piasku plaży, obok stoi sportowe A (na tył). Gaz w obu: wojskowa rusza i jedzie przez piasek '
      + 'wyraźnie szybciej, A buksuje, zarzuca i zwalnia; na mokrej trawie podobnie — 4×4 rusza pierwsze, przód ostatni.',
    setup: (W) => { const s = sandSpot() || [rw().x, rw().y]; seat(W, pojNowy(W, 'MILTRUCK', s[0], s[1], 0)); pojNowy(W, 'A', s[0] + 2, s[1], 0); },
    ok: (W) => !me(W).foot && me(W).car.t.drive === 'awd' });
  L.push({ id: 'naped-gasienice', map: 'zatoka', zg: ['Z476'], night: false, title: 'Gąsienice i tylna oś skrętna: czołg skręca w miejscu, wózek widłowy zarzuca tyłem',
    check: 'Siedzisz w czołgu na pasie lotniska: stój i skręcaj — obraca się w miejscu, bez poślizgu. Obok wózek widłowy: wsiądź (napis „napęd na przód, skręca tyłem”) '
      + 'i skręć — tył wychodzi na zewnątrz zakrętu, przód trzyma tor.',
    setup: (W) => { const p = rw(); seat(W, pojNowy(W, 'TANK', p.x, p.y - 1.5, 90)); pojNowy(W, 'FORK', p.x + 3, p.y + 0.8, 90); },
    ok: (W) => !me(W).foot && me(W).car.t.drive === 'tracks' && W.veh.some((V) => V.t.drive === 'rear') });
  L.push({ id: 'nawierzchnia-pas', map: 'zatoka', zg: ['Z479'], night: false, title: 'Dwa koła na trawie pasa zieleni, w deszczu: ściąga na trawę, hamowanie mocniej',
    check: 'Pada, siedzisz w sportowym A na alei z prawymi kołami na trawie pasa zieleni: na gazie auto ściąga w prawo na trawę, przy hamowaniu mocniej. '
      + 'Na trawniku ręczny w zakręcie daje na mokrej trawie wyraźnie dłuższy poślizg niż na mokrym asfalcie.',
    setup: (W) => { const S = MEDIANS && MEDIANS.strips.find((q) => !q.hz && q.b - q.a > 12 && q.w); W.weather = { force: 1 };
      const x = S ? S.c - S.w / 2 - 0.02 : rw().x, y = S ? S.a + 1 : rw().y; const V = seat(W, pojNowy(W, 'A', x, y, 0)); V.st.v = 0.2; },
    ok: (W) => !me(W).foot && !!W.weather && W.weather.force > 0 });
  return L;
})(SCENY.kit));
