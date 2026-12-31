// @furki rank=2087 view
// furki — v281c (Z489; D2440–D2446; smierci.js, view_smierci.js): a vehicle's own death — one scene per signature in 1.0: the combine mows a row across its
// header, the sweeper spins one till he bursts, the fire engine's water pins two to a wall, the tank grinds, the bus leaves a stain, the ice-cream van
// launches. On „Miasto nad Zatoką”: the old airfield's runway (open, flat) — the fire engine before the nearest building's wall with room in front of it.
// People stand still (cool: no jump aside) so the death is there to see at once; ?smierci=0 shows the same place as v280.
SCENY.push(...(({ me }) => {
  const L = [], rw = () => CITY.places.runway || CITY.places.start;
  const seat = (W, id, x, y, h) => { const P = me(W), old = P.car, V = { id, t: VT[id], st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y, w: 0 }, dmg: 0, state: 'ok', fireT: 0 };
    vehRemove(W, W.veh.filter((Q) => Q !== old && Math.hypot(Q.st.x - x, Q.st.y - y) <= 8), 'scene'); W.peds = W.peds.filter((p) => p.dog || p.role || Math.hypot(p.x - x, p.y - y) > 8);
    W.veh.push(V); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0; P.car = V; if (old && old !== V) vehRemove(W, old, 'scene');
    W.drive = W.veh.indexOf(V); P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 }; return V; };
  const stood = (W, pts) => pts.map(([x, y]) => Object.assign(newPed(W, x, y, 'idle'), { timer: 3000, cool: 3000, h: 270 }));
  const row = (W, V, d, lat) => { const a = V.st.heading * D2R, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)];
    return stood(W, lat.map((l) => [V.st.x + f[0] * (V.t.L / 2 + d) + r[0] * l, V.st.y + f[1] * (V.t.L / 2 + d) + r[1] * l])); };
  const inIt = (W, id) => { const P = me(W); return !P.foot && !!P.car && P.car.id === id && W.veh.includes(P.car); };
  const runOver = (id, title, check) => ({ id: `smierc-${{ TANK: 'czolg', BUS: 'autobus', ICE: 'lodziarka' }[id]}`, map: 'zatoka', zg: ['Z489'], night: false, title, check,
    setup: (W) => { const p = rw(), V = seat(W, id, p.x - 3, p.y, 90); W.sceneSm = row(W, V, 2.2, [-0.25, 0.3, 0.05]).length; },
    ok: (W) => inIt(W, id) && W.sceneSm === 3 && SMIERC.on });
  L.push({ id: 'smierc-kombajn', map: 'zatoka', zg: ['Z489'], night: false, title: 'Kombajn kosi całą szerokością hedera — defilada ludzi na sieczkę',
    check: 'Siedzisz w kombajnie na pasie starego lotniska, a przed Tobą w poprzek pasa stoi szereg ośmiu ludzi — ruszaj (W). Żółta belka hedera, szersza niż '
      + 'kombajn, kosi naraz wszystkich w swoim pasie, także tych z boku obok kabiny: ciała rozpadają się na kawałki, z prawego boku tryska krwawa mgiełka, '
      + 'na betonie zostają plamy, w pasku „skoszony kombajnem” (z ?smierci=0 ci z boku przeżyją, a środkowi tylko odskoczą).',
    setup: (W) => { const p = rw(), V = seat(W, 'COMBINE', p.x - 3, p.y, 90); W.sceneSm = row(W, V, 2.4, [-0.75, -0.55, -0.35, -0.12, 0.12, 0.35, 0.55, 0.75]).length; },
    ok: (W) => inIt(W, 'COMBINE') && W.sceneSm === 8 && SMIERC.on });
  L.push({ id: 'smierc-zamiatarka', map: 'zatoka', zg: ['Z489'], night: false, title: 'Zamiatarka kręci człowieka coraz szybciej, aż się rozleci',
    check: 'Siedzisz w zamiatarce, przed Tobą dwie osoby — jedź powoli (W) prosto na nie. Szczotki wciągają człowieka i kręcą nim przed maską coraz szybciej, '
      + 'krew pryska dookoła, a po niecałych dwóch sekundach rozlatuje się na wszystkie strony w krwawych kawałkach („wkręcony w szczotki zamiatarki”; '
      + 'z ?smierci=0 tylko odskakują albo lądują na masce).',
    setup: (W) => { const p = rw(), V = seat(W, 'SWEEP', p.x - 3, p.y, 90); W.sceneSm = row(W, V, 1.6, [-0.3, 0.35]).length; },
    ok: (W) => inIt(W, 'SWEEP') && W.sceneSm === 2 && SMIERC.on });
  L.push({ id: 'smierc-sikawka', map: 'zatoka', zg: ['Z489'], night: false, title: 'Sikawka przyszpila ludzi do ściany, aż pękną pod ciśnieniem',
    check: 'Siedzisz w wozie strażackim przed ścianą budynku, działko leje wodę (H włącza i wyłącza), a strumień ciska dwiema osobami pod ścianę i trzyma je tam. '
      + 'Krew sączy się spod nich, po niecałych trzech sekundach ciało pęka pod naporem wody i rozpryskuje się po ścianie („rozsadziło go ciśnienie wody”); '
      + 'wyłącz wodę wcześniej — przeżyją i wstaną, a płot ogrodowy ani żywopłot tak nie trzymają.',
    setup: (W) => { const s = CITY.places.start, ok = (x, y) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - 0.3 && x < F.x1 + 0.3 && y > F.y0 - 0.3 && y < F.y1 + 0.3);
      const B = FIXED.filter((F) => F.kind === 'building' && F.x1 - F.x0 >= 3).map((F) => [F, Math.hypot((F.x0 + F.x1) / 2 - s.x, F.y0 - s.y)]).sort((a, b) => a[1] - b[1])
        .map((e) => e[0]).find((F) => { const x = (F.x0 + F.x1) / 2; return [0.4, 1, 1.6, 2.2, 2.8, 3.4, 4, 4.5].every((d) => ok(x, F.y0 - d))
          && !fencesNear(x - 0.6, F.y0 - 4.6, x + 0.6, F.y0).length && !hedgesNear(x - 0.6, F.y0 - 4.6, x + 0.6, F.y0).length; });
      if (!B) return; const x = (B.x0 + B.x1) / 2, V = seat(W, 'FIRE', x, B.y0 - 2, 0); V.cannon = true; W.sceneSm = stood(W, [[x - 0.12, B.y0 - 0.55], [x + 0.16, B.y0 - 0.95]]).length; },
    ok: (W) => inIt(W, 'FIRE') && me(W).car.cannon && W.sceneSm === 2 && SMIERC.on });
  L.push(runOver('TANK', 'Czołg mieli gąsienicami na dwa krwawe pasy',
    'Siedzisz w czołgu na pasie lotniska, przed Tobą trzy osoby — rozpędź się (W) i przejedź je. Zostają dwa długie krwawe pasy po gąsienicach, ciało rozpada się '
      + 'na kawałki, w pasku „zmielony gąsienicami czołgu” (z ?smierci=0 — zwykłe rozjechanie jak autem).'));
  L.push(runOver('BUS', 'Autobus zostawia wielką mokrą plamę',
    'Siedzisz w autobusie na pasie lotniska, przed Tobą trzy osoby — przejedź je z rozpędu. Zostaje wielka plama krwi z rozbryzgami na wszystkie strony, ciało '
      + 'rozpłaszczone, część kończyn oderwana, w pasku „rozpłaszczony autobusem”.'));
  L.push(runOver('ICE', 'Lodziarka wystrzeliwuje człowieka w niebo',
    'Siedzisz w lodziarce na pasie lotniska, przed Tobą trzy osoby — przejedź je z rozpędu. Każda leci wysoko w powietrze (rośnie na ekranie, cień odjeżdża) '
      + 'i spada daleko w fontannie krwi, nad nią napis „TRUSKAWKOWY!”, w pasku „wystrzelony lodziarką w niebo”.'));
  return L;
})(SCENY.kit));
