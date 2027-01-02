// @furki rank=2057 view
// furki — zui1 (Z429, Z457, Z455; D930–D935; PLAN-RAMY §3 pt 7: a feature's own scenes file): the screen in a crowded moment and the snow by
// night — to look at the layout (nothing on the gauges) and at the snow (flakes, white pavements, dark streets).
SCENY.push(...(({ me, drive }) => {
  const L = [], tape = (W, op, a) => { const m = tapeSend(W, op, a, 'host'); if (m && m.seq) stepTape(W); return m; };
  const run = (W, n) => { for (let k = 0; k < n; k++) { tick(W, W.bots ? { players: { [W.players[0].id]: NOCTL, ...botControls(W) } } : NOCTL); if (W.bots) botsThink(W); W.sfx.length = 0; } };
  L.push({ id: 'ekran-tryb-tlok', map: 'zatoka', zg: ['Z429', 'Z457'], night: false, title: 'Ekran w tłoku: tryb, wujek, SMS, trzy odznaki i policja naraz',
    check: 'Derby z botami, policja Cię szuka, wujek opowiada dowcip, przychodzi SMS i trzy odznaki naraz — wujek (a po dowcipie jego zielony SMS) mówi w jednym oknie '
      + 'w lewym górnym rogu, ramka trybu stoi pod gwiazdkami, pod nią jedna karta „ODZNAKI ×3”, a z prawej między NITRO a mapką jedna tabela z punktami derby (bez FRAGI). '
      + 'Nic nie leży na gwiazdkach, zegarze, prędkościomierzu, NITRO ani mapce.',
    setup: (W) => { if (typeof czatOn === 'function') czatOn(); if (typeof kronOn === 'function') kronOn(); tape(W, 'tryb.start', { id: 'derby', boty: 2, wariant: 0, gdzie: 0 }); run(W, 5 * 23);
      const P = me(W); P.wanted = 2; const L0 = (n, k, text) => ({ kind: 'chat', n, who: 'mg', name: 'Wujek Zdzisiek', k, text, dla: P.id });
      if (typeof czatShow === 'function') { czatShow(L0(9001, 'q', 'Wiesz, czemu bałwan nie jeździ w derby? Bo ma marchewkę zamiast kierownicy.'));
        czatShow(L0(9002, 'sms', 'Kolego, nie rozbij mi tego auta, to po szwagrze.')); }
      if (typeof kronBadge === 'function') for (const b of ['grillmistrz', 'blacharz', 'drogowiec']) kronBadge(b, P.id); },
    ok: (W) => !!me(W) && !!W.tryb && W.tryb.id === 'derby' });
  if (typeof SNIEG === 'object' && SNIEG.on) L.push({ id: 'pog-snieg-noc',   // (D2190, v277c: the snow scene only with snow — v281r D2731: on again)
    map: 'zatoka', zg: ['Z455'], day: { h: 22 }, title: 'Śnieżyca nocą: płatki, białe chodniki, ciemna jezdnia',
    check: 'Noc i zamieć: gęste płatki lecą skośnie z wiatrem — bliskie duże z cieniem, dalekie drobne i krótkie smugi — widać je też na białym. Chodniki, podwórka i dachy są białe '
      + '(pod latarniami ciepła biel, między nimi sinoszare — nie różowe ani pomarańczowe), '
      + 'jezdnia ciemnoszara od błota pośniegowego, więc ulice, auta i ludzie są czytelne; tylko brzegi obrazu zachodzą siną mgiełką, środek jest czysty.',
    setup: (W) => { RAINS.force = pogSet('snieg'); drive(W, 205, 132, 'E'); if (typeof pogSnowSettle === 'function') pogSnowSettle(W); },   // (v281r: lying settled)
    ok: (W) => !!me(W) && pogNow(W).id === 'snieg' });
  return L;
})(SCENY.kit));
