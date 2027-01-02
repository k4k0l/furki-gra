// @furki rank=2138 view
// furki — v285c (Z170 „po 1.01”, D2940–D2945; PLAN-RAMY §3 pt 3: a feature's own scenes file): the sounds from files (view_probki.js) — where
// to hear them at once. The sound starts with the first key or touch (the browser's rule); the files arrive in the background over a few seconds.
SCENY.push(...(({ me, arm }) => {
  const L = [], wx = (id) => { if (typeof pogSet === 'function' && typeof RAINS === 'object') RAINS.force = pogSet(id); };
  L.push({ id: 'probki-strzaly', map: 'zatoka', zg: ['Z170'], day: { h: 12 }, title: 'Dźwięki z plików: strzały, wybuch, tło miasta',
    check: 'Naciśnij klawisz (dźwięk rusza po geście), po 2–3 s strzel kilka razy z pistoletu (F), potem z wyrzutni (Q) w ścianę: huk i wybuch '
      + 'z plików, pod spodem ciche tło miasta za dnia. Z odznaczonym „dźwięki z plików” w opcjach (albo ?probki=0) te same zdarzenia grają syntezą jak w 1.01.',
    setup: (W) => { arm(W, { pistol: 20, rocket: 3 }); },
    ok: (W) => me(W).inv.pistol > 0 && me(W).inv.rocket > 0 });
  L.push({ id: 'probki-ulewa-noc', map: 'zatoka', zg: ['Z170'], day: { h: 23 }, title: 'Dźwięki z plików: nocne miasto i ulewa',
    check: 'Noc i ulewa: po pierwszym klawiszu pod grą szumi nocne miasto i deszcz z plików, obie pętle bez słyszalnego szwu. '
      + 'W Zakładach (lewy górny róg mapy, M) tło jest fabryczne, w Ogrodach parkowe, a z ?probki=0 tła nie ma wcale.',
    setup: () => { wx('ulewa'); },
    ok: (W) => typeof pogNow !== 'function' || pogNow(W).id === 'ulewa' });
  return L;
})(SCENY.kit));
