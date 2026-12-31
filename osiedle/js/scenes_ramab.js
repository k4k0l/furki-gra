// @furki rank=2027 view
// furki — framework B (D307, D308; PLAN-RAMY §3 pt 3: a feature's own scenes file): the town's rain puddles throwing Z309's blue needles (the one
// emitter, view_surfx.js) and the slip from the ground's grip (Z301 F4, slip.js POSLIZG — off in the game until Michał's A/B; on in this scene
// unless the address says ?poslizg=0, so the same scene twice is the A/B).
SCENY.push(...(({ me, drive }) => {
  const L = [], carOK = (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car) && !inWater(P.car.st.x, P.car.st.y); };
  const road = () => CITYRUNS.find((R) => R.hz && R.b - R.a > 40 && R.o.cls !== 'wiejska');   // (a long town street, west → east)
  L.push({ id: 'kaluza-miasto', map: 'zatoka', zg: ['Z309', 'Z218'], day: { h: 14, rain: 0.85 }, title: 'Deszcz w mieście: kałuże sypią niebieskimi igiełkami',
    check: 'Pada, jedziesz ulicą miasta: przejazd przez kałużę na jezdni sypie z obu stron auta lawiną niebieskich igiełek (jak kałuża na polnej drodze); '
      + 'szybko po mokrym — spod tylnych kół drobny jasny pył wody; powoli i na postoju nic. To jeden emiter dla piasku, pola, błota, kałuż i żywopłotów.',
    setup: (W) => { const R = road(); drive(W, R.a + 6, R.c, 'E', { v: 0.3 }); }, ok: (W) => carOK(W) });
  L.push({ id: 'poslizg', map: 'zatoka', zg: ['Z301'], day: { h: 14, rain: 0.85 }, title: 'Poślizg z przyczepności nawierzchni (POSLIZG, próba A/B)',
    check: 'Mokra jezdnia, auto rozpędzone: pełny skręt bez gazu — tył wychodzi wyraźnie dalej niż bez poślizgu, z hamulcem w zakręcie jeszcze dalej, a na suchym '
      + 'asfalcie wszystko jak dotąd. Porównaj z tą samą scenką: otwórz jej link ze sceny.html i dopisz do adresu &poslizg=0 (w grze poślizg jest wyłączony, póki nie zdecydujesz).',
    setup: (W) => { if (!(typeof location !== 'undefined' && /[?&]poslizg=0/.test(location.search))) SLIP.on = true; const R = road(); drive(W, R.a + 6, R.c, 'E', { v: 0.42 }); },
    ok: (W) => carOK(W) });
  return L;
})(SCENY.kit));
