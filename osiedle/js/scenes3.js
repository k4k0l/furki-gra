// @furki rank=2020 view
// furki — Z138: the scenes' third part (scenes.js holds the first part and its helpers, SCENY.kit; scenes2.js the second and the page part at
// its end). Loaded between them (index.html; make_sceny.mjs and scenes_test read all three), so ?scena sees the whole list.
// Z306 (D261–D262): the household things, the benches; Z308 (D263): grass tufts, tall grass, bushes; Z309 (D264): what a car throws up.
SCENY.push(...(({ me, clear, stand, drive, footOK }) => {
  const L = [], D2 = () => (typeof d2Build === 'function' ? d2Build() : []);
  const carAt = (W, x, y, h) => { const S = me(W).car.st; drive(W, x, y, 'E', { clear: 1.5 }); clear(W, x, y, 3); Object.assign(S, { x, y, heading: h, phi: h, v: 0 }); };
  const carOK = (W) => { const P = me(W), V = P.car; return !P.foot && !!V && W.veh.includes(V) && !inWater(V.st.x, V.st.y); };
  const nearD2 = (W, k, r = 6) => { const P = me(W), o = P.foot || P.car.st; return D2().filter((q) => (!k || q.k === k) && Math.hypot(q.x - o.x, q.y - o.y) < r).length; };
  const house = () => { const H = FIXED.find((F) => F.house && !F.wing && !F.garage && ['dryer', 'hbin', 'pot'].every((k) => D2().some((q) => q.k === k
    && Math.hypot(q.x - (F.x0 + F.x1) / 2, q.y - (F.y0 + F.y1) / 2) < 2.6))); return H; };
  L.push({ id: 'sprzety-domy', map: 'zatoka', zg: ['Z306'], night: false, title: 'Ogrody: suszarka z praniem, kwadratowe kubły, doniczki, krasnal',
    check: 'Stoisz w ogródku za domkiem w Ogrodach: obracana suszarka na pranie z kolorowym praniem, które łopocze na wietrze; przed domem przy furtce kwadratowe '
      + 'kubły na śmieci (szary i kolorowe do segregacji), doniczki przy drzwiach, gdzieniegdzie krasnal i rower oparty o płot. Wsiądź i wjedź w nie: przewracają się, '
      + 'koziołkują i zostają tam, gdzie upadły; kubeł sypie śmieciami.',
    setup: (W) => { const H = house(), q = D2().find((o) => o.k === 'dryer' && Math.hypot(o.x - (H.x0 + H.x1) / 2, o.y - (H.y0 + H.y1) / 2) < 2.6);
      stand(W, q.x + 0.6, q.y + 0.4, 200, { clear: 0.3 }); },
    ok: (W) => footOK(W) && nearD2(W, 'dryer', 2) >= 1 && nearD2(W, null, 5) >= 3 });
  L.push({ id: 'lawki-park', map: 'zatoka', zg: ['Z306'], night: false, title: 'Ławki w parku przy alejkach i na brzegu trawnika od strony chodnika',
    check: 'Jesteś autem w parku: ławki stoją przy alejkach i na skraju trawnika przodem do chodnika (na podwórkach Blokowiska przy piaskownicy, nie pod ścianą bloku). '
      + 'Wjedź w ławkę — przewraca się i koziołkuje, zostaje leżeć, a nikt już na niej nie usiądzie.',
    setup: (W) => { const CT = CITYCT, q = D2().find((o) => o.k === 'bench' && o.seat >= 0 && CT.seats[o.seat].lot.park && o.h === 180); const a = q.h * D2R;
      carAt(W, q.x + Math.sin(a) * 2.2, q.y + Math.cos(a) * 2.2, (q.h + 180) % 360); },
    ok: (W) => carOK(W) && nearD2(W, 'bench', 4) >= 1 });
  L.push({ id: 'bele-siana', map: 'zatoka', zg: ['Z306', 'Z309'], night: false, title: 'Ściernisko z okrągłymi belami siana',
    check: 'Stoisz autem na skraju ścierniska za wsią: rzędy okrągłych bel siana. Wjedź w belę — toczy się przed autem, a z każdego uderzenia sypie się deszcz '
      + 'żółtych igiełek słomy; kwadratowe bele leżą stosami przy stogach w gospodarstwach (stóg też sypie słomą, gdy w niego wjedziesz).',
    setup: (W) => { const F = WGROUND.fields.find((f) => f.crop === 'sciernisko'), q = D2().filter((o) => o.k === 'bale' && o.x > F.rect[0] && o.x < F.rect[1]
      && o.y > F.rect[2] && o.y < F.rect[3]).sort((a, b) => a.x - b.x)[0]; carAt(W, q.x - 2.2, q.y, 90); },
    ok: (W) => carOK(W) && nearD2(W, 'bale', 5) >= 2 });
  L.push({ id: 'kepy-trawy', map: 'zatoka', zg: ['Z308'], night: false, title: 'Kępy trawy, wysoka trawa i krzaczki (technika szuwarów ze stawu)',
    check: 'Stoisz na skraju wsi między polami: wysoka, zaniedbana trawa kołysze się na wietrze, gdzieniegdzie małe krzaki; w mieście na trawnikach ogródków i podwórek '
      + 'niziutkie kępki przystrzyżonej trawy — źdźbła odchylają się w perspektywie jak szuwary przy stawie. Przybliż i oddal widok: z daleka kępek mniej.',
    setup: (W) => { const F = WGROUND.fields.find((f) => f.crop === 'laka'); stand(W, F.rect[0] - 0.9, (F.rect[2] + F.rect[3]) / 2, 90, { clear: 0.3 }); },
    ok: (W) => footOK(W) });
  L.push({ id: 'kaluza-bloto', map: 'zatoka', zg: ['Z309'], day: { h: 14, rain: 0.85 }, title: 'Deszcz: kałuża rozpryskuje niebieskie igiełki, błoto pierdzi kropkami',
    check: 'Pada, stoisz autem na drodze polnej przed kałużą: wjedź w nią — po obu stronach auta lawina niebieskich igiełek wody; dalej po błocie spod tylnych kół '
      + 'co chwilę pryskają brązowe kropki. Na suchym asfalcie nic.',
    setup: (W) => { const h = WGROUND.hollows[0]; carAt(W, h[0] - 2.4, h[1], 90); }, ok: (W) => carOK(W) });
  L.push({ id: 'zywoplot-liscie', map: 'zatoka', zg: ['Z309'], night: false, title: 'Żywopłot: przejazd sypie deszczem zielonych listków',
    check: 'Stoisz autem w ogródku przodem do żywopłotu między działkami: przejedź przez niego — w górę i na boki leci deszcz zielonych listków (piksele), '
      + 'które opadają na trawę i znikają; w wyrwie zostają połamane gałązki.',
    setup: (W) => { const G = hedgeGrid().list, h = G.find((p) => { const hz = p.y1 - p.y0 < p.x1 - p.x0, cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2;
      return !hz && [-1.6, -0.8, 0.8].every((d) => !FIXED.some((F) => cx + d > F.x0 - 0.5 && cx + d < F.x1 + 0.5 && cy > F.y0 - 0.5 && cy < F.y1 + 0.5)); });
      carAt(W, (h.x0 + h.x1) / 2 - 1.6, (h.y0 + h.y1) / 2, 90); }, ok: (W) => carOK(W) });
  return L;
})(SCENY.kit));
