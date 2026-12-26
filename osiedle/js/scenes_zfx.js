// @furki rank=2031 view
// furki — the zfx batch's scenes (docs/plan-2212.md „Paczka szybkich poprawek widoku i efektów”; D520–D525; PLAN-RAMY §3 pt 3: a feature's own
// scenes file): the puddles' splash as big as the puddle and the speed (Z364), the weapons' icons on the board and in the HUD (Z357), the camera's
// zoom-out (Z382), the cars' paints (Z383), the fire engine's cannon at a garden fence flinging the passers-by as puppets (Z384).
SCENY.push(...(({ me, stand, drive, arm }) => {
  const L = [], road = () => CITYRUNS.find((R) => R.hz && R.b - R.a > 40 && R.o.cls !== 'wiejska');
  const carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car) && !inWater(P.car.st.x, P.car.st.y); };
  const free = (x, y, m = 0.3) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  L.push({ id: 'kaluza-mala', map: 'zatoka', zg: ['Z364', 'Z309'], day: { h: 14, rain: 0.85 }, title: 'Deszcz w mieście: mała kałuża chlapie mało, szybciej trochę więcej',
    check: 'Pada, jedziesz ulicą miasta spokojnie: przejazd przez małą kałużę na jezdni sypie tylko kilka niebieskich igiełek (wcześniej lawina z każdej kałuży). '
      + 'Przyspiesz i przejedź przez większą — chlapie wyraźnie więcej; na postoju w kałuży nic.',
    setup: (W) => { const R = road(); drive(W, R.a + 6, R.c, 'E', { v: 0.14 }); }, ok: (W) => carOK(W) });
  L.push({ id: 'kaluza-duza', map: 'zatoka', zg: ['Z364', 'Z309'], day: { h: 14, rain: 0.85 }, title: 'Deszcz za miastem: duża kałuża w zagłębieniu, szybki przejazd — rozbryzg',
    check: 'Pada, przed Tobą na drodze polnej duża kałuża w zagłębieniu. Wjedź w nią szybko — porządny rozbryzg niebieskich igiełek z obu stron (lawina zostaje dla dużej '
      + 'kałuży i dużej prędkości); wolno przez nią — tylko trochę.',
    setup: (W) => { let b = null; for (const h of WGROUND.hollows) if (!b || h[2] > b[2]) b = h; const P = me(W), V = P.car; P.foot = null; P.entering = null;
      Object.assign(V.st, { x: b[0] - 2.4, y: b[1], heading: 90, phi: 90, v: 0.3, delta: 0, yaw: 0, spin: 0, w: 0 }); },
    ok: (W) => carOK(W) });
  L.push({ id: 'ikony-broni', map: 'zatoka', zg: ['Z357'], title: 'Ikony broni: na planszy i w rogu ekranu',
    check: 'Przed Tobą cztery rozbite skrzynie, każda broń własną ikoną: pistolet (krótki), karabin (długi, drewniana kolba), wyrzutnia (gruba oliwkowa rura z '
      + 'pomarańczową głowicą), miotacz (czerwony zbiornik, płomień); w lewym dolnym rogu ikona pistoletu przed nazwą. Podnieś karabin albo zmieniaj broń X / Z — '
      + 'ikona w rogu zmienia się z bronią, bez broni pięść.',
    setup: (W) => { const s = CITY.places.start, [x, y] = (() => { for (let d = 2; d < 14; d += 0.5) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]])
      if ([0, 0.7, 1.4, 2.1, 2.8].every((u) => free(s.x + dx + u, s.y + dy, 0.25))) return [s.x + dx, s.y + dy]; return [s.x, s.y]; })();
      stand(W, x, y, 90, { clear: 4 }); arm(W, { pistol: 20 });
      W.crates = ['pistol', 'mg', 'rocket', 'flame'].map((type, i) => ({ x: x + 0.7 + i * 0.7, y: y + 0.45, type, st: 'item', t: 0 }));
      const V = me(W).car, spot = [[x + 5, y], [x - 3, y], [x + 1.4, y - 3], [x + 1.4, y + 3.5]].find(([a, b]) => free(a, b, 0.7));
      if (V && spot) Object.assign(V.st, { x: spot[0], y: spot[1], v: 0 }); },   // (your car off the items)
    ok: (W) => !!me(W).foot && W.crates.filter((c) => c.st === 'item').length === 4 });
  L.push({ id: 'oddalenie', map: 'zatoka', zg: ['Z382'], title: 'Oddalenie kamery: siedem poziomów, klawisze − i =',
    check: 'Kamera oddalona na BARDZO DALEKO (szósty z siedmiu poziomów): klawisz − oddala dalej, = przybliża, na górze na chwilę napis „ODDALENIE: …”, to samo w '
      + 'USTAWIENIA → ODDALENIE, na telefonie dwa palce, wybór zostaje po odświeżeniu. Na brzegach bardzo dalekiego kadru bywa mniej ruchu (gra żyje w kadrze oryginału).',
    setup: (W) => { const R = road(); drive(W, R.a + 12, R.c, 'E', { v: 0 }); if (typeof zoomSet === 'function') zoomSet(5, false); },
    ok: (W) => carOK(W) && (typeof ZOOMOUT !== 'object' || ZOOMOUT.k > 1) });
  L.push({ id: 'barwy-aut', map: 'zatoka', zg: ['Z383'], title: 'Barwy aut: szereg stojących aut w kilkunastu kolorach',
    check: 'Przed Tobą na pasie stoi szereg zwykłych aut trzech klas (oddal klawiszem −, by zobaczyć cały): każda ma teraz 14–16 lakierów lat 90. (było po 6) — srebrne, granatowe, bordowe, czarne, grafitowe, oliwkowe… '
      + 'Kolor wynika z numeru auta, więc u gościa w grze sieciowej jest ten sam; żaden nie przypomina koloru z lakierni (policja), więc przemalowanie dalej widać.',
    setup: (W) => { const R = road(), M0 = drive(W, R.a + 6, R.c, 'E', { v: 0, clear: 20 }), x0 = M0.st.x + 2.2, y = M0.st.y, ids = ['B', 'C', 'D'];   // (before you in your lane)
      for (let i = 0; i < 12; i++) { const id = ids[i % 3]; W.veh.push({ id, t: VT[id], uid: 9000 + i * 37, st: { v: 0, heading: 90, phi: 90, delta: 0, yaw: 0, spin: 0, x: x0 + i * 1.35, y, w: 0 },
        dmg: 0, state: 'ok', fireT: 0 }); } },
    ok: (W) => carOK(W) && W.veh.filter((V) => V.uid >= 9000 && V.uid < 9500).length === 12 });   // (its own 12: 9000 + 37 i — v251: the kit's are past 4e6, kitUid)
  L.push({ id: 'sikawka', map: 'zatoka', zg: ['Z384', 'Z70'], title: 'Sikawka: strumień zatrzymuje płot, ludzie lecą jak kukiełki',
    check: 'Siedzisz w wozie strażackim z włączonym działkiem (H), strumień bije w płot ogródka i kończy się na nim, a dwoje przechodniów leci jak kukiełki — ręce i nogi '
      + 'latają — i zatrzymuje się na płocie, nie przelatując przez niego. Wyłącz działko (H): leżą chwilę, wstają tam, gdzie upadli, i idą dalej (tak samo woda z hydrantu).',
    setup: (W) => { let S = null; for (const q of fenceGrid().list) { if (Math.abs(q.y1 - q.y0) > 1e-6 || q.x1 - q.x0 < 1.6) continue; const x = (q.x0 + q.x1) / 2;
        for (const s of [-1, 1]) if ([0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2].every((d) => free(x, q.y0 - s * d)) && [0.6, 1.2].every((d) => free(x, q.y0 + s * d))) { S = { q, x, s }; break; }
        if (S) break; }
      if (!S) return; const { q, x, s } = S, h = s > 0 ? 0 : 180, P = me(W);
      vehRemove(W, W.veh.filter((Q) => Math.hypot(Q.st.x - x, Q.st.y - q.y0) <= 9 && Q !== P.car), 'scene');   // (veh_keep.js: the one way out of W.veh)
      const V = { id: 'FIRE', t: VT.FIRE, st: { v: 0, heading: h, phi: h, delta: 0, yaw: 0, spin: 0, x, y: q.y0 - s * 3.6, w: 0 }, dmg: 0, state: 'ok', fireT: 0 };
      W.veh.push(V); P.car = V; P.foot = null; P.entering = null; V.cannon = true;
      const peds = W.peds.filter((p) => !p.dog && !p.role && !p.cop && (p.mode === 'walk' || p.mode === 'cross')).slice(0, 2);
      peds.forEach((p, i) => Object.assign(p, { x: x + (i ? 0.2 : -0.15), y: q.y0 - s * (1.3 + i * 0.7), h: 0, mode: 'idle', timer: 900, picked: true })); },
    ok: (W) => { const P = me(W); return !P.foot && !!P.car && P.car.id === 'FIRE' && !!P.car.cannon; } });
  return L;
})(SCENY.kit));
