// @furki rank=2137 view
// furki — v281o (Z518 walka wręcz; D2670–D2689; PLAN-RAMY §3 pt 3: a feature's own scenes file): passers-by who hit back (zadyma.js ZADYMA), call
// their friends, run from a gun; three blows to kill (FIST3); the blows drawn on the figure with a wind-up and the one hit reeling (view_bitka.js).
// Each fight starts at once (the setup throws the first punch); the people are made with the temper the scene needs (their number chosen so).
SCENY.push(...(({ me, stand, arm }) => {
  const L = [];
  const free = (x, y) => onPavement(x, y) && !inWater(x, y) && !fixedNear(x, y, x, y).some((F) => x > F.x0 - 0.2 && x < F.x1 + 0.2 && y > F.y0 - 0.2 && y < F.y1 + 0.2);
  const spot = (W) => {   // a pavement strip 4 b long by your start (east–west or north–south), the first found spiralling out → [x, y, heading]
    const P = me(W), q = P.car ? P.car.st : P.foot;
    for (let r = 0; r < 40; r += 0.5) for (let a = 0; a < 360; a += 15) { const x = q.x + Math.sin(a * D2R) * r, y = q.y + Math.cos(a * D2R) * r;
      for (const h of [90, 0, 270, 180]) { const ok = [-1, 0, 1, 2, 3].every((k) => free(x + Math.sin(h * D2R) * k, y + Math.cos(h * D2R) * k)); if (ok) return [x, y, h]; } }
    return [q.x, q.y, 90]; };
  const ahead = (x, y, h, d, s = 0) => [x + Math.sin(h * D2R) * d + Math.cos(h * D2R) * s, y + Math.cos(h * D2R) * d - Math.sin(h * D2R) * s];
  const of = (W, x, y, h, t, kind) => {   // a person here with temper t (zadyma.js zadTemper) of kind: the next numbers skipped till one has it
    let k = (W.nextPid || 0) + 1; while (zadTemper(W, { pid: k, paceK: kind }) !== t && k < (W.nextPid || 0) + 5000) k++;
    W.nextPid = k - 1; const p = newPed(W, x, y, 'idle'); Object.assign(p, { paceK: kind, timer: 3000, h, picked: true }); return p; };
  const hitNow = (W) => { const P = me(W); P.cool = 0; P.punchN = 0; punch(W, P); };   // (the first blow, a jab — the scene starts with it)
  L.push({ id: 'bitka-oddaje', map: 'zatoka', zg: ['Z518'], day: { h: 12 }, title: 'Przechodzień oddaje: wstaje i bije się z Tobą',
    check: 'Scenka zaczyna się od Twojego ciosu: wysportowany przechodzień zatacza się, pada jak szmaciana lalka, wstaje szybciej niż inni i idzie na Ciebie z gardą, '
      + 'a przed każdym ciosem widać jego zamach (odskocz — trafi w powietrze; trafi — leżysz chwilę, tracisz zdrowie, nigdy poniżej 10; co trzeci raz kopie). '
      + 'Oddaj (F): po drugim ciosie ma dość i ucieka, trzeci go zabija i ciało leci w stronę ciosu; Twój cios to zamach i wyprost ręki z obrotem barku albo kopniak '
      + '(?cios=0: dawna kreska; ?zadyma=0: każdy ucieka).',
    setup: (W) => { const [x, y, h] = spot(W); stand(W, x, y, h, { clear: 3 }); arm(W, {}); const [px, py] = ahead(x, y, h, 0.18); W.sceneBit = of(W, px, py, h + 180, 'twardziel', 'sporty');
      hitNow(W); },
    ok: (W) => !!me(W).foot && !!W.sceneBit && W.sceneBit.zad === 1 });
  L.push({ id: 'bitka-kumple', map: 'zatoka', zg: ['Z518'], day: { h: 12 }, title: 'Uderzony emeryt woła kumpli — idą na Ciebie',
    check: 'Uderzyłeś emeryta (scenka zaczyna się od ciosu): w pasku „przechodzień woła kumpli — idą na Ciebie”, a dwóch z trzech stojących obok rusza na Ciebie '
      + 'z pięściami (zamach, cios), sam emeryt wstaje i ucieka. Każdy z nich po dwóch Twoich ciosach odpuszcza, a gdy wyciągniesz broń — wszyscy uciekają.',
    setup: (W) => { const [x, y, h] = spot(W); stand(W, x, y, h, { clear: 4 }); arm(W, {}); const [px, py] = ahead(x, y, h, 0.18);
      W.sceneBit = of(W, px, py, h + 180, 'kumpel', 'senior');
      W.sceneBitBy = [[1.2, 0.5], [1.6, -0.4], [2.6, 0.3]].map(([d, s]) => { const [qx, qy] = ahead(x, y, h, d, s); return of(W, qx, qy, h + 180, 'tchorz', 'plain'); });
      hitNow(W); },
    ok: (W) => !!me(W).foot && !!W.sceneBitBy && W.sceneBitBy.filter((q) => q.zad === 1).length >= 2 });
  L.push({ id: 'bitka-trzy-ciosy', map: 'zatoka', zg: ['Z518'], day: { h: 12 }, title: 'Trzy ciosy pięścią zabijają przechodnia',
    check: 'Przed Tobą przechodzień, który się nie bije: uderz (F) — zatoczy się i padnie, drugi cios — nadal żyje, trzeci go zabija, a ciało odlatuje w stronę ciosu. '
      + 'Każdy cios, pięść czy kopniak, liczy się raz (?fist3=0: jak dawniej, kopniak za dwa — ginie już od drugiego).',
    setup: (W) => { const [x, y, h] = spot(W); stand(W, x, y, h, { clear: 3 }); arm(W, {}); const [px, py] = ahead(x, y, h, 0.18); W.sceneBit = of(W, px, py, h + 180, 'tchorz', 'plain'); },
    ok: (W) => !!me(W).foot && !!W.sceneBit && W.sceneBit.mode === 'idle' && !me(W).weapon });
  L.push({ id: 'bitka-bron', map: 'zatoka', zg: ['Z518'], day: { h: 12 }, title: 'Wyciągnięta broń odstrasza napastnika',
    check: 'Twardziel już idzie na Ciebie z pięściami (scenka zaczyna się od Twojego ciosu), a Ty masz w kieszeni pistolet: przełącz na niego (zmiana broni) — '
      + 'w pasku „napastnik widzi broń — ucieka” i ucieka. Z pistoletem w ręku nikt się z Tobą nie bije.',
    setup: (W) => { const [x, y, h] = spot(W); stand(W, x, y, h, { clear: 3 }); arm(W, { pistol: 10 }); const P = me(W); P.weapon = null;
      const [px, py] = ahead(x, y, h, 0.18); W.sceneBit = of(W, px, py, h + 180, 'twardziel', 'doker'); hitNow(W); },
    ok: (W) => !!me(W).foot && !!W.sceneBit && W.sceneBit.zad === 1 && me(W).inv.pistol > 0 });
  return L;
})(SCENY.kit));
