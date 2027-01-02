// @furki rank=2037 view
// furki — the scenes of M8 „Pojazdy jako dane” (pojazdy.js, pojazdy_zad.js, nitro.js, strefy.js; D660–D663; docs/plan-mechaniki.md §4: a scene per row, made
// from the row): on „Miasto nad Zatoką” — each new vehicle at its work (the hearse's undertakers at a body, the TV van filming a burning car, the food truck
// selling by a park, motorcyclists in the traffic), you on duty in each (K pressed), the parade of every row on the old airfield's runway, nitro on the
// runway, the bent zones. The checks run in the core alone (scenes_test.js).
SCENY.push(...(({ me, drive }) => {
  const L = [], start = () => CITY.places.start, rw = () => CITY.places.runway;
  const seat = (W, V) => { const P = me(W), old = P.car; P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const near = (W, V, dx, dy) => { const h = V.st.heading * D2R; return [V.st.x + Math.sin(h) * dy + Math.cos(h) * dx, V.st.y + Math.cos(h) * dy - Math.sin(h) * dx]; };
  const unit = (W, id, kind, x, y, h, d) => { const c = addCall(W, kind, x, y) || W.calls.find((q) => q.kind === kind && !q.done); const V = pojNowy(W, id, x, y, h, { ai: d });
    if (c) { V.svc = { call: c, base: TOWNBASE[kind], phase: 'work', t0: W.cycle }; V.svc.workT = SVC.work[kind]; c.unit = V; V.ai.yieldT = 99999; } return V; };
  const front = (W, k) => { const S = start(); const V = drive(W, S.x, S.y, 'N'); return near(W, V, 1.1, 1.3 + k); };   // (in view: the kerb lane just ahead)
  const busy = (W, k) => W.veh.some((V) => V.t[k] && V.svc && V.svc.phase === 'work');
  L.push({ id: 'poj-parada', map: 'zatoka', zg: ['Z388', 'Z381'], night: false, title: 'Pojazdy: parada nowych wierszy na pasie lotniska — karawan, wóz TV, food truck, motocykl',
    check: 'Siedzisz na motocyklu na środku pasa startowego (motocyklista w kasku na siedzeniu), przed tobą na północnej krawędzi stoją: czarny karawan z trumną '
      + 'pod długą szybą i kwiatami, biały wóz transmisyjny TV z talerzem na dachu, żółto-czerwony food truck z napisem KEBAB. Wsiądź do każdego (E) — każdy jeździ '
      + 'po swojemu (motocykl rwie i skręca ciasno, karawan i food truck jak dostawczak); K w każdym z trzech — zlecenie.',
    setup: (W) => { const p = rw(); seat(W, pojNowy(W, 'MOTO', p.x, p.y - 1.2, 90));
      [['KARAWAN', 1.6], ['TVVAN', 3.2], ['KEBAB', 4.9]].forEach(([id, dx]) => pojNowy(W, id, p.x + dx, p.y + 0.4, 90)); },
    ok: (W) => { const V = me(W).car; return !me(W).foot && !!V && V.t.moto && ['KARAWAN', 'TVVAN', 'KEBAB'].every((k) => W.veh.some((O) => O.id === k)); } });
  L.push({ id: 'poj-karawan', map: 'zatoka', zg: ['Z388'], night: false, title: 'Karawan przyjeżdża po zmarłego — karawaniarze w czerni z noszami',
    check: 'Przed tobą na ulicy stoi czarny karawan, obok na chodniku leży ciało: z tyłu karawanu wysiadają dwaj karawaniarze w czerni z noszami, zabierają ciało i wracają, '
      + 'karawan odjeżdża. W mieście karawan przyjeżdża sam, gdy ciało leży długo, a karetka nie zdążyła (para z karetką).',
    setup: (W) => { const [x, y] = front(W, 0); const p = newPed(W, x + 0.9, y + 0.5, 'walk'); kill(W, p, null, 'pieszy nie żyje', null, false); pojMedDoneScene(W, p);
      unit(W, 'KARAWAN', 'cialo', x, y, 0, 'N'); },
    ok: (W) => busy(W, 'karawan') || W.veh.some((V) => V.t.karawan) });
  L.push({ id: 'poj-tv', map: 'zatoka', zg: ['Z388'], night: false, title: 'Wóz TV filmuje płonące auto — kamera, lampa, REC',
    check: 'Przed tobą płonie zaparkowane auto, obok stoi biały wóz transmisyjny z rozłożonym masztem; przy jego boku operator z kamerą (stożek światła lampy, migające REC) '
      + 'i reporterka z mikrofonem. W mieście wóz TV sam przyjeżdża na wybuchy i pożary.',
    setup: (W) => { const [x, y] = front(W, 0); const B = pojNowy(W, 'B', x, y + 1.7, 0); igniteCar(W, B); unit(W, 'TVVAN', 'tv', x, y, 0, 'N'); },
    ok: (W) => busy(W, 'tv') || W.veh.some((V) => V.t.tv) });
  L.push({ id: 'poj-kebab', map: 'zatoka', zg: ['Z388'], night: false, title: 'Food truck z kebabem na chodniku sprzedaje — markiza, para, kolejka do okienka',
    check: 'Przed tobą żółto-czerwony food truck KEBAB z rozłożoną pasiastą markizą i parą z kominków; przechodnie z chodnika podchodzą do okienka i kupują, potem idą dalej. '
      + 'W mieście food truck sam staje pod parkiem, placem albo plażą (jeden w pobliżu gracza).',
    setup: (W) => { const [x, y] = front(W, 0); const V = pojNowy(W, 'KEBAB', x + 0.45, y, 0); V.pojKebab = { t: W.cycle, sold: 0 }; for (let k = 0; k < 4; k++) { const p = newPed(W, x + 1.2, y - 0.8 + k * 0.5, 'walk'); reroute(p); } },
    ok: (W) => W.veh.some((V) => V.t.kebab && V.pojKebab) });
  L.push({ id: 'poj-moto', map: 'zatoka', zg: ['Z381'], night: false, title: 'Motocykl: jedziesz między autami, motocykliści w ruchu; uderzenie — spadasz jak kukiełka',
    check: 'Siedzisz na czerwonym motocyklu na ulicy, przed tobą jedzie motocyklista w kasku; motocykl rusza szybciej od auta i skręca ciaśniej, '
      + 'motocykliści w ruchu są nieliczni. Uderz w ścianę albo daj się potrącić: lecisz do przodu i leżysz, motocykl przewraca się na bok — E go podnosi.',
    setup: (W) => { const S = start(); const V0 = drive(W, S.x, S.y, 'N'); const M = seat(W, pojNowy(W, 'MOTO', V0.st.x, V0.st.y, V0.st.heading)); vehRemove(W, V0, 'scene');
      const [x, y] = near(W, M, 0, 1.4); pojNowy(W, 'MOTO', x, y, M.st.heading, { ai: 'N', cruise: 0.04 }); },
    ok: (W) => { const V = me(W).car; return !me(W).foot && !!V && V.t.moto; } });
  L.push({ id: 'poj-nitro', map: 'zatoka', zg: ['Z362'], night: false, title: 'Nitro: Shift w sportowym aucie — płomień z wydechu, zryw, pasek NITRO',
    check: 'Sportowe A na pasie lotniska, pod prędkościomierzem pasek NITRO z trzema ładunkami: rozpędź się i z gazem (↑) wciśnij Shift — z wydechu bucha niebiesko-pomarańczowy '
      + 'płomień, auto wyrywa (na starcie koła buksują i dymią), ładunek trwa ok. 2,5 s; puszczony gaz albo hamulec go gasi, sam Shift nic nie robi. Przed tobą kanister N — przejedź po nim: +3 ładunki.',
    setup: (W) => { const p = rw(); const A = seat(W, pojNowy(W, 'A', p.x - 20, p.y - 1.2, 90)); A.nitro = { n: AKCJA.nitro.ladunki, t: 0, t0: 0, held: false };
      W.nitroCans = (W.nitroCans || []).concat([{ x: p.x - 8, y: p.y - 1.2, st: 'ok', t: 0 }]); },
    ok: (W) => { const V = me(W).car; return !me(W).foot && !!V && V.nitro && V.nitro.n > 0; } });
  L.push({ id: 'poj-strefy', map: 'zatoka', zg: ['Z373', 'Z480'], night: false, title: 'Strefy zniszczeń: wgniecenia, odpadające części — auto zostaje autem',
    check: 'Na pasie stoją rozbite auta — B z lekko i B z mocno wgniecionym przodem (zgnieciony róg, przy mocnym bez maski — widać silnik), B z wgiętym bokiem, wóz strażacki '
      + 'ze zgniecionym przodem, B rozbite 20 razy (bez zderzaków, maski, drzwi, szyby wybite — dalej pełnej wielkości) i obok taki sam wrak; nic nie wychodzi poza obrys, '
      + 'koła nie wystają. Ty w sportowym A: uderz w cokolwiek — strefa wgina się płytko tam, gdzie uderzyło, części odpadają i lecą na jezdnię (Z480).',
    setup: (W) => { const p = rw(); seat(W, pojNowy(W, 'A', p.x - 1.6, p.y - 1.2, 90));
      [[-1, 0.06, 'B'], [0.3, 0.25, 'B'], [1.6, -0.2, 'B'], [3.1, 0.9, 'FIRE']].forEach(([dx, J, id]) => { const V = pojNowy(W, id, p.x + dx, p.y + 0.3, 0);
        if (J > 0) strefyHit(V, V.t.L / 2, 0.05, J); else strefyHit(V, 0, V.t.W / 2, -J); });
      [4.6, 6.0].forEach((dx, w) => { const V = pojNowy(W, 'B', p.x + dx, p.y + 0.3, 0), hl = V.t.L / 2, hw = V.t.W / 2;   // Z480 (D1250): 20 blows, then its wreck
        for (let k = 0; k < 20; k++) { const z = (k * 7 + (k >> 2)) % 4, s = ((k * 5) % 7) / 3 - 1, J = (0.2 + 0.3 * (((k * 11) % 13) / 12)) / (k % 3 === 2 ? 1 : 2);
          strefyHit(V, z === 0 ? hl : z === 1 ? -hl : s * hl * 0.8, z < 2 ? s * hw : z === 2 ? hw : -hw, J); }
        if (w) V.state = 'wreck'; }); },
    ok: (W) => W.veh.filter((V) => V.strefy && V.strefy.n).length >= 4 });
  for (const [id, veh, name, what] of [['karawan', 'KARAWAN', 'karawan', 'po ciało do kostnicy'], ['tv', 'TVVAN', 'wóz transmisyjny TV', 'na pożar — nakręć relację'],
    ['kebab', 'KEBAB', 'food truck z kebabem', 'pod park — sprzedaj kebaby']]) {   // (the list is read without the game — make_sceny.mjs: the names here)
    L.push({ id: `poj-zawod-${id}`, map: 'zatoka', zg: ['Z388', 'Z370'], night: false, title: `Zlecenie: ${name} — K, ${what}`,
      check: `Siedzisz w pojeździe „${name}” przy starcie, K już wciśnięte: u dołu pasek zlecenia (zadanie, czas, zapłata), wokół auta strzałka do celu, na mapie w rogu `
        + 'nitka trasy. Dojedź, stań i wykonaj zadanie (karawaniarze z noszami / kamera kręci / ludzie podchodzą do okienka), odbierz zapłatę; K jeszcze raz — rezygnacja.',
      setup: (W) => { const S = start(); drive(W, S.x, S.y, 'N'); forceZaw(W, id, me(W)); },
      ok: (W) => { const P = me(W); return !P.foot && !!P.car && P.car.t === VT[veh] && W.jobs.list.some((o) => o.def === id && o.by === P.id); } }); }
  return L;
})(SCENY.kit));
function pojMedDoneScene(W, p) { for (const c of W.calls || []) if (c.kind === 'med' && !c.done && Math.hypot(c.x - p.x, c.y - p.y) < 0.6) c.done = true; }   // (no ambulance in the scene)
