// @furki rank=2043 view
// furki — the scenes of M2 „Broń i skutki” (skutki.js, bron.js, view_bron.js; D563–D567; PLAN-RAMY §3 pt 3: a feature's own scenes file): a
// scene per weapon on the default board — the pistol's crawling wounded and the machine gun that kills at once (Z358), the chainsaw (Z359),
// the ray gun through a queue (Z360), the Tesla bomb into a group (Z361), the stronger tearing of a rocket's blast (Z343) — and the new crates
// by the start (decision 2). People are set standing where the scene needs them (crowd.js newPed), the weapons in your hand (kit arm).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [], free = (x, y, m = 0.3) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const spot = (len, wide) => { const s = CITY.places.start; for (let d = 2; d < 30; d += 0.5) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]]) {
    const x = s.x + dx, y = s.y + dy; let ok = true; for (let u = -0.5; u <= len + 0.6 && ok; u += 0.25) for (const v of [-wide, 0, wide]) if (!free(x + u, y + v, 0.15)) ok = false;
    if (ok) return [x, y]; } return [s.x, s.y]; };
  const folk = (W, pts) => pts.map(([x, y], i) => { const p = newPed(W, x, y, 'idle'); Object.assign(p, { h: 270, timer: 1400, picked: true, col: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'][i % 6] });
    return p; });
  const park = (W, x, y) => { const V = me(W).car; if (!V) return;   // (your car out of the scene's way)
    for (const [a, b] of [[x - 4, y], [x, y + 4], [x, y - 4], [x - 6, y + 3]]) if (free(a, b, 0.8)) { Object.assign(V.st, { x: a, y: b, v: 0 }); return; } };
  const onFoot = (W) => { const f = me(W).foot; return !!f && free(f.x, f.y, 0); };
  L.push({ id: 'bron-pistolet', map: 'zatoka', zg: ['Z358'], title: 'Pistolet rani, karabin zabija: ranni czołgają się i wykrwawiają',
    check: 'Dwóch przechodniów przed Tobą już dostało z pistoletu: leżą twarzą w dół i czołgają się od Ciebie, zostawiając krwawą smugę, coraz wolniej, i po kilkunastu '
      + 'sekundach wykrwawiają się. Strzel (F) do stojących — jedna kula z pistoletu i ranny pełznie, drugi strzał, cios albo auto go dobija, a karabin (X) kładzie od razu.',
    setup: (W) => { const [x, y] = spot(3, 1); stand(W, x, y, 90, { clear: 5 }); arm(W, { pistol: 20, mg: 40 }); park(W, x, y);
      const P = folk(W, [[x + 1.2, y + 0.35], [x + 1.5, y - 0.4], [x + 2.2, y], [x + 2.6, y + 0.6], [x + 2.8, y - 0.7]]);
      for (const p of P.slice(0, 2)) SKUTEK.rana.na(W, p, { P: me(W), from: [x, y] }); },
    ok: (W) => onFoot(W) && W.peds.filter((p) => p.mode === 'czolga').length >= 2 && me(W).weapon === 'pistol' });
  L.push({ id: 'bron-pila', map: 'zatoka', zg: ['Z359'], title: 'Piła łańcuchowa: rozczłonkowanie',
    check: 'W ręku piła łańcuchowa (jej ikona w rogu), paliwa na ok. 9 s cięcia. Podejdź do przechodniów przed Tobą i trzymaj F: piła warczy i tnie — ręce, nogi i głowa '
      + 'odpadają osobno, krew tryska na chodnik, a odcięte kawałki kopniesz jak piłkę.',
    setup: (W) => { const [x, y] = spot(2, 0.8); stand(W, x, y, 90, { clear: 5 }); arm(W, { saw: 99 }); park(W, x, y);
      folk(W, [[x + 0.45, y], [x + 0.9, y + 0.25], [x + 1.1, y - 0.3], [x + 1.6, y + 0.1]]); },
    ok: (W) => onFoot(W) && me(W).weapon === 'saw' && W.peds.filter((p) => p.picked && p.mode === 'idle').length >= 4 });
  L.push({ id: 'bron-laser', map: 'zatoka', zg: ['Z360'], title: 'Promień (ray gun) przez kolejkę: każdy w popiół z pikseli',
    check: 'Przed Tobą kolejka ośmiu przechodniów w jednej linii. Strzel promieniem (F): zielony promień przechodzi przez wszystkich aż do ściany albo auta, a każdy '
      + 'trafiony rozsypuje się w piksele — kolorowe kwadraciki odpadają z sylwetki, szarzeją i opadają w kupkę popiołu z żarzącymi się okruchami.',
    setup: (W) => { const [x, y] = spot(5, 0.5); stand(W, x, y, 90, { clear: 6 }); arm(W, { ray: 12 }); park(W, x, y);
      folk(W, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [x + 0.9 + i * 0.5, y + (i % 2 ? 0.04 : -0.04)])); },
    ok: (W) => onFoot(W) && me(W).weapon === 'ray' && W.peds.filter((p) => p.picked && p.mode === 'idle').length >= 8 });
  L.push({ id: 'bron-tesla', map: 'zatoka', zg: ['Z361'], title: 'Bomba Tesli w grupkę: porażenie wszystkich w promieniu',
    check: 'Rzuć bombę Tesli (F) w grupkę przed Tobą: niebieski błysk, łuki prądu biegną do każdego w promieniu, ludzie trzęsą się w błyskach jak na trzeciej szynie '
      + '(raz kościotrup, raz ciało), po ok. 2 s padają zwęgleni. Nie stój za blisko — porazi i Ciebie; w aucie jesteś bezpieczny.',
    setup: (W) => { const [x, y] = spot(4.5, 1.6); stand(W, x, y, 90, { clear: 7 }); arm(W, { tesla: 3 }); park(W, x, y); const c = [x + 3.4, y];
      folk(W, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [c[0] + Math.cos(i * 0.785) * (0.5 + (i % 3) * 0.4), c[1] + Math.sin(i * 0.785) * (0.5 + (i % 3) * 0.4)])); },
    ok: (W) => onFoot(W) && me(W).weapon === 'tesla' && W.peds.filter((p) => p.picked && p.mode === 'idle').length >= 8 });
  L.push({ id: 'bron-rozrywanie', map: 'zatoka', zg: ['Z343'], title: 'Mocniejsze rozrywanie: rakieta w grupkę',
    check: 'Strzel z wyrzutni (F) w grupkę przed Tobą: wybuch rozrywa mocniej niż dotąd — prawie każdy traci ręce, nogi albo głowę, części latają dalej, krwi i '
      + 'kawałków więcej. Przejedź też szybko autem po kimś — kończyny odpadają częściej niż przed v254.',
    setup: (W) => { const [x, y] = spot(4.5, 1.2); stand(W, x, y, 90, { clear: 7 }); arm(W, { rocket: 5 }); park(W, x, y);
      folk(W, [[x + 3.6, y], [x + 3.9, y + 0.5], [x + 3.9, y - 0.5], [x + 4.3, y + 0.2], [x + 4.4, y - 0.3], [x + 3.4, y + 0.8]]); },
    ok: (W) => onFoot(W) && me(W).weapon === 'rocket' && W.peds.filter((p) => p.picked && p.mode === 'idle').length >= 6 });
  L.push({ id: 'bron-skrzynie', map: 'zatoka', zg: ['Z358', 'Z359', 'Z360', 'Z361'], title: 'Nowe bronie w skrzyniach przy starcie',
    check: 'Przed Tobą trzy skrzynie z nowymi broniami — piła łańcuchowa, promień i bomba Tesli (w zwykłej grze leżą tuż przy starcie, a na planszy rzadziej w zwykłych skrzyniach). '
      + 'Rozbij skrzynię ciosem, strzałem albo autem i wejdź na broń: jej ikona na ziemi i w rogu, nazwa i podpowiedź w dzienniku.',
    setup: (W) => { const [x, y] = spot(2.6, 0.5); stand(W, x, y, 90, { clear: 2 }); park(W, x, y);
      BRON.types.forEach((t, i) => { const c = W.crates.find((q) => q.type === t && q.st === 'crate'); if (c) Object.assign(c, { x: x + 0.8 + i * 0.7, y: y + 0.3 }); }); },
    ok: (W) => onFoot(W) && BRON.types.every((t) => W.crates.some((c) => c.type === t && c.st === 'crate' && Math.hypot(c.x - me(W).foot.x, c.y - me(W).foot.y) < 3)) });
  return L;
})(SCENY.kit));
