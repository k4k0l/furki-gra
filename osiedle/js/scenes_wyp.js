// @furki rank=2012 view
// furki — the scenes of M4 „Wypełnienie” (decor.js, view_decor.js; zwyp2, D590–D594; RAMA-A pt 7: a feature's own scenes file): a scene per
// row on the default board — neons at night (Z371), a fire escape up to a roof and the same roof from above (Z372), the 5.12 list's air
// conditioners, graffiti, chimney smoke with the vents' steam, steaming manholes, rubbish bags. Each one stands you near the row's things
// (decorItems: the same places on every page). Rank 2012: before scenes2.js (2030), whose page part reads the list for ?scena=id at load.
SCENY.push(...(({ me, stand, seen, footOK }) => {
  const L = [], all = (k) => decorItems().filter((q) => q.k === k);
  const free = (x, y, m = 0.25) => x > 1 && y > 1 && x < WW - 1 && y < WH - 1 && !inWater(x, y) && !FIXED.some((F) => x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m);
  const spot = (x, y, d0 = 1.2, d1 = 3.2) => { for (let d = d0; d <= d1; d += 0.3) for (let a = 0; a < 24; a++) {
    const px = x + Math.cos(a * Math.PI / 12) * d, py = y + Math.sin(a * Math.PI / 12) * d;
    if (free(px, py)) return [px, py]; } return [x, y]; };
  const out = (q, d) => { for (let k = d; k > 0.3; k -= 0.2) { const [x, y] = decPt(q.F, q.e, q.u, k); if (free(x, y)) return [x, y]; } return spot(q.x, q.y); };
  const busiest = (k, r, f = () => true) => { const A = all(k).filter(f); let b = A[0], bn = -1;   // the item with the most of its kind round it
    for (const q of A) { const n = A.filter((o) => Math.abs(o.x - q.x) < r && Math.abs(o.y - q.y) < r).length; if (n > bn) { bn = n; b = q; } } return b; };
  const face = (x, y, tx, ty) => (Math.atan2(tx - x, ty - y) / D2R + 360) % 360;
  const near = (W, k, n = 1) => all(k).filter((q) => seen(W, q.x, q.y)).length >= n;
  const wallScene = (id, k, zg, night, title, check, n) => L.push({ id, map: 'zatoka', zg, night, title, check,
    setup: (W) => { const q = busiest(k, 2.5), [x, y] = out(q, 1.5); stand(W, x, y, face(x, y, q.x, q.y), { clear: 2 }); },
    ok: (W) => footOK(W) && near(W, k, n) });
  wallScene('wyp-neony', 'neon', ['Z371'], true, 'Neony nocą na ulicy (Miasto nad Zatoką)', 'Noc, stoisz na ulicy w śródmieściu: na ścianach od ulicy neony — BAR, HOTEL, KEBAB, '
    + 'DISCO… — napis w kolorze rurki świeci i rzuca kolorowe światło na chodnik pod sobą; co któryś neon co chwilę miga i gaśnie. Za dnia te same tablice są ciemne.', 1);
  wallScene('wyp-klima', 'klima', ['Z306'], false, 'Klimatyzatory na ścianach bloków', 'Na ścianach bloków wokół Ciebie, na piętrach, szare skrzynki klimatyzatorów '
    + 'z kratką wentylatora (z lewej i z prawej, na ścianach zwróconych do Ciebie), pod nimi zaciek.', 2);
  wallScene('wyp-graffiti', 'graffiti', ['Z306'], false, 'Graffiti na ścianach', 'Nisko na ścianach budynków wokół kolorowe napisy sprayem z czarnym obrysem — '
    + '„ELO”, „KOCHAM CIĘ ASIU”, „FURKI”, „BLOK 13”… Najlepiej widać je na ścianach przy brzegu ekranu; nie zasłaniają drzwi.', 1);
  const ppoz = () => { const A = PPOZ.ladders, s = CITY.places && CITY.places.start; return s ? A.reduce((b, l) => (Math.hypot(l.base.x - s.x, l.base.y - s.y)
    < Math.hypot(b.base.x - s.x, b.base.y - s.y) ? l : b), A[0]) : A[0]; };
  L.push({ id: 'wyp-schody', map: 'zatoka', zg: ['Z372'], night: false, title: 'Schody przeciwpożarowe: wejście na dach',
    check: 'Stoisz u stóp schodów przeciwpożarowych przy bocznej ścianie bloku, przodem do ściany. Idź strzałką do przodu — wchodzisz biegami zygzakiem, '
      + 'na podestach zawracasz, przez attykę wychodzisz na dach, a wejście w szczyt schodów sprowadza Cię z powrotem (E nie wspina).',
    setup: (W) => { const Q = ppoz(); stand(W, Q.base.x, Q.base.y, face(Q.base.x, Q.base.y, Q.wall.x, Q.base.y), { clear: 2.5 }); },
    ok: (W) => { const f = me(W).foot, Q = ppoz(); return !!f && !f.roof && !f.stair && Math.hypot(f.x - Q.base.x, f.y - Q.base.y) < 0.05; } });
  L.push({ id: 'wyp-dach', map: 'zatoka', zg: ['Z372'], night: false, title: 'Na dachu bloku po schodach przeciwpożarowych',
    check: 'Stoisz na dachu bloku przy szczycie schodów przeciwpożarowych: chodzisz po dachu między kominami, attyka trzyma (dłużej pchaj — przejdziesz przez nią i spadniesz). '
      + 'Wejdź w szczyt schodów przy ścianie — schodzisz biegami w dół na chodnik.',
    setup: (W) => { const Q = ppoz(), f = stand(W, Q.top.x, Q.top.y, face(Q.top.x, Q.top.y, Q.wall.x * 2 - Q.top.x, Q.top.y), { clear: 2.5 }); f.roof = ROOFNET; },
    ok: (W) => { const f = me(W).foot; return !!f && !!f.roof && !!onRoofAt(f.x, f.y, 0); } });
  L.push({ id: 'wyp-dym', map: 'zatoka', zg: ['Z306'], night: false, title: 'Dym z kominów i para z wywietrzników na dachach',
    check: 'Wokół bloki: z kominów na dachach unosi się szary dym, a z wywietrzników na dachach biała para, obie znoszone przez wiatr w tę samą stronę.',
    setup: (W) => { const q = busiest('dym_komin', 3, (o) => (o.F.h || 1) <= 3 && !o.F.mil && ['osiedle', 'stare', 'srodmiescie'].includes(o.F.district));
      const [x, y] = spot(q.x, q.y, 1.4, 3); stand(W, x, y, face(x, y, q.x, q.y), { clear: 2 }); },
    ok: (W) => footOK(W) && all('dym_komin').some((q) => seen(W, q.x, q.y)) });
  L.push({ id: 'wyp-studzienki', map: 'zatoka', zg: ['Z306'], night: false, title: 'Parujące studzienki na chodniku',
    check: 'Przed Tobą na chodniku zamknięta studzienka (ciemny krążek), z której unosi się para i rozwiewa się z wiatrem.',
    setup: (W) => { const lot = (o) => LOTS.find((l) => o.x > l.x0 && o.x < l.x1 && o.y > l.y0 && o.y < l.y1) || {};
      const q = busiest('para_studzienka', 6, (o) => ['stare', 'srodmiescie'].includes(lot(o).kind)), [x, y] = spot(q.x, q.y, 0.9, 2.4);
      stand(W, x, y, face(x, y, q.x, q.y), { clear: 2 }); },
    ok: (W) => footOK(W) && near(W, 'para_studzienka', 1) });
  L.push({ id: 'wyp-worki', map: 'zatoka', zg: ['Z306'], night: false, title: 'Worki ze śmieciami pod tylnymi ścianami',
    check: 'Pod tylną ścianą budynku obok Ciebie kupka czarnych, granatowych i zielonych worków ze śmieciami, zawiązanych na górze — z dala od chodnika.',
    setup: (W) => { const q = busiest('worki', 4), [x, y] = out(q, 1.3); stand(W, x, y, face(x, y, q.x, q.y), { clear: 2 }); },
    ok: (W) => footOK(W) && near(W, 'worki', 1) });
  return L;
})(SCENY.kit));
