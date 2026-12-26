// @furki rank=2033 view
// furki — Z379 / Z386 / Z387 (zport, D512–D519, D530–D533; PLAN-RAMY §3 pt 7: a feature's own scenes file): the estate's kit on „Miasto nad
// Zatoką” — one scene per thing brought over (where it stands is the board's data, map_zatoka_k.js; the map's whole board marks them all —
// view_zport.js). Rank 2017: before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me, stand, footOK, seen }) => {
  const L = [], cam0 = (P) => { P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; };
  const put = (V, x, y, h, v = 0) => { Object.assign(V.st, { x, y, heading: h, phi: h, v, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; return V; };
  function seat(W, V) {   // you behind the wheel of V (the kit's vehicle woken if asleep: kit_town.js kitTake); its driver of the traffic gone
    const P = me(W); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.hp = 100; if (V.ai) { lockDrop(W, V); V.ai = null; }
    P.car = V; W.drive = W.veh.indexOf(V); cam0(P); return V; }
  function myCar(W, x, y, h, v) { const P = me(W), V = P.car && W.veh.includes(P.car) ? P.car : W.veh[0]; seat(W, V); return put(V, x, y, h, v); }
  const away = (W, x, y, r) => { const go = W.veh.filter((V) => V.ai && !V.kit && Math.hypot(V.st.x - x, V.st.y - y) < r); for (const V of go) lockDrop(W, V); vehRemove(W, go, 'scene'); };
  const K = () => (typeof KIT === 'object' && KIT) || {};
  L.push({ id: 'myjnia', map: 'zatoka', zg: ['Z379'], night: false, title: 'Myjnia przy starcie: szczotki kręcą autem i rzucają ludźmi',
    check: 'Twoje auto toczy się w tunel myjni (budynek na prawo od startu, napis MYJNIA): szczotki chwytają je, kręcą nim i wypychają na drugą stronę, '
      + 'zostaje piana (różowa, gdy było we krwi). Przechodnia w tunelu — i Ciebie pieszo — szczotki obracają, przewracają i wypychają.',
    setup: (W) => { away(W, 200, 125, 6); myCar(W, 198.9, 125, 90, 0.09); const p = newPed(W, 201.2, 125.25, 'walk'); p.tx = 205; p.ty = 125.25; },
    ok: (W) => !!K().wash && seen(W, 201, 125) });
  L.push({ id: 'przystanek', map: 'zatoka', zg: ['Z379'], night: false, title: 'Przystanek na ulicy Bloków: kolejka, autobus zabiera pasażerów',
    check: 'Stoisz na nowym przystanku „Blokowisko, Bloków” przy kilku czekających; podjeżdża autobus, zjeżdża do zatoczki, wysiadają pasażerowie, '
      + 'czekający wsiadają, autobus rusza (drugi nowy przystanek: „Starówka, Planty”). Bez scenki: autobusy ruchu wokół Ciebie jadą do najbliższego przystanku — '
      + 'poczekaj na nim minutę, a któryś podjedzie.',
    setup: (W) => { const s = W.stops[1]; if (!s) return; stand(W, s.px + 1.4 * s.nx, s.py + 1.4 * s.ny, 270, { clear: 1 }); away(W, s.x, s.y - 4, 8);
      for (let k = 0; k < 3; k++) { const p = newPed(W, s.px + 0.25 + 0.2 * k, s.py - 0.4 + 0.35 * k, 'busWait'); p.stop = s.id; p.waitT = 0; }
      const h = DIRS[s.dir][2], [dx, dy] = DIRS[s.dir], x = s.x - dx * 9, y = s.y - dy * 9;   // (a bus of the line on its way, 9 b off: in play they come by D538)
      W.veh.push({ uid: W.nextUid++, id: 'BUS', t: VT.BUS, st: { v: 0.08, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', pax: 4,
        ai: { lane: 0, d: s.dir, turn: null, arc: null, wait: 0, hit: 0, cruise: 0.12 } }); },
    ok: (W) => footOK(W) && W.stops.length > 1 && W.veh.some((V) => V.t.bus && Math.hypot(V.st.x - W.stops[1].x, V.st.y - W.stops[1].y) < 10) });
  L.push({ id: 'lodziarz', map: 'zatoka', zg: ['Z379', 'Z387'], night: false, title: 'Lodziarz przy boisku na Blokowisku: melodyjka i gęsi za autem',
    check: 'Siedzisz w aucie z lodami przy boisku Blokowiska, melodyjka gra (H: wyłącz / włącz): ludzie idą do okienka, a gdy jedziesz powoli z melodyjką — '
      + 'idą za Tobą jak gęsi, dopóki jej nie wyłączysz. Bez Ciebie lodziarz jeździ między ulicą Graniczną a Ogrodową i staje przy krawężniku.',
    setup: (W) => { const V = kitTake(W, 'ICE'); if (!V) return; const e = kitLane(59.5, 193, 'E'); away(W, e.x, e.y, 6); seat(W, put(V, e.x, e.y, e.h)); V.tuneT = 1e9; W.sfx.push({ type: 'tune' });
      for (let k = 0; k < 6; k++) { const p = newPed(W, e.x - 1.5 + k * 0.6, e.y - 2.3, 'walk'); p.tx = p.x + 0.2; p.ty = p.y; } },   // (passers-by on the pavement by the van)
    ok: (W) => { const V = me(W).car; return !!V && V.t.ice && V.tuneT > 0 && !me(W).foot; } });
  L.push({ id: 'wysypisko-magnes', map: 'zatoka', zg: ['Z379'], night: false, title: 'Złomowisko w bazie MPO: elektromagnes, którym sterujesz z budki',
    check: 'Stoisz przy budce operatora złomowiska (plac bazy MPO przy Fabrycznej, Zakłady): magnes sam przenosi wraki, a po E w budce sterujesz nim — '
      + 'strzałki wożą, strzał chwyta to, co pod nim (wrak, auto), strzał stawia. Wjedź autem na plac — magnes porwie i Ciebie.',
    setup: (W) => { if (!CAB) return; stand(W, CAB.door[0] + 0.05, CAB.door[1], 270, { clear: 1 }); },
    ok: (W) => footOK(W) && !!yardRect() && !!CAB });
  L.push({ id: 'boisko', map: 'zatoka', zg: ['Z379'], night: false, title: 'Boisko na Blokowisku (było już na zatoce, Z117): mecz i piłka',
    check: 'Stoisz przy boisku na dziedzińcu Blokowiska (przeniesione na zatokę wcześniej, Z117 odcinek 11): chłopaki grają, piłkę można kopnąć i wjechać w nią '
      + 'autem. Obok, na ulicy Granicznej na północ od boiska, zatrzymuje się lodziarz — część graczy biegnie po lody.',
    setup: (W) => { const P = typeof PITCH === 'object' && PITCH; if (!P) return; stand(W, P.x1 + 1.2, P.cy, 270, { clear: 1 }); },
    ok: (W) => footOK(W) && !!W.footy });
  L.push({ id: 'kanal', map: 'zatoka', zg: ['Z379'], night: false, title: 'Kanały (były już na zatoce, Z239): otwarta studzienka przy rynku',
    check: 'Kanały są na zatoce od Z239 — tu otwarta studzienka przy rynku na Starówce, z ekipą: E — schodzisz do kanału, wychodzisz tylko otwartym włazem '
      + '(świeci z góry, napis WYJŚCIE). Druga scenka z kanałem przy starcie: „kanal-wlaz”.',
    setup: (W) => { const M = sewNet().mh.slice().sort((a, b) => Math.hypot(a.x - 150, a.y - 216) - Math.hypot(b.x - 150, b.y - 216))[0]; if (!M) return;
      const n = sewNet().nodes[M.n], ox = M.x - n.x, oy = M.y - n.y, L0 = Math.hypot(ox, oy) || 1; forceManhole(W, M.id, 4000, true);
      stand(W, M.x + ox / L0 * 0.4 + oy / L0 * 1.2, M.y + oy / L0 * 0.4 - ox / L0 * 1.2, (Math.atan2(-oy, ox) / D2R + 360) % 360, { clear: 0.5 }); },
    ok: (W) => footOK(W) && (W.sewer || { open: [] }).open.length > 0 });
  L.push({ id: 'walec', map: 'zatoka', zg: ['Z379', 'Z387'], night: false, title: 'Świeży asfalt i walec na Międzyblokowej',
    check: 'Siedzisz w walcu na świeżym asfalcie Międzyblokowej (pachołki zamykają ten pas, ruch jedzie objazdem): bębny wygładzają koleiny; autem w miękkim '
      + 'asfalcie pełzniesz i zostawiasz koleiny, a ciężkie auta na chodnikach kruszą płyty, które potem naprawia ekipa drogowa.',
    setup: (W) => { const V = kitTake(W, 'ROLLER'), A = W.asph; if (!V || !A) return; away(W, (A.x0 + A.x1) / 2, A.y, 6); seat(W, put(V, A.x0 + 0.8, A.y, 90));
      for (let k = 0; k < 24; k++) W.ruts.push({ x: A.x0 + 0.3 + k * 0.22, y: A.y + (k % 2 ? 0.2 : -0.2), h: 90 }); },
    ok: (W) => { const V = me(W).car; return !!V && V.t.roller && !!W.asph; } });
  L.push({ id: 'arbuzy', map: 'zatoka', zg: ['Z387'], night: false, title: 'Pikap z arbuzami: ostro ruszysz — skrzynie wypadają i pękają',
    check: 'Siedzisz w pikapie z paką pełną skrzyń arbuzów przy hurtowni na Fabrycznej: ruszaj ostro i uderz w coś — skrzynie zsuwają się, wypadają i przy '
      + 'prędkości pękają (arbuzy, plamy); obok wózek widłowy (H podnosi skrzynię), a bez Ciebie pikap jeździ z hurtowni na rynek Starówki.',
    setup: (W) => { const V = kitTake(W, 'VAN') || W.veh.find((U) => U.t.van); if (!V) return; const e = kitLane(119, 100, 'W'); away(W, e.x, e.y, 8);
      seat(W, put(V, e.x, e.y, e.h)); V.cargo = vanCrates(V); },
    ok: (W) => { const V = me(W).car; return !!V && V.t.van && (V.cargo || []).length > 0; } });
  L.push({ id: 'skocznia', map: 'zatoka', zg: ['Z386'], night: false, title: 'Skocznia w terminalu kontenerowym: lot, obrót, twarde lądowanie',
    check: 'Pędzisz alejką terminalu na skocznię (żółte strzałki): auto leci łukiem, rośnie, cień odsuwa się, kamera odjeżdża, lądowanie trzęsie obrazem; '
      + 'skręt na krawędzi albo wjazd bokiem obraca i przechyla auto w locie, a złe lądowanie uszkadza je i wyrzuca Cię przez szybę (druga skocznia: budowa w cementowni).',
    setup: (W) => { away(W, 105, 67, 12); myCar(W, 106.6, 66.9, 90, 0.36); },   // (3.5 b before the lip: held throttle or not, it takes off)
    ok: (W) => MAPCAP.ramps && RAMPS.length > 0 && !me(W).foot });
  L.push({ id: 'skocznia-budowa', map: 'zatoka', zg: ['Z386'], night: false, title: 'Skocznia na budowie w cementowni: rozbieg od ogrodzenia, lot nad placem',
    check: 'Jedziesz autem przez plac cementowni (Zakłady, wjazd bramą w południowym ogrodzeniu) od jego wschodniego ogrodzenia na zachód: skocznia na środku '
      + 'placu wybija auto ponad metr w górę, lot nad placem, lądowanie przed zachodnim ogrodzeniem. Sam: zawróć pod wschodnie ogrodzenie i gaz do dechy.',
    setup: (W) => { const R = RAMPS[1]; if (!R) return; away(W, R.x, R.y, 10); myCar(W, R.x + 1.2, R.y, R.h, 0.42); },   // (just before the ramp at a run-up's speed: coasting from 3.5 b it hopped at 0.20)
    ok: (W) => MAPCAP.ramps && RAMPS.length > 1 && !me(W).foot });
  L.push({ id: 'laweta-rampa', map: 'zatoka', zg: ['Z386', 'Z387'], night: false, title: 'Laweta z opuszczoną platformą jako skocznia (i jej robota)',
    check: 'Laweta z opuszczoną platformą w alejce terminalu: wjedź na nią z rozpędem od tyłu — przelatujesz nad całą lawetą (dalej skocznia); w lawecie H '
      + 'podnosi i opuszcza platformę, druga laweta zrzuca klasyka, a rozbity i porzucony wrak laweta przyjeżdża zabrać.',
    setup: (W) => { away(W, 90, 67, 10); myCar(W, 91.6, 66.9, 90, 0.34); },   // (3.8 b behind the platform)
    ok: (W) => W.veh.concat(W.kitDorm || []).some((V) => V.t.tow && V.ramp) && !me(W).foot });
  L.push({ id: 'grajek', map: 'zatoka', zg: ['Z379'], night: false, title: 'Grajek na rynku: słuchacze, monety w futerale',
    check: 'Na rynku Starówki gra grajek: przechodnie słuchają i wrzucają monety do futerału; kopnij albo potrąć futerał — monety się sypią, ludzie (i Ty) '
      + 'je zbierają, a gdy lodziarz zabierze mu publiczność, grajek się pakuje i idzie dalej.',
    setup: (W) => { const B = W.busker; if (!B || !B.p) return; stand(W, B.p.x - 1.6, B.p.y + 0.15, 90, { clear: 0.5 }); },
    ok: (W) => footOK(W) && !!W.busker });
  L.push({ id: 'betoniarka', map: 'zatoka', zg: ['Z387'], night: false, title: 'Betoniarka w cementowni: zsyp, świeży beton, ślady',
    check: 'Siedzisz w betoniarce w cementowni: H otwiera zsyp (pas w ruchu, kałuża na postoju), świeży beton lepi koła i zbiera ślady butów, słabe auto '
      + 'w nim ugrzęźnie i wezwie lawetę; ładunek uzupełnisz przy silosach.',
    setup: (W) => { const V = kitTake(W, 'MIX'); if (!V) return; seat(W, V); },
    ok: (W) => { const V = me(W).car; return !!V && V.t.mix; } });
  return L;
})(SCENY.kit));
