// @furki rank=2103 view
// furki — v281r (Z495 the snow back, building up like powder; D2730–D2736; PLAN-RAMY §3 pt 3: a feature's own scenes file). The snow lying
// settled (the core's cover full: the grip and the picture both), and the snow melting after it stopped — on the zatoka's street by the
// harbour (scenes_pogoda.js's place). The build-up from zero and at 40 %: scenes_v281h.js snieg-proszek, snieg-proszek-pol.
SCENY.push(...(({ me, drive }) => {
  const L = [], carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car); };
  if (typeof SNIEG !== 'object' || !SNIEG.on || typeof pogSnowSettle !== 'function') return L;   // (?snieg=0: no snow scenes)
  L.push({ id: 'snieg-pelny', map: 'zatoka', zg: ['Z495'], day: { h: 12 }, title: 'Śnieg napadał do końca: białe chodniki, auto ślizga się',
    check: 'Śnieg pada od kilku minut i leży już cały: chodniki, podwórka i płaskie dachy białe, jezdnia szara od błota pośniegowego. Ruszaj i hamuj — auto '
      + 'buksuje i hamuje długo, tak jak wygląda (przyczepność czyta ten sam śnieg co obraz). Z ?sniegnar=0 śnieg jak w v276: równo biało od razu, bez plam.',
    setup: (W) => { RAINS.force = pogSet('snieg'); drive(W, 205, 132, 'E'); pogSnowSettle(W, 1); },
    ok: (W) => carOK(W) && pogNow(W).id === 'snieg' && pogNow(W).snow > 0.99 });
  L.push({ id: 'snieg-taje', map: 'zatoka', zg: ['Z495'], day: { h: 12 }, title: 'Śnieg przestał padać i topnieje plamami',
    check: 'Przestało padać, słońce: przez niecałe dwie minuty biel znika plamami — najpierw z najwyższych miejsc, łaty kurczą się do zagłębień, płaskie dachy '
      + 'ciemnieją jeden po drugim, aż zostaje sucha jezdnia. Auto trzyma się tym lepiej, im mniej śniegu pod kołami.',
    setup: (W) => { RAINS.force = pogSet('sucho'); drive(W, 205, 132, 'E'); const c = W.cycle | 0; W.pogSn = { c0: c - SNIEGNAR.in - POG.lezy, c1: c - POG.lezy }; },
    ok: (W) => carOK(W) && pogNow(W).id === 'sucho' && pogNow(W).snow > 0 });
  return L;
})(SCENY.kit));
