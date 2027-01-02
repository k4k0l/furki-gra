// @furki rank=2100 view
// furki — v281i (Michał 31.12 01:49–02:20; D2560–D2568; PLAN-RAMY §3 pt 3: a feature's own scenes file): the people's outfits standing, knocked down
// and dead (Z507, view_stroje.js; the harvest's in their own clothes, scen.js SCENSTROJ), the sailors in white by the ship (Z510, marynarze.js),
// the underpass hidden till you go down (Z511, view_przejscie.js), the estate's pitch where the stadium stood (Z516, latka_miejsca.js, pitch.js).
SCENY.push(...(({ me, stand, seenRect, footOK }) => {
  const L = [], free = (x, y) => !fixedNear(x - 0.15, y - 0.15, x + 0.15, y + 0.15).some((F) => x > F.x0 - 0.15 && x < F.x1 + 0.15 && y > F.y0 - 0.15 && y < F.y1 + 0.15) && !inWater(x, y);
  L.push({ id: 'stroje-dozynki', map: 'zatoka', zg: ['Z507'], day: { h: 12 }, title: 'Dożynkowicze i ekipa remontowa: ten sam strój żywy i po potrąceniu',
    check: 'Przed Twoim autem na jezdni sześcioro dożynkowiczów (lniane koszule i słomkowe kapelusze, czerwony i zielony gorset z chustą, grabie) i dwóch '
      + 'z ekipy remontowej (pomarańczowa kamizelka z odblaskowymi szelkami, żółty kask) — postaci z góry jak wszyscy; z ?stroje=0 jak w v280. '
      + 'Rozjedź ich: potrącony, trup i kukła mają ten sam strój (kamizelka z odblaskami i kask, gorset i chusta), a słomkowy kapelusz spada obok głowy.',
    setup: (W) => { const P = me(W), V = P.car; if (!V) return; const h = V.st.heading * D2R, f = [Math.sin(h), Math.cos(h)], r = [Math.cos(h), -Math.sin(h)];
      const cols = ['zn1', 'zn2', 'zn3', 'zn4', 'zn5', 'zn6', 'p2', 'p5'];
      W.sceneStroje = cols.map((c, k) => { const d = 5.5 + (k >> 2) * 1.1, u = ((k % 4) - 1.5) * 0.45, x = V.st.x + f[0] * d + r[0] * u, y = V.st.y + f[1] * d + r[1] * u;
        const p = newPed(W, x, y, 'crewman'); Object.assign(p, { col: c, crew: 'crewman', job: { x, y }, walking: false, h: V.st.heading + 180, ownBud: true }); return p; }).length; },
    ok: (W) => !!me(W).car && W.sceneStroje === 8 && W.peds.filter((p) => /^zn\d$/.test(p.col)).length >= 6 });
  L.push({ id: 'marynarze-statek', map: 'zatoka', zg: ['Z510'], day: { h: 12 }, title: 'Marynarze w bieli przy statku w doku Stoczni',
    check: 'Stoisz na nabrzeżu przy trapie m/s Zatoka: wzdłuż burty chodzą marynarze w białych mundurach (biała czapka z ciemnym otokiem, granatowy '
      + 'kołnierz), przystają twarzą do statku, przy trapie stoi jeden lub dwóch. Przestrasz ich strzałem — uciekają i wracają, zabity leży w bieli; z ?marynarze=0 nikogo.',
    setup: (W) => { const G = typeof marGang === 'function' ? marGang() : null; if (!G) return; stand(W, G[0] - 1.3, G[1] - 1.6, 0, { clear: 0.6 });
      if (typeof stepMarynarze === 'function') stepMarynarze(W, true); },
    ok: (W) => footOK(W) && W.peds.filter((p) => p.mar && p.col === 'marynarz').length >= 4 });
  L.push({ id: 'przejscie-ukryte', map: 'zatoka', zg: ['Z511'], day: { h: 12 }, title: 'Przejście podziemne zakryte, dopóki do niego nie zejdziesz',
    check: 'Nad schodami przejścia pod aleją Nadmorską widać tylko dwa wejścia (schody, barierka, niebieski znak) i jezdnię — tunelu, jego lamp i przechodnia '
      + 'w środku nie widać (z ?ppkryj=0 widać zawsze, jak w v280). Zejdź schodami: tunel pojawia się prześwitem pod jezdnią z lampami i ludźmi, a po wyjściu drugą stroną znów znika.',
    setup: (W) => { if (typeof ppList !== 'function') return; const U = ppList()[0]; if (!U) return; const A = U.path[0], T = U.path[1], d = Math.hypot(T.x - A.x, T.y - A.y) || 1;
      const ux = (T.x - A.x) / d, uy = (T.y - A.y) / d; stand(W, T.x - ux * 0.45, T.y - uy * 0.45, Math.atan2(ux, uy) / D2R, { clear: 0.3 });
      const s = (U.cum[2] + U.cum[3]) / 2, q = ppAt(U, s), p = newPed(W, q.x, q.y, 'cross');
      Object.assign(p, { pp: { i: 0, s, dir: 1, l: U.l, ci: U.ci }, cross: [U.l, U.ci], ownBud: true }); W.scenePp = p; },
    ok: (W) => footOK(W) && !!W.scenePp && !!W.scenePp.pp });
  L.push({ id: 'boisko-zatoka', map: 'zatoka', zg: ['Z516'], day: { h: 12 }, title: 'Boisko jak z pierwszego osiedla zamiast stadionu (Nadmorze)',
    check: 'Na Nadmorzu, gdzie był stadion, boisko jak na pierwszym osiedlu: murawa z liniami, dwie bramki z siatką, ogrodzenie z dziurą od Twojej strony, '
      + 'na mapie (M) napis BOISKO (z ?boisko=0 stary stadion). Sześciu chłopaków gra w piłę — kopnij ją albo wjedź autem, gol daje „GOL!”, a wybitą jeden przynosi przez dziurę.',
    setup: (W) => { const P = typeof PITCHX !== 'undefined' ? PITCHX[0] : null; if (!P) return; const x = (P.hole[0] + P.hole[1]) / 2;
      stand(W, free(x, P.y0 - 1.4) ? x : P.cx, P.y0 - 1.4, 0, { clear: 0.6 });
      if (!W.peds.some((q) => q.pitchId === P.id && q.mode === 'footy')) placePitch(W, !!(W.footyX && W.footyX[P.id]), P); W.sceneBoisko = P.id; },
    ok: (W) => footOK(W) && !!W.sceneBoisko && W.peds.filter((q) => q.pitchId === W.sceneBoisko && q.mode === 'footy').length === 6
      && typeof PITCHX !== 'undefined' && seenRect(W, PITCHX[0]) });
  return L;
})(SCENY.kit));
