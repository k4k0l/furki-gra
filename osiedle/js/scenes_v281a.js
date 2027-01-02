// @furki rank=2113 view
// furki — v281a (Z485 świadkowie i policja; D2400–D2405; PLAN-RAMY §3 pt 3: a feature's own scenes file): a witness's call to the police you can
// stop (swiadek.js, view_swiadek.js). Each on a free straight pavement nearest your start, everyone else within 8 b out of the way; the crime has
// just happened (collide.js kill — the game's own run-over and killing), so the witness is on the phone at once, with the longest call the game
// gives (WIT.max steps) to see it and act.
SCENY.push(...(({ me, clear, stand, arm }) => {
  const L = [], free = (x, y) => !inWater(x, y) && !FIXED.some((F) => x > F.x0 - 0.3 && x < F.x1 + 0.3 && y > F.y0 - 0.3 && y < F.y1 + 0.3);
  const run6 = (W) => { const P = me(W), q = P.car ? P.car.st : P.foot;   // a lot's edge with 6.5 b of free pavement eastwards, the nearest
    return LOTS.filter((l) => l.x1 - l.x0 >= 8).map((l) => [l.x0 + 0.3, l.y0 + 0.3]).filter(([x, y]) => [...Array(14).keys()].every((k) => free(x + k * 0.5, y)))
      .sort((a, b) => Math.hypot(a[0] - q.x, a[1] - q.y) - Math.hypot(b[0] - q.x, b[1] - q.y))[0] || [q.x, q.y]; };
  const ped = (W, x, y, h) => Object.assign(newPed(W, x, y, 'idle'), { timer: 3000, h });
  const longest = (p) => { if (p && p.wit) p.wit.at = Math.max(p.wit.at, p.wit.t0 + WIT.max); };   // (the game's longest call: time to see it)
  L.push({ id: 'swiadek-potracenie', map: 'zatoka', zg: ['Z485'], day: { h: 12 }, title: 'Świadek potrącenia dzwoni na policję — da się go powstrzymać',
    check: 'Właśnie przejechałeś pieszego: przechodzień, który patrzył, ma telefon przy uchu i nad głową ☎ z kończącym się pierścieniem, a ten dalej, '
      + 'odwrócony plecami, nic nie widział. Zatrąb na świadka albo przejedź mu koło nosa (spanikuje, w pasku „Świadek spanikował i schował telefon”, nad nim ☎✕), '
      + 'odjedź daleko albo za róg (pierścień szarzeje, „?”, potem „Świadek zgubił Cię z oczu — nie zadzwonił”) albo poczekaj do końca pierścienia — wtedy '
      + '„Policja Cię szuka (1 gwiazdka): świadek zadzwonił — widział potrącenie”.',
    setup: (W) => { const P = me(W), V = P.car, [x, y] = run6(W); clear(W, x + 3, y, 8); P.foot = null; P.entering = null; P.dead = 0; P.busted = 0;
      Object.assign(V.st, { x, y, heading: 90, phi: 90, v: 0, delta: 0, yaw: 0, spin: 0, w: 0 }); V.lay = 0; V.air = null; W.drive = W.veh.indexOf(V);
      P.cam = { h: 1, dh: 0, LE: 0, LN: 0, dLE: 0, dLN: 0, run: 0 };
      const sees = ped(W, x + 4.2, y, 270), back = ped(W, x + 5.6, y, 90), v = ped(W, x + 0.8, y, 0);
      kill(W, v, V, 'przejechany pieszy', { run: V, u: 0.12 }); longest(sees); W.sceneWit = sees; W.sceneBack = back; },
    ok: (W) => { const P = me(W); return !P.foot && !!P.car && W.veh.includes(P.car) && !!W.sceneWit && !!W.sceneWit.wit && !W.sceneBack.wit && !(P.wanted > 0); } });
  L.push({ id: 'swiadek-zabojstwo', map: 'zatoka', zg: ['Z485'], day: { h: 12 }, title: 'Świadek zabójstwa z telefonem: zastrasz go, zanim się dodzwoni',
    check: 'Przed chwilą zastrzeliłeś przechodnia, a ten cztery kroki dalej patrzył i już ma telefon przy uchu, nad głową ☎ z pierścieniem. Podejdź do niego '
      + 'na dwa kroki albo strzel obok (spanikuje i ucieknie, w pasku „Świadek spanikował i schował telefon”, nad nim ☎✕), zastrzel go („Świadek nie zadzwonił — '
      + 'leży martwy”) albo nic nie rób — gdy pierścień dobiegnie końca: „Policja Cię szuka (1 gwiazdka): świadek zadzwonił — widział zabójstwo”; czasem wujek '
      + 'dorzuci swoje o świadku, który nie zdążył.',
    setup: (W) => { const [x, y] = run6(W); stand(W, x, y, 90, { clear: 8 }); arm(W, { pistol: 20 });
      const sees = ped(W, x + 4.4, y, 270), v = ped(W, x + 1, y, 0); kill(W, v, null, 'zastrzelony przechodzień', null, me(W)); longest(sees); W.sceneWit = sees; },
    ok: (W) => !!me(W).foot && !!W.sceneWit && !!W.sceneWit.wit && !(me(W).wanted > 0) });
  return L;
})(SCENY.kit));
